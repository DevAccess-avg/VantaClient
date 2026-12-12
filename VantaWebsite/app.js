/* ===== EDIT THESE ===== */
const RELEASE_DATE = "2027-01-15T18:00:00";   // release countdown target (your local time)
const DOWNLOAD_URL = "VantaClient.exe";   // file the Download button saves
const VERSION      = "0.1.0";
/* ====================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PAGES = ["home", "features", "download", "faq", "terms", "privacy"];

/* toast */
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2600);
}

/* ---------- loading screen ---------- */
(function loader() {
  const L = $("#loader"), fill = $("#ldFill"), pct = $("#ldPct"), lab = $("#ldLabel");
  const seen = sessionStorage.getItem("vanta_seen");
  const dur = seen ? 500 : 2400;
  document.body.classList.add("lock");
  const t0 = performance.now();
  (function step(now) {
    const k = Math.min(1, (now - t0) / dur), e = k * k * (3 - 2 * k);
    fill.style.width = e * 100 + "%"; pct.textContent = Math.round(e * 100) + "%";
    lab.textContent = e < .3 ? "Loading assets" : e < .65 ? "Preparing interface" : e < .97 ? "Connecting" : "Ready";
    if (k < 1) return requestAnimationFrame(step);
    L.classList.add("out"); document.body.classList.remove("lock");
    sessionStorage.setItem("vanta_seen", "1");
    setTimeout(() => L.remove(), 900);
    reveal();
  })(t0);
})();

/* ---------- router ---------- */
function route() {
  let p = (location.hash.replace(/^#\/?/, "") || "home").split("/")[0];
  if (!PAGES.includes(p)) p = "home";
  $$(".page").forEach(s => s.classList.toggle("show", s.dataset.page === p));
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.p === p));
  $("#nav").classList.remove("open");
  document.title = (p === "home" ? "Vanta Client" : p[0].toUpperCase() + p.slice(1) + " - Vanta Client");
  window.scrollTo({ top: 0, behavior: "instant" });
  reveal();
  if (p === "home") countUp();
}
addEventListener("hashchange", route);
$("#burger").onclick = () => $("#nav").classList.toggle("open");

/* ---------- scroll reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .12 });
function reveal() {
  $$(".page.show .panel, .page.show h1, .page.show .row .txt, .page.show .row .shot, .page.show .closer").forEach((el, i) => {
    if (el.classList.contains("in")) return;
    el.classList.add("rv"); el.style.transitionDelay = Math.min(i * 60, 360) + "ms"; io.observe(el);
  });
}

/* ---------- stats count-up ---------- */
let counted = false;
function countUp() {
  if (counted) return; counted = true;
  $$("[data-n]").forEach(el => {
    const to = +el.dataset.n, t0 = performance.now();
    (function s(n) {
      const k = Math.min(1, (n - t0) / 1400);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(s);
    })(t0);
  });
}

/* ---------- countdown ---------- */
function tickCD() {
  const rem = new Date(RELEASE_DATE) - Date.now();
  const note = $("#cdNote");
  if (isNaN(rem)) return;
  const t = Math.max(0, Math.floor(rem / 1000));
  const v = [Math.floor(t / 86400), Math.floor(t % 86400 / 3600), Math.floor(t % 3600 / 60), t % 60];
  ["D", "H", "M", "S"].forEach((k, i) => $("#cd" + k).textContent = String(v[i]).padStart(2, "0"));
  note.textContent = rem <= 0 ? "The release time has arrived." :
    "Releases " + new Date(RELEASE_DATE).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) + " (your time)";
}
setInterval(tickCD, 1000); tickCD();

/* ---------- download button ---------- */
$("#verTxt").textContent = VERSION;
const dl = $("#dlBtn");
if (DOWNLOAD_URL === "#") dl.onclick = e => { e.preventDefault(); toast("Downloads are not available yet."); };
else {
  dl.href = DOWNLOAD_URL; dl.setAttribute("download", DOWNLOAD_URL.split("/").pop());
  dl.addEventListener("click", () => toast("Your download is starting..."));
}
$$("[data-soon]").forEach(a => a.onclick = e => { e.preventDefault(); toast("Link coming soon."); });
$$(".year").forEach(y => y.textContent = new Date().toLocaleDateString([], { year: "numeric", month: "long" }));

/* ---------- background particles + mouse sway ---------- */
(function fx() {
  const c = $("#fx"), g = c.getContext("2d"); let W, H, mx = 0, my = 0, sx = 0, sy = 0;
  const N = 60, ps = Array.from({ length: N }, (_, i) => ({ x: Math.random(), y: Math.random(), s: .3 + Math.random(), a: .1 + Math.random() * .4, d: 6 + Math.random() * 16 }));
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  size(); addEventListener("resize", size);
  addEventListener("mousemove", e => { mx = e.clientX / W - .5; my = e.clientY / H - .5; });
  const orbs = $$(".orb");
  (function loop(t) {
    sx += (mx - sx) * .06; sy += (my - sy) * .06;
    g.clearRect(0, 0, W, H);
    ps.forEach(p => {
      const y = H - ((p.y * H + t / 1000 * p.d) % H);
      g.fillStyle = `rgba(255,255,255,${p.a})`;
      g.beginPath(); g.arc(p.x * W - sx * 20 * p.s * 4, y, p.s * 1.3, 0, 7); g.fill();
    });
    orbs.forEach((o, i) => o.style.transform = `translate(${-sx * 60 * (i + 1)}px,${-sy * 60 * (i + 1)}px)`);
    requestAnimationFrame(loop);
  })(0);
})();

/* ---------- hero screenshots: tabs, auto-rotate, tilt ---------- */
(function stage() {
  const st = $("#stage"), fr = $("#frame"), imgs = $$("img", fr), tabs = $$("#tabs button");
  let i = 0, hold = false;
  const show = n => { i = n; imgs.forEach((m, k) => m.classList.toggle("on", k === n)); tabs.forEach((b, k) => b.classList.toggle("on", k === n)); };
  tabs.forEach((b, k) => b.onclick = () => { show(k); hold = true; setTimeout(() => hold = false, 9000); });
  setInterval(() => { if (!hold) show((i + 1) % imgs.length); }, 4500);
  st.addEventListener("mousemove", e => {
    const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    fr.style.setProperty("--ry", (-6 + x * 8) + "deg"); fr.style.setProperty("--rx", (3 - y * 7) + "deg");
  });
  st.addEventListener("mouseleave", () => { fr.style.removeProperty("--ry"); fr.style.removeProperty("--rx"); });
})();

route();