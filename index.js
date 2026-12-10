const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = matchMedia("(hover: hover)").matches;
const isM = matchMedia("(max-width:760px)").matches; // mobile uses mobile.js; skip heavy desktop effects

/* ---------- Liquid glass: a clear pane that bends and splits the colours of whatever is behind its
   edges (Chrome, Edge, Android). Other browsers keep the frosted blur from the CSS.
   Used by the desktop header and by mobile.js. ---------- */
function liquidGlass(el, id, { blur = 0, bend = -170 } = {}) {
  if (!el || !/Chrome\/\d/.test(navigator.userAgent)) return;
  const NS = "http://www.w3.org/2000/svg", host = document.createElementNS(NS, "svg");
  host.setAttribute("width", "0"); host.setAttribute("height", "0"); host.setAttribute("aria-hidden", "true"); host.style.position = "absolute";
  document.body.append(host);
  const only = (row) => [0, 1, 2].map((i) => (i === row ? [0, 1, 2, 3, 4].map((j) => (j === i ? 1 : 0)).join(" ") : "0 0 0 0 0")).join(" ") + " 0 0 0 1 0";
  const build = () => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h) return;
    // displacement map: red = sideways push, blue = up / down push, grey middle = no push
    const r = h / 2, edge = Math.min(w, h) * 0.035;
    const box = `width="${w}" height="${h}" rx="${r}"`;
    const map = `<svg xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="red"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="blue"/></linearGradient></defs><rect width="${w}" height="${h}" fill="#000"/><rect ${box} fill="url(#r)"/><rect ${box} fill="url(#b)" style="mix-blend-mode:difference"/><rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${r}" fill="rgb(128,128,128)" fill-opacity="0.93" style="filter:blur(11px)"/></svg>`;
    const split = (n, scale) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="B" result="d${n}"/><feColorMatrix in="d${n}" type="matrix" values="${only(n)}" result="c${n}"/>`;
    host.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="data:image/svg+xml,${encodeURIComponent(map)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>${split(0, bend)}${split(1, bend + 10)}${split(2, bend + 20)}<feBlend in="c0" in2="c1" mode="screen" result="rg"/><feBlend in="rg" in2="c2" mode="screen" result="out"/><feGaussianBlur in="out" stdDeviation="0.5"/></filter>`;
    el.style.backdropFilter = `url(#${id})${blur ? ` blur(${blur}px)` : ""} saturate(1.4)`;
    el.classList.add("is-liquid");
  };
  new ResizeObserver(build).observe(el);
  build();
}

/* ---------- Intro: boot log, code rain + embers, fire-filled name, shutters split open ---------- */
(() => {
  const el = $("#intro");
  if (!el) return;
  if (!root.classList.contains("intro-on")) return el.remove();
  const cvs = $("#rain"), g = cvs.getContext("2d"), nameEl = $("#intro-name"), pct = $("#intro-pct"), bar = $(".intro-bar i"), log = $("#it-log"), shade = $(".it-shade");
  const TXT = "HADES", POOL = "ABDEFHKLNPRSTXZ0123456789#$", GL = "01{}<>/=+*;:#$%&[]()", FS = 18, DUR = 3000;
  const LOG = [[0, "> boot hades.sys"], [0.18, "> mount html css js ... ok"], [0.38, "> import react ... ok"], [0.56, "> load python, java ... ok"], [0.76, "> compile portfolio ... ok"], [0.97, "> access granted"]];
  nameEl.innerHTML = [...TXT].map((c) => `<span class="ch" data-ch="${c}">${c}</span>`).join("");
  const letters = $$(".ch", nameEl);
  let W, H, drops, embers, t0 = performance.now(), done = false, raf, line = 0, ring = 0, tick = 0;
  const ember = (anywhere) => ({ x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10, v: 0.6 + Math.random() * 2.4, r: 0.6 + Math.random() * 1.6, s: Math.random() * 7 });
  function fit() {
    const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cvs.width = W * d; cvs.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    g.font = `${FS - 4}px 'Geist Mono', monospace`; g.textAlign = "center";
    drops = Array.from({ length: Math.ceil(W / FS) }, () => -Math.random() * 30);
    embers = Array.from({ length: Math.min(110, Math.ceil(W / 11)) }, () => ember(true));
  }
  fit(); addEventListener("resize", fit);
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const finish = () => {
    el.classList.add("out"); root.classList.remove("intro");
    setTimeout(() => { cancelAnimationFrame(raf); removeEventListener("resize", fit); el.remove(); root.classList.remove("intro-on"); }, 1450);
  };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const e = ease(Math.min((now - t0) / DUR, 1));
    // fade old trails without painting a solid background, so the shutters can open behind
    g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over"; g.fillStyle = `rgba(255,${110 + Math.round(e * 40)},70,.8)`;
    for (let i = 0; i < drops.length; i++) {
      const y = drops[i] * FS;
      g.fillText(GL[(Math.random() * GL.length) | 0], i * FS + FS / 2, y);
      drops[i] += 0.3 + (i % 4) * 0.12 + e * 0.7;
      if (y > H && Math.random() > 0.975) drops[i] = 0;
    }
    for (let i = 0; i < embers.length; i++) {
      const p = embers[i]; p.y -= p.v * (0.7 + e * 2); p.x += Math.sin(now / 400 + p.s) * 0.6;
      if (p.y < -10) embers[i] = ember(false);
      g.fillStyle = `rgba(255,${(60 + p.r * 35) | 0},35,${Math.max(0, p.y / H).toFixed(2)})`;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    if (ring) { // shockwave when the name is complete
      const a = (now - ring) / 700;
      if (a < 1) { g.strokeStyle = `rgba(255,130,70,${1 - a})`; g.lineWidth = 2 + 14 * (1 - a); g.beginPath(); g.arc(W / 2, H / 2, a * Math.max(W, H) * 0.75, 0, 7); g.stroke(); }
    }
    // letters scramble, then slam in one after another
    const swap = ++tick % 4 === 0;
    letters.forEach((s, i) => {
      if (s.classList.contains("lock")) return;
      if (e >= 0.16 + i * 0.17) { s.textContent = s.dataset.ch = TXT[i]; s.classList.add("lock"); }
      else if (swap) s.textContent = s.dataset.ch = POOL[(Math.random() * POOL.length) | 0];
    });
    while (line < LOG.length && e >= LOG[line][0]) log.textContent += LOG[line++][1] + "\n";
    pct.textContent = Math.round(e * 100) + "%";
    for (const t of [bar, shade, ...letters]) t.style.setProperty("--p", e.toFixed(3));
    if (e >= 1 && !done) {
      done = true; ring = now; nameEl.classList.add("boom"); $("#it-state").textContent = "ready";
      setTimeout(finish, 800);
    }
  }
  raf = requestAnimationFrame(frame);
  const skip = () => { t0 -= DUR; };
  addEventListener("pointerdown", skip, { once: true }); addEventListener("keydown", skip, { once: true });
})();

