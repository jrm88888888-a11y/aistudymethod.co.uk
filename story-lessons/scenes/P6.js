/* P6: The Moon crane (chapter 1) and Two summers (chapter 2). Chapter 3 is in P6b.js */
(function () {
var K = window.K, P = K.P, L = K.place;
var RAD = Math.PI / 180, clipN = 0;
var KG = .34;                       /* stage units for each newton in the crate pictures: one scale for every world */
var WT = { moon: 80, mars: 185, earth: 500 }, G_ = { moon: 1.6, mars: 3.7, earth: 10 };

/* =============== CHAPTER 1: the Moon crane =============== */
SL.scenes('P6', { 1: { beats: [

/* 1. dusk, the Star Tent and the ride */
function (s) {
  var O = outside(s, { screen: 'earth' });
  var g = s.actor('Mr Gale', { x: 352, y: 672, sc: .8, pose: 'wave', mood: 'happy' }), t = s.actor('Tamsin', { x: 516, y: 676, sc: .86, pose: 'rest', mood: 'calm' });
  g.hold(clip_(), { hand: 'b', x: 6, y: 4 });
  kid(s, 0, 612, 640, .62, 1); kid(s, 1, 656, 646, .6, 1); kid(s, 2, 1056, 660, .74, -1); kid(s, 3, 1122, 664, .76, -1); kid(s, 4, 1190, 660, .72, -1);
  return { alt: 'Dusk at a fair. A big white dome, the Star Tent. By its door is a ride with a screen and a red seat, the Moon Crane. Children wait in a line. A label on the ride reads: On the Moon this crate has less mass.',
    say: function (j) { if (j === 0) { g.pose('reach'); } else { g.pose('hips'); g.look(600, 500); t.turn(1); t.at(690, 420); t.mood('think'); t.look(834, 190); O.label.shake(); } },
    cap: function () { t.pose('point'); },
    do: function (done) { t.pose('rest'); t.mood('happy'); s.tap({ x: 752, y: 418, w: 164, h: 172 }, 'The seat of the Moon Crane', function () { s.sfx.clank(); s.cam(834, 420, 1.5, 700).then(done); }); } };
},

/* 2. Earth scene: the hook meter at 500 N */
function (s) {
  cabin(s); var R = rig(s, 'earth'), B = s.add(buttons(0));
  var o = s.actor('Otis', { x: 352, y: 668, sc: .86, mood: 'calm' }), t = s.actor('Tamsin', { x: 898, y: 668, sc: .86, dir: -1, pose: 'pointup' });
  function press() { t.at(812, 496); B.html(buttons(2)); s.sfx.click(); }
  return { alt: 'Inside the ride. The screen shows a crane on Earth. A crate marked 50 kg hangs still on a cable. A round dial, the hook meter, points to 500 newtons. A long arrow points down from the crate: weight, 500 newtons.',
    enter: function () { R.sway(); },
    say: function (j) { if (j === 0) { t.look(836, 240); R.needle(500, 500, 1); } else { t.pose('hips'); o.pose('up'); o.mood('happy'); o.hop(2); } },
    task: function () { o.pose('think'); o.mood('think'); t.pose('rest'); },
    choose: function (i, op, shown) {
      R.world('earth'); R.put(500); R.tag('weight\n500 N'); R.ghost(''); press();
      if (shown) { R.world('moon'); R.put(80); R.tag('weight'); o.mood('happy'); return; }
      return s.wait(i === 1 ? 350 : 150).then(function () { R.world('moon'); s.sfx.whoosh(); R.tag('');
        if (i === 1) { return R.fall(900); }
        if (i === 0) { R.hide(true); R.ghost('float'); o.pose('up'); o.mood('happy'); return s.wait(750).then(function () { R.ghost(''); R.hide(false); s.sfx.clank(); R.sway(); o.pose('rest'); o.mood('shock'); return R.fall(500, 200); }); }
        R.ghost('same'); return s.wait(750).then(function () { R.ghost(''); o.mood('shock'); return R.fall(500, 200); });
      }).then(function () { R.tag('weight'); return s.wait(50); }); },
    right: function () { o.mood('happy'); t.mood('happy'); t.pose('wave'); } };
},

/* 3. the Moon scene, then both crates opened */
function (s) {
  cabin(s); var R = rig(s, 'moon'), B = s.add(buttons(2)); R.put(80); R.tag('weight');
  var g = s.actor('Mr Gale', { x: 344, y: 680, sc: .74, mood: 'happy' }), o = s.actor('Otis', { x: 926, y: 668, sc: .86, dir: -1, pose: 'pointup', mood: 'shock' }), SP = s.add('');
  return { alt: 'The Moon scene: grey ground and a black sky. The crate hangs on a tight cable. The needle of the hook meter has dropped a long way, but not to zero. The arrow on the crate is short.',
    enter: function () { R.sway(); },
    say: function (j) { if (j === 0) { o.hop(2); } else { o.pose('think'); o.mood('think'); g.pose('up'); } },
    do: function (done) {
      var auto = false; s.auto(function () { auto = true; }); g.pose('rest'); o.pose('rest'); R.hide(true, true); B.hide(); SP.html(splitBg()); s.sfx.whoosh();
      var A = bigCrate(s, 468, 'earth'), M = bigCrate(s, 812, 'moon');
      s.add(K.path('M588,322C600,370 590,400 596,440M692,322C680,370 690,400 684,440', { w: 4, s: P.paper }) + K.tag('50 kg of sand.\nThe empty crate is so light\nthat we leave it out.', 640, 484, { size: 27 }));
      first();
      function first() { var n = s.tap({ x: 348, y: 150, w: 240, h: 170 }, 'The crate on Earth', function () { g.look(468, 240); A.open().then(function () { return s.wait(700); }).then(second); }); }
      function second() { var n = s.tap({ x: 692, y: 150, w: 240, h: 170 }, 'The crate on the Moon', function () { g.look(812, 240); M.open().then(function () { g.mood('shock'); g.pose('think'); o.mood('happy'); o.pose('up'); o.hop(2); return s.wait(1500); }).then(done); }); if (auto) n.go(); }
    } };
},

/* 4. the pull on one kilogram */
function (s) {
  cabin(s); s.add(screenIn('#20264a')); 
  s.add(K.tag('g = the pull of gravity\non each kilogram (N/kg)', 548, 118, { size: 29, bg: P.hi }));
  var cols = {}; [['moon', 'Moon', 382], ['mars', 'Mars', 548], ['earth', 'Earth', 714]].forEach(function (q) { cols[q[0]] = s.add(oneKilo(q[2], q[1], G_[q[0]])); cols[q[0]].pivot(q[2], 250); });
  s.add(K.line(800, 92, 800, 440, { s: P.paper, w: 4, dash: '4 12' })); var C = s.add(corner('Earth', 500)); C.pivot(892, 240);
  var g = s.actor('Mr Gale', { x: 344, y: 690, sc: .74, pose: 'think', mood: 'think' }), t = s.actor('Tamsin', { x: 916, y: 676, sc: .86, dir: -1 });
  return { alt: 'Three meters hang in a row. Each holds the same 1 kilogram bag of sand. Moon: 1.6 newtons, a short arrow. Mars: 3.7 newtons, a longer arrow. Earth: 10 newtons, the longest arrow. In the corner, the crate on Earth: 500 newtons.',
    say: function (j) { if (j === 0) { s.tween(900, function (k) { g.hand.f = [.1 + Math.sin(k * 30) * .08, -1.02]; }, 'lin'); } else { t.pose('pointup'); g.pose('hips'); g.look(548, 300); ['moon', 'mars', 'earth'].forEach(function (k, i) { s.wait(i * 350).then(function () { s.sfx.pop(); cols[k].to({ y: 12 }, 140).then(function () { return cols[k].to({ y: 0 }, 260, 'back'); }); }); }); } },
    task: function () { t.pose('rest'); g.mood('think'); },
    wrong: function (i) { g.mood('shock'); g.pose('shrug'); (i === 0 ? C : i === 1 ? cols.earth : cols.mars).shake(); },
    right: function () { C.html(fifty()); C.pop(); t.mood('happy'); t.pose('wave'); g.mood('happy'); g.pose('up'); g.hop(2); } };
},

/* 5. four cables, three worlds */
function (s) {
  cabin(s); s.add(screenIn('#20264a'));
  s.add(K.tag('A real Moon ship must travel light.\nUse the thinnest cable that holds.', 640, 108, { size: 27, bg: P.hi, width: 640 }));
  var PN = [['moon', 300], ['mars', 528], ['earth', 756]].map(function (q) { return liftPanel(s, q[0], q[1]); });
  s.add(K.rect(414, 420, 562, 132, { f: P.wood, pr: 1, r: 6 }) + K.rect(426, 428, 538, 14, { f: P.wood2, w: 4 }) + [491, 627, 763, 899].map(function (x) { return K.path('M' + (x - 30) + ',436l0,10', { w: 7 }); }).join(''));
  var g = s.actor('Mr Gale', { x: 336, y: 702, sc: .72, mood: 'happy' }), locked = false;
  var RK = ['P', 'Q', 'R', 'S'].map(function (k, i) { var x = [491, 627, 763, 899][i], n = s.add(cableCard(k), 'fx'); n.set({ x: x, y: 492 }); n.k = k; return n; });
  function arm() { RK.forEach(function (n) { var hx = n.x, hy = n.y; grab(s, n, { home: true, key: 40, label: 'Cable ' + n.k + ', holds ' + CAB[n.k].n + ' newtons', hit: { x: -64, y: -54, w: 128, h: 112 }, drop: function (x, y) { if (locked) return false; var p = PN.filter(function (q) { return x > q.x - 2 && x < q.x + 226 && y < 424; })[0]; if (!p) return false; p.set(n.k); n.set({ x: hx, y: hy }); return true; } }); n.setHome(hx, hy); }); }
  function fix(ks) { PN.forEach(function (p, i) { p.set(ks[i]); }); }
  return { tall: true, alt: 'Three scenes: the Moon, Mars and Earth. In each, a 50 kg crate sits on a cushion under an empty hook. Below is a rack of four cables, thin to thick. P holds 60 newtons. Q holds 100. R holds 300. S holds 600.',
    say: function () { g.at(424, 494); g.look(491, 490); s.wait(500).then(function () { RK[0].to({ y: 478 }, 180).then(function () { RK[0].to({ y: 492 }, 240, 'bounce'); }); }); },
    task: function () { g.pose('rest'); g.walk(190, { face: 1 }); arm(); },
    build: { label: 'LIFT', mount: function (w) { w.text('Drag a cable to each hook.'); w.button('Take the cables off', function () { if (!locked) fix([null, null, null]); }, 'link'); },
      check: function () { var k = PN.map(function (p) { return p.k; }); if (k.every(function (q) { return !q; })) { PN.forEach(function (p) { p.node.shake(); }); return null; } if (k.some(function (q) { return !q; })) { PN.forEach(function (p) { if (!p.k) p.node.shake(); }); SL.X.note('<p>Every hook needs a cable before the lift.</p>'); return null; }
        locked = true; s.sfx.whistle(); return Promise.all(PN.map(function (p) { return p.lift(); })).then(function () { locked = false; if (k.join('') === 'PPP') return 0; if (k.join('') === 'SSS') return 1; if (k[0] === 'P') return 2; if (k[1] !== 'R' || k[2] !== 'S') return 3; if (k[0] !== 'Q') return 4; locked = true; return true; }); },
      solve: function () { fix(['Q', 'R', 'S']); PN.forEach(function (p) { p.up(); }); RK.forEach(function (n) { n.lock = true; }); } },
    wrong: function () { s.quake(6, 250); }, right: function () { RK.forEach(function (n) { n.lock = true; }); s.confetti(640, 300, 22); } };
},

/* 6. the real crate at the tent door */
function (s) {
  var O = outside(s, { screen: 'three', mat: 1 }), C = s.add(crate50(0, 0)), Q = s.add(''), TH = s.add('', 'fx'), hook = s.add(hoist(396));
  var g = s.actor('Mr Gale', { x: 636, y: 676, sc: .78, dir: -1, pose: 'pull', mood: 'happy', layer: 'fg' }), o = s.actor('Otis', { x: 744, y: 672, sc: .8, dir: -1, pose: 'up', mood: 'happy' }), ks = [kid(s, 0, 812, 668, .72, -1, 'up'), kid(s, 1, 878, 664, .7, -1, 'up'), kid(s, 2, 944, 668, .74, -1, 'up'), kid(s, 3, 1050, 668, .76, -1, 'up'), kid(s, 4, 1120, 664, .74, -1, 'up')], t, RP;
  g.hold(coil(), { hand: 'b', x: 4, y: 14 }); C.set({ x: 530, y: 606 });
  function cable(y, broke) { Q.html(broke ? cableSeg(440, 396, 436, 430, 'Q') + cableSeg(440, y - 144, 470, y - 118, 'Q') : cableSeg(440, 396, 440, y - 144, 'Q')); }
  function ready() { C.set({ x: 440, y: 606, rot: 0 }); cable(606); TH.html(''); }
  var busy;
  return { alt: 'Outside the Star Tent. On the screen of the ride, three cranes hold three crates. Children cheer. Mr Gale pushes the real crate to the tent door. He holds cable Q.',
    enter: function () { ks.concat(o).forEach(function (k, i) { s.wait(i * 90).then(function () { k.hop(3); }); }); s.tween(1100, function (k) { C.set({ x: 530 - 90 * k }); g.x = 636 - 50 * k; }, 'io').then(function () { s.sfx.thud(); g.pose('hold'); }); },
    say: function () { s.wait(1200).then(function () { if (!RP) g.pose('pointup'); }); },
    cap: function () { C.set({ x: 440 }); g.walk(792, { face: -1 }); g.pose('hips'); g.hold('', { hand: 'b' }); ks.forEach(function (k, i) { k.pose('rest'); k.walk([956, 1040, 1100, 1160, 1220][i], { face: -1 }); }); o.pose('rest'); o.walk(886, { face: -1 }); cable(606); RP = s.add(ropeLine(), 'fg'); s.sfx.clank(); t = s.actor('Tamsin', { x: 668, y: 690, sc: .84, dir: -1, mood: 'think', layer: 'fg' }); t.at(622, 588, 'f', 1); t.look(440, 560); },
    choose: function (i, op, shown) {
      ready(); if (shown) { cable(606, 1); return; }
      var p = Promise.resolve(); if (i) { TH.html(K.g(K.path('M0,0', {}) + dashCrate(0, 0) + K.line(0, -144, 0, -190, { s: P.paper, w: 6, dash: '12 10' }), { x: 440, y: 572 })); Q.html(''); C.set({ op: 0 }); p = s.wait(700).then(function () { TH.html(''); C.set({ op: 1 }); cable(606); }); }
      /* 100 N cannot lift a crate that weighs 500 N: the cable goes tight, shakes and breaks, and the crate stays on the mat */
      return p.then(function () { s.sfx.clank(); t.at(616, 566, 'f', 200); return s.tween(400, function (k) { var q = Math.sin(k * 50) * 3 * k; Q.set({ x: q }); C.set({ rot: q * .25 }); }, 'lin'); }).then(function () { Q.set({ x: 0 }); s.sfx.zap(); cable(606, 1); s.burst(440, 400, 'SNAP!'); s.quake(6, 250); g.mood('shock'); g.pose('up'); o.mood('shock'); ks.forEach(function (k) { k.hop(1); k.mood('shock'); }); t.pose('hips'); return s.tween(200, function (k) { C.set({ rot: Math.sin(k * 9.42) * 2 * (1 - k) }); }, 'lin'); }).then(function () { C.set({ rot: 0 }); s.sfx.thud(); return s.wait(250); }); },
    right: function () { g.mood('shock'); g.pose('think'); } };
},

/* 7. the next film: a Moon base kitchen */
function (s) {
  var O = outside(s, { screen: 'kitchen', mat: 1 }); s.add(crate50(440, 606) + cableSeg(440, 462, 470, 488, 'Q') + K.g(cableEnd(), { x: 26 }));
  s.add(K.rect(426, 330, 28, 40, { f: P.metal, w: 5 }) + cableSeg(440, 330, 440, 372, 'S') + emptyCrate(440, 452)); s.add(ropeLine(), 'fg');
  var t = s.actor('Tamsin', { x: 640, y: 690, sc: .84, dir: -1, pose: 'pointup' }), g = s.actor('Mr Gale', { x: 780, y: 676, sc: .76, dir: -1, mood: 'sad', pose: 'think' }), F = film(s), o = s.actor('Otis', { x: 922, y: 664, sc: .84, dir: -1, layer: 'fx' });
  kid(s, 3, 1060, 668, .76, -1); kid(s, 4, 1126, 664, .74, -1); F.node.hide();
  function grow() { if (F.big) return; F.big = true; F.node.show(); F.node.set({ x: 194, y: 18, sc: .42, op: 1 }); s.sfx.whoosh(); F.node.to({ x: 0, y: 0, sc: 1 }, 620, 'out').then(function () { t.hide(); g.hide(); }); }
  return { alt: 'The real crate sits on the mat with a broken cable. An empty crate hangs over the tent door on a much thicker cable. On the screen, a baker in a Moon base kitchen hangs a sealed 1 kilogram bag of flour on a spring scale. A tag says: Made for Earth. The pointer is near the top, at 0.16 kilograms.',
    say: function (j) { if (j === 0) { t.look(440, 420); } else { o.pose('pointup'); grow(); } },
    task: function () { grow(); o.pose('rest'); o.look(690, 260); },
    choose: function (i, op, shown) { o.mood(i === 2 ? 'happy' : 'shock'); return F.play(i, shown); },
    right: function () { o.mood('happy'); o.pose('up'); o.hop(2); } };
},

/* 8. a blank label */
function (s) {
  var O = outside(s, { time: 'night', screen: 'pour', hung: 1, key: 'tentnight' });
  s.add(steps(640, 690, 216)); var t = s.actor('Tamsin', { x: 634, y: 476, sc: .86, mood: 'happy' }), g = s.actor('Mr Gale', { x: 356, y: 676, sc: .78, mood: 'think', pose: 'think' }), o = s.actor('Otis', { x: 500, y: 676, sc: .82, mood: 'happy' });
  t.at(692, 250, 'f', 1); var BL = s.add(K.rect(-144, -37, 288, 74, { f: P.white, pr: 1, r: 4 }) + K.path('M-112,-8L112,-8M-112,18L112,18', { w: 3, o: .3, dash: '4 9' }), 'fx'); BL.set({ x: 834, y: 193 }); BL.hide();
  function peel() { if (O.gone) return; O.gone = true; s.sfx.paper(); O.label.pivot(690, 158); O.label.to({ rot: 24, y: 20 }, 300).then(function () { return O.label.to({ x: -250, y: 330, rot: -12 }, 800, 'in'); }).then(function () { O.label.hide(); g.look(480, 620); }); s.wait(400).then(function () { BL.pop(); t.hold(pen_(), { rot: 20 }); }); }
  return { alt: 'Night has come. On the screen the baker tips the whole bag into a bowl and smiles. Tamsin stands on steps by the ride. She has a pen and a blank label.',
    say: function () { s.wait(500).then(peel); }, task: function () { peel(); o.look(834, 200); g.look(834, 200); },
    model: function () { BL.html(newLabel(0, 0)); BL.shake(); s.sfx.stamp(); t.mood('proud'); t.pose('wave'); g.mood('happy'); g.pose('up'); o.hop(2); } };
},

/* 9. the ride opens */
function (s) {
  var O = outside(s, { time: 'night', screen: 'moon', label: 'new', lit: 1, key: 'tentnight' });
  var g = s.actor('Mr Gale', { x: 392, y: 684, sc: .8, mood: 'happy', pose: 'hips' }), t = s.actor('Tamsin', { x: 524, y: 684, sc: .84, mood: 'happy' }), k0 = s.actor('Kid0', kidLook(0, { x: 834, y: 586, sc: .62, sit: 60, pose: 'up', mood: 'happy' }));
  addHead(g, K.g(K.path('M-46,-52C-50,-64 50,-64 46,-52', { w: 4 }) + K.tag('On the Moon\nthis hat has\nless WEIGHT', 0, 2, { size: 34, pad: 11 }), { x: 14, y: -138, rot: -4 }));
  var kk = [kid(s, 1, 724, 684, .62, 1, 'rest', 'happy'), kid(s, 2, 956, 676, .68, -1, 'rest', 'happy'), kid(s, 3, 1050, 668, .76, -1), kid(s, 4, 1120, 664, .74, -1)];
  var S = s.add(sheet(), 'fg'); S.set({ x: 622, y: 500 }); reachAt(t, 524, 1, 566, 530, 'f', 1);
  return { alt: 'The new label shines under a lamp: On the Moon, same mass, less weight. A child sits in the seat and the Moon scene lights up. Mr Gale has hung the old label on his hat. It says: On the Moon this hat has less WEIGHT.',
    enter: function () { s.sfx.bell(); k0.hop(2); },
    say: function () { g.pose('pointup'); g.look(380, 300); },
    do: function (done) { g.pose('rest'); s.tap({ x: 552, y: 444, w: 140, h: 150 }, 'The safety sheet', function () { var p = S.q('.sig'), n = 300; p.style.display = ''; p.setAttribute('stroke-dasharray', n); s.sfx.paper(); s.tween(900, function (k) { p.setAttribute('stroke-dashoffset', n * (1 - k)); }, 'lin').then(function () { s.sfx.stamp(); S.q('.ok').style.display = ''; s.confetti(700, 300, 26); kk.concat(k0, g).forEach(function (a, i) { a.pose('up'); a.hop(3); }); return s.wait(1300); }).then(done); }); } };
}
] },

/* =============== CHAPTER 2: two summers =============== */
2: { beats: [

/* 1. the dock at night */
function (s) {
  dock(s); s.add(trunk(386, 672, 'hats', 1, -52)); s.add(trunk(754, 672, 'coats'));
  var g = s.actor('Mr Gale', { x: 428, y: 680, sc: .8, sit: 112, mood: 'happy', pose: 'wave' }), t = s.actor('Tamsin', { x: 598, y: 676, sc: .88, dir: -1, pose: 'rest', mood: 'think' });
  return { alt: 'Night at a dock. The rides are packed on a ship. Only the Star Tent is still up. Mr Gale sits on a trunk that bursts with sun hats. A second trunk is full of warm coats. A poster says: Melbourne, Australia. We open in July.',
    say: function (j) { if (j === 0) { g.hold(sunhat(.9), { y: -10 }); g.pose('up'); } else { g.pose('rest'); g.hold(''); t.pose('pointup'); } },
    cap: function () { t.turn(1); t.pose('rest'); },
    do: function (done) { t.pose('point'); s.tap({ x: 766, y: 400, w: 212, h: 236 }, 'The Star Tent', function () { s.sfx.whoosh(); s.cam(870, 440, 1.6, 700).then(done); }); } };
},

/* 2. the ring from above, and the SUMMER flag */
function (s) {
  s.bg('dome', L.dome({ stars: 46 })); s.add(topRing());
  var g = s.actor('Mr Gale', { x: 342, y: 714, sc: .68, mood: 'happy', pose: 'rest' }), t = s.actor('Tamsin', { x: 924, y: 690, sc: .86, dir: -1, pose: 'pointup' }), at = null;
  var F = s.add(flag(), 'fx'), H0 = [404, 612]; F.set({ x: H0[0], y: H0[1] }); g.at(404, 600, 'f', 1);
  function put(i) { at = i; var q = TOP(i); F.to({ x: q[0], y: q[1] }, 200, 'out'); F.setHome && F.setHome(q[0], q[1]); s.sfx.drop(); }
  return { alt: 'A ring seen from above, with a lamp at the centre for the Sun. Not to scale. Four stops on the ring show the distance from the Sun in the middle of the month. January 147 million km. April 150. July 152. October 149. Mr Gale holds a flag that says SUMMER.',
    say: function () { t.look(640, 320); }, task: function () { t.pose('rest'); g.look(640, 320); g.pose('rest');
      grab(s, F, { home: true, label: 'The SUMMER flag', key: 30, hit: { x: -34, y: -64, w: 180, h: 100 }, drop: function (x, y) { var b = -1, d = 96; [0, 1, 2, 3].forEach(function (i) { var q = TOP(i), e = Math.min(Math.hypot(q[0] - x, q[1] - y), Math.hypot(q[0] - x - 50, q[1] - y + 20) + 10); if (e < d) { d = e; b = i; } }); if (b < 0) return false; put(b); return true; } }); F.setHome(H0[0], H0[1]);
      [0, 1, 2, 3].forEach(function (i) { var q = TOP(i); s.tap({ x: q[0], y: q[1], r: 46 }, 'Put the flag on ' + MON[i], function () { if (!F.lock) put(i); }, { keep: true, ring: false, noauto: true }); }); },
    build: { mount: function (w) { w.text('Drag the flag to a stop, or tap the stop.'); }, check: function () { return at == null ? null : at === 0 ? true : at === 2 ? 0 : 1; }, solve: function () { put(0); F.lock = true; } },
    wrong: function () { g.mood('think'); t.pose('pointup'); s.tween(360, function (k) { F.set({ rot: Math.sin(k * 25) * 9 * (1 - k) }); }, 'lin'); }, right: function () { F.lock = true; g.mood('proud'); g.pose('up'); t.mood('think'); t.pose('think'); } };
},

/* 3. a frozen January, and the globe on a slant */
function (s) {
  s.bg('dome', L.dome({ stars: 46 })); s.add(K.ell(460, 566, 74, 18, { f: '#46598f', w: 5 }) + K.text('January', 460, 612, { size: 27, f: P.paper }) + K.g(flag(), { x: 438, y: 562 }));
  var GX = 720, GY = 288, R = 148, spin = 72, tot = 0; s.add(globeStand(GX, GY, R));
  var gl = s.add('', 'mid'), lab = s.add('', 'mid'), dialN = s.add('', 'mid');
  function draw() { var q = globe(GX, GY, R, { e: 10, lon: spin, stickL: 1.42, eq: 1, dots: [DOT.L, DOT.M] }); gl.html(q.svg); var h = ''; [['London', 0, -1], ['Melbourne', 1, 1]].forEach(function (d) { var p = q.dots[d[1]]; if (p[2] > .05) { var ly = d[1] ? GY + 128 : 92, w = K.tw(d[0], 28) / 2 + 14, tx = d[1] ? 900 : 632; h += K.line(p[0], p[1], tx + (d[1] ? -w + 20 : w - 26), ly + (d[1] ? -14 : 14), { s: P.paper, w: 4 }) + K.tag(d[0], tx, ly, { size: 28 }); } }); lab.html(h); }
  draw(); s.add(K.tag('equator', 924, 256, { size: 27 }) + K.line(864, 263, 874, 261, { s: P.paper, w: 4 }) + K.tag('axis', 846, 96, { size: 27 }) + K.line(GX, GY - R - 64, GX, GY - R - 4, { s: P.paper, w: 4, dash: '8 8' }));
  var g = s.actor('Mr Gale', { x: 340, y: 690, sc: .76, mood: 'shock', pose: 'hold' }), o = s.actor('Otis', { x: 934, y: 660, sc: .86, dir: -1, pose: 'rest' }), ph = s.add(photo(), 'fx'); ph.pivot(430, 222); ph.hide(); var SPN = s.add(spinArrow(GX, GY, R), 'fx');
  return { alt: 'A close-up of a globe on a stand. A stick goes through both poles and leans about 23 degrees from upright. Dots mark London in the northern half and Melbourne in the southern half. Mr Gale shows a photo of the fair in the UK last January: ice hangs from the rides and everyone wears thick gloves.',
    say: function (j) { if (j === 0) { ph.show(); ph.pop(); g.pose('pointup'); s.sfx.paper(); g.mood('shock'); s.tween(900, function (k) { g.x = 340 + Math.sin(k * 60) * 2.5 * (1 - k); }, 'lin'); } else { g.pose('think'); g.mood('think'); o.pose('pointup'); } },
    cap: function () { ph.hide(200); o.pose('rest'); },
    do: function (done) { var ended, h = s.add(K.circ(GX, GY, R + 30, { w: 0, f: 'transparent' }), 'ui'), last = 0, PR = s.add('', 'fx');
      function turn(d) { if (ended || d <= 0) return; tot = Math.min(360, tot + d); spin = 72 - tot; draw(); if (Math.floor(tot / 30) !== Math.floor((tot - d) / 30)) s.sfx.click(); PR.html(progress(GX, GY, R + 24, tot / 360)); if (tot >= 360) { ended = true; h.hide(); s.sfx.ok(); o.pose('up'); o.hop(2); s.wait(1100).then(done); } }
      grab(s, h, { label: 'Spin the globe', key: 60, move: function (x) { turn((x - last) * .62); last = x; }, drop: function () { h.set({ x: 0, y: 0 }); last = 0; return true; } }); var fl = h.el; s.auto(function () { s.tween(1500, function (k) { turn(360 * k - tot + .001); }, 'lin'); }); } };
},

/* 4. the globe on the ring */
function (s) {
  var R = ring(s, 2), g = s.actor('Mr Gale', { x: 336, y: 694, sc: .7, mood: 'happy' }), t = s.actor('Tamsin', { x: 904, y: 674, sc: .84, dir: -1 }), last = '', tried = false, W;
  var star = R.star, o = s.actor('Otis', { x: 972, y: 372, sc: .7, mood: 'happy' }); s.add('', 'mid'); R.ladder(); reachAt(o, 972, 1, 986, 190, 'f', 1); R.board(false);
  function arm() {
    var H = s.add(K.circ(0, 0, 60, { w: 0, f: 'transparent' }), 'ui'), T = s.add(K.circ(0, 0, 30, { w: 0, f: 'transparent' }), 'ui'), moving;
    function sync() { var p = R.xy(), q = R.top(); H.set({ x: p[0], y: p[1] }); T.set({ x: q[0], y: q[1] - 6 }); } sync(); R.sync = sync;
    function go(i) { if (H.lock) return; last = 'move'; R.board(true, null); return R.go(i, 420).then(sync); }
    [0, 1, 2, 3].forEach(function (i) { var q = PT(STOP[i]); s.tap({ x: q[0], y: q[1], r: 54 }, 'Move the globe to ' + MON[i], function () { go(i); }, { keep: true, ring: false, noauto: true }); }); H.front(); T.front();
    grab(s, H, { label: 'The globe. Move it round the ring.', key: 50, start: function () { R.board(true, null); }, move: function (x, y) { last = 'move'; R.set(Math.atan2(-(y - RC[1]) / RC[3], (x - RC[0]) / RC[2]) / RAD); sync(); }, drop: function () { var b = 0, d = 999; STOP.forEach(function (a, i) { var e = Math.abs(((R.a - a) % 360 + 540) % 360 - 180); if (e < d) { d = e; b = i; } }); if (last === 'move') R.go(b, 200).then(sync); return true; } });
    grab(s, T, { label: 'The top of the stick', key: 24, start: function () { last = 'stick'; }, move: function (x, y) { last = 'stick'; var p = R.xy(); R.lean(K.clamp(Math.atan2(x - p[0], p[1] - y) / RAD - 26, -70, 40)); var q = R.top(); T.set({ x: q[0], y: q[1] - 6 }); }, drop: function () { s.sfx.buzz(); var f = R.ln; s.tween(700, function (k) { R.lean(f * Math.cos(k * 17) * (1 - k)); }, 'lin').then(function () { R.lean(0); sync(); }); return true; } });
    R.lockAll = function (off) { H.lock = T.lock = !off; };
  }
  return { tall: true, alt: 'A ring seen at a slant from above, with a lamp at the centre. A globe on a tilted stick stands at the July stop. Faint globes show the other stops: January, April and October. The stick leans the same way at every stop, towards the side of the tent with the paper star. Two small light meters are stuck on the globe. Their screens are blank.',
    enter: function () { star.pop(); s.sfx.paper(); },
    say: function (j) { if (j === 0) { o.pose('rest'); g.pose('lean'); s.tween(900, function (k) { g.rot = Math.sin(k * 3.14) * 14; }, 'io'); } else { t.pose('pointup'); g.mood('think'); } },
    task: function () { g.walk(150, { face: 1 }); t.walk(1130, { face: -1 }); R.board(true, null); arm(); },
    build: { mount: function (w) { w.text('Drag the globe round the ring, or tap a stop.'); w.button('Spin the globe', function () { if (R.busy) return; last = 'spin'; R.board(true, null); R.spin(1, 1100); }); }, label: 'CHECK',
      check: function () { var i = R.at; if (i == null) return null; R.lockAll(); R.board(true, null); return R.spin(1, 1000).then(function () { R.board(true, i); s.sfx.ok && s.sfx.click(); return s.wait(500); }).then(function () { if (i === 0) return true; R.lockAll(true); var l = last; last = ''; if (!tried && !l && i === 2) { tried = true; SL.X.note('<p>These are the readings for July. Now move the globe.</p>'); return null; } tried = true; return l === 'stick' ? 0 : l === 'spin' ? 1 : 2; }); },
      solve: function () { last = 'move'; R.set(STOP[0]); R.at = 0; R.board(true, 0); R.lockAll && R.lockAll(); R.sync && R.sync(); } },
    right: function () { R.lockAll && R.lockAll(); R.board(true, 0); o.pose('up'); o.hop(2); } };
},

/* 5. high Sun, low Sun */
function (s) {
  var R = ring(s, 0), DN = [], o = s.actor('Otis', { x: 950, y: 654, sc: .84, dir: -1, pose: 'reach' }), g = s.actor('Mr Gale', { x: 336, y: 694, sc: .7, pose: 'rest' }), TOPP = s.add('', 'fx'), PAN = s.add('', 'fx'), EX = s.add('', 'fx'); R.star.show(); R.board(true, 0); R.ladder(1);
  function panels() { if (R.gone) return; R.gone = true; o.walk(1140, { face: -1 }); g.walk(150, { face: 1 }); R.hideAll(); TOPP.html(julyTop()); PAN.html(sunPanel(0) + sunPanel(1)); }
  return { tall: true, alt: 'The globe stands at January, then Otis pushes it round to July. The stick leans the same way all the time. Two side pictures show July at midday. In London the Sun is high, 60 degrees up. In Melbourne the Sun is low, 31 degrees up.',
    enter: function () { s.wait(900).then(function () { if (R.tk === null) return; o.pose('low'); R.board(true, null); R.go(2, 1900, 1).then(function () { R.board(true, 2); s.sfx.click(); }); }); },
    say: function (j) { if (j === 0) { o.mood('shock'); } else { R.halt(2); R.board(true, 2); g.at(400, 430); g.mood('proud'); o.pose('think'); } },
    task: panels,
    choose: function (i, op, shown) { panels(); EX.html(''); PAN.html(sunPanel(0) + sunPanel(1)); TOPP.html(julyTop());
      if (i === 1) { if (shown) { PAN.html(sunPanel(0, 1) + sunPanel(1, 1)); return; } return s.tween(1100, function (k) { PAN.html(sunPanel(0, k) + sunPanel(1, k)); }, 'out').then(function () { s.sfx.ok; return s.wait(500); }); }
      if (i === 0) { TOPP.html(julyTop('far')); return s.wait(950).then(function () { TOPP.html(distanceBar()); s.sfx.whoosh(); return s.wait(1000); }); }
      EX.html(cloudsOver()); EX.set({ x: 0, op: 1 }); return s.wait(900).then(function () { s.sfx.wind(); return EX.to({ x: 420, op: 0 }, 600, 'in'); }).then(function () { EX.html(''); EX.set({ x: 0, op: 1 }); return s.wait(350); }); } };
},

/* 6. squared paper, then a ring of beads */
function (s) {
  s.bg('dome', L.dome({ stars: 46 })); var A = s.add(patch(0) + patch(1)), B = s.add(''), BT = [];
  var g = s.actor('Mr Gale', { x: 338, y: 694, sc: .72, mood: 'worried', pose: 'cover', layer: 'fg' }), o = s.actor('Otis', { x: 938, y: 656, sc: .84, dir: -1, layer: 'fg' });
  var V = { yaw: 0, e: 14 }, on = false; function draw() { B.html(beadGlobe(640, 300, 152, V.yaw, V.e)); }
  function show() { if (on) return; on = true; A.hide(); draw(); }
  function to(y, e, ms) { var a = V.yaw, b = V.e; return s.tween(ms || 700, function (k) { V.yaw = K.lerp(a, y, k); V.e = K.lerp(b, e, k); draw(); }); }
  return { tall: true, alt: 'Two sheets of squared paper on the ground. The same beam of light falls on both. In London the patch is 12 squares. In Melbourne it is 20 squares. Then a globe with two rings of 24 beads. One ring goes through London, the other through Melbourne. Beads facing the lamp are bright and the others are dark. You can turn the globe to see every bead.',
    say: function (j) { if (j === 0) { g.look(640, 300); } else { show(); g.pose('think'); o.pose('pointup'); o.hop(1); to(40, 14, 900).then(function () { return to(0, 14, 900); }); } },
    task: function () { show(); g.hide(); o.walk(1150, { face: -1 }); V.yaw = 0; V.e = 14; draw(); var h = s.add(K.circ(0, 0, 190, { w: 0, f: 'transparent' }), 'ui'), lx = 0, ly = 0; h.set({ x: 640, y: 300 }); lx = 640; ly = 300;
      grab(s, h, { label: 'Turn the globe', key: 30, move: function (x, y) { V.yaw -= (x - lx) * .5; V.e = K.clamp(V.e + (y - ly) * .4, -72, 72); lx = x; ly = y; draw(); }, drop: function () { h.set({ x: 640, y: 300 }); lx = 640; ly = 300; return true; } });
      s.add(K.text('Turn the globe to see every bead.', 640, 572, { size: 28, f: P.paper }), 'ui'); s.button(480, 634, 'From above', function () { to(0, 70); }, { size: 29, w: 226, f: P.blue }); s.button(800, 634, 'From below', function () { to(0, -70); }, { size: 29, w: 226, f: P.blue }); },
    right: function () { to(0, -70, 700); } };
},

/* 7. one trunk */
function (s) {
  dock(s, { beads: 1 }); s.add(trunk(472, 672, 'hats')); s.add(trunk(738, 672, 'coats'));
  var t = s.actor('Tamsin', { x: 604, y: 680, sc: .9 }), g = s.actor('Mr Gale', { x: 330, y: 680, sc: .78, mood: 'sad', pose: 'hold' }); t.at(546, 590, 'b', 1); t.at(662, 590, 'f', 1); g.hold(sunhat(.8), { y: -6 }); g.look(472, 600);
  return { alt: 'Back on the dock. Two strings of 24 beads hang by the ship. Melbourne has 10 bright beads and London has 16. Tamsin has one hand on each trunk: sun hats and warm coats. Mr Gale looks at his sun hats.',
    enter: function () { horn(s); }, say: function () { s.wait(300).then(function () { horn(s); }); },
    model: function () { t.pose('point'); t.mood('happy'); g.mood('happy'); g.pose('up'); s.sfx.whistle(); } };
},

/* 8. the map with four pins */
function (s) {
  dock(s, { poster: false }); s.add(trunk(428, 672, 'hats')); var C = s.add(trunk(0, 0, 'coats', .8), 'act'); C.set({ x: 720, y: 612 });
  var g = s.actor('Mr Gale', { x: 342, y: 700, sc: .74, mood: 'happy', layer: 'fg' }), t = s.actor('Tamsin', { x: 1100, y: 680, sc: .86, dir: -1 }), M = s.add('', 'fx'), IN = s.add('', 'fx'), MK = s.add('', 'fx'), put = {}, shown = null, open = false; var TP = s.add('', 'fx');
  function marks() { MK.html(Object.keys(put).map(function (i) { var c = CITY[i], p = MAP(c[2], c[1]); return K.g(put[i] === 0 ? sunhat(.5) : coat(.42), { x: p[0] + c[5], y: p[1] + c[6] }); }).join('')); }
  function unroll(ms) { if (open) return; open = true; s.sfx.paper(); C.hide(); M.html(worldMap()); M.pivot(640, 78); M.set({ sy: .05 }); M.to({ sy: 1 }, ms, 'out').then(function () { IN.html(insets(null)); }); }
  return { tall: true, alt: 'A world map with the equator as a thick line. Pins mark Toronto and Oslo, north of the equator, and Buenos Aires and Cape Town, south of it. Two small pictures show the lamp and the globe. In January the north end of the stick leans away from the lamp. In July it leans towards the lamp.',
    enter: function () { C.to({ x: 560, y: 446 }, 1000, 'io').then(function () { s.sfx.thud(); C.hide(); }); },
    say: function () { s.wait(700).then(function () { unroll(600); g.pose('pointup'); }); },
    task: function () { unroll(1); IN.html(insets(null)); g.walk(160, { face: 1 }); CITY.forEach(function (c, i) { var p = MAP(c[2], c[1]); s.tap({ x: p[0], y: p[1] - 14, r: 46 }, 'Show ' + c[0] + ' on the globe', function () { IN.html(insets(i)); }, { keep: true, ring: false, noauto: true }); }); },
    sort: { keep: true, place: function (i, b) { if (b == null) delete put[i]; else { put[i] = b; IN.html(insets(i)); } marks(); } },
    right: function () { g.walk(330, { face: 1 }); g.pose('up'); g.mood('happy'); s.confetti(640, 200, 20); } };
},

/* 9. July in Melbourne */
function (s) {
  s.bg('melb', melbourne()); var PO = s.add(K.rect(500, 300, 14, 300, { f: P.wood2, pr: 1 }) + K.rect(732, 300, 14, 300, { f: P.wood2, pr: 1 }) + K.rect(470, 196, 306, 158, { f: P.hi, pr: 1, r: 4 }) + K.rect(482, 208, 282, 134, { w: 4 }) + K.text('SUMMER SHOW:', 623, 258, { size: 31, font: 'sign' }) + K.text('JANUARY', 623, 318, { size: 50, font: 'sign', f: P.accent })); PO.pivot(623, 270);
  kid(s, 1, 226, 650, .66, 1, 'rest', 'happy', 1); kid(s, 2, 1060, 660, .74, -1, 'up', 'happy', 1); kid(s, 3, 1130, 656, .74, -1, 'rest', 'happy', 1); kid(s, 4, 120, 660, .74, 1, 'wave', 'happy', 1);
  var g = s.actor('Mr Gale', { x: 374, y: 686, sc: .8, mood: 'happy', look: { top: 'coat', tc: '#a8392f', hat: 'beanie', hatc: P.blue, scarf: P.hi } }), t = s.actor('Tamsin', { x: 806, y: 684, sc: .86, dir: -1, mood: 'happy', gloves: '#3a9a72', look: { top: 'anorak', tc: '#3a86a8', legs: '#33406a', scarf: '#f0979a' } }), o = s.actor('Otis', { x: 926, y: 680, sc: .84, dir: -1, mood: 'happy', gloves: '#f5b22e', look: { top: 'coat', tc: '#3f9f6b' } });
  g.gloves('#22284a'); addHead(g, K.g(sunhat(1.05), { x: 3, y: -76 }));
  return { alt: 'July in Melbourne. The Sun is pale and low. The fair is busy and everyone wears a warm coat. Mr Gale wears a sun hat on top of a woolly hat. A new poster says: Summer Show, January.',
    enter: function () { breath(s, [[412, 436], [780, 492], [902, 516]]); }, say: function () { g.pose('up'); s.wait(600).then(function () { g.pose('point'); }); },
    do: function (done) { g.pose('rest'); var beat = s.RM ? null : s.tick(function (t) { PO.set({ sc: 1 + .022 * Math.sin(t * 4) }); }); s.tap({ x: 470, y: 196, w: 306, h: 158 }, 'The Summer Show poster', function () { beat && beat(); s.sfx.bell(); PO.to({ sc: 1.08 }, 160).then(function () { return PO.to({ sc: 1 }, 240, 'bounce'); }); [g, t, o].forEach(function (a, i) { a.pose('up'); a.hop(3 + i); }); s.confetti(623, 260, 30); s.wait(1400).then(done); }, { ring: false }); } };
}
] } });

/* =================================================================== pieces used in both chapters */
/* drag, but the node keeps its place in the picture: moving it to the front in mid-press would let go of the finger */
function grab(s, n, o) { n.front = function () { return n; }; return s.drag(n, o); }
/* a hand at a place, worked out from where the person will stand when the walk is over */
function reachAt(a, X, D, x, y, h, ms) { var px = a.x, pd = a.dir; a.x = X; a.dir = D; a.at(x, y, h, ms); a.x = px; a.dir = pd; }
function clipBox(x, y, w, h, c) { var id = 'p6c' + (++clipN); return '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#' + id + ')">' + c + '</g>'; }
function sign(t, x, y, w, max, f) { var z = max || 40; while (z > 12 && K.tw(t, z, 400, 'sl-fair') > w) z -= 1; return K.text(t, x, y + z * .36, { size: z, font: 'sign', f: f || P.hi, weight: 400, cls: z < 24 ? 'deco' : '' }); }
function addHead(a, svg) { a.p.hd.querySelector('.hd').insertAdjacentHTML('beforeend', svg); }
function kidLook(i, o) { var q = [{ skin: 1, hair: 'mop', hc: '#5a3820', tc: '#3a8fc4', hat: 'beanie', hatc: '#e2452f' }, { skin: 0, hair: 'pony', hc: '#d9a23c', tc: '#f0979a' }, { skin: 0, hair: 'pony', hc: '#a9522a', tc: '#3a9a72' }, { skin: 3, hair: 'short', hc: '#1d1512', tc: '#f5b22e' }, { skin: 2, hair: 'bob', hc: '#2a1a16', tc: '#7d5aa0' }][i]; return Object.assign({ look: Object.assign({ h: i % 2 ? 'small' : 'kid', top: 'jumper', legs: ['#33406a', '#6a4a8a', '#744838', '#2f2547', '#33406a'][i], boots: '#3a2424', voice: 1.6 }, q, o.coat ? { top: 'anorak', scarf: ['#f5b22e', '#3a8fc4', '#e2452f', '#f0979a', '#3a9a72'][i], hat: 'bobble', hatc: q.tc } : {}) }, o); }
function kid(s, i, x, y, sc, dir, pose, mood, coat) { return s.actor('Kid' + i, kidLook(i, { x: x, y: y, sc: sc, dir: dir, pose: pose || 'rest', mood: mood || 'calm', coat: coat })); }
function sunhat(k) { return K.g(K.path('M-37,6C-41,-30 -15,-38 3,-38C31,-36 43,-22 39,6Z', { f: P.sand, w: 5 }) + K.path('M-75,12C-51,-2 55,-2 79,12C55,24 -51,24 -75,12Z', { f: P.sand, w: 5 }) + K.path('M-39,-2C-11,6 17,6 40,-2', { s: P.accent, w: 9 }), { sc: k || 1 }); }
function coat(k) { return K.g(K.path('M-22,-60L22,-60L62,-20L44,4L34,-8L38,62L-38,62L-34,-8L-44,4L-62,-20Z', { f: P.blue, w: 6 }) + K.path('M0,-50L0,60', { w: 5 }) + K.path('M-26,-60C-16,-40 16,-40 26,-60C20,-74 -20,-74 -26,-60Z', { f: P.paper, w: 5 }) + K.circ(10, -14, 5, { f: P.hi, w: 3 }) + K.circ(10, 14, 5, { f: P.hi, w: 3 }), { sc: k || 1 }); }

/* =================================================================== chapter 1 pieces */
/* a white ribbed dome standing on x,y */
function domeTent(x, y, rx, ry, o) { o = o || {}; var d = 'M' + (x - rx) + ',' + y + 'C' + (x - rx) + ',' + (y - ry * 1.32) + ' ' + (x + rx) + ',' + (y - ry * 1.32) + ' ' + (x + rx) + ',' + y + 'Z', X = function (u, v) { /* v 0 foot .. 1 top, u -1..1 */ var t = (1 - v) / 2, a = 1 - t, b = t; var lx = x - rx, hx = x + rx; var py = y - ry * 1.32 * 3 * t * (1 - t), hw = rx * (1 - 2 * (3 * t * t * (1 - t) + t * t * t)) ; return [x + u * hw, py]; }, s = K.path(d, { f: o.night ? '#d3d8ea' : P.white, pr: 1 }) + K.shade('M' + (x + rx * .28) + ',' + (y - ry * .94) + 'C' + (x + rx * .86) + ',' + (y - ry * .78) + ' ' + (x + rx) + ',' + (y - ry * .4) + ' ' + (x + rx) + ',' + y + 'L' + (x + rx * .5) + ',' + y + 'C' + (x + rx * .6) + ',' + (y - ry * .5) + ' ' + (x + rx * .5) + ',' + (y - ry * .8) + ' ' + (x + rx * .28) + ',' + (y - ry * .94) + 'Z', 1);
  var V = [0, .2, .42, .64, .84, 1], U = [-1, -.6, -.2, .2, .6, 1], g = ''; for (var i = 1; i < 5; i++) { var a = X(-1, V[i]), b = X(1, V[i]); g += 'M' + a + 'Q' + x + ',' + (a[1] + 14 * (1 - V[i])) + ' ' + b; } for (i = 0; i < 5; i++) for (var j = 0; j < 5; j++) { var p = X(U[j], V[i]), q = X((U[j] + U[j + 1]) / 2, V[i + 1]), r = X(U[j + 1], V[i]); g += 'M' + p + 'L' + q + 'L' + r; }
  return s + K.path(g, { w: 2.5, o: .32 }) + K.path(d, { w: 6 }) + K.path('M' + x + ',' + (y - ry * .99) + 'l0,' + -ry * .12 + 'l' + ry * .11 + ',' + ry * .035 + 'l' + -ry * .11 + ',' + ry * .035, { f: P.accent2, w: 4 }); }
/* outside the Star Tent: dome, hoist over the door, the ride on the right */
function outside(s, o) {
  var n = o.time === 'night';
  s.bg(o.key || 'tent', L.fair({ time: o.time || 'dusk', tents: false, wx: 110, moon: false }) + K.tent(1190, 566, 250, 270) + domeTent(440, 592, 256, 396, { night: n }) +
    K.path('M370,592L370,452C370,396 510,396 510,452L510,592Z', { f: P.ink, w: 6 }) + K.path('M374,592C392,540 388,470 380,430C400,404 420,400 430,404C424,470 404,550 400,592ZM506,592C488,540 492,470 500,430C480,404 460,400 450,404C456,470 476,550 480,592Z', { f: P.accent, w: 5 }) +
    K.rect(344, 300, 18, 296, { f: P.wood, pr: 1 }) + K.rect(518, 300, 18, 296, { f: P.wood, pr: 1 }) + K.rect(326, 294, 228, 24, { f: P.wood, pr: 1, r: 3 }) + K.path('M362,350L398,318M518,350L482,318', { w: 9 }) + K.circ(440, 322, 15, { f: P.metal }) + K.circ(440, 322, 4, { f: P.ink, w: 0 }) +
    K.rect(312, 222, 256, 52, { f: P.ink, r: 5 }) + sign('THE STAR TENT', 440, 248, 232, 40) + rideBody(n));
  if (o.hung) s.add(K.rect(426, 330, 28, 30, { f: P.metal, w: 5 }) + cableSeg(440, 330, 440, 372, 'S') + emptyCrate(440, 452));
  if (o.mat) s.add(K.rect(344, 606, 192, 28, { f: P.blue, pr: 1, r: 8 }) + K.path('M360,620L520,620', { s: P.paper, w: 4, dash: '14 10' }));
  s.add(rideScreen(o.screen || 'earth')); var lit = o.lit ? K.path('M834,94L802,158L978,232L690,232Z', { f: 'transparent', w: 0 }) : '';
  var lb = s.add(o.label === 'new' ? labelLamp() + K.g(newLabel(0, 0), { x: 834, y: 193 }) : oldLabel(834, 193)); return { label: lb };
}
function oldLabel(x, y) { return K.rect(x - 144, y - 37, 288, 74, { f: P.paper, pr: 1, r: 4 }) + K.text('On the Moon this\ncrate has less mass.', x, y - 7, { size: 28, lh: 31 }) + K.circ(x - 134, y - 27, 4, { f: P.metal2, w: 2.5 }) + K.circ(x + 134, y - 27, 4, { f: P.metal2, w: 2.5 }); }
function newLabel(x, y) { return K.rect(x - 144, y - 37, 288, 74, { f: P.hi, pr: 1, r: 4 }) + K.text('On the Moon: same\nmass, less weight.', x, y - 7, { size: 27, lh: 31 }) + K.circ(x - 135, y - 28, 4, { f: P.metal2, w: 2.5 }) + K.circ(x + 135, y - 27, 4, { f: P.metal2, w: 2.5 }); }
function labelLamp() { return K.pool(834, 193, 1, P.hi, 0) + K.rect(684, 148, 300, 90, { f: P.hi, w: 0, o: .45, r: 10 }) + [[676, 150, 24], [992, 150, -24]].map(function (q) { return K.g(K.path('M-16,14C-16,-14 16,-14 16,14Z', { f: P.accent2, w: 5 }) + K.circ(0, 15, 7, { f: P.hi, w: 3.5 }), { x: q[0], y: q[1], rot: -q[2] }); }).join(''); }
function rideBody(n) {
  var bulbs = ''; for (var i = 0; i < 12; i++) { var y = 168 + i * 38; bulbs += K.circ(680, y, 7, { f: [P.hi, P.accent, P.paper][i % 3], w: 3, cls: 'blk b' + i % 4 }) + K.circ(988, y, 7, { f: [P.hi, P.accent, P.paper][(i + 1) % 3], w: 3, cls: 'blk b' + (i + 2) % 4 }); }
  return K.path('M672,594L672,140Q672,74 740,74L928,74Q996,74 996,140L996,594Z', { f: P.violet, pr: 1 }) + K.shade('M930,74Q996,74 996,140L996,594L930,594Z', 2) + bulbs + K.rect(694, 92, 280, 52, { f: P.ink, r: 5 }) + sign('THE MOON CRANE', 834, 118, 258, 40) + K.rect(688, 236, 292, 160, { f: P.accent2, pr: 1, r: 8 }) +
    K.rect(652, 590, 364, 26, { f: P.accent, pr: 1 }) + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return K.path('M' + (664 + i * 52) + ',594l22,0l-10,18l-22,0z', { f: P.paper, w: 0 }); }).join('') +
    K.rect(816, 552, 36, 40, { f: P.metal2 }) + K.path('M774,556C758,500 766,430 796,416C820,406 848,406 872,416C902,430 910,500 894,556Z', { f: P.accent, pr: 1 }) + K.shade('M852,410C902,424 910,500 894,556L862,556C880,510 876,440 852,410Z', 2) + K.path('M796,520C792,470 800,444 834,442C868,444 876,470 872,520Z', { f: '#f0979a', w: 4 }) + K.rect(762, 520, 144, 36, { f: P.accent, pr: 1, r: 14 }) + K.path('M800,446L846,524M868,446L822,524', { w: 8, s: P.hi }) + K.rect(822, 512, 24, 18, { f: P.metal, w: 4 }); }
