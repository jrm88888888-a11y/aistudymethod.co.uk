/* site-prefs.js — "Colours and text" (30 Nov 2026).
   Two things, one small panel:
     1. Background colours bought with Velvet Coins (50 each, kept for good).
        Server: POST /buy {series:"site-theme", item:<id>} on aism-accounts; what an
        account owns comes back in the wallet's `extras`. A colour can be tried by
        anyone (it shows while the panel is open); keeping it needs an account.
     2. Free reading settings, no account needed: text size, wider spacing, cream
        cards. These act on mini-lesson pages (their text is sized in rem).
   The choice is kept on this device in localStorage "aism-prefs":
     { t: theme id, u: the account that chose it, s: "l" | "xl", sp: 1, c: 1 }
   and put on <html> before first paint by the small inline script in each page's
   <head> (data-vt, data-vsize, data-vspace, data-vcard). The colours themselves are
   CSS in /fonts/lesson-fonts.css. A theme shows only while its account is logged in.
   Loaded by lesson-nav.js (mini-lessons) and site-account.js (general pages).
   Reads localStorage "aism-auth" and "aism-wallet"; loads arcade/auth.js only when a
   logged-in visitor opens the panel or someone presses buy / sign up.
   Plausible (if on the page): "Prefs: opened" {page}, "Prefs: colour tried" {colour},
   "Prefs: colour bought" {colour}, "Prefs: colour used" {colour},
   "Prefs: sign up pressed" {colour}, "Prefs: buy failed" {error},
   "Prefs: text setting" {setting, value}.
   To add a colour: add it to THEMES here, to the CSS, and to SITE_THEMES on the server. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.__aismPrefs) return;
  window.__aismPrefs = true;

  var LS = "aism-prefs", AUTH_LS = "aism-auth", WALLET_LS = "aism-wallet";
  var SERIES = "site-theme", PRICE = 50;
  var AUTH_SRC = "/classcraft/arcade/auth.js?v=20261119";
  var CLASSIC = { id: "", name: "Classic", a: "#fff7ec", b: "#ffeedd" };
  var THEMES = [
    { id: "sky", name: "Sky", a: "#eaf3ff", b: "#d8e8fc" },
    { id: "mint", name: "Mint", a: "#eef8ea", b: "#ddefd2" },
    { id: "rose", name: "Rose", a: "#fff0f6", b: "#ffe3ee" },
    { id: "lilac", name: "Lilac", a: "#f3eeff", b: "#e6dcfb" },
    { id: "cloud", name: "Cloud", a: "#f2f2f5", b: "#e5e5eb" }
  ];
  var root = document.documentElement;
  var isLesson = !root.classList.contains("sl");

  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function prefs() { var p = rd(LS); return p && typeof p === "object" ? p : {}; }
  function savePrefs(p) {
    var o = {};
    if (p.t) { o.t = p.t; o.u = p.u; }
    if (p.s === "l" || p.s === "xl") o.s = p.s;
    if (p.sp) o.sp = 1;
    if (p.c) o.c = 1;
    try { if (Object.keys(o).length) localStorage.setItem(LS, JSON.stringify(o)); else localStorage.removeItem(LS); } catch (e) {}
  }
  function session() { var s = rd(AUTH_LS); return s && s.token && s.userId ? s : null; }
  function wallet() {
    var s = session(); if (!s) return null;
    if (window.Arcade && window.Arcade.auth && window.Arcade.auth.wallet()) return window.Arcade.auth.wallet();
    var w = rd(WALLET_LS); return w && w.uid === s.userId && w.w ? w.w : null;
  }
  function coins() { var w = wallet(); return w && typeof w.coins === "number" ? w.coins : null; }
  function owns(id) {
    var w = wallet(), ex = (w && w.extras) || [];
    for (var i = 0; i < ex.length; i++) if (ex[i].series === SERIES && ex[i].item === id) return true;
    return false;
  }
  function themeById(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return CLASSIC; }
  function savedTheme() { var p = prefs(), s = session(); return p.t && s && s.userId === p.u && themeById(p.t).id ? p.t : ""; }
  function setAttr(n, v) { if (v) root.setAttribute(n, v); else root.removeAttribute(n); }
  /* Put the saved settings on <html>; `tryId` (a string, may be "") shows that colour instead of the saved one. */
  function apply(tryId) {
    var p = prefs();
    setAttr("data-vsize", p.s === "l" || p.s === "xl" ? p.s : "");
    setAttr("data-vspace", p.sp ? "1" : "");
    setAttr("data-vcard", p.c ? "1" : "");
    setAttr("data-vt", typeof tryId === "string" ? tryId : savedTheme());
  }
  function track(name, props) { try { if (typeof window.plausible === "function") window.plausible(name, props ? { props: props } : undefined); } catch (e) {} }

  var authP = null;
  function loadAuth() {
    if (window.Arcade && window.Arcade.auth) return Promise.resolve(window.Arcade.auth);
    if (authP) return authP;
    if (window.AISM_NO_CORNER === undefined) window.AISM_NO_CORNER = true;
    if (window.AISM_NO_SIGNUP_PROMPT === undefined) window.AISM_NO_SIGNUP_PROMPT = true;
    authP = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = AUTH_SRC;
      s.onload = function () { if (window.Arcade && window.Arcade.auth) resolve(window.Arcade.auth); else reject(new Error("no auth")); };
      s.onerror = function () { authP = null; reject(new Error("auth load failed")); };
      document.head.appendChild(s);
    });
    return authP;
  }

  /* ---------------- styles ---------------- */
  function css() {
    if (document.getElementById("vp-css")) return;
    var st = document.createElement("style"); st.id = "vp-css";
    st.textContent =
      ".vp-aa{font-family:'Fredoka','Trebuchet MS',sans-serif;font-weight:600;font-size:.95rem;line-height:1.2;color:#2c2840;background:#fff;border:2px solid #2c2840;" +
        "border-radius:14px;padding:6px 12px;box-shadow:0 3px 0 #2c2840;cursor:pointer;white-space:nowrap;letter-spacing:0;word-spacing:0}" +
      ".vp-aa:hover{background:#fff7ee}.vp-aa:focus-visible,.vp-panel button:focus-visible,.vp-panel a:focus-visible{outline:3px solid #0b5bbf;outline-offset:2px}" +
      ".backstrip>.vp-aa{float:right;margin-left:auto}" +          /* assign.js makes the strip a flex row: auto margin sends the button right; float does it if not */
      ".backstrip.vp-own{text-align:right;justify-content:flex-end}" +
      ".nav-right>.vp-aa{font-size:15px;padding:7px 12px}" +
      ".vp-li{display:none}@media(max-width:820px){.vp-li{display:block;margin-top:10px}.vp-li .vp-aa{width:100%;font-size:16px;padding:11px 14px;text-align:center}}" +
      ".vp-foot{background:none;border:0;padding:0;margin:0 0 0 14px;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}" +
      ".vp-back{position:fixed;inset:0;z-index:2147483100;background:rgba(44,40,64,.10);display:flex;align-items:center;justify-content:center;padding:14px}" +
      ".vp-panel{position:relative;box-sizing:border-box;width:100%;max-width:430px;max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px);overflow:auto;background:#fff;color:#2c2840;" +
        "border:3px solid #2c2840;border-radius:24px;box-shadow:0 10px 0 rgba(44,40,64,.25);padding:20px 20px 18px;font-family:'Nunito','DM Sans',sans-serif;font-weight:600;" +
        "font-size:1rem;line-height:1.4;letter-spacing:0;word-spacing:0;text-align:left}" +
      ".vp-panel *{box-sizing:border-box}" +
      ".vp-panel h2{font-family:'Fredoka','Trebuchet MS',sans-serif!important;font-weight:700!important;font-size:1.35rem;line-height:1.15;margin:0 44px 12px 0;color:#2c2840}" +
      ".vp-panel h3{font-family:'Fredoka','Trebuchet MS',sans-serif!important;font-weight:600;font-size:1.02rem;line-height:1.2;margin:16px 0 8px;color:#2c2840;display:flex;align-items:center;gap:8px}" +
      ".vp-panel h3:first-of-type{margin-top:0}" +
      ".vp-tag{font-family:'Fredoka',sans-serif;font-weight:600;font-size:.72rem;background:#dff7e9;border:2px solid #2c2840;border-radius:10px;padding:0 7px;line-height:1.5}" +
      ".vp-x{position:absolute;top:12px;right:12px;width:40px;height:40px;border:2.5px solid #2c2840;border-radius:12px;background:#fff;color:#2c2840;font-size:1.3rem;line-height:1;cursor:pointer;font-family:'Fredoka',sans-serif;font-weight:600}" +
      ".vp-x:hover{background:#fff7ee}" +
      ".vp-sw{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}" +
      ".vp-s{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px 7px;background:#fff;border:2.5px solid #d9d4e4;border-radius:16px;cursor:pointer;" +
        "font-family:'Fredoka',sans-serif;font-weight:600;font-size:.92rem;color:#2c2840;line-height:1.2;min-height:44px}" +
      ".vp-s:hover{border-color:#2c2840}" +
      ".vp-s[aria-checked=true]{border-color:#2c2840;box-shadow:0 4px 0 #2c2840}" +
      ".vp-s i{display:block;width:100%;height:30px;border-radius:9px;border:2px solid #2c2840}" +
      ".vp-s small{font-family:'Nunito',sans-serif;font-weight:700;font-size:.76rem;color:#5a546f}" +
      ".vp-coin{display:inline-block;width:.95em;height:.95em;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe28a,#f5c542 55%,#c9971a);" +
        "box-shadow:inset 0 0 0 1.5px #a87b12;vertical-align:-.12em;margin-left:.28em}" +          /* the coin drawn in the lesson top bar (progress.js .lp-coin) */
      ".vp-act{margin-top:10px;min-height:3.2em;font-size:.95rem;color:#2c2840}" +
      ".vp-act p{margin:0 0 8px;font-size:.95rem;line-height:1.4}" +
      ".vp-go{display:inline-block;font-family:'Fredoka',sans-serif;font-weight:600;font-size:1rem;color:#2c2840;background:#ffc83d;border:2.5px solid #2c2840;border-radius:14px;" +
        "padding:8px 16px;box-shadow:0 4px 0 #2c2840;cursor:pointer;text-decoration:none}" +
      ".vp-go:hover{transform:translateY(-1px)}.vp-go:active{transform:translateY(3px);box-shadow:0 1px 0 #2c2840}.vp-go[disabled]{opacity:.55;cursor:default;transform:none}" +
      ".vp-link{background:none;border:0;padding:0;margin-left:12px;font:inherit;font-size:.95rem;color:#0b5bbf;text-decoration:underline;cursor:pointer}" +
      ".vp-note{font-size:.88rem;color:#5a546f;margin:0 0 8px}" +
      ".vp-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}" +
      ".vp-seg button,.vp-tg{background:#fff;border:2.5px solid #d9d4e4;border-radius:14px;cursor:pointer;color:#2c2840;font-family:'Fredoka',sans-serif;font-weight:600;min-height:46px}" +
      ".vp-seg button:hover,.vp-tg:hover{border-color:#2c2840}" +
      ".vp-seg button[aria-pressed=true],.vp-tg[aria-pressed=true]{border-color:#2c2840;background:#eef6ff;box-shadow:0 3px 0 #2c2840}" +
      ".vp-seg button span{display:block;font-family:'Nunito',sans-serif;font-weight:700;font-size:.74rem;color:#5a546f}" +
      ".vp-tg{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 14px;margin-bottom:8px;font-size:.98rem;text-align:left}" +
      ".vp-tg em{font-style:normal;font-family:'Nunito',sans-serif;font-weight:700;font-size:.8rem;color:#5a546f}" +
      "@media(max-width:560px){.vp-back{align-items:flex-end;padding:0}.vp-panel{max-width:none;border-radius:24px 24px 0 0;border-bottom:0;max-height:76vh;max-height:76dvh;box-shadow:none}}";
    document.head.appendChild(st);
  }

  /* ---------------- the panel ---------------- */
  var back = null, opener = null, sel = "", note = "", busy = false;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  /* "50" followed by the coin symbol; screen readers get "50 coins". */
  function price(into, before) {
    if (before) into.appendChild(document.createTextNode(before));
    var n = el("span", "", String(PRICE)); n.setAttribute("aria-hidden", "true"); into.appendChild(n);
    var c = el("span", "vp-coin"); c.setAttribute("aria-hidden", "true"); into.appendChild(c);
    var sr = el("span", "", " " + PRICE + " coins"); sr.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"; into.appendChild(sr);
    return into;
  }

  function close() {
    if (!back) return;
    back.remove(); back = null; note = ""; busy = false;
    apply();                                   // drop a colour that was only being tried
    document.removeEventListener("keydown", onKey, true);
    if (opener && opener.focus) { try { opener.focus(); } catch (e) {} }
    opener = null;
  }
  function onKey(e) {
    if (!back) return;
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    var f = back.querySelectorAll("button:not([disabled]),a[href]"); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function useTheme(id) {
    var p = prefs(), s = session();
    if (id && s) { p.t = id; p.u = s.userId; } else { delete p.t; delete p.u; }
    savePrefs(p); sel = id; apply(id);
    track("Prefs: colour used", { colour: id || "classic" });
  }

  function buy(t) {
    if (busy) return;
    busy = true; note = ""; draw();
    loadAuth().then(function (auth) { return auth.buy(SERIES, t.id).then(function (r) {
      if (r && !r.ok && r.error === "already-owned") return auth.pull().then(function () { return { ok: true, had: true }; });
      return r;
    }); }).then(function (r) {
      busy = false;
      if (r && r.ok) {
        if (!r.had) track("Prefs: colour bought", { colour: t.id });
        useTheme(t.id); note = t.name + " is yours to keep.";
      } else {
        var err = (r && r.error) || "unknown";
        track("Prefs: buy failed", { error: err });
        note = err === "insufficient" ? "You do not have enough coins yet. No coins were taken."
          : err === "bad-item" ? "Colours are not switched on yet. No coins were taken."
          : err === "network" ? "Could not reach the server. Check your connection and try again."
          : "That did not work. No coins were taken. Try again in a moment.";
      }
      draw();
    }).catch(function () { busy = false; note = "Could not reach the server. Check your connection and try again."; draw(); });
  }

  function signUp(mode) {
    track("Prefs: sign up pressed", { colour: sel || "classic" });
    close();
    loadAuth().then(function (auth) { auth.open(mode, { source: "colours" }); })
      .catch(function () { location.href = "/classcraft/arcade.html#log-in"; });
  }

  function drawAct(box) {
    box.textContent = "";
    var t = themeById(sel), s = session(), cur = savedTheme(), c = coins();
    if (note) box.appendChild(el("p", "", note));
    if (sel === cur) { if (!note) box.appendChild(el("p", "", sel ? t.name + " is your colour now." : "Classic is the colour you have now.")); return; }
    var b;
    if (!sel || owns(sel)) {
      b = el("button", "vp-go", "Use " + t.name); b.type = "button";
      b.addEventListener("click", function () { note = ""; useTheme(sel); draw(); });
      box.appendChild(b); return;
    }
    if (!s) {
      box.appendChild(el("p", "", t.name + " costs " + PRICE + " Velvet Coins. You earn coins by finishing missions in mini-lessons."));
      b = el("button", "vp-go", "Sign up free to save coins"); b.type = "button";
      b.addEventListener("click", function () { signUp("register"); });
      box.appendChild(b);
      var l = el("button", "vp-link", "Log in"); l.type = "button";
      l.addEventListener("click", function () { signUp("login"); });
      box.appendChild(l); return;
    }
    if (c !== null && c < PRICE) {
      box.appendChild(el("p", "", t.name + " costs " + PRICE + " coins. You have " + c + ", so you need " + (PRICE - c) + " more. Finish missions in mini-lessons to earn them."));
      b = el("a", "vp-go", "Find a mini-lesson"); b.href = "/lessons.html";
      box.appendChild(b); return;
    }
    if (!note) box.appendChild(el("p", "", "Yours to keep once bought." + (c !== null ? " You have " + c + " coins." : "")));
    b = el("button", "vp-go"); b.type = "button"; b.disabled = busy;
    if (busy) b.textContent = "Buying…"; else price(b, "Buy " + t.name + " for ");
    b.addEventListener("click", function () { buy(t); });
    box.appendChild(b);
  }

  function draw() {
    if (!back) return;
    var panel = back.firstChild, keepFocus = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.getAttribute("data-k") : null;
    panel.textContent = "";
    var x = el("button", "vp-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.setAttribute("data-k", "x");
    x.addEventListener("click", close); panel.appendChild(x);
    var h = el("h2", "", "Colours and text"); h.id = "vp-h"; panel.appendChild(h);

    panel.appendChild(el("h3", "", "Background colour"));
    var sw = el("div", "vp-sw"); sw.setAttribute("role", "radiogroup"); sw.setAttribute("aria-label", "Background colour");
    [CLASSIC].concat(THEMES).forEach(function (t) {
      var b = el("button", "vp-s"); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", sel === t.id ? "true" : "false"); b.setAttribute("data-k", "t-" + t.id);
      var chip = el("i"); chip.style.background = "linear-gradient(160deg," + t.a + "," + t.b + ")"; b.appendChild(chip);
      b.appendChild(el("span", "", t.name));
      if (!t.id || owns(t.id)) b.appendChild(el("small", "", !t.id ? "Free" : "Yours")); else b.appendChild(price(el("small")));
      b.addEventListener("click", function () {
        sel = t.id; note = ""; apply(sel);
        if (t.id !== savedTheme()) track("Prefs: colour tried", { colour: t.id || "classic" });
        draw();
      });
      sw.appendChild(b);
    });
    panel.appendChild(sw);
    var act = el("div", "vp-act"); act.setAttribute("aria-live", "polite"); panel.appendChild(act); drawAct(act);

    var th = el("h3", "", "Text"); th.appendChild(el("span", "vp-tag", "Free")); panel.appendChild(th);
    if (!isLesson) panel.appendChild(el("p", "vp-note", "These change the text inside mini-lessons."));
    var p = prefs(), seg = el("div", "vp-seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Text size");
    [["", "Normal", "1rem"], ["l", "Large", "1.18rem"], ["xl", "Extra large", "1.36rem"]].forEach(function (o) {
      var b = el("button", "", "Aa"); b.type = "button"; b.style.fontSize = o[2]; b.setAttribute("aria-pressed", (p.s || "") === o[0] ? "true" : "false"); b.setAttribute("data-k", "s-" + o[0]);
      b.setAttribute("aria-label", o[1] + " text");
      b.appendChild(el("span", "", o[1]));
      b.addEventListener("click", function () { var q = prefs(); q.s = o[0]; savePrefs(q); apply(sel); track("Prefs: text setting", { setting: "size", value: o[0] || "normal" }); draw(); });
      seg.appendChild(b);
    });
    panel.appendChild(seg);
    [["sp", "Wider spacing", "More room between letters and lines", "spacing"], ["c", "Cream cards", "Softer than white behind the text", "cream cards"]].forEach(function (o) {
      var on = !!p[o[0]], b = el("button", "vp-tg"); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("data-k", "g-" + o[0]);
      var lab = el("span", "", o[1] + " "); lab.appendChild(el("em", "", o[2])); b.appendChild(lab);
      b.appendChild(el("span", "", on ? "On" : "Off"));
      b.addEventListener("click", function () { var q = prefs(); q[o[0]] = on ? 0 : 1; savePrefs(q); apply(sel); track("Prefs: text setting", { setting: o[3], value: on ? "off" : "on" }); draw(); });
      panel.appendChild(b);
    });

    var f = keepFocus ? panel.querySelector('[data-k="' + keepFocus + '"]') : null;
    (f || x).focus();
  }

  function open(from) {
    if (back) return;
    css();
    opener = from || document.activeElement; sel = savedTheme(); note = "";
    back = el("div", "vp-back");
    var panel = el("div", "vp-panel"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-labelledby", "vp-h");
    back.appendChild(panel);
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    document.body.appendChild(back);
    document.addEventListener("keydown", onKey, true);
    draw();
    track("Prefs: opened", { page: isLesson ? "mini-lesson" : "site" });
    if (session()) loadAuth().then(function (auth) { return auth.pull(); }).then(function () { draw(); }).catch(function () {});   // colours bought on another device
  }

  /* ---------------- the buttons that open it ---------------- */
  function button(cls) {
    var b = el("button", cls || "vp-aa", "🎨 Aa"); b.type = "button";
    b.setAttribute("aria-label", "Colours and text size"); b.title = "Colours and text size";
    b.addEventListener("click", function () { open(b); });
    return b;
  }
  function mount() {
    if (document.querySelector(".vp-aa")) return;
    if (!document.querySelector('link[href*="lesson-fonts.css"]')) return;   // the colours are in that file: without it the panel would do nothing
    css();
    if (isLesson) {
      /* Last in the back strip, pushed to the right. On a phone the section rail sits over the strip's top left,
         so the left is not a safe place. assign.js adds its own button to the same strip (either file may run
         first) and, where a lesson has no strip, looks for one before making its own: so make one it will find. */
      var app = document.querySelector(".app"), bs = document.querySelector(".backstrip");
      if (!bs && app) { bs = el("div", "backstrip vp-own"); app.insertBefore(bs, app.firstChild); }
      if (bs) bs.appendChild(button());
      return;
    }
    var nr = document.querySelector("nav .nav-right"), links = document.querySelector("nav .nav-links"), fb = document.querySelector("footer .footer-bottom");
    if (nr) nr.insertBefore(button(), nr.firstChild);
    if (links) { var li = el("li", "vp-li"); var lb = button(); lb.textContent = "🎨 Colours and text"; li.appendChild(lb); links.appendChild(li); }
    if (fb) { var f = el("button", "vp-foot", "Colours and text"); f.type = "button"; f.addEventListener("click", function () { open(f); }); (fb.querySelector("p") || fb).appendChild(f); }
  }

  window.AismPrefs = { open: open };
  window.addEventListener("aism-auth-change", function () { if (back) draw(); else apply(); });   // log out: the colour goes; log in: it comes back
  window.addEventListener("storage", function (e) { if (e.key === LS || e.key === AUTH_LS) { if (!back) apply(); } });
  function run() { try { mount(); } finally { window.__aismPrefsDone = 1; } }   // lesson-welcome.js waits for this (its bar sits above the lesson card)
  if (document.readyState !== "loading") run(); else document.addEventListener("DOMContentLoaded", run);
})();
