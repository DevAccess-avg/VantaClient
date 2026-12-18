/* ===== EDIT THESE ===== */
const EARLY_ACCESS = "2026-12-23T17:00:00-05:00";   // Wed Dec 23, 2026 5:00 PM Eastern: early access opens
const RELEASE_DATE = "2026-12-27T17:00:00-05:00";   // Sun Dec 27, 2026 5:00 PM Eastern: full release, public download unlocks
const SALE_ENDS    = "2027-01-01T00:00:00-05:00";   // Christmas sale banners hide after this moment
const DOWNLOAD_URL = "OrcaClient.exe";   // file the Download button saves
const VERSION      = "0.1.0";
const DISCORD_URL  = "https://discord.gg/Mg99CzgVUQ";   // every store purchase goes through a ticket here until Stripe is added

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
const PAGES = ["home", "features", "store", "download", "faq", "terms", "privacy", "refunds", "settings"];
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
    setTimeout(showAgree, 320);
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

/* skip link: "#main" is not a page, so focus <main> instead of letting the router send people home */
const skip = $(".skip");
if (skip) skip.addEventListener("click", e => { e.preventDefault(); $("#main").focus(); });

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
  if (!page || !page.dataset.page.match(/terms|privacy|refunds/)) return;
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
  const early = Date.now() < new Date(EARLY_ACCESS).getTime();
  const target = early ? EARLY_ACCESS : RELEASE_DATE;
  const rem = new Date(target) - Date.now();
  const note = $("#cdNote"), label = $("#cdLabel");
  if (isNaN(rem)) return;
  if (label) label.textContent = early ? "Early access opens in" : rem > 0 ? "Full release in" : "Orca is out";
  $$(".ms").forEach(m => {
    const at = new Date(m.dataset.at).getTime(), done = Date.now() >= at;
    m.classList.toggle("done", done);
    m.classList.toggle("next", !done && m.dataset.at === target);
    const st = $(".ms-state", m); if (st) st.textContent = done ? "Live" : m.dataset.at === target ? "Up next" : "Coming";
    const lt = $(".ms-local", m); if (lt) lt.textContent = new Date(at).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " your time";
  });
  const t = Math.max(0, Math.floor(rem / 1000));
  const v = [Math.floor(t / 86400), Math.floor(t % 86400 / 3600), Math.floor(t % 3600 / 60), t % 60];
  ["D", "H", "M", "S"].forEach((k, i) => { const el = $("#cd" + k); if (el) el.textContent = String(v[i]).padStart(2, "0"); });
  if (note) note.textContent = rem <= 0 ? "It's out now." :
    (early ? "Early access" : "Full release") + " · " + new Date(target).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) + " your time";
  tickSale();
  updateDl();
}
/* ---------- Christmas sale ---------- */
const SALE_OFF = Math.max(0, ...STORE_PLANS.filter(p => p.oldPrice > p.price).map(p => Math.round((1 - p.price / p.oldPrice) * 100)));
$$("[data-sale-off]").forEach(el => el.textContent = SALE_OFF + "%");
function tickSale() {
  const rem = new Date(SALE_ENDS) - Date.now();
  const on = rem > 0 && SALE_OFF > 0;
  $$(".sale").forEach(el => el.hidden = !on);
  if (!on) return;
  const t = Math.floor(rem / 1000), d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60);
  $$("[data-sale-left]").forEach(el => el.textContent = d > 0 ? d + "d " + h + "h left" : h + "h " + String(m).padStart(2, "0") + "m left");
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
      dl.removeAttribute("aria-disabled"); dl.removeAttribute("tabindex");
    }
  } else {
    const t = Math.max(0, Math.floor((new Date(RELEASE_DATE) - Date.now()) / 1000));
    const p = n => String(n).padStart(2, "0");
    dl.classList.add("locked");
    dl.removeAttribute("href"); dl.removeAttribute("download");
    dl.setAttribute("aria-disabled", "true"); dl.tabIndex = 0;
    dl.textContent = "Locked - unlocks in " + Math.floor(t / 86400) + "d " + p(Math.floor(t % 86400 / 3600)) + "h " + p(Math.floor(t % 3600 / 60)) + "m " + p(t % 60) + "s";
  }
}
const dlBtn = $("#dlBtn");
if (dlBtn) dlBtn.addEventListener("click", e => {
  if (!isReleased()) { e.preventDefault(); toast("Not out yet. The download unlocks when the timer reaches zero."); }
  else toast("Your download is starting...");
});
// an <a> without href ignores Enter, so the locked button needs this to show its message
if (dlBtn) dlBtn.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && !isReleased()) { e.preventDefault(); dlBtn.click(); } });
updateDl();
$$("[data-soon]").forEach(a => a.onclick = e => { e.preventDefault(); toast("Link coming soon."); });
$$(".year").forEach(y => y.textContent = new Date().getFullYear());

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
    else { buy.href = DISCORD_URL; buy.target = "_blank"; buy.rel = "noopener"; buy.title = "Opens our Discord. Make a ticket to buy."; }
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
    if (r > 0.3 && r < 0.55) s.classList.add("tw");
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
    const n = Math.round(Math.min(80, W / 18));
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
  /* bulb colours: [centre, body, glow]. Add or swap rows to change them */
  const COLS = [
    ["#FFFFFF", "#FFE9C4", "#FFD9A0"],   // warm white
    ["#F1ECFF", "var(--acc-hi)", "var(--acc-hi)"],   // theme colour, light
    ["#FFFFFF", "#FFE9C4", "#FFD9A0"],   // warm white
    ["var(--acc-hi)", "var(--acc)", "var(--acc)"]    // theme colour, deep
  ];
  function build() {
    const W = innerWidth, small = W < 700;
    const n = Math.max(2, Math.round(W / (small ? 130 : 210)));
    const seg = W / n, per = small ? 3 : 4, sag = small ? 11 : 15, top = 2, H = 56;
    let defs = "", wire = "M0 " + top, bulbs = "", hooks = "", k = 0;
    COLS.forEach((c, i) => {
      defs += '<radialGradient id="lgB' + i + '" cx=".5" cy=".42" r=".65"><stop offset="0" style="stop-color:' + c[0] + '"/><stop offset="1" style="stop-color:' + c[1] + '"/></radialGradient>' +
        '<radialGradient id="lgG' + i + '"><stop offset="0" style="stop-color:' + c[2] + '" stop-opacity=".55"/><stop offset=".4" style="stop-color:' + c[2] + '" stop-opacity=".18"/><stop offset="1" style="stop-color:' + c[2] + '" stop-opacity="0"/></radialGradient>';
    });
    for (let i = 0; i < n; i++) {
      const x0 = i * seg;
      wire += " Q" + (x0 + seg / 2).toFixed(1) + " " + (top + sag * 2) + " " + (x0 + seg).toFixed(1) + " " + top;
      if (i) hooks += '<circle cx="' + x0.toFixed(1) + '" cy="' + top + '" r="2.2" fill="#4A4266"/>';
      for (let j = 0; j < per; j++, k++) {
        const t = (j + 0.5) / per;
        const x = x0 + seg * t, y = top + 4 * sag * t * (1 - t);
        const tilt = (0.5 - t) * 22;                 // bulbs lean with the curve of the wire
        const c = k % COLS.length;
        const timing = "--d:3.6s;--dl:-" + ((k % 6) * 0.6).toFixed(1) + "s";   // soft wave along the string
        bulbs += '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + tilt.toFixed(1) + ')">' +
          '<circle class="lg-glow" cy="12" r="18" fill="url(#lgG' + c + ')" style="' + timing + '"/>' +
          '<rect x="-2.5" y="-1" width="5" height="6" rx="1.5" fill="#2A2440"/>' +
          '<path class="lg-body" fill="url(#lgB' + c + ')" style="' + timing + '" d="M0 4.5C3.2 4.5 4.6 7.5 4.3 11C4 14.5 1.8 17.5 0 19C-1.8 17.5 -4 14.5 -4.3 11C-4.6 7.5 -3.2 4.5 0 4.5Z"/>' +
          "</g>";
      }
    }
    host.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" focusable="false"><defs>' + defs + "</defs>" +
      '<path d="' + wire + '" fill="none" stroke="#4A4266" stroke-width="1.4"/>' +
      bulbs + hooks + "</svg>";
  }
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  build();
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