/* pictures on the small screen of the ride: 280 x 148 at 694,242 */
function rideScreen(k) { var x = 694, y = 242, c = '';
  if (k === 'three') ['moon', 'mars', 'earth'].forEach(function (w, i) { var q = x + i * 94; c += clipBox(q, y, 92, 148, land(w, q, y, 92, 148, 358, .34)) + K.line(q + 46, y, q + 46, 292, { w: [3, 6, 10][i], s: w === 'moon' ? P.paper : P.ink }) + K.crate(q + 46, 336, .5) + (i ? K.line(q - 1, y, q - 1, y + 148, { w: 5 }) : ''); });
  else if (k === 'earth' || k === 'moon') c = land(k, x, y, 280, 148, 360, .5) + K.path('M716,362L716,256L860,256', { w: 9, s: k === 'moon' ? P.metal : P.ink }) + K.line(834, 258, 834, 292, { w: 4, s: k === 'moon' ? P.paper : P.ink }) + K.crate(834, 336, .52);
  else c = K.rect(x, y, 280, 148, { f: '#b9c4d8', w: 0 }) + K.circ(740, 288, 30, { f: '#15151f', w: 5 }) + K.path('M714,300Q740,290 766,300Q758,318 740,318Q722,318 714,300Z', { f: '#a9abb5', w: 0 }) + miniBaker(k === 'pour') + K.rect(x, 358, 280, 40, { f: P.accent2, w: 5 }) + (k === 'pour' ? K.path('M868,358C862,330 918,330 912,358Z', { f: P.paper, w: 0 }) + K.path('M856,328L924,328C922,350 912,360 890,360C868,360 858,350 856,328Z', { f: P.blue, w: 4 }) + K.path('M884,290C882,306 886,318 884,330L898,330C898,314 896,304 898,292Z', { f: P.white, w: 3 }) + K.g(flour(1, 1), { x: 902, y: 284, rot: -112, sc: .44 }) : K.line(900, 242, 900, 300, { w: 5 }) + K.g(flour(0, 1), { x: 900, y: 300, sc: .5 }));
  return clipBox(x, y, 280, 148, c) + K.rect(x, y, 280, 148, { w: 6 }) + K.path('M706,254l26,0M706,254l0,20', { s: '#fff', w: 5, o: .6 }); }