$("#year").textContent = new Date().getFullYear();

// Tech strip: duplicate items so the loop has no gap
$$(".strip-track").forEach((t) => (t.innerHTML += t.innerHTML));

/* ---------- Letter-matrix background: base layer + brighter cursor glow layer ---------- */
const cv = $("#matrix"), cx = cv.getContext("2d"), gv = $("#glow"), gx = gv.getContext("2d");
const S = 26, R = 210, CH = "01{}<>/=+*;:#$%&[]()".split("");
let cols, rows, chars, base, flash, ink = [28, 30, 34], hot = [40, 70, 255], bg = "#ececee", dpr = 1, last = 0, halo = 0.2;
let mx = -999, my = -999, sx = -999, sy = -999, power = 0, inside = false;
const ripples = [], rc = () => CH[(Math.random() * CH.length) | 0], rgbOf = (s) => s.split(",").map(Number);
function matrixColor() {
  const cs = getComputedStyle(root);
  ink = rgbOf(cs.getPropertyValue("--matrix")); hot = rgbOf(cs.getPropertyValue("--hot")); bg = cs.getPropertyValue("--bg").trim() || bg; halo = parseFloat(cs.getPropertyValue("--halo")) || 0.2;
  if (chars) draw();
}
function size() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  for (const c of [cv, gv]) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
  gx.textAlign = "center"; gx.textBaseline = "middle";
  cols = Math.ceil(innerWidth / S); rows = Math.ceil(innerHeight / S);
  const n = cols * rows;
  chars = Array.from({ length: n }, rc);
  base = Float32Array.from({ length: n }, () => 0.06 + Math.random() * 0.16);
  flash = new Float32Array(n);
  draw();
}
function draw() {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.clearRect(0, 0, innerWidth, innerHeight);
  cx.font = "12px 'Geist Mono', monospace"; cx.textAlign = "center"; cx.textBaseline = "middle";
  for (let i = 0; i < chars.length; i++) {
    cx.fillStyle = `rgba(${ink},${Math.min(base[i] + flash[i] * 0.55, 0.9).toFixed(3)})`;
    cx.fillText(chars[i], (i % cols) * S + S / 2, Math.floor(i / cols) * S + S / 2);
  }
}
// the glow layer hides the dim base letter of a cell, then redraws it bigger, bolder and tinted
const cover = (c, r) => { gx.fillStyle = bg; gx.fillRect(c * S - 1, r * S - 1, S + 2, S + 2); };
function glyph(c, r, k) {
  const i = r * cols + c, m = Math.min(1, k * 1.5), col = ink.map((v, j) => Math.round(v + (hot[j] - v) * m));
  gx.font = `${k > 0.5 ? 600 : 400} ${(12 + k * 12).toFixed(1)}px 'Geist Mono', monospace`;
  gx.fillStyle = `rgba(${col},${Math.min(base[i] + flash[i] * 0.55 + k * 0.95, 1).toFixed(3)})`;
  if (k > 0.45) { gx.shadowColor = `rgba(${hot},.85)`; gx.shadowBlur = 16 * k; }
  gx.fillText(chars[i], c * S + S / 2, r * S + S / 2); gx.shadowBlur = 0;
}
function fx(now) {
  gx.setTransform(dpr, 0, 0, dpr, 0, 0); gx.clearRect(0, 0, innerWidth, innerHeight);
  for (let n = ripples.length - 1; n >= 0; n--) { // click ripple: a ring of lit letters
    const p = ripples[n], age = now - p.t, life = 1300;
    if (age > life) { ripples.splice(n, 1); continue; }
    const rad = age * 0.5, w = 90, f = 1 - age / life, rr = rad + w;
    for (let r = Math.max(0, Math.floor((p.y - rr) / S)); r <= Math.min(rows - 1, Math.floor((p.y + rr) / S)); r++)
      for (let c = Math.max(0, Math.floor((p.x - rr) / S)); c <= Math.min(cols - 1, Math.floor((p.x + rr) / S)); c++) {
        const d = Math.abs(Math.hypot(c * S + S / 2 - p.x, r * S + S / 2 - p.y) - rad);
        if (d < w) { cover(c, r); glyph(c, r, (1 - d / w) ** 2 * f * 0.9); }
      }
  }
  if (power < 0.01) return;
  const cells = [];
  for (let r = Math.max(0, Math.floor((sy - R) / S)); r <= Math.min(rows - 1, Math.floor((sy + R) / S)); r++)
    for (let c = Math.max(0, Math.floor((sx - R) / S)); c <= Math.min(cols - 1, Math.floor((sx + R) / S)); c++) {
      const t = 1 - Math.hypot(c * S + S / 2 - sx, r * S + S / 2 - sy) / R;
      if (t > 0) cells.push(c, r, power * t * t * (3 - 2 * t));
    }
  for (let j = 0; j < cells.length; j += 3) cover(cells[j], cells[j + 1]);
  const g = gx.createRadialGradient(sx, sy, 0, sx, sy, R * 1.3);
  g.addColorStop(0, `rgba(${hot},${(halo * power).toFixed(3)})`); g.addColorStop(1, `rgba(${hot},0)`);
  gx.fillStyle = g; gx.fillRect(sx - R * 1.3, sy - R * 1.3, R * 2.6, R * 2.6);
  for (let j = 0; j < cells.length; j += 3) glyph(cells[j], cells[j + 1], cells[j + 2]);
}
function frame(t) {
  requestAnimationFrame(frame);
  sx += (mx - sx) * 0.28; sy += (my - sy) * 0.28; power += ((inside ? 1 : 0) - power) * 0.12;
  if (t - last >= 70) {
    last = t;
    for (let k = 0; k < chars.length * 0.01; k++) { const i = (Math.random() * chars.length) | 0; chars[i] = rc(); flash[i] = 1; }
    if (power > 0.05) {
      const c0 = Math.floor(sx / S), r0 = Math.floor(sy / S);
      for (let k = 0; k < 14; k++) {
        const c = c0 + ((Math.random() * 15) | 0) - 7, r = r0 + ((Math.random() * 15) | 0) - 7;
        if (c >= 0 && c < cols && r >= 0 && r < rows) { chars[r * cols + c] = rc(); flash[r * cols + c] = 1; }
      }
    }
    for (let i = 0; i < flash.length; i++) flash[i] *= 0.8;
    draw();
  }
  fx(t);
}
size();
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(size, 150); });
if (!reduce && !isM) {
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; if (!inside) { sx = mx; sy = my; inside = mouse; } }, { passive: true });
  root.addEventListener("pointerleave", () => { inside = false; });
  addEventListener("pointerdown", (e) => ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() }));
  requestAnimationFrame(frame);
}

