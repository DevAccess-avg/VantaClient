/* ===== EDIT THESE ===== */
const RELEASE_DATE = "2026-12-19T17:02:00-05:00";   // Sat Dec 19, 2026 5:02 PM Eastern (same moment for everyone, shown in each visitor's own time)
const DOWNLOAD_URL = "OrcaClient.exe";   // file the Download button saves
const VERSION      = "0.1.0";
/* ====================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PAGES = ["home", "features", "download", "faq", "terms", "privacy"];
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
    lab.textContent = e < .3 ? "Loading assets" : e < .65 ? "Preparing interface" : e < .97 ? "Connecting" : "Ready";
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
  if (note) note.textContent = rem <= 0 ? "The release time has arrived." :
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
  if (!isReleased()) { e.preventDefault(); toast("Not released yet. The download unlocks when the timer hits zero."); }
  else toast("Your download is starting...");
});
updateDl();
$$("[data-soon]").forEach(a => a.onclick = e => { e.preventDefault(); toast("Link coming soon."); });
$$(".year").forEach(y => y.textContent = new Date().toLocaleDateString([], { year: "numeric", month: "long" }));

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