function miniBaker(happy) { return K.g(K.path('M-34,70C-36,10 -22,-2 0,-2C22,-2 36,10 34,70Z', { f: P.green, w: 4 }) + K.path('M-18,8L18,8L22,70L-22,70Z', { f: P.white, w: 4 }) + K.circ(0, -28, 28, { f: K.SKIN[1], w: 4 }) + K.path('M-28,-34C-26,-58 26,-58 28,-34C12,-44 -12,-44 -28,-34Z', { f: '#7a3f24', w: 4 }) + K.path('M-24,-50C-44,-70 -20,-88 -8,-78C0,-90 22,-86 20,-76C40,-78 38,-56 24,-50Z', { f: P.white, w: 4 }) + K.circ(0, -28, 3, { f: P.ink, w: 0 }) + K.circ(16, -28, 3, { f: P.ink, w: 0 }) + K.path(happy ? 'M-4,-16Q8,-4 20,-16' : 'M0,-12Q8,-18 18,-10', { w: 3.5 }) + K.limb(happy ? [[22, 18], [44, 20], [62, 2]] : [[22, 18], [46, 30], [60, 12]], 10, P.green)[0], { x: 826, y: 320 }); }
/* ground and sky of one world, in a box */
function land(w, x, y, W, H, g, z, o) { z = z || 1; var c = '', r = K.rnd(4), i;
  if (w === 'earth') c = K.rect(x, y, W, H, { f: '#a9d3da', w: 0 }) + K.cloud(x + W * .8, y + 46 * z, .62 * z, { w: 3 }) + K.path('M' + x + ',' + g + 'C' + (x + W * .25) + ',' + (g - 70 * z) + ' ' + (x + W * .5) + ',' + (g - 20 * z) + ' ' + (x + W * .7) + ',' + (g - 50 * z) + 'S' + (x + W) + ',' + (g - 30 * z) + ' ' + (x + W) + ',' + (g - 20 * z) + 'L' + (x + W) + ',' + (y + H) + 'L' + x + ',' + (y + H) + 'Z', { f: '#9fc0a0', w: 4 }) + K.rect(x - 9, g, W + 18, y + H - g + 9, { f: '#7fa860', w: 5 }) + K.tree(x + W * .93, g + 4, .55 * z);
  else if (w === 'mars') c = K.rect(x, y, W, H, { f: '#ecc39a', w: 0 }) + K.path('M' + x + ',' + g + 'L' + (x + W * .12) + ',' + (g - 60 * z) + 'L' + (x + W * .3) + ',' + (g - 66 * z) + 'L' + (x + W * .42) + ',' + (g - 16 * z) + 'L' + (x + W * .68) + ',' + (g - 30 * z) + 'L' + (x + W * .8) + ',' + (g - 78 * z) + 'L' + (x + W) + ',' + (g - 70 * z) + 'L' + (x + W) + ',' + (y + H) + 'L' + x + ',' + (y + H) + 'Z', { f: '#cf8050', w: 4 }) + K.rect(x - 9, g, W + 18, y + H - g + 9, { f: '#b75c36', w: 5 }) + K.rock(x + W * .12, g + 8 * z, .36 * z, '#a34d2c') + K.rock(x + W * .9, g + 12 * z, .5 * z, '#a34d2c');
  else { c = K.rect(x, y, W, H, { f: '#0d0d18', w: 0 }); for (i = 0; i < W / 9; i++) c += '<circle cx="' + (x + r() * W).toFixed(1) + '" cy="' + (y + r() * (g - y)).toFixed(1) + '" r="' + (1 + r() * 1.6).toFixed(1) + '" fill="#fff8e8"/>'; var ex = o && o[1] > 0 ? o[0] : x + W * .9, ey = o && o[1] > 0 ? o[1] : y + 54 * z; c += (o === 'noearth' ? '' : K.circ(ex, ey, 26 * z, { f: '#3a8fc4', w: 0 }) + K.path('M' + (ex - 18 * z) + ',' + (ey - 10 * z) + 'q' + 14 * z + ',' + -12 * z + ' ' + 26 * z + ',' + 2 * z + 'q' + -6 * z + ',' + 20 * z + ' ' + -20 * z + ',' + 14 * z + 'z', { f: '#fff8e8', w: 0, o: .85 })) + K.path('M' + (x - 9) + ',' + g + 'C' + (x + W * .2) + ',' + (g - 26 * z) + ' ' + (x + W * .34) + ',' + (g - 2 * z) + ' ' + (x + W * .5) + ',' + g + 'S' + (x + W * .84) + ',' + (g - 22 * z) + ' ' + (x + W + 9) + ',' + (g - 4 * z) + 'L' + (x + W + 9) + ',' + (y + H + 9) + 'L' + (x - 9) + ',' + (y + H + 9) + 'Z', { f: '#a9abb5', w: 5 }) + [[.16, 14, 24], [.52, 20, 30], [.8, 13, 20]].map(function (q) { return K.ell(x + W * q[0], g + q[1] * z, q[2] * z, 6 * z, { f: '#83859a', w: 3 }); }).join(''); }
  return c; }
