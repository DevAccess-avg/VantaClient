/* ===== EDIT THESE ===== */
const RELEASE_DATE = "2026-12-19T17:02:00-05:00";   // Sat Dec 19, 2026 5:02 PM Eastern (same moment for everyone, shown in each visitor's own time)
const DOWNLOAD_URL = "OrcaClient.exe";   // file the Download button saves
const VERSION      = "0.1.0";

/* ===== STORE: edit everything here ===== */
const STORE_ITEM  = "Orca Plus";                 // the name of what people are buying
const STORE_LEAD  = "Choose how long you want it.";
const STORE_NOTE  = "";                          // small line under the plans, leave "" to hide it
const STORE_PERKS = [                            // what's included, shown on every plan. [] hides the list
  // "Your first perk",
  // "Your second perk",
  // "Your third perk",
];
const STORE_PLANS = [
  // length   = the name of the plan          price    = what they pay now
  // oldPrice = crossed-out price (null = no sale)   days = how long it lasts (null = lifetime)
  // url      = your checkout link ("" shows a "not set up yet" message)
  // name     = what shows as the thing they're buying
  // refundable = true for the plans the refund policy covers (2 weeks, 3 months), false for Lifetime
  { id: "2w",   length: "2 weeks",  days: 14,   price: 2.99, oldPrice: null,  url: "", name: STORE_ITEM + " (2 weeks)",  refundable: true  },
  { id: "3m",   length: "3 months", days: 90,   price: 5.99, oldPrice: 7.49,  url: "", name: STORE_ITEM + " (3 months)", refundable: true  },
  { id: "life", length: "Lifetime", days: null, price: 7.99, oldPrice: 10.65, url: "", name: STORE_ITEM + " (lifetime)", refundable: false, best: true }
];
/* ====================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PAGES = ["home", "features", "store", "download", "faq", "terms", "privacy", "refunds"];
const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* toast */
function toast(msg) {
  const t = $("#toast"); if (!t) return;
  t.textContent = msg; t.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2600);
}

/* ---------- loading screen ---------- */
(function loader() {
  const L = $("#loader");
  if (!L) return;
  const fill = $("#ldFill"), pct = $("#ldPct"), lab = $("#ldLabel");
  let seen = false;
  try { seen = !!sessionStorage.getItem("orca_seen"); } catch (e) {}
  const dur = REDUCED ? 200 : (seen ? 450 : 1300);
  document.body.classList.add("lock");
  const t0 = Date.now();
  let done = false;
  function finish() {
    if (done) return; done = true;
    L.classList.add("out"); document.body.classList.remove("lock");
    try { sessionStorage.setItem("orca_seen", "1"); } catch (e) {}
    setTimeout(() => { if (L.parentNode) L.parentNode.removeChild(L); }, 60);
  }
  function step() {
    const k = Math.min(1, (Date.now() - t0) / dur), e = k * k * (3 - 2 * k);
    fill.style.width = e * 100 + "%"; pct.textContent = Math.round(e * 100) + "%";
    lab.textContent = e < .3 ? "Wrapping assets" : e < .65 ? "Hanging the lights" : e < .97 ? "Connecting" : "Ready";
    if (k < 1) setTimeout(step, 30); else finish();
  }
  try { step(); } catch (e) { finish(); }
  setTimeout(finish, dur + 1500);   // safety net: the loader can never get stuck
})();

/* ---------- mobile nav ---------- */
const burger = $("#burger"), nav = $("#nav");
function setNav(open) {
  nav.classList.toggle("open", open);
  if (burger) burger.setAttribute("aria-expanded", open ? "true" : "false");
}
if (burger) burger.onclick = () => setNav(!nav.classList.contains("open"));
$$("#nav a").forEach(a => a.addEventListener("click", () => setNav(false)));
addEventListener("keydown", e => { if (e.key === "Escape") setNav(false); });

