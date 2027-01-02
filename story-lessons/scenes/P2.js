/* P2: Two trains, a paper whale and a stubborn gate. Chapters 1 and 2. */
(function () {
var K = window.K, P = K.P, L = K.place, RED = '#dd3f2c', BLUE = '#2f86bf', BLUET = '#1c6494', DIRT = '#c9a06a';

/* ================= CHAPTER 1: shared pieces ================= */
/* A little fair train. Drawn in its own units: front bumper at x = 0, rails at y = 0, 292 long, facing right.
   HX = where the bag hangs on Red, and the middle of the net on Blue. Two rails 242 units apart let the bag meet the net. */
var HX = -96;
function wheelS(x, r, w) { return '<g transform="translate(' + x + ',' + -r + ')"><g class="wh">' + K.circ(0, 0, r, { f: P.metal, w: w }) + K.path('M0,' + -r + 'L0,' + r + 'M' + -r + ',0L' + r + ',0', { w: w * .7 }) + K.circ(0, 0, r * .3, { f: P.ink, w: 0 }) + '</g></g>'; }
function trainBack(c, w) { return K.rect(-286, -198, 168, 120, { f: K.darker(c, .5), w: w }) + K.path('M-202,-198L-202,-110', { w: w * .7, s: K.darker(c, .36) }); }
function trainFront(c, w, o) {
  var s = '', i, roof = 'M-306,-194C-300,-226 -108,-226 -100,-194Z';
  s += K.rect(-292, -52, 284, 14, { f: P.ink, w: 0 }) + wheelS(-248, 25, w) + wheelS(-158, 25, w) + wheelS(-84, 17, w) + wheelS(-40, 17, w);
  s += K.rect(-290, -114, 176, 66, { f: c, w: w }) + K.shadeR(-176, -112, 60, 62, 2) + K.rect(-276, -101, 148, 40, { s: P.hi, w: w * .7, r: 8 }) + K.path('M-202,-96l6,10l11,2l-8,8l2,11l-11,-5l-11,5l2,-11l-8,-8l11,-2z', { f: P.hi, w: 0 });
  s += K.rect(-290, -200, 10, 90, { f: P.paper, w: w * .8 }) + K.rect(-124, -200, 10, 90, { f: P.paper, w: w * .8 });
  s += K.path(roof, { f: P.paper, w: w }); for (i = 0; i < 6; i++) s += K.path('M' + (-304 + i * 34) + ',-196a17,15 0 0,0 34,0Z', { f: i % 2 ? P.paper : c, w: w * .7 });
  s += K.path('M-114,-50L-114,-112L-44,-112C-22,-112 -14,-98 -14,-82L-14,-50Z', { f: c, w: w }) + K.shade('M-60,-112L-44,-112C-22,-112 -14,-98 -14,-82L-14,-50L-60,-50Z', 2) + K.path('M-92,-111L-92,-52M-52,-111L-52,-52', { w: w * .8, s: P.hi });
  s += K.path('M-80,-112L-82,-140L-92,-156L-48,-156L-58,-140L-60,-112Z', { f: P.ink, w: w * .6 }) + K.path('M-92,-157L-48,-157', { s: P.hi, w: w * 1.3 }) + K.path('M-16,-50L0,-18L-44,-18L-44,-50Z', { f: P.hi, w: w });
  s += '<g class="lampb"></g>' + K.circ(-12, -104, 15, { f: P.metal2, w: w }) + '<g class="lampc"></g>';
  return s;
}
function lampSVG(k, w) { return [k === 2 ? '<path d="M-4,-112L150,-176L150,-34L-4,-96Z" fill="' + P.hi + '" opacity=".45"/>' + K.pool(-10, -104, 26, P.hi, .6) : '', K.circ(-10, -104, 9, { f: k === 2 ? '#fff6c8' : k ? P.hi : '#7a6a4a', w: w * .6 }) + (k === 0 ? K.path('M-12,-110l5,6l-5,5', { s: P.yellow, w: w * .5 }) : '')]; }
function bagSVG(w) { return K.path('M0,-252L0,-240', { w: w * .9 }) + K.path('M-16,-238C-30,-226 -30,-206 -20,-198L20,-198C30,-206 30,-226 16,-238Z', { f: '#e9c07a', w: w * .9 }) + K.path('M-17,-238L17,-238', { w: w * 1.3, s: P.accent }) + K.path('M5,-231l-10,14l9,0l-6,13', { w: w * .8 }); }
/* mk: train node with moving wheels, a lamp, riders. o: {c:'red'|'blue', x, y, sc, dir, lamp 0|1|2, bag, net, layer} */
function mk(s, o) {
  var c = o.c === 'red' ? RED : BLUE, w = Math.max(5, Math.min(9.5, 3.3 / o.sc)), red = o.c === 'red';
  var n = s.add('<g class="tb">' + trainBack(c, w) + '</g><g class="tp"></g>' + (red ? '<g class="bagw"><g class="bag"></g></g>' : '') + '<g class="tf">' + trainFront(c, w, o) + '</g>' + (red ? '<g class="mast">' + K.path('M-128,-214L-128,-264L' + HX + ',-264', { w: w * 1.5 }) + K.path('M' + HX + ',-264l0,12q0,8 8,6', { w: w }) + '</g>' : '<g class="net"></g>'), o.layer || 'mid');
  n.sc0 = o.sc; n.w0 = w; n.ang = 0;
  n.go = function (x, y) { var dx = (x - n.x) * (n.sx < 0 ? -1 : 1); n.ang += dx / n.sc0 / 25 * 57.3; n.set({ x: x, y: y == null ? n.y : y }); n.qa('.wh').forEach(function (e, i) { e.setAttribute('transform', 'rotate(' + (n.ang * (i > 1 ? 25 / 17 : 1)).toFixed(1) + ')'); }); return n; };
  n.lamp = function (k) { var q = lampSVG(k, w); n.q('.lampb').innerHTML = q[0]; n.q('.lampc').innerHTML = q[1]; return n; };
  n.bag = function (on, dy) { var b = n.q('.bag'); if (b) b.innerHTML = on ? K.g(bagSVG(w), { x: HX, y: dy || 0 }) : ''; return n; };
  n.net = function (k, full) { /* k 1 = out, 0 = drawn in */ var e = n.q('.net'); if (!e) return n; if (k <= 0) { e.innerHTML = ''; return n; } var hx = K.lerp(-180, HX, k), hy = K.lerp(-90, 12, k); e.innerHTML = K.path('M-196,-84L' + (hx - 30) + ',' + hy, { w: w * 1.5 }) + K.path('M-196,-84L' + (hx - 30) + ',' + hy, { w: w * .7, s: P.hi }) + (full ? K.g(bagSVG(w), { x: hx, y: hy + 218 }) : '') + K.path('M' + (hx - 32) + ',' + hy + 'C' + (hx - 30) + ',' + (hy + 52) + ' ' + (hx + 30) + ',' + (hy + 52) + ' ' + (hx + 32) + ',' + hy + 'Z', { f: '#fff8e855', w: w * .8 }) + K.path('M' + (hx - 18) + ',' + hy + 'l10,36M' + hx + ',' + hy + 'l0,40M' + (hx + 18) + ',' + hy + 'l-10,36M' + (hx - 27) + ',' + (hy + 16) + 'l54,0M' + (hx - 20) + ',' + (hy + 30) + 'l40,0', { w: w * .45 }) + K.ell(hx, hy, 33, 9, { w: w * 1.1 }); return n; };
  n.ride = function (name, q) { var a = s.actor(name, Object.assign({ y: -50, sc: .56, cut: true }, q)); n.q('.tp').appendChild(a.el); a.p.shd.style.display = 'none'; a.headXY = function () { return [n.x + a.x * n.sx, n.y + (a.y - (a.B.leg + a.B.tor + 40) * a.sc) * n.sy]; }; return a; };
  n.spot = function (x, y) { return [n.x + x * n.sx, n.y + y * n.sy]; };
  n.set({ x: o.x, y: o.y, sx: o.sc * (o.dir || 1), sy: o.sc }); n.lamp(o.lamp == null ? 2 : o.lamp); if (o.bag) n.bag(1); if (o.net) n.net(1); return n;
}
var CREW = { h: 'adult', skin: 2, hair: 'bun', hc: '#5a2a1e', top: 'anorak', tc: '#6a5aa0', hat: 'peaked', hatc: '#2f4a7a', stubble: false, voice: 1 };
var CREW2 = { h: 'adult', skin: 0, hair: 'short', hc: '#a85a2c', top: 'anorak', tc: '#b0574f', hat: 'peaked', hatc: '#2f4a7a', stubble: false, voice: .9 };
var WALKER = { h: 'adult', skin: 3, hair: 'curls', hc: '#3a211a', top: 'coat', tc: '#e7a13a', legs: '#4a3a66', boots: '#5a2f2a', stubble: false, voice: 1.1 };
var NURSE = [{ h: 'adult', skin: 4, hair: 'bun', hc: '#1d1512', top: 'jumper', tc: '#3f9fb0', legs: '#2f7f92', boots: '#f4f0e6', stubble: false, voice: 1.1 }, { h: 'adult', skin: 0, hair: 'short', hc: '#7a4a2a', top: 'jumper', tc: '#3f9fb0', legs: '#2f7f92', boots: '#f4f0e6', stubble: true, voice: .9 }];
function rails(x0, x1, y, o) { o = o || {}; var g = o.gap || 30, h = o.h || 9, s = '', x; for (x = x0; x <= x1; x += g) s += 'M' + x + ',' + (y - 4) + 'l' + -h * .8 + ',' + (h + 9); return K.path(s, { s: '#6b3d22', w: h * 1.05, cap: 'butt' }) + K.path('M' + (x0 - 12) + ',' + y + 'L' + (x1 + 12) + ',' + y, { w: 5 }) + K.path('M' + (x0 - 14) + ',' + (y + h) + 'L' + (x1 + 10) + ',' + (y + h), { w: 4 }); }
function loop(x, y, rx, ry) { return K.ell(x, y, rx, ry, { s: P.wood2, w: 15, dash: '7 11' }) + K.ell(x, y, rx, ry, { w: 4.5 }) + K.ell(x, y, rx - 9, ry - 7, { w: 3.5 }); }
/* the long straight by the river, from a little above */
function river(o) {
  o = o || {}; var h = o.h || 172, e = o.e || 234;
  return L.sky('dusk', { sun: false }) + K.stars(26, 11, h - 20) + K.hills(h, 46, 2, '#31497a') + K.g(K.wheel(150, h - 86, 70) + K.tent(1120, h, 130, 120, { door: false }) + K.tent(1240, h, 90, 80, { a: P.blue, door: false }) + K.tent(36, h, 90, 84, { a: P.green, door: false }), {}) +
    K.rect(-40, h - 3, 1360, 8, { f: '#24365e', w: 0 }) + K.sea(h, e, P.sea) + K.g([[300, '#ffdf78'], [520, '#f0979a'], [760, '#ffdf78'], [980, '#3a9a72'], [1130, '#f0979a']].map(function (q) { return K.path('M' + q[0] + ',' + (h + 9) + 'l26,0M' + (q[0] + 6) + ',' + (h + 23) + 'l14,0', { s: q[1], w: 5 }); }).join('')) +
    K.grass(e, 500, { f: '#4a7d62', tall: 9 }) + K.path('M-40,' + (o.path || 606) + 'C300,' + ((o.path || 606) - 8) + ' 800,' + ((o.path || 606) + 8) + ' 1320,' + (o.path || 606) + 'L1320,760L-40,760Z', { f: P.sand, pr: 1 }) + K.fade(-40, (o.path || 606) + 8, 1360, 50, { dir: 'down', o: .16 });
}
/* things on the bank and the path that slide by when we ride along */
function bankBits(y, yp) { var s = '', r = K.rnd(4), i; for (i = -4; i < 17; i++) { s += K.path('M' + (i * 96 + 20) + ',' + (y + 4) + 'l0,-34', { w: 9 }) + K.path('M' + (i * 96 + 20) + ',' + (y + 2) + 'l0,-32', { w: 4, s: P.wood }); if (i % 3 === 0) s += K.bush(i * 96 + 66, y + 6, .42, '#3f8a66'); } s += K.path('M-380,' + (y - 22) + 'L1560,' + (y - 22), { w: 4 }); for (i = -3; i < 14; i++) s += K.path('M' + (i * 110 + r() * 50) + ',' + (yp + 34 + r() * 60) + 'q12,-7 24,0', { w: 3.5, o: .45 }); return s; }
/* the record clock: twelve wedges, one for each hour */
function recClock(x, y, r, h, big, small) { var s = K.circ(x, y, r + 9, { f: P.ink, pr: 1 }) + K.circ(x, y, r, { f: P.white, w: 4 }), i, a0, a1; for (i = 0; i < 12; i++) { var k = Math.min(1, Math.max(0, h - i)); if (k <= 0) continue; a0 = i / 12 * 6.2832; a1 = (i + k) / 12 * 6.2832; s += K.path('M' + x + ',' + y + 'L' + (x + Math.sin(a0) * r).toFixed(1) + ',' + (y - Math.cos(a0) * r).toFixed(1) + 'A' + r + ',' + r + ' 0 0,1 ' + (x + Math.sin(a1) * r).toFixed(1) + ',' + (y - Math.cos(a1) * r).toFixed(1) + 'Z', { f: P.accent2, w: 2.5 }); } return s + K.circ(x, y, r * .7, { f: P.white, w: 4 }) + K.text(big, x, y + (small ? 2 : 11), { size: r * .56 }) + (small ? K.text(small, x, y + r * .42, { size: Math.max(24, r * .4) }) : ''); }
function signalPost(x, y, s) { return K.g(K.rect(-5, -120, 10, 120, { f: P.paper, w: 5 }) + K.rect(-20, -168, 40, 56, { f: P.ink, w: 4, r: 8 }) + K.circ(0, -152, 9, { f: '#5a3034', w: 0 }) + K.circ(0, -128, 9, { f: '#6fe08f', w: 0 }), { x: x, y: y, sc: s || 1 }); }
function cyc(c) { /* rider on a bike, faces right, wheels stand on 0,0 */ var L1 = { skin: 1, hair: 'bob', hc: '#3a2a2a', top: 'jumper', tc: c, h: 'adult', hat: 'hardhat' }, wh = function (x) { return '<g transform="translate(' + x + ',-34)"><g class="wh">' + K.circ(0, 0, 33, { w: 7 }) + K.path('M0,-33L0,33M-33,0L33,0M-23,-23L23,23M-23,23L23,-23', { w: 2.5 }) + '</g></g>'; }; return wh(-58) + wh(62) + K.path('M-58,-34L-26,-88L40,-88L6,-34L-58,-34M-26,-88L6,-34M40,-88L62,-34M40,-88L34,-112L54,-118', { w: 8, s: P.ink }) + K.path('M-42,-98L-14,-98', { w: 11 }) + K.limb([[-24, -104], [22, -96], [8, -42]], 20, '#4a4466')[0] + K.g(K.path('M-14,-22L14,-22C24,-18 26,-10 26,-4L-14,-4Z', { f: '#333', w: 5 }), { x: 4, y: -20 }) + K.path('M-44,-102C-46,-150 -14,-182 12,-184C34,-176 24,-140 -4,-100Z', { f: c, w: 5 }) + K.g(K.personSVG(L1).head, { x: 18, y: -214, sc: .82 }) + K.limb([[8, -166], [24, -128], [50, -122]], 17, c)[0] + K.circ(51, -121, 11, { f: K.SKIN[1], w: 5 }); }
function gapBar(x0, x1, y, t) { return K.path('M' + x0 + ',' + (y + 16) + 'L' + x0 + ',' + y + 'L' + x1 + ',' + y + 'L' + x1 + ',' + (y + 16), { w: 5, s: P.hi }) + K.tag(t, (x0 + x1) / 2, y, { size: 30 }); }
/* a speech bubble: box with a tail to tx,ty */
function bub(x, y, w, h, tx, ty, inner) { var dx = Math.max(-w / 2 + 26, Math.min(w / 2 - 26, tx - x)), side = Math.abs(tx - x) > w / 2 + 10 && Math.abs(ty - y) < h / 2 + 30, t = side ? 'M' + (x + (tx < x ? -w / 2 : w / 2)) + ',' + (y - 13) + 'L' + tx + ',' + ty + 'L' + (x + (tx < x ? -w / 2 : w / 2)) + ',' + (y + 13) : 'M' + (x + dx - 13) + ',' + (y + h / 2) + 'L' + tx + ',' + ty + 'L' + (x + dx + 13) + ',' + (y + h / 2); return K.path(t, { f: P.white, w: 5 }) + K.rect(x - w / 2, y - h / 2, w, h, { f: P.white, r: 14, w: 5 }) + K.path(t, { f: P.white, w: 0 }) + (inner || ''); }

/* ---- the three graphs. Time runs 0 to 3, the trains meet at 1 ---- */
var G3 = { P: { r: function (t) { return .16 + .24 * t; }, b: function (t) { return t < 1 ? .4 * t : .16 + .24 * t; } }, Q: { r: function (t) { return t < 1 ? .16 + .24 * t : .4; }, b: function (t) { return t < 1 ? .4 * t : .4; } }, R: { r: function () { return .66; }, b: function () { return .34; } } };
var GX = 74, GY = 244, GW = 132, GH = 200;
function gcard(k) { var X = function (t) { return GX + t / 3 * GW; }, Y = function (d) { return GY - d * GH; }, w = 7, s = K.rect(0, 0, 222, 312, { f: P.white, r: 4, pr: 1 }), slope = k === 'P' ? 1 : 0, L0 = Math.hypot(GW / 3, .24 * GH), nx = slope ? -.24 * GH / L0 * w / 2 : 0, ny = slope ? -(GW / 3) / L0 * w / 2 : -w / 2;
  s += K.path('M' + GX + ',26L' + GX + ',' + GY + 'L' + (GX + GW + 10) + ',' + GY, { w: 5 }) + K.text('time (s)', GX + GW / 2, GY + 42, { size: 26 }) + '<g transform="translate(28,' + (GY - GH / 2 + 2) + ') rotate(-90)">' + K.text('distance from\nthe signal (m)', 0, 0, { size: 26, lh: 27 }) + '</g>';
  function ln(f, c, sg) { var p = k === 'R' ? [[0, f(0)], [3, f(3)]] : [[0, f(0)], [1, f(1)], [3, f(3)]], pts = p.map(function (q, i) { var o = k !== 'R' && i > 0 ? sg : 0; return [X(q[0]) + nx * o, Y(q[1]) + ny * o]; }); return K.pline(pts, { s: c, w: w, cap: 'butt' }); }
  s += ln(G3[k].b, BLUE, -1) + ln(G3[k].r, RED, 1);
  s += k === 'R' ? K.text('Red', X(1.5), Y(.66) - 13, { size: 27, f: RED }) + K.text('Blue', X(1.5), Y(.34) - 13, { size: 27, f: BLUET }) : (k === 'P' ? K.text('Red', GX + 10, Y(.4) - 40, { size: 27, f: RED, a: 'l' }) : K.text('Red', X(1.25), Y(.4) - 15, { size: 27, f: RED, a: 'l' })) + K.text('Blue', X(.95), Y(.1) + 6, { size: 27, f: BLUET, a: 'l' });
  return s + K.circ(198, 26, 23, { f: P.ink, w: 0 }) + K.text(k, 198, 37, { size: 31, f: P.hi }); }

/* =============== CHAPTER 1 =============== */
SL.scenes('P2', { 1: { beats: [

/* 1. the record */
function (s) {
  var yb = 312, yr = 446, sc = .55;
  s.bg('river1', river({ h: 200, e: 250 }) + rails(412, 868, yb) + loop(354, yb + 4, 64, 25) + loop(926, yb + 4, 64, 25) + rails(412, 868, yr) + loop(354, yr + 4, 64, 25) + loop(926, yr + 4, 64, 25));
  s.add(K.path('M300,70L300,262M846,70L846,262', { w: 11 }) + K.path('M300,70L300,262M846,70L846,262', { w: 5, s: P.wood }) + K.path('M292,76C440,86 700,86 856,76L852,166C700,176 440,176 296,166Z', { f: P.accent, pr: 1 }) + K.text('12 HOURS WITHOUT A STOP', 574, 117, { size: 30, font: 'sign', f: P.white }) + K.text("£5,000 FOR THE CHILDREN'S WARD", 574, 153, { size: 25, font: 'sign', f: P.hi }));
  s.add(recClock(926, 122, 50, 11, '11 h'));
  var B = mk(s, { c: 'blue', x: 0, y: yb, sc: sc, lamp: 0 }), R = mk(s, { c: 'red', x: 0, y: yr, sc: sc, lamp: 2, bag: 1 });
  B.ride('Crew', { x: -215, look: CREW }); R.ride('Crew2', { x: -215, look: CREW2 });
  var g = s.actor('Mr Gale', { x: 372, y: 690, sc: .68, pose: 'up', mood: 'happy' }), t = s.actor('Tamsin', { x: 880, y: 690, sc: .82, dir: -1, pose: 'hips', mood: 'calm' });
  /* each train rolls along its straight, goes round its loop without stopping, and comes back */
  function run(n, c, d, v) { var turn = 0; n.set({ sx: sc * d }); return function (dt) { if (turn > 0) { turn = Math.max(0, turn - dt / .9); var k = Math.cos(turn * Math.PI); n.set({ sx: sc * d * (Math.abs(k) < .06 ? .06 : k) , x: c + 146 * sc * d * k }); } else { c += d * v * dt; if (c > 846 || c < 434) { c = c > 640 ? 846 : 434; d = -d; turn = 1; } n.go(c + 146 * n.sx); } }; }
  var rb = run(B, 700, -1, 60), rr = run(R, 560, 1, 80), ring = null, stop = false; rb(0); rr(0);
  s.tick(function (t0, dt) { if (stop) return; dt = Math.min(dt, .05); rb(dt); rr(dt); if (ring) { var q = R.spot(HX, -220); ring.set({ x: q[0], y: q[1] }); } });
  return { alt: 'Dusk at the fair. A red train and a blue train roll past each other on two tracks beside a river. Each track has a loop at both ends. A banner says: 12 hours without a stop, 5,000 pounds for the children\'s ward. A clock shows 11 hours done. The front lamp on Blue is very dim. A bag hangs from a hook on Red.',
    say: function (j) { if (j === 0) { s.sfx.whistle(); g.hop(1); } else { g.pose('rest'); g.mood('worried'); g.look(880, 540); t.turn(-1); t.pose('pointup'); t.mood('worried'); t.look(B.x, 300); } },
    do: function (done) { t.pose('point'); ring = s.tap({ x: 0, y: 0, r: 50 }, 'The bag on Red', function () { ring = null; stop = true; s.sfx.coin(); var q = R.spot(HX, -220); s.cam(K.clamp(q[0], 460, 820), q[1] + 20, 2, 500); var b = s.add(K.g(K.circ(0, 0, 62, { f: P.white, pr: 1 }) + K.rect(-30, -22, 60, 48, { f: P.green, r: 4 }) + K.rect(-20, -34, 13, 12, { f: P.metal }) + K.rect(8, -34, 13, 12, { f: P.metal }) + K.path('M5,-14l-13,18l12,0l-7,17', { s: P.hi, w: 7 }), { x: q[0], y: q[1] - 62, sc: .62 }), 'fx'); b.pop(); g.mood('happy'); s.wait(1500).then(done); }); } };
},

/* 2. one train each way: the 35 m strip, all to one scale */
function (s) {
  var X0 = 395, U = 14, sc = .35, yb = 282, yr = 367, yk = 408, X = function (m) { return X0 + m * U; };
  s.bg('strip', river({ h: 130, e: 176, path: 560 }) + rails(-30, 1310, yb, { gap: 22, h: 6 }) + rails(-30, 1310, yr, { gap: 22, h: 6 }));
  s.add(bankBits(178, 560));
  var lab = s.add('', 'fx'), ghost = s.add(''), B = mk(s, { c: 'blue', x: X(37.25), y: yb, sc: sc, dir: -1, lamp: 0, net: 1 }), R = mk(s, { c: 'red', x: X(-3), y: yr, sc: sc, bag: 1 }), t = R.ride('Tamsin', { x: -200, sc: .6 }); B.ride('Crew', { x: -205, look: CREW });
  var ruler = (function () { var q = K.rect(X0 - 22, yk, 35 * U + 44, 62, { f: P.paper, pr: 1, r: 4 }), i; for (i = 0; i <= 35; i++) q += K.line(X(i), yk, X(i), yk + (i % 5 ? 11 : 20), { w: i % 5 ? 2.5 : 4, cap: 'butt' }); for (i = 0; i <= 35; i += 5) q += K.text(i, X(i), yk + 47, { size: 26 }); return q; })();
  var rul = s.add(ruler + K.tag('metres', 640, yk + 84, { size: 27 })); rul.hide(); var seg = s.add('', 'fx');
  var g = s.actor('Mr Gale', { x: 956, y: 672, sc: .6, dir: -1, pose: 'hips' }); g.hide();
  var r = 0, b = 35, done = false;
  function put() { R.go(X(r)); B.go(X(b)); }
  function labels(now) { lab.html(K.path('M' + X(r) + ',' + (yr - 12) + 'L' + X(r) + ',' + yk + 'M' + X(b) + ',' + (yb - 12) + 'L' + X(b) + ',' + yk, { w: 3.5, dash: '7 8', s: P.white }) + gapBar(X(r), X(b), 146, now) +
      K.arrow(X(r) + 4, yr - 26, X(r) + 104, yr - 26, { c: RED, w: 14 }) + K.tag('2 m/s', X(r) + 62, yr - 73, { size: 28 }) + K.arrow(X(b) - 4, yb - 26, X(b) - 79, yb - 26, { c: BLUE, w: 14 }) + K.tag('1.5 m/s', X(b) - 62, yb - 73, { size: 28 })); }
  function setOff() { r = 0; b = 35; put(); labels('gap now: 35 m'); }
  return { alt: 'A straight track marked in metres from 0 to 35. The front of Red is at 0 metres and Red rolls right at 2 metres a second. The front of Blue is at 35 metres and Blue rolls left at 1.5 metres a second. A bag hangs on Red and a net sticks out from Blue. The gap between the fronts is now 35 metres.',
    enter: function () { s.cam(384, 292, 2.1, 0); },
    say: function (j) { if (j === 0) { t.mood('calm'); t.look(900, 300); s.tween(2000, function (k) { R.go(X(-3 + 3 * k)); B.go(X(37.25 - 2.25 * k)); }, 'lin'); } else { s.cam(640, 360, 1, 600); R.go(X(0)); B.go(X(35)); rul.show(); g.show(); g.pose('pointup'); g.mood('proud'); g.look(700, 300); s.wait(500).then(function () { if (!done) labels('gap now: 35 m'); }); } },
    task: function () { s.cam(640, 360, 1, 300); rul.show(); g.show(); g.pose('think'); g.mood('think'); setOff();
      [[R, 0, 5, function () { return r; }, 'Red: move it along the track'], [B, 30, 35, function () { return b; }, 'Blue: move it along the track']].forEach(function (q) { s.drag(q[0], { x0: X(q[1]), x1: X(q[2]), y0: q[0].y, y1: q[0].y, label: q[4], key: U / 2, hit: { x: -300, y: -230, w: 320, h: 250 }, move: function (x) { if (done) return; var m = Math.round((x - X0) / U * 2) / 2; if (q[0] === R) r = m; else b = m; q[0].go(X(m), q[0].y); var moved = r !== 0 || b !== 35; labels(moved ? 'new gap: ? m' : 'gap now: 35 m'); seg.html(!moved ? '' : (r ? K.tag(r + ' m', X(r) + 6, yk + 84, { size: 27, bg: '#f9d3c8' }) : '') + (b < 35 ? K.tag(b + ' m', X(b) - 50, yk + 84, { size: 27, bg: '#cfe4f2' }) : '')); } }); }); },
    right: function (shown) { done = true; R.lock = B.lock = true; seg.html(''); r = 0; b = 35; put(); labels('gap now: 35 m'); ghost.html('<g opacity=".38">' + K.g(trainFront('#8f95a8', 9), { x: X(0), y: yr, sc: sc }) + K.g(trainFront('#8f95a8', 9), { x: X(35), y: yb, sc: [-sc, sc] }) + '</g>'); s.sfx.whoosh();
      return s.tween(1200, function (k) { r = 2 * k; b = 35 - 1.5 * k; put(); labels('1 second later: ' + (35 - 3.5 * k).toFixed(1) + ' m'); }, 'lin').then(function () { r = 2; b = 33.5; put(); labels('1 second later: 31.5 m'); seg.html(K.rect(X(0), yk, 2 * U, 20, { f: RED, w: 3.5 }) + K.rect(X(33.5), yk, 1.5 * U, 20, { f: BLUE, w: 3.5 }) + K.tag('2 m', X(1), yk + 84, { size: 28, bg: '#f9d3c8' }) + K.tag('1.5 m', X(33) - 50, yk + 84, { size: 28, bg: '#cfe4f2' })); g.mood('shock'); g.pose('up'); }); } };
},

/* 3. the practice pass, then three plans on a clipboard */
function (s) {
  s.bg('river', river() + rails(-30, 1310, 252) + rails(-30, 1310, 402)); s.add(bankBits(236, 606));
  var sc = .62, B = mk(s, { c: 'blue', x: 1180, y: 252, sc: sc, dir: -1, lamp: 0, net: 1 }), R = mk(s, { c: 'red', x: 130, y: 402, sc: sc, bag: 1 }); B.ride('Crew', { x: -205, look: CREW }); R.ride('Crew2', { x: -205, look: CREW2 });
  var t = s.actor('Tamsin', { x: 352, y: 706, sc: .78, pose: 'write', mood: 'calm', layer: 'fg' }); t.hold(K.circ(0, -4, 17, { f: P.white, w: 5 }) + K.rect(-5, -30, 10, 10, { f: P.metal, w: 4 }) + K.line(0, -4, 6, -12, { w: 4 }));
  var XS = { P: 296, Q: 529, R: 762 }, CY = 92, X = function (d) { return 352 + d * 640; }, bo = s.add('', 'mid'), up = false;
  bo.html(K.rect(276, 78, 728, 432, { f: P.wood, pr: 1, r: 12 }) + K.rect(288, 86, 704, 414, { f: P.paper, w: 4 }) + K.path('M560,88L570,54L710,54L720,88Z', { f: P.metal, pr: 1 }) + K.circ(640, 64, 9, { f: P.ink, w: 0 }) + ['P', 'Q', 'R'].map(function (k) { return '<g class="gc g' + k + '" transform="translate(' + XS[k] + ',' + CY + ')">' + gcard(k) + '<g class="cur"></g></g>'; }).join('') + rails(330, 966, 448, { gap: 18, h: 4 }) + rails(330, 966, 490, { gap: 18, h: 4 }) + signalPost(324, 492, .44) + '<g class="st"></g>');
  var host = bo.q('.st'), mb, mr, th = s.add('', 'fx'), big = s.add('', 'ui'), bigk = null; big.hide(); big.el.style.pointerEvents = 'none';
  (function () { mb = mk(s, { c: 'blue', x: X(0), y: 448, sc: .18, lamp: 2 }); mr = mk(s, { c: 'red', x: X(.16), y: 490, sc: .18 }); mr.q('.mast').innerHTML = ''; host.appendChild(mb.el); host.appendChild(mr.el); mb.el.style.display = mr.el.style.display = 'none'; })();
  function raise(ms) { if (up) return; up = true; if (!ms) bo.set({ y: 0 }); else { s.sfx.paper(); bo.to({ y: 0 }, ms, 'out'); } }
  bo.set({ y: 700 });
  function cur(k, tt) { ['P', 'Q', 'R'].forEach(function (q) { var g = bo.q('.g' + q); g.setAttribute('opacity', k && q !== k ? .35 : 1); var c = g.querySelector('.cur'); if (q !== k) { c.innerHTML = ''; return; } var x = GX + tt / 3 * GW; c.innerHTML = K.line(x, 56, x, GY, { w: 3, dash: '6 6' }) + K.circ(x, GY - G3[k].b(tt) * GH + (tt > 1 && k !== 'R' ? 3 : 0), 8, { f: BLUE, w: 4 }) + K.circ(x, GY - G3[k].r(tt) * GH - (tt > 1 && k !== 'R' ? 3 : 0), 8, { f: RED, w: 4 }); }); }
  function trains(k, tt) { mb.el.style.display = mr.el.style.display = ''; mb.go(X(G3[k].b(tt))); mr.go(X(G3[k].r(tt))); }
  function play(k, ms) { trains(k, 0); cur(k, 0); return s.tween(ms, function (e) { trains(k, 3 * e); cur(k, 3 * e); }, 'lin'); }
  function zoomG(k) { if (bigk || !k) { bigk = null; big.hide(); return; } bigk = k; big.cx = big.cy = 0; big.html(K.rect(276, 78, 728, 432, { f: P.ink, w: 0, o: .55 }) + K.g(gcard(k), { x: 486, y: 84, sc: 1.36 })); big.front(); big.show(); s.sfx.paper(); }
  return { alt: 'A practice pass. The net hits the empty bag and the bag bounces off. Then Tamsin\'s clipboard shows three graphs of distance from the signal against time, each with a red line for Red and a blue line for Blue. P: Red starts a little above zero and climbs in a straight line. Blue starts at zero, climbs more steeply and meets Red a third of the way along. Then both lines climb together. Q: the same start, but after they meet both lines are flat. R: two flat lines, one above the other, never touching.',
    say: function () { /* 3.5 m/s between them */ var v = 520 / 3.5; s.tween(1900, function (k) { var tt = (k - .5) * 1.9 * 1.05; R.go(640 - HX * sc + 2 * v * tt * 1.15); B.go(640 + HX * sc - 1.5 * v * tt * 1.15); }, 'lin'); s.wait(930).then(function () { s.sfx.thud(); s.burst(640, 250, 'Bonk!'); var b = R.q('.bagw'); s.tween(700, function (k) { b.setAttribute('transform', 'rotate(' + (Math.sin(k * 15) * 62 * (1 - k)).toFixed(1) + ' ' + HX + ' -262)'); }, 'lin'); t.mood('shock'); }); s.wait(1950).then(function () { t.mood('think'); t.pose('pointup'); raise(500); }); },
    task: function () { raise(0); t.to({ x: 312, y: 712, sc: .68 }, 300); t.pose('pointup'); ['P', 'Q', 'R'].forEach(function (k) { s.tap({ x: XS[k], y: CY, w: 222, h: 312 }, 'Graph ' + k + ': tap to make it bigger', function () { zoomG(k); }, { keep: true, ring: false, noauto: true }); }); },
    choose: function (i, o, shown) { zoomG(null); th.html(''); var k = ['Q', 'R', 'P'][i]; if (shown) { trains(k, 3); cur(k, 3); return; } var go = Promise.resolve();
      trains(k, 0); cur(k, 0);
      if (i < 2) { th.html(K.g(K.rect(-170, -52, 340, 104, { f: P.white, r: 40, dash: '13 10', w: 5 }) + (i === 0 ? K.g(trainBack(BLUE, 9) + trainFront(BLUE, 9), { x: 20, y: 0, sc: .17 }) + K.g(trainBack(RED, 9) + trainFront(RED, 9), { x: 20, y: 40, sc: .17 }) + K.arrow(40, -12, 110, -12, { c: BLUE, w: 9 }) + K.arrow(40, 28, 110, 28, { c: RED, w: 9 }) : K.g(rails(-130, 130, -20, { gap: 18, h: 6 }) + rails(-130, 130, 22, { gap: 18, h: 6 }))), { x: 640, y: 456 })); th.cx = th.cy = 0; th.pop(); go = s.wait(700).then(function () { th.html(''); }); }
      return go.then(function () { return play(k, 1200); }).then(function () { if (i < 2) { s.sfx.clank(); th.html(i ? K.tag('stopped', 642, 432, { size: 28, bg: P.accent, f: P.white }) + K.tag('stopped', 860, 476, { size: 28, bg: P.accent, f: P.white }) : K.tag('both stopped', 760, 456, { size: 30, bg: P.accent, f: P.white })); th.cx = th.cy = 0; th.pop(); } }); },
    right: function () { t.mood('happy'); t.pose('up'); } };
},

/* 4. Blue's speed panel */
function (s) {
  var S0 = 353, U = 10.3, sc = .3, yb = 352, yr = 424, OFF = -HX * sc, X = function (m) { return S0 + m * U; }, IX = 888, IY = 172, IR = 92, IU = 24, isc = IU / U * sc, IYR = IY + 22;
  s.bg('hut', K.room({ wall: '#a9404f', low: '#8f3644', boards: false }) + K.path('M-40,40L1320,40', { w: 16 }) + K.path('M-40,40L1320,40', { w: 8, s: P.wood }) + (function () { var q = '', x; for (x = -30; x < 1320; x += 92) q += K.line(x, 48, x, 546, { w: 2.5, o: .28 }); return q; })());
  /* the window over the track */
  s.add('<clipPath id="hutw"><rect x="246" y="276" width="788" height="204"/></clipPath><g clip-path="url(#hutw)">' + K.rect(240, 270, 800, 220, { f: '#4a7d62', w: 0 }) + K.sea(270, 302, P.sea) + '<g class="bk"></g>' + rails(230, 1050, yb, { gap: 21, h: 6 }) + rails(230, 1050, yr, { gap: 21, h: 6 }) + signalPost(S0, yr + 6, .5) + '<g class="tr"></g></g>' + K.rect(246, 276, 788, 204, { w: 6 }) + K.rect(236, 266, 808, 224, { w: 6 }) + K.rect(236, 266, 808, 224, { s: P.wood, w: 2 }));
  var host = s.root.querySelector('.tr'), B = mk(s, { c: 'blue', x: X(0) + OFF, y: yb, sc: sc, lamp: 0, net: 1 }), R = mk(s, { c: 'red', x: X(10) + OFF, y: yr, sc: sc, bag: 1 }); host.appendChild(B.el); host.appendChild(R.el); B.ride('Crew', { x: -205, look: CREW }); R.ride('Crew2', { x: -205, look: CREW2 }); s.root.querySelector('.bk').innerHTML = bankBits(304, 900);
  var ruler = ''; for (var i = 0; i <= 60; i += 10) ruler += K.line(X(i), 440, X(i), 452, { w: 4, s: P.white }) + K.text(i + (i ? '' : ' m'), X(i), 473, { size: 26, f: P.white }); s.add(K.line(X(0), 441, X(60), 441, { w: 4, s: P.white }) + ruler);
  var arr = s.add('', 'mid');
  /* graph P, the clock, the round view from Red */
  s.add(K.g(gcard('P').replace(/class="tx /g, 'class="tx deco '), { x: 296, y: 66, sc: .6 }) + K.circ(362, 70, 7, { f: P.accent, w: 3 }));
  s.add('<clipPath id="insc"><circle cx="' + IX + '" cy="' + IY + '" r="' + IR + '"/></clipPath>' + K.circ(IX, IY, IR + 9, { f: P.wood, pr: 1 }) + '<g clip-path="url(#insc)">' + K.rect(IX - 100, IY - 100, 200, 200, { f: '#3c4877', w: 0 }) + K.rect(IX - 100, IY - 74, 200, 46, { f: P.sea, w: 0 }) + K.rect(IX - 100, IY - 30, 200, 140, { f: '#4a7d62', w: 4 }) + '<g class="ib"></g>' + K.path('M' + (IX - 100) + ',' + IYR + 'l200,0', { w: 6 }) + '<g class="it"></g><g class="ig"></g></g>' + K.circ(IX, IY, IR, { w: 6 }) + K.tag('view from Red,\nlooking at Blue', 684, 128, { size: 27 }));
  var ib = s.root.querySelector('.ib'), it = s.root.querySelector('.it'), ig = s.root.querySelector('.ig'), I = mk(s, { c: 'blue', x: 0, y: IYR, sc: isc, lamp: 0, net: 1 }); it.appendChild(I.el); ib.innerHTML = (function () { var q = '', k; for (k = -2; k < 60; k++) q += K.path('M' + (IX - 100 + k * 42) + ',' + (IY - 26) + 'l0,-24', { w: 7, s: P.ink }) + K.path('M' + (IX - 100 + k * 42) + ',' + (IY - 26) + 'l0,-22', { w: 3, s: P.sand }); return q; })();
  /* seen from Red: the bag hangs still in the middle, close to us */
  ig.innerHTML = K.path('M' + IX + ',' + (IY - 100) + 'L' + IX + ',' + (IYR - 8), { w: 9 }) + K.path('M' + IX + ',' + (IY - 100) + 'L' + IX + ',' + (IYR - 8), { w: 3, s: P.metal }) + K.g(bagSVG(7), { x: IX, y: IYR + 236 * isc, sc: isc });
  var clock = s.add('', 'mid'), cards = s.add('', 'mid'), t = s.actor('Tamsin', { x: 330, y: 704, sc: .8, pose: 'pointup', layer: 'fg' });
  var C = [{ v: null, d: 1 }, { v: null, d: 1 }], on = -1, busy = false, W = [];
  function at(tt) { var xr = 10 + 1.5 * tt, v = function (c) { return (c.v || 0) * c.d; }, xb = v(C[0]) * Math.min(tt, 20) + v(C[1]) * Math.max(0, tt - 20), dx = xb - xr; R.go(X(xr) + OFF); B.go(X(xb) + OFF); I.go(K.clamp(IX + dx * IU - HX * isc, -400, 1900)); ib.setAttribute('transform', 'translate(' + (-((1.5 * tt * IU) % 42)).toFixed(1) + ',0)'); clock.html(K.rect(504, 190, 190, 54, { f: P.ink, pr: 1, r: 6 }) + K.text(Math.round(tt) + ' s', 599, 229, { size: 36, f: P.hi, font: 'num' })); arrows(tt); }
  function arrows(tt) { var c = C[tt > 20 || (tt === 20 && on === 1) ? 1 : 0], fx = B.x + 6, y = yb - 22, L0 = 40, q = ''; 
    q += R.x < 962 ? K.arrow(R.x + 6, yr - 22, R.x + 66, yr - 22, { c: RED, w: 11 }) + (tt === 0 ? K.tag('1.5 m/s', R.x + 128, yr - 24, { size: 27 }) : '') : '';
    if (c.v == null) q += K.path('M' + fx + ',' + y + 'l44,0m-14,-12l14,12l-14,12', { s: P.white, w: 5, dash: '8 8' }) + K.text('?', fx + 66, y + 10, { size: 30, f: P.white }); else if (c.v > 0 && fx < 1000 && fx > 300) q += c.d > 0 ? K.arrow(fx, y, fx + c.v * L0, y, { c: BLUE, w: 11 }) : K.arrow(B.x - 292 * sc - 6, y, B.x - 292 * sc - 6 - c.v * L0, y, { c: BLUE, w: 11 }); arr.html(q); }
  function drawCards() { cards.html([0, 1].map(function (i) { var c = C[i], x = 408 + i * 296; return '<g class="cd' + i + '">' + K.rect(x, 496, 280, 78, { f: on === i ? P.hi : P.paper, pr: 1, r: 6 }) + K.rect(x, 496, 52, 78, { f: P.blue, w: 5, r: 6 }) + K.text(i + 1, x + 26, 548, { size: 36, f: P.white, font: 'sign' }) + K.text(i ? 'then' : 'first 20 s', x + 66, 526, { size: 26, a: 'l' }) + K.text(c.v == null ? '? m/s' : c.v + ' m/s', x + 66, 562, { size: 31, a: 'l' }) + (c.v ? (c.d > 0 ? K.arrow(x + 196, 551, x + 256, 551, { c: BLUE, w: 11 }) : K.arrow(x + 256, 551, x + 196, 551, { c: BLUE, w: 11 })) : '') + '</g>'; }).join('')); }
  function run() { busy = true; on = 0; drawCards(); at(0); s.sfx.whistle(); return s.tween(1500, function (k) { at(20 * k); }, 'lin').then(function () { on = 1; drawCards(); s.sfx.click(); return s.tween(1000, function (k) { at(20 + 10 * k); }, 'lin'); }).then(function () { busy = false; on = -1; drawCards(); return s.wait(250); }); }
  function touch() { if (!busy) { on = -1; drawCards(); at(0); } }
  function need() { [0, 1].forEach(function (i) { if (C[i].v == null) { s.sfx.no(); cards.shake(); } }); }
  function slip() { var a = C[0], b = C[1]; if (!a.v || !b.v) return 8; if (a.d < 0 || b.d < 0) return 0; if (a.v === .5) return 2; if (a.v === 1) return 4; if (a.v === 1.5) return 3; if (a.v > 2) return 5; if (b.v === 2) return 1; if (b.v < 1.5) return 6; if (b.v > 2) return 7; return true; }
  drawCards(); at(0);
  return { tall: true, alt: 'The track from the side, seen through the window of the control hut. The signal is at 0 metres. Blue\'s net is at 0 metres. Red\'s bag is at 10 metres. Both trains face right. Red has an arrow to the right marked 1.5 metres a second. Blue\'s speed is not set. A round picture shows the view from Red, looking across at Blue.',
    say: function () { t.look(600, 380); s.wait(700).then(function () { t.pose('point'); }); },
    task: function () { t.to({ x: 304 }, 300); t.pose('rest'); },
    build: { label: 'Check', mount: function (w) { [0, 1].forEach(function (i) { W[i] = [w.step(i ? 'Card 2: speed' : 'Card 1: speed', { min: -.5, max: 3, step: .5, v: -.5, fmt: function (v) { return v < 0 ? 'not set' : v + ' m/s'; } }, function (v) { C[i].v = v < 0 ? null : v; touch(); }), w.seg(i ? 'Card 2: way' : 'Card 1: way', ['← left', 'right →'], function (j) { C[i].d = j ? 1 : -1; touch(); }, 1)]; }); w.button('Practice run', function () { if (busy) return; if (C[0].v == null || C[1].v == null) return need(); run(); }); },
      check: function () { if (busy) return null; if (C[0].v == null || C[1].v == null) { if (window.SL_TEST && C[0].v == null) { C[0] = { v: 2, d: 1 }; C[1] = { v: 2, d: 1 }; drawCards(); } else { need(); return null; } } return run().then(slip); },
      solve: function () { C[0] = { v: 2, d: 1 }; C[1] = { v: 1.5, d: 1 }; W.forEach(function (q, i) { q[0].set(C[i].v, true); q[1].set(1, true); }); on = -1; drawCards(); s.wait(50).then(function () { if (!busy) at(30); }); } },
    right: function () { t.mood('happy'); t.pose('up'); t.hop(2); }, wrong: function () { t.mood('think'); } };
},

/* 5. the bag is in the net; everyone who can see Blue */
function (s) { return pathScene(s, 5); },
/* 6. four people, four answers */
function (s) { return pathScene(s, 6); },

/* 7. a camera on wheels */
function (s) {
  quiet(s); s.bg('river7', river() + rails(-30, 1310, 252) + rails(-30, 1310, 402));
  mk(s, { c: 'blue', x: 1250, y: 252, sc: .62 }); mk(s, { c: 'red', x: 240, y: 402, sc: .62 });
  s.add(K.rect(278, 66, 724, 408, { f: P.ink, pr: 1, r: 22 }) + K.rect(298, 84, 684, 372, { f: '#8fb58a', w: 4, r: 6 }) + K.circ(988, 270, 6, { f: P.metal, w: 0 }));
  /* plan: running track above, rail below */
  s.add(K.rect(300, 226, 680, 124, { f: '#cf6a48', w: 4 }) + [257, 288, 319].map(function (y) { return K.line(302, y, 978, y, { w: 4, s: P.white }); }).join('') + K.path('M302,398L978,398M302,420L978,420', { w: 5 }) + (function () { var d = '', x; for (x = 318; x < 976; x += 30) d += 'M' + x + ',391l0,36'; return K.path(d, { w: 6, s: P.wood2 }); })() + K.path('M302,398L978,398M302,420L978,420', { w: 5 }));
  var run = K.g(K.limb([[-4, 4], [-26, 8], [-40, 6]], 12, '#4a4466')[0] + K.limb([[2, -6], [20, -8], [34, -6]], 12, '#4a4466')[0] + K.ell(0, 0, 13, 27, { f: P.accent2 }) + K.limb([[2, -22], [20, -30], [32, -18]], 10, P.accent2)[0] + K.limb([[0, 22], [-18, 30], [-30, 18]], 10, P.accent2)[0] + K.path('M-12,-6C-34,-12 -38,4 -24,8Z', { f: '#2a1a16' }) + K.circ(3, 0, 16, { f: '#2a1a16' }) + K.path('M14,-8C22,-4 22,4 14,8Z', { f: K.SKIN[3], w: 4 }), { x: 520, y: 288 });
  var cam = K.g(K.rect(-34, -15, 68, 30, { f: P.metal, pr: 1, r: 4 }) + K.circ(-24, 17, 6, { f: P.ink, w: 0 }) + K.circ(24, 17, 6, { f: P.ink, w: 0 }) + K.circ(-24, -17, 6, { f: P.ink, w: 0 }) + K.circ(24, -17, 6, { f: P.ink, w: 0 }) + K.rect(-16, -26, 32, 34, { f: P.ink, w: 3, r: 4 }) + K.path('M-9,-26L-15,-42L15,-42L9,-26Z', { f: P.glass, w: 4 }), { x: 520, y: 409 });
  s.add(K.path('M520,366L470,232L570,232Z', { f: P.white, w: 0, o: .28 }) + run + cam + K.arrow(566, 288, 726, 288, { c: P.accent2, w: 15 }) + K.tag('sprinter, 8 m/s', 852, 288, { size: 28 }) + K.arrow(566, 409, 726, 409, { c: P.metal, w: 15 }) + K.tag('camera, 8 m/s', 852, 409, { size: 28 }) + K.tag('seen from above', 418, 116, { size: 27 }));
  s.add(K.rect(700, 98, 252, 104, { f: P.ink, pr: 1, r: 6 }) + K.rect(710, 108, 232, 84, { f: '#dfe3ea', w: 4 }) + K.text('film:\nnot made yet', 826, 143, { size: 29, lh: 34 }));
  var film = s.add('<clipPath id="flm"><rect x="298" y="84" width="684" height="372"/></clipPath>' + '<g clip-path="url(#flm)">' + K.rect(298, 84, 684, 372, { f: '#a9d3da', w: 0 }) + '<g class="sl"></g><g class="who"></g></g>' + K.rect(298, 84, 684, 372, { w: 5, r: 4 }) + K.circ(330, 116, 11, { f: P.red, w: 4, cls: 'blk b1' }) + '<g class="tg"></g>', 'fx'); film.hide();
  (function () { var q = K.rect(-700, 250, 2400, 70, { f: P.grass, w: 5 }) + K.rect(-700, 320, 2400, 140, { f: '#cf6a48', w: 5 }) + K.path('M-700,352L1700,352M-700,404L1700,404', { w: 5, s: P.white }), i; for (i = -8; i < 20; i++) q += K.path('M' + i * 90 + ',252l0,-44', { w: 9 }) + K.path('M' + i * 90 + ',250l0,-40', { w: 4, s: P.paper }) + (i % 2 ? K.g(K.circ(0, -22, 15, { f: K.SKIN[(i + 20) % 6], w: 4 }) + K.path('M-22,20C-22,-8 22,-8 22,20Z', { f: [P.accent, P.violet, P.green][(i + 9) % 3], w: 4 }), { x: i * 90 + 45, y: 236 }) : K.tree(i * 90 + 46, 244, .5)); q += K.path('M-700,222L1700,222', { w: 5 }) + K.path('M-700,222L1700,222', { w: 2, s: P.paper }); film.q('.sl').innerHTML = q; })();
  var sp = s.actor('Sprinter', { x: 640, y: 410, sc: .98, rot: 9, cut: true, look: { h: 'adult', skin: 3, hair: 'pony', hc: '#2a1a16', top: 'jumper', tc: P.accent2, legs: '#4a4466', boots: P.white, stubble: false } }); film.q('.who').appendChild(sp.el); sp.pose({ f: [.62, .1], b: [-.5, .35] }, 0);
  var o = s.actor('Otis', { x: 372, y: 700, sc: .86, pose: 'rest' }), t = s.actor('Tamsin', { x: 562, y: 704, sc: .78, dir: -1, pose: 'rest', mood: 'calm' }); s.actor('Film1', { x: 760, y: 704, sc: .7, dir: -1, pose: 'point', look: { h: 'adult', skin: 5, hair: 'curls', hc: '#141010', top: 'coat', tc: '#3a9a72', legs: '#333a55', stubble: false, glasses: true } }); var f2 = s.actor('Film2', { x: 906, y: 704, sc: .7, dir: -1, pose: 'hold', look: { h: 'adult', skin: 0, hair: 'mop', hc: '#c4562c', top: 'flight', tc: '#7d5aa0', stubble: false } }); f2.hold(K.rect(-26, -24, 46, 32, { f: P.ink, r: 4, w: 4 }) + K.circ(28, -8, 11, { f: P.glass }), {});
  var tk = null, sl = film.q('.sl'), off = 0; function roll(v) { if (tk) tk(); tk = null; if (v) tk = s.tick(function (t0, dt) { off = (off + v * Math.min(dt, .05)) % 540; sl.setAttribute('transform', 'translate(' + (-off).toFixed(1) + ',0)'); }); sp.walking = !!v; }
  function real() { film.q('.tg').innerHTML = ''; sp.x = 640; sp.el.setAttribute('opacity', 1); roll(420); }
  return { alt: 'A tablet shows a plan seen from above. A sprinter runs to the right at 8 metres a second on a straight track. A camera on a rail beside the track is level with her and moves to the right at 8 metres a second. Both arrows are the same length. A box says: film, not made yet.',
    say: function () { o.hop(2); o.mood('happy'); s.wait(500).then(function () { o.pose('pointup'); o.look(520, 400); }); }, task: function () { o.pose('think'); o.mood('think'); o.look(640, 200); },
    choose: function (i, op, shown) { if (film.el.style.display === 'none') { film.pop(); } roll(0); off = 0; sl.setAttribute('transform', ''); sp.x = 640; if (shown) { real(); return; }
      if (i === 1) { real(); return s.wait(1500); }
      /* the idea first, dashed, then what the camera really records */
      film.q('.tg').innerHTML = K.rect(314, 100, 652, 340, { s: P.white, w: 7, dash: '16 13' }) + K.text('?', 890, 168, { size: 54, f: P.white, font: 'sign' }); sp.el.setAttribute('opacity', .6); sp.walking = true; var z = i === 2;
      return s.tween(z ? 420 : 850, function (k) { sp.x = z ? 250 + 780 * k : 640 + 420 * k; }, 'lin').then(function () { return s.wait(z ? 300 : 150); }).then(function () { s.sfx.whoosh(); real(); return s.wait(1100); }); },
    right: function () { real(); o.mood('happy'); o.pose('up'); }, leave: function () { roll(0); } };
},

/* 8. twelve hours */
function (s) {
  s.bg('river', river() + rails(-30, 1310, 252) + rails(-30, 1310, 402)); s.add(bankBits(236, 606)); var sc = .62;
  var B = mk(s, { c: 'blue', x: 560, y: 252, sc: sc, lamp: 2 }), R = mk(s, { c: 'red', x: 560, y: 402, sc: sc, lamp: 2 }); B.ride('Crew', { x: -205, look: CREW, pose: 'wave', mood: 'happy' }); R.ride('Tamsin', { x: -246, pose: 'rest', mood: 'proud' }); R.ride('Otis', { x: -170, sc: .68, pose: 'wave', mood: 'happy' });
  s.add(recClock(905, 138, 56, 12, '12 h'));
  var g = s.actor('Mr Gale', { x: 372, y: 704, sc: .84, mood: 'happy', pose: 'carry', layer: 'fg' }), n1 = s.actor('Nurse1', { x: 842, y: 702, sc: .84, dir: -1, mood: 'happy', pose: 'carry', layer: 'fg', look: NURSE[0] }), n2 = s.actor('Nurse2', { x: 950, y: 702, sc: .84, dir: -1, mood: 'happy', pose: 'up', layer: 'fg', look: NURSE[1] });
  var chq = s.add(K.g(K.rect(-158, -66, 316, 132, { f: P.white, pr: 1, r: 4 }) + K.rect(-148, -56, 296, 112, { s: P.green, w: 4, r: 3 }) + K.text("The Children's Ward", -134, -22, { size: 27, a: 'l' }) + K.text('£5,000', 0, 32, { size: 48, font: 'sign', f: '#23744f' }) + K.path('M70,46q12,-14 20,0t20,0t24,-4', { w: 3.5 }), { x: 607, y: 500 }), 'fg');
  g.at(452, 508, 'f', 1); g.at(446, 540, 'b', 1); n1.at(764, 508, 'f', 1); n1.at(768, 540, 'b', 1);
  function fw(x, y, c) { s.sfx.boom(); var f = s.add('', 'mid'), i, n = 14; f.el.parentNode.insertBefore(f.el, f.el.parentNode.firstChild); return s.tween(1100, function (k) { var q = '', e = 1 - Math.pow(1 - k, 2); for (i = 0; i < n; i++) { var a = i / n * 6.283, r1 = 74 * e, r0 = r1 * k; q += K.line(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, { s: c, w: 7 }); } f.html('<g opacity="' + (k > .7 ? (1 - k) / .3 : 1) + '">' + q + '</g>'); }, 'lin').then(function () { f.del(); }); }
  return { alt: 'The clock shows 12 hours. Fireworks burst. Both trains have stopped side by side with their lamps shining. Mr Gale and two nurses hold a giant cheque for 5,000 pounds.',
    enter: function () { var go = function (k) { B.go(560 - 220 * (1 - k)); R.go(560 - 220 * (1 - k)); }; s.sfx.whistle(); s.tween(1500, go, 'out'); [[400, 96, P.hi], [700, 90, P.rose], [560, 70, '#7fd0a8'], [800, 130, P.accent2], [330, 130, P.rose]].forEach(function (q, i) { s.wait(300 + i * 420).then(function () { fw(q[0], q[1], q[2]); }); }); },
    say: function () { g.look(560, 300); s.wait(1400).then(function () { g.look(700, 480); n2.pose('wave'); }); },
    do: function (done) { s.tap({ x: 607, y: 500, r: 54 }, 'The cheque', function () { s.sfx.win(); s.confetti(620, 460, 40); n1.hop(2); n2.hop(2); g.mood('proud'); chq.pivot(607, 500); chq.to({ sc: 1.08 }, 200, 'back').then(function () { return s.wait(900); }).then(done); }); } };
}
] } });

/* beats 5 and 6 of chapter 1 share one place. 50 units = 1 m, so arrows are 50 units for each m/s. */
function pathScene(s, beat) {
  var sc = .62, fx = 656, yb = 252, yr = 402, M = 50, six = beat === 6; quiet(s);
  s.bg('river', river() + rails(-30, 1310, yb) + rails(-30, 1310, yr)); var bank = s.add(bankBits(236, 606));
  if (six) s.add(recClock(866, 116, 46, 11 + 2 / 3, '') + K.tag('20 minutes to go', 866, 190, { size: 28 }));
  var B = mk(s, { c: 'blue', x: fx, y: yb, sc: sc, lamp: six ? 2 : 0 }), R = mk(s, { c: 'red', x: fx, y: yr, sc: sc }); B.ride('Crew', { x: -205, look: CREW, mood: six ? 'happy' : 'calm' });
  var t = R.ride('Tamsin', { x: -162, mood: 'calm', pose: 'low' }), o = R.ride('Otis', { x: -244, sc: .68, mood: 'happy', pose: six ? 'rest' : 'wave' });
  var g = s.actor('Mr Gale', { x: 352, y: 702, sc: .54, cut: !six, pose: 'rest', mood: 'proud' }), w = s.actor('Walker', { x: 566, y: 702, sc: .58, cut: true, look: WALKER }), cy = s.add(cyc('#3a9a72'), 'act'); cy.set({ x: 890, y: 702, sx: -.6, sy: .6 });
  var arr = s.add('', 'fx'), view = s.add('', 'fx'), bs = s.add('', 'fx');
  /* time t in seconds before the still picture; vc = speed of whoever holds the camera */
  function at(tt, vc) { var f = function (v) { return (v - vc) * M * tt; }; B.go(fx + f(1.5)); R.go(fx + f(1.5)); g.x = 352 + f(0); w.x = 566 + f(1); cy.set({ x: 890 + f(-4) }); cy.el.querySelectorAll('.wh').forEach(function (e) { e.setAttribute('transform', 'rotate(' + (4 * M * tt / 22 * 57.3).toFixed(1) + ')'); }); bank.set({ x: f(0) }); }
  function arrows() { arr.html(K.arrow(fx + 14, 212, fx + 14 + 1.5 * M, 212, { c: BLUE, w: 14 }) + K.tag('1.5 m/s', fx + 160, 212, { size: 29 }) + K.arrow(fx + 14, 372, fx + 14 + 1.5 * M, 372, { c: RED, w: 14 }) + K.tag('1.5 m/s', fx + 160, 372, { size: 29 }) + K.arrow(560, 512, 560 + M, 512, { c: P.accent2, w: 14 }) + K.tag('1 m/s', 634, 465, { size: 29 }) + K.arrow(890, 512, 890 - 4 * M, 512, { c: P.green, w: 14 }) + K.tag('4 m/s', 800, 465, { size: 29 })); }
  var phase = 0; function film(vc, label, ms) { var me = ++phase; arr.html(''); view.html(K.tag(label, 436, 92, { size: 29, bg: P.hi })); w.walking = true; at(-2.6, vc); return s.tween(ms, function (k) { if (me === phase) at(-2.6 * (1 - k), vc); }, 'lin').then(function () { if (me === phase) still(); }); }
  function still() { phase++; w.walking = false; at(0, 0); view.html(''); if (!six) arrows(); }
  at(0, 0);
  if (!six) {
    var tag5 = {}, WHO = [[372, 318, 490, 322], [358, 430, 352, 484], [500, 428, 536, 530], [924, 428, 908, 534]], BN = ['0 m/s', '0.5 m/s', '1.5 m/s', '2.5 m/s', '5.5 m/s'];
    B.net(1, true);
    return { alt: 'The bag lies in Blue\'s net. Arrows show speeds along the ground. Blue: 1.5 metres a second to the right. Red, with Otis and Tamsin inside: 1.5 metres a second to the right. Mr Gale stands still on the path. A walker: 1 metre a second to the right. A cyclist: 4 metres a second to the left.',
      say: function (j) { if (j === 0) { g.pose('pointup'); film(0, 'view from the path', 2600); s.wait(250).then(function () { s.sfx.drop(); return s.wait(500); }).then(function () { return s.tween(600, function (k) { B.net(1 - k, true); }); }).then(function () { B.net(0); s.sfx.zap(); B.lamp(2); }); } else { B.net(0); B.lamp(2); g.pose('think'); g.mood('think'); o.pose('wave'); o.hop(1); film(1.5, 'view from Red', 2600); } },
      task: function () { B.net(0); B.lamp(2); still(); o.pose('rest'); g.pose('hips'); },
      sort: { keep: true, iconBox: '-50 -50 100 100', icons: [headIcon('Otis'), headIcon('Mr Gale'), headIcon(null, WALKER), K.g(cyc('#3a9a72'), { x: 2, y: 44, sc: [-.36, .36] })], place: function (i, b) { if (b == null) delete tag5[i]; else tag5[i] = b; bs.html(Object.keys(tag5).map(function (k) { var q = WHO[k]; return bub(q[0], q[1], 130, 50, q[2], q[3], K.text(BN[tag5[k]], q[0], q[1] + 10, { size: 29 })); }).join('')); } },
      right: function () { o.pose('wave'); o.mood('happy'); g.mood('shock'); g.pose('up'); } };
  }
  /* beat 6: each bubble holds a live view. Blue slides at its speed compared with that person; the bank slides at the speed of the ground compared with them. */
  var V = [[387, 286, 494, 318, 1.5, '0'], [387, 412, 356, 486, 0, '1.5'], [588, 466, 570, 538, 1, '0.5'], [860, 466, 884, 538, -4, '5.5']], WW = 170, WH = 50, mini = [];
  bs.html(V.map(function (q, i) { var x = q[0], y = q[1]; return bub(x, y, 186, 112, q[2], q[3], '<clipPath id="mv' + i + '"><rect x="' + (x - WW / 2) + '" y="' + (y - 2) + '" width="' + WW + '" height="' + WH + '"/></clipPath>' + K.text(q[5] + ' m/s', x, y - 16, { size: 32 }) + '<g clip-path="url(#mv' + i + ')">' + K.rect(x - WW / 2, y - 2, WW, WH, { f: '#4a7d62', w: 0 }) + K.rect(x - WW / 2, y - 2, WW, 14, { f: P.sea, w: 0 }) + '<g class="mb"></g><g class="mt"></g></g>' + K.rect(x - WW / 2, y - 2, WW, WH, { w: 4 })); }).join(''));
  bs.qa('.mb').forEach(function (e, i) { var q = '', k, x = V[i][0], y = V[i][1]; for (k = -8; k < 9; k++) q += K.path('M' + (x + k * 30) + ',' + (y + 14) + 'l0,-12', { w: 5 }); e.innerHTML = q + K.path('M' + (x - 200) + ',' + (y + 46) + 'l400,0', { w: 3 }); });
  bs.qa('.mt').forEach(function (e, i) { e.innerHTML = K.g(trainBack(BLUE, 9) + trainFront(BLUE, 9), { x: 30, y: 0, sc: .2 }); mini.push(e); });
  var tt = 0; function views() { V.forEach(function (q, i) { var v = 1.5 - q[4], x = ((v * 18 * tt + 120) % 240) - 120; mini[i].setAttribute('transform', 'translate(' + (q[0] + x).toFixed(1) + ',' + (q[1] + 46) + ')'); bs.qa('.mb')[i].setAttribute('transform', 'translate(' + (-(q[4] * 18 * tt) % 30).toFixed(1) + ',0)'); }); } views();
  s.tick(function (t0, dt) { tt += Math.min(dt, .05) * (s.RM ? .4 : 1); views(); });
  return { alt: 'Four bubbles show how fast Blue is moving compared with each person. Otis on Red: 0 metres a second. Mr Gale on the path: 1.5. The walker: 0.5. The cyclist: 5.5. The clock shows 20 minutes to go.',
    say: function (j) { if (j === 0) { o.pose('point'); g.look(560, 300); g.mood('think'); } else { o.pose('rest'); g.pose({ f: [.3, -.95], b: [-.12, .9] }); g.mood('worried'); g.hop(1); } },
    task: function () { g.pose('shrug'); }, model: function () { g.pose('up'); g.mood('happy'); o.pose('wave'); g.hop(2); } };
}
function headIcon(name, look) { var A = look || K.CAST[name], sc = name === 'Mr Gale' ? .5 : .7; return K.g(K.personSVG(A).head, { x: 0, y: name === 'Mr Gale' ? 24 : name === 'Otis' ? 12 : 4, sc: sc }); }

/* =============== CHAPTER 2 =============== */
SL.scenes('P2', { 2: { beats: [

/* 1. the test run */
function (s) {
  s.bg('dirt', dirt({ time: 'day' }));
  s.add(stall(914, 560, .6));
  var wh = whale(s, { x: 640, y: 600, sc: .92 });
  var g = s.actor('Mr Gale', { x: 356, y: 704, sc: .76, pose: 'up', mood: 'happy', layer: 'fg' }), t = s.actor('Tamsin', { x: 760, y: 704, sc: .84, pose: 'hips', mood: 'calm', layer: 'fg' });
  g.hold(tabletS(), { x: 6, y: -6 }); g.pose({ f: [.66, .2], b: [-.34, -.94] }, 0);
  var roll = true, x = 640; s.tick(function (t0, dt) { if (roll && x < 742) { x += 13 * Math.min(dt, .05); wh.go(x); } });
  return { alt: 'Late afternoon at the fair. A huge paper whale on a cart with an electric motor rolls slowly to the right along a flat path of packed earth. Nobody rides on it. Ahead is a stall with a tall pyramid of cupcakes. Mr Gale holds a tablet. Tamsin stands beside the path.',
    say: function (j) { if (j === 0) { g.hop(1); s.sfx.whistle(); } else { g.pose({ f: [.66, .2], b: [-.12, .9] }); t.pose('point'); t.mood('worried'); t.look(914, 500); g.look(760, 500); } },
    do: function (done) { t.pose('rest'); t.turn(-1); g.pose({ f: [.8, -.1], b: [-.12, .9] }).then(function () { var q = g.handXY('f'); s.tap({ x: q[0] + 22, y: q[1] - 32, r: 52 }, 'The tablet', function () { s.sfx.zap(); roll = false; s.cam(q[0] + 110, q[1] + 20, 1.9, 600); s.wait(900).then(done); }); }); } };
},

/* 2. the tablet, close up */
function (s) {
  s.bg('dirt2', dirt({ time: 'day' })); var far = whale(s, { x: 236, y: 604, sc: .8 });
  var D = tabletBig(s, { sign: 'BALANCED: equal and opposite' }), N = .74;
  D.add(K.g(whaleSVG({ w: 7 }), { x: 792, y: 316, sc: .48 }) + K.line(452, 318, 966, 318, { w: 5 }) +
    K.arrow(806, 275, 806 + 200 * N, 275, { c: FWD, w: 17 }) + K.arrow(612, 275, 612 - 200 * N, 275, { c: BACK, w: 17 }) +
    K.text('push from\nthe motor,\n200 N', 890, 170, { size: 27, lh: 29 }) + K.text('push back from\nthe ground,\n200 N', 540, 170, { size: 27, lh: 29 }) + K.text('up and down forces not shown', 709, 348, { size: 26, weight: 700 }));
  /* 30 m of path, drawn to scale: 14 units = 1 m */
  var SX = 506, U = 14, Y = 466, str = D.add(''), guess = D.add(''), now = D.add(''), tt = 0, done = false; 
  str.html(K.line(SX - 24, Y, SX + 30 * U + 20, Y, { w: 6 }) + K.g(cakePile(6), { x: SX + 30 * U + 14, y: Y - 2, sc: .42 }) + [0, 10, 20, 30].map(function (m) { return K.line(SX + 30 * U - m * U, Y, SX + 30 * U - m * U, Y + 11, { w: 4 }) + K.text(m, SX + 30 * U - m * U, Y + 36, { size: 26 }); }).join(''));
  function show(sec) { tt = sec; var left = 30 - sec; now.html(K.g(whaleSVG({ w: 11 }), { x: SX + sec * U, y: Y - 3, sc: .17 }) + K.tag('speed: 1 m/s', 548, 386, { size: 28, bg: P.hi }) + K.tag('to the stall: ' + Math.round(left) + ' m', 800, 386, { size: 28, bg: P.hi })); } show(0);
  var g = s.actor('Mr Gale', { x: 352, y: 716, sc: .84, pose: 'rest', mood: 'proud', layer: 'fg' }); g.hold(teacup(), { hand: 'b', y: -2 }); g.pose({ f: [.72, .1], b: [-.62, -.05] }, 0);
  return { alt: 'A close view of the tablet in Mr Gale\'s hand. He has his back to the real whale and holds a cup of tea. On the tablet, the whale has two arrows of the same length. To the right: push from the motor, 200 newtons. To the left: push back from the ground, 200 newtons. Up and down forces are not shown. A sign says: balanced, equal and opposite. Speed: 1 metre a second. Distance to the stall: 30 metres.',
    say: function () { g.look(700, 250); s.wait(1300).then(function () { g.mood('happy'); g.pose({ f: [.72, .1], b: [-.2, -.42] }); }); },
    task: function () { g.to({ x: 318 }, 300); g.pose({ f: [.95, .1], b: [-.2, -.42] }); },
    number: { say: function (v, ok) { guess.html(ok || v < 0 || v > 30 ? '' : K.path('M' + (SX + (30 - v) * U) + ',' + (Y - 4) + 'l0,-42', { w: 5, dash: '7 7', s: P.accent }) + K.tag('you: ' + v, SX + (30 - v) * U + (v < 9 ? -52 : 52), Y - 32, { size: 25, bg: P.accent, f: P.white, pad: 7 })); } },
    right: function () { if (done) return; done = true; guess.html(''); return s.tween(2400, function (k) { show(20 * k); far.go(236 + 30 * k); }, 'lin').then(function () { show(20); now.el.appendChild(s.add(K.tag('20 s later', 548, Y - 34, { size: 26, bg: P.white, pad: 9 })).el); g.mood('shock'); g.pose({ f: [.95, .1], b: [-.5, .1] }); s.sfx.splash(); s.sfx.squawk(); g.hop(2); }); } };
},

/* 3. brake! */
function (s) {
  var GY = 566; s.bg('dirt3', dirt({ time: 'day', t1: 1180 }));
  var X0 = 578, M = 60, CK = 806, st = s.add(stallTable(CK, GY, 1)), cakes = s.add(cakePile(8), 'mid'); cakes.set({ x: CK, y: GY - 74 }); /* 60 units = 1 m: nose to cakes is 2 m */
  var EDGE = X0 + 2 * M, wh = whale(s, { x: X0, y: GY, sc: .68, layer: 'act' }), top = s.add('', 'fx'), ar = s.add('', 'fx'), sp = s.add('', 'mid'), dist = s.add(K.path('M' + X0 + ',' + (GY + 18) + 'l0,18l' + 2 * M + ',0l0,-18', { w: 5, s: P.ink }) + K.tag('2 m', X0 + M, GY + 38, { size: 28 }), 'mid');
  sp.html(K.path('M336,424l-34,0', { w: 6, s: P.white })); dist.hide();
  var k = s.actor('Stallholder', { x: 968, y: 700, sc: .74, dir: -1, mood: 'shock', pose: 'up', look: STALLH }), t = s.actor('Tamsin', { x: 344, y: 712, sc: .82, mood: 'cross', pose: 'rest', layer: 'fg' });
  t.hold(remote(), { x: 4, y: -10 }); t.pose({ f: [.62, .12], b: [.78, -.02] }, 0);
  var frame = s.add([[296, 84, 1, 1], [984, 84, -1, 1], [296, 470, 1, -1], [984, 470, -1, -1]].map(function (q) { return K.path('M' + q[0] + ',' + (q[1] + 46 * q[3]) + 'L' + q[0] + ',' + q[1] + 'L' + (q[0] + 46 * q[2]) + ',' + q[1], { w: 12, s: P.white }); }).join(''), 'fx');
  var F = [[58, 100], [100, 58], [58, 58]] /* the motor's and the ground's arrows stay as they were; only the changed one grows */, XC = [404, 640, 876], deb = [];
  function mini(i, on) { var x = XC[i], f = F[i]; return K.rect(x - 112, 84, 224, 196, { f: on ? P.hi : P.paper, pr: 1, r: 6, w: on ? 8 : 5 }) + K.g(whaleSVG({ w: 9 }), { x: x + 70, y: 196, sc: .42 }) + K.line(x - 96, 198, x + 96, 198, { w: 4 }) + K.arrow(x + 2, 240, x + 2 + f[0], 240, { c: FWD, w: 16 }) + K.arrow(x - 2, 240, x - 2 - f[1], 240, { c: BACK, w: 16 }) + K.circ(x, 240, 7, { f: P.ink, w: 0 }); }
  function cards(on) { top.html([0, 1, 2].map(function (i) { return mini(i, i === on); }).join('')); }
  function reset() { deb.forEach(function (d) { d.del(); }); deb = []; wh.go(X0); wh.cake(0); cakes.show(); cakes.set({ x: CK, y: GY - 74, rot: 0 }); st.set({ x: 0 }); k.mood('shock'); ar.html(''); }
  function bigArrows(i, x) { var f = F[i]; ar.html(K.arrow(x + 8, GY - 84, x + 8 + f[0] * 1.15, GY - 84, { c: FWD, w: 20 }) + K.arrow(x - 188, GY - 84, x - 188 - f[1] * 1.15, GY - 84, { c: BACK, w: 20 })); }
  function crash(n) { s.sfx.splash(); s.sfx.thud(); cakes.hide(); for (var i = 0; i < n; i++) (function (i) { var c = s.add(cupcake(0, 0, 1, i), 'fx'); deb.push(c); var vx = (i - n / 2) * (400 / n) - 50, h = 120 + (i * 53 % 120); c.set({ x: CK, y: 420 }); s.tween(900, function (e) { c.set({ x: CK + vx * e, y: K.lerp(430, 590 + (i * 37 % 70), e) - Math.sin(e * 3.14) * h, rot: (i % 2 ? 1 : -1) * 260 * e }); }, 'lin'); })(i); return s.wait(1000); }
  return { alt: 'The whale\'s nose is two metres from the pyramid of cupcakes. The stallholder has jumped well out of the way. Tamsin\'s thumb is on the brake button. The picture is frozen just as the brake grips.',
    enter: function () { s.sfx.buzz(); }, say: function () { s.wait(900).then(function () { t.mood('think'); t.look(640, 440); }); },
    task: function () { frame.hide(); dist.show(); cards(-1); top.cx = top.cy = 0; t.to({ x: 318 }, 300); },
    choose: function (i, o, shown) { cards(i); reset(); dist.hide(); sp.hide();
      var v = 1; /* what each pair of arrows really does in the next moments */
      if (i === 0) { var end = EDGE - 6; if (shown) { wh.go(X0 + 56); bigArrows(0, X0 + 56); return; } return s.tween(1600, function (e) { var x = X0 + (end - X0) * (2 * e - e * e); wh.go(x); bigArrows(0, x); }, 'lin').then(function () { ar.html(''); wh.cake(1); s.sfx.pop(); k.mood('happy'); t.mood('happy'); cakes.shake(); return s.wait(500); }); }
      if (i === 1) return s.tween(900, function (e) { var x = X0 + (EDGE + 30 - X0) * (.35 * e + .65 * e * e); wh.go(x); bigArrows(1, x); }, 'lin').then(function () { s.quake(8); ar.html(''); k.mood('shock'); s.tween(400, function (e) { wh.go(EDGE + 30 + 50 * e); }, 'out'); return crash(13); });
      return s.tween(1100, function (e) { var x = X0 + (EDGE + 8 - X0) * e; wh.go(x); bigArrows(2, x); }, 'lin').then(function () { s.tween(700, function (e) { var x = EDGE + 8 + 70 * e; wh.go(x); bigArrows(2, x); }, 'lin'); return crash(7); }); },
    right: function () { t.pose('hips'); t.hold(''); k.pose('wave'); } };
},

/* 4. drive the whale: three forces for three parts */
function (s) {
  var XP = [298, 530, 762], PW = 226, N = .33, YA = 262, YG = 448, UM = 68, hz = 'PQR', set = [null, null, null], busy = false, segs = [], hs = [], t0 = ['the shed:', 'the crowd:', 'the stage:'], t1 = ['start from rest\nand get up to\nwalking pace', 'one steady\nspeed', 'slow down\nand stop'];
  s.bg('shed', K.room({ wall: '#5f4a7a', low: '#4d3b66', boards: false }) + (function () { var q = '', x; for (x = -20; x < 1320; x += 84) q += K.line(x, -40, x, 546, { w: 3, o: .3 }); return q; })() + K.rect(70, 120, 120, 210, { f: P.wood, pr: 1 }) + K.path('M100,150l0,90M130,150c-16,8 -16,30 0,34l0,90M160,150l0,110', { w: 9 }) + K.crate(1120, 590, 1.3) + K.crate(1210, 590, .9) + K.g(teacup(), { x: 1120, y: 474, sc: 1.3 }));
  s.add(K.rect(282, 64, 720, 432, { f: P.wood, pr: 1, r: 8 }) + [0, 1, 2].map(function (i) { return K.rect(XP[i], 76, PW, 408, { f: P.paper, w: 4 }) + K.circ(XP[i] + 26, 102, 21, { f: P.ink, w: 0 }) + K.text(hz[i], XP[i] + 26, 113, { size: 31, f: P.hi }) + K.text(t0[i], XP[i] + 56, 112, { size: 28, a: 'l' }) + K.text(t1[i], XP[i] + 14, 143, { size: 26, a: 'l', lh: 27, weight: 700 }); }).join(''));
  /* the route: 68 units = 1 m, the same scale in each part */
  s.add('<clipPath id="rt"><rect x="298" y="324" width="690" height="158"/></clipPath><g clip-path="url(#rt)">' + K.rect(290, 316, 234, 170, { f: '#8a6a4a', w: 0 }) + K.rect(528, 316, 230, 170, { f: '#1d2c50', w: 0 }) + K.rect(760, 316, 240, 170, { f: '#7a2f45', w: 0 }) + K.path('M296,330L524,330M296,362L524,362M296,394L524,394', { w: 2.5, o: .35 }) + K.rect(478, 340, 46, 108, { f: '#1d2c50', w: 5 }) +
    [0, 1, 2, 3, 4, 5, 6].map(function (i) { return K.circ(548 + i * 32, 392 - i % 2 * 9, 12, { f: K.SKIN[(i * 2 + 1) % 6], w: 3.5 }) + K.path('M' + (532 + i * 32) + ',' + (432) + 'C' + (532 + i * 32) + ',' + (398 - i % 2 * 9) + ' ' + (564 + i * 32) + ',' + (398 - i % 2 * 9) + ' ' + (564 + i * 32) + ',432Z', { f: [P.accent, P.green, P.accent2, P.violet, P.rose][i % 5], w: 3.5 }); }).join('') + K.path('M528,414L758,414', { w: 6 }) + K.path('M528,414L758,414', { w: 2.5, s: P.hi }) +
    K.path('M762,320L990,320L990,352C970,372 950,372 934,352C916,372 896,372 878,352C860,372 840,372 822,352C804,372 784,372 762,352Z', { f: P.accent, w: 4 }) + K.rect(790, 418, 176, 30, { f: P.wood, w: 4 }) + K.rect(290, YG, 700, 40, { f: DIRT, w: 5 }) + '<g class="rw"></g><g class="band"></g></g>' + K.path('M526,324L526,482M760,324L760,482M298,324L988,324', { w: 4 }));
  var host = s.root.querySelector('.rw'), bd = s.root.querySelector('.band'), wh = whale(s, { x: 0, y: YG + 6, sc: .3, w: 11 }); host.appendChild(wh.el);
  var XS = 298 + 88, ar = s.add(''), sp = s.add('');
  /* forces at each moment. The ground pushes back with 200 N while the whale rolls; on a still whale it only matches the motor (up to 200 N). */
  function back(m, v) { return v > 0 ? 200 : Math.min(m || 0, 200); }
  var CX = function (i) { return XP[i] + 92; }, HO = 15;
  function arrows(live, v) { ar.html([0, 1, 2].map(function (i) { var m = set[i], moving = live === i ? v : i === 0 ? (m > 200 ? 1 : 0) : 1, b = back(m, moving), c = CX(i); return K.rect(c + 2, YA - 15, 300 * N + 4, 30, { w: 3, dash: '7 7', f: live === i ? '#ffdf7888' : 'none', r: 4 }) + [100, 200, 300].map(function (n) { return K.line(c + n * N, YA + 15, c + n * N, YA + 22, { w: 3 }); }).join('') + (b ? K.arrow(c - 2, YA, c - 2 - b * N, YA, { c: BACK, w: 14 }) : '') + (m ? K.arrow(c + 2, YA, c + 2 + m * N, YA, { c: FWD, w: 14 }) : '') + K.circ(c, YA, 6, { f: P.ink, w: 0 }) + K.text(b ? 'push back' : '', XP[i] + 14, YA - 31, { size: 25, a: 'l' }) + K.text(m == null ? 'motor: ?' : 'motor: ' + m + ' N', XP[i] + PW / 2, YA + 50, { size: 26 }); }).join('')); }
  function speed(x, v) { sp.html(K.tag('speed ' + v.toFixed(1) + ' m/s', K.clamp(x - 52, 390, 890), 350, { size: 26, bg: P.hi, pad: 9 })); }
  function start() { wh.go(XS); speed(XS, 0); bd.innerHTML = ''; }
  function setF(i, n, q) { if (busy) return; set[i] = n; if (segs[i] && segs[i].v !== n / 100) segs[i].set(n / 100, true); hs[i] && hs[i].set({ x: CX(i) + HO + n * N, y: YA }); if (!q) { start(); arrows(); } }
  function part(x) { return x < 526 ? 0 : x < 760 ? 1 : 2; }
  /* mass 400 kg. Runs the real motion, about five times as fast as life. */
  function drive() { busy = true; hs.forEach(function (h) { h && h.hide(); }); var x = 0, v = 0, sec = 0, L = [[0, 0]], dt = .02, px = XS, i; for (i = 0; i < 1500; i++) { var p = part(px), m = set[p]; if (v <= 0 && m <= 200) { if (sec > 1) break; sec += dt; L.push([x, 0]); continue; } v = Math.max(0, v + (m - 200) / 400 * dt); x += v * dt; px = XS + x * UM; sec += dt; L.push([x, v]); if (px > 1100 || (v <= 0 && m <= 200)) break; }
    s.sfx.whistle(); var n = L.length - 1, T = Math.max(900, Math.min(2700, n * dt / 4.8 * 1000)); return s.tween(T, function (k) { var q = L[Math.round(k * n)], X = XS + q[0] * UM, pt = part(X); wh.go(X); speed(X, q[1]); arrows(pt, q[1]); if (pt >= 1 && set[1] === 300) bd.innerHTML = [0, 1, 2].map(function (j) { return bandsman(K.clamp(X - 130 - j * 36, 540, 2000), YG + 8 - Math.abs(Math.sin(k * 60 + j)) * 9, .22, j); }).join(''); }, 'lin').then(function () { busy = false; return s.wait(250); }); }
  function slip() { if (set[0] <= 200) return 4; if (set[1] === 300) return 0; if (set[1] < 200) return 3; if (set[2] === 200) return 1; if (set[2] === 300) return 2; return true; }
  start(); arrows();
  var nose = whale(s, { x: 800, y: 638, sc: .58, layer: 'act' }); nose.cake(1); var g = s.actor('Mr Gale', { x: 356, y: 712, sc: .58, mood: 'worried', pose: 'shrug', layer: 'fg' }); teaStain(g);
  return { tall: true, alt: 'A map of tonight\'s parade on the shed wall, in three parts. P, the shed: start from rest and get up to walking pace. Q, the crowd: one steady speed. R, the stage: slow down and stop. Each part has an empty slot for the motor arrow, pointing right, and an arrow to the left for the push back. Below the map stands the whale with a cupcake on its nose. Mr Gale has tea down his front.',
    enter: function () { nose.wob(); }, say: function () { s.wait(1500).then(function () { g.pose('point'); g.mood('calm'); g.look(700, 620); }); },
    task: function () { g.pose('behind'); g.to({ x: 318 }, 300);
      [0, 1, 2].forEach(function (i) { var h = hs[i] = s.add('<g class="hd_">' + K.circ(0, 0, 15, { f: P.white, w: 5 }) + K.path('M-5,0l10,0M2,-4l4,4l-4,4', { w: 4 }) + '</g>', 'ui'); h.set({ x: CX(i) + HO, y: YA }); s.drag(h, { x0: CX(i) + HO, x1: CX(i) + HO + 300 * N, y0: YA, y1: YA, key: 100 * N, label: 'Part ' + hz[i] + ': drag the motor arrow', hit: { x: -45, y: -45, w: 90, h: 90 }, move: function (x) { if (busy) return; var n = Math.round((x - CX(i) - HO) / (100 * N)) * 100; if (n !== set[i]) setF(i, n); else h.set({ x: CX(i) + HO + n * N, y: YA }); } }); }); },
    build: { label: 'Go', mount: function (w) { [0, 1, 2].forEach(function (i) { segs[i] = w.seg('Motor push in part ' + hz[i] + ' (N)', ['0', '100', '200', '300'], function (j) { setF(i, j * 100); }); }); },
      check: function () { if (busy) return null; if (window.SL_TEST && set[0] == null) { set = [300, 300, 200]; } if (set.some(function (m) { return m == null; })) { s.sfx.no(); ar.shake(); return null; } start(); return drive().then(function () { var r = slip(); if (r !== true) hs.forEach(function (h) { h && h.show(); }); return r; }); },
      solve: function () { busy = false; setF(0, 300); setF(1, 200); setF(2, 100); } },
    right: function () { hs.forEach(function (h) { h && h.hide(); }); g.mood('happy'); g.pose('up'); if (wh.x < 800) { wh.go(XS + 2 * UM + 3.441 * UM + 2 * UM); speed(wh.x, 0); arrows(2, 0); } } };
},

/* 5. wind, and the band */
function (s) {
  var F = paradeScene(s), N = 1.2, CX = 640, Y = 184, v = 1, dx = 0, fl = s.add('', 'fx'), tok = 0, fin = false;
  var wh = F.wh, t = s.actor('Tamsin', { x: 640, y: 712, sc: .74, pose: 'hold', mood: 'worried', layer: 'fg', cut: true }), o = s.actor('Otis', { x: 842, y: 712, sc: .84, pose: 'point', mood: 'shock', layer: 'fg', cut: true }), g = s.actor('Mr Gale', { x: 944, y: 712, sc: .62, pose: 'rest', mood: 'worried', layer: 'fg' });
  t.hold(remote(), { x: 4, y: -10, sc: .8 }); g.hold(tabletS(), { x: -50 }); F.band(); F.march([t, o, g]);
  function arr(b) { var right = CX + 150 * N, over = b != null && b > 128, L1 = b == null ? 84 : Math.min(b, 128) * N; fl.html(K.rect(292, 88, 696, 174, { f: P.paper, pr: 1, r: 8 }) + K.line(CX, 120, CX, 226, { w: 4, dash: '8 7' }) +
      K.arrow(CX - 2, Y, CX - 2 - 200 * N, Y, { c: BACK, w: 22, head: 36 }) + K.arrow(CX - 2 - 200 * N, Y, CX - 2 - 260 * N, Y, { c: P.blue, w: 22, head: 36 }) + K.arrow(CX + 2, Y, right, Y, { c: FWD, w: 22, head: 36 }) +
      (b == null ? K.path('M' + (right + 5) + ',' + (Y - 11) + 'l' + L1 + ',0M' + (right + 5) + ',' + (Y + 11) + 'l' + L1 + ',0', { w: 5, dash: '4 11' }) + K.path('M' + (right + 30) + ',' + Y + 'l22,0m-7,-6l7,6l-7,6', { w: 4 }) : b > 0 ? K.arrow(right, Y, right + L1, Y, { c: P.accent, w: 22, head: 36 }) + (over ? K.path('M' + (right + 52) + ',' + (Y - 24) + 'l-12,48M' + (right + 68) + ',' + (Y - 24) + 'l-12,48', { w: 5 }) : '') : '') +
      K.text('ground, 200 N', CX - 118, Y - 30, { size: 27 }) + K.text('wind,\n60 N', CX - 284, Y - 58, { size: 27, lh: 28 }) + K.text('motor, 150 N', CX + 96, Y - 30, { size: 27 }) + K.text('band,\n' + (b == null ? '?' : b) + ' N', CX + 266, Y - 58, { size: 27, lh: 28 }) +
      (fin ? K.path('M' + (CX - 4) + ',' + (Y + 26) + 'l0,12l-310,0l0,-12M' + (CX + 4) + ',' + (Y + 26) + 'l0,12l310,0l0,-12', { w: 5 }) + K.tag('260 N', CX - 158, Y + 46, { size: 28, bg: P.white }) + K.tag('260 N', CX + 158, Y + 46, { size: 28, bg: P.white }) : K.text('← backwards', CX - 158, Y + 54, { size: 26, weight: 700 }) + K.text('forwards →', CX + 158, Y + 54, { size: 26, weight: 700 }))); }
  arr(null); fl.hide();
  F.run(function () { return v; }, function () { return dx; }); F.wind(0);
  return { alt: 'Night. The whale rolls to the right past a cheering crowd at a steady speed. Flags blow towards its face. Three grown-ups from the band push it from behind. Tamsin walks beside it with the brake button. Arrows to the left: ground, 200 newtons, and wind, 60 newtons. Arrows to the right: motor, 150 newtons, and a dotted arrow for the band with no number.',
    enter: function () { s.sfx.wind(); s.wait(500).then(function () { F.wind(1); }); },
    say: function (j) { if (j === 0) { fl.show(300); F.wind(1); } else { o.pose('rest'); g.turn(-1); g.pose('shrug'); g.look(640, 200); } },
    task: function () { fl.show(); F.wind(1); o.pose('think'); o.mood('think'); g.turn(1); g.pose({ f: [.45, .2], b: [-.12, .9] }); o.to({ x: 850 }, 200); g.to({ x: 950 }, 200); },
    number: { say: function (val, ok) { if (ok || val < 0) return; var b = Math.round(val * 10) / 10, me = ++tok, d = b - 110, on = function (f) { return function (k) { if (me === tok) return f(k); }; }; arr(b); s.tween(1200, on(function (k) { v = Math.max(0, 1 + K.clamp(d / 110, -1, 1.6) * k); dx = K.clamp(d / 110, -1, 1) * 42 * k; }), 'lin').then(on(function () { if (d > 0) F.tired(); return s.wait(1000); })).then(on(function () { s.tween(500, on(function (k) { v = K.lerp(v, 1, k); dx = K.lerp(dx, 0, k); }), 'lin'); arr(null); })); } },
    right: function () { tok++; fin = true; arr(110); s.sfx.ok(); v = 1; dx = 0; o.mood('happy'); o.pose('up'); g.mood('happy'); g.pose({ f: [.45, .2], b: [-.34, -.94] }); } };
},

/* 6. PARKED, says the light */
function (s) {
  var F = paradeScene(s, { calm: 1 }); F.run(function () { return 1; }, function () { return 0; }); F.wind(0);
  var D = s.add('', 'fx'), lit = true; s.add(K.path('M330,300L440,520L600,300Z', { f: P.white, w: 0, o: .2 })); D.html(K.rect(296, 78, 330, 226, { f: P.ink, pr: 1, r: 16 }) + K.rect(312, 94, 298, 194, { f: '#dfeaf0', w: 4, r: 4 }) + '<g class="led"></g>' + K.g(whaleSVG({ w: 8 }), { x: 530, y: 262, sc: .4 }) + K.line(322, 264, 600, 264, { w: 4 }) + K.arrow(536, 226, 598, 226, { c: FWD, w: 14 }) + K.arrow(386, 226, 324, 226, { c: BACK, w: 14 }));
  function led(on) { D.q('.led').innerHTML = K.rect(330, 106, 262, 56, { f: on ? P.red : '#8a2c2a', w: 5, r: 8 }) + K.text('PARKED', 480, 147, { size: 36, font: 'sign', f: on ? P.white : '#e9b3a8' }) + K.circ(358, 134, 14, { f: on ? '#fff0b0' : '#5a1c1c', w: 4 }); } led(1);
  if (!s.RM) s.tick(function (t0) { var q = Math.floor(t0 * 2.2) % 2 === 0; if (q !== lit) { lit = q; led(q); } });
  var g = s.actor('Mr Gale', { x: 352, y: 712, sc: .8, pose: 'rest', mood: 'shock', layer: 'fg' }), t = s.actor('Tamsin', { x: 900, y: 712, sc: .8, pose: 'hold', mood: 'calm', layer: 'fg', cut: true }); t.hold(remote(), { x: 4, y: -10, sc: .8 }); F.march([g, t]); g.hold(tabletS(1), { x: 4 }); g.pose({ f: [.6, .1], b: [-.12, .9] }, 0);
  return { alt: 'The whale glides past the crowd at walking pace. Children wave ribbons from behind a rope. A red light flashes on the tablet: parked. Mr Gale stares at the light.',
    say: function () { g.look(400, 600); s.sfx.buzz(); s.wait(1500).then(function () { g.look(760, 480); g.mood('worried'); }); },
    task: function () { g.pose({ f: [.6, .1], b: [-.34, -.8] }); }, model: function () { g.mood('happy'); g.hop(1); t.pose('wave'); } };
},

/* 7. a lantern on a rope */
function (s) {
  s.bg('stage', stageBg()); var W = whale(s, { x: 770, y: 704, sc: .6, lights: 1 }), rope = s.add(''), ln = s.add(''), big = s.add('', 'fx'), A = 2;
  /* the winch: drum on a post at the left, rope over two pulleys */
  s.add(K.rect(340, 470, 24, 120, { f: P.wood2, pr: 1 }) + K.circ(352, 462, 34, { f: P.metal, pr: 1 }) + K.circ(352, 462, 13, { f: P.ink, w: 0 }) + K.path('M352,462l36,24l0,-16', { w: 9 }) + K.circ(640, 76, 15, { f: P.metal }) + K.circ(352, 76, 15, { f: P.metal }));
  rope.html(K.path('M337,458L337,76A15,15 0 0,1 352,61L640,61A15,15 0 0,1 655,76L655,104', { s: '#f2dca8', w: 7 }) + K.path('M337,458L337,76A15,15 0 0,1 352,61L640,61A15,15 0 0,1 655,76L655,104', { w: 2.5, o: .6, dash: '6 7' }));
  ln.html(meter(655, 104, 50) + K.g(lantern(1), { x: 655, y: 318 }));
  big.html(K.arrow(748, 372, 748, 372 - 50 * A, { c: FWD, w: 20 }) + K.arrow(748, 376, 748, 376 + 50 * A, { c: BACK, w: 20 }) + K.circ(748, 374, 7, { f: P.ink, w: 0 }) + K.path('M712,374L740,374', { w: 4, dash: '7 7', s: P.white }) + K.tag('pull of\nthe rope,\n50 N', 868, 286, { size: 28 }) + K.tag('weight of\nthe lantern,\n50 N', 868, 414, { size: 28 }) + K.tag("the lantern's weight stays 50 N", 684, 526, { size: 27, bg: P.hi }));
  var t = s.actor('Tamsin', { x: 424, y: 702, sc: .84, dir: -1, mood: 'calm', layer: 'fg' }), o = s.actor('Otis', { x: 944, y: 704, sc: .9, dir: -1, pose: 'pointup', mood: 'think', layer: 'fg' }); t.at(390, 478, 'f', 1);
  /* four clips, in slow motion. Speeds up to 1.5 m/s in 0.5 s are true to the arrows: 50 N weighs 5.1 kg, and 3 m/s each second needs 15 N more or less. 120 units = 1 m. */
  var CL = s.add('', 'fx'), C = [{ a: -3, v: 0, y: 30 }, { a: 0, v: -1, y: 38 }, { a: 3, v: 0, y: -12 }, { a: 0, v: 1, y: -22 }], XS = [296, 470, 644, 818], guess = {}, over = false, clock = 0, on = false; CL.hide();
  function buildClips() { CL.html(K.rect(282, 66, 716, 470, { f: P.ink, pr: 1, r: 12 }) + C.map(function (c, i) { var x = XS[i], m = x + 83; return '<clipPath id="cl' + i + '"><rect x="' + x + '" y="80" width="166" height="362"/></clipPath>' + K.rect(x, 80, 166, 442, { f: '#2a3f74', w: 4, r: 4 }) + '<g clip-path="url(#cl' + i + ')">' + K.rect(x, 330, 166, 112, { f: '#223363', w: 0 }) + '<g class="mv"></g></g><g class="ar"></g>' + K.rect(x, 442, 166, 80, { f: P.paper, w: 4 }) + '<g class="rd"></g>' + K.circ(x + 24, 104, 20, { f: P.hi, w: 4 }) + K.text('ABCD'[i], x + 24, 114, { size: 27, font: 'sign' }); }).join('') + K.tag('slow motion', 640, 544, { size: 27 })); }
  function forces(c) { return 50 * (1 - c.a / 9.8); }
  function frame(tt) { var q = CL.qa('.mv'), rd = CL.qa('.rd'); C.forEach(function (c, i) { var m = XS[i] + 83 - 20, y = 262 + c.y + (c.v * tt + c.a * tt * tt / 2) * 120, sp = Math.abs(c.v + c.a * tt), up = c.a < 0 || c.v < 0; q[i].innerHTML = K.path('M' + m + ',60L' + m + ',' + (y - 118), { s: '#f2dca8', w: 6 }) + K.g((over ? meterSmall(forces(c)) : K.path('M-26,-118C-30,-96 -34,-66 -30,-44C-16,-36 16,-36 30,-44C34,-66 30,-96 26,-118C12,-124 -12,-124 -26,-118Z', { f: P.violet, w: 4 }) + K.path('M-12,-112L-14,-48M8,-114L10,-46', { w: 3, o: .5 }) + K.text('?', 0, -68, { size: 30, f: P.white, font: 'sign' })) + K.g(lantern(1), { x: 0, y: -40, sc: .56 }), { x: m, y: y });
      rd[i].innerHTML = K.text((up ? '↑ ' : '↓ ') + sp.toFixed(1) + ' m/s', XS[i] + 83, 474, { size: 29 }) + K.text(guess[i] == null ? '' : ['< 50 N', '50 N', '> 50 N'][guess[i]], XS[i] + 83, 508, { size: 27, f: '#b0322a' }); }); }
  function showArrows() { CL.qa('.ar').forEach(function (e, i) { var f = forces(C[i]), x = XS[i] + 132, y = 250; e.innerHTML = K.arrow(x, y - 2, x, y - 2 - f * 1.7, { c: FWD, w: 15 }) + K.arrow(x, y + 2, x, y + 2 + 50 * 1.7, { c: BACK, w: 15 }) + K.circ(x, y, 5, { f: P.ink, w: 0 }) + K.text('rope', x, y - f * 1.7 - 12, { size: 25, f: P.white }) + K.text('weight', x - 20, y + 50 * 1.7 + 27, { size: 25, f: P.white }); }); }
  s.tick(function (t0, dt) { if (!on) return; clock += Math.min(dt, .05); var k = (clock % 2.7) / 2; frame(Math.min(1, k) * .5); });
  return { tall: true, alt: 'The whale is parked by the stage. A lantern hangs still on a rope from a winch, and Tamsin has her hand on the winch. Nobody stands below. A newtonmeter between the rope and the lantern reads 50 newtons on a scale from 0 to 100. Two arrows have the same length. Up: pull of the rope, 50 newtons. Down: weight of the lantern, 50 newtons. A label says the lantern\'s weight stays 50 newtons.',
    say: function () { o.look(655, 300); t.look(655, 300); },
    task: function () { big.hide(); ln.hide(); rope.hide(); buildClips(); CL.cx = CL.cy = 0; CL.show(); on = true; frame(0); t.to({ x: 316, y: 744, sc: .7 }, 200); t.pose('rest'); t.turn(1); o.to({ x: 950, y: 738, sc: .72 }, 200); o.pose('think'); },
    sort: { keep: true, iconBox: '-50 -50 100 100', icons: ['A', 'B', 'C', 'D'].map(function (l) { return K.circ(0, 0, 40, { f: P.hi, w: 7 }) + K.text(l, 0, 20, { size: 56, font: 'sign' }); }), place: function (i, b) { if (b == null) delete guess[i]; else guess[i] = b; frame(0); } },
    right: function () { over = true; frame(.25); showArrows(); o.mood('happy'); o.pose('up'); t.mood('happy'); } };
},

/* 8. look at the whale first */
function (s) {
  s.bg('stage8', stageBg()); var W = whale(s, { x: 770, y: 640, sc: .92, lights: 1 });
  s.add(K.path('M655,76L655,120', { w: 11 }) + K.path('M655,76L655,120', { s: '#f2dca8', w: 6 }) + K.pool(655, 196, 70, P.hi, .3) + K.g(lantern(1), { x: 655, y: 120 }), 'mid');
  [[196, 0], [1066, 1], [1160, 2]].forEach(function (q) { s.add(bandsman(q[0], 640, .8, q[1], true), 'mid'); });
  var g = s.actor('Mr Gale', { x: 356, y: 706, sc: .78, mood: 'think', pose: 'rest', layer: 'fg' }), t = s.actor('Tamsin', { x: 908, y: 706, sc: .86, dir: -1, mood: 'calm', pose: 'hips', layer: 'fg' });
  g.hold(tabletS(2), { hand: 'b' }); g.pose({ f: [.68, .12], b: [-.5, .62] }, 0); g.hold(cupcake(0, 0, 1.25, 0), { y: -16, x: 4 }); g.look(640, 560);
  function note(x, y, i) { var n = s.add(K.path('M0,0L0,-34L20,-28', { w: 6, s: P.hi }) + K.ell(-7, 1, 9, 7, { f: P.hi, w: 0 }), 'fx'); s.tween(1900, function (k) { n.set({ x: x + Math.sin(k * 8 + i) * 16, y: y - 150 * k, op: 1 - k * k }); }, 'lin').then(function () { n.del(); }); }
  return { alt: 'A big lantern glows over the whale, which stands still by the stage. The band plays. Mr Gale stands to one side with a cupcake in his hand. He looks hard at the whale before he looks at the tablet.',
    enter: function () { for (var i = 0; i < 9; i++) (function (i) { s.wait(300 + i * 420).then(function () { note([300, 980, 1060][i % 3] + 10, 420, i); }); })(i); s.sfx.win(); },
    say: function (j) { if (j === 0) { s.wait(1500).then(function () { g.look(300, 620); g.mood('happy'); }); } else { g.look(908, 500); t.mood('happy'); t.pose('wave'); g.pose({ f: [.8, -.02], b: [-.5, .62] }); } },
    do: function (done) { t.pose('hips'); var q = g.handXY('f'); s.tap({ x: q[0] + 4, y: q[1] - 30, r: 50 }, 'The cupcake', function () { g.pose({ f: [.22, -.4], b: [-.5, .62] }, 300).then(function () { s.sfx.pop(); g.hold(cupcake(0, 0, 1.25, 0, true), { y: -16, x: 4 }); g.mood('happy'); g.hop(1); s.confetti(640, 420, 26); return s.burst(500, 380, 'Yum!'); }).then(done); }); } };
}
] } });

/* ================= CHAPTER 2: shared pieces ================= */
var FWD = '#f5b22e', BACK = '#8a5cb8';
var STALLH = { h: 'adult', skin: 4, hair: 'bob', hc: '#2a1a16', top: 'apron', tc: '#e58aa0', ac: '#fff8e8', legs: '#3f5a73', boots: '#3a2a2a', stubble: false, voice: 1.1 };
function dirt(o) { var d = o.time === 'day', s = L.fair({ time: o.time, t1: o.t1 || 1130, t2: -400, wx: 150 }); return s + K.tent(430, 540, 170, 190, { a: P.green }) + K.path('M-40,530C300,522 800,538 1320,530L1320,760L-40,760Z', { f: d ? '#d8ab6c' : '#8a6a5a', pr: 1 }) + K.fade(-40, 536, 1360, 46, { dir: 'down', o: .18 }) + [90, 260, 470, 690, 860, 1060, 1200].map(function (x, i) { return K.path('M' + x + ',' + (632 + i % 3 * 28) + 'q16,-8 32,0', { w: 3.5, o: .35 }) + K.circ(x + 74, 612 + i % 4 * 24, 4, { f: P.ink, w: 0, o: .3 }); }).join(''); }
/* The whale: paper skin over a frame, on a cart with a motor. Nose at x = 0, wheels on y = 0, faces right, about 330 long and 220 tall. */
var WH = 'M0,-118C-2,-176 -62,-206 -132,-202C-196,-198 -226,-160 -262,-150C-282,-146 -294,-156 -300,-170C-318,-170 -338,-186 -342,-212C-322,-214 -304,-208 -292,-194C-288,-214 -268,-230 -242,-228C-246,-204 -258,-186 -272,-174C-262,-170 -250,-172 -240,-178M-262,-150C-250,-96 -204,-56 -128,-54C-54,-54 2,-66 0,-118Z';
var WB = 'M0,-118C-2,-176 -62,-206 -132,-202C-196,-198 -226,-160 -262,-150C-250,-96 -204,-56 -128,-54C-54,-54 2,-66 0,-118Z', WT = 'M-236,-168C-262,-144 -290,-150 -300,-170C-318,-170 -338,-186 -342,-212C-322,-214 -304,-208 -292,-194C-288,-214 -268,-230 -242,-228C-246,-204 -258,-186 -272,-174C-262,-170 -250,-172 -240,-178Z';
var BEL = 'M0,-112C-20,-92 -70,-84 -128,-88C-180,-92 -226,-106 -252,-130C-236,-84 -196,-56 -128,-54C-54,-54 0,-66 0,-112Z';
function whaleSVG(o) { o = o || {}; var w = o.w || 5, s = '', i, c = '#4f9fca', wl = function (x) { return '<g transform="translate(' + x + ',-24)"><g class="wh">' + K.circ(0, 0, 24, { f: P.wood, w: w }) + K.path('M0,-24L0,24M-24,0L24,0M-17,-17L17,17M-17,17L17,-17', { w: w * .6 }) + K.circ(0, 0, 7, { f: P.hi, w: w * .7 }) + '</g></g>'; };
  s += K.path(WT, { f: c, w: w }) + K.rect(-236, -60, 206, 18, { f: P.wood2, w: w }) + K.rect(-164, -44, 60, 30, { f: P.metal, w: w * .8, r: 4 }) + K.path('M-146,-37l-7,9l10,0l-6,9', { w: w * .7, s: P.accent }) + K.path('M-104,-30L-84,-26', { w: w }) + wl(-204) + wl(-62);
  s += K.path(WB, { f: c, w: w }) + K.path(BEL, { f: P.paper, w: w * .7 }) + K.path('M-20,-94L-28,-64M-52,-87L-58,-57M-88,-85L-92,-55M-126,-87L-128,-55M-164,-91L-162,-58M-200,-100L-192,-68', { w: w * .5, o: .6 });
  /* sheets of paper, with glue seams and a bit of old newspaper */
  s += K.path('M-112,-201L-106,-150L-166,-144L-176,-190M-106,-150L-58,-146L-50,-180M-166,-144L-210,-134', { w: w * .5, dash: w * 1.6 + ' ' + w * 1.4, o: .75 }) + K.path('M-164,-142L-118,-148L-114,-112L-158,-108Z', { f: '#efe9da', w: w * .6 }) + K.path('M-156,-136l32,-4M-155,-129l33,-4M-154,-122l20,-2', { w: w * .45, o: .6 }) + K.path('M-216,-150L-190,-162L-178,-132L-204,-124Z', { f: '#8cc6df', w: w * .6 }) + K.shade('M-132,-202C-196,-198 -226,-160 -262,-150C-258,-138 -254,-134 -252,-130C-226,-106 -204,-98 -186,-94C-206,-130 -180,-180 -132,-202Z', 1);
  s += K.path('M-112,-96C-118,-76 -142,-62 -160,-64C-158,-82 -146,-98 -132,-102Z', { f: '#3d86b0', w: w * .8 }) + K.path('M-2,-116C-26,-98 -62,-98 -80,-112C-84,-116 -84,-120 -82,-124', { w: w }) + K.circ(-62, -138, 15, { f: P.white, w: w * .8 }) + K.circ(-57, -138, 7, { f: P.ink, w: 0 }) + K.path('M-80,-164C-72,-174 -56,-175 -47,-167', { w: w * .9 });
  s += K.path('M-118,-200L-118,-222C-118,-238 -138,-240 -142,-228M-118,-222C-118,-242 -96,-244 -92,-230', { w: w * 1.7 }) + K.path('M-118,-200L-118,-222C-118,-238 -138,-240 -142,-228M-118,-222C-118,-242 -96,-244 -92,-230', { w: w * .8, s: P.glass });
  if (o.lights) for (i = 0; i < 9; i++) s += K.circ(-22 - i * 27, [-172, -190, -199, -202, -202, -196, -182, -166, -155][i] - 2, 6.5, { f: [P.hi, P.accent, P.paper][i % 3], w: w * .5, cls: 'blk b' + i % 4 });
  return s; }
function whale(s, o) { var n = s.add(whaleSVG({ w: o.w || Math.max(5, 4 / o.sc), lights: o.lights }) + '<g class="ck"></g>', o.layer || 'mid'), a = 0; n.go = function (x, y) { a += (x - n.x) / (24 * o.sc) * 57.3; n.set({ x: x, y: y == null ? n.y : y }); n.qa('.wh').forEach(function (e) { e.setAttribute('transform', 'rotate(' + a.toFixed(1) + ')'); }); return n; }; n.cake = function (k) { n.q('.ck').innerHTML = k ? cupcake(-16, -158, 1.05, 1) : ''; return n; }; n.wob = function () { var c = n.q('.ck'); return s.tween(1700, function (k) { c.setAttribute('transform', 'rotate(' + (Math.sin(k * 22) * 13 * (1 - k)).toFixed(1) + ' -16 -158)'); }, 'lin'); }; n.set({ x: o.x, y: o.y, sc: o.sc }); return n; }
function cupcake(x, y, s, i, bite) { var c = ['#f0979a', P.hi, '#fff8e8', '#9fd6c4', '#c7a3dd'][(i || 0) % 5]; return K.g(K.path('M-15,-2L-11,20L11,20L15,-2Z', { f: P.accent2, w: 4 }) + K.path('M-5,1L-4,18M5,1L4,18', { w: 2.5 }) + K.path(bite ? 'M-18,0C-22,-14 -10,-18 -6,-24C-2,-20 0,-16 4,-16C4,-10 10,-10 10,-4C14,-4 16,-2 18,0Z' : 'M-18,0C-22,-14 -10,-16 -8,-24C-4,-34 6,-34 8,-24C10,-16 22,-14 18,0Z', { f: c, w: 4 }) + (bite ? '' : K.circ(1, -33, 5, { f: P.accent, w: 3 })), { x: x, y: y, sc: s || 1 }); }
/* a pyramid of cupcakes on 0,0 with n rows */
function cakePile(n) { var s = '', r, i; for (r = 0; r < n; r++) for (i = 0; i < n - r; i++) s += cupcake((i - (n - r - 1) / 2) * 27, -13 - r * 24, .66, i * 2 + r * 3); return s; }
function stallTable(x, y, s) { return K.g(K.rect(-112, -74, 224, 12, { f: P.wood, pr: 1 }) + K.path('M-106,-62L-106,-6C-88,2 -72,2 -53,-6C-36,2 -18,2 0,-6C18,2 36,2 53,-6C72,2 88,2 106,-6L106,-62Z', { f: P.rose, pr: 1 }) + K.path('M-53,-62L-53,-8M0,-62L0,-8M53,-62L53,-8', { w: 3, o: .5 }) + K.shade('M40,-62L106,-62L106,-6C88,2 72,2 53,-6C48,-4 44,-2 40,-2Z', 2), { x: x, y: y, sc: s }); }
function stall(x, y, s) { var i, q = K.path('M-118,0L-118,-300M118,0L118,-300', { w: 13 }) + K.path('M-118,0L-118,-300M118,0L118,-300', { w: 5, s: P.paper }) + K.g(stallTable(0, 0, 1) + K.g(cakePile(8), { x: 0, y: -74 }), {}); for (i = 0; i < 6; i++) q += K.path('M' + (-138 + i * 46) + ',-300L' + (-126 + i * 42) + ',-352L' + (-84 + i * 42) + ',-352L' + (-92 + i * 46) + ',-300a23,20 0 0,1 -46,0Z', { f: i % 2 ? P.paper : P.rose, w: 5 }); return K.g(q, { x: x, y: y, sc: s }); }
function teacup() { return K.path('M-20,-22L-15,2C-13,8 13,8 15,2L20,-22Z', { f: P.white, w: 4.5 }) + K.path('M19,-16C34,-18 32,0 16,-1', { w: 4.5 }) + K.ell(0, -22, 20, 5, { f: '#a8632f', w: 4 }) + K.path('M-6,-32C-12,-42 0,-46 -6,-56M8,-32C2,-42 14,-46 8,-56', { s: P.white, w: 4 }); }
function teaStain(g) { var b = g.p.bd; b.insertAdjacentHTML('beforeend', K.path('M-14,-62C-26,-50 -20,-40 -24,-26C-22,-14 -14,-18 -12,-8C-8,2 0,-4 2,-14C10,-8 14,-20 10,-30C20,-40 12,-58 2,-60C-4,-66 -10,-66 -14,-62Z', { f: '#a8632f', w: 3, o: .85 })); }
/* a small tablet to hold. k: 1 red light, 2 calm */
function tabletS(k) { return K.rect(-8, -54, 66, 50, { f: P.ink, w: 4, r: 6 }) + K.rect(-1, -47, 52, 36, { f: k === 1 ? P.red : '#cfe6ee', w: 2.5 }) + (k === 1 ? K.circ(25, -29, 8, { f: P.hi, w: 3 }) : K.g(whaleSVG({ w: 14 }), { x: 44, y: -16, sc: .11 })); }
function remote() { return K.rect(-14, -32, 32, 46, { f: '#3a3f55', w: 4.5, r: 6 }) + K.circ(2, -18, 11, { f: P.red, w: 4 }) + K.path('M-6,4L10,4', { w: 4, s: P.hi }); }
/* big tablet: screen x 430-986, y 84-530 */
function tabletBig(s, o) { s.add(K.rect(414, 66, 590, 468, { f: P.ink, pr: 1, r: 22 }) + K.rect(432, 84, 554, 432 , { f: '#e6f0f2', w: 4, r: 6 }) + K.rect(432, 84, 554, 56, { f: P.green, w: 4, r: 6 }) + K.text(o.sign, 709, 123, { size: 31, f: P.white })); return { add: function (q) { return s.add(q); } }; }
function bandsman(x, y, sc, i, play) { var c = [P.accent, P.blue, P.green][i % 3], L1 = { skin: [0, 3, 5][i % 3], hair: 'short', hc: ['#a85a2c', '#2a1a16', '#141010'][i % 3], top: 'flight', tc: c, h: 'adult', hat: 'peaked', hatc: c }; return K.g(K.limb([[-13, -104], [-12, -50], [-14, -18]], 20, '#2f2547')[0] + K.limb([[13, -104], [16, -50], [14, -18]], 20, '#2f2547')[0] + K.path('M-28,0L-28,-18L-4,-18L2,0ZM2,0L2,-18L24,-18L32,0Z', { f: '#1f1420', w: 5 }) + K.g(K.personSVG(L1).body, { y: -104 }) + K.path('M-22,-180L22,-120M22,-180L-22,-120', { s: P.hi, w: 5 }) + K.g(K.personSVG(L1).head, { y: -236 }) + (play ? K.limb([[30, -176], [52, -150], [44, -198]], 18, c)[0] + K.path('M34,-212L86,-222L110,-246L112,-190L86,-210L36,-202Z', { f: P.accent2, w: 5 }) + K.circ(46, -200, 11, { f: K.SKIN[L1.skin], w: 5 }) : ''), { x: x, y: y, sc: sc }); }
/* the night parade. The view follows the whale, so the crowd slides by: steady slide = steady speed. */
function paradeScene(s, o) {
  o = o || {}; quiet(s); s.bg('parade', L.sky('night', { moon: false }) + K.hills(420, 50, 2, '#31497a') + K.wheel(150, 300, 130) + K.tent(1140, 470, 230, 250) + K.rect(-40, 440, 1360, 300, { f: '#2f5a50', w: 0 }) + K.bulbs(-30, 48, 660, 56, 14, 26) + K.bulbs(660, 56, 1320, 40, 14, 26) + K.path('M-40,506L1320,506L1320,760L-40,760Z', { f: '#9a7660', pr: 1 }) + K.fade(-40, 510, 1360, 46, { dir: 'down', o: .2 }));
  var PER = 480, crowd = s.add(''), fl = s.add(''), marks = s.add(''), drums = o.calm ? null : s.add(K.drum(300, 622, .5, { f: P.accent }) + K.g(K.circ(0, -34, 34, { f: P.paper, pr: 1 }) + K.circ(0, -34, 34, { s: P.accent, w: 9 }) + K.circ(0, -34, 40, { w: 4 }), { x: 372, y: 626 })), q = '', j, i, r = K.rnd(8);
  for (j = -1; j < 4; j++) for (i = 0; i < 8; i++) { var x = j * PER + i * 60 + 18, k = (i * 5 + 3) % 6, kid = i % 3 !== 1, y = kid ? 470 : 452, c = [P.accent, P.green, P.accent2, P.violet, P.rose, P.blue, '#e8e0c8', '#3fa0a0'][i]; q += K.g(K.path('M-24,50C-24,8 -14,0 0,0C14,0 24,8 24,50Z', { f: c, w: 4.5 }) + K.circ(0, -18, 20, { f: K.SKIN[k], w: 4.5 }) + K.path('M-20,-22C-20,-46 20,-46 20,-22C8,-32 -8,-32 -20,-22Z', { f: ['#2a1a16', '#a9522a', '#d9b25a', '#141010'][i % 4], w: 4 }) + K.circ(-7, -17, 2.6, { f: P.ink, w: 0 }) + K.circ(7, -17, 2.6, { f: P.ink, w: 0 }) + K.path('M-6,-9q6,7 12,0', { w: 3 }) + (kid ? K.limb([[16, 10], [30, -4], [26, -30]], 10, c)[0] + K.circ(26, -32, 7, { f: K.SKIN[k], w: 4 }) + '<g class="bob" style="animation-delay:-' + (i * .4) + 's">' + K.path('M26,-34C36,-62 52,-46 50,-66C48,-84 66,-84 64,-98', { w: 9 }) + K.path('M26,-34C36,-62 52,-46 50,-66C48,-84 66,-84 64,-98', { w: 4.5, s: [P.hi, P.rose, '#9fd6c4'][i % 3] }) + '</g>' : ''), { x: x, y: y }); }
  for (j = -1; j < 4; j++) q += K.path('M' + (j * PER) + ',490q60,14 120,0t120,0t120,0t120,0', { w: 9 }) + K.path('M' + (j * PER) + ',490q60,14 120,0t120,0t120,0t120,0', { w: 4, s: P.hi }) + [0, 240].map(function (d) { return K.path('M' + (j * PER + d) + ',516L' + (j * PER + d) + ',476', { w: 11 }) + K.path('M' + (j * PER + d) + ',514L' + (j * PER + d) + ',478', { w: 5, s: P.paper }); }).join('');
  crowd.html(q); q = ''; for (j = -1; j < 4; j++) for (i = 0; i < 5; i++) q += K.path('M' + (j * PER + i * 96 + r() * 40) + ',' + (560 + i * 61 % 140) + 'q16,-8 32,0', { w: 3.5, o: .4 }); marks.html(q);
  var wh = whale(s, { x: 800, y: 622, sc: .84, lights: 1, layer: 'act' }), ps = [], st = null, off = 0, windK = 0, windT = 0, tr = 0;
  if (!o.calm) { var bar = s.add(K.path('M-200,-52L-262,-100L-512,-100', { w: 15 }) + K.path('M-200,-52L-262,-100L-512,-100', { w: 6, s: P.wood }), 'act'); bar.set({ x: 800, y: 622, sc: .84 }); wh.bar = bar; }
  var api = { wh: wh, band: function () { [[408, 616, 0], [352, 634, 1], [300, 616, 2]].forEach(function (b, n) { var c = [P.accent, P.blue, P.green][n], a = s.actor('Band' + n, { x: b[0], y: b[1], sc: .7, rot: 8, mood: n === 1 ? 'cross' : 'calm', cut: true, look: { h: 'adult', skin: [0, 3, 5][n], hair: n === 1 ? 'bun' : 'short', hc: ['#a85a2c', '#2a1a16', '#141010'][n], top: 'flight', tc: c, hat: 'peaked', hatc: c, stubble: false } }); a.bx = b[0]; a.at(b[0] + 66, 538, 'f', 0); a.at(b[0] + 50, 538, 'b', 0); ps.push(a); }); },
    wind: function (k) { windK = k; if (st) st.del(); st = null; if (k) { st = s.add('', 'act'); } },
    march: function (l) { if (!s.RM) s.tick(function () { l.forEach(function (a) { a.walking = true; }); }); },
    tired: function () { ps.forEach(function (a) { a.mood('tired'); }); },
    run: function (vf, df) { ps.length && 0; s.tick(function (t0, dt) { dt = Math.min(dt, .05); var v = vf(), d = df(), step = 62 * v * dt; off += step; crowd.set({ x: -(off % PER) }); marks.set({ x: -(off % PER) }); if (drums) drums.set({ x: -Math.min(off, 800) }); wh.set({ x: 800 + d }); tr += step; wh.qa('.wh').forEach(function (e) { e.setAttribute('transform', 'rotate(' + (tr / 20 * 57.3).toFixed(1) + ')'); }); if (wh.bar) wh.bar.set({ x: 800 + d }); ps.forEach(function (a) { a.x = a.bx + d; a.walking = v > .05; if (v > .05) a.ph += dt * 11 * (v - 1) * .8; }); windT += dt; flags(); }); flags(); } };
  function flags() { var q = '', n, x; for (n = -1; n < 4; n++) { x = n * PER + 130 - (off % PER); if (x < -60 || x > 1340) continue; var a = s.RM ? 0 : Math.sin(windT * 9 + n) * 7, w = windK; q += K.path('M' + x + ',506L' + x + ',290', { w: 10 }) + K.path('M' + x + ',504L' + x + ',292', { w: 4, s: P.paper }) + (w ? K.path('M' + x + ',294C' + (x - 30) + ',' + (286 + a) + ' ' + (x - 56) + ',' + (306 - a) + ' ' + (x - 92) + ',' + (296 + a) + 'L' + (x - 92) + ',' + (336 + a) + 'C' + (x - 56) + ',' + (346 - a) + ' ' + (x - 30) + ',' + (326 + a) + ' ' + x + ',334Z', { f: [P.accent, P.hi, P.green][(n + 9) % 3], w: 5 }) : K.path('M' + x + ',294C' + (x + 12) + ',310 ' + (x + 18) + ',340 ' + (x + 8) + ',376L' + (x - 8) + ',376C' + (x - 2) + ',350 ' + (x - 4) + ',320 ' + x + ',294Z', { f: [P.accent, P.hi, P.green][(n + 9) % 3], w: 5 })); } fl.html(q); if (st) { var z = ''; for (n = 0; n < 4; n++) { x = 1010 - ((windT * 260 + n * 74) % 230); z += K.path('M' + x + ',' + (424 + n * 36) + 'q-16,-9 -32,0t-32,0', { s: P.white, w: 5, o: .85 }); } st.html(z); } }
  return api;
}
/* many feet, no footstep noise */
function quiet(s) { var f = s.sfx.step; s.sfx.step = function () {}; s.clean.push(function () { s.sfx.step = f; }); }
/* the stage at night */
function stageBg() { return L.sky('night', { moon: false }) + K.hills(440, 50, 2, '#31497a') + K.tent(1150, 560, 260, 300) + K.tent(90, 560, 200, 230, { a: P.blue }) + K.rect(-40, 540, 1360, 220, { f: '#9a7660', w: 5 }) + K.fade(-40, 544, 1360, 50, { dir: 'down', o: .2 }) + K.rect(286, 52, 708, 22, { f: P.wood, pr: 1 }) + K.path('M300,74L300,566M980,74L980,566', { w: 24 }) + K.path('M300,74L300,566M980,74L980,566', { w: 14, s: P.wood }) + K.rect(312, 500, 656, 62, { f: P.wood2, pr: 1 }) + K.path('M312,500L968,500', { w: 9 }) + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return K.line(400 + i * 82, 506, 400 + i * 82, 560, { w: 3, o: .5 }); }).join('') + K.bulbs(300, 92, 980, 92, 14, 16); }
function lantern(on) { /* hangs from 0,0; 124 tall */ return K.path('M0,0L0,16', { w: 6 }) + K.circ(0, 4, 7, { w: 5 }) + K.path('M-26,16L26,16L34,30L-34,30Z', { f: P.accent, w: 5 }) + K.path('M-34,30C-60,54 -60,86 -34,108L34,108C60,86 60,54 34,30Z', { f: on ? P.hi : P.paper, w: 5 }) + K.path('M-14,30C-26,56 -26,84 -14,108M14,30C26,56 26,84 14,108', { w: 3.5, o: .6 }) + K.path('M-30,108L30,108L24,120L-24,120Z', { f: P.accent, w: 5 }) + K.circ(0, 68, 13, { f: '#fff6c8', w: 0 }); }
/* spring newtonmeter: top hook at x,y; 0 to 100 N, pointer moves down as the pull grows. Ends at y + 214. */
function meter(x, y, v) { var q = K.circ(0, 8, 8, { w: 6 }) + K.rect(-30, 16, 60, 172, { f: P.white, pr: 1, r: 8 }) + K.path('M0,188L0,214', { w: 6 }), i; for (i = 0; i <= 10; i++) q += K.line(-30, 34 + i * 13, i % 5 ? -18 : -10, 34 + i * 13, { w: i % 5 ? 2.5 : 4, cap: 'butt' }); q += [0, 50, 100].map(function (n) { return K.text(n, -40, 43 + n * 1.3, { size: 26, a: 'r', f: P.white }); }).join('') + K.text('N', 14, 180, { size: 26 }); var py = 34 + v * 1.3; return K.g(q + K.path('M-22,' + py + 'L24,' + py, { s: P.red, w: 7 }) + K.path('M-26,' + py + 'l14,-8l0,16z', { f: P.red, w: 0 }), { x: x, y: y }); }
function meterSmall(v) { var py = -106 + v * .5, i, q = K.rect(-17, -118, 34, 74, { f: P.white, w: 4, r: 5 }); for (i = 0; i <= 4; i++) q += K.line(-17, -106 + i * 12.5, -8, -106 + i * 12.5, { w: 2.5, cap: 'butt' }); return q + K.path('M-13,' + py + 'L13,' + py, { s: P.red, w: 6 }); }
})();
