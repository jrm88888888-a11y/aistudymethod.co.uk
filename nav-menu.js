/* nav-menu.js — the Mini-lessons and Games menus in the site header (Dec 2026).
   Games: hovering "Games" shows Revision Arcade, Velvet Blaster and Velvet Golf as picture cards, plus
   links to the GCSE / A-Level games-by-subject pages, the Element Shop and velvetworlds.com. To add a game
   (e.g. the racing game), add it to GAMES below with a 480x270 webp in /images/nav/.
   Plausible: "Games menu: open" {view}, "Games menu: open game" {game, view}.
   Velvet Revision: hovering it picks level → subject, then one card per exam board opens that course's
   page (subjects.html?subject=&level=&board=). Data: classcraft/specs-manifest.json, filtered to the
   same live AP courses as subjects.html. Starts on the course last opened there (localStorage "vr-last").
   Plausible: "Revision menu: open" {view}, "Revision menu: open course" {course, view}.
   Desktop (>820px): hovering, tapping or arrow-keying onto "Mini-lessons" opens a panel
   under the header: level → subject → exam board → every mini-lesson in that course, in
   specification order. Clicking a lesson opens it. Clicking "Mini-lessons" itself still
   goes to /lessons.html.
   Mobile (<=820px, inside script.js's hamburger drawer): tapping "Mini-lessons" opens the
   same picker one step at a time, with a back button.
   Data: the lesson finder's files (classcraft/quizzes/lesson-next/index.json and
   <course>.json, built by tools/build-lesson-next.py), fetched only when the menu is
   first used, so it never adds weight to a page load.
   Remembers the last level / subject / board in localStorage ("nm-pick").
   Plausible: "Nav menu: open" {view}, "Nav menu: open lesson" {course, topic, view}.
   Past Papers (Dec 2026): adds a "Past Papers" item after Mini-lessons on every page with the header (pages
   built by tools/past-papers/build-past-papers.py already have it). It works like the Mini-lessons panel
   (since 2 Jan 2027): level (GCSE, A-Level, DP) → subject → exam board → topics, each opening that topic on the
   course page. On a mini-lesson or past papers page it starts on that course. Data: /past-papers/menu.json and
   menu-topics.json, fetched only when the menu is first used. The choice is kept in localStorage "nm-papers".
   Plausible: "Papers menu: open" {view}, "Papers menu: open course" {course, topic, view}.
   Installed by tools/nav-menu-rollout.py (one <script> tag per header page; --undo removes it). */