/* a crate marked 50 kg: 130 wide, 110 tall, stands on x,y. Its middle is at y-55 */
function crate50(x, y, rot) { return K.g(K.path('M0,-144L-52,-110M0,-144L52,-110', { w: 11 }) + K.path('M0,-144L-52,-110M0,-144L52,-110', { w: 5, s: P.sand }) + K.circ(0, -146, 7, { f: P.metal, w: 4 }) + K.rect(-65, -110, 130, 110, { f: P.wood, pr: 1 }) + K.path('M-65,-56L-44,-56M44,-56L65,-56M-65,-26L65,-26M-44,-110L-44,0M44,-110L44,0', { w: 4 }) + K.shadeR(28, -108, 35, 106, 2) + K.rect(-46, -104, 92, 40, { f: P.paper, w: 4, r: 3 }) + K.text('50 kg', 0, -73, { size: 31 }), { x: x, y: y, rot: rot || 0 }); }
function dashCrate() { return K.path('M0,-144L-52,-110M0,-144L52,-110', { w: 5, s: P.paper, dash: '10 9' }) + K.rect(-65, -110, 130, 110, { w: 6, s: P.paper, f: 'rgba(255,248,232,.16)', dash: '14 10' }) + K.text('50 kg', 0, -45, { size: 31, f: P.paper }); }
function emptyCrate(x, y) { return K.g(K.path('M0,-82L-44,-62M0,-82L44,-62', { w: 11 }) + K.path('M0,-82L-44,-62M0,-82L44,-62', { w: 5, s: P.sand }) + K.rect(-52, -62, 104, 62, { f: '#5f3a22', pr: 1 }) + K.path('M-52,-52L52,-52M-52,-8L52,-8', { w: 15 }) + K.path('M-52,-52L52,-52M-52,-8L52,-8', { w: 8, s: P.wood }) + K.rect(-50, -43, 100, 27, { f: P.paper, w: 3 }) + K.text('empty', 0, -21, { size: 27 }), { x: x, y: y }); }
/* the four cables */
var CAB = { P: { n: 60, w: 4 }, Q: { n: 100, w: 8 }, R: { n: 300, w: 15 }, S: { n: 600, w: 24 } };
function cableSeg(x1, y1, x2, y2, k) { var w = CAB[k].w, l = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) / RAD, t = ''; for (var i = 8; i < l - 2; i += Math.max(7, w * .7)) t += 'M' + (i - w * .25).toFixed(1) + ',' + w * .38 + 'L' + (i + w * .25).toFixed(1) + ',' + -w * .38; return K.g(K.line(0, 0, l, 0, { w: w + 7, cap: 'butt' }) + K.line(0, 0, l, 0, { w: w, s: P.metal, cap: 'butt' }) + K.path(t, { w: 2.5, s: P.metal2 }), { x: x1, y: y1, rot: a }); }
function cableCard(k) { return K.rect(-61, -49, 122, 100, { f: P.paper, pr: 1, r: 6 }) + cableSeg(-40, -40, -40, 42, k) + K.circ(-40, -40, 6, { f: P.metal, w: 4 }) + K.circ(-40, 42, 6, { f: P.metal, w: 4 }) + K.text(k, 16, -14, { size: 36, font: 'sign', weight: 400 }) + K.text('holds', 16, 13, { size: 26 }) + K.text(CAB[k].n + ' N', 16, 41, { size: 27 }); }
function coil() { return K.ell(0, 0, 25, 31, { w: 17 }) + K.ell(0, 0, 25, 31, { w: 9, s: P.metal }) + K.ell(3, 2, 17, 23, { w: 3, s: P.metal2 }) + K.tag('Q', 0, 32, { size: 30, font: 'sign' }); }
function cableEnd() { return K.path('M350,690C372,668 392,700 416,682S452,690 470,678', { w: 15 }) + K.path('M350,690C372,668 392,700 416,682S452,690 470,678', { w: 8, s: P.metal }) + K.tag('Q', 330, 682, { size: 28, font: 'sign' }); }
function hoist(y) { return K.line(440, 334, 440, y - 14, { w: 13 }) + K.line(440, 334, 440, y - 14, { w: 5, s: P.metal, dash: '9 7' }) + K.circ(440, y - 4, 11, { f: P.accent2 }) + K.path('M552,306L616,590', { w: 7 }) + K.rect(590, 590, 52, 46, { f: P.accent2, pr: 1, r: 4 }) + K.circ(616, 592, 21, { f: P.metal }) + K.line(616, 592, 626, 570, { w: 8 }); }
function ropeLine() { function post(x, y) { return K.rect(x - 7, y - 78, 14, 78, { f: P.accent2, pr: 1 }) + K.circ(x, y - 82, 10, { f: P.accent }) + K.ell(x, y, 20, 7, { f: P.ink, w: 0 }); } return K.path('M578,622Q562,586 562,552', { s: P.ink, w: 13 }) + K.path('M578,622Q562,586 562,552', { s: P.accent, w: 7 }) + K.g(post(0, 0), { x: 562, y: 620, sc: .84 }) + K.path('M304,626Q440,668 578,626', { s: P.ink, w: 15 }) + K.path('M304,626Q440,668 578,626', { s: P.accent, w: 8 }) + post(304, 700) + post(578, 700); }
function steps(x, y, h) { var s = K.path('M' + (x - 34) + ',' + (y - h) + 'L' + (x - 62) + ',' + y + 'M' + (x + 34) + ',' + (y - h) + 'L' + (x + 62) + ',' + y, { w: 15 }) + K.path('M' + (x - 34) + ',' + (y - h) + 'L' + (x - 62) + ',' + y + 'M' + (x + 34) + ',' + (y - h) + 'L' + (x + 62) + ',' + y, { w: 7, s: P.accent2 }); for (var i = 0; i < 5; i++) { var v = i / 5, w = 40 + 28 * v; s += K.rect(x - w, y - h + h * v, w * 2, 12, { f: P.wood, w: 4 }); } return s; }
function clip_() { return K.g(K.rect(-24, -32, 48, 60, { f: P.wood, w: 4, r: 3 }) + K.rect(-18, -24, 36, 46, { f: P.white, w: 3 }) + K.rect(-10, -38, 20, 12, { f: P.metal, w: 3 }) + K.path('M-12,-12l24,0M-12,-2l24,0M-12,8l14,0', { w: 3 }), { rot: 8 }); }
function pen_() { return K.rect(-5, -46, 10, 56, { f: P.accent, w: 4 }) + K.path('M-5,-46l5,-14l5,14z', { f: P.paper, w: 3 }); }
function sheet() { return K.rect(-70, -84, 140, 168, { f: P.wood, pr: 1, r: 6 }) + K.rect(-61, -70, 122, 146, { f: P.white, w: 4 }) + K.rect(-24, -94, 48, 22, { f: P.metal, w: 4, r: 4 }) + K.text('SAFETY', 0, -40, { size: 27 }) + K.path('M-38,-22l76,0M-38,-6l76,0', { w: 3, o: .5 }) + K.path('M-40,54l80,0', { w: 3 }) + K.path('M-38,46C-30,20 -18,14 -20,34C-22,50 -10,46 -4,32C2,20 8,24 4,40C2,50 14,46 18,34C22,26 28,32 26,42C28,48 36,42 40,36', { s: P.blue, w: 5, cls: 'sig', }).replace('/>', ' style="display:none"/>') + '<g class="ok" style="display:none">' + K.path('M-26,14l18,18l38,-44', { s: P.green, w: 13 }) + '</g>'; }

