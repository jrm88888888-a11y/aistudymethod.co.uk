/* P2, chapter 3: The gate in the wind */
(function () {
var K = window.K, P = K.P, L = K.place;
var RAD = Math.PI / 180;

/* ============ lanterns, fence, gate ============ */
function cols() { return [P.accent, P.accent2, P.paper, P.green, P.blue, P.rose]; }
function el_(x, y, a, b) { return 'M' + (x - a).toFixed(1) + ',' + y.toFixed(1) + 'a' + a.toFixed(1) + ',' + b.toFixed(1) + ' 0 1,0 ' + (2 * a).toFixed(1) + ',0a' + a.toFixed(1) + ',' + b.toFixed(1) + ' 0 1,0 ' + (-2 * a).toFixed(1) + ',0Z'; }
/* many round paper lanterns in a few paths. pts: [x, y of the hook, colour number] */
function lans(pts, r, o) {
  o = o || {}; var c = cols(), by = {}, rib = '', cap = '', lit = '', w = Math.max(2, Math.min(5, r * .24)), s = '';
  pts.forEach(function (p) { var x = p[0], y = p[1] + r * 1.15, k = p[2] % 6; by[k] = (by[k] || '') + el_(x, y, r, r * .9); lit += el_(x - r * .1, y + r * .08, r * .5, r * .52); rib += 'M' + (x - r * .9).toFixed(1) + ',' + (y - r * .34).toFixed(1) + 'q' + (r * .9).toFixed(1) + ',' + (r * .34).toFixed(1) + ' ' + (r * 1.8).toFixed(1) + ',0M' + (x - r * .9).toFixed(1) + ',' + (y + r * .3).toFixed(1) + 'q' + (r * .9).toFixed(1) + ',' + (r * .34).toFixed(1) + ' ' + (r * 1.8).toFixed(1) + ',0'; cap += 'M' + (x - r * .42).toFixed(1) + ',' + (y - r * .9).toFixed(1) + 'l' + (r * .84).toFixed(1) + ',0M' + (x - r * .36).toFixed(1) + ',' + (y + r * .9).toFixed(1) + 'l' + (r * .72).toFixed(1) + ',0'; });
  for (var k in by) s += K.path(by[k], { f: c[k], w: w });
  return s + (o.lit ? '<path d="' + lit + '" fill="#fff6c8" opacity=".75"/>' : '') + K.path(rib, { w: w * .55, o: .5 }) + K.path(cap, { w: w * 1.7 });
}
/* a sagging string with n lanterns on it */
function swag(x1, y1, x2, y2, sag, n, r, o) { o = o || {}; var cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag * 2, pts = []; for (var i = 0; i < n; i++) { var t = (i + .5) / n, q = 1 - t; pts.push([q * q * x1 + 2 * q * t * cx + t * t * x2, q * q * y1 + 2 * q * t * cy + t * t * y2, i + (o.k || 0)]); } return K.path('M' + x1 + ',' + y1 + 'Q' + cx + ',' + cy + ' ' + x2 + ',' + y2, { w: Math.max(2.5, r * .2) }) + lans(pts, r, o); }
/* rows of lanterns on a fence */
function rows(x0, x1, ys, gap, r, o) { var p = [], s = ''; ys.forEach(function (y, j) { var i = 0; for (var x = x0 + gap * (j % 2 ? .9 : .5); x < x1 - r * .6; x += gap) p.push([x, y, i++ + j * 2]); s += K.line(x0, y, x1, y, { w: 2.5 }); }); return s + lans(p, r, o); }
/* board fence from the front */
function fence(x0, x1, top, base, o) { o = o || {}; var bw = o.bw || 34, f = o.f || P.wood, d = '', e = ''; for (var x = x0, i = 0; x < x1 - 2; x += bw, i++) { d += 'M' + x + ',' + top + 'L' + x + ',' + base; if (i % 3 === 1) e += 'M' + x + ',' + top + 'h' + Math.min(bw, x1 - x) + 'V' + base + 'h-' + Math.min(bw, x1 - x) + 'Z'; } return K.rect(x0, top, x1 - x0, base - top, { f: f, w: 5 }) + '<path d="' + e + '" fill="' + P.ink + '" opacity=".09"/>' + K.path(d, { w: 3, o: .6 }) + K.rect(x0, top - 6, x1 - x0, 12, { f: P.wood2, w: 4 }); }
/* the gate from the front, turned about the left post by th degrees. Returns {svg, hx, hy: where a handle at the far edge is} */
function gateP(hx, top, bot, len, th, o) {
  o = o || {}; var hor = top + (bot - top) * .3, S = Math.sin(th * RAD), C = Math.cos(th * RAD), q = function (u, v) { var k = 1 / (1 - .3 * u * S), y = top + (bot - top) * v; return [hx + len * u * C * k, hor + (y - hor) * k]; }, n = 10, s = '', i, H = bot - top;
  s += K.poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], { f: P.wood });
  for (i = 0; i < n; i++) { if (i % 3 === 1) s += K.poly([q(i / n, 0), q((i + 1) / n, 0), q((i + 1) / n, 1), q(i / n, 1)], { f: P.ink, w: 0, o: .09 }); if (i) s += K.pline([q(i / n, 0), q(i / n, 1)], { w: 3, o: .6 }); }
  s += K.poly([q(.02, .84), q(.1, .84), q(.98, .16), q(.9, .16)], { f: P.wood2, w: 4 });
  [.08, .84].forEach(function (v) { s += K.poly([q(0, v), q(1, v), q(1, v + .1), q(0, v + .1)], { f: P.wood2, w: 4 }); });
  s += K.poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], { w: 5 });
  [.13, .89].forEach(function (v) { var a = q(.24, v); s += K.pline([q(0, v), a], { w: Math.max(7, H * .055) }) + K.circ(q(0, v)[0], q(0, v)[1], Math.max(5, H * .045), { f: P.metal2, w: 4 }); });
  var h = q(.93, .74); return { svg: s, hx: h[0], hy: h[1], k: 1 / (1 - .3 * S) };
}
function brass(x, y, s, rot) { return K.g(K.rect(-11, -36, 22, 72, { f: '#f2c14a', r: 8, w: 4.5 }) + K.path('M0,-22C26,-24 26,24 0,22', { w: 15 }) + K.path('M0,-22C26,-24 26,24 0,22', { w: 7, s: '#ffe08a' }) + K.circ(0, -28, 3, { f: P.ink, w: 0 }) + K.circ(0, 28, 3, { f: P.ink, w: 0 }), { x: x, y: y, sc: s || 1, rot: rot }); }
function shine(x, y, r) { var s = ''; [0, 45, 90, 135, 180, 225, 270, 315].forEach(function (a) { s += K.line(x + Math.cos(a * RAD) * r, y + Math.sin(a * RAD) * r, x + Math.cos(a * RAD) * (r + 16), y + Math.sin(a * RAD) * (r + 16), { s: P.hi, w: 6 }); }); return s; }
/* the armful of lanterns that Mr Gale carries */
function armful(s, short) { return K.g(short ? K.path('M-44,10C-84,30 -66,60 -78,84', { w: 4 }) + lans([[-78, 82, 1]], 15) : K.path('M-44,10C-90,40 -70,110 -84,150M46,16C78,50 64,90 72,128', { w: 4 }) + lans([[-84, 148, 1], [72, 126, 4], [-66, 74, 3]], 15) + lans([[-34, -52, 0], [0, -62, 4], [34, -50, 1]], 21) + lans([[-46, -18, 2], [-12, -26, 1], [22, -24, 3], [50, -14, 0]], 21) + lans([[-26, 10, 4], [8, 8, 5], [36, 14, 2]], 20), { sc: s || 1 }); }
function coat() { return { top: 'raincoat', tc: '#f5b22e', scarf: null, legs: '#3b4f78' }; }

