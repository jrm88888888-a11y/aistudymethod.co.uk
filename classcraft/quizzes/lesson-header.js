/* lesson-header.js — the site header on mini-lesson pages (5 Dec 2026).
   Mini-lessons used to have no site header: no Velvet Study name, no way to the rest of
   the site except the two course links in the back strip. This adds the same header as
   every other page (logo, Mini-lessons / Games / Velvet Revision / Teachers, with the
   hover menus from /nav-menu.js and the phone drawer from /script.js) to every lesson
   screen: welcome, missions and completion.
   Loaded by lesson-nav.js, so there are no per-lesson edits. A page that already has the
   site header (html.sl) is left alone.

   What is different from the header on general pages:
     - The "Log in" / account button is here as on every page (/site-account.js: the
       username and coin balance when signed in, with its menu). It and the lesson's own
       chip in the top bar (progress.js) read the same saved wallet and repaint on the
       same "aism-auth-change" event, so the two always show the same balance. Where
       this button is on show (wider than 1100px) the lesson's chip is hidden while it
       would only repeat it (signed in, or a plain "Log in"); it stays whenever there are
       unsaved coins to keep, and on narrower screens.
     - No "Aa" button here: the back strip already has it (site-prefs.js).
     - The Mini-lessons and Velvet Revision menus open on this lesson's own course
       (window.__nmCourse, read by nav-menu.js), with this lesson marked in the list.
     - The look comes from the CSS below, not style.css + site-lesson.css (lesson pages
       carry their own styles, and those files would clash with them). <html> gets the
       class "lh"; nav-menu.js treats html.lh like html.sl for its menu colours.
   Room for the header: .app gets a top margin equal to the header's height, and the
   Sections rail (lesson-nav.js) is moved down to clear it. The same rules are in
   /fonts/lesson-fonts.css (already in every lesson's <head>), so the space is there at
   first paint and nothing jumps when this file arrives; keep the two in step.
   Below 1200px the back strip also gets the 56px top margin that keeps it clear of the
   "Sections" pill (newer lessons already had it in their own styles; older ones did not,
   and the pill covered their course link).
   The "+N coins" pop (progress.js) is moved down too. Nothing is shown in print.

   Plausible (needs a matching Goal to show on the dashboard):
     "Lesson header: click" {to, state}
        to    = logo | Mini-lessons | Games | Velvet Revision | Teachers, or
                "menu: <tab>" for a link inside that tab's menu
                (the account button is not counted here: site-account.js has its own
                "Header log in: opened" and "Header account menu: opened")
        state = welcome | lesson | complete (which lesson screen was showing)
   The menus' own events ("Nav menu: open lesson" and so on) fire here as they do
   everywhere; filter them by page to see lesson pages only.
   To switch the header off on lessons: remove this file's loader lines from
   lesson-nav.js and the "Mini-lessons: room for the site header" block from
   lesson-fonts.css. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.__lhInit) return;
  window.__lhInit = 1;
  var root = document.documentElement;
  if (root.classList.contains("sl")) return;                 // a general page: it has its own header

  var V = "20261205";
  var me = document.currentScript || document.querySelector('script[src*="lesson-header.js"]');
  var ROOT = me && me.src ? me.src.replace(/classcraft\/quizzes\/lesson-header\.js.*$/, "") : "/";

  var N = "nav.lh-nav ";
  var CSS =
    /* room for the header (also in lesson-fonts.css, see above) */
    "html.lh body>.app{margin-top:71px}" +
    "@media (max-width:600px){html.lh body>.app{margin-top:63px}}" +
    /* the bar */
    "nav.lh-nav{--ink:#2c2840;--sun:#ffc83d;--soft:#6b6580;--fd:'Fredoka','Trebuchet MS',sans-serif;--nu:'Nunito','DM Sans',sans-serif;" +
      "--bg-card:#fff;--accent:#0b5bbf;--accent-soft:#eef6ff;--accent2:#6a30b8;--text-primary:#2c2840;--text-secondary:#4a4560;--text-muted:#6b6580;" +
      "--border:rgba(44,40,64,.18);--border-accent:#2c2840;--nav-h:68px;" +
      "position:fixed;top:0;left:0;right:0;z-index:130;background:#fff;border-bottom:3px solid #2c2840;color:#2c2840;" +
      "font-family:var(--nu);font-size:16px;font-weight:600;line-height:1.4;text-align:left}" +
    N + "*{box-sizing:border-box}" +
    N + "ul," + N + "ol{margin:0;padding:0;list-style:none}" +
    N + "li{font-size:inherit;line-height:inherit;margin:0}" +
    N + ".nav-inner{max-width:1280px;margin:0 auto;padding:0 32px;height:var(--nav-h);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:32px}" +
    N + "a.logo{display:flex;align-items:center;gap:10px;justify-self:start;text-decoration:none;white-space:nowrap;min-width:0;line-height:1.1;" +
      "font-family:var(--fd);font-size:16px;font-weight:400;color:#2c2840}" +
    N + ".logo-mark{width:34px;height:34px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:#ffc83d;color:#2c2840;" +
      "border:2.5px solid #2c2840;border-radius:10px;font-family:var(--fd);font-size:18px;font-weight:700}" +
    N + ".logo-text{display:flex;flex-direction:column;line-height:1.1}" +
    N + ".logo-primary{font-family:var(--fd);font-size:16px;font-weight:700;color:#2c2840}" +
    N + ".logo-secondary{font-family:var(--fd);font-size:11px;font-weight:500;color:#6b6580;letter-spacing:.2px}" +
    N + ".nav-links{display:flex;align-items:center;gap:4px}" +
    N + ".nav-links a{text-decoration:none;color:#2c2840;font-family:var(--fd);font-size:15.5px;font-weight:500;line-height:1.4;padding:6px 12px;border-radius:10px;" +
      "white-space:nowrap;transition:background .2s ease}" +
    N + ".nav-links a:hover," + N + ".nav-links a.active{background:#fff1c2;color:#2c2840}" +
    N + ".nav-links a.active{font-weight:600}" +
    N + ".nav-links a:focus-visible," + N + "a.logo:focus-visible," + N + ".nav-toggle:focus-visible{outline:3px solid #0b5bbf;outline-offset:2px}" +
    N + ".nav-right{display:flex;align-items:center;justify-content:flex-end;gap:12px;min-width:0}" +
    N + ".btn-primary{display:inline-flex;align-items:center;gap:6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;padding:10px 22px;background:#ffc83d;color:#2c2840;" +
      "border:2.5px solid #2c2840;border-radius:14px;box-shadow:0 4px 0 #2c2840;font-family:var(--nu);font-size:13.5px;font-weight:600;line-height:1.6;" +
      "text-decoration:none;white-space:nowrap;cursor:pointer;transition:transform .08s,box-shadow .08s}" +
    N + ".btn-primary:hover{transform:translateY(-1px);box-shadow:0 5px 0 #2c2840}" +
    N + ".btn-primary:active{transform:translateY(3px);box-shadow:0 1px 0 #2c2840}" +
    N + ".btn-primary:focus-visible{outline:3px solid #0b5bbf;outline-offset:2px}" +
    N + ".nav-links a.nav-drawer-cta{display:none}" +
    /* the header's account button is on show: the lesson's own chip would only repeat it (it stays for unsaved coins) */
    "@media (min-width:1101px){html.lh #lp-chip.in,html.lh #lp-chip.out{display:none}}" +
    "@media (min-width:821px) and (max-width:1100px){" + N + ".nav-right{display:none}}" +
    N + ".nav-toggle{display:none;align-items:center;justify-content:center;width:44px;height:44px;padding:0;flex-shrink:0;cursor:pointer;" +
      "background:none;border:2.5px solid #2c2840;border-radius:12px;color:#2c2840}" +
    N + ".nav-toggle svg{width:22px;height:22px}" +
    "html.lh .nav-backdrop{position:fixed;inset:0;z-index:125;background:rgba(15,17,23,.45);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);" +
      "opacity:0;pointer-events:none;transition:opacity .2s ease}" +
    "html.lh .nav-backdrop.open{opacity:1;pointer-events:auto}" +
    /* the lesson's own fixed pieces clear the header */
    "@media (min-width:1200px){html.lh .ln-rail{top:calc(50% + 36px);max-height:calc(100vh - 103px)}}" +
    "@media (max-width:1199px){html.lh .ln-rail{top:81px}html.lh .backstrip{margin-top:56px}}" +   /* the strip stays clear of the Sections pill */
    "html.lh .lp-pop{top:85px}" +
    "@media (max-width:1024px){" + N + ".nav-inner{padding:0 20px;gap:16px}}" +
    "@media (min-width:821px) and (max-width:960px){" + N + ".nav-links{gap:0}}" +
    "@media (min-width:821px) and (max-width:900px){" + N + ".logo-text{display:none}}" +
    /* phone and small tablet: hamburger + drawer (behaviour is /script.js) */
    "@media (max-width:820px){" +
      N + ".nav-inner{display:flex;justify-content:space-between}" +
      N + ".nav-right{display:none}" +
      N + ".nav-toggle{display:inline-flex}" +
      N + ".nav-links{position:fixed;top:var(--nav-h);right:0;height:calc(100vh - var(--nav-h));height:calc(100dvh - var(--nav-h));width:min(86vw,320px);" +
        "background:#fff;border-left:3px solid #2c2840;flex-direction:column;align-items:stretch;gap:0;" +
        "padding:18px 14px max(24px,calc(24px + env(safe-area-inset-bottom))) 14px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;" +
        "transform:translateX(100%);transition:transform .28s cubic-bezier(.2,.7,.3,1);box-shadow:-12px 0 36px rgba(0,0,0,.08)}" +
      N + ".nav-links.mobile-open{transform:translateX(0)}" +
      N + ".nav-links>li{display:block;width:100%}" +
      N + ".nav-links>li+li{margin-top:4px}" +
      N + ".nav-links>li>a{display:block;width:100%}" +
      N + ".nav-links a.nav-drawer-cta{display:block;margin-top:16px;padding:14px;text-align:center;background:#ffc83d;color:#2c2840;border:2.5px solid #2c2840;" +
        "border-radius:14px;box-shadow:0 4px 0 #2c2840;font-family:var(--fd);font-size:15.5px;font-weight:600}" +
    "}" +
    "@media (max-width:600px){" +
      "nav.lh-nav{--nav-h:60px}" +
      N + ".nav-inner{padding:0 16px}" +
      N + ".logo-secondary{display:none}" +
      N + ".logo-mark{width:30px;height:30px}" +
      "html.lh .ln-rail{top:73px}" +
      "html.lh .lp-pop{top:77px}" +
    "}" +
    "@media (prefers-reduced-motion:reduce){" + N + ".nav-links," + N + ".nav-links a," + N + ".btn-primary,html.lh .nav-backdrop{transition:none}}" +
    "@media print{nav.lh-nav,html.lh .nav-backdrop{display:none!important}html.lh body>.app{margin-top:0!important}}";

  var TABS = [["/lessons.html", "Mini-lessons"], ["/gcse-revision-games.html", "Games"], ["/subjects.html", "Velvet Revision"], ["/teachers.html", "Teachers"]];

  function track(name, props) {
    try {
      if (!window.plausible) return;
      (window.aismWhenSeen || function (f) { f(); })(function () { window.plausible(name, { props: props }); });
    } catch (e) {}
  }
  function state() {
    var s = document.querySelectorAll(".screen");
    for (var i = 0; i < s.length; i++) if (s[i].classList.contains("active")) return i === 0 ? "welcome" : s[i].classList.contains("final") ? "complete" : "lesson";
    return "lesson";
  }
  function addScript(src) {
    var s = document.createElement("script");
    s.src = src;
    s.async = false;            // keep the order they are added in: the drawer, the account button, then the menus
    document.head.appendChild(s);
  }

  function build() {
    if (document.querySelector("nav .nav-links")) return;    // a header is already here
    if (!document.body) return;
    root.classList.add("lh");
    var st = document.createElement("style");
    st.id = "lh-css";
    st.textContent = CSS;
    document.head.appendChild(st);

    var nav = document.createElement("nav");
    nav.className = "lh-nav";
    nav.setAttribute("aria-label", "Velvet Study");
    nav.innerHTML =
      '<div class="nav-inner">' +
        '<a href="/" class="logo"><div class="logo-mark">V</div><div class="logo-text">' +
          '<span class="logo-primary">Velvet Study</span><span class="logo-secondary">The Velvet Method®</span></div></a>' +
        '<ul class="nav-links">' +
          TABS.map(function (t, i) { return '<li><a href="' + t[0] + '"' + (i === 0 ? ' class="active"' : "") + ">" + t[1] + "</a></li>"; }).join("") +
        "</ul>" +
        '<div class="nav-right"><a href="/classcraft/arcade.html#log-in" class="btn-primary">Log in</a></div>' +
      "</div>";
    document.body.insertBefore(nav, document.body.firstChild);

    nav.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a || e.defaultPrevented) return;                  // a first tap that only opened a menu is not a click away
      var to, li = a.closest(".nav-links>li"), top = li ? li.querySelector("a") : null;
      if (a.classList.contains("logo")) to = "logo";
      else if (!top) return;
      else to = a === top ? top.textContent : "menu: " + top.textContent;
      track("Lesson header: click", { to: to, state: state() });
    });

    // The lesson's course, from the course link in the back strip (../../lessons/<course>.html): the Mini-lessons
    // and Velvet Revision menus start on it (see nav-menu.js), so the rest of the course is one hover away.
    try {
      var cl = document.querySelector('.backstrip a[href*="lessons/"]'), cm = cl && /lessons\/([a-z0-9-]+)\.html/.exec(cl.getAttribute("href") || "");
      if (cm && !window.__nmCourse) window.__nmCourse = cm[1];
    } catch (e) {}

    if (!document.querySelector('script[src*="/script.js"]')) addScript(ROOT + "script.js");
    if (!window.__aismSiteAccount) addScript(ROOT + "site-account.js?v=20261118");   // paints the Log in / account button (and its copy in the drawer)
    if (!window.__nmInit) addScript(ROOT + "nav-menu.js?v=" + V);
  }

  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();
