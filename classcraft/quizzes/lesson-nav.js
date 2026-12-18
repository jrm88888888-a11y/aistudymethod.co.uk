/* aismWhenSeen(fn) — run fn now if the page is on screen, otherwise once it first is.
   Facebook's Android app (and Chrome prerender) load linked pages in the background
   before anyone taps them; Plausible holds the pageview until the page is shown, but
   our on-load events ("Mini-lesson: started", "Mission: started", "Seasonal plug:
   shown") used to fire anyway, giving sessions with events and no pageview. Every
   lesson-page track() helper goes through this, so a page nobody opens sends nothing.
   Added 2026-11-30. */
(function () {
  "use strict";
  if (window.aismWhenSeen) return;
  function seen() { return document.visibilityState === "visible" && !document.prerendering; }
  var shown = seen(), q = [];
  function flush() {
    if (shown || !seen()) return;
    shown = true;
    document.removeEventListener("visibilitychange", flush);
    document.removeEventListener("prerenderingchange", flush);
    setTimeout(function () { var f; while ((f = q.shift())) { try { f(); } catch (e) {} } }, 300); // let Plausible send the pageview first
  }
  if (!shown) {
    document.addEventListener("visibilitychange", flush);
    document.addEventListener("prerenderingchange", flush);
  }
  window.aismWhenSeen = function (fn) { if (shown) { try { fn(); } catch (e) {} } else q.push(fn); };
})();

/* Shuffle the options of every quick-check MCQ (.opts[data-q] > button.opt) once,
   at load, so the correct answer has no fixed position. data-correct travels with
   the button and setupMCQ/ks3-hooks read it on click, so marking is unaffected.
   Option sets that are purely numeric are left in their written (ascending) order.
   Added 2026-10-17. */
(function () {
  "use strict";
  var NUMERIC = /^[-+−]?\s*[\d.,]+(\s*[×x]\s*10\s*[⁰-⁹⁻\-\d]*)?\s*[a-zA-Zµ°%\/²³⁻¹\s]*$/;
  function shuffleOpts() {
    var boxes = document.querySelectorAll(".opts[data-q]");
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      if (box.closest && box.closest(".ks3-guess")) continue;
      var opts = [].slice.call(box.children).filter(function (el) {
        return el.tagName === "BUTTON" && el.classList.contains("opt") && el.hasAttribute("data-correct");
      });
      if (opts.length < 2 || opts.length !== box.children.length) continue;
      var allNumeric = opts.every(function (b) { return NUMERIC.test((b.textContent || "").replace(/[✅❌]/g, "").trim()); });
      if (allNumeric) continue;
      for (var k = opts.length - 1; k > 0; k--) {
        var j = Math.floor(Math.random() * (k + 1));
        var t = opts[k]; opts[k] = opts[j]; opts[j] = t;
      }
      for (var n = 0; n < opts.length; n++) box.appendChild(opts[n]);
    }
  }
  if (document.readyState !== "loading") shuffleOpts();
  else document.addEventListener("DOMContentLoaded", shuffleOpts);
})();

/* Keep answer marks out of the accessible name of quick-check options. Every option
   carries <span class="mk">✅/❌</span>, hidden only with opacity:0, so a screen
   reader announced which option was right before the pupil chose. The marks are
   decoration: hide them from assistive technology, and make the feedback box a
   polite live region so "Correct!" / "Not quite" is announced after an answer.
   Also covers options a lesson renders later (classify, sort and so on).
   Added 2026-12-16 (site audit V41). */