/* ---------- toc scroll spy ---------- */
let tocTick = false;
addEventListener("scroll", () => {
  if (tocTick) return; tocTick = true;
  requestAnimationFrame(() => { tocTick = false; activeTocLink(); });
}, { passive: true });

/* ---------- site settings ---------- */
(function settings() {
  const root = document.documentElement;
  const switches = $$("[data-set]"), swatches = $$("[data-theme-pick]");
  const snowBtn = $("#snowBtn");          // the footer button already controls the snow
  const save = (k, v) => { try { localStorage.setItem("orca_" + k, v); } catch (e) {} };
  const isOn = k => k === "snow"
    ? !!snowBtn && !snowBtn.hidden && snowBtn.getAttribute("aria-pressed") === "true"
    : !root.classList.contains("no-" + k);
  function paint() {
    switches.forEach(s => s.setAttribute("aria-checked", isOn(s.dataset.set) ? "true" : "false"));
    const theme = root.dataset.theme || "violet";
    swatches.forEach(b => b.setAttribute("aria-pressed", b.dataset.themePick === theme ? "true" : "false"));
  }
  function setOn(k, on) {
    if (k === "snow") { if (isOn(k) !== on && snowBtn) snowBtn.click(); }
    else { root.classList.toggle("no-" + k, !on); save(k, on ? "on" : "off"); }
    paint();
  }
  function setTheme(name) { root.dataset.theme = name; save("theme", name); paint(); }
  switches.forEach(s => s.addEventListener("click", () => setOn(s.dataset.set, !isOn(s.dataset.set))));
  swatches.forEach(b => b.addEventListener("click", () => setTheme(b.dataset.themePick)));
  if (snowBtn) {
    snowBtn.addEventListener("click", () => setTimeout(paint, 0));
    if (snowBtn.hidden) $$('[data-set="snow"]').forEach(s => { s.disabled = true; });
  }
  const reset = $("#setReset");
  if (reset) reset.onclick = () => {
    ["snow", "lights", "scenery", "motion"].forEach(k => setOn(k, true));
    setTheme("violet");
    toast("Settings reset.");
  };
  paint();
})();

