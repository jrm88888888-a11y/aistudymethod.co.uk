/* P5: The raft of heavy things, and the spark and the foot bath */
(function () {
var K = window.K, P = K.P, L = K.place;

/* =============== CHAPTER 1 =============== */
SL.scenes('P5', { 1: { beats: [

/* 1. dusk at the lake */
function (s) {
  s.bg('lakeside', L.sky('dusk', { sun: false }) + K.hills(420, 60, 2, '#31497a') + K.tent(1150, 498, 240, 260) + K.wheel(150, 300, 165) + K.sea(426, 500, '#2f6f8c') + K.grass(494, 270, { f: '#4a7d62' }) + K.bulbs(-30, 40, 660, 54, 14, 26) + K.bulbs(660, 54, 1320, 40, 14, 26));
  var tr = s.add(train()); tr.set({ x: 560, y: 496 }); s.tick(function (t) { tr.set({ x: 1420 - (t * 46 + 860) % 1700 }); });
  s.add(hut(345, 540));
  s.add(K.path('M682,520L682,80M968,520L968,80', { w: 15 }) + K.path('M682,520L682,80M968,520L968,80', { w: 7, s: P.wood }) + K.rect(652, 84, 340, 138, { f: P.white, pr: 1 }) + K.rect(664, 96, 316, 114, { w: 3, s: P.accent }) + K.text('TONIGHT!', 822, 134, { size: 32, font: 'sign', f: P.accent }) + K.text('THE FLOATING\nSTAGE!', 822, 168, { size: 27, font: 'sign', lh: 32 }) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return K.circ(658 + i * 30, 82, 7, { f: i % 2 ? P.hi : P.accent, w: 3, cls: 'blk b' + i % 4 }); }).join(''));
  s.add(platform(662, 512, 214));
  var b1 = s.actor('Extra1', { x: 890, y: 540, sc: .72, dir: -1, look: EX[0], pose: 'hold' }), b2 = s.actor('Extra2', { x: 980, y: 540, sc: .72, dir: -1, look: EX[1], pose: 'hold' });
  b1.hold(guitar(), { x: -18, y: 6, rot: -24 }); b2.hold(K.g(trumpet(), { sc: [-1, 1] }), { x: -14, y: -2, rot: 6 });
  s.add(drums(), 'act').set({ x: 944, y: 600, sc: .86 });
  var o = s.actor('Otis', { x: 760, y: 517, sc: .84, mood: 'happy' }), t = s.actor('Tamsin', { x: 478, y: 640, mood: 'think', pose: 'hips' }), g = s.actor('Mr Gale', { x: 612, y: 640, dir: -1, mood: 'happy', pose: 'wave' }); t.hold(spanner(), { rot: 30, hand: 'b' });
  return { alt: 'Dusk at a travelling fair beside a lake. A flat wooden stage lies on the grass. A band and a drum kit wait next to it. The sign says: Tonight! The floating stage!',
    say: [function () { o.hop(2); g.pose('wave'); }, function () { g.pose('rest'); g.mood('calm'); t.turn(1); t.mood('worried'); t.pose('pointup'); o.mood('worried'); o.look(760, 560); b1.look(944, 560); }],
    do: function (done) { t.pose('rest'); s.tap({ x: 300, y: 390, w: 92, h: 150 }, 'The workshop door', function () { s.sfx.bell(); t.walk(400).then(done); }); } };
},

/* 2. the log and the bolt on the scales */
function (s) {
  s.bg('shopdoor', K.room({ wall: '#b0574f', low: '#8f4240' }) + K.lamp(430, 60, true) +
    K.rect(1120, 130, 160, 180, { f: P.wood, pr: 1 }) + K.path('M1150,150l0,80M1190,150l0,60m-14,0l28,0l-6,60l-16,0zM1240,150l0,90m-14,-90l28,0', { w: 7 }) +
    '<clipPath id="p5door"><rect x="872" y="112" width="220" height="452"/></clipPath><g clip-path="url(#p5door)">' + K.sky('#4a4f86', '#dd6f66', 420) + K.hills(390, 40, 2, '#31497a') + K.rect(860, 404, 250, 170, { f: '#3f93a8', w: 4 }) + K.path('M880,430q12,-8 24,0t24,0M1000,440q12,-8 24,0t24,0M900,470q12,-8 24,0t24,0M1010,486q12,-8 24,0t24,0', { s: P.paper, w: 4, o: .7 }) + K.path('M860,540L1100,530L1100,580L860,580Z', { f: P.wood }) + K.path('M940,536l-10,30M1020,533l6,30', { w: 4 }) + '</g>' + K.path('M872,564L872,112L1092,112L1092,564', { w: 22 }) + K.path('M872,564L872,112L1092,112L1092,564', { w: 12, s: P.paper }));
  /* hand crane on the door post */
  s.add(K.path('M892,470L892,150L962,150M892,212L942,152', { w: 17 }) + K.path('M892,470L892,150L962,150M892,212L942,152', { w: 8, s: P.accent2 }) + K.circ(946, 160, 12, { f: P.metal }));
  var rope = s.add(K.line(946, 172, 946, 332, { w: 6 }) + K.line(946, 172, 946, 332, { w: 2.5, s: P.sand })), cube = s.add(K.g(blk(44, 44, 16, 'steel') + K.path('M-22,-44L0,-62L22,-44', { w: 4 }), { x: 946, y: 392 }));
  var win = s.add(K.circ(0, 0, 21, { f: P.metal }) + K.line(0, 0, 26, -10, { w: 8 }) + K.circ(28, -11, 8, { f: P.accent })); win.set({ x: 892, y: 420 });
  var g = s.actor('Mr Gale', { x: 592, y: 556, dir: -1, pose: 'point', mood: 'proud' }), o = s.actor('Otis', { x: 1060, y: 640, dir: -1, pose: 'think', mood: 'think', layer: 'fg' });
  s.add(L.bench(288, 452, 566), 'mid'); s.add(K.rect(288, 452, 566, 26, { f: P.wood, pr: 1, r: 3 }) + K.rect(306, 478, 530, 90, { f: P.wood2, pr: 1 }) + bigScale(424, 452, 'pine log', '12 kg') + bigScale(714, 452, 'steel bolt', '0.2 kg') + K.g(log(240, 92), { x: 424, y: 344 }) + K.g(bolt(), { x: 714, y: 386 }), 'fg');
  return { alt: 'A workshop. A big pine log lies on one set of scales, which reads 12 kilograms. A steel bolt lies on the other set, which reads 0.2 kilograms. By the open door, a steel cube hangs from a small crane. The lake is outside.',
    enter: function () { s.sfx.thud(); g.at(500, 264); }, say: function () { g.at(500, 264); g.mood('happy'); },
    do: function (done) { g.turn(1); g.pose('point'); s.tap({ x: 946, y: 370, r: 50 }, 'The steel block', function () { s.sfx.clank(); s.tween(1000, function (k) { win.set({ rot: k * 1000 }); var d = 118 * k; cube.set({ y: d }); rope.html(K.line(946, 172, 946, 332 + d, { w: 6 }) + K.line(946, 172, 946, 332 + d, { w: 2.5, s: P.sand })); }, 'in').then(function () { splash(s, 946, 500, 8); cube.hide(260); g.mood('shock'); g.pose('up'); return s.wait(900); }).then(done); }); } };
},

/* 3. the tiny piece of steel, just under the water */
function (s) {
  lake(s); var D = 330, W = 352, B = 545;
  s.add(K.g(log(216, 83), { x: 505, y: D - 41 }));
  s.add(K.g(blk(40, 40, 14, 'steel') + K.path('M-20,-40L0,-58L20,-40', { w: 4 }), { x: 950, y: B })); s.add(K.line(950, 100, 950, B - 58, { w: 6 }) + K.line(950, 100, 950, B - 58, { w: 2.5, s: P.sand }));
  var g = s.actor('Mr Gale', { x: 352, y: D, sc: .72, mood: 'happy', pose: 'point' });
  var legs = s.add(K.limb([[690, 298], [710, 308], [712, 320]], 17, '#3a86a8')[0] + K.limb([[712, 320], [690, 322], [664, 319]], 15, '#3a86a8')[0] + K.path('M664,328L646,329L641,308L660,309Z', { f: '#7a3f24', w: 4 }), 'act');
  var t = s.actor('Tamsin', { x: 690, y: 296, sc: .85, rot: 60, sit: .01, wear: { vest: 1 }, mood: 'calm' }); t.p.legs.style.display = t.p.shd.style.display = 'none'; handRot(t, 760, 368, 'f'); handRot(t, 724, 328, 'b'); t.look(770, 420);
  var c = s.add(blk(22, 22, 8, 'steel'), 'act'); function home() { c.set({ x: 760, y: 398, rot: 0 }); } home();
  water(s); var t1 = s.add(K.tag('solid steel,\n10 kg', 0, 0, { size: 27 }), 'fx'), t2 = s.add(K.tag('solid steel,\n50 g', 0, 0, { size: 27 }), 'fx'); t1.set({ x: 842, y: 503 }); t2.set({ x: 866, y: 402 });
  s.add(K.text('small cube drawn\nbigger than real', 576, 396, { size: 27, f: P.paper, weight: 700 }), 'fx');
  function drop() { home(); handRot(t, 760, 368); t2.hide(120); return s.wait(100).then(function () { s.sfx.drop(); handRot(t, 786, 352); bub(s, 756, 420, 5); return s.tween(800, function (k) { c.set({ x: 760 - 28 * k, y: 398 + (B - 398) * k, rot: Math.sin(k * 6.28) * 14 }); }, 'in'); }).then(function () { s.sfx.thud(); c.set({ rot: 0 }); t2.set({ x: 628, y: 503 }); t2.show(120); g.mood('shock'); g.pose('up'); return s.wait(250); }); }
  return { alt: 'The lake seen from the side. A 10 kilogram steel cube lies on the lake bed. Tamsin kneels on the jetty in a life jacket. She holds a 50 gram steel cube just under the water.',
    say: function () { g.at(470, 200); },
    task: function () { g.pose('rest'); },
    choose: function (i, o, shown) { if (shown) { c.set({ x: 732, y: B }); t2.set({ x: 628, y: 503 }); t2.show(); g.mood('shock'); handRot(t, 786, 352); return; }
      if (o.ok) return drop(); home(); t2.hide(); var gh = s.add(K.g(K.rect(-11, -11, 22, 22, { f: P.white, w: 4, dash: '6 6' }), { x: 0, y: 0 }) + K.path('M-46,15q11,-8 22,0M26,15q11,-8 22,0', { s: P.white, w: 4 }) + (i === 2 ? K.path('M-106,64L106,64', { s: P.white, w: 4, dash: '10 9' }) + K.path('M-92,54L-108,64L-92,74M92,54L108,64L92,74', { s: P.white, w: 4 }) : K.path('M0,46L0,24M-9,32L0,22L9,32', { s: P.white, w: 4 })), 'fx'); gh.set({ x: 830, y: W - 4 }); gh.pop();
      return s.tween(800, function (k) { gh.set({ y: W - 4 + Math.sin(k * 12) * 4 }); }, 'lin').then(function () { gh.hide(200); return drop(); }); } };
},

/* 4. the log floats; then a fair test in the workshop */
function (s) {
  lake(s, 1); var D = 330, W = 352, B = 545;
  s.add(K.g(blk(40, 40, 14, 'steel') + K.path('M-20,-40L0,-58L20,-40', { w: 4 }), { x: 950, y: B }) + K.g(blk(22, 22, 8, 'steel'), { x: 732, y: B })); s.add(K.line(950, 100, 950, B - 58, { w: 6 }) + K.line(950, 100, 950, B - 58, { w: 2.5, s: P.sand }));
  var lg = s.add(log(216, 83), 'act'); lg.set({ x: 852, y: W });
  var t = s.actor('Tamsin', { x: 386, y: D, sc: .72, goggles: true, pose: 'hold', mood: 'think' }); s.add(smallBench(), 'fg');
  var g = s.actor('Mr Gale', { x: 588, y: D, sc: .72, mood: 'shock', pose: 'point', layer: 'fg' }), o = s.actor('Otis', { x: 690, y: D, sc: .72, dir: 1, layer: 'fg' });
  water(s); s.add(K.tag('solid steel,\n10 kg', 845, 503, { size: 27 }) + K.tag('solid steel,\n50 g', 628, 503, { size: 27 }), 'fx');
  var bob = s.tick(function (tm) { if (!s.RM && lg.fl) lg.set({ y: W + Math.sin(tm * 1.7) * 1.5 }); });
  var C = null;
  return { alt: 'The same lake from the side. The log floats, with half of it under the water. Both pieces of steel lie on the lake bed. In the workshop behind, a long pine beam is clamped to a bench, next to a saw and a small steel block.',
    enter: function () { lg.set({ x: 600, y: D - 41 }); s.tween(700, function (k) { lg.set({ x: 600 + 252 * k, y: D - 41 + 63 * k * k - Math.sin(k * 3.14) * 24 }); }, 'lin').then(function () { splash(s, 850, W, 12); lg.set({ x: 852 }); return s.tween(700, function (k) { lg.set({ y: W + Math.sin(k * 15) * 16 * (1 - k) }); }, 'lin'); }).then(function () { lg.fl = 1; }); },
    say: [function () { g.look(850, 380); s.wait(1500).then(function () { g.look(740, 540); g.pose('shrug'); }); }, function () { g.pose('think'); g.mood('think'); g.turn(-1); o.turn(-1); o.pose('pointup'); }],
    task: function () { C = cutShop(s); },
    build: { label: 'Cut', mount: function (w) { w.text('Drag the saw along the beam. Or move it in small steps:'); var r = w.row(); r.appendChild(w.button('− 20 cm³', function () { C.nudge(-20); })); r.appendChild(w.button('+ 20 cm³', function () { C.nudge(20); })); },
      check: function () { return C.cut(); }, solve: function () { C.set(100); } },
    right: function (shown) { if (shown) C.done(100); C.win(); } };
},

/* 5. three equal cubes, and blocks Q and R */
function (s) {
  s.bg('shopwall', K.room({ wall: '#b0574f', low: '#8f4240' }) + K.window(70, 120, 150, 170, L.sky('dusk', { sun: false })) + K.rect(1080, 110, 170, 190, { f: P.wood, pr: 1 }) + K.path('M1110,135l0,80M1160,135l0,60m-14,0l28,0l-6,60l-16,0zM1216,135l0,90m-14,-90l28,0', { w: 7 }));
  s.add(K.path('M330,282L330,330M948,282L948,330', { w: 12 }) + K.rect(284, 268, 712, 20, { f: P.wood, pr: 1, r: 3 }));
  [['pine', 'pine', '50 g', 392], ['water', 'water', '100 g', 628], ['steel', 'steel', '780 g', 864]].forEach(function (q) { s.add(K.balance(q[3], 268, 1, { read: q[2] }) + K.g(blk(70, 70, 20, q[1]), { x: q[3] - 42, y: 200 }) + K.text(q[0] + '\n100 cm³', q[3] + 22, 152, { size: 27, a: 'l', f: P.paper, lh: 33 })); });
  s.add(K.text('box not counted', 628, 100, { size: 27, f: P.paper, weight: 700 }) + K.path('M560,108L570,126', { s: P.paper, w: 3 }));
  var t = s.actor('Tamsin', { x: 352, y: 648, mood: 'calm', pose: 'rest' });
  s.add(K.rect(284, 540, 712, 24, { f: P.wood, pr: 1, r: 3 }) + K.rect(300, 564, 680, 110, { f: P.wood2, pr: 1 }), 'fg');
  var qb = s.add(K.g(blk(70, 70, 20, 'steel', 'Q'), { x: 528, y: 540 }), 'fg'), rb = s.add(K.g(blk(140, 70, 20, 'dark', 'R'), { x: 822, y: 540 }), 'fg');
  s.add(card(422, 306, 228, ['Q: steel', '780 g, 100 cm³', '7.8 g/cm³']), 'fg'); var rc = s.add(card(662, 306, 328, ["R: dark wood from an", "old ship's pulley", '250 g, 200 cm³', '? g/cm³'], 3), 'fg');
  var c1 = s.add(K.text('780 ÷ 100 = 7.8', 536, 624, { size: 30, f: P.paper }), 'fg'), c2 = s.add(K.text('250 ÷ 200 = 1.25', 822, 624, { size: 30, f: P.hi }), 'fg'); c1.hide(); c2.hide();
  return { alt: 'Three cubes of the same size, 100 cubic centimetres each, stand on three scales. Pine reads 50 grams, water 100 grams and steel 780 grams. Below are block Q, steel, with a finished label, and block R, dark wood, which is twice as big. The density on the label of R is missing.',
    enter: function () { qb.set({ y: -40 }); rb.set({ y: -40 }); qb.to({ y: 0 }, 260, 'bounce'); s.wait(200).then(function () { s.sfx.thud(); return rb.to({ y: 0 }, 300, 'bounce'); }); t.at(470, 470); },
    say: function () { t.at(470, 470); c1.show(300); s.wait(2200).then(function () { t.pose('pointup'); rb.shake(); }); }, task: function () { c1.show(); t.pose('think'); calc(); },
    number: { say: function (v, ok) { if (!ok) { t.mood('think'); rc.shake(); } } },
    right: function () { rc.html(card(662, 306, 328, ["R: dark wood from an", "old ship's pulley", '250 g, 200 cm³', '1.25 g/cm³'], 3)); c2.show(300); t.mood('happy'); t.pose('wave'); t.hop(1); } };
},

/* 6. four blocks and a tank */
function (s) {
  s.bg('tankroom', K.room({ wall: '#b0574f', low: '#8f4240' }) + K.window(60, 100, 150, 170, L.sky('dusk', { sun: false })) + K.rect(1090, 90, 170, 190, { f: P.wood, pr: 1 }) + K.path('M1120,115l0,80M1170,115l0,60m-14,0l28,0l-6,60l-16,0zM1226,115l0,90m-14,-90l28,0', { w: 7 }));
  var g = s.actor('Mr Gale', { x: 524, y: 296, sc: .7, dir: -1, mood: 'proud' }), t = s.actor('Tamsin', { x: 958, y: 708, dir: -1, layer: 'fg', pose: 'hips', goggles: true }), o = s.actor('Otis', { x: 322, y: 708, layer: 'fg', pose: 'think', mood: 'think' });
  s.add(K.rect(276, 262, 728, 146, { f: P.wood2, pr: 1 }) + K.rect(266, 244, 748, 20, { f: P.wood, pr: 1, r: 3 }), 'act');
  var KS = ['P', 'Q', 'R', 'S'], CX = [370, 545, 704, 882], cards = [['P: pine', '2000 g', '4000 cm³', '0.5 g/cm³'], ['Q: steel', '780 g', '100 cm³', '7.8 g/cm³'], ['R: dark wood', '250 g', '200 cm³', '1.25 g/cm³'], ['S: foam', '100 g', '5000 cm³', '0.02 g/cm³']];
  cards.forEach(function (c, i) { s.add(card([294, 456, 610, 806][i], 270, [152, 144, 186, 176][i], c, 3, 29), 'act'); });
  var T = tank(s, { x0: 390, x1: 890, top: 444, wl: 520, bot: 706 }), lab = s.add(K.tag('water, 1.00 g/cm³', 640, 546, { size: 28 }), 'ui');
  var X = [473, 574, 637, 750], bl = KS.map(function (k, i) { var n = T.slot(blk(DIM[k][0], DIM[k][1], DIM[k][2], DIM[k][3], k)); n.set({ x: CX[i], y: 244 }); return n; }), gh = {}, inn = {}, q = Promise.resolve();
  function ghost(i, b) { if (gh[i]) { gh[i].del(); delete gh[i]; } if (b == null || inn[i]) return; var d = DIM[KS[i]], y = b === 0 ? 520 + d[1] / 2 : 704, n = s.add(K.rect(-d[0] / 2, -d[1], d[0], d[1], { f: '#fff8e8aa', w: 4, dash: '9 8' }) + K.text(KS[i], 0, -d[1] / 2 + 10, { size: 28 }), 'fx'); n.set({ x: i === 3 && b === 1 ? 787 : X[i], y: y }); gh[i] = n; n.pop(); }
  function lower(i) { if (inn[i]) return; inn[i] = 1; lab.to({ y: 58 }, 300); var n = bl[i], f = i === 0 || i === 3, k = s.wait(i * 130); if (gh[i]) { gh[i].hide(200); delete gh[i]; } k.then(function () { return n.to({ x: X[i], y: 432 }, 420, 'out'); }).then(function () { return n.to({ y: f ? 524 : 528 }, 160, 'in'); }).then(function () { splash(s, X[i], 516, i === 0 || i === 3 ? 10 : 6); T.add(n, KS[i]); if (i === 0) g.mood('shock'); }); }
  return { tall: true, alt: 'Four blocks stand on a shelf with their labels: P, pine; Q, steel; R, dark wood; and S, white foam. Below is a deep glass tank of water. Mr Gale holds his hand over the big pine block, P.',
    enter: function () { g.at(440, 124); }, say: function () { g.at(440, 124); s.wait(2600).then(function () { g.turn(1); g.pose('point'); }); },
    task: function () { g.turn(-1); g.at(440, 124); },
    sort: { keep: true, icons: KS.map(function (k) { var d = DIM[k], z = Math.min(1, 84 / d[0]) * (d[0] < 90 ? .8 : 1); return K.g(blk(d[0], d[1], d[2], d[3], k), { x: -d[2] * .2, y: d[1] * z / 2 + 4, sc: z }); }), iconBox: '-56 -56 112 112', place: ghost, lock: function (i) { lower(i); } },
    wrong: function (bad) { if (Array.isArray(bad)) { bad.forEach(lower); if (bad.indexOf(0) >= 0 || bad.indexOf(2) >= 0) { g.pose('up'); g.mood('shock'); } } o.mood('shock'); },
    right: function () { [0, 1, 2, 3].forEach(lower); g.mood('shock'); g.pose('up'); o.mood('happy'); o.pose('up'); } };
},

/* 7. look back at the log and the bolt */
function (s) {
  s.bg('tank7', K.room({ wall: '#b0574f', low: '#8f4240' }) + K.window(60, 100, 150, 170, L.sky('dusk', { sun: false })) + K.rect(1090, 90, 170, 190, { f: P.wood, pr: 1 }) + K.path('M1120,115l0,80M1170,115l0,60m-14,0l28,0l-6,60l-16,0zM1226,115l0,90m-14,-90l28,0', { w: 7 }));
  s.add(K.rect(276, 238, 728, 300, { f: P.wood2, pr: 1 }) + K.rect(266, 220, 748, 20, { f: P.wood, pr: 1, r: 3 }), 'act');
  var g = s.actor('Mr Gale', { x: 636, y: 320, sc: .7, mood: 'worried', look: { hat: null } }); s.L.act.insertBefore(g.el, s.L.act.firstChild);
  s.add(bigScale(414, 220, 'pine log', '12 kg', .92) + bigScale(866, 220, 'steel bolt', '0.2 kg', .92) + K.g(log(240, 92), { x: 414, y: 106 }) + K.g(bolt(), { x: 866, y: 147 }), 'act');
  var T = tank(s, { x0: 390, x1: 890, top: 302, wl: 360, bot: 565 }), X = [473, 584, 650, 750]; ['P', 'Q', 'R', 'S'].forEach(function (k, i) { var n = T.slot(blk(DIM[k][0], DIM[k][1], DIM[k][2], DIM[k][3], k)); n.set({ x: X[i], y: 360 }); T.add(n, k, true); });
  s.add(K.tag('water, 1.00 g/cm³', 640, 466, { size: 28 }), 'ui');
  var o = s.actor('Otis', { x: 330, y: 700, layer: 'fg', mood: 'happy', pose: 'point' }), hat = s.add(tophat(), 'act'), m = null; hat.pivot(0, 0); hat.set({ x: 622, y: 102, sc: .7, rot: -20 }); g.at(604, 112, 'b'); g.at(660, 112, 'f');
  s.tick(function (t) { if (g.scr) g.hand.f = [g.goal.f[0] + Math.sin(t * 16) * .07, g.goal.f[1]]; });
  return { alt: 'The tank from the side. P floats with half of it under the water. S floats almost on top of the water. Q and R lie on the bottom. Behind, the log and the bolt are back on their scales, and Mr Gale scratches his head.',
    enter: function () { g.scr = 1; }, say: [function () { o.hop(1); g.look(640, 400); }, function () { o.pose('think'); g.look(400, 160); g.mood('think'); }],
    model: function () { if (m) return; g.scr = 0; m = s.add(twoPan(), 'ui'); m.pop(); s.sfx.stamp(); g.mood('happy'); o.pose('up'); o.mood('happy'); } };
},

/* 8. four gold ducks */
function (s) {
  s.bg('shore8', L.sky('dusk', { sun: false }) + K.hills(420, 60, 2, '#31497a') + K.wheel(130, 300, 150) + K.sea(420, 520, '#2f6f8c') + K.grass(508, 250, { f: '#4a7d62' }) + K.bulbs(-30, 30, 660, 40, 14, 14) + K.bulbs(660, 40, 1320, 30, 14, 14));
  /* the stage on trestles, with floats going on underneath */
  s.add(K.path('M650,560L668,450M686,560L668,450M950,560L970,450M990,560L970,450', { w: 15 }) + K.path('M650,560L668,450M686,560L668,450M950,560L970,450M990,560L970,450', { w: 7, s: P.wood2 }) + floats(640, 456, 366) + platform(630, 424, 386));
  var Y = 214, XD = [508, 642, 777, 912], KS = ['P', 'Q', 'R', 'S'], M = { P: 340, Q: 170, R: 340, S: 312 }, V = { P: 40, Q: 20, R: 125, S: 40 }, x0 = 0;
  s.add(K.path('M452,410L452,214M968,410L968,214', { w: 16 }) + K.path('M452,410L452,214M968,410L968,214', { w: 8, s: P.accent }) + K.rect(430, Y, 560, 16, { f: P.hi, pr: 1, r: 3 }));
  s.add(K.rect(440, Y + 20, 540, 86, { f: P.white, pr: 1, r: 4 }) + K.line(440, Y + 63, 980, Y + 63, { w: 3, o: .5 }) + [575, 710, 845].map(function (x) { return K.line(x, Y + 20, x, Y + 106, { w: 3, o: .5 }); }).join('') + KS.map(function (k, i) { return K.text(M[k] + ' g', XD[i], Y + 52, { size: 29 }) + K.text(V[k] + ' cm³', XD[i], Y + 95, { size: 29 }); }).join(''));
  s.add(K.tag('solid, no holes inside', 710, 92, { size: 27 }));
  var dk = KS.map(function (k, i) { var n = s.add(duck(1.12 * Math.cbrt(V[k] / 125), k), 'act'); n.set({ x: XD[i], y: Y }); return n; }), den = {};
  var t = s.actor('Tamsin', { x: 556, y: 690, mood: 'calm', layer: 'fg' }), g = s.actor('Mr Gale', { x: 372, y: 690, mood: 'happy', pose: 'up', layer: 'fg' }); t.hold(spanner(), { rot: 10 }); t.at(628, 486);
  function show(a) { var same = a[1] === 1; Object.keys(den).forEach(function (k) { den[k].del(); delete den[k]; }); a.forEach(function (i, j) { var k = KS[i]; dk[i].to({ y: Y - 26 }, 160, 'out').then(function () { return dk[i].to({ y: Y }, 160, 'bounce'); }).then(function () { s.sfx.clank(); }); s.wait(300 + j * 200).then(function () { var d = Math.round(M[k] / V[k] * 10) / 10; den[k] = s.add(K.tag(d + ' g/cm³', XD[i], Y + 130, { size: 25, pad: 5, bg: same ? P.hi : P.paper }), 'fx'); den[k].pop(); }); }); return s.wait(1000); }
  return { alt: 'A shelf with four gold ducks, P, Q, R and S. P: 340 grams, 40 cubic centimetres. Q: 170 grams, 20 cubic centimetres. R: 340 grams, 125 cubic centimetres. S: 312 grams, 40 cubic centimetres. Behind them, pine and foam floats sit under the stage.',
    enter: function () { dk.forEach(function (d, i) { d.set({ x: 372, y: 330, sc: .5 }); s.wait(i * 150).then(function () { return d.to({ x: XD[i], sc: 1 }, 340, 'out'); }); d.to({ y: Y }, 500 + i * 150, 'back').then(function () { s.sfx.clank(); }); }); },
    say: [function () { g.pose('pointup'); g.look(700, 180); }, function () { g.pose('cover'); g.mood('shock'); s.wait(500).then(function () { g.pose('behind'); }); }], cap: function () { t.pose('hips'); g.mood('think'); g.pose('think'); }, task: function () { calc(); },
    choose: function (i, o, shown) { var a = [[0, 2], [0, 3], [0, 1]][i]; if (!shown && !o.ok) { var b = s.add(K.path('M' + XD[a[0]] + ',' + (Y + 110) + 'C' + XD[a[0]] + ',' + (Y + 180) + ' ' + XD[a[1]] + ',' + (Y + 180) + ' ' + XD[a[1]] + ',' + (Y + 110), { s: P.hi, w: 6, dash: '13 11' }) + K.g(K.circ(0, 0, 30, { f: P.white, w: 5, dash: '9 8' }) + K.text('=', 0, 14, { size: 44 }), { x: (XD[a[0]] + XD[a[1]]) / 2, y: Y + 162 }), 'fx'); return s.wait(800).then(function () { b.hide(200); return show(a); }); } return show(a); },
    right: function () { g.mood('happy'); g.pose('up'); g.hop(2); dk[0].to({ sc: 1.15 }, 200, 'back'); dk[1].to({ sc: 1.15 }, 200, 'back'); } };
},

/* 9. the floating stage */
function (s) {
  s.bg('lakenight', L.sky('night', { mx: 820, my: 128, seed: 5 }) + K.hills(366, 50, 2, '#22335f') + K.wheel(150, 250, 120) + K.sea(360, 640, '#1f5070') + [[420, 20], [560, 34], [700, 50], [860, 30], [980, 44]].map(function (q, i) { return K.path('M' + q[0] + ',' + (388 + i % 2 * 10) + 'l0,' + q[1], { s: [P.hi, P.accent, P.green][i % 3], w: 7, o: .6 }); }).join('') + K.bulbs(-30, 40, 620, 34, 12, 20) + K.bulbs(620, 34, 1320, 30, 13, 16));
  var fe = s.add(K.g(ferry(), { x: 0, y: 376, sc: .42 })); s.tick(function (t) { fe.set({ x: 470 + (s.RM ? 30 : Math.min(90, t * 4)) }); });
  var ST = s.add('', 'mid'), g1 = K.g(floats(-180, 0, 360), { y: 4 }) + platform(-196, -30, 392); ST.html(g1); ST.set({ x: 786, y: 466 });
  var b = [s.actor('Extra1', { x: 660, y: 438, sc: .66, look: Object.assign({ vest: 1 }, EX[0]), pose: 'hold', mood: 'happy' }), s.actor('Extra3', { x: 792, y: 432, sc: .66, look: Object.assign({ vest: 1 }, EX[2]), pose: 'up', mood: 'happy' }), s.actor('Extra2', { x: 946, y: 438, sc: .66, dir: -1, look: Object.assign({ vest: 1 }, EX[1]), pose: 'hold', mood: 'happy' })]; b[0].pose({ f: [.62, .78], b: [.02, .98] }, 0); b[2].pose({ f: [.5, -.24], b: [.02, .9] }, 0); b[0].hold(guitar(), { x: -24, y: 8, rot: -24 }); b[2].hold(K.g(trumpet(), { sc: [-1, 1] }), { x: -14, y: -2, rot: 6 });
  s.add(drums(), 'act').set({ x: 792, y: 440, sc: .72 });
  s.add('<path d="M560,470q12,-7 24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0L1016,524L560,524Z" fill="#1f5070" opacity=".38"/><path d="M560,470q12,-7 24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0" fill="none" stroke="' + P.paper + '" stroke-width="4" opacity=".8"/>', 'act');
  s.add(K.path('M-60,760L-60,520C80,500 220,520 330,540C420,556 470,590 560,612C760,640 1100,620 1320,640L1320,760Z', { f: '#2f5a50', pr: 1 }) + K.path('M592,452C560,500 540,530 528,566', { w: 8 }) + K.path('M592,452C560,500 540,530 528,566', { w: 3.5, s: P.sand }) + K.rect(516, 556, 22, 46, { f: P.wood }), 'fg');
  s.add(stageLight(306, 566, 1) + stageLight(392, 570, 1), 'fg');
  var beams = s.add('<path d="M336,300L640,250L640,462Z" fill="' + P.hi + '" opacity=".28"/><path d="M422,304L930,230L980,462L600,462Z" fill="' + P.hi + '" opacity=".24"/>', 'fx'); beams.hide();
  s.add(K.rect(846, 604, 150, 12, { f: P.wood, pr: 1 }) + K.path('M866,616l0,60M976,616l0,60', { w: 9 }), 'fg'); [['P', 888], ['Q', 962]].forEach(function (q) { s.add(duck(.85 * Math.cbrt((q[0] === 'P' ? 40 : 20) / 40), q[0], 1), 'fg').set({ x: q[1], y: 604 }); });
  var o = s.actor('Otis', { x: 352, y: 676, layer: 'fg', mood: 'think', pose: 'point' }), t = s.actor('Tamsin', { x: 486, y: 700, sc: .92, layer: 'fg', mood: 'happy' });
  var beat = function () { b.forEach(function (x, i) { s.wait(i * 90).then(function () { x.hop(1); }); }); };
  return { alt: 'Night. The stage floats level on the lake, tied to the shore. The band plays in life jackets. Ducks P and Q sit on the prize shelf. Far away, a steel ferry goes by.',
    enter: beat, say: [function () { o.look(760, 340); beat(); }, function () { t.look(900, 340); t.pose('pointup'); o.pose('think'); beat(); }],
    do: function (done) { t.pose('rest'); s.tap({ x: 392, y: 322, r: 54 }, 'The stage lights', function () { s.sfx.click(); beams.show(200); s.sfx.ok(); beat(); o.pose('up'); o.mood('happy'); o.hop(3); t.pose('up'); s.confetti(786, 380, 30); s.burst(786, 250, 'Bravo!').then(done); }); } };
}
] },

/* =============== CHAPTER 2 =============== */
2: { beats: [

/* 1. no warm feet, no tickets */
function (s) {
  gate(s); booth(s);
  s.add(boots(372, 562), 'act'); s.add(K.path('M404,484L474,484L484,560M410,484L400,560', { w: 15 }) + K.path('M404,484L474,484L484,560M410,484L400,560', { w: 7, s: P.wood }), 'act');
  var n = s.actor('Nell', { x: 440, y: 558, sit: 72, mood: 'cross', pose: 'rest', look: { boots: K.SKIN[0] } });
  var T = thermo(s, { x: 668, yl: 430, yh: 226, lo: 0, hi: 60, marks: [0, 20, 40, 60], v: 18, tail: 76 }, 'act'); s.add(K.g(tub(), { x: 640, y: 566 }), 'act');
  var q = [0, 1, 2, 3, 4].map(function (i) { return s.actor('Q' + i, { x: 806 + i * 92, y: 566 - i % 2 * 12, sc: .86, dir: -1, look: QU[i], mood: ['tired', 'cross', 'calm', 'tired', 'worried'][i], pose: ['hips', 'rest', 'think', 'rest', 'hold'][i] }); });
  return { alt: 'Dusk at the gates of a fair. Nell sits in the ticket booth with her boots off. Her bare feet are beside a round tub of water, not in it. A thermometer stands in the tub. A long queue waits.',
    enter: function () { q.forEach(function (a, i) { s.wait(300 + i * 160).then(function () { a.hop(1); }); }); },
    say: function () { n.pose({ f: [.75, .5] }); s.wait(1700).then(function () { n.pose('hips'); q[0].mood('worried'); }); },
    do: function (done) { n.look(650, 400); s.tap({ x: 620, y: 210, w: 130, h: 240 }, 'The thermometer', function () { s.sfx.pop(); s.cam(620, 350, 1.55, 500); T.ring(); n.mood('sad'); n.look(600, 640); s.wait(1500).then(done); }); } };
},

/* 2. the shower of sparks */
function (s) {
  yard(s); var X = 665, Y = 556, tip = [665, 235];
  s.add(K.g(tub('water, 4 kg,\n18 °C'), { x: 366, y: Y }));
  s.add(ropeFence(462, 1008, 652), 'act');
  var g = s.actor('Mr Gale', { x: 500, y: 566, goggles: true, gloves: true, mood: 'proud' });
  var T = thermo(s, { x: 716, yl: 424, yh: 104, lo: 0, hi: 100, marks: [0, 20, 40, 60, 80, 100], v: 18, tail: 74 }, 'act'); s.add(K.g(tub('water, 4 kg,\n18 °C'), { x: X, y: Y }), 'act');
  var hand = [566, 352], sp = s.add(sparkler(), 'act'); sp.set({ x: hand[0], y: hand[1], rot: Math.atan2(tip[0] - hand[0], hand[1] - tip[1]) * 180 / Math.PI }); g.at(hand[0], hand[1]);
  var dim = s.add(K.path('M600,235L600,456M588,235L612,235M588,456L612,456', { w: 4, dash: '11 9', s: P.paper }) + K.tag('about\n1 metre', 600, 410, { size: 27, pad: 8 }), 'act');
  var bk = s.add(bucket(330, 690), 'fg');
  var n = s.actor('Nell', { x: 818, y: 704, sc: .8, dir: -1, goggles: true, layer: 'fg', mood: 'think', pose: 'hips' }), t = s.actor('Tamsin', { x: 894, y: 704, sc: .84, dir: -1, goggles: true, layer: 'fg' }), o = s.actor('Otis', { x: 966, y: 704, sc: .84, dir: -1, goggles: true, layer: 'fg', mood: 'happy' });
  /* the pupil's flag */
  var v = null, SX = 732, dock = [794, 172], F = s.add('', 'ui'); function face() { F.html(K.path('M0,0L16,-9L16,9Z', { f: P.accent }) + K.line(16, 0, 44, 0, { w: 7 }) + K.path('M42,-36L246,-36L234,0L246,36L42,36Z', { f: P.hi }) + K.text('my prediction', 138, -6, { size: 27 }) + K.text(v == null ? '? °C' : v + ' °C', 138, 26, { size: 30 }) + '<rect x="0" y="-48" width="250" height="96" fill="transparent"/>'); } face(); F.set({ x: dock[0], y: dock[1] }); F.hide();
  function set(d) { v = K.clamp(Math.round(d), 0, 100); face(); F.set({ x: SX, y: T.Y(v) }); }
  function toV(y) { return (T.Y(0) - y) / (T.Y(0) - T.Y(100)) * 100; }
  s.drag(F, { x0: SX, x1: 800, y0: 104, y1: 424, label: 'My prediction flag. Arrow keys move it', move: function (x, y) { if (x < 780) set(toV(y)); else if (v != null) { v = null; face(); } }, drop: function (x, y) { if (v == null) { F.to({ x: dock[0], y: dock[1] }, 200); } } });
  F.front = function () { return F; }; /* keeps hold of the pointer in a fast drag */
  F.el.addEventListener('keydown', function (e) { var d = { ArrowUp: 1, ArrowDown: -1, ArrowLeft: 0, ArrowRight: 0 }[e.key]; if (d == null || F.lock) return; e.stopImmediatePropagation(); e.preventDefault(); set(v == null ? 50 : v + d); }, true);
  var clock = s.add('', 'fx'); function ck(q) { clock.html(K.circ(366, 156, 54, { f: P.white, pr: 1 }) + K.rect(356, 88, 20, 14, { f: P.accent }) + [0, 1, 2, 3].map(function (i) { var a = i * Math.PI / 2; return K.line(366 + Math.sin(a) * 46, 156 - Math.cos(a) * 46, 366 + Math.sin(a) * 38, 156 - Math.cos(a) * 38, { w: 4 }); }).join('') + K.line(366, 156, 366 + Math.sin(q / 60 * 6.283) * 36, 156 - Math.cos(q / 60 * 6.283) * 36, { w: 5, s: P.accent }) + K.tag(Math.round(q) + ' s', 366, 236, { size: 28 })); } ck(0); clock.hide();
  var out = false;
  function burn() { var stop, r = 0, lit = s.add(K.g(K.path('M0,-26L6,-8L22,-16L10,0L26,8L8,9L10,26L-2,12L-14,22L-9,6L-26,2L-10,-5L-16,-20L-3,-9Z', { f: P.hi, w: 3 }), { x: tip[0], y: tip[1], cls: 'flk' }), 'fx'); clock.show(); dim.hide(150); ck(0); s.sfx.fizz(); g.mood('happy'); [n, t, o].forEach(function (a) { a.look(660, 260); }); o.mood('shock');
    stop = s.tick(function (tm, dt) { r += dt * 70; while (r > 1) { r--; spark(s, tip[0], tip[1], X); } });
    return s.tween(s.RM ? 900 : 2000, function (k) { ck(60 * k); }, 'lin').then(function () { stop(); lit.hide(150); s.sfx.fizz(); g.mood('shock'); T.ring(); return s.wait(500); }); }
  return { tall: true, alt: 'Two tubs of the same size, each with 4 kilograms of water at 18 degrees. Inside a rope, Mr Gale, in goggles and gloves, holds an unlit sparkler about a metre above one tub. Tamsin, Otis and Nell stand outside the rope in goggles. A bucket of water is near.',
    say: [function () { g.mood('proud'); g.look(660, 235); }, function () { t.pose('pointup'); g.look(860, 500); }], task: function () { t.pose('think'); t.mood('think'); F.show(200); },
    build: { label: 'Light it', mount: function () {}, check: function () { if (v == null) { F.shake(); return null; } F.lock = true; return burn().then(function () { F.lock = false; return v > 40 ? 0 : v > 20 ? 1 : v < 16 ? 2 : true; }); }, solve: function () { set(18); } },
    right: function () { F.lock = true; if (v !== 18) set(18); T.ring(); n.mood('sad'); g.mood('worried'); g.pose('shrug'); sp.hide(); bk.html(K.g(bucket(0, 0, 1), { x: 330, y: 690, sc: [-1, 1] })); } };
},

/* 3. where did the energy go? */
function (s) {
  yard(s); s.add(K.board(286, 76, 372, 156, { f: P.white }) + K.text('Sparks that reached\nthe water: over 1000 °C\nat the start,\nless than 0.1 g', 472, 112, { size: 28, lh: 34 }) + K.board(678, 76, 316, 156, { f: P.white }) + K.text('Water in the tub:\n18 °C,\n4 kg (4000 g)', 836, 128, { size: 28, lh: 36 }));
  var Y = 566, T = thermo(s, { x: 584, yl: 436, yh: 276, lo: 0, hi: 60, marks: [0, 20, 40, 60], v: 18, tail: 80, tight: 1 }, 'act'); s.add(K.g(tub(), { x: 554, y: Y }), 'act');
  var g = s.actor('Mr Gale', { x: 334, y: 690, goggles: true, gloves: true, mood: 'sad', layer: 'fg' }); g.look(440, 760);
  s.add(bucket(424, 572, 1), 'fg');
  s.add(K.path('M782,500L772,600M898,500L908,600', { w: 16 }) + K.path('M782,500L772,600M898,500L908,600', { w: 8, s: P.wood2 }) + K.rect(752, 486, 176, 18, { f: P.wood, pr: 1 }) + K.balance(840, 486, .86, { read: '< 0.1 g' }) + K.ell(840, 424, 44, 8, { f: P.white }) + specks(840, 421, 22), 'act');
  var n = s.actor('Nell', { x: 708, y: 640, dir: -1, goggles: true, mood: 'cross', pose: 'point', layer: 'fg' }), t = s.actor('Tamsin', { x: 962, y: 660, dir: -1, goggles: true, layer: 'fg' });
  var fx = s.add('', 'fx'), FX = 410;
  /* one spark, followed on its way down: arrows show where its energy goes */
  function follow(upTo) { fx.html(''); fx.show(); var col = ['#ffdf78', '#ee7d35', '#8b6a5a', '#6a6a72']; s.sfx.fizz(); var Q = [[506, 284], [506, 336], [506, 388], [506, 462]]; fx.html(Q.slice(0, upTo || 4).map(function (p, i) { var q = ''; [[-1, -.5], [1, -.5], [-1, .6], [1, .6]].forEach(function (d) { var l = [34, 26, 17, 11][i]; q += K.arrow(p[0] + d[0] * 14, p[1] + d[1] * 14, p[0] + d[0] * (14 + l), p[1] + d[1] * (14 + l), { w: [7, 6, 5, 4][i], c: P.orange, lw: 2.5 }); }); return '<g class="st">' + q + K.circ(p[0], p[1], 9, { f: col[i], w: 3.5 }) + '</g>'; }).join('') + '<g class="st">' + K.tag('air', 422, 300, { size: 28 }) + '</g><g class="st">' + K.tag('water', 554, 514, { size: 28 }) + '</g>'); var st = fx.qa('.st'); st.forEach(function (e) { e.setAttribute('opacity', 0); }); return s.tween(1000, function (k) { st.forEach(function (e, i) { e.setAttribute('opacity', k > [0, .22, .45, .68, .2, .8][i] ? 1 : 0); }); }, 'lin').then(function () { return s.wait(250); }); }
  return { alt: 'The thermometer in the spare tub still reads 18 degrees. The burnt-out sparkler stands in a bucket. A few tiny dark specks lie on a small balance. Two cards: sparks that reached the water, over 1000 degrees at the start, less than 0.1 grams; water in the tub, 18 degrees, 4 kilograms.',
    enter: function () { n.at(662, 372); }, say: [function () { n.at(662, 372); }, function () { n.pose('arms'); t.at(876, 440); }],
    task: function () { t.pose('think'); g.mood('worried'); },
    choose: function (i, o, shown) { fx.html(''); if (shown) return follow(); if (i === 1) { var gh = s.add(thought(0, 0, 66, K.circ(0, 0, 11, { f: '#8b6a5a', w: 4 }) + K.path('M-30,-30L30,30M30,-30L-30,30', { s: P.accent, w: 6, dash: '12 9' })), 'fx'); gh.set({ x: 484, y: 316 }); gh.pop(); return s.wait(700).then(function () { gh.hide(200); return follow(); }); }
      if (i === 2) { var g2 = s.add(thought(0, 0, 66, specks(0, 0, 10, '#e2452f') + K.path('M-26,-22c-7,-9 7,-14 0,-24M0,-22c-7,-9 7,-14 0,-24M26,-22c-7,-9 7,-14 0,-24', { s: P.accent, w: 5, dash: '8 6' })), 'fx'); g2.set({ x: 840, y: 320 }); g2.pop(); return s.wait(700).then(function () { g2.del(); t.at(880, 420); var p = s.add(K.g(K.path('M0,0L44,-60', { w: 13 }) + K.path('M0,0L44,-60', { w: 5, s: P.metal }) + K.tag('wet specks: 18 °C', 0, -100, { size: 28 }), { x: 842, y: 420 }), 'fx'); p.pop(); s.sfx.click(); return s.wait(1000); }); }
      return follow(); },
    right: function () { n.mood('think'); n.pose('think'); t.mood('happy'); } };
},

/* 4. how much warm water? */
function (s) {
  s.bg('boothin', boothBg()); var TX = 690, TY = 566;
  s.add(K.rect(292, 470, 150, 100, { f: P.wood, pr: 1 }) + K.path('M292,500L442,500M292,536L442,536', { w: 4 }) + K.rect(300, 236, 134, 234, { f: P.metal, pr: 1, r: 14 }) + K.shadeR(390, 242, 40, 222, 2) + K.path('M296,262L438,262M296,446L438,446', { w: 6 }) + K.path('M336,236C336,210 398,210 398,236', { w: 9 }) + K.tag('warm\nwater,\n50 °C', 362, 352, { size: 30 }) + K.path('M434,424L470,424L470,440', { w: 20 }) + K.path('M434,424L470,424L470,438', { w: 10, s: P.accent2 }) + K.path('M452,422L452,402M440,400L464,400', { w: 8 }));
  var n = s.actor('Nell', { x: 568, y: 640, mood: 'calm', pose: 'rest' });
  var wn = s.add('', 'act'), T = thermo(s, { x: 742, yl: 450, yh: 98, lo: 0, hi: 60, marks: [0, 10, 20, 30, 40, 50, 60], v: 18, tail: 76, band: [33, 38, "Nell's feet"] }, 'act'), fr = s.add(K.g(tubCut(), { x: TX, y: TY }), 'act');
  var m = 0, tg = s.add('', 'act'), ch = null; function show(mm, tt) { m = mm; var h = (4 + mm) * KG; wn.html(K.rect(TX - 75, TY - 104, 150, 98, { f: '#5b3420', w: 0 }) + K.rect(TX - 75, TY - 10 - h, 150, h, { f: '#5fb4cf', w: 0 }) + K.line(TX - 75, TY - 10 - h, TX + 75, TY - 10 - h, { s: '#fff', w: 4 })); T.set(tt); tg.html(K.tag(Math.round(tt) + ' °C', 654, K.clamp(T.Y(tt), 110, 420), { size: 31, bg: P.hi }) + K.line(710, T.Y(tt), 727, T.Y(tt), { w: 4 })); } show(0, 18);
  s.add(K.path('M468,630l0,30M540,630l0,30', { w: 9 }) + K.rect(458, 614, 92, 20, { f: P.wood, pr: 1 }), 'act');
  var jn = s.add(jug(0), 'fg'), HJ = { x: 504, y: 614, rot: 0 }; jn.set(HJ);
  s.add(K.rect(846, 470, 92, 16, { f: P.wood, pr: 1 }) + K.path('M858,486L850,570M926,486L934,570', { w: 9 }), 'act'); var mg = s.add(mug(), 'fg'), HM = { x: 880, y: 470, rot: 0 }; mg.set(HM); 
  var o = s.actor('Otis', { x: 964, y: 650, dir: -1, mood: 'happy', layer: 'fg' });
  function fresh() { mg.html(mug()); show(0, 18); jn.set(HJ); mg.set(HM); n.mood('calm'); n.pose('rest'); }
  function pick(i) { fresh(); ch = i === 0 ? .3 : i; if (i) { s.sfx.pour(); var a = jn.m || 0; s.tween(400, function (k) { jn.html(jug(K.lerp(a, i, k))); }); jn.m = i; var w = s.add(K.line(470, 444, 490, 470, { s: '#8fd3e4', w: 9 }), 'act'); s.wait(450).then(function () { w.del(); }); } else { jn.html(jug(0)); jn.m = 0; mg.shake(); } }
  function pour() { var q = ch, nd = q < 1 ? mg : jn, tt = mix(q); show(0, 18); n.turn(1); if (q < 1) n.at(640, 386, 'f', 200); else { n.at(656, 312, 'f', 200); n.at(606, 402, 'b', 200); }
    return nd.to({ x: q < 1 ? 640 : 604, y: q < 1 ? 380 : 400 }, 300).then(function () { return nd.to({ rot: q < 1 ? 96 : 78 }, 200); }).then(function () { s.sfx.pour(); var stream = function (mm) { var y = TY - 10 - (4 + mm) * KG; return K.path(q < 1 ? 'M676,384C684,400 684,440 684,' + y : 'M700,388C712,410 706,430 706,' + y, { s: '#8fd3e4', w: q < 1 ? 7 : 15, cap: 'butt' }); }, st = s.add(stream(0), 'mid'); s.L.act.insertBefore(st.el, fr.el); return s.tween(450 + q * 130, function (k) { show(q * k, mix(q * k)); st.html(stream(q * k)); if (q >= 1) jn.html(jug(q * (1 - k))); }, 'lin').then(function () { st.del(); }); }).then(function () { jn.m = 0; if (q < 1) mg.html(mug(1)); return nd.to({ rot: 0 }, 150); }).then(function () { return nd.to(q < 1 ? HM : HJ, 250); }).then(function () { n.pose('rest'); return s.wait(300); }); }
  var wd; return { tall: true, alt: "Nell's tub holds 4 kilograms of water. Its large thermometer, with a scale from 0 to 60 degrees, reads 18. A green band from 33 to 38 degrees is marked Nell's feet. Beside it is a big tank of warm water at 50 degrees, with a tap. Otis points at a full mug.",
    say: [function () { o.at(900, 448); o.hop(1); n.look(880, 450); }, function () { o.pose('rest'); n.at(700, 250); }], task: function () { n.pose('rest'); },
    build: { label: 'Pour', mount: function (w) { wd = w.seg('Warm water to pour', ['1 mug: 0.3 kg', '1 kg', '2 kg', '3 kg', '4 kg', '5 kg', '6 kg'], pick); var g = wd && document.querySelector('.panel .sg'); if (g) { g.style.flexWrap = 'wrap'; [].forEach.call(g.children, function (b, i) { b.style.flex = i ? '1 0 24%' : '1 0 49%'; b.style.borderTop = '1.5px solid var(--ink)'; b.style.borderBottom = '1.5px solid var(--ink)'; }); } },
      check: function () { if (ch == null) { jn.shake(); mg.shake(); s.sfx.tap(); return null; } return pour().then(function () { if (ch < 1) { o.mood('shock'); n.mood('tired'); return 0; } if (ch < 4) { n.mood('think'); return 1; } return true; }); },
      solve: function () { wd.set(4, true); fresh(); ch = 4; jn.html(jug(0)); jn.m = 0; } },
    wrong: function () { n.pose('hips'); }, right: function () { if (T.v < 33) show(4, 34); n.mood('happy'); n.pose('up'); n.hop(2); o.mood('happy'); } };
},

/* 5. which stores the most energy? */
function (s) {
  s.bg('boothin', boothBg()); var B = 424, CX = [376, 561, 735, 905];
  var back = s.add(K.rect(250, 262, 352, 16, { f: P.wood, pr: 1 }) + K.rect(262, 278, 328, 160, { f: P.wood2, w: 5 }) + boots(300, 262, .7) + K.path('M352,218L396,218M356,218l-4,42M392,218l4,42', { w: 8 }));
  var n = s.actor('Nell', { x: 378, y: 262, sc: .68, sit: 72, mood: 'calm', look: { boots: K.SKIN[0] }, layer: 'mid' }), tb = s.add(K.g(tub(), { x: 500, y: 263, sc: .72 })), tr = s.add(K.tag('34 °C', 536, 84, { size: 30, bg: P.hi }) + K.path('M526,106L524,114', { w: 4 })); var th = s.add(K.g(K.path('M-9,0L-9,-96A9,9 0 0,1 9,-96L9,0Z', { f: P.white, w: 4 }) + K.line(0, 0, 0, -60, { s: P.red, w: 8 }), { x: 524, y: 204 })); s.L.mid.insertBefore(th.el, tb.el);
  var g = s.actor('Mr Gale', { x: 656, y: 556, mood: 'happy', pose: 'arms' });
  s.add(K.rect(282, B, 728, 22, { f: P.wood, pr: 1, r: 3 }) + K.rect(298, B + 22, 696, 220, { f: P.wood2, pr: 1 }), 'act');
  var things = [frame(), mug(), tub(), jug(4)].map(function (q, i) { var d = s.add(q, 'fg'); d.set({ x: CX[i], y: B }); return d; });
  s.add(card(284, B + 12, 184, ['One spark:', 'over 1000 °C,', 'far less than', '0.1 g'], 9, 31) + card(471, B + 12, 182, ['Mug of water:', '50 °C,', '0.3 kg'], 9, 31) + card(656, B + 12, 160, ['Spare tub', 'of water:', '18 °C, 4 kg'], 9, 31) + card(819, B + 12, 178, ['Jug of water:', '50 °C,', '4 kg'], 9, 31) + K.text('spark drawn much\nbigger than real', 424, B + 184, { size: 27, f: P.paper, weight: 700 }), 'fg');
  var A = s.add(closeup('pa', 374, 156, 74, 24, 3, 'mug, 50 °C') + closeup('pb', 572, 156, 74, 24 * .95, 8, 'spare tub, 18 °C') + K.board(672, 84, 322, 136, { f: P.white }) + K.text('The particles in the\ntub move only a\nlittle slower.', 833, 122, { size: 28, lh: 36 }), 'ui'); A.hide();
  var bd = s.add('', 'ui'), nt = s.add('', 'ui'), keep = false; function badges(q) { bd.html(q.map(function (c, i) { return K.g(K.circ(0, 0, 25, { f: P.accent }) + K.text(i + 1, 0, 12, { size: 34, f: P.paper, font: 'sign' }), { x: CX[c] + [-62, -44, -64, 62][c], y: B - [86, 58, 96, 130][c] }); }).join('')); }
  function pos(q, c) { return q.indexOf(c); }
  return { tall: true, alt: "Nell's feet are in the warm tub at last. On a bench stand four things: one spark, drawn in a frame, over 1000 degrees, far less than 0.1 grams; a mug of water at 50 degrees, 0.3 kilograms; the spare tub, 18 degrees, 4 kilograms; and a jug of water, 50 degrees, 4 kilograms. Two close-ups show 12 touching particles each, with arrows. The arrows for the tub are very slightly shorter.",
    enter: function () { n.mood('shock'); s.sfx.splash(); s.wait(700).then(function () { n.mood('happy'); n.pose('up'); n.hop(1); }); }, say: function () { s.tween(2400, function (k) { g.hand.f = [-.3 + Math.sin(k * 44) * .1, .42]; g.hand.b = [.34 - Math.sin(k * 44) * .1, .46]; }, 'lin').then(function () { g.turn(-1); g.pose('point'); }); },
    cap: function () { [back, tb, tr, th].forEach(function (q) { q.hide(200); }); n.hide(); g.walk(1150); A.pop(); }, task: function () { g.hide(); },
    order: { icons: [K.g(frame(), { y: 44, sc: .92 }), K.g(mug(), { y: 30, sc: 1.3 }), K.g(tub(), { y: 30, sc: .56 }), K.g(jug(4), { y: 46, sc: .6 })], iconBox: '-50 -50 100 100', place: function (q) { badges(q); if (!keep) nt.html(''); if (q.length) things[q[q.length - 1]].to({ y: B - 16 }, 110).then(function () { things[q[q.length - 1]] && things.forEach(function (d) { d.to({ y: B }, 130, 'bounce'); }); }); },
      slip: function (q) { var k = pos(q, 0) === 3 ? 0 : pos(q, 1) > pos(q, 3) ? 1 : pos(q, 2) < pos(q, 0) ? 2 : pos(q, 2) > pos(q, 3) ? 4 : pos(q, 2) < pos(q, 1) ? 3 : -1; return k; } },
    wrong: function (k) { var h = { 0: K.tag('one spark: almost no mass', 470, 290, { size: 28, bg: P.hi }), 1: K.tag('tub → 20 °C', 545, 312, { size: 28, bg: P.hi }) + K.tag('tub → 34 °C', 884, 246, { size: 28, bg: P.hi }), 2: K.tag('over 13 times as many particles', 690, 288, { size: 28, bg: P.hi }), 3: K.tag('over 13 times as many particles', 690, 288, { size: 28, bg: P.hi }), 4: K.tag('18 °C', 735, 296, { size: 30, bg: P.hi }) + K.tag('50 °C', 905, 246, { size: 30, bg: P.hi }) }[k]; if (h) { nt.html(h); nt.pop(); keep = true; setTimeout(function () { keep = false; }, 0); } },
    right: function () { nt.html(''); badges([0, 1, 2, 3]); things.forEach(function (d, i) { s.wait(i * 160).then(function () { s.sfx.pop(); return d.to({ y: B - 24 }, 140, 'out'); }).then(function () { return d.to({ y: B }, 180, 'bounce'); }); }); } };
},

/* 6. the winners' steps */
function (s) {
  s.bg('ring', L.tentIn({}));
  var X = [470, 614, 772, 922], H = [466, 404, 342, 280], W = [132, 136, 158, 130], N = ['spark', 'mug', 'spare tub', 'jug'], col = [P.blue, P.green, P.orange, P.accent2];
  s.add(X.map(function (x, i) { var x0 = [404, 536, 690, 852][i], w = [132, 154, 162, 138][i]; return K.rect(x0, H[i], w, 590 - H[i], { f: col[i], pr: 1 }) + K.shadeR(x0 + w - 30, H[i] + 4, 28, 584 - H[i], 1) + K.rect(x0 - 3, H[i] - 4, w + 6, 16, { f: P.paper }) + K.text(N[i], x0 + w / 2, H[i] + 50, { size: 30 }); }).join(''));
  var th = [frame(), mug(), tub(), jug(4)].map(function (q, i) { var d = s.add(q, 'act'); d.set({ x: X[i] + (i === 1 ? -1 : 0), y: H[i] - 4 }); return d; });
  s.add(K.tag('Steps show the order only.\nThey are not to scale.', 480, 112, { size: 27 }), 'mid');
  var g = s.actor('Mr Gale', { x: 340, y: 660, look: { hat: null }, mood: 'proud', layer: 'fg' }), n = s.actor('Nell', { x: 1136, y: 650, dir: -1, mood: 'happy', pose: 'up' }); g.hold(K.g(tophat(), { sc: .78 }), { x: 2, y: 40, rot: -6 }); g.pose({ f: [-.3, .3], b: [.5, .5] }, 0);
  var ar = null; return { alt: 'Four things stand on steps, like winners at a sports day: the spark on the lowest step, then the mug, then the spare tub, and the jug on the top step. Mr Gale has taken off his hat to the jug.',
    enter: function () { s.confetti(922, 160, 24); s.sfx.win(); g.to({ rot: 8 }, 400).then(function () { return g.to({ rot: 0 }, 400); }); }, say: function () { g.look(900, 220); s.wait(900).then(function () { g.mood('think'); g.look(700, 300); }); },
    model: function () { if (ar) return; g.mood('happy'); ar = s.add(K.tag('tiny mass', 470, 330, { size: 28, bg: P.hi }) + K.tag('far more mass', 738, 180, { size: 28, bg: P.hi }), 'fx'); ar.pop(); th[3].to({ y: H[3] - 26 }, 180, 'out').then(function () { return th[3].to({ y: H[3] - 4 }, 200, 'bounce'); }); } };
},

/* 7. two kettles */
function (s) {
  s.bg('teastall', K.room({ wall: '#4d8f86', low: '#3b776f' }) + K.shelf(1050, 200, 210, K.jar(1090, 200, .6, { c: '#7a3f24' }) + K.jar(1160, 200, .6, { c: P.accent2 }) + K.rect(1200, 150, 40, 50, { f: P.accent, w: 4 })) + K.g([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(function (i) { return K.path('M' + (-40 + i * 98) + ',-40l98,0l0,86a49,26 0 0,1 -98,0Z', { f: i % 2 ? P.paper : P.accent, w: 4 }); }).join('')));
  s.add(L.bench(276, 470, 700));
  var X = [428, 806], m = [.5, 1.5], KT = X.map(function (x, i) { return s.add(kettle('PQ'[i], m[i], 15), 'mid').set({ x: x, y: 470 }); });
  var lb = s.add(K.tag('P: 0.5 kg of water,\n15 °C', 436, 146, { size: 28 }) + K.tag('Q: 1.5 kg of water,\n15 °C', 806, 146, { size: 28 })); function start() { lb.html(K.tag('P: 0.5 kg of water,\n15 °C at the start', 436, 146, { size: 28 }) + K.tag('Q: 1.5 kg of water,\n15 °C at the start', 806, 146, { size: 28 })); }
  s.add(K.tag('same model,\nsame power', 617, 522, { size: 27 }), 'mid');
  var ck = s.add(''), o = s.actor('Otis', { x: 950, y: 664, dir: -1, mood: 'happy', layer: 'fg' });
  function clock(q) { ck.html(K.circ(598, 284, 50, { f: P.white, pr: 1 }) + [0, 15, 30, 45].map(function (v) { var a = v / 60 * 6.283; return K.line(598 + Math.sin(a) * 43, 284 - Math.cos(a) * 43, 598 + Math.sin(a) * 34, 284 - Math.cos(a) * 34, { w: 4 }); }).join('') + K.line(598, 284, 598 + Math.sin(q / 60 * 6.283) * 34, 284 - Math.cos(q / 60 * 6.283) * 34, { w: 6, s: P.accent }) + K.circ(598, 284, 6, { f: P.ink, w: 0 }) + K.tag(Math.round(q) + ' s', 598, 362, { size: 30 })); } clock(0);
  function temp(k) { KT[0].html(kettle('P', .5, 15 + 55 * k, k > 0 && k < 1)); KT[1].html(kettle('Q', 1.5, 15 + 18 * k, k > 0 && k < 1)); } var ran = false, ar = s.add(K.arrow(428, 606, 428, 480, { w: 24, c: P.accent2 }) + K.arrow(806, 606, 806, 480, { w: 24, c: P.accent2 }) + K.tag('same energy in', 617, 596, { size: 29 }), 'fg'); ar.hide();
  function run(fast) { start(); ar.hide(); if (ran || fast) { temp(1); clock(60); ran = true; ar.pop(); return s.wait(fast ? 1 : 500); } s.sfx.click(); s.sfx.fizz(); return s.tween(1100, function (k) { clock(60 * k); temp(k); }, 'lin').then(function () { ran = true; temp(1); s.sfx.click(); ar.pop(); o.mood('shock'); return s.wait(300); }); }
  return { alt: 'Two kettles of the same model stand side by side, switched off, with their lids closed. The window in P shows a little water: 0.5 kilograms at 15 degrees. The window in Q shows a lot: 1.5 kilograms at 15 degrees. A clock waits at 0 seconds.',
    say: function () { o.at(850, 400); s.wait(1500).then(function () { o.pose('up'); o.hop(1); }); }, task: function () { o.pose('think'); o.mood('think'); },
    choose: function (i, op, shown) { if (shown) return run(true); if (op.ok) return run(); var gh = i === 1 ? s.add(thought(0, 0, 70, K.text('Q', 0, -10, { size: 46, font: 'sign' }) + K.text('hotter', 0, 30, { size: 30 })), 'fx').set({ x: 920, y: 260 }) : s.add(K.path('M416,604l0,-52l-22,0l34,-42l34,42l-22,0l0,52z', { f: P.white, w: 4, dash: '10 8' }) + K.path('M800,604l0,-20l-12,0l18,-24l18,24l-12,0l0,20z', { f: P.white, w: 4, dash: '8 7' }), 'fg'); gh.pop(); return s.wait(700).then(function () { gh.hide(200); return run(); }); },
    right: function () { o.mood('happy'); o.pose('pointup'); } };
},

/* 8. gates open */
function (s) {
  gate(s, 1); booth(s, 1);
  s.add(boots(372, 562), 'act'); s.add(K.path('M404,484L474,484L484,560M410,484L400,560', { w: 15 }) + K.path('M404,484L474,484L484,560M410,484L400,560', { w: 7, s: P.wood }), 'act');
  var n = s.actor('Nell', { x: 446, y: 558, sit: 72, mood: 'happy', look: { boots: K.SKIN[0] } }); s.add(K.g(tub(), { x: 556, y: 580 }), 'act'); n.sit = 92; n.y = 552;
  /* far off, behind a rope */
  s.add(K.path('M632,458C700,440 800,440 860,458L880,486L612,486Z', { f: '#3d6b58', w: 4 }));
  var g = s.actor('Mr Gale', { x: 728, y: 460, sc: .58, goggles: true, gloves: true, mood: 'proud', layer: 'mid' }); var h = [778, 344], sp = s.add(K.g(sparkler(), { sc: .6 })); sp.set({ x: h[0], y: h[1], rot: 40 }); g.at(h[0], h[1]); var tip = [h[0] + Math.sin(.698) * 90, h[1] - Math.cos(.698) * 90];
  s.add(ropeFence(630, 866, 474, .6));
  var lit = s.add(K.path('M0,-22L5,-7L19,-14L9,0L22,7L7,8L9,22L-2,10L-12,19L-8,5L-22,2L-9,-4L-14,-17L-3,-8Z', { f: P.hi, w: 3, cls: 'flk' })); lit.set({ x: tip[0], y: tip[1] }); lit.hide(); var r = 0, on = false; s.tick(function (t, dt) { if (!on) return; r += dt * 22; while (r > 1) { r--; spark(s, tip[0], tip[1], null, 448); } });
  var q = [1, 0, 2, 3].map(function (i, j) { var a = s.actor('Q' + i, { x: 700 + j * 104, y: 596 - j % 2 * 10, sc: .84, dir: -1, look: QU[i], mood: 'happy', pose: 'hold', layer: 'fg' }); a.hold(K.g(mug(), { sc: .8 }), { x: 4, y: 18, hand: j ? 'f' : 'b' }); return a; });
  var tk = s.add(ticket(), 'fg'); tk.set({ x: 606, y: 396 }); n.at(584, 408);
  return { alt: 'The ticket booth is open. Nell sits with her feet in the warm tub and hands out tickets. People come in with cups of tea. Far away, behind a rope, in goggles and thick gloves, Mr Gale holds up a sparkler.',
    enter: function () { q.forEach(function (a, i) { a.x += 260; a.walk(700 + i * 104); }); }, say: [function () { n.hop(0); s.sfx.bell(); s.wait(700).then(function () { q[0].at(640, 424, 'f'); }); }, function () { on = true; lit.show(); s.sfx.fizz(); q.forEach(function (a) { a.look(760, 260); }); }],
    do: function (done) { s.tap({ x: 606, y: 396, r: 50 }, 'A ticket', function () { s.sfx.stamp(); tk.to({ y: 300, sc: 2.2, x: 620 }, 420, 'back').then(function () { s.confetti(620, 320, 30); n.pose('up'); s.sfx.win(); q.forEach(function (a, i) { s.wait(i * 70).then(function () { a.hop(2); }); }); return s.wait(900); }).then(done); }); } };
}
] } });

/* ---------- people who are not in the cast ---------- */
var EX = [
  { stubble: false, h: 'adult', skin: 3, hair: 'mop', hc: '#1d1512', top: 'jumper', tc: '#7d5aa0', legs: '#2b3350', boots: '#2b1d1a', voice: 1 },
  { stubble: false, h: 'adult', skin: 1, hair: 'bun', hc: '#a9522a', top: 'cardigan', tc: '#e2452f', legs: '#3b2a5e', boots: '#2b1d1a', voice: 1.1 },
  { stubble: false, h: 'adult', skin: 0, hair: 'pony', hc: '#d9a23c', top: 'jumper', tc: '#3a9a72', legs: '#2b3350', boots: '#2b1d1a', voice: 1.1 }];
var QU = [
  { stubble: false, h: 'adult', skin: 0, hair: 'grey', hc: '#d8d2c8', top: 'coat', tc: '#7d5aa0', legs: '#2b3350', boots: '#2b1d1a' },
  { stubble: false, h: 'kid', skin: 1, hair: 'puffs', hc: '#7a3f24', top: 'raincoat', tc: '#3a8fc4', legs: '#8a3a5a', boots: '#f5b22e' },
  { stubble: false, h: 'adult', skin: 1, hair: 'bob', hc: '#5a3820', top: 'anorak', tc: '#3a9a72', legs: '#3b2a5e', boots: '#4a2f2a' },
  { stubble: false, h: 'adult', skin: 0, hair: 'short', hc: '#a9522a', top: 'jumper', tc: '#e2452f', legs: '#2b3350', boots: '#2b1d1a', hat: 'beanie', hatc: '#3a8fc4' },
  { stubble: false, h: 'kid', skin: 3, hair: 'curls', hc: '#2a1a16', top: 'anorak', tc: '#f0979a', legs: '#2b3350', boots: '#3a9a72' }];

/* ---------- chapter 1 pieces ---------- */
/* a solid block: front face w x h, standing on 0,0, with a top and a side */
var MAT = { pine: ['#dfa75f', '#efc688', '#b9803f'], steel: ['#a3adbd', '#cdd4de', '#77819a'], dark: ['#6b4330', '#875a42', '#4a2c1f'], foam: ['#fbf6ea', '#ffffff', '#d9d3c4'], water: ['#5fb4cf', '#a9dbe6', '#4396b2'] };
function blk(w, h, d, k, letter) { var m = MAT[k], x = -w / 2, dy = d * .6, lw = w < 50 ? 4 : 5, s = K.path('M' + x + ',' + -h + 'l' + d + ',' + -dy + 'l' + w + ',0l' + -d + ',' + dy + 'Z', { f: m[1], w: lw }) + K.path('M' + -x + ',' + -h + 'l' + d + ',' + -dy + 'l0,' + h + 'l' + -d + ',' + dy + 'Z', { f: m[2], w: lw }) + K.rect(x, -h, w, h, { f: m[0], w: lw }), i;
  if (k === 'pine' && h > 24) for (i = 1; i < 4; i++) s += K.path('M' + (x + 5) + ',' + (-h * i / 4) + 'q' + w * .25 + ',' + (i % 2 ? -5 : 5) + ' ' + (w * .46) + ',0t' + w * .42 + ',0', { w: 2.5, s: '#9a6a30', o: .7 });
  if (k === 'dark') for (i = 1; i < 3; i++) s += K.path('M' + (x + 5) + ',' + (-h * i / 3) + 'q' + w * .25 + ',4 ' + (w * .46) + ',0t' + w * .42 + ',0', { w: 2.5, s: '#3a2117', o: .8 });
  if (k === 'steel') s += K.path('M' + (x + w * .14) + ',' + (-h * .2) + 'L' + (x + w * .14) + ',' + (-h * .78), { s: '#eef2f6', w: Math.max(3, w * .06) });
  if (k === 'foam') { var r = K.rnd(4); for (i = 0; i < w * h / 420; i++) s += K.circ(x + 8 + r() * (w - 16), -8 - r() * (h - 16), 2.4, { f: '#cfc7b2', w: 0 }); }
  if (k === 'water') s += K.path('M' + (x + 9) + ',' + (-h + 12) + 'L' + (x + 9) + ',-26', { s: '#fff', w: 5, o: .9 });
  return s + (letter ? K.text(letter, k === 'steel' && w < 50 ? 2 : 0, -h / 2 + Math.min(44, h * .8) * .36, { size: Math.max(27, Math.min(44, h * .8)), font: 'sign', f: k === 'dark' ? P.paper : P.ink }) : ''); }
var DIM = { P: [160, 80, 40, 'pine'], Q: [37, 37, 11, 'steel'], R: [74, 37, 11, 'dark'], S: [200, 80, 40, 'foam'] }, DEN = { P: .5, Q: 7.8, R: 1.25, S: .02 }, VOL = { P: 4000, Q: 100, R: 200, S: 5000 };
/* a log seen from the side, centred on 0,0 */
function log(w, h) { var e = h * .17; return K.path('M' + (-w / 2 + e) + ',' + -h / 2 + 'L' + (w / 2 - e) + ',' + -h / 2 + 'A' + e + ',' + h / 2 + ' 0 0,1 ' + (w / 2 - e) + ',' + h / 2 + 'L' + (-w / 2 + e) + ',' + h / 2 + 'Z', { f: '#9a6238', w: 5 }) + K.shade('M' + (-w / 2 + e) + ',' + h * .12 + 'L' + (w / 2 - 2) + ',' + h * .12 + 'A' + e + ',' + h / 2 + ' 0 0,1 ' + (w / 2 - e) + ',' + h / 2 + 'L' + (-w / 2 + e) + ',' + h / 2 + 'Z', 1) + K.path('M' + -w * .28 + ',' + -h * .26 + 'l' + w * .2 + ',0M' + w * .02 + ',' + -h * .3 + 'l' + w * .3 + ',0M' + -w * .2 + ',' + -h * .02 + 'l' + w * .34 + ',0M' + w * .24 + ',' + h * .03 + 'l' + w * .14 + ',0M' + -w * .3 + ',' + h * .25 + 'l' + w * .22 + ',0M' + w * .06 + ',' + h * .27 + 'l' + w * .26 + ',0', { w: 4, o: .55 }) + K.ell(-w / 2 + e, 0, e, h / 2, { f: '#efc688', w: 5 }) + K.ell(-w / 2 + e, 0, e * .62, h * .31, { w: 3, o: .6 }) + K.ell(-w / 2 + e, 0, e * .28, h * .13, { w: 3, o: .6 }); }
/* steel bolt lying down, centred: 15 cm at 4 px a cm, as thick as a finger */
function bolt() { return K.rect(-30, -4, 60, 8, { f: '#eef2f6', w: 3 }) + K.rect(-36, -9, 11, 18, { f: '#cdd4de', w: 3, r: 2 }) + K.path('M8,-4l0,8M14,-4l0,8M20,-4l0,8M26,-4l0,8', { w: 2 }); }
function bigScale(x, y, name, read, sc) { return K.g(K.rect(-134, -52, 268, 52, { f: P.metal, pr: 1, r: 7 }) + K.text(name, name.length > 8 ? -60 : -66, -17, { size: 27 }) + K.rect(20, -44, 106, 36, { f: P.ink, w: 0, r: 4 }) + K.text(read, 73, -16, { size: 28, f: P.hi, font: 'num' }) + K.rect(-20, -62, 40, 12, { f: P.metal2, w: 4 }) + K.rect(-136, -74, 272, 14, { f: P.metal, w: 5, r: 5 }), { x: x, y: y, sc: sc || 1 }); }
function card(x, y, w, ls, big, lh) { lh = lh || 38; return K.rect(x, y, w, ls.length * lh + 14, { f: P.white, pr: 1, r: 4 }) + K.circ(x + w / 2, y + 1, 6, { f: P.accent, w: 3 }) + ls.map(function (l, i) { return K.text(l, x + w / 2, y + lh * (i + 1) - 3, { size: i === big ? 29 : 27, weight: i === 0 || i === big ? 800 : 700 }); }).join(''); }
function train() { function car(x, c) { return K.g(K.rect(-30, -34, 60, 22, { f: c, w: 4 }) + K.path('M-26,-34l0,-22M26,-34l0,-22M-32,-58l64,0', { w: 4 }) + K.circ(0, -42, 9, { f: K.SKIN[K.folk(159 + Math.round((x - 78) / 72))[0]], w: 3 }) + K.circ(-18, -9, 9, { f: P.ink, w: 0 }) + K.circ(18, -9, 9, { f: P.ink, w: 0 }), { x: x, y: 0 }); } return K.g(K.rect(-38, -40, 58, 28, { f: P.accent, w: 4 }) + K.rect(0, -66, 30, 54, { f: P.accent, w: 4 }) + K.rect(6, -60, 18, 18, { f: P.hi, w: 3 }) + K.path('M-28,-40l-3,-22l16,0l-3,22z', { f: P.ink, w: 3 }) + K.circ(-24, -10, 10, { f: P.ink, w: 0 }) + K.circ(12, -10, 10, { f: P.ink, w: 0 }), {}) + car(78, P.accent2) + car(150, P.blue) + car(222, P.green) + K.path('M30,-18l18,0M108,-18l12,0M180,-18l12,0', { w: 5 }); }
function hut(x, y) { return K.g(K.rect(-88, -236, 176, 236, { f: '#b0574f', pr: 1 }) + [-60, -30, 0, 30, 60].map(function (v) { return K.line(v, -234, v, -2, { w: 2.5, o: .3 }); }).join('') + K.shadeR(50, -232, 36, 230, 2) + K.path('M-112,-226L0,-300L112,-226L102,-210L0,-276L-102,-210Z', { f: P.blue, pr: 1 }) + K.rect(-82, -206, 164, 36, { f: P.ink, r: 3 }) + K.text('WORKSHOP', 0, -179, { size: 25, font: 'sign', f: P.hi, cls: 'deco' }) + K.door(-44, -148, 88, 148, { f: '#2f7f86' }) + K.circ(66, -126, 11, { f: P.hi, w: 4 }), { x: x, y: y }); }
function platform(x, y, w) { return K.path('M' + (x + 26) + ',' + (y - 22) + 'L' + (x + w - 26) + ',' + (y - 22) + 'L' + (x + w) + ',' + y + 'L' + x + ',' + y + 'Z', { f: '#d79a5b', pr: 1 }) + [1, 2, 3, 4, 5, 6].map(function (i) { return K.line(x + 26 + (w - 52) * i / 7, y - 22, x + w * i / 7, y, { w: 3, o: .5 }); }).join('') + K.rect(x, y, w, 26, { f: P.wood, pr: 1 }) + [1, 2, 3, 4, 5, 6].map(function (i) { return K.line(x + w * i / 7, y, x + w * i / 7, y + 26, { w: 3, o: .5 }); }).join(''); }
/* floats under the stage: two pine beams and two blocks of wrapped foam. top at y, each 46 deep */
function floats(x, y, w) { var q = w / 4, s = ''; ['pine', 'foam', 'foam', 'pine'].forEach(function (k, i) { var a = x + q * i + 5, b = q - 10; s += K.rect(a, y, b, 46, { f: k === 'pine' ? '#dfa75f' : '#3a8fc4', w: 5 }) + (k === 'pine' ? K.path('M' + (a + 8) + ',' + (y + 11) + 'l' + (b - 18) + ',0M' + (a + 8) + ',' + (y + 36) + 'l' + (b - 18) + ',0', { w: 3, o: .4 }) : K.path('M' + (a + 8) + ',' + y + 'l0,46M' + (a + b - 8) + ',' + y + 'l0,46', { w: 6, s: P.paper })) + K.text(k, a + b / 2, y + 32, { size: k === 'pine' ? 24 : 21, f: k === 'pine' ? P.ink : P.paper, cls: 'deco' }); }); return s; }
function guitar() { return K.g(K.rect(-5, -92, 10, 66, { f: P.wood2, w: 4 }) + K.rect(-9, -106, 18, 18, { f: P.ink, w: 3 }) + K.path('M-20,-28C-26,-14 -14,-8 -26,6C-34,26 -18,38 0,38C18,38 34,26 26,6C14,-8 26,-14 20,-28C12,-38 -12,-38 -20,-28Z', { f: P.accent2, w: 4 }) + K.circ(0, 4, 9, { f: P.ink, w: 0 }), { rot: 62 }); }
function trumpet() { return K.path('M-30,-6L26,-6C38,-8 44,-16 50,-24L50,20C44,10 38,4 26,2L-30,2Z', { f: P.hi, w: 4 }) + K.path('M-10,-6l0,-12M0,-6l0,-12M10,-6l0,-12M-14,2c0,18 30,18 30,0', { w: 4 }); }
function drums() { return K.path('M-58,0L-44,-74M-30,0L-44,-74M70,0L58,-112M46,0L58,-112', { w: 5 }) + K.ell(-44, -76, 30, 7, { f: P.paper }) + K.path('M-74,-76l0,18a30,8 0 0,0 60,0l0,-18', { f: P.blue, w: 4 }) + K.ell(-44, -76, 30, 8, { f: P.paper, w: 4 }) + K.ell(58, -114, 36, 7, { f: P.hi, w: 4 }) + K.circ(6, -44, 44, { f: P.accent, pr: 1 }) + K.circ(6, -44, 33, { f: P.paper, w: 4 }) + K.path('M6,-64l6,13l14,2l-10,10l2,14l-12,-7l-12,7l2,-14l-10,-10l14,-2z', { f: P.accent2, w: 3 }); }
function spanner() { return K.path('M-6,18L-6,-34C-18,-40 -18,-56 -10,-62L-8,-48L8,-48L10,-62C18,-56 18,-40 6,-34L6,18Z', { f: P.metal, w: 4 }); }
function splash(s, x, y, n) { s.sfx.splash(); for (var i = 0; i < n; i++) (function (i) { var d = s.add(K.path('M0,-9C7,2 5,9 0,9C-5,9 -7,2 0,-9Z', { f: '#9fdbe6', w: 3 }), 'fx'), vx = (i - (n - 1) / 2) * 190 / n; d.set({ x: x, y: y }); s.tween(600, function (k) { d.set({ x: x + vx * k, y: y - 92 * Math.sin(k * 3.14) * (1 - Math.abs(i - (n - 1) / 2) / n) }); }, 'lin').then(function () { d.del(); }); })(i); }
function bub(s, x, y, n) { for (var i = 0; i < n; i++) (function (i) { s.wait(i * 110).then(function () { var b = s.add(K.circ(0, 0, 4 + i % 3 * 2, { s: '#fff', w: 3 }), 'fx'); return s.tween(700, function (k) { b.set({ x: x + Math.sin(k * 9 + i) * 6, y: y + 40 - k * 110, op: 1 - k * k }); }, 'lin').then(function () { b.del(); }); }); })(i); }
/* a hand of a leaning person, put at a place on the stage */
function handRot(a, X, Y, h) { h = h || 'f'; var r = -a.rot * Math.PI / 180, dx = (X - a.x) / (a.sc * a.dir), dy = (Y - a.y) / a.sc, px = dx * Math.cos(r) - dy * Math.sin(r), py = dx * Math.sin(r) + dy * Math.cos(r), sh = a.shoulder(h), o = {}; o[h] = [(px - sh[0]) / a.R, (py - sh[1]) / a.R]; a.pose(o, a.rdy ? 160 : 0); a.rdy = 1; }
/* the lake from the side. Deck 330, water line 352, bed 545 */
function lake(s, later) {
  var bx = ''; for (var i = 0; i < 9; i++) bx += K.rock([300, 470, 590, 1010, 1100, 1210, 180, 60, 900][i], [566, 590, 572, 560, 580, 566, 574, 566, 600][i], [.3, .4, .26, .34, .5, .4, .5, .4, .36][i]);
  s.bg('lake', L.sky('dusk', { sun: false }) + K.hills(318, 60, 2, '#31497a') + K.wheel(1110, 190, 110) + K.rect(-40, 352, 1360, 260, { f: '#4fa6ba', w: 0 }) + K.path('M60,548c-10,-40 12,-60 0,-104M90,552c10,-36 -10,-50 2,-86M1180,548c-12,-50 14,-70 0,-120M1214,552c10,-30 -8,-50 4,-80', { s: '#2f7a5c', w: 11 }) + K.path('M-60,548C60,540 180,545 300,545L1010,545C1100,545 1200,538 1340,550L1340,760L-60,760Z', { f: '#d9b87c', pr: 1 }) + K.shade('M-60,606C200,590 400,620 640,604S1100,600 1340,610L1340,760L-60,760Z', 1) + bx +
    /* the workshop, open at the front */
    K.rect(208, 122, 320, 208, { f: '#8f4240', pr: 1 }) + K.rect(224, 138, 288, 192, { f: '#b0574f', w: 4 }) + K.path('M176,130L368,48L560,130L548,148L368,72L188,148Z', { f: P.blue, pr: 1 }) + K.path('M250,170l0,46M284,166l0,30m-12,0l24,0l-5,38l-14,0z', { w: 6 }) + (later ? '' : K.rect(316, 262, 204, 14, { f: P.wood, w: 4 }) + K.path('M330,276l0,54M506,276l0,54', { w: 8 })) +
    /* jetty */
    [310, 438, 712].map(function (x) { return K.rect(x - 9, 340, 18, 214, { f: P.wood2 }); }).join('') + K.rect(-40, 330, 776, 16, { f: P.wood, pr: 1 }) + [30, 110, 190, 270, 350, 430, 510, 590, 670].map(function (x) { return K.line(x, 332, x, 344, { w: 3, o: .5 }); }).join('') +
    /* the crane */
    K.path('M548,330L548,86M548,100L962,100M548,166L640,100', { w: 15 }) + K.path('M548,330L548,86M548,100L962,100M548,166L640,100', { w: 6, s: P.accent2 }) + K.circ(950, 104, 11, { f: P.metal, w: 4 }));
  if (!s.RM) { var f = s.add(fish('#ee7d35')), f2 = s.add(fish('#f5b22e')); s.tick(function (t) { var a = (t * 30) % 760; f.set({ x: 1000 + (a < 380 ? a : 760 - a) - 40, y: 440 + Math.sin(t) * 8, sx: a < 380 ? 1 : -1 }); var b = (t * 22) % 480; f2.set({ x: 20 + (b < 240 ? b : 480 - b), y: 480 + Math.sin(t * 1.3) * 7, sx: b < 240 ? 1 : -1 }); }); }
}
function fish(c) { return K.path('M-18,0C-8,-12 12,-12 20,0C12,12 -8,12 -18,0ZM-18,0L-32,-10L-32,10Z', { f: c, w: 4 }) + K.circ(11, -2, 2.5, { f: P.ink, w: 0 }); }
function water(s) { s.add('<rect x="-40" y="352" width="1360" height="193" fill="#2f86a0" opacity=".3"/>' + K.path('M-40,352L1320,352', { s: '#eafaff', w: 6 }), 'fg'); }
function smallBench() { return K.rect(308, 262, 216, 14, { f: P.wood, w: 4 }) + K.path('M322,276l0,54M510,276l0,54', { w: 8 }) + K.rect(312, 238, 150, 24, { f: '#dfa75f', w: 4 }) + K.path('M320,248l60,0M396,252l56,0', { w: 2.5, o: .5 }) + K.path('M326,282l0,-50l-10,0M326,282l12,0', { w: 6 }) + K.path('M426,232l14,-46l14,4l-12,46z', { f: P.metal, w: 3.5 }) + K.path('M436,186l4,-20l26,6l-6,22z', { f: P.accent, w: 4 }) + K.g(blk(20, 20, 7, 'steel'), { x: 490, y: 262 }) + K.tag('100 cm³', 462, 302, { size: 27, pad: 7 }); }

/* the fair test: saw, beam, two scales. 0.3 px for each cm3; the beam is as thick as the steel cube is wide (30 px), so 100 cm3 of pine is the same cube */
function cutShop(s) {
  var X0 = 276, Q = .3, v = null, cutV = null, done = false, add = function (q) { return s.add(q, 'ui'); };
  for (var a in s.actors) s.actors[a].hide(); s.L.fx.innerHTML = '';
  add(K.room({ wall: '#b0574f', low: '#8f4240' }) + K.rect(1076, 110, 170, 190, { f: P.wood, pr: 1 }));
  add(K.rect(244, 206, 792, 20, { f: P.wood, pr: 1, r: 3 }) + K.path('M262,226L262,266L290,226M1018,226L1018,266L990,226', { w: 7 }) + K.rect(930, 168, 26, 40, { f: P.metal }) + K.path('M956,188l26,0M976,176l0,24', { w: 7 }));
  var beam = add(''), tag = add(''), t = s.actor('Tamsin 2', { look: Object.assign({}, K.CAST.Tamsin), x: 330, y: 720, sc: 1.22, goggles: true, mood: 'think', pose: 'think', layer: 'ui', cut: true });
  add(K.rect(238, 560, 804, 22, { f: P.wood, pr: 1, r: 3 }) + K.rect(254, 582, 772, 90, { f: P.wood2, pr: 1 }));
  /* long pan for the pine, the same kind of scales for the steel */
  function sc(x, w, r) { return K.rect(x - 82, 508, 164, 52, { f: P.metal, pr: 1, r: 7 }) + K.rect(x - 64, 515, 128, 38, { f: P.ink, w: 0, r: 4 }) + K.text(r, x, 545, { size: 31, f: P.hi, font: 'num' }) + K.rect(x - 14, 498, 28, 12, { f: P.metal2, w: 4 }) + K.rect(x - w / 2, 486, w, 13, { f: P.metal, w: 5, r: 5 }); }
  var s1 = add(sc(566, 620, '? g')), s2 = add(sc(958, 148, '? g')); add(K.g(blk(30, 30, 10, 'steel'), { x: 958, y: 486 }) + K.tag('steel\n100 cm³', 958, 400, { size: 28 }));
  var piece = add(''), ptag = add(''), inset = add(''), saw = add('<g class="bl">' + K.path('M-9,-74L9,-74L5,40L-5,40Z', { f: P.metal, w: 4 }) + K.path('M-5,34l-5,-8l6,-6l-6,-8l6,-6l-6,-8l6,-6', { w: 2.5 }) + K.path('M-26,-116C-30,-70 26,-70 26,-104C26,-122 -18,-128 -26,-116ZM-10,-104C-8,-94 10,-92 11,-102C8,-108 -6,-110 -10,-104Z', { f: P.accent }) + '</g>');
  function len(q) { return q * Q; }
  function draw(off) { var x = X0 + (off ? len(off) : 0); beam.html(K.rect(x, 176, 934 - x, 30, { f: '#dfa75f', w: 4 }) + K.path('M' + (x + 10) + ',186L' + (x + (934 - x) * .5) + ',186M' + (x + (934 - x) * .4) + ',197L924,197', { w: 2.5, s: '#9a6a30', o: .7 }) + (v != null && !off ? K.rect(X0, 176, len(v), 30, { f: P.hi, w: 4 }) + K.line(X0 + len(v), 158, X0 + len(v), 206, { w: 4, dash: '7 6' }) : '')); tag.html(v == null ? '' : K.tag(v + ' cm³', K.clamp(X0 + len(v) / 2, 326, 900), 254, { size: 31, bg: P.hi })); }
  function clear() { if (cutV == null) return; cutV = null; piece.html(''); ptag.html(''); inset.html(''); s1.html(sc(566, 620, '? g')); s2.html(sc(958, 148, '? g')); }
  function put(q, quiet) { if (done) return; clear(); v = q == null ? null : K.clamp(Math.round(q / 20) * 20, 20, 2000); saw.set({ x: v == null ? 1000 : X0 + len(v), y: 168 }); draw(); } put(null);
  s.drag(saw, { x0: X0 + 6, x1: 1000, y0: 168, y1: 168, snap: 0, key: 6, label: 'Saw. Arrow keys slide it along the beam', hit: { x: -50, y: -130, w: 100, h: 180 }, move: function (x) { if (x > X0 + 640) { if (v != null) { clear(); v = null; draw(); } return; } var q = Math.min(2000, (x - X0) / Q); if (Math.round(q / 20) * 20 !== v) s.sfx.click(); put(q); } });
  saw.front = function () { return saw; }; /* moving the node in the page would drop the pointer in a fast drag */
  function weigh(q) { s1.html(sc(566, 620, Math.round(q * .5) + ' g')); s2.html(sc(958, 148, '780 g')); ptag.html(K.tag('pine ' + q + ' cm³', 566, 420, { size: 28 })); }
  function same() { inset.html(K.rect(436, 232, 410, 162, { f: P.white, pr: 1, r: 4 }) + K.g(blk(84, 84, 24, 'pine'), { x: 526, y: 342 }) + K.g(blk(84, 84, 24, 'steel'), { x: 740, y: 342 }) + K.text('50 g', 530, 380, { size: 31 }) + K.text('780 g', 744, 380, { size: 31 }) + K.text('same\nsize', 640, 294, { size: 27, weight: 700, lh: 28 })); inset.pop(); }
  return { set: function (q) { put(q); }, nudge: function (d) { if (done) return; s.sfx.click(); put(v == null ? (d < 0 ? 2000 : 20) : v + d); },
    cut: function () { if (v == null) { saw.shake(); return null; } var q = v, b = saw.q('.bl'); t.mood('calm'); saw.lock = true; s.sfx.noise && s.sfx.buzz();
      return s.tween(700, function (k) { saw.set({ y: 168 + 16 * Math.abs(Math.sin(k * 15)) }); }, 'lin').then(function () { s.puff(X0 + len(q), 210, '#efc688', 5); cutV = q; draw(q); tag.html(''); piece.html(blk(len(q), 30, 10, 'pine')); piece.set({ x: X0 + len(q) / 2, y: 206 }); return piece.to({ x: 566, y: 486 }, 520, 'in'); }).then(function () { s.sfx.thud(); weigh(q); return s.wait(700); }).then(function () { saw.lock = false; if (q >= 95 && q <= 105) return true; if (q < 95) { t.mood('think'); return 2; } if (q > 1620) { t.mood('shock'); return 1; } if (q >= 1500) { t.mood('happy'); SL.X.note('<p>' + K.esc(SL.X.t.slips[3][2]) + '</p>', 'think'); return null; } t.mood('think'); return 0; }); },
    done: function (q) { if (cutV !== q) { put(q); cutV = q; draw(q); tag.html(''); piece.html(blk(len(q), 30, 10, 'pine')); piece.set({ x: 566, y: 486 }); weigh(q); } },
    win: function () { done = true; saw.lock = true; t.mood('happy'); t.pose('up'); same(); } };
}
/* a tank that fills as blocks go in. 8 px = 1 cm, 22 cm from front to back */
function tank(s, o) {
  var W = o.x1 - o.x0, H = o.bot - o.wl, lv = o.wl, fl = [], vol = 0, d = 'M' + (o.x0 - 8) + ',' + o.top + 'L' + (o.x0 - 8) + ',' + (o.bot + 8) + 'L' + (o.x1 + 8) + ',' + (o.bot + 8) + 'L' + (o.x1 + 8) + ',' + o.top;
  s.add(K.rect(o.x0, o.top, W, o.bot - o.top, { f: '#e4f3f2', w: 0, o: .32 }), 'fg'); var bk = s.add('', 'fg'), box = s.add('', 'fg'), fr = s.add('', 'fg'); s.add(K.path(d, { w: 15 }) + K.path(d, { w: 6, s: '#cfeaea' }) + K.path('M' + (o.x0 + 14) + ',' + (o.wl + 30) + 'l0,70M' + (o.x0 + 30) + ',' + (o.wl + 30) + 'l0,34', { s: '#fff', w: 6, o: .7 }), 'fg');
  function lay() { bk.html(K.rect(o.x0, lv, W, o.bot - lv, { f: '#58aec4', w: 0 })); fr.html('<rect x="' + o.x0 + '" y="' + lv + '" width="' + W + '" height="' + (o.bot - lv) + '" fill="#2f86a0" opacity=".24"/>' + K.line(o.x0, lv, o.x1, lv, { s: '#fff', w: 5 })); fl.forEach(function (f) { f.n.set({ y: lv + f.dr + f.off }); }); } lay();
  function level() { return o.wl - vol / (W / 8 * 22) * 8; }
  return { slot: function (svg) { var n = s.add(svg, 'fg'); box.el.appendChild(n.el); return n; },
    add: function (n, k, now) { var D = DIM[k], q = Math.min(1, DEN[k]), f; vol += VOL[k] * q; var a = lv, b = level(); if (q < 1) { f = { n: n, dr: D[1] * q, off: 0 }; fl.push(f); } if (now) { lv = b; if (!f) n.set({ y: o.bot }); lay(); return; }
      s.tween(400, function (z) { lv = K.lerp(lv, level(), z); lay(); }); if (f) s.tween(1100, function (z) { f.off = Math.sin(z * 15) * 16 * (1 - z); lay(); }, 'lin').then(function () { f.off = 0; lay(); }); else { bub(s, n.x, lv + 60, 4); var y = n.y; s.tween(k === 'R' ? 1300 : 650, function (z) { n.set({ y: K.lerp(y, o.bot, z), rot: Math.sin(z * 6.28) * 8 }); }, k === 'R' ? 'lin' : 'in').then(function () { n.set({ rot: 0 }); s.sfx.thud(); }); } } };
}
function tophat() { return K.path('M-34,0L-42,-92C-14,-102 30,-102 50,-92L40,0Z', { f: '#22284a', w: 5 }) + K.path('M-36,-22C-10,-14 20,-14 42,-22L41,-2C16,4 -12,4 -34,-2Z', { f: P.accent2, w: 5 }) + K.path('M-64,2C-40,14 40,14 70,2C66,-10 48,-6 40,-2C10,4 -12,4 -36,-2C-48,-6 -62,-10 -64,2Z', { f: '#22284a', w: 5 }); }
/* two-pan balance with the same volume of each material: steel goes down */
function twoPan() { var x = 640, y = 360; return K.rect(366, 241, 548, 343, { f: P.white, pr: 1, r: 4 }) + K.g(K.text('the same volume of each', 640, 320, { size: 28 }) + K.path('M' + x + ',' + y + 'L' + x + ',520M590,522L690,522', { w: 11 }) + K.path('M510,' + (y - 18) + 'L770,' + (y + 18), { w: 11 }) + K.circ(x, y, 9, { f: P.accent2, w: 4 }) + [[510, y - 18, 'pine', 'wood'], [770, y + 18, 'steel', 'steel']].map(function (q) { return K.path('M' + q[0] + ',' + q[1] + 'l-44,92l88,0z', { w: 4 }) + K.rect(q[0] - 52, q[1] + 92, 104, 10, { f: P.metal, w: 4 }) + K.g(blk(44, 44, 14, q[2]), { x: q[0] - 4, y: q[1] + 92 }) + K.text(q[3], q[0], q[1] + 130, { size: 28 }); }).join(''), { x: 640 - 640 * 1.2, y: 417 - 415 * 1.2, sc: 1.2 }); }
/* gold duck standing on 0,0. size 1 = about 100 wide */
function duck(z, letter, small) { return K.g(K.path('M-50,-34C-58,-52 -44,-50 -34,-44C-14,-50 2,-46 12,-50C4,-62 8,-86 28,-86C42,-86 50,-76 50,-66L64,-60L49,-54C46,-46 42,-42 42,-34C42,-12 26,-4 0,-4C-26,-4 -44,-14 -50,-34Z', { f: '#f5b22e', w: 5 / Math.max(.6, z) }) + K.circ(34, -70, 4, { f: P.ink, w: 0 }) + K.path('M-40,-38C-38,-28 -34,-22 -28,-18', { s: '#fff3c4', w: 5 }) + K.rect(-26, -6, 52, 6, { f: '#c98a1c', w: 4 / Math.max(.6, z) }), { sc: z }) + K.text(letter, -3 * z, -19 * z + 2, { size: small ? 26 : 28, font: 'sign', cls: small ? 'deco' : '' }); }
function ferry() { return L.ferry(0, 0, 1, { lit: 1 }); }
function stageLight(x, y, z) { return K.g(K.path('M0,-8L-34,0M0,-8L34,0M0,0L0,-236', { w: 9 }) + K.g(K.path('M-26,-22L24,-26L24,26L-26,22Z', { f: P.metal2, w: 5 }) + K.ell(25, 0, 9, 26, { f: P.hi }) + K.path('M-26,0l-12,0', { w: 8 }), { x: 4, y: -250, rot: 14 }), { x: x, y: y, sc: z }); }
/* a small calculator on the question sheet */
function calc() { setTimeout(function () { var bd = document.querySelector('.panel .bd'); if (!bd || document.querySelector('.p5calc')) return; var w = document.createElement('div'), b = document.createElement('button'), box = document.createElement('div'), out = document.createElement('output'), cur = '', acc = null, op = null, fresh = false; w.className = 'p5calc'; b.type = 'button'; b.className = 'b link'; b.textContent = 'Calculator'; b.style.alignSelf = 'flex-start'; b.setAttribute('aria-expanded', 'false'); box.hidden = true; w.style.cssText = 'display:flex;flex-direction:column;max-width:280px'; box.style.cssText = 'border:3px solid var(--ink);border-radius:var(--r);background:var(--ink);padding:8px;grid-template-columns:repeat(4,1fr);gap:6px'; out.style.cssText = 'grid-column:1/5;background:var(--hi);color:var(--ink);font:800 24px/1.3 Nunito,sans-serif;text-align:right;padding:5px 12px;border-radius:2px;min-height:42px'; out.textContent = '0'; box.appendChild(out);
  function run(a, o, c) { return o === '+' ? a + c : o === '−' ? a - c : o === '×' ? a * c : c === 0 ? NaN : a / c; } function show(v) { out.textContent = isNaN(v) ? 'Error' : String(Math.round(v * 1e6) / 1e6); }
  function press(k) { K.sfx.click(); if (/[\d.]/.test(k)) { if (fresh) { cur = ''; fresh = false; if (!op) acc = null; } if (k === '.' && cur.indexOf('.') >= 0 || cur.length > 8) return; cur += k === '.' && !cur ? '0.' : k; out.textContent = cur; } else if (k === 'C') { cur = ''; acc = op = null; out.textContent = '0'; } else { var n = cur === '' ? null : parseFloat(cur); if (acc != null && op && n != null && !(fresh && !op)) acc = run(acc, op, n); else if (n != null) acc = n; if (acc != null) show(acc); op = k === '=' ? null : k; cur = k === '=' && acc != null && !isNaN(acc) ? String(acc) : ''; if (isNaN(acc)) acc = null; fresh = true; } }
  ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', 'C', '0', '.', '+', '='].forEach(function (k) { var q = document.createElement('button'); q.type = 'button'; q.className = 'b'; q.textContent = k; q.style.cssText = 'padding:0;min-height:44px;text-align:center;font-size:21px' + (/[÷×−+=]/.test(k) ? ';background:var(--acc2)' : '') + (k === '=' ? ';grid-column:1/5' : ''); q.setAttribute('aria-label', { '÷': 'divide', '×': 'times', '−': 'minus', '+': 'plus', '=': 'equals', 'C': 'clear', '.': 'point' }[k] || k); q.onclick = function () { press(k); }; box.appendChild(q); });
  b.onclick = function () { K.sfx.tap(); box.hidden = !box.hidden; box.style.display = box.hidden ? 'none' : 'grid'; b.setAttribute('aria-expanded', String(!box.hidden)); }; w.appendChild(b); w.appendChild(box); bd.parentNode.insertBefore(w, bd.nextSibling); }, 0); }

/* ---------- chapter 2 pieces ---------- */
var KG = 7.5; /* height in px of 1 kg of water in the tub, which is 150 px across */
function mix(m) { return (4 * 18 + m * 50) / (4 + m); }
function gate(s, open) { s.bg('gate', L.sky('dusk', { sun: false }) + K.hills(440, 60, 2, '#31497a') + K.wheel(1130, 270, 150) + K.tent(880, 482, 200, 200) + K.grass(478, 290, { f: '#4a7d62' }) + K.path('M700,482L712,210L740,210L744,482ZM990,482L996,210L1024,210L1032,482Z', { f: P.accent, pr: 1 }) + K.path('M690,212C760,100 970,100 1044,212L1020,226C950,148 780,148 716,226Z', { f: P.hi, pr: 1 }) + K.rect(742, 176, 250, 56, { f: P.ink, r: 4 }) + K.text("GALE'S FAIR", 867, 215, { size: 28, font: 'sign', f: P.hi, cls: 'deco' }) + (open ? '' : K.path('M744,300L992,300M744,360L992,360M744,420L992,420M790,290L790,482M850,290L850,482M910,290L910,482M960,290L960,482', { w: 6 })) + K.bulbs(-30, 40, 640, 46, 14, 16) + K.bulbs(640, 46, 1320, 40, 14, 16)); }
function booth(s) { s.add(K.rect(290, 190, 404, 384, { f: '#8f4240', pr: 1 }) + K.rect(308, 200, 368, 366, { f: '#c5515c', w: 4 }) + '<rect x="308" y="200" width="368" height="366" fill="url(#wallp)"/>' + K.rect(278, 566, 428, 18, { f: P.wood, pr: 1 }) + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return K.path('M' + (274 + i * 62) + ',112l62,0l0,66a31,20 0 0,1 -62,0Z', { f: i % 2 ? P.paper : P.accent, w: 4 }); }).join('') + K.rect(376, 74, 232, 52, { f: P.ink, pr: 0, r: 4 }) + K.text('TICKETS', 492, 113, { size: 34, font: 'sign', f: P.hi })); }
function yard(s) { s.bg('yard', L.sky('dusk', { sun: false }) + K.hills(440, 60, 2, '#31497a') + K.wheel(1140, 260, 130) + K.grass(478, 290, { f: '#4a7d62' }) + K.rect(-60, 150, 300, 420, { f: '#8f4240', pr: 1 }) + [-30, 20, 70, 120, 170].map(function (x) { return K.line(x, 154, x, 566, { w: 3, o: .4 }); }).join('') + [0, 1, 2, 3, 4, 5].map(function (i) { return K.path('M' + (-80 + i * 58) + ',100l58,0l0,56a29,18 0 0,1 -58,0Z', { f: i % 2 ? P.paper : P.accent, w: 4 }); }).join('') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return K.rect(250 + i * 78, 400, 62, 86, { f: '#5b4a72', w: 4 }); }).join('') + K.rect(240, 420, 800, 12, { f: '#5b4a72', w: 4 }) + K.bulbs(200, 40, 1320, 40, 20, 10)); }
function boothBg() { return K.room({ wall: '#c5515c', low: '#a9404f' }) + K.window(70, 130, 150, 170, L.sky('dusk', { sun: false }) + K.tent(150, 300, 120, 110, { door: false })) + K.rect(1086, 120, 160, 190, { f: P.paper, pr: 1 }) + K.text('TICKETS\n2 EACH', 1166, 190, { size: 26, font: 'sign', cls: 'deco' }) + K.bulbs(-20, 36, 640, 30, 13, 12) + K.bulbs(640, 30, 1300, 36, 13, 12); }
function boots(x, y, z) { return K.g([0, 30].map(function (d) { return K.path('M-15,0L-15,-46L9,-46L10,-14C22,-12 28,-6 28,0Z', { f: '#4a2a3a', w: 5, pr: 1 }).replace('<g', '<g transform="translate(' + d + ',' + d * .2 + ')"'); }).join(''), { x: x, y: y, sc: z || 1 }); }
/* round wooden tub, 174 wide and 100 tall, standing on 0,0 */
function tub(label) { return K.ell(0, -94, 82, 15, { f: '#6b3f26' }) + K.ell(0, -82, 69, 10, { f: '#8fd3e4', w: 3 }) + K.path('M-84,-94C-70,-76 70,-76 84,-94L76,-8C50,6 -50,6 -76,-8Z', { f: P.wood, pr: 1 }) + [-52, -26, 0, 26, 52].map(function (x) { return K.line(x, label ? -14 : -78 + Math.abs(x) * .06, x * .93, 0, { w: 3, o: .45 }); }).join('') + K.path('M-82,-70C-60,-54 60,-54 82,-70M-78,-24C-56,-10 56,-10 78,-24', { w: 11 }) + K.path('M-82,-70C-60,-54 60,-54 82,-70M-78,-24C-56,-10 56,-10 78,-24', { w: 4, s: P.metal }) + (label ? K.tag(label, 0, -42, { size: 27, pad: 7 }) : ''); }
/* the same tub with its front cut away: two walls and a floor, 150 px between the walls */
function tubCut() { var d = 'M-88,-106L-75,-106L-75,-10L75,-10L75,-106L88,-106L86,4L-86,4Z'; return K.path(d, { f: P.wood, pr: 1 }) + K.path('M-89,-78L-76,-78M76,-78L89,-78M-88,-30L-76,-30M76,-30L88,-30', { w: 9 }); }
/* thermometer with an exact scale. v is shown by the top of the red column */
function thermo(s, o, layer) { var Y = function (v) { return o.yl - (v - o.lo) / (o.hi - o.lo) * (o.yl - o.yh); }, x = o.x, mi = '', i, st = o.hi === 100 ? 5 : 2; for (i = o.lo; i <= o.hi; i += st) mi += K.line(x + 15, Y(i), x + 23, Y(i), { w: 2.5 });
  var n = s.add(K.rect(x - 24, o.yh - 30, o.hi === 100 ? 106 : o.tight ? 92 : 96, o.yl - o.yh + 50, { f: P.white, pr: 1, r: 8 }) + (o.band ? K.rect(x + 15, Y(o.band[1]), 52, Y(o.band[0]) - Y(o.band[1]), { f: '#58b368', w: 0 }) + K.rect(x + 72, Y((o.band[0] + o.band[1]) / 2) - 22, 158, 44, { f: '#2f7d50', r: 4 }) + K.text(o.band[2], x + 151, Y((o.band[0] + o.band[1]) / 2) + 10, { size: 27, f: '#fff' }) : '') + K.path('M' + (x - 12) + ',' + (o.yl + o.tail) + 'L' + (x - 12) + ',' + (o.yh - 10) + 'A12,12 0 0,1 ' + (x + 12) + ',' + (o.yh - 10) + 'L' + (x + 12) + ',' + (o.yl + o.tail) + 'A20,20 0 1,1 ' + (x - 12) + ',' + (o.yl + o.tail) + 'Z', { f: '#eef7f6' }) + K.circ(x, o.yl + o.tail + 15, 12, { f: P.red, w: 0 }) + '<rect class="mc" x="' + (x - 5) + '" width="10" fill="' + P.red + '"/>' + mi + o.marks.map(function (m) { return K.line(x + 15, Y(m), x + 28, Y(m), { w: 4 }) + K.text(m, x + 31, Y(m) + 9, { size: o.hi === 100 && m === 100 ? 25 : 26, a: 'l' }); }).join(''), layer), mc = n.q('.mc'), api = { n: n, Y: Y, v: o.v, set: function (v) { api.v = v; mc.setAttribute('y', Y(v)); mc.setAttribute('height', o.yl + o.tail + 10 - Y(v)); }, ring: function () { if (api.r) api.r.del(); var t = api.r = s.add(K.tag(Math.round(api.v) + ' °C', 0, 0, { size: 32, bg: P.hi }) + K.path('M44,0L60,0', { w: 5 }), 'fx'); t.set({ x: x - 76, y: Y(api.v) }); t.pop(); } }; api.set(o.v); return api; }