/* ============ seen from above. Hinge at HX,HY. 140 units = 1 m. Angle 0 = wide open, 90 = shut ============ */
var HX = 330, HY = 190, M = 140;
function gp(a, d, off) { var c = Math.cos(a * RAD), s = Math.sin(a * RAD); return [HX + c * d * M - s * (off || 0), HY + s * d * M + c * (off || 0)]; }
function topLan(x, y, r, c) { return K.circ(x, y, r, { f: cols()[c % 6], w: 4 }) + K.path('M' + (x - r * .7) + ',' + (y - r * .7) + 'L' + (x + r * .7) + ',' + (y + r * .7) + 'M' + (x + r * .7) + ',' + (y - r * .7) + 'L' + (x - r * .7) + ',' + (y + r * .7) + 'M' + x + ',' + (y - r) + 'L' + x + ',' + (y + r) + 'M' + (x - r) + ',' + y + 'L' + (x + r) + ',' + y, { w: 2, o: .4 }) + K.circ(x, y, r * .3, { f: P.ink, w: 0 }); }
function tuft(x, y, s) { return 'M' + x.toFixed(0) + ',' + y.toFixed(0) + 'q' + 1 * s + ',' + -9 * s + ' ' + -6 * s + ',' + -14 * s + 'M' + x.toFixed(0) + ',' + y.toFixed(0) + 'q' + 2 * s + ',' + -10 * s + ' ' + 2 * s + ',' + -18 * s + 'M' + x.toFixed(0) + ',' + y.toFixed(0) + 'q' + 4 * s + ',' + -8 * s + ' ' + 10 * s + ',' + -12 * s; }
function topBG() {
  var r = K.rnd(4), g = '#4f8a66', s = K.rect(-400, -260, 2100, 1340, { f: g, w: 0 }), d = '', i, x, y, a, q;
  for (i = 0; i < 210; i++) { x = 350 + r() * 1150; y = -220 + r() * 1240; d += tuft(x, y, .8); } s += K.path(d, { w: 3, o: .26 });
  /* outside the field, on the left: trodden earth and a show tent */
  s += K.path('M-400,-260L306,-260C290,-90 322,20 304,150C292,300 330,420 306,560C290,700 322,860 306,1080L-400,1080Z', { f: '#c9a36a', w: 0 }) + K.path('M306,-260C290,-90 322,20 304,150M306,640C290,760 322,900 306,1080', { w: 3, o: .4 }); d = ''; for (i = 0; i < 46; i++) { x = -340 + r() * 600; y = -200 + r() * 1200; d += 'M' + x.toFixed(0) + ',' + y.toFixed(0) + 'q9,-7 18,0'; } s += K.path(d, { w: 3, o: .3 });
  s += K.path('M312,214C380,250 420,330 396,410C384,480 350,540 314,590Z', { f: '#c9a36a', w: 0, o: .55 });
  for (i = 0; i < 12; i++) { a = i * 30; s += K.poly([[90, 420], [90 + 150 * Math.cos(a * RAD), 420 + 150 * Math.sin(a * RAD)], [90 + 150 * Math.cos((a + 30) * RAD), 420 + 150 * Math.sin((a + 30) * RAD)]], { f: i % 2 ? P.accent : P.paper, w: 4 }); } s += K.circ(90, 420, 16, { f: P.accent2 });
  /* long, thick grass where the gate has to go */
  d = ''; var d2 = ''; for (i = 0; i < 150; i++) { a = 40 + r() * 48; q = 60 + r() * 360; x = HX + Math.cos(a * RAD) * q; y = HY + Math.sin(a * RAD) * q; if (i % 2) d += tuft(x, y, 1.5); else d2 += tuft(x, y, 1.3); } s += K.path(d2, { w: 5, s: '#8dbb62' }) + K.path(d, { w: 5, s: '#2c5a45' });
  /* the hut, from above */
  s += K.rect(1080, 90, 230, 190, { f: P.wood2, pr: 1 }) + K.rect(1080, 90, 230, 95, { f: P.wood }) + [122, 154, 216, 248].map(function (v) { return K.line(1084, v, 1306, v, { w: 3, o: .4 }); }).join('') + K.rect(1240, 110, 34, 34, { f: P.stone }) + K.rect(1150, 280, 70, 26, { f: P.hi, w: 4 });
  /* puddle: starts at 2.7 m */
  s += K.path('M708,142C712,104 748,92 788,100C826,110 838,160 830,206C826,252 800,290 760,284C722,280 708,252 708,214Z', { f: '#3f7fa6', w: 5 }) + K.path('M730,128q20,-10 40,0M770,250q18,-8 36,0M742,268q10,-5 22,0M786,140q14,-7 26,0', { s: P.paper, w: 4, o: .6 });
  /* fence: the top side and the gate side of the field */
  s += fenceTop(330, 46, 1700, 46) + fenceTop(322, -260, 322, 154) + fenceTop(322, 640, 322, 1080);
  for (x = 400, i = 0; x < 1640; x += 46, i++) s += topLan(x, 46 + 24, 14, i); for (y = -220, i = 2; y < 20; y += 46, i++) s += topLan(348, y, 14, i); for (y = 690; y < 1060; y += 46, i++) s += topLan(348, y, 14, i);
  s += post(322, 164) + post(322, 628);
  /* where the gate will be when it is shut */
  return s + K.rect(318, 204, 24, 398, { w: 5, s: P.paper, dash: '4 13' });
}
function fenceTop(x1, y1, x2, y2) { return K.line(x1, y1, x2, y2, { w: 24 }) + K.line(x1, y1, x2, y2, { w: 15, s: P.wood }) + K.path('M' + x1 + ',' + y1 + 'L' + x2 + ',' + y2, { w: 15, cap: 'butt', dash: '3 27', o: .5 }); }
function post(x, y) { return K.rect(x - 18, y - 17, 36, 34, { f: P.wood2, pr: 1, r: 3 }) + K.circ(x, y, 7, { w: 3, o: .5 }); }
/* the gate lying along +x from 0,0, with a tape measure along its closing side */
function bar(a, pole, o) {
  o = o || {}; var len = 3 * M, tl = (pole ? 4.5 : 3) * M, s = '', i, d = '';
  if (o.tape !== false) { s += K.rect(0, 12, tl, 33, { f: P.hi, w: 4 }); for (i = 0; i <= Math.round(tl / 14); i++) d += 'M' + i * 14 + ',13l0,' + (i % 10 === 0 ? 31 : i % 5 === 0 ? 14 : 8); s += K.path(d, { w: 2.5, cap: 'butt' }) ; var t = function (v, x, c) { return K.g(K.text(v, 0, 9.5, { size: 27, f: c }), { x: x, y: 29, rot: -a }); }; for (i = 0; i < tl / M; i++) s += t(i, i ? i * M - 15 : 8); var ew = pole ? 86 : 66; s += K.g(K.rect(-ew / 2, -21, ew, 42, { f: P.accent2, w: 4, r: 8 }) + K.text(pole ? '4.5 m' : '3 m', 0, 9.5, { size: 27 }), { x: tl + ew / 2 + (a > 30 ? 6 : 0), y: 29, rot: -a }); }
  /* bent grass in front of the bottom edge */
  d = ''; for (i = 0; i < 20; i++) d += 'M' + (30 + i * 20) + ',' + (i % 2 ? 8 : 10) + 'q6,12 -4,20'; s += K.path(d, { w: 4, s: '#2c5a45', o: o.tape === false ? 1 : 0 });
  s += K.rect(-6, -12, len + 6, 24, { f: P.wood, w: 5, r: 3 }) + K.path('M0,-3L' + (len - 4) + ',-3', { w: 2.5, o: .4 }); d = ''; for (i = 1; i < 10; i++) d += 'M' + i * 42 + ',-11l0,22'; s += K.path(d, { w: 2.5, o: .5 });
  if (pole) s += K.g(poleSVG(), { x: 1.5 * M, y: -21 }) + [1.8, 2.7].map(function (v) { return strap(v * M); }).join('');
  return s + K.circ(0, 0, 13, { f: P.metal, w: 5 }) + K.circ(0, 0, 4.5, { f: P.ink, w: 0 });
}
function poleSVG() { return K.rect(0, -8, 3 * M, 16, { f: '#e2b877', w: 5, r: 8 }) + K.path('M30,-1L180,-2M220,2L390,1', { w: 2.5, o: .4 }); }
function strap(x) { return K.rect(x - 11, -35, 22, 52, { f: P.blue, w: 4, r: 4 }) + K.rect(x - 7, -27, 14, 10, { f: P.metal, w: 3 }); }
/* Otis from above. Drawn pushing towards +y; h = the two hands, in his own frame */
function otisTop(h, o) {
  o = o || {}; h = h || [[-14, 44], [14, 44]]; var c = '#f5b22e', s = '';
  s += K.ell(-13, -20, 9, 15, { f: P.accent, w: 4 }) + K.ell(14, -8, 9, 15, { f: P.accent, w: 4 });
  s += K.ell(0, 0, 36, 21, { f: c }) + K.shade('M6,-20C26,-19 36,-9 36,0C36,10 24,20 8,21C18,8 18,-8 6,-20Z', 1);
  [[-27, 3, h[0], -1], [27, 3, h[1], 1]].forEach(function (q) { var mx = (q[0] + q[2][0]) / 2 + q[3] * 9, my = (q[1] + q[2][1]) / 2; s += K.limb([[q[0], q[1]], [mx, my], q[2]], 14, c)[0] + K.circ(q[2][0], q[2][1], 9, { f: K.SKIN[0], w: 4 }); });
  return s + '<g class="hat">' + K.circ(0, 4, 27, { f: P.accent }) + K.circ(0, 4, 18, { s: P.paper, w: 6 }) + K.circ(0, 4, 10, { f: P.paper, w: 4 }) + '</g>';
}
/* Mr Gale from above, arms full. Faces +y */
function galeTop() {
  var id = 'gtop', s = K.ell(-16, -22, 11, 18, { f: '#1f1420', w: 4 }) + K.ell(16, -22, 11, 18, { f: '#1f1420', w: 4 }) + '<clipPath id="' + id + '"><ellipse rx="48" ry="27"/></clipPath>' + K.ell(0, 0, 48, 27, { f: P.paper, w: 0 }) + '<g clip-path="url(#' + id + ')">' + [-44, -22, 0, 22, 44].map(function (x) { return K.rect(x - 6, -30, 12, 60, { f: P.accent, w: 0 }); }).join('') + '</g>' + K.ell(0, 0, 48, 27, {});
  s += K.path('M-30,60C-54,72 -48,90 -58,106', { w: 4 }) + topLan(-58, 106, 13, 1);
  [[-34, 44, 2], [0, 54, 0], [34, 44, 1], [-18, 70, 4], [18, 72, 3], [0, 88, 5]].forEach(function (q) { s += topLan(q[0], q[1], 19, q[2]); });
  s += K.limb([[-38, 6], [-66, 34], [-34, 66]], 16, P.accent)[0] + K.limb([[38, 6], [66, 34], [34, 66]], 16, P.accent)[0] + K.circ(-32, 68, 10, { f: K.SKIN[1], w: 4 }) + K.circ(32, 68, 10, { f: K.SKIN[1], w: 4 });
  return s + '<g class="hat">' + K.ell(0, 4, 43, 40, { f: '#22284a' }) + K.circ(0, 4, 29, { f: P.accent2, w: 4 }) + K.circ(0, 3, 24, { f: '#2d3560', w: 4 }) + K.shade('M6,-20A24,24 0 0,1 6,26C16,12 16,-8 6,-20Z', 2) + '</g>';
}
function hatBob(s, a) { var h = a.el.querySelector('.hat'); s.tick(function (t) { h = a.el.querySelector('.hat'); if (h) h.setAttribute('transform', a.talking && !s.RM ? 'rotate(' + (Math.sin(t * 11) * 9).toFixed(1) + ' 0 4)' : ''); }); }
/* leaves in the wind, moving to the right */
function leaves(s, n, sp, top) { var r = K.rnd(8), q = [], i; for (i = 0; i < n; i++) { var c = ['#c98a3a', '#8dbb62', '#b4502f'][i % 3], m = s.add(K.path('M-12,0C-6,-10 6,-10 13,0C6,9 -6,9 -12,0ZM-16,2L10,0', { f: c, w: 3 }), 'fx'); q.push({ n: m, x: r() * 1400 - 60, y: (top || 80) + r() * (640 - (top || 80)), v: (60 + r() * 90) * (sp || 1), p: r() * 6, r: r() * 360 }); m.set({ x: q[i].x, y: q[i].y, rot: q[i].r }); } if (!s.RM) s.tick(function (t, dt) { q.forEach(function (p) { p.x += p.v * dt; if (p.x > 1340) p.x = -60; p.n.set({ x: p.x, y: p.y + Math.sin(t * 2 + p.p) * 16, rot: p.r + t * 70 }); }); }); return q; }