/* ---------- legal table of contents ---------- */
function buildTocs() {
  $$(".legal-layout").forEach((layout, pi) => {
    const legal = $(".legal", layout), links = $(".toc-links", layout);
    if (!legal || !links) return;
    links.innerHTML = "";
    $$("h3", legal).forEach((h, i) => {
      const id = "legal-" + pi + "-" + i;
      h.id = id;
      const a = document.createElement("a");
      a.href = "#" + id;
      a.textContent = h.textContent;
      a.dataset.target = id;
      a.addEventListener("click", e => {
        e.preventDefault();
        h.scrollIntoView({ behavior: "auto", block: "start" });
      });
      links.appendChild(a);
    });
  });
}
function activeTocLink() {
  const page = $(".page.show");
  if (!page || !page.dataset.page.match(/terms|privacy/)) return;
  const heads = $$(".page.show .legal h3");
  const links = $$(".page.show .toc-links a");
  if (!heads.length) return;
  let current = heads[0].id;
  for (const h of heads) { if (h.getBoundingClientRect().top <= 130) current = h.id; }
  links.forEach(a => a.classList.toggle("on", a.dataset.target === current));
}
buildTocs();

/* ---------- router ---------- */
function route() {
  let p = (location.hash.replace(/^#\/?/, "") || "home").split("/")[0];
  if (!PAGES.includes(p)) p = "home";
  $$(".page").forEach(s => s.classList.toggle("show", s.dataset.page === p));
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.p === p));
  setNav(false);
  document.title = (p === "home" ? "Orca Client" : p[0].toUpperCase() + p.slice(1) + " - Orca Client");
  window.scrollTo({ top: 0, behavior: "instant" });
  activeTocLink();
}
addEventListener("hashchange", route);

/* ---------- countdown ---------- */
function tickCD() {
  const rem = new Date(RELEASE_DATE) - Date.now();
  const note = $("#cdNote");
  if (isNaN(rem)) return;
  const t = Math.max(0, Math.floor(rem / 1000));
  const v = [Math.floor(t / 86400), Math.floor(t % 86400 / 3600), Math.floor(t % 3600 / 60), t % 60];
  ["D", "H", "M", "S"].forEach((k, i) => { const el = $("#cd" + k); if (el) el.textContent = String(v[i]).padStart(2, "0"); });
  if (note) note.textContent = rem <= 0 ? "It's out now." :
    "Releases " + new Date(RELEASE_DATE).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) + " (your time)";
  updateDl();
}
setInterval(tickCD, 1000); tickCD();

/* ---------- download button (locked until release) ---------- */
const verTxt = $("#verTxt"); if (verTxt) verTxt.textContent = VERSION;
function isReleased() { return Date.now() >= new Date(RELEASE_DATE).getTime(); }
function updateDl() {
  const dl = $("#dlBtn"); if (!dl) return;
  if (isReleased()) {
    if (dl.classList.contains("locked") || !dl.getAttribute("href")) {
      dl.classList.remove("locked");
      dl.textContent = "Download for Windows";
      dl.href = DOWNLOAD_URL; dl.setAttribute("download", DOWNLOAD_URL.split("/").pop());
    }
  } else {
    const t = Math.max(0, Math.floor((new Date(RELEASE_DATE) - Date.now()) / 1000));
    const p = n => String(n).padStart(2, "0");
    dl.classList.add("locked");
    dl.removeAttribute("href"); dl.removeAttribute("download");
    dl.textContent = "Locked - unlocks in " + Math.floor(t / 86400) + "d " + p(Math.floor(t % 86400 / 3600)) + "h " + p(Math.floor(t % 3600 / 60)) + "m " + p(t % 60) + "s";
  }
}
const dlBtn = $("#dlBtn");
if (dlBtn) dlBtn.addEventListener("click", e => {
  if (!isReleased()) { e.preventDefault(); toast("Not out yet. The download unlocks when the timer reaches zero."); }
  else toast("Your download is starting...");
});
updateDl();
$$("[data-soon]").forEach(a => a.onclick = e => { e.preventDefault(); toast("Link coming soon."); });
$$(".year").forEach(y => y.textContent = new Date().toLocaleDateString([], { year: "numeric", month: "long" }));

/* ---------- store ---------- */
const money = n => "$" + Number(n).toFixed(2);