route();
/* ---------- ToS + Privacy agreement: once per visit (survives refresh, asks again in a new tab or visit) ---------- */
function showAgree() {
  const dlg = $("#agree");
  let agreed = false;
  try { agreed = sessionStorage.getItem("orca_agreed") === "1"; } catch (e) {}
  if (!dlg || agreed || dlg.open || typeof dlg.showModal !== "function") return;
  const box = $("#agreeBox"), ok = $("#agreeOk");
  let back = location.hash;
  box.checked = false; ok.disabled = true;
  box.onchange = () => ok.disabled = !box.checked;
  const lockOn = on => document.body.classList.toggle("lock", on);
  const open = () => { dlg.classList.remove("docked", "closing"); if (dlg.open) dlg.close(); dlg.showModal(); lockOn(true); };
  const finish = () => {
    try { sessionStorage.setItem("orca_agreed", "1"); } catch (e) {}
    dlg.classList.add("closing"); lockOn(false);
    setTimeout(() => { dlg.close(); dlg.classList.remove("closing", "docked"); }, REDUCED ? 0 : 220);
  };
  dlg.addEventListener("cancel", e => e.preventDefault());   // Esc can't skip it
  ok.onclick = finish;
  $("#agreeDockOk").onclick = finish;
  $("#agreeLeave").onclick = () => { location.href = "about:blank"; };
  $("#agreeBack").onclick = () => { location.hash = back || "#/home"; open(); };
  $$("[data-read]", dlg).forEach(a => a.onclick = e => {
    e.preventDefault();
    back = location.hash;
    $("#agreeDoc").textContent = a.dataset.read === "terms" ? "Terms of Service" : "Privacy Policy";
    dlg.close(); dlg.classList.add("docked"); dlg.show(); lockOn(false);   // docked bar, page readable behind it
    location.hash = "#/" + a.dataset.read;
  });
  open();
}

/* ---------- people running the client (fixed daily schedule, Eastern time) ---------- */
const LIVE_SCHEDULE = [   // [hour, minute, count] from that time until the next row; wraps past midnight
  [7, 54, 1], [8, 0, 2], [9, 40, 1], [10, 44, 0], [15, 0, 1], [17, 0, 0], [20, 0, 2], [22, 0, 1], [22, 34, 0],
];
function liveCount(h, m) {
  const t = h * 60 + m;
  let n = LIVE_SCHEDULE[LIVE_SCHEDULE.length - 1][2];
  for (const [hh, mm, c] of LIVE_SCHEDULE) if (t >= hh * 60 + mm) n = c;
  return n;
}
function easternHM() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const get = k => +parts.find(p => p.type === k).value;
  return [get("hour") % 24, get("minute")];
}
function tickLive() {
  const el = $("#live"); if (!el) return;
  let n = 0;
  try { n = liveCount(...easternHM()); } catch (e) {}
  $("#liveN").textContent = n;
  $("#liveTxt").textContent = (n === 1 ? "person" : "people") + " running Orca right now";
  el.classList.toggle("on", n > 0);
}
tickLive(); setInterval(tickLive, 30000);
