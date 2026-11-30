/* MOBILE ONLY (<=760px). The desktop site lives in index.js.
   Projects and certificates: edit the PROJECTS / CERTS lists in index.js (both versions use them). */
(() => {
  const mq = matchMedia("(max-width:760px)");
  let ready = false;
  mq.matches ? init() : mq.addEventListener("change", (e) => e.matches && init());

  function init() {
    if (ready) return; ready = true;
    const M = document.getElementById("m"), $ = (s, r = M) => r.querySelector(s), $$ = (s, r = M) => [...r.querySelectorAll(s)];
    const R = document.documentElement, rm = matchMedia("(prefers-reduced-motion:reduce)").matches, buzz = (n) => navigator.vibrate && navigator.vibrate(n);
    const MAIL = "joshualabrador768@gmail.com";
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const logo = (k) => `<svg class="lg" aria-hidden="true"><use href="#i-${k}"/></svg>`;
    const toast = (t) => { const e = $("#m-toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 1800); };
    const copy = async () => { try { await navigator.clipboard.writeText(MAIL); toast("Email copied ✔"); } catch { toast(MAIL); } buzz(12); };

    /* ---------- edit these ---------- */
    // [name, colour, icon id, message shown when tapped]
    const STACK = [
      ["HTML", "#E44D26", "html", "rendered: Hello, world"],
      ["CSS", "#1572B6", "css", "layout: responsive ✔"],
      ["JavaScript", "#F7DF1E", "js", "theme saved ✔"],
      ["React", "#61DAFB", "react", "<Card /> mounted"],
      ["Next.js", "#8b8f98", "next", "route / ready"],
      ["Node.js", "#5FA04E", "node", "listening on :3000"],
      ["MySQL", "#00A1C9", "mysql", "query OK ✔"],
      ["Python", "#3776AB", "python", "Hi Hades"],
      ["Java", "#E76F00", "java", 'greet("Hades") → Hi Hades'],
      ["Git", "#F34F29", "git", "changes saved ✔"],
      ["GitHub", "#8b949e", "github", "@hades123-lol"],
      ["VS Code", "#2F9BE0", "vscode", "workspace ready"],
      ["NetBeans", "#95d921", "netbeans", "BUILD SUCCESSFUL"],
    ];
    const SERV = [
      ["Landing pages", "Events, products, small businesses", "01", "One-page sites for an event, a product, or a small business. Clean, fast, and good on phones."],
      ["Personal sites", "Portfolios and personal pages", "02", "A portfolio or personal page that shows who you are and what you’ve done."],
      ["Fixes & tweaks", "Layout bugs, mobile issues, small changes", "03", "Layout bugs, mobile problems, or small changes to a site you already have."],
      ["Design to code", "From mockup or sketch to a working page", "04", "You have a mockup or a sketch. I’ll build it as a working page."],
    ];
    const projects = typeof PROJECTS !== "undefined" ? PROJECTS : [];
    const certs = typeof CERTS !== "undefined" ? CERTS : [];

    /* ---------- boot ---------- */
    const boot = $("#m-boot"); setTimeout(() => boot.remove(), 1900); boot.onclick = () => (boot.style.animation = "m-out .3s forwards");
    $("#m-year").textContent = new Date().getFullYear();

    /* ---------- socials, marquee, hero letters, stats, touch spotlight ---------- */
    const SOC = [
      ["GitHub", '<use href="#i-github"/>', "https://github.com/hades123-lol", "#8b949e"],
      ["LinkedIn", '<use href="#i-linkedin"/>', "https://www.linkedin.com/in/joshua-labrador-64097543b/", "#0A66C2"],
      ["Facebook", '<use href="#i-facebook"/>', "https://www.facebook.com/share/1A2Desopjm/", "#1877F2"],
      ["Instagram", '<use href="#i-instagram"/>', "https://www.instagram.com/wtdhkt?dmpr=OGRraW1rNzl6bDl2", "#E4405F"],
      ["Gmail", '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" d="M3 6h18v12H3zM3 7l9 7 9-7"/>', "mailto:" + MAIL, "#EA4335"],
    ];
    const soc = SOC.map((x, i) => `<a class="sk rim" style="--c:${x[3]};--i:${i}" href="${x[2]}" ${x[2][0] == "m" ? "" : 'target="_blank" rel="noopener noreferrer"'} aria-label="${x[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${x[1]}</svg><small>${x[0]}</small></a>`).join("");
    $("#m-soc").innerHTML = soc; $("#m-soc2").innerHTML = soc;
    {
      const row = (a, rev) => `<div class="mq${rev ? " rev" : ""}"><div>${[...a, ...a].map((x) => `<span>${logo(x[2])}${x[0]}</span>`).join("")}</div></div>`;
      $("#m-mq").innerHTML = row(STACK.slice(0, 7)) + row(STACK.slice(7), true);
    }
    $$("h1 span").forEach((s) => (s.innerHTML = [...s.textContent].map((c, i) => `<i style="--i:${i}">${c}</i>`).join("")));
    $("#m-count").dataset.n = STACK.length;
    {
      const so = new IntersectionObserver((es, o) => es.forEach((e) => {
        if (!e.isIntersecting) return; o.unobserve(e.target);
        const b = $("b", e.target), n = +b.dataset.n; let t0;
        const f = (t) => { t0 ??= t; const k = Math.min(1, (t - t0) / 1000); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); k < 1 && requestAnimationFrame(f); };
        requestAnimationFrame(f);
      }), { threshold: 0.6 });
      $$(".stats>div").forEach((d) => so.observe(d));
    }
    if (window.About) About.init({ M, rm, STACK, logo, buzz });
    const spot = (e) => { const t = e.target.closest(".item,.tile"); if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty("--mx", e.clientX - r.left + "px"); t.style.setProperty("--my", e.clientY - r.top + "px"); };
    M.addEventListener("pointerdown", spot); M.addEventListener("pointermove", spot);

    /* ---------- theme ---------- */
    const tb = $("#m-theme"), setTheme = (t) => { R.dataset.theme = t; try { localStorage.setItem("theme2", t); } catch {} };
    const flipTheme = () => {
      const n = R.dataset.theme === "dark" ? "light" : "dark"; buzz(8);
      if (!document.startViewTransition || rm) return setTheme(n);
      const b = tb.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(() => setTheme(n)).ready.then(() => R.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 600, easing: "ease-in", pseudoElement: "::view-transition-new(root)" }));
    };
    tb.onclick = flipTheme;
    const hades = () => { const on = R.toggleAttribute("data-mh"); toast(on ? "🔥 hades mode on" : "hades mode off"); buzz([20, 30, 20]); return on; };

    /* ---------- navigation ----------
       Two pages: the main page (Home, Work, Awards, Contact) and About Me.
       "See more" or the About icon opens About. The logo at the top left goes back,
       and so does the phone's own back button.
       We scroll with our own animation and re-measure the target on every frame,
       so the page always stops on the section that was tapped. */
    const ids = ["m-home", "m-about", "m-work", "m-awards", "m-contact"], dock = $("#m-dock"), dockLinks = $$("a", dock), logoBtn = $("#m-logo"), bar = $(".bar");
    let moving = 0;
    let at = 0, squish = 0;
    const mark = (k) => { if (k !== at) { at = k; dock.classList.add("sliding"); clearTimeout(squish); squish = setTimeout(() => dock.classList.remove("sliding"), 230); } dock.style.setProperty("--k", k); dockLinks.forEach((a, j) => { a.classList.toggle("on", j === k); j === k ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); }); };
    const bottom = () => Math.max(0, R.scrollHeight - innerHeight);
    const topOf = (el) => clamp(el.id === "m-home" || el.id === "m-about" ? 0 : el.getBoundingClientRect().top + scrollY, 0, bottom());
    const jump = (y) => scrollTo({ top: y, behavior: "instant" });
    const stop = () => { cancelAnimationFrame(moving); moving = 0; };

    /* switching pages: the panels cover the screen, the page changes behind them, then they peel away */
    let onAbout = false;       // the page we are on, or heading to
    let turning = false;       // the screen has not switched yet
    let dest = () => 0, destMark = 0;
    let mainY = 0;             // where the main page was left
    let leaving = 0, landing = "";
    const show = () => {
      const changed = M.classList.contains("ab-page") !== onAbout;
      M.classList.toggle("ab-page", onAbout);
      logoBtn.setAttribute("aria-label", onAbout ? "Back to main page" : "Home");
      if (changed) dispatchEvent(new Event("resize")); // what was hidden measures itself again
      jump(dest()); turning = false;
      destMark > -1 ? mark(destMark) : onScroll();
    };
    function turnPage(toAbout, y, k) {
      stop(); onAbout = toAbout; dest = y; destMark = k; turning = true; if (k > -1) mark(k);
      if (rm || !(window.About && About.wipe(show))) { show(); window.About && About.refresh(); }
    }
    function openAbout() {
      if (leaving) return;
      mainY = scrollY; history.pushState({ mabout: 1 }, "");
      turnPage(true, () => 0, 1);
    }
    function showMain() { // to the section that was tapped, or back to where you were
      clearTimeout(leaving); leaving = 0;
      const id = landing, y = mainY; landing = "";
      turnPage(false, id ? () => topOf(document.getElementById(id)) : () => clamp(y, 0, bottom()), id ? ids.indexOf(id) : -1);
    }
    function closeAbout(id) {
      if (leaving) { landing = id; return; }
      landing = id;
      if (!(history.state && history.state.mabout)) return showMain();
      leaving = setTimeout(() => { history.replaceState(null, ""); showMain(); }, 700); // in case "back" does nothing
      history.back();
    }
    addEventListener("popstate", (e) => {
      const about = !!(e.state && e.state.mabout);
      if (!about) { if (onAbout) showMain(); return; }
      if (!onAbout) { mainY = scrollY; turnPage(true, () => 0, 1); } // the browser's "forward"
    });

    function goTo(id) {
      const el = document.getElementById(id); if (!el) return;
      const about = id === "m-about";
      if (about !== onAbout) return about ? openAbout() : closeAbout(id);
      stop(); const k = ids.indexOf(id); if (k > -1) mark(k);
      if (rm) return jump(topOf(el));
      const from = scrollY, dur = clamp(Math.abs(topOf(el) - from) * 0.35, 380, 800); let t0;
      const f = (t) => {
        t0 ??= t; const p = Math.min(1, (t - t0) / dur), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        jump(from + (topOf(el) - from) * e);
        moving = p < 1 ? requestAnimationFrame(f) : 0;
      };
      moving = requestAnimationFrame(f);
    }
    M.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#m-"]'); if (!a) return; e.preventDefault();
      if (turning || a.classList.contains("go")) return;
      buzz(8);
      const id = a.getAttribute("href").slice(1);
      if (!a.classList.contains("ab-more") || rm) return goTo(id);
      stop(); a.classList.add("go"); setTimeout(() => { goTo(id); setTimeout(() => a.classList.remove("go"), 900); }, 260);
    });
    ["touchstart", "wheel"].forEach((n) => addEventListener(n, (e) => { if (!e.target.closest || !e.target.closest('a[href^="#m-"]')) stop(); }, { passive: true }));
    function onScroll() {
      bar.style.setProperty("--p", (scrollY / (bottom() || 1)).toFixed(3));
      if (moving || turning) return;
      if (onAbout) return mark(1);
      let k = 0; ids.forEach((id, j) => { if (j !== 1 && document.getElementById(id).getBoundingClientRect().top <= innerHeight * 0.45) k = j; });
      if (scrollY >= bottom() - 4) k = ids.length - 1;
      mark(k);
    }
    addEventListener("scroll", onScroll, { passive: true });
    history.scrollRestoration = "manual"; // each page decides where it starts
    $("#ab-year").textContent = new Date().getFullYear();
    M.classList.add("ab-pages"); mark(0);
    if (history.state && history.state.mabout) { onAbout = true; destMark = 1; show(); window.About && About.refresh(); } // reloaded on About

    const rio = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }), { threshold: 0.08 });
    $$(".rv").forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + "ms"; rio.observe(el); });

    /* ---------- liquid glass on the header and the dock (liquidGlass is in index.js) ---------- */
    if (typeof liquidGlass === "function") { liquidGlass($(".m-bar"), "lg-mbar"); liquidGlass(dock, "lg-mdock", { blur: 3, bend: -110 }); }

    /* ---------- clock + typed role ---------- */
    const clk = () => ($("#m-clock").textContent = "Antipolo " + new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Manila" }).format(new Date())); clk(); setInterval(clk, 15000);
    {
      const roles = ["front-end builder", "beginner web dev", "python & java learner", "small-project helper"], el = $("#m-typed"); let r = 0, c = 0, d = 0;
      if (rm) el.textContent = roles[0];
      else (function t() { const w = roles[r]; c += d ? -1 : 1; el.textContent = w.slice(0, c); let ms = d ? 22 : 55; if (!d && c === w.length) { d = 1; ms = 1500; } else if (d && !c) { d = 0; r = (r + 1) % roles.length; ms = 250; } setTimeout(t, ms); })();
    }

    lanyard();

    /* ---------- work and awards ---------- */
    const preview = (p, aw) => p.image ? `<div class="pv img"><img src="${esc(p.image)}" alt="${esc(p.title)} preview"></div>`
      : `<div class="pv${aw ? " aw" : ""}">${aw ? "<i>★</i><b></b>" : '<span class="dots"><i></i><i></i><i></i></span><b></b><b></b><b></b>'}</div>`;
    const cards = (list, kind) => list.map((p, i) => `<article class="item rim rv" style="--i:${i}">${preview(p, kind === "cert")}<div class="r2"><span class="mono num">${String(i + 1).padStart(2, "0")}</span><span class="chip2 mono">${esc(p.status || p.type)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.issuer ? `${p.issuer} · ${p.date}` : p.desc)}</p><button class="more" data-kind="${kind}" data-i="${i}">Details →</button></article>`).join("");
    const work = $("#m-projects"), awards = $("#m-certs");
    work.innerHTML = cards(projects, "project") + `<a class="btn rv" href="https://github.com/hades123-lol" target="_blank" rel="noopener noreferrer">Follow my GitHub ↗</a>`;
    awards.innerHTML = cards(certs, "cert");
    $$(".panel > *").forEach((el) => rio.observe(el)); // each card fades in as you reach it

    /* ---------- detail page (the phone's back button also closes it) ---------- */
    {
      const pg = $("#m-page"); let lastFocus;
      const NAMES = { html: "HTML", css: "CSS", js: "JavaScript", react: "React", python: "Python", java: "Java", next: "Next.js", node: "Node.js", mysql: "MySQL", git: "Git", github: "GitHub", vscode: "VS Code", netbeans: "NetBeans" };
      const link = (u, t, solid) => u ? `<a class="btn${solid ? " solid" : ""}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t} ↗</a>` : "";
      function open(kind, i) {
        const cert = kind === "cert", p = (cert ? certs : projects)[i]; if (!p) return;
        $("#pg-crumb").textContent = `${cert ? "Awards" : "Work"}  ›  ${p.title}`;
        $("#pg-vis").innerHTML = preview(p, cert);
        $("#pg-title").textContent = p.title;
        $("#pg-desc").textContent = cert ? `${p.issuer} · ${p.date}. ${p.desc}` : p.desc;
        $("#pg-tech").hidden = !(p.tags && p.tags.length);
        $("#pg-tags").innerHTML = (p.tags || []).map((k) => `<span class="rim">${logo(k)}${NAMES[k] || esc(k)}</span>`).join("");
        const links = cert ? link(p.link, "Verify", true) : link(p.live, "Live site", true) + link(p.source, "Source code");
        $("#pg-links").innerHTML = (links || `<p class="mini mono"><b>›</b> ${cert ? "No verify link yet." : "Not published yet. Links will show up here."}</p>`)
          + `<a class="btn${links ? "" : " solid"}" href="mailto:${MAIL}?subject=${encodeURIComponent("About " + p.title)}">Ask me about it</a>`;
        lastFocus = document.activeElement; pg.scrollTop = 0; pg.inert = false; pg.classList.add("on"); R.style.overflow = "hidden"; history.pushState({ mpage: 1 }, ""); $("#pg-back").focus({ preventScroll: true }); buzz(10);
      }
      const close = () => { if (!pg.classList.contains("on")) return; pg.classList.remove("on"); pg.inert = true; R.style.overflow = ""; lastFocus && lastFocus.focus({ preventScroll: true }); };
      pg.inert = true;
      $("#pg-back").onclick = () => history.back();
      addEventListener("popstate", close);
      addEventListener("keydown", (e) => { if (e.key === "Escape" && pg.classList.contains("on")) history.back(); });
      [work, awards].forEach((pn) => pn.addEventListener("click", (e) => { const it = e.target.closest(".item"); if (!it || e.target.closest("a")) return; const b = $(".more", it); open(b.dataset.kind, +b.dataset.i); }));
    }

    /* ---------- contact form: opens Gmail or the mail app with the message filled in ---------- */
    {
      const form = $("#m-form");
      form.onsubmit = (e) => {
        e.preventDefault();
        const f = new FormData(form), name = f.get("name").trim(), from = f.get("from").trim(), msg = f.get("message").trim();
        const subject = encodeURIComponent(`Project inquiry from ${name}`), body = encodeURIComponent(`${msg}\n\n— ${name}${from ? `\n${from}` : ""}`);
        if (e.submitter && e.submitter.value === "app") location.href = `mailto:${MAIL}?subject=${subject}&body=${body}`;
        else window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${MAIL}&su=${subject}&body=${body}`, "_blank", "noopener");
        toast("Draft ready. Press send ✔");
      };
    }

    /* ---------- terminal ---------- */
    {
      const log = $("#m-log"), inp = $("#m-in"); let hist = [], hi = 0;
      const say = (h, c = "") => { const p = document.createElement("p"); p.className = c; p.innerHTML = h; log.append(p); log.scrollTop = log.scrollHeight; };
      const C = { help: () => "about · skills · services · work · awards · contact · email · whoami · hades · theme · clear", about: () => "Joshua Labrador. SHS @ ACLC Antipolo. Beginner, not careless: I ask when unsure, finish what I start, and keep you updated.", skills: () => STACK.map((s) => s[0]).join("  "), services: () => SERV.map((s) => s[0]).join(" | "), work: () => (projects.some((p) => p.live || p.source) ? "tap the Work icon below to see them." : "no published projects yet. first ones coming soon."), awards: () => certs.length + " items listed", contact: () => MAIL, whoami: () => "hades123-lol → front-end builder", email: () => (copy(), "copied " + MAIL), theme: () => (flipTheme(), "theme switched"), hades: () => (hades() ? "🔥 hades mode on" : "hades mode off"), sudo: () => "nice try :)", clear: () => ((log.innerHTML = ""), null) };
      const run = (c) => { c = c.trim().toLowerCase(); if (!c) return; hist.push(c); hi = hist.length; say(`<b>$</b> ${esc(c)}`, "c"); const k = c.split(" ")[0], f = Object.hasOwn(C, k) ? C[k] : null, r = f ? f() : `command not found: ${esc(c)}. try <b>help</b>`; if (r) say(r); buzz(5); };
      $("#m-cmd").onsubmit = (e) => { e.preventDefault(); run(inp.value); inp.value = ""; };
      inp.onkeydown = (e) => { if (e.key === "ArrowUp" && hist.length) inp.value = hist[(hi = Math.max(0, hi - 1))]; if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ""; } };
      $$(".chips button").forEach((b) => (b.onclick = () => run(b.textContent)));
      say("welcome. tap a command below or type <b>help</b>");
    }

    /* ---------- background: stars + code glyphs, painted once (redrawing every frame cost too much) ---------- */
    {
      const cv = $("#m-fx"), x = cv.getContext("2d"), Gs = ["0", "1", "{ }", "</>", "=>", "( )", "[ ]", ";", "#", "$_", "&&", "fn"];
      const gl = Array.from({ length: 16 }, (_, i) => ({ x: Math.random(), y: Math.random(), c: Gs[i % Gs.length], z: 11 + ((Math.random() * 6) | 0) }));
      const stars = Array.from({ length: 55 }, () => ({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.2, a: 0.14 + Math.random() * 0.45 }));
      let w = 0, h = 0;
      const paint = () => {
        const d = Math.min(devicePixelRatio || 1, 2), dark = R.dataset.theme === "dark", A = getComputedStyle(M).getPropertyValue("--a").trim() || "255,85,30";
        cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); x.textAlign = "center";
        for (const s of stars) { x.fillStyle = `rgba(${dark ? "220,232,255" : "30,34,60"},${s.a.toFixed(2)})`; x.beginPath(); x.arc(s.x * w, s.y * h, s.r, 0, 7); x.fill(); }
        for (const o of gl) { x.font = `500 ${o.z}px ui-monospace,Menlo,monospace`; x.fillStyle = `rgba(${A},0.1)`; x.fillText(o.c, o.x * w, o.y * h); }
      };
      // the address bar showing or hiding only changes the height a little: keep the picture
      const fit = () => { if (innerWidth === w && innerHeight <= h) return; w = innerWidth; h = innerHeight + 90; cv.style.height = h + "px"; paint(); };
      fit(); addEventListener("resize", fit);
      new MutationObserver(() => requestAnimationFrame(paint)).observe(R, { attributes: true, attributeFilter: ["data-theme", "data-mh"] });
    }

    /* ---------- tap ripple ---------- */
    M.addEventListener("pointerdown", (e) => { if (e.target.closest("input,textarea,.id,.ab-ball")) return; const r = document.createElement("i"); r.className = "rp"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px"; M.append(r); setTimeout(() => r.remove(), 650); });
    $("#m-copy").onclick = copy;

    /* =====================================================================
       ID LANYARD: the 3D scene and its physics live in lanyard.js,
       the pictures on both sides of the card in card-art.js.
       They are only downloaded on phones.
       ===================================================================== */
    function lanyard() {
      const st = $("#m-stage"), born = performance.now();
      const add = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
      add("card-art.js")
        .then(() => add("lanyard.js"))
        .then(() => window.Lanyard.mount(st, { art: window.ID_ART, reducedMotion: rm, buzz, delay: Math.max(0, 1350 - (performance.now() - born)) }))
        .then((api) => (window.idCard = api))
        .catch((err) => { // no 3D on this phone: show the card as a picture
          console.warn("3D ID card unavailable:", err);
          st.querySelector("canvas")?.remove();
          if (!window.ID_ART) return;
          const img = new Image(); img.className = "id-still"; img.alt = ""; img.src = window.ID_ART.front;
          st.style.height = ""; st.append(img);
        });
    }
  }
})();
