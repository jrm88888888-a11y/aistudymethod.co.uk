/* lesson-welcome.js — the mini-lesson welcome screen as a landing page (6 Dec 2026).

   Why: most search visitors who land on a mini-lesson leave within seconds (Plausible,
   6 Nov – 5 Dec 2026: 99 of 166 search landers were on pages averaging 15 s or less).
   The old welcome screen opened with the lesson's stats bar (stars, coins, progress),
   a catch-up tagline and one diagram; the spec reference was small grey text and the
   Start button and notes link were below the fold.

   What it does, on the welcome screen only (screen 0 active):
     - hides the stats bar (.topbar), the small .spec line, the catch-up tagline, the
       Sections rail and the bottom Start/Back bar; they come back as soon as the
       lesson starts;
     - builds a hero: tag, title, the spec line as a chip, a coverage line, two equal
       buttons (Start / Read the notes), with the lesson's diagram beside it;
     - turns the mission map into a grid of cards, each with its sub-topics (the
       Sections rail labels inside that mission's screens) and any spec chips that
       lesson-notes.js has added; on older lessons the "In this lesson" list becomes
       a grid of section cards that jump straight to that section.
   Nothing in the lesson itself changes. Added elements carry .lw-x so the notes view
   (lesson-notes.js) leaves them out of its intro.

   Loaded by lesson-nav.js. Builds as soon as it runs; progress.js and lesson-notes.js decorate
   the welcome screen as they finish, and every step is idempotent and re-run until they have.
   The welcome screen stays invisible (lesson-fonts.css) until html.lw-ready, set here.
   If anything it needs is missing it leaves the page as it was.

   Plausible event: "Welcome: click" {to = start | notes | mission | section | resume | guess}.

   Opening-question trial (22 Dec 2026). On about 2,900 lessons Mission 1's "Make a guess" sits on
   the next screen. Half of devices (localStorage aism-trial-guess = "guess" | "plain", drawn once)
   see that question on this screen, where the picture would be: a tap records the same guess and
   starts Mission 1.
   Lessons that already have a guess here, teacher-set links and returning pupils are not in it.
   Event "Opening question trial" {group, step = shown | started | m1 done}. To end the trial, make
   trialGroup() return "guess" or "plain" for everyone. */