/* the live view from above: a gate, Otis and his push */
function Top(s, o) {
  var me = Object.assign({ a: 0, d: .2, th: 0, pole: false, N: 150, arrow: true, sh: 0, push: 0 }, o), G = s.add(''), A = s.add('', 'fx'), ot = s.actor('Otis', { svg: otisTop(), x: 0, y: 0, cut: true });
  ot.sc = 1; hatBob(s, ot); me.ot = ot; me.G = G; me.A = A;
  me.C = function () { return gp(me.a, me.d, me.pole && me.d >= 1.5 ? -21 : 0); };
  me.dir = function () { var q = (me.a + me.th) * RAD; return [-Math.sin(q), Math.cos(q)]; };
  me.draw = function () {
    var ca = Math.cos(me.a * RAD), sa = Math.sin(me.a * RAD), c = Math.cos(me.th * RAD), side = c < -.01 ? 1 : -1, p = me.pole && me.d >= 1.5, s0 = side < 0 ? (p ? 29 : 12) : 12, D = me.dir(), sx = ca * me.sh, sy = sa * me.sh;
    G.html(K.g(bar(me.a, me.pole, me), { x: HX + sx, y: HY + sy, rot: me.a }));
    var end = Math.abs(c) < .01 && me.th > 0 && me.d >= (me.pole ? 4.5 : 3), along = -Math.sin(me.th * RAD) * 44, perp = Math.max(s0 + 32, s0 + 44 * Math.abs(c)), pos = end ? gp(me.a, me.d + 56 / M, p ? -21 : 0) : gp(me.a, me.d - along / M, side * perp);
    me.off = end ? 56 / M : -along / M;
    if (me.push) { pos[0] -= D[0] * me.push; pos[1] -= D[1] * me.push; }
    var rot = end ? me.a + 90 : me.a + me.th, over = Math.max(0, me.d + 21 / M - (me.pole ? 4.5 : 3)), h = end ? [gp(me.a, me.d, (p ? -21 : 0) - 10), gp(me.a, me.d, (p ? -21 : 0) + 10)] : [gp(me.a, me.d + 13 / M - over, side * (s0 + 2)), gp(me.a, me.d - 13 / M - over, side * (s0 + 2))], cr = Math.cos(-rot * RAD), sr = Math.sin(-rot * RAD);
    h = h.map(function (q) { var x = q[0] - pos[0], y = q[1] - pos[1]; return [x * cr - y * sr, x * sr + y * cr]; }); if (h[0][0] > h[1][0]) h.reverse();
    ot.x = pos[0] + sx; ot.y = pos[1] + sy; ot.rot = rot; ot.p.all.innerHTML = otisTop(h); ot.place();
    var z = me.C(), l = me.N * .7; A.html(me.arrow ? K.arrow(z[0] + sx, z[1] + sy, z[0] + sx + D[0] * l, z[1] + sy + D[1] * l, { c: P.accent, w: 13, head: 32, lw: 4 }) : '');
    if (me.after) me.after(z, D, l);
  };
  me.tip = function () { var z = me.C(), D = me.dir(), l = me.N * .7; return [z[0] + D[0] * l, z[1] + D[1] * l]; };
  me.turn = function (to, ms, ease) { var a0 = me.a; return s.tween(ms, function (k) { me.a = K.lerp(a0, to, k); me.draw(); }, ease || 'io'); };
  me.go = function (d, ms) { var d0 = me.d; me.arrow = false; return s.tween(ms, function (k) { me.d = K.lerp(d0, d, k); me.draw(); }, 'io'); };
  /* pushing hard, gate stuck */
  me.strain = function (ms, along) { return s.tween(ms || 800, function (k) { var w = Math.sin(k * 32) * (1 - k); if (along) { me.sh = (me.th < 0 ? 1 : -1) * Math.abs(w) * 9; } else { me.push = w * 4; } me.draw(); if (k >= 1) { me.sh = 0; me.push = 0; me.draw(); } }, 'lin'); };
  me.draw(); return me;
}
function splash(s, x, y) { s.sfx.splash(); for (var i = 0; i < 8; i++) (function (i) { var d = s.add(K.circ(0, 0, 6, { f: '#8fc8e0', w: 3 }), 'fx'), a = i * .785; s.tween(480, function (k) { d.set({ x: x + Math.cos(a) * 62 * k, y: y + Math.sin(a) * 50 * k, op: 1 - k * k }); }, 'out').then(function () { d.del(); }); })(i); }
function shutTag(s) { return s.add(K.tag('shut', 352, 508, { size: 30 }), 'mid'); }
function shutArc(s, from) { var q = gp(from, 445 / M), e = gp(84, 445 / M); return s.add(K.path('M' + q[0] + ',' + q[1] + 'A445,445 0 0,1 ' + e[0] + ',' + e[1], { s: P.paper, w: 8, dash: '1 19' }) + K.path('M' + (e[0] + 18) + ',' + (e[1] - 19) + 'L' + (e[0] - 4) + ',' + e[1] + 'L' + (e[0] + 20) + ',' + (e[1] + 16), { s: P.paper, w: 8 })); }

/* ============ front views ============ */
var OPEN = 62;
function caravanGate() { return gateP(350, 190, 430, 420, 0); }
function dayField(o) { o = o || {}; return L.sky(o.time || 'day', { sun: o.sun, moon: o.moon, mx: o.mx, my: o.my }) + K.hills(430, 70, 2, o.time === 'night' ? '#31497a' : '#9fc0a0'); }
function gateField(t) { var n = t === 'night', lit = { lit: n }, pole = function (x) { return K.rect(x - 7, 84, 14, 390, { f: P.wood2, w: 4 }); };
  return dayField({ time: t, mx: 1160, my: 130, sun: false }) + (n ? '' : K.sun(1150, 130, 44)) + pole(716) + pole(1010) + swag(330, 96, 716, 92, 26, 9, 18, lit) + swag(716, 92, 1010, 92, 22, 7, 18, { lit: n, k: 3 }) + swag(1010, 92, 1330, 86, 22, 7, 18, { lit: n, k: 4 }) + K.grass(462, 300, { f: n ? '#2f5a50' : '#86b064', tall: 5 }) + fence(-46, 318, 168, 470, { f: n ? '#8a5a48' : '#c98a52' }) + rows(-46, 314, [194, 262, 330, 398], 46, 17, lit) + K.path('M-40,640C300,600 800,600 1320,650L1320,760L-40,760Z', { f: n ? '#5b5a5c' : P.sand, w: 0 }) + K.path('M-40,640C300,600 800,600 1320,650', { w: 3, o: .35 }) + K.rect(318, 136, 36, 348, { f: P.wood2, pr: 1, r: 3 }) + K.path('M312,136L336,116L360,136Z', { f: P.wood }); }

var SAG = 2.2; /* degrees for each metre the sign is out from the hinges */
var GH = [354, 310]; /* the hinge line */
function plate(x, y, rot, o) { o = o || {}; return K.g(K.rect(-70, -41, 140, 82, { f: o.ghost ? 'none' : '#4a5068', w: o.ghost ? 6 : 5, s: o.ghost ? P.white : P.ink, dash: o.ghost ? '12 10' : '', r: 8 }) + (o.ghost ? '' : K.rect(-62, -33, 124, 66, { s: P.accent2, w: 4, r: 4 }) + K.text('GALE', 0, -2, { size: 33, font: 'sign', f: P.hi }) + [[-50, 21], [50, 21]].map(function (q) { return K.circ(q[0], q[1], 4, { f: P.metal, w: 2.5 }); }).join('')), { x: x, y: y, rot: rot || 0 }); }
function weight(x, y) { return K.arrow(x, y, x, y + 92, { c: P.hi, w: 13, head: 32, lw: 4 }); }
function gateAt(rot, inner) { return '<g transform="rotate(' + rot.toFixed(2) + ' ' + GH[0] + ' ' + GH[1] + ')">' + gateP(GH[0], 190, 430, 420, 0).svg + (inner || '') + '</g>'; }
function onGate(d, rot) { var x = d * M, c = Math.cos(rot * RAD), s = Math.sin(rot * RAD); return [GH[0] + x * c, GH[1] + x * s]; }
function sagLine(rot) { return '<g transform="rotate(' + rot + ' ' + GH[0] + ' ' + GH[1] + ')">' + K.rect(GH[0], 190, 420, 240, { s: P.ink, w: 9, dash: '4 15' }) + K.rect(GH[0], 190, 420, 240, { s: P.white, w: 5, dash: '4 15' }) + '</g>'; }
function light() { return K.rect(354, 428, 420, 38, { f: '#fff3c4', w: 0 }); }
function toolbox(x, y) { return K.g(K.path('M-26,-44C-26,-70 26,-70 26,-44', { w: 8 }) + K.rect(-54, -46, 108, 46, { f: P.accent, pr: 1, r: 4 }) + K.rect(-54, -46, 108, 15, { f: K.darker(P.accent, .8), w: 4 }) + K.rect(-9, -36, 18, 14, { f: P.metal, w: 3 }), { x: x, y: y }); }
function spanner() { return K.path('M-5,30L-5,-24C-16,-30 -16,-46 -6,-52L-6,-38L6,-38L6,-52C16,-46 16,-30 5,-24L5,30Z', { f: P.metal, w: 4 }); }

