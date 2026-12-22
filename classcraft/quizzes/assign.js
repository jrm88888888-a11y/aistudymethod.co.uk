/* assign.js — "Use this with a class" panel for teachers.

   On a mini-lesson page (loaded by lesson-nav.js, so no per-lesson edits) it
   adds a small "Teachers: assign this" button to the back strip. Course pages
   (teach/<course>.html) and the class-session page (teach/session.html) load
   it too and call AismAssign.openFor(course, topic).

   The teacher ticks what to set: confidence quiz, mini-lesson, games (steps
   that don't exist for the topic are greyed out with the reason). One tick
   links straight to that page; two or more link to teach/session.html with
   &s=<steps>, which shows only those steps, in the order quiz, lesson, games.

   Routes: copy link, Microsoft Teams (Share to Teams, which offers teachers
   "Create an assignment"), Google Classroom (share URL), and a full-screen QR
   code for projecting. Shared links carry
     utm_source=assign&utm_medium=<copy|teams|classroom|qr>&utm_campaign=<quiz|lesson|games|session>
   so visits from assigned links show in Plausible as source "assign".

   Nov 2026, missions: when the lesson has a mission map, the Mini-lesson step
   offers "Whole lesson (~T min)" or one mission (~M min). One mission links to
   the same lesson URL with #mN (a fragment: no new page, nothing to index);
   in a session link it travels as &m=N and teach/session.html adds the #mN.
   The mission list comes from the lesson's own DOM (AismProgress.missions())
   on the lesson page, else from the course JSON's m[slug] (built by
   tools/build-lesson-next.py).

   Plausible events: "Teacher: panel opened" and "Teacher: assign"
   (props: route, kind, steps, mission = N | all). Course data:
   quizzes/lesson-next/<course>.json, built by tools/build-lesson-next.py.
   Held-back (noindex) lessons get no button. If data is missing it does nothing. */