/* ---------- Theme switch (circle wipe where you click) ---------- */
const tbtn = $("#theme"), tlabel = $("#theme-label");
function applyTheme(t) {
  root.dataset.theme = t;
  tlabel.textContent = t === "dark" ? "Light" : "Dark";
  tbtn.setAttribute("aria-label", `Switch to ${t === "dark" ? "light" : "dark"} theme`);
  try { localStorage.setItem("theme2", t); } catch {}
  matrixColor();
}
applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
tbtn.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  if (!document.startViewTransition || reduce) return applyTheme(next);
  const b = tbtn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => applyTheme(next)).ready.then(() =>
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 700, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" }));
});

/* ---------- Nav: sliding indicator, active section, mobile menu ---------- */
const navLinks = $("#nav-links"), links = $$("a", navLinks);
const ind = document.createElement("span"); ind.className = "nav-ind"; navLinks.prepend(ind);
let current = links[0];
function moveInd(a) {
  if (!a || !ind.offsetParent && getComputedStyle(navLinks).display === "none") return;
  ind.style.width = a.offsetWidth + "px"; ind.style.transform = `translateX(${a.offsetLeft}px)`; ind.style.opacity = 1;
}
const sectionIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    current = links.find((l) => l.getAttribute("href") === `#${en.target.id}`);
    links.forEach((l) => { l.classList.toggle("is-active", l === current); l.toggleAttribute("aria-current", l === current); if (l === current) l.setAttribute("aria-current", "location"); });
    moveInd(current);
  });
}, { rootMargin: "-40% 0px -55% 0px" });
links.forEach((l) => { const s = $(l.getAttribute("href")); if (s) sectionIO.observe(s); });
addEventListener("resize", () => moveInd(current));
document.fonts?.ready.then(() => moveInd(current));

const menu = $("#menu");
const closeMenu = () => { menu.setAttribute("aria-expanded", "false"); navLinks.classList.remove("open"); };
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!open)); navLinks.classList.toggle("open", !open);
});
links.forEach((l) => l.addEventListener("click", closeMenu));
addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

/* ---------- Headings rise out of a mask when you reach them ---------- */
$$("[data-reveal]").forEach((h) => { h.innerHTML = `<span class="line"><span>${h.innerHTML}</span></span>`; });
const revealIO = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }), { threshold: 0.3 });
$$("[data-reveal], .deck, .code, .promises").forEach((el) => revealIO.observe(el));

/* ---------- Scroll progress ---------- */
const bar = $(".progress"); let ticking = false;
function progress() { const m = root.scrollHeight - innerHeight; bar.style.setProperty("--p", m > 0 ? Math.min(scrollY / m, 1).toFixed(4) : 0); ticking = false; }
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(progress); } }, { passive: true });
progress();