/* inside the ride: a cabin with one big screen, x 296-984, y 70-454 */
function cabin(s) { var b = '', i; for (i = 0; i < 24; i++) b += K.circ(300 + i * 29.6, 58, 7, { f: [P.hi, P.accent, P.paper, P.green][i % 4], w: 3, cls: 'blk b' + i % 4 });
  function port(x) { return K.circ(x, 220, 74, { f: P.accent2, pr: 1 }) + '<clipPath id="pt' + x + '"><circle cx="' + x + '" cy="220" r="56"/></clipPath><g clip-path="url(#pt' + x + ')">' + K.rect(x - 60, 160, 120, 120, { f: '#3c4877', w: 0 }) + K.tent(x + 6, 284, 90, 90, { door: false }) + '</g>' + K.circ(x, 220, 56, { w: 6 }) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (q) { return K.circ(x + Math.cos(q * .785) * 65, 220 + Math.sin(q * .785) * 65, 4, { f: P.ink, w: 0 }); }).join(''); }
  s.bg('ride', K.rect(-40, -40, 1360, 800, { f: '#4b3a70', w: 0 }) + K.rect(-40, -40, 1360, 800, { f: 'url(#diag)', w: 0 }) + [-20, 120, 250, 1030, 1160].map(function (x) { return K.line(x, -40, x, 560, { w: 4, o: .5 }); }).join('') + port(150) + port(1130) +
    K.rect(60, 360, 170, 120, { f: P.metal2, pr: 1, r: 8 }) + K.path('M110,440L96,392M180,440L194,392', { w: 10 }) + K.circ(94, 386, 13, { f: P.accent }) + K.circ(196, 386, 13, { f: P.hi }) + K.rect(1050, 360, 170, 120, { f: P.metal2, pr: 1, r: 8 }) + [0, 1, 2, 3, 4, 5].map(function (i) { return K.circ(1084 + i % 3 * 50, 396 + Math.floor(i / 3) * 46, 14, { f: [P.accent, P.hi, P.green, P.blue, P.paper, P.accent][i], w: 4 }); }).join('') +
    K.planks(560, 200, { f: '#5d4a63' }) + K.rect(-40, 552, 1360, 14, { f: P.accent2, w: 5 }) + K.rect(276, 46, 728, 430, { f: P.accent, pr: 1, r: 16 }) + K.shadeR(986, 62, 16, 408, 2) + b + K.path('M420,476L860,476L886,560L394,560Z', { f: '#33295a', pr: 1 })); }
function screenIn(c) { return K.rect(296, 70, 688, 384, { f: c, w: 6 }); }
function frameLine() { return K.rect(296, 70, 688, 384, { w: 6 }); }
function buttons(sel) { return ['EARTH', 'MARS', 'MOON'].map(function (t, i) { var x = 520 + i * 120, on = i === sel; return K.rect(x - 54, 490 + (on ? 4 : 0), 108, 46, { f: on ? P.hi : P.metal2, pr: 1, r: 8 }) + K.text(t, x, 523 + (on ? 4 : 0), { size: 27, f: on ? P.ink : '#2b2b45' }); }).join(''); }
/* hook meter: ring of marks with the numbers outside it. v in N, 0-600 */
function meterAng(v) { return -120 + 240 * v / 600; }
function meterFace(x, y) { var s = K.circ(x, y, 138, { f: P.white, pr: 1 }) + K.circ(x, y, 82, { w: 3, o: .35 }); for (var v = 0; v <= 600; v += 50) { var a = meterAng(v) * RAD, m = v % 100 === 0; s += K.line(x + Math.sin(a) * 82, y - Math.cos(a) * 82, x + Math.sin(a) * (m ? 66 : 74), y - Math.cos(a) * (m ? 66 : 74), { w: m ? 5 : 3 }); if (m) s += K.text(v, x + Math.sin(a) * 108, y - Math.cos(a) * 106 + 9, { size: 26 }); } return s + K.text('N', x, y + 74, { size: 34 }); }
function needle(x, y, v, ghost) { return K.g(ghost ? K.line(0, 8, 0, -78, { s: P.accent, w: 7, dash: '10 8' }) : K.poly([[-7, 14], [0, -80], [7, 14]], { f: P.accent, w: 3.5 }) + K.circ(0, 0, 11, { f: P.ink, w: 0 }), { x: x, y: y, rot: meterAng(v).toFixed(2) }); }
function wArrow(x, y, N, k) { return K.circ(x, y, 7, { f: P.hi, w: 4 }) + K.arrow(x, y, x, y + N * (k || KG), { c: P.hi, w: 15, lw: 4 }); }
function craneArm(x0, x1, y, g, c) { var s = K.path('M' + x0 + ',' + g + 'L' + x0 + ',' + y + 'M' + (x0 + 34) + ',' + g + 'L' + (x0 + 34) + ',' + y + 'M' + (x0 - 14) + ',' + y + 'L' + x1 + ',' + y + 'M' + (x0 - 14) + ',' + (y + 22) + 'L' + x1 + ',' + (y + 22), { w: 11 }), d = '', i; for (i = y + 22; i < g - 20; i += 42) d += 'M' + x0 + ',' + i + 'L' + (x0 + 34) + ',' + Math.min(g, i + 42); for (i = x0 + 40; i < x1 - 10; i += 30) d += 'M' + i + ',' + (y + 22) + 'l15,-22l15,22'; s = K.path(d, { w: 6 }) + s; return s + K.path(d, { w: 2.5, s: c }) + K.path('M' + x0 + ',' + g + 'L' + x0 + ',' + y + 'M' + (x0 + 34) + ',' + g + 'L' + (x0 + 34) + ',' + y + 'M' + (x0 - 14) + ',' + y + 'L' + x1 + ',' + y + 'M' + (x0 - 14) + ',' + (y + 22) + 'L' + x1 + ',' + (y + 22), { w: 5, s: c }); }
/* the big crane picture with its live crate, arrow and meter */
function rig(s, w0) {
  var CX = 560, CY = 235, MX = 838, MY = 238, cur = 500, hid = false;
  var W = s.add(''), crane = s.add(craneArm(324, 640, 88, 420, P.accent2) + K.rect(CX - 22, 106, 44, 18, { f: P.metal, r: 4 })), lead = s.add(''), cb = s.add(K.line(CX, 122, CX, 146, { w: 12 }) + K.line(CX, 122, CX, 146, { w: 6, s: P.metal })), C = s.add(crate50(CX, CY + 55)), A = s.add(''), T = s.add(''), M = s.add(meterFace(MX, MY) + K.circ(CX + 30, 134, 12, { f: P.accent, w: 4 })), ND = s.add(''), TG = s.add(K.tag('hook meter', MX, 402, { size: 28, bg: P.hi })), GH = s.add(''), fr = s.add(frameLine()); C.pivot(CX, 122); A.pivot(CX, 122); cb.pivot(CX, 122);
  var all = [W, crane, lead, cb, C, A, T, M, ND, TG, GH], R = {
    world: function (w) { W.html(clipBox(296, 70, 688, 384, land(w, 296, 70, 688, 384, 420, 1, [430, 200]))); lead.html(K.path('M590,134C640,126 680,140 716,186', { w: 9 }) + K.path('M590,134C640,126 680,140 716,186', { w: 3.5, s: P.accent })); },
    put: function (v) { cur = v; A.html(wArrow(CX, CY, v)); ND.html(needle(MX, MY, v)); }, tag: function (t) { T.html(t ? cur < 200 ? K.tag(t, CX, 322, { size: 28, bg: P.hi }) : K.tag(t, 470, 362, { size: 28, bg: P.hi }) : ''); },
    needle: function (a, ms) { return s.tween(500, function (k) { ND.html(needle(MX, MY, a + Math.sin(k * 25) * 14 * (1 - k))); }, 'lin'); },
    fall: function (ms, st) { var a = 500; R.put(500); return s.tween(ms, function (k) { R.put(K.lerp(a, 80, k)); }, 'io').then(function () { s.sfx.click(); return s.tween(st || 400, function (k) { ND.html(needle(MX, MY, 80 + Math.sin(k * 20) * 10 * (1 - k))); }, 'lin'); }); },
    hide: function (on, everything) { hid = on; (everything ? all : [cb, C, A, ND]).forEach(function (n) { on ? n.hide() : n.show(); }); },
    sway: function () { return s.tween(1600, function (k) { var r = Math.sin(k * 14) * 3.2 * (1 - k); C.set({ rot: r }); A.set({ rot: 0, x: -Math.sin(r * RAD) * 113 }); cb.set({ rot: r }); }, 'lin'); },
    ghost: function (k) { GH.html(!k ? '' : k === 'float' ? K.path('M560,124C520,170 640,170 596,214S700,236 676,178', { s: P.paper, w: 6, dash: '12 10' }) + K.g(dashCrate(), { x: 612, y: 350, rot: -18 }) + needle(MX, MY, 0, 1) : needle(MX, MY, 500, 1) + K.path('M' + (CX - 12) + ',' + CY + 'L' + (CX - 12) + ',' + (CY + 140) + 'L' + (CX - 26) + ',' + (CY + 140) + 'L' + CX + ',' + (CY + 170) + 'L' + (CX + 26) + ',' + (CY + 140) + 'L' + (CX + 12) + ',' + (CY + 140) + 'L' + (CX + 12) + ',' + CY, { s: P.paper, w: 5, dash: '11 9' })); if (k === 'same') { ND.hide(); A.hide(); } else if (!k && !hid) { ND.show(); A.show(); } } };
  R.world(w0); R.put(WT[w0]); if (w0 === 'earth') R.tag('weight\n500 N'); return R; }
/* two worlds side by side, each with a crate to open */
function splitBg() { return clipBox(296, 70, 342, 384, land('earth', 296, 70, 342, 384, 424, .8)) + clipBox(642, 70, 342, 384, land('moon', 642, 70, 342, 384, 424, .8, 'noearth')) + K.line(640, 70, 640, 454, { w: 8 }) + frameLine() + K.tag('EARTH', 356, 100, { size: 28, bg: P.hi }) + K.tag('MOON', 700, 100, { size: 28, bg: P.hi }); }
function sandSack(x, y) { return K.g(K.path('M-36,0C-44,-22 -42,-48 -32,-58C-14,-66 14,-66 32,-58C42,-48 44,-22 36,0Z', { f: P.sand, w: 4.5 }) + K.path('M-16,-62L-22,-74M16,-62L22,-74M-22,-74C-8,-68 8,-68 22,-74', { w: 4 }) + K.path('M-20,-61C-8,-56 8,-56 20,-61', { w: 5, s: P.accent }) + K.text('10 kg', 0, -20, { size: 26 }), { x: x, y: y }); }
function bigCrate(s, x, w) { var y = 320; s.add(K.line(x, 72, x, 116, { w: 10 }) + K.line(x, 72, x, 116, { w: 4, s: P.metal }) + K.path('M' + x + ',114L' + (x - 104) + ',150M' + x + ',114L' + (x + 104) + ',150', { w: 6, s: w === 'moon' ? P.paper : P.ink })); s.add(K.rect(x - 120, 150, 240, 170, { f: '#5f3a22', pr: 1 }));
  var S = [[-78, 234], [0, 234], [78, 234], [-76, 314], [76, 314]].map(function (q) { var n = s.add(sandSack(x + q[0], q[1])); n.pivot(x + q[0], q[1]); n.hide(); return n; }), f = s.add(K.rect(x - 120, 150, 240, 170, { f: P.wood, pr: 1 }) + K.path('M' + (x - 120) + ',204L' + (x + 120) + ',204M' + (x - 120) + ',262L' + (x + 120) + ',262', { w: 4 }) + K.shadeR(x + 60, 152, 58, 166, 2) + K.rect(x - 52, 158, 104, 42, { f: P.paper, w: 4, r: 3 }) + K.text('50 kg', x, 190, { size: 32 })); f.pivot(x, 320); s.add(K.rect(x - 120, 150, 240, 170, { w: 6 })); var a = s.add(wArrow(x, 238, WT[w])); s.add(K.tag('weight', x + (w === 'moon' ? 0 : -90), 352, { size: 27, bg: P.hi }));
  return { open: function () { s.sfx.clank(); return f.to({ sy: -.16 }, 420, 'in').then(function () { f.hide(); s.sfx.thud(); var p = Promise.resolve(); S.forEach(function (n) { p = p.then(function () { n.show(); n.set({ sc: .5 }); s.sfx.drop(); return n.to({ sc: 1 }, 260, 'back'); }); }); return p; }); } }; }