/* =============== CHAPTER 3 =============== */
SL.scenes('P2', { 3: { beats: [

/* 1. the safety hut */
function (s) {
  var w = '#c98f58', id = 'hutscr', far = 90;
  s.bg('hut', K.room({ wall: w, boards: false, pat: 'diag' }) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return K.line(-40, 40 + i * 70, 1320, 40 + i * 70, { w: 3, o: .3 }); }).join('') + K.window(60, 130, 170, 190, L.sky('dusk', { sun: false }) + K.wheel(140, 250, 62, {}) + K.hills(330, 20, 1, '#31497a'), {}) + K.shelf(1040, 190, 200, K.g(K.path('M-44,0C-46,-44 -14,-52 4,-52C34,-50 50,-30 46,0Z', { f: P.accent2, w: 5 }) + K.path('M-52,0L60,0', { w: 10 }), { x: 1096, y: 186 }) + K.rect(1170, 130, 22, 58, { f: P.accent, w: 4 }) + K.rect(1194, 142, 24, 46, { f: P.blue, w: 4 })) + K.g(K.path('M0,0L0,24M-26,24L26,24', { w: 5 }) + [-26, 0, 26].map(function (x, i) { return K.circ(x, 38, 11, { w: 5, s: P.ink }) + K.path('M' + x + ',48l0,34l10,0m-10,-12l8,0', { w: 5, s: [P.metal, P.accent2, P.metal][i] }); }).join(''), { x: 1130, y: 280 }) + K.lamp(1010, 30, true, { f: P.green }));
  /* the desk */
  s.add(K.rect(210, 520, 860, 30, { f: P.wood, pr: 1, r: 4 }) + K.rect(240, 550, 800, 210, { f: P.wood2, pr: 1 }) + K.rect(290, 580, 200, 60, { f: P.wood, w: 4 }) + K.circ(390, 610, 9, { f: P.hi, w: 4 }) + K.rect(790, 580, 200, 60, { f: P.wood, w: 4 }) + K.circ(890, 610, 9, { f: P.hi, w: 4 }) + K.path('M570,520L590,446L690,446L710,520Z', { f: P.metal2, pr: 1 }) + K.rect(316, 76, 648, 380, { f: '#4b5470', pr: 1, r: 22 }));
  var X0 = 340, X1 = 940, G0 = 352, pts = [], sky = '<clipPath id="' + id + '"><rect x="340" y="98" width="600" height="336" rx="12"/></clipPath><g clip-path="url(#' + id + ')"><svg x="340" y="98" width="600" height="336" viewBox="340 60 600 336"></svg>';
  sky += K.rect(330, 90, 620, 350, { f: '#4a5590', w: 0 }) + K.fade(330, 90, 620, 260, { dir: 'up', c: '#dd6f66', o: .9, gap: 18 }) + K.g(K.cloud(0, 0, .8, { f: '#4f5678', dark: 1 }) + K.cloud(96, 14, .6, { f: '#4f5678', dark: 1 }), { x: 800, y: 160 }) + K.g(K.cloud(0, 0, .6, { f: '#4f5678', dark: 1 }), { x: 680, y: 150 });
  sky += K.hills(330, 40, 3, '#3a4a7c') + K.tent(520, 346, 96, 96, {}) + K.rect(330, 344, 620, 100, { f: P.grass, w: 0 });
  sky += fence(330, 424, 206, 352, { bw: 20, f: '#b4703c' }) + fence(612, 950, 206, 352, { bw: 20, f: '#b4703c' }) + rows(330, 418, [216, 244, 272, 300, 326], 21, 8) + rows(618, 950, [216, 244, 272, 300, 326], 21, 8);
  sky += K.grass(350, 90, { f: P.grass }) + K.rect(412, 190, 16, 176, { f: P.wood2, w: 4 }) + K.rect(604, 190, 16, 170, { f: P.wood2, w: 4 }) + gateP(426, 210, 352, 176, 60).svg + '</g>';
  s.add(sky);
  var o = s.actor('Otis', { x: 590, y: 424, sc: .62, dir: -1, mood: 'worried', pose: 'point', wear: coat() }), g = s.actor('Mr Gale', { x: 770, y: 426, sc: .6, dir: -1, pose: { f: [.34, .5], b: [-.1, .5] }, mood: 'worried' }); g.hold(armful(.95, 1), { x: -24, y: 2 });
  s.add('<g clip-path="url(#' + id + ')">' + K.path('M360,98L470,98L350,300L340,300L340,130Z', { f: '#fff', w: 0, o: .1 }) + K.path('M500,98L530,98L400,434L370,434Z', { f: '#fff', w: 0, o: .08 }) + '</g>' + K.rect(340, 98, 600, 336, { w: 6, r: 12 }) + K.circ(910, 122, 8, { f: P.accent, w: 3, cls: 'blk' }) + K.circ(936, 445, 5, { f: P.green, w: 2.5 }), 'fg');
  /* radio and cocoa */
  var rad = s.add(K.g(K.line(-34, -84, -62, -146, { w: 6 }) + K.rect(-58, -86, 116, 84, { f: P.accent, pr: 1, r: 10 }) + K.circ(-20, -44, 25, { f: P.ink, w: 4 }) + [-32, -20, -8].map(function (x) { return K.line(x, -58, x, -30, { s: P.metal2, w: 4 }); }).join('') + K.rect(16, -72, 32, 18, { f: P.hi, w: 4 }) + K.circ(32, -32, 11, { f: P.paper, w: 4 }) + K.line(32, -32, 38, -39, { w: 4 }), { x: 372, y: 522 }), 'fg'), waves = s.add(K.path('M436,452q14,14 0,30M454,440q26,26 0,54M472,430q36,36 0,74', { s: P.paper, w: 7 }), 'fg'); waves.hide();
  s.add(K.g(K.path('M30,-46C62,-50 62,-10 28,-14', { w: 15 }) + K.path('M30,-46C62,-50 62,-10 28,-14', { w: 6, s: P.blue }) + K.path('M-34,-62L-30,-4Q-29,0 -24,0L24,0Q29,0 30,-4L34,-62Z', { f: P.blue, pr: 1 }) + K.ell(0, -62, 34, 9, { f: '#6a3a22' }) + K.rect(-16, -70, 14, 11, { f: P.white, w: 3, r: 3 }) + K.rect(4, -68, 13, 10, { f: P.rose, w: 3, r: 3 }), { x: 880, y: 522 }) + [0, 1].map(function (i) { return K.path('M' + (868 + i * 24) + ',444c-10,-14 10,-20 0,-36', { s: P.paper, w: 6, cls: 'steam' }); }).join(''), 'fg');
  return { alt: 'Evening in a wooden hut, with a radio and a mug of cocoa. A screen shows a field with a tall fence full of paper lanterns. The wide gate in the fence is open. Otis points at it. Mr Gale hugs a tangle of lanterns.',
    enter: function () { s.sfx.wind(); },
    say: function (j) { if (j === 0) { o.hop(2); } else { o.pose('rest'); o.turn(1); o.look(770, 250); waves.show(); s.sfx.buzz(); s.tick(function (t) { waves.set({ op: s.RM ? 1 : .45 + .55 * Math.abs(Math.sin(t * 5)) }); }); } },
    do: function (done) { waves.hide(); o.turn(-1); o.pose('point'); var went = false, go = function () { if (went) return; went = true; all.del(); ring.del(); s.sfx.click(); s.cam(510, 290, 2.3, 800).then(function () { return s.wait(500); }).then(done); }, all = anywhere(s, { x: 340, y: 98, w: 600, h: 336 }, go), ring = s.tap({ x: 400, y: 190, w: 200, h: 170 }, 'The gate on the screen', go); } };
},

/* 2. from above: right by the hinges */
function (s) {
  s.bg('top', topBG()); shutTag(s); var arc = shutArc(s, 14), walk = s.add(K.path('M404,132L728,132', { s: P.paper, w: 7, dash: '1 17' }) + K.path('M714,116L734,132L714,148', { s: P.paper, w: 7 }));
  var T = Top(s, {}), lab = s.add(K.text('push', 384, 292, { size: 30, a: 'l', f: P.white }), 'fx'), g = s.actor('Mr Gale', { svg: galeTop(), x: 928, y: 388 }); g.rot = 68; g.place(); hatBob(s, g); leaves(s, 7, .7);
  var ghost = s.add('', 'mid'), think = s.add('', 'fx');
  function reset() { ghost.html(''); think.html(''); T.a = 0; T.d = .2; T.N = 150; T.arrow = true; T.draw(); }
  function end() { lab.hide(); walk.hide(); ghost.html(K.rect(HX, HY - 12, 3 * M, 24, { s: P.paper, w: 5, dash: '12 10' })); }
  return { alt: 'The gate from above. It is a bar 3 metres long, with a hinge at its left end and a tape measure along it. Otis stands at 0.2 metres and pushes at a right angle to the gate. A dotted line runs from him to the far edge, where there is a puddle. A dotted curve shows the way to shut.',
    say: function (j) { if (j === 0) { T.strain(1500); s.sfx.thud(); } else { g.to({ sc: 1.08 }, 160).then(function () { return g.to({ sc: 1 }, 200); }); } },
    choose: function (i, o, shown) {
      if (shown) { end(); think.html(''); T.N = 130; T.d = 2.8; T.a = 15; T.arrow = true; T.draw(); return; }
      reset(); lab.hide(); walk.hide();
      if (!o.ok) { think.html(K.g(K.ell(0, 0, 168, 62, { f: P.white, w: 5, dash: '12 10' }) + K.g(K.rect(-120, -10, 200, 20, { f: P.wood, w: 4 }) + K.circ(-120, 0, 9, { f: P.metal, w: 4 }) + K.g(otisTop(), { x: 62, y: -32, sc: .5 }) + K.path('M104,-20l34,34M138,-20l-34,34', { w: 9, s: P.accent }), {}), { x: 570, y: 400 }) + K.circ(676, 318, 11, { f: P.white, w: 4 }) + K.circ(686, 284, 7, { f: P.white, w: 4 })); think.pop(); }
      return T.go(2.8, o.ok ? 750 : 600).then(function () { splash(s, T.ot.x, T.ot.y); T.N = 130; T.arrow = true; T.draw(); return o.ok ? s.wait(250) : T.strain(450); })
        .then(function () { think.html(''); end(); s.sfx.boom(); return T.turn(15, 700, 'out'); }); },
    right: function () { leavesHop(s, T); } };
},

/* 3. it moved. The pivot */
function (s) {
  s.bg('top', topBG()); var tg = shutTag(s); shutArc(s, 24);
  var T = Top(s, { a: 15, d: 2.8, N: 130 }), g = s.actor('Mr Gale', { svg: galeTop(), x: 928, y: 388 }); g.rot = 68; g.place(); hatBob(s, g); leaves(s, 7, .8);
  s.L.mid.insertBefore(s.add(K.circ(T.ot.x, T.ot.y, 52, { s: P.paper, w: 4, o: .7 }) + K.circ(T.ot.x, T.ot.y, 68, { s: P.paper, w: 3, o: .4 })).el, s.L.mid.firstChild);
  var gh = s.add(K.rect(HX, HY - 12, 3 * M, 24, { s: P.paper, w: 5, dash: '12 10' }) + K.g(otisTop(), { x: HX + .2 * M, y: HY - 56, o: .55 }) + K.tag('before', 466, 122, { size: 28 })), ga = s.add(K.path(arrowD(358, 190, 358, 295, 13, 32), { s: P.paper, w: 5, dash: '10 8', f: '#e2452f99' }), 'fx');
  return { alt: 'The gate has turned a little. Otis stands in the puddle near the far edge. A ghost picture shows him before, at the hinges, with a longer push arrow and the gate not moving.',
    enter: function () { gh.set({ op: 0 }); gh.to({ op: 1 }, 500); },
    say: function (j) { if (j === 0) T.ot.hop(2); else g.to({ rot: 90 }, 400); },
    do: function (done) { s.tap({ x: HX, y: HY, r: 50 }, 'The hinge', function () { gh.hide(200); ga.hide(200); tg.hide(); s.sfx.clank();
      var n = s.add(K.path('M444,420L340,206', { w: 13 }) + K.path('M444,420L340,206', { w: 6, s: P.hi }) + K.circ(HX, HY, 24, { s: P.hi, w: 8 }) + K.rect(386, 398, 354, 138, { f: P.paper, pr: 1, r: 6 }) + K.text('PIVOT', 563, 446, { size: 42, font: 'sign', f: P.accent }) + K.text('the point that\nsomething turns around', 563, 482, { size: 28 }), 'fx'); n.pop();
      /* rock the gate a little so that the pupil sees it turn about that point */
      s.wait(500).then(function () { T.arrow = false; return T.turn(21, 650); }).then(function () { return T.turn(15, 650); }).then(function () { return s.wait(1300); }).then(done); }); } };
},

/* 4. the test log */
function (s) {
  s.bg('fence', fenceScene());
  var D = [0.5, 1, 1.5, 2, 2.5, 3], F = [720, 360, 240, 180, 144, 120], x0 = 292, y0 = 74, RH = 39, TY = y0 + 76, HH = 72;
  var log = s.add(K.rect(x0, y0, 478, 76 + HH + RH * 6 + 8, { f: P.paper, pr: 1, r: 4 }) + K.text('Gate test. Push at a right\nangle to the gate.', x0 + 239, y0 + 32, { size: 29, lh: 33 }) + K.grid(x0 + 8, TY, [['Distance from\nthe hinges (m)', 216], ['Push needed to\nmove the gate (N)', 246]], D.map(function (d, i) { return [d, F[i]]; }), { rh: RH, hh: HH, size: 29, hs: 27 }) + '<g class="mk"></g>', 'mid'), note = s.add(K.g(K.rect(-104, -38, 208, 76, { f: P.hi, pr: 1, r: 3 }) + K.circ(0, -30, 7, { f: P.accent, w: 3 }) + K.text('Otis: 150 N', 0, 16, { size: 33 }), { x: 882, y: 132, rot: 2 }), 'mid');
  note.pivot(882, 132); log.hide(); note.hide(); var inn = false; function slide(now) { if (inn) return; inn = true; log.show(); note.show(); if (!now) { log.set({ y: -560 }); note.set({ y: -300 }); } if (now) { log.set({ y: 0 }); note.set({ y: 0 }); return; } s.sfx.paper(); log.to({ y: 0 }, 520, 'back'); note.to({ y: 0 }, 700, 'back'); }
  s.add(K.crate(528, 712, .56));
  var o = s.actor('Otis', { x: 556, y: 710, sc: .98, sit: true, mood: 'cross', wear: coat(), pose: { f: [.95, .1], b: [.5, .55] } }), g = s.actor('Mr Gale', { x: 884, y: 700, sc: .96, dir: -1, mood: 'cross', pose: { f: [.34, .5], b: [-.1, .5] } }); g.hold(armful(1), { x: -24, y: 2 });
  /* one boot is off: a striped sock on that foot, the boot upside down in his hand */
  var sock = document.createElementNS('http://www.w3.org/2000/svg', 'g'); sock.innerHTML = K.g(K.path('M-16,-30L13,-30L14,-15C24,-13 31,-6 31,2L-16,2Z', { f: P.paper, w: 5 }) + K.path('M-14,-20L12,-20M-14,-9L20,-9', { w: 5, s: P.blue }), { x: 49, y: 0 }); o.p.all.insertBefore(sock, o.p.bd);
  var boot = K.path('M-15,-44L13,-44L14,-14C26,-12 34,-6 34,2L-15,2Z', { f: P.accent, w: 5 }) + K.path('M-15,-34L13,-34', { w: 4 }); o.hold(boot, { rot: 168, x: 4, y: -4 });
  var drip = s.tick(function (t, dt) { drip.q = (drip.q || 0) - dt; if (drip.q < 0 && !drip.off) { drip.q = .2; var h = o.handXY('f'), d = s.add(K.path('M0,-9C6,1 5,8 0,8C-5,8 -6,1 0,-9Z', { f: '#8fc8e0', w: 3 }), 'act'); s.tween(520, function (k) { d.set({ x: h[0] + 6 + (Math.sin(t * 40) * 8), y: h[1] + 40 + k * k * 92 }); }, 'lin').then(function () { d.del(); }); } });
  s.add(K.ell(640, 713, 50, 9, { f: '#8fc8e0', w: 4 }));
  function mark(i, ok, col) { log.q('.mk').innerHTML = i < 0 ? '' : K.rect(x0 + (col ? 224 : 4), TY + HH + RH * i + 1, col ? 250 : 470, RH - 1, { s: ok ? P.green : P.accent, w: 9, r: 4, dash: ok ? '' : '14 11' }); }
  return { alt: 'Otis sits on a crate and tips water out of his boot. Mr Gale frowns over an armful of lanterns. A test log lists the push needed to move the gate at six distances from the hinges. At 0.5 metres, 720 newtons. At 1 metre, 360. At 1.5, 240. At 2, 180. At 2.5, 144. At 3, 120. A note says: Otis, 150 newtons.',
    say: function (j) { if (j === 0) { g.hop(1); } else { slide(); g.mood('think'); g.look(500, 200); o.look(500, 200); } },
    cap: function () { slide(true); }, task: function () { slide(true); },
    number: { say: function (v, ok) { mark(D.indexOf(v) >= 0 ? D.indexOf(v) : F.indexOf(v), ok, D.indexOf(v) < 0); if (!ok) note.shake(); } },
    right: function () { mark(4, true); drip.off = true; o.mood('happy'); o.pose({ f: [.95, .1], b: [-.34, -.94] }); o.hop(2); g.mood('calm'); } };
},

/* 5. stuck again: pole, place, angle */
function (s) {
  s.bg('top', topBG()); var A0 = 45, tg = shutTag(s), arc = shutArc(s, 52);
  var loose = s.add(K.g(poleSVG(), { x: 500, y: 112 }) + [[444, 112], [478, 134]].map(function (q) { return K.circ(q[0], q[1], 17, { w: 16 }) + K.circ(q[0], q[1], 17, { w: 8, s: P.blue }) + K.rect(q[0] + 8, q[1] - 7, 16, 14, { f: P.metal, w: 3 }); }).join(''));
  var ring = s.add('', 'mid'), T = Top(s, { a: A0, d: 3 }), g = s.actor('Mr Gale', { svg: galeTop(), x: 905, y: 430 }); g.rot = 72; g.place(); hatBob(s, g); leaves(s, 12, 1.6); var m = s.add('', 'fx');
  var dark = s.add(K.rect(-400, -260, 2100, 1340, { f: '#141a38', w: 0 }), 'fx'), rain = s.add(K.g(K.rain(150), { x: -250, y: -80, sc: 1.45 }), 'fx'), hO, hA, pt, seg, busy = false, shut = false, live = false; dark.set({ op: 0 }); rain.hide();
  function need() { var c = Math.abs(Math.cos(T.th * RAD)); return c < .01 ? null : Math.round(600 / T.d / c); }
  function meter() { var n = need(); m.html(K.g(K.rect(-112, -78, 224, 162, { f: P.ink, pr: 1, r: 12 }) + K.text('Push needed', 0, -42, { size: 30, f: P.paper }) + K.rect(-96, -28, 192, 60, { f: '#0e1126', w: 4, s: P.metal2, r: 6 }) + (n == null ? K.text('no turning', 0, 11, { size: 31, f: P.rose }) : K.text(n + ' N', 0, 19, { size: 47, f: n <= 150 ? '#9fe0a8' : P.hi, font: 'num' })) + K.text('Otis: 150 N', 0, 69, { size: 30, f: P.paper }), { x: 876, y: 240 })); }
  T.after = function (z, D, l) { if (hO && !busy) { hO.set({ x: T.ot.x, y: T.ot.y }); hA.set({ x: z[0] + D[0] * (l + 10), y: z[1] + D[1] * (l + 10) }); } var u = [Math.cos(T.a * RAD), Math.sin(T.a * RAD)], o = T.ot; ring.html(live && !busy ? [-1, 1].map(function (q) { var x = o.x + u[0] * q * 62, y = o.y + u[1] * q * 62; return K.g(K.path('M-8,-15L10,0L-8,15', { w: 17 }) + K.path('M-8,-15L10,0L-8,15', { w: 8, s: P.hi }), { x: x, y: y, rot: T.a + (q < 0 ? 180 : 0) }); }).join('') : ''); };
  function upd() { T.draw(); meter(); }
  function pole(on) { if (T.pole === on || busy) return; T.pole = on; if (pt) pt.el.style.display = on ? 'none' : ''; if (on) s.cam(640, 392, .92, 350); else s.cam(640, 360, 1, 350); if (!on) { T.d = Math.min(3, T.d); loose.show(); } else { loose.hide(); s.sfx.clank(); } upd(); }
  function show(v) { [hO, hA].forEach(function (n) { if (n) n.el.style.display = v ? '' : 'none'; }); if (pt) pt.el.style.display = v && !T.pole ? '' : 'none'; }
  function verdict() {
    var n = need(), c = Math.cos(T.th * RAD), t = 'The meter says ' + n + ' N, and Otis has 150 N. ';
    if (n == null) return T.th > 0 ? 2 : 'Otis pulls the gate away from its hinges. It does not turn. The line of his push still goes through the pivot, so it has no turning effect.';
    if (c < 0) return n <= 150 ? 6 : 'That push points the opening way. Turn the arrow round, towards shut. Then look for a place where the meter says 150 N or less.';
    if (n <= 150) return true;
    if (T.th) return T.th > 0 ? 5 : 'The meter goes up. Part of this slanting push points along the gate, so less of it turns the gate.';
    if (T.d <= .5) return 1; if (T.d === 1.5) return 0; if (T.pole && T.d === 3) return 3; if (T.pole && T.d > 3) return 4;
    if (T.d === 3) return t + 'He was stuck here before. What else could you change?'; return t + 'Slide him along and watch the meter. Which way makes it drop?';
  }
  function close(ms) { busy = true; T.tape = false; T.after(T.C(), T.dir(), 105); m.hide(); tg.hide(); show(false); s.cam(640, 458, .76, ms * .5); s.sfx.boom(); return s.tween(ms, function (k) { T.a = K.lerp(A0, 90, k); T.draw(); }, 'io').then(function () { shut = true; }); }
  return { tall: true, alt: 'From above. The gate is now halfway round and stuck in long grass. Otis pushes at its far edge. A long pole and two straps lie by the fence. A meter shows the push needed, 200 newtons, and the push that Otis has, 150 newtons.',
    enter: meter,
    say: function (j) { if (j === 0) { T.strain(1500); s.sfx.thud(); } else { loose.pivot(700, 112); loose.to({ sc: 1.07 }, 220).then(function () { return loose.to({ sc: 1 }, 260); }); } },
    task: function () { live = true;
      pt = s.tap({ x: 420, y: 76, w: 510, h: 76 }, 'The pole and the straps', function () { seg ? seg.set(T.pole ? 0 : 1) : pole(!T.pole); }, { ring: false, keep: true, noauto: true });
      hO = s.add('<circle r="6" fill="transparent"/>', 'ui'); hA = s.add(K.circ(0, 0, 21, { f: P.white, w: 5 }) + K.path('M-9,-5A10,10 0 0,1 9,-3M9,5A10,10 0 0,1 -9,3M9,-12l1,10l-9,-1M-9,12l-1,-10l9,1', { w: 3.5 }), 'ui');
      /* the kit's front() puts the node back into the page, which would let go of the finger on a fast move */
      hO.front = hA.front = function () { return this; };
      s.drag(hO, { key: 36, hit: { x: -50, y: -50, w: 100, h: 100 }, label: 'Otis. Move him along the gate', move: function (x, y) { if (busy) return; var d = ((x - HX) * Math.cos(T.a * RAD) + (y - HY) * Math.sin(T.a * RAD)) / M - T.off, mx = T.pole ? 4.5 : 3; d = K.clamp(Math.round(d * 4) / 4, .25, mx); if (d !== T.d) s.sfx.click(); T.d = d; upd(); }, drop: function () { T.draw(); } });
      s.drag(hA, { key: 34, hit: { x: -50, y: -50, w: 100, h: 100 }, label: 'The tip of the push arrow. Turn the push', move: function (x, y) { if (busy) return; var z = T.C(), q = Math.atan2(-(x - z[0]), y - z[1]) / RAD - T.a; q = Math.round(q / 15) * 15; q = ((q + 180) % 360 + 360) % 360 - 180; if (q === -180) q = 180; if (q !== T.th) s.sfx.click(); T.th = q; upd(); }, drop: function () { T.draw(); } });
      upd(); },
    build: { label: 'Push', mount: function (w) { seg = w.seg('The pole', ['Leave it', 'Strap it on'], function (i) { pole(!!i); }, 0); w.text('Slide Otis along. Turn the tip of his arrow.'); },
      check: function () {
        var v = verdict(), c = Math.cos(T.th * RAD), p; busy = true; show(false); T.after(T.C(), T.dir(), 105);
        if (v === true) { var dd = T.d, nn = Math.round(need()); return close(1500).then(function () { return dd === 4.5 && nn === 133 ? true : { win: 'At ' + dd + ' m from the hinges, the gate needs about ' + nn + ' N with this push. Otis has 150 N. It turns!' }; }); }
        if (v === 6) { g.to({ x: 935, y: 385 }, 500); p = T.turn(36, 800).then(function () { return s.wait(450); }).then(function () { g.to({ x: 905, y: 430 }, 600); return T.turn(A0, 500); }); } else { s.sfx.thud(); p = T.strain(900, need() == null); }
        return p.then(function () { busy = false; if (seg) pole(seg.v === 1); show(true); T.draw(); return v; }); },
      solve: function () { if (shut) return; busy = false; T.th = 0; seg.set(1); T.pole = true; loose.hide(); T.d = 4.5; upd(); } },
    right: function () { (shut ? Promise.resolve() : close(1300)).then(function () { T.arrow = false; T.draw(); arc.hide(); s.sfx.clank(); s.burst(470, 560, 'Click!'); return s.wait(1000); }).then(function () { /* indoors, before the storm. The picture stays wide, so the whole gate and its pole can be seen */
      T.ot.to({ rot: T.ot.rot + 180 }, 250); T.ot.to({ x: 1185, y: 292 }, 1100, 'io').then(function () { T.ot.hide(); }); g.to({ rot: -100 }, 250); g.to({ x: 1185, y: 300 }, 950, 'io').then(function () { g.hide(); }); return s.wait(1000); }).then(function () { s.sfx.wind(); rain.show(); return dark.to({ op: .42 }, 800); }); } };
},

/* 6. morning */
function (s) {
  var n = 0, str = '', i, ys = [[300, 40], [300, 80], [340, 120]];
  function sw(x1, y1, x2, y2, sag, c, k) { n += c; return K.g(swag(x1, y1, x2, y2, sag, c, 12, { k: k }), { cls: k % 2 ? 'bob' : '' }); }
  var pole = function (x, y) { return K.rect(x - 7, y, 14, 560 - y, { f: P.wood2, w: 4 }); };
  str += sw(-20, 70, 420, 92, 26, 17, 0) + sw(420, 92, 860, 92, 30, 17, 2) + sw(860, 92, 1300, 70, 26, 17, 4) + sw(-20, 132, 420, 150, 26, 17, 1) + sw(420, 150, 860, 150, 30, 17, 3) + sw(860, 150, 1300, 132, 26, 17, 5) + sw(-20, 196, 420, 210, 24, 17, 2) + sw(420, 210, 860, 210, 30, 17, 4) + sw(860, 210, 1300, 196, 24, 17, 0);
  /* exactly 500: what the strings do not hold hangs on the fence; one big one is for the pupil */
  var left = 500 - n - 1, pts = [], gap = 21.2, lines = ''; [326, 352, 378, 404, 430, 456, 480].forEach(function (y, j) { lines += K.line(-46, y, 508, y, { w: 2 }) + K.line(772, y, 1326, y, { w: 2 }); [[-30, 508], [782, 1322]].forEach(function (r) { for (var x = r[0] + (j % 2 ? 10 : 0); x < r[1] - 4; x += gap) pts.push([x, y, pts.length + j]); }); }); pts = pts.filter(function (p, i) { return Math.floor((i + 1) * left / pts.length) > Math.floor(i * left / pts.length); });
  s.total = n + 1 + pts.length;
  var bg = L.sky('day', { mx: 1150, my: 260 }) + K.hills(330, 50, 2, '#9fc0a0') + fence(-46, 500, 318, 506, { bw: 30, f: '#c98a52' }) + fence(780, 1330, 318, 506, { bw: 30, f: '#c98a52' }) + lines + lans(pts, 8.5) + K.rect(498, 296, 20, 214, { f: P.wood2, w: 4 }) + K.rect(762, 296, 20, 214, { f: P.wood2, w: 4 }) + gateP(518, 322, 498, 244, 0).svg + pole(420, 74) + pole(860, 74) + str + K.grass(500, 260, { f: '#86b064' }) + K.path('M540,506L740,506C760,590 900,660 1010,760L270,760C380,660 520,590 540,506Z', { f: P.sand, w: 5 }) + K.path('M506,520C480,600 360,670 250,760', { w: 0 });
  /* what the storm left on the path */
  var r = K.rnd(12), tw = ''; for (i = 0; i < 46; i++) { var y = 530 + r() * 180, hw = 90 + (y - 506) * 1.05, x = 640 + (r() * 2 - 1) * hw, q = .6 + (y - 506) / 260; tw += i % 3 ? K.g(K.path('M-12,0C-6,-10 6,-10 13,0C6,9 -6,9 -12,0ZM-16,2L10,0', { f: ['#c98a3a', '#6f9c48', '#b4502f'][i % 3 === 1 ? i % 2 : 2], w: 3 }), { x: x, y: y, sc: q, rot: r() * 360 }) : K.g(K.path('M-26,4L24,-4M-4,1L8,-14M8,-2L18,8', { w: 6, s: P.wood2 }), { x: x, y: y, sc: q, rot: r() * 360 }); }
  s.bg('morning', bg + tw);
  var big = s.add(K.g(K.line(0, -46, 0, 0, { w: 4 }) + lans([[0, 0, 0]], 36), {}), 'mid'); big.set({ x: 640, y: 282 }); s.add(K.line(640, 205, 640, 240, { w: 4 }));
  var o = s.actor('Otis', { x: 440, y: 690, sc: 1.1, pose: 'pointup', mood: 'happy' }), g = s.actor('Mr Gale', { x: 870, y: 690, sc: .94, dir: -1, pose: 'up', mood: 'tired' });
  var dark = s.add(K.rect(-60, -60, 1400, 860, { f: '#141a38', w: 0 }), 'fx'), rain = s.add(K.rain(100), 'fx');
  if (s.RM) { dark.hide(); rain.hide(); }
  return { alt: 'Morning after the storm. The sky is blue and the gate is shut. Twigs and leaves lie all over the path. Hundreds of bright paper lanterns hang along the fence and on strings above the field. Otis points up at them.',
    enter: function () { s.sfx.wind(); big.set({ rot: 14 }); s.tween(2400, function (k) { big.set({ rot: 14 * (1 - k) * Math.cos(k * 16) }); }, 'lin'); rain.to({ op: 0 }, 900).then(function () { rain.hide(); }); dark.set({ op: .82 }); dark.to({ op: 0 }, 1100, 'io').then(function () { dark.hide(); }); g.look(600, 200); o.look(700, 200); },
    say: function () { s.wait(1100).then(function () { o.hop(2); return g.pose('wave'); }).then(function () { g.mood('happy'); }); },
    do: function (done) { var went = false, all = anywhere(s, { x: -40, y: 60, w: 1360, h: 440 }, go), ring = s.tap({ x: 640, y: 322, r: 54 }, 'A paper lantern', go); function go() { if (went) return; went = true; all.del(); ring.del(); s.sfx.bell(); o.pose('up'); s.tween(900, function (k) { big.set({ rot: 20 * (1 - k) * Math.sin(k * 15) }); }, 'lin').then(done); } } };
},

/* 7. a heavy sign */
function (s) {
  s.bg('gate', gateField('day')); s.add(light()); var G = s.add(gateAt(0)), dots = s.add(sagLine(5.5)), think = s.add('', 'mid');
  var t = s.actor('Tamsin', { x: 548, y: 700, pose: 'hips', mood: 'think' }); s.add(toolbox(440, 700), 'act'); var HP = { f: [.62, -.62], b: [1.15, -.5] };
  var g = s.actor('Mr Gale', { x: 940, y: 668, sc: .9, dir: -1, pose: HP, mood: 'happy' }), sg = s.add(plate(0, 0) + weight(0, 0), 'act'), SX = 858, SY = 404; sg.set({ x: SX, y: SY }); var at = null;
  function gate(rot) { G.html(gateAt(rot)); }
  function home() { dots.hide(); t.walk(548, { keep: true, speed: 9000 }); t.y = 700; t.turn(1); t.pose('hips', 0); think.html(''); gate(0); at = null; sg.set({ x: SX, y: SY, rot: 0 }); g.pose(HP, 0); }
  /* put the sign d metres out from the hinges: the gate turns down about the hinges by SAG x d */
  function put(rot, d) { var q = onGate(d, rot); gate(rot); sg.html(plate(0, 0, rot) + weight(0, 0)); sg.set({ x: q[0], y: q[1] }); }
  /* she walks to x, y and puts her hand to hx, hy, worked out for where she will be */
  function stand(x, y, hx, hy) { var h = t.shoulder('f'); t.walk(x, { keep: true, speed: 700 }); t.to({ y: y }, 260); t.pose({ f: [((hx - x) * t.dir - h[0]) / t.R, (hy - y - h[1]) / t.R], b: [-.12, .9] }, 300); }
  function hang(d, ms, ms2) { var q = onGate(d, 0), e = onGate(d, SAG * d), near = d < 1; g.pose('rest'); t.turn(near ? -1 : 1); t.look(q[0], q[1]); stand(near ? 545 : q[0] - 90, 628, e[0] + (near ? 46 : -44), e[1] + 44); return sg.to({ x: q[0], y: q[1] }, ms || 480, 'out').then(function () { s.sfx.clank(); return s.tween(ms2 || 620, function (k) { put(SAG * d * k, d); }, 'bounce'); }).then(function () { if (SAG * d > 4.3) { s.sfx.thud(); s.puff(760, 470, '#86b064', 6); g.mood('shock'); } }); }
  return { alt: 'The gate from the front, in the morning. Two hinges fix it to the post on the left. Its right edge is free. A strip of light shows under it. A dotted outline shows the gate sagging, with its far edge turned down. Mr Gale holds a heavy iron sign to one side. An arrow shows its weight, pointing down. Tamsin has her toolbox.',
    enter: function () { s.sfx.thud(); g.to({ rot: 5 }, 200).then(function () { return g.to({ rot: -4 }, 260); }).then(function () { return g.to({ rot: 0 }, 240); }); },
    say: function () { t.look(860, 380); }, cap: function () { dots.to({ op: .2 }, 200).then(function () { return dots.to({ op: 1 }, 300); }); },
    choose: function (i, o, shown) {
      if (shown) { home(); t.x = 575; t.turn(-1); g.pose('rest', 0); put(SAG * .62, .62); g.mood('calm'); return; }
      home(); g.mood('happy'); if (o.ok) return hang(.62, 600).then(function () { return s.wait(250); });
      var ds = i === 0 ? [1.5] : i === 2 ? [2.45] : [.62, 2.45]; think.html(K.rect(GH[0], 190, 420, 240, { s: P.white, w: 6, dash: '14 11' }) + ds.map(function (d) { return plate(GH[0] + d * M, 310, 0, { ghost: 1 }); }).join(''));
      return s.wait(ds[1] ? 500 : 750).then(function () { think.html(''); return hang(ds[0], 300, ds[1] ? 400 : 560); }).then(function () { if (ds[1]) return s.wait(200).then(function () { gate(0); sg.html(plate(0, 0) + weight(0, 0)); return hang(ds[1], 260, 420); }); }).then(function () { return s.wait(ds[1] ? 100 : 200); }); },
    right: function () { t.turn(-1); t.walk(575, { keep: true }); t.to({ y: 700 }, 250); t.pose('pointup'); t.hold(spanner(), { rot: 10, y: -14 }); t.mood('happy'); g.mood('calm'); s.sfx.stamp(); } };
},

/* 8. the handle */
function (s) {
  s.bg('gate', gateField('day')); s.add(light()); var rot = SAG * .62, q = onGate(.62, rot); s.add(gateAt(rot) + plate(q[0], q[1], rot)); var fixed = s.add('');
  s.add(toolbox(980, 704), 'act'); var t = s.actor('Tamsin', { x: 880, y: 700, dir: -1, pose: 'hips', mood: 'think' }), g = s.actor('Mr Gale', { x: 544, y: 712, sc: .92, dir: -1, mood: 'proud', pose: 'rest' });
  var h = brass(0, 0, .95); function hold(o) { g.hold(h, Object.assign({ x: 0, y: -12 }, o)); }
  return { alt: 'The sign is bolted to the gate next to the hinges, and the gate hangs straight. Mr Gale holds a shiny brass door handle next to the hinges too. Tamsin looks at him with her hands on her hips.',
    say: function () { hold(); g.at(402, 402, 'f'); s.sfx.coin(); s.wait(450).then(function () { var n = s.add(shine(392, 388, 46), 'fx'); return s.wait(500).then(function () { return n.hide(200); }); }); },
    task: function () { hold(); g.at(402, 402, 'f', 1); t.look(400, 400); },
    model: function () { g.hold(''); g.mood('happy'); g.walk(884, { face: -1 }); t.walk(1230, { face: -1 }); s.wait(300).then(function () { var b = GH[0] + 2.78 * M, y = 190 + .74 * 240 + Math.sin(rot * RAD) * 2.78 * M; s.sfx.clank(); fixed.html(brass(b, y, .95) + shine(b, y, 46)); fixed.pop(); return s.wait(500); }).then(function () { g.pose(reachFrom(g, 884, 712, -1, 790, 400)); }); } };
},

/* 9. tea for Mum */
function (s) {
  s.bg('caravan', caravan());
  /* worktop, old tap, kettle */
  s.add(K.rect(452, 520, 372, 240, { f: '#3f7f86', pr: 1 }) + K.rect(480, 560, 140, 150, { w: 4 }) + K.rect(656, 560, 140, 150, { w: 4 }) + K.circ(602, 634, 7, { f: P.hi, w: 3 }) + K.circ(674, 634, 7, { f: P.hi, w: 3 }) + K.rect(436, 500, 404, 24, { f: P.paper, pr: 1, r: 4 }));
  var water = s.add(''), kettle = s.add(K.g(K.path('M34,-40C62,-44 60,-26 74,-56', { w: 16 }) + K.path('M34,-40C62,-44 60,-26 74,-56', { w: 8, s: P.accent }) + K.path('M-40,0C-50,-30 -40,-50 -26,-54L26,-54C40,-50 50,-30 40,0Z', { f: P.accent, pr: 1 }) + K.ell(0, -54, 27, 7, { f: P.ink, w: 4 }) + K.path('M-44,-30C-76,-40 -76,-4 -44,-6', { w: 7 }), { x: 712, y: 500 }));
  s.add(K.path('M598,496L598,436C598,410 614,402 640,402L690,402C708,402 712,408 712,416', { w: 34, cap: 'butt' }) + K.path('M598,496L598,436C598,410 614,402 640,402L690,402C708,402 712,408 712,416', { w: 23, s: P.metal2, cap: 'butt' }) + K.rect(692, 410, 40, 13, { f: P.metal2, w: 5 }) + K.rect(578, 484, 40, 18, { f: P.metal2 }) + K.rect(610, 370, 20, 22, { f: P.metal, w: 4 }));
  var top = s.add(''), spareQ = s.add(K.g(K.rect(0, -7.5, 110, 15, { f: P.blue, w: 4, r: 7 }), { x: 508, y: 488, rot: -56 })), spareP = s.add(K.g(K.ell(0, -12, 25, 7, { f: P.accent2, w: 4 }) + K.path('M-25,-12L-25,-4C-25,4 25,4 25,-4L25,-12', { f: P.accent2, w: 4 }), { x: 470, y: 496 }));
  function fit(k) { spareP.el.style.display = k === 'P' ? 'none' : ''; spareQ.el.style.display = k === 'Q' ? 'none' : ''; top.html(k === 'P' ? K.rect(595, 356, 50, 18, { f: P.accent2, w: 4, r: 5 }) : k === 'Q' ? K.rect(610, 358, 110, 15, { f: P.blue, w: 4, r: 7 }) : ''); } fit('');
  /* the two tops from above, 20 units = 1 cm: knob 100 across, lever 200 from the dot */
  var PX = 440, QX = 694, CY = 196, BX = 306, B = s.add(K.rect(BX, 74, 668, 236, { f: P.white, pr: 1, r: 6 }) + K.line(552, 90, 552, 294, { w: 3, o: .35, dash: '4 10' }) + tag_('P', 342, 106) + tag_('Q', 594, 106)), kn = s.add(knob()), lv = s.add(lever()), lab = s.add('<g class="dm">' + dim(PX - 50, PX + 50, 262, '5 cm') + dim(QX, QX + 200, 262, '10 cm') + '</g>' + here(PX) + here(QX) + '<g class="sc">' + K.text('from above,\nsame scale', 878, 106, { size: 27, lh: 30 }) + '</g>'), act = s.add('', 'fx');
  kn.set({ x: PX, y: CY }); lv.set({ x: QX, y: CY });
  function tag_(t, x, y) { return K.circ(x, y, 23, { f: P.ink, w: 0 }) + K.text(t, x, y + 12, { size: 34, f: P.hi, font: 'sign' }); }
  function dim(a, b, y, t) { return K.path('M' + a + ',' + (y - 10) + 'l0,20M' + b + ',' + (y - 10) + 'l0,20M' + a + ',' + y + 'L' + b + ',' + y, { w: 4 }) + K.text(t, (a + b) / 2, y + 35, { size: 29 }); }
  function here(x) { return K.text('turns here', x, 112, { size: 27 }) + K.line(x, 122, x, CY - 13, { w: 4 }); }
  function knob() { var d = ''; for (var i = 0; i < 16; i++) { var a = i * 22.5 * RAD; d += 'M' + (Math.cos(a) * 49).toFixed(1) + ',' + (Math.sin(a) * 49).toFixed(1) + 'L' + (Math.cos(a) * 40).toFixed(1) + ',' + (Math.sin(a) * 40).toFixed(1); } return K.circ(0, 0, 50, { f: P.accent2, w: 4 }) + K.path(d, { w: 4 }) + K.circ(0, 0, 27, { w: 3, o: .5 }) + K.circ(0, 0, 7, { f: P.ink, w: 0 }); }
  function lever() { return K.path('M0,-20A20,20 0 1,0 0,20L14,14L187,13A13,13 0 0,0 187,-13L14,-14Z', { f: P.blue, w: 4 }) + K.circ(0, 0, 7, { f: P.ink, w: 0 }); }
  /* her hand and the same gentle push, 56 long both times */
  function hand(x, y, rot) { return K.g(K.limb([[46, 78], [34, 40], [6, 22]], 20, '#8a5fa8')[0] + K.ell(0, 12, 15, 13, { f: K.SKIN[1], w: 4 }) + K.path('M-9,4l0,14M0,2l0,14M9,4l0,14', { w: 2.5 }) + K.arrow(0, 0, 0, -56, { c: P.accent, w: 12, head: 28 }), { x: x, y: y, rot: rot || 0 }); }
  var mum = s.actor('Mum', { x: 380, y: 704, look: { h: 'adult', skin: 1, hair: 'bun', hc: '#d8d2c8', stubble: false, top: 'cardigan', tc: '#8a5fa8', legs: '#4b3b52', boots: '#5a3040', glasses: true, voice: 1 }, pose: { f: [.4, .2], b: [.2, .32] }, mood: 'sad' }), g = s.actor('Mr Gale', { x: 912, y: 712, sc: .9, dir: -1, pose: 'shrug', mood: 'think' }), cup;
  function reset() { mum.walk(380, { keep: true, speed: 9000 }); lab.q('.sc').setAttribute('opacity', 0); kn.set({ rot: 0 }); lv.set({ rot: 0 }); act.html(''); water.html(''); }
  function toTap() { mum.walk(500, { keep: true, speed: 700 }); mum.pose(reachFrom(mum, 500, 704, 1, 618, 366), 260); }
  function tryP() { fit('P'); act.html(hand(PX + 50, CY)); toTap(); mum.mood('sad'); return s.tween(560, function (k) { kn.set({ rot: -Math.abs(Math.sin(k * 22)) * 2.5 * (1 - k) }); }, 'lin').then(function () { s.sfx.no(); return s.wait(150); }); }
  function turned() { lv.set({ rot: -19 }); act.html(hand(QX + 200 * Math.cos(19 * RAD), CY - 200 * Math.sin(19 * RAD), -19)); }
  function pour() { water.html(K.path('M712,424L712,444', { w: 17, cap: 'butt' }) + K.path('M712,422L712,446', { w: 9, s: '#8fd0ea', cap: 'butt' })); s.sfx.pour(); }
  function tryQ(quick) { fit('Q'); act.html(hand(QX + 200, CY)); toTap(); return s.wait(quick ? 150 : 300).then(function () { return s.tween(quick ? 560 : 900, function (k) { var a = 19 * k; lv.set({ rot: -a }); act.html(hand(QX + 200 * Math.cos(a * RAD), CY - 200 * Math.sin(a * RAD), -a)); }, 'io'); }).then(function () { pour(); mum.mood('happy'); return s.wait(quick ? 200 : 350); }); }
  return { alt: 'Inside a caravan. An old woman holds her sore hands by a stiff tap. A picture shows two tap tops from above, at the same scale. P is a round knob, 5 centimetres across, that turns about its centre. Q is a straight lever that reaches 10 centimetres out from the point it turns around.',
    say: function () { g.pose('point'); mum.look(900, 400); },
    choose: function (i, o, shown) { reset(); if (shown) { fit('Q'); turned(); pour(); mum.mood('happy'); return; } if (o.ok) return tryQ();
      /* the thought: the round knob turns just as well */
      fit('P'); act.html(K.path('M' + (PX + 66) + ',' + (CY + 16) + 'A68,68 0 0,0 ' + (PX + 20) + ',' + (CY - 65), { w: 6, s: P.ink, dash: '11 10' }) + K.path('M' + (PX + 36) + ',' + (CY - 74) + 'l-18,9l12,15', { w: 6 })); return s.wait(420).then(tryP).then(function () { act.html(''); return tryQ(true); }); },
    right: function () { mum.walk(380, { keep: true, speed: 500 }); mum.mood('happy'); mum.pose('hold'); mum.hold(K.g(K.path('M22,-26C42,-28 42,-4 20,-6', { w: 6 }) + K.path('M-24,-36L-18,0L18,0L24,-36Z', { f: P.accent, w: 4 }) + K.ell(0, -36, 24, 6, { f: '#a5602f', w: 4 }) + K.path('M-6,-46c-8,-10 8,-16 0,-28M8,-46c-8,-10 8,-16 0,-28', { s: P.paper, w: 5, cls: 'steam' }), { sc: 1.1 }), { y: -4, hand: 'b' }); g.pose('up'); g.mood('happy'); } };
},

/* 10. one finger */
function (s) {
  s.bg('gatenight', gateField('night')); 
  var G = s.add(''), TH = 0, o = s.actor('Otis', { x: 840, y: 590, dir: -1, mood: 'happy' }), g = s.actor('Mr Gale', { x: 880, y: 700, sc: .86, dir: 1, mood: 'proud', pose: 'rest' }), sh = s.add('', 'fx');
  o.hold(K.line(0, 0, 19, 0, { w: 15 }) + K.line(2, 0, 19, 0, { w: 7, s: K.SKIN[0] }), { rot: 180 });
  var H;
  function draw(th) { TH = th; H = gateP(354, 190, 430, 420, th); var z = signPatch(th); G.html(H.svg + z + brass(H.hx, H.hy, .95 * H.k)); o.sc = 1.3 * H.k; o.x = H.hx + 96 * H.k; o.y = 262 + 328 * H.k; var s0 = o.shoulder('f'), lx = (H.hx + 26 * H.k - o.x) / (o.sc * o.dir), ly = (H.hy - o.y) / o.sc; o.hand.f = [(lx - s0[0]) / o.R, (ly - s0[1]) / o.R]; o.goal.f = o.hand.f.slice(); o.pname = 'finger'; }
  /* the sign stays by the hinges and turns with the gate */
  function signPatch(th) { var S = Math.sin(th * RAD), C = Math.cos(th * RAD), k = 1 / (1 - .3 * .21 * S); return '<g transform="translate(' + (354 + .62 * M * C * k).toFixed(1) + ',310) scale(' + Math.max(.06, C * k).toFixed(3) + ',' + k.toFixed(3) + ')">' + plate(0, 0) + '</g>'; }
  function bow() { g.pose({ f: [-.35, .3], b: [-.95, .1] }); return g.to({ rot: 21 }, 420); }
  draw(-22);
  s.add([[30, 1], [110, 0], [196, 2], [290, 3], [386, 0], [486, 1], [590, 3], [694, 2], [1000, 1], [1090, 0], [1180, 3], [1262, 2]].map(function (q, i) { var c = ['#171d3a', '#1d2447'][i % 2], y = 742 - (i % 3) * 8; return K.g(K.path('M-52,60C-52,0 -34,-16 0,-16C34,-16 52,0 52,60Z', { f: c, w: 4 }) + K.circ(0, -40, 29, { f: c, w: 4 }) + [K.circ(0, -72, 11, { f: c, w: 4 }), '', K.path('M-28,-50C-28,-84 28,-84 28,-50Z', { f: [P.accent, P.blue, P.green][i % 3], w: 4 }), K.circ(-24, -62, 13, { f: c, w: 4 }) + K.circ(24, -62, 13, { f: c, w: 4 })][q[1]], { x: q[0], y: y }); }).join(''), 'fg');
  return { alt: 'Night. Rows of lanterns shine over the field. A brass handle is fixed to the far edge of the gate, away from the hinges. Otis moves the whole gate with one finger. Mr Gale takes a bow in front of a crowd.',
    enter: function () { s.sfx.whistle(); s.tween(1900, function (k) { draw(-22 - 36 * k); }, 'io'); },
    say: function () { s.wait(900).then(bow).then(function () { return s.wait(700); }).then(function () { g.pose('rest'); return g.to({ rot: 0 }, 400); }); },
    do: function (done) { draw(-58); s.tap({ x: H.hx, y: H.hy, r: 52 }, 'The brass handle', function () { s.sfx.bell(); sh.html(shine(H.hx, H.hy, 50)); s.confetti(640, 420, 40); g.pose('up'); g.mood('happy'); s.tween(1300, function (k) { draw(-58 - 20 * Math.sin(k * 3.1416) + 36 * k); sh.html(k < .8 ? shine(H.hx, H.hy, 50) : ''); }, 'io').then(function () { bow(); return s.wait(900); }).then(done); }); } };
}
] } });