/* unlit sparkler, held at 0,0, 158 long, pointing up */
function sparkler() { return K.line(0, 26, 0, -60, { w: 6 }) + K.line(0, 26, 0, -60, { w: 2, s: P.metal }) + K.line(0, -62, 0, -156, { w: 13 }) + K.line(0, -62, 0, -156, { w: 5, s: '#8f95a8' }); }
function spark(s, x, y, tub, floor) { var a = Math.random() * 6.28, v = 50 + Math.random() * 120, vx = Math.cos(a) * v, vy = Math.sin(a) * v - 40, T = .7 + Math.random() * .7, hot = Math.random(), n = s.add(K.path('M-6,0L6,0M0,-6L0,6', { s: hot > .5 ? P.hi : P.orange, w: 3.5 }), 'fx'), end = tub == null ? (floor || 470) : 458; n.set({ x: x, y: y }); s.tween(T * 1000, function (k) { var t = k * T, yy = y + vy * t + 230 * t * t; n.set({ x: x + vx * t * .7, y: Math.min(end, yy), op: yy >= end ? 0 : k > .6 ? (1 - k) * 2.5 : 1, sc: 1 - k * .5 }); }, 'lin').then(function () { n.del(); }); }
function specks(x, y, n, c) { var r = K.rnd(6), s = ''; for (var i = 0; i < n; i++) s += K.circ(x - 26 + r() * 52, y - 4 + r() * 8, 1.6 + r() * 1.5, { f: c || '#3a3438', w: 0 }); return s; }
function bucket(x, y, used) { return K.g((used ? K.g(K.line(0, 0, 0, -120, { w: 6 }) + K.line(0, -60, 0, -152, { w: 11, s: '#3a3438' }), { x: 6, y: -20, rot: 16 }) : '') + K.path('M-40,-62C-40,-116 40,-116 40,-62', { w: 5 }) + K.ell(0, -62, 42, 9, { f: '#8fd3e4' }) + K.path('M-43,-62C-30,-52 30,-52 43,-62L33,0C16,6 -16,6 -33,0Z', { f: P.blue, pr: 1 }) + K.shade('M10,-54C26,-54 36,-58 43,-62L33,0C26,4 16,5 8,5Z', 2), { x: x, y: y }); }
function ropeFence(x0, x1, y, z) { z = z || 1; var n = z < 1 ? 3 : 4, d = '', s = '', w = (x1 - x0) / (n - 1), i; for (i = 0; i < n - 1; i++) d += 'M' + (x0 + i * w) + ',' + (y - 62 * z) + 'q' + w / 2 + ',' + 40 * z + ' ' + w + ',0'; s = K.path(d, { w: 11 * z }) + K.path(d, { w: 5 * z, s: P.accent }); for (i = 0; i < n; i++) s += K.rect(x0 + i * w - 7 * z, y - 74 * z, 14 * z, 74 * z, { f: P.accent2, w: 5 * z }) + K.circ(x0 + i * w, y - 78 * z, 9 * z, { f: P.hi, w: 4 * z }); return s; }
/* jug and mug are to scale with the tub: 1 kg fills 23.9 px of the jug; 0.3 kg fills 39 px of the mug */
function jug(m) { var h = 23.9; return K.path('M-42,-118C-92,-120 -92,-44 -42,-46', { w: 21 }) + K.path('M-42,-118C-92,-120 -92,-44 -42,-46', { w: 11, s: P.paper }) + K.path('M-45,-160L36,-160L60,-172L47,-138L45,0L-45,0Z', { f: P.paper, pr: 1 }) + K.shadeR(18, -150, 26, 146, 1) + K.path('M-45,-10L45,-10', { w: 5, s: P.blue }) + K.rect(-16, -152, 26, 148, { f: '#3f4a66', w: 4 }) + (m > 0 ? K.rect(-14, -6 - m * h, 22, m * h, { f: '#8fd3e4', w: 0 }) : '') + [1, 2, 3, 4, 5, 6].map(function (i) { return K.line(12, -6 - i * h, 22, -6 - i * h, { w: 3 }); }).join(''); }
function mug(empty) { return K.path('M16,-36C40,-38 40,-10 16,-12', { w: 13 }) + K.path('M16,-36C40,-38 40,-10 16,-12', { w: 5, s: P.green }) + K.path('M-20,-46L20,-46L19,0L-19,0Z', { f: P.green, pr: 1 }) + K.ell(0, -46, 20, 5, { f: empty ? '#1f5f45' : '#8fd3e4', w: 4 }) + K.path('M-11,-36l0,22', { s: '#fff', w: 4, o: .7 }); }
/* one spark in a picture frame, standing on 0,0 */
function frame() { return K.rect(-48, -96, 96, 96, { f: P.accent2, pr: 1 }) + K.rect(-36, -84, 72, 72, { f: '#1d2c50', w: 4 }) + K.path('M0,-74L5,-55L22,-66L13,-48L30,-42L11,-38L18,-20L2,-32L-10,-18L-9,-36L-28,-36L-13,-46L-22,-64L-5,-54Z', { f: P.hi, w: 3 }) + K.circ(1, -46, 7, { f: '#fff', w: 0 }); }
/* 12 equal circles, packed by pulling them together until they touch, each with an arrow */
function closeup(id, cx, cy, R, len, seed, name) { var r = R * .222, rnd = K.rnd(seed), q = [], i, j, k; for (i = 0; i < 12; i++) q.push([(rnd() - .5) * R * 1.3, (rnd() - .5) * R * 1.3, rnd() * 6.28]);
  for (k = 0; k < 900; k++) { q.forEach(function (p) { p[0] *= .994; p[1] *= .994; }); for (i = 0; i < 12; i++) for (j = i + 1; j < 12; j++) { var dx = q[j][0] - q[i][0], dy = q[j][1] - q[i][1], d = Math.hypot(dx, dy) || .01; if (d < 2 * r) { var o = (2 * r - d) / 2 / d; q[i][0] -= dx * o; q[i][1] -= dy * o; q[j][0] += dx * o; q[j][1] += dy * o; } } q.forEach(function (p) { var d = Math.hypot(p[0], p[1]); if (d > R - r - 3) { p[0] *= (R - r - 3) / d; p[1] *= (R - r - 3) / d; } }); }
  var n = 0; return K.g(K.circ(0, 0, R + 4, { f: '#e9f4f2', w: 6 }) + q.map(function (p) { return K.circ(p[0], p[1], r, { f: '#5fb4cf', w: 3 }); }).join('') + q.map(function (p) { var a = (n++ * 2.4 + seed) % 6.283, h = len / 2; return K.arrow(p[0] - Math.cos(a) * h, p[1] - Math.sin(a) * h, p[0] + Math.cos(a) * h, p[1] + Math.sin(a) * h, { w: 4, head: 10, line: false }); }).join('') + K.tag(name, 0, R + 26, { size: 27, pad: 8 }), { x: cx, y: cy }); }
