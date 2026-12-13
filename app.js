/* ===== EDIT THESE ===== */
const RELEASE_DATE = "2026-12-19T17:02:00-05:00";   // Sat Dec 19, 2026 5:02 PM Eastern (same moment for everyone, shown in each visitor's own time)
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
  const L = $("#loader");
  if (!L) return;
  const fill = $("#ldFill"), pct = $("#ldPct"), lab = $("#ldLabel");
  let seen = false;
  try { seen = !!sessionStorage.getItem("vanta_seen"); } catch (e) {}
  const dur = seen ? 500 : 2400;
  document.body.classList.add("lock");
  const t0 = Date.now();
  let done = false;
  function finish() {
    if (done) return; done = true;
    L.classList.add("out"); document.body.classList.remove("lock");
    try { sessionStorage.setItem("vanta_seen", "1"); } catch (e) {}
    setTimeout(() => L.remove(), 900);
    try { reveal(); } catch (e) {}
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
const io = ("IntersectionObserver" in window)
  ? new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: .12 })
  : { observe: el => el.classList.add("in"), unobserve() {} };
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
  updateDl();
}
setInterval(tickCD, 1000); tickCD();

/* ---------- download button (locked until release) ---------- */
$("#verTxt").textContent = VERSION;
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
$("#dlBtn").addEventListener("click", e => {
  if (!isReleased()) { e.preventDefault(); toast("Not released yet. The download unlocks when the timer hits zero."); }
  else toast("Your download is starting...");
});
updateDl();
$$("[data-soon]").forEach(a => a.onclick = e => { e.preventDefault(); toast("Link coming soon."); });
$$(".year").forEach(y => y.textContent = new Date().toLocaleDateString([], { year: "numeric", month: "long" }));

/* ---------- background particles + mouse sway ---------- */
(function fx() { try {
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
  } catch (e) { console.warn("fx disabled", e); }
})();

/* ---------- hero screenshots: tabs, auto-rotate, tilt ---------- */
(function stage() { try {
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
  } catch (e) { console.warn("stage disabled", e); }
})();

route();