(function () {
  "use strict";
  if (window.__lw) return;
  window.__lw = 1;
  var H = document.documentElement;
  function ready() { H.classList.add("lw-ready"); }      // lesson-fonts.css shows the welcome screen once this is set
  if (!/-mini-lesson\.html$/.test(location.pathname)) return ready();
  if (/[?&]utm_source=assign\b/.test(location.search) || /\/teach\/session\.html/.test(document.referrer || "")) return ready();

  function all(r, s) { return [].slice.call(r.querySelectorAll(s)); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clean(t) {
    t = String(t || "");
    try { t = t.replace(/[\u{1F000}-\u{1FAFF}←-⇿⌀-➿⬀-⯿️‍]/gu, ""); } catch (e) {}
    return t.replace(/\s+/g, " ").trim();
  }
  function track(to) {
    try {
      var f = function () { if (window.plausible) window.plausible("Welcome: click", { props: { to: to } }); };
      if (window.aismWhenSeen) window.aismWhenSeen(f); else f();
    } catch (e) {}
  }

  function css() {
    if (document.getElementById("lw-style")) return;
    var s = el("style");
    s.id = "lw-style";
    s.textContent =
      /* welcome-only chrome */
      "html.lw-on .topbar,html.lw-on .app>.spec,html.lw-on .catchup,html.lw-on .ln-rail,html.lw-on .app>.nav,html.lw-on .lnp-row{display:none!important}" +
      "html.lw-on body>.app{max-width:1120px}" +
      "html.lw-on .backstrip{margin-top:0!important}" +
      "@media(max-width:1199px){html.lw-on body>.app{padding-top:0!important}}" +      /* newer lessons pad the top for the Sections pill, which is hidden here */
      "html.lw-on .lw-hide{display:none!important}" +
      /* hero */
      ".lw-hero{display:flex;flex-wrap:wrap;gap:24px 28px;align-items:flex-start;margin:4px 0 22px;text-align:left}" +
      ".lw-main{flex:999 1 460px;min-width:0;display:flex;flex-direction:column;gap:12px;align-items:flex-start}" +
      ".lw-main>*{margin:0!important}" +
      ".lw-main h1{font-size:clamp(2rem,4.2vw,3.1rem);line-height:1.06}" +
      ".lw-side{flex:1 1 340px;min-width:0}" +
      ".lw-side:empty{display:none}" +
      ".lw-side>*{margin:0!important;width:100%;box-sizing:border-box}" +
      ".lw-spec{display:inline-block;padding:7px 13px;border-radius:10px;background:#e7f0ff;border:2px solid #2e6bd6;color:#1b3f86;" +
        "font-family:'Nunito',sans-serif;font-weight:800;font-size:.95rem;line-height:1.3}" +
      ".lw-main .big,.lw-main .lw-desc{font-size:1.08rem;line-height:1.5}" +
      ".lw-meta{font-family:'Nunito',sans-serif;font-weight:700;font-size:.95rem;color:var(--soft,#5b5670)}" +
      ".lw-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:4px!important}" +
      ".lw-btn{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 22px;border-radius:14px;border:3px solid var(--ink,#2c2840);" +
        "box-shadow:0 4px 0 var(--ink,#2c2840);font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.15rem;cursor:pointer;line-height:1.2;" +
        "background:var(--card,#fff);color:var(--ink,#2c2840);text-align:left}" +
      ".lw-btn.go{background:#0a6b5e;color:#fff}.lw-btn[hidden],.lw-meta[hidden]{display:none!important}" +
      ".lw-btn:hover{transform:translateY(-1px)}.lw-btn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--ink,#2c2840)}" +
      ".lw-btn:focus-visible,.lw-card:focus-visible{outline:3px solid #0a6b5e;outline-offset:3px}" +
      ".lw-btn svg{flex:none}" +
      ".lw-hint{font-size:.92rem;color:var(--soft,#5b5670)}" +
      ".lw-side>.lw-guess{margin:0 0 14px!important}" +
      ".lw-guess{display:flex;flex-direction:column;gap:8px;padding:14px;border:3px solid var(--ink,#2c2840);border-radius:16px;background:#fff6db;color:var(--ink,#2c2840)}" +
      ".lw-gq{margin:0 0 2px;font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.08rem;line-height:1.28}" +
      ".lw-gc{min-height:44px;padding:8px 12px;border:2px solid var(--ink,#2c2840);border-radius:12px;background:#fff;color:#2c2840;font-family:'Nunito',sans-serif;font-weight:700;font-size:.96rem;line-height:1.3;text-align:left;cursor:pointer}" +
      ".lw-gc:hover{background:#ffe9ae}.lw-gc:focus-visible{outline:3px solid #0a6b5e;outline-offset:2px}" +
      ":root[data-theme=\"dark\"] .lw-guess{background:#3a3420;color:#fff}" +
      ".lw-main .resume{width:100%;box-sizing:border-box}" +
      /* the grid */
      ".lw-h{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.45rem;margin:4px 0 12px;text-align:left}" +
      "ol.ks3-missions.lw-grid,.lw-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;padding:0!important;margin:0 0 18px!important;list-style:none;text-align:left}" +
      ".lw-grid>li,.lw-card{display:flex!important;flex-direction:column;gap:8px;margin:0!important;padding:14px 16px!important;border-radius:16px;" +
        "background:var(--card,#fff);border:3px solid var(--ink,#2c2840)!important;box-shadow:0 4px 0 var(--ink,#2c2840);" +
        "font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.05rem;line-height:1.28;color:var(--ink,#2c2840);cursor:pointer;text-align:left}" +
      ".lw-grid>li:hover,.lw-card:hover{transform:translateY(-2px)}" +
      ".lw-grid>li{position:relative}.lw-grid>li::before{left:auto!important;right:14px;top:13px!important;transform:none!important}" +
      ".lw-grid>li .ks3-mn{padding-right:34px}" +
      ".lw-grid>li .ks3-mn{display:block;font-family:'Nunito',sans-serif;font-weight:800;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:#0a6b5e;margin:0 0 2px}" +
      ".lw-grid>li .lp-mmeta{margin:2px 0 0;align-self:flex-start}" +
      ".lw-sub{display:block;font-family:'Nunito',sans-serif;font-weight:600;font-size:.88rem;line-height:1.4;color:var(--soft,#5b5670)}" +
      ".lw-grid>li .lsp{font-family:'Nunito',sans-serif;font-size:.85rem}" +
      ".lw-card{font:inherit}" +
      ".lw-card .lw-n{font-family:'Nunito',sans-serif;font-weight:800;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:#0a6b5e}" +
      ".lw-card .lw-t{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.05rem}" +
      ":root[data-theme=\"dark\"] .lw-spec{background:#1f3a5a;color:#bfe0ff;border-color:#5a8fd6}" +
      ":root[data-theme=\"dark\"] .lw-grid>li .ks3-mn,:root[data-theme=\"dark\"] .lw-card .lw-n{color:#7fd8c5}" +
      "@media (max-width:600px){.lw-btn{width:100%;justify-content:center}.lw-ctas{width:100%}" +
        "ol.ks3-missions.lw-grid,.lw-grid{grid-template-columns:1fr}}" +
      "@media print{.lw-hero .lw-ctas,.lw-hint{display:none}}";
    document.head.appendChild(s);
  }

  var ICON_PLAY = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
  var ICON_DOC = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h4"/></svg>';

  var S = null;   // state once the hero is built

  /* ---- opening-question trial ---- */
  var T = null;   // { group, sent: {} } once this lesson turns out to be in the trial
  function trialGroup() {
    try {
      var g = localStorage.getItem("aism-trial-guess");
      if (g !== "guess" && g !== "plain") { g = Math.random() < 0.5 ? "guess" : "plain"; localStorage.setItem("aism-trial-guess", g); }
      return g;
    } catch (e) { return "plain"; }
  }
  function trialStep(step) {
    if (!T || T.sent[step]) return;
    T.sent[step] = 1;
    try {
      var f = function () { if (window.plausible) window.plausible("Opening question trial", { props: { group: T.group, step: step } }); };
      if (window.aismWhenSeen) window.aismWhenSeen(f); else f();
    } catch (e) {}
  }
  function trialSetup() {
    if (!S || T || !S.missionMode || S.w.querySelector(".ks3-guess") || (S.resume && !S.resume.hidden)) return;
    var scr = screensList()[1], box = scr && scr.querySelector(".ks3-guess[data-guess]");
    var chips = box ? all(box, ".ks3-chip") : [], q = box && box.querySelector(".ks3-guess-q");
    if (!q || chips.length < 2) return;
    T = { group: trialGroup(), sent: {} };
    trialStep("shown");
    if (T.group !== "guess") return;
    var c = el("div", "lw-guess lw-x");
    c.setAttribute("role", "group");
    c.setAttribute("aria-label", "Mission 1 opening question");
    c.appendChild(el("p", "lw-gq", clean(q.textContent)));
    chips.forEach(function (chip) {
      var b = el("button", "lw-gc", chip.textContent.trim());
      b.type = "button";
      b.addEventListener("click", function () { chip.click(); track("guess"); S.start(); });
      c.appendChild(b);
    });
    S.side.insertBefore(c, S.side.firstChild);
  }
  function trialWatch() {
    if (!T) return;
    if (!welcomeActive()) trialStep("started");
    if (S.w.querySelector('.ks3-missions li[data-mission="m1"].done')) trialStep("m1 done");
  }

  function screensList() { return all(document, ".screen"); }
  function welcomeActive() { var s = screensList(); return !!(s[0] && s[0].classList.contains("active")); }
  function syncOn() { H.classList.toggle("lw-on", !!S && welcomeActive() && !document.body.classList.contains("ln-notes-on")); if (S) trialWatch(); }

  function missions() {
    try { var m = window.AismProgress && window.AismProgress.missions && window.AismProgress.missions(); return m && m.length ? m : null; } catch (e) { return null; }
  }
  function railItems() {
    return all(document, ".ln-rail .ln-i").map(function (b) {
      return { i: parseInt(b.getAttribute("data-i"), 10), label: clean((b.querySelector(".lb") || b).textContent), b: b };
    }).filter(function (x) { return !isNaN(x.i) && x.label; });
  }
  function jump(i) {
    if (typeof window.show === "function") { try { window.show(i); window.scrollTo({ top: 0 }); return true; } catch (e) {} }
    var r = document.querySelector('.ln-rail .ln-i[data-i="' + i + '"]');
    if (r) { r.click(); return true; }
    return false;
  }

  function build() {
    var screens = screensList();
    if (screens.length < 4) return false;
    var w = screens[0];
    var h1 = w.querySelector("h1");
    var next = document.getElementById("next");
    if (!h1 || !next) return false;
    css();
    var missionMode = !!w.querySelector(".ks3-missions");

    var hero = el("div", "lw-hero");
    var main = el("div", "lw-main");
    var side = el("div", "lw-side");
    hero.appendChild(main); hero.appendChild(side);
    w.insertBefore(hero, w.firstChild);

    var tag = w.querySelector(":scope > .tagrow, :scope > .tag");
    if (tag) main.appendChild(tag);
    main.appendChild(h1);

    var specEl = document.querySelector(".app > .spec, .spec");
    var specTxt = specEl ? clean(specEl.textContent) : "";
    if (specTxt) { var sr = el("div", "lw-x"); sr.appendChild(el("span", "lw-spec", specTxt)); main.appendChild(sr); }

    var big = w.querySelector(":scope > p.big");
    if (big && !missionMode) main.appendChild(big);              // old lessons: the description of the lesson
    else if (big) big.classList.add("lw-hide");                    // mission lessons: "5 missions. Guess, learn…" → meta + hint

    var meta = el("p", "lw-meta lw-x");
    main.appendChild(meta);

    var ctas = el("div", "lw-ctas lw-x");
    var go = el("button", "lw-btn go");
    go.type = "button";
    go.innerHTML = ICON_PLAY + "<span>" + (missionMode ? "Start mission 1" : "Start the lesson") + "</span>";
    function begin() { next.click(); window.scrollTo({ top: 0 }); }
    go.addEventListener("click", function () { track("start"); begin(); });
    ctas.appendChild(go);
    var nb = el("button", "lw-btn");
    nb.type = "button";
    nb.innerHTML = ICON_DOC + "<span>Read the notes</span>";
    nb.hidden = true;
    nb.addEventListener("click", function () {
      track("notes");
      var b = document.querySelector(".lnp .lnp-btn");
      if (b) b.click(); else if (window.AismNotes) window.AismNotes.open();
    });
    ctas.appendChild(nb);
    main.appendChild(ctas);

    var resume = document.getElementById("resume");
    if (resume) {
      main.appendChild(resume);
      all(resume, "button").forEach(function (b) { b.addEventListener("click", function () { track("resume"); }); });
    }
    var hint = el("p", "lw-hint lw-x", missionMode
      ? "Guess, learn, then check." + (resume ? " Your place is saved." : "") + " Or jump to any mission below."
      : "Or jump to any section below.");
    main.appendChild(hint);

    S = { w: w, main: main, side: side, meta: meta, go: go, nb: nb, resume: resume, hint: hint, missionMode: missionMode, grid: false, start: begin };
    return true;
  }

  /* Re-runnable: fills in what other scripts have added since. */
  function arrange() {
    if (!S) return;
    var w = S.w, missionMode = S.missionMode;

    /* notes button: only when lesson-notes.js built its notes view */
    if (document.querySelector(".lnp .lnp-btn") || window.AismNotes) S.nb.hidden = false;

    /* resume box showing → its own Continue/Start again replace our Start */
    if (S.resume) S.go.hidden = !S.resume.hidden;

    /* side: the preview diagram (lesson-notes.js), else the welcome screen's own first figure */
    if (!S.side.querySelector(":scope > :not(.lw-guess)")) {
      var hook = w.querySelector(":scope > .ks3-hook");             // a welcome hook video (KS3) is the strongest picture
      var fig = hook || w.querySelector(":scope > figure.lnpv") || w.querySelector(":scope > figure, :scope > .dg-fig");
      if (fig) { S.side.appendChild(fig); if (T && T.group === "guess") fig.classList.add("lw-hide"); }   // the question takes the picture's place
    }

    trialSetup();
    var ms = missions();
    var rail = railItems();

    /* coverage line */
    var bits = [];
    if (missionMode) {
      var tot = w.querySelector(".lp-total");
      if (tot) { bits.push(clean(tot.textContent)); tot.classList.add("lw-hide"); }
      else if (ms) bits.push(ms.length + " missions");
      if (ms && ms[0] && ms[0].minutes) {
        var m1 = (ms[0].measured ? "" : "~") + ms[0].minutes + " min";
        var sp = S.go.querySelector("span"); if (sp) sp.textContent = "Start mission 1 · " + m1;
      }
    } else if (rail.length) bits.push(rail.length + " sections");
    if (!S.nb.hidden) bits.push("notes included");
    S.meta.textContent = bits.join(" · ");
    S.meta.hidden = !bits.length;

    /* spec footer (lesson-notes.js) belongs right under the mission grid */
    var gm = w.querySelector("ol.ks3-missions.lw-grid");
    if (gm) all(w, ":scope > .lsp-foot").forEach(function (f) { if (gm.nextElementSibling !== f) gm.parentNode.insertBefore(f, gm.nextSibling); });

    /* the grid */
    if (S.grid) return;
    if (missionMode) {
      var map = w.querySelector("ol.ks3-missions");
      if (!map || !ms || !map.querySelector(".lp-open")) return;    // wait for progress.js to finish the map
      var h = el("h2", "lw-h lw-x", "What's in this lesson");
      var heroEl = w.querySelector(".lw-hero");                     // grid straight under the hero (a welcome guess box follows it)
      heroEl.parentNode.insertBefore(h, heroEl.nextSibling);
      h.parentNode.insertBefore(map, h.nextSibling);
      map.classList.add("lw-grid");
      ms.forEach(function (m) {
        var li = map.querySelector('li[data-mission="m' + m.n + '"]') || (m.li || null);
        if (!li || li.querySelector(".lw-sub")) return;
        var subs = rail.filter(function (r) { return r.i > m.start && r.i <= m.check; })
          .map(function (r) { return r.label; })
          .filter(function (t) { return !/^mission\s*\d/i.test(t); });
        if (subs.length) {
          var sub = el("span", "lw-sub lw-x", subs.slice(0, 5).join(" · ") + (subs.length > 5 ? " …" : ""));
          li.insertBefore(sub, li.querySelector(".lp-mmeta, .lsp"));
        }
        li.addEventListener("click", function (e) {
          if (e.target.closest("a, button, summary, details")) { if (e.target.closest(".lp-open")) track("mission"); return; }
          var a = li.querySelector(".lp-open");
          if (a) { track("mission"); a.click(); }
        });
      });
      S.grid = true;
    } else {
      if (rail.length < 2) return;
      var lnp = w.querySelector(".lnp");
      if (lnp) lnp.classList.add("lw-hide");                       // its list becomes the grid; its button is in the hero
      var h2 = el("h2", "lw-h lw-x", "What's in this lesson");
      var g = el("div", "lw-grid lw-x");
      rail.forEach(function (r, n) {
        var c = el("button", "lw-card");
        c.type = "button";
        c.appendChild(el("span", "lw-n", "Section " + (n + 1)));
        c.appendChild(el("span", "lw-t", r.label));
        c.addEventListener("click", function () { track("section"); jump(r.i); });
        g.appendChild(c);
      });
      var after = S.w.querySelector(".lw-hero");
      after.parentNode.insertBefore(h2, after.nextSibling);
      h2.parentNode.insertBefore(g, h2.nextSibling);
      S.grid = true;
    }
  }

  /* Show the welcome screen once the landing page is complete: hero built, grid built, and
     progress.js / lesson-notes.js / site-prefs.js finished adding to it (their flags), so it appears once,
     finished. Never waits more than 2.5 s; a 4 s CSS safety net covers a script that fails. */
  function loaded(flag, file) { return !!window[flag] || !document.querySelector('script[src*="' + file + '"]'); }
  function reveal() {
    if (H.classList.contains("lw-ready")) return;
    ready();
    var st = document.querySelector(".stage");
    try {
      if (st && st.animate && welcomeActive() && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches))
        st.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
    } catch (e) {}
  }
  function waitThenReveal() {
    var t0 = Date.now(), both = 0;
    (function tick() {
      arrange(); syncOn();
      var deps = loaded("__aismProgressDone", "progress.js") && loaded("__aismNotesDone", "lesson-notes.js") && loaded("__aismPrefsDone", "site-prefs.js");
      if (deps && !both) both = Date.now();
      if ((deps && S.grid) || (both && Date.now() - both > 300) || Date.now() - t0 > 2500) return reveal();
      setTimeout(tick, 40);
    })();
  }

  function start() {
    if (!build()) return ready();
    arrange();
    syncOn();
    waitThenReveal();
    [150, 400, 900, 1600, 2600, 4000, 6500].forEach(function (t) { setTimeout(function () { arrange(); syncOn(); }, t); });
    try {
      var mo = new MutationObserver(syncOn);
      screensList().forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ["class"] }); });
      mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      var mp = S.w.querySelector(".ks3-missions");             // ks3-hooks.js ticks a mission here when its check is passed
      if (mp) mo.observe(mp, { attributes: true, subtree: true, attributeFilter: ["class"] });
      if (S.resume) new MutationObserver(arrange).observe(S.resume, { attributes: true, attributeFilter: ["hidden"] });
    } catch (e) {}
    window.addEventListener("hashchange", function () { setTimeout(syncOn, 50); });
  }

  /* Start as soon as the page is parsed, not at window "load": "load" waits for every image, font and
     the analytics script, which kept the old welcome screen on show for over a second (9 Dec 2026). */
  try { start(); } catch (e) { ready(); }
})();
