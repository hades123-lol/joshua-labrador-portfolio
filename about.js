/* PHONE ONLY: motion for the About Me section (mobile.js calls About.init).
   Looks and entrance timings live in about.css. */
window.About = (() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out = (t) => 1 - Math.pow(1 - t, 3);
  let busy = false, pending = null, snap = () => {}, replay = () => {};
  const refresh = () => snap(); // call after switching pages without the wipe

  /* ---------- panel wipe: cover from the left, swap the page, peel away ---------- */
  function wipe(swap) {
    const el = document.getElementById("m-wipe");
    if (!el || !el.animate) return false;
    if (busy) { if (!pending) return false; pending = swap; return true; }
    busy = true; pending = swap;
    const layers = [...el.children], opt = (duration, delay = 0) => ({ duration, delay, easing: "cubic-bezier(.76,0,.24,1)", fill: "both" });
    const reset = () => { if (!busy) return; layers.forEach((l) => l.getAnimations().forEach((a) => a.cancel())); el.classList.remove("on"); busy = false; clearTimeout(guard); };
    const doSwap = () => { const f = pending; pending = null; if (f) { f(); snap(); } };
    const guard = setTimeout(() => { doSwap(); reset(); }, 3200);
    el.classList.add("on");
    const cover = layers.map((l) => l.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], opt(520)));
    Promise.all(cover.map((a) => a.finished)).then(() => {
      doSwap(); replay(false);
      setTimeout(() => {
        if (!busy) return;
        snap(); // the target can move while pictures and fonts settle
        const peel = layers.slice().reverse().map((l, i) => l.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], opt(600, i * 125)));
        setTimeout(() => replay(true), 260);
        Promise.all(peel.map((a) => a.finished)).then(reset, reset);
      }, 70);
    }, reset);
    return true;
  }

  function init({ M, rm, STACK, logo, buzz }) {
    const root = M.querySelector("#m-about"); if (!root) return;
    const $ = (s, r = M) => r.querySelector(s), $$ = (s, r = M) => [...r.querySelectorAll(s)];
    let still = false;
    const setStill = () => { still = rm || innerHeight < 520; M.classList.toggle("ab-still", still); };
    setStill();
    $$("img", root).forEach((i) => (i.loading = "eager")); // lazy only so computers skip them

    /* ---------- chips, curved text ---------- */
    const row = (a) => `<div>${[...a, ...a].map((x) => `<span>${logo(x[2])}${x[0]}</span>`).join("")}</div>`;
    $("#ab-mq").innerHTML = row(STACK.slice(0, 7)) + row(STACK.slice(7));

    /* ---------- reveal on scroll (plays again if you go back above it) ---------- */
    const shown = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("on");
      else if (e.boundingClientRect.top > innerHeight * 0.9) e.target.classList.remove("on");
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    // the photo starts clipped, which hides it from the observer, so its frame is watched by position
    const reveals = $$("[data-a]"), clipped = reveals.filter((el) => el.matches(".ab-photo"));
    reveals.forEach((el) => clipped.includes(el) || shown.observe(el));
    $$(".ab-phases li, .ab-stats, .ab-pills").forEach((el, i) => el.style.setProperty("--d", el.matches("li") ? (i % 3) * 0.08 + "s" : "0s"));
    const cardsSeen = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.intersectionRatio >= 0.3) e.target.classList.add("on");
      else if (!e.isIntersecting && e.boundingClientRect.top > 0) e.target.classList.remove("on");
    }), { threshold: [0, 0.3] });
    $$(".ab-svc").forEach((c) => cardsSeen.observe(c));

    /* ---------- hero entrance ---------- */
    const hero = $("#ab-hero"), card = $(".ab-card", hero);
    const heroSeen = new IntersectionObserver(([e]) => {
      if (busy) return;
      if (e.isIntersecting) hero.classList.add("live"); else if (e.boundingClientRect.top > 0) hero.classList.remove("live");
    }, { threshold: 0.02 });
    heroSeen.observe(hero);
    replay = (play) => {
      const r = root.getBoundingClientRect();
      if (!play) { // behind the panels: put everything back to its starting pose
        hero.classList.remove("live"); card.classList.remove("sig");
        svcs.forEach((c) => c.classList.remove("on"));
        reveals.forEach((el) => el.classList.remove("on"));
        reveals.forEach((el) => { if (!clipped.includes(el)) { shown.unobserve(el); } });
        return;
      }
      reveals.forEach((el) => clipped.includes(el) || shown.observe(el));
      const h = hero.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0 && h.bottom > 0) hero.classList.add("live");
      kick();
    };

    /* ---------- teaser: words turn solid one by one ---------- */
    const words = $("#ab-words");
    words.innerHTML = words.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" ");
    const spans = $$("span", words);

    /* ---------- everything tied to the scroll position, eased a little so it feels smooth ---------- */
    const name = $(".ab-name", hero), intro = $(".ab-intro", hero), shade = $(".ab-shade", hero), lite = $(".ab-lite", hero), shift = $(".ab-shift", hero), down = $(".ab-down", hero);
    const who = $("#ab-who"), rows = [$(".wr1", who), $(".wr2", who), $(".wr3", who)];
    const line = $("#ab-line"), fill = $(".fill", line), svcs = $$(".ab-svc");
    const pinH = (t) => t.firstElementChild.offsetHeight;
    let safe = 0, rest = 0;
    const measure = () => { if (!root.getClientRects().length) return; /* the other page is showing */ safe = Math.max(0, parseFloat(getComputedStyle(intro).bottom) - 36) || 0; rest = parseFloat(getComputedStyle(shift).bottom) || 0; };

    const scenes = [
      { el: words, at: (r) => (innerHeight * 0.9 - r.top) / (r.height + innerHeight * 0.2), draw(p) {
        const lit = p * (spans.length + 1);
        spans.forEach((s, i) => (s.style.opacity = (0.15 + 0.85 * clamp(lit - i)).toFixed(2)));
      } },
      { el: hero, pinned: true, at: (r) => -r.top / Math.max(1, r.height - pinH(hero)), draw(p) {
        const f = inOut(clamp(p / 0.28)), b = inOut(clamp(p / 0.55)), foot = 26 + safe;
        name.style.opacity = intro.style.opacity = (1 - f).toFixed(3);
        name.style.transform = `translateY(${-46 * f}px) scale(${1 - 0.06 * f})`;
        intro.style.transform = `translateY(${30 * f}px)`;
        down.style.pointerEvents = f > 0.5 ? "none" : "";
        shade.style.opacity = (1 - b).toFixed(3); lite.style.opacity = b.toFixed(3);
        card.style.clipPath = b ? `inset(${84 * b}px ${14 * b}px ${foot * b}px ${14 * b}px round ${22 * b}px)` : "none";
        shift.style.transform = `translate(${Math.min(innerWidth, 540) * 0.14 * b}px, ${(rest - foot) * b}px) scale(${1 - 0.2 * b})`;
        if (p > 0.5) card.classList.add("sig"); else if (p < 0.4) card.classList.remove("sig");
      } },
      { el: who, pinned: true, at: (r) => (innerHeight * 0.3 - r.top) / (innerHeight * 0.3 + r.height - pinH(who)), draw(q) {
        const s = out(clamp(q / 0.4)), c = inOut(clamp((q - 0.48) / 0.28)), off = (1 - s) * innerWidth * 1.15, gap = 1.04 * (1 - c);
        const echo = c < 0.18 ? 1 - c * 2.6 : 0.53 * (1 - (c - 0.18) / 0.82);
        rows[0].style.transform = `translate(${-off}px, ${-gap}em)`;
        rows[1].style.transform = `translate(${off + (1 - c) * innerWidth * 0.045}px, 0)`;
        rows[2].style.transform = `translate(${-off * 1.12}px, ${gap}em)`;
        rows[0].style.opacity = rows[2].style.opacity = clamp(echo).toFixed(3);
      } },
      { el: line, at: (r) => (innerHeight * 0.74 - r.top) / r.height, draw(p) { fill.style.transform = `scaleY(${p.toFixed(4)})`; } },
      ...svcs.slice(0, -1).map((c, i) => ({ el: svcs[i + 1], pinned: true, at: (r) => 1 - r.top / innerHeight, draw(k) {
        c.firstElementChild.style.transform = k ? `translateY(${-46 * k}px) scale(${1 - 0.1 * k})` : "";
        c.style.setProperty("--dim", (0.72 * k).toFixed(3));
      } })),
    ];

    let raf = 0, last = 0, force = true;
    function tick(now) {
      raf = 0;
      const dt = last ? Math.min(64, now - last) : 16; last = now;
      const ease = 1 - Math.exp(-dt / 75);
      let more = false;
      for (const s of scenes) {
        if ((still && s.pinned) || !s.el.getClientRects().length) continue;
        const r = s.el.getBoundingClientRect(), t = clamp(s.at(r));
        const far = r.bottom < -innerHeight * 0.5 || r.top > innerHeight * 1.5;
        let v = force || far || rm || s.v === undefined ? t : s.v + (t - s.v) * ease;
        if (Math.abs(t - v) < 0.0008) v = t; else more = true;
        if (v !== s.v || force) { s.v = v; s.draw(v); }
      }
      force = false;
      if (more) raf = requestAnimationFrame(tick); else last = 0;
    }
    function kick() { raf || (raf = requestAnimationFrame(tick)); }
    snap = () => { setStill(); measure(); force = true; cancelAnimationFrame(raf); raf = 0; last = 0; tick(performance.now()); lookAt(); };
    const pin = hero.firstElementChild, stack = $(".ab-stack");
    const under = (el, y) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; };
    const lookAt = () => {
      clipped.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.85 && r.bottom > 0) { if (!busy) el.classList.add("on"); } else if (r.top > innerHeight) el.classList.remove("on"); });
      // in the light theme the header turns white while a dark picture is behind them
      const p = still ? 0 : clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - pinH(hero)));
      const dark = (y) => (p < 0.3 && under(pin, y)) || under(stack, y);
      M.classList.toggle("ab-darktop", dark(44));
    };
    addEventListener("scroll", () => { kick(); lookAt(); }, { passive: true });
    const redo = () => {
      setStill();
      if (still) {
        [name, intro, shade, lite, shift, card, ...rows, ...svcs.map((c) => c.firstElementChild)].forEach((e) => { e.style.transform = e.style.opacity = e.style.clipPath = ""; });
        svcs.forEach((c) => c.style.removeProperty("--dim"));
      }
      measure(); force = true; kick(); lookAt();
    };
    addEventListener("resize", redo); document.fonts && document.fonts.ready.then(redo); redo();

    down.addEventListener("click", () => {
      buzz(8);
      const y = hero.getBoundingClientRect().top + scrollY + (still ? hero.offsetHeight : (hero.offsetHeight - pinH(hero)) * 0.72);
      scrollTo({ top: y, behavior: rm ? "instant" : "smooth" });
    });

    pit({ M, rm, STACK, logo, buzz });
    curve(rm);
  }

  /* ---------- curved running text ---------- */
  function curve(rm) {
    const tp = document.getElementById("ab-tp"), svg = tp.closest("svg");
    const unit = "Landing pages ✦ Personal sites ✦ Fixes & tweaks ✦ Design to code ✦ ";
    tp.textContent = unit.repeat(3);
    let len = 0, x = 0, last = 0, on = false;
    const f = (now) => {
      if (!on) return;
      if (!len) len = tp.getComputedTextLength() / 3;
      x -= Math.min(50, now - (last || now)) * 0.045; last = now;
      if (len && x <= -len) x += len;
      tp.setAttribute("startOffset", x.toFixed(1));
      requestAnimationFrame(f);
    };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting && !rm; last = 0; if (on && !was) requestAnimationFrame(f); }).observe(svg);
  }

  /* ---------- toolbox: balls that fall, collide, float up when picked, and can be flicked ---------- */
  function pit({ M, rm, STACK, logo, buzz }) {
    const box = M.querySelector("#ab-pit"), pills = [...M.querySelectorAll(".ab-pills button")];
    const GROUP = { html: "front", css: "front", js: "front", react: "front", next: "front", node: "back", mysql: "back", python: "lang", java: "lang", git: "tool", github: "tool", vscode: "tool", netbeans: "tool" };
    const balls = STACK.map((s) => {
      const el = document.createElement("div"); el.className = "ab-ball"; el.setAttribute("role", "img"); el.setAttribute("aria-label", s[0]); el.title = s[0]; el.innerHTML = logo(s[2]); box.append(el);
      return { el, g: GROUP[s[2]], x: 0, y: 0, vx: 0, vy: 0, sel: false, held: false, inside: false };
    });
    const passing = new Set(); // pairs that are sliding past each other
    let W = 0, H = 0, R = 28, started = false, seen = false, raf = 0, calm = 0, last = 0;
    const pick = (g, kickUp) => {
      pills.forEach((p) => p.setAttribute("aria-pressed", p.dataset.g === g));
      balls.forEach((b) => { const was = b.sel; b.sel = b.g === g; b.el.classList.toggle("sel", b.sel); if (kickUp && b.sel !== was) { b.vx += (Math.random() - 0.5) * 420; b.vy += b.sel ? -380 : -60; } });
      wake();
    };
    function size() {
      const w = box.clientWidth, h = box.clientHeight; if (!w) return false;
      const k = W ? w / W : 1; W = w; H = h; R = Math.max(22, Math.min(31, w / 12.4));
      balls.forEach((b) => { b.x *= k; b.el.style.width = b.el.style.height = 2 * R + "px"; });
      return true;
    }
    function step(dt) {
      // picked balls wait until every ball has dropped in, so a floating one cannot block the others
      const full = balls.every((b) => b.inside);
      for (const b of balls) {
        if (b.held) { b.px = b.x; b.py = b.y; continue; }
        b.vy += (b.sel && full ? -2300 : 1700) * dt;
        b.px = b.x; b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      }
      for (let it = 0; it < 3; it++) {
        for (let i = 0; i < balls.length; i++) {
          const a = balls[i];
          for (let j = i + 1; j < balls.length; j++) {
            const b = balls[j]; let dx = b.x - a.x, dy = b.y - a.y; const min = 2 * R + 1.5, d2 = dx * dx + dy * dy;
            const key = i * balls.length + j;
            if (d2 >= min * min) { passing.delete(key); continue; }
            // a rising logo under a sinking one slips past it (until they are apart) instead of getting wedged
            if (full && a.sel !== b.sel && (a.sel ? a.y - b.y : b.y - a.y) > R * 0.35) passing.add(key);
            if (passing.has(key) && !a.held && !b.held) continue;
            const d = Math.sqrt(d2) || 0.01; if (d2 < 0.0001) dx = 0.01;
            // a floating ball shoves a resting one aside, so a picked logo never stays buried
            const push = ((min - d) / d) * 0.92, wa = a.held ? 0 : b.held ? 1 : a.sel === b.sel ? 0.5 : a.sel ? 0.15 : 0.85;
            a.x -= dx * push * wa; a.y -= dy * push * wa; b.x += dx * push * (1 - wa); b.y += dy * push * (1 - wa);
          }
          a.x = clamp(a.x, R + 3, W - R - 3);
          a.y = Math.min(a.y, H - R - 3);
          if (a.inside && a.y < R + 3) a.y = R + 3; // balls dropping in from above pass the lid once
        }
      }
      let fast = 0;
      for (const b of balls) {
        if (b.held) continue;
        const vy0 = b.vy, floor = b.y >= H - R - 3.01, drag = b.sel ? 0.975 : floor ? 0.985 : 0.997;
        b.vx = ((b.x - b.px) / dt) * drag; b.vy = ((b.y - b.py) / dt) * drag;
        if (floor && !b.sel && vy0 > 260) b.vy = -vy0 * 0.3;
        if (b.y >= R + 3) b.inside = true;
        const v = Math.hypot(b.vx, b.vy); if (v > 1500) { b.vx *= 1500 / v; b.vy *= 1500 / v; }
        fast = Math.max(fast, v);
      }
      return fast;
    }
    const draw = () => balls.forEach((b) => (b.el.style.transform = `translate3d(${(b.x - R).toFixed(1)}px, ${(b.y - R).toFixed(1)}px, 0)`));
    function frame(now) {
      raf = 0; if (!seen || !started) return;
      const dt = clamp((now - (last || now - 16)) / 1000, 0.004, 0.032); last = now;
      let fast = 0; for (let i = 0; i < 3; i++) fast = step(dt / 3);
      draw();
      calm = fast < 14 && !balls.some((b) => b.held) ? calm + 1 : 0;
      if (calm < 45) raf = requestAnimationFrame(frame);
    }
    function wake() {
      if (!started) return;
      calm = 0;
      if (rm) { for (let i = 0; i < 900; i++) step(1 / 120); draw(); return; }
      if (!raf && seen) { last = 0; raf = requestAnimationFrame(frame); }
    }
    function start() {
      if (started || !size()) return; started = true;
      balls.forEach((b, i) => { b.x = R + 6 + ((i * 0.618) % 1) * (W - 2 * R - 12); b.y = rm ? R + 6 + (i % 4) * 2 * R : -R - i * R * 0.9; b.vx = (Math.random() - 0.5) * 120; b.vy = 0; b.inside = rm; });
      draw(); pick("front", false);
    }
    balls.forEach((b) => (b.el.style.transform = "translate3d(-999px,0,0)"));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { start(); wake(); } }, { threshold: 0.35 }).observe(box);
    addEventListener("resize", () => { if (started) { size(); wake(); } });
    pills.forEach((p) => (p.onclick = () => { buzz(8); start(); pick(p.dataset.g, true); }));

    balls.forEach((b) => {
      let ox = 0, oy = 0, t = 0;
      const at = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      b.el.addEventListener("pointerdown", (e) => { const [x, y] = at(e); b.held = true; ox = b.x - x; oy = b.y - y; b.vx = b.vy = 0; t = e.timeStamp; b.el.setPointerCapture(e.pointerId); buzz(6); wake(); });
      b.el.addEventListener("pointermove", (e) => {
        if (!b.held) return;
        const [x, y] = at(e), nx = clamp(x + ox, R + 3, W - R - 3), ny = clamp(y + oy, R + 3, H - R - 3), dt = Math.max(8, e.timeStamp - t) / 1000;
        b.vx = b.vx * 0.4 + ((nx - b.x) / dt) * 0.6; b.vy = b.vy * 0.4 + ((ny - b.y) / dt) * 0.6; b.x = nx; b.y = ny; t = e.timeStamp; wake();
      });
      const drop = (e) => { if (!b.held) return; b.held = false; if (e.timeStamp - t > 90) b.vx = b.vy = 0; wake(); };
      b.el.addEventListener("pointerup", drop); b.el.addEventListener("pointercancel", drop);
    });
  }

  return { init, wipe, refresh };
})();
