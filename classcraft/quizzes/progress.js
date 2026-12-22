/* progress.js — lesson progress, Velvet Coins for mini-lessons, the account
   chip in the lesson top bar, and progress marks on course pages.

   1. Coins on a mini-lesson (loaded by lesson-nav.js). Coins use the arcade's
      grade table (95%+ 12, 80% 9, 60% 6, 40% 3, else 1), scored on FIRST-TRY
      answers.
        - Mission lessons (any lesson with "Mission check" questions, i.e. an
          answer box carrying data-mission="mN"): coins are paid PER MISSION,
          the moment its Mission check is answered correctly, with a "+N" pop.
          Dec 2026: only once every question of that mission has been attempted
          (right or wrong, retries are fine). Jumping to the check or the recap
          through the sections menu used to pay 12 coins for one answer. Until
          then the strip says how many are left and links to the first one.
          A mission = the screens after the previous Mission check up to and
          including its own. Questions after the last Mission check are paid
          as "Final questions" when the lesson ends. (Oct 2026: a whole lesson
          used to pay at most 12, the same as one 2-minute arcade round.)
        - Other lessons: one payment when the completion screen opens, if at
          least one question was attempted.
        - Each mission/lesson pays once per day on this device.
        - Signed in: banked on the server through Arcade.auth.award(pct), so
          the server's 150-a-day cap applies exactly as in games.
        - Signed out: kept on this device as UNSAVED coins (shown as such),
          banked through the same /award call when the student creates an
          account or logs in, never past the daily cap.
      Only answers that follow a real click/keypress on that screen count, so
      a restored "resume" state can never pay for old answers.
   2. Account chip in the lesson top bar: avatar + coins + a menu (Choose
      avatar, Invite a friend, Velvet Worlds, Log out) when signed in; a small
      "Log in" / "N unsaved" button when signed out. The arcade's account
      script (arcade/auth.js) is loaded only when the student is signed in or
      presses the chip / a save button.
   3. End screen: what the coins are for, e.g. "3 more coins for Lithium".
   4. On any page that links to mini-lessons: a tick after each finished lesson.
   5. On revise and teacher course pages: a "Continue" strip.
   6. Feedback (Oct 2026): a "Report a mistake" flag in the lesson top bar
      (auth.js openReport, works signed in or out), "Give feedback" in the
      account menu, and a feedback-quest card under the end-screen coins for
      signed-in students who haven't claimed it (auth.js openFeedback; "Not now"
      hides the card for 7 days on this device).

   7. Missions as the unit (Nov 2026, spec: mission-fragment-navigation-spec).
      On any lesson with a mission map (.ks3-missions + [data-mission] checks)
      this file builds one mission list (AismProgress.missions()) from the same
      segments the coins use, and:
        - opens a mission from the URL fragment #mN, at load and on hashchange,
          and writes #mN into the address bar (replaceState, never pushState)
          whenever Next reaches a mission's first screen. Fragments are the only
          form: no query strings, no new URLs, nothing for a crawler to index.
        - gives each mission's first screen id="mN" (if that id is free).
        - adds to the welcome map: "N missions · about M min", a "~M min" chip
          and an "Open" link (href="#mN") on every mission, a tick on missions
          finished on this device.
        - records mission progress in aism-lp: l[stem].mm = {mN: day finished},
          mr = highest mission started, mn = mission count. Course pages show
          "3/8" instead of a tick for a lesson in progress, and the Continue
          strip links straight to #mN.
        - dispatches window CustomEvent "aism-mission" {type:"started"|
          "completed", mission, of, via, first_try, score}; lesson-next.js turns
          these into the Plausible events "Mission: started" / "Mission:
          completed" with the course props.
      Minutes: max(5, nearest 5 of words/130 + questions × 0.75).
      The 874 newest lessons keep their own engine resume/deep-link code; this
      file only adds what they lack and is a no-op on lessons without missions.

   Storage (browser only; nothing is sent unless the student is signed in):
     aism-lp-att    sessionStorage {k:<stem>, d:day, f:{key:first verdict}, g:{key:1}}:
                    today's answers in this tab, so a refresh neither loses an
                    attempt nor turns a second try into a first
     aism-lp        {v:1, l:{<stem>:{b,s,f,d,t,mm,mr,mn}}, last:{k,u,t,day,done,nx}}
                    (a lesson in progress has mm/mr/mn but no f)
     aism-lp-coins  {pend:[{k,p,c,d}], aw:{<stem> or <stem>#<mission>:day}}
   <stem> = the lesson file name without "-mini-lesson.html".

   Plausible events: "Mini-lesson: 2nd+ in course" {course},
   "Mini-lesson: returning", "Lesson coins: unsaved", "Lesson coins: save
   pressed", "Lesson coins: saved" {coins}, "Lesson coins: mission" {state},
   "Lesson chip: clicked" {state}, "Feedback quest: card shown", "Feedback quest:
   card dismissed". Registration itself is reported by auth.js.
   Nov 2026: signed-out students with unsaved coins get a sign-up form right in
   the end-screen coin note (suggested username + password), and the recovery
   key is shown in the same box, instead of only a button to the arcade modal.
   Its events: "Coin save form: shown", "Coin save form: started" (first key
   in the password box), "Coin save form: error" {error}, "Lesson coins: save
   pressed" {via: inline}, "Arcade signup: registered" {source: "lesson end"},
   "Signup: key confirmed" {source: "lesson end"}, then "Lesson coins: saved". */
