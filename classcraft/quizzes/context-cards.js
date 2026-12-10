/* context-cards.js — context cards on lesson pages (History pilot, 5 Dec 2026).

   A context card is a short piece of background (45 words or fewer) that a student opens
   from a marked phrase in the lesson text: who Truman was, what a veto is, where the Deep
   South is. Lessons can then stay short without assuming knowledge the student lacks.

   Markup (written by the page builder; nothing here runs on a page without it):
     <meta name="ctx-set" content="usa-1945-1980" data-v="3f2a9c1b">       once, in <head>
     <button type="button" class="ctx" data-ctx="taft-hartley-act">Taft–Hartley Act</button>
   Data: quizzes/context-cards/<set>.json, fetched once per page view, on the first hover,
   focus or touch of a phrase, or when the browser is idle; kept in memory.
     { "missions": { "H2Q08": { "page": "<file>.html", "n": 1, "title": "<short mission title>", "pageTitle": "<lesson title>" } },
       "cards":    { "taft-hartley-act": { "name", "type", "when" (short dates line, optional), "text", "taught": "H2Q08" } } }
   The card shows: a small type label (Person / Place / Court case / Term / Source / Historians' debate; none for
   type "what"), the name, the dates line when the data has one, the text, and the "Taught in" link.
   If the file cannot be loaded, or a phrase's id is not in it, the phrase is left as
   ordinary text (button disabled, no underline). Nothing else on the page depends on this.

   Behaviour
     Opens:  click or tap; Enter or Space on the focused phrase; mouse hover after 150 ms
             (only where the main pointer is a mouse: (hover: hover) and (pointer: fine)).
             Focus alone does not open a card (it only warms the data), so tabbing through a
             screen does not throw cards up.
     Closes: Esc; a click or tap outside; a second click or tap on the phrase; the × button;
             moving to another screen; the mouse leaving phrase and card (300 ms grace, so
             the pointer can travel into the card); keyboard focus leaving phrase and card.
             A click on a card that hover opened pins it (it then stays until dismissed).
     One card is open at a time.
     600 px and wider: a popover under the phrase (above it when there is no room below),
             kept inside the viewport and below the site header, never over the phrase.
     Narrower: a sheet fixed to the bottom of the screen with a 44 px close button; if the
             phrase would sit under the sheet the page scrolls it clear.
   Accessibility (the pattern chosen, and why)
     - The phrase is a real <button>: focusable, announced as a button, aria-expanded says
       whether its card is open, aria-controls names the card while it is open.
     - The card is not a dialog and never takes focus. It is a role="note" region with an
       aria-label ("Background: <name>"), inserted in the document straight after its
       phrase, so in reading order and in tab order it follows the phrase: the next Tab
       reaches the card's "Taught in" link and then its close button.
     - When a card is opened by click, tap or keyboard its text is also sent to a polite
       live region, so a screen-reader user hears it without leaving the phrase. Hover
       opening is silent.
     - Focus stays on the phrase. Esc closes the card and returns focus to the phrase if it
       was inside the card.
     - prefers-reduced-motion: no fade and no smooth scrolling.
   Colours come from the lesson page's own variables (--card, --ink, --soft, --line,
   --kinetic, --shadow), so the light and dark themes and the "Colours and text" options
   (page colour, card tint, larger text, wider spacing) apply to cards with no extra rules.

   "Taught in" link: a card whose subject has its own mission shows "Taught in Mission N:
   <short title> →", or "Taught in <lesson title>, Mission N: <short title> →" when the
   mission is on another page (N is the mission's number on the page it lives on). The data
   file's "missions" map gives the page, the number and the titles, and the link is resolved here: on the same page the lesson's own show() opens that mission's
   first screen (a "Back to where you were" button is put on that screen); on another page
   it is an ordinary link to <page>#mN, which the lesson engine and progress.js open. No
   link is shown inside the mission that teaches the subject, or when that mission's page
   is not published.

   Notes view and print (lesson-notes.js is not edited): lesson-notes.js removes every
   <button> from its copy of each screen, which would delete the carded words. Each
   phrase's parent is therefore marked at load (data-ctxp), and when the notes view is
   built this file puts the words back as plain text and adds a "Glossary" section at the
   end: every card used on the page, once, in alphabetical order. Printing the lesson page
   itself shows phrases as plain text and no card.

   Plausible (goals must exist in Plausible to show on the dashboard):
     "Context card: opened"      {id, lesson}   once per card per page view
     "Context card: taught link" {id, lesson, to: same page | other page}
*/
(function () {
  "use strict";
  if (typeof window === "undefined" || window.__ctxInit) return;
  var first = document.querySelector("button.ctx[data-ctx]");
  if (!first) return;                                    // no cards on this page: do nothing at all
  window.__ctxInit = 1;

  var ME = document.currentScript || document.querySelector('script[src*="context-cards.js"]');
  var BASE = ME && ME.src ? ME.src.replace(/context-cards\.js.*$/, "") : "../quizzes/";
  var root = document.documentElement;
  var meta = document.querySelector('meta[name="ctx-set"]');
  var SET = meta ? (meta.getAttribute("content") || "").trim() : "";
  var VER = meta ? (meta.getAttribute("data-v") || "") : "";
  var FILE = (location.pathname.split("/").pop() || "");
  var LESSON = FILE.replace(/-mini-lesson\.html$/, "").replace(/\.html$/, "");
  /* The small label above the name. A card of type "what" (a law, an event, a body) has no label. */
  var TYPES = { who: "Person", place: "Place", "case": "Court case", term: "Term", "source-document": "Source", interpretation: "Historians' debate" };
  var HOVER_MS = 150, GRACE_MS = 300, GAP = 8;
  var mqHover = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)") : { matches: false };
  var mqSheet = window.matchMedia ? window.matchMedia("(max-width: 599px)") : { matches: false };
  var mqStill = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function all(sel, el) { return [].slice.call((el || document).querySelectorAll(sel)); }
  function track(name, props) {
    try { if (window.plausible) (window.aismWhenSeen || function (f) { f(); })(function () { window.plausible(name, { props: props }); }); } catch (e) {}
  }

  /* ---------------------------------------------------------------- styles */
  function css() {
    if (document.getElementById("ctx-style")) return;
    var s = document.createElement("style");
    s.id = "ctx-style";
    s.textContent =
      /* the phrase: text first; the dotted underline only once this file is running */
      "button.ctx{-webkit-appearance:none;appearance:none;background:none;border:0;border-radius:4px;margin:0;padding:0;font:inherit;color:inherit;" +
        "letter-spacing:inherit;word-spacing:inherit;text-align:inherit;text-transform:none;display:inline;max-width:100%;white-space:normal;" +
        "overflow-wrap:anywhere;vertical-align:baseline;cursor:text;-webkit-user-select:text;user-select:text;-webkit-tap-highlight-color:transparent}" +
      "button.ctx:disabled{color:inherit;opacity:1}" +
      "html.ctx-on button.ctx:not(:disabled){cursor:help;text-decoration:underline dotted;text-decoration-thickness:.12em;text-underline-offset:.2em}" +
      "html.ctx-on button.ctx:not(:disabled):hover,html.ctx-on button.ctx.ctx-open{background:rgba(127,127,127,.2);background:color-mix(in srgb,currentColor 14%,transparent);text-decoration-style:solid}" +
      "html.ctx-on button.ctx:focus-visible{outline:3px solid var(--kinetic,#2e8bff);outline-offset:2px}" +
      /* the card */
      ".ctx-card{position:fixed;z-index:1200;left:0;top:0;display:block;box-sizing:border-box;width:min(21.5rem,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;" +
        "background:var(--card,#fff);color:var(--ink,#2c2840);border:3px solid var(--ink,#2c2840);border-radius:18px;padding:12px 14px 13px;" +
        "box-shadow:var(--shadow,0 10px 0 rgba(44,40,64,.1)),0 14px 34px rgba(0,0,0,.22);" +
        "font-family:'Nunito',sans-serif;font-size:1rem;font-weight:600;font-style:normal;line-height:1.45;text-align:left;text-decoration:none;" +
        "text-transform:none;white-space:normal;cursor:auto;overflow-wrap:anywhere}" +
      ".ctx-card>span,.ctx-card>a{display:block}" +
      ".ctx-card .ctx-type{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.72rem;letter-spacing:.5px;text-transform:uppercase;color:var(--soft,#6b6580);padding-right:44px;min-height:1.2em}" +
      ".ctx-card .ctx-name{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.08rem;line-height:1.2;padding-right:40px}" +
      ".ctx-card .ctx-when{font-size:.86rem;color:var(--soft,#6b6580);margin-top:1px}" +
      ".ctx-card .ctx-text{font-size:.98rem;margin-top:6px}" +
      ".ctx-card a.ctx-go{font-size:.92rem;font-weight:700;margin-top:8px;color:var(--ink,#2c2840);text-decoration:underline;text-underline-offset:.15em}" +
      ".ctx-card .ctx-x{-webkit-appearance:none;appearance:none;position:absolute;top:8px;right:8px;min-width:32px;min-height:32px;padding:0;border:2px solid var(--ink,#2c2840);" +
        "border-radius:10px;background:transparent;color:inherit;font-family:'Fredoka',sans-serif;font-size:1.05rem;font-weight:600;line-height:1;cursor:pointer}" +
      ".ctx-card .ctx-x:focus-visible,.ctx-card a.ctx-go:focus-visible,.ctx-backbtn:focus-visible{outline:3px solid var(--kinetic,#2e8bff);outline-offset:2px}" +
      /* narrow screens: a sheet at the bottom */
      ".ctx-card.ctx-sheet{left:0!important;right:0;top:auto!important;bottom:0;width:auto;max-height:min(70vh,26rem);border-radius:22px 22px 0 0;border-bottom-width:0;" +
        "padding:16px 16px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 30px rgba(0,0,0,.28)}" +
      ".ctx-card.ctx-sheet .ctx-x{min-width:44px;min-height:44px;top:10px;right:10px;font-size:1.2rem}" +
      ".ctx-card.ctx-sheet .ctx-type,.ctx-card.ctx-sheet .ctx-name{padding-right:54px}" +
      "@media (prefers-reduced-motion:no-preference){.ctx-card{animation:ctxIn .14s ease-out}}" +
      "@keyframes ctxIn{from{opacity:0}to{opacity:1}}" +
      /* iOS Safari sends a click for a tap on plain text only if the element counts as clickable: while a card is open on a
         touch device everything does, so a tap anywhere outside closes it. Closing waits for the click (never pointer up),
         so the page cannot shift under the finger and send the tap to another link. */
      "@media (hover:none){html.ctx-any body{cursor:pointer}}" +
      ".ctx-live{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
      /* same-page "Taught in" jump: the way back */
      ".ctx-back{margin:0 0 12px}" +
      ".ctx-backbtn{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.95rem;cursor:pointer;background:var(--card,#fff);color:var(--ink,#2c2840);" +
        "border:2.5px solid var(--ink,#2c2840);border-radius:14px;padding:7px 14px;box-shadow:0 3px 0 var(--ink,#2c2840)}" +
      /* notes view: glossary (lesson-notes.js draws the notes on white whatever the theme) */
      "#lnotes .ctx-gloss dl{margin:6px 0 0}" +
      "#lnotes .ctx-gloss dt{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.02rem;margin:10px 0 0}" +
      "#lnotes .ctx-gloss dt span{font-family:'Nunito',sans-serif;font-weight:600;font-size:.84rem;color:#6b6580;margin-left:6px}" +
      "#lnotes .ctx-gloss dd{margin:2px 0 0;line-height:1.45}" +
      "#lnotes .ctx-gloss dt,#lnotes .ctx-gloss dd{break-inside:avoid}#lnotes .ctx-gloss dt{break-after:avoid}" +
      "@media print{button.ctx{text-decoration:none!important;background:none!important;cursor:auto!important}.ctx-card,.ctx-back,.ctx-live,.ctx-spacer{display:none!important}}";
    document.head.appendChild(s);
  }

  /* ---------------------------------------------------------------- data */
  var DATA = null, state = "idle", waiters = [];
  function load(cb) {
    if (cb) waiters.push(cb);
    if (state === "ready" || state === "failed") { flush(); return; }
    if (state === "loading") return;
    state = "loading";
    var done = function (d) {
      if (d && d.cards) { DATA = d; state = "ready"; markUnknown(); }
      else { state = "failed"; switchOff(); }
      flush();
    };
    if (!SET || !/^[a-z0-9][a-z0-9-]*$/.test(SET) || !window.fetch) { done(null); return; }
    try {
      fetch(BASE + "context-cards/" + SET + ".json" + (VER ? "?v=" + encodeURIComponent(VER) : ""))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(done, function () { done(null); });
    } catch (e) { done(null); }
  }
  function flush() { var w = waiters; waiters = []; w.forEach(function (f) { try { f(state === "ready"); } catch (e) {} }); }
  function plainText(b) { b.disabled = true; b.removeAttribute("aria-expanded"); b.removeAttribute("aria-controls"); b.classList.remove("ctx-open"); }
  function switchOff() {                                 // data did not load: phrases are ordinary text
    close();
    root.classList.remove("ctx-on");
    all("button.ctx[data-ctx]").forEach(plainText);
  }
  function markUnknown() {
    all("button.ctx[data-ctx]").forEach(function (b) { if (!DATA.cards[b.getAttribute("data-ctx")]) plainText(b); });
  }

  /* ---------------------------------------------------------------- one open card */
  var open = null;            // {btn, el, mode: "hover" | "pin", id, obs, spacer}
  var hoverT = 0, closeT = 0, raf = 0, live = null, seen = {}, serial = 0;

  function say(text) {
    if (!live) { live = document.createElement("div"); live.className = "ctx-live"; live.setAttribute("aria-live", "polite"); live.setAttribute("role", "status"); document.body.appendChild(live); }
    live.textContent = "";
    setTimeout(function () { if (live) live.textContent = text; }, 60);
  }
  function part(tag, cls, text) { var e = document.createElement(tag); e.className = cls; e.textContent = text; return e; }
  function screenOf(el) { return el.closest ? el.closest(".screen") : null; }
  function screens() { return all(".screen"); }

  function taughtLink(c, btn) {
    if (!c.taught || !DATA.missions) return null;
    var m = DATA.missions[c.taught];
    if (!m || !m.page || !m.n) return null;
    var same = m.page === FILE, scr = screenOf(btn);
    if (same && scr && scr.getAttribute("data-m") === String(m.n)) return null;      // already in the mission that teaches it
    var a = document.createElement("a");
    a.className = "ctx-go";
    a.href = (same ? "" : m.page) + "#m" + m.n;
    a.textContent = "Taught in " + (same || !m.pageTitle ? "" : m.pageTitle + ", ") + "Mission " + m.n + (m.title ? ": " + m.title : "") + " →";
    a.setAttribute("data-ctx-n", m.n);
    if (same) a.setAttribute("data-ctx-same", "1");
    return a;
  }
  function fill(o) {
    var c = DATA.cards[o.id], el = o.el;
    while (el.firstChild) el.removeChild(el.firstChild);
    el.removeAttribute("aria-busy");
    el.setAttribute("aria-label", "Background: " + c.name);
    var label = TYPES[c.type] || "";
    if (label) el.appendChild(part("span", "ctx-type", label));
    el.appendChild(part("span", "ctx-name", c.name));
    if (c.when) el.appendChild(part("span", "ctx-when", c.when));
    el.appendChild(part("span", "ctx-text", c.text));
    var a = taughtLink(c, o.btn);
    if (a) el.appendChild(a);
    var x = part("button", "ctx-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Close");
    el.appendChild(x);
    if (o.mode === "pin") say((label ? label + ": " : "") + c.name + ". " + (c.when ? c.when + ". " : "") + c.text);
    if (!seen[o.id]) { seen[o.id] = 1; track("Context card: opened", { id: o.id, lesson: LESSON }); }
  }

  function topLimit() {
    var h = document.querySelector("nav.lh-nav"), t = GAP;
    try { if (h && getComputedStyle(h).position === "fixed") { var r = h.getBoundingClientRect(); if (r.bottom > 0 && r.top <= 0) t = r.bottom + GAP; } } catch (e) {}
    return t;
  }
  function place(first) {
    if (!open) return;
    var b = open.btn, el = open.el;
    if (!b.isConnected || !b.getClientRects().length) { close(); return; }
    var r = b.getBoundingClientRect(), vw = root.clientWidth, vh = window.innerHeight;
    var sheet = mqSheet.matches;
    el.classList.toggle("ctx-sheet", sheet);
    if (sheet) {
      el.style.left = ""; el.style.top = ""; el.style.maxHeight = "";
      if (first) {                                        // keep the phrase clear of the sheet
        var h = el.getBoundingClientRect().height, lim = vh - h - 12;
        if (r.bottom > lim) {
          var need = Math.ceil(r.bottom - lim);
          var room = root.scrollHeight - vh - window.pageYOffset;
          if (room < need) {                               // a short page cannot scroll that far: lend it the room while the card is open
            var app = document.querySelector(".app") || document.body, sp = open.spacer, tries = 0;
            if (!sp) { sp = open.spacer = document.createElement("div"); sp.className = "ctx-spacer"; sp.setAttribute("aria-hidden", "true"); sp.style.height = "0px"; app.appendChild(sp); }
            var add = Math.max(0, vh - (app.getBoundingClientRect().bottom + window.pageYOffset));   // empty viewport below the page
            while (room < need && tries++ < 5) {
              sp.style.height = Math.ceil(parseFloat(sp.style.height) + add + (need - Math.max(0, room)) + 4) + "px";
              add = 0;
              room = root.scrollHeight - vh - window.pageYOffset;
            }
          }
          try { window.scrollBy({ top: need, behavior: mqStill.matches ? "auto" : "smooth" }); } catch (e) { window.scrollBy(0, need); }
        }
      }
      return;
    }
    if (r.bottom < 0 || r.top > vh) { close(); return; }    // the phrase has scrolled out of sight
    el.style.maxHeight = ""; el.style.left = "0px"; el.style.top = "0px";
    var c = el.getBoundingClientRect();                    // where "0,0" really is (a transformed ancestor would move it)
    var ox = c.left, oy = c.top, w = c.width, h2 = c.height;
    var tl = topLimit(), bl = vh - GAP;
    var below = bl - (r.bottom + GAP), above = (r.top - GAP) - tl, top;
    if (h2 <= below) top = r.bottom + GAP;
    else if (h2 <= above) top = r.top - GAP - h2;
    else if (below >= above) { el.style.maxHeight = Math.max(96, below) + "px"; top = r.bottom + GAP; }
    else { var mh = Math.max(96, above); el.style.maxHeight = mh + "px"; top = r.top - GAP - Math.min(h2, mh); }
    var left = Math.max(GAP, Math.min(r.left, vw - w - GAP));
    el.style.left = Math.round(left - ox) + "px";
    el.style.top = Math.round(top - oy) + "px";
  }
  function replace() { if (raf || !open) return; raf = requestAnimationFrame(function () { raf = 0; place(false); }); }

  function show(btn, mode) {
    if (btn.disabled || state === "failed") return;
    clearTimeout(hoverT); clearTimeout(closeT);
    if (open && open.btn === btn) { if (mode === "pin") open.mode = "pin"; return; }
    close();
    var id = btn.getAttribute("data-ctx");
    var el = document.createElement("span");
    el.className = "ctx-card";
    el.id = "ctx-card-" + (++serial);
    el.setAttribute("role", "note");
    el.setAttribute("aria-busy", "true");
    el.setAttribute("aria-label", "Background");
    el.appendChild(part("span", "ctx-text", "Loading…"));
    var o = open = { btn: btn, el: el, mode: mode, id: id };
    btn.insertAdjacentElement("afterend", el);
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-controls", el.id);
    btn.classList.add("ctx-open");
    root.classList.add("ctx-any");
    el.addEventListener("pointerenter", function () { clearTimeout(closeT); });
    el.addEventListener("pointerleave", function (e) { if (open === o && o.mode === "hover" && e.pointerType === "mouse") later(); });
    var scr = screenOf(btn);
    if (scr && window.MutationObserver) {                  // moving to another screen closes the card
      o.obs = new MutationObserver(function () { if (!scr.classList.contains("active")) close(); });
      o.obs.observe(scr, { attributes: true, attributeFilter: ["class"] });
    }
    place(true);
    load(function (ok) {
      if (open !== o) return;
      if (!ok || !DATA.cards[id]) { close(); return; }
      fill(o); place(true);
      setTimeout(function () { if (open === o) place(false); }, 450);   // after the screen's own entry animation
    });
  }
  function close(refocus) {
    clearTimeout(hoverT); clearTimeout(closeT);
    if (!open) return;
    var o = open; open = null;
    if (o.obs) o.obs.disconnect();
    var had = refocus || (o.el.contains(document.activeElement));
    if (o.el.parentNode) o.el.parentNode.removeChild(o.el);
    if (o.spacer && o.spacer.parentNode) o.spacer.parentNode.removeChild(o.spacer);
    o.btn.setAttribute("aria-expanded", "false");
    o.btn.removeAttribute("aria-controls");
    o.btn.classList.remove("ctx-open");
    root.classList.remove("ctx-any");
    if (had && o.btn.isConnected) { try { o.btn.focus({ preventScroll: true }); } catch (e) {} }
  }
  function later() { clearTimeout(closeT); closeT = setTimeout(function () { if (open && open.mode === "hover") close(); }, GRACE_MS); }

  /* ---------------------------------------------------------------- "Taught in" on the same page */
  function activeIndex() { var s = screens(); for (var i = 0; i < s.length; i++) if (s[i].classList.contains("active")) return i; return 0; }
  function jump(n) {
    var s = screens(), from = activeIndex(), to = -1;
    for (var i = 0; i < s.length; i++) if (s[i].getAttribute("data-start") === "m" + n) { to = i; break; }
    if (to < 1 || typeof window.show !== "function") { location.hash = "#m" + n; return; }
    try { window.show(to); } catch (e) { location.hash = "#m" + n; return; }
    if (from < 1 || from === to) return;
    var dest = s[to];
    all(".ctx-back").forEach(function (x) { x.remove(); });
    var p = document.createElement("p"); p.className = "ctx-back";
    var b = document.createElement("button"); b.type = "button"; b.className = "ctx-backbtn"; b.textContent = "↩ Back to where you were";
    p.appendChild(b);
    dest.insertBefore(p, dest.firstChild);
    b.addEventListener("click", function () { try { window.show(from); } catch (e) {} });
    if (window.MutationObserver) {
      var ob = new MutationObserver(function () { if (!dest.classList.contains("active")) { ob.disconnect(); p.remove(); } });
      ob.observe(dest, { attributes: true, attributeFilter: ["class"] });
    }
  }

  /* ---------------------------------------------------------------- notes view: words back, glossary */
  var PARENTS = [];
  function markParents() {
    all("button.ctx[data-ctx]").forEach(function (b) {
      var p = b.parentNode;
      if (!p || p.nodeType !== 1 || p.hasAttribute("data-ctxp")) return;
      p.setAttribute("data-ctxp", String(PARENTS.length));
      PARENTS.push(p);
    });
  }
  function usedIds() {
    var out = [], got = {};
    all(".screen button.ctx[data-ctx]").forEach(function (b) { var id = b.getAttribute("data-ctx"); if (!got[id]) { got[id] = 1; out.push(id); } });
    return out;
  }
  function sortKey(name) { return String(name).toLowerCase().replace(/^(the|a|an)\s+/, ""); }
  function glossary(box) {
    if (!box.isConnected || box.querySelector(".ctx-gloss") || !DATA) return;
    var items = usedIds().map(function (id) { return DATA.cards[id]; }).filter(Boolean);
    if (!items.length) return;
    items.sort(function (a, b) { var x = sortKey(a.name), y = sortKey(b.name); return x < y ? -1 : x > y ? 1 : 0; });
    var sec = document.createElement("div"); sec.className = "lns ctx-gloss";
    var h = document.createElement("h2"); h.textContent = "Glossary";
    var dl = document.createElement("dl");
    items.forEach(function (c) {
      var dt = document.createElement("dt"); dt.textContent = c.name;
      if (c.when) dt.appendChild(part("span", "ctx-gw", c.when));
      var dd = document.createElement("dd"); dd.textContent = c.text;
      dl.appendChild(dt); dl.appendChild(dd);
    });
    sec.appendChild(h); sec.appendChild(dl);
    var foot = box.querySelector(".lnf");
    if (foot && foot.parentNode === box) box.insertBefore(sec, foot); else box.appendChild(sec);
  }
  function fixNotes(box) {
    if (!box || box.getAttribute("data-ctx-fixed")) return;
    box.setAttribute("data-ctx-fixed", "1");
    all("[data-ctxp]", box).forEach(function (el) {         // lesson-notes.js dropped the buttons: put the words back
      var src = PARENTS[+el.getAttribute("data-ctxp")];
      if (!src) return;
      var t = src.cloneNode(true);
      all(".ctx-card,.ctx-back", t).forEach(function (x) { x.remove(); });
      all("button.ctx", t).forEach(function (b) {
        var sp = document.createElement("span"); sp.className = "ctx-n"; sp.textContent = b.textContent;
        b.parentNode.replaceChild(sp, b);
      });
      all("[data-ctxp]", t).forEach(function (x) { x.removeAttribute("data-ctxp"); });
      el.innerHTML = t.innerHTML;
      el.removeAttribute("data-ctxp");
    });
    load(function (ok) { if (ok) glossary(box); });
  }
  function watchNotes() {
    var app = document.querySelector(".app") || document.body;
    var have = document.getElementById("lnotes");
    if (have) fixNotes(have);
    if (!window.MutationObserver) return;
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && n.id === "lnotes") fixNotes(n); });
      });
    }).observe(app, { childList: true });
  }

  /* ---------------------------------------------------------------- wiring */
  function init() {
    css();
    markParents();
    all("button.ctx[data-ctx]").forEach(function (b) {
      b.setAttribute("aria-expanded", "false");
      b.addEventListener("pointerenter", function (e) {
        load();
        if (e.pointerType !== "mouse" || !mqHover.matches || b.disabled) return;
        clearTimeout(hoverT);
        if (open && open.btn === b) { clearTimeout(closeT); return; }
        // Another phrase: leave the open card's close timer running. Passing over a phrase on the way out must not
        // keep the old card up; if the pointer rests here, show() replaces it after HOVER_MS anyway.
        hoverT = setTimeout(function () { show(b, "hover"); }, HOVER_MS);
      });
      b.addEventListener("pointerleave", function (e) {
        clearTimeout(hoverT);
        if (open && open.btn === b && open.mode === "hover" && e.pointerType === "mouse") later();
      });
      b.addEventListener("focus", function () { load(); });
    });
    root.classList.add("ctx-on");
    document.addEventListener("touchstart", function (e) { if (e.target && e.target.closest && e.target.closest("button.ctx")) load(); }, { passive: true, capture: true });
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (open && open.el.contains(t)) {
        if (t.closest(".ctx-x")) { e.preventDefault(); close(true); return; }
        var a = t.closest("a.ctx-go");
        if (a) {
          var same = a.hasAttribute("data-ctx-same");
          track("Context card: taught link", { id: open.id, lesson: LESSON, to: same ? "same page" : "other page" });
          if (same && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); var n = a.getAttribute("data-ctx-n"); close(); jump(n); }
          return;
        }
        if (open.mode === "hover") { open.mode = "pin"; clearTimeout(closeT); }   // a click inside a hover card pins it
        return;
      }
      var b = t.closest("button.ctx[data-ctx]");
      if (b) {
        if (b.disabled) return;
        if (open && open.btn === b) { if (open.mode === "hover") { open.mode = "pin"; clearTimeout(closeT); } else close(); }
        else show(b, "pin");
        return;
      }
      if (open) close();                                   // a click or tap anywhere else (see html.ctx-any for iOS)
    });
    document.addEventListener("keydown", function (e) {
      if ((e.key === "Escape" || e.key === "Esc") && open) { e.preventDefault(); close(true); }
    });
    document.addEventListener("focusout", function (e) {    // keyboard focus has moved on past phrase and card
      if (!open || !e.relatedTarget) return;
      var to = e.relatedTarget;
      if (to !== open.btn && !open.el.contains(to) && (e.target === open.btn || open.el.contains(e.target))) close();
    });
    window.addEventListener("scroll", replace, { passive: true, capture: true });
    window.addEventListener("resize", replace);
    watchNotes();
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 2500); };
    var kick = function () { idle(function () { load(); }, { timeout: 6000 }); };
    if (document.readyState === "complete") kick(); else window.addEventListener("load", kick);
  }
  init();
  window.AismContext = { close: function () { close(); }, ids: usedIds, state: function () { return state; } };   // for tests and other scripts
})();