function thought(x, y, r, c) { return K.g(K.circ(0, 0, r, { f: P.white, w: 5, dash: '12 10' }) + K.circ(-r * .6, r + 14, 9, { f: P.white, w: 4, dash: '7 5' }) + K.circ(-r * .8, r + 36, 6, { f: P.white, w: 4 }) + c, { x: x, y: y }); }
/* kettle: m kg of water in the window (72 px for 1 kg), t degrees on the base */
function kettle(k, m, t, on) { var h = 72 * m; return K.path('M-74,-206C-150,-212 -150,-70 -84,-66', { w: 27 }) + K.path('M-74,-206C-150,-212 -150,-70 -84,-66', { w: 16, s: '#3b4568' }) + K.path('M62,-196L104,-214L92,-150L78,-130Z', { f: P.metal, pr: 1 }) + K.path('M-70,-218L66,-218L92,-52L-92,-52Z', { f: P.metal, pr: 1 }) + K.shade('M34,-218L66,-218L92,-52L48,-52Z', 2) + K.path('M-74,-218C-60,-240 56,-240 70,-218Z', { f: '#3b4568' }) + K.circ(-2, -240, 10, { f: P.accent }) + K.rect(-20, -186, 40, 126, { f: '#33405f', w: 5 }) + K.rect(-17, -62 - h, 34, h, { f: '#8fd3e4', w: 0 }) + K.line(-17, -62 - h, 17, -62 - h, { s: '#fff', w: 4 }) + [.5, 1, 1.5].map(function (v) { return K.line(21, -62 - 72 * v, 31, -62 - 72 * v, { w: 3.5 }); }).join('') + K.circ(-52, -100, 23, { f: P.ink, w: 0 }) + K.text(k, -52, -88, { size: 32, f: P.hi, font: 'sign' }) + K.rect(-104, -52, 208, 52, { f: '#3b4568', pr: 1, r: 8 }) + K.rect(-58, -44, 116, 36, { f: P.ink, w: 0, r: 4 }) + K.text(Math.round(t) + ' °C', 0, -15, { size: 30, f: P.hi, font: 'num' }) + K.circ(80, -26, 9, { f: on ? P.accent : P.metal2, w: 4 }); }
function ticket() { return K.g(K.path('M-34,-20L34,-20L34,-7A7,7 0 0,0 34,7L34,20L-34,20L-34,7A7,7 0 0,0 -34,-7Z', { f: P.accent2, pr: 1 }) + K.text('ADMIT 1', 0, 6, { size: 14, font: 'sign', cls: 'deco' }), { rot: -12 }); }
})();
