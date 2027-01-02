/* dp-practice.js — DP practice question pages: SL/HL switch, mock papers tab, show/print mark schemes.
   The questions and mark schemes are plain HTML, so everything can be read without this file.
   Plausible: "DP practice: mark scheme" {course, topic}, "DP practice: level", "DP practice: view", "DP practice: print". */
(function () {
  "use strict";
  var root = document.querySelector(".dp-wrap"); if (!root) return;
  var course = root.getAttribute("data-course"), topic = root.getAttribute("data-topic") || "", $ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  function track(n, p) { p = p || {}; p.course = course; if (topic) p.topic = topic; try { window.plausible && window.plausible("DP practice: " + n, { props: p }); } catch (e) {} }
  var q = new URLSearchParams(location.search), lv = "HL";
  try { lv = localStorage.getItem("dp-level") || "HL"; } catch (e) {}
  var ql = (q.get("level") || "").toUpperCase(); if (ql === "SL" || ql === "HL") lv = ql;
  function level() {
    if (!root.querySelector(".dp-level")) return;
    $(".dp-level button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lv") === lv ? "true" : "false"); });
    $(".dq[data-level]").forEach(function (a) { var l = a.getAttribute("data-level"); a.classList.toggle("dp-hide", l !== "Both" && l !== lv); });
    $(".dp-sec").forEach(function (s) { s.classList.toggle("dp-hide", !s.querySelector(".dq:not(.dp-hide)")); });
    $(".dp-topic[data-only]").forEach(function (a) { a.classList.toggle("dp-hide", lv === "SL"); });
    $(".dp-group").forEach(function (g) { var h = !g.querySelector(".dp-topic:not(.dp-hide)"); g.classList.toggle("dp-hide", h); var a = root.querySelector('.dp-side a[href="#' + g.id + '"]'); if (a) a.classList.toggle("dp-hide", h); });
    $("[data-sl]").forEach(function (e) { e.textContent = e.getAttribute("data-" + lv.toLowerCase()); });
  }
  // a link straight to an HL question opens even when SL is remembered
  function target() { var t = location.hash && document.getElementById(location.hash.slice(1)); if (t && t.classList.contains("dp-hide")) { lv = t.getAttribute("data-level"); level(); } if (t && t.classList.contains("dq")) t.scrollIntoView(); }
  $(".dp-level button").forEach(function (b) { b.addEventListener("click", function () { lv = b.getAttribute("data-lv"); try { localStorage.setItem("dp-level", lv); } catch (e) {} level(); track("level", { level: lv }); }); });
  function view(v) {
    $("[data-view]").forEach(function (x) { x.hidden = x.getAttribute("data-view") !== v; });
    $(".dp-tabs button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-show") === v ? "true" : "false"); });
  }
  $(".dp-tabs button").forEach(function (b) { b.addEventListener("click", function () { view(b.getAttribute("data-show")); track("view", { view: b.getAttribute("data-show") }); }); });
  if (q.get("view") === "mocks" && root.querySelector('[data-view="mocks"]')) view("mocks");
  function secs() { $(".dp-sec").forEach(function (s) { s.classList.toggle("ms-open", !!s.querySelector(".dq-ms[open]")); }); }
  var bulk = false, first = true;
  $(".dq-ms").forEach(function (d) { d.addEventListener("toggle", function () { secs(); if (d.open && !bulk && first) { first = false; track("mark scheme"); } }); });
  $(".dp-tools button").forEach(function (b) { b.addEventListener("click", function () {
    var k = b.getAttribute("data-do");
    if (k === "all") { var open = b.getAttribute("data-open") !== "1"; bulk = true; $(".dq-ms").forEach(function (d) { d.open = open; }); setTimeout(function () { bulk = false; }, 50); b.setAttribute("data-open", open ? "1" : "0"); b.textContent = (open ? "Hide" : "Show") + " all mark schemes"; if (open) track("show all"); return; }
    var was = $(".dq-ms,.dp-guide").filter(function (d) { return d.open; });
    document.documentElement.classList.toggle("print-ms", k === "printms");
    bulk = true; if (k === "printms") $(".dq-ms,.dp-guide,.dq-msb details").forEach(function (d) { if (!d.open) { d.open = true; d.setAttribute("data-was", "0"); } });
    track("print", { scheme: k === "printms" ? "yes" : "no" }); window.print();
    $('[data-was="0"]').forEach(function (d) { d.open = false; d.removeAttribute("data-was"); }); setTimeout(function () { bulk = false; }, 50);
  }); });
  level(); target(); window.addEventListener("hashchange", target);
})();