/* warns in the console if the prices let someone beat a longer plan by re-buying a shorter one */
function checkStorePricing() {
  const timed = STORE_PLANS.filter(p => p.days).sort((a, b) => a.days - b.days);
  const life = STORE_PLANS.find(p => !p.days);
  timed.forEach((a, i) => {
    timed.slice(i + 1).forEach(b => {
      const cost = Math.ceil(b.days / a.days) * a.price;
      if (cost <= b.price) console.warn("Store pricing: buying " + a.length + " over and over is cheaper than " + b.length + ".");
    });
  });
  if (life) timed.forEach(a => { if (a.price >= life.price) console.warn("Store pricing: " + a.length + " costs as much as Lifetime."); });
}

(function store() {
  const grid = $("#storeGrid");
  if (!grid) return;
  const lead = $("#storeLead"), note = $("#storeNote");
  if (lead) lead.textContent = STORE_LEAD;
  if (note) { note.textContent = STORE_NOTE; note.hidden = !STORE_NOTE; }
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  STORE_PLANS.forEach(plan => {
    const card = mk("article", "plan panel" + (plan.best ? " best" : ""));
    card.dataset.plan = plan.id;

    const top = mk("div", "plan-top");
    top.appendChild(mk("h3", "plan-length", plan.length));
    if (plan.best) top.appendChild(mk("span", "tag", "Best value"));
    card.appendChild(top);

    const row = mk("div", "plan-price");
    row.appendChild(mk("b", "now", money(plan.price)));
    if (plan.oldPrice && plan.oldPrice > plan.price) {
      row.appendChild(mk("s", "was", money(plan.oldPrice)));
      row.appendChild(mk("span", "off", Math.round((1 - plan.price / plan.oldPrice) * 100) + "% off"));
    }
    card.appendChild(row);

    card.appendChild(mk("p", "plan-name", plan.name || (STORE_ITEM + " (" + plan.length + ")")));

    card.appendChild(mk("p", "plan-refund" + (plan.refundable ? "" : " no"), plan.refundable ? "Refundable" : "Final sale, no refunds"));

    if (STORE_PERKS.length) {
      const ul = mk("ul", "tick");
      STORE_PERKS.forEach(t => ul.appendChild(mk("li", null, t)));
      card.appendChild(ul);
    }

    const buy = mk("a", "btn" + (plan.best ? "" : " ghost"), "Buy " + plan.length.toLowerCase());
    buy.setAttribute("role", "button");
    if (plan.url) { buy.href = plan.url; buy.target = "_blank"; buy.rel = "noopener"; }
    else {
      buy.href = "#/store";
      buy.addEventListener("click", e => { e.preventDefault(); toast("Checkout isn't set up yet."); });
    }
    card.appendChild(buy);
    grid.appendChild(card);
  });
  try { checkStorePricing(); } catch (e) {}
})();

/* ---------- twinkling background stars ---------- */
(function stars() {
  const host = $(".bg-stars");
  if (!host || REDUCED) return;
  let seed = 20261219;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const count = innerWidth < 700 ? 26 : 56;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("i");
    const r = rnd();
    s.style.left = (rnd() * 100).toFixed(2) + "%";
    s.style.top = (rnd() * 100).toFixed(2) + "%";
    if (r < 0.2) s.classList.add("acc");
    if (r > 0.8) s.classList.add("big");
    s.style.setProperty("--d", (2.4 + rnd() * 3.8).toFixed(2) + "s");
    s.style.setProperty("--dl", (-rnd() * 6).toFixed(2) + "s");
    host.appendChild(s);
  }
})();