/* ---- helpers for single beats ---- */
/* the pose that puts the front hand at hx, hy once the actor stands at x, y facing dir */
function reachFrom(a, x, y, dir, hx, hy) { var h = a.shoulder('f'); return { f: [((hx - x) * dir / a.sc - h[0]) / a.R, ((hy - y) / a.sc - h[1]) / a.R], b: [-.12, .9] }; }
/* a wide area that also answers to a tap, under the ring. The ring is the one button for keyboards and screen readers */
function anywhere(s, a, fn) { var n = s.tap(a, '', fn, { ring: false, noauto: true }); ['role', 'tabindex', 'aria-label'].forEach(function (k) { n.el.removeAttribute(k); }); n.el.setAttribute('aria-hidden', 'true'); return n; }
function leavesHop(s, T) { T.ot.hop(2); s.sfx.splash(); }
function arrowD(x1, y1, x2, y2, w, h) { var b = h * .62; return 'M' + (x1 - w / 2) + ',' + y1 + 'L' + (x2 - w / 2) + ',' + (y2 - h) + 'L' + (x2 - b) + ',' + (y2 - h) + 'L' + x2 + ',' + y2 + 'L' + (x2 + b) + ',' + (y2 - h) + 'L' + (x2 + w / 2) + ',' + (y2 - h) + 'L' + (x1 + w / 2) + ',' + y1 + 'Z'; }
function fenceScene() { return L.sky('dusk', { sun: false }) + K.g(K.cloud(180, 60, 1.2, { f: '#4f5678', dark: 1 }) + K.cloud(1120, 70, 1.4, { f: '#4f5678', dark: 1 }), { cls: 'drift' }) + fence(-46, 1330, 120, 560, { bw: 46, f: '#a9663c' }) + rows(-46, 1330, [140, 226, 312, 398, 484], 58, 21) + K.grass(556, 210, { f: P.grass, tall: 20 }); }
function caravan() { var w = '#e9b48a', s = K.room({ wall: w, low: '#c5515c', pat: 'wallp' }); return s + K.path('M-40,-40L1320,-40L1320,30C900,64 380,64 -40,30Z', { f: P.paper, w: 5 }) + K.window(50, 130, 190, 170, L.sky('day', { sun: false }) + K.tent(150, 330, 120, 130, {})) + K.path('M36,112C70,180 64,250 40,312L36,312ZM254,112C220,180 226,250 250,312L254,312Z', { f: P.accent2, w: 5 }) + K.rect(1030, 110, 220, 150, { f: P.wood, pr: 1 }) + K.rect(1044, 124, 90, 122, { w: 4 }) + K.rect(1146, 124, 90, 122, { w: 4 }) + K.shelf(1030, 330, 220, K.jar(1076, 330, .6, { c: '#a5602f' }) + K.jar(1136, 330, .6, { c: P.paper }) + K.g(K.path('M-24,-40L-18,0L18,0L24,-40Z', { f: P.blue, w: 4 }), { x: 1200, y: 330 })) + K.lamp(640, -60, false, {}) + swag(-20, 66, 300, 60, 14, 9, 9) + swag(980, 60, 1300, 66, 14, 9, 9); }
})();
