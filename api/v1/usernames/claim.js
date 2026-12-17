// POST /api/v1/usernames/claim  {name, id, token}  -> 200 {ok, name} | 400 | 403 | 409 | 429
// Storage is Upstash Redis (Vercel Marketplace). Every key and value is an HMAC under ORCA_SECRET,
// so the database holds no usernames, profile ids or tokens in readable form.
const crypto = require("crypto");

const NAME = /^[a-z0-9_]{3,16}$/;
const ID = /^[0-9a-f]{8,32}$/;

function env() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const secret = process.env.ORCA_SECRET;
  if (!url || !token || !secret || secret.length < 32) throw new Error("server not configured");
  return { url, token, secret };
}

const mac = (secret, kind, v) => crypto.createHmac("sha256", secret).update(kind + ":" + v).digest("base64url");

function redisClient({ url, token }) {
  return async (...cmd) => {
    const r = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
    const j = await r.json();
    if (j.error) throw new Error(j.error);
    return j.result;
  };
}

// Pure claim logic, separated from HTTP so it can be tested with a fake redis.
async function claim(redis, secret, ip, body) {
  const name = String((body && body.name) || "").toLowerCase();
  const id = String((body && body.id) || "");
  const tok = String((body && body.token) || "");
  if (!NAME.test(name) || !ID.test(id) || tok.length < 24 || tok.length > 128) return [400, { error: "invalid" }];

  const rl = "r:" + mac(secret, "ip", ip || "?");
  const n = await redis("INCR", rl);
  if (n === 1) await redis("EXPIRE", rl, 60);
  if (n > 20) return [429, { error: "slow down" }];

  const uk = "u:" + mac(secret, "name", name);
  const pk = "p:" + mac(secret, "id", id);
  const hid = mac(secret, "id", id);
  const th = mac(secret, "tok", tok);

  const bound = JSON.parse((await redis("GET", pk)) || "null");
  if (bound && bound.t !== th) return [403, { error: "not your profile" }];

  const won = await redis("SET", uk, hid, "NX");
  if (won !== "OK" && (await redis("GET", uk)) !== hid) return [409, { error: "taken" }];

  await redis("SET", pk, JSON.stringify({ t: th, u: uk }));
  if (bound && bound.u && bound.u !== uk) await redis("DEL", bound.u);
  return [200, { ok: true, name }];
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  let cfg;
  try { cfg = env(); } catch (e) { return res.status(503).json({ error: "unavailable" }); }
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const [status, out] = await claim(redisClient(cfg), cfg.secret, ip, body);
    return res.status(status).json(out);
  } catch (e) {
    return res.status(500).json({ error: "server" });
  }
};
module.exports.claim = claim;