(function () {
  "use strict";
  if (window.AismProgress) return;

  var LSK = "aism-lp", LSC = "aism-lp-coins", AUTH_LS = "aism-auth", WALLET_LS = "aism-wallet";
  var SUF = "-mini-lesson.html";
  var RX = /^(.+?)-(ks3|gcse|a-level|ibdp)-(edexcel-igcse|cambridge-igcse|general|edexcel|eduqas|wjec|ccea|aqa|ocr|hl|sl|ib)-(.+)$/;
  // AP courses (Nov 2026): lesson files are <prefix>-<slug>; the course key is <subject>-ap-<board>
  // (same table as AP_COURSES in tools/build-lesson-next.py). Longest prefix first.
  var AP = [["physics-ap-c-mechanics", "physics", "physics-c-mechanics"], ["physics-ap-c-em", "physics", "physics-c-em"],
            ["physics-ap-1", "physics", "physics-1"], ["physics-ap-2", "physics", "physics-2"], ["chemistry-ap", "chemistry", "collegeboard"], ["religion-ap-world-history", "world-religions", "world-history"], ["biology-ap", "biology", "collegeboard"], ["economics-ap-microeconomics", "economics", "microeconomics"], ["economics-ap-macroeconomics", "economics", "macroeconomics"]];
  function apMatch(stem) {
    for (var i = 0; i < AP.length; i++) if (stem.indexOf(AP[i][0] + "-") === 0)
      return [stem, AP[i][1], "ap", AP[i][2], stem.slice(AP[i][0].length + 1)];
    return null;
  }
  var GRADE = [[95, 12], [80, 9], [60, 6], [40, 3]];
  var DAILY_CAP = 150, MAX_PENDING = 60;
  var AUTH_V = "20261116";
  var ELEMENTS = "Hydrogen,Helium,Lithium,Beryllium,Boron,Carbon,Nitrogen,Oxygen,Fluorine,Neon,Sodium,Magnesium,Aluminium,Silicon,Phosphorus,Sulfur,Chlorine,Argon,Potassium,Calcium,Scandium,Titanium,Vanadium,Chromium,Manganese,Iron,Cobalt,Nickel,Copper,Zinc,Gallium,Germanium,Arsenic,Selenium,Bromine,Krypton,Rubidium,Strontium,Yttrium,Zirconium,Niobium,Molybdenum,Technetium,Ruthenium,Rhodium,Palladium,Silver,Cadmium,Indium,Tin,Antimony,Tellurium,Iodine,Xenon,Caesium,Barium,Lanthanum,Cerium,Praseodymium,Neodymium,Promethium,Samarium,Europium,Gadolinium,Terbium,Dysprosium,Holmium,Erbium,Thulium,Ytterbium,Lutetium,Hafnium,Tantalum,Tungsten,Rhenium,Osmium,Iridium,Platinum,Gold,Mercury,Thallium,Lead,Bismuth,Polonium,Astatine,Radon,Francium,Radium,Actinium,Thorium,Protactinium,Uranium,Neptunium,Plutonium,Americium,Curium,Berkelium,Californium,Einsteinium,Fermium,Mendelevium,Nobelium,Lawrencium,Rutherfordium,Dubnium,Seaborgium,Bohrium,Hassium,Meitnerium,Darmstadtium,Roentgenium,Copernicium,Nihonium,Flerovium,Moscovium,Livermorium,Tennessine,Oganesson".split(",");

  var ME = document.currentScript || document.querySelector('script[src*="quizzes/progress.js"]');
  var BASE = ME && ME.src ? ME.src.replace(/quizzes\/progress\.js.*$/, "") : "/classcraft/";
  var SHOP = "/classcraft/arcade/elements.html";   // where coins are spent: the Element Shop (the game, Velvet Worlds, moved to its own domain on 22 Nov 2026)

  function worth(p) { for (var i = 0; i < GRADE.length; i++) if (p >= GRADE[i][0]) return GRADE[i][1]; return 1; }
  function today() { return Math.floor(Date.now() / 86400000); }   // UTC day, as the server counts it
  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v || d; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function track(n, p) { try { if (window.plausible) (window.aismWhenSeen || function (f) { f(); })(function () { window.plausible(n, p ? { props: p } : undefined); }); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function stemOf(href) { var m = /([a-z0-9-]+)-mini-lesson\.html/.exec(href || ""); return m ? m[1] : null; }
  function groupOf(stem) { var m = RX.exec(stem || "") || apMatch(stem || ""); return m ? m[1] + "-" + m[2] + "-" + m[3] : null; }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  function prog() { var p = rd(LSK, null); if (!p || p.v !== 1 || !p.l) p = { v: 1, l: {}, last: null }; return p; }
  function coinsStore() { var c = rd(LSC, null); if (!c || !c.aw) c = { pend: [], aw: {} }; if (!c.pend) c.pend = []; return c; }
  function pendingTotal(c) { c = c || coinsStore(); var n = 0; c.pend.forEach(function (x) { n += x.c || 0; }); return n; }
  function session() { return rd(AUTH_LS, null); }
  function signedIn() { var a = session(); return !!(a && a.token); }
  function cachedWallet() {
    var a = session(), w = rd(WALLET_LS, null);
    return (a && a.token && w && w.uid === a.userId) ? w.w : null;
  }

  /* ---------- styles ---------- */
  function css() {
    if (document.getElementById("lp-style")) return;
    var s = document.createElement("style");
    s.id = "lp-style";
    s.textContent =
      ".lp-tick{display:inline-block;margin-left:6px;color:#0a6b5e;font-weight:800;font-size:.9em}" +
      ".lp-tick.lp-part{color:#9a5a00;font-size:.8em;font-family:'Nunito',sans-serif}" +
      ".lp-coin{display:inline-block;width:.95em;height:.95em;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe28a,#f5c542 55%,#c9971a);" +
        "box-shadow:inset 0 0 0 1.5px #a87b12;vertical-align:-.12em;margin-right:5px;flex:none}" +
      /* account chip in the lesson top bar */
      "#lp-chip{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.95rem;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;" +
        "border:2px solid #2c2840;border-radius:999px;background:#fff;color:#2c2840;padding:3px 12px 3px 3px;cursor:pointer;line-height:1;min-height:34px;box-sizing:border-box}" +
      "#lp-chip:hover{background:#fff7ee}" +
      "#lp-chip:focus-visible{outline:3px solid #0a6b5e;outline-offset:2px}" +
      "#lp-chip .lp-coin{margin-right:0}" +
      "#lp-chip.out{padding:3px 12px;background:#0a6b5e;color:#fff;border-color:#2c2840}" +
      "#lp-chip.out:hover{background:#08594e}" +
      "#lp-chip.unsaved{background:#fffbea;color:#2c2840}" +
      "#lp-chip.unsaved:hover{background:#fff3c4}" +
      "#lp-chip .lp-av{width:26px;height:26px;border-radius:50%;overflow:hidden;border:2px solid #0a6b5e;background:#f0e7da;flex:none;display:inline-flex;align-items:center;justify-content:center;font-size:14px}" +
      "#lp-chip .lp-av img{width:100%;height:100%;object-fit:cover;display:block}" +
      "#lp-chip .lp-u{font-weight:500;opacity:.75;font-size:.85em}" +
      ".lp-menu{position:fixed;z-index:9990;min-width:220px;max-width:calc(100vw - 24px);background:#fff;border:3px solid #2c2840;border-radius:16px;" +
        "box-shadow:0 8px 0 rgba(44,40,64,.12),0 14px 30px rgba(44,40,64,.18);padding:10px;font-family:'Nunito',sans-serif;color:#2c2840;box-sizing:border-box}" +
      ".lp-menu .lp-mh{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.02rem;padding:4px 6px 0}" +
      ".lp-menu .lp-ms{font-size:.9rem;color:#6b6580;padding:2px 6px 8px}" +
      ".lp-menu button,.lp-menu a{display:block;width:100%;box-sizing:border-box;text-align:left;font-family:'Fredoka',sans-serif;font-weight:500;font-size:1rem;" +
        "border:0;background:none;color:#2c2840;padding:9px 8px;border-radius:10px;cursor:pointer;text-decoration:none}" +
      ".lp-menu button:hover,.lp-menu a:hover{background:#f6f0e6}" +
      ".lp-menu .lp-sep{height:1px;background:#e8e0d2;margin:6px 4px}" +
      /* "+N coins" pop at the end of a mission */
      ".lp-pop{position:fixed;left:50%;top:14px;z-index:9995;transform:translate(-50%,-140%);transition:transform .35s cubic-bezier(.2,1.3,.4,1),opacity .3s;" +
        "display:flex;align-items:center;gap:12px;background:#fffbea;border:3px solid #2c2840;border-radius:18px;padding:10px 18px 10px 12px;" +
        "box-shadow:0 6px 0 rgba(44,40,64,.14),0 12px 28px rgba(44,40,64,.18);font-family:'Nunito',sans-serif;color:#2c2840;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box}" +
      ".lp-pop.in{transform:translate(-50%,0)}" +
      ".lp-pop.out{opacity:0}" +
      ".lp-pop .lp-pn{font-family:'Fredoka',sans-serif;font-weight:700;font-size:1.6rem;display:flex;align-items:center;gap:6px;white-space:nowrap}" +
      ".lp-pop .lp-pn .lp-coin{width:1.05em;height:1.05em;margin:0}" +
      ".lp-pop .lp-pt{line-height:1.25}" +
      ".lp-pop .lp-pt b{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.02rem;display:block}" +
      ".lp-pop .lp-pt span{font-size:.9rem;color:#6b6580}" +
      ".lp-pop.quiet .lp-pn{font-size:1.25rem}" +
      "@media (prefers-reduced-motion:reduce){.lp-pop{transition:opacity .2s}}" +
      /* end-screen note */
      ".lp-note{margin:14px auto 4px;max-width:560px;padding:14px 16px;border:3px solid #2c2840;border-radius:18px;background:#fffbea;" +
        "font-family:'Nunito',sans-serif;font-size:1rem;line-height:1.45;text-align:center;box-shadow:0 5px 0 rgba(44,40,64,.10)}" +
      ".lp-note b{font-family:'Fredoka',sans-serif}" +
      ".lp-note .lp-big{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.15rem;color:#2c2840}" +
      ".lp-note .lp-sub{display:block;margin-top:4px;color:#6b6580;font-size:.92rem}" +
      ".lp-note .lp-btns{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}" +
      ".lp-note button{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1rem;border:3px solid #2c2840;border-radius:14px;padding:9px 14px;" +
        "cursor:pointer;background:#0a6b5e;color:#fff;box-shadow:0 4px 0 rgba(44,40,64,.18)}" +
      ".lp-note button.ghost{background:#fff;color:#2c2840}" +
      ".lp-note .lp-el{display:block;margin-top:10px;padding-top:10px;border-top:2px dashed #e3d9c6;font-size:.95rem;color:#2c2840}" +
      ".lp-note .lp-el a{font-family:'Fredoka',sans-serif;font-weight:600;color:#0a6b5e;text-decoration:none;white-space:nowrap}" +
      ".lp-note .lp-el a:hover{text-decoration:underline}" +
      ".lp-note.lp-quest{background:#eefaf7;margin-top:12px}" +
      /* inline sign-up form + recovery key */
      ".lp-save{margin:12px auto 0;max-width:380px;text-align:left}" +
      ".lp-save .lp-f{display:block;margin:0 0 10px}" +
      ".lp-save .lp-f>span:first-child{display:block;font-family:'Fredoka',sans-serif;font-weight:600;font-size:.95rem;margin-bottom:4px}" +
      ".lp-save .lp-f small{font-family:'Nunito',sans-serif;font-weight:600;color:#6b6580;font-size:.82rem}" +
      ".lp-save .lp-in{display:flex;gap:6px}" +
      ".lp-save input{box-sizing:border-box;width:100%;min-width:0;font:inherit;font-size:1rem;padding:10px 12px;border:2px solid #2c2840;border-radius:12px;background:#fff;color:#2c2840}" +
      ".lp-save input:focus{outline:3px solid #0a6b5e;outline-offset:1px}" +
      ".lp-save .lp-rr{flex:none;padding:6px 12px;background:#fff;color:#2c2840;box-shadow:none;border-width:2px}" +
      ".lp-save .lp-btns{justify-content:flex-start}" +
      ".lp-save .lp-go{flex:1 1 auto}" +
      ".lp-save .lp-err{color:#b3261e;font-weight:700;font-size:.92rem;min-height:0}" +
      ".lp-save .lp-err:not(:empty){margin:-2px 0 8px}" +
      ".lp-fine{display:block;margin-top:8px;font-size:.8rem;color:#6b6580}" +
      ".lp-fine a{color:inherit}" +
      ".lp-note button:disabled{opacity:.55;cursor:default}" +
      ".lp-key{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin:12px auto 6px;padding:10px 12px;border:2px dashed #c9971a;border-radius:12px;background:#fff;max-width:380px}" +
      ".lp-key span{width:100%;font-family:'Fredoka',sans-serif;font-weight:600;font-size:.9rem;color:#6b6580}" +
      ".lp-key code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:1.1rem;font-weight:700;letter-spacing:1px;word-break:break-all;color:#2c2840}" +
      ".lp-key button{padding:5px 12px;font-size:.9rem;box-shadow:none;border-width:2px}" +
      ".lp-chk{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:10px;font-weight:700;cursor:pointer}" +
      ".lp-chk input{width:20px;height:20px;accent-color:#0a6b5e}" +
      "#lp-flag{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.85rem;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;border:2px solid #2c2840;" +
        "border-radius:999px;background:#fff;color:#2c2840;padding:3px 10px;cursor:pointer;line-height:1;min-height:34px;box-sizing:border-box}" +
      "#lp-flag:hover{background:#fff7ee}" +
      "#lp-flag:focus-visible{outline:3px solid #0a6b5e;outline-offset:2px}" +
      "@media (max-width:520px){#lp-flag .lp-ft{display:none}}" +
      ".lp-strip{max-width:860px;margin:1.2rem auto 0;padding:12px 16px;border:1px solid rgba(10,107,94,.3);border-radius:12px;background:rgba(10,107,94,.06);" +
        "font-size:15px;line-height:1.5;display:flex;gap:10px;align-items:center;flex-wrap:wrap}" +
      ".lp-strip a{font-weight:700;color:#0a6b5e;text-decoration:none}" +
      ".lp-strip a:hover{text-decoration:underline}";
    document.head.appendChild(s);
  }

  /* ---------- ticks on lesson links ---------- */
  function finished(rec) { return !!(rec && rec.f); }
  function missionsDoneIn(rec) { return rec && rec.mm ? Object.keys(rec.mm).length : 0; }
  function mark(root) {
    var l = prog().l, n = 0;
    (root || document).querySelectorAll('a[href*="-mini-lesson.html"]').forEach(function (a) {
      var k = stemOf(a.getAttribute("href"));
      if (!k || !l[k] || a.querySelector(".lp-tick") || a.classList.contains("tc-btn") || a.classList.contains("lnx-main")) return;
      var rec = l[k], t = document.createElement("span");
      if (finished(rec)) {
        t.className = "lp-tick";
        t.textContent = "✓";
        t.title = "You finished this lesson";
        t.setAttribute("aria-label", "finished");
      } else if (rec.mn && missionsDoneIn(rec) > 0) {        // in progress: "3/8" missions done
        var d = missionsDoneIn(rec);
        t.className = "lp-tick lp-part";
        t.textContent = d + "/" + rec.mn;
        t.title = d + " of " + rec.mn + " missions done";
        t.setAttribute("aria-label", d + " of " + rec.mn + " missions done");
      } else return;
      css();
      a.appendChild(t);
      n++;
    });
    return n;
  }

  /* A single mission set by a teacher (assign link or class session, opened at #mN): its number, else 0.
     The mission-complete strip then says the set task is done (teacher audit, Dec 2026). */
  var SET_M = (function () {
    try {
      var h = /^#m(\d+)$/.exec(location.hash || "");
      if (h && (/[?&]utm_source=assign\b/.test(location.search) || /\/teach\/session\.html/.test(document.referrer || ""))) return parseInt(h[1], 10);
    } catch (e) {}
    return 0;
  })();

  /* ---------- continue strip ---------- */
  function strip() {
    if (/-mini-lesson\.html$/.test(location.pathname)) return;
    var p = prog(), last = p.last;
    if (!last || !last.k) return;
    var g = groupOf(last.k); if (!g) return;
    var links = [].slice.call(document.querySelectorAll('a[href*="-mini-lesson.html"]'));
    var sameCourse = links.some(function (a) { var k = stemOf(a.getAttribute("href")); return k && groupOf(k) === g; });
    if (!sameCourse) return;
    var html;
    if (last.done && last.nx && last.nx.u && !finished(p.l[stemOf(last.nx.u)])) {
      html = '<span>✓ You finished <b>' + esc(last.t) + '</b>.</span><a href="' + esc(last.nx.u) + '">Next up: ' + esc(last.nx.t) + " →</a>";
    } else if (!last.done) {
      var rec = p.l[last.k], at = rec && rec.mr && rec.mn ? rec.mr : 0;
      // a lesson in progress reopens at the mission the student reached (#mN)
      html = '<span>Pick up where you left off:</span><a href="' + esc(last.u + (at > 1 ? "#m" + at : "")) + '">' + esc(last.t) +
        (at ? " · Mission " + at + " of " + rec.mn : "") + " →</a>";
    } else return;
    css();
    var d = document.createElement("div");
    d.className = "lp-strip";
    d.innerHTML = html;
    // Mini-lessons hub uses .hub-hero and course pages .cp-hero; without a match the strip landed under the fixed header
    var hero = document.querySelector(".page-hero, .hub-hero, .cp-hero") || document.querySelector("body > section, main > section");
    if (hero && hero.parentNode) hero.parentNode.insertBefore(d, hero.nextSibling);
    else document.body.insertBefore(d, document.body.firstChild);
  }

  /* ---------- account script (lazy) ---------- */
  var authP = null, AUTH = null;
  function loadAuth() {
    if (window.Arcade && window.Arcade.auth) { AUTH = window.Arcade.auth; return Promise.resolve(AUTH); }
    if (authP) return authP;
    if (window.AISM_NO_CORNER === undefined) window.AISM_NO_CORNER = true;
    if (window.AISM_NO_SIGNUP_PROMPT === undefined) window.AISM_NO_SIGNUP_PROMPT = true;
    authP = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = BASE + "arcade/auth.js?v=" + AUTH_V;
      s.onload = function () { if (window.Arcade && window.Arcade.auth) { AUTH = window.Arcade.auth; resolve(AUTH); } else reject(new Error("no auth")); };
      s.onerror = function () { authP = null; reject(new Error("auth load failed")); };
      document.head.appendChild(s);
    });
    return authP;
  }

  /* ---------- 2. account chip in the lesson top bar ---------- */
  function closeMenu() { var m = document.getElementById("lp-menu"); if (m) m.remove(); }
  /* "Report a mistake" flag, just before the chip. Works signed in or out. */
  function flag(bar, before) {
    if (document.getElementById("lp-flag")) return;
    var f = document.createElement("button");
    f.type = "button"; f.id = "lp-flag";
    f.innerHTML = '<span aria-hidden="true">⚑</span><span class="lp-ft">Report a mistake</span>';
    f.title = "Report a mistake on this screen";
    f.setAttribute("aria-label", "Report a mistake on this screen");
    bar.insertBefore(f, before);
    f.addEventListener("click", function () {
      var screens = [].slice.call(document.querySelectorAll(".screen"));
      var cur = document.querySelector(".screen.active") || screens[0];
      var h = cur ? cur.querySelector("h1,h2,h3") : null;
      var ctx = { page: location.pathname, screen: cur ? String(screens.indexOf(cur) + 1) : "",
        heading: h ? h.textContent.replace(/\s+/g, " ").trim().slice(0, 140) : "", lesson: stemOf(location.pathname) || "" };
      f.disabled = true;
      loadAuth().then(function (auth) { f.disabled = false; auth.openReport(ctx); }, function () { f.disabled = false; });
    });
  }
  function chip() {
    var bar = document.querySelector(".topbar"); if (!bar) return;
    css();
    var c = document.getElementById("lp-chip");
    if (!c) {
      c = document.createElement("button");
      c.type = "button";
      c.id = "lp-chip";
      var sc = bar.querySelector(".score");
      if (sc && sc.parentNode === bar) bar.insertBefore(c, sc.nextSibling); else bar.appendChild(c);
      c.addEventListener("click", onChipClick);
      if (/-mini-lesson\.html$/.test(location.pathname)) flag(bar, c);
    }
    var a = session();
    if (a && a.token) {
      var w = cachedWallet();
      var coins = (w && typeof w.coins === "number") ? w.coins : "…";
      var avId = w && w.avatar ? parseInt(w.avatar, 10) : null;
      var img = (avId && AUTH && AUTH.avatarImg) ? AUTH.avatarImg(avId, 256) : "";
      c.className = "in";
      c.innerHTML = '<span class="lp-av">' + (img ? '<img alt="" src="' + esc(img) + '">' : "🙂") + '</span><span class="lp-coin" aria-hidden="true"></span>' + esc(coins);
      c.title = "Your account: " + (a.username || "");
      c.setAttribute("aria-label", "Your account, " + coins + " coins");
      c.setAttribute("aria-haspopup", "menu");
    } else {
      var pend = pendingTotal();
      c.removeAttribute("aria-haspopup");
      if (pend > 0) {
        c.className = "unsaved";
        c.innerHTML = '<span class="lp-coin" aria-hidden="true"></span>' + pend + ' <span class="lp-u">to save</span>';
        c.title = "Velvet Coins earned on this device. Tap to save them with a free account. Your place in the lesson is kept on this device either way.";
        c.setAttribute("aria-label", pend + " coins to save. Save them with a free account");
      } else {
        c.className = "out";
        c.innerHTML = '<span class="lp-coin" aria-hidden="true"></span>Log in';
        c.title = "Log in to collect Velvet Coins";
        c.setAttribute("aria-label", "Log in to collect Velvet Coins");
      }
    }
  }
  function onChipClick() {
    var c = document.getElementById("lp-chip");
    if (signedIn()) {
      track("Lesson chip: clicked", { state: "in" });
      if (document.getElementById("lp-menu")) { closeMenu(); return; }
      openMenu(c);
      return;
    }
    var pend = pendingTotal();
    track("Lesson chip: clicked", { state: pend > 0 ? "unsaved" : "out" });
    if (pend > 0) track("Lesson coins: save pressed");
    c.disabled = true;
    loadAuth().then(function (auth) {
      c.disabled = false;
      auth.open(pend > 0 ? "register" : "login", { source: "lesson" });
    }, function () { c.disabled = false; });
  }
  function openMenu(c) {
    closeMenu();
    var a = session() || {}, w = cachedWallet() || {};
    var owned = (w.owned || []).length;
    var m = document.createElement("div");
    m.id = "lp-menu"; m.className = "lp-menu"; m.setAttribute("role", "menu");
    m.innerHTML = '<div class="lp-mh">' + esc(a.username || "") + "</div>" +
      '<div class="lp-ms">' + (typeof w.coins === "number" ? plural(w.coins, "coin") : "…") + " · " + owned + " collected</div>" +
      '<button type="button" role="menuitem" data-a="avatar">Choose avatar</button>' +
      '<button type="button" role="menuitem" data-a="invite">Invite a friend</button>' +
      '<button type="button" role="menuitem" data-a="feedback">Give feedback' + (AUTH && AUTH.feedbackDone && AUTH.feedbackDone() ? "" : " · +30 coins") + '</button>' +
      '<a role="menuitem" href="' + esc(SHOP) + '">Element Shop</a>' +
      '<div class="lp-sep"></div>' +
      '<button type="button" role="menuitem" data-a="logout">Log out</button>';
    document.body.appendChild(m);
    var r = c.getBoundingClientRect(), mw = m.offsetWidth;
    m.style.top = Math.round(r.bottom + 8) + "px";
    m.style.left = Math.round(Math.max(12, Math.min(window.innerWidth - mw - 12, r.right - mw))) + "px";
    m.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-a]") : null;
      if (!b) return;
      var act = b.getAttribute("data-a");
      closeMenu();
      loadAuth().then(function (auth) {
        if (act === "avatar") auth.openAvatars();
        else if (act === "invite") auth.openInvite();
        else if (act === "feedback") auth.openFeedback({ where: "lesson menu" });
        else if (act === "logout") { auth.logout(); chip(); }
      });
    });
    setTimeout(function () {
      var off = function (e) {
        if (!document.getElementById("lp-menu")) { document.removeEventListener("click", off, true); return; }
        if (m.contains(e.target) || c.contains(e.target)) return;
        closeMenu(); document.removeEventListener("click", off, true);
      };
      document.addEventListener("click", off, true);
    }, 0);
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { closeMenu(); document.removeEventListener("keydown", k); } });
  }

  /* ---------- paying coins ---------- */
  var claimP = null;
  function claimPending(auth) {
    if (claimP) return claimP;
    var c = coinsStore();
    if (!c.pend.length || !auth.isLoggedIn()) return Promise.resolve(null);
    var saved = 0;
    claimP = Promise.resolve(auth.pull()).then(function () {
      var w = auth.wallet(), rem = (w && typeof w.capRemaining === "number") ? w.capRemaining : DAILY_CAP;
      /* An item leaves the list before it is sent and goes back only if the
         server did not take it, so a refresh part-way cannot bank it twice. */
      function back(it) { var c2 = coinsStore(); c2.pend.unshift(it); wr(LSC, c2); }
      function next() {
        var cs = coinsStore();
        if (!cs.pend.length) return Promise.resolve();
        var it = cs.pend[0];
        if ((it.c || 0) > rem) return Promise.resolve();          // would exceed today's cap: keep for another day
        cs.pend.shift(); wr(LSC, cs);
        return auth.award(it.p).then(function (res) {
          if (!res || !res.ok) { back(it); return; }              // network/server problem: keep the rest
          saved += res.credited || 0;
          rem = (res.wallet && typeof res.wallet.capRemaining === "number") ? res.wallet.capRemaining : rem - (res.credited || 0);
          return next();
        }, function (e) { back(it); throw e; });
      }
      // one tab at a time: two open lessons must not bank the same coins
      return (navigator.locks && navigator.locks.request) ? navigator.locks.request("aism-lp-claim", next) : next();
    }).then(function () {
      claimP = null;
      if (saved > 0) track("Lesson coins: saved", { coins: String(saved) });
      chip();
      return { saved: saved, left: pendingTotal() };
    }, function () { claimP = null; return null; });
    return claimP;
  }
  function keepPending(k, pct, w) {
    var cs = coinsStore();
    cs.pend.push({ k: k, p: pct, c: w, d: today() });
    while (cs.pend.length > MAX_PENDING) cs.pend.shift();
    wr(LSC, cs);
  }
  /* Pay for one mission (k = stem#mN) or one whole lesson (k = stem), once a day.
     Resolves {state, coins, rem}: state is "banked", "cap" (daily limit hit),
     "unsaved" (signed out: kept on this device), "held" (server unreachable:
     kept on this device) or "already" (paid earlier today). */
  function grant(k, pct) {
    var day = today(), c = coinsStore();
    if (c.aw[k] === day) return Promise.resolve({ state: "already", coins: 0 });
    var w = worth(pct);
    c.aw[k] = day;
    Object.keys(c.aw).forEach(function (x) { if (c.aw[x] < day - 2) delete c.aw[x]; });   // keep the guard map small
    wr(LSC, c);
    function unsaved(state) { keepPending(k, pct, w); if (state === "unsaved") track("Lesson coins: unsaved"); chip(); return { state: state, coins: w }; }
    if (!signedIn()) return Promise.resolve(unsaved("unsaved"));
    return loadAuth().then(function (auth) {
      if (!auth.isLoggedIn()) return unsaved("unsaved");
      return auth.award(pct).then(function (res) {
        if (!res || !res.ok) return unsaved(res && res.status === 401 ? "unsaved" : "held");
        var cr = res.credited || 0, rem = res.wallet ? res.wallet.capRemaining : null;
        chip();
        if (coinsStore().pend.length) claimPending(auth);
        return cr > 0 ? { state: "banked", coins: cr, rem: rem } : { state: "cap", coins: 0 };
      });
    }, function () { return unsaved("unsaved"); });
  }

  /* ---------- "+N coins" pop ---------- */
  var popT = null;
  function pop(title, r) {
    css();
    var old = document.getElementById("lp-pop"); if (old) old.remove();
    if (popT) { clearTimeout(popT); popT = null; }
    var d = document.createElement("div");
    d.id = "lp-pop";
    d.setAttribute("role", "status"); d.setAttribute("aria-live", "polite");
    var big, sub;
    if (r.state === "banked") { big = "+" + r.coins; sub = r.rem != null && r.rem <= 12 ? r.rem + " coins left today" : "Saved to your account"; }
    else if (r.state === "unsaved") { big = "+" + r.coins; sub = "Coins not saved yet. Tap “" + pendingTotal() + " to save” to keep them"; }
    else if (r.state === "held") { big = "+" + r.coins; sub = "Kept on this device, saved next time"; }
    else if (r.state === "cap") { big = "✓"; sub = "Daily coin limit reached (150). Keep learning!"; }
    else if (r.state === "wait") { big = "✓"; sub = "Answer " + plural(r.left, "skipped question") + " to win its coins"; }
    else if (r.state === "saved") { big = "+" + r.coins; sub = "Saved to your account"; }
    else { big = "✓"; sub = "Coins for this already won today"; }
    if (big === "✓") d.className = "lp-pop quiet"; else d.className = "lp-pop";
    d.innerHTML = '<span class="lp-pn">' + (big === "✓" ? "✓" : '<span class="lp-coin" aria-hidden="true"></span>' + esc(big)) + "</span>" +
      '<span class="lp-pt"><b>' + esc(title) + "</b><span>" + esc(sub) + "</span></span>";
    document.body.appendChild(d);
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add("in"); }); });
    popT = setTimeout(function () { d.classList.add("out"); setTimeout(function () { d.remove(); }, 400); }, r.state === "unsaved" ? 4200 : 3200);
  }

  /* ---------- 1. missions ---------- */
  /* Built once per lesson page. Returns null for lessons without Mission checks. */
  function missionPlan(screens) {
    var finIdx = -1;
    screens.forEach(function (s, i) { if (s.classList.contains("final")) finIdx = i; });
    if (finIdx < 0) finIdx = screens.length - 1;
    var byM = {};
    [].forEach.call(document.querySelectorAll("[data-mission]"), function (el) {
      if (el.tagName === "LI" || (el.closest && (el.closest(".ks3-missions") || el.closest(".ks3-guess")))) return;
      var key = el.getAttribute("data-q") || el.getAttribute("data-num") || el.getAttribute("data-t");
      if (!key) return;
      var idx = screens.indexOf(el.closest(".screen"));
      if (idx <= 0 || idx >= finIdx) return;
      var m = el.getAttribute("data-mission");
      if (!byM[m] || byM[m].idx < idx) byM[m] = { m: m, idx: idx, key: key };
    });
    var checks = Object.keys(byM).map(function (k) { return byM[k]; }).sort(function (a, b) { return a.idx - b.idx; });
    if (!checks.length) return null;
    var segs = [], prev = 0;
    checks.forEach(function (ch) {
      var li = document.querySelector('.ks3-missions li[data-mission="' + ch.m + '"] .ks3-mn');
      var label = li ? li.textContent.trim() : "Mission " + ch.m.replace(/^m/, "");
      segs.push({ id: ch.m, label: label, from: prev + 1, to: ch.idx, key: ch.key });
      prev = ch.idx;
    });
    var tail = { id: "end", label: "Final questions", from: prev + 1, to: finIdx - 1, key: null };
    return { segs: segs, tail: tail, finIdx: finIdx };
  }

  /* First-try verdicts. A question's feedback box (#fb-<key>) turns
     "feedback good" or "feedback bad" when the lesson marks an answer; the
     first verdict that follows a real click/keypress on that screen counts.
     onRestored(key) reports an answer put back by the lesson's own resume.
     Returns {key: screen index} for every question it can follow. */
  function watchAnswers(screens, onVerdict, onRestored) {
    var lastAct = {}, keys = {};
    function act(e) {
      if (e && e.isTrusted === false) return;
      var s = e.target && e.target.closest ? e.target.closest(".screen") : null;
      if (s) lastAct[screens.indexOf(s)] = Date.now();
    }
    document.addEventListener("click", act, true);
    document.addEventListener("keydown", act, true);
    var seen = {};
    [].forEach.call(document.querySelectorAll("[data-q],[data-num],[data-t]"), function (q) {
      if (q.closest && q.closest(".ks3-guess")) return;
      var key = q.getAttribute("data-q") || q.getAttribute("data-num") || q.getAttribute("data-t");
      if (!key || seen[key]) return;
      var fb = document.getElementById("fb-" + key);
      var idx = screens.indexOf(q.closest(".screen"));
      if (!fb || idx < 0) return;
      seen[key] = true;
      keys[key] = idx;
      var was = /\b(good|bad)\b/.exec(fb.className);
      was = was ? was[1] : "";
      if (was) onRestored(key);
      try {
        new MutationObserver(function () {
          var v = /\b(good|bad)\b/.exec(fb.className); v = v ? v[1] : "";
          if (!v || v === was) { was = v; return; }
          was = v;
          if (!lastAct[idx] || Date.now() - lastAct[idx] > 3000) { onRestored(key); return; }   // restored state, not an answer
          onVerdict(key, idx, v);
        }).observe(fb, { attributes: true, attributeFilter: ["class"] });
      } catch (e) {}
    });
    return keys;
  }

  /* Today's answers in this tab (see Storage above). */
  var ATT = "aism-lp-att", A = null;
  function attInit(stem) {
    try { A = JSON.parse(sessionStorage.getItem(ATT) || "null"); } catch (e) { A = null; }
    if (!A || A.k !== stem || A.d !== today() || !A.f || !A.g) A = { k: stem, d: today(), f: {}, g: {} };
  }
  function attSave(key, v) {
    if (!(key in A.f)) A.f[key] = v;
    if (v === "good") A.g[key] = 1;
    try { sessionStorage.setItem(ATT, JSON.stringify(A)); } catch (e) {}
  }

  var M = null;   // mission state for this page
  var SOLO = null;   // lessons without missions: {n: questions attempted, good: right first time}
  function missionsInit(stem, screens) {
    var plan = missionPlan(screens);
    attInit(stem);
    if (!plan) {
      SOLO = { n: 0, good: 0 };
      var keys = watchAnswers(screens, function (key, idx, v) { attSave(key, v); soloCount(); }, function () {});
      var soloCount = function () {
        SOLO.n = SOLO.good = 0;
        Object.keys(keys).forEach(function (k) { if (k in A.f) { SOLO.n++; if (A.f[k] === "good") SOLO.good++; } });
      };
      soloCount();
      return;
    }
    M = { plan: plan, first: A.f, got: A.g, keys: {}, restored: {}, fin: {}, done: {}, results: [], stem: stem, screens: screens };
    function segOf(idx) {
      for (var i = 0; i < plan.segs.length; i++) if (idx >= plan.segs[i].from && idx <= plan.segs[i].to) return plan.segs[i];
      return (idx >= plan.tail.from && idx <= plan.tail.to) ? plan.tail : null;
    }
    M.keys = watchAnswers(screens, function (key, idx, v) {
      attSave(key, v);
      var seg = segOf(idx);
      if (!seg || seg === plan.tail) {
        if (seg && M.fin.end) payMission(seg);          // a skipped final question, answered after the end screen
        return;
      }
      // the check itself, or a skipped question answered after the check
      if ((seg.key === key && v === "good") || M.got[seg.key] || M.restored[seg.key]) payMission(seg);
    }, function (key) { M.restored[key] = true; });
  }
  /* Where a mission stands: n questions answered today, good of them right first
     time, and the keys not attempted yet, in screen order. */
  function tally(seg) {
    var t = { n: 0, good: 0, left: [] };
    Object.keys(M.keys).forEach(function (k) {
      var i = M.keys[k];
      if (i < seg.from || i > seg.to) return;
      if (k in M.first) { t.n++; if (M.first[k] === "good") t.good++; }
      else if (!M.restored[k]) t.left.push(k);
    });
    t.left.sort(function (x, y) { return M.keys[x] - M.keys[y]; });
    return t;
  }
  function paidToday(seg) { return coinsStore().aw[M.stem + "#" + seg.id] === today(); }
  /* Called when a Mission check is answered (and again for each skipped question
     answered later), and for the tail when the lesson ends. The mission counts as
     finished with its check; its coins wait until every question was attempted. */
  function payMission(seg) {
    if (!M || M.done[seg.id]) return null;
    var t = tally(seg);
    if (!t.n) {                               // nothing answered here today
      if (seg.id === "end") M.fin.end = true;
      return null;
    }
    var pct = Math.round(100 * t.good / t.n), firstTime = !M.fin[seg.id];
    M.fin[seg.id] = true;
    if (firstTime && seg.id !== "end") missionFinished(seg, pct, M.first[seg.key] === "good");   // 7. record + "Mission: completed"
    if (t.left.length && !paidToday(seg)) {
      var wait = { state: "wait", coins: 0, left: t.left.length, key: t.left[0], label: seg.label };
      if (firstTime) track("Lesson coins: mission", { state: "wait" });
      if (seg.id !== "end") {
        if (firstTime) pop(seg.label + " complete", wait);
        try { missionStrip(seg, wait); } catch (e) {}
      }
      return Promise.resolve(wait);
    }
    M.done[seg.id] = true;
    var p = grant(M.stem + "#" + seg.id, pct).then(function (r) {
      r.label = seg.label;
      track("Lesson coins: mission", { state: r.state });
      pop(seg.label + (seg.id === "end" ? " done" : " complete"), r);
      if (seg.id !== "end") { try { missionStrip(seg, r); } catch (e) {} }   // 7b. what next after this mission
      return r;
    });
    M.results.push(p);
    return p;
  }
  function goToQuestion(key) {
    if (M && M.keys[key] != null && typeof window.show === "function") { try { window.show(M.keys[key]); } catch (e) {} }
  }

  /* ---------- 7. missions as the unit: model, #mN navigation, welcome map ---------- */
  var MS = null;   // {list:[…], stem, screens, seen:{}, via:null, ready:bool}

  /* Visible words in a screen: text nodes outside <svg>, <script>, <style>. */
  function wordsIn(scr) {
    var n = 0;
    try {
      var w = document.createTreeWalker(scr, NodeFilter.SHOW_TEXT, {
        acceptNode: function (t) {
          var p = t.parentNode;
          while (p && p !== scr) {
            var tag = p.nodeName.toLowerCase();
            if (tag === "svg" || tag === "script" || tag === "style") return NodeFilter.FILTER_REJECT;
            p = p.parentNode;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      while (w.nextNode()) { var s = w.currentNode.nodeValue.trim(); if (s) n += s.split(/\s+/).length; }
    } catch (e) { n = (scr.textContent || "").trim().split(/\s+/).length; }
    return n;
  }
  function questionsIn(scr) {
    var n = 0;
    [].forEach.call(scr.querySelectorAll("[data-q],[data-num],[data-t]"), function (q) {
      if (q.closest && q.closest(".ks3-guess")) return;
      n++;
    });
    return n;
  }
  function minutesFor(words, qs) { return Math.max(5, 5 * Math.round((words / 130 + qs * 0.75) / 5)); }
  function minsText(m) { return (m.measured ? "" : "~") + m.minutes + " min"; }   // "~" = formula, no "~" = measured

  /* One list for the page, from the coin segments (so every mission lesson has
     it, with or without data-start markers on the screens). */
  function buildMissions(plan, screens) {
    var list = [], map = document.querySelector(".ks3-missions");
    plan.segs.forEach(function (seg, k) {
      var n = parseInt(String(seg.id).replace(/^m/, ""), 10) || (k + 1);
      var li = map ? map.querySelector('li[data-mission="' + seg.id + '"]') : null;
      var mn = li ? li.querySelector(".ks3-mn") : null;
      var start = -1;
      for (var i = 0; i < screens.length; i++) if (screens[i].getAttribute("data-start") === seg.id) { start = i; break; }
      if (start < 0) start = seg.from;
      var words = 0, qs = 0;
      for (var j = start; j <= seg.to && j < screens.length; j++) { words += wordsIn(screens[j]); qs += questionsIn(screens[j]); }
      var q = li ? (li.textContent || "").replace(mn ? mn.textContent : "", "").replace(/\s+/g, " ").trim() : "";
      list.push({ n: n, id: seg.id, label: mn ? mn.textContent.trim() : "Mission " + n, dm: li && li.dataset.dm ? li.dataset.dm : String(n),
        question: q, start: start, check: seg.to, words: words, questions: qs, minutes: minutesFor(words, qs), li: li });
    });
    var tw = 0, tq = 0;
    for (var t = plan.tail.from; t <= plan.tail.to && t < screens.length; t++) { tw += wordsIn(screens[t]); tq += questionsIn(screens[t]); }
    var total = 0; list.forEach(function (m) { total += m.minutes; });
    if (tw > 40 || tq) total += Math.max(0, 5 * Math.round((tw / 130 + tq * 0.75) / 5));
    return { list: list, total: total };
  }

  function activeIndex() {
    if (!MS) return 0;
    for (var i = 0; i < MS.screens.length; i++) if (MS.screens[i].classList.contains("active")) return i;
    return 0;
  }
  function missionByN(n) { if (!MS) return null; for (var i = 0; i < MS.list.length; i++) if (MS.list[i].n === n) return MS.list[i]; return null; }
  function missionAt(idx) { if (!MS) return null; for (var i = 0; i < MS.list.length; i++) if (MS.list[i].start === idx) return MS.list[i]; return null; }
  function hashMission() { var h = /^#m(\d+)$/.exec(location.hash || ""); return h ? missionByN(parseInt(h[1], 10)) : null; }

  function emit(type, m, extra) {
    var d = { type: type, mission: m.n, of: MS.list.length, label: m.label };
    if (extra) for (var k in extra) d[k] = extra[k];
    // lesson-next.js may load after this file (both scripts are inserted dynamically): queue until it listens
    if (!window.__aismMissionL) { (window.__aismMissionQ = window.__aismMissionQ || []).push(d); return; }
    try { window.dispatchEvent(new CustomEvent("aism-mission", { detail: d })); } catch (e) {}
  }

  /* Progress record for this lesson (created on first mission start, before
     the lesson is finished; onComplete keeps these fields). */
  function missionRec(stem, fn) {
    var p = prog(), rec = p.l[stem];
    if (!rec) rec = p.l[stem] = { d: today(), t: lessonTitle() };
    fn(rec);
    rec.mn = MS.list.length;
    wr(LSK, p);
  }
  function missionStarted(m, via) {
    if (!MS || MS.seen[m.id]) return;
    MS.seen[m.id] = true;
    missionRec(MS.stem, function (rec) { rec.mr = Math.max(rec.mr || 0, m.n); });
    emit("started", m, { via: via || "next" });
  }
  function missionFinished(seg, pct, firstTry) {
    if (!MS) return;
    var m = null;
    for (var i = 0; i < MS.list.length; i++) if (MS.list[i].id === seg.id) m = MS.list[i];
    if (!m) return;
    missionRec(MS.stem, function (rec) { rec.mm = rec.mm || {}; if (!rec.mm[m.id]) rec.mm[m.id] = today(); });
    if (m.li) {
      m.li.classList.add("lp-done", "done");
      var a = m.li.querySelector(".lp-open");
      if (a) { a.textContent = "Open again"; a.setAttribute("aria-label", "Open " + m.label + " again (finished)"); }
    }
    var mins = clockMinutes(m.id);
    emit("completed", m, { first_try: firstTry ? "yes" : "no", score: String(pct), mins: mins == null ? "" : String(mins) });
  }

  /* Jump to a mission's first screen through the lesson's own show() so gating,
     the rail and the coins stay in step. From the welcome screen of a lesson
     that saved a place (the newest engine: restore/lsGet globals), restore the
     saved answers first, as that engine's own "Continue" does. */
  function openMission(m, via) {
    if (!MS || typeof window.show !== "function") return;
    var cur = activeIndex();
    if (cur === 0 && typeof window.restore === "function" && typeof window.lsGet === "function") {
      try {
        var st = window.lsGet();
        if (st && st.v === 1 && st.n === MS.screens.length) window.restore(st);
      } catch (e) {}
      var box = document.getElementById("resume"); if (box) box.hidden = true;
    }
    MS.via = via;
    if (cur === m.start) { afterShow(m.start); return; }
    try { window.show(m.start); } catch (e) {}
  }
  function setHash(h) {
    try {
      var u = location.pathname + location.search + (h ? "#" + h : "");
      if (location.hash !== (h ? "#" + h : "")) history.replaceState(history.state, "", u);
    } catch (e) {}
  }
  function missionContaining(idx) {
    if (!MS) return null;
    for (var i = 0; i < MS.list.length; i++) if (idx >= MS.list[i].start && idx <= MS.list[i].check) return MS.list[i];
    return null;
  }
  function afterShow(i) {
    if (!MS) return;
    // a mission's first screen; or, straight from the welcome screen (resume / engine jump), the mission around i
    var m = missionAt(i) || (MS.prev === 0 && i > 0 ? missionContaining(i) : null);
    if (m) {
      var via = MS.via || (MS.prev === 0 ? "start" : "next"); MS.via = null; MS.lastVia = via;
      setHash("m" + m.n);
      missionStarted(m, via);
    } else if (i === 0) setHash("");
    MS.prev = i;
    var now = missionContaining(i);
    if (now && (!MS.clock || MS.clock.id !== now.id)) startClock(now);   // 8b. time this mission
    else if (!now && MS.clock) stopClock();
    segBarUpdate(i);                                                     // 8a. segmented bar
  }

  /* 8b. Active minutes per mission, for the measured estimates (tools/
     measure-mission-minutes.py): time between interactions, counting a gap only
     when it is under 2 minutes and the page is visible, so a tab left open does
     not count. Reported as "mins" on "Mission: completed". */
  function startClock(m) { MS.clock = { id: m.id, acc: 0, last: Date.now(), on: !document.hidden }; }
  function stopClock() { MS.clock = null; }
  function clockTick() {
    var c = MS && MS.clock; if (!c) return;
    var now = Date.now(), gap = now - c.last;
    if (c.on && gap > 0 && gap < 120000) c.acc += gap;
    c.last = now;
  }
  function clockMinutes(id) {
    var c = MS && MS.clock; if (!c || c.id !== id) return null;
    clockTick();
    return Math.min(90, Math.max(1, Math.round(c.acc / 60000)));
  }
  function clockInit() {
    ["click", "keydown", "pointerdown", "scroll", "touchstart"].forEach(function (ev) {
      document.addEventListener(ev, clockTick, { capture: true, passive: true });
    });
    document.addEventListener("visibilitychange", function () {
      var c = MS && MS.clock; if (!c) return;
      if (document.hidden) { clockTick(); c.on = false; } else { c.last = Date.now(); c.on = true; }
    });
  }

  /* 8a. The top-bar progress bar as one segment per mission (plus a thin tail):
     earlier missions full, the current one filling screen by screen. The
     engine still drives its own #bar fill underneath; this overlays it. */
  function segBarInit() {
    var bar = document.querySelector(".topbar .bar");
    if (!bar || !MS || MS.list.length < 2 || bar.querySelector(".lp-segs")) return;
    missionsCss();
    var segs = document.createElement("div");
    segs.className = "lp-segs";
    segs.setAttribute("aria-hidden", "true");
    var tailFrom = MS.list[MS.list.length - 1].check + 1, finIdx = MS.screens.length - 1;
    var hasTail = finIdx - tailFrom > 0;
    MS.list.forEach(function (m) {
      var s = document.createElement("span"); s.className = "lp-seg"; s.dataset.m = m.id;
      s.innerHTML = "<i></i>"; segs.appendChild(s);
    });
    if (hasTail) { var t = document.createElement("span"); t.className = "lp-seg tail"; t.dataset.m = "end"; t.innerHTML = "<i></i>"; segs.appendChild(t); }
    bar.style.position = "relative";
    bar.classList.add("lp-hasbar");             // the segments get a full-width row of their own (the engine lets the bar shrink to nothing)
    var tb = bar.closest(".topbar"); if (tb) tb.classList.add("lp-segbar");
    bar.appendChild(segs);
    MS.segs = { el: segs, tailFrom: tailFrom, finIdx: finIdx };
    var sc = document.querySelector(".topbar .score");
    if (sc) {
      var lab = document.createElement("span"); lab.className = "lp-mlab"; lab.id = "lp-mlab";
      sc.parentNode.insertBefore(lab, sc);
      MS.segs.lab = lab;
    }
    segBarUpdate(activeIndex());
  }
  function segBarUpdate(i) {
    var S = MS && MS.segs; if (!S) return;
    var cur = null;
    MS.list.forEach(function (m) {
      var el = S.el.querySelector('.lp-seg[data-m="' + m.id + '"]'); if (!el) return;
      var f;
      if (i > m.check) f = 1;
      else if (i >= m.start) { f = (i - m.start + 1) / (m.check - m.start + 1); cur = m; }
      else f = 0;
      el.firstChild.style.width = Math.round(f * 100) + "%";
      el.classList.toggle("done", f >= 1);
    });
    var tail = S.el.querySelector('.lp-seg[data-m="end"]');
    if (tail) {
      var tf = i >= S.finIdx ? 1 : i >= S.tailFrom ? (i - S.tailFrom + 1) / (S.finIdx - S.tailFrom + 1) : 0;
      tail.firstChild.style.width = Math.round(tf * 100) + "%";
      tail.classList.toggle("done", tf >= 1);
    }
    if (S.lab) S.lab.textContent = cur ? "Mission " + cur.n + " of " + MS.list.length : (i >= S.tailFrom && i > 0 ? "Final questions" : "");
  }

  /* 8c. Measured minutes (from the course JSON, see lesson-next.js) replace the
     formula on the welcome chips, the total, the rail and the strip. Shown
     without the "~". */
  function useMinutes(rows) {
    if (!MS || !rows || !rows.length) return;
    var changed = false;
    rows.forEach(function (r, k) {
      if (!r || r.length < 5 || !r[4]) return;                       // 5th field 1 = measured
      var n = r[3] || k + 1, m = missionByN(n), mins = parseInt(r[2], 10);
      if (!m || !mins) return;
      m.minutes = mins; m.measured = true; changed = true;
      if (m.li) { var chip = m.li.querySelector(".lp-min"); if (chip) chip.textContent = mins + " min"; }
    });
    if (!changed) return;
    var total = MS.tailMinutes || 0; MS.list.forEach(function (m) { total += m.minutes; });
    MS.total = total;
    var tot = document.querySelector(".lp-total");
    if (tot) tot.textContent = MS.list.length + " missions · about " + total + " min";
    try { if (window.AismRail && window.AismRail.setMinutes) window.AismRail.setMinutes(MS.list); } catch (e) {}
  }

  /* Welcome map: "N missions · about M min", a minutes chip + Open link per
     mission, ticks for missions already finished on this device. */
  function missionsCss() {
    if (document.getElementById("lp-mstyle")) return;
    var s = document.createElement("style");
    s.id = "lp-mstyle";
    s.textContent =
      ".lp-total{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.95rem;color:#6b6580;margin:0 0 8px}" +
      ".lp-mmeta{display:inline-flex;align-items:center;gap:8px;margin-left:8px;vertical-align:middle;white-space:nowrap}" +
      ".lp-min{font-family:'Nunito',sans-serif;font-weight:700;font-size:.78rem;color:#6b6580;background:#f3eee4;border-radius:999px;padding:2px 8px}" +
      ".lp-open{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.85rem;color:#0a6b5e;border:2px solid #0a6b5e;border-radius:999px;padding:2px 10px;text-decoration:none;line-height:1.3}" +
      ".lp-open:hover{background:#0a6b5e;color:#fff}" +
      ".lp-open:focus-visible{outline:3px solid #0a6b5e;outline-offset:2px}" +
      ".ks3-missions li.lp-done .lp-open{color:#6b6580;border-color:#b9b3c9}" +
      ".ks3-missions li.lp-done .lp-open:hover{background:#b9b3c9;color:#fff}" +
      ":root[data-theme=\"dark\"] .lp-min{background:#2a2740;color:#c9c3d9}" +
      ":root[data-theme=\"dark\"] .lp-total{color:#c9c3d9}" +
      /* mission-complete strip (7b) */
      ".lp-mstrip{margin:14px 0 4px;padding:14px 16px;border:3px solid #2c2840;border-radius:18px;background:#eefaf7;" +
        "font-family:'Nunito',sans-serif;font-size:1rem;line-height:1.45;box-shadow:0 5px 0 rgba(44,40,64,.10);animation:pop .4s cubic-bezier(.34,1.56,.64,1)}" +
      ".lp-mstrip .lp-mshead{display:block;font-family:'Fredoka',sans-serif;font-weight:600;font-size:1.05rem;color:#2c2840}" +
      ".lp-mstrip .lp-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}" +
      ".lp-mstrip button{font-family:'Fredoka',sans-serif;font-weight:600;font-size:1rem;border:3px solid #2c2840;border-radius:14px;padding:9px 14px;" +
        "cursor:pointer;background:#0a6b5e;color:#fff;box-shadow:0 4px 0 rgba(44,40,64,.18);text-align:left;line-height:1.25;max-width:100%}" +
      ".lp-mstrip button small{display:block;font-family:'Nunito',sans-serif;font-weight:700;font-size:.78rem;letter-spacing:.3px;text-transform:uppercase;opacity:.85;margin-bottom:2px}" +
      ".lp-mstrip button.ghost{background:#fff;color:#2c2840;display:inline-flex;align-items:center;gap:4px}" +
      ".lp-mstrip button:focus-visible{outline:3px solid #0a6b5e;outline-offset:2px}" +
      ".lp-mstrip.lp-note{text-align:left;max-width:none}" +
      ":root[data-theme=\"dark\"] .lp-mstrip{background:#1f4a35;color:#f3eee4}" +
      ":root[data-theme=\"dark\"] .lp-mstrip .lp-mshead{color:#f3eee4}" +
      "@media (max-width:520px){.lp-mstrip .lp-btns{flex-direction:column}.lp-mstrip button{width:100%}}" +
      /* segmented top bar (8a) */
      ".topbar.lp-segbar{flex-wrap:wrap;row-gap:8px}" +
      ".topbar.lp-segbar .bar.lp-hasbar{order:99;flex:1 1 100%;min-width:0;height:14px}" +
      ".topbar.lp-segbar .logo{flex:1 1 160px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}" +
      ".topbar.lp-segbar .logo .spark{margin-right:6px}" +
      ".lp-segs{position:absolute;inset:0;display:flex;gap:3px;padding:0 2px;box-sizing:border-box;background:#f0e7da;border-radius:inherit}" +
      ".lp-seg{flex:1;position:relative;background:#e4dacb;border-radius:6px;overflow:hidden;margin:2px 0}" +
      ".lp-seg.tail{flex:0 0 10%}" +
      ".lp-seg i{display:block;height:100%;width:0;background:#2b6cb0;border-radius:6px;transition:width .3s}" +
      ".lp-seg.done i{background:#0a6b5e}" +
      ":root[data-theme=\"dark\"] .lp-segs{background:#3a3658}:root[data-theme=\"dark\"] .lp-seg{background:#2a2740}" +
      ".lp-mlab{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.9rem;color:#6b6580;white-space:nowrap}" +
      ".lp-mlab:empty{display:none}" +
      "@media (max-width:1199px){.lp-mlab{display:none}}";   /* under 1200px the row is full; the rail head and the welcome map carry the count */
    document.head.appendChild(s);
  }
  function decorateWelcome(stem) {
    var map = document.querySelector(".ks3-missions");
    if (!map || map.querySelector(".lp-open")) return;
    missionsCss();
    var rec = prog().l[stem] || {}, mm = rec.mm || {};
    var tot = document.createElement("p");
    tot.className = "lp-total";
    tot.textContent = MS.list.length + " missions · about " + MS.total + " min";
    map.parentNode.insertBefore(tot, map);
    MS.list.forEach(function (m) {
      if (!m.li) return;
      var meta = document.createElement("span");
      meta.className = "lp-mmeta";
      meta.innerHTML = '<span class="lp-min">' + minsText(m) + '</span><a class="lp-open" href="#m' + m.n + '">Open</a>';
      var a = meta.querySelector(".lp-open");
      a.setAttribute("aria-label", "Open " + m.label);
      a.addEventListener("click", function (e) {
        e.stopPropagation();                      // the newest engine's own li jump would otherwise run too
        if (location.hash === "#m" + m.n) { e.preventDefault(); openMission(m, "open"); }   // same hash: no hashchange
        else MS.via = "open";                     // hashchange follows and opens it
      });
      m.li.appendChild(meta);
      if (mm[m.id]) {
        m.li.classList.add("lp-done", "done");    // "done" is the map's own ticked-checkbox style (ks3-hooks.css)
        a.textContent = "Open again";
        a.setAttribute("aria-label", "Open " + m.label + " again (finished)");
      }
    });
  }

  /* 7b. Mission-complete strip, under the Mission check once it is answered:
       ✅ Mission 3 complete · +9 coins (unsaved)
       [Next: Mission 4 — "…" ~8 min]  [Save coins]  [Done for now]
     "Save coins" is the end screen's inline sign-up (signed out, coins unsaved);
     "Done for now" returns to the welcome map with the mission ticked, so leaving
     is a completion, not a dropout. Once per mission per page load; never blocks
     Next. Events: "Mission next: continue | save | leave" {mission, of}. */
  function missionStrip(seg, r) {
    if (!MS) return;
    var m = null, k;
    for (k = 0; k < MS.list.length; k++) if (MS.list[k].id === seg.id) m = MS.list[k];
    var old = document.getElementById("lp-mstrip-" + (m ? m.id : ""));
    if (!m || (old && old.getAttribute("data-wait") !== "1")) return;   // once per mission; a waiting strip is brought up to date
    if (old) old.remove();
    var scr = MS.screens[m.check]; if (!scr) return;
    var fb = seg.key ? document.getElementById("fb-" + seg.key) : null;
    var nextM = null;
    for (k = 0; k < MS.list.length; k++) if (MS.list[k].n > m.n && (!nextM || MS.list[k].n < nextM.n)) nextM = MS.list[k];
    var coins;
    if (r.state === "banked" || r.state === "saved") coins = "+" + r.coins + " coins saved";
    else if (r.state === "unsaved") coins = "+" + r.coins + " coins to save";
    else if (r.state === "held") coins = "+" + r.coins + " coins kept on this device";
    else if (r.state === "cap") coins = "daily coin limit reached";
    else if (r.state === "wait") coins = "answer " + plural(r.left, "skipped question") + " to win its coins";
    else coins = "coins already won today";
    var canSave = !signedIn() && pendingTotal() > 0;
    css(); missionsCss();
    var d = document.createElement("div");
    d.className = "lp-mstrip"; d.id = "lp-mstrip-" + m.id;
    d.setAttribute("role", "status");
    if (r.state === "wait") d.setAttribute("data-wait", "1");
    d.innerHTML =
      '<span class="lp-mshead">✅ ' + esc(m.label) + " complete · " + esc(coins) + "</span>" +
      (SET_M === m.n ? '<small style="display:block;margin:2px 0 8px"><b>That is the task your teacher set.</b></small>' : "") +
      '<div class="lp-btns">' +
        (nextM
          ? '<button type="button" data-ms="continue"><small>Next: ' + esc(nextM.label) + " · " + minsText(nextM) + "</small>" + esc(nextM.question || "") + " ➡</button>"
          : '<button type="button" data-ms="continue"><small>Last mission done</small>Finish the lesson ➡</button>') +
        (r.state === "wait" ? '<button type="button" class="ghost" data-ms="skipped">Go to the skipped question</button>' : "") +
        (canSave ? '<button type="button" class="ghost" data-ms="save"><span class="lp-coin" aria-hidden="true"></span>Save coins</button>' : "") +
        '<button type="button" class="ghost" data-ms="leave">Done for now</button>' +
      "</div>" +
      (canSave ? '<small style="display:block;margin-top:8px;opacity:.8">Your place is saved on this device. Coins need a free account.</small>' : "");
    // under the explanation that follows the check (#rv-<key> in the newest engine), else under the feedback line
    var rv = seg.key ? document.getElementById("rv-" + seg.key) : null;
    var after = (rv && rv.parentNode) ? rv : fb;
    if (after && after.parentNode) after.parentNode.insertBefore(d, after.nextSibling); else scr.appendChild(d);
    d.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-ms]") : null;
      if (!b) return;
      var what = b.getAttribute("data-ms");
      emit("next", m, { what: what });              // lesson-next.js: "Mission next: <what>" with the course props
      if (what === "skipped") goToQuestion(r.key);
      else if (what === "continue") {
        if (nextM) { MS.via = "strip"; if (location.hash === "#m" + nextM.n) openMission(nextM, "strip"); else location.hash = "#m" + nextM.n; }
        else if (typeof window.show === "function") { try { window.show(m.check + 1); } catch (x) {} }
      } else if (what === "leave") {
        if (typeof window.show === "function") { try { window.show(0); } catch (x) {} }
        var map = document.querySelector(".ks3-missions");
        if (map && map.scrollIntoView) setTimeout(function () { map.scrollIntoView({ behavior: "smooth", block: "center" }); }, 350);
      } else if (what === "save") {
        var pend = pendingTotal();
        d.innerHTML = '<span class="lp-mshead">✅ ' + esc(m.label) + " complete · <b>" + pend + "</b> coin" + (pend === 1 ? "" : "s") +
          " on this device. Save them to collect elements in the Element Shop: pick a username and password, no email needed.</span>" + saveForm(pend);
        d.classList.add("lp-note");
        wireSave(d);                            // "I have an account"
        wireInline(d, "mission end");           // sign-up form; registration carries source "mission end"
      }
    });
    if (scr.classList.contains("active")) { try { d.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {} }
  }

  function missionsNavInit(stem, screens) {
    if (!M || !M.plan || !M.plan.segs.length) return;
    var b = buildMissions(M.plan, screens);
    if (!b.list.length) return;
    var cur0 = 0;
    for (var c = 0; c < screens.length; c++) if (screens[c].classList.contains("active")) { cur0 = c; break; }
    var sumM = 0; b.list.forEach(function (m) { sumM += m.minutes; });
    MS = { list: b.list, total: b.total, tailMinutes: b.total - sumM, stem: stem, screens: screens, seen: {}, via: null, lastVia: null, prev: cur0 };
    // anchors: each mission's first screen is #mN
    MS.list.forEach(function (m) {
      var scr = screens[m.start];
      if (scr && !scr.id && !document.getElementById("m" + m.n)) scr.id = "m" + m.n;
    });
    decorateWelcome(stem);
    try { if (window.AismRail) window.AismRail.setMissions(window.AismProgress.missions()); } catch (e) {}   // rail headers (lesson-nav.js)
    clockInit();
    try { segBarInit(); } catch (e) {}
    try { if (window.__aismMinutes) useMinutes(window.__aismMinutes); } catch (e) {}   // lesson-next.js fetched the course JSON first
    // follow every navigation (Next/Back, rail, engine jumps)
    if (typeof window.show === "function") {
      var _s = window.show;
      window.show = function (i) { var r = _s.apply(this, arguments); afterShow(i); return r; };
    }
    // the newest engine's "Continue" button: count it as a resume
    var go = document.getElementById("resumeGo");
    if (go) go.addEventListener("click", function () { MS.via = "resume"; }, true);
    // #mN in the address bar: at load (the newest engine may already have opened it) and on change
    function follow(via) {
      var m = hashMission();
      if (!m) return;
      if (activeIndex() === m.start) { MS.via = via; afterShow(m.start); }
      else openMission(m, via);
    }
    window.addEventListener("hashchange", function () { follow(MS.via || "hash"); });
    follow("hash");
    // a mission already open with no hash (engine resume before this file ran)
    var cur = activeIndex();
    if (cur > 0 && !hashMission()) { var m0 = missionContaining(cur); if (m0) { MS.via = "resume"; MS.prev = 0; afterShow(cur); } }
  }

  /* ---------- 3. what coins are for ---------- */
  function elementLine() {
    var w = cachedWallet();
    if (w && typeof w.coins === "number") {
      var own = {};
      (w.owned || []).forEach(function (o) { if (o.series === "periodic-table") own[o.item] = 1; });
      var n = 0;
      for (var i = 1; i <= ELEMENTS.length; i++) if (!own[String(i)]) { n = i; break; }
      if (!n) return '<span class="lp-el">You\'ve collected every element. Legendary! <a href="' + esc(SHOP) + '">Your collection →</a></span>';
      var name = ELEMENTS[n - 1];
      return '<span class="lp-el">' + (w.coins >= n
        ? "You can buy <b>" + esc(name) + "</b> now (" + plural(n, "coin") + "). "
        : "<b>" + plural(n - w.coins, "more coin") + "</b> for <b>" + esc(name) + "</b>. ") +
        '<a href="' + esc(SHOP) + '">Element Shop →</a></span>';
    }
    return '<span class="lp-el">Coins buy elements for your collection. <b>Helium</b> costs 2. <a href="' + esc(SHOP) + '">See the elements →</a></span>';
  }

  /* ---------- lesson completion ---------- */
  function lessonTitle() {
    var t = (document.title || "").split(" — ")[0].split(" | ")[0].trim();
    if (!t) { var h = document.querySelector(".screen h1"); t = h ? h.textContent.trim() : "this lesson"; }
    return t;
  }

  function onComplete(fin, stem) {
    var day = today(), title = lessonTitle(), g = groupOf(stem);
    var sc = parseFloat((document.getElementById("finalScore") || {}).textContent) || 0;
    var mx = parseFloat((document.getElementById("finalMax") || {}).textContent) || 0;
    var pct = mx > 0 ? Math.max(0, Math.min(100, Math.round(sc / mx * 100))) : 100;
    var starsTxt = (document.getElementById("finalStars") || {}).textContent || "";
    var stars = (starsTxt.match(/⭐/g) || []).length;

    var p = prog(), prev = p.l[stem], prevDone = finished(prev);
    var earlierDay = false, sameCourse = 0;
    Object.keys(p.l).forEach(function (k) {
      if (k === stem) return;
      if (p.l[k].d < day || p.l[k].f < day) earlierDay = true;
      if (g && groupOf(k) === g && finished(p.l[k])) sameCourse++;
    });
    if (prev && (prev.f < day || prev.d < day)) earlierDay = true;
    var rec = { b: Math.max(prevDone ? prev.b : 0, pct), s: Math.max(prevDone ? prev.s : 0, stars), f: prevDone ? prev.f : day, d: day, t: title };
    if (prev && prev.mm) rec.mm = prev.mm;          // keep mission progress (see 7.)
    if (prev && prev.mr) rec.mr = prev.mr;
    if (prev && prev.mn) rec.mn = prev.mn;
    p.l[stem] = rec;
    p.last = { k: stem, u: location.pathname, t: title, day: day, done: true, nx: (p.last && p.last.k === stem && p.last.nx) || null };
    wr(LSK, p);
    if (!prevDone && sameCourse >= 1 && g) track("Mini-lesson: 2nd+ in course", { course: g });
    if (earlierDay) track("Mini-lesson: returning");

    var fs = document.getElementById("finalScore");
    var mount = fs && fs.closest ? fs.closest("p") : null;
    var note = document.createElement("div");
    note.className = "lp-note";
    note.innerHTML = '<span class="lp-big"><span class="lp-coin"></span>Adding up your coins…</span>';
    css();
    if (mount && mount.parentNode) mount.parentNode.insertBefore(note, mount.nextSibling); else fin.appendChild(note);

    var results;
    if (M) {
      payMission(M.plan.tail);                // questions after the last Mission check
      results = M.results.slice();
      M.plan.segs.concat([M.plan.tail]).forEach(function (seg) {   // coins still waiting on skipped questions
        if (M.done[seg.id] || paidToday(seg)) return;
        var t = tally(seg);
        if (t.left.length) results.push(Promise.resolve({ state: "wait", coins: 0, left: t.left.length, key: t.left[0] }));
      });
    } else if (SOLO && !SOLO.n) {
      results = [Promise.resolve({ state: "none", coins: 0 })];      // skipped to the end: no question attempted
    } else {
      results = [grant(stem, mx > 0 || !SOLO ? pct : Math.round(100 * SOLO.good / SOLO.n))];
    }
    Promise.all(results).then(function (rs) { render(note, rs); }, function () { render(note, []); });
  }

  function render(note, rs) {
    var tot = 0, banked = 0, unsaved = 0, held = 0, cap = false, already = 0, rem = null, skipped = 0, skipKey = null, none = false;
    rs.forEach(function (r) {
      if (!r) return;
      if (r.state === "banked") { banked += r.coins; rem = r.rem; }
      else if (r.state === "unsaved") unsaved += r.coins;
      else if (r.state === "held") held += r.coins;
      else if (r.state === "cap") cap = true;
      else if (r.state === "already") already++;
      else if (r.state === "wait") { skipped += r.left; if (!skipKey) skipKey = r.key; }
      else if (r.state === "none") none = true;
    });
    tot = banked + unsaved + held;
    var mission = !!M;
    var html;
    if (unsaved > 0 || (!signedIn() && pendingTotal() > 0)) {
      var pend = pendingTotal();
      html = '<span class="lp-big"><span class="lp-coin"></span>' +
        (unsaved > 0 ? "You earned <b>" + unsaved + "</b> coin" + (unsaved === 1 ? "" : "s") + (mission ? " in this lesson" : "") + "!" : "Your coins are waiting") + "</span>" +
        '<span class="lp-sub">You have <b>' + pend + "</b> coin" + (pend === 1 ? "" : "s") + " on this device. Save them to collect elements in the Element Shop: pick a username and password, no email needed.</span>" +
        saveForm(pend);
    } else if (held > 0) {
      html = '<span class="lp-big"><span class="lp-coin"></span>Couldn\'t reach the coin bank just now</span>' +
        '<span class="lp-sub">Your ' + held + " coins are kept on this device and will be saved next time you finish a lesson.</span>";
    } else if (banked > 0) {
      html = '<span class="lp-big"><span class="lp-coin"></span>You won <b>' + banked + "</b> coin" + (banked === 1 ? "" : "s") + (mission ? " in this lesson" : "") + "!</span>" +
        (cap ? '<span class="lp-sub">Then you hit today\'s 150-coin limit. Your coins reset tomorrow.</span>'
             : rem != null && rem <= 12 ? '<span class="lp-sub">' + rem + " left today</span>" : "");
    } else if (cap) {
      html = '<span class="lp-big"><span class="lp-coin"></span>Daily coin limit reached: <b>150/150</b></span><span class="lp-sub">Keep learning. Your coins reset tomorrow.</span>';
    } else if (already > 0) {
      html = '<span class="lp-big"><span class="lp-coin"></span>Coins for this lesson already earned today</span>' +
        '<span class="lp-sub">Finish a different lesson, or come back tomorrow.</span>';
    } else {
      html = '<span class="lp-big"><span class="lp-coin"></span>' + (skipped || none ? "No coins yet" : "Lesson complete!") + "</span>";
    }
    if (skipped) html += '<span class="lp-sub">There are more coins to win here: ' + plural(skipped, "question") + " not answered yet. Wrong answers are fine, just have a go.</span>" +
      '<div class="lp-btns"><button type="button" class="ghost" data-skip="1">Go to the first one</button></div>';
    else if (none) html += '<span class="lp-sub">Coins come from having a go at the questions. Wrong answers are fine.</span>';
    note.innerHTML = html + elementLine();
    var sk = note.querySelector("[data-skip]");
    if (sk) sk.addEventListener("click", function () { goToQuestion(skipKey); });
    chip();
    wireSave(note);
    wireInline(note);
    questCard(note);
  }

  /* ---------- 6. feedback-quest card under the coins ---------- */
  var FB_SNOOZE = "aism-fb-snooze";
  function questCard(note) {
    if (!signedIn() || document.querySelector(".lp-quest")) return;
    try { if (Date.now() < Number(localStorage.getItem(FB_SNOOZE) || 0)) return; } catch (e) {}
    loadAuth().then(function (auth) {
      if (!auth.feedbackStatus || (auth.feedbackDone && auth.feedbackDone())) return;
      return auth.feedbackStatus().then(function (st) {
        if (!st || !st.ok || st.claimed || !st.eligible || document.querySelector(".lp-quest")) return;
        var q = document.createElement("div");
        q.className = "lp-note lp-quest";
        q.innerHTML = '<span class="lp-big">Feedback quest: win <b>' + (st.coins || 30) + '</b> coins</span>' +
          '<span class="lp-sub">Tell us one thing that would make this site better for you. It takes a minute.</span>' +
          '<div class="lp-btns"><button type="button" data-q="go">Give feedback</button><button type="button" class="ghost" data-q="later">Not now</button></div>';
        note.parentNode.insertBefore(q, note.nextSibling);
        track("Feedback quest: card shown");
        q.addEventListener("click", function (e) {
          var b = e.target && e.target.closest ? e.target.closest("[data-q]") : null;
          if (!b) return;
          if (b.getAttribute("data-q") === "later") {
            try { localStorage.setItem(FB_SNOOZE, String(Date.now() + 7 * 86400000)); } catch (e2) {}
            track("Feedback quest: card dismissed"); q.remove(); return;
          }
          var off = auth.onChange(function () { if (auth.feedbackDone && auth.feedbackDone()) { off(); q.remove(); } });
          auth.openFeedback({ where: "lesson end" });
        });
      });
    }).catch(function () {});
  }

  /* ---------- inline sign-up in the end-screen note ---------- */
  function saveForm(pend) {
    return '<form class="lp-save" autocomplete="off" novalidate>' +
      '<label class="lp-f"><span>Username <small>(not your real name)</small></span><span class="lp-in">' +
        '<input name="u" type="text" maxlength="20" autocapitalize="off" spellcheck="false" placeholder="username">' +
        '<button type="button" class="lp-rr" title="Suggest another" aria-label="Suggest another username">↻</button></span></label>' +
      '<label class="lp-f"><span>Password</span><input name="p" type="password" placeholder="at least 8 characters" autocomplete="new-password"></label>' +
      '<div class="lp-err" role="alert"></div>' +
      '<div class="lp-btns"><button type="submit" class="lp-go">Save my ' + plural(pend, "coin") + '</button>' +
        '<button type="button" class="ghost" data-lp="login">I have an account</button></div>' +
      '<span class="lp-fine">Stored securely in the EU; deleted after 18 months unused. <a href="/privacy.html#student-data" target="_blank" rel="noopener">How we handle student data</a></span>' +
      "</form>";
  }
  var inlineShown = false;
  function wireInline(note, src) {
    src = src || "lesson end";
    var f = note.querySelector("form.lp-save");
    if (!f) return;
    var u = f.querySelector('[name="u"]'), p = f.querySelector('[name="p"]'), err = f.querySelector(".lp-err"), go = f.querySelector(".lp-go");
    if (!inlineShown) { inlineShown = true; track("Coin save form: shown"); }
    var started = false;
    p.addEventListener("input", function () { if (!started) { started = true; track("Coin save form: started"); } });
    var authP2 = loadAuth();
    authP2.then(function (auth) { if (!u.value && auth._genUsername) u.value = auth._genUsername(); }, function () {});
    f.querySelector(".lp-rr").addEventListener("click", function () {
      authP2.then(function (auth) { if (auth._genUsername) { u.value = auth._genUsername(); err.textContent = ""; } });
    });
    var label = go.textContent;
    function fail(code, text) { err.textContent = text; go.disabled = false; go.textContent = label; track("Coin save form: error", { error: code }); }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (go.disabled) return;
      err.textContent = "";
      track("Lesson coins: save pressed", { via: "inline" });
      go.disabled = true; go.textContent = "Saving…";
      authP2.then(function (auth) {
        var name = u.value.trim();
        if (!/^[A-Za-z0-9-]{3,20}$/.test(name)) return fail("username-invalid", auth._errText("username-invalid"));
        var pe = auth._passwordError(p.value);
        if (pe) return fail("password-client", pe);
        var ref = auth._storedRef ? auth._storedRef() : "";
        var attempt = function (code) {
          return auth.register(name, p.value, code || undefined).then(function (r) {
            // a stale friend code shouldn't block saving: drop it and try once more without
            if (!r.ok && code && /^ref-code-/.test(r.error || "")) { if (auth._clearRef) auth._clearRef(); return attempt(""); }
            return r;
          });
        };
        return attempt(ref).then(function (r) {
          if (!r.ok) return fail(String(r.error || "unknown"), auth._errText(r.error));
          track("Arcade signup: registered", { source: src, friendCode: r.referral ? "yes" : "no" });
          keyStep(note, auth, name, r.recoveryKey, src);
        });
      }, function () { fail("auth-load", "Couldn't reach the coin bank just now. Your coins are still on this device; try again in a minute."); })
        .catch(function () { fail("network", "Something went wrong. Your coins are still on this device; try again."); });
    });
  }
  function keyStep(note, auth, name, key, src) {
    note.innerHTML =
      '<span class="lp-big">You\'re in, <b>' + esc(name) + '</b>!</span>' +
      '<span class="lp-sub lp-sv"><span class="lp-coin"></span>Saving your coins…</span>' +
      '<div class="lp-key"><span>Your recovery key</span><code>' + esc(key) + '</code><button type="button" class="ghost" data-k="copy">Copy</button></div>' +
      '<span class="lp-sub">It\'s the only way back in if you forget your password (there\'s no email reset). Write it down or take a screenshot.</span>' +
      '<label class="lp-chk"><input type="checkbox"> I\'ve saved my recovery key</label>' +
      '<div class="lp-btns"><button type="button" data-k="done" disabled>Done</button></div>';
    var sv = note.querySelector(".lp-sv"), cb = note.querySelector(".lp-chk input"), done = note.querySelector('[data-k="done"]');
    claimPending(auth).then(function (r) {
      if (!r) { sv.innerHTML = "Your coins will be saved next time you finish a lesson."; return; }
      sv.innerHTML = '<span class="lp-coin"></span>Saved <b>' + r.saved + "</b> coin" + (r.saved === 1 ? "" : "s") + " to your account." +
        (r.left > 0 ? " " + r.left + " more will be saved on another day (up to 150 a day)." : "");
    });
    cb.addEventListener("change", function () { done.disabled = !cb.checked; });
    note.querySelector('[data-k="copy"]').addEventListener("click", function (e) {
      var b = e.currentTarget;
      try { navigator.clipboard.writeText(key).then(function () { b.textContent = "Copied ✓"; }, function () { b.textContent = "Select and copy it"; }); } catch (x) { b.textContent = "Select and copy it"; }
    });
    done.addEventListener("click", function () {
      track("Signup: key confirmed", { source: src || "lesson end" });
      var line = sv.innerHTML;
      note.innerHTML = '<span class="lp-big">Account saved</span><span class="lp-sub">' + line + "</span>" + elementLine();
    });
  }

  function wireSave(note) {
    note.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-lp]") : null;
      if (!b) return;
      var mode = b.getAttribute("data-lp");
      track("Lesson coins: save pressed");
      b.disabled = true;
      loadAuth().then(function (auth) {
        b.disabled = false;
        var off = auth.onChange(function (d) {
          if (!d || !d.loggedIn) return;
          off();
          note.innerHTML = '<span class="lp-big"><span class="lp-coin"></span>Saving your coins…</span>';
          claimPending(auth).then(function (r) {
            if (!r) { note.innerHTML = '<span class="lp-big">Signed in</span><span class="lp-sub">Your coins will be saved next time you finish a lesson.</span>' + elementLine(); return; }
            note.innerHTML = '<span class="lp-big"><span class="lp-coin"></span>Saved <b>' + r.saved + "</b> coin" + (r.saved === 1 ? "" : "s") + " to your account!</span>" +
              (r.left > 0 ? '<span class="lp-sub">' + r.left + " more will be saved on another day (you can bank up to 150 coins a day).</span>" : "") + elementLine();
          });
        });
        auth.open(mode, { source: "lesson" });
      }, function () {
        b.disabled = false;
        var s = note.querySelector(".lp-sub"); if (s) s.textContent = "Couldn't open sign-in just now. Your coins are still on this device.";
      });
    });
  }

  function lessonInit() {
    var file = decodeURIComponent(location.pathname.split("/").pop() || "");
    if (file.slice(-SUF.length) !== SUF) return;
    var fin = document.querySelector(".screen.final");
    if (!fin) return;
    var stem = file.slice(0, -SUF.length);
    var p = prog();
    if (!(p.last && p.last.k === stem)) {
      p.last = { k: stem, u: location.pathname, t: lessonTitle(), day: today(), done: false, nx: null };
      wr(LSK, p);
    }
    if (window.__aismNext) window.AismProgress.noteNext(window.__aismNext.u, window.__aismNext.t);
    var screens = [].slice.call(document.querySelectorAll(".screen"));
    try { missionsInit(stem, screens); } catch (e) { M = null; }
    try { missionsNavInit(stem, screens); } catch (e) { MS = null; }
    chip();
    var fired = false;
    function check() {
      if (fired || !fin.classList.contains("active")) return;
      fired = true;
      try { onComplete(fin, stem); } catch (e) {}
      setTimeout(function () { mark(fin); }, 400);
    }
    try { new MutationObserver(check).observe(fin, { attributes: true, attributeFilter: ["class"] }); } catch (e) {}
    check();
    // Signed in: load the account script for the chip's avatar and menu, and
    // bank any coins still unsaved on this device (e.g. signed up elsewhere).
    if (signedIn()) loadAuth().then(function (auth) { chip(); if (pendingTotal() > 0) return claimPending(auth); }).catch(function () {});
    window.addEventListener("aism-auth-change", function (e) {
      chip();
      var d = e && e.detail;
      if (d && d.loggedIn && pendingTotal() > 0 && AUTH) {
        claimPending(AUTH).then(function (r) { if (r && r.saved > 0) pop("Coins saved", { state: "saved", coins: r.saved }); });
      }
      if (d && !d.loggedIn) closeMenu();
    });
  }

  window.AismProgress = {
    all: function () { return prog().l; },
    get: function (stem) { return prog().l[stem] || null; },
    last: function () { return prog().last; },
    pendingCoins: function () { return pendingTotal(); },
    loadAuth: loadAuth,     // seasonal.js uses the same lazy loader
    mark: mark,
    // lesson-next.js reports the next lesson so the Continue strip can offer it
    noteNext: function (url, title) {
      try {
        var p = prog(), file = location.pathname.split("/").pop(), stem = file.slice(0, -SUF.length);
        if (!p.last || p.last.k !== stem) return;
        var a = document.createElement("a"); a.href = url;
        p.last.nx = { u: a.pathname, t: title }; wr(LSK, p);
      } catch (e) {}
    },
    // 7. missions as the unit
    missions: function () {                                   // [{n,id,label,dm,question,start,check,words,questions,minutes}]
      return MS ? MS.list.map(function (m) { var o = {}; for (var k in m) if (k !== "li") o[k] = m[k]; return o; }) : [];
    },
    missionTotalMinutes: function () { return MS ? MS.total : 0; },
    missionsDone: function () {                               // finished on this page load (not the tail)
      var n = 0; if (M) Object.keys(M.fin).forEach(function (k) { if (k !== "end") n++; }); return n;
    },
    takeVia: function () { var v = MS ? MS.lastVia : null; if (MS) MS.lastVia = null; return v; },   // how the welcome screen was left
    openMission: function (n, via) { var m = missionByN(n); if (m) openMission(m, via || "open"); return !!m; },
    useMinutes: useMinutes,                                   // lesson-next.js passes the course JSON's measured minutes
    _missionPlan: function () { return M ? M.plan : null; }   // for tests
  };

  function init() { try { lessonInit(); mark(document); strip(); } finally { window.__aismProgressDone = 1; } }   // lesson-welcome.js waits for this
  if (document.readyState !== "loading") init(); else document.addEventListener("DOMContentLoaded", init);
})();