(function () {
  "use strict";
  if (window.AismAssign) return;

  var ME = (document.currentScript && document.currentScript.src) || "";
  var BASE = ME ? ME.replace(/assign\.js.*$/, "") : "/classcraft/quizzes/";
  var SITE = "https://aistudymethod.com";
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
  var ORDER = ["quiz", "lesson", "games"];

  function track(name, props) {
    try { if (window.plausible) (window.aismWhenSeen || function (f) { f(); })(function () { if (props) window.plausible(name, { props: props }); else window.plausible(name); }); } catch (e) {}
  }
  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function cut(t, n) { t = String(t); return t.length > n ? t.slice(0, n - 1) + "…" : t; }

  /* ---------- course data ---------- */
  var cache = {};
  function loadCourse(group) {
    if (!cache[group]) {
      cache[group] = fetch(BASE + "lesson-next/" + group + ".json")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { noteFiles(group, d); return d; })
        .catch(function () { return null; });
    }
    return cache[group];
  }
  /* A row's 5th field names the lesson file when it isn't <group>-<slug> (one file
     shared by two boards, e.g. IB Geography SL and HL). */
  var FILES = {};
  function noteFiles(group, d) {
    var t = (d && d.t) || [];
    for (var k = 0; k < t.length; k++) if (t[k][4]) FILES[group + "/" + t[k][0]] = t[k][4];
  }
  function lessonUrl(group, slug) {
    return SITE + "/classcraft/adventures/" + (FILES[group + "/" + slug] || group + "-" + slug) + SUF;
  }
  function sessionUrl(group, slug, ids) {
    var u = SITE + "/teach/session.html?c=" + encodeURIComponent(group) + "&t=" + encodeURIComponent(slug);
    return ids && ids.length ? u + "&s=" + ids.join(",") : u;
  }
  function courseUrl(group) { return SITE + "/teach/" + group + ".html"; }
  function rowFor(data, slug) {
    var t = (data && data.t) || [];
    for (var k = 0; k < t.length; k++) if (t[k][0] === slug) return t[k];
    return null;
  }

  /* All three steps for a topic, each with ok = available, or why not.
     Games: data.g[slug] = [label, wide, arcade topic, ...] (tools/build-lesson-games.py, 22 Dec
     2026) when the arcade files this lesson under another name or splits it into several topics;
     otherwise the arcade must have this exact topic. wide = the arcade topic covers more than the
     lesson: the panel names it and leaves the step unticked. */
  function stepOptions(group, data, slug) {
    var row = rowFor(data, slug);
    if (!row) return [];
    var q = "subject=" + data.s + "&level=" + data.l + "&board=" + data.b + "&topic=" + encodeURIComponent(slug);
    var gm = data.a && data.g && data.g[slug], ids = gm ? gm.slice(2) : [];
    var cq = "subject=" + data.s + "&level=" + data.l + "&board=" + data.b;
    var gq = ids.length > 1 ? cq + "&topics=" + ids.map(encodeURIComponent).join(",")   // the arcade shows only these topics
      : ids.length ? cq + "&topic=" + encodeURIComponent(ids[0]) + "&at=top" : q + "&at=top";
    return [
      { id: "quiz", label: "Confidence quiz", lead: "Check what you know", url: SITE + "/classcraft/evaluate/confidence-quiz-v2.html?" + q,
        ok: !!row[3], why: "No quiz for this topic yet" },
      { id: "lesson", label: "Mini-lesson", lead: "Learn it", url: lessonUrl(group, slug), ok: true, why: "" },
      // note: the teacher's panel; label and lead: the pupil's session page. added: this step did not exist before 22 Dec 2026
      { id: "games", lead: "Practise it", url: SITE + "/classcraft/arcade.html?" + gq, wide: !!(gm && gm[1]), added: !!gm && !row[2],
        label: ids.length > 1 ? "Revision games · pick a topic from this unit" : gm && gm[1] ? "Revision games on \u201c" + gm[0] + "\u201d" : "Revision games",
        note: ids.length > 1 ? "Practise it: " + ids.length + " topics to choose from" : gm && gm[1] ? "Goes beyond this lesson, so tick it only if they have covered it" : "",
        ok: !!((ids.length || row[2]) && data.a), why: data.a ? "No games matched to this topic yet" : "No games for this course yet" }
    ];
  }
  /* The available steps, optionally limited to the ids given, in fixed order. */
  function sessionSteps(group, data, slug, only) {
    return stepOptions(group, data, slug).filter(function (s) {
      // a link with no &s= means "every step there was when it was shared": later additions stay out of it
      return s.ok && (only && only.length ? only.indexOf(s.id) >= 0 : !s.added);
    });
  }

  /* The lesson's missions: [{n, label, question, minutes}], or [] when it has
     none. On the lesson page itself, progress.js's list (built from the DOM);
     elsewhere the course JSON. */
  function missionList(group, data, slug) {
    var here = decodeURIComponent(location.pathname.split("/").pop() || "");
    var stem = (FILES[group + "/" + slug] || group + "-" + slug) + SUF;
    try {
      if (here === stem && window.AismProgress && window.AismProgress.missions) {
        var ms = window.AismProgress.missions();
        if (ms.length) return ms.map(function (m) { return { n: m.n, label: m.label, question: m.question || "", minutes: m.minutes, measured: !!m.measured, onPage: true }; });
      }
    } catch (e) {}
    var rows = data && data.m && data.m[slug];
    if (!rows || !rows.length) return [];
    var list = rows.map(function (r, i) { return { n: r[3] || i + 1, label: r[0], question: r[1] || "", minutes: r[2], measured: !!r[4] }; });
    list.tail = (data.e && data.e[slug]) || 0;   // minutes of final questions after the last mission (course JSON "e")
    return list;
  }
  function missionTotal(list) {
    // on the lesson page progress.js knows the whole-lesson figure (missions + final questions); elsewhere sum the missions
    try { if (list.length && list[0].onPage && window.AismProgress && window.AismProgress.missionTotalMinutes) return window.AismProgress.missionTotalMinutes(); } catch (e) {}
    var t = list.tail || 0; list.forEach(function (m) { t += m.minutes || 0; }); return t;   // same whole-lesson figure as the lesson page
  }
  function minsText(m) { return (m.measured ? "" : "~") + m.minutes + " min"; }
  function totalText(list) { return (list.every(function (m) { return m.measured; }) ? "" : "~") + missionTotal(list) + " min"; }

  /* ---------- share routes ---------- */
  var KIND_TEXT = {
    quiz: { name: "Confidence quiz", instr: "Answer every question and rate how confident you are in each answer." },
    lesson: { name: "Mini-lesson", instr: "Work through the mini-lesson and answer every question as you go." },
    games: { name: "Revision games", instr: "Play the revision games on this topic and try to beat your score." },
    session: { name: "Class session", instr: "Open the link and complete the steps in order. Answer every question as you go." }
  };
  function instrFor(kind, mission) {
    if (mission && kind === "lesson") return "Open the link and complete " + mission.label + " (about " + mission.minutes + " minutes). Stop when you see \u201c" + mission.label + " complete\u201d." +
      (mission.question ? " In your book, answer this question: " + mission.question + " Bring your answer to the next lesson." : "");
    if (mission && kind === "session") return "Open the link and complete the steps in order (the lesson step is " + mission.label + "). Answer every question as you go.";
    return KIND_TEXT[kind].instr;
  }
  function tagged(url, route, kind) {
    try {
      var u = new URL(url);
      u.searchParams.set("utm_source", "assign");
      u.searchParams.set("utm_medium", route);
      u.searchParams.set("utm_campaign", kind);
      return u.toString();
    } catch (e) { return url; }
  }
  function teamsUrl(link, title, kind, mission) {
    var p = {
      href: link,
      msgText: cut(title, 200),
      assignTitle: cut(title, 50),
      assignInstr: cut(instrFor(kind, mission), 200),
      preview: "true"
    };
    var qs = Object.keys(p).map(function (k) { return k + "=" + encodeURIComponent(p[k]); }).join("&");
    return "https://teams.microsoft.com/share?" + qs + "&s=" + Date.now();
  }
  function classroomUrl(link) { return "https://classroom.google.com/share?url=" + encodeURIComponent(link); }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); }
      ta.remove();
    });
  }

  var qrLib = null;
  function loadQr() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    if (!qrLib) {
      qrLib = new Promise(function (res, rej) {
        var s = document.createElement("script");
        s.src = BASE + "vendor/qrcode.min.js";
        s.onload = function () { window.qrcode ? res(window.qrcode) : rej(); };
        s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    return qrLib;
  }

  /* ---------- styles ---------- */
  function injectStyle() {
    if (document.getElementById("aa-style")) return;
    var s = document.createElement("style");
    s.id = "aa-style";
    s.textContent =
      ".aa-back{position:fixed;inset:0;z-index:2000;background:rgba(26,26,46,.55);display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}" +
      /* 22 Dec 2026: the choices scroll, the share buttons stay in view (they were below the fold at 1366x768) */
      ".aa-dlg{position:relative;width:100%;max-width:520px;max-height:92vh;max-height:92dvh;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;background:#fff;color:#2c2840;border:3px solid #2c2840;border-radius:20px;" +
        "box-shadow:0 18px 50px rgba(0,0,0,.28);font:16px/1.4 'Nunito',system-ui,-apple-system,'Segoe UI',sans-serif;text-align:left}" +
      ".aa-top{flex:none;padding:16px 20px 10px}" +
      ".aa-mid{flex:1 1 auto;min-height:120px;overflow:auto;overscroll-behavior:contain;padding:2px 20px 12px}" +
      ".aa-foot{flex:none;padding:12px 20px 14px;border-top:2px solid #ece7dc;background:#fffaf0}" +
      "@media(max-height:560px){.aa-dlg{max-height:none;display:block;overflow:visible}}" +
      ".aa-dlg h2{margin:0 40px 0 0;font:600 1.35rem/1.25 'Fredoka','Trebuchet MS',sans-serif;color:#2c2840}" +
      ".aa-sub{margin:2px 0 0;color:#5b5b70;font-size:.92rem}" +
      ".aa-x{position:absolute;top:12px;right:12px;z-index:2;width:36px;height:36px;border:none;border-radius:50%;background:#f1f0f6;color:#1a1a2e;font-size:1.3rem;line-height:1;cursor:pointer}" +
      ".aa-h3{margin:0 0 6px;padding:0;font:600 .98rem/1.3 'Fredoka','Trebuchet MS',sans-serif;color:#0a6b5e}" +
      ".aa-picks{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;border:none}" +
      ".aa-pick{display:flex;align-items:center;gap:12px;padding:8px 12px;border:1.5px solid #e2e0ec;border-radius:12px;cursor:pointer}" +
      ".aa-pick:hover{border-color:#0a6b5e}" +
      ".aa-pick input{width:20px;height:20px;margin:0;accent-color:#0a6b5e;flex-shrink:0;cursor:pointer}" +
      ".aa-pick b{display:block;font-weight:700;font-size:.97rem}" +
      ".aa-pick small{display:block;color:#5b5b70;font-size:.84rem}" +
      ".aa-pick.off{cursor:not-allowed;background:#f7f7fa;border-style:dashed}.aa-pick.off b{color:#8a8a9c}.aa-pick.off input{cursor:not-allowed}" +
      ".aa-pick:has(input:focus-visible){outline:3px solid #4a3fa0;outline-offset:2px}" +
      /* mission choice under the Mini-lesson step */
      ".aa-mis{margin:-2px 0 6px 32px;padding:8px 10px;border-left:3px solid #e2e0ec;display:flex;flex-direction:column;gap:4px}" +
      ".aa-mis[hidden]{display:none}" +
      ".aa-mis label{display:flex;align-items:flex-start;gap:9px;font-size:.9rem;line-height:1.3;cursor:pointer;padding:3px 0}" +
      ".aa-mis input{width:17px;height:17px;margin:1px 0 0;accent-color:#0a6b5e;flex-shrink:0;cursor:pointer}" +
      ".aa-mis b{font-weight:700}" +
      ".aa-mis small{color:#5b5b70;font-size:.82rem;display:block}" +
      ".aa-mis .aa-min{color:#5b5b70;font-weight:600;white-space:nowrap;margin-left:auto;padding-left:8px;font-size:.82rem}" +
      ".aa-get{margin:0 0 10px;font-size:.9rem;line-height:1.35;color:#2c2840}" +
      ".aa-get a{color:#4a3fa0;font-weight:600}" +
      ".aa-row{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}.aa-row .aa-b{grid-column:span 2}.aa-row .aa-w{grid-column:span 3}" +
      ".aa-b{display:flex;align-items:center;justify-content:center;gap:6px;min-height:42px;padding:6px 8px;border-radius:12px;border:2px solid #2c2840;box-shadow:0 3px 0 #2c2840;" +
        "background:#fff;color:#2c2840;font-weight:600;font-size:.92rem;line-height:1.2;font-family:'Fredoka','Trebuchet MS',sans-serif;cursor:pointer;text-decoration:none}" +
      ".aa-b:hover{background:#f4f3fa}.aa-b:focus-visible,.aa-x:focus-visible{outline:3px solid #4a3fa0;outline-offset:2px}" +
      ".aa-b.aa-main{background:#0a6b5e;color:#fff;font-size:1rem}.aa-b.aa-main:hover{background:#085a4f}" +
      ".aa-b:disabled{opacity:.4;cursor:not-allowed}" +
      ".aa-links{margin:14px 0 2px;display:flex;flex-direction:column;gap:6px;font-size:.92rem}" +
      ".aa-msg:empty{display:none}" +
      ".aa-links a{color:#0a6b5e;font-weight:600;text-decoration:none}.aa-links a:hover{text-decoration:underline}" +
      ".aa-msg{margin:10px 0 0;font-size:.9rem;font-weight:600;color:#0a6b5e;word-break:break-word}" +
      ".aa-qr{position:fixed;inset:0;z-index:2100;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;" +
        "font-family:'Nunito',system-ui,sans-serif;color:#2c2840;text-align:center}" +
      ".aa-qr h2{margin:0 0 4px;font:600 clamp(1.2rem,3.4vw,2.2rem)/1.2 'Fredoka','Trebuchet MS',sans-serif;max-width:90vw}" +
      ".aa-qr p{margin:0 0 12px;font-size:clamp(.95rem,2vw,1.3rem);color:#5b5b70}" +
      ".aa-qr .aa-code{width:min(72vh,86vw);height:min(72vh,86vw)}.aa-qr .aa-code svg{width:100%;height:100%;display:block}" +
      ".aa-qr .aa-x{top:16px;right:16px;width:44px;height:44px}" +
      ".aa-tb{background:none;border:2px solid currentColor;border-radius:14px;padding:6px 12px;font:inherit;cursor:pointer;color:inherit}" +
      ".backstrip.aa-has{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}" +
      ".backstrip .aa-tb{color:var(--soft,#5b5b70);border:2px solid var(--ink,#2c2840);background:#fff;box-shadow:0 3px 0 var(--ink,#2c2840);font-family:'Fredoka',sans-serif;font-weight:500;font-size:.95rem}" +
      "@media(max-width:420px){.aa-top,.aa-mid,.aa-foot{padding-left:14px;padding-right:14px}.aa-b{font-size:.86rem}}";
    document.head.appendChild(s);
  }

  /* ---------- QR overlay ---------- */
  function showQr(link, title, caption) {
    var ov = document.createElement("div");
    ov.className = "aa-qr";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "QR code for " + title);
    ov.innerHTML = '<button type="button" class="aa-x" aria-label="Close">×</button><h2>' + esc(title) + "</h2><p>" +
      esc(caption) + '</p><div class="aa-code" aria-hidden="true"></div>';
    document.body.appendChild(ov);
    var close = function () { ov.remove(); document.removeEventListener("keydown", onKey, true); };
    var onKey = function (e) { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    document.addEventListener("keydown", onKey, true);
    ov.querySelector(".aa-x").addEventListener("click", close);
    ov.querySelector(".aa-x").focus();
    loadQr().then(function (qrcode) {
      var qr = qrcode(0, "M");
      qr.addData(link);
      qr.make();
      ov.querySelector(".aa-code").innerHTML = qr.createSvgTag({ cellSize: 8, margin: 4, scalable: true });
    }).catch(function () {
      ov.querySelector(".aa-code").outerHTML = '<p style="word-break:break-all;max-width:90vw">' + esc(link) + "</p>";
    });
  }

  /* ---------- panel ---------- */
  /* opts: { group, slug, title, options: stepOptions(...), course:{url,name}|null,
             preselect: [ids] | null, missions: [{n,label,question,minutes}] | null,
             mission: N | null (preselect one mission) } */
  function open(opts) {
    injectStyle();
    var prev = document.activeElement;
    var options = opts.options;
    var pre = opts.preselect && opts.preselect.length ? opts.preselect : null;
    var missions = opts.missions && opts.missions.length >= 2 ? opts.missions : null;
    var preM = missions && opts.mission && missions.some(function (m) { return m.n === opts.mission; }) ? opts.mission : 0;

    var picks = options.map(function (o) {
      var on = o.ok && (!pre || pre.indexOf(o.id) >= 0);
      if (o.wide && !pre) on = false;                       // games that go beyond the lesson: the teacher decides
      if (preM && o.id !== "lesson" && !pre) on = false;   // one mission preselected: whole-topic steps start unticked
      var h = '<label class="aa-pick' + (o.ok ? "" : " off") + '"><input type="checkbox" value="' + o.id + '"' +
        (on ? " checked" : "") + (o.ok ? "" : " disabled") + "><span><b>" + esc(o.label.split(" · ")[0]) + "</b><small>" +
        esc(o.ok ? o.note || o.lead : o.why) + "</small></span></label>";
      if (o.id === "lesson" && missions) {
        h += '<div class="aa-mis" role="radiogroup" aria-label="How much of the mini-lesson"' + (on ? "" : " hidden") + ">" +
          '<label><input type="radio" name="aa-m" value="0"' + (preM ? "" : " checked") + "><span><b>Whole lesson</b></span>" +
            '<span class="aa-min">' + totalText(missions) + "</span></label>" +
          missions.map(function (m) {
            return '<label><input type="radio" name="aa-m" value="' + m.n + '"' + (preM === m.n ? " checked" : "") + "><span><b>" +
              esc(m.label) + " only</b>" + (m.question ? "<small>" + esc(m.question) + "</small>" : "") + "</span>" +
              '<span class="aa-min">' + minsText(m) + "</span></label>";
          }).join("") + "</div>";
      }
      return h;
    }).join("");

    var links = '<p class="aa-links">';
    if (opts.course) links += '<a href="' + esc(opts.course.url) + '">All ' + esc(opts.course.name) + " lessons, in order →</a>";
    links += '<a href="' + SITE + "/teachers.html?from=" + encodeURIComponent(opts.group + "/" + opts.slug) + '#contact">Teaching with this? Tell us what you need →</a></p>';

    var html = '<button type="button" class="aa-x" aria-label="Close">×</button>' +
      '<div class="aa-top"><h2 id="aa-h">Set \u201c' + esc(opts.title) + '\u201d for a class</h2>' +
      '<p class="aa-sub">Free. No student login. No AI tools needed.</p></div>' +
      '<div class="aa-mid"><fieldset class="aa-picks"><legend class="aa-h3">What to set</legend>' + picks + "</fieldset>" + links + "</div>" +
      '<div class="aa-foot"><p class="aa-get" aria-live="polite"></p>' +
      '<div class="aa-row">' +
        '<button type="button" class="aa-b aa-w aa-main" data-r="copy">📋 Copy link</button>' +
        '<button type="button" class="aa-b aa-w" data-r="copytext">📝 Copy with instructions</button>' +
        '<button type="button" class="aa-b" data-r="teams">Microsoft Teams</button>' +
        '<button type="button" class="aa-b" data-r="classroom">Google Classroom</button>' +
        '<button type="button" class="aa-b" data-r="qr">▦ QR code</button>' +
      "</div>" +
      '<p class="aa-msg" role="status" aria-live="polite"></p></div>';

    var back = document.createElement("div");
    back.className = "aa-back";
    back.innerHTML = '<div class="aa-dlg" role="dialog" aria-modal="true" aria-labelledby="aa-h">' + html + "</div>";
    document.body.appendChild(back);
    var dlg = back.firstChild, msg = dlg.querySelector(".aa-msg"), get = dlg.querySelector(".aa-get");
    var shareBtns = dlg.querySelectorAll("button[data-r]");

    /* The mission chosen under the Mini-lesson step, or null for the whole lesson. */
    function missionPick() {
      var r = dlg.querySelector('.aa-mis input[name="aa-m"]:checked');
      var n = r ? parseInt(r.value, 10) : 0;
      if (!n || !missions) return null;
      return missions.filter(function (m) { return m.n === n; })[0] || null;
    }
    /* What the current ticks produce: one step -> that page; 2+ -> session.
       A chosen mission rides as #mN on the lesson link, or &m=N on a session link. */
    function selection() {
      var ids = [].slice.call(dlg.querySelectorAll(".aa-picks > .aa-pick input:checked")).map(function (i) { return i.value; });
      ids.sort(function (a, b) { return ORDER.indexOf(a) - ORDER.indexOf(b); });
      if (!ids.length) return null;
      var mis = ids.indexOf("lesson") >= 0 ? missionPick() : null;
      if (ids.length === 1) {
        var o = options.filter(function (x) { return x.id === ids[0]; })[0];
        return { kind: o.id, ids: ids, url: o.url + (mis ? "#m" + mis.n : ""), mission: mis };
      }
      var all = options.filter(function (x) { return x.ok; }).map(function (x) { return x.id; });
      var added = options.some(function (x) { return x.added && ids.indexOf(x.id) >= 0; });
      var subset = added || ids.length < all.length ? ids : null;   // full set: no &s=, shorter link
      return { kind: "session", ids: ids, url: sessionUrl(opts.group, opts.slug, subset) + (mis ? "&m=" + mis.n : ""), mission: mis };
    }
    function refresh() {
      var mis = dlg.querySelector(".aa-mis"), lessonOn = dlg.querySelector('.aa-picks > .aa-pick input[value="lesson"]');
      if (mis) mis.hidden = !(lessonOn && lessonOn.checked);
      var sel = selection();
      for (var i = 0; i < shareBtns.length; i++) shareBtns[i].disabled = !sel;
      msg.textContent = "";
      if (!sel) { get.textContent = "Tick at least one."; return; }
      var part = sel.mission ? " (" + esc(sel.mission.label) + " of the mini-lesson, " + minsText(sel.mission) + ")" : "";
      if (sel.kind === "session") {
        // one mission chosen: the quiz and the games still cover the whole topic, so say so
        var names = sel.ids.map(function (id) {
          var nm = options.filter(function (x) { return x.id === id; })[0].label.split(" · ")[0];
          nm = nm.charAt(0).toLowerCase() + nm.slice(1);
          return sel.mission && id !== "lesson" ? nm + " (whole topic)" : nm;
        });
        get.innerHTML = "Students get one page with " + sel.ids.length + " steps: " + esc(names.join(", then ")) + part +
          '. <a href="' + esc(sel.url) + '" target="_blank" rel="noopener">Preview ↗</a>';
      } else if (sel.mission) {
        get.innerHTML = "Students go straight to <b>" + esc(sel.mission.label) + "</b> of the mini-lesson (" + minsText(sel.mission) + ")" +
          (options.some(function (x) { return x.ok && x.id !== "lesson"; }) ? ". The quiz and games cover the whole topic, so they are left out unless you tick them" : "") +
          '. <a href="' + esc(sel.url) + '" target="_blank" rel="noopener">Preview ↗</a>';
      } else {
        get.innerHTML = "Students go straight to the " + esc(KIND_TEXT[sel.kind].name.toLowerCase()) +
          '. <a href="' + esc(sel.url) + '" target="_blank" rel="noopener">Preview ↗</a>';
      }
    }
    dlg.querySelector(".aa-picks").addEventListener("change", function (e) {
      // choosing one mission unticks the quiz and the games (they cover the whole topic); a teacher can tick them again
      var t = e.target;
      if (t && t.name === "aa-m" && t.value !== "0" && t.checked) {
        [].forEach.call(dlg.querySelectorAll(".aa-picks > .aa-pick input:checked"), function (i) { if (i.value !== "lesson") i.checked = false; });
      }
      refresh();
    });
    refresh();

    function close() {
      back.remove();
      document.removeEventListener("keydown", onKey, true);
      try { prev && prev.focus && prev.focus(); } catch (e) {}
    }
    function onKey(e) {
      if (e.key === "Escape" && !document.querySelector(".aa-qr")) { e.stopPropagation(); close(); return; }
      if (e.key === "Tab") {   // keep focus inside the dialog
        var f = [].filter.call(dlg.querySelectorAll("button,a[href],input"), function (x) { return !x.disabled; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      e.stopPropagation(); // keep lesson keyboard shortcuts (e.g. M = mute) out of the dialog
    }
    document.addEventListener("keydown", onKey, true);
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    dlg.querySelector(".aa-x").addEventListener("click", close);

    dlg.querySelector(".aa-row").addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-r]") : null;
      if (!b || b.disabled) return;
      var sel = selection();
      if (!sel) return;
      var route = b.getAttribute("data-r");
      var title = KIND_TEXT[sel.kind].name + (sel.mission ? " (" + sel.mission.label + ")" : "") + ": " + opts.title;
      var link = tagged(sel.url, route, sel.kind);
      track("Teacher: assign", { route: route, kind: sel.kind, steps: sel.ids.join("+"), mission: sel.mission ? String(sel.mission.n) : "all" });
      if (route === "copytext") {
        copyText(title + "\n" + instrFor(sel.kind, sel.mission) + "\n" + link).then(function () { msg.textContent = "Instructions and link copied. Paste them wherever you set work."; },
          function () { msg.textContent = "Copy didn't work here. The link is: " + link; });
      } else if (route === "copy") {
        copyText(link).then(function () { msg.textContent = "Link copied. Paste it wherever you set work."; },
          function () { msg.textContent = "Copy didn't work here. The link is: " + link; });
      } else if (route === "teams") {
        window.open(teamsUrl(link, title, sel.kind, sel.mission), "_blank", "width=700,height=600,noopener");
      } else if (route === "classroom") {
        window.open(classroomUrl(link), "_blank", "width=700,height=600,noopener");
      } else if (route === "qr") {
        showQr(link, opts.title, "Scan to open " + (sel.mission ? sel.mission.label + " of the mini-lesson" : "the " + KIND_TEXT[sel.kind].name.toLowerCase()));
      }
    });

    track("Teacher: panel opened");
    dlg.querySelector(".aa-x").focus();
  }

  /* Load the course data and open the panel for one topic. */
  function openFor(group, slug, extra) {
    extra = extra || {};
    return loadCourse(group).then(function (data) {
      var row = rowFor(data, slug);
      if (!row) return;
      open({
        group: group,
        slug: slug,
        title: row[1],
        options: stepOptions(group, data, slug),
        course: extra.noCourseLink ? null : { url: courseUrl(group), name: data.d },
        preselect: extra.preselect || null,
        missions: missionList(group, data, slug),
        mission: extra.mission || 0
      });
    });
  }

  window.AismAssign = {
    open: open,
    openFor: openFor,
    loadCourse: loadCourse,
    stepOptions: stepOptions,
    sessionSteps: sessionSteps,
    missionList: missionList,
    lessonUrl: lessonUrl,
    sessionUrl: sessionUrl,
    courseUrl: courseUrl,
    rowFor: rowFor,
    track: track
  };

  /* ---------- auto-inject on mini-lesson pages ---------- */
  function initLesson() {
    var file = decodeURIComponent(location.pathname.split("/").pop() || "");
    if (file.slice(-SUF.length) !== SUF) return;
    var m = RX.exec(file.slice(0, -SUF.length)) || apMatch(file.slice(0, -SUF.length));
    // IB lessons shared by SL and HL are named without a board (geography-ibdp-core-unit-1-…): offer them through the SL course
    var sh = m ? null : /^(.+?)-ibdp-((?:core|option)-.+)$/.exec(file.slice(0, -SUF.length));
    if (!m && !sh) return;
    // Held-back lessons (noindex) are not offered to teachers and have no course page.
    var rb = document.querySelector('meta[name="robots"]');
    if (rb && /noindex/i.test(rb.getAttribute("content") || "")) return;
    var group = m ? m[1] + "-" + m[2] + "-" + m[3] : sh[1] + "-ibdp-sl", slug = m ? m[4] : sh[2];

    injectStyle();
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "aa-tb";
    btn.textContent = "👩‍🏫 Teachers: assign this";
    var strip = document.querySelector(".backstrip");
    if (strip) { strip.classList.add("aa-has"); strip.appendChild(btn); }
    else {
      var app = document.querySelector(".app") || document.body;
      var wrap = document.createElement("div");
      wrap.className = "backstrip aa-has";
      wrap.style.justifyContent = "flex-end";
      wrap.appendChild(btn);
      app.insertBefore(wrap, app.firstChild);
    }
    // opened while a mission is showing (#mN in the address bar): offer that mission first
    btn.addEventListener("click", function () {
      var h = /^#m(\d+)$/.exec(location.hash || "");
      openFor(group, slug, { mission: h ? parseInt(h[1], 10) : 0 });
    });
  }

  if (document.readyState !== "loading") initLesson();
  else document.addEventListener("DOMContentLoaded", initLesson);
})();
