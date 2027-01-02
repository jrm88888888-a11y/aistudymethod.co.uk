/* B2: The tub that stayed full, and three alarms at midnight */
(function () {
var K = window.K, P = K.P, L = K.place;

/* =============== CHAPTER 1 =============== */
SL.scenes('B2', { 1: { beats: [

/* 1. the yard: the willow in its tub, the crane */
function (s) {
  yard(s); var Y = tubSet(s, 0);
  var d = s.actor('Dr Sorrel', { x: 618, y: 664, pose: 'point', mood: 'happy' }), m = s.actor('Mote', { x: 540, y: 300, sc: .62 });
  return { alt: 'Morning in a green valley. A wooden field station and a glasshouse stand by a river, with woods behind. A tall leafy willow grows in a wide tub with a tin lid. A small crane holds the tree.',
    enter: function () { m.fly(540, 300, 300); },
    say: function () { d.look(790, 300); },
    do: function (done) { d.pose('rest'); s.tap({ x: 890, y: 96, w: 110, h: 470 }, 'The crane', function () { s.sfx.clank(); d.pose('up'); d.mood('shock'); m.fly(590, 250, 500);
      Y.open(500).then(function () { s.sfx.thud(); s.quake(5, 500); for (var i = 0; i < 12; i++) crumb(s, 730 + i * 10, 560, i * 70); return Y.lift(1300); }).then(function () { d.mood('happy'); return s.wait(800); }).then(done); }); } };
},

/* 2. the dried soil on the scales, and the board */
function (s) {
  yard(s, 1); tubSet(s, 1);
  s.add(massBoard(290, 78)); s.add(K.table(436, 540, 250, 116));
  var BL = s.add(K.balance(560, 540, 1.16, { read: '89.9 kg', rid: 'hp' }));
  var H = s.add(heap()), gh = s.add(K.path(HEAP, { w: 4, dash: '11 9', f: '#ffffff55' })), tg = s.add('', 'fx'), sum = s.add(K.tag('90.0 − 89.9 = 0.1 kg', 494, 282, { size: 30, bg: P.hi }), 'fx'); H.pivot(560, 464); gh.hide(); sum.hide();
  var j = s.actor('Jonah', { x: 372, y: 652, mood: 'cross' }), m = s.actor('Mote', { x: 318, y: 346, sc: .5 });
  j.hold(pencil(), { rot: -24, x: 6 }); j.at(440, 470, 'f', 1);
  function rd(t) { BL.q('#hp').textContent = t; }
  function ghost(t) { tg.html(K.tag(t, 560, 306, { size: 27, bg: P.white })); tg.show(); gh.show(); s.sfx.whoosh(); rd('30.0 kg'); return H.to({ sc: Math.cbrt(30 / 90) }, 520).then(function () { return s.wait(1300); }).then(function () { s.sfx.thud(); rd('89.9 kg'); return H.to({ sc: 1 }, 380, 'back'); }).then(function () { gh.hide(); tg.hide(); }); }
  return { alt: 'The willow hangs from the crane with bare roots. A big heap of dried soil sits on the scales. The tin lid, full of small holes, leans on the empty tub. A board lists the dry soil and the tree, five years ago and now.',
    say: function (q) { if (q === 0) { j.mood('shock'); j.hop(2); } else { j.look(318, 340); j.mood('think'); m.look(560, 450); } },
    task: function () { j.pose({ f: [.5, .3] }); j.mood('think'); },
    wrong: function (i, tries) { if (tries > 1) return; if (i === 0) ghost('if 60 kg had gone'); else { H.shake(); } j.mood('worried'); },
    right: function () { sum.pop(); j.mood('shock'); j.pose('up'); j.hop(2); } };
},

/* 3. the branch from the oven */
function (s) {
  lab(s); var j = s.actor('Jonah', { x: 372, y: 668, layer: 'fg', pose: 'write', mood: 'think' }), d = s.actor('Dr Sorrel', { x: 772, y: 690, layer: 'fg', gloves: true, dir: 1 });
  s.add(oven(886, 470)); var bal = s.add(K.balance(590, 470, 1, { read: '0.0 kg', rid: 'br' })), br = s.add(K.g(branch(1), { x: 590, y: 388 })); br.hide();
  s.add(K.tag('before the oven: 2.0 kg', 596, 318, { size: 27 })); s.add(shelfRow(.62, 676, 984, 212, 1)); var cloth = s.add(K.path('M640,104C760,96 900,98 996,106L992,206C970,214 950,200 930,210C900,216 880,200 852,210C824,216 800,202 774,210C744,216 720,202 694,210C674,214 652,208 642,204Z', { f: P.accent, pr: 1 }) + K.shade('M900,100L996,106L992,206C970,214 950,200 930,210L900,208Z', 2) + K.path('M700,112q-6,40 2,84M790,108q6,44 -2,90M880,108q-6,40 4,92', { w: 3, o: .5 }));
  var pg = s.add(page(292, 84, 236, 190) + K.g(K.text('Trees eat', 420, 172, { size: 38, font: 'sign' }) + K.text('soil', 420, 216, { size: 38, font: 'sign' }), { cls: 'wd' }) + K.path('M352,274L384,410L398,274', { f: P.white, w: 5 }) + K.line(356, 273, 394, 273, { w: 7, s: P.white })), rub = s.add(K.rect(-34, -18, 68, 36, { f: P.rose, pr: 1, r: 8 }) + K.rect(-34, -18, 26, 36, { f: P.blue, r: 6 }), 'fx');
  rub.set({ x: 340, y: 150 });
  function wipe() { var w = pg.q('.wd'); s.sfx.paper(); return s.tween(1500, function (k) { rub.set({ x: 420 + Math.sin(k * 25) * 84, y: 150 + k * 66, rot: Math.sin(k * 25) * 9 }); w.setAttribute('opacity', (1 - k * .9).toFixed(2)); }, 'lin').then(function () { s.sfx.paper(); return rub.to({ x: 496, y: 290, op: 0 }, 300); }); }
  return { alt: 'Inside the field station. Jonah rubs a line out of his notebook. Dr Sorrel, in thick gloves, takes a willow branch from a drying oven to the scales. It was 2.0 kilograms before. Now it is 1.1 kilograms.',
    enter: function () { d.at(842, 404, 'f', 1); d.at(826, 412, 'b', 1); d.hold(K.g(branch(1), { sc: .9 }), { x: 10, y: -4 }); wipe(); s.wait(500).then(function () { d.turn(-1); d.pose('carry'); return d.walk(742, { face: -1 }); }).then(function () { d.hold(''); br.show(); s.sfx.thud(); d.pose('rest'); return s.tween(500, function (k) { bal.q('#br').textContent = (1.1 * k).toFixed(1) + ' kg'; }); }); },
    say: function (q) { if (q === 0) { j.mood('think'); j.look(590, 380); } else { d.at(684, 416); j.look(742, 480); } },
    do: function (done) { d.turn(1); d.pose('pointup'); s.tap({ x: 640, y: 96, w: 350, h: 124 }, 'The shelf with the five test boxes', function () { s.sfx.whoosh(); cloth.pivot(996, 100); cloth.to({ rot: 62, op: 0, y: -80 }, 620, 'in'); j.hop(2); j.mood('happy'); s.wait(700).then(function () { return s.cam(810, 190, 1.7, 700); }).then(function () { return s.wait(500); }).then(done); }); } };
},

/* 4. five boxes and the table */
function (s) {
  s.bg('boxes', K.room({ wall: '#e6cf95', pat: 'diag', boards: false })); s.add(K.rect(286, 194, 708, 16, { f: P.wood, pr: 1 }) + K.path('M330,210l0,16M950,210l0,16', { w: 5 }));
  var KS = ['P', 'Q', 'R', 'S', 'T'], B = KS.map(function (k, i) { return s.add(K.g(testbox(k), { x: 356 + i * 139, y: 194, sc: .84 })); }), tags = KS.map(function (k, i) { var n = s.add(''); n.hide(); return n; });
  s.add(boxTable(296, 232)); s.add(K.g(K.thermo(0, 0, .78, { t: 24, hi: 50, h: 130 }), { x: 866, y: 408 }) + K.text('all five\nequally\nwarm', 938, 318, { size: 28, lh: 32 }));
  var d = s.actor('Dr Sorrel', { x: 918, y: 706, dir: -1, pose: 'hold', mood: 'happy' }), IX = [1, 2, 3, 4], open = {};
  function reveal(k) { if (open[k]) return; open[k] = 1; var c = B[k].q('.card'); s.tween(420, function (e) { c.setAttribute('transform', 'translate(0,' + (e * 120).toFixed(1) + ') rotate(' + (e * 26).toFixed(1) + ')'); c.setAttribute('opacity', (1 - e).toFixed(2)); var q = B[k].q('.clth'); if (q) { q.setAttribute('transform', 'translate(0,' + (-e * 60).toFixed(1) + ')'); q.setAttribute('opacity', (1 - e).toFixed(2)); } }, 'in'); }
  return { alt: 'Five clear boxes on a shelf, P, Q, R, S and T, all equally warm. A card hides the cutting in each box. A table gives what was left out and the dry mass before and after. P, nothing left out: 3 grams, then 9. Q, soil left out: 3, then 9. R, light: 3, then 3. S, carbon dioxide: 3, then 3. T, water: 3, then 3.',
    enter: function () { B.forEach(function (b, i) { b.pivot(356 + i * 139, 194); b.set({ sc: .01 }); s.wait(i * 90).then(function () { s.sfx.pop(); b.to({ sc: 1 }, 300, 'back'); }); }); },
    sort: { keep: true, iconBox: '-50 -50 100 100', icons: icons1(), place: function (i, b) { var n = tags[IX[i]]; if (b == null) { n.hide(); return; } n.html(K.g(K.tag(b ? 'went on' : 'stopped', 356 + IX[i] * 139, 203, { size: 26, pad: 8, bg: P.hi }))); n.show(); },
      lock: function (i) { reveal(IX[i]); } },
    right: function () { [0, 1, 2, 3, 4].forEach(function (k) { s.wait(k * 120).then(function () { reveal(k); s.sfx.pop(); }); }); d.mood('happy'); d.pose('wave'); } };
},

/* 5. into the leaf */
function (s) {
  s.bg('leaf', L.sky('day', { mx: 340, my: 112 }) + K.hills(470, 90, 1.4, '#9fc7a8') + K.grass(590, 160)); s.add(underLeaf());
  var d = s.actor('Dr Sorrel', { x: 400, y: 690, pose: 'pointup', mood: 'happy' }), m = s.actor('Mote', { x: 640, y: 430, sc: .8, layer: 'fx' }), V = s.add(cellView(1), 'fg'), G = {}, inside = false; V.pivot(640, 262); V.set({ sc: .01 }); V.hide();
  [['carbon\ndioxide', 290, 130, -1], ['water', 290, 316, -1], ['glucose', 860, 130, 1], ['oxygen', 860, 316, 1]].forEach(function (q, i) { G[i] = s.add(gauge(q[0], q[1], q[2], q[3]), 'fg'); G[i].hide(); });
  var col = ['#8a8f98', P.blue, P.accent2, P.rose], mid = [[355, 205], [355, 391], [925, 205], [925, 391]], ch = [[520, 236], [516, 330], [762, 236], [766, 330]];
  function go() { if (inside) return; inside = true; d.pose('rest'); m.fly(640, 262, 420); m.to({ sc: .1 }, 420).then(function () { s.sfx.whoosh(); V.show(); return V.to({ sc: 1 }, 520, 'out'); }).then(function () { d.hide(); m.x = 654; m.y = 502; m.sc = .1; m.to({ sc: .5 }, 300); [0, 1, 2, 3].forEach(function (i) { s.wait(i * 110).then(function () { G[i].pop(); s.sfx.pop(); }); }); }); }
  /* counters go into, or come out of, the green parts */
  function run(i) { var up = i > 1, lv = G[i].q('.lv'), n = 6; s.tween(1300, function (k) { var h = up ? 26 + 44 * k : 70 - 44 * k; lv.setAttribute('height', h.toFixed(1)); lv.setAttribute('y', (G[i].q('.lv').dataset.b - h).toFixed(1)); }); for (var q = 0; q < n; q++) (function (q) { var c = s.add(K.circ(0, 0, 11, { f: col[i], w: 3.5 }), 'fg'), a = up ? ch[i] : mid[i], b = up ? mid[i] : ch[i]; c.set({ op: 0 }); s.wait(q * 120).then(function () { return s.tween(720, function (k) { c.set({ x: K.lerp(a[0], b[0], k) + Math.sin(k * 6 + q) * 9, y: K.lerp(a[1], b[1], k) + (q % 3 - 1) * 16 * (1 - Math.abs(2 * k - 1)), op: k > .85 ? (1 - k) / .15 : 1 }); }); }).then(function () { c.del(); }); })(q); s.sfx[up ? 'pop' : 'drop'](); G[i].q('.ar').classList.add('bob'); }
  return { alt: 'Under a sunlit leaf there is a tiny hole. Inside is one leaf cell, with a cell wall and many small green parts. Light from the Sun reaches them. Four gauges show carbon dioxide and water with arrows down, and glucose and oxygen with arrows up. Not to scale.',
    say: function (j) { if (j === 1) go(); else d.look(640, 250); }, cap: go,
    do: function (done) { var left = 4; ['carbon dioxide', 'water', 'glucose', 'oxygen'].forEach(function (t, i) { var x = i < 2 ? 290 : 860, y = i % 2 ? 316 : 130; s.tap({ x: x, y: y + 62, w: 130, h: 108 }, 'The ' + t + ' gauge', function () { run(i); if (!--left) s.wait(2000).then(done); }); }); } };
},

/* 6. the chalk sum */
function (s) {
  wall(s); s.add(sumFrame()); s.add(K.rect(478, 560, 516, 18, { f: P.wood, pr: 1 }));
  var N = ['carbon dioxide', 'water', 'glucose', 'oxygen', 'light', 'soil'], HM = [[560, 408], [734, 408], [906, 408], [734, 506], [560, 506], [906, 506]], at = [null, null, null, null, null], T, locked = false, held = true;
  var j = s.actor('Jonah', { x: 366, y: 654, mood: 'happy' });
  T = N.map(function (t, i) { var n = s.add(tile(t), 'fg'); n.set({ x: HM[i][0], y: HM[i][1] }); return n; });
  T[4].set({ x: 372, y: 414 }); j.pose({ f: [.3, -1], b: [-.3, -1] }, 1);
  function seat(i) { var k = at.indexOf(i), q = k < 0 ? HM[i] : SLOT[k]; T[i].setHome(q[0], q[1]); return T[i].to({ x: q[0], y: q[1] }, 220, 'out'); }
  function near(x, y) { var b = -1, bd = 92; SLOT.forEach(function (q, k) { var d = Math.hypot(q[0] - x, (q[1] - y) * 1.2); if (d < bd) { bd = d; b = k; } }); return b; }
  function put(i, k) { var was = at.indexOf(i); if (was >= 0) at[was] = null; if (k >= 0) { var o = at[k]; if (o != null) { at[k] = null; if (was >= 0) at[was] = o; seat(o); } at[k] = i; s.sfx.paper(); } seat(i); }
  /* a tap (or Enter) sends a tile to the next empty slot, then home again */
  function next(i) { var k = at.indexOf(i); for (var q = k + 1; q < 5; q++) if (at[q] == null) return put(i, q); put(i, -1); }
  function arm(i) { var st = null, n = T[i]; n.setHome = function () {}; s.drag(n, { label: N[i] + ' tile. Press Enter to move it to the next empty space.', hit: { x: -72, y: -46, w: 144, h: 92 }, key: 40, start: function () { st = [n.x, n.y]; }, drop: function (x, y) { if (locked) return true; if (!st || Math.hypot(x - st[0], y - st[1]) < 9) next(i); else put(i, near(x, y)); st = null; return true; } }); }
  function side(i) { var k = at.indexOf(i); return k < 0 ? '' : k < 2 ? 'in' : k < 4 ? 'out' : 'en'; }
  function back(l) { l.forEach(function (i) { put(i, -1); }); }
  return { tall: true, alt: 'A blank chalk sum on the wall: two spaces, an arrow, two spaces. Above the arrow is a space marked energy from. There are six loose tiles: carbon dioxide, water, glucose, oxygen, light and soil. Jonah holds up the light tile.',
    say: function () { j.hop(2); s.wait(300).then(function () { if (!held) return; j.look(362, 300); s.tween(300, function (k) { if (held) T[4].set({ y: 414 - 30 * k }); }); }); },
    task: function () { held = false; j.pose('think'); j.mood('think'); T.forEach(function (t, i) { arm(i); }); seat(4); },
    build: { mount: function (w) { w.text('Drag each tile to a space, or tap it to send it to the next empty space.'); w.button('Clear the sum', function () { if (!locked) back([0, 1, 2, 3, 4, 5]); }, 'link'); },
      check: function () {
        var n = at.filter(function (v) { return v != null; }).length, S = N.map(function (x, i) { return side(i); });
        if (!n && window.SL_TEST) { put(4, 0); S = N.map(function (x, i) { return side(i); }); n = 5; }
        if (S[4] === 'in') return 0; if (S[5] === 'in') return 4;
        if (n < 5) { shakeSlots(); return null; }
        if (S[2] === 'in' && S[3] === 'in' && S[0] === 'out' && S[1] === 'out') return 3;
        if (S[3] === 'in' && S[0] === 'out') return 1; if (S[3] === 'in' && S[1] === 'out') return 2;
        if (S[0] === 'in' && S[1] === 'in' && S[2] === 'out' && S[3] === 'out' && S[4] === 'en') return true;
        if (S[4] === 'out') return 'Light is not a substance, so it is not something the leaf makes. Look at the space above the arrow.';
        if (S[5] === 'out') return 'Mote saw two things rising in the leaf. Soil was not one of them.';
        if (S[5] === 'en') return 'Box Q had no soil, and it still grew. Which box had everything except an energy supply?';
        if (S[4] !== 'en') return 'The space above the arrow is for what gives the energy. Which tile is not a substance?';
        return 'Mote saw glucose rising and oxygen rising. What rises is being made, so it goes after the arrow.'; },
      solve: function () { at = [null, null, null, null, null]; [0, 1, 2, 3, 4].forEach(function (i) { at[i] = i; }); T.forEach(function (t, i) { seat(i); }); } },
    wrong: function (i, tries) { if (tries > 1) return; var l = i === 0 ? [4] : i === 4 ? [5] : i === 3 ? [0, 1, 2, 3] : i === 1 ? [0, 3] : i === 2 ? [1, 3] : []; j.mood('shock'); l.forEach(function (q) { T[q].shake(); }); s.wait(420).then(function () { if (!locked) back(l); }); },
    right: function () { locked = true; T[4].html(tile('light', 1)); T.forEach(function (t) { t.lock = true; }); s.add(chalkWord()).pop(); j.mood('happy'); j.pose('up'); j.hop(3); s.confetti(640, 300, 18); } };
  function shakeSlots() { SLOT.forEach(function (q, k) { if (at[k] != null) return; var g = s.add(K.rect(q[0] - 68, q[1] - 48, 136, 96, { s: P.hi, w: 7, r: 8 })); g.shake().then(function () { return s.wait(300); }).then(function () { g.del(); }); }); }
},

/* 7. the old book */
function (s) {
  wall(s); s.add(sumFrame()); [0, 1, 2, 3, 4].forEach(function (i) { s.add(tile(['carbon dioxide', 'water', 'glucose', 'oxygen', 'light'][i], i === 4), 'mid').set({ x: SLOT[i][0], y: SLOT[i][1] }); }); s.add(chalkWord()); var hl = s.add(K.path('M286,240C400,228 880,228 996,240C1002,280 1002,320 994,350C880,360 400,360 288,350C280,320 280,280 286,240Z', { s: P.hi, w: 6, dash: '3 12' }));
  var bk = s.add(book(), 'act'), d = s.actor('Dr Sorrel', { x: 906, y: 690, dir: -1, layer: 'fg' }), j = s.actor('Jonah', { x: 368, y: 668, layer: 'fg', pose: 'think' }); bk.pivot(640, 560); d.at(822, 506, 'f', 1); d.at(826, 544, 'b', 1);
  return { alt: 'The word summary is finished on the wall. Dr Sorrel holds open an old book. It shows a man in old-fashioned clothes next to a willow in a tub.',
    enter: function () { bk.set({ sy: .1 }); bk.to({ sy: 1 }, 500, 'back'); s.sfx.paper(); },
    say: function (q) { if (q === 1) { j.pose('up'); j.mood('happy'); j.look(640, 450); j.hop(1); } else j.look(640, 450); },
    task: function () { j.pose('think'); tableButton(s, 386, 132); },
    model: function () { var n = s.add(K.g(K.path('M-62,-46L60,-50L64,44L-58,48Z', { f: P.hi, pr: 1 }) + K.text('carbon\ndioxide!', 0, -8, { size: 29, font: 'sign' }), { x: 744, y: 506, rot: -5 }), 'fx'); n.pop(); s.sfx.stamp(); j.mood('happy'); j.pose('up'); j.hop(2); } };
},

/* 8. the packing shed */
function (s) {
  var S = shed(s), j = s.actor('Jonah', { x: 384, y: 690, layer: 'fg', mood: 'worried' }), d = s.actor('Dr Sorrel', { x: 770, y: 700, dir: -1, layer: 'fg', pose: 'arms', mood: 'worried' }), m = s.actor('Mote', { x: 600, y: 300, sc: .6, layer: 'ui' });
  var bo = s.add(bottle(), 'fx'); bo.set({ x: 512, y: 436, rot: 0 }); j.at(456, 496, 'f', 1); j.at(450, 540, 'b', 1); S.follow(m);
  function home() { S.set(0); bo.set({ x: 314, y: 592, rot: 0, sc: .94 }); bo.show(); j.x = 430; j.turn(1); j.pose('think'); j.mood('think'); d.pose('arms'); d.mood('worried'); m.show(); m.x = 600; m.y = 300; }
  function think(svg) { var g = s.add(K.g(K.circ(0, 0, 104, { f: P.white, w: 5, dash: '12 10' }) + svg, { x: 600, y: 300 }), 'ui'); g.pop(); return s.wait(650).then(function () { g.hide(150); }); }
  function light(ms) { j.pose('up'); m.fly(880, 276, 500); return S.open(ms || 500).then(function () { j.mood('happy'); d.mood('happy'); d.pose('up'); return s.wait(100); }); }
  return { alt: 'A dark packing shed. Young willows stand in pots on steps, with pale leaves and thin shoots. The window shutters are closed. The only light is Mote\'s small lamp. A thermometer reads 22 degrees. Jonah holds a bottle labelled plant food, minerals in water.',
    say: function (q) { if (q === 0) m.fly(700, 330, 700); else { m.fly(392, 300, 700); j.look(512, 440); } },
    task: function () { m.fly(600, 300, 300); tableButton(s, 610, 674); home(); },
    choose: function (i, o, shown) { home(); if (shown) { S.set(1); m.hide(); bo.hide(); j.mood('happy'); j.pose('up'); d.mood('happy'); d.pose('up'); return; }
      if (i === 2) { bo.hide(); return light(900).then(function () { m.fly(880, 276, 300); }); }
      if (i === 0) return think(pot(0, 70, 2.1, 1) + K.g(bottle().replace(/<text[\s\S]*?<\/text>/g, ''), { x: -58, y: -6, rot: 62, sc: .3 }) + K.path('M-26,18c6,10 4,15 0,15c-4,0 -6,-5 0,-15M-12,26c6,10 4,15 0,15c-4,0 -6,-5 0,-15', { f: P.blue, w: 3 })).then(function () { bo.to({ x: 530, y: 440, rot: 74 }, 220); j.at(500, 500, 'f', 220); s.sfx.pour(); for (var q = 0; q < 10; q++) drip(s, 630 + q % 4 * 9, 468, q * 25); return s.wait(480); }).then(function () { bo.to({ x: 314, y: 592, rot: 0 }, 200); j.pose('shrug'); j.mood('worried'); S.fade(); return s.wait(400); }).then(function () { bo.hide(); return light(); });
      return think(pot(0, 70, 2.1, 1) + K.path('M-70,40c-14,-20 14,-34 0,-56M70,40c-14,-20 14,-34 0,-56', { s: P.accent, w: 7 })).then(function () { bo.hide(); S.heat(); return s.wait(550); }).then(function () { j.pose('shrug'); j.mood('worried'); S.fade(); return s.wait(400); }).then(function () { return light(); }); } };
},

/* 9. the riverbank */
function (s) {
  s.bg('bank', L.valley({ river: 1, wood: false })); var i, row = ''; for (i = 0; i < 20; i++) row += sapling(24 + i * 64.5, 556, .78, 1); for (i = 0; i < 20; i++) row += sapling(-8 + i * 64.5, 600, .95, 1); s.add(row);
  var W = s.add(willow(0, 0, .9) + K.path('M-70,4C-50,-12 50,-12 74,4C40,14 -40,14 -70,4Z', { f: '#7a5a38', w: 4 })); W.set({ x: 866, y: 626 });
  s.add(cleanPage(), 'act'); var j = s.actor('Jonah', { x: 340, y: 660, mood: 'happy' }), d = s.actor('Dr Sorrel', { x: 704, y: 668, mood: 'happy', dir: -1 }), m = s.actor('Mote', { x: 730, y: 150, sc: .55, layer: 'fx' }); j.at(402, 492, 'f', 1); j.at(392, 556, 'b', 1);
  return { alt: 'The riverbank in sunshine. Forty young willows with fresh green leaves stand in rows by the water. The big willow is planted there too. Jonah holds up a page with a drawing of a tree, and arrows going in from the air and from the rain.',
    say: function (q) { if (q === 0) j.hop(2); else { d.turn(1); d.pose('pointup'); d.look(838, 300); } },
    do: function (done) { d.pose('rest'); s.tap({ x: 776, y: 310, w: 200, h: 310 }, 'The big willow', function () { s.sfx.wind(); s.tween(1100, function (k) { W.set({ rot: Math.sin(k * 15) * 3 * (1 - k) }); }, 'lin'); for (var q = 0; q < 12; q++) leafFall(s, 776 + q * 16, 380 + q % 4 * 26, q * 50); m.fly(866, 220, 500); d.pose('up'); d.hop(2); j.hop(3); s.wait(1500).then(done); }); } };
}
] },

/* =============== CHAPTER 2 =============== */
2: { beats: [

/* 1. midnight: CLANG and BEEP */
function (s) {
  s.bg('night', L.valley({ time: 'night', mx: 1130 }) + K.path('M-60,760L-60,470C140,452 420,462 560,490C660,512 700,574 820,584L1340,588L1340,760Z', { f: '#39664a', pr: 1 }) + frost());
  s.add(hut(412, 482, .98, { lit: 1 })); s.add(glasshouse(842, 596, .96, { dark: 1 })); s.add(K.circ(842, 386, 12, { f: P.red, w: 4, cls: 'blk b0' }));
  var d = s.actor('Dr Sorrel', { x: 606, y: 578, mood: 'shock', wear: { boots: '#e2452f' }, rot: 9 }), m = s.actor('Mote', { x: 640, y: 196, sc: .62 }); d.hold(band()); d.pose({ f: [.3, 1], b: [.05, 1] }, 1);
  return { alt: 'Midnight. Frost lies on the grass under the moon. The field station has lit windows. On the hill below stands a dark glasshouse with a red alarm light. Dr Sorrel pulls on her running shoes. Her sports band is dark.',
    enter: function () { s.sfx.clank(); s.quake(8, 400); d.hop(2); s.burst(384, 306, 'CLANG!').then(function () { s.sfx.buzz(); return s.burst(842, 424, 'BEEP!', P.red); }); },
    say: function () { s.wait(900).then(function () { d.to({ rot: 0 }, 250); d.pose('point'); d.mood('worried'); }); },
    do: function (done) { d.pose('rest'); s.tap({ x: 742, y: 400, w: 200, h: 196 }, 'The glasshouse', function () { d.to({ rot: 7 }, 200); d.walk(772, { speed: 300 }); s.sfx.whoosh(); m.fly(842, 470, 800); m.to({ sc: .2 }, 800).then(function () { return s.wait(300); }).then(done); }); } };
},

/* 2. the red panel on the glasshouse */
function (s) {
  s.bg('ghdoor', ghFront()); s.add(redPanel());
  var d = s.actor('Dr Sorrel', { x: 392, y: 690, mood: 'worried', pose: 'rest', wear: { boots: '#e2452f' } }), m = s.actor('Mote', { x: 556, y: 250, sc: .7, layer: 'fx' });
  d.hold(band(), { hand: 'b' });
  return { alt: 'The glasshouse door at night, with rows of tiny seedlings behind the glass. A red panel says: carbon dioxide rising, cause not known, roof opens at 02:00 unless every alarm tonight is explained. Its small graph shows carbon dioxide in the air climbing steadily from sunset to midnight.',
    say: function (j) { if (j === 0) { d.pose('point'); d.look(800, 300); d.hop(1); } else { d.hold(radio(), { x: 2, y: -8 }); d.pose({ f: [.34, -.42] }); d.look(560, 420); s.sfx.buzz(); d.mood('think'); } },
    do: function (done) { d.pose('rest'); d.hold(''); m.fly(556, 300, 1); var tg = s.add(K.tag('press\nand hold', 556, 406, { size: 27 }), 'fx'); s.hold({ x: 556, y: 300, r: 58 }, 'Press and hold to shrink Mote', 1.3, function (k) { m.sc = .7 - .55 * k; }, function () { tg.del(); s.sfx.whoosh(); m.fly(514, 348, 500).then(function () { return s.cam(510, 350, 4.2, 800); }).then(function () { m.hide(); return s.wait(250); }).then(done); }); } };
},

/* 3. four gauges, four bags */
function (s) {
  s.bg('ghin', ghInside()); s.add(L.bench(282, 530, 590));
  s.add('<clipPath id="ncell"><circle cx="366" cy="180" r="78"/></clipPath>' + K.circ(366, 180, 78, { f: '#16302c', w: 0 }) + '<g clip-path="url(#ncell)">' + K.g(cellBody(1), { x: 86, y: 52, sc: .437 }) + '</g>' + K.circ(366, 180, 78, { w: 7 }) + K.circ(366, 180, 78, { w: 3, s: P.hi }));
  ['glucose', 'oxygen', 'carbon\ndioxide', 'water'].forEach(function (n, i) { s.add(gauge(n, 452 + i * 135, 92, i < 2 ? -1 : 1)); }); s.add(K.tag('one leaf cell, in the dark', 462, 288, { size: 27 }));
  var KS = ['roots', 'twig', 'plastic fern', 'nothing'], X = [356, 502, 648, 794], M = [], known = {}, hr = null;
  KS.forEach(function (k, i) { s.add(K.g(bag(i), { x: X[i], y: 530, sc: .9 })); s.add(K.tag(k, X[i], 560, { size: 27, pad: 9 })); M[i] = s.add(meter('?', X[i], 361)); });
  var cl = s.add(K.path('M282,324L868,324L872,536C840,552 812,532 780,544C740,556 712,532 676,544C640,556 610,532 574,544C540,556 508,532 470,544C436,556 404,532 366,544C340,552 310,538 278,546Z', { f: '#3c5a72', pr: 1 }) + K.path('M352,330q-8,100 4,200M470,330q8,110 -4,206M590,330q-8,100 4,204M710,330q8,110 -4,206M806,330q-6,100 4,200', { w: 3, o: .5 }), 'fg'); cl.pivot(575, 322);
  s.add(K.rect(268, 312, 616, 12, { f: P.wood, pr: 1, r: 6 }), 'fg');
  var d = s.actor('Dr Sorrel', { x: 936, y: 700, dir: -1, layer: 'fg', wear: { boots: '#e2452f' } }), m = s.actor('Mote', { x: 420, y: 232, sc: .46, layer: 'fx' }); d.hold(band(), { hand: 'b' });
  function up() { d.pose('rest'); return cl.to({ sy: .06 }, 420, 'out'); }
  /* an hour goes by under the cloth, then the true readings show */
  function hour() { if (hr) return hr; s.sfx.whoosh(); d.pose('reach'); var ck = s.add('', 'fx'); hr = cl.to({ sy: 1 }, 260).then(function () { return s.tween(700, function (k) { ck.html(K.circ(575, 430, 52, { f: P.white }) + K.line(575, 430, 575 + Math.sin(k * 6.283) * 38, 430 - Math.cos(k * 6.283) * 38, { w: 6, s: P.accent }) + K.line(575, 430, 575 + Math.sin(k * .52) * 24, 430 - Math.cos(k * .52) * 24, { w: 8 }) + K.circ(575, 430, 5, { f: P.ink, w: 0 })); }, 'lin'); }).then(function () { ck.del(); return up(); }); return hr; }
  function truth(i) { known[i] = 1; hour().then(function () { M[i].html(meter(i < 2 ? 'up' : 'same', X[i], 361, 1)); M[i].pop(); s.sfx[i < 2 ? 'pop' : 'tap'](); }); }
  return { alt: 'Top left: one leaf cell in the dark. Beside it are four gauges. Glucose and oxygen have arrows pointing down. Carbon dioxide and water have arrows pointing up. Below, on a bench, are four clear, sealed bags, each with a carbon dioxide meter that has not been read. They hold washed roots, a twig with no leaves, a plastic fern, and nothing.',
    say: function (j) { if (j === 1) { s.sfx.whoosh(); d.pose('up'); up().then(function () { d.pose('hips'); }); m.fly(420, 232, 1); } }, task: function () { up(); d.pose('think'); },
    sort: { keep: true, iconBox: '-66 -150 132 156', icons: [0, 1, 2, 3].map(function (i) { return bag(i); }), place: function (i, b) { if (known[i]) return; M[i].html(meter(b == null ? '?' : b ? 'same' : 'up', X[i], 361)); }, lock: function (i) { if (!known[i]) truth(i); } },
    wrong: function (bad) { (bad || []).forEach(function (i) { if (!known[i]) truth(i); }); d.mood('think'); },
    right: function () { hour().then(function () { d.mood('happy'); d.pose('wave'); }); } };
},

/* 4. the glasshouse is explained, the dough is not */
function (s) {
  var inn = '<clipPath id="spl"><path d="M-40,-40L628,-40L600,760L-40,760Z"/></clipPath>';
  s.bg('split', kitchenBg({ win: 0 }) + inn + '<g clip-path="url(#spl)">' + ghInside() + L.bench(270, 330, 420) + '</g>' + K.path('M628,-40L600,760', { w: 20 }) + K.path('M628,-40L600,760', { w: 9, s: P.paper }));
  [0, 1, 2, 3].forEach(function (i) { s.add(K.g(bag(i) + meter(i < 2 ? 'u' : 's', 0, -184, 1), { x: 318 + i * 72, y: 330, sc: .53 })); });
  s.add(K.lamp(744, 130, true)); s.add(K.table(640, 500, 212, 130)); s.add(dough(744, 500, 1, 1)); s.add(K.g(breadLid(), { x: 716, y: 668, rot: -8 }));
  var d = s.actor('Dr Sorrel', { x: 410, y: 690, mood: 'happy', wear: { boots: '#e2452f' } }), j = s.actor('Jonah', { x: 920, y: 690, dir: -1 }); d.hold(band(), { hand: 'b' });
  var M = s.add(K.g(K.moteSVG(), { sc: .6 }), 'fx'), zoom = s.add(doughCells(744, 330), 'fx'), ok; M.set({ x: 668, y: 300 }); zoom.hide(); zoom.pivot(744, 420);
  return { alt: 'Left: the four bags on a bench. The meters have gone up for the roots and for the twig. They are level for the plastic fern and the empty bag. Right: the kitchen. Dough bulges over the top of its tin under a bright lamp. The tin lid is on the floor.',
    say: function (q) { if (q === 0) { d.pose('pointup'); d.look(440, 260); s.wait(900).then(function () { d.look(900, 480); d.pose({ f: [.5, -.5] }); }); } else { d.pose('rest'); j.mood('happy'); j.pose('pointup'); j.look(744, 200); } },
    do: function (done) { j.pose('rest'); j.look(744, 430); function go() { if (ok) return true; ok = true; ar.hide(); M.lock = true; s.sfx.splash(); M.to({ x: 744, y: 440, sc: .1 }, 360).then(function () { M.hide(); zoom.show(); zoom.set({ sc: .1 }); return zoom.to({ sc: 1 }, 480, 'out'); }).then(function () { return s.wait(1900); }).then(done); return true; }
      var ar = s.add(K.path('M690,336C704,360 716,380 728,396', { w: 7, dash: '3 13', s: P.accent }), 'ui'); s.drag(M, { home: true, label: 'Mote. Press Enter to dive into the dough.', hit: { x: -52, y: -52, w: 104, h: 104 }, key: 40, start: function () { ar.hide(); }, drop: function (x, y) { return (Math.hypot(x - 744, (y - 430) * .9) < 92 || Math.hypot(x - 668, y - 300) < 9) ? go() : false; } }); s.auto(go); } };
},

/* 5. bottles P and Q */
function (s) {
  s.bg('kitchen', kitchenBg({})); var T = lampTest(s, 0), j = s.actor('Jonah', { x: 934, y: 690, dir: -1, layer: 'fg', pose: 'point', mood: 'happy' }), m = s.actor('Mote', { x: 616, y: 96, sc: .5, layer: 'fx' });
  return { alt: 'Two bottles filled nearly to the top with yeast, sugar and warm water. Each has a limp balloon over its neck. Bottle P stands under a bright lamp. Bottle Q is in a dark cupboard that is just as warm.',
    say: function (q) { if (q === 1) { j.pose('pointup'); j.hop(1); } }, task: function () { j.pose('think');  },
    choose: function (i, o, shown) { if (shown) { T.set(1, 1); return; } T.set(0, 0); var g = [];
      function fill() { T.fizz(900); s.sfx.fizz(); return s.tween(900, function (k) { T.set(k, k); }).then(function () { j.mood(i === 1 ? 'happy' : 'shock'); if (i === 1) { j.pose('up'); j.hop(2); } return s.wait(150); }); }
      if (i === 1) return fill(); j.mood('think'); T.hide(1); g.push(T.ghost(0, i === 0 ? 1 : 0), T.ghost(1, 0)); return s.wait(750).then(function () { g.forEach(function (n) { n.del(); }); T.hide(0); return fill(); }); } };
},

/* 6. the third alarm, and the panel's four cards */
function (s) {
  s.bg('kitchen', kitchenBg({})); var T = lampTest(s, 1); T.set(1, 1);
  var sm = s.add(smallPanel(), 'mid'), d = s.actor('Dr Sorrel', { x: 392, y: 700, layer: 'fg', mood: 'tired', wear: { boots: '#e2452f' } }), j = s.actor('Jonah', { x: 934, y: 690, dir: -1, layer: 'fg', mood: 'shock' }), m = s.actor('Mote', { x: 604, y: 536, sc: .5, layer: 'fx' });
  d.hold(band(1), {}); var al = s.add(K.g(K.tag('LEGS WORKING\nFLAT OUT', 0, 0, { size: 28, font: 'sign', bg: P.red, f: '#fff', pad: 11 }) + K.path('M4,42L16,66L26,42Z', { f: P.red, w: 4 }) + K.line(6, 42, 24, 42, { w: 6, s: P.red }), { x: 388, y: 308 }), 'fx'), mu = s.add(muscle(), 'fx'), B = s.add(bigPanel('01:40'), 'ui'), done = {}; mu.hide(); B.hide();
  function lamp(i, v) { var g = B.q('.st' + i); g.innerHTML = v === 2 ? tick() : v === 1 ? K.circ(0, 0, 13, { f: P.hi, w: 4 }) : K.circ(0, 0, 13, { f: P.metal, w: 4 }); }
  return { alt: 'Both balloons stand up, the same size. Dr Sorrel leans forward, out of breath. Her sports band flashes red: legs working flat out. The red panel on the wall reads 01:40. It asks for a word summary for four cards: the leaf cell, the dough, the sprinting leg muscle, and the same leg muscle on a gentle stroll.',
    enter: function () { d.x = 130; d.walk(392, { speed: 620 }); s.sfx.buzz(); al.pop(); s.wait(500).then(function () { d.to({ rot: 8 }, 200); d.pose('lean'); }); },
    say: function (q) { if (q === 1) { mu.pop(); m.dir = 1; d.look(740, 280); } else j.pose('cover'); },
    task: function () { mu.hide(); al.hide(); d.to({ rot: 0 }, 200); d.pose('hips'); d.mood('calm'); j.pose('think'); j.mood('calm'); m.fly(640, 560, 300); B.show(); B.pivot(930, 170); B.set({ sc: .2 }); B.to({ sc: 1 }, 380, 'out'); [0, 1, 2, 3].forEach(function (i) { lamp(i, 0); }); },
    sort: { keep: true, iconBox: '-50 -50 100 100', icons: [0, 1, 2, 3].map(cardIcon), place: function (i, b) { if (!done[i]) lamp(i, b == null ? 0 : 1); }, lock: function (i) { done[i] = 1; lamp(i, 2); } },
    right: function () { [0, 1, 2, 3].forEach(function (i) { done[i] = 1; lamp(i, 2); }); j.mood('happy'); j.pose('up'); j.hop(2); d.mood('happy'); } };
},

/* 7. one cause for all three */
function (s) {
  s.bg('kitchen', kitchenBg({})); s.add(causePanel()); s.add(dough(590, 470, .86, 1)); s.add(K.crate(392, 690, .8), 'fg');
  var d = s.actor('Dr Sorrel', { x: 392, y: 690, sit: 66, layer: 'fg', mood: 'tired', wear: { boots: '#e2452f' } }), j = s.actor('Jonah', { x: 810, y: 690, dir: -1, layer: 'fg', pose: 'think', mood: 'think' }), m = s.actor('Mote', { x: 700, y: 404, sc: .5, dir: -1, layer: 'fx' }); d.pose({ f: [.5, .72], b: [.62, .8] }, 1);
  s.tick(function (t) { if (!s.RM && d.mname === 'tired') d.hand.f[0] = .5 + Math.sin(t * 5) * .14; });
  return { alt: 'The panel reads 01:52. All four cards have green ticks. One more line flashes: give one cause for all three alarms. Dr Sorrel sits and rubs her legs. Jonah looks from the dough to the dark glasshouse outside the window.',
    say: function () { j.look(590, 420); s.wait(1300).then(function () { j.look(360, 170); }).then(function () { return s.wait(1200); }).then(function () { j.look(420, 640); }); },
    model: function () { j.mood('happy'); j.pose('up'); j.hop(2); d.mood('happy'); d.pose('pointup'); s.sfx.stamp(); } };
},

/* 8. the page with one mistake */
function (s) {
  s.bg('kitchen', kitchenBg({})); var pn = s.add(K.rect(722, 76, 268, 128, { f: P.green, pr: 1, r: 8 }) + K.text('Cause accepted.\nRoof stays shut.', 856, 128, { size: 32, lh: 42, font: 'sign', f: '#fff' })), pg = s.add(linePage(), 'fx');
  var d = s.actor('Dr Sorrel', { x: 922, y: 700, dir: -1, layer: 'fg', mood: 'happy', pose: 'arms', wear: { boots: '#e2452f' } }), j = s.actor('Jonah', { x: 772, y: 690, dir: -1, layer: 'fg', mood: 'happy' }); j.at(704, 490, 'f', 1); d.hold(band(), { hand: 'b' }); pg.pivot(700, 490);
  var ev = s.add('', 'fx'); ev.hide();
  function mark(i, ok) { var n = s.add(ok ? K.g(tick(), { x: 670, y: 186 + i * 148, sc: 1.3 }) : K.path('M298,130C420,120 540,134 648,124', { s: P.red, w: 6 }) + K.path('M298,172C420,162 560,176 676,166', { s: P.red, w: 6 }), 'fx'); s.sfx[ok ? 'ok' : 'stamp'](); n.show(150); }
  return { alt: 'The panel is green: cause accepted, roof stays shut. Dr Sorrel has handed Jonah a page with three handwritten lines. When the sun rises, leaves stop respiring. Without oxygen, yeast can still respire. Under the soil, roots respire at night.',
    enter: function () { pn.pop(); s.sfx.ok(); pg.set({ x: 200, rot: 14, op: 0 }); pg.to({ x: 0, rot: 0, op: 1 }, 520, 'out'); s.sfx.paper(); }, say: function (q) { if (q === 1) { d.pose('hips'); j.hop(1); j.look(560, 330); } else d.pose('pointup'); }, task: function () { j.mood('think'); j.look(500, 320); d.pose('rest'); },
    choose: function (i, o, shown) { if (shown || i === 0) { ev.hide(); mark(0); return s.wait(500); } var y = i * 148, gh = s.add(K.path('M298,' + (130 + y) + 'L666,' + (124 + y) + 'M298,' + (172 + y) + 'L666,' + (166 + y), { s: P.red, w: 6, dash: '13 11' }), 'fx'); ev.hide(); return s.wait(650).then(function () { gh.del(); ev.html(i === 1 ? evidence(1) : evidence(0)); ev.pivot(850, 306); ev.pop(); return s.wait(950); }).then(function () { mark(i, 1); return s.wait(350); }); },
    right: function () { ev.hide(); d.mood('happy'); d.pose('wave'); j.mood('happy'); j.pose('up'); j.hop(2); } };
},

/* 9. the trout tank */
function (s) {
  s.bg('tank', L.lab({ time: 'dusk', lamp: false })); var TK = tank(s), dk = s.add(K.rect(-60, -60, 1400, 860, { f: '#15261f', w: 0, o: .5 }), 'act'); dk.hide();
  var G = oxyGraph(), g = s.add(G.svg, 'fg'), dot = s.add(K.circ(0, 0, 13, { f: P.hi, w: 5 }), 'fg'); dot.hide();
  s.add(K.rect(776, 404, 44, 60, { f: P.white, pr: 1, r: 5 }), 'fg'); var sw = s.add(K.rect(788, 414, 20, 38, { f: P.metal, w: 4, r: 3 }) + K.path('M792,424l12,0', { w: 5 }), 'fg');
  var d = s.actor('Dr Sorrel', { x: 898, y: 700, dir: -1, layer: 'fg', mood: 'think' });
  function trace(k) { return s.tween(650, function (e) { var p = G.at(k, e * 9); dot.show(); dot.set({ x: p[0], y: p[1] }); }, 'lin'); }
  function only(k) { [0, 1, 2].forEach(function (q) { var l = g.q('.ln' + q); l.setAttribute('opacity', k == null || q === k ? 1 : .16); }); }
  return { alt: 'Evening. A tank of still water with a lid, thick with pondweed. A label says: young trout arrive at dawn. The air pump beside it is switched off. A graph shows oxygen in the water from 9 pm to 6 am. Three lines start at the same point. One rises, one stays level and one falls.',
    enter: function () { d.at(806, 440, 'f', 1); }, task: function () { d.pose('think'); only(null); },
    choose: function (i, o, shown) { only(null); dot.hide(); TK.pump(0); d.at(806, 440, 'f'); s.sfx.click(); dk.show(); dk.set({ op: 1 }); TK.lamp(0); if (shown) { only(2); TK.pump(1); d.pose('wave'); return; }
      var p = i === 2 ? s.wait(250) : trace(i).then(function () { s.sfx.no(); return dot.shake(); });
      return p.then(function () { return trace(2); }).then(function () { only(2); TK.pump(1); s.sfx.fizz(); d.pose('point'); return s.wait(450); }); },
    right: function () { d.mood('happy'); } };
},

/* 10. dawn */
function (s) {
  s.bg('dawn', L.lab({ time: 'dawn', lamp: false, wall: '#f0d49c' }) + K.window(700, 104, 200, 190, L.sky('dawn', { mx: 800, my: 214 }) + K.hills(262, 40, 2, P.grass)) + '<path d="M700,104L900,104L760,620L440,620Z" fill="' + P.hi + '" opacity=".28"/>'); var TK = tank(s, { dawn: 1 }); TK.pump(1); TK.lamp(1); TK.fish();
  var lf = s.add(loaf()); lf.pivot(640, 470); lf.set({ x: 34 }); s.add([0, 1, 2].map(function (i) { return K.g(K.path('M0,0C-12,-16 10,-28 0,-46C-9,-60 8,-70 2,-84', { s: P.white, w: 8, cls: 'steam' }), { x: 646 + i * 30, y: 372 }); }).join(''), 'fx');
  var j = s.actor('Jonah', { x: 806, y: 690, dir: -1, layer: 'fg', mood: 'happy', pose: 'up' }), d = s.actor('Dr Sorrel', { x: 934, y: 700, dir: -1, layer: 'fg', mood: 'happy' }), m = s.actor('Mote', { x: 622, y: 210, sc: .6 });
  return { alt: 'Dawn. The pump bubbles. Young trout swim through the pondweed. A warm loaf sits on the bench. Jonah, Dr Sorrel and Mote stand in the first sun.',
    say: function () { j.hop(2); d.pose('wave'); }, do: function (done) { j.pose('rest'); s.tap({ x: 590, y: 360, w: 168, h: 112 }, 'The loaf', function () { s.sfx.pop(); lf.to({ sy: .84, sx: 1.08 }, 110).then(function () { return lf.to({ sy: 1, sx: 1 }, 300, 'back'); }); lf.html(loaf(1)); j.pose('up'); d.pose('up'); j.hop(3); d.hop(2); m.fly(640, 250, 300); s.burst(674, 300, 'Yum!').then(done); }); } };
}
] } });

/* =============== pieces: chapter 2 =============== */
function frost() { var r = K.rnd(21), d = '', i; for (i = 0; i < 90; i++) { var x = -40 + i * 15; d += 'M' + x + ',' + (566 + r() * 150 | 0) + 'l4,-10l4,10'; } for (i = 0; i < 34; i++) { var q = -40 + i * 17; d += 'M' + q + ',' + Math.round(486 + r() * 60) + 'l4,-9l4,9'; } return K.path(d, { s: '#dfeeee', w: 3, o: .8 }); }
function band(on) { return '<g' + (on ? ' class="blk b0"' : '') + '>' + K.rect(-15, -30, 30, 17, { f: on ? P.red : '#15261f', w: 4, r: 4 }) + '</g>'; }
function radio() { return K.rect(-15, -34, 30, 52, { f: '#2c3a33', w: 5, r: 5 }) + K.line(-8, -34, -8, -62, { w: 5 }) + K.path('M-7,-24l14,0M-7,-16l14,0', { s: P.hi, w: 4 }); }
function sprout(x, y, s, f) { return 'M' + x + ',' + y + 'l0,' + -22 * s + 'M' + x + ',' + (y - 20 * s) + 'q' + -14 * s + ',' + -12 * s + ' ' + -18 * s + ',0q' + 8 * s + ',' + 8 * s + ' ' + 18 * s + ',0q' + 14 * s + ',' + -12 * s + ' ' + 18 * s + ',0q' + -8 * s + ',' + 8 * s + ' ' + -18 * s + ',0'; }
/* trays of seedlings on a shelf */
function seedRow(x0, x1, y, seed) { var r = K.rnd(seed), d = '', x; for (x = x0 + 12; x < x1 - 8; x += 36) d += sprout(x, y - 20, .8 + r() * .35); return K.path(d, { f: '#5d9a4c', w: 3 }) + K.rect(x0, y - 22, x1 - x0, 22, { f: '#7a4a30', w: 4, r: 3 }); }
function ghFront() {
  var s = L.sky('night', { mx: 1130, my: 60 }) + K.hills(420, 120, 2, '#2c5348'), i; s += K.path('M-60,90L-60,620L1340,620L1340,90Z', { f: '#3f6f66', w: 5, o: .96 });
  [248, 392, 536].forEach(function (y, q) { s += K.rect(-40, y, 1360, 10, { f: '#6f5a3c', w: 4 }); for (i = 0; i < 9; i++) s += seedRow(-30 + i * 150, 104 + i * 150, y, i + q * 9); });
  s += K.rect(-60, 78, 1400, 18, { f: P.paper, pr: 1 }); for (i = 0; i < 9; i++) s += K.line(-22 + i * 166, 90, -22 + i * 166, 616, { w: 9 }) + K.line(-22 + i * 166, 90, -22 + i * 166, 616, { w: 3, s: P.paper }); s += K.path('M-60,90L70,-20M310,90L310,-40M642,90L642,-40M974,90L974,-40M1340,90L1200,-20', { w: 7 }) + K.path('M-60,20L1340,20', { w: 5 });
  s += K.rect(296, 118, 176, 500, { f: '#4f8379', pr: 1 }) + K.rect(314, 140, 140, 210, { f: '#7fb3a6' }) + K.rect(314, 376, 140, 220, { f: '#3d6f8f' }) + K.path('M330,324L424,156M348,340L444,172', { s: '#fff', w: 7, o: .5 }) + K.circ(450, 400, 9, { f: P.hi, w: 4 });
  var f = '', r = K.rnd(3); for (i = 0; i < 150; i++) f += K.circ(r() * 1280, 616 - r() * r() * 110, 1.6 + r() * 2.6, { f: '#eef8f8', w: 0 });
  return s + f + K.rect(-60, 606, 1400, 20, { f: P.stone, pr: 1 }) + K.rect(-60, 626, 1400, 150, { f: '#39664a', w: 0 }) + K.path(Array.apply(0, { length: 46 }).map(function (x, i) { return 'M' + (-30 + i * 30) + ',' + (650 + i * 37 % 60) + 'l5,-12l5,12'; }).join(''), { s: '#dfeeee', w: 3.5 });
}
function redPanel() { var x = 640, A = K.axes({ bg: false, x: 704, y: 288, w: 204, h: 80, x0: 0, x1: 1, y0: 0, y1: 1, xt: [0, 1], xf: function (v) { return v ? '' : ''; } }); return K.rect(x, 72, 348, 418, { f: P.red, pr: 1, r: 10 }) + K.text('Carbon dioxide rising.', x + 174, 110, { size: 29, f: '#fff', font: 'sign' }) + K.text('Cause not known.', x + 174, 146, { size: 31, f: '#fff', font: 'sign' }) + K.rect(652, 160, 324, 196, { f: P.white, pr: 1, r: 4 }) + A.svg + K.text('carbon dioxide in the air', 815, 190, { size: 24.5, weight: 700 }) + K.text('sunset', 704, 320, { size: 26, weight: 700 }) + K.text('time', 810, 346, { size: 26, weight: 700 }) + K.text('midnight', 908, 320, { size: 26, weight: 700 }) + A.line([[0, .14], [1, .9]], {}) + K.text('Roof opens at 02:00\nunless every alarm\ntonight is explained.', x + 174, 396, { size: 31, lh: 36, f: '#fff', font: 'sign' }) + K.circ(x + 174, 62, 12, { f: P.hi, w: 4, cls: 'blk b0' }); }
function ghInside() { var s = K.rect(-40, -40, 1360, 640, { f: '#22404a', w: 0 }) + K.stars(46, 9, 320) + K.hills(470, 110, 2, '#24483f'), i; for (i = 0; i < 9; i++) s += K.line(20 + i * 156, -40, 20 + i * 156, 600, { w: 10 }) + K.line(20 + i * 156, -40, 20 + i * 156, 600, { w: 4, s: '#7f9a92' }); s += K.path('M-40,60L1320,60M-40,318L1320,318', { w: 10 }) + K.path('M-40,60L1320,60M-40,318L1320,318', { w: 4, s: '#7f9a92' }); s += [[-30, 190], [1030, 1290]].map(function (q) { return [300, 430, 540].map(function (y, k) { return K.rect(q[0], y, q[1] - q[0], 10, { f: '#6f5a3c', w: 4 }) + seedRow(q[0] + 8, q[1] - 8, y, k + 4); }).join(''); }).join(''); return s + K.flags(596, 180, { f: '#6f7f72' }); }
/* clear sealed bag standing on 0,0: 124 wide, 150 tall. 0 roots, 1 twig, 2 plastic fern, 3 nothing */
function bag(k) {
  var d = 'M-36,-150L36,-150C40,-136 60,-130 60,-112C55,-84 64,-52 58,-28L63,-2C36,-7 18,2 0,-2C-18,2 -36,-7 -63,-2L-58,-28C-64,-52 -55,-84 -60,-112C-60,-130 -40,-136 -36,-150Z', g = K.path(d, { f: '#dcefe8', w: 0, o: .88 });
  if (k === 0) { var r = ['M0,-112C-4,-80 2,-50 -2,-16', 'M-2,-96C-20,-84 -34,-60 -38,-26', 'M2,-92C22,-80 34,-58 36,-24', 'M-2,-76C-14,-62 -18,-40 -20,-14', 'M2,-70C14,-56 18,-38 18,-14', 'M-26,-66C-36,-60 -42,-50 -46,-44', 'M26,-64C36,-56 42,-48 46,-40'].join(''); g += K.path(r, { w: 12 }) + K.path(r, { w: 5.5, s: '#f2e3c0' }) + K.path('M-16,-112C-10,-120 10,-120 16,-112L10,-100L-10,-100Z', { f: '#c9a56a', w: 4 }); }
  if (k === 1) { var t = 'M-18,-14C-8,-50 2,-84 16,-124M-4,-58C-18,-72 -26,-84 -30,-102M6,-88C18,-92 28,-98 36,-110'; g += K.path(t, { w: 14 }) + K.path(t, { w: 7, s: '#9a6a3a' }) + K.ell(-18, -14, 7, 4, { f: '#f1e0b0', w: 3.5 }) + [[-30, -102], [36, -110], [16, -124], [-12, -44], [4, -74]].map(function (q) { return K.circ(q[0], q[1], 4.5, { f: '#7a4a2a', w: 3 }); }).join(''); }
  if (k === 2) { var s = K.path('M0,-18C-2,-50 -2,-90 4,-130', { w: 5 }), i; for (i = 0; i < 6; i++) { var y = -38 - i * 15, l = 38 - i * 5; s += K.path('M0,' + y + 'L' + -l + ',' + (y - 12) + 'L' + (-l + 4) + ',' + (y - 22) + 'L0,' + (y - 10) + 'L' + (l - 4) + ',' + (y - 22) + 'L' + l + ',' + (y - 12) + 'Z', { f: '#35b887', w: 3.5 }); } g += s + K.rect(-24, -20, 48, 16, { f: '#2f3440', w: 4, r: 3 }); }
  return g + K.path(d, { w: 5 }) + K.path('M-24,-144C-26,-134 -34,-128 -42,-122M-8,-144C-8,-136 -10,-132 -14,-126M8,-144C8,-136 10,-132 14,-126M24,-144C26,-134 34,-128 42,-122M-57,-30l14,-9M57,-30l-14,-9', { w: 2.5, o: .55 }) + K.path('M-50,-108C-46,-88 -52,-66 -50,-48M50,-104l-2,26', { s: '#fff', w: 5, o: .85 }) + K.rect(-44, -160, 88, 14, { f: P.accent, w: 4, r: 4 });
}
/* carbon dioxide meter, centred on x,y. v: '?', 'up', 'same', or 'u' / 's' for an arrow only */
function meter(v, x, y, sure) { var on = v === '?' ? '#9fb3a4' : P.hi, g = K.rect(x - 50, y - 24, 100, 48, { f: P.metal, pr: 1, r: 7 }) + K.rect(x - 42, y - 17, 84, 34, { f: '#1f3329', w: 0, r: 4 }); if (v === 'u') return g + K.arrow(x, y + 15, x, y - 15, { c: P.hi, w: 10, line: false }); if (v === 's') return g + K.path('M' + (x - 20) + ',' + y + 'l40,0', { s: P.hi, w: 9 }); return g + K.text(v, x, y + 10, { size: 28, f: sure ? P.hi : v === '?' ? on : '#b9c9a8' }); }
function kitchenBg(o) {
  var s = K.room({ wall: '#efcf8e', low: '#d8ab62' }), i, t = ''; for (i = 0; i < 15; i++) t += K.rect(-30 + i * 92, 360, 88, 70, { f: i % 2 ? '#f7ecc8' : '#a9c7a4', w: 3 }); s += t;
  if (o.win !== 0) s += K.window(304, 92, 130, 136, L.sky('night', { stars: 130, moon: false }) + K.hills(226, 50, 2, '#2c5348') + K.g(K.path('M-130,0L-130,-130L0,-205L130,-130L130,0Z', { f: '#1b3436' }) + K.path('M-43,0L-43,-180M43,0L43,-180M-130,-66L130,-66M-130,-130L130,-130', { w: 7, s: '#6f8f88' }) + K.circ(0, -214, 16, { f: P.red, w: 5 }), { x: 372, y: 220, sc: .3 }));
  s += K.rect(1060, 250, 190, 300, { f: P.metal, pr: 1, r: 8 }) + K.rect(1084, 330, 142, 120, { f: '#33423a' }) + [1100, 1140, 1180, 1214].map(function (x) { return K.circ(x, 286, 11, { f: P.accent, w: 4 }); }).join('') + K.shelf(1040, 180, 210, K.g(K.path('M-34,0L-30,-46L30,-46L34,0Z', { f: P.accent, w: 5 }) + K.path('M30,-36l34,-8', { w: 9 }), { x: 1100, y: 180 }) + K.jar(1200, 180, .62, { c: '#e8d9a8' }));
  s += K.shelf(30, 200, 200, K.jar(70, 200, .66, { c: '#c98f54' }) + K.jar(134, 200, .66, { c: '#8fae5c', lid: P.blue }) + K.jar(196, 200, .58, { c: P.accent })) + K.rect(40, 300, 170, 250, { f: '#7d9f86', pr: 1 }) + K.rect(54, 316, 142, 218, { w: 4 }) + K.circ(184, 424, 7, { f: P.hi, w: 4 });
  return s + (o.win === 0 ? '' : K.rect(264, 470, 752, 24, { f: P.wood, pr: 1, r: 4 }) + K.rect(280, 494, 720, 82, { f: '#7d9f86', pr: 1 }) + [0, 1, 2, 3].map(function (i) { return K.rect(294 + i * 176, 506, 164, 56, { w: 4, r: 3 }) + K.circ(376 + i * 176, 534, 6, { f: P.hi, w: 3.5 }); }).join(''));
}
function breadLid() { return K.rect(-78, -12, 156, 16, { f: P.metal, pr: 1, r: 5 }) + K.rect(-16, -24, 32, 12, { f: P.metal2, w: 4, r: 4 }); }
function dough(x, y, s, k) { return K.g(K.path('M-84,-84C-110,-120 -74,-166 -34,-160C-16,-182 32,-180 46,-160C84,-164 108,-122 84,-84C90,-66 76,-62 66,-72C40,-60 -40,-60 -66,-72C-78,-60 -92,-68 -84,-84Z', { f: '#f0dcae', pr: 1 }) + K.shade('M46,-160C84,-164 108,-122 84,-84L40,-72C66,-100 66,-130 46,-160Z', 1) + K.path('M-44,-130q8,-10 18,-4M6,-142q10,-6 18,2M-58,-104q6,-6 12,-2', { w: 3.5, o: .6 }) + K.path('M-82,-78L-70,0L70,0L82,-78C50,-62 -50,-62 -82,-78Z', { f: P.metal, pr: 1 }) + K.shade('M30,-66C52,-68 70,-72 82,-78L70,0L30,0Z', 2) + K.path('M-76,-40L76,-40', { w: 3.5, o: .5 }), { x: x, y: y, sc: s }); }
/* deep in the dough: yeast cells (some budding) and gas bubbles */
function doughCells(x, y) { var r = K.rnd(6), s = '<clipPath id="dcl"><circle cx="' + x + '" cy="' + y + '" r="176"/></clipPath>' + K.circ(x, y, 176, { f: '#b98f58', w: 0 }) + '<g clip-path="url(#dcl)">', i; [[-96, -92, 40], [70, -104, 52], [118, 46, 36], [-20, 118, 48], [-130, 52, 30]].forEach(function (q) { s += K.circ(x + q[0], y + q[1], q[2], { f: '#f4e6c2', w: 4 }) + K.path('M' + (x + q[0] - q[2] * .5) + ',' + (y + q[1] - q[2] * .3) + 'q' + q[2] * .2 + ',' + -q[2] * .4 + ' ' + q[2] * .6 + ',' + -q[2] * .4, { s: '#fff', w: 5 }); }); [[-60, -10, 20], [20, -30, -30], [60, 30, 60], [-20, 46, 10], [-90, 108, -20], [84, 112, 30], [0, -120, 80], [-148, -20, 40], [150, -40, 10], [28, 84, -50]].forEach(function (q, i) { s += K.g((i % 3 === 0 ? K.ell(26, -14, 11, 9, { f: '#f2d9a0', w: 4 }) : '') + K.ell(0, 0, 25, 19, { f: '#f2d9a0', w: 4 }) + K.circ(-6, 2, 6, { f: '#c9904a', w: 2.5 }), { x: x + q[0], y: y + q[1], rot: q[2] }); }); return s + '</g>' + K.circ(x, y, 176, { w: 8 }) + K.tag('yeast cells', x + 40, y + 150, { size: 30 }) + K.g(K.moteSVG(), { x: x + 118, y: y + 82, sc: .5 }); }
/* the two bottles. set(p,q): how full each balloon is, 0 to 1 */
function lampTest(s) {
  var X = [536, 752], B = [], BY = 312;
  s.add(K.lamp(536, 86, false)); s.add('<path d="M502,130L570,130L634,470L438,470Z" fill="' + P.hi + '" opacity=".42"/>' + K.circ(536, 128, 13, { f: P.hi, w: 4 }));
  s.add(K.rect(652, 112, 200, 358, { f: P.wood, pr: 1 }) + K.path('M668,128L700,136L736,124L776,138L812,126L838,136L832,190L840,250L830,320L838,392L832,460L668,460L674,400L664,330L674,260L664,190Z', { f: '#1b2a24', w: 5 }) + K.shade('M668,128L700,136L736,124L776,138L812,126L838,136L836,190L668,190Z', 3));
  function bot(i) { var x = X[i]; return K.g(K.path('M-40,0L-40,-98C-40,-114 -14,-118 -14,-138L-14,-152L14,-152L14,-138C14,-118 40,-114 40,-98L40,0Z', { f: P.glass, w: 0 }) + K.path('M-40,0L-40,-98C-40,-114 -16,-118 -14,-132L14,-132C16,-118 40,-114 40,-98L40,0Z', { f: '#d9b874', w: 0 }) + K.path('M-14,-132L14,-132', { s: '#fff', w: 4 }) + K.path('M-40,0L-40,-98C-40,-114 -14,-118 -14,-138L-14,-152L14,-152L14,-138C14,-118 40,-114 40,-98L40,0Z', { w: 5 }) + K.path('M-30,-88L-30,-30', { s: '#fff', w: 5, o: .8 }) + K.circ(4, -50, 24, { f: P.paper, w: 4 }) + K.text(i ? 'Q' : 'P', 4, -38, { size: 34, font: 'sign' }), { x: x, y: 470 }); }
  s.add(bot(0) + bot(1)); s.add(K.g(K.thermo(0, 0, .6, { t: 30, hi: 50, h: 120 }), { x: 622, y: 470 }) + K.g(K.thermo(0, 0, .6, { t: 30, hi: 50, h: 120 }), { x: 814, y: 456 }));
  function bal(o) { return K.path('M-11,6L-11,-4C-14,-22 -46,-44 -46,-80C-46,-112 -24,-130 0,-130C24,-130 46,-112 46,-80C46,-44 14,-22 11,-4L11,6Z', o || { f: P.accent, w: 5 }) + (o ? '' : K.path('M-30,-84C-30,-102 -20,-112 -8,-114', { s: '#fff', w: 6, o: .8 })); }
  function pose(n, x, k) { n.set({ x: x, y: BY + 8, sx: .34 + .66 * k, sy: .62 + .38 * k, rot: 158 * Math.pow(1 - Math.min(1, k * 1.6), 1.4) }); }
  X.forEach(function (x, i) { var n = s.add(bal()); pose(n, x, 0); B.push(n); });
  return { hide: function (v) { B.forEach(function (n) { n.set({ op: v ? 0 : 1 }); }); }, set: function (p, q) { pose(B[0], X[0], p); pose(B[1], X[1], q); }, ghost: function (i, k) { var n = s.add(bal({ f: '#ffffff88', w: 5, dash: '10 8', s: i ? P.paper : P.ink }), 'fx'); pose(n, X[i], k); if (!k) n.set({ x: X[i], rot: 158 }); return n; },
    fizz: function (ms) { X.forEach(function (x) { for (var q = 0; q < 14; q++) (function (q) { var c = s.add(K.circ(0, 0, 3 + q % 3 * 1.5, { f: '#fff', w: 2.5 }), 'mid'), xx = x - 26 + q * 31 % 52; c.set({ op: 0 }); s.wait(q * ms / 15).then(function () { return s.tween(500, function (k) { c.set({ x: k > .7 ? K.lerp(xx, x, (k - .7) / .3) : xx, y: 456 - k * 112, op: 1 }); }, 'lin'); }).then(function () { c.del(); }); })(q); }); } };
}
function tick() { return K.circ(0, 0, 17, { f: P.green, w: 4 }) + K.path('M-8,0L-2,7L9,-7', { s: '#fff', w: 5 }); }
/* icons for the four cards: leaf cell, dough, sprint, stroll */
function cardIcon(i) {
  if (i === 0) return K.path('M-44,30C-44,-20 -8,-44 44,-40C46,8 20,40 -24,34C-10,10 6,-6 24,-20C0,-8 -24,8 -44,30Z', { f: P.green, w: 5 });
  if (i === 1) return K.g(dough(0, 0, .46), { y: 42 });
  var run = i === 2, c = { w: 13 }; return K.circ(run ? 12 : 0, -36, 11, { f: P.ink, w: 0 }) + (run ? K.path('M8,-18L-6,8M8,-16L24,-6L36,-16M4,-14L-16,-16L-22,0M-6,8L14,18L8,42M-6,8L-22,24L-42,20', c) : K.path('M0,-18L0,10M0,-14L12,4M0,-14L-10,4M0,10L12,26L16,44M0,10L-8,26L-14,44', c));
}
function smallPanel() { return K.rect(872, 92, 116, 204, { f: P.red, pr: 1, r: 8 }) + K.rect(880, 102, 100, 42, { f: P.ink, w: 0, r: 4 }) + K.text('01:40', 930, 134, { size: 31, f: P.hi, font: 'num' }) + [0, 1, 2, 3].map(function (i) { var x = 903 + i % 2 * 54, y = 180 + (i >> 1) * 64; return K.rect(x - 24, y - 28, 48, 56, { f: P.white, w: 4, r: 3 }) + K.g(cardIcon(i), { x: x, y: y, sc: .42 }); }).join(''); }
function bigPanel(t) {
  var C = [['Leaf cell at midnight', 'glucose ↓,  oxygen ↓', 'carbon dioxide ↑,  water ↑'], ['Yeast deep in the dough', 'oxygen: none,  glucose ↓', 'ethanol ↑,  carbon dioxide ↑'], ['Leg muscle in a sprint', 'oxygen: running short', 'glucose ↓,  lactic acid ↑'], ['Leg muscle on a stroll', 'oxygen: plenty', 'no other reading']];
  return K.rect(284, 62, 712, 334, { f: P.red, pr: 1, r: 10 }) + K.text('Give a word summary for each card', 300, 99, { size: 31, a: 'l', f: '#fff', font: 'sign' }) + K.rect(884, 69, 102, 40, { f: P.ink, w: 0, r: 4 }) + K.text(t, 935, 100, { size: 31, f: P.hi, font: 'num' }) +
    C.map(function (c, i) { var x = 294 + i % 2 * 349, y = 114 + (i >> 1) * 139; return K.rect(x, y, 343, 133, { f: P.white, w: 4, r: 5 }) + K.text(c[0], x + 12, y + 35, { size: 24.5, a: 'l' }) + K.line(x + 12, y + 46, x + 331, y + 46, { w: 3, o: .4 }) + K.text(c[1], x + 12, y + 79, { size: 25, a: 'l', weight: 700 }) + K.text(c[2], x + 12, y + 113, { size: 25, a: 'l', weight: 700 }) + K.g('<g class="st' + i + '"></g>', { x: x + 320, y: y + 25 }); }).join('');
}
function causePanel() { return K.rect(458, 74, 530, 232, { f: P.red, pr: 1, r: 10 }) + K.rect(470, 86, 112, 44, { f: P.ink, w: 0, r: 4 }) + K.text('01:52', 526, 119, { size: 33, f: P.hi, font: 'num' }) + [0, 1, 2, 3].map(function (i) { var x = 628 + i * 94; return K.rect(x - 38, 86, 76, 82, { f: P.white, w: 4, r: 4 }) + K.g(cardIcon(i), { x: x - 4, y: 124, sc: .58 }) + K.g(tick(), { x: x + 28, y: 158 }); }).join('') + '<g class="blk b0">' + K.rect(474, 190, 498, 100, { f: P.ink, w: 0, r: 5 }) + K.text('GIVE ONE CAUSE FOR\nALL THREE ALARMS.', 723, 232, { size: 37, lh: 43, font: 'sign', f: P.hi }) + '</g>'; }
function muscle() { var x = 734, y = 282; return '<clipPath id="mcl"><circle cx="' + x + '" cy="' + y + '" r="128"/></clipPath>' + K.circ(x, y, 128, { f: '#f3ddc0', w: 0 }) + '<g clip-path="url(#mcl)">' + K.g(K.path('M-74,-150C-88,-90 -70,-50 -48,-20C-52,30 -44,80 -30,150L40,150C46,90 62,40 46,-8C66,-50 76,-100 70,-150Z', { f: '#cf9466', w: 6 }) + K.path('M-52,-150C-66,-96 -48,-56 -22,-30C-10,-70 -12,-110 -16,-150Z', { f: '#c6493c', w: 4.5 }) + K.path('M-6,-150C-4,-100 -6,-66 -10,-30C22,-36 54,-90 50,-150Z', { f: '#d4574a', w: 4.500 }) + K.path('M-36,-8C-44,40 -34,84 -18,120C4,90 10,40 -2,-10Z', { f: '#c6493c', w: 4.5 }) + K.path('M8,-10C22,30 16,80 -2,122C26,112 46,50 34,-8Z', { f: '#d4574a', w: 4.5 }) + K.path('M-46,-130C-54,-96 -42,-66 -26,-48M-32,-136C-38,-100 -30,-76 -20,-58M12,-138C12,-104 8,-76 0,-50M32,-136C30,-104 20,-74 6,-52M-26,6C-30,44 -24,74 -16,98M-12,4C-10,40 -14,70 -14,90M22,10C28,40 20,76 10,98', { s: '#f0a292', w: 4 }), { x: x, y: y }) + '</g>' + K.circ(x, y, 128, { w: 8 }) + K.tag('leg muscle', x, y + 116, { size: 29 }); }
var LINES = ['When the sun rises,\nleaves stop respiring.', 'Without oxygen, yeast\ncan still respire.', 'Under the soil, roots\nrespire at night.'];
function linePage() { var s = K.rect(280, 74, 424, 446, { f: P.white, pr: 1, r: 5 }); LINES.forEach(function (t, i) { s += K.text(t, 304, 138 + i * 148, { size: 35, lh: 42, a: 'l', font: 'sign' }) + (i ? K.line(296, 78 + i * 148, 688, 78 + i * 148, { w: 3, s: P.blue, o: .6 }) : ''); }); return s; }
function evidence(k) { var x = 850, y = 306, s = K.circ(x, y, 97, { f: P.white, w: 6 }); if (k) return s + [-44, 44].map(function (dx, i) { return K.g(K.path('M-22,0L-22,-50C-22,-60 -8,-62 -8,-74L8,-74C8,-62 22,-60 22,-50L22,0Z', { f: '#d9b874', w: 4 }) + K.path('M-7,-72C-10,-84 -26,-96 -26,-116C-26,-134 -12,-144 0,-144C12,-144 26,-134 26,-116C26,-96 10,-84 7,-72Z', { f: P.accent, w: 4 }) + K.text(i ? 'Q' : 'P', 0, -18, { size: 28, font: 'sign' }), { x: x + dx, y: y + 72 }); }).join(''); return s + K.g(bag(0), { x: x - 30, y: y + 72, sc: .84 }) + K.arrow(x + 58, y + 50, x + 58, y - 40, { c: P.accent, w: 15 }); }
/* the trout tank on the bench, its lamp, its weed, its pump */
function weed(x, y, h, sd) { var d = '', i, l = 'M' + x + ',' + y + 'q' + sd * 10 + ',' + -h / 2 + ' ' + sd * 3 + ',' + -h; for (i = 1; i < h / 11; i++) { var yy = y - i * 11, xx = x + sd * 10 * Math.sin(Math.PI * i * 11 / h) * .5 + sd * 3 * i * 11 / h, w = 13 - i * 11 / h * 4; d += 'M' + xx.toFixed(1) + ',' + yy + 'q-8,-9 ' + -w + ',-3M' + xx.toFixed(1) + ',' + yy + 'q8,-9 ' + w + ',-3'; } return K.path(d, { s: P.ink, w: 7 }) + K.path(l + d, { s: '#4f8f3c', w: 4.5 }); }
function tank(s, o) {
  var x = 294, y = 236, w = 222, h = 230, i, wd = '', lampN, pumpN, on = false, acc = 0; for (i = 0; i < 10; i++) wd += weed(x + 20 + i * 20, y + h - 16, 92 + (i * 53 % 74), i % 2 ? 1 : -1);
  s.add(K.rect(x, y, w, h, { f: '#d9efe9', w: 0 }) + K.rect(x, y + 24, w, h - 24, { f: '#7fbfc6', w: 0 }) + K.line(x, y + 24, x + w, y + 24, { s: '#fff', w: 5 }) + K.path('M' + x + ',' + (y + h) + 'l0,-16q30,-8 60,0t60,0t60,0t42,-2l0,18z', { f: P.sand, w: 4 })); s.add(wd); var fl = s.add('');
  s.add(K.rect(x, y, w, h, { w: 7, r: 4 }) + K.path('M' + (x + 14) + ',' + (y + 40) + 'l0,70', { s: '#fff', w: 7, o: .8 }) + K.rect(x - 8, y - 20, w + 16, 22, { f: P.metal2, pr: 1, r: 4 })); lampN = s.add('');
  s.add(K.path('M548,440C548,350 536,212 500,212L488,212L488,' + (y + h - 20), { w: 11 }) + K.path('M548,440C548,350 536,212 500,212L488,212L488,' + (y + h - 20), { w: 4, s: P.metal })); pumpN = s.add(''); var say = s.add(K.tag('Young trout\narrive at dawn', 405, 512, { size: 28 })); if (o && o.dawn) say.hide();
  function pump(v) { on = !!v; pumpN.html(K.rect(524, 424, 58, 46, { f: v ? P.green : P.metal2, pr: 1, r: 8 }) + K.text(v ? 'ON' : 'OFF', 553, 456, { size: 25, f: v ? '#fff' : P.ink })); } pump(0);
  function lamp(v) { lampN.html(K.rect(x + 46, y - 42, w - 92, 24, { f: P.ink, r: 6 }) + K.rect(x + 56, y - 26, w - 112, 8, { f: v ? P.hi : '#55625a', w: 3 }) + (v ? '<path d="M' + (x + 52) + ',' + (y + 2) + 'L' + (x + w - 52) + ',' + (y + 2) + 'L' + (x + w - 8) + ',' + (y + h - 6) + 'L' + (x + 8) + ',' + (y + h - 6) + 'Z" fill="' + P.hi + '" opacity=".34"/>' : '')); } lamp(1);
  s.tick(function (t, dt) { if (!on) return; acc += dt; if (acc < .12) return; acc = 0; var b = s.add(K.circ(0, 0, 3 + Math.random() * 4, { f: '#fff', w: 2.5 }), 'act'); s.tween(1000, function (k) { b.set({ x: 484 + Math.sin(k * 9) * 7, y: y + h - 22 - k * (h - 50), op: 1 }); }, 'lin').then(function () { b.del(); }); });
  return { pump: pump, lamp: lamp, fish: function () { fl.html([0, 1, 2, 3, 4].map(function (i) { return '<g class="f' + i + '">' + trout() + '</g>'; }).join('')); var F = fl.qa('g[class^="f"]'); s.tick(function (t) { F.forEach(function (f, i) { var a = t * (.5 + i * .09) + i * 1.7, dx = Math.cos(a); f.setAttribute('transform', 'translate(' + (x + w / 2 + Math.sin(a) * 68).toFixed(1) + ',' + (y + 62 + i * 30 + Math.sin(a * 2.3) * 6).toFixed(1) + ') scale(' + (dx < 0 ? -.62 : .62) + ',.62)'); }); }); } };
}
function trout() { return K.path('M-34,0L-56,-15L-52,0L-56,15Z', { f: '#b98f58', w: 4 }) + K.path('M-38,0C-20,-20 20,-20 44,-2C22,16 -18,16 -38,0Z', { f: '#c9a567', w: 4.5 }) + K.path('M-28,2C-6,8 18,8 36,2', { s: '#e29a86', w: 5 }) + K.path('M-6,-15L6,-26L12,-15Z', { f: '#b98f58', w: 3.5 }) + [[-16, -6], [-4, -9], [8, -8], [18, -7], [0, -3]].map(function (q) { return K.circ(q[0], q[1], 2.2, { f: P.ink, w: 0 }); }).join('') + K.circ(33, -4, 3.2, { f: P.ink, w: 0 }); }
/* three lines from one point: 0 rises, 1 level, 2 falls */
function oxyGraph() { var Y0 = .52, E = [.94, .52, .1], A = K.axes({ bg: false, x: 664, y: 316, w: 274, h: 186, x0: 0, x1: 9, y0: 0, y1: 1, padl: 76, padt: 52, padb: 78, xt: [0, 9], xf: function (v) { return v ? '6 am' : '9 pm'; }, yt: [.06, .94], yf: function (v) { return v > .5 ? 'high' : 'low'; }, xl: 'time' }); return { svg: K.rect(588, 78, 402, 316, { f: P.white, pr: 1, r: 4 }) + A.svg + K.text('oxygen in the water', 802, 110, { size: 28 }) + E.map(function (e, i) { return A.line([[0, Y0], [9, e]], { cls: 'ln' + i, w: 7 }); }).join('') + K.circ(A.X(0), A.Y(Y0), 8, { f: P.ink, w: 0 }), at: function (k, t) { return [A.X(t), A.Y(Y0 + (E[k] - Y0) * t / 9)]; } }; }
function loaf(cut) { return K.path('M560,470C548,440 552,410 578,404C586,378 694,378 702,404C728,410 732,440 720,470Z', { f: '#c8843e', pr: 1 }) + K.path('M600,392C606,404 604,412 600,420M636,386C642,400 640,408 636,416M672,390C678,402 676,410 672,418', { w: 5, s: '#f2d9a0' }) + K.shade('M680,384C694,388 700,396 702,404C728,410 732,440 720,470L676,470C696,440 694,410 680,384Z', 2) + (cut ? K.path('M560,470C548,440 552,410 578,404C600,410 606,444 596,470Z', { f: '#f6e6c0', w: 5 }) + [[572, 430], [584, 446], [578, 456], [588, 428]].map(function (q) { return K.ell(q[0], q[1], 4, 3, { f: '#dcc08a', w: 0 }); }).join('') : ''); }

/* =============== pieces: chapter 1 =============== */
function hut(x, y, s, o) { return K.g('<clipPath id="hutc"><path d="M-230,-330H200V-170H113V20H-230Z"/></clipPath><g clip-path="url(#hutc)">' + L.station(0, 0, 1, o) + '</g>' + K.line(110, -172, 110, -14, { w: 5 }), { x: x, y: y, sc: s }); }
function glasshouse(x, y, s, o) { o = o || {}; var i, g = K.path('M-130,0L-130,-130L0,-205L130,-130L130,0Z', { f: o.dark ? '#3f6f78' : P.glass, pr: 1 }); for (i = 0; i < 9; i++) g += K.path('M' + (-112 + i * 28) + ',-8q-12,-20 -2,-34q12,14 2,34', { f: P.green, w: 3 }); g += K.path('M-86,0L-86,-155M-43,0L-43,-180M43,0L43,-180M86,0L86,-155M0,-205L0,-126M-130,-66L130,-66M-130,-130L130,-130', { w: 4 }) + K.rect(-26, -96, 52, 96, { f: '#3d6f8f', w: 5 }) + K.rect(-16, -86, 32, 46, { f: o.dark ? '#5f8f90' : P.glass, w: 4 }) + K.rect(-142, -8, 284, 14, { f: P.stone, pr: 1 }); return K.g(g, { x: x, y: y, sc: s }); }
function yard(s) { s.bg('yard', L.valley({ river: 1, sun: false }) + hut(392, 574, .74) + glasshouse(546, 586, .52)); }
/* a willow. Its foot is at 0,0; crown top at about -345. Hanging clumps, back ones darker */
function clump(cx, top, w, h, f, seed) { var r = K.rnd(seed), x0 = cx - w / 2, x1 = cx + w / 2, yb = top + h * .5, n = Math.round(w / 19), q = w / n, i, d = 'M' + x0 + ',' + yb + 'C' + (x0 - 4) + ',' + (top + h * .1) + ' ' + (cx - w * .3) + ',' + top + ' ' + cx + ',' + top + 'C' + (cx + w * .3) + ',' + top + ' ' + (x1 + 4) + ',' + (top + h * .1) + ' ' + x1 + ',' + yb, st = ''; for (i = 0; i < n; i++) { var a = x1 - i * q, b = a - q, m = (a + b) / 2, t = top + h * (.72 + r() * .28), up = i === n - 1 ? yb : top + h * (.52 + r() * .1); d += 'C' + (a + 2).toFixed(1) + ',' + (t - 30).toFixed(1) + ' ' + (m + 4).toFixed(1) + ',' + t.toFixed(1) + ' ' + m.toFixed(1) + ',' + t.toFixed(1) + 'C' + (m - 5).toFixed(1) + ',' + t.toFixed(1) + ' ' + (b - 1).toFixed(1) + ',' + (t - 34).toFixed(1) + ' ' + b.toFixed(1) + ',' + up.toFixed(1); st += 'M' + m.toFixed(1) + ',' + (t - 16).toFixed(1) + 'Q' + (m + (cx - m) * .1).toFixed(1) + ',' + (top + h * .4).toFixed(1) + ' ' + (m + (cx - m) * .35).toFixed(1) + ',' + (top + h * .2).toFixed(1); } return K.path(d + 'Z', { f: f, w: 4.5 }) + K.path(st, { s: K.darker(f, .74), w: 3 }); }
function willow(x, y, s, o) {
  o = o || {}; var f = o.f || P.green, d1 = K.darker(f, .78), lt = '#7cae52';
  var r = ''; if (o.roots) [[-64, 52], [-36, 74], [-12, 86], [14, 78], [40, 80], [68, 50], [-50, 30], [54, 26]].forEach(function (p) { var e = 'M0,-8C' + p[0] * .2 + ',' + p[1] * .5 + ' ' + p[0] * .9 + ',' + p[1] * .3 + ' ' + p[0] + ',' + p[1]; r += K.path(e, { w: 13 }) + K.path(e, { w: 6, s: '#a8794a' }); });
  return K.g(r + clump(-62, -300, 118, 196, d1, 3) + clump(66, -306, 116, 200, d1, 5) + clump(2, -290, 90, 150, d1, 8) + K.path('M-15,0C-12,-50 -18,-110 -14,-170C-30,-200 -56,-214 -70,-222L-62,-232C-40,-226 -18,-212 -4,-196C0,-220 2,-244 2,-262L14,-262C14,-236 12,-214 10,-194C24,-210 44,-222 62,-228L68,-218C46,-208 24,-190 16,-164C18,-110 10,-50 17,0Z', { f: P.wood2, pr: 1 }) + K.path('M-4,-20L-6,-90M6,-40L5,-100', { w: 3, o: .5 }) + clump(-96, -268, 72, 222, f, 11) + clump(98, -276, 70, 212, f, 2) + clump(-44, -326, 104, 156, f, 7) + clump(50, -332, 100, 150, f, 13) + clump(4, -348, 92, 118, lt, 4) + K.shade('M84,-274C128,-268 136,-200 133,-170L128,-90C110,-60 96,-100 92,-160Z', 2), { x: x, y: y, sc: s });
}
function crane() { var i, t = ''; for (i = 0; i < 9; i++) t += 'M942,' + (130 + i * 56) + 'L968,' + (158 + i * 56) + 'L942,' + (186 + i * 56); return K.rect(720, 82, 290, 20, { f: P.accent2, pr: 1 }) + K.path('M955,46L760,82M955,46L1008,82', { w: 5 }) + K.path('M948,46L962,46L966,90L944,90Z', { f: P.accent2 }) + K.rect(940, 102, 30, 540, { f: P.accent2, pr: 1 }) + K.path(t, { w: 4 }) + K.rect(984, 92, 46, 46, { f: P.metal2, pr: 1 }) + K.rect(896, 634, 118, 26, { f: P.stone, pr: 1, r: 4 }) + K.circ(955, 470, 24, { f: P.metal, pr: 1 }) + K.path('M955,470l22,-26', { w: 9 }) + K.circ(979, 441, 8, { f: P.accent, w: 4 }) + K.circ(790, 106, 13, { f: P.metal }); }
/* tub at x 790. lift 0: tree stands in it; 1: tree hangs clean */
function tubSet(s, up) {
  s.add(crane()); var rope = s.add(''), TY = 556;
  if (up) s.add(K.ell(790, 552, 94, 15, { f: '#4a3a28', w: 5 })); else s.add(K.ell(790, 552, 94, 15, { f: '#7a5a38', w: 5 }));
  var T = s.add(willow(0, 0, .92, { roots: 1 })), y = up ? -104 : 0;
  s.add(K.path('M694,552L706,640Q790,654 874,640L886,552C850,572 730,572 694,552Z', { f: P.wood, pr: 1 }) + K.shade('M830,566L886,552L874,640L824,648Z', 2) + K.path('M699,588C740,604 840,604 881,588M704,622C744,636 836,636 877,622', { w: 7 }) + K.path('M738,566l4,78M790,570l0,80M842,566l-4,78', { w: 3, o: .5 }));
  var lidL, lidR, holes = function (k) { return [18, 40, 62, 82].map(function (v, i) { return K.ell(k * v, i % 2 ? -4 : 4, 4, 2.4, { f: P.ink, w: 0 }); }).join(''); };
  if (!up) { lidL = s.add(K.path('M-5,-17A98,17 0 0,0 -5,17L-5,7A14,8 0 0,1 -5,-7Z', { f: P.metal, pr: 1 }) + holes(-1)); lidR = s.add(K.path('M5,-17A98,17 0 0,1 5,17L5,7A14,8 0 0,0 5,-7Z', { f: P.metal, pr: 1 }) + holes(1)); lidL.set({ x: 790, y: 548 }); lidR.set({ x: 790, y: 548 }); }
  else s.add(K.g(tinLid(), { x: 716, y: 606 }));
  function put(dy) { T.set({ x: 790, y: TY + dy }); rope.html(K.path('M790,106L790,' + (TY + dy - 300), { w: 7 }) + K.path('M790,' + (TY + dy - 318) + 'l-18,24M790,' + (TY + dy - 318) + 'l18,24', { w: 5 })); } put(y);
  return { lift: function (ms) { return s.tween(ms, function (k) { put(-104 * k); }); }, open: function (ms) { lidL.to({ x: 700, y: 640, rot: -62 }, ms); return lidR.to({ x: 884, y: 640, rot: 62 }, ms); } };
}
function tinLid() { var i, h = ''; for (i = 0; i < 14; i++) { var a = i / 14 * 6.283, r = i % 2 ? 34 : 24; h += K.circ(Math.cos(a) * r, Math.sin(a) * r, 3.6, { f: P.ink, w: 0 }); } return K.circ(0, 0, 47, { f: P.metal, pr: 1 }) + h + K.circ(0, 0, 11, { f: '#4a3a28', w: 4 }) + K.path('M-36,-18A40,40 0 0,1 -12,-39', { s: '#fff', w: 5 }); }
function crumb(s, x, y, t) { var c = s.add(K.circ(0, 0, 6, { f: '#7a5a38', w: 3 }), 'fg'); c.set({ x: x, y: y, op: 0 }); s.wait(400 + t).then(function () { return s.tween(520, function (k) { c.set({ x: x, y: y - 40 * Math.sin(k * 3.14) + k * 90, op: k > .8 ? (1 - k) * 5 : 1 }); }, 'in'); }).then(function () { c.del(); }); }
function massBoard(x, y) { var c1 = x + 134, c2 = c1 + 132, W = 376, z = { size: 30 }; return K.rect(x, y, W, 170, { f: P.white, pr: 1, r: 4 }) + K.rect(x, y, W, 66, { f: P.ink, r: 4 }) + K.text('five years\nago', c1 + 66, y + 28, { size: 26, f: P.paper }) + K.text('now', c2 + 55, y + 42, { size: 28, f: P.paper }) + K.path('M' + c1 + ',' + y + 'l0,170M' + c2 + ',' + y + 'l0,170M' + x + ',' + (y + 118) + 'l' + W + ',0', { w: 4 }) + K.text('Dry soil', x + 67, y + 102, { size: 28 }) + K.text('90.0 kg', c1 + 66, y + 102, z) + K.text('89.9 kg', c2 + 55, y + 102, { size: 28 }) + K.text('Tree', x + 67, y + 154, { size: 28 }) + K.text('2 kg', c1 + 66, y + 154, z) + K.text('62 kg', c2 + 55, y + 154, z); }
var HEAP = 'M446,464C470,440 492,392 522,362C540,342 580,338 600,360C630,392 650,440 676,464Z';
function heap() { var r = K.rnd(4), d = '', i; for (i = 0; i < 34; i++) { var k = r(), x = 560 + (r() - .5) * 190 * (1 - k * .75), y = 456 - k * 96; d += K.ell(x, y, 3 + r() * 5, 2.5 + r() * 3, { f: i % 3 ? '#5f4429' : '#a98258', w: 0 }); } return K.path(HEAP, { f: '#7f5c39', pr: 1 }) + d + K.shade('M600,360C630,392 650,440 676,464L590,464C620,430 620,390 600,360Z', 2); }
function pencil() { return K.path('M-26,-6L20,-6L34,0L20,6L-26,6Z', { f: P.accent2, w: 4 }) + K.path('M20,-6L34,0L20,6Z', { f: P.paper, w: 4 }) + K.rect(-34, -6, 10, 12, { f: P.rose, w: 4 }); }
function lab(s) { s.bg('lab', L.lab({ lamp: false })); }
function page(x, y, w, h) { var i, t = ''; for (i = 0; i < 5; i++) t += K.line(x + 30, y + 46 + i * 32, x + w - 12, y + 46 + i * 32, { w: 2.5, s: P.blue, o: .5 }); for (i = 0; i < 6; i++) t += K.circ(x + 14, y + 20 + i * (h - 40) / 5, 5, { f: P.ink, w: 0 }); return K.rect(x, y, w, h, { f: P.white, pr: 1, r: 5 }) + t; }
function oven(x, y) { return K.g(K.rect(-88, -160, 176, 160, { f: P.metal, pr: 1, r: 8 }) + K.rect(-72, -128, 112, 108, { f: '#f0b56a', w: 5 }) + K.path('M-72,-92L40,-92M-72,-56L40,-56', { w: 4 }) + K.rect(-72, -34, 112, 14, { f: P.accent, w: 4 }) + K.path('M-72,-128L-116,-142L-116,-8L-72,-20Z', { f: P.metal2, w: 5 }) + K.circ(64, -104, 11, { f: P.accent, w: 4 }) + K.circ(64, -66, 11, { f: P.paper, w: 4 }) + K.shadeR(46, -156, 40, 152, 1), { x: x, y: y }); }
function branch() { var d = 'M-78,10C-40,0 20,4 78,-10M-34,3C-20,-14 -4,-22 14,-26M8,2C24,14 42,16 58,16M34,-4C44,-16 58,-24 72,-28'; return K.path(d, { w: 15 }) + K.path(d, { w: 7, s: '#c89a5e' }); }
/* a test box, standing on 0,0: 116 wide, 140 tall */
function testbox(k, o) {
  o = o || {}; var big = k === 'P' || k === 'Q', dry = k === 'T', g = K.rect(-56, -124, 112, 124, { f: P.glass, r: 4 });
  g += K.rect(-36, -140, 72, 16, { f: P.metal, w: 4, r: 4 }) + K.rect(-26, -126, 52, 8, { f: P.hi, w: 3 });
  g += k === 'Q' ? K.rect(-26, -34, 52, 30, { f: P.blue, w: 4, r: 4 }) : K.path('M-28,-34L28,-34L22,-4L-22,-4Z', { f: P.accent, w: 4 }) + K.ell(0, -34, 28, 6, { f: dry ? '#d8bd8c' : '#6d4c2e', w: 4 }) + (dry ? K.path('M-16,-36l8,4l4,-5M6,-36l6,4', { w: 2.5 }) : '');
  g += cutting(k);
  if (k === 'R') g += K.path('M-62,-130L62,-130L66,-40C50,-32 40,-46 24,-38C8,-32 -8,-46 -26,-38C-40,-32 -52,-44 -66,-38Z', { f: '#22302a', w: 4, cls: 'clth', o: o.open ? .35 : 1 });
  if (k === 'S') g += K.path('M56,-58L70,-58M70,-34L56,-34', { w: 6 }) + K.rect(62, -84, 20, 74, { f: P.glass, w: 4, r: 8 }) + [-72, -60, -48, -36, -24].map(function (y, i) { return K.circ(69 + i % 2 * 6, y, 4.6, { f: '#fff', w: 2.5 }); }).join('');
  return g + K.g(K.rect(-45, -116, 90, 76, { f: P.paper, w: 4, r: 3 }) + K.text(k, 0, -64, { size: 50, font: 'sign' }), { cls: 'card' });
}
function cutting(k) { var big = k === 'P' || k === 'Q', f = k === 'R' ? '#dfe0a6' : k === 'T' ? '#b9a86a' : P.green, h = big ? 82 : 40, n = big ? 6 : 2, g = K.path('M0,-36C3,' + (-36 - h * .4) + ' -3,' + (-36 - h * .7) + ' 0,' + (-36 - h), { w: 4 }), i; for (i = 0; i < n; i++) { var y = -36 - h * (i + 1) / (n + .4), q = k === 'T' ? 14 : -10; g += leaf(0, y, 24, -1, q, f) + leaf(0, y, 24, 1, q, f); } return g; }
function leaf(x, y, l, sd, dy, f) { return K.path('M' + x + ',' + y + 'q' + sd * l * .4 + ',' + (dy - 7) + ' ' + sd * l + ',' + dy + 'q' + -sd * l * .5 + ',' + 9 + ' ' + -sd * l + ',' + -dy + 'Z', { f: f, w: 3 }); }
function shelfRow(sc, x0, x1, y) { return K.rect(x0 - 34, y, x1 - x0 + 42, 13, { f: P.wood, pr: 1 }) + ['P', 'Q', 'R', 'S', 'T'].map(function (k, i) { return K.g(testbox(k).replace('class="card"', 'class="card2"'), { x: x0 + 6 + i * (x1 - x0 - 40) / 4, y: y, sc: sc }); }).join(''); }
/* the results table: 530 wide, 300 tall with its note */
function boxTable(x, y) {
  var C = [64, 226, 120, 120], X = [x, x + 64, x + 290, x + 410], W = 530, R = [['P', 'nothing', '3 g', '9 g', 36], ['Q', 'soil (minerals\nput in the water)', '3 g', '9 g', 60], ['R', 'light', '3 g', '3 g', 36], ['S', 'carbon dioxide', '3 g', '3 g', 36], ['T', 'water', '3 g', '3 g', 36]], yy = y + 58, s = K.rect(x, y, W, 262, { f: P.white, pr: 1, r: 4 }) + K.rect(x, y, W, 58, { f: P.ink, r: 4 }) + K.text('box', x + 32, y + 38, { size: 26, f: P.paper }) + K.text('left out', x + 177, y + 38, { size: 26, f: P.paper }) + K.text('dry mass\nbefore', x + 350, y + 25, { size: 25, f: P.paper, lh: 25 }) + K.text('dry mass\nafter', x + 470, y + 25, { size: 25, f: P.paper, lh: 25 });
  R.forEach(function (r, j) { if (j) s += K.line(x, yy, x + W, yy, { w: 3, o: .5 }); r.slice(0, 4).forEach(function (t, i) { var two = t.indexOf('\n') > 0; s += K.text(t, X[i] + C[i] / 2, yy + r[4] / 2 + (two ? -3 : 9.5), { size: two ? 25 : 27, lh: 26, weight: i ? 700 : 900 }); }); yy += r[4]; });
  return s + K.path(X.slice(1).map(function (v) { return 'M' + v + ',' + y + 'L' + v + ',' + (y + 262); }).join(''), { w: 3 }) + K.rect(x, y + 262, W, 64, { f: P.paper, w: 4, r: 4 }) + K.text('Before: found by drying a matching cutting\non day 1. Masses to the nearest gram.', x + W / 2, y + 288, { size: 25, lh: 28, weight: 700 });
}
function icons1() { return [K.path('M-46,30C-34,10 -20,-24 0,-26C22,-24 34,10 46,30Z', { f: '#7f5c39' }) + K.path('M-18,14l8,0M6,4l8,0M18,20l8,0', { w: 5 }), K.circ(0, 0, 22, { f: P.hi }) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i * .785; return K.line(Math.cos(a) * 32, Math.sin(a) * 32, Math.cos(a) * 45, Math.sin(a) * 45, { w: 7 }); }).join(''), K.path('M-44,-10C-30,-26 -14,6 0,-10S30,-26 44,-10M-44,16C-30,0 -14,32 0,16S30,0 44,16', { w: 8 }), K.path('M0,-42C22,-10 32,4 30,18C26,46 -26,46 -30,18C-32,4 -22,-10 0,-42Z', { f: P.blue })]; }
function tableButton(s, x, y) { var t = null, b = s.button(x || 640, y || 88, 'Box table', function () { if (t) { t.del(); t = null; } else { t = s.add(K.rect(366, 178, 548, 348, { f: P.accent2, pr: 1, r: 8 }) + boxTable(375, 188), 'ui'); b.front(); } }, { size: 28, f: P.accent2, c: P.ink }); return b; }