(function () {
  "use strict";
  if (window.__nmInit) return;
  window.__nmInit = 1;

  var DATA = "/classcraft/quizzes/lesson-next/";
  var LEVELS = [["ks3", "KS3"], ["gcse", "GCSE"], ["a-level", "A-Level"], ["ibdp", "IB"], ["ap", "AP"]];
  var BOARD_ORDER = ["aqa", "edexcel", "ocr", "eduqas", "wjec", "ccea", "cambridge-igcse", "edexcel-igcse", "general", "sl", "hl", "ib",
    "physics-1", "physics-2", "physics-c-mechanics", "physics-c-em", "collegeboard"];
  var MQ = window.matchMedia ? window.matchMedia("(max-width: 820px)") : { matches: false };

  function mobile() { return MQ.matches; }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function track(n, p) { try { if (window.plausible) window.plausible(n, { props: p }); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem("nm-pick")) || {}; } catch (e) { return {}; } }
  function save(st) { try { localStorage.setItem("nm-pick", JSON.stringify(st)); } catch (e) {} }

  var P = "nav .nav-links .nm-panel ";   // every rule is scoped under this, to beat the nav-link rules in style.css / site-lesson.css
  var CSS =
    "nav .nav-links li.nm-li{position:static}" +
    "nav .nav-links a.nm-open{background:var(--accent-soft)}" +
    "html.sl nav .nav-links a.nm-open{background:#fff1c2}" +
    "nav .nav-links .nm-panel{position:absolute;left:0;right:0;top:100%;margin-top:1px;background:var(--bg-card);border-bottom:3px solid var(--border-accent);" +
      "box-shadow:0 18px 40px rgba(20,16,40,.16);font-family:var(--nu,'DM Sans',sans-serif);color:var(--text-primary);text-align:left;z-index:101}" +
    "nav .nav-links .nm-panel[hidden]{display:none!important}" +
    "html.sl nav .nav-links .nm-panel{margin-top:3px}" +
    P + "*{box-sizing:border-box}" +
    P + ".nm-panel-bridge{position:absolute;left:0;right:0;top:-18px;height:18px}" +
    P + ".nm-inner{max-width:1280px;margin:0 auto;padding:16px 2rem 18px}" +
    P + "button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;margin:0}" +
    P + "a{white-space:normal!important;text-transform:none!important;letter-spacing:0!important;border-bottom:0!important}" +
    P + ".nm-mbar{display:none}" +
    P + ".nm-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid var(--border)}" +
    P + ".nm-levels{display:flex;gap:8px;flex-wrap:wrap}" +
    P + ".nm-lv{font-family:var(--fd,inherit);font-weight:600;font-size:15px;padding:6px 16px;border:2px solid var(--border-accent);border-radius:12px;background:var(--bg-card)}" +
    P + ".nm-lv:hover{background:var(--accent-soft)}" +
    P + ".nm-lv[aria-pressed=true]{background:var(--sun,var(--accent-soft));box-shadow:0 3px 0 var(--border-accent)}" +
    P + "a.nm-all{margin-left:auto;font-family:var(--fd,inherit);font-weight:600;font-size:14.5px!important;color:var(--accent)!important;padding:6px 10px!important;text-decoration:underline;text-underline-offset:3px}" +
    P + ".nm-body{display:grid;grid-template-columns:230px 1fr;gap:22px;height:min(60vh,520px)}" +
    P + ".nm-subjects{overflow-y:auto;overscroll-behavior:contain;padding-right:6px;border-right:1px solid var(--border)}" +
    P + ".nm-sub{display:flex;align-items:center;justify-content:space-between;width:100%;text-align:left;padding:7px 12px;border-radius:10px;font-weight:700;font-size:14.5px;line-height:1.3}" +
    P + ".nm-sub:hover,"+ P + ".nm-sub:focus-visible{background:var(--accent-soft)}" +
    P + ".nm-sub[aria-pressed=true]{background:var(--accent-soft);color:var(--accent)}" +
    "html.sl " + P + ".nm-sub[aria-pressed=true],html.sl " + P + ".nm-sub:hover{background:#fff1c2;color:var(--text-primary)}" +
    P + ".nm-sub[aria-pressed=true]::after{content:'\\203A';font-size:18px;line-height:1}" +
    P + ".nm-course{overflow-y:auto;overscroll-behavior:contain;padding-right:6px}" +
    P + ".nm-hint{color:var(--text-muted);font-size:15px;padding:8px 2px}" +
    P + ".nm-head{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:10px}" +
    P + ".nm-head h3{font-family:var(--fd,inherit);font-size:18px;font-weight:600;margin:0;line-height:1.25}" +
    P + ".nm-meta{font-size:13px;color:var(--text-muted)}" +
    P + ".nm-boards{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}" +
    P + ".nm-bd{font-size:13.5px;font-weight:700;padding:4px 12px;border:1.5px solid var(--border-accent);border-radius:999px;background:var(--bg-card)}" +
    P + ".nm-bd:hover{background:var(--accent-soft)}" +
    P + ".nm-bd[aria-pressed=true]{background:var(--text-primary);color:var(--bg-card)}" +
    P + "ol.nm-lessons{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;column-gap:26px;align-items:start}" +
    P + "ol.nm-lessons li{display:block;margin:0 0 2px!important;width:auto}" +
    P + "a.nm-l{display:flex!important;align-items:flex-start;gap:9px;padding:6px 8px!important;border-radius:9px;text-decoration:none;" +
      "font-family:var(--nu,'DM Sans',sans-serif)!important;font-size:14.5px!important;font-weight:700!important;line-height:1.35;color:var(--text-primary)!important;background:none}" +
    P + "a.nm-l:hover," + P + "a.nm-l:focus-visible{background:var(--accent-soft)!important;color:var(--accent)!important}" +
    "html.sl " + P + "a.nm-l:hover,html.sl " + P + "a.nm-l:focus-visible{background:#fff1c2!important;color:var(--text-primary)!important}" +
    P + "a.nm-l[aria-current]{background:var(--accent-soft)!important;box-shadow:inset 0 0 0 2px var(--accent)}" +
    P + ".nm-n{flex:0 0 auto;min-width:24px;height:22px;padding:0 5px;border-radius:11px;border:1.5px solid var(--border-accent);font-size:11.5px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;margin-top:-1px}" +
    P + "a.nm-cp{display:inline-block;margin-top:12px;font-weight:700;font-size:14px!important;color:var(--accent)!important;padding:4px 8px!important;text-decoration:underline;text-underline-offset:3px}" +
    "@media (max-width:1024px){" + P + ".nm-inner{padding:14px 1.25rem 16px}" + P + ".nm-body{grid-template-columns:200px 1fr}}" +
    /* mobile: one step at a time inside the drawer */
    "@media (max-width:820px){" +
      "nav .nav-links li.nm-li>a::after{content:'\\25BE';margin-left:8px;display:inline-block;transition:transform .2s}" +
      "nav .nav-links li.nm-li>a.nm-open::after{transform:rotate(180deg)}" +
      "nav .nav-links .nm-panel{position:static;border:0;box-shadow:none;background:transparent;margin:2px 0 8px}" +
      P + ".nm-panel-bridge{display:none}" +
      P + ".nm-inner{padding:4px 0 0}" +
      P + ".nm-mbar{display:flex;align-items:center;gap:8px;margin-bottom:8px}" +
      P + ".nm-back{font-weight:800;font-size:15px;padding:8px 12px;border:1.5px solid var(--border-accent);border-radius:10px}" +
      P + ".nm-crumb{font-size:14px;color:var(--text-muted);font-weight:700}" +
      P + ".nm-top{flex-direction:column;align-items:stretch;border:0;padding:0;margin:0}" +
      P + ".nm-levels{flex-direction:column;gap:6px}" +
      P + ".nm-lv{text-align:left;padding:11px 14px;font-size:16px}" +
      P + "a.nm-all{margin:6px 0 0;padding:10px 4px!important;font-size:15px!important}" +
      P + ".nm-body{display:block;height:auto}" +
      P + ".nm-subjects{border:0;padding:0;overflow:visible}" +
      P + ".nm-sub{padding:11px 14px;font-size:16px}" +
      P + ".nm-sub::after{content:'\\203A';font-size:18px}" +
      P + ".nm-course{overflow:visible;padding:0}" +
      P + "ol.nm-lessons{grid-template-columns:1fr}" +
      P + "a.nm-l{padding:10px 8px!important;font-size:15.5px!important}" +
      ".nm-panel[data-step=level] .nm-mbar,.nm-panel[data-step=level] .nm-body{display:none!important}" +
      ".nm-panel[data-step=subject] .nm-top,.nm-panel[data-step=subject] .nm-course{display:none!important}" +
      ".nm-panel[data-step=course] .nm-top,.nm-panel[data-step=course] .nm-subjects{display:none!important}" +
    "}";

  var G = "nav .nav-links .nm-gpanel ";
  var GCSS =
    G + ".nm-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;max-width:960px}" +
    G + "a.nm-g{display:flex!important;flex-direction:column;padding:0!important;border:2px solid var(--border-accent);border-radius:14px;overflow:hidden;" +
      "background:var(--bg-card)!important;text-decoration:none;color:var(--text-primary)!important;transition:transform .12s,box-shadow .12s}" +
    G + "a.nm-g:hover," + G + "a.nm-g:focus-visible{transform:translateY(-2px);box-shadow:0 6px 0 var(--border-accent)}" +
    G + ".nm-gimg{display:block;background:#0d0b1f;line-height:0}" +
    G + ".nm-gimg img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}" +
    G + ".nm-gt{display:flex;flex-direction:column;gap:3px;padding:10px 14px 13px}" +
    G + ".nm-gt b{font-family:var(--fd,inherit);font-size:17px;font-weight:600;line-height:1.2}" +
    G + ".nm-gt small{font-size:12px;font-weight:800;color:var(--accent2,var(--accent));letter-spacing:.2px}" +
    G + ".nm-gt span{font-size:14px;font-weight:600;line-height:1.4;color:var(--text-secondary)}" +
    G + ".nm-gfoot{display:flex;flex-wrap:wrap;gap:6px 22px;margin-top:16px;padding-top:12px;border-top:1px solid var(--border);max-width:960px}" +
    G + ".nm-gfoot a{font-weight:700;font-size:14.5px!important;color:var(--accent)!important;padding:4px 2px!important;text-decoration:underline;text-underline-offset:3px;background:none!important}" +
    "@media (max-width:820px){" +
      G + ".nm-grid{grid-template-columns:1fr;gap:10px}" +
      G + "a.nm-g{flex-direction:row;align-items:center}" +
      G + ".nm-gimg{flex:0 0 112px}" +
      G + ".nm-gt{padding:8px 12px}" +
      G + ".nm-gt span{font-size:13.5px}" +
      G + ".nm-gfoot{flex-direction:column;gap:2px;margin-top:10px}" +
      G + ".nm-gfoot a{padding:8px 4px!important;font-size:15px!important}" +
    "}";

  var R = "nav .nav-links .nm-rpanel ";
  var RCSS =
    R + ".nm-body{height:min(52vh,440px)}" +
    R + ".nm-rv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;margin-top:6px}" +
    R + "a.nm-rv{display:flex!important;flex-direction:column;gap:2px;position:relative;padding:14px 40px 14px 16px!important;border:2px solid var(--border-accent);border-radius:14px;" +
      "background:var(--bg-card)!important;text-decoration:none;color:var(--text-primary)!important;transition:transform .12s,box-shadow .12s}" +
    R + "a.nm-rv:hover," + R + "a.nm-rv:focus-visible{transform:translateY(-2px);box-shadow:0 5px 0 var(--border-accent);background:var(--accent-soft)!important}" +
    "html.sl " + R + "a.nm-rv:hover,html.sl " + R + "a.nm-rv:focus-visible{background:#fff1c2!important}" +
    R + "a.nm-rv b{font-family:var(--fd,inherit);font-size:17px;font-weight:600;line-height:1.2}" +
    R + "a.nm-rv small{font-size:13px;font-weight:700;color:var(--text-muted)}" +
    R + "a.nm-rv span{position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:20px;font-weight:800}" +
    R + ".nm-rv-note{margin-top:16px;font-size:14px;font-weight:600;line-height:1.5;color:var(--text-secondary);max-width:640px}" +
    "@media (max-width:820px){" + R + ".nm-body{height:auto}" + R + ".nm-rv-grid{grid-template-columns:1fr;gap:8px}" + R + ".nm-rv-note{font-size:13.5px}}";

  var Q = "nav .nav-links .nm-ppanel ";
  var QCSS =
    Q + ".nm-bd small{font-size:12px;font-weight:700;color:var(--text-muted);margin-left:5px}" +
    Q + ".nm-bd[aria-pressed=true] small{color:inherit}" +
    Q + "a.nm-l{justify-content:space-between;gap:12px}" +
    Q + "a.nm-l small{flex:0 0 auto;font-size:12.5px;font-weight:700;color:var(--text-muted);white-space:nowrap;line-height:1.55}" +
    Q + "h4.nm-gh{font-family:var(--fd,inherit);font-size:15px;font-weight:600;line-height:1.3;margin:14px 0 4px;padding:0 8px}" +
    Q + "h4.nm-gh:first-of-type{margin-top:2px}" +
    Q + ".nm-made{display:inline-block;background:#6a30b8;color:#fff;font-size:12.5px;font-weight:800;line-height:1.3;border-radius:999px;padding:4px 12px;margin:0 0 10px}" +
    Q + ".nm-foot{display:flex;flex-wrap:wrap;gap:0 18px}" +
    "@media (max-width:820px){" + Q + ".nm-foot{flex-direction:column}" + Q + ".nm-foot a.nm-cp{padding:8px!important;font-size:15px!important;margin-top:6px}}";

  // Shared open/close behaviour for a header item with a panel: hover on desktop, first tap opens on touch
  // screens (a second tap follows the link), ArrowDown opens and Escape closes, and inside the phone drawer
  // the link expands the panel in place. Opening one panel closes any other.
  function wire(li, link, panel, h) {
    var openT = 0, closeT = 0, lastPointer = "mouse";
    li.classList.add("nm-li");
    link.setAttribute("aria-haspopup", "true");
    link.setAttribute("aria-expanded", "false");
    link.setAttribute("aria-controls", panel.id);
    function open(focusFirst) {
      clearTimeout(closeT);
      if (!panel.hidden) return;
      try { document.dispatchEvent(new CustomEvent("nm:open", { detail: panel })); } catch (e) {}
      panel.hidden = false;
      link.setAttribute("aria-expanded", "true");
      link.classList.add("nm-open");
      h.onOpen(focusFirst);
    }
    function close() {
      clearTimeout(openT);
      if (panel.hidden) return;
      panel.hidden = true;
      link.setAttribute("aria-expanded", "false");
      link.classList.remove("nm-open");
      if (h.onClose) h.onClose();
    }
    document.addEventListener("nm:open", function (e) { if (e.detail !== panel) close(); });
    li.addEventListener("mouseenter", function () {
      if (mobile()) return;
      clearTimeout(closeT);
      if (h.onHover) h.onHover();
      openT = setTimeout(function () { open(false); }, 120);
    });
    li.addEventListener("mouseleave", function () {
      if (mobile() || lastPointer === "touch") return;   // touch screens send stray mouse events; outside taps close instead
      clearTimeout(openT);
      closeT = setTimeout(close, 280);
    });
    li.addEventListener("pointerdown", function (e) { lastPointer = e.pointerType || "mouse"; }, true);
    document.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") lastPointer = "mouse"; }, { passive: true });
    link.addEventListener("click", function (e) {
      if (mobile()) {             // drawer: the link expands its panel instead of leaving the page
        e.preventDefault(); e.stopPropagation();
        if (panel.hidden) open(false); else close();
        return;
      }
      if (lastPointer === "touch" && panel.hidden) { e.preventDefault(); open(false); }   // first tap opens, second follows the link
    });
    link.addEventListener("keydown", function (e) {
      if (mobile()) return;
      if (e.key === "ArrowDown" || (e.key === " " && panel.hidden)) { e.preventDefault(); open(true); }
    });
    li.addEventListener("focusout", function (e) {
      if (mobile()) return;
      // a re-render can remove the focused button, so check where focus and pointer actually are a moment later
      if (!e.relatedTarget || !li.contains(e.relatedTarget)) closeT = setTimeout(function () {
        if (!li.contains(document.activeElement) && !li.matches(":hover")) close();
      }, 120);
    });
    li.addEventListener("focusin", function () { clearTimeout(closeT); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden && !mobile()) { close(); link.focus(); }
    });
    document.addEventListener("pointerdown", function (e) {
      if (!panel.hidden && !mobile() && !li.contains(e.target)) close();
    });
    var onMQ = function () { close(); if (h.onReset) h.onReset(); };   // switching between phone and desktop layouts closes it
    if (MQ.addEventListener) MQ.addEventListener("change", onMQ); else if (MQ.addListener) MQ.addListener(onMQ);
  }

  function findLink(re) {
    var found = null;
    [].forEach.call(document.querySelectorAll("nav .nav-links a"), function (a) {
      if (!found && re.test(a.getAttribute("href") || "")) found = a;
    });
    return found && found.closest("li") ? found : null;
  }

  function initLessons() {
    var link = null;
    [].forEach.call(document.querySelectorAll("nav .nav-links a"), function (a) {
      if (!link && /(^|\/)lessons\.html$/.test(a.getAttribute("href") || "")) link = a;
    });
    var li = link && link.closest("li");
    if (!li) return;

    var st = load();                       // {level, subject, boards: {"gcse/biology": "aqa"}}
    if (!st.boards) st.boards = {};
    // On a mini-lesson page (classcraft/quizzes/lesson-header.js sets window.__nmCourse to the lesson's course key,
    // e.g. "maths-a-level-aqa") the menu starts on that course, so the rest of the course is one hover away. The
    // level is read from the key straight away; subject and board follow once the course list has loaded. Nothing
    // is saved until the visitor picks something themselves.
    var here = window.__nmCourse || "", hereLv = here && /-(ks3|gcse|a-level|ibdp|ap)(-|$)/.exec(here);
    if (hereLv) st.level = hereLv[1];
    function applyHere() {
      if (!here || !courses) return;
      var hc = courses.filter(function (c) { return c.k === here; })[0];
      if (hc) { st.level = hc.l; st.subject = hc.s; st.boards[hc.l + "/" + hc.s] = hc.b; }
      here = "";
    }
    var courses = null, loading = null, cache = {}, token = 0, opened = false, step = "level";
    var subT = 0, lastX = 0;

    li.classList.add("nm-li");
    link.setAttribute("aria-haspopup", "true");
    link.setAttribute("aria-expanded", "false");
    link.setAttribute("aria-controls", "nm-panel");

    var panel = document.createElement("div");
    panel.id = "nm-panel";
    panel.className = "nm-panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Mini-lessons by course");
    panel.innerHTML =
      '<div class="nm-panel-bridge"></div><div class="nm-inner">' +
      '<div class="nm-mbar"><button type="button" class="nm-back" data-nm-back>‹ Back</button><span class="nm-crumb" data-nm-crumb></span></div>' +
      '<div class="nm-top"><div class="nm-levels" data-nm-levels></div><a class="nm-all" href="/lessons.html">All mini-lessons →</a></div>' +
      '<div class="nm-body"><div class="nm-subjects" data-nm-subjects></div><div class="nm-course" data-nm-course aria-live="polite"></div></div>' +
      "</div>";
    li.appendChild(panel);
    var elLv = panel.querySelector("[data-nm-levels]"), elSub = panel.querySelector("[data-nm-subjects]"),
        elCourse = panel.querySelector("[data-nm-course]"), elCrumb = panel.querySelector("[data-nm-crumb]");

    function ensure() {
      if (!loading) loading = fetch(DATA + "index.json").then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (list) { courses = list.filter(function (c) { return c.n > 0; }); })
        .catch(function (e) { loading = null; throw e; });
      return loading;
    }
    function levelName(l) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i][0] === l) return LEVELS[i][1]; return l; }
    function subjectsFor(lv) {
      var seen = {}, out = [];
      courses.forEach(function (c) { if (c.l === lv && !seen[c.s]) { seen[c.s] = 1; out.push([c.s, c.sd]); } });
      return out.sort(function (a, b) { return a[1].localeCompare(b[1]); });
    }
    function boardsFor(lv, s) {
      return courses.filter(function (c) { return c.l === lv && c.s === s; })
        .sort(function (a, b) { return BOARD_ORDER.indexOf(a.b) - BOARD_ORDER.indexOf(b.b); });
    }
    function subjectName() {
      var c = courses && courses.filter(function (x) { return x.l === st.level && x.s === st.subject; })[0];
      return c ? c.sd : "";
    }

    function renderLevels() {
      elLv.innerHTML = LEVELS.map(function (l) {
        return '<button type="button" class="nm-lv" data-lv="' + l[0] + '" aria-pressed="' + (l[0] === st.level) + '">' + l[1] + "</button>";
      }).join("");
    }
    function renderSubjects() {
      if (!courses) { elSub.innerHTML = '<p class="nm-hint">Loading…</p>'; return; }
      var list = subjectsFor(st.level);
      elSub.innerHTML = list.map(function (s) {
        return '<button type="button" class="nm-sub" data-s="' + esc(s[0]) + '" aria-pressed="' + (s[0] === st.subject) + '">' + esc(s[1]) + "</button>";
      }).join("");
      var on = elSub.querySelector("[aria-pressed=true]");   // keep a remembered subject in view
      if (on && !mobile()) elSub.scrollTop = Math.max(0, on.offsetTop - elSub.clientHeight / 3);
    }
    function renderCourse() {
      var my = ++token;
      if (!courses) { elCourse.innerHTML = ""; return; }
      if (!st.subject) { elCourse.innerHTML = '<p class="nm-hint">Point at a subject to see every mini-lesson in it.</p>'; return; }
      var boards = boardsFor(st.level, st.subject);
      if (!boards.length) { elCourse.innerHTML = ""; return; }
      var bk = st.level + "/" + st.subject, b = st.boards[bk];
      if (!boards.some(function (c) { return c.b === b; })) b = boards[0].b;
      var c = boards.filter(function (x) { return x.b === b; })[0];
      var chips = boards.length > 1 ? '<div class="nm-boards" aria-label="Exam board">' + boards.map(function (x) {
        return '<button type="button" class="nm-bd" data-b="' + esc(x.b) + '" aria-pressed="' + (x.b === b) + '">' + esc(x.bd) + "</button>";
      }).join("") + "</div>" : "";
      var head = '<div class="nm-head"><h3>' + esc(c.d) + '</h3><span class="nm-meta">' + c.n + " mini-lesson" + (c.n === 1 ? "" : "s") +
        " · in " + (c.l === "ap" ? "course" : "specification") + " order</span></div>";
      var foot = '<a class="nm-cp" href="/lessons/' + esc(c.k) + '.html">' + esc(c.d) + " course page →</a>";
      if (cache[c.k]) { draw(cache[c.k]); return; }
      elCourse.innerHTML = head + chips + '<p class="nm-hint">Loading…</p>';
      fetch(DATA + c.k + ".json").then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (d) {
        cache[c.k] = d;
        if (my === token) draw(d);
      }).catch(function () {
        if (my === token) elCourse.innerHTML = head + chips + '<p class="nm-hint">Couldn’t load this course.</p>' + foot;
      });
      function draw(d) {
        var rows = d.t || [];
        elCourse.innerHTML = head + chips + '<ol class="nm-lessons">' + rows.map(function (r, i) {
          var href = "/classcraft/adventures/" + (r[4] || c.k + "-" + r[0]) + "-mini-lesson.html";
          return '<li><a class="nm-l" href="' + esc(href) + '"' + (href === location.pathname ? ' aria-current="page"' : "") + ' data-k="' + esc(c.k) + '" data-t="' + esc(r[0]) + '"><span class="nm-n">' + (i + 1) +
            "</span><span>" + esc(r[1]) + "</span></a></li>";
        }).join("") + "</ol>" + foot;
      }
    }
    function renderAll() {
      renderLevels(); renderSubjects(); renderCourse();
      panel.setAttribute("data-step", step);
      var sn = subjectName();
      elCrumb.textContent = step === "course" && sn ? levelName(st.level) + " · " + sn : levelName(st.level);
    }

    function setLevel(lv) {
      if (st.level === lv) return;
      st.level = lv;
      if (courses && !subjectsFor(lv).some(function (s) { return s[0] === st.subject; })) st.subject = "";
      save(st);
      renderAll();
    }
    function setSubject(s) {
      if (st.subject === s) return;
      st.subject = s; save(st);
      [].forEach.call(elSub.querySelectorAll(".nm-sub"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === s)); });
      renderCourse();
    }

    wire(li, link, panel, {
      onOpen: function (focusFirst) {
        if (!st.level) st.level = "gcse";
        step = mobile() ? (load().level ? "subject" : "level") : step;
        renderAll();
        ensure().then(function () {
          applyHere();
          if (st.subject && !subjectsFor(st.level).some(function (s) { return s[0] === st.subject; })) st.subject = "";
          var had = panel.contains(document.activeElement);
          renderAll();
          if (had || (focusFirst && document.activeElement === document.body)) refocus(".nm-lv[aria-pressed=true]");   // the re-render replaced the focused button
        }).catch(function () {
          elSub.innerHTML = "";
          elCourse.innerHTML = '<p class="nm-hint">Couldn\u2019t load the course list. <a href="/lessons.html">Browse every course \u2192</a></p>';
        });
        if (!opened) { opened = true; track("Nav menu: open", { view: mobile() ? "mobile" : "desktop" }); }
        if (focusFirst) { var f = elLv.querySelector("[aria-pressed=true]") || elLv.querySelector("button"); if (f) f.focus(); }
      },
      onClose: function () { clearTimeout(subT); },
      onHover: function () { ensure().catch(function () {}); },
      onReset: function () { step = "level"; }
    });
    panel.addEventListener("mousemove", function (e) { lastX = e.clientX; });

    /* ---- choices ---- */
    panel.addEventListener("click", function (e) {
      var t = e.target.closest("button, a");
      if (!t) return;
      if (t.hasAttribute("data-lv")) {
        setLevel(t.getAttribute("data-lv"));
        if (mobile()) { step = "subject"; renderAll(); } else refocus(".nm-lv[aria-pressed=true]");
        return;
      }
      if (t.hasAttribute("data-s")) { clearTimeout(subT); setSubject(t.getAttribute("data-s")); if (mobile()) { step = "course"; renderAll(); li.parentNode.scrollTop = Math.max(0, li.offsetTop - 8); } return; }
      if (t.hasAttribute("data-b")) { st.boards[st.level + "/" + st.subject] = t.getAttribute("data-b"); save(st); renderCourse(); refocus(".nm-bd[aria-pressed=true]"); return; }
      if (t.hasAttribute("data-nm-back")) { step = step === "course" ? "subject" : "level"; renderAll(); return; }
      if (t.classList.contains("nm-l")) {
        track("Nav menu: open lesson", { course: t.getAttribute("data-k"), topic: t.getAttribute("data-t"), view: mobile() ? "mobile" : "desktop" });
      }
    });
    // Hover a level or subject to preview it. Subjects wait a little longer when the pointer is heading right
    // (towards the lessons), so crossing other subjects on the way doesn't switch the course.
    panel.addEventListener("mouseover", function (e) {
      if (mobile()) return;
      var lv = e.target.closest(".nm-lv"), sb = e.target.closest(".nm-sub");
      if (lv) { clearTimeout(subT); var l = lv.getAttribute("data-lv"); subT = setTimeout(function () { setLevel(l); }, 140); return; }
      if (sb) { clearTimeout(subT); trySub(sb.getAttribute("data-s"), st.subject ? 130 : 50); return; }
      if (e.target.closest(".nm-course")) clearTimeout(subT);
    });
    function refocus(sel) { var f = panel.querySelector(sel); if (f) f.focus(); }
    function trySub(s, wait) {   // still heading right after the wait? check again rather than switch
      var x0 = lastX;
      subT = setTimeout(function () { if (lastX > x0 + 6) trySub(s, 110); else setSubject(s); }, wait);
    }
    panel.addEventListener("keydown", function (e) {   // arrow keys within the level row and the subject list
      var t = e.target, row = t.classList.contains("nm-lv") ? ".nm-lv" : t.classList.contains("nm-sub") ? ".nm-sub" : "";
      if (!row) return;
      var all = [].slice.call(panel.querySelectorAll(row)), i = all.indexOf(t),
          fwd = row === ".nm-lv" ? "ArrowRight" : "ArrowDown", back = row === ".nm-lv" ? "ArrowLeft" : "ArrowUp";
      if (e.key === fwd && i < all.length - 1) { e.preventDefault(); all[i + 1].focus(); }
      if (e.key === back && i > 0) { e.preventDefault(); all[i - 1].focus(); }
    });

  }


  /* ---- Games dropdown ---- */
  var GAMES = [
    { id: "arcade", name: "Revision Arcade", line: "22 retro revision games for every subject, level and exam board.",
      href: "/classcraft/arcade.html", img: "/images/nav/revision-arcade.webp" },
    { id: "blaster", name: "Velvet Blaster", tag: "Velvet Worlds", line: "Elements 1 to 24 in the Element Shop each have a 3D world to explore.",
      href: "https://velvetworlds.com/blaster/", img: "/images/nav/velvet-blaster.webp" },
    { id: "golf", name: "Velvet Golf", tag: "Velvet Worlds", line: "Mini-golf through the Standard Model, one course for each particle.",
      href: "https://velvetworlds.com/golf/", img: "/images/nav/velvet-golf.webp" }
  ];
  var GAME_LINKS = [["GCSE games by subject", "/gcse-revision-games.html"], ["A-Level games by subject", "/alevel-revision-games.html"],
    ["Element Shop", "/classcraft/arcade/elements.html"], ["All Velvet Worlds games →", "https://velvetworlds.com/"]];

  function initGames() {
    var link = findLink(/(^|\/)gcse-revision-games\.html$/);
    if (!link) return;
    var li = link.closest("li"), opened = false, imgs = false;
    var panel = document.createElement("div");
    panel.id = "nm-games";
    panel.className = "nm-panel nm-gpanel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Games");
    panel.innerHTML = '<div class="nm-panel-bridge"></div><div class="nm-inner"><div class="nm-grid">' +
      GAMES.map(function (g) {
        return '<a class="nm-g" href="' + esc(g.href) + '" data-g="' + g.id + '"><span class="nm-gimg"><img alt="" width="480" height="270" data-src="' + esc(g.img) + '"></span>' +
          '<span class="nm-gt"><b>' + esc(g.name) + "</b>" + (g.tag ? "<small>" + esc(g.tag) + "</small>" : "") + "<span>" + esc(g.line) + "</span></span></a>";
      }).join("") + '</div><div class="nm-gfoot">' +
      GAME_LINKS.map(function (l) { return '<a href="' + esc(l[1]) + '">' + esc(l[0]) + "</a>"; }).join("") + "</div></div>";
    li.appendChild(panel);
    function loadImgs() {   // thumbnails load only once the menu is first used
      if (imgs) return; imgs = true;
      [].forEach.call(panel.querySelectorAll("img[data-src]"), function (im) { im.src = im.getAttribute("data-src"); });
    }
    wire(li, link, panel, {
      onHover: loadImgs,
      onOpen: function (focusFirst) {
        loadImgs();
        if (!opened) { opened = true; track("Games menu: open", { view: mobile() ? "mobile" : "desktop" }); }
        if (focusFirst) { var f = panel.querySelector("a"); if (f) f.focus(); }
      }
    });
    panel.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (a) track("Games menu: open game", { game: a.getAttribute("data-g") || a.getAttribute("href"), view: mobile() ? "mobile" : "desktop" });
    });
  }


  /* ---- Velvet Revision menu: level → subject → one card per exam board → that course's page ---- */
  var RV_LEVELS = [["ks3", "KS3"], ["gcse", "GCSE"], ["a-level", "A-Level"], ["ibdp", "IB"], ["ap", "AP"]];
  var RV_BOARDS = ["aqa", "edexcel", "ocr", "eduqas", "ccea", "cambridge-igcse", "edexcel-igcse", "general", "hl", "sl",
    "physics-1", "physics-2", "physics-c-mechanics", "physics-c-em", "collegeboard"];
  // Same list as subjects.html: the AP courses with content on the site (the manifest lists more).
  var RV_AP_LIVE = { "physics-ap-physics-1": 1, "physics-ap-physics-2": 1, "physics-ap-physics-c-mechanics": 1, "physics-ap-physics-c-em": 1, "chemistry-ap-collegeboard": 1 };
  var RV_BOARD_LABEL = { "chemistry-ap-collegeboard": "AP Chemistry" };

  function initRevision() {
    var link = findLink(/(^|\/)subjects\.html$/);
    if (!link) return;
    var li = link.closest("li"), list = null, loading = null, opened = false, step = "level", subT = 0, lastX = 0;
    var st = { level: "", subject: "" }, touched = false;
    try { var nm = load(); if (nm.level) { st.level = nm.level; st.subject = nm.subject || ""; } } catch (e) {}
    function syncLast() {   // start on the course this browser last opened in Velvet Revision (read at open time, so
      if (touched || !list) return;   // a course chosen on subjects.html itself counts), else the Mini-lessons choice
      var k = null, hit = false;
      try { k = localStorage.getItem("vr-last"); } catch (e) {}
      [window.__nmCourse, k].forEach(function (key) {       // on a mini-lesson page, that lesson's course comes first
        if (hit || !key) return;
        list.forEach(function (e) { if (e.key === key) { st.level = e.level; st.subject = e.subject; hit = true; } });
      });
    }
    var panel = document.createElement("div");
    panel.id = "nm-rev";
    panel.className = "nm-panel nm-rpanel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Velvet Revision courses");
    panel.innerHTML = '<div class="nm-panel-bridge"></div><div class="nm-inner">' +
      '<div class="nm-mbar"><button type="button" class="nm-back" data-nm-back>‹ Back</button><span class="nm-crumb" data-nm-crumb></span></div>' +
      '<div class="nm-top"><div class="nm-levels" data-nm-levels></div><a class="nm-all" href="/subjects.html">All courses →</a></div>' +
      '<div class="nm-body"><div class="nm-subjects" data-nm-subjects></div><div class="nm-course" data-nm-course aria-live="polite"></div></div></div>';
    li.appendChild(panel);
    var elLv = panel.querySelector("[data-nm-levels]"), elSub = panel.querySelector("[data-nm-subjects]"),
        elCourse = panel.querySelector("[data-nm-course]"), elCrumb = panel.querySelector("[data-nm-crumb]");

    function ensure() {
      if (!loading) loading = fetch("/classcraft/specs-manifest.json").then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (m) {
          list = m.filter(function (e) { return e.level !== "ap" || RV_AP_LIVE[e.key]; });
        }).catch(function (e) { loading = null; throw e; });
      return loading;
    }
    function subjects(lv) {
      var seen = {}, out = [];
      list.forEach(function (e) { if (e.level === lv && !seen[e.subject]) { seen[e.subject] = 1; out.push([e.subject, e.subjectDisplay]); } });
      return out.sort(function (a, b) { return a[1].localeCompare(b[1]); });
    }
    function boards(lv, s) {
      return list.filter(function (e) { return e.level === lv && e.subject === s; })
        .sort(function (a, b) { return RV_BOARDS.indexOf(a.board) - RV_BOARDS.indexOf(b.board); });
    }
    function lvName(l) { for (var i = 0; i < RV_LEVELS.length; i++) if (RV_LEVELS[i][0] === l) return RV_LEVELS[i][1]; return l; }
    function render() {
      elLv.innerHTML = RV_LEVELS.map(function (l) {
        return '<button type="button" class="nm-lv" data-lv="' + l[0] + '" aria-pressed="' + (l[0] === st.level) + '">' + l[1] + "</button>";
      }).join("");
      if (!list) { elSub.innerHTML = '<p class="nm-hint">Loading…</p>'; elCourse.innerHTML = ""; }
      else {
        elSub.innerHTML = subjects(st.level).map(function (s) {
          return '<button type="button" class="nm-sub" data-s="' + esc(s[0]) + '" aria-pressed="' + (s[0] === st.subject) + '">' + esc(s[1]) + "</button>";
        }).join("");
        var on = elSub.querySelector("[aria-pressed=true]");
        if (on && !mobile()) elSub.scrollTop = Math.max(0, on.offsetTop - elSub.clientHeight / 3);
        renderCourse();
      }
      panel.setAttribute("data-step", step);
      var sd = list && st.subject ? (boards(st.level, st.subject)[0] || {}).subjectDisplay : "";
      elCrumb.textContent = step === "course" && sd ? lvName(st.level) + " · " + sd : lvName(st.level);
    }
    function renderCourse() {
      var bs = st.subject ? boards(st.level, st.subject) : [];
      if (!bs.length) { elCourse.innerHTML = '<p class="nm-hint">Point at a subject to choose your course.</p>'; return; }
      var e0 = bs[0];
      elCourse.innerHTML = '<div class="nm-head"><h3>' + esc(lvName(e0.level) + " " + e0.subjectDisplay) + '</h3><span class="nm-meta">' +
        (bs.length > 1 ? "Choose your exam board" : "Your course") + "</span></div>" +
        '<div class="nm-rv-grid">' + bs.map(function (e) {
          var name = RV_BOARD_LABEL[e.key] || e.boardDisplay;
          return '<a class="nm-rv" href="/subjects.html?subject=' + encodeURIComponent(e.subject) + "&level=" + encodeURIComponent(e.level) +
            "&board=" + encodeURIComponent(e.board) + '" data-k="' + esc(e.key) + '"><b>' + esc(name) + "</b>" +
            (e.specCode ? "<small>" + esc(e.specCode) + "</small>" : "") + "<span>→</span></a>";
        }).join("") + "</div>" +
        '<p class="nm-rv-note">Each course page has your whole ' + (e0.level === "ap" ? "course on one page, in course order" : "specification on one page, in exam-board order") +
        ', with the six Velvet stages: View, Evaluate, Learn, Verify, Explore, Transform.</p>';
    }
    function setLevel(lv) {
      touched = true;
      if (st.level === lv) return;
      st.level = lv;
      if (list && !subjects(lv).some(function (s) { return s[0] === st.subject; })) st.subject = "";
      render();
    }
    function setSubject(s) {
      touched = true;
      if (st.subject === s) return;
      st.subject = s;
      [].forEach.call(elSub.querySelectorAll(".nm-sub"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === s)); });
      renderCourse();
    }
    function refocus(sel) { var f = panel.querySelector(sel); if (f) f.focus(); }
    function trySub(s, wait) {
      var x0 = lastX;
      subT = setTimeout(function () { if (lastX > x0 + 6) trySub(s, 110); else setSubject(s); }, wait);
    }

    wire(li, link, panel, {
      onHover: function () { ensure().catch(function () {}); },
      onOpen: function (focusFirst) {
        syncLast();
        if (!st.level) st.level = "gcse";
        step = mobile() ? (st.subject ? "subject" : "level") : step;
        render();
        ensure().then(function () {
          syncLast();
          if (mobile() && step === "level" && st.subject) step = "subject";
          if (st.subject && !subjects(st.level).some(function (s) { return s[0] === st.subject; })) st.subject = "";
          var had = panel.contains(document.activeElement);
          render();
          if (had || (focusFirst && document.activeElement === document.body)) refocus(".nm-lv[aria-pressed=true]");
        }).catch(function () {
          elSub.innerHTML = "";
          elCourse.innerHTML = '<p class="nm-hint">Couldn’t load the course list. <a href="/subjects.html">Open Velvet Revision →</a></p>';
        });
        if (!opened) { opened = true; track("Revision menu: open", { view: mobile() ? "mobile" : "desktop" }); }
        if (focusFirst) refocus(".nm-lv[aria-pressed=true]");
      },
      onClose: function () { clearTimeout(subT); },
      onReset: function () { step = "level"; }
    });
    panel.addEventListener("mousemove", function (e) { lastX = e.clientX; });
    panel.addEventListener("click", function (e) {
      var t = e.target.closest("button, a");
      if (!t) return;
      if (t.hasAttribute("data-lv")) { setLevel(t.getAttribute("data-lv")); if (mobile()) { step = "subject"; render(); } else refocus(".nm-lv[aria-pressed=true]"); return; }
      if (t.hasAttribute("data-s")) { clearTimeout(subT); setSubject(t.getAttribute("data-s")); if (mobile()) { step = "course"; render(); li.parentNode.scrollTop = Math.max(0, li.offsetTop - 8); } return; }
      if (t.hasAttribute("data-nm-back")) { step = step === "course" ? "subject" : "level"; render(); return; }
      if (t.classList.contains("nm-rv")) track("Revision menu: open course", { course: t.getAttribute("data-k"), view: mobile() ? "mobile" : "desktop" });
    });
    panel.addEventListener("mouseover", function (e) {
      if (mobile()) return;
      var lv = e.target.closest(".nm-lv"), sb = e.target.closest(".nm-sub");
      if (lv) { clearTimeout(subT); var l = lv.getAttribute("data-lv"); subT = setTimeout(function () { setLevel(l); }, 140); return; }
      if (sb) { clearTimeout(subT); trySub(sb.getAttribute("data-s"), st.subject ? 130 : 50); return; }
      if (e.target.closest(".nm-course")) clearTimeout(subT);
    });
    panel.addEventListener("keydown", function (e) {
      var t = e.target, row = t.classList.contains("nm-lv") ? ".nm-lv" : t.classList.contains("nm-sub") ? ".nm-sub" : "";
      if (!row) return;
      var all = [].slice.call(panel.querySelectorAll(row)), i = all.indexOf(t),
          fwd = row === ".nm-lv" ? "ArrowRight" : "ArrowDown", back = row === ".nm-lv" ? "ArrowLeft" : "ArrowUp";
      if (e.key === fwd && i < all.length - 1) { e.preventDefault(); all[i + 1].focus(); }
      if (e.key === back && i > 0) { e.preventDefault(); all[i - 1].focus(); }
    });
  }

  /* ---- Past Papers menu: level → subject → exam board → topics, laid out like the Mini-lessons menu (2 Jan 2027).
     IB has our own made-up practice questions (IB papers can't be shared), so that level says so and never says
     "past papers". Data: /past-papers/menu.json (courses) and menu-topics.json (each course's topics), both written by
     tools/past-papers/build-dp-practice.py add_to_hub(). To add a level, give its courses a new "l" in menu.json and
     list it here. ---- */
  var PP_LEVELS = [["GCSE", "GCSE"], ["A-level", "A-Level"], ["IB", "DP (IB)"]];
  var PP_BOARDS = ["AQA", "Edexcel", "OCR", "CCEA", "IB"];
  function initPapers() {
    var link = findLink(/^\/past-papers\/(index\.html)?$/);
    if (!link) {   // pages built before the section existed: add the item after Mini-lessons
      var ml = findLink(/(^|\/)lessons\.html$/);
      if (!ml) return;
      var nli = document.createElement("li");
      nli.innerHTML = '<a href="/past-papers/">Past Papers</a>';
      ml.closest("li").parentNode.insertBefore(nli, ml.closest("li").nextSibling);
      link = nli.firstChild;
    }
    if (/^\/past-papers\//.test(location.pathname)) link.classList.add("active");
    var li = link.closest("li"), list = null, topics = {}, loading = null, opened = false, touched = false, step = "level";
    var st = { level: "", subject: "", boards: {} }, subT = 0, lastX = 0;
    try { var sv = JSON.parse(localStorage.getItem("nm-papers")); if (sv && sv.boards) { st = sv; touched = !!st.level; } } catch (e) {}
    function keep() { touched = true; try { localStorage.setItem("nm-papers", JSON.stringify(st)); } catch (e) {} }

    var panel = document.createElement("div");
    panel.id = "nm-papers";
    panel.className = "nm-panel nm-ppanel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Past papers by course");
    panel.innerHTML = '<div class="nm-panel-bridge"></div><div class="nm-inner">' +
      '<div class="nm-mbar"><button type="button" class="nm-back" data-nm-back>‹ Back</button><span class="nm-crumb" data-nm-crumb></span></div>' +
      '<div class="nm-top"><div class="nm-levels" data-nm-levels></div><a class="nm-all" href="/past-papers/">All past papers →</a></div>' +
      '<div class="nm-body"><div class="nm-subjects" data-nm-subjects></div><div class="nm-course" data-nm-course aria-live="polite"></div></div></div>';
    li.appendChild(panel);
    var elLv = panel.querySelector("[data-nm-levels]"), elSub = panel.querySelector("[data-nm-subjects]"),
        elCourse = panel.querySelector("[data-nm-course]"), elCrumb = panel.querySelector("[data-nm-crumb]");

    function get(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }); }
    function ensure() {
      if (!loading) loading = Promise.all([get("/past-papers/menu.json"), get("/past-papers/menu-topics.json").catch(function () { return {}; })]).then(function (r) {
        topics = r[1];
        list = r[0].map(function (e) {   // "Biology A" and "Geography B" are boards' own versions of one subject: one entry, the letter on the board
          var m = / ([AB])$/.exec(e.s);
          e.sub = m && e.l !== "IB" ? e.s.slice(0, -2) : e.s;
          e.bd = e.b + (e.sub !== e.s ? " " + m[1] : "");
          return e;
        });
        start();
      }).catch(function (e) { loading = null; throw e; });
      return loading;
    }
    // Where the menu starts: the course page being read, or the lesson's own course; else the last choice here; else
    // the level and subject last picked in Mini-lessons
    function start() {
      var p = location.pathname, c = list.filter(function (e) { return p.indexOf(e.u) === 0; })[0], k = window.__nmCourse || "";
      var m = /^(.+)-(gcse|a-level|ibdp)-([a-z]+)$/.exec(k);
      if (!c && m) c = find(m[2], m[1], m[3]);
      if (c) { st.level = c.l; st.subject = c.sub; st.boards[c.l + "/" + c.sub] = c.u; return; }
      if (m) { st.level = { gcse: "GCSE", "a-level": "A-level", ibdp: "IB" }[m[2]]; st.subject = ""; return; }   // no papers for this lesson's subject yet: same level
      if (touched) return;
      var ms = load(); c = ms.level && ms.subject && find(ms.level, ms.subject, (ms.boards || {})[ms.level + "/" + ms.subject]);
      var lv = { gcse: "GCSE", "a-level": "A-level", ibdp: "IB" }[ms.level];
      if (c) { st.level = c.l; st.subject = c.sub; if (c.hit) st.boards[c.l + "/" + c.sub] = c.u; } else if (lv) st.level = lv;
    }
    function find(lv, s, b) {
      var L = { gcse: "GCSE", "a-level": "A-level", ibdp: "IB" }[lv], want = { "business-studies": "business", "maths-analysis-and-approaches": "maths-aa",
        "english-language-and-literature": "english-a-language-and-literature" }[s] || s;
      if (s === "english-language-and-literature" && L !== "IB") return null;
      var own = list.filter(function (e) {
        var x = L === "IB" ? e.u.split("/")[3] : e.sub.toLowerCase().replace(/ /g, "-");
        return e.l === L && (x === want || x === s || (L === "IB" && want === "business" && x === "business-management"));
      });
      var h = own.filter(function (e) { return e.b.toLowerCase() === b; })[0];
      if (h) h.hit = 1;
      return h || own[0] || null;
    }
    function levelName(l) { for (var i = 0; i < PP_LEVELS.length; i++) if (PP_LEVELS[i][0] === l) return PP_LEVELS[i][1]; return l; }
    function subjects(lv) {
      var out = [];
      list.forEach(function (e) { if (e.l === lv && out.indexOf(e.sub) < 0) out.push(e.sub); });
      return out.sort(function (a, b) { return a.localeCompare(b); });
    }
    function boards(lv, s) {
      return list.filter(function (e) { return e.l === lv && e.sub === s; }).sort(function (a, b) {
        return PP_BOARDS.indexOf(a.b) - PP_BOARDS.indexOf(b.b) || a.bd.localeCompare(b.bd); });
    }
    function qs(n) { return n.toLocaleString("en-GB"); }

    function renderLevels() {
      elLv.innerHTML = PP_LEVELS.map(function (l) {
        return '<button type="button" class="nm-lv" data-lv="' + l[0] + '" aria-pressed="' + (l[0] === st.level) + '">' + l[1] + "</button>";
      }).join("");
    }
    function renderSubjects() {
      if (!list) { elSub.innerHTML = '<p class="nm-hint">Loading…</p>'; return; }
      elSub.innerHTML = subjects(st.level).map(function (s) {
        return '<button type="button" class="nm-sub" data-s="' + esc(s) + '" aria-pressed="' + (s === st.subject) + '">' + esc(s) + "</button>";
      }).join("");
      var on = elSub.querySelector("[aria-pressed=true]");
      if (on && !mobile()) elSub.scrollTop = Math.max(0, on.offsetTop - elSub.clientHeight / 3);
    }
    function renderCourse() {
      if (!list) { elCourse.innerHTML = ""; return; }
      var ib = st.level === "IB", bs = st.subject ? boards(st.level, st.subject) : [];
      if (!bs.length) { elCourse.innerHTML = '<p class="nm-hint">Point at a subject to see its ' + (ib ? "practice questions" : "past paper questions") + " by topic.</p>"; return; }
      var c = bs.filter(function (x) { return x.u === st.boards[st.level + "/" + st.subject]; })[0] || bs[0];
      var name = ib ? "DP " + c.sub : c.b + " " + levelName(c.l) + " " + c.s, key = c.u.split("/").filter(Boolean).slice(1).join("-");
      function a(t) {
        var h = c.u + (/\/$/.test(t[1]) ? t[1] : "#" + t[1]);
        return '<li><a class="nm-l" href="' + esc(h) + '"' + (h === location.pathname ? ' aria-current="page"' : "") + ' data-k="' + esc(key) + '" data-t="' + esc(t[1].replace("/", "")) +
          '"><span>' + esc(t[0]) + '</span><small title="' + qs(t[2]) + (t[2] === 1 ? " question" : " questions") + '">' + qs(t[2]) + " Qs</small></a></li>";
      }
      var ts = topics[c.u] || [], deep = ts.some(function (t) { return t[3]; });
      elCourse.innerHTML = '<div class="nm-head"><h3>' + esc(name) + '</h3><span class="nm-meta">' + qs(c.q) +
        (ib ? " practice questions by topic" + (c.p ? " · " + c.p + " mock papers" : "") : " questions by topic, from " + c.p + " official papers") + "</span></div>" +
        (ib ? '<span class="nm-made">Made-up practice questions for IB students, not past papers</span>' : "") +
        (bs.length > 1 ? '<div class="nm-boards" aria-label="Exam board">' + bs.map(function (x) {
          return '<button type="button" class="nm-bd" data-b="' + esc(x.u) + '" aria-pressed="' + (x === c) + '">' + esc(x.bd) + "<small>" + esc(x.spec.split(" ")[0]) + "</small></button>";
        }).join("") + "</div>" : "") +
        (deep ? ts.map(function (t) { return (ts.length > 1 ? '<h4 class="nm-gh">' + esc(t[0]) + "</h4>" : "") + '<ol class="nm-lessons">' + (t[3] || [t]).map(a).join("") + "</ol>"; }).join("")
              : '<ol class="nm-lessons">' + ts.map(a).join("") + "</ol>") +
        '<div class="nm-foot"><a class="nm-cp" data-k="' + esc(key) + '" href="' + esc(c.u) + '">' + esc(name) + (ib ? " practice questions →" : " past papers, by topic or year →") + "</a>" +
        (ib && c.p ? '<a class="nm-cp" data-k="' + esc(key) + '" data-t="mocks" href="' + esc(c.u) + '?view=mocks">' + esc(name) + " mock papers →</a>" : "") + "</div>";
      elCourse.scrollTop = 0;
    }
    function renderAll() {
      renderLevels(); renderSubjects(); renderCourse();
      panel.setAttribute("data-step", step);
      elCrumb.textContent = levelName(st.level) + (step === "course" && st.subject ? " · " + st.subject : "");
    }
    function setLevel(lv) {
      if (st.level === lv) return;
      st.level = lv;
      if (list && subjects(lv).indexOf(st.subject) < 0) st.subject = "";
      keep(); renderAll();
    }
    function setSubject(s) {
      if (st.subject === s) return;
      st.subject = s; keep();
      [].forEach.call(elSub.querySelectorAll(".nm-sub"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === s)); });
      renderCourse();
    }
    function refocus(sel) { var f = panel.querySelector(sel); if (f) f.focus(); }
    function trySub(s, wait) {   // still heading right after the wait? check again rather than switch
      var x0 = lastX;
      subT = setTimeout(function () { if (lastX > x0 + 6) trySub(s, 110); else setSubject(s); }, wait);
    }

    wire(li, link, panel, {
      onHover: function () { ensure().catch(function () {}); },
      onOpen: function (focusFirst) {
        function go() {
          if (!st.level) st.level = "GCSE";
          if (list && st.subject && subjects(st.level).indexOf(st.subject) < 0) st.subject = "";
          renderAll();
        }
        if (mobile()) step = "level";
        go();
        ensure().then(function () {
          var had = panel.contains(document.activeElement);
          go();
          if (had || focusFirst) refocus(".nm-lv[aria-pressed=true]");
        }).catch(function () {
          elSub.innerHTML = "";
          elCourse.innerHTML = '<p class="nm-hint">Couldn’t load the list. <a href="/past-papers/">Open Past Papers →</a></p>';
        });
        if (!opened) { opened = true; track("Papers menu: open", { view: mobile() ? "mobile" : "desktop" }); }
      },
      onClose: function () { clearTimeout(subT); },
      onReset: function () { step = "level"; }
    });
    panel.addEventListener("mousemove", function (e) { lastX = e.clientX; });
    panel.addEventListener("click", function (e) {
      var t = e.target.closest("button, a");
      if (!t) return;
      if (t.hasAttribute("data-lv")) { clearTimeout(subT); setLevel(t.getAttribute("data-lv")); if (mobile()) { step = "subject"; renderAll(); } else refocus(".nm-lv[aria-pressed=true]"); return; }
      if (t.hasAttribute("data-s")) { clearTimeout(subT); setSubject(t.getAttribute("data-s")); if (mobile()) { step = "course"; renderAll(); li.parentNode.scrollTop = Math.max(0, li.offsetTop - 8); } return; }
      if (t.hasAttribute("data-b")) { st.boards[st.level + "/" + st.subject] = t.getAttribute("data-b"); keep(); renderCourse(); refocus(".nm-bd[aria-pressed=true]"); return; }
      if (t.hasAttribute("data-nm-back")) { step = step === "course" ? "subject" : "level"; renderAll(); return; }
      if (t.pathname === location.pathname && t.hash) setTimeout(function () { document.dispatchEvent(new CustomEvent("nm:open", { detail: null })); }, 0);   // a topic on this very page: get out of the way
      if (t.hasAttribute("data-k")) track("Papers menu: open course", { course: t.getAttribute("data-k"), topic: t.getAttribute("data-t") || "", view: mobile() ? "mobile" : "desktop" });
    });
    panel.addEventListener("mouseover", function (e) {
      if (mobile()) return;
      var lv = e.target.closest(".nm-lv"), sb = e.target.closest(".nm-sub");
      if (lv) { clearTimeout(subT); var l = lv.getAttribute("data-lv"); subT = setTimeout(function () { setLevel(l); }, 140); return; }
      if (sb) { clearTimeout(subT); trySub(sb.getAttribute("data-s"), st.subject ? 130 : 50); return; }
      if (e.target.closest(".nm-course")) clearTimeout(subT);
    });
    panel.addEventListener("keydown", function (e) {
      var t = e.target, row = t.classList.contains("nm-lv") ? ".nm-lv" : t.classList.contains("nm-sub") ? ".nm-sub" : "";
      if (!row) return;
      var all = [].slice.call(panel.querySelectorAll(row)), i = all.indexOf(t),
          fwd = row === ".nm-lv" ? "ArrowRight" : "ArrowDown", back = row === ".nm-lv" ? "ArrowLeft" : "ArrowUp";
      if (e.key === fwd && i < all.length - 1) { e.preventDefault(); all[i + 1].focus(); }
      if (e.key === back && i > 0) { e.preventDefault(); all[i - 1].focus(); }
    });
  }

  function init() {
    if (document.getElementById("nm-css")) return;
    var styleEl = document.createElement("style");
    styleEl.id = "nm-css";
    // html.lh = a mini-lesson page with the header added by classcraft/quizzes/lesson-header.js: same menu colours as html.sl
    styleEl.textContent = (CSS + GCSS + RCSS + QCSS).replace(/html\.sl /g, ":is(html.sl,html.lh) ");
    document.head.appendChild(styleEl);
    initLessons();
    initPapers();
    initGames();
    initRevision();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