/* ---------- Cursor spotlight on cards, tilt + B&W wipe on the portrait ---------- */
if (mouse) {
  $$(".spot").forEach((el) => el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px");
  }));
  const pc = $("#pcard");
  pc.addEventListener("pointermove", (e) => {
    const r = pc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    pc.style.setProperty("--ry", ((x - 0.5) * 10).toFixed(2) + "deg"); pc.style.setProperty("--rx", ((0.5 - y) * 10).toFixed(2) + "deg");
  });
  pc.addEventListener("pointerleave", () => { pc.style.setProperty("--rx", "0deg"); pc.style.setProperty("--ry", "0deg"); });
}

/* ---------- Hades mode: hover = heavy lens, click / tap / H = full portrait, Esc = exit ---------- */
(() => {
  const box = $("#pimg"), alt = $(".alt", box), lens = $(".lens", box), cvs = $("#alt-fx"), g = cvs.getContext("2d"), hint = $("#p-hint");
  const buf = document.createElement("canvas"), b = buf.getContext("2d"); // glyph layer, redrawn slowly
  const GL = "01{}<>/=+*;:#$%&[]()", C = 18, IDLE = mouse ? "hover me" : "tap me";
  const tgt = { x: 0, y: 0 }, pos = { x: 0, y: 0 };
  let w = 0, h = 0, raf = 0, lastGrid = 0, prev = 0, embers = [], sparks = [], custom = false;
  const full = () => box.classList.contains("full");

  $("#alt-img").src = $("#me-img").src;
  // Optional: put your own picture named profile-hero.png beside index.html and the lens will show it
  const own = new Image();
  own.onload = () => { $("#alt-img").src = own.src; alt.classList.add("custom"); custom = true; };
  own.src = "profile-hero.png";

  const say = () => { hint.textContent = full() ? "hades mode on" : box.classList.contains("on") ? "click to go full" : IDLE; };
  const place = () => { for (const t of [alt, lens]) { t.style.setProperty("--mx", pos.x.toFixed(1) + "px"); t.style.setProperty("--my", pos.y.toFixed(1) + "px"); } };
  function move(e, snap) {
    const r = box.getBoundingClientRect(); tgt.x = e.clientX - r.left; tgt.y = e.clientY - r.top;
    if (snap || reduce) { pos.x = tgt.x; pos.y = tgt.y; place(); }
  }
  const spark = (x, y, vx, vy, life) => { if (sparks.length < 110) sparks.push({ x, y, vx, vy, life, max: life }); };

  // glyph grid: the lens lights up the characters near it, full mode sends a scan band down the portrait
  function grid(now) {
    b.clearRect(0, 0, w, h);
    const f = full(), dim = custom ? 0.45 : 1, scan = ((now / 9) % (h + 160)) - 80;
    b.font = "500 13px 'Geist Mono', monospace"; b.textAlign = "center";
    for (let cy = C / 2; cy < h; cy += C) for (let cx = C / 2; cx < w; cx += C) {
      const lit = f ? Math.max(0, 1 - Math.abs(cy - scan) / 70) : Math.max(0, 1 - Math.hypot(cx - pos.x, cy - pos.y) / 110);
      if (Math.random() > 0.2 + lit * 0.55) continue;
      b.fillStyle = `rgba(255,${(120 + lit * 110) | 0},70,${((0.12 + Math.random() * 0.25 + lit * 0.45) * dim).toFixed(2)})`;
      b.fillText(GL[(Math.random() * GL.length) | 0], cx, cy + 4);
    }
  }
  function paint(now) {
    raf = box.matches(".on, .full") && !reduce ? requestAnimationFrame(paint) : 0;
    const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
    const px = pos.x, py = pos.y, ease = Math.min(1, dt * 12);
    pos.x += (tgt.x - pos.x) * ease; pos.y += (tgt.y - pos.y) * ease; place();
    // moving the lens throws sparks
    if (!full() && Math.hypot(pos.x - px, pos.y - py) > 1.5) for (let i = 0; i < 2; i++)
      spark(pos.x + (Math.random() - 0.5) * 36, pos.y + (Math.random() - 0.5) * 36, (Math.random() - 0.5) * 30, -30 - Math.random() * 50, 0.6 + Math.random() * 0.5);
    if (now - lastGrid > 90) { lastGrid = now; grid(now); }
    g.clearRect(0, 0, w, h); g.drawImage(buf, 0, 0, w, h);
    const dim = custom ? 0.45 : 1;
    for (const p of embers) {
      p.y -= p.v * 22 * dt; p.x += Math.sin(now / 300 + p.v * 9) * 16 * dt;
      if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
      g.fillStyle = `rgba(255,${(150 + p.r * 30) | 0},60,${(0.9 * dim).toFixed(2)})`; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.life -= dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy *= 0.985;
      const a = s.life / s.max;
      g.fillStyle = `rgba(255,120,40,${(a * 0.25 * dim).toFixed(2)})`; g.beginPath(); g.arc(s.x, s.y, 3.2 * a + 1, 0, 7); g.fill();
      g.fillStyle = `rgba(255,214,140,${(a * dim).toFixed(2)})`; g.beginPath(); g.arc(s.x, s.y, 1.3 * a + 0.4, 0, 7); g.fill();
    }
  }
  function wake() {
    if (!w || w !== box.clientWidth) {
      w = box.clientWidth; h = box.clientHeight; const d = Math.min(devicePixelRatio || 1, 2);
      for (const c of [cvs, buf]) { c.width = w * d; c.height = h * d; }
      g.setTransform(d, 0, 0, d, 0, 0); b.setTransform(d, 0, 0, d, 0, 0);
      embers = Array.from({ length: 34 }, () => ({ x: Math.random() * w, y: Math.random() * h, v: 1 + Math.random() * 3, r: 0.7 + Math.random() * 1.8 }));
      lastGrid = 0;
    }
    if (!raf) { prev = performance.now(); raf = requestAnimationFrame(paint); }
  }
  function ignite() { // one-shot glitch + ember burst when full mode turns on
    box.classList.add("ignite"); setTimeout(() => box.classList.remove("ignite"), 650);
    if (!reduce) for (let i = 0; i < 46; i++) spark(Math.random() * w, h * (0.55 + Math.random() * 0.45), (Math.random() - 0.5) * 50, -60 - Math.random() * 140, 0.8 + Math.random() * 0.9);
  }
  function setFull(v) {
    if (v === full()) return;
    box.classList.toggle("full", v); box.setAttribute("aria-pressed", String(v));
    if (v) { wake(); ignite(); }
    say();
  }

  say();
  box.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; move(e, true); box.classList.add("on"); say(); wake(); });
  box.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const first = !box.classList.contains("on"); move(e, first);
    if (first) { box.classList.add("on"); say(); }
    wake();
  });
  // leaving only closes the lens; full mode stays on until you click again, press H, or press Esc
  box.addEventListener("pointerleave", (e) => { if (e.pointerType !== "mouse") return; box.classList.remove("on"); say(); });
  box.addEventListener("click", (e) => { if (e.detail) move(e, true); setFull(!full()); });
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFull(!full()); } });
  addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || $("dialog[open]") || root.classList.contains("intro-on")) return;
    if (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
    if (e.key === "Escape") setFull(false);
    else if (e.key.toLowerCase() === "h") {
      const r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) box.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      setFull(!full());
    }
  });
})();

