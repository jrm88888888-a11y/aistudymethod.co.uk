/* C4, chapter 3: Spill at the rock pools (chapters 1 and 2 are in C4.js) */
(function () {
var K = window.K, P = K.P, L = K.place;

/* ---- universal indicator: one set of colours for the whole chapter ---- */
var UI = { 'red': '#d93a26', 'orange': '#f08a2e', 'yellow': '#f5d13f', 'green': '#3f9e4f', 'blue-green': '#1fa79b', 'blue': '#2a6fc4', 'purple': '#6c3f9c' };
function uiName(ph) { var r = Math.floor(ph + .5); return r <= 3 ? 'red' : r === 4 ? 'orange' : r <= 6 ? 'yellow' : r === 7 ? 'green' : r === 8 ? 'blue-green' : r <= 10 ? 'blue' : 'purple'; }
function uiCol(ph) { return UI[uiName(ph)]; }
/* the jug. n counts twentieths of a cm3, so 21.6 cm3 is exactly 432 */
function jugPH(n) { if (n === 432) return 7; var v = n / 20, left = (43.2 - 2 * v) / (1000 + v); return left > 0 ? -Math.log(left) / Math.LN10 : 14 + Math.log(-left) / Math.LN10; }
var myStrips = null; /* the strips this pupil used in the jug, for the next picture */

/* the five places, in the order of the script: tank, rain, pure water, rock pool, Mr Tarn's drum */
var PLACES = [['red', 'tank'], ['yellow', 'rain'], ['green', 'pure'], ['blue-green', 'pool'], ['purple', 'drum']];
/* small picture of a place, centred on 0,0, about 56 across */
function placeIcon(k) {
  if (k === 'tank') return K.path('M-28,-16L-20,-24L20,-24L28,-16L28,24L-28,24Z', { f: P.stone, w: 4 }) + K.path('M-20,-15L-15,-20L15,-20L20,-15Z', { f: WATER, w: 3 }) + K.path('M-28,4L28,4M-8,-14L-8,4M10,4L10,24M-14,4L-14,24', { w: 3 });
  if (k === 'rain') return K.path('M-22,-4L-17,26L17,26L22,-4Z', { f: P.metal, w: 4 }) + K.ell(0, -4, 22, 6, { f: WATER, w: 4 }) + K.path('M-14,-28l-3,10M2,-30l-3,10M17,-28l-3,10', { s: P.blue, w: 5 });
  if (k === 'pure') return K.path('M-8,-22L-8,-12C-20,-8 -18,2 -18,6L-18,26L18,26L18,6C18,2 20,-8 8,-12L8,-22Z', { f: WATER, w: 4 }) + K.rect(-10, -30, 20, 9, { f: P.blue, w: 4 }) + K.rect(-18, 4, 36, 12, { f: P.paper, w: 3 });
  if (k === 'pool') return K.path('M-29,10C-30,-8 -14,-8 -6,-12C6,-16 24,-10 29,4C32,18 14,24 -4,22C-18,22 -28,20 -29,10Z', { f: P.stone, w: 4 }) + K.ell(1, 6, 20, 9, { f: P.sea, w: 3 }) + K.g(star(13), { x: 6, y: -14 });
  return K.rect(-19, -24, 38, 50, { f: P.metal, w: 4, r: 3 }) + K.path('M-19,-8L19,-8M-19,10L19,10', { w: 3 }) + K.ell(0, -24, 19, 5, { f: P.metal2, w: 4 });
}
var WATER = '#b9dcdc';
/* a test strip. Top middle at 0,0. The dipped end hangs down */
function strip(c, w, h) { w = w || 34; h = h || 98; return K.rect(-w / 2, 0, w, h, { f: P.white, w: 4, r: 2 }) + K.rect(-w / 2 + 2, h * .46, w - 4, h * .54 - 2, { f: c, w: 0 }) + K.line(-w / 2, h * .46, w / 2, h * .46, { w: 3 }); }
function peg(y) { return K.path('M-6,' + (y - 12) + 'L6,' + (y - 12) + 'L8,' + (y + 12) + 'L-8,' + (y + 12) + 'Z', { f: P.wood, w: 3 }); }
/* strip and place side by side, colour name below. Top middle at 0,0 */
function card5(i, name) { var q = PLACES[i]; return K.g(strip(UI[q[0]]), { x: -25 }) + K.g(placeIcon(q[1]), { x: 24, y: 52, sc: .86 }) + (name === false ? '' : K.text(q[0].replace('-', '-\n'), 0, 124, { size: 26, lh: 23 })); }

/* the colour chart. Left edge x, top y, cell c wide, hh tall. names: colour names above */
function chart(x, y, c, hh, names) {
  var s = '', W = c * 15, top = names ? 74 : 12, i, z = 26, mid = function (p) { return x + (p + .5) * c; };
  s += K.rect(x - 9, y - top, W + 18, hh + top + 46, { f: P.paper, pr: 1, r: 4 });
  /* names in two rows, each with a clear way down to its own cells */
  if (names) [['red', 1.5], ['orange', 4], ['green', 7], ['blue', 9.5], ['purple', 12.5], ['yellow', 5.1, 5.5], ['blue-green', 8.55, 8.32]].forEach(function (q) { s += K.text(q[0], mid(q[1]), y - (q[2] ? 44 : 12), { size: z }); if (q[2]) s += K.line(mid(q[2]), y - 36, mid(q[2]), y - 5, { w: 3 }); });
  for (i = 0; i < 15; i++) s += K.rect(x + i * c, y, c, hh, { f: uiCol(i), w: 4 }) + K.text(i, mid(i), y + hh / 2 + 11, { size: 30, f: /yellow|orange/.test(uiName(i)) ? P.ink : '#fff' });
  var t = y + hh + 32, a = y + hh + 23;
  return s + K.arrow(x + 52, a, x + 2, a, { w: 7, lw: 3 }) + K.text('more acidic', x + 60, t, { size: z, a: 'l' }) + K.text('neutral', mid(7), t, { size: z }) + K.text('more alkaline', x + W - 60, t, { size: z, a: 'r' }) + K.arrow(x + W - 52, a, x + W - 2, a, { w: 7, lw: 3 });
}

/* ---- sea creatures ---- */
function star(r) { var d = '', i, a, b; for (i = 0; i < 5; i++) { a = -Math.PI / 2 + i * 1.2566; b = a + .6283; var px = Math.cos(a) * r, py = Math.sin(a) * r, qx = Math.cos(b) * r * .46, qy = Math.sin(b) * r * .46, l = a - .6283; if (!i) d = 'M' + (Math.cos(l) * r * .46).toFixed(1) + ',' + (Math.sin(l) * r * .46).toFixed(1); d += 'L' + (px + Math.cos(a - 1.57) * r * .15).toFixed(1) + ',' + (py + Math.sin(a - 1.57) * r * .15).toFixed(1) + 'Q' + (px * 1.14).toFixed(1) + ',' + (py * 1.14).toFixed(1) + ' ' + (px + Math.cos(a + 1.57) * r * .15).toFixed(1) + ',' + (py + Math.sin(a + 1.57) * r * .15).toFixed(1) + 'L' + qx.toFixed(1) + ',' + qy.toFixed(1); } d += 'Z'; var s = K.path(d, { f: '#ee8a5c', w: r > 30 ? 5 : 3 }); if (r > 20) for (i = 0; i < 5; i++) { a = -Math.PI / 2 + i * 1.2566; s += K.circ(Math.cos(a) * r * .42, Math.sin(a) * r * .42, r * .06, { f: P.paper, w: 0 }) + K.circ(Math.cos(a) * r * .7, Math.sin(a) * r * .7, r * .045, { f: P.paper, w: 0 }); } return s; }
function crab() { return [-1, 1].map(function (i) { return K.g(K.path('M30,-10C44,-14 50,-4 56,4M28,-4C40,-4 44,6 46,14M22,2C32,4 34,12 34,18', { w: 6 }) + K.path('M28,-22C40,-32 44,-40 42,-48', { w: 8 }) + K.path('M34,-44C24,-62 40,-74 52,-70L44,-56L60,-60C62,-46 48,-36 34,-44Z', { f: '#c8452f', w: 4 }), { sc: [i, 1] }); }).join('') + K.path('M-10,-26L-12,-42M10,-26L12,-42', { w: 5 }) + K.path('M-38,-8C-38,-32 38,-32 38,-8C34,10 -34,10 -38,-8Z', { f: '#c8452f', w: 5 }) + K.shade('M6,-26C30,-26 38,-16 38,-8C36,6 14,8 0,7C20,0 20,-16 6,-26Z', 1) + K.circ(-12, -44, 7, { f: P.white, w: 3.5 }) + K.circ(12, -44, 7, { f: P.white, w: 3.5 }) + K.circ(-11, -44, 2.6, { f: P.ink, w: 0 }) + K.circ(13, -44, 2.6, { f: P.ink, w: 0 }) + K.path('M-9,-8q9,8 18,0', { w: 3.5 }); }
function snail() { return K.path('M-34,0C-20,-8 20,-8 30,-10C38,-26 50,-24 50,-12C50,-2 40,2 30,2L-30,2Z', { f: '#d7c19a', w: 4 }) + K.path('M42,-22l4,-12M48,-20l8,-9', { w: 3.5 }) + K.path('M-28,-4C-38,-34 -12,-52 6,-44C26,-36 28,-10 14,-4Z', { f: '#5f8f7c', w: 5 }) + K.path('M2,-12C-14,-12 -14,-32 2,-32C14,-32 14,-16 4,-19', { w: 4 }); }
function weed(x, y, s) { return K.g(K.path('M0,0C-10,-14 6,-22 -4,-38M8,0C4,-16 18,-20 14,-32M-8,0C-14,-8 -20,-12 -18,-26', { s: '#3f7f56', w: 6 }), { x: x, y: y, sc: s || 1 }); }
/* a rock pool centred on x,y */
function pool(x, y, rx, ry) { function blob(k, q, dy) { var r = K.rnd(Math.round(x + y)), d = '', n = 12, pts = [], i; for (i = 0; i < n; i++) { var a = i / n * 6.283, z = q + r() * .16; pts.push([x + Math.cos(a) * (rx + k) * z, y + dy + Math.sin(a) * (ry + k) * z]); } for (i = 0; i < n; i++) { var p = pts[i], e = pts[(i + 1) % n]; d += (i ? 'Q' : 'M' + ((pts[n - 1][0] + p[0]) / 2).toFixed(1) + ',' + ((pts[n - 1][1] + p[1]) / 2).toFixed(1) + 'Q') + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' ' + ((p[0] + e[0]) / 2).toFixed(1) + ',' + ((p[1] + e[1]) / 2).toFixed(1); } return d + 'Z'; }
  return K.path(blob(18, .96, 2), { f: '#a59e8b', pr: 1 }) + K.path(blob(0, .9, 0), { f: '#3a8e95', w: 4 }) + K.path('M' + (x - rx * .6) + ',' + (y - ry * .35) + 'q' + rx * .15 + ',-7 ' + rx * .3 + ',0M' + (x + rx * .1) + ',' + (y + ry * .45) + 'q' + rx * .15 + ',-7 ' + rx * .3 + ',0', { s: P.paper, w: 4, o: .7 }); }

/* ---- the open stone tank. x,y = front left corner of the rim; w wide, h tall. gap = how far the water is below the rim */
function tank(x, y, w, h, gap) {
  var d = Math.round(h * .3), id = 'tk' + Math.round(x + y + w), a = 'M' + (x + 16) + ',' + (y - 5) + 'L' + (x + 34) + ',' + (y - d + 7) + 'L' + (x + w - 34) + ',' + (y - d + 7) + 'L' + (x + w - 16) + ',' + (y - 5) + 'Z', s;
  s = K.path('M' + (x - 6) + ',' + (y + 4) + 'L' + (x + 20) + ',' + (y - d) + 'L' + (x + w - 20) + ',' + (y - d) + 'L' + (x + w + 6) + ',' + (y + 4) + 'Z', { f: '#cfc8b2', pr: 1 }) + '<clipPath id="' + id + '"><path d="' + a + '"/></clipPath>' + K.path(a, { f: '#6f6a5c', w: 4 }) + '<g clip-path="url(#' + id + ')"><g class="wat" transform="translate(0,' + gap + ')">' + K.path('M' + (x + 10) + ',' + (y + 20) + 'L' + (x + 34) + ',' + (y - d + 7) + 'L' + (x + w - 34) + ',' + (y - d + 7) + 'L' + (x + w - 10) + ',' + (y + 20) + 'Z', { f: WATER, w: 3 }) + K.path('M' + (x + w * .3) + ',' + (y - d + 17) + 'q12,-5 24,0M' + (x + w * .6) + ',' + (y - d + 20) + 'q12,-5 24,0', { s: '#fff', w: 3.5 }) + '</g></g>' + K.path(a, { w: 4 });
  s += K.rect(x - 6, y + 2, w + 12, h * .2, { f: '#cfc8b2', w: 5 }) + K.rect(x, y + h * .2, w, h * .8, { f: P.stone, pr: 1 }) + K.shadeR(x + w * .66, y + h * .2, w * .34, h * .8, 2);
  for (var j = 1, r = K.rnd(3); j < 4; j++) { var yy = y + h * .2 + h * .8 * j / 4; s += K.line(x, yy, x + w, yy, { w: 3, o: .5 }); } for (j = 0; j < 4; j++) for (var xx = x + 20 + r() * 50; xx < x + w - 10; xx += 46 + r() * 34) s += K.line(xx, y + h * .2 + h * .2 * j, xx, y + h * .2 + h * .2 * (j + 1), { w: 3, o: .5 });
  return s;
}
/* metal drum, wide enough for its label. Middle of its foot at x,y */
function drum(x, y, o) { o = o || {}; var w = o.w || 150, h = o.h || 142, c = o.f || P.blue; return K.g(K.rect(-w / 2, -h, w, h, { f: c, pr: 1, r: 6 }) + K.shadeR(w * .14, -h + 6, w * .36, h - 8, 2) + K.path('M' + -w / 2 + ',' + -h * .74 + 'L' + w / 2 + ',' + -h * .74 + 'M' + -w / 2 + ',' + -h * .18 + 'L' + w / 2 + ',' + -h * .18, { w: 5 }) + K.ell(0, -h, w / 2, 12, { f: K.darker(c, 1.15), w: 5 }) + K.ell(w * .2, -h - 1, 12, 4, { f: P.ink, w: 0 }) + (o.label ? K.rect(-w / 2, -h * .7, w, h * .48, { f: P.paper, w: 4 }) + K.text(o.label, 0, -h * .7 + (o.label.indexOf('\n') > 0 ? 29 : h * .24 + 10), { size: o.size || 27, lh: 28 }) : ''), { x: x, y: y }); }
/* hose coiled on a hook */
function hose(x, y, s) { return K.g(K.rect(-7, -64, 14, 30, { f: P.metal2 }) + K.circ(0, 0, 40, { w: 21 }) + K.circ(0, 0, 40, { w: 12, s: P.green }) + K.circ(3, 4, 22, { w: 19 }) + K.circ(3, 4, 22, { w: 10, s: P.green }) + K.path('M36,16C50,36 46,56 38,70', { w: 21 }) + K.path('M36,16C50,36 46,56 38,70', { w: 12, s: P.green }) + K.g(K.path('M-9,-6L9,-6L6,24L-6,24Z', { f: P.accent2, w: 4 }), { x: 37, y: 72, rot: 10 }), { x: x, y: y, sc: s || 1 }); }

/* ---- the clear measuring jug. Middle of its foot at x,y; 170 wide, 156 tall */
function jug(x, y, o) { o = o || {}; var d = 'M-88,-156L-78,-148L-72,-10Q-71,0 -60,0L60,0Q71,0 72,-10L80,-150L84,-156', lev = o.lev == null ? .78 : o.lev, yy = -150 * lev; return K.g(K.path('M78,-128C124,-130 122,-44 74,-42', { w: 15 }) + K.path('M78,-128C124,-130 122,-44 74,-42', { w: 6, s: P.glass }) + K.path(d + 'Z', { f: P.glass, w: 0, o: .7 }) + K.path('M' + (-78 - yy * 0 + 6 * (1 - lev)).toFixed(1) + ',' + yy + 'L-72,-10Q-71,0 -60,0L60,0Q71,0 72,-10L' + (80 - 7 * (1 - lev)).toFixed(1) + ',' + yy + 'Z', { f: '#8fcad0', w: 0, o: .8 }) + K.line(-76, yy, 78, yy, { s: '#fff', w: 5 }) + '<g class="in"></g>' + K.path(d, { w: 6 }) + K.path('M-62,-96L-58,-30', { s: '#fff', w: 7, o: .8 }), { x: x, y: y, sc: o.sc }); }
/* small jug for the quick trials. Middle of its foot at 0,0 */
function smallJug() { return K.path('M-50,-96L-43,-90L-38,-6Q-37,0 -30,0L30,0Q37,0 38,-6L44,-92Z', { f: P.glass, w: 0 }) + K.path('M-42,-70L-38,-6Q-37,0 -30,0L30,0Q37,0 38,-6L43,-70Z', { f: '#8fcad0', w: 0 }) + K.path('M-42,-70L43,-70', { s: '#fff', w: 4 }) + K.path('M-50,-96L-43,-90L-38,-6Q-37,0 -30,0L30,0Q37,0 38,-6L44,-92L48,-96', { w: 5 }); }
function emptyJug() { return K.path('M-50,-96L-43,-90L-38,-6Q-37,0 -30,0L30,0Q37,0 38,-6L44,-92L48,-96', { f: P.glass, w: 5 }); }
function drop() { return K.path('M0,-12C9,2 7,11 0,11C-7,11 -9,2 0,-12Z', { f: '#e8f4f4', w: 3.5 }); }

/* ---- places ---- */
/* the shore: a path on a low cliff with its top at t, a step down for the tank, rock pools at the foot */
function shore(time, t) {
  var day = time === 'day', sea = t + 30, r = K.rnd(11), s = L.sky(time, { mx: 1130 }) + L.volcano(1120, sea + 8, .62) + K.sea(sea, 760), foot = t + 160, c = day ? '#b08f66' : '#94795a', i;
  var d = 'M-60,760L-60,' + t + 'L646,' + t + 'L652,' + (t + 50) + 'L646,' + (t + 95) + 'L866,' + (t + 95) + 'L878,' + (t + 130) + 'L904,' + (t + 190) + 'L904,760Z';
  s += K.path(d, { f: c, pr: 1 }) + K.path('M-60,' + (t + 130) + 'C200,' + (t + 120) + ' 400,' + (t + 140) + ' 620,' + (t + 126) + 'M-60,' + (t + 62) + 'C200,' + (t + 74) + ' 420,' + (t + 52) + ' 626,' + (t + 66), { w: 4, o: .35 }) + K.shade('M576,' + (t + 20) + 'L646,' + t + 'L652,' + (t + 50) + 'L646,' + (t + 95) + 'L656,' + foot + 'L540,' + foot + 'Z', 2);
  s += K.path('M-60,' + (t + 15) + 'L-60,' + t + 'L652,' + t + 'C654,' + (t + 18) + ' 620,' + (t + 24) + ' 590,' + (t + 16) + 'S300,' + (t + 28) + ' 180,' + (t + 16) + 'Z', { f: day ? P.grass : '#6d8f58', pr: 1 });
  /* the rocks at the foot */
  d = 'M-60,' + foot; for (i = -60; i <= 1340; i += 70) d += 'Q' + (i + 20) + ',' + Math.round(foot - 16 - r() * 16) + ' ' + (i + 70) + ',' + Math.round(foot + r() * 12); s += K.path(d + 'L1340,800L-60,800Z', { f: day ? '#8d8674' : '#777263', pr: 1 }) + K.fade(-40, foot + 10, 1360, 90, { dir: 'down', o: .22 });
  for (i = 0; i < 22; i++) { var x = r() * 1280, y = foot + 40 + r() * (720 - foot); s += K.path('M' + x.toFixed(0) + ',' + y.toFixed(0) + 'l16,-9l22,3', { w: 3.5, o: .35 }); } return s;
}
/* under the shelter, facing the plank wall. Rain on both sides */
function shelter() {
  var s = L.sky('storm') + K.sea(400, 566) + K.rain(90, 5), x, i; for (i = 0, x = 232; x < 1048; x += 68, i++) s += K.rect(x, 20, 68, 540, { f: i % 2 ? '#c99c66' : '#d3a871', w: 3 }); s += K.shadeR(232, 486, 816, 74, 1) + K.rect(214, 20, 26, 570, { f: P.wood2, pr: 1 }) + K.rect(1040, 20, 26, 570, { f: P.wood2, pr: 1 });
  return s + K.flags(560, 210, { f: '#a9a695' }) + K.rect(-60, -60, 1400, 92, { f: P.wood2, pr: 1 }) + [-20, 90, 200, 310, 420, 530, 640, 750, 860, 970, 1080, 1190].map(function (v) { return K.rect(v, 12, 40, 30, { f: P.wood, w: 5 }); }).join('');
}
/* under the same roof, looking out at the tank */
function lookout() {
  return L.sky('storm') + L.volcano(1060, 440, .7) + K.sea(432, 566) + K.rain(120, 4) + K.flags(560, 210, { f: '#a9a695' }) + K.rect(214, 20, 26, 560, { f: P.wood2, pr: 1 }) + K.rect(1040, 20, 26, 560, { f: P.wood2, pr: 1 }) + K.rect(-60, -60, 1400, 92, { f: P.wood2, pr: 1 }) + [-20, 90, 200, 310, 420, 530, 640, 750, 860, 970, 1080, 1190].map(function (v) { return K.rect(v, 12, 40, 30, { f: P.wood, w: 5 }); }).join('');
}
function kitchen() {
  var s = K.room({ wall: '#efc98c', low: '#d99a5b' }) + K.window(60, 130, 150, 170, L.sky('storm') + K.sea(250, 320)), i;
  s += K.rect(1034, 300, 250, 262, { f: '#3f4c50', pr: 1 }) + K.rect(1060, 372, 120, 110, { f: '#232b2e', w: 5, r: 6 }) + K.circ(1092, 336, 11, { f: P.hi, w: 4 }) + K.circ(1136, 336, 11, { f: P.hi, w: 4 });
  s += K.line(1020, 92, 1290, 92, { w: 8 }); [[1070, 30], [1146, 24], [1214, 30]].forEach(function (q) { s += K.line(q[0], 92, q[0], 130, { w: 6 }) + K.circ(q[0], 130 + q[1], q[1], { f: P.metal2, pr: 1 }); });
  return s;
}
function wetGear(a) { a.goggles(true); a.gloves(true); return a; }
function splashAt(s, x, y, n) { s.sfx.splash(); for (var i = 0; i < (n || 7); i++) (function (i) { var d = s.add(drop(), 'fx'), vx = (i - 3) * 30; s.tween(560, function (k) { d.set({ x: x + vx * k, y: y - (92 - Math.abs(i - 3) * 16 - i % 2 * 22) * Math.sin(k * 3.14), sc: .8 }); }, 'lin').then(function () { d.del(); }); })(i); }
/* rings where the rain hits water */
function ripples(s, spots, layer) { if (s.RM) return; var q = 0, i = 0; s.tick(function (t, dt) { q -= dt; if (q > 0) return; q = .22; var p = spots[i++ % spots.length], x = p[0] + (Math.random() - .5) * p[2], y = p[1] + (Math.random() - .5) * p[3], n = s.add(K.ell(0, 0, 12, 4, { s: P.paper, w: 3 }), layer || 'mid'); n.set({ x: x, y: y, sc: .2 }); s.tween(700, function (k) { n.set({ sc: .2 + k, op: 1 - k }); }, 'out').then(function () { n.del(); }); }); }
function scuttle(s, n, x, y, w) { if (s.RM) { n.set({ x: x, y: y }); return; } var t0 = 0; s.tick(function (t) { t0 = t; var k = Math.sin(t * .7); n.set({ x: x + k * w, y: y - Math.abs(Math.sin(t * 9)) * 3 * Math.abs(Math.cos(t * .7)) }); }); }

SL.scenes('C4', { 3: { beats: [

/* 1. the cracked drum */
function (s) {
  s.bg('cliff1', shore('storm', 320));
  s.add(K.path('M612,308C630,308 640,314 654,318L688,330', { w: 20 }) + K.path('M612,308C630,308 640,314 654,318L688,330', { w: 10, s: P.metal }));
  s.add(tank(668, 342, 184, 76, 4)); s.add(drum(556, 320, { f: '#3f86ad', label: 'CLEANING\nACID', w: 146, h: 140 }) + K.path('M631,252L612,266L621,278L600,290L612,299L606,308L618,312L630,296L622,288L631,276Z', { f: P.ink, w: 4 }));
  var leak = s.add(K.path('M614,300C620,304 624,308 640,313', { s: '#e8f4f4', w: 7 }) + K.path('M622,308C636,310 646,316 656,319L690,331', { s: '#e8f4f4', w: 5 }));
  s.add(pool(440, 540, 120, 36) + pool(742, 524, 150, 38) + pool(946, 610, 92, 40) + pool(560, 650, 170, 42) + weed(660, 520, .8) + weed(386, 536, .7) + weed(980, 596, .8));
  var st = s.add(star(34)), c1 = s.add(crab()), c2 = s.add(crab()), sn = s.add(snail()), sn2 = s.add(snail()); st.set({ x: 690, y: 522, rot: 12 }); sn.set({ x: 786, y: 538 }); sn2.set({ x: 432, y: 548, sc: .8 }); c2.set({ x: 560, y: 656, sc: .85 }); scuttle(s, c1, 900, 610, 24); c1.set({ sc: .8 });
  ripples(s, [[760, 332, 100, 4], [742, 520, 200, 30], [440, 540, 150, 30], [560, 650, 220, 40]]); s.add(K.rain(90), 'fx');
  var w = s.actor('Wren', { x: 322, y: 322, sc: .8, mood: 'shock', pose: 'pointup' }), t = wetGear(s.actor('Mr Tarn', { x: 436, y: 322, sc: .8, pose: 'rest', mood: 'worried' }));
  return { alt: 'Heavy rain on a low cliff. A blue drum marked cleaning acid is cracked. A gutter runs from it to an open stone tank, which is nearly full. Rock pools lie just below.',
    enter: function () { s.sfx.wind(); var i = 0, k = 0; s.tick(function (t, dt) { k -= dt; if (k > 0 || s.RM) return; k = .34; var d = s.add(drop(), 'mid'); s.tween(520, function (q) { d.set({ x: 622 + q * 66, y: 304 + q * 28, sc: .6 }); }, 'in').then(function () { d.del(); }); }); },
    say: function (j) { if (j === 0) w.hop(2); else { w.pose('cover'); w.mood('worried'); t.turn(1); t.pose('point'); t.look(750, 420); } },
    do: function (done) { w.pose('low'); w.look(700, 560); t.pose('rest'); s.tap({ x: 592, y: 478, w: 300, h: 100 }, 'A rock pool', function () { s.cam(740, 470, 1.75, 800); splashAt(s, 742, 520); w.mood('happy');
      s.wait(500).then(function () { var crab2 = s.add(crab()); crab2.set({ x: 742, y: 552, sc: .2 }); crab2.to({ sc: .9, y: 518 }, 420, 'back'); s.sfx.pop(); return s.wait(350); }).then(function () { st.to({ x: 656, y: 520, sc: 1.15, rot: 84 }, 500, 'back'); sn.to({ x: 826, y: 530, sc: 1.1 }, 500, 'out'); [['starfish', 626, 452], ['crab', 742, 420], ['sea snail', 866, 450]].forEach(function (q, i) { s.wait(200 + i * 260).then(function () { s.sfx.pop(); s.add(K.tag(q[0], q[1], q[2], { size: 27 }), 'fx').pop(); }); }); return s.wait(2300); }).then(done); }, { }); } };
},

/* 2. five strips and the chart */
function (s) {
  s.bg('shelter', shelter()); s.add(chart(298, 138, 45.6, 58, true));
  s.add(L.bench(392, 486, 496)); s.add(K.path('M396,300L884,300L898,488L382,488Z', { f: P.wood, pr: 1 }) + K.path('M410,312L870,312L880,476L400,476Z', { f: '#e9d8ae', w: 4 }));
  var TX = [548, 822, 732, 455, 640], LX = [450, 545, 640, 735, 830], N = [], ln = s.add(K.path('M384,530Q640,548 896,530', { w: 5 }) + K.path('M384,522L384,712M896,522L896,712', { w: 12 }) + K.path('M384,522L384,712M896,522L896,712', { w: 4, s: P.wood }) + LX.map(function (x, i) { return K.g(peg(0), { x: x - 25, y: 538 }); }).join(''), 'fg'); ln.set({ y: 260 });
  PLACES.forEach(function (q, i) { var n = s.add(card5(i), 'fg'); n.set({ x: TX[i], y: 312 }); N.push(n); });
  var t = wetGear(s.actor('Mr Tarn', { x: 338, y: 668, pose: { f: [.24, -1.03], b: [-.12, .9] } })), w = s.actor('Wren', { x: 946, y: 668, dir: -1, goggles: true, pose: 'behind' });
  return { alt: 'Under a shelter in the rain. Five test strips lie on a tray, each next to a small picture: red for the tank, yellow for rain, green for pure water, blue-green for a rock pool and purple for the drum. A chart shows pH 0 to 14: 0 to 3 red, 4 orange, 5 and 6 yellow, 7 green, 8 blue-green, 9 and 10 blue, 11 to 14 purple. An arrow marked more acidic points to 0, and one marked more alkaline points to 14.',
    say: function (j) { if (j === 0) { t.look(500, 380); } else { w.mood('shock'); w.pose('pointup'); w.hop(2); N[4].to({ y: 296 }, 200, 'back').then(function () { N[4].to({ y: 312 }, 200); }); t.pose('think'); t.mood('think'); } },
    cap: function () { w.pose('behind'); w.mood('calm'); },
    task: function () { ln.to({ y: 0 }, 420, 'out'); t.pose('rest'); t.mood('calm'); },
    order: { iconBox: '-62 -8 112 124', icons: [0, 1, 2, 3, 4].map(function (i) { return card5(i, false); }),
      place: function (seq) { N.forEach(function (n, i) { var k = seq.indexOf(i), x = k < 0 ? TX[i] : LX[k], y = k < 0 ? 312 : 534; if (Math.abs(n.x - x) > 1 || Math.abs(n.y - y) > 1) n.to({ x: x, y: y }, 320, 'out'); }); },
      slip: function (q) { return q[0] === 4 ? 0 : q[0] === 2 ? 1 : q[0] === 0 && q[4] === 4 && q.indexOf(3) < q.indexOf(1) ? 2 : -1; } },
    wrong: function () { w.mood('think'); w.pose('think'); },
    right: function () { N.forEach(function (n, i) { s.wait(i * 90).then(function () { n.to({ rot: 7 }, 120).then(function () { return n.to({ rot: -5 }, 140); }).then(function () { n.to({ rot: 0 }, 140); }); }); }); w.mood('happy'); w.pose('up'); w.hop(2); t.pose('hips'); t.mood('happy'); } };
},

/* 3. hose or drum? */
function (s) {
  s.bg('lookout', lookout());
  s.add(K.path('M290,74Q640,92 990,74', { w: 5 })); var LX = [380, 510, 640, 770, 900]; LX.forEach(function (x, i) { s.add(K.g(K.g(strip(UI[PLACES[i][0]], 34, 82), { x: -26 }) + K.g(peg(2), { x: -26 }) + K.g(placeIcon(PLACES[i][1]), { x: 26, y: 44, sc: .86 }), { x: x, y: 80 })); });
  s.add(chart(298, 190, 45.6, 44)); s.add(tank(600, 452, 250, 132, 10));
  s.add(K.rect(446, 352, 14, 232, { f: P.wood2, pr: 1 }) + hose(453, 424, .92)); s.add(drum(548, 612, { f: P.metal, label: 'ALKALI', w: 122, h: 130 }));
  ripples(s, [[725, 434, 140, 6]]);
  var t = wetGear(s.actor('Mr Tarn', { x: 348, y: 668, pose: 'rest' })), w = s.actor('Wren', { x: 930, y: 668, dir: -1, goggles: true, mood: 'worried', pose: 'point' });
  var I = s.add('', 'fg'), run = 0; I.hide();
  /* a picture of a trial in a small jug, on its own sheet */
  function sheet() { I.del(); I = s.add(K.rect(432, 302, 416, 372, { f: P.white, pr: 1, r: 6 }) + K.path('M452,640L828,640', { w: 5 }) + '<g class="c"></g>', 'fg'); return I; }
  function put(svg, x, y, sc) { var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<g>' + svg + '</g>'; I.q('.c').appendChild(g); var n = new K.N(g, s); n.set({ x: x, y: y, sc: sc || 1 }); return n; }
  function thought(good, bad) { var g = put(K.ell(0, 0, 168, 118, { f: P.white, w: 5, dash: '14 11' }) + good, 640, 440); g.pop(); return s.wait(800).then(function () { if (bad) bad(); return g.hide(140); }); }
  function squirt(x, y0, y1, n, big) { s.sfx.pour(); var i = 0, all = []; for (i = 0; i < n; i++) (function (i) { var d = put(drop(), x + (i % 3 - 1) * (big ? 12 : 3), y0, big ? 1.1 : .8); d.set({ op: 0 }); all.push(s.wait(i * (big ? 45 : 80)).then(function () { return s.tween(220, function (k) { d.set({ y: K.lerp(y0, y1, k), op: 1 }); }, 'in'); }).then(function () { d.del(); })); })(i); return Promise.all(all); }
  function dip(x, y) { var g = put(strip(P.white, 30, 92), x, y - 120), on = function (ph) { g.html(strip(typeof ph === 'number' ? uiCol(ph) : P.white, 30, 92)); }; return { n: g, to: function (ph) { return g.to({ y: y }, 140).then(function () { return g.to({ y: y - 120 }, 150); }).then(function () { on(ph); s.sfx.pop(); }); }, set: on }; }
  function water(shown) { var me = ++run; sheet();
    function real(q) { var A = put(smallJug() + K.text('1 litre', 0, -24, { size: 26 }), 524, 640), B = put(K.path('M-92,-124L-80,0L80,0L92,-124Z', { f: P.glass, w: 0 }) + '<path class="lv" d="" fill="#8fcad0"/>' + K.path('M-96,-130L-80,0L80,0L96,-130', { w: 6 }), 720, 640), lv = function (k) { var y = -12 * k, x = 80 + 12 * k / 10.6; B.q('.lv').setAttribute('d', 'M' + -x + ',' + y.toFixed(1) + 'L-80,-3L80,-3L' + x + ',' + y.toFixed(1) + 'Z'); }, lab = put(K.tag('1 litre + 9 litres of water', 640, 334, { size: 26 }), 0, 0), D; lv(q ? 10 : .3); lab.hide();
      function end() { lv(10); D = put(strip(uiCol(-Math.log(.00432) / Math.LN10), 34, 96), 720, 400); lab.show(); put(K.tag('still red', 560, 448, { size: 30 }), 0, 0).pop(); }
      if (q) { A.html(emptyJug()); A.set({ x: 494 }); end(); return Promise.resolve(); } return A.to({ x: 560, y: 486, rot: 62 }, 200).then(function () { s.sfx.pour(); return s.tween(180, function (k) { lv(.3 + .7 * k); }); }).then(function () { A.html(emptyJug()); A.to({ x: 494, y: 640, rot: 0 }, 250); squirt(720, 380, 560, 8, true); return s.tween(520, function (k) { lv(1 + 9 * k); }, 'lin'); }).then(function () { end(); return s.wait(300); }); }
    if (shown) return real(true); I.pop(); return thought(K.g(drop(), { x: -90, y: -10, sc: 2.6 }) + K.arrow(-52, 0, 4, 0, { w: 9 }) + K.g(strip(UI.green, 40, 112), { x: 52, y: -56 })).then(function () { if (me === run) return real(); }); }
  function plenty(shown) { var me = ++run; sheet(); function real(q) { put(smallJug(), 590, 640, 1.25); var D = dip(620, 536), syr = put(syringe(1), 560, 496, .62); if (q) { D.set(12); return Promise.resolve(); } D.set(1.4); return s.wait(80).then(function () { s.tween(480, function (k) { syr.html(syringe(1 - k)); }, 'lin'); return squirt(560, 500, 580, 8, true); }).then(function () { return D.to(11.8); }).then(function () { put(K.tag('red', 760, 380, { size: 30, bg: UI.red, f: '#fff' }) + K.arrow(760, 410, 760, 458, { w: 9 }) + K.tag('purple', 760, 486, { size: 30, bg: UI.purple, f: '#fff' }), 0, 0).pop(); return s.wait(300); }); }
    if (shown) return real(true); I.pop(); return thought(K.g(strip(UI.purple, 40, 112), { x: -86, y: -56 }) + K.arrow(-46, 0, 4, 0, { w: 9 }) + K.g(crab(), { x: 76, y: 24, sc: 1.05 })).then(function () { if (me === run) return real(); }); }
  function steps(shown) { var me = ++run; sheet(); put(smallJug(), 590, 640, 1.25); var D = dip(620, 536), syr = put(syringe(1), 560, 496, .62), lab = put('', 0, 0), seq = [1.4, 1.5, 1.6, 1.9, 2.5]; function word(t) { lab.html(K.tag(t, 750, 420, { size: 34, bg: t === 'add' ? P.hi : P.paper })); }
    function tags() { lab.html(['add', 'test', 'add', 'test'].map(function (t, i) { return K.tag(t, 760, 350 + i * 72, { size: 30, bg: i % 2 ? P.paper : P.hi }) + (i < 3 ? K.arrow(760, 372 + i * 72, 760, 400 + i * 72, { w: 7, lw: 3 }) : ''); }).join('')); }
    D.set(1.4); if (shown) { syr.html(syringe(.4)); D.set(2.5); tags(); return Promise.resolve(); } I.pop(); var p = s.wait(200); [1, 2, 3].forEach(function (i) { p = p.then(function () { word('add'); syr.html(syringe(1 - i * .2)); return squirt(560, 500, 580, 2); }).then(function () { word('test'); return D.to(seq[i + 1]); }); }); return p.then(function () { if (me === run) tags(); return s.wait(200); }); }
  return { alt: 'Five strips hang in order on a line above the pH chart: red, yellow, green, blue-green, purple. Mr Tarn has a water hose and a drum of alkali. The water in the tank is close to the top.',
    say: function () { w.hop(1); s.wait(900).then(function () { t.pose('reach'); t.look(460, 420); return s.wait(900); }).then(function () { t.look(560, 560); }); },
    task: function () { w.pose('think'); w.mood('think'); w.walk(946, { face: -1 }); t.walk(338, { face: 1 }); t.pose('rest'); },
    choose: function (i, o, shown) { return [water, plenty, steps][i](shown); },
    right: function () { w.mood('happy'); w.pose('up'); t.mood('happy'); } };
},

/* 4. the jug: add, stir, dip */
function (s) {
  s.bg('shelter', shelter()); s.add(L.bench(392, 500, 590)); s.add(K.g(K.path('M-88,0L-78,-52L78,-52L88,0Z', { f: P.hi, pr: 1 }) + K.text('STOP AT 7', 0, -15, { size: 31, font: 'sign' }), { x: 712, y: 500 }));
  s.add(K.path('M826,592L786,770', { w: 24 }) + K.path('M826,592L786,770', { w: 15, s: P.hi }) + K.path('M826,592L786,770', { w: 15, s: P.ink, dash: '14 22', cap: 'butt' }));
  var n = 0, hist = [0], won = false, J = s.add(jug(490, 500, { lev: .8 })), M = s.add(K.path('M540,360C560,300 560,262 606,250', { w: 9 }) + K.path('M540,360C560,300 560,262 606,250', { w: 3, s: P.accent2 }) + K.rect(532, 352, 15, 118, { f: P.metal2, w: 4, r: 6 })), rod = s.add(K.line(0, -62, 0, 78, { w: 10 }) + K.line(0, -62, 0, 78, { w: 4, s: P.glass })), S = s.add(strip(uiCol(1.4), 26, 82)), sy = s.add(syringe(1)), dsp = s.add(''), rail = s.add('');
  rod.set({ x: 436, y: 398, rot: -12 }); S.set({ x: 512, y: 342 }); sy.set({ x: 462, y: 352 }); s.add(K.tag('1 litre from the tank', 528, 528, { size: 26 }), 'mid');
  var t = wetGear(s.actor('Mr Tarn', { x: 348, y: 616, sc: 1.15, pose: 'rest' })), w = s.actor('Wren', { x: 924, y: 686, sc: .93, dir: -1, goggles: true, pose: 'hips', layer: 'fg' }); t.at(437, 306, 'f', 1); t.look(480, 380);
  function view() { var ph = jugPH(n), c = uiName(ph); dsp.html(K.rect(600, 82, 388, 282, { f: P.ink, pr: 1, r: 10 }) + K.rect(616, 98, 126, 250, { f: P.paper, w: 0, r: 5 }) + K.g(strip(UI[c], 60, 164), { x: 679, y: 110 }) + K.text(c === 'blue-green' ? 'blue-\ngreen' : c, 679, c === 'blue-green' ? 302 : 326, { size: 30, lh: 27 }) + K.text('pH', 782, 166, { size: 38, f: P.paper }) + K.text(ph.toFixed(1), 894, 174, { size: 68, f: P.hi, font: 'num' }) + K.line(760, 214, 972, 214, { s: P.paper, w: 3, o: .5 }) + K.text('alkali added', 866, 254, { size: 29, f: P.paper }) + (function (v) { return K.text(v + ' cm³', 866, 316, { size: v.length > 4 ? 38 : 46, f: P.hi, font: 'num' }); })(String(Math.round(n * 5) / 100))); S.html(strip(UI[c], 26, 82)); sy.html(syringe(1 - n / 1000));
    var h = hist.slice(-15); rail.html(K.path('M618,384L988,384', { w: 5 }) + h.map(function (v, i) { return K.g(strip(uiCol(jugPH(v)), 19, 48), { x: 632 + i * 24.6, y: 380 }); }).join('')); }
  function add(k) { if (won || n + k > 1000) { if (!won) { s.sfx.no(); sy.shake(); } return; } n += k; hist.push(n); view(); var m = k >= 100 ? 7 : k >= 10 ? 3 : 1; for (var i = 0; i < m; i++) (function (i) { var d = s.add(drop(), 'mid'); d.set({ op: 0 }); s.wait(i * 34).then(function () { s.tween(170, function (q) { d.set({ x: 462, y: 356 + q * 24, sc: k >= 100 ? 1 : .7, op: 1 }); }, 'in').then(function () { d.del(); }); }); })(i); if (k >= 100) s.sfx.pour(); else s.sfx.drop();
    var id = add.id = {}; s.tween(420, function (q) { if (add.id === id) rod.set({ x: 436 + Math.sin(q * 12.57) * 12 }); }, 'lin'); s.tween(360, function (q) { if (add.id === id) S.set({ y: 342 - Math.sin(q * Math.PI) * 52 }); }); w.look(660, 220); w.mood(n > 432 ? 'shock' : n === 432 ? 'happy' : 'think'); }
  function fresh() { n = 0; hist = [0]; view(); J.to({ y: -14 }, 120).then(function () { J.to({ y: 0 }, 160, 'bounce'); }); s.sfx.splash(); w.mood('calm'); }
  view(); var back;
  return { alt: 'A clear jug holds one litre of water from the tank. Mr Tarn holds a syringe of alkali over it. A display shows a red strip, pH 1.4 and no alkali added. A card says: stop at 7. Wren stands behind a line.',
    say: function () { t.look(500, 400); w.pose('think'); },
    task: function () { w.pose('hips'); w.look(660, 220); },
    build: { label: 'STOP', mount: function (W) { var r = W.row(); [['Big squirt: 5\u00a0cm³', 100], ['Small squirt: 0.5\u00a0cm³', 10], ['One drop: 0.05\u00a0cm³', 1]].forEach(function (q) { var b = W.button(q[0], function () { add(q[1]); }); b.style.cssText = 'flex:1 1 92px;padding-left:6px;padding-right:6px'; r.appendChild(b); }); W.button('New jug', fresh, 'link'); },
      check: function () { if (!n) { s.sfx.no(); sy.shake(); return null; } if (n === 432) return true; var ph = jugPH(n); /* slip 0 says 'about pH 12' and 'big squirts': only when both are true */ if (n > 432) return ph >= 11.5 && hist.some(function (v, i) { return i && v > 432 && v - hist[i - 1] === 100; }) ? 0 : 2; return uiName(ph) === 'orange' ? 3 : 1; },
      solve: function () { n = 0; hist = [0]; [100, 100, 100, 100, 10, 10, 10, 1, 1].forEach(function (k) { n += k; hist.push(n); }); view(); } },
    wrong: function (i) { w.mood('worried'); w.pose('think'); if (i === 1) t.pose('think').then(function () { return s.wait(500); }).then(function () { t.at(437, 306); }); },
    right: function () { won = true; myStrips = hist.length <= 14 ? hist.slice() : null; w.mood('happy'); w.pose('up'); w.hop(3); t.mood('happy'); rail.pivot(803, 400); rail.to({ sc: 1.06 }, 160).then(function () { rail.to({ sc: 1 }, 200); }); },
    tall: true };
},

/* 5. the whole tank */
function (s) {
  s.bg('cliff5', shore('storm', 394)); var h = myStrips || [0, 100, 200, 300, 400, 410, 420, 430, 431, 432];
  s.add(K.path('M288,216L288,394M452,216L452,394', { w: 20 }) + K.path('M288,216L288,394M452,216L452,394', { w: 11, s: P.wood }) + K.path('M258,226L276,194L464,194L482,226Z', { f: P.wood2, pr: 1 }) + K.path('M300,196l-6,28M346,196l-3,28M392,196l3,28M438,196l6,28', { w: 3, o: .6 }));
  s.add(tank(668, 412, 184, 80, 1)); s.add(pool(440, 590, 120, 34) + pool(742, 582, 150, 40) + pool(938, 560, 76, 30) + pool(560, 680, 160, 36) + weed(668, 578, .8) + weed(980, 548, .6));
  var c1 = s.add(crab()), c2 = s.add(crab()), sn = s.add(snail()), st = s.add(star(30)); c1.set({ sc: .8 }); c2.set({ sc: .72 }); scuttle(s, c1, 742, 590, 60); scuttle(s, c2, 930, 560, 18); sn.set({ x: 440, y: 598, sc: .8 }); st.set({ x: 566, y: 680 });
  /* the trickle, over the rim and down to the pool */
  var tr = s.add(K.path('M812,414L812,488C814,500 826,516 824,536L818,566', { s: '#8fb9bd', w: 12 }) + K.path('M812,414L812,488C814,500 826,516 824,536L818,566', { s: '#e8f4f4', w: 7, dash: '20 9', cls: 'tr' })), T = s.add(strip(UI.green, 40, 96) + peg(2)); T.set({ x: 722, y: 408 });
  if (!s.RM) s.tick(function (t) { tr.q('.tr').setAttribute('stroke-dashoffset', (-t * 70 % 29).toFixed(1)); });
  ripples(s, [[742, 582, 200, 30], [440, 590, 150, 24], [750, 398, 110, 4], [818, 570, 20, 6]]); s.add(K.rain(90), 'fx');
  var row = s.add(K.path('M280,92Q640,104 1000,92', { w: 5 }) + K.tag('the jug', 352, 118, { size: 28 }) + h.map(function (v, i) { return K.g(strip(uiCol(jugPH(v)), 27, 66) + peg(1), { x: 442 + i * (520 / Math.max(9, h.length - 1)), y: 96 }); }).join(''), 'fx'), set5 = s.add('', 'fx'); set5.hide();
  var w = s.actor('Wren', { x: 368, y: 396, sc: .66, goggles: true, mood: 'happy', pose: 'pointup' }), t = wetGear(s.actor('Mr Tarn', { x: 588, y: 396, sc: .66, dir: 1, pose: 'rest' })), LX = [345, 455, 715, 825, 935];
  t.hold(K.g(syringe(.15), { sc: .42 }), { y: 20 });
  return { alt: 'The strip on the stone tank is green. Mr Tarn stands beside it in the rain in goggles, gloves and an apron. Wren watches from a shelter. Water starts to trickle over the edge. A crab walks about in the rock pool below.',
    say: function (j) { if (j === 0) { w.look(700, 110); } else { w.pose('rest'); w.look(600, 300); t.turn(-1); t.pose('hold'); } },
    cap: function () { t.turn(1); },
    do: function (done) { t.pose('rest'); s.tap({ x: 674, y: 400, w: 98, h: 112 }, 'The tank strip', function () { row.hide(200); s.sfx.whoosh(); T.hide(); set5.html(K.rect(288, 64, 704, 122, { f: P.paper, pr: 1, r: 6 }) + K.path('M300,80L980,80', { w: 5 }) + LX.map(function (x, i) { var q = PLACES[i]; return K.g(K.g(strip(UI[q[0]], 32, 70) + peg(1), { x: -24 }) + K.g(placeIcon(q[1]), { x: 26, y: 42, sc: .84 }), { x: x, y: 84 }); }).join('') + K.text('before', LX[0], 179, { size: 26 })); set5.show(200); var N = s.add(K.g(strip(UI.green, 32, 70) + peg(1), { x: -24 }) + K.g(placeIcon('tank'), { x: 26, y: 42, sc: .84 }) + K.text('now', 0, 95, { size: 26 }), 'fx'); N.set({ x: 746, y: 408 }); w.mood('happy'); N.to({ x: 590, y: 84 }, 700, 'io').then(function () { s.sfx.ok(); var b = s.add(K.rect(536, 68, 236, 116, { s: P.accent, w: 7, r: 10 }), 'fx'); b.pop(); w.pose('hold'); t.mood('happy'); return s.wait(1900); }).then(done); }); } };
},

/* 6. P, Q and R */
function (s) {
  s.bg('kitchen', kitchen()); var R = [['P', 3, 3], ['Q', 3, 2.4], ['R', 3, 5]], full = false;
  var tab = s.add(''), sc = s.add(''), X = [690, 768, 846];
  var seen = 0; function table(k) { k = seen = Math.max(seen, k); tab.html(K.grid(296, 84, [['', 62], ['pH before', 168], ['pH after\n1 minute', 168]], R.map(function (q, i) { return [q[0], q[1].toFixed(1), i < k ? q[2].toFixed(1) : '']; }), { size: 30, hs: 27, rh: 50 })); }
  table(0);
  var w = s.actor('Wren', { x: 606, y: 606, goggles: true, pose: 'rest', layer: 'mid' }), t = wetGear(s.actor('Mr Tarn', { x: 770, y: 606, pose: 'rest', layer: 'mid' }));
  s.add(L.bench(312, 482, 672));
  s.add(K.ell(478, 476, 86, 15, { f: P.white, pr: 1 }) + K.ell(478, 473, 64, 8, { w: 3, o: .5 }) + [426, 478, 530].map(function (x, i) { return K.path('M' + (x - 19) + ',462a19,9 0 0,1 38,0l0,9a19,9 0 0,1 -38,0Z', { f: '#fff', w: 4 }) + K.ell(x, 462, 19, 9, { f: '#fff', w: 3 }) + K.tag('PQR'[i], x, 428, { size: 28, pad: 8 }); }).join(''));
  s.add(X.map(function (x) { return K.path('M' + (x - 29) + ',422L' + (x - 24) + ',442L' + (x + 24) + ',442L' + (x + 29) + ',422Z', { f: '#8fcad0', w: 0 }) + K.path('M' + (x - 33) + ',410L' + (x - 24) + ',443L' + (x + 24) + ',443L' + (x + 33) + ',410', { w: 5 }); }).join('') + K.rect(640, 442, 256, 40, { f: P.accent2, pr: 1, r: 4 }) + X.map(function (x, i) { return K.text('PQR'[i], x, 473, { size: 31 }); }).join(''));
  var meter = s.add(K.g(K.rect(-46, -36, 92, 66, { f: P.accent, pr: 1, r: 8 }) + K.rect(-36, -26, 72, 38, { f: P.ink, w: 0, r: 4 }) + '<g class="v"></g>', { x: 944, y: 450 }) + '<g class="c"></g>'), probe = s.add(K.rect(-5, -28, 10, 40, { f: P.metal2, w: 4, r: 4 })); probe.set({ x: 908, y: 468 });
  function read(v) { meter.q('.v').innerHTML = K.text(v, 0, 5, { size: 30, f: P.hi, font: 'num' }); } read('3.0'); function cable() { meter.q('.c').innerHTML = K.path('M944,414C940,366 ' + (probe.x + 20) + ',370 ' + probe.x + ',' + (probe.y - 26), { w: 5 }); } cable();
  function mv(x, y, ms) { var a = probe.x, b = probe.y; return s.tween(ms || 260, function (k) { probe.set({ x: K.lerp(a, x, k), y: K.lerp(b, y, k) }); cable(); }); }
  var b = s.actor('Mrs Bell', { x: 346, y: 672, goggles: true, mood: 'worried', layer: 'fg' }); b.pose({ f: [-.34, .16], b: [-.2, .8] }, 0);
  function testAll() { if (full) return; full = true; var p = mv(908, 402, 160); R.forEach(function (q, i) { p = p.then(function () { t.at(X[i] - 14, 384); var c = s.add(K.circ(0, 0, 6, { f: '#fff', w: 3 })); return s.tween(300, function (k) { c.set({ x: X[i] - 10, y: 388 + k * 44 }); }, 'in').then(function () { c.del(); s.sfx.drop(); t.at(X[i] + 10, 398); return mv(X[i] + 10, 430); }); }).then(function () { read(q[2].toFixed(1)); table(i + 1); s.sfx.click(); return s.wait(420); }).then(function () { return mv(X[i] + 10, 406, 160); }); }); return p.then(function () { t.pose('rest'); return mv(908, 468, 300); }).then(function () { read('pH'); }); }
  /* pH 0 to 7 only, drawn to scale: where each dish started and where it went */
  function scale(list) { var x0 = 766, u = 40, y = 250, X0 = function (v) { return x0 + (v - 2) * u; }; sc.html(K.rect(706, 84, 284, 226, { f: P.white, pr: 1, r: 4 }) + [2, 3, 4, 5, 6, 7].map(function (v) { return K.line(X0(v), y, X0(v), y + 9, { w: 4 }) + K.text(v, X0(v), y + 38, { size: 27 }); }).join('') + K.line(X0(2), y, X0(7), y, { w: 5 }) + K.text('pH', 734, y + 10, { size: 27 }) + K.line(X0(3), 100, X0(3), y, { w: 3, dash: '6 8', o: .6 }) + list.map(function (i) { var q = R[i], yy = 124 + i * 46, a = X0(q[1]), e = X0(q[2]); return K.text(q[0], 734, yy + 11, { size: 31 }) + K.circ(a, yy, 8, { f: P.ink, w: 0 }) + (q[2] === q[1] ? '' : K.arrow(a, yy, e, yy, { w: 9, head: 15, c: q[2] > q[1] ? P.green : P.accent })); }).join('')); sc.pop(); }
  var sweet; function sour() { if (sweet) return; sweet = s.add(K.g(K.path('M-34,0L-60,-20L-54,0L-60,20ZM34,0L60,-20L54,0L60,20Z', { f: P.accent2, w: 4 }) + K.ell(0, 0, 36, 22, { f: P.hi, pr: 1 }) + K.text('SOUR', 0, 9, { size: 26, font: 'sign' }), { x: 478, y: 374 }), 'fx'); sweet.pop(); }
  return { alt: 'A warm kitchen. Mrs Bell, the cook, has a hand on her chest. A saucer holds three small round white things, labelled P, Q and R. Far from it, on a tray, are three small dishes and a pH meter. A table gives the pH of each dish before the crumb, then 1 minute after. P: 3.0, then 3.0. Q: 3.0, then 2.4. R: 3.0, then 5.0.',
    say: function (j) { if (j === 1) { b.pose('rest'); w.pose('behind'); t.pose('pointup'); } else { s.wait(900).then(function () { b.pose({ b: [-.34, .16], f: [.9, .3] }); }); } },
    cap: function () { t.pose('rest'); testAll(); }, task: function () { w.mood('think'); w.look(480, 200); },
    choose: function (i, o, shown) { if (shown) { table(3); scale([0, 1, 2]); return; } if (i === 0) { scale([1]); return s.wait(900).then(function () { sour(); w.mood('shock'); return s.wait(700); }); } if (i === 1) { scale([2]); return s.wait(1300); } scale([0, 1, 2]); return s.wait(800); },
    right: function () { table(3); b.mood('calm'); w.mood('happy'); } };
},

/* 7. a tank and a stomach */
function (s) {
  s.bg('kitchen', kitchen()); var B = s.add(K.rect(320, 78, 640, 300, { f: P.white, pr: 1, r: 4 }) + K.line(640, 96, 640, 362, { w: 4, dash: '4 12' }) + K.circ(338, 94, 6, { f: P.accent, w: 3 }) + K.circ(942, 94, 6, { f: P.accent, w: 3 }));
  B.set({ y: -18 });
  /* both drawings use the same water colour, so that the match is easy to see */
  s.add(K.path('M384,196L384,340L576,340L576,196', { f: P.white, w: 15, s: P.stone2 }) + K.path('M392,226L568,226L568,332L392,332Z', { f: WATER, w: 0 }) + K.path('M392,226q22,-8 44,0t44,0t44,0t44,0', { w: 4 }) + K.g(syringe(.6), { x: 480, y: 204, sc: .5 }) + K.g(drop(), { x: 480, y: 250 }) + K.text('tank', 576, 130, { size: 32 })).set({ y: -24 });
  /* stomach seen from the front: gullet in at the top, round part up on the right, way out on the left */
  s.add(K.path('M712,290C682,288 674,306 674,342', { w: 24, cap: 'butt' }) + K.path('M748,104L748,168C748,196 764,214 758,240C752,262 728,270 704,274L704,306C734,312 746,340 800,338C868,334 904,276 900,212C897,168 868,146 838,150C812,154 804,172 792,166C786,162 784,150 784,140L784,104', { f: '#f0a99a', w: 7 }) + K.path('M768,232C768,262 748,279 714,283L714,297C744,301 760,326 800,326C858,322 888,274 888,232q-30,-8 -60,0t-60,0Z', { f: WATER, w: 4 }) + K.path('M711,290C682,288 674,306 674,342', { w: 13, s: '#f0a99a', cap: 'butt' }) + K.text('stomach', 864, 123, { size: 29 })).set({ y: -24 });
  var pill = s.add(K.g(K.path('M-19,-5a19,9 0 0,1 38,0l0,9a19,9 0 0,1 -38,0Z', { f: '#fff', w: 4 }) + K.ell(0, -5, 19, 9, { f: '#fff', w: 3 }))), lab = s.add('', 'fx'); pill.set({ x: 766, y: 92 });
  var BENCH = s.add(L.bench(312, 486, 672) + K.g(K.path('M-76,0L-72,-112L-58,-104L-44,-114L-28,-104L-10,-114L8,-104L26,-114L44,-104L60,-114L72,-106L76,0Z', { f: '#d9b27c', pr: 1 }) + K.text('For the\npharmacy', 0, -62, { size: 29, lh: 30 }), { x: 744, y: 486 }) + K.g(K.path('M-20,-66L-16,0L16,0L20,-66Z', { f: P.glass, pr: 1 }) + K.path('M-18,-44L-16,0L16,0L18,-44Z', { f: '#8fcad0', w: 0 }) + K.path('M-20,-66L-16,0L16,0L20,-66', { w: 5 }), { x: 600, y: 486 }));
  var w = s.actor('Wren', { x: 936, y: 676, dir: -1, mood: 'happy', layer: 'fg', pose: 'reach' }), b = s.actor('Mrs Bell', { x: 348, y: 676, mood: 'worried', layer: 'fg' }); w.hold(K.g(K.rect(-5, -40, 10, 50, { f: P.accent2, w: 4 }) + K.path('M-5,-40l5,-14l5,14z', { f: P.paper, w: 3 }), { rot: -20 })); b.pose({ f: [-.34, .16], b: [-.2, .8] }, 0);
  var t = s.actor('Mr Tarn', { x: 484, y: 612, dir: -1, layer: 'mid', pose: 'hold' }); BENCH.front(); t.look(470, 480);
  t.hold(K.g(K.rect(-40, -34, 80, 56, { f: P.blue, pr: 1, r: 3 }) + K.rect(-33, -24, 66, 26, { f: P.paper, w: 4 }) + K.text('TABLETS', 0, -6, { size: 13, cls: 'deco' }), {}), { x: -8, y: -6 });
  function fall() { return pill.to({ y: 168 }, 600, 'in').then(function () { s.sfx.drop(); return pill.to({ x: 824, y: 272, rot: 12 }, 600, 'out'); }); }
  return { alt: 'Wren has drawn two pictures side by side: a stone tank with drops falling in, and a stomach with a tablet going down into it. On the table are a bag marked for the pharmacy and a new packet.',
    enter: function () { w.at(846, 430, 'f', 1); s.wait(300).then(function () { b.pose({ f: [.08, -.34], b: [-.2, .8] }); return s.wait(600); }).then(function () { s.sfx.pop(); b.pose('rest'); b.mood('calm'); return fall(); }); },
    say: function () { b.look(790, 250); }, task: function () { w.pose('rest'); },
    model: function () { b.mood('happy'); w.mood('happy'); pill.set({ x: 824, y: 272, rot: 12 }); lab.html([['acid', 442, 300, P.paper], ['alkali', 410, 128, P.hi], ['acid', 700, 222, P.paper]].map(function (q) { return K.tag(q[0], q[1], q[2], { size: 27, bg: q[3] }); }).join('') + K.arrow(448, 142, 468, 166, { w: 6, lw: 3 }) + K.arrow(728, 246, 776, 272, { w: 6, lw: 3 }) + K.tag('base', 880, 354, { size: 27, bg: P.hi }) + K.arrow(858, 334, 836, 312, { w: 6, lw: 3 })); lab.set({ y: -24 }); lab.pop(); s.sfx.ok(); } };
},

/* 8. sun on the pools */
function (s) {
  s.bg('pools8', shore('day', 262)); s.add(L.boat(966, 366, .8, { f: P.blue }));
  s.add(tank(668, 280, 184, 76, 26) + [['M706,300C700,240 676,214 640,222'], ['M622,206C660,150 850,150 872,236S890,316 916,322']].map(function (q) { return K.path(q[0], { w: 20 }) + K.path(q[0], { w: 11, s: P.green }); }).join('') + K.rect(592, 200, 50, 62, { f: P.accent, pr: 1, r: 5 }) + K.circ(617, 232, 13, { f: P.metal, w: 4 }) + K.path('M592,214L572,200L566,180', { w: 9 }));
  s.add(pool(640, 502, 214, 58) + pool(360, 462, 80, 24) + pool(900, 480, 70, 22) + pool(640, 656, 170, 34) + weed(470, 490, .8) + weed(800, 496, .9) + weed(372, 452, .6));
  var crew = s.actor('Extra1', { x: 528, y: 264, sc: .72, pose: 'rest', look: { h: 'adult', skin: 4, hair: 'short', hc: '#1d1512', top: 'overalls', tc: '#2c86b8', shirt: '#f4ead2', boots: '#3a2c22', hat: 'beanie', hatc: '#dc4a2b' }, goggles: true, gloves: true, layer: 'mid' }); 
  crew.at(566, 180, 'f', 1);
  var refl = s.add('<clipPath id="rf8"><ellipse cx="520" cy="505" rx="78" ry="44"/></clipPath><g clip-path="url(#rf8)" opacity=".5">' + K.g(K.parrotSVG(), { x: 500, y: 470, sc: [.8, -.62] }) + '</g>');
  var st = s.add(star(46)), c = s.add(crab()), sn = s.add(snail()); st.set({ x: 690, y: 502, rot: -8 }); scuttle(s, c, 598, 528, 10); c.set({ sc: .68 }); sn.set({ x: 790, y: 516 });
  var g = s.actor('Bosun', { x: 500, y: 462, sc: .8 }); g.look(520, 560);
  var w = s.actor('Wren', { x: 356, y: 676, mood: 'happy', pose: 'up', layer: 'fg' }), t = s.actor('Mr Tarn', { x: 934, y: 676, dir: -1, pose: 'rest', layer: 'fg' });
  return { alt: 'The next day, in the sun. A starfish, a crab and a snail are in the rock pools. Bosun the parrot looks at himself in the water. The crew of a boat pump out the stone tank through a hose.',
    enter: function () { s.wait(300).then(function () { g.hop(1); }); }, say: function (j) { if (j === 0) { w.hop(2); } else { w.pose('rest'); t.pose('pointup'); } },
    do: function (done) { t.pose('rest'); w.look(680, 500); s.tap({ x: 690, y: 502, r: 56 }, 'The starfish', function () { splashAt(s, 690, 498); s.tween(900, function (k) { st.set({ y: 502 - Math.sin(k * 3.14) * 130, rot: -8 + 360 * k, sc: 1 + Math.sin(k * 3.14) * .5 }); }, 'lin').then(function () { splashAt(s, 690, 498); st.set({ rot: -8, sc: 1 }); w.pose('up'); w.hop(2); t.pose('wave'); g.pose('flap'); g.hop(2); return s.wait(1000); }).then(done); }); } };
}
] } });

/* syringe of alkali, tip at 0,0, pointing down. k = how full, 0 to 1. No needle */
function syringe(k) { var h = 126 * k; return K.rect(-5, -24, 10, 24, { f: P.metal, w: 4 }) + K.rect(-25, -158, 50, 136, { f: P.white, w: 0, r: 5 }) + K.rect(-22, -24 - h, 44, h, { f: '#dbe9ea', w: 0 }) + K.rect(-6, -42 - h - 102, 12, 110, { f: P.metal2, w: 4 }) + K.rect(-22, -38 - h, 44, 14, { f: P.ink, w: 0 }) + K.rect(-24, -152 - h, 48, 12, { f: P.metal2, w: 4, r: 4 }) + K.path('M25,-50l-14,0M25,-76l-14,0M25,-102l-14,0M25,-128l-14,0', { w: 3 }) + K.rect(-25, -158, 50, 136, { w: 5, r: 5 }) + K.path('M-38,-158L38,-158', { w: 9 }); }
})();