(function () {
  "use strict";
  function fix(root) {
    if (!root || !root.querySelectorAll) return;
    var m = root.querySelectorAll(".mk:not([aria-hidden])"), i;
    for (i = 0; i < m.length; i++) m[i].setAttribute("aria-hidden", "true");
    var f = root.querySelectorAll(".feedback:not([aria-live])");
    for (i = 0; i < f.length; i++) { f[i].setAttribute("aria-live", "polite"); f[i].setAttribute("aria-atomic", "true"); }
  }
  function start() {
    fix(document);
    if (!window.MutationObserver || !document.body) return;
    new MutationObserver(function (recs) {
      for (var r = 0; r < recs.length; r++) {
        var a = recs[r].addedNodes;
        for (var k = 0; k < a.length; k++) {
          var el = a[k];
          if (el.nodeType !== 1) continue;
          if (el.classList && el.classList.contains("mk") && !el.hasAttribute("aria-hidden")) el.setAttribute("aria-hidden", "true");
          fix(el);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState !== "loading") start();
  else document.addEventListener("DOMContentLoaded", start);
})();

/* lesson-nav.js — persistent section rail + progress for Learn mini-lessons.
   Drop-in (like share-score.js). Auto-detects teaching screens (no per-lesson
   edits) and shows a side list that brightens as the student advances and lets
   them jump to any section. Jumps go through the lesson's own show(), so gating,
   scoring and progress stay in sync. If it can't find the engine or enough
   sections, it does nothing. */
(function () {
  "use strict";

  function isQuestionScreen(scr) {
    return !!scr.querySelector(
      ".activity, [data-q], [data-num], [data-t], [data-share], .sharebox, .trophy"
    );
  }

  function cleanLabel(el) {
    var t = (el.textContent || "");
    try { t = t.replace(/[\u{1F000}-\u{1FAFF}←-⇿⌀-➿⬀-⯿️‍]/gu, ""); } catch (e) {}
    return t.replace(/\s+/g, " ").trim();
  }

  function collect() {
    var screens = [].slice.call(document.querySelectorAll(".screen"));
    var items = [];
    screens.forEach(function (scr, i) {
      if (i === 0) return;                         // welcome
      if (scr.classList.contains("final")) return; // final/score
      if (isQuestionScreen(scr)) return;           // question / game / share
      var h = scr.querySelector("h2") || scr.querySelector("h1");
      if (!h) return;
      var label = cleanLabel(h);
      if (!label) return;
      items.push({ i: i, label: label });
    });
    return items;
  }

  function currentIndex() {
    var screens = document.querySelectorAll(".screen");
    for (var k = 0; k < screens.length; k++) if (screens[k].classList.contains("active")) return k;
    return 0;
  }

  function jumpTo(i) {
    if (typeof window.show === "function") { try { window.show(i); return; } catch (e) {} }
    var screens = document.querySelectorAll(".screen");
    for (var k = 0; k < screens.length; k++) screens[k].classList.remove("active");
    if (screens[i]) screens[i].classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function injectStyle() {
    if (document.getElementById("ln-style")) return;
    var s = document.createElement("style");
    s.id = "ln-style";
    s.textContent =
      ".ln-rail{position:fixed;left:16px;top:50%;transform:translateY(-50%);width:216px;max-height:88vh;overflow:auto;z-index:120;" +
        "background:#fff;border:3px solid #2c2840;border-radius:20px;box-shadow:0 10px 0 rgba(44,40,64,.10);padding:12px 10px;font-family:'Nunito',sans-serif}" +
      ".ln-head{display:flex;justify-content:space-between;align-items:center;font-family:'Fredoka',sans-serif;font-weight:600;font-size:.72rem;" +
        "letter-spacing:.5px;text-transform:uppercase;color:#6b6580;margin:2px 6px 8px;gap:8px;background:none;border:none;width:100%;cursor:default}" +
      ".ln-head .ct{color:#0a6b5e;font-weight:700}" +
      ".ln-head .cv{display:none}" +
      ".ln-list{display:flex;flex-direction:column;gap:2px}" +
      ".ln-i{display:flex;gap:9px;align-items:flex-start;text-align:left;background:none;border:none;border-radius:12px;padding:8px 9px;" +
        "cursor:pointer;color:#2c2840;font-weight:600;font-size:.9rem;line-height:1.25;width:100%;opacity:.4;transition:opacity .25s,background .15s}" +
      ".ln-i .dot{flex-shrink:0;width:17px;height:17px;border-radius:50%;border:2.5px solid #b9b3c9;margin-top:1px;display:flex;align-items:center;justify-content:center;font-size:.62rem;color:#fff}" +
      ".ln-i .lb{flex:1;min-width:0}" +
      ".ln-i:hover{background:#fff3d6;opacity:1}" +
      ".ln-i.ahead{opacity:1}" +
      ".ln-i.done{opacity:1;color:#0a6b5e}" +
      ".ln-i.done .dot{background:#0a6b5e;border-color:#0a6b5e}" +
      ".ln-i.here{opacity:1;background:#eef4ff;box-shadow:inset 0 0 0 2px #2b6cb0}" +
      ".ln-i.here .dot{background:#2b6cb0;border-color:#2b6cb0}" +
      /* mission headers (progress.js supplies the list) */
      ".ln-m{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.72rem;letter-spacing:.4px;text-transform:uppercase;color:#6b6580;" +
        "margin:8px 6px 2px;padding-top:6px;border-top:1px solid #ece7dc;display:flex;justify-content:space-between;gap:6px}" +
      ".ln-m:first-child{border-top:0;margin-top:2px;padding-top:0}" +
      ".ln-m .mn{color:#b9b3c9;font-weight:600;letter-spacing:0;text-transform:none}" +
      ".ln-m.done{color:#0a6b5e}.ln-m.done .mn{color:#0a6b5e}" +
      "@media(max-width:1199px){" +
        ".ln-rail{top:10px;left:10px;transform:none;width:auto;max-width:90vw;padding:6px 8px}" +
        ".ln-head{cursor:pointer;margin:4px 4px}" +
        ".ln-head .cv{display:inline}" +
        ".ln-list{display:none;margin-top:6px;max-height:64vh;overflow:auto}" +
        ".ln-rail.ln-open .ln-list{display:flex}" +
      "}";
    document.head.appendChild(s);
  }

  function init() {
    var items = collect();
    if (items.length < 2) return;

    injectStyle();

    var rail = document.createElement("nav");
    rail.className = "ln-rail";
    rail.setAttribute("aria-label", "Lesson sections");

    var head = document.createElement("button");
    head.type = "button";
    head.className = "ln-head";
    head.innerHTML = '<span><span class="cv">☰ </span>Sections</span><span class="ct" id="ln-ct">1 / ' + items.length + "</span>";

    var list = document.createElement("div");
    list.className = "ln-list";

    var els = items.map(function (it, n) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ln-i todo";
      b.dataset.i = it.i;
      b.innerHTML = '<span class="dot">✓</span><span class="lb">' +
        it.label.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>";
      b.addEventListener("click", function () {
        jumpTo(parseInt(b.dataset.i, 10));
        rail.classList.remove("ln-open"); // close the mobile drawer after choosing
      });
      list.appendChild(b);
      return b;
    });

    // Mobile: header toggles the list open/closed.
    head.addEventListener("click", function () {
      if (window.matchMedia && window.matchMedia("(max-width:1199px)").matches) rail.classList.toggle("ln-open");
    });

    rail.appendChild(head);
    rail.appendChild(list);
    document.body.appendChild(rail);

    var ctEl = document.getElementById("ln-ct");
    var furthest = 0;
    var missions = null, mEls = [];   // set by progress.js through AismRail.setMissions()

    function update() {
      var ci = currentIndex();
      if (ci > furthest) furthest = ci;
      var curOrd = 0, furOrd = 0;
      items.forEach(function (it, n) { if (it.i <= ci) curOrd = n; if (it.i <= furthest) furOrd = n; });
      els.forEach(function (el, n) {
        el.classList.remove("done", "here", "ahead", "todo");
        if (n > furOrd) el.classList.add("todo");
        else if (n === curOrd) { el.classList.add("here"); el.setAttribute("aria-current", "true"); }
        else if (n < curOrd) el.classList.add("done");
        else el.classList.add("ahead");
        if (n !== curOrd) el.removeAttribute("aria-current");
      });
      var cur = null;
      if (missions) missions.forEach(function (m, k) {
        if (m.start <= ci) cur = m;
        if (mEls[k]) mEls[k].classList.toggle("done", ci > m.check);
      });
      if (ctEl) ctEl.textContent = (cur ? "Mission " + cur.n + " of " + missions.length + " · " : "") + (curOrd + 1) + " / " + items.length;
    }

    /* Mission header rows above the first section of each mission. */
    function setMissions(ms) {
      if (!ms || ms.length < 2 || missions) return;
      missions = ms;
      mEls = ms.map(function (m) {
        var at = -1;
        for (var n = 0; n < items.length; n++) if (items[n].i >= m.start) { at = n; break; }
        if (at < 0) return null;
        var h = document.createElement("div");
        h.className = "ln-m";
        h.innerHTML = '<span>' + (m.label || "Mission " + m.n).replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>" +
          (m.minutes ? '<span class="mn">' + (m.measured ? "" : "~") + m.minutes + " min</span>" : "");
        list.insertBefore(h, els[at]);
        return h;
      });
      update();
    }
    /* Measured minutes arrived (progress.js useMinutes): refresh the header chips. */
    function setMinutes(ms) {
      if (!missions) return;
      ms.forEach(function (m, k) {
        var h = mEls[k], mine = missions[k];
        if (!h || !mine || mine.id !== m.id) return;
        mine.minutes = m.minutes;
        var mn = h.querySelector(".mn"); if (mn) mn.textContent = (m.measured ? "" : "~") + m.minutes + " min";
      });
    }
    window.AismRail = { setMissions: setMissions, setMinutes: setMinutes };
    try { if (window.AismProgress && window.AismProgress.missions) setMissions(window.AismProgress.missions()); } catch (e) {}

    // React to every navigation (Next/Back and jumps) by wrapping the engine's show().
    if (typeof window.show === "function") {
      var _s = window.show;
      window.show = function (i) { _s(i); update(); };
    }
    update();
  }

  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();

/* Back link follows the way in: the top "← Course" link goes to the course's
   mini-lessons page by default; a student who arrived from Velvet Revision
   (subjects.html, course selected) is sent back there instead. */
(function () {
  try {
    var ref = document.referrer, a = document.querySelector(".backstrip a");
    if (!a || !ref || ref.indexOf(location.origin + "/subjects.html?") !== 0) return;
    if (!/[?&]subject=/.test(ref)) return;
    a.href = ref;
  } catch (e) {}
})();

/* Load the "What next?" card (lesson-next.js) and the teacher assign button
   (assign.js) alongside the rail, so every mini-lesson that carries
   lesson-nav.js gets them with no per-lesson edit. The site header
   (lesson-header.js) is loaded the same way. */
(function () {
  try {
    var me = document.currentScript || document.querySelector('script[src*="lesson-nav.js"]');
    var base = me && me.src ? me.src.replace(/lesson-nav\.js.*$/, "") : "../quizzes/";
    var s = document.createElement("script");
    s.src = base + "lesson-next.js?v=20261209";
    s.defer = true;
    document.head.appendChild(s);
    var a = document.createElement("script");          // teacher "assign this" button
    a.src = base + "assign.js?v=20261216";
    a.defer = true;
    document.head.appendChild(a);
    var p = document.createElement("script");          // lesson progress, coins and ticks
    p.src = base + "progress.js?v=20261217";
    p.defer = true;
    document.head.appendChild(p);
    var nt = document.createElement("script");         // notes view on older (non-mission) lessons; no-op on mission lessons
    nt.src = base + "lesson-notes.js?v=20261209";
    nt.defer = true;
    document.head.appendChild(nt);
    var vp = document.createElement("script");         // "Colours and text" button and panel (/site-prefs.js, 30 Nov 2026)
    vp.src = base.replace(/classcraft\/quizzes\/$/, "") + "site-prefs.js?v=20261209";
    vp.defer = true;
    document.head.appendChild(vp);
    var z = document.createElement("script");          // seasonal plug (seasonal.js switches itself off)
    z.src = base + "seasonal.js?v=20261130";
    z.defer = true;
    document.head.appendChild(z);
    var lw = document.createElement("script");         // welcome screen as a landing page: hero, Start + notes buttons, mission grid (lesson-welcome.js, 6 Dec 2026)
    lw.src = base + "lesson-welcome.js?v=20261209";
    lw.defer = true;
    // lesson-fonts.css keeps the welcome screen invisible until html.lw-ready (no old-layout flash, 9 Dec 2026).
    // Teacher assign sessions never get the landing page, so show them the screen straight away; same if the script fails.
    if (/[?&]utm_source=assign\b/.test(location.search) || /\/teach\/session\.html/.test(document.referrer || "")) document.documentElement.classList.add("lw-ready");
    lw.onerror = function () { document.documentElement.classList.add("lw-ready"); };
    document.head.appendChild(lw);
    var hd = document.createElement("script");         // the site header with its hover menus (lesson-header.js, 5 Dec 2026)
    hd.src = base + "lesson-header.js?v=20261205b";
    hd.defer = true;
    document.head.appendChild(hd);
  } catch (e) {}
})();