/* ---------- Rotating role with a scramble effect ---------- */
const roleEl = $("#role"), roles = ["Front-end Builder", "Beginner Web Dev", "Python & Java Learner", "Small-project Helper"];
function scramble(text) {
  const pool = "abcdefghijklmnopqrstuvwxyz0123456789<>/{}"; let f = 0; const total = 20;
  const id = setInterval(() => {
    roleEl.textContent = [...text].map((c, i) => (c === " " || i < (f / total) * text.length ? c : pool[(Math.random() * pool.length) | 0])).join("");
    if (++f > total) { clearInterval(id); roleEl.textContent = text; }
  }, 32);
}
if (!reduce) { let k = 0; setInterval(() => scramble(roles[(k = (k + 1) % roles.length)]), 3200); }

/* ---------- Skill cards: reveal one by one + 3D tilt ---------- */
const skillIO = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }), { threshold: 0.2 });
$$(".skill").forEach((s) => {
  skillIO.observe(s);
  s.addEventListener("animationend", (e) => { if (e.target === s) s.classList.remove("enter"); });
  if (!mouse || reduce) return;
  s.addEventListener("pointermove", (e) => {
    const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    s.style.setProperty("--ry", ((x - 0.5) * 7).toFixed(2) + "deg"); s.style.setProperty("--rx", ((0.5 - y) * 6).toFixed(2) + "deg");
  });
  s.addEventListener("pointerleave", () => { s.style.setProperty("--rx", "0deg"); s.style.setProperty("--ry", "0deg"); });
});

/* ---------- Skill filters + typing terminal ---------- */
const skCmd = $("#sk-cmd"), skCount = $("#sk-count"), FLAGS = { all: "--all", front: "--front-end", back: "--back-end", lang: "--languages", tool: "--tools" };
let typer;
function typeCmd(text, count) {
  clearInterval(typer); skCount.textContent = count;
  if (reduce) return (skCmd.textContent = text);
  let n = 0;
  typer = setInterval(() => { skCmd.textContent = text.slice(0, ++n); if (n >= text.length) clearInterval(typer); }, 28);
}
const chips = $$(".chip"), skills = $$(".skill");
chips.forEach((c) => c.addEventListener("click", () => {
  chips.forEach((x) => { x.classList.toggle("on", x === c); x.setAttribute("aria-pressed", String(x === c)); });
  let n = 0;
  skills.forEach((s) => {
    const show = c.dataset.f === "all" || s.dataset.cat === c.dataset.f;
    s.hidden = !show;
    if (!show) return;
    const order = n++;
    if (!reduce) { s.classList.remove("enter"); void s.offsetWidth; s.style.setProperty("--d", order * 70); s.classList.add("in", "enter"); }
  });
  typeCmd(`ls ./skills ${FLAGS[c.dataset.f]}`, `${n} files`);
}));

/* ---------- Services accordion + hover marquee ---------- */
function setRow(li, open) {
  li.classList.toggle("open", open);
  $(".row-btn", li).setAttribute("aria-expanded", String(open));
  $(".row-body", li).inert = !open;
}
$$(".row").forEach((li) => {
  const btn = $(".row-btn", li), t = $(".row-title", btn).textContent.trim();
  const m = document.createElement("span"); m.className = "row-marq"; m.setAttribute("aria-hidden", "true");
  m.innerHTML = `<span>${(t + " • ").repeat(12)}</span>`; btn.append(m);
  setRow(li, false);
  btn.addEventListener("click", () => {
    const willOpen = !li.classList.contains("open");
    $$(".row.open").forEach((o) => setRow(o, false)); setRow(li, willOpen);
  });
});
setRow($(".row"), true);