/* one 1 kg bag on a meter. 12.8 units for each newton */
function oneKilo(x, n, g) { return K.text(n, x, 190, { size: 30, f: P.paper }) + K.rect(x - 58, 202, 116, 48, { f: P.metal, pr: 1, r: 8 }) + K.rect(x - 50, 208, 100, 36, { f: P.ink, w: 0, r: 4 }) + K.text(g + ' N', x, 237, { size: 31, f: P.hi, font: 'num' }) + K.line(x, 250, x, 266, { w: 6, s: P.paper }) + K.path('M' + (x - 40) + ',358C' + (x - 50) + ',328 ' + (x - 46) + ',282 ' + (x - 32) + ',272L' + (x + 32) + ',272C' + (x + 46) + ',282 ' + (x + 50) + ',328 ' + (x + 40) + ',358Z', { f: P.sand }) + K.path('M' + (x - 30) + ',272C' + (x - 14) + ',264 ' + (x + 14) + ',264 ' + (x + 30) + ',272', { w: 5, s: P.accent }) + K.text('1 kg', x, 301, { size: 29 }) + wArrow(x, 317, g, 12.8); }
function corner(n, v) { var s = K.text(n, 892, 112, { size: 30, f: P.paper }) + K.circ(892, 174, 48, { f: P.white, pr: 1 }); for (var i = 0; i <= 6; i++) { var a = meterAng(i * 100) * RAD; s += K.line(892 + Math.sin(a) * 42, 174 - Math.cos(a) * 42, 892 + Math.sin(a) * 32, 174 - Math.cos(a) * 32, { w: 4 }); } return s + K.g(K.poly([[-5, 8], [0, -38], [5, 8]], { f: P.accent, w: 3 }), { x: 892, y: 174, rot: meterAng(v) }) + K.rect(834, 232, 116, 46, { f: P.ink, w: 4, s: P.metal, r: 6 }) + K.text(v + ' N', 892, 266, { size: 31, f: P.hi, font: 'num' }) + K.line(892, 278, 892, 296, { w: 6, s: P.paper }) + K.g(crate50(0, 0), { x: 892, y: 428, sc: .94 }); }
function fifty() { var s = corner('Mars', 185).replace(/<g transform="translate\(892,428\)[\s\S]*$/, ''), i; s += K.rect(820, 296, 144, 122, { f: '#5f3a22', pr: 1 }); for (i = 0; i < 50; i++) { var x = 834 + (i % 10) * 12.9, y = 318 + Math.floor(i / 10) * 23; s += K.path('M' + (x - 5) + ',' + y + 'q-3,-9 1,-13l8,0q4,4 1,13z', { f: P.sand, w: 2 }); } return s; }
/* one of three lift pictures, 224 wide */
function liftPanel(s, w, x) { var c = x + 112, N = WT[w], up = 0, broke = 0, inkc = w === 'moon' ? P.paper : P.ink; 
  s.add(clipBox(x, 150, 224, 256, land(w, x, 150, 224, 256, 380, .55, 'noearth'))); s.add(K.rect(x, 228, 224, 12, { f: P.accent2, w: 4 }) + K.rect(c - 62, 384, 124, 18, { f: P.accent, w: 4.5, r: 9 })); var n = s.add(''); s.add(K.rect(x, 150, 224, 256, { w: 6 }) + K.tag({ moon: 'Moon', mars: 'Mars', earth: 'Earth' }[w] + '\ng = ' + G_[w] + ' N/kg', c, 188, { size: 27 }));
  var p = { x: x, k: null, node: n, draw: function () { var d = broke ? 0 : up, hy = 268 - d, by = 384 - d, top = by - 62, ap = top - 18, h = K.line(c, 240, c, hy - 8, { w: 8, s: inkc }) + K.circ(c, hy - 2, 8, { f: P.metal, w: 4, s: inkc }); h += K.path('M' + c + ',' + ap + 'L' + (c - 34) + ',' + top + 'M' + c + ',' + ap + 'L' + (c + 34) + ',' + top, { w: 5, s: inkc }); if (p.k) h += broke ? cableSeg(c, hy, c - 3, hy + 11, p.k) + cableSeg(c, ap, c + 16, ap - 8, p.k) : cableSeg(c, hy, c, ap + 4, p.k); else h += K.circ(c, hy - 2, 17, { w: 4, s: P.hi, dash: '7 6' }); h += K.rect(c - 48, top, 96, 62, { f: P.wood, w: 5 }) + K.shadeR(c + 20, top + 2, 26, 58, 2) + K.rect(c - 41, top + 12, 82, 36, { f: P.paper, w: 3.5, r: 3 }) + K.text('50 kg', c, top + 40, { size: 28 }); if (p.k) h += K.circ(x + 34, 274, 20, { f: P.ink, w: 3, s: P.paper }) + K.text(p.k, x + 34, 285, { size: 30, font: 'sign', weight: 400, f: P.hi }); n.html(h); },
    set: function (k) { p.k = k; up = 0; broke = 0; p.draw(); }, up: function () { broke = 0; up = 20; p.draw(); },
    lift: function () { up = 0; broke = 0; p.draw(); var ok = CAB[p.k].n >= N; if (ok) return s.tween(700, function (k) { up = 20 * k; p.draw(); }, 'io').then(function () { return s.wait(600); }); /* the crate never leaves the cushion: the cable breaks first */ return s.tween(600, function (k) { n.set({ x: k < 1 ? Math.sin(k * 50) * 2.5 * k : 0 }); }, 'lin').then(function () { n.set({ x: 0 }); broke = 1; p.draw(); s.sfx.zap(); s.burst(c, 300, 'Snap!'); return s.wait(750); }); } }; p.draw(); return p; }

/* the film: a Moon base kitchen, x 300-980, y 74-530 */
function flour(open, half) { return K.path('M-42,0L-46,90L46,90L42,0Z', { f: P.white, w: 5 }) + K.shade('M16,0L42,0L46,90L18,90Z', 1) + (open ? K.path('M-42,0l10,-10l12,10l10,-10l12,10l12,-10l10,10l8,-8l10,8', { f: P.white, w: 4 }) : K.path('M-42,2L-46,-14L46,-14L42,2Z', { f: P.accent, w: 5 })) + K.text('1 kg', 0, 44, { size: 31, cls: half ? 'deco' : '' }) + K.text('FLOUR', 0, 74, { size: 22, cls: 'deco', f: P.accent, font: 'sign', weight: 400 }); }
function film(s) {
  var X = 700, Z = 146, KGP = 156, rd = .16; /* pointer: Z + kg * KGP */
  var back = K.rect(300, 74, 680, 456, { f: '#c3ccdd', w: 0 }) + [300, 436, 572, 708, 844].map(function (x) { return K.line(x, 74, x, 530, { w: 3, o: .25 }); }).join('') + K.circ(400, 190, 74, { f: P.metal2, pr: 1 }) + '<clipPath id="mwin"><circle cx="400" cy="190" r="58"/></clipPath><g clip-path="url(#mwin)">' + land('moon', 330, 120, 140, 140, 212, .5) + '</g>' + K.circ(400, 190, 58, { w: 6 }) + K.rect(300, 74, 680, 18, { f: P.metal2, w: 5 }) + K.shelf(500, 196, 110, K.jar(530, 196, .5, { c: P.accent2 }) + K.jar(580, 196, .5, { c: P.rose }));
  var n = s.add(K.rect(284, 58, 712, 488, { f: P.accent2, pr: 1, r: 14 }) + clipBox(300, 74, 680, 456, back + '<g class="who"></g><g class="front">' + K.rect(290, 474, 700, 90, { f: P.accent, w: 6 }) + K.rect(290, 466, 700, 20, { f: P.paper, w: 5 }) + '</g><g class="cake"></g><g class="bowl"></g><g class="sc"></g><g class="ex"></g>') + K.rect(300, 74, 680, 456, { w: 6 }), 'fx'); n.pivot(640, 298);
  var b = s.actor('Baker', { x: 560, y: 620, sc: .92, mood: 'worried', look: { h: 'adult', skin: 1, hair: 'curls', hc: '#7a3f24', top: 'apron', tc: P.green, ac: P.white, legs: '#33406a', boots: '#3a2424', voice: 1.1 } }); addHead(b, K.path('M-38,-38C-70,-66 -44,-104 -18,-92C-8,-116 30,-112 30,-92C62,-98 66,-58 42,-38Z', { f: P.white, w: 5 }) + K.rect(-40, -50, 84, 20, { f: P.white, w: 5, r: 4 })); n.q('.who').appendChild(b.el);
  function bowl(y) { return K.g(K.path('M-62,-44L62,-44C58,-10 40,0 0,0C-40,0 -58,-10 -62,-44Z', { f: P.blue, pr: 1 }) + K.path('M-54,-28L54,-28', { s: P.paper, w: 5 }), { x: 420, y: 468 }); }
  function cake(k) { n.q('.cake').innerHTML = k <= 0 ? '' : K.g(K.path('M-52,-36C-66,-70 -60,-110 -30,-118C-10,-130 20,-128 36,-116C64,-106 66,-70 52,-36Z', { f: '#d99a55' }) + K.path('M-48,-84C-58,-112 -20,-136 4,-130C40,-130 62,-104 50,-82C40,-70 34,-92 22,-82C12,-70 4,-90 -8,-80C-20,-70 -28,-92 -36,-82C-42,-76 -46,-78 -48,-84Z', { f: P.rose }) + K.circ(0, -134, 9, { f: P.accent }), { x: 420, y: 434 + 36 * k, sc: k }); }
  function bagAt() { return Z + rd * KGP + 184; }
  function scale(o) { o = o || {}; var py = Z + rd * KGP, sp = 'M' + X + ',98L' + X + ',108', t = '', i, m; for (i = 0; i <= 20; i++) sp += 'L' + (X + (i % 2 ? 13 : -13)) + ',' + (108 + (py - 120) * (i + .5) / 21).toFixed(1); sp += 'L' + X + ',' + (py - 10); for (i = 0; i <= 20; i++) { m = i / 20; var big = i % 4 === 0; t += K.line(X + 28, Z + m * KGP, X + (big ? 48 : i % 2 ? 36 : 42), Z + m * KGP, { w: big ? 4 : 2.5 }); if (big) t += K.text(m === 0 ? '0' : m === 1 ? '1.0' : m.toFixed(1), X + 54, Z + m * KGP + 9, { size: 26, a: 'l' }); }
    n.q('.sc').innerHTML = K.path('M' + (X + 30) + ',92L' + (X + 30) + ',102', { w: 9 }) + K.rect(X - 28, 98, 126, 224, { f: P.white, pr: 1, r: 8 }) + K.text('kg', X + 68, 126, { size: 28 }) + K.rect(X - 18, 100, 36, 220, { f: '#dfe4ee', w: 3 }) + t + K.path(sp, { w: 4.5, s: '#4a4f66' }) + K.path('M' + (X - 14) + ',' + (py - 6) + 'L' + (X + 14) + ',' + (py - 6) + 'L' + (X + 28) + ',' + py + 'L' + (X + 14) + ',' + (py + 6) + 'L' + (X - 14) + ',' + (py + 6) + 'Z', { f: P.accent, w: 3 }) + K.line(X, py + 6, X, py + 176, { w: 7 }) + K.path('M' + X + ',' + (py + 174) + 'c12,0 12,16 0,16c-6,0 -8,-4 -8,-8', { w: 5 }) + (o.ghost ? K.path('M' + (X - 14) + ',' + (Z + KGP - 6) + 'L' + (X + 14) + ',' + (Z + KGP - 6) + 'L' + (X + 28) + ',' + (Z + KGP) + 'L' + (X + 14) + ',' + (Z + KGP + 6) + 'L' + (X - 14) + ',' + (Z + KGP + 6) + 'Z', { w: 4, s: P.accent, dash: '6 5' }) : '') + (o.bag === false ? '' : K.path('M' + X + ',' + (bagAt() - 4) + 'l-22,18M' + X + ',' + (bagAt() - 4) + 'l22,18', { w: 4 }) + K.g(flour(0), { x: X, y: bagAt() + 16, sc: .8 })) + K.path('M' + (X + 98) + ',132C' + (X + 120) + ',118 ' + (X + 130) + ',128 ' + (X + 140) + ',138', { w: 4 }) + K.tag('Made for\nEarth', X + 198, 158, { size: 30, bg: P.hi }); }
  function ex(h) { n.q('.ex').innerHTML = h || ''; } function rest() { rd = .16; scale(); cake(0); ex(); n.q('.bowl').innerHTML = bowl(); b.mood('worried'); b.x = 560; b.dir = 1; b.at(662, 406, 'f', 1); b.look(X, 200); }
  rest(); function bounce(from) { return s.tween(600, function (k) { rd = .16 + (from - .16) * Math.cos(k * 22) * Math.pow(1 - k, 2); scale(); }, 'lin').then(function () { rd = .16; scale(); }); }
  return { node: n, baker: b, play: function (i, shown) { rest();
    if (i === 2) { var pour = function () { rd = 0; scale({ bag: false }); b.mood('happy'); b.dir = -1; b.x = 560; b.at(492, 384, 'f', shown ? 1 : 200); ex(K.g(K.g(flour(1), { x: 450, y: 346, rot: -118, sc: .78 }) + K.path('M432,338C422,362 428,386 422,404L446,404C450,388 448,376 454,364Z', { f: P.white, w: 4 }) + K.path('M368,402C384,386 456,386 472,402Z', { f: P.white, w: 4 }), { y: 22 })); }; if (shown) { pour(); return; } b.mood('happy'); return s.wait(350).then(function () { s.sfx.pour(); pour(); return s.wait(1100); }); }
    if (i === 1) { scale({ ghost: 1 }); return s.wait(750).then(function () { b.at(690, 426, 'f', 150); return s.tween(300, function (k) { rd = .16 + .14 * k; scale(); }, 'io'); }).then(function () { b.pose('rest'); b.mood('think'); s.sfx.buzz(); return bounce(.3); }).then(function () { b.mood('shock'); return s.wait(50); }); }
    ex(K.g(K.path('M-92,10C-112,-50 -50,-92 0,-80C60,-96 112,-46 92,8C100,64 30,82 0,72C-50,86 -100,62 -92,10Z', { f: P.white, w: 5, dash: '12 9' }) + K.g(K.path('M-42,0L-46,90L46,90L42,0Z', { w: 5, dash: '10 8' }) + K.path('M-45,66L45,66L46,90L-46,90Z', { f: P.sand, w: 4 }), { y: -46 }), { x: 560, y: 210 })); return s.wait(750).then(function () { ex(); b.dir = -1; b.at(470, 400, 'f', 200); s.sfx.pour(); return s.tween(550, function (k) { cake(.5 + 1.75 * k); }, 'back'); }).then(function () { b.mood('shock'); b.pose('up'); s.sfx.boom(); return s.wait(350); }); } }; }

/* =================================================================== chapter 2 pieces */
var MON = ['January', 'April', 'July', 'October'], STOP = [22.5, 112.5, 202.5, 292.5], DIST = [147, 150, 152, 149];
/* all stops are turned so that 21 December is at 0 degrees: the stick always leans towards 0, which is to the right */
var TILT = 23.5, AX = [Math.sin(TILT * RAD), 0, Math.cos(TILT * RAD)];
var LAND = [
 [-168,66,-156,71,-128,70,-110,68,-95,69,-82,68,-82,64,-94,61,-92,57,-82,55,-79,51,-77,57,-78,62,-70,60,-64,59,-56,52,-65,49,-61,46,-66,44,-70,42,-74,40,-76,35,-81,31,-80,26,-83,29,-90,30,-97,27,-97,21,-91,18,-87,21,-88,16,-83,14,-83,9,-79,8,-86,11,-94,16,-105,20,-113,31,-117,33,-123,38,-124,47,-131,55,-140,60,-150,60,-162,55,-158,59,-165,62],
 [-79,8,-72,12,-62,10,-52,5,-50,0,-44,-2,-35,-6,-37,-12,-40,-20,-48,-27,-53,-34,-58,-34,-57,-37,-62,-39,-65,-43,-68,-50,-68,-55,-73,-52,-74,-42,-71,-30,-70,-18,-76,-14,-81,-5,-80,1,-77,4],
 [-73,78,-60,82,-30,83,-18,80,-22,71,-32,68,-42,60,-50,62,-54,69,-58,75],
 [-17,15,-16,22,-10,30,-6,35.5,10,37,11,33.5,20,31,25,32,33,31,37,21,43,12,51,12,46,3,40,-3,40,-12,35,-20,32,-27,28,-33,20,-35,18,-33,14,-22,12,-15,13,-8,9,0,9,4,4,6,-8,4.5,-13,8],
 [-9,37,-9,43,-1.5,43.5,-2,47.5,-4.5,48.5,2,51,8,54,8.5,57,10.5,57.5,10,54.5,14,54,20,55,22,57.5,24,59,30,60,23,60,21.5,61,22,63,25,65,22,65.8,17.5,61,18.5,60,16,56.5,13,55.5,11,59,7,58,5,60,6,62.5,13,66,20,70,28,71,41,67,36,66,40,65,44,68,55,68.5,68,69,73,72,80,73,100,77.5,113,74,130,71.5,140,72.5,160,70,179,68.5,179,65,170,60,163,59,157,51,155,57,160,61.5,150,59.5,140,54,140,48,132,43,128,40,129,35.5,126,35,125,39.5,121,39,118,39,122,37,120,34,122,30,118,24.5,110,21,106,19,109,13,105,9,100,13,103,2,101,3,98,9,98,16,94,17,91,22.5,87,21.5,80,15,80,11,77.5,8,73,17,72,21,67,25,57,26,50,30,48,30,51,25,56,26,60,22.5,55,17,45,13,43,13,39,21,35,28,34,31.5,36,36.5,30,36.5,27,37.5,26.5,40,29,41,35,42,41,41.5,38,45,39,47,35,46,31,46.5,28,43,27,41,23,40,24,38,22.5,36.5,20,40,19.500,42,13.5,45.5,12.5,44,18.5,40,16,38,15.5,40,10,44,3.5,43.5,3,42,0,39.5,-2,37,-5.5,36],
 [-5.5,50,1.4,51.2,1.6,52.6,-1,54.5,-2,56,-2,57.5,-4,58.6,-6,57,-5,55,-3,54,-4.6,53,-4,51.6], [-10,52,-6,52,-6,54.5,-8,55,-10,54], [-24,65.5,-22,64,-14,65,-16,66.5],
 [131,33,136,34,140,35.5,142,40,145,43.5,141.5,45.5,140,41,137,37,131,34.5], [114,-22,114,-34,118,-35,124,-33,131,-31.5,136,-35,140,-38,146,-39,150,-37.5,153,-31,153,-26,146,-19,142,-11,140,-17.5,136,-15,136,-12,130,-12,126,-14,122,-18],
 [145,-41,148,-41,147,-43.5], [173,-35,178,-38,175,-41.5,171,-44,168,-46.5,167,-45,172,-41,174,-39], [109,1,117,6,119,5,117,-1,115,-4,110,-3], [95,5.5,104,-2,105,-6,102,-4], [105,-6,115,-8,106,-7.500], [131,-1,141,-2.5,150,-10,143,-9,138,-8,133,-4], [49,-12,50,-16,47,-25,44,-23,44,-16], [120,18,122,18,124,12,126,7,123,8,121,14]
], ANT = [-180,-78,-150,-76,-100,-73,-75,-72,-62,-64,-60,-74,-30,-78,0,-70,40,-68,90,-66,140,-66,170,-72], DENSE;
function dense() { if (DENSE) return DENSE; DENSE = LAND.concat([ANT]).map(function (f) { var o = [], n = f.length / 2; for (var i = 0; i < n; i++) { var a = [f[i * 2], f[i * 2 + 1]], j = (i + 1) % n, b = [f[j * 2], f[j * 2 + 1]], dx = b[0] - a[0]; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; var k = Math.max(1, Math.ceil(Math.hypot(dx, b[1] - a[1]) / 7)); for (var q = 0; q < k; q++) o.push([a[0] + dx * q / k, a[1] + (b[1] - a[1]) * q / k]); } return o; }); return DENSE; }
var DOT = { L: { lat: 51.5, lon: 0, c: '#e2452f' }, M: { lat: -37.8, lon: 145, c: '#ffdf78' } };
function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
/* A true globe seen from far away. World axes: x right, y away from us, z up. o: e = how high we look from (degrees), yaw = walk round it, n = axis, lon = the longitude that faces us, sun = direction of the lamp, dots, eq, stickL, ghost */
function globe(cx, cy, R, o) {
  var n = o.n || AX, e = (o.e || 0) * RAD, y = (o.yaw || 0) * RAD, rt = [Math.cos(y), Math.sin(y), 0], vw = [Math.sin(y) * Math.cos(e), -Math.cos(y) * Math.cos(e), Math.sin(e)], up = cross(vw, rt), face = o.face || [0, -1, 0];
  var m = norm([face[0] - n[0] * dot(face, n), face[1] - n[1] * dot(face, n), face[2] - n[2] * dot(face, n)]), w = cross(n, m), L0 = o.lon || 0;
  function pr(v) { return [dot(v, rt), -dot(v, up), dot(v, vw)]; } function at(lat, lon) { var a = lat * RAD, b = (lon - L0) * RAD, c = Math.cos(a), p = c * Math.cos(b), q = c * Math.sin(b), z = Math.sin(a); return [m[0] * p + w[0] * q + n[0] * z, m[1] * p + w[1] * q + n[1] * z, m[2] * p + w[2] * q + n[2] * z]; }
  var N = pr(n), sl = o.stickL || 1.45, sw = Math.max(5, R * .07), st = function (sg) { return K.line(cx + N[0] * R * sg * .9, cy + N[1] * R * sg * .9, cx + N[0] * R * sg * sl, cy + N[1] * R * sg * sl, { w: sw + 6, s: P.ink }) + K.line(cx + N[0] * R * sg * .9, cy + N[1] * R * sg * .9, cx + N[0] * R * sg * sl, cy + N[1] * R * sg * sl, { w: sw, s: P.accent2 }); };
  if (o.ghost) return { svg: K.circ(cx, cy, R, { f: '#2a3a63', s: '#b9bfe0', w: 4, dash: '8 8' }) + K.line(cx - N[0] * R * sl, cy - N[1] * R * sl, cx + N[0] * R * sl, cy + N[1] * R * sl, { w: sw + 6 }) + K.line(cx - N[0] * R * sl, cy - N[1] * R * sl, cx + N[0] * R * sl, cy + N[1] * R * sl, { w: sw, s: P.accent2 }), N: N };
  var s = st(N[2] > 0 ? -1 : 1) + K.circ(cx, cy, R, { f: '#5aa9d4', w: 0 }), d = '';
  dense().forEach(function (f) { var vis = false, p = f.map(function (q) { var v = pr(at(q[1], q[0])); if (v[2] > 0) vis = true; else { var l = Math.hypot(v[0], v[1]) || 1; v = [v[0] / l, v[1] / l]; } return (cx + v[0] * R).toFixed(1) + ',' + (cy + v[1] * R).toFixed(1); }); if (vis) d += 'M' + p.join('L') + 'Z'; });
  s += K.path(d, { f: '#7fb35e', w: Math.max(1.5, R * .016), s: '#1f4a3a' });
  if (o.eq) { var q = '', on = false; for (var i = 0; i <= 120; i++) { var v = pr(at(0, L0 + i * 3)); if (v[2] > 0) { q += (on ? 'L' : 'M') + (cx + v[0] * R).toFixed(1) + ',' + (cy + v[1] * R).toFixed(1); on = true; } else on = false; } s += K.path(q, { w: Math.max(3, R * .034), s: P.accent, cap: 'butt' }); }
  if (o.sun) s += night(cx, cy, R, pr(norm(o.sun)));
  s += K.circ(cx, cy, R, { w: R > 70 ? 6 : 5 }); var D = (o.dots || []).map(function (t) { var v = pr(at(t.lat, t.lon)); return [cx + v[0] * R, cy + v[1] * R, v[2], t]; }); D.forEach(function (t) { if (t[2] > 0) { var z = Math.max(6.5, R * .065); s += K.rect(t[0] - z, t[1] - z, z * 2, z * 2, { f: t[3].c, w: R > 70 ? 4 : 3.5, r: 2 }); } });
  s += st(N[2] > 0 ? 1 : -1); return { svg: s, N: N, dots: D, pr: pr, at: at, m: m, w: w, n: n }; }
/* the half of the ball that faces away from the lamp. q = lamp direction on the screen */
function night(cx, cy, R, q) { var l = Math.hypot(q[0], q[1]); if (l < .02) return q[2] > 0 ? '' : K.circ(cx, cy, R, { f: '#14142e', w: 0, o: .7 }); var ux = q[0] / l, uy = q[1] / l, px = -uy, py = ux, d = '', i, t; for (i = -18; i <= 18; i++) { t = i * 5 * RAD; d += (i === -18 ? 'M' : 'L') + (cx + R * (-ux * Math.cos(t) + px * Math.sin(t))).toFixed(1) + ',' + (cy + R * (-uy * Math.cos(t) + py * Math.sin(t))).toFixed(1); } for (i = 18; i >= -18; i--) { t = i * 5 * RAD; d += 'L' + (cx + R * (-q[2] * ux * Math.cos(t) + px * Math.sin(t))).toFixed(1) + ',' + (cy + R * (-q[2] * uy * Math.cos(t) + py * Math.sin(t))).toFixed(1); } return '<path d="' + d + 'Z" fill="#14142e" opacity=".72"/>'; }
function lampSun(x, y, r) { var s = '', i; for (i = 0; i < 12; i++) { var a = i * 30 * RAD; s += K.line(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9), x + Math.cos(a) * (r + 21), y + Math.sin(a) * (r + 21), { s: P.hi, w: 6 }); } return s + K.circ(x, y, r, { f: P.hi, w: 5 }); }

/* the dock */
function dock(s, o) { o = o || {}; var sh = K.g('<g class="bob">' + K.g(K.wheel(0, 0, 92, { still: true }), { x: 170, y: 300 }) + K.tent(330, 418, 120, 130, { door: false }) + K.g(K.path('M-22,0L-22,-70Q0,-120 22,-70L22,0Z', { f: P.accent, pr: 1 }) + K.circ(0, -58, 11, { f: P.glass, w: 4 }) + K.path('M-22,-20L-42,4L-22,0M22,-20L42,4L22,0', { f: P.accent2, w: 5 }), { x: 438, y: 418 }) + K.rect(-20, 300, 90, 120, { f: P.paper, pr: 1 }) + [316, 356].map(function (y) { return K.rect(0, y, 50, 24, { f: P.hi, w: 4 }); }).join('') + K.path('M0,300L6,232L44,232L50,300Z', { f: P.accent, pr: 1 }) + K.path('M4,250L46,250', { s: P.paper, w: 9 }) + K.path('M-60,416L566,416C560,480 540,530 516,566L-60,566Z', { f: P.blue, pr: 1 }) + K.path('M-60,440L560,440', { s: P.paper, w: 8 }) + K.shade('M420,416L566,416C560,480 540,530 516,566L400,566Z', 2) + [60, 150, 240, 330, 420].map(function (x) { return K.circ(x, 486, 13, { f: P.hi, w: 4 }); }).join('') + '</g>', {});
  s.bg('dock', L.sky('night', { mx: 1130 }) + K.sea(430, 572) + sh + K.planks(566, 200, { f: '#7a5a52' }) + K.rect(-40, 562, 1360, 14, { f: P.wood, w: 5 }) + K.path('M552,420L724,566', { w: 22 }) + K.path('M552,420L724,566', { w: 13, s: P.wood }) + domeTent(872, 572, 122, 196, { night: 1 }) + K.path('M838,572L838,512C838,486 906,486 906,512L906,572Z', { f: P.hi, w: 5 }) + K.rect(790, 428, 164, 36, { f: P.ink, r: 4 }) + sign('THE STAR TENT', 872, 446, 146, 26) + [1010, 1200].map(function (x) { return K.path('M' + (x - 14) + ',566L' + (x - 10) + ',532L' + (x + 10) + ',532L' + (x + 14) + ',566Z', { f: P.ink, w: 4 }); }).join('') + K.barrel(1100, 600, .7) + K.crate(1180, 610, .9));
  if (o.poster !== false) s.add(K.path('M312,90L312,64L540,64L540,90', { w: 5 }) + K.rect(296, 86, 264, 152, { f: P.paper, pr: 1, r: 4 }) + K.rect(306, 96, 244, 132, { w: 3.5 }) + sign('MELBOURNE,', 428, 122, 226, 36, P.accent) + sign('AUSTRALIA', 428, 158, 226, 36, P.accent) + K.text('WE OPEN IN JULY', 428, 208, { size: 27 }));
  if (o.beads) { var q = K.rect(578, 86, 408, 152, { f: '#33295a', pr: 1, r: 6 }); [['Melbourne in July', 10, 118, 142], ['London in July', 16, 190, 214]].forEach(function (r) { q += K.text(r[0], 592, r[2], { size: 27, a: 'l', f: P.paper }) + K.line(588, r[3], 976, r[3], { s: P.paper, w: 3 }); for (var i = 0; i < 24; i++) q += K.circ(594 + i * 16.4, r[3], 7.4, { f: i < r[1] ? P.hi : '#14142e', s: i < r[1] ? P.ink : P.paper, w: 2.5 }); }); s.add(q); } }
function trunk(x, y, k, sc, tx) { var c = k === 'hats' ? P.accent : P.green, stuff = k === 'hats' ? K.g(sunhat(.62), { x: -62, y: -96, rot: -16 }) + K.g(sunhat(.62), { x: 64, y: -94, rot: 14 }) + K.g(sunhat(.6), { x: 30, y: -104, rot: -6 }) + K.g(sunhat(.6), { x: -22, y: -102, rot: 8 }) : K.path('M-88,-80C-92,-112 -56,-116 -48,-100C-40,-122 -4,-120 2,-102C12,-124 50,-118 50,-100C66,-114 94,-106 88,-80Z', { f: P.blue, w: 5 }) + K.path('M-60,-80C-58,-104 -28,-108 -18,-80Z', { f: P.rose, w: 5 }) + K.path('M16,-80C20,-106 56,-106 60,-80Z', { f: P.accent2, w: 5 }) + K.path('M60,-84C84,-88 92,-66 84,-44L102,-42C112,-72 100,-98 66,-98Z', { f: P.paper, w: 5 }) + K.path('M86,-52l16,2', { w: 4, s: P.accent });
  return K.g(stuff + K.rect(-96, -84, 192, 84, { f: c, pr: 1, r: 6 }) + K.shadeR(30, -82, 64, 80, 2) + K.path('M-56,-84L-56,0M56,-84L56,0', { w: 15 }) + K.path('M-56,-84L-56,0M56,-84L56,0', { w: 7, s: P.sand }) + K.rect(-15, -74, 30, 26, { f: P.hi, w: 4, r: 3 }) + K.tag(k === 'hats' ? 'HATS' : 'COATS', tx || 0, -24, { size: 27 }), { x: x, y: y, sc: sc || 1 }); }
function horn(s) { s.sfx.whistle(); for (var i = 0; i < 6; i++) (function (i) { s.wait(i * 110).then(function () { var n = s.add(K.circ(0, 0, 16, { f: P.paper, w: 4 }), 'mid'); s.tween(900, function (k) { n.set({ x: 26 + k * 40 + i * 6, y: 226 - k * 110, sc: .6 + k, op: 1 - k }); }, 'out').then(function () { n.del(); }); }); })(i); }

/* ring from above: every distance is drawn at 1 unit for each million km */
function TOP(i) { var a = STOP[i] * RAD; return [640 + Math.cos(a) * DIST[i], 322 - Math.sin(a) * DIST[i]]; }
function topRing() { var d = '', i, a, r; for (i = 0; i < 72; i++) { a = i * 5; r = 149.6 * (1 - .0167 * .0167) / (1 + .0167 * Math.cos((a - 12) * RAD)); d += (i ? 'L' : 'M') + (640 + Math.cos(a * RAD) * r).toFixed(1) + ',' + (322 - Math.sin(a * RAD) * r).toFixed(1); } d += 'Z';
  var lab = [[878, 326], [584, 95], [394, 322], [704, 520]], s = K.path(d, { w: 20, s: P.ink }) + K.path(d, { w: 11, s: '#8f95c8' }) + K.pool(640, 322, 46, P.hi, .25) + lampSun(640, 322, 26) + K.text('not to scale', 640, 412, { size: 27, f: P.paper });
  for (i = 0; i < 4; i++) { var q = TOP(i); s += K.circ(q[0], q[1], 19, { f: P.paper, w: 5 }) + K.circ(q[0], q[1], 7, { f: P.ink, w: 0 }) + K.tag(MON[i] + '\n' + DIST[i] + ' million km', lab[i][0], lab[i][1], { size: 27 }); }
  return s + K.tag('distance from\nthe Sun, middle\nof the month', 862, 128, { size: 27, bg: P.hi }); }
function flag() { return K.line(0, 0, 0, -52, { w: 11 }) + K.line(0, 0, 0, -52, { w: 4, s: P.wood }) + K.path('M2,-53L132,-53L120,-34L132,-15L2,-15Z', { f: P.accent, w: 5 }) + sign('SUMMER', 61, -34, 104, 27, P.paper); }

/* the globe close up */
function globeStand(x, y, R) { return K.ell(x, y + R + 116, 104, 20, { f: P.wood2, pr: 1 }) + K.path('M' + (x - 9) + ',' + (y + R + 30) + 'L' + (x - 14) + ',' + (y + R + 112) + 'L' + (x + 14) + ',' + (y + R + 112) + 'L' + (x + 9) + ',' + (y + R + 30) + 'Z', { f: P.wood, pr: 1 }) + (function () { var r = R + 32, a = 90 + 24, p = function (t, q) { return [x + Math.cos(t * RAD) * q, y + Math.sin(t * RAD) * q]; }, s = [], i; for (i = a + 14; i >= -76; i -= 5) s.push(p(i, r)); return K.pline(s, { w: 17 }) + K.pline(s, { w: 9, s: P.wood }); })(); }
function spinArrow(x, y, R) { var n = [Math.sin(24 * RAD), -Math.cos(24 * RAD)], c = [x + n[0] * (R + 30), y + n[1] * (R + 30)]; return K.g(K.path('M-34,-7C-44,8 -14,17 8,15', { w: 11 }) + K.path('M-34,-7C-44,8 -14,17 8,15', { w: 5, s: P.hi }) + K.path('M4,2L32,10L8,28Z', { f: P.hi, w: 4 }), { x: c[0], y: c[1], rot: 24 }); }
function progress(x, y, r, k) { var d = ''; for (var i = 0; i <= 60 * k; i++) { var a = (-90 + i * 6) * RAD; d += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(1) + ',' + (y + Math.sin(a) * r).toFixed(1); } return K.path(d, { s: P.hi, w: 8, o: .9 }); }
function photo() { var ice = function (x, y, w) { var d = 'M' + x + ',' + y, n = Math.round(w / 12); for (var i = 0; i < n; i++) d += 'l6,' + (12 + (i * 7) % 15) + 'l6,' + -(12 + (i * 7) % 15); return K.path(d + 'Z', { f: '#e8f8ff', w: 2.5 }); }, man = function (x, c, sk) { return K.g(K.circ(0, -46, 17, { f: K.SKIN[K.folk(162 + sk)[0]], w: 3.5 }) + K.path('M-18,-50C-18,-76 18,-76 18,-50Z', { f: c, w: 3.5 }) + K.circ(0, -72, 6, { f: P.paper, w: 3 }) + K.path('M-5,-46l0,2M7,-46l0,2M-4,-38q5,-4 10,0', { w: 3 }) + K.path('M-20,16C-24,-22 -14,-28 0,-28C14,-28 24,-22 20,16Z', { f: c, w: 3.5 }) + K.path('M-18,-26C-8,-18 8,-18 18,-26', { w: 7, s: P.paper }) + K.circ(-25, -2, 12, { f: P.accent, w: 3.5 }) + K.circ(25, -2, 12, { f: P.accent, w: 3.5 }), { x: x, y: 282 }); };
  return K.g(K.rect(300, 92, 262, 262, { f: P.white, pr: 1 }) + clipBox(314, 106, 234, 196, K.rect(314, 106, 234, 196, { f: '#b9cfe0', w: 0 }) + K.g(K.wheel(0, 0, 52, { still: true }), { x: 372, y: 176 }) + ice(326, 226, 92) + K.tent(486, 262, 130, 130, { door: false }) + ice(424, 200, 122) + K.path('M306,262Q430,246 560,262L560,310L306,310Z', { f: '#f4fbff', w: 4 }) + [[330, 130], [420, 140], [455, 120], [350, 210], [530, 130], [440, 220], [520, 226], [400, 120]].map(function (q) { return K.circ(q[0], q[1], 4, { f: '#fff', w: 0 }); }).join('') + man(360, P.blue, 1) + man(430, P.violet, 2) + man(500, P.green, 0)) + K.rect(314, 106, 234, 196, { w: 4 }) + K.text('UK, January', 431, 338, { size: 30 }), { rot: 0 }); }

/* the ring seen at a slant: centre, half width, half height */
var EL = 28, RC = [640, 296, 232, 232 * Math.sin(EL * RAD)];
function PT(a) { return [RC[0] + Math.cos(a * RAD) * RC[2], RC[1] - Math.sin(a * RAD) * RC[3]]; }
var LIGHT = { M: [96, 68, 51, 87], L: [30, 75, 87, 50] };
function ring(s, at) {
  s.bg('dome', L.dome({ stars: 46 })); var R0 = 50, lon = 104, R = { a: STOP[at], at: at, ln: 0 }, NL = [];
  var base = s.add(K.ell(RC[0], RC[1] + 8, RC[2], RC[3], { w: 22, s: P.ink }) + K.ell(RC[0], RC[1] + 8, RC[2], RC[3], { w: 12, s: '#8f95c8' }) + K.path('M632,322L622,400L658,400L648,322Z', { f: P.metal2 }) + K.ell(640, 402, 36, 9, { f: P.metal, w: 4 }) + K.pool(640, 296, 44, P.hi, .22) + lampSun(640, 296, 27)), gh = s.add(''), gl = s.add(''), LB = s.add([[792, 184, 'c'], [484, 200, 'r'], [426, 428, 'c'], [794, 424, 'l']].map(function (q, i) { return K.text(MON[i], q[0], q[1], { size: 28, a: q[2], f: P.paper }); }).join('')), star = s.add(starCut(968, 142)), bd = s.add(''); NL = [base, gh, gl, LB, star, bd]; R.star = star; star.pivot(968, 142);
  function ax() { var t = (TILT + R.ln) * RAD; return [Math.sin(t), 0, Math.cos(t)]; }
  function draw() { var p = PT(R.a), a = R.a * RAD; gl.html(globe(p[0], p[1], R0, { e: EL, lon: lon, n: ax(), sun: [-Math.cos(a), -Math.sin(a), 0], dots: [DOT.L, DOT.M], stickL: 1.5, eq: 1 }).svg); gh.html(STOP.map(function (b) { var d = Math.abs(((R.a - b) % 360 + 540) % 360 - 180); if (d < 30) return ''; var q = PT(b); return globe(q[0], q[1], R0, { e: EL, ghost: 1, stickL: 1.5 }).svg; }).join('')); }
  R.xy = function () { return PT(R.a); }; R.top = function () { var n = ax(), p = PT(R.a), l = R0 * 1.5; return [p[0] + n[0] * l, p[1] - n[2] * Math.cos(EL * RAD) * l]; };
  R.set = function (a) { R.a = a; R.at = null; draw(); }; R.lean = function (d) { R.ln = d; draw(); };
  R.go = function (i, ms, fwd) { var a = R.a, b = STOP[i], d = fwd ? ((b - a) % 360 + 360) % 360 : ((b - a) % 360 + 540) % 360 - 180, tk = R.tk = {}; R.at = i; return s.tween(ms, function (k) { if (R.tk !== tk) return; R.a = a + d * k; draw(); }, 'io').then(function () { if (R.tk === tk) { R.a = STOP[i]; draw(); s.sfx.drop(); } }); };
  R.halt = function (i) { R.tk = null; R.a = STOP[i]; R.at = i; draw(); };
  R.spin = function (n, ms) { var tk = R.sk = {}, a = 104; R.busy = true; return s.tween(ms, function (k) { if (R.sk !== tk) return; lon = a - 360 * n * k; draw(); }, 'io').then(function () { if (R.sk !== tk) return; lon = a; draw(); R.busy = false; }); };
  R.board = function (on, i) { bd.html(!on ? '' : [['London', 'L', 396], ['Melbourne', 'M', 624]].map(function (q) { var v = i == null ? null : LIGHT[q[1]][i], x = q[2], w = q[1] === 'L' ? 218 : 264; return K.rect(x, 482, w, 58, { f: P.metal, pr: 1, r: 8 }) + K.rect(x + 12, 501, 20, 20, { f: DOT[q[1]].c, w: 4, r: 2 }) + K.text(q[0], x + 42, 521, { size: 28, a: 'l' }) + K.rect(x + w - 68, 489, 58, 44, { f: v == null ? '#2b2b45' : v > 60 ? P.hi : '#8a7a4a', w: 4, r: 4 }) + (v == null ? '' : K.text(v, x + w - 39, 522, { size: 32, font: 'num' })); }).join('') + (i == null ? '' : K.text('100 = Sun straight overhead', 640, 572, { size: 27, f: P.paper }))); };
  R.hideAll = function () { NL.forEach(function (n) { n.hide(); }); R.ld && R.ld.hide(); }; R.ladder = function (ghost) { R.ld = s.add(ghost ? '' : steps(972, 566, 194)); };
  draw(); return R; }
function starCut(x, y) { var d = ''; for (var i = 0; i < 10; i++) { var a = (-90 + i * 36) * RAD, r = i % 2 ? 16 : 38; d += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(1) + ',' + (y + Math.sin(a) * r).toFixed(1); } return K.path(d + 'Z', { f: P.hi, pr: 1 }) + K.g(K.rect(-20, -7, 40, 14, { f: P.paper, w: 3, o: .9 }), { x: x, y: y - 34, rot: -12 }); }

/* July at midday: two flat side pictures. k 0..1 draws the beam and its patch */
function julyTop(far) { var s = K.rect(296, 76, 688, 232, { f: '#1f2b55', w: 6 }) + K.text('July', 316, 112, { size: 30, a: 'l', f: P.paper }) + K.text('not to scale', 968, 292, { size: 27, a: 'r', f: P.paper }), a = STOP[2] * RAD, g = globe(450, 196, 72, { e: 4, lon: 72, sun: [1, 0, 0], eq: 1, stickL: 1.38 }); s += lampSun(880, 190, 32) + g.svg; if (far) { s += K.line(842, 182, 506, 138, { s: P.hi, w: 5, dash: '12 9' }) + K.rect(494, 127, 18, 18, { f: DOT.L.c, w: 4, r: 2 }) + K.line(842, 200, 352, 262, { s: P.accent, w: 5, dash: '12 9' }) + K.g(K.rect(-9, -9, 18, 18, { f: DOT.M.c, w: 4, r: 2 }), { x: 342, y: 262 }) + K.tag('much further?', 620, 252, { size: 27 }); } else for (var i = 0; i < 4; i++) s += K.arrow(824, 148 + i * 32, 560 + [14, 0, 0, 12][i], 148 + i * 32, { c: P.hi, w: 6, lw: 2.5 }); return s; }
function distanceBar() { return K.rect(296, 76, 688, 232, { f: '#1f2b55', w: 6 }) + lampSun(352, 176, 24) + K.line(400, 176, 916, 176, { s: P.paper, w: 5 }) + K.path('M414,164l-14,12l14,12M902,164l14,12l-14,12', { s: P.paper, w: 5 }) + K.circ(938, 176, 5, { f: '#5aa9d4', w: 2, s: P.paper }) + K.text('152 million km', 658, 158, { size: 32, f: P.hi }) + K.text('Earth: 13 000 km across', 966, 226, { size: 28, a: 'r', f: P.paper }) + K.text('(this dot is far too big)', 966, 262, { size: 27, a: 'r', f: P.paper }); }
function sunPanel(i, k) { var x = i ? 644 : 296, gy = 612, ox = i ? 752 : 398, h = (i ? 31 : 60) * RAD, D = 226, sx = ox + Math.cos(h) * D, sy = gy - Math.sin(h) * D, c = K.rect(x, 322, 340, 340, { f: '#bcdbe6', w: 0 }), sq = 9, n = i ? 20 : 12, j;
  c += i ? K.path('M' + (x + 250) + ',612l0,-60l24,0l0,-34l26,0l0,50l20,0l0,44zM' + (x + 312) + ',612l0,-84l30,0l0,84z', { f: '#8fb2c4', w: 0 }) : K.path('M' + (x + 244) + ',612l0,-96l10,-26l10,26l0,96zM' + (x + 268) + ',612l0,-40l76,0l0,40z', { f: '#8fb2c4', w: 0 });
  c += K.rect(x - 8, gy, 356, 60, { f: i ? '#b9a25e' : '#7fa860', w: 5 });
  if (k) { var hw = n * sq / 2, l = D * k, ux = Math.cos(h), uy = -Math.sin(h), st = D - 20; c += '<path d="M' + [[ox - hw + ux * st, gy + uy * st], [ox + hw + ux * st, gy + uy * st], [ox + hw + ux * st * (1 - k), gy + uy * st * (1 - k)], [ox - hw + ux * st * (1 - k), gy + uy * st * (1 - k)]].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L') + 'Z" fill="' + P.hi + '" opacity=".62"/>'; }
  c += K.line(ox, gy, sx, sy, { w: 4, dash: '10 8' }) + K.path('M' + (ox + 62) + ',' + gy + 'A62,62 0 0,0 ' + (ox + Math.cos(h) * 62).toFixed(1) + ',' + (gy - Math.sin(h) * 62).toFixed(1), { w: 4 }) + K.circ(sx, sy, 24, { f: P.hi, w: 5 });
  if (k) for (j = 0; j < n; j++) c += K.rect(ox - n * sq / 2 + j * sq, gy, sq, 12, { f: P.hi, w: 2 });
  c += K.rect(ox - 9, gy - 9, 18, 18, { f: i ? DOT.M.c : DOT.L.c, w: 4, r: 2 }) + K.text((i ? 31 : 60) + '°', ox + (i ? 88 : 84), gy - (i ? 12 : 22), { size: 31, a: 'l' }) + K.text('midday', x + 326, 650, { size: 27, a: 'r' });
  return clipBox(x, 322, 340, 340, c) + K.rect(x, 322, 340, 340, { w: 6 }) + K.tag(i ? 'Melbourne' : 'London', x + (i ? 84 : 66), 350, { size: 29, bg: P.hi }); }
function cloudsOver() { return [[760, 444, .8], [872, 424, .9], [930, 470, .6]].map(function (q) { var d = 'M-80,24C-112,24 -112,-16 -76,-18C-72,-52 -24,-62 -4,-38C18,-58 62,-46 62,-14C96,-14 98,24 66,24Z'; return K.g(K.path(d, { f: 'rgba(200,206,218,.9)', w: 5, dash: '13 10' }), { x: q[0], y: q[1], sc: q[2] }); }).join(''); }

/* squared paper: side view of the beam above, the sheet below. 2 rows of squares; square = 24 */
function patch(i) { var x = i ? 644 : 296, h = (i ? 31 : 60) * RAD, n = i ? 10 : 6, q = 24, gy = 330, sk = 9, x0 = x + 32, ux = Math.cos(h), uy = -Math.sin(h) , c = K.rect(x, 76, 340, 380, { f: '#1f2b55', w: 0 }) + K.rect(x - 8, gy - 20, 356, 160, { f: i ? '#8a7a4a' : '#4a7d62', w: 5 }), j, r;
  /* sheet: 12 x 4 squares, drawn a little from above */
  function cell(a, b, f) { var X = function (u, v) { return [x0 - q + u * q + v * sk, gy + 30 - v * 16]; }, p = [X(a, b), X(a + 1, b), X(a + 1, b + 1), X(a, b + 1)]; return K.poly(p, { f: f, w: 2.5 }); }
  for (r = 0; r < 4; r++) for (j = 0; j < 12; j++) c += (j >= 1 && j <= n && (r === 1 || r === 2)) ? cell(j, r, P.hi) : cell(j, r, P.white);
  var L1 = [x0 + 2 * sk, gy - 2], R1 = [x0 + n * q + 2 * sk, gy - 2]; function ed(p, l) { return [p[0] + ux * l, p[1] + uy * l]; } var a = ed(L1, 620), b = ed(R1, 620);
  c += '<path d="M' + [L1, R1, b, a].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L') + 'Z" fill="' + P.hi + '" opacity=".5"/>' + K.line(L1[0], L1[1], a[0], a[1], { s: P.hi, w: 4 }) + K.line(R1[0], R1[1], b[0], b[1], { s: P.hi, w: 4 });
  /* the width of the beam, square to its edges */
  var m = ed(R1, i ? 14 : 62), w = n * q * Math.sin(h), e = [m[0] + uy * w, m[1] - ux * w]; c += K.line(m[0], m[1], e[0], e[1], { w: 5 }) + K.circ(m[0], m[1], 5, { f: P.ink, w: 0 }) + K.circ(e[0], e[1], 5, { f: P.ink, w: 0 });
  return clipBox(x, 76, 340, 380, c) + K.rect(x, 76, 340, 380, { w: 6 }) + K.tag(i ? 'Melbourne' : 'London', x + (i ? 84 : 66), 106, { size: 29, bg: P.hi }) + K.tag((i ? 20 : 12) + ' squares', x + 170, 412, { size: 30 }) + (i ? '' : K.g(K.tag('same width of beam', 640, 486, { size: 28 }), {})); }

/* the July globe with two rings of 24 beads, one bead for each hour. Lit or dark is worked out for every bead. */
function beadGlobe(cx, cy, R, yaw, e) {
  var a = STOP[2] * RAD, sun = [-Math.cos(a), -Math.sin(a), 0], g = globe(cx, cy, R, { e: e, yaw: yaw, lon: 60, sun: sun, eq: 1, stickL: 1.3 }), n = g.n, d = dot(sun, n), m = norm([sun[0] - n[0] * d, sun[1] - n[1] * d, sun[2] - n[2] * d]), w = cross(n, m), back = '', front = '', lab = '', S = g.pr(sun), cnt = {};
  [['London', 51.5, -1], ['Melbourne', -37.8, 1]].forEach(function (c) { var f = c[1] * RAD, F = [], lit = 0; for (var i = 0; i < 24; i++) { var h = (i + .5) * 15 * RAD, v = [0, 1, 2].map(function (k) { return Math.cos(f) * (m[k] * Math.cos(h) + w[k] * Math.sin(h)) + n[k] * Math.sin(f); }), p = g.pr(v), on = dot(v, sun) > 0, X = cx + p[0] * R * 1.045, Y = cy + p[1] * R * 1.045; if (on) lit++; var b = K.circ(X, Y, 11, { f: on ? P.hi : '#26264a', s: on ? P.ink : P.paper, w: on ? 4 : 3 }); if (p[2] > 0) { front += b; F.push([X, Y, p[2]]); } else back += b; }
    cnt[c[0]] = lit; if (F.length > 7) { F.sort(function (p, q) { return p[0] - q[0]; }); var l = F[0], tx = Math.max(296 + K.tw(c[0], 29) / 2 + 16, l[0] - K.tw(c[0], 29) / 2 - 42); lab += K.line(tx + 20, l[1], l[0] - 12, l[1], { s: P.paper, w: 4 }) + K.tag(c[0], tx, l[1], { size: 29, bg: P.white }); } });
  beadGlobe.count = cnt; var l = Math.hypot(S[0], S[1]), ar = ''; if (l > .3) { var ux = S[0] / l, uy = S[1] / l; [-60, 0, 60].forEach(function (t) { ar += K.arrow(cx + ux * (R + 150) - uy * t, cy + uy * (R + 150) + ux * t, cx + ux * (R + 56) - uy * t, cy + uy * (R + 56) + ux * t, { c: P.hi, w: 9, lw: 3 }); }); ar += K.tag('light from\nthe lamp', K.clamp(cx + ux * (R + 104) - uy * -118, 380, 900), K.clamp(cy + uy * (R + 104) + ux * -118, 110, 480), { size: 27, bg: P.hi }); }
  return back + g.svg + front + ar + lab; }

/* the map: 1.78 units for each degree, all round */
function MAP(lon, lat) { return [640 + lon * 1.78, 229 - lat * 1.78]; }
var CITY = [['Toronto', 43.7, -79.4, 'l', 0, 0, -40], ['Cape Town', -33.9, 18.4, 'r', 0, 0, -44], ['Buenos Aires', -34.6, -58.4, 'l', 0, 0, -44], ['Oslo', 59.9, 10.7, 'r', 0, 0, -28]];
function worldMap() { var d = '', s; LAND.forEach(function (f) { var q = []; for (var i = 0; i < f.length; i += 2) q.push(MAP(f[i], f[i + 1]).map(function (v) { return v.toFixed(1); }).join(',')); d += 'M' + q.join('L') + 'Z'; });
  s = K.rect(304, 78, 672, 272, { f: P.paper, pr: 1, r: 3 }) + clipBox(316, 88, 648, 252, K.rect(316, 88, 648, 252, { f: '#a9d3da', w: 0 }) + K.path(d, { f: '#8fb869', w: 2.5 })) + K.rect(316, 88, 648, 252, { w: 4 }) + K.path('M296,70L984,70M296,356L984,356', { w: 17 }) + K.path('M296,70L984,70M296,356L984,356', { w: 8, s: P.wood }) + K.line(318, 229, 962, 229, { s: P.accent, w: 8, cap: 'butt' }) + K.tag('equator', 388, 229, { size: 27 });
  CITY.forEach(function (c) { var p = MAP(c[2], c[1]), w = K.tw(c[0], 27) / 2 + 13; s += K.tag(c[0], p[0] + (c[3] === 'l' ? -w - 15 : w + 15), p[1] + (c[0] === 'Oslo' ? 2 : 0), { size: 27, bg: P.white }); });
  CITY.forEach(function (c) { var p = MAP(c[2], c[1]); s += K.path('M' + p[0] + ',' + p[1] + 'l-9,-20a12,12 0 1,1 18,0z', { f: '#e2242f', w: 4 }) + K.circ(p[0], p[1] - 25, 4, { f: P.white, w: 0 }); }); return s; }
/* January and July beside the lamp. City i (or null) is shown by a dot */
function insets(i) { return [['January', 446, -1], ['July', 720, 1]].map(function (q) { var x = q[1], jan = q[2] < 0, lx = jan ? x + 46 : x + 212, gx = jan ? x + 176 : x + 82, sun = [jan ? -1 : 1, 0, 0], c = i == null ? null : CITY[i], g = globe(gx, 460, 48, { e: 6, lon: c ? c[2] + (jan ? 48 : -48) : 72, sun: sun, eq: 1, stickL: 1.42, dots: c ? [{ lat: c[1], lon: c[2], c: '#e2242f' }] : [] }); return K.rect(x, 366, 258, 178, { f: '#1f2b55', w: 6, r: 4 }) + lampSun(lx, 464, 19) + g.svg + K.tag(q[0], x + (jan ? 66 : 212), jan ? 392 : 392, { size: 28, bg: P.hi }); }).join(''); }

/* Melbourne in July */
function melbourne() { return K.sky('#c9dbe2', '#eef0dc') + K.circ(884, 292, 46, { f: '#fff6d2', pr: 1, w: 4 }) + K.g(K.cloud(180, 120, 1, { f: '#e4e8ea' }) + K.cloud(620, 84, .7, { f: '#e4e8ea' }), { cls: 'drift' }) + K.path('M560,560l0,-120l30,0l0,-60l34,0l0,-70l20,-30l20,30l0,90l40,0l0,-50l44,0l0,110l30,0l0,-160l36,0l0,140l50,0l0,-90l40,0l0,210z', { f: '#9db4c4', w: 4, o: .8 }) + K.hills(520, 40, 2, '#9fb59a') + K.wheel(190, 330, 165) + K.tent(1120, 566, 280, 300) + K.tent(392, 566, 190, 210, { a: P.blue }) + K.grass(560, 210, { f: '#86a06a' }) + K.bulbs(-30, 60, 660, 70, 14, 50) + K.bulbs(660, 70, 1320, 50, 14, 50); }
function breath(s, a) { [0, 1, 2, 3].forEach(function (n) { a.forEach(function (q, i) { s.wait(300 + n * 1700 + i * 420).then(function () { var b = s.add(K.cloud(0, 0, .2, { f: '#fff', w: 3 }), 'fx'), d = i ? -1 : 1; s.tween(1100, function (k) { b.set({ x: q[0] + d * (10 + 34 * k), y: q[1] - 10 * k, op: .9 * (1 - k), sc: .7 + k * .7 }); }, 'out').then(function () { b.del(); }); }); }); }); }
})();
