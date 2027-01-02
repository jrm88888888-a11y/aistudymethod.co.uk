/* P1, chapter 3: The swing that never stops */
(function () {
var K = window.K, P = K.P, L = K.place, SC = .76;

/* ---- the swing. Every picture of it is worked out from one number: h, the height of the seat in cm ----
   Y = { x, y: the hook, L: chain length, u: units for 1 cm, g: ground line }. The red dot on the seat is the point that is measured. */
var A1 = { x: 690, y: 92, L: 310, u: 1.5, g: 452 }, A2 = { x: 830, y: 92, L: 250, u: 1.2, g: 430 };
function ang(Y, h) { return Math.acos(K.clamp(1 - h * Y.u / Y.L, -1, 1)) * 180 / Math.PI; }
function yOf(Y, h) { return Y.y + Y.L - h * Y.u; }
function dotAt(Y, h, side) { var a = ang(Y, h) * Math.PI / 180; return [Y.x - (side || 1) * Math.sin(a) * Y.L, Y.y + Math.cos(a) * Y.L]; }
var KEEP = .92, OILED = .955;
function back(n, q) { return 100 * Math.pow(q || KEEP, n); }

function chain(x1, y1, x2, y2) { return K.line(x1, y1, x2, y2, { w: 11 }) + K.line(x1, y1, x2, y2, { w: 3, s: P.metal2, cap: 'butt' }) + K.line(x1, y1, x2, y2, { w: 7, s: P.white, dash: '11 6', cap: 'butt' }); }
function bag() { return K.path('M-31,-6C-40,-26 -36,-52 -25,-60L25,-60C36,-52 40,-26 31,-6Z', { f: '#dcb878' }) + K.shade('M6,-60L25,-60C36,-52 40,-26 31,-6L4,-6C14,-26 14,-44 6,-60Z', 2) + K.path('M-24,-60C-34,-76 -14,-74 0,-70C14,-74 34,-76 24,-60Z', { f: '#dcb878', w: 4 }) + K.path('M-36,-22L36,-22M-34,-44L34,-44', { w: 9 }) + K.path('M-36,-22L36,-22M-34,-44L34,-44', { w: 3, s: P.accent2 }); }
function swingSVG(Y, o) { o = o || {}; return chain(-5, 6, -31, Y.L - 2) + chain(5, 6, 31, Y.L - 2) + K.g(bag(), { y: Y.L }) + K.rect(-43, Y.L - 8, 86, 16, { f: P.wood, r: 3 }) + K.circ(0, Y.L, 8, { f: P.accent, w: 4, s: P.white }) + K.circ(0, Y.L, 10, { w: 3 }); }
function frame(Y, o) { o = o || {}; var w = (Y.g - Y.y) * .42, t = Y.y - 26, s = ''; [-1, 1].forEach(function (i) { var x2 = Y.x + i * w; s += K.line(Y.x + i * 8, t, x2, Y.g, { w: 25 }) + K.line(Y.x + i * 8, t, x2, Y.g, { w: 15, s: P.paper, cap: 'butt' }) + K.line(Y.x + i * 8, t, x2, Y.g, { w: 15, s: P.accent, dash: '26 26', cap: 'butt' }) + K.rect(x2 - 30, Y.g - 8, 60, 16, { f: P.metal2, r: 3 }); });
  s += K.rect(Y.x - 34, t - 20, 68, 34, { f: P.accent2, pr: 1, r: 6 }) + K.circ(Y.x, t - 3, 7, { f: P.ink, w: 0 });
  /* the hook: a big J of steel under the beam */
  var j = 'M' + Y.x + ',' + (t + 12) + 'l0,10c20,4 20,30 0,30c-12,0 -17,-8 -15,-16'; s += K.path(j, { w: 15 }) + K.path(j, { w: 7, s: o.oil ? P.hi : P.metal2 }) + (o.oil ? K.path('M' + (Y.x + 30) + ',' + (Y.y - 8) + 'l14,-6M' + (Y.x + 32) + ',' + (Y.y + 8) + 'l16,2M' + (Y.x - 28) + ',' + (Y.y - 8) + 'l-14,-6M' + (Y.x - 30) + ',' + (Y.y + 8) + 'l-16,2', { w: 5, s: P.hi }) : ''); return s; }
/* the height post. 74 wide, right edge at Y.x - 294 */
var PX = 322;
function post(Y, o) { o = o || {}; var x = PX, top = yOf(Y, 131), i, s = K.rect(x + 26, yOf(Y, 0) + 20, 22, Y.g - yOf(Y, 0) - 14, { f: P.wood2 }) + K.rect(x, top, 74, yOf(Y, 0) - top + 24, { f: P.wood, pr: 1, r: 4 }) + K.text('cm', x + 29, top + 27, { size: 27, f: P.white });
  for (i = 0; i <= 120; i += 10) s += K.line(x + 74 - (i % 50 ? 11 : 20), yOf(Y, i), x + 74, yOf(Y, i), { w: i % 50 ? 3 : 5, s: P.white, cap: 'butt' });
  [0, 50, 100].forEach(function (v) { s += K.text(v, x + 27, yOf(Y, v) + 9, { size: 26, f: P.white }); });
  if (o.chalk !== false) s += K.path('M' + (x + 61) + ',' + yOf(Y, 100) + 'q7,-4 14,0t14,-1', { w: 15 }) + K.path('M' + (x + 61) + ',' + yOf(Y, 100) + 'q7,-4 14,0t14,-1', { w: 8, s: '#fff' });
  if (o.red) s += K.line(x - 6, yOf(Y, 10), x + 82, yOf(Y, 10), { w: 14 }) + K.line(x - 6, yOf(Y, 10), x + 82, yOf(Y, 10), { w: 8, s: P.red });
  return s; }
/* picket fence across the whole picture, between the people and the swing */
function fence(o) { o = o || {}; var y = o.y || 480, s = '', x, g = o.gate; for (x = -30; x < 1310; x += 46) { if (g && x > g - 86 && x < g + 78) continue; s += K.path('M' + x + ',' + (y + 84) + 'l0,-76l14,-13l14,13l0,76Z', { f: P.paper, w: 4 }); } function rail(a, b) { return [20, 54].map(function (d) { return K.rect(a, y + d, b - a, 12, { f: P.accent2, w: 4 }); }).join(''); } return s + (g ? rail(-40, g - 78) + rail(g + 78, 1320) : rail(-40, 1320)); }
/* the field at night */
function field(o) { o = o || {}; return L.sky('night', { mx: 1150, my: 120, stars: 70, seed: 4 }) + K.hills(400, 60, 2, '#31497a') + K.wheel(110, 250, 150) + K.tent(1180, 452, 250, 260) + (o.tent === false ? '' : K.tent(250, 452, 130, 130, { a: P.blue, b: P.paper, door: false })) + K.grass(440, 330, { f: '#2f5a50' }) + K.bulbs(-30, -4, 640, 4, 14, 26) + K.bulbs(640, 4, 1320, -6, 14, 26); }

/* builds the yard. Returns the swing with set(h, side) and run(from, to, keep, ms) in swings */
function yard(s, Y, o) {
  o = o || {}; var fr = s.add(frame(Y, o)), lay = s.add(''), po = o.post === false ? null : s.add(post(Y, o)), rope = s.add(''), sw = s.add(swingSVG(Y)), api = { node: sw, Y: Y, fr: fr, post: po, rope: rope, lay: lay };
  s.add(fence(o)); sw.set({ x: Y.x, y: Y.y });
  api.set = function (h, side) { api.h = h; sw.set({ rot: ang(Y, h) * (side || 1) }); return api; };
  /* n counts whole swings (there and back). At every whole n the seat is back on the left at exactly keep^n of 100 cm */
  api.at = function (n, q, base) { var h = base ? base * Math.pow(q || KEEP, n) : back(n, q); sw.set({ rot: ang(Y, h) * Math.cos(n * 2 * Math.PI) }); };
  api.tk = 0; api.run = function (a, b, q, ms, each) { var l = -1, my = ++api.tk; return s.tween(ms, function (k) { if (api.tk !== my) return; var n = K.lerp(a, b, k); api.at(n, q); var half = Math.floor(n * 2 + .5); if (half !== l) { l = half; if (b - a < 3) s.sfx.whoosh(); } each && each(n); }, 'lin'); };
  api.sway = function (h, sec) { var go = s.tick(function (t) { sw.set({ rot: ang(Y, h) * Math.cos(t * 6.283 / (sec || 2.6)) }); }); if (s.RM) { go(); sw.set({ rot: ang(Y, h) }); } return go; };
  return api;
}
/* a round close-up of the height post. 1 cm = 9 units. c: cm in the middle; dot, chalk, red: heights */
function lens(x, y, o) { var r = 118, k = o.k || 9, id = 'lens' + Math.round(x) + o.c, Yy = function (v) { return -(v - o.c) * k; }, s = '<clipPath id="' + id + '"><circle r="' + r + '"/></clipPath><g clip-path="url(#' + id + ')"><rect x="-130" y="-130" width="260" height="260" fill="' + P.sky + '"/>' + K.rect(-140, -140, 130, 280, { f: P.wood, w: 5 }), v;
  for (v = Math.ceil(o.c - 124 / k); v <= o.c + 124 / k; v++) if (v >= 0) s += K.line(v % 10 ? v % 5 ? -24 : -32 : -44, Yy(v), -12, Yy(v), { w: v % 10 ? 3 : 6, s: P.white, cap: 'butt' }) + (v % 10 ? '' : K.text(v, -74, Yy(v) + 11, { size: 31, f: P.white }));
  if (o.chalk) s += K.path('M-34,' + Yy(o.chalk) + 'q16,-5 32,0t34,-1', { w: 17 }) + K.path('M-34,' + Yy(o.chalk) + 'q16,-5 32,0t34,-1', { w: 10, s: '#fff' });
  if (o.red) s += K.line(-40, Yy(o.red), 22, Yy(o.red), { w: 15 }) + K.line(-40, Yy(o.red), 20, Yy(o.red), { w: 8, s: P.red });
  s += K.line(-12, Yy(o.dot), 62, Yy(o.dot), { w: 4, s: P.hi, dash: '9 7' }) + K.g(K.rect(-44, -12, 88, 24, { f: P.wood, r: 4, w: 5 }), { x: 84, y: Yy(o.dot), rot: o.tilt || 50 }) + K.circ(78, Yy(o.dot), 13, { f: P.accent, w: 5, s: P.white }) + K.circ(78, Yy(o.dot), 16, { w: 3 });
  if (o.gap) s += K.path('M14,' + Yy(o.chalk) + 'L14,' + Yy(o.dot) + 'M4,' + (Yy(o.dot) - 1) + 'l20,0M4,' + (Yy(o.chalk) + 7) + 'l20,0', { w: 5, s: P.hi }) + K.text(o.gap, 60, (Yy(o.chalk) + Yy(o.dot)) / 2 - 2, { size: 30, f: P.white });
  s += '</g>' + K.circ(0, 0, r, { w: 15 }) + K.circ(0, 0, r, { w: 7, s: P.accent2 }); return K.g(s + (o.tag ? K.tag(o.tag, 74, r - 2, { size: 31, bg: P.hi }) : ''), { x: x, y: y }); }
/* beam from the post to the close-up. It runs under the seat, so that the red dot stays clear. a, b: where it meets the rim (degrees, clockwise from the right) */
function cone(x, y, px, py, a, b) { function q(d) { d *= Math.PI / 180; return (x + 118 * Math.cos(d)).toFixed(1) + ',' + (y + 118 * Math.sin(d)).toFixed(1); } return K.path('M' + px + ',' + py + 'L' + q(a == null ? 192 : a) + 'L' + q(b == null ? 132 : b) + 'Z', { f: P.hi, w: 4, o: .5 }); }

/* ---- people who have no name ---- */
var HC = ['#2a1a16', '#a9522a', '#d8d2c8', '#5a3820', '#c9883a', '#1d1512'];
function folk(i) { return { h: ['adult', 'kid', 'adult', 'teen'][i % 4], skin: K.folk(46 + i)[0], hair: ['bun', 'puffs', 'short', 'bob', 'curls', 'mop'][i % 6], hc: K.folk(46 + i)[1], top: ['coat', 'jumper', 'anorak', 'cardigan', 'raincoat'][i % 5], tc: [P.green, P.violet, P.orange, P.blue, P.rose][i % 5], legs: '#3b3550', boots: '#3a2420', voice: 1, scarf: i % 3 === 0 ? P.accent : null }; }
function person(s, i, x, y, o) { o = o || {}; return s.actor('Extra' + (o.id || i), Object.assign({ look: Object.assign(folk(i), o.look || {}), x: x, y: y, sc: SC, dir: x > 640 ? -1 : 1 }, o)); }
function ticket(t) { return K.g(K.path('M-22,-13L22,-13L22,-4A5,5 0 0,0 22,5L22,13L-22,13L-22,5A5,5 0 0,0 -22,-4Z', { f: P.hi, w: 4 }) + (t ? K.text(t, 0, 11, { size: 29 }) : K.path('M-8,-5L10,-5M-8,4L6,4', { w: 3 })), {}); }
/* someone in the front row, seen from behind, waving a ticket */
function behind(i, x, y, o) { o = o || {}; var c = [P.green, P.violet, P.orange, P.blue, P.rose, P.accent2][i % 6], hc = K.folk(41 + i)[1], sk = K.SKIN[K.folk(41 + i)[0]], up = o.up !== false; return K.g((up ? K.limb([[34, 46], [62, 12], [52, -34]], 20, c)[0] + K.circ(52, -42, 13, { f: sk }) + K.g(ticket(), { x: 56, y: -64, rot: -14 + i * 9 % 30 }) : '') + K.path('M-56,130C-60,50 -44,30 0,30C44,30 60,50 56,130Z', { f: c, pr: 1 }) + K.shade('M14,32C48,34 60,56 56,130L10,130C26,90 26,60 14,32Z', 2) + K.rect(-12, 14, 24, 22, { f: sk, w: 0 }) + K.path('M-36,2C-42,-44 -20,-58 0,-58C22,-58 42,-44 36,2C30,26 -30,26 -36,2Z', { f: hc }) + (i % 3 === 1 ? K.path('M-38,-16C-40,-62 40,-62 38,-16Z', { f: c }) + K.circ(0, -58, 11, { f: P.paper }) : i % 3 === 2 ? K.path('M-16,18C-30,40 -18,62 -4,58C6,44 10,30 8,16Z', { f: hc }) : ''), { x: x, y: y }); }
function crowd(s, xs, y, o) { var ns = xs.map(function (x, i) { var n = s.add(behind(i + (o && o.k || 0), x, y + i % 2 * 14, o), 'fg'); return n; }); if (!s.RM) s.tick(function (t) { ns.forEach(function (n, i) { n.set({ y: Math.sin(t * 5 + i * 1.9) * 5 }); }); }); return ns; }

/* ---- words on paper ---- */
function fit(t, w, max) { var z = max || 40, q = K.tw(t, z, 800, 'sl-fair'); return q > w ? z * w / q : z; }
function sign(t, x, y, w, max, f) { return K.text(t, x, y, { size: Math.round(fit(t, w, max) * 10) / 10, font: 'sign', f: f || P.accent }); }
function oldPoster(x, y) { return K.rect(x, y, 334, 250, { f: P.paper, pr: 1, r: 4 }) + K.rect(x + 9, y + 9, 316, 232, { w: 4, s: P.accent }) + sign('THE EVERLASTING', x + 167, y + 48, 292, 40) + sign('SWING!', x + 167, y + 90, 292, 42) + K.text('Energy is never lost,\nso it NEVER stops!', x + 167, y + 128, { size: 28 }) + K.text('£1. Double your money\nback if it does!', x + 167, y + 198, { size: 27, f: P.accent }); }
function pencil() { return K.g(K.rect(-4, -40, 8, 44, { f: P.accent2, w: 4 }) + K.path('M-4,4l4,11l4,-11z', { f: P.paper, w: 3 })); }
function oilcan() { return K.path('M-22,26L22,26L16,-8L-16,-8Z', { f: P.green, w: 5 }) + K.path('M-16,-8C-12,-22 12,-22 16,-8', { f: P.metal, w: 5 }) + K.path('M4,-20L40,-50', { w: 9 }) + K.path('M4,-20L40,-50', { w: 3, s: P.metal }); }
function bear(x, y, sc) { var c = '#c98745', d = '#eccf96'; return K.g(K.circ(-46, -164, 21, { f: c }) + K.circ(46, -164, 21, { f: c }) + K.circ(-46, -164, 9, { f: d, w: 0 }) + K.circ(46, -164, 9, { f: d, w: 0 }) + K.ell(0, -48, 60, 54, { f: c, pr: 1 }) + K.ell(0, -42, 34, 34, { f: d, w: 4 }) + K.ell(-60, -66, 18, 32, { f: c }) + K.ell(60, -66, 18, 32, { f: c }) + K.ell(-42, -12, 30, 20, { f: c }) + K.ell(42, -12, 30, 20, { f: c }) + K.ell(-50, -12, 13, 11, { f: d, w: 3 }) + K.ell(50, -12, 13, 11, { f: d, w: 3 }) + K.ell(0, -124, 58, 50, { f: c }) + K.ell(0, -108, 25, 19, { f: d, w: 4 }) + K.ell(0, -117, 9, 6, { f: P.ink, w: 0 }) + K.path('M0,-112l0,8M-10,-100q10,8 20,0', { w: 4 }) + K.circ(-22, -132, 6, { f: P.ink, w: 0 }) + K.circ(22, -132, 6, { f: P.ink, w: 0 }) + K.path('M0,-78L-30,-92L-30,-62ZM0,-78L30,-92L30,-62Z', { f: P.accent, w: 4 }) + K.circ(0, -78, 8, { f: P.accent, w: 4 }), { x: x, y: y, sc: sc || 1 }); }

/* ---- the screen with four moments ---- native size: x 284-996, y 64-644 */
var ROWS = [['START, held at the mark', [500, 0, 0]], ['AFTER 1 SWING, at its highest point', [460, 0, 40]], ['SWING 5, at the lowest point', [0, null, 150]], ['AFTER 11 SWINGS, at its highest point', [null, 0, 300]]];
var BX = [312, 502, 700], BW = 116, RY = [212, 298, 384, 470];   /* RY = top of each bar */
function storeCol(j) { return [P.blue, P.yellow, P.red][j]; }
function screenSVG() {
  var s = K.rect(560, 640, 30, 70, { f: P.metal2 }) + K.rect(690, 640, 30, 70, { f: P.metal2 }) + K.rect(284, 56, 712, 592, { f: P.ink, pr: 1, r: 14 }) + K.rect(296, 68, 688, 568, { f: P.white, r: 6, w: 4 });
  [['gravitational:', 'raised things'], ['kinetic:', 'moving things'], ['thermal:', 'the hook', 'and the air']].forEach(function (h, j) { s += K.rect(BX[j], 77, 176, 11, { f: storeCol(j), w: 3 }) + h.map(function (t, i) { return K.text(t, BX[j], 112 + i * 25, { size: 27, a: 'l', weight: i ? 700 : 800 }); }).join(''); });
  ROWS.forEach(function (r, i) { var y = RY[i]; s += (i % 2 ? '' : K.rect(299, y - 39, 682, 84, { f: P.paper, w: 0 }));
  });
  BX.forEach(function (x) { for (var v = 0; v <= 500; v += 100) { var X = x + v / 500 * BW; RY.forEach(function (y) { s += K.line(X, y - 2, X, y + 36, { w: 2.5, o: .28 }); }); s += K.line(X, 531, X, 540, { w: 4 }); } s += K.line(x, 531, x + BW, 531, { w: 4 }) + K.text('0', x + 2, 566, { size: 27 }) + K.text('500 J', x + BW, 566, { size: 27 }); });
  ROWS.forEach(function (r, i) { var y = RY[i]; s += K.text(r[0], 310, y - 11, { size: 27, a: 'l' }); r[1].forEach(function (v, j) { if (v == null) return; s += barSVG(j, i, v); }); });
  s += '<g class="tot"></g><g class="cov"></g>' + K.text('gravitational store counted from the lowest point', 640, 613, { size: 27, weight: 700 });
  return s; }
function barSVG(j, i, v, o) { var x = BX[j], y = RY[i]; o = o || {}; return (v ? K.rect(x, y, v / 500 * BW, 32, { f: storeCol(j), w: 4 }) : K.line(x, y, x, y + 32, { w: 6 })) + K.text(v, x + BW + 7, y + 27, { size: 30, a: 'l', f: o.f }); }
function screenBack() { return K.rect(560, 640, 30, 70, { f: P.metal2 }) + K.rect(690, 640, 30, 70, { f: P.metal2 }) + K.rect(284, 56, 712, 592, { f: P.metal2, pr: 1, r: 14 }) + K.shadeR(640, 60, 350, 584, 1) + K.path('M340,140l140,0M340,170l140,0M340,200l140,0M800,140l140,0M800,170l140,0M800,200l140,0', { w: 8 }) + K.path('M640,300l-46,74l38,0l-16,62l58,-84l-38,0l18,-52z', { f: P.hi }); }

/* ---- the graph. Curves are worked out: 92% kept on each swing before the oil, 95.5% with oil ---- */
function curve(q, a, b) { var p = [], n; for (n = a || 0; n <= (b == null ? 40 : b) + .001; n += .5) p.push([n, back(n, q)]); return p; }

/* ---- catalogue machines, centred on 0,0, inside 300 x 190 ---- */
function torch() { var sp = 'M-70,0', i, a; for (i = 1; i <= 60; i++) { a = i / 60 * 6.283 * 3.2; sp += 'L' + (-70 + Math.cos(a) * i * .42).toFixed(1) + ',' + (Math.sin(a) * i * .42).toFixed(1); }
  return '<g class="beam" opacity="0">' + K.path('M62,-34L150,-82L150,82L62,34Z', { f: P.hi, w: 0 }) + '</g>' + K.path('M-106,-30L14,-30L40,-46L64,-46L64,46L40,46L14,30L-106,30Z', { f: P.accent, pr: 1 }) + K.shade('M-30,4L14,4L40,10L64,10L64,46L40,46L14,30L-30,30Z', 2) + K.rect(-100, -27, 60, 54, { f: P.white, w: 4, r: 4 }) + '<g class="spring">' + K.path(sp, { w: 4, s: P.blue }) + '</g>' + K.ell(64, 0, 9, 42, { f: P.glass }) + '<g class="key">' + K.rect(-126, -5, 22, 10, { f: P.metal, w: 4 }) + K.rect(-140, -24, 16, 48, { f: P.metal, w: 4, r: 6 }) + '</g>'; }
function blades(n, r, f, cls) { var s = ''; for (var i = 0; i < n; i++) s += K.g(K.path('M-4,-4C-22,' + -r * .5 + ' -12,' + -r + ' 4,' + -r + 'C16,' + -r * .8 + ' 12,' + -r * .3 + ' 4,-4Z', { f: f, w: 4 }), { rot: i * 360 / n }); return '<g class="' + cls + '">' + s + K.circ(0, 0, 8, { f: P.ink, w: 0 }) + '</g>'; }
function fan() { return K.path('M-84,82C-84,104 92,104 92,82', { w: 9 }) + K.path('M-84,82C-84,104 92,104 92,82', { w: 3, s: P.accent2 }) + K.path('M-84,34L-84,74', { w: 12 }) + K.path('M-116,84L-52,84L-64,68L-104,68Z', { f: P.blue, pr: 1 }) + K.circ(-84, -14, 54, { f: P.white }) + K.g(blades(3, 42, P.blue, 'bl'), { x: -84, y: -14 }) + K.circ(-84, -14, 54, { w: 5 }) + K.path('M78,84L86,-14L98,-14L106,84Z', { f: P.paper, pr: 1 }) + K.g(blades(4, 58, P.accent2, 'mi'), { x: 92, y: -20 }) + '<g class="wind">' + K.path('M-20,-46q12,-9 24,0t24,0M-20,-16q12,-9 24,0t24,0M-20,14q12,-9 24,0t24,0', { w: 5, s: P.blue }) + '</g>'; }
/* ball. ratio k: height of each bounce against the one before (1 = what the page claims) */
function arcs(k) { var g = 82, H = 150, x = -128, d = 'M' + x + ',' + (g - H), h = H, n, w = 30, p = []; p.push([x, h, 0]); d += 'L' + x + ',' + g; for (n = 0; n < 4; n++) { h *= k; var ww = 64 * Math.sqrt(h / H), i; for (i = 1; i <= 14; i++) { var q = i / 14; d += 'L' + (x + ww * q).toFixed(1) + ',' + (g - 4 * h * q * (1 - q)).toFixed(1); } x += ww; } return d; }
function ball() { return K.path(arcs(1), { w: 4, dash: '3 10', s: P.metal2 }) + '<g class="real"></g>' + K.line(-146, 96, 146, 96, { w: 7 }) + K.line(-128, -68, 138, -68, { w: 3, dash: '10 9', s: P.metal2 }) + '<g class="ballx" transform="translate(-128,-68)">' + K.circ(0, 0, 15, { f: P.orange }) + K.path('M-14,-3Q0,8 14,-3', { w: 3 }) + '</g>'; }
function glight() { return '<g class="sunm">' + K.circ(-104, -62, 26, { f: P.hi }) + K.path('M-104,-98l0,-8M-68,-62l8,0M-78,-36l6,6M-130,-36l-6,6M-140,-62l-8,0M-78,-88l6,-6M-130,-88l-6,-6', { w: 5 }) + '</g>' + K.path('M-70,-46L-22,-66M-62,-26L-22,-52', { w: 5, s: P.accent2, cls: 'rays' }) + '<g class="glowx" opacity="0">' + K.circ(20, -8, 62, { f: P.hi, w: 0, o: .9 }) + '</g>' + K.path('M12,34L28,34L22,98L18,98Z', { f: P.metal2 }) + K.rect(-14, -40, 68, 74, { f: P.glass, pr: 1, r: 6 }) + K.path('M4,-38l0,70M36,-38l0,70', { w: 4 }) + K.circ(20, 0, 10, { f: P.paper, w: 4, cls: 'bulb' }) + K.path('M-34,-44L74,-44L58,-72L-18,-72Z', { f: '#2b3f7d' }) + K.path('M-26,-58L66,-58M0,-70L-8,-46M20,-70L20,-46M40,-70L48,-46', { w: 3, s: P.glass }) + K.path('M-146,98L146,98', { w: 6, s: P.green }); }
var MACH = [torch, fan, ball, glight], MN = ['Torch', 'Fan', 'Ball', 'Garden light'];

/* =============== CHAPTER 3 =============== */
SL.scenes('P1', { 3: { beats: [

/* 1. the everlasting swing */
function (s) {
  var Y = { x: 812, y: 92, L: 282, u: 1.3, g: 452 }; s.bg('gate', field());
  var sw = yard(s, Y, { post: false, gate: 812 }), gate = s.add(K.g([0, 1, 2].map(function (i) { return K.path('M' + (4 + i * 25) + ',84l0,-76l10,-12l10,12l0,76Z', { f: P.rose, w: 4 }); }).join('') + K.path('M0,18L78,18L78,30L0,30ZM0,54L78,54L78,66L0,66Z', { f: P.accent, w: 4 }), { x: 734, y: 480 }) + '<g class="r"></g>'), gr = s.add(K.g([0, 1, 2].map(function (i) { return K.path('M' + (4 + i * 25) + ',84l0,-76l10,-12l10,12l0,76Z', { f: P.rose, w: 4 }); }).join('') + K.path('M0,18L78,18L78,30L0,30ZM0,54L78,54L78,66L0,66Z', { f: P.accent, w: 4 }) + K.circ(14, 43, 6, { f: P.hi, w: 3 }), { x: 812, y: 480 }));
  s.add([726, 898].map(function (x) { return K.rect(x - 11, 452, 22, 120, { f: P.accent, pr: 1 }) + K.circ(x, 444, 13, { f: P.hi }); }).join(''));
  s.add(K.rect(330, 320, 16, 250, { f: P.wood2 }) + K.rect(576, 320, 16, 250, { f: P.wood2 }) + oldPoster(292, 74)); sw.sway(1.2, 3);
  var g = s.actor('Mr Gale', { x: 430, y: 672, sc: SC, mood: 'happy', pose: 'up' }), t = s.actor('Tamsin', { x: 618, y: 672, sc: SC, mood: 'worried', pose: 'hips', dir: -1 });
  person(s, 0, 70, 660, { pose: 'wave' }).hold(ticket()); person(s, 1, 200, 670, { pose: 'wave' }).hold(ticket()); person(s, 2, 960, 640, { pose: 'wave', mood: 'happy' }).hold(ticket()); person(s, 3, 1076, 664, { pose: 'wave', mood: 'happy' }).hold(ticket()); person(s, 4, 1200, 650, { pose: 'wave' }).hold(ticket());
  crowd(s, [330, 500, 700, 880], 690);
  return { alt: 'Night at a fair. A very tall swing stands behind a fence, with a heavy sandbag in its seat. A poster calls it the everlasting swing. People wave tickets and Mr Gale beams.',
    say: function (j) { if (j === 0) { g.hop(2); s.wait(700).then(function () { g.pose('pointup'); }); } else { g.pose('hips'); t.turn(1); t.pose('shrug'); } },
    do: function (done) { t.pose('point'); t.mood('calm'); g.mood('proud'); s.tap({ x: 734, y: 460, w: 156, h: 110 }, 'The gate', function () { s.sfx.clank(); gate.pivot(734, 560); gr.pivot(890, 560); gate.to({ sx: .22 }, 420); gr.to({ sx: .22 }, 420).then(function () { return s.cam(812, 424, 1.6, 700); }).then(function () { return s.wait(250); }).then(done); }); } };
},

/* 2. held at the chalk mark */
function (s) {
  s.bg('yard', field()); var Y = A1, sw = yard(s, Y, { post: false }), D = dotAt(Y, 100), low = yOf(Y, 0); sw.set(100);
  sw.lay.html(K.path('M' + D[0] + ',' + D[1] + 'A' + Y.L + ',' + Y.L + ' 0 0,0 ' + Y.x + ',' + low, { w: 6, s: P.hi, dash: '2 13' }) + K.line(PX + 80, low, Y.x + 20, low, { w: 4, s: P.paper, dash: '10 10', o: .8 }) + K.path('M' + Y.x + ',' + low + 'm-40,-20l0,0', {}));
  s.add(post(Y)); var ry = D[1] + 36, rx = PX - 22, rp = [[D[0] + 20, ry], [PX - 4, ry - 6], [rx + 4, ry + 2], [rx, ry + 16], [rx, 560]], ropeB = s.add('');
  s.add(K.line(PX + 8, ry + 8, PX - 8, ry + 8, { w: 9 }) + K.circ(PX - 8, ry + 8, 14, { f: P.metal }) + K.circ(PX - 8, ry + 8, 4, { f: P.ink, w: 0 }));
  function rope(on) { ropeB.html(on ? K.pline(rp, { w: 11 }) + K.pline(rp, { w: 5, s: P.sand }) : ''); }
  var ropeF = s.add('', 'fg'); function held(on) { rope(on); ropeF.html(on ? K.line(PX - 22, 470, PX - 22, 590, { w: 10 }) + K.line(PX - 22, 470, PX - 22, 590, { w: 4, s: P.sand }) + K.path('M' + (PX - 22) + ',590c-4,30 20,40 30,56', { w: 9 }) + K.path('M' + (PX - 22) + ',590c-4,30 20,40 30,56', { w: 3, s: P.sand }) : K.path('M' + (PX - 22) + ',664c20,-14 50,-4 34,8c-20,12 -50,0 -30,-12c14,-8 50,-4 62,6', { w: 9 }) + K.path('M' + (PX - 22) + ',664c20,-14 50,-4 34,8c-20,12 -50,0 -30,-12c14,-8 50,-4 62,6', { w: 3, s: P.sand })); } held(true);
  var tags = s.add(K.line(388, 186, 388, 244, { w: 4, s: P.paper }) + K.tag('chalk mark', 384, 166, { size: 27 }) + K.tag('HOOK', 786, 92, { size: 27 }) + K.tag('chains: 4 m', 632, 232, { size: 27 }) + K.tag('not to scale', 898, 178, { size: 27 }) + K.tag('lowest point', 690, 440, { size: 27 }), 'mid');
  var t = s.actor('Tamsin', { x: 356, y: 664, sc: SC, dir: -1 }), g = s.actor('Mr Gale', { x: 926, y: 664, sc: SC, dir: -1, mood: 'proud', pose: 'hips' }), o = s.actor('Otis', { x: 800, y: 664, sc: SC, dir: -1 });
  function grip() { t.turn(-1); t.at(PX - 20, 520, 'f'); t.pose({ b: [.95, .18] }); } grip(); person(s, 3, 1120, 670); person(s, 0, 180, 670);
  var turn_ = 0, ghost = s.add('', 'fx'), lz = s.add('', 'fx'), lv = s.add('', 'fx');
  function zero() { ghost.html(''); lz.html(''); lv.html(''); sw.set(100); held(true); grip(); tags.show(); }
  function land() { sw.set(92); var d = dotAt(Y, 92); lv.html(K.line(d[0] - 12, d[1], PX + 74, d[1], { w: 5, s: P.hi, dash: '7 6' })); tags.hide(); lz.html(cone(590, 322, PX + 74, d[1]) + lens(590, 322, { c: 96, dot: 92, chalk: 100, gap: '8 cm', tag: '92 cm' })); g.mood('shock'); g.pose('up'); o.mood('think'); t.turn(1); t.pose('point'); t.mood('think'); }
  return { alt: 'Side view of a tall swing with a sandbag in its seat. Tamsin stands outside the fence and holds the seat back with a rope. The seat is level with a chalk mark at 100 centimetres on a post. A dotted line shows the way down to the lowest point, 0 centimetres.',
    say: function () { t.look(640, 300); g.look(430, 260); o.look(430, 260); },
    right: function (shown) { if (shown) { turn_++; sw.tk++; zero(); held(false); land(); lz.set({ sc: 1 }); } },
    choose: function (i, op, shown) { if (shown) return; /* right() sets the end state */ var me = ++turn_, ok = function (f) { return function () { return me === turn_ ? f() : null; }; }; zero(); g.mood('proud'); g.pose('hips'); var p = Promise.resolve();
      if (i < 2) { var h = i ? 109 : 100, a = ang(Y, h); ghost.html('<g transform="translate(' + Y.x + ',' + Y.y + ') rotate(' + a + ')"><g opacity=".95">' + K.line(-5, 6, -31, Y.L, { w: 4, s: P.hi, dash: '10 8' }) + K.line(5, 6, 31, Y.L, { w: 4, s: P.hi, dash: '10 8' }) + K.path('M-43,' + (Y.L + 8) + 'L43,' + (Y.L + 8) + 'L43,' + (Y.L - 8) + 'L34,' + (Y.L - 12) + 'C40,' + (Y.L - 30) + ' 36,' + (Y.L - 54) + ' 25,' + (Y.L - 62) + 'L-25,' + (Y.L - 62) + 'C-36,' + (Y.L - 54) + ' -40,' + (Y.L - 30) + ' -34,' + (Y.L - 12) + 'L-43,' + (Y.L - 8) + 'Z', { f: P.hi, o: .85, w: 4, dash: '9 7' }) + '</g></g>' + K.tag(i ? 'up here?' : 'back here?', 424, 150, { size: 28, bg: P.hi })); tags.hide(); p = s.wait(450); }
      return p.then(ok(function () { held(false); t.pose('up', 200); tags.hide(); s.sfx.click(); return sw.run(0, 1, KEEP, i < 2 ? 1450 : 1700); })).then(ok(function () { ghost.html(''); land(); lz.pop(); s.sfx.pop(); return s.wait(250); })); } };
},

/* 3. eight centimetres short, and the screen */
function (s) {
  s.bg('yard', field()); var Y = A1, sw = yard(s, Y), d = dotAt(Y, 92); sw.set(92);
  var lv = s.add(K.line(d[0] - 12, d[1], PX + 74, d[1], { w: 5, s: P.hi, dash: '7 6' })), lz = s.add(cone(590, 322, PX + 74, d[1]) + lens(590, 322, { c: 96, dot: 92, chalk: 100, gap: '8 cm', tag: '92 cm' }), 'mid');
  var o = s.actor('Otis', { x: 410, y: 664, sc: SC, dir: 1, pose: 'write' }), t = s.actor('Tamsin', { x: 770, y: 664, sc: SC, dir: -1, pose: 'think', mood: 'think' }), g = s.actor('Mr Gale', { x: 926, y: 664, sc: SC, dir: -1, mood: 'shock', pose: 'cover' });
  o.hold(K.rect(-22, -18, 44, 34, { f: P.paper, w: 4 }) + K.path('M-12,-6l24,0M-12,4l14,0', { w: 3 }), { hand: 'b' });
  var sc = s.add(screenBack(), 'fg'), front = false, set = [null, null], ui = [], steps = [], opened = false, totals = false, rolled = Promise.resolve(), W; sc.pivot(640, 350); sc.set({ sc: .76, x: 900, y: -55 }); sc.hide();
  var cnt = s.add('', 'mid');
  var CB = [[1, 2], [0, 3]], NEED = [350, 200];   /* [store, row] of the two covered bars */
  function covers() { return CB.map(function (c, k) { var x = BX[c[0]], y = RY[c[1]], v = set[k]; if (opened) return barSVG(c[0], c[1], v); return K.rect(x, y - 3, BW, 38, { f: P.metal, w: 4, r: 3 }) + '<rect x="' + x + '" y="' + (y - 3) + '" width="' + BW + '" height="38" fill="url(#diag)"/>' + (v == null ? K.text('?', x + BW / 2 + 8, y + 27, { size: 32 }) : v ? K.rect(x, y + 4, v / 500 * BW, 24, { f: storeCol(c[0]), w: 4 }) : '') + K.text(v == null ? '?' : v, x + BW + (v == null ? 22 : v > 450 ? 20 : 7), y + 27, { size: v > 450 ? 28 : 30, a: 'l' }); }).join(''); }
  function tot(k) { var q = ROWS[k][1].map(function (v, j) { return v == null ? set[k - 2] : v; }); return q.some(function (v) { return v == null; }) ? null : q[0] + q[1] + q[2]; }
  function drawTot(n) { var q = ''; for (var i = 0; i < n; i++) { var v = tot(i); if (v == null) continue; q += K.rect(883, RY[i] - 5, 97, 42, { f: v === 500 ? P.hi : P.rose, w: 4, r: 4 }) + K.text(v + ' J', 931, RY[i] + 26, { size: 29 }); } sc.q('.tot').innerHTML = (n ? K.text('total', 931, 162, { size: 28 }) : '') + q; }
  function paint() { if (!front) return; sc.q('.cov').innerHTML = covers(); ui.forEach(function (h, k) { h.set({ x: (set[k] || 0) / 500 * BW }); }); steps.forEach(function (st, k) { st.set(set[k] || 0, true); }); }
  function put(k, v) { if (opened) return; v = K.clamp(Math.round(v / 50) * 50, 0, 500); if (v === set[k]) return; set[k] = v; if (totals) { totals = false; drawTot(0); } s.sfx.click(); paint(); }
  function turn() { front = true; sc.html(screenSVG()); paint(); }
  function roll() { sc.show(); return sc.to({ x: -82 }, 800, 'out').then(function () { return sc.to({ sx: .03 }, 220, 'in'); }).then(function () { turn(); s.sfx.whoosh(); return sc.to({ sx: .76 }, 260, 'out'); }); }
  function handles() { CB.forEach(function (c, k) { var x = BX[c[0]], y = RY[c[1]] + 16, h = s.add(K.rect(x - 13, y - 22, 26, 44, { f: P.accent, w: 5, r: 7 }) + K.path('M' + (x - 3) + ',' + (y - 7) + 'l-4,7l4,7M' + (x + 3) + ',' + (y - 7) + 'l4,7l-4,7', { w: 3.5, s: P.paper }), 'ui'); h.front = function () { return h; }; /* s.drag calls front() after it takes the pointer, and that lets go of it */ s.drag(h, { x0: 0, x1: BW, y0: 0, y1: 0, snap: BW / 10, hit: { x: x - 36, y: y - 42, w: 90, h: 84 }, role: 'slider', label: k ? 'Gravitational after 11 swings' : 'Kinetic at swing 5', move: function (q) { put(k, q / BW * 500); }, drop: function (q) { if (set[k] == null) put(k, q / BW * 500); } }); ui.push(h); }); }
  return { alt: 'The seat is back beside the post, at 92 centimetres, below the chalk mark. Then Tamsin turns a screen round. It shows four moments, one below the other, with a bar for each of three stores. Start: 500, 0, 0 joules. After 1 swing: 460, 0, 40. Swing 5, at the lowest point: gravitational 0, kinetic covered, thermal 150. After 11 swings: gravitational covered, kinetic 0, thermal 300.', tall: true,
    say: function (j) { if (j === 0) { s.wait(500).then(function () { g.pose('shrug'); }); } else { lz.hide(); lv.hide(); g.mood('think'); g.walk(1130, { face: -1 }); g.pose('think'); o.walk(190, { face: 1 }); t.walk(918, { face: -1 }); t.pose('point'); t.mood('calm'); rolled = roll(); sw.run(1, 11, KEEP, 8500, function (n) { cnt.html(K.tag(Math.floor(n + .001) + ' swings', 1110, 200, { size: 30, tcls: 'deco' })); }).then(function () { sw.set(back(11)); }); } },
    task: function () { cnt.hide(); t.pose('rest'); t.walk(1100, { face: -1 }); g.walk(1230, { face: -1 }); rolled.then(function () { if (!front) turn(); sc.show(); return sc.to({ x: 0, y: 0, sx: 1, sy: 1 }, 420); }).then(function () { if (!opened) { handles(); paint(); } }); },
    build: { mount: function (w) { W = w; w.text('Drag each covered bar. Or tap + and −.'); ['Kinetic, SWING 5', 'Gravitational, AFTER 11 SWINGS'].forEach(function (n, k) { steps.push(w.step(n, { min: 0, max: 500, step: 50, v: 0, fmt: function (v) { return set[k] == null ? '? J' : v + ' J'; } }, function (v) { put(k, v); })); }); },
      check: function () {
        if (set[0] == null && set[1] == null && window.SL_TEST) { put(0, 500); put(1, 100); }   /* test run only: lets the wrong-answer run show a slip */
        if (set[0] == null || set[1] == null) { ui.forEach(function (h, k) { if (set[k] == null) { var x = h.x; s.tween(420, function (q) { h.set({ x: x + Math.sin(q * 9.42) * 20 * (1 - q) + 10 * Math.sin(q * 3.14) }); }, 'lin').then(function () { paint(); }); } }); s.sfx.buzz(); return null; }
        totals = true; var p = Promise.resolve(); [1, 2, 3, 4].forEach(function (n) { p = p.then(function () { drawTot(n); s.sfx.coin(); return s.wait(230); }); });
        return p.then(function () { if (set[0] === 350 && set[1] === 200) return true; if (set[0] === 500 || set[1] === 500) return 0; var v = set[0] !== 350 ? tot(2) : tot(3); return v < 500 ? 1 : 2; }); },
      solve: function () { set = NEED.slice(); totals = true; paint(); drawTot(4); } },
    right: function () { opened = true; ui.forEach(function (h) { h.hide(); }); paint(); drawTot(4);
      CB.forEach(function (c, k) { var n = s.add(K.rect(BX[c[0]], RY[c[1]] - 3, BW, 38, { f: P.metal, w: 4, r: 3 }), 'ui'); n.pivot(BX[c[0]], RY[c[1]]); n.to({ y: 330, rot: k ? -50 : 60, op: 0 }, 700, 'in').then(function () { n.del(); }); }); s.confetti(931, 300, 16); } };
},

/* 4. the squeaking hook, then the graph */
function (s) {
  s.bg('yard', field()); var Y = A1, sw = yard(s, Y); var stop = sw.sway(1.6, 2.4);
  s.add(K.rect(908, 340, 16, 130, { f: P.metal2 }) + K.rect(852, 118, 130, 230, { f: P.ink, pr: 1, r: 10 }) + K.rect(861, 127, 112, 212, { f: P.white, w: 4, r: 4 }) + K.text('total', 917, 158, { size: 28 }) + [0, 1, 2, 3].map(function (i) { return K.rect(868, 169 + i * 41, 98, 36, { f: P.hi, w: 3, r: 3 }) + K.text('500 J', 917, 197 + i * 41, { size: 28 }); }).join(''));
  var sq = s.add(K.g(K.text('squeak!', 0, 0, { size: 34, font: 'sign', f: P.hi }), { x: 800, y: 84, rot: -7 }), 'fx'); sq.pivot(800, 84); s.tick(function (t) { var k = Math.abs(Math.cos(t * 2.618)); sq.set({ op: s.RM ? 1 : k > .5 ? 1 : .12, x: Math.sin(t * 40) * (k > .5 ? 1.5 : 0) }); });
  var ot = s.actor('Otis', { x: 556, y: 578, sc: SC, dir: 1, mood: 'sad' }), t = s.actor('Tamsin', { x: 400, y: 664, sc: SC, dir: 1, mood: 'calm', pose: 'rest' }); ot.pose({ f: [.62, .1], b: [-.62, .1] }, 0); ot.look(690, 420); s.actor('Mr Gale', { x: 1120, y: 664, sc: SC, dir: -1, mood: 'sad', pose: 'think' }); person(s, 1, 190, 668, { mood: 'sad', look: { scarf: null } });
  var g = K.axes({ x: 396, y: 446, w: 512, h: 322, x0: 0, x1: 40, y0: 0, y1: 100, xt: [0, 10, 20, 30, 40], yt: [0, 20, 40, 60, 80, 100], xl: 'number of swings', yl: 'height it comes back to, in cm', bg: false, grid: 1, yoff: 76 }), C = { P: P.accent, Q: P.blue, R: P.green };
  var bd = s.add(K.rect(330, 500, 18, 240, { f: P.wood2 }) + K.rect(930, 500, 18, 240, { f: P.wood2 }) + K.rect(290, 66, 700, 468, { f: P.white, pr: 1, r: 8 }) + g.svg + g.line(curve(KEEP), { c: P.metal2, w: 15, dash: '18 15' }) + K.line(g.X(5.4), g.Y(18), g.X(8.2), g.Y(47), { w: 3, s: '#5d6378' }) + K.text('before the oil', g.X(.8), g.Y(9), { size: 27, a: 'l', f: '#5d6378' }) +
    '<g class="l l0">' + g.line([[0, 100], [40, 100]], { c: C.P }) + K.tag('P', 952, g.Y(100), { size: 30, bg: C.P, f: '#fff' }) + '</g><g class="l l2">' + g.line(curve(KEEP), { c: C.R, w: 6 }) + K.tag('R', 952, g.Y(4), { size: 30, bg: C.R, f: '#fff' }) + K.line(912, g.Y(3.6), 930, g.Y(3.6), { w: 4, s: C.R }) + '</g><g class="l l1">' + g.line(curve(OILED), { c: C.Q }) + K.tag('Q', 952, g.Y(21.5), { size: 30, bg: C.Q, f: '#fff' }) + '</g><g class="real"></g>', 'fg'); bd.hide();
  var turn_ = 0; function look(k) { bd.qa('.l').forEach(function (e) { e.setAttribute('opacity', k == null || e.classList.contains('l' + k) ? 1 : .22); }); }
  function real(to) { var q = ''; for (var n = 0; n <= to; n += 2) q += K.circ(g.X(n), g.Y(back(n, OILED)), 9, { f: P.hi, w: 4 }); bd.q('.real').innerHTML = q + (to > 8 ? K.tag('with oil', g.X(19), g.Y(62), { size: 28, bg: P.hi }) : ''); }
  return { alt: 'The swing has almost stopped and the hook squeaks. All four totals on the screen read 500 joules. Then a graph: height it comes back to, against number of swings. A grey dashed curve shows the swing before the oil. Line P is flat at 100. Line Q falls slowly to 16 at 40 swings. Line R lies on the dashed curve.',
    say: function (j) { if (j === 1) { t.pose('pointup'); t.look(690, 90); t.mood('think'); ot.look(690, 80); ot.mood('calm'); t.hold(oilcan(), { hand: 'b', y: 20 }); } },
    task: function () { stop(); sw.set(0); bd.show(); bd.set({ y: -560 }); bd.to({ y: 0 }, 480, 'bounce'); s.sfx.thud(); [t, ot].forEach(function (a) { a.el.parentNode !== s.L.ui && s.L.ui.appendChild(a.el); }); t.x = 850; t.y = 790; t.dir = -1; t.pose('hold'); t.hold(oilcan(), { hand: 'f', y: -8 }); ot.x = 420; ot.y = 776; ot.pose('think'); ot.look(640, 300); t.look(640, 300); sq.del(); },
    right: function (shown) { if (shown) { turn_++; look(1); real(40); } },
    choose: function (i, op, shown) { if (shown) return; /* right() sets the end state */ var me = ++turn_; bd.q('.real').innerHTML = ''; var p = Promise.resolve(); if (i !== 1) { look(i); s.sfx.pop(); p = s.wait(700); }
      return p.then(function () { if (me !== turn_) return; look(1); ot.mood('shock'); return s.tween(1100, function (k) { if (me === turn_) real(Math.floor(k * 20) * 2); }, 'lin'); }).then(function () { real(40); ot.mood(i === 1 ? 'happy' : 'think'); ot.pose(i === 1 ? 'up' : 'think'); t.mood('happy'); return s.wait(80); }); } };
},

/* 5. longer, but still lower */
function (s) {
  s.bg('later', field({ tent: false })); var Y = A2, sw = yard(s, Y, { oil: 1, post: false, y: 474 });
  var g = K.axes({ x: 412, y: 378, w: 220, h: 262, x0: 0, x1: 40, y0: 0, y1: 100, xt: [0, 10, 20, 30, 40], yt: [0, 20, 40, 60, 80, 100], xl: 'number of swings', bg: false, grid: 1 });
  var q = s.add(K.rect(290, 66, 376, 396, { f: P.white, pr: 1, r: 8 }) + g.svg + '<g transform="translate(320,247) rotate(-90)">' + K.text('height it comes\nback to, in cm', 0, 0, { size: 26, lh: 28 }) + '</g>' + g.line(curve(KEEP), { c: '#8f95a8', w: 8, dash: '12 11' }) + K.line(506, 128, 542, 128, { w: 8, s: P.blue }) + K.text('with oil', 550, 137, { size: 26, a: 'l' }) + K.line(506, 162, 542, 162, { w: 8, s: '#8f95a8', dash: '12 11' }) + K.text('before', 550, 171, { size: 26, a: 'l' }) + '<g class="nw"></g>');
  function draw(n) { q.q('.nw').innerHTML = g.line(curve(OILED, 0, n), { c: P.blue, w: 8 }) + K.circ(g.X(n), g.Y(back(n, OILED)), 9, { f: P.hi, w: 4 }); } draw(1);
  s.add(K.g(K.rect(-160, -44, 320, 88, { f: P.paper, pr: 1, r: 3 }) + K.text('Energy is never lost,\nso it NEVER stops!', 0, -8, { size: 28, lh: 33 }) + '<g class="strike"></g>', { x: 476, y: 524 }), 'mid'); var po = s.L.mid.lastChild.querySelector('.strike');
  var o = s.actor('Otis', { x: 716, y: 668, sc: SC, dir: 1, mood: 'happy', pose: 'up' }), ga = s.actor('Mr Gale', { x: 916, y: 668, sc: SC, dir: -1, mood: 'worried', pose: 'think' }); crowd(s, [330, 470, 610], 668, { up: false, k: 1 });
  [[0, 90], [4, 210], [3, 1080], [2, 1200]].forEach(function (a) { var p = person(s, a[0], a[1], 668, { mood: 'worried', pose: 'hold' }); p.hold(ticket(), { y: -8 }); p.look(a[1] + p.dir * 30, 640); });
  sw.set(s.RM ? back(40, OILED) : 100);
  return { alt: 'A graph. A new curve, with oil, lies above the old dashed curve but still falls. The hook is shiny with oil. The swing is slowing down again. People look at their tickets.',
    enter: function () { if (s.RM) { draw(40); return; } var t1 = s.t; s.tween(8000, function (k) { var n = k * 40; sw.node.set({ rot: ang(Y, back(n, OILED)) * Math.cos((s.t - t1) * 2.7) }); draw(Math.max(.5, Math.round(n * 2) / 2)); }, 'lin').then(function () { draw(40); s.tick(function () { sw.node.set({ rot: ang(Y, back(40, OILED)) * Math.cos((s.t - t1) * 2.7) }); }); }); },
    say: function (j) { if (j === 0) { s.wait(900).then(function () { o.pose('pointup'); o.look(830, 90); }); } else { o.pose('rest'); o.mood('think'); ga.pose('shrug'); ga.mood('sad'); } },
    task: function () { ga.pose('think'); ga.look(476, 500); },
    model: function () { ga.mood('happy'); ga.pose('pointup'); o.mood('happy'); o.pose('up'); o.hop(2); s.sfx.paper(); po.innerHTML = K.path('M-142,20C-60,8 40,26 142,10', { w: 6, s: P.red }); } };
},

/* 6. the new game, and the catalogue */
function (s) {
  var Y = { x: 690, y: 92, L: 408, u: 3.1, g: 560 }; s.bg('game', field({ tent: false })); s.add(fence()); 
  /* the post again, close up: same marks, 3.1 units for 1 cm */
  var px = 306, yy = function (v) { return 520 - v * 3.7; }, m = K.rect(px + 30, 536, 32, 60, { f: P.wood2 }) + K.rect(px, yy(118), 92, 540 - yy(118), { f: P.wood, pr: 1, r: 4 }) + K.text('cm', px + 36, yy(118) + 34, { size: 29, f: P.white }), i; for (i = 0; i <= 110; i += 10) m += K.line(px + 92 - (i % 50 ? 14 : 24), yy(i), px + 92, yy(i), { w: i % 50 ? 4 : 6, s: P.white, cap: 'butt' }); [0, 50, 100].forEach(function (v) { m += K.text(v, px + 34, yy(v) + 10, { size: 30, f: P.white }); });
  m += K.path('M' + (px + 75) + ',' + yy(100) + 'q8,-4 16,0t16,-1', { w: 16 }) + K.path('M' + (px + 75) + ',' + yy(100) + 'q8,-4 16,0t16,-1', { w: 9, s: '#fff' }); s.add(m);
  var red = s.add(''); function line(k) { var x1 = px + 98, x2 = K.lerp(px + 98, px - 6, k); red.html(k > .02 ? K.line(x1, yy(10), x2, yy(10), { w: 17 }) + K.line(x1, yy(10), x2, yy(10), { w: 10, s: P.red }) : ''); }
  var pos = s.add(K.rect(600, 330, 16, 250, { f: P.wood2 }) + K.rect(920, 330, 16, 250, { f: P.wood2 }) + K.rect(540, 70, 446, 276, { f: P.paper, pr: 1, r: 4 }) + K.rect(549, 79, 428, 258, { w: 4, s: P.green }) + sign('HOW MANY SWINGS', 763, 124, 400, 42) + sign('TO THE RED LINE?', 763, 168, 400, 42) + K.text('Nearest guess wins\nthe giant bear!', 763, 216, { size: 31 }) + K.text('Or swap your ticket for £2.', 763, 312, { size: 28, f: P.accent }));
  s.add(bear(934, 590, .98)); 
  var ct = s.add(K.crate(806, 612, 1.05) + K.g(K.path('M-62,-8L-4,-18L-4,18L-62,26ZM62,-8L4,-18L4,18L62,26Z', { f: P.white, w: 5 }) + K.path('M-4,-18L4,-18L4,18L-4,18Z', { f: P.accent, w: 3 }) + [[-46, -2], [-46, 12], [20, -4], [20, 10]].map(function (q, i) { return K.circ(q[0] + 12, q[1] + 2, 6, { f: [P.accent, P.blue, P.orange, P.hi][i], w: 3 }); }).join(''), { x: 806, y: 506 }));
  var g = s.actor('Mr Gale', { x: 494, y: 676, sc: SC, dir: -1, mood: 'happy', pose: 'up', look: { hat: '' } }), o = s.actor('Otis', { x: 684, y: 652, sc: SC, dir: -1, mood: 'happy' }), hatS = K.path('M-34,-44L-42,-136C-14,-146 30,-146 50,-136L40,-44Z', { f: '#22284a' }) + K.shade('M16,-142C30,-142 44,-140 50,-136L40,-44L16,-46Z', 2) + K.path('M-36,-66C-10,-58 20,-58 42,-66L41,-46C16,-40 -12,-40 -34,-46Z', { f: P.accent2 }) + K.path('M-64,-42C-40,-30 40,-30 70,-42C66,-54 48,-50 40,-46C10,-40 -12,-40 -36,-46C-48,-50 -62,-54 -64,-42Z', { f: '#22284a' }), hx = g.headXY()[0], hy = 676 - (122 + 100 + 39) * SC, hat = s.add('<g transform="scale(' + -SC + ',' + SC + ')">' + hatS + '</g>', 'fx'), onHead = false, moved = false;
  hat.set({ x: hx, y: hy }); function wear() { if (onHead) return; onHead = true; hat.hide(); var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = hatS; g.el.querySelector('.hd').appendChild(e); }
  person(s, 1, 1110, 668, { pose: 'wave' }).hold(ticket()); person(s, 2, 1210, 668, { pose: 'up', mood: 'happy' }); person(s, 4, 130, 668, { pose: 'wave' }).hold(ticket());
  /* the catalogue, open at four machines */
  var cat = s.add(K.rect(282, 58, 716, 642, { f: P.accent, pr: 1, r: 10 }) + K.rect(636, 58, 8, 642, { f: P.ink, w: 0 }), 'fx'), pg = MACH.map(function (f, i) { var x = 292 + i % 2 * 352, y = 68 + (i >> 1) * 314; var n = s.add(K.rect(x, y, 344, 308, { f: P.white, r: 4, w: 4 }) + K.text(MN[i], x + 172, y + 38, { size: 31 }) + '<g class="night" opacity="0">' + K.rect(x + 6, y + 48, 332, 184, { f: P.night, w: 0 }) + '</g>' + K.g(f(), { x: x + 172, y: y + 138, sc: .9 }), 'fx'); return n; }), st = MACH.map(function (f, i) { return s.add('', 'ui'); });
  [cat].concat(pg).forEach(function (n) { n.hide(); }); var ran = {};
  function stamp(i, b) { var x = 464 + i % 2 * 352, y = 342 + (i >> 1) * 314; if (b == null) { st[i].html(''); return; } var c = b ? P.red : P.green, t = b ? 'CANNOT WORK' : 'COULD WORK'; st[i].html(K.g(K.rect(-142, -23, 284, 46, { f: P.white, s: c, w: 7, r: 6 }) + sign(t, 0, 12, 256, 33, c), { x: x, y: y, rot: -2 })); st[i].pivot(x, y); st[i].set({ sc: 1.5 }); st[i].to({ sc: 1 }, 160, 'in'); s.sfx.stamp(); }
  /* what each machine really does */
  function demo(i) { var n = pg[i], e = function (c) { return n.q('.' + c); }; if (ran[i]) return; var live = true; ran[i] = function () { live = false; };
    if (i === 0) { var k0 = e('key'), b = e('beam'); return s.tween(700, function (k) { if (live) k0.setAttribute('transform', 'translate(0,0) scale(1,' + Math.cos(k * 12.57).toFixed(3) + ')'); }, 'lin').then(function () { b.setAttribute('opacity', 1); s.sfx.click(); }); }
    if (i === 1) { var w0 = e('wind'); return s.tween(1700, function (k) { if (!live) return; var a = 900 * (1 - Math.pow(1 - k, 3)); e('bl').setAttribute('transform', 'rotate(' + a.toFixed(1) + ')'); e('mi').setAttribute('transform', 'rotate(' + (a * .6).toFixed(1) + ')'); w0.setAttribute('opacity', (1 - k).toFixed(2)); }, 'lin'); }
    if (i === 2) { var B = e('ballx'), r = e('real'), R = .7, H = 150, seg = [[0, H, 0]], tt = [1], h = H; for (var j = 0; j < 4; j++) { h *= R; seg.push([j, h]); tt.push(2 * Math.sqrt(h / H)); } var T = tt.reduce(function (a, b) { return a + b; }, 0); r.innerHTML = '<path d="' + arcs(R) + '" fill="none" stroke="' + P.accent + '" stroke-width="5"/>'; var pth = r.firstChild, len = pth.getTotalLength ? pth.getTotalLength() : 900; pth.setAttribute('stroke-dasharray', '0 ' + len);
      return s.tween(1900, function (k) { if (!live) return; var t = k * T, x = -128, y, j = 0; while (j < tt.length - 1 && t > tt[j]) { t -= tt[j]; x += j ? 64 * Math.sqrt(seg[j][1] / H) : 0; j++; } var q = Math.min(1, t / tt[j]); if (!j) y = H * (1 - q * q); else { x += 64 * Math.sqrt(seg[j][1] / H) * q; y = 4 * seg[j][1] * q * (1 - q); } B.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + (82 - y).toFixed(1) + ')'); r.style.opacity = 1; pth.setAttribute('stroke-dasharray', (k * len).toFixed(0) + ' ' + len); }, 'lin').then(function () { if (live) pth.removeAttribute('stroke-dasharray'); }); }
    e('night').setAttribute('opacity', 0); return s.tween(900, function (k) { if (live) e('sunm').setAttribute('transform', 'translate(0,' + (k * 60).toFixed(1) + ')'); }, 'in').then(function () { e('sunm').setAttribute('opacity', 0); e('rays').setAttribute('opacity', 0); e('night').setAttribute('opacity', 1); e('glowx').setAttribute('opacity', 1); s.sfx.pop(); }); }
  return { alt: 'Mr Gale paints a red line at 10 centimetres on the post. A new poster asks: how many swings to the red line? A giant bear is the prize. A catalogue lies open at four machines: a torch, a fan, a ball and a garden light.', tall: true,
    enter: function () { o.pose('up'); s.tween(900, function (k) { hat.set({ y: hy - 190 * 4 * k * (1 - k), rot: 360 * k }); }, 'lin').then(wear); s.wait(1100).then(function () { if (moved) return; g.hold(K.rect(-5, -34, 10, 44, { f: P.wood, w: 4 }) + K.rect(-10, -54, 20, 22, { f: P.red, w: 4, r: 3 }), { rot: -60 }); return g.at(px + 128, yy(10), 'f'); }).then(function () { s.sfx.paper(); return s.tween(500, function (k) { if (!moved) line(k); }, 'lin'); }).then(function () { line(1); }); },
    say: function (j) { if (j === 0) { o.turn(1); s.wait(500).then(function () { o.pose('pointup'); }); } else { moved = true; wear(); line(1); g.hold(''); g.turn(1); g.pose('point'); o.turn(1); o.pose('think'); } },
    cap: function () { line(1); },
    task: function () { wear(); line(1); cat.show(); cat.pop(); pg.forEach(function (n, i) { n.show(); n.pop(); }); s.sfx.paper(); },
    sort: { keep: true, icons: [0, 1, 2, 3].map(function (i) { return K.g(MACH[i](), [{ x: 24, sc: .68 }, { sc: .64 }, { sc: .64 }, { x: -18, y: -8, sc: .95 }][i]).replace(/class="(beam|glowx)" opacity="0"/g, 'class="$1" style="display:none"'); }), iconBox: '-98 -98 196 196', place: stamp, lock: function (i) { demo(i); } },
    wrong: function (bad) { (bad || []).forEach && bad.forEach(function (i) { demo(i); }); } };
},

/* 7. fifty */
function (s) {
  s.bg('yard', field()); var Y = A1, sw = yard(s, Y, { oil: 1, red: 1 }), N = 9, dd = dotAt(Y, N);   /* just below 10 cm */
  s.add(K.g(K.path('M-44,0L-54,-84L54,-84L44,0Z', { f: P.metal2, pr: 1 }) + K.shade('M14,-84L54,-84L44,0L12,0Z', 2) + K.path('M-26,-78l4,72M0,-78l0,72M26,-78l-4,72', { w: 4 }), { x: 548, y: 690 }), 'fg');
  var bin = s.L.fg.lastChild, pr = document.createElementNS('http://www.w3.org/2000/svg', 'g'); pr.innerHTML = K.g(K.path('M-40,0L-52,-78L-18,-92L10,-80L40,-90L44,0Z', { f: P.paper, pr: 1 }) + K.text('NEVER', -4, -46, { size: 20, font: 'sign', f: P.accent, cls: 'deco' }) + K.text('stops!', -4, -24, { size: 19, cls: 'deco' }), { x: 548, y: 606, rot: -9 }); s.L.fg.insertBefore(pr, bin);
  var o = s.actor('Otis', { x: 410, y: 664, sc: SC, dir: 1, mood: 'happy' }), g = s.actor('Mr Gale', { x: 936, y: 664, sc: SC, dir: -1, mood: 'happy', pose: 'up' }), w = s.actor('Winner', { look: { h: 'adult', skin: 1, hair: 'curls', hc: '#7a3f24', top: 'coat', tc: P.violet, legs: '#3b3550', boots: P.accent, voice: 1.2, scarf: P.accent2 }, x: 690, y: 664, sc: SC, dir: 1, mood: 'shock', pose: 'rest' });
  var tk = ticket('50'); w.hold(tk, { y: -30, sc: 1.6 }); var be = s.add(bear(0, 0, 1) + '<g class="hug" style="display:none">' + K.limb([[-62, -104], [-70, -62], [-30, -58]], 17, P.violet)[0] + K.circ(-26, -58, 12, { f: K.SKIN[1] }) + K.limb([[62, -104], [70, -62], [30, -58]], 17, P.violet)[0] + K.circ(26, -58, 12, { f: K.SKIN[1] }) + '</g>', 'fg'); be.set({ x: 822, y: 690, sc: .92 });
  [[0, 70], [4, 190], [3, 1090], [1, 1210]].forEach(function (a) { person(s, a[0], a[1], 668, { mood: 'happy', pose: 'up', id: 'c' + a[0] }); });
  var lv = s.add(''), lz = s.add('', 'mid'), cnt = s.add('', 'fx');
  function num(n) { cnt.html(K.tag(n, 858, 196, { size: 62, font: 'sign', bg: P.hi, pad: 22 })); }
  var over = false, rest = false, given = false;
  /* swing 50: held still for a moment at its highest point, just below the red line */
  function end() { if (over) return; over = true; num(50); sw.set(N); lv.html(K.line(dd[0], dd[1], PX + 84, dd[1], { w: 4, s: P.hi, dash: '8 7' })); lz.html(cone(522, 214, PX + 74, dd[1], 142, 82) + lens(522, 214, { c: 8, k: 14, dot: N, red: 10, tilt: 16 })); }
  /* then it dies away and hangs straight down */
  function settle() { var was = over; end(); if (rest) return; rest = true; s.wait(was ? 500 : 1700).then(die); }
  function die() { lz.hide(); lv.hide(); var t0 = s.t, go; if (s.RM) return sw.set(0); go = s.tick(function () { var t = s.t - t0, h = N * Math.pow(1 - Math.min(1, t / 6), 2); sw.node.set({ rot: ang(Y, h) * Math.cos(t * 4.2) }); if (t >= 6) { go(); sw.set(0); } }); }
  return { alt: 'The crowd counts out loud. The seat comes back just below the red line on the post. A woman jumps up and waves a ticket with the number 50. The old poster is in the bin. A giant bear waits beside Mr Gale.',
    enter: function () { num(48); var l = 48; s.tween(1900, function (k) { if (over) return; var n = K.lerp(48, 50, k); sw.node.set({ rot: ang(Y, K.lerp(back(48, OILED), N, k)) * Math.cos(n * 6.28318) }); if (Math.floor(n + .0001) !== l) { l = Math.floor(n + .0001); num(l); s.sfx.stamp(); } }, 'lin').then(function () { if (over) return; end(); lz.pop(); s.sfx.bell(); if (given) return; w.pose('wave'); w.mood('happy'); return w.hop(3); }); },
    say: function (j) { if (j === 0) { g.look(690, 500); } else { settle(); g.pose('hips'); g.mood('proud'); o.hop(1); o.pose('pointup'); } },
    do: function (done) { o.pose('rest'); g.pose('point'); w.pose('wave'); s.tap({ x: 690, y: 540, w: 0, r: 60 }, 'The winner, with ticket 50', function () { given = true; settle(); w.mood('happy'); s.sfx.win(); be.to({ x: 792, y: 648 }, 200, 'out').then(function () { return be.to({ x: 692, y: 676, sc: .9 }, 420, 'back'); }).then(function () { w.hold(''); w.pose('behind'); be.q('.hug').style.display = ''; g.pose('up'); o.pose('up'); o.hop(3); w.hop(2); be.to({ y: 654 }, 150).then(function () { be.to({ y: 676 }, 180, 'bounce'); }); s.confetti(700, 420, 30); return s.wait(1300); }).then(done); }); } };
}
] } });
})();