/* ---------- Copy email ---------- */
const copyBtn = $("#copy"), mail = $("#mail"), note = $("#copy-status");
copyBtn.addEventListener("click", async () => {
  const email = mail.getAttribute("href").replace("mailto:", "").split("?")[0];
  try { await navigator.clipboard.writeText(email); note.textContent = "Email copied."; }
  catch { note.textContent = "Couldn't copy. Please copy it from the button."; }
  setTimeout(() => (note.textContent = ""), 2500);
});

/* ---------- Glass header: light follows the cursor, stronger blur after scrolling ---------- */
const navEl = $(".nav"), navWrap = $(".nav-wrap");
if (!isM) liquidGlass(navEl, "lg-nav", { blur: 9, bend: -60 });
navEl.addEventListener("pointermove", (e) => { const r = navEl.getBoundingClientRect(); navEl.style.setProperty("--nx", e.clientX - r.left + "px"); navEl.style.setProperty("--ny", e.clientY - r.top + "px"); });
addEventListener("scroll", () => navWrap.classList.toggle("scrolled", scrollY > 30), { passive: true });

/* ---------- Inquiry dialog (Gmail / mail app / copy) ---------- */
const dlg = $("#inquiry"), MAIL = "joshualabrador768@gmail.com", TEMPLATE = "What I need:\n\nWhen I need it:\n\nBudget:\n";
function openInquiry(subject) {
  const su = encodeURIComponent(subject), bd = encodeURIComponent(TEMPLATE);
  $("#d-gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${MAIL}&su=${su}&body=${bd}`;
  $("#d-mail").href = `mailto:${MAIL}?subject=${su}&body=${bd}`;
  $("#dlg-sub").textContent = `Subject: ${subject}`; $("#d-note").textContent = "";
  dlg.showModal();
}
document.addEventListener("click", (e) => { const t = e.target.closest("[data-inquiry]"); if (t) { e.preventDefault(); openInquiry(t.dataset.inquiry); } });
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
$("#d-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(MAIL); $("#d-note").textContent = "Email copied."; }
  catch { $("#d-note").textContent = `Copy it here: ${MAIL}`; }
});

/* ---------- Work: tap the card tray on touch screens ---------- */
/* ---------- Projects: edit this list. Click a card to view it. ----------
   Para magdagdag ng totoong project: palitan ang title, status ("Live"), desc, tags,
   at lagyan ng live / source links at image (hal. "images/one.png").
   Sa phone, lalabas lang ang project kapag may image, live, o source na; kung wala pa, "No projects yet". */