/* ---------- christmas: falling snow ---------- */
(function snow() {
  const cv = $("#snow"), btn = $("#snowBtn");
  if (!cv) return;
  if (REDUCED) { cv.classList.add("off"); if (btn) btn.hidden = true; return; }
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, flakes = [], on = true, raf = 0, last = 0;
  try { on = localStorage.getItem("orca_snow") !== "off"; } catch (e) {}
  const mk = init => ({
    x: Math.random() * W, y: init ? Math.random() * H : -8,
    r: 0.8 + Math.random() * 2.2, v: 0.3 + Math.random() * 0.9,
    p: Math.random() * Math.PI * 2, w: 0.3 + Math.random() * 0.7
  });
  function size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(120, W / 12));
    while (flakes.length < n) flakes.push(mk(true));
    flakes.length = n;
  }
  function frame(ts) {
    raf = 0;
    if (!on || document.hidden) { last = 0; return; }
    const k = last ? Math.min(40, ts - last) / 16.667 : 1;
    last = ts;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v * k; f.p += 0.012 * k; f.x += Math.sin(f.p) * f.w * k;
      if (f.y > H + 6) { Object.assign(f, mk(false)); }
      if (f.x < -6) f.x = W + 6; else if (f.x > W + 6) f.x = -6;
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + (0.28 + f.r * 0.17).toFixed(2) + ")";
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function apply() {
    cv.classList.toggle("off", !on);
    if (btn) { btn.textContent = "Snow: " + (on ? "on" : "off"); btn.setAttribute("aria-pressed", on ? "true" : "false"); }
    last = 0;
    if (on && !raf) raf = requestAnimationFrame(frame);
    if (!on) ctx.clearRect(0, 0, W, H);
  }
  if (btn) btn.onclick = () => {
    on = !on;
    try { localStorage.setItem("orca_snow", on ? "on" : "off"); } catch (e) {}
    apply();
  };
  addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && on && !raf) raf = requestAnimationFrame(frame); });
  size(); apply();
})();

/* ---------- christmas: string lights under the header ---------- */
(function lights() {
  const host = $("#lights");
  if (!host) return;
  const NS = "http://www.w3.org/2000/svg";
  /* bulb colours: [highlight, body, edge, glow] */
  const COLS = [
    ["#FFFFFF", "#E9E5FF", "#8F8AA8", "#E4DDFF"],
    ["#E4DAFF", "#A58CFF", "#5B3BC8", "#9B80F5"],
    ["#BBA6FF", "#6A47E0", "#2E1C6B", "#6A47E0"]
  ];
  function defs() {
    let d = '<defs><linearGradient id="lgSock" x1="0" x2="1"><stop offset="0" stop-color="#14111C"/><stop offset=".45" stop-color="#4A4459"/><stop offset="1" stop-color="#14111C"/></linearGradient>';
    COLS.forEach((c, i) => {
      d += '<radialGradient id="lgB' + i + '" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".3" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></radialGradient>' +
           '<radialGradient id="lgG' + i + '"><stop offset="0" stop-color="' + c[3] + '" stop-opacity=".6"/><stop offset=".45" stop-color="' + c[3] + '" stop-opacity=".16"/><stop offset="1" stop-color="' + c[3] + '" stop-opacity="0"/></radialGradient>';
    });
    return d + "</defs>";
  }
  function build() {
    const W = innerWidth, seg = W < 700 ? 112 : 150, sag = 20, top = 3, H = 58;
    const n = Math.ceil(W / seg);
    let wire = "M0 " + top, glows = "", bulbs = "", k = 0;
    for (let i = 0; i < n; i++) {
      const x0 = i * seg, x1 = x0 + seg;
      wire += " Q" + (x0 + seg / 2) + " " + (top + sag * 2) + " " + x1 + " " + top;
      [0.17, 0.39, 0.61, 0.83].forEach(t => {
        const x = x0 + seg * t, y = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * (top + sag * 2) + t * t * top;
        const c = k % 3, pat = k % 4, d = [3.4, 2.2, 4.6, 2.9][pat], dl = "-" + ((k * 7) % 9) * 0.5;
        const X = x.toFixed(1), Y = y.toFixed(1);
        glows += '<circle class="lg-glow p' + pat + '" cx="' + X + '" cy="' + (y + 13).toFixed(1) + '" r="19" fill="url(#lgG' + c + ')" style="--d:' + d + 's;--dl:' + dl + 's"/>';
        bulbs += '<g class="lg-swing" style="transform-origin:' + X + 'px ' + Y + 'px;--sd:' + (4.5 + (k % 5) * 0.7).toFixed(1) + 's;--sl:-' + (k % 7) + 's">' +
          '<path class="lg-body p' + pat + '" style="--d:' + d + 's;--dl:' + dl + 's" fill="url(#lgB' + c + ')" d="M' + (x - 2.6).toFixed(1) + " " + (y + 5).toFixed(1) + "v2.4C" + (x - 7.4).toFixed(1) + " " + (y + 11).toFixed(1) + " " + (x - 6.4).toFixed(1) + " " + (y + 19.5).toFixed(1) + " " + X + " " + (y + 20.5).toFixed(1) + "C" + (x + 6.4).toFixed(1) + " " + (y + 19.5).toFixed(1) + " " + (x + 7.4).toFixed(1) + " " + (y + 11).toFixed(1) + " " + (x + 2.6).toFixed(1) + " " + (y + 7.4).toFixed(1) + 'v-2.4Z"/>' +
          '<ellipse cx="' + (x - 2.4).toFixed(1) + '" cy="' + (y + 11.5).toFixed(1) + '" rx="1.3" ry="3" fill="#fff" opacity=".55" transform="rotate(14 ' + (x - 2.4).toFixed(1) + " " + (y + 11.5).toFixed(1) + ')"/>' +
          '<rect x="' + (x - 3.4).toFixed(1) + '" y="' + (y - 1).toFixed(1) + '" width="6.8" height="6.4" rx="1.4" fill="url(#lgSock)"/>' +
          '<path d="M' + (x - 3.4).toFixed(1) + " " + (y + 1.3).toFixed(1) + "h6.8M" + (x - 3.4).toFixed(1) + " " + (y + 3.3).toFixed(1) + 'h6.8" stroke="#0A0810" stroke-width=".7" opacity=".8"/></g>';
        k++;
      });
    }
    host.innerHTML = '<svg xmlns="' + NS + '" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" focusable="false">' + defs() +
      '<g class="lg-glows">' + glows + "</g>" +
      '<path d="' + wire + '" fill="none" stroke="#08060C" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="' + wire + '" fill="none" stroke="rgba(255,255,255,.2)" stroke-width=".8" transform="translate(0 -.9)"/>' +
      bulbs + "</svg>";
  }
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  build();
})();