/* the leaf from below, with its tiny holes */
function underLeaf() { var d = 'M300,262C380,130 760,96 984,206C900,330 470,392 300,262Z', r = K.rnd(8), h = '', i; for (i = 0; i < 26; i++) { var x = 380 + r() * 500, y = 200 + r() * 110; if (Math.hypot(x - 640, y - 262) < 70 || (x < 470 && y < 230) || (x > 800 && y > 280)) continue; h += K.ell(x, y, 7, 4, { f: '#3d5f2c', w: 0 }); }
  return K.path('M984,206C1040,196 1120,150 1320,70', { w: 24 }) + K.path('M984,206C1040,196 1120,150 1320,70', { w: 14, s: P.wood2 }) + K.path(d, { f: '#a5c96a', pr: 1 }) + K.path('M984,206C760,214 520,236 300,262', { s: '#5f8a3a', w: 9 }) + K.path('M860,212C820,180 780,160 730,146M740,222C690,190 640,170 580,164M620,232C570,206 520,196 470,196M800,218C780,250 740,284 700,306M670,226C640,262 600,296 560,318M550,238C520,266 490,288 450,304', { s: '#5f8a3a', w: 5 }) + K.shade('M984,206C900,330 470,392 300,262C480,330 820,300 984,206Z', 1) + h + K.path('M606,262C620,238 660,238 674,262C660,286 620,286 606,262Z', { f: '#c8e08c', w: 5 }) + K.ell(640, 262, 17, 9, { f: P.ink, w: 0 }) + K.tag('a tiny hole', 640, 322, { size: 28 }) + [0, 1, 2].map(function (i) { return K.arrow(392 + i * 60, 96 + i * 8, 420 + i * 60, 150 + i * 2, { c: P.hi, w: 9 }); }).join(''); }