const PROJECTS = [
  {
    "title": "Snapstack",
    "status": "Live",
    "desc": "Turn photos of class notes and slides into editable notes. Organize subjects, review with flashcards, and export study materials as PDFs.",
    "tags": [
      "react",
      "js",
      "css"
    ],
    "live": "https://snapstack-school-notebook-rosy.vercel.app/",
    "source": "https://github.com/hades123-lol/Snapstack-School-notebook",
    "image": "img/projects/snapstack.jpg"
  },
  {
    "title": "Partpile",
    "status": "Live",
    "desc": "A shared workspace for school group projects. Assign research parts, submit drafts and PDFs, review feedback, and keep the group organized.",
    "tags": [
      "react",
      "js",
      "css"
    ],
    "live": "https://partpile.vercel.app/",
    "source": "https://github.com/hades123-lol/partpile",
    "image": "img/projects/partpile.jpg"
  },
  {
    "title": "Sukli",
    "status": "Live",
    "desc": "Keep track of your baon, expenses, debts, and bills in one place. An installable budget tracker that works offline and keeps records on your device.",
    "tags": [
      "html",
      "css",
      "js"
    ],
    "live": "https://badget-tracker.vercel.app/",
    "source": "https://github.com/hades123-lol/badget-tracker",
    "image": "img/projects/sukli.jpg"
  },
  {
    "title": "Bundy",
    "status": "Live",
    "desc": "An installable OJT time card. Punch in and out, track your required hours, and print your record. Everything is saved on your own device and it works offline.",
    "tags": [
      "html",
      "css",
      "js"
    ],
    "live": "https://digital-time-card.vercel.app",
    "source": "",
    "image": "data:image/jpeg;base64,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CCCCCCCCWQu5xRhxdhZhlxqSZxxeQ+WCCYJK1kHawBC/IFX2BY7PvOOOOOOOaCCCCWAOd9VN5pxFB9FO499tOI+WCCKCCCCCCCCCCCGSmiCCCCCCCCCCCpCCCCCIDlNN9ddt9NdNNdNNZDg+WCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC0yYP7r77v3zzzzz3LDQgWWCCCCCCCCCCCCCCCiCCCCCCCCCCCCCCCCCCCgcU88888888848wwww4geWCCAEMKCCCCCCCCCCCQMMBKCCCCCCCCCCCCCEnfPPPPf8A/wD/AP8A/wD/AP8A3yWPlgghiiggggggggggggigggggggggggggggglsnPPPPPNfN/s/fPPPPLNdlggsogggggggggggggtgggggggggggggggggqPvPPPPO0/HenvPPPPPvflgggggggggggggggggiVGJDNHKAgggggggggrWwYUQYUQYUQYUQYUQbwVlggiggggggggggggiggggggggggggggggggggb+9dddceecffcPMPPFyNVggjgBACgggggggggggggggggggggggggggljPtPvPHNsvpilxLbmsz7tVggirthmghjhggggggggggggggggggggggglqGMMJHINDMFFA42LoXaSdFggnoikisoisiggggggggggggggggggggggmqHEBDPPPPPKKWyL7pZgw4ngggggggggggggggggggggggggggggggggginPQgggwwgggggjjjjDpO3vggggggggggggggggggggggggggggggggggvvnQAHIAAAAAAAAAAIgoQgnggggggggggggggggggggggggggggggggggv//EACoRAAMAAAQEBgEFAAAAAAAAAAABETFQYfAQIUHRIDBAUaHxsWBwcYGR/9oACAEDAQE/EP25n6mfoUPy1lqyh+Yx4hp6bx8CzR0Gv4glKPX5UHxXiV5H/KRuIbSG0htIbqG6nAmz2Df7Bv8AYN/sGz2DZ7Bu9g3uwbXYNrsFS6YKp3/B+e/Mwa4O2/ft844D4rKH6FZOirsynzEIQhCEIQhCEIQSHk+ogggggggggggggggjKSavkV9CxYsX9Cxf0LFixf0LFixYsKq1yeOfjAX2FMUJWTiSJHUunjAjFky3d0JJJJJJK8pVuWz5/A2wTZ8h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"
  }
];
const logos = (tags) => tags.map((k) => `<svg class="lg" role="img" aria-label="${k}"><use href="#i-${k}"/></svg>`).join("");
$$(".dcard").forEach((c, i) => {
  const p = PROJECTS[i]; if (!p) return;
  const s = $$(".dc-top span", c); s[0].textContent = p.title; s[1].textContent = p.status;
  $(".dc-tags", c).innerHTML = logos(p.tags);
  if (p.image) $(".dc-vis", c).innerHTML = `<img src="${p.image}" alt="" />`;
});
if (PROJECTS.some((p) => p.live || p.source)) {
  $(".empty-big").innerHTML = "Pick a <em>project.</em>"; $(".work-empty .lead").textContent = "Open a card to see what I made and where to find it.";
  $(".tray span:last-child").lastChild.textContent = "Open a card";
}
const viewer = $("#viewer"); let cur = 0;
function showProject(i) {
  cur = (i + PROJECTS.length) % PROJECTS.length; const p = PROJECTS[cur];
  $("#v-count").textContent = `Project ${String(cur + 1).padStart(2, "0")} / ${String(PROJECTS.length).padStart(2, "0")}`;
  $("#v-status").textContent = p.status; $("#v-title").textContent = p.title; $("#v-desc").textContent = p.desc;
  $("#v-vis").innerHTML = p.image ? `<img src="${p.image}" alt="${p.title} preview">` : "<span></span>";
  $("#v-tags").innerHTML = logos(p.tags);
  $("#v-links").innerHTML = (p.live ? `<a class="pill pill-solid" href="${p.live}" target="_blank" rel="noopener noreferrer">Live site ↗</a>` : "")
    + (p.source ? `<a class="pill" href="${p.source}" target="_blank" rel="noopener noreferrer">Source code ↗</a>` : "")
    + (p.live || p.source ? "" : `<span class="v-none">Not published yet. Links will show up here.</span>`);
}
function openProject(i) { showProject(i); if (!viewer.open) viewer.showModal(); }
$("#v-prev").addEventListener("click", () => showProject(cur - 1));
$("#v-next").addEventListener("click", () => showProject(cur + 1));
viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
const deck = $(".deck");
deck.addEventListener("click", (e) => {
  const c = e.target.closest(".dcard");
  if (c && (mouse || deck.classList.contains("pulled"))) openProject(+c.dataset.p);
  else if (!mouse) deck.classList.toggle("pulled");
});
deck.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches(".dcard")) { e.preventDefault(); openProject(+e.target.dataset.p); }
});

/* ---------- Certificates & awards: edit this list ----------
   Ilagay ang picture sa images/ folder (hal. "images/cert1.jpg"). type: "Certificate" o "Award".
   Pwede kang magdagdag o magbawas ng items, kusang aayos ang pagka-fan ng cards.
   Sa phone, lalabas lang ang item kapag may image o link na; kung wala pa, "No awards yet". */