/* ---------- hero screenshots: tabs ---------- */
(function stage() { try {
  const st = $("#stage"), fr = $("#frame"), imgs = $$(".frame-body img", fr), tabs = $$("#tabs button");
  const label = $("#stageLabel");
  const names = ["home", "mods", "shaders", "settings"];
  if (!st || !fr) return;
  const show = n => {
    imgs.forEach((m, k) => m.classList.toggle("on", k === n));
    tabs.forEach((b, k) => b.classList.toggle("on", k === n));
    if (label) label.textContent = names[n] || names[0];
  };
  tabs.forEach((b, k) => b.onclick = () => show(k));
  show(0);
  } catch (e) { console.warn("stage disabled", e); }
})();

/* ---------- ticker: duplicate the strip once so it loops seamlessly ---------- */
(function ticker() {
  const m = $(".marquee"), t = $(".marquee-track");
  if (!m || !t || REDUCED) return;
  const dup = document.createElement("div");
  dup.className = "ticker-dup";
  dup.setAttribute("aria-hidden", "true");
  dup.innerHTML = t.innerHTML;
  t.appendChild(dup);
  m.classList.add("live");
})();

/* ---------- reveal feature blocks as they enter the viewport ---------- */
(function reveal() {
  if (REDUCED || !("IntersectionObserver" in window)) return;
  const els = $$(".feat, .frow, .closer");
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
  els.forEach(el => { el.setAttribute("data-reveal", ""); io.observe(el); });
})();

/* ---------- background parallax on the ridgeline ---------- */
(function parallax() {
  if (REDUCED) return;
  const sc = $(".scene");
  if (!sc) return;
  let raf = 0;
  addEventListener("scroll", () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      sc.style.setProperty("--sy", (-Math.min(scrollY, 2400) * 0.045).toFixed(1) + "px");
    });
  }, { passive: true });
})();

/* ---------- toc scroll spy ---------- */
let tocTick = false;
addEventListener("scroll", () => {
  if (tocTick) return; tocTick = true;
  requestAnimationFrame(() => { tocTick = false; activeTocLink(); });
}, { passive: true });

route();