function chl(x, y, r, n) { return K.g(K.ell(0, 0, 25, 15, { f: n ? '#4f8f48' : '#5f9f3c', w: 4 }) + K.path('M-11,-6l0,12M0,-8l0,16M11,-6l0,12', { w: 3.5, o: .6 }), { x: x, y: y, rot: r }); }
var CH = [[520, 196, -18], [584, 184, 4], [652, 182, 0], [720, 186, 8], [770, 214, 50], [506, 250, 80], [508, 320, 95], [520, 388, 50], [584, 410, 6], [652, 414, -3], [716, 408, -12], [768, 372, -60], [776, 292, 92], [566, 232, 30], [716, 236, -24], [724, 356, 30]];
/* one cell in its clear bubble. Box x 430-850, y 126-480 */
function cellBody(n) { var wl = n ? '#93b38c' : '#c9dc8c', cy = n ? '#47695d' : '#e6f0c0'; return K.rect(472, 152, 336, 292, { f: wl, r: 44, w: 6 }) + K.rect(486, 166, 308, 264, { f: cy, r: 34, w: 3.5 }) + K.path('M560,262C560,222 720,222 722,268C728,330 712,368 644,366C572,368 556,326 560,262Z', { f: n ? '#55818c' : '#cfe8ea', w: 4 }) + K.g(K.circ(0, 0, 25, { f: n ? '#8f7a8f' : '#e3b9c0', w: 4 }) + K.circ(4, -3, 8, { f: n ? '#5f4a66' : '#b9788a', w: 0 }), { x: 560, y: 356 }) + CH.map(function (c) { return chl(c[0], c[1], c[2], n); }).join(''); }
function cellView() {
  var i, nb = ''; [[150, 60], [150, 380], [510, -170], [860, 60], [860, 380], [510, 470], [150, -260], [860, -260]].forEach(function (q) { nb += K.rect(q[0] - 20, q[1], 336, 296, { f: '#bcd67e', r: 44, w: 4, s: '#8fae58' }); for (i = 0; i < 8; i++) { var a = i * .785; nb += K.ell(q[0] + 148 + Math.cos(a) * 118, q[1] + 148 + Math.sin(a) * 100, 22, 13, { f: '#9cc063', w: 0 }); } });
  return K.rect(-60, -60, 1400, 840, { f: '#a9c968', w: 0 }) + nb + K.rect(430, 126, 420, 356, { f: '#ffffff88', r: 120, w: 5, s: '#4f9fb0' }) + K.path('M462,232C464,190 490,164 530,156', { s: '#fff', w: 8 }) + cellBody() +
    [[548, 88, 584, 166], [650, 100, 652, 164], [750, 88, 722, 168]].map(function (a) { return K.arrow(a[0], a[1], a[2], a[3], { c: P.hi, w: 11 }); }).join('') + K.tag('light from the Sun', 650, 92, { size: 28, bg: P.hi }) + K.line(560, 490, 566, 440, { w: 4 }) + K.tag('cell wall', 540, 508, { size: 28 }) + K.path('M640,300L596,402', { w: 4 }) + K.path('M650,300L712,246', { w: 4 }) + K.tag('green parts', 642, 302, { size: 27 }) + K.tag('not to scale', 784, 518, { size: 27 });
}
/* gauge with a level and an arrow. 130 x 170 */
function gauge(n, x, y, up, o) { o = o || {}; var h = up > 0 ? 26 : 70, two = n.indexOf('\n') > 0, b = y + 158; return K.rect(x, y, 130, 170, { f: P.white, pr: 1, r: 8 }) + K.text(n, x + 65, y + (two ? 30 : 44), { size: 27, lh: 29 }) + K.rect(x + 24, b - 84, 28, 84, { f: P.metal, w: 4, r: 4 }) + '<rect class="lv" data-b="' + b + '" x="' + (x + 26) + '" y="' + (b - h) + '" width="24" height="' + h + '" fill="' + P.accent + '"/>' + K.g(up > 0 ? K.arrow(x + 91, b, x + 91, b - 82, { c: P.ink, w: 14, line: false }) : K.arrow(x + 91, b - 82, x + 91, b, { c: P.ink, w: 14, line: false }), { cls: 'ar' }); }

/* the chalk wall */
var SLOT = [[362, 292], [530, 292], [750, 292], [918, 292], [640, 178]];
function wall(s) { var i, j, r = K.rnd(12), g = ''; for (j = 0; j < 9; j++) { var x = -60 + (j % 2) * -50; while (x < 1320) { var w = 96 + r() * 70; g += K.rect(x, 34 + j * 68, w - 4, 64, { f: r() > .8 ? '#566b5c' : '#4d6154', w: 0, r: 9 }); x += w; } } s.bg('wall', L.sky('day', { sun: false }) + K.rect(-40, 22, 1360, 580, { f: '#3c4d43', w: 6 }) + g + K.rect(-50, 8, 1380, 24, { f: P.stone, pr: 1 }) + K.grass(622, 140) + K.g(willow(0, 0, .9), { x: 110, y: 640 }) + K.bush(1160, 640, 1.2)); }
function sumFrame() { var c = { s: P.paper, w: 5, dash: '14 9', r: 8 }, t = { f: P.paper, size: 52, font: 'sign' }; return SLOT.map(function (q) { return K.rect(q[0] - 65, q[1] - 44, 130, 88, c); }).join('') + K.text('+', 446, 310, t) + K.text('+', 834, 310, t) + K.path('M606,292L672,292M654,274L674,292L654,310', { s: P.paper, w: 9 }) + K.path('M640,226L640,272', { s: P.paper, w: 5, dash: '4 10' }) + K.text('energy from', 640, 122, { f: P.paper, size: 32, font: 'sign' }); }
function tile(t, lit) { var w = t.split(' ').join('\n'), two = w !== t, c = lit ? P.hi : P.paper; return K.rect(-59, -38, 118, 76, { f: c, pr: 1, r: 7 }) + K.text(w, 0, two ? -5 : 10, { size: 28, lh: 29 }); }
function chalkWord() { return K.text('photosynthesis', 858, 176, { size: 35, font: 'sign', f: P.hi }) + K.path('M740,192C800,184 900,186 976,190', { s: P.hi, w: 5 }); }
/* an old book, open at a drawing of a man and a willow in a tub */
function book() {
  var man = K.path('M-16,0L-14,-40L14,-40L16,0Z', { f: '#3b3a44', w: 3.5 }) + K.path('M-20,-38C-24,-70 -16,-88 0,-88C16,-88 24,-70 20,-38Z', { f: '#5a4a62', w: 3.5 }) + K.path('M18,-76L40,-62L36,-54L16,-62Z', { f: '#5a4a62', w: 3.5 }) + K.circ(0, -104, 15, { f: '#eac6a0', w: 3.5 }) + K.ell(0, -88, 22, 7, { f: '#fff', w: 3.5 }) + K.path('M-5,-94L5,-94L0,-82Z', { f: '#6b4a2e', w: 3 }) + K.path('M-16,-106C-18,-94 -14,-92 -12,-94M16,-106C18,-94 14,-92 12,-94', { w: 5, s: '#6b4a2e' }) + K.path('M-28,-112L28,-112L14,-118L12,-140L-12,-140L-14,-118Z', { f: '#2e2c34', w: 3.5 }) + K.circ(-2, -106, 1.8, { f: P.ink, w: 0 }) + K.circ(7, -106, 1.8, { f: P.ink, w: 0 });
  var tub = K.path('M-26,0L-30,-26L30,-26L26,0Z', { f: P.wood, w: 3.5 }) + K.g(willow(0, 0, .31), { x: 0, y: -24 });
  return K.path('M452,404C520,382 590,384 640,408C690,384 760,382 828,404L828,566C760,546 690,548 640,572C590,548 520,546 452,566Z', { f: P.wood2, pr: 1 }) + K.path('M464,398C524,378 592,380 640,402L640,560C592,540 524,538 464,556Z', { f: '#f3e3b4', w: 5 }) + K.path('M816,398C756,378 688,380 640,402L640,560C688,540 756,538 816,556Z', { f: '#f3e3b4', w: 5 }) + K.g(man, { x: 522, y: 532, sc: .92 }) + K.g(tub, { x: 588, y: 530 }) + [424, 444, 464].map(function (y, i) { return K.path('M664,' + (y + 4) + 'C700,' + (y - 6) + ' 750,' + (y - 8) + ' ' + [796, 790, 760][i] + ',' + (y - 4), { w: 4, o: .5 }); }).join('');
}

/* young willows: 0 = pale and spindly, 1 = green */
function sapling(x, y, s, g) { var f = g ? '#86c24e' : '#d8d99c', d = '', i, n = g ? 6 : 4, l = g ? 17 : 10; for (i = 0; i < n; i++) { var yy = -14 - i * (g ? 9 : 12), a = i % 2 ? 1 : -1; d += 'M0,' + yy + 'q' + a * l * .4 + ',' + -9 + ' ' + a * l + ',' + (g ? -5 : 2) + 'q' + -a * l * .4 + ',8 ' + -a * l + ',' + (g ? 5 : -2) + 'z'; if (g) d += 'M0,' + (yy - 3) + 'q' + -a * l * .4 + ',' + -9 + ' ' + -a * l + ',' + -5 + 'q' + a * l * .4 + ',8 ' + a * l + ',5z'; } return K.g(K.path('M0,0C2,-24 ' + (g ? '-2' : '5') + ',-44 ' + (g ? '0' : '-3') + ',-66', { w: g ? 4 : 2.5, s: g ? P.wood2 : '#8d8a52' }) + '<path d="' + d + '" fill="' + f + '" stroke="' + P.ink + '" stroke-width="2"/>', { x: x, y: y, sc: s }); }
function pot(x, y, s, g) { return K.g(sapling(0, -20, 1, g) + K.path('M-15,-22L15,-22L11,0L-11,0Z', { f: P.accent, w: 3 }) + K.ell(0, -22, 15, 3.5, { f: '#4a3524', w: 2.5 }), { x: x, y: y, sc: s }); }
function bottle() { return K.path('M-58,96L-58,-50C-58,-78 -22,-78 -20,-100L20,-100C22,-78 58,-78 58,-50L58,96Z', { f: P.blue, pr: 1 }) + K.shade('M30,-74C50,-68 58,-62 58,-50L58,96L34,96Z', 2) + K.rect(-22, -126, 44, 28, { f: P.accent, w: 5, r: 4 }) + K.rect(-58, -46, 116, 128, { f: P.white, w: 4 }) + K.text('PLANT\nFOOD', 0, -14, { size: 32, lh: 32, font: 'sign', f: P.green }) + K.text('minerals\nin water', 0, 46, { size: 25, lh: 26, weight: 700 }); }
function drip(s, x, y, t) { var c = s.add(K.path('M0,-10C7,2 5,9 0,9C-5,9 -7,2 0,-10Z', { f: P.blue, w: 3 }), 'fx'); c.set({ x: x, y: y, op: 0 }); s.wait(180 + t).then(function () { return s.tween(300, function (k) { c.set({ y: y + k * 110, op: 1 }); }, 'in'); }).then(function () { c.del(); }); }
function leafFall(s, x, y, t) { var c = s.add(K.path('M0,-12C8,-2 6,8 0,13C-6,8 -8,-2 0,-12Z', { f: P.green, w: 3 }), 'fx'); c.set({ op: 0 }); s.wait(t).then(function () { return s.tween(1100, function (k) { c.set({ x: x + Math.sin(k * 7 + t) * 22, y: y + k * 210, rot: k * 300, op: k > .85 ? (1 - k) * 6 : 1 }); }, 'lin'); }).then(function () { c.del(); }); }
/* the shed: 4 steps of 10 pots. set(0) shut and pale, set(1) open and green */
function shed(s) {
  var w = '#8f6a42', i, r, WX = [[306, 190], [520, 190]], g = K.rect(-40, -40, 1360, 640, { f: w, w: 0 }); for (i = 0; i < 22; i++) g += K.line(-30 + i * 62, -40, -30 + i * 62, 590, { w: 3, o: .4 }); g += K.path('M-40,40L1320,40M-40,20L1320,20', { w: 5 }) + K.flags(588, 180, { f: '#a8977a' });
  g += K.rect(926, 176, 190, 412, { f: P.wood2, pr: 1 }) + K.path('M926,300L1116,300M926,460L1116,460M940,300L1100,460', { w: 6 }) + K.circ(946, 384, 9, { f: P.metal, w: 4 });
  s.bg('shed', g); var out = WX.map(function (q) { return K.rect(q[0], 84, q[1], 140, { f: P.sky, w: 5 }) + K.path('M' + q[0] + ',190C' + (q[0] + 60) + ',160 ' + (q[0] + 130) + ',190 ' + (q[0] + q[1]) + ',170L' + (q[0] + q[1]) + ',224L' + q[0] + ',224Z', { f: P.grass, w: 4 }) + K.path('M' + (q[0] + q[1] / 2) + ',84l0,140', { w: 6 }) + K.rect(q[0], 84, q[1], 140, { w: 8 }); }).join(''); s.add(out);
  var beams = s.add(WX.map(function (q) { return '<path d="M' + q[0] + ',224L' + (q[0] + q[1]) + ',224L' + (q[0] + q[1] + 120) + ',640L' + (q[0] + 40) + ',640Z" fill="' + P.hi + '" opacity=".3"/>'; }).join(''), 'fg'); beams.set({ op: 0 });
  var sh = []; WX.forEach(function (q) { [0, 1].forEach(function (k) { var x = q[0] + k * q[1] / 2, n = s.add(K.rect(x - 2, 80, q[1] / 2 + 4, 148, { f: P.green, w: 5 }) + [0, 1, 2, 3, 4, 5].map(function (i) { return K.line(x + 12, 102 + i * 21, x + q[1] / 2 - 12, 102 + i * 21, { w: 4 }); }).join('')); n.pivot(k ? q[0] + q[1] : q[0], 150); sh.push(n); }); });
  var th = s.add('', 'mid'), tt = s.add('', 'ui'); function temp(t) { th.html(K.g(K.thermo(0, 0, .74, { t: t, hi: 50, h: 130 }), { x: 770, y: 226 })); tt.html(K.tag(Math.round(t) + ' °C', 840, 168, { size: 30 })); } temp(22);
  var st = '', pale = '', grn = ''; for (r = 0; r < 4; r++) { st += K.rect(296, 330 + r * 78, 610, 16, { f: P.wood, w: 4 }) + K.rect(304, 346 + r * 78, 594, 62, { f: '#6a4b2c', w: 4 }); for (i = 0; i < 10; i++) { var x = 328 + i * 60.5, y = 332 + r * 78; pale += pot(x, y, .86, 0); grn += pot(x, y, .86, 1); } }
  s.add(st); var A = s.add(pale), B = s.add(grn); B.set({ op: 0 });
  var ht = s.add(K.g(K.rect(-44, -104, 88, 96, { f: P.accent, pr: 1, r: 8 }) + K.path('M-26,-92l0,70M-9,-92l0,70M9,-92l0,70M26,-92l0,70', { w: 6 }) + K.path('M-34,-8l-6,10M34,-8l6,10', { w: 7 }), { x: 930, y: 660 }), 'fg'), wav = s.add('', 'fx');
  var dk = s.add('', 'fx'), two = s.add(K.tag('two weeks later', 640, 276, { size: 30, bg: P.hi }), 'ui'), M = null, o = 0; two.hide();
  s.tick(function () { var x = M ? M.x : 600, y = M ? M.y + (M.dy || 0) : 300, R = 250; dk.html(o >= 1 ? '' : '<path fill-rule="evenodd" fill="#15261f" opacity="' + (.62 * (1 - o)).toFixed(2) + '" d="M-60,-60H1340V780H-60ZM' + (x - R) + ',' + y + 'a' + R + ',' + R + ' 0 1,0 ' + 2 * R + ',0a' + R + ',' + R + ' 0 1,0 ' + -2 * R + ',0Z"/><circle cx="' + x + '" cy="' + y + '" r="' + R + '" fill="' + P.hi + '" opacity="' + (.16 * (1 - o)).toFixed(2) + '"/>'); });
  function lev(k) { o = k; sh.forEach(function (n, i) { n.set({ sx: 1 - k * .86 }); }); beams.set({ op: k }); }
  function grow(k) { A.set({ op: 1 - k }); B.set({ op: k }); }
  return { follow: function (m) { M = m; }, set: function (v) { lev(v); grow(v); A.set({ y: 0 }); wav.html(''); temp(22); if (v) two.show(); else two.hide(); },
    fade: function () { s.sfx.no(); return s.tween(380, function (k) { A.set({ op: 1 - .35 * k }); }); },
    heat: function () { s.sfx.click(); wav.html([0, 1, 2].map(function (i) { return K.path('M' + (900 + i * 30) + ',548c-14,-18 14,-30 0,-52', { s: P.accent, w: 8 }); }).join('')); ht.shake(); return s.tween(400, function (k) { temp(22 + 8 * k); }); },
    open: function (ms) { s.sfx.clank(); wav.html(''); return s.tween(ms * .5, lev, 'out').then(function () { temp(22); two.pop(); s.sfx.ok(); return s.tween(ms * .6, grow); }); } };
}
function cleanPage() { return K.g(page(-122, -320, 244, 312) + K.path('M-12,-62C-8,-100 -12,-120 -8,-140L8,-140C12,-120 8,-100 14,-62Z', { f: P.wood2, w: 4 }) + K.path('M0,-236C32,-236 46,-214 42,-188C52,-160 30,-132 0,-134C-30,-132 -52,-160 -42,-188C-46,-214 -32,-236 0,-236Z', { f: P.green, w: 4 }) + K.path('M-90,-60L106,-60', { w: 5 }) + K.path('M0,-60c-8,14 -22,16 -30,26M4,-60c6,14 20,16 28,26', { w: 4 }) + K.arrow(-98, -190, -46, -190, { c: P.accent2, w: 12 }) + K.text('air', -70, -214, { size: 34, font: 'sign' }) + K.path('M48,-270C34,-270 32,-290 48,-292C52,-312 80,-310 84,-294C102,-296 104,-270 88,-270Z', { f: P.metal, w: 4 }) + K.arrow(82, -218, 32, -50, { c: P.blue, w: 12 }) + K.text('rain', 74, -232, { size: 34, font: 'sign' }), { x: 516, y: 520 }); }
})();