const CERTS = [
  { title: "Certificate Title One", type: "Certificate", issuer: "Issuer name", date: "2026", desc: "What this certificate is for. Add a short description here.", image: "", link: "" },
  { title: "Award Title", type: "Award", issuer: "Issuer name", date: "2026", desc: "What this award was given for. Add a short description here.", image: "", link: "" },
  { title: "Certificate Title Two", type: "Certificate", issuer: "Issuer name", date: "2025", desc: "What this certificate is for. Add a short description here.", image: "", link: "" },
];
(() => {
  const dk = $("#cdeck"), n = CERTS.length, spread = n > 3 ? 56 : 78;
  const medal = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="m9 13-1.5 8 4.5-2 4.5 2L15 13"/></svg>';
  $("#c-total").textContent = `${n} ${n === 1 ? "item" : "items"} / click a card to open it`;
  dk.innerHTML = CERTS.map((c, i) => {
    const t = i - (n - 1) / 2, a = Math.abs(t);
    return `<div class="dcard ccard" role="button" tabindex="0" data-c="${i}" aria-label="View ${c.title}" style="--d:${i};--z:${Math.max(1, 9 - Math.round(a * 2))};--x:${t * 32}px;--y:${-30 + a * 14}px;--rot:${t * 5}deg;--hx:${t * spread}px;--hy:${-80 + a * 24}px;--hr:${t * 11}deg"><span class="cbadge mono"><b>{</b>${c.type}<b>}</b></span><div class="c-img">${c.image ? `<img src="${c.image}" alt="">` : medal}</div><h3>${c.title}</h3><p>${c.issuer} · ${c.date}</p></div>`;
  }).join("") + '<div class="tray"><span class="mono">Certificates &amp; awards</span><span class="mono"><i class="dot"></i>' + n + ' items</span></div>';
  const io = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }), { threshold: 0.3 });
  io.observe(dk); io.observe($("#term"));
  const cv = $("#cert-viewer"); let k = 0;
  function show(i) {
    k = (i + n) % n; const c = CERTS[k];
    $("#c-count").textContent = `${String(k + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
    $("#c-type").textContent = c.type; $("#c-title").textContent = c.title; $("#c-desc").textContent = `${c.issuer} · ${c.date}. ${c.desc}`;
    $("#c-vis").innerHTML = c.image ? `<img src="${c.image}" alt="${c.title}">` : medal;
    $("#c-links").innerHTML = c.link ? `<a class="pill pill-solid" href="${c.link}" target="_blank" rel="noopener noreferrer">Verify ↗</a>` : "";
  }
  const open = (i) => { show(i); if (!cv.open) cv.showModal(); };
  $("#c-prev").addEventListener("click", () => show(k - 1)); $("#c-next").addEventListener("click", () => show(k + 1));
  cv.addEventListener("click", (e) => { if (e.target === cv) cv.close(); });
  dk.addEventListener("click", (e) => {
    const c = e.target.closest(".dcard");
    if (c && (mouse || dk.classList.contains("pulled"))) open(+c.dataset.c); else if (!mouse) dk.classList.toggle("pulled");
  });
  dk.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".dcard")) { e.preventDefault(); open(+e.target.dataset.c); } });
})();

/* ---------- Short entrance animation when you scroll into a new section ---------- */
(() => {
  const secs = $$(".about, .skills, .services, .work, .certs, .contact");
  if (reduce) return;
  const io = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("sec-in"); o.unobserve(e.target); } }), { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
  secs.forEach((s) => { s.classList.add("sec"); io.observe(s); });
})();

/* ---------- Section warp: code streaks fall (or rise) when you move to another section ---------- */
(() => {
  if (reduce || isM) return;
  const wrap = document.createElement("div"); wrap.id = "warp"; wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML = '<div id="warp-veil"></div><canvas></canvas><span id="warp-tag" class="mono"></span>';
  document.body.append(wrap);
  const cvs = $("canvas", wrap), g = cvs.getContext("2d"), tag = $("#warp-tag"), GL = "01{}<>/=+*;:#$%&[]()";
  const DUR = 950; let W, H, streaks = [], raf = 0, t0 = 0, prev = 0, off;
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cvs.width = W * d; cvs.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener("resize", fit);
  function tick(now) {
    const age = now - t0, dt = Math.min((now - prev) / 1000, 0.05); prev = now;
    if (age > DUR) { raf = 0; wrap.classList.remove("on"); g.clearRect(0, 0, W, H); return; }
    raf = requestAnimationFrame(tick);
    const p = age / DUR, fade = Math.min(1, age / 120) * (1 - p * p);
    g.clearRect(0, 0, W, H); g.font = "13px 'Geist Mono', monospace"; g.textAlign = "center";
    for (const s of streaks) {
      s.y += s.v * dt;
      const tail = s.y - Math.sign(s.v) * s.len, gr = g.createLinearGradient(0, tail, 0, s.y);
      gr.addColorStop(0, `rgba(${hot},0)`); gr.addColorStop(1, `rgba(${hot},${(0.85 * fade * s.a).toFixed(2)})`);
      g.strokeStyle = gr; g.lineWidth = s.w; g.beginPath(); g.moveTo(s.x, tail); g.lineTo(s.x, s.y); g.stroke();
      if (s.ch) { g.fillStyle = `rgba(${hot},${(fade * s.a).toFixed(2)})`; g.fillText(GL[(Math.random() * GL.length) | 0], s.x, s.y + Math.sign(s.v) * 12); }
    }
  }
  function burst(dir, name) {
    const now = performance.now(), n = Math.min(110, Math.ceil(W / 14));
    streaks = Array.from({ length: n }, () => ({ x: Math.random() * W, y: dir > 0 ? -Math.random() * H * 0.5 : H + Math.random() * H * 0.5, v: (800 + Math.random() * 1500) * dir, len: 60 + Math.random() * 240, w: Math.random() < 0.2 ? 2 : 1, a: 0.4 + Math.random() * 0.6, ch: Math.random() < 0.35 }));
    tag.textContent = `> ${name}`;
    wrap.classList.remove("on"); void wrap.offsetWidth; wrap.classList.add("on");
    t0 = now; prev = now; if (!raf) raf = requestAnimationFrame(tick);
  }
  const secs = $$("main > section[id]"), cur = { i: -1 };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const i = secs.indexOf(e.target);
    if (cur.i === -1) { cur.i = i; return; }
    if (i === cur.i) return;
    const dir = i > cur.i ? 1 : -1; cur.i = i;
    if (!root.classList.contains("intro-on")) burst(dir, e.target.id);
  }), { rootMargin: "-50% 0px -50% 0px" });
  secs.forEach((s) => io.observe(s));
})();

/* ---------- Stagger children inside each section ---------- */
$$(".sec").forEach((s) => $$(".kicker, .lead, .sk-tools, .skill-grid, .about-grid > *, .svc > *, .work-grid > *, .cert-grid > *, .contact-panel > .contact-main, .contact-panel > .contact-side", s).forEach((el, i) => { el.classList.add("stg"); el.style.setProperty("--s", i); }));
