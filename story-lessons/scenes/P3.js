/* P3: The silent battle, and flash, then bang */
(function () {
var K = window.K, P = K.P, L = K.place;

/* =============== CHAPTER 1: THE SILENT BATTLE =============== */
SL.scenes('P3', { 1: { beats: [

/* 1. dusk at the fair */
function (s) {
  s.bg('fair', L.fair({ time: 'dusk', wheel: false, t1: 1150, t2: 210, bulbs: false }));
  wheel(s, 424, 300, 158, { speed: .1 }); s.add(K.bulbs(-30, 40, 660, 54, 14, 34) + K.bulbs(660, 54, 1320, 40, 14, 34));
  var tr = s.add(train(), 'mid'), T = s.RM ? .62 : .35; s.tick(function (t, dt) { if (!s.RM) T = (T + dt * .055) % 1; tr.set({ x: -240 + T * 1700 }); });
  s.add(K.path('M-40,566L1320,566', { w: 5 }) + K.path('M-40,574L1320,574', { w: 3, o: .5 }));
  s.add(starTent(790, 612));
  s.add(K.path('M330,620l0,-60M452,620l0,-60', { w: 9 }) + K.rect(296, 384, 190, 184, { f: '#16203f', pr: 1 }) + K.rect(305, 393, 172, 166, { s: P.hi, w: 3 }) + K.text('COMET\nPIRATES!', 391, 432, { size: 29, font: 'sign', f: P.hi, lh: 33 }) + K.g(pirateShip(0, 0, .42), { x: 384, y: 500, rot: -10 }) + K.text('Tonight at 7', 391, 549, { size: 27, f: P.paper }));
  var g = s.actor('Mr Gale', { x: 566, y: 676, sc: .84, pose: 'wave', mood: 'happy' }), d = s.add(K.path('M748,612L748,520A42,42 0 0,1 832,520L832,612Z', { f: P.hi, w: 0 }), 'mid'); d.hide();
  return { alt: 'Dusk at a fair on a wide field. A big wheel turns and a little train runs past. In front is a white dome with the sign Star Tent. A poster reads: Comet Pirates, tonight at 7. The clock on the dome shows 6.',
    say: function () { g.pose('wave'); s.wait(1500).then(function () { g.pose('point'); g.look(790, 420); }); },
    do: function (done) { g.pose('point'); s.tap({ x: 700, y: 440, w: 180, h: 170 }, 'The Star Tent', function () { s.sfx.bell(); d.show(); g.walk(588).then(function () { g.mood('happy'); }); s.cam(770, 500, 1.5, 900).then(function () { return s.wait(300); }).then(done); }); } };
},

/* 2. the loudest film in the country */
function (s) {
  dome(s); var q = spaceFilm(s); q.a.set({ op: 1 });
  s.add(wallClock(926, 408, 42, 6, 4));
  var g = s.actor('Mr Gale', { x: 372, y: 690, sc: .84, pose: 'up', mood: 'happy' }), o = s.actor('Otis', { x: 640, y: 672, sc: .92, mood: 'worried' }), t = s.actor('Tamsin', { x: 850, y: 680, sc: .88, mood: 'think', pose: 'hips' });
  s.add(desk(296, 556, 246), 'fg'); t.look(926, 380);
  var boom = s.add(K.g(K.text('BOOM!', 0, 0, { size: 122, font: 'sign', f: P.accent }).replace('<text', '<text stroke="' + P.ink + '" stroke-width="18" paint-order="stroke" stroke-linejoin="round"'), { x: 640, y: 258, rot: -5 }), 'fx'); boom.pivot(640, 220);
  return { alt: 'Inside the dark dome. On the big screen two cartoon spaceships float far apart in black space. One bursts, and huge letters read: boom. Mr Gale beams at the sound desk. Otis covers his ears. Tamsin looks at the clock.',
    enter: function () { boom.set({ op: 0, sc: .2 }); s.wait(450).then(function () { q.burst(); s.sfx.boom(); s.quake(18, 700); o.pose(EARS); o.mood('shock'); return boom.to({ op: 1, sc: 1 }, 260, 'back'); }); },
    say: function (j) { if (j === 1) { o.pose('shrug'); o.mood('worried'); o.look(380, 400); g.look(640, 500); boom.to({ op: 0 }, 400); g.pose('hips'); } },
    do: function (done) { t.turn(-1); t.pose('wave'); t.mood('calm'); s.tap({ x: 776, y: 420, w: 150, h: 190 }, 'Tamsin', function () { t.pose('carry'); t.hold(K.g(bell(), { sc: .62 }), { x: 6, y: -24 }); s.sfx.bell(); t.hop(1); o.look(840, 480); o.mood('happy'); s.wait(1000).then(done); }); } };
},

/* 3. the bell in the jar */
function (s) {
  work(s); var R = rig(s), o = s.actor('Otis', { x: 330, y: 650, sc: .86, goggles: true, layer: 'fg', mood: 'happy' }), t = s.actor('Tamsin', { x: 424, y: 656, sc: .86, goggles: true, layer: 'fg', pose: 'rest' }); R.screen();
  R.level(1); R.ring(1); o.look(620, 340);
  return { alt: 'A workshop bench. An electric bell hangs on rubber bands inside a thick glass jar, and its hammer shakes. A hose joins the jar to a pump, which is off. The needle of a sound meter points to loud. Tamsin and Otis wear goggles and stand behind a clear screen.',
    say: function () { t.at(470, 444, 'f'); t.look(620, 340); },
    task: function () { t.at(470, 462, 'f'); },
    choose: function (i, op, shown) {
      R.reset(); if (shown) return; var p = Promise.resolve(), th;
      if (i < 2) { th = think(s, 856, 188, 264, 168, K.g(miniJar(1), { x: -72, y: 58, sc: .46 }) + K.text('RING!', 54, i ? 20 : 14, { size: i ? 44 : 30, font: 'sign', f: P.accent })); p = s.wait(850); }
      return p.then(function () { if (th) th.hide(200); o.look(800, 380); return R.pumpOut(th ? 650 : 900); }).then(function () { o.mood('shock'); return s.wait(th ? 500 : 800); }).then(function () { return R.letIn(th ? 450 : 600); }).then(function () { o.mood('happy'); return s.wait(100); });
    },
    right: function () { t.pose('hips'); t.mood('proud'); } };
},

/* 4. one dot, thirty dots, and the still model */
function (s) {
  work(s); var R = rig(s), o = s.actor('Otis', { x: 330, y: 650, sc: .86, goggles: true, layer: 'fg', mood: 'shock' }), t = s.actor('Tamsin', { x: 424, y: 656, sc: .86, goggles: true, layer: 'fg' }), sc = R.screen();
  R.level(.06); R.ring(.06); R.pump(true); t.at(470, 462, 'f', 1);
  var W1 = s.add(win(1, 'Air pumped out'), 'fx'), W2 = s.add(win(30, 'Air back in'), 'fx'), sheet = s.add(pull(300), 'fg'), note, M = null;
  W1.set({ x: 400, y: 166 }); W2.set({ x: 896, y: 166 }); W1.hide(); W2.hide(); sheet.set({ y: -800 }); var fin = false;
  function end() { if (fin) return; fin = true; R.level(1); R.ring(1); R.pump(false); W1.show(); W2.show(); W1.set({ sc: 1 }); W2.set({ sc: 1 }); }
  var icons = [K.g(bell(), { sc: .9, y: -12 }), K.g(bell(), { x: -26, y: -12, sc: .7 }) + dotRow([[22, -24], [30, 2], [20, 22], [44, -10], [42, 20]]), dotRow([[-32, -12], [-26, 14], [-8, -22], [-4, 6], [14, -6], [10, 22], [34, -20], [32, 12]]), dotRow([[-34, -12], [-28, 14], [-12, -2], [2, 16], [4, -16]]) + K.path('M26,-34Q36,0 26,34', { s: P.accent, w: 8 }), K.path('M0,-38Q14,0 0,38', { s: P.accent, w: 9 }) + K.path('M-20,-22Q-10,0 -20,22M24,-22Q34,0 24,22', { w: 4, dash: '7 8' })];
  return { tall: true, alt: 'The bell still shakes in the jar with the air pumped out. Then air goes back in, and the meter needle swings up. Two round windows compare the air: 1 dot when it is pumped out, 30 dots when it is back. Below is a still picture of a bell, air particles all the way across, and an ear with an ear drum inside it.',
    enter: function () { W1.pop(); s.wait(900).then(function () { return R.letIn(700); }).then(function () { R.pump(false); W2.pop(); o.mood('happy'); return s.wait(400); }).then(function () { if (fin) return; end(); t.at(493, 496, 'f', 200); return s.wait(300).then(function () { R.ui.to({ x: 766, y: 226, sc: .54 }, 700); return s.tween(1200, function (k) { var q = R.lift(k), h = t.shoulder('f'); t.pt = {}; t.hand.f = [((q[0] - t.x) / t.sc - h[0]) / t.R, ((q[1] - t.y) / t.sc - h[1]) / t.R]; }); }); }); },
    say: function () { o.look(700, 300); s.wait(300).then(function () { o.pose('think'); }); },
    task: function () {
      end(); s.sfx.whoosh(); o.hide(); t.hide(); s.L.act.style.display = 'none'; R.ui.hide(); sheet.set({ y: 0 }); s.L.fg.appendChild(sheet.el); sheet.set({ y: -600 }); sheet.to({ y: 0 }, 420, 'out');
      W1.to({ x: 412, y: 186 }, 420); W2.to({ x: 872, y: 186 }, 420); note = s.add(K.text('air particles\n(model: real ones\nare far too small\nto see)', 640, 150, { size: 28, lh: 36 }), 'fx');
      M = model(s, 490, 'fx'); M.badges([]);
    },
    order: { icons: icons, place: function (q) { M.badges(q); }, slip: function (q) { return q[0] === 4 ? 0 : q.indexOf(0) > Math.min(q.indexOf(1), q.indexOf(2), q.indexOf(3)) ? 1 : -1; } },
    right: function () { M.badges([]); M.run(true); s.sfx.bell(); } };
},

/* 5. the model moves, and the next film card */
function (s) {
  work(s); s.add(pull(0), 'mid').el.setAttribute('class', 'pl'); s.L.mid.querySelector('.pl').innerHTML = pull(-22); var M = model(s, 214, 'mid'); M.run(true);
  s.add(K.text('a model', 372, 364, { size: 28 }), 'mid');
  var o = s.actor('Otis', { x: 450, y: 664, sc: .96, mood: 'worried', layer: 'fg' }), t = s.actor('Tamsin', { x: 830, y: 664, sc: .88, dir: -1, layer: 'fg', pose: 'rest' });
  o.hold(filmCard(), { x: 80, y: -40 }); o.pose({ f: [.62, -.72], b: [-.12, .9] });
  return { alt: 'The model moves. Each air particle swings a little to and fro about its own place. A squashed-up patch passes along from the bell to the ear drum, and the ear drum shakes. Otis holds up a film card that shows a diver under the sea.',
    say: function (j) { if (j)  { o.hold(''); o.pose('think'); o.mood('think'); t.turn(1); t.at(872, 466, 'f'); s.tween(1500, function (k) { t.hand.f[0] = .45 + Math.sin(k * 40) * .1; }, 'lin').then(function () { t.turn(-1); t.pose('hips'); }); s.sfx.paper(); } },
    do: function (done) { o.pose('rest'); o.mood('happy'); s.tap({ x: 300, y: 80, w: 680, h: 290 }, 'The screen', function () { o.pose('up'); o.hop(2); s.sfx.ok(); s.wait(800).then(done); }); } };
},

/* 6. five scenes on the sound desk */
function (s) {
  work(s); var o = s.actor('Otis', { x: 346, y: 560, sc: .96, mood: 'happy' }); s.add(K.crate(346, 600, .5), 'act'); s.add(L.bench(300, 470, 680), 'act'); o.hr = 74; o.hrn = 74; o.pose({ f: [1.0, .28], b: [-.1, .9] }, 0);
  var t = s.actor('Tamsin', { x: 850, y: 664, sc: .88, dir: -1, layer: 'fg', pose: 'hips' }), bank = s.add('', 'mid'), nodes = [], tags = [], KS = ['P', 'Q', 'R', 'S', 'T'], XY = [[290, 74], [527, 74], [764, 74], [408, 300], [645, 300]];
  bank.html(K.rect(282, 62, 716, 448, { f: '#3a3350', pr: 1, r: 10 })); KS.forEach(function (k, i) { var n = s.add(K.g(film(k), { x: XY[i][0], y: XY[i][1] })); bank.el.appendChild(n.el); nodes.push(n); var g = s.add(''); bank.el.appendChild(g.el); tags.push(g); });
  bank.pivot(640, 62); bank.set({ sc: .82, x: 22, y: 6 });
  function tag(i, b) { tags[i].html(b == null ? '' : K.g(K.rect(-52, -21, 104, 42, { f: b ? P.accent : P.green, pr: 1, r: 5 }) + K.text(b ? 'CUT' : 'PLAY', 0, 10, { size: 28, f: P.white }), { x: XY[i][0] + 170, y: XY[i][1] + 198 })); }
  function act(i) { var n = nodes[i], k = KS[i], src = n.q('.src'), lis = n.q('.lis'), hear = k === 'P' || k === 'R' || k === 'S'; s.tick(function (tm) { var a = s.RM ? 0 : Math.sin(tm * (k === 'S' ? 9 : 34)) * 3, j = hear && !s.RM ? -Math.abs(Math.sin(tm * 8)) * 5 : 0; src.setAttribute('transform', k === 'S' ? 'rotate(' + Math.min(0, a * 7 - 8) + ' 22 128)' : 'translate(' + a + ',0)'); lis.setAttribute('transform', 'translate(0,' + j + ')'); }); }
  return { tall: true, alt: 'Otis grins with one ear flat on the wooden bench. Five film scenes glow on the sound desk. P: a drill on the sea bed and a diver, with water all round. Q: a ship bursts in space, and far away a crew watches from a window. R: an alarm and a crew in one room, with air inside. S: a pirate in a spacesuit outside touches the metal hull with a hammer, and the crew is inside, with air. T: two ships side by side with a thin gap of space between them, a drum in one and the crew of the other listening.',
    say: function (j) { if (j === 1) { t.pose('pointup'); } },
    task: function () { o.hide(); t.hide(); s.L.act.style.display = 'none'; bank.to({ sc: 1, x: 0, y: 30 }, 420, 'out'); },
    sort: { icons: KS.map(function (k) { return film(k, true); }), iconBox: '18 0 190 190', keep: true, place: function (i, b) { tag(i, b); if (b === 0) s.sfx.click(); } },
    right: function () { KS.forEach(function (k, i) { act(i); }); s.sfx.bell(); } };
},

/* 7. will he cut the flash too? */
function (s) {
  dome(s); var q = spaceFilm(s), g;
  s.add(K.path('M292,452L988,452L1012,640L268,640Z', { f: '#4a4266', pr: 1 }) + K.path('M292,452L988,452L991,474L289,474Z', { f: '#5f557f', w: 5 }) + K.rect(268, 640, 744, 100, { f: '#332d4a', pr: 1 }), 'fg');
  ['P', 'Q', 'R', 'S', 'T', 'FLASH'].forEach(function (k, i) { fader(s, i < 5 ? 326 + i * 70 : 706, k, !(i === 1 || i === 4)); });
  s.add(K.g(miniJar(1), { x: 936, y: 496, sc: .64 }), 'fg'); g = s.actor('Mr Gale', { x: 820, y: 706, sc: .84, dir: -1, layer: 'fg' }); g.at(722, 512, 'f', 1);
  var pz = s.add(K.rect(320, 102, 15, 44, { f: P.paper, w: 4 }) + K.rect(345, 102, 15, 44, { f: P.paper, w: 4 }), 'mid'), big = null, rays = null;
  return { alt: 'The sound desk. The sliders for scenes Q and T are down and the other three are up. On the screen the pirate ship is paused just before it bursts, and a far-off crew is at a window. Mr Gale reaches for a slider marked Flash. The glass jar with the bell stands beside him.',
    say: function () { g.look(706, 500); g.mood('happy'); },
    task: function () { g.mood('think'); },
    choose: function (i, op, shown) {
      q.reset(); if (rays) { rays.del(); rays = null; } if (big) { big.del(); big = null; } pz.show();
      function flash() { if (rays) rays.del(); rays = s.add([-26, 0, 26].map(function (d) { return K.arrow(524, 216 + d * .55, 694, 216 + d * 1.25, { c: P.hi, w: 9 }); }).join(''), 'fx'); pz.hide(); q.burst(true); q.lit(); s.sfx.click(); g.mood('shock'); g.pose('hips'); }
      if (shown) return flash(); var p;
      function jar(gone) { big = s.add(K.g(K.rect(-150, -140, 300, 280, { f: P.white, w: 6, r: gone ? 40 : 6, dash: gone ? '14 11' : null }) + K.g(miniJar(gone ? 0 : 1), { x: 0, y: 112, sc: .9 }), { x: 640, y: 216 }), 'fx'); big.pop(); return s.wait(700).then(function () { return big.hide(120); }); }
      if (i === 0) p = jar(true).then(function () { return jar(false); });
      if (i === 1) p = jar(false);
      if (i === 2) { rays = s.add([-24, 0, 24].map(function (d) { return K.path('M712,' + (214 + d * .5) + 'L520,' + (214 + d * 1.5), { s: P.hi, w: 6, dash: '16 13' }) + K.poly([[500, 214 + d * 1.6], [524, 205 + d * 1.5], [524, 223 + d * 1.5]], { f: P.hi, w: 3 }); }).join(''), 'fx'); p = s.wait(950).then(function () { rays.del(); rays = null; }); }
      return p.then(function () { flash(); return s.wait(700); });
    },
    right: function () { g.mood('happy'); } };
},

/* 8. flash, no boom, then the alarm */
function (s) {
  dome(s); var q = spaceFilm(s), g = s.actor('Mr Gale', { x: 420, y: 700, sc: .84, mood: 'shock' }), o = s.actor('Otis', { x: 800, y: 684, sc: .92, dir: -1, mood: 'happy' });
  function card(w) { return K.g(K.rect(-66, -44, 132, 88, { f: P.white, pr: 1, r: 3 }) + (w ? [-22, -4, 14].map(function (y, i) { return K.path('M-48,' + y + 'q8,-8 16,0t16,0t16,0t16,0' + (i < 2 ? 't16,0' : ''), { w: 4 }); }).join('') : ''), {}); }
  g.hold(card(), { x: 50, y: -30 }); g.pose({ f: [.95, .35], b: [.5, .45] }); var al = null;
  return { alt: 'The screen plays the scene. There is a white flash, with no letters, and the faces of the far-off crew light up. Then an alarm rings in the room where that crew sits, and they jump. Mr Gale stares. He holds a blank card.',
    enter: function () { s.wait(500).then(function () { q.burst(true); q.lit(); o.pose('pointup'); return s.wait(1300); }).then(function () { q.alarm(true); s.sfx.bell(); }); },
    say: function () { g.look(820, 220); s.wait(900).then(function () { g.look(560, 520); g.hold(K.g(K.rect(-5, -40, 10, 50, { f: P.accent, w: 4 }) + K.path('M-5,10l5,12l5,-12z', { f: P.paper, w: 3 }), { rot: 30 }), { hand: 'b' }); }); },
    task: function () { q.still(); o.pose('rest'); o.mood('think'); g.mood('think'); },
    model: function () { g.hold(card(1), { x: 50, y: -30 }); g.mood('happy'); o.mood('happy'); o.pose('up'); o.hop(2); s.sfx.paper(); } };
},

/* 9. two tins and a string */
function (s) {
  s.bg('seats', L.dome({ stars: 60, seed: 9 }) + K.door(900, 326, 92, 262, { f: P.accent }) + K.tag('EXIT', 946, 286, { size: 27, bg: P.green, f: P.white, font: 'sign' }));
  s.add(K.g(K.path('M284,424L284,366L436,366L436,424', { w: 6 }) + K.path('M306,442l-24,290M424,442l24,290M300,520L432,520M292,610L440,610', { w: 11 }) + K.rect(276, 424, 168, 24, { f: P.wood, pr: 1 }) + K.rect(262, 352, 46, 40, { f: P.metal2, pr: 1, r: 5 }) + K.circ(276, 336, 19, { f: P.metal, w: 5 }) + K.circ(304, 330, 15, { f: P.metal, w: 5 }) + K.path('M284,392l-10,32M290,392l10,32', { w: 6 }), { x: 0, y: -36 }) + wallClock(640, 140, 54, 6, 55));
  var A = [404, 261], B = [866, 416], o = s.actor('Otis', { x: 348, y: 390, sc: .84, dir: -1, mood: 'happy' }), t = s.actor('Tamsin', { x: 926, y: 590, sc: .84, dir: -1 });
  var str = s.add(K.line(A[0], A[1], B[0], B[1], { w: 5, s: P.paper })), tk = s.add('', 'mid'), on = null;
  o.at(386, 256, 'b', 1); t.at(886, 423, 'f', 1); s.add(tin(A[0], A[1], 18.5, 1) + tin(B[0], B[1], 18.5, -1), 'fg');
  var g = s.actor('Mr Gale', { x: 628, y: 590, sc: .84, mood: 'happy', wear: { hat: '' } }); g.rot = -14; g.hr = -14; g.hold(K.g(topHat(), { sc: .9 }), { hand: 'b', x: -8, y: 30 });
  var HAND = [620, 333], LOW = { f: [.42, -.64], b: [-.42, .78] }, GRIP = { f: [.34, -1.0], b: [-.42, .78] }; g.pose(LOW, 0);
  for (var i = 0; i < 20; i++) crowd(s, 40 + i * 64 + (i % 2) * 10, 700 - (i % 3) * 16, i, .86);
  s.add([[500, 590], [742, 584], [180, 590], [1130, 600]].map(function (q, i) { return K.g(K.path('M-34,-18L34,-18L34,12L6,12L-6,26L-6,12L-34,12Z', { f: P.paper, w: 4 }) + K.path('M-20,-7l40,0M-20,2l26,0', { w: 4 }), { x: q[0], y: q[1], rot: i % 2 ? 6 : -6, cls: 'bob' }); }).join(''), 'fg');
  /* ticks on the string swing to and fro along it: u = 0 at Tamsin, 1 at Otis */
  function shake(upto) { if (on) { on(); on = null; } tk.html(''); if (!upto) return; var N = 30, s0 = '', dx = A[0] - B[0], dy = A[1] - B[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; for (var k = 1; k < N; k++) if (k / N < upto - .01) s0 += '<path d="M' + (-uy * 9) + ',' + ux * 9 + 'L' + uy * 9 + ',' + -ux * 9 + '" stroke="' + P.hi + '" stroke-width="6" stroke-linecap="round"/>'; tk.html(s0); var c = tk.el.children; on = s.tick(function (tm) { [].forEach.call(c, function (e, k) { var u = (k + 1) / N, w = s.RM ? 0 : Math.sin(tm * 20 - u * 34) * 6; e.setAttribute('transform', 'translate(' + (B[0] + dx * u + ux * w).toFixed(1) + ',' + (B[1] + dy * u + uy * w).toFixed(1) + ')'); }); }); }
  var say = null, MID = (B[0] - HAND[0]) / (B[0] - A[0]); function bub(x, y, w, txt) { return s.add(K.g(K.rect(-w / 2, -32, w, 58, { f: P.white, w: 5, r: 24 }) + K.text(txt, 0, 9, { size: 34, font: 'sign' }), { x: x, y: y }), 'fx'); }
  function clear() { if (say) say.forEach(function (n) { n.del(); }); say = []; shake(0); } var z = 0;
  function grip(ms) { g.pose(GRIP, ms); }
  return { alt: 'The dome is full and noisy. Otis is up by the projector on the left. Tamsin is far away at the door on the right. Each holds a tin can, and one long, tight string joins the two tins. Mr Gale has taken off his tall hat and reaches up towards the middle of the string.',
    say: function (j) { if (j === 1) { g.pose(LOW); } },
    task: function () { g.mood('happy'); },
    choose: function (i, op, shown) {
      clear(); if (shown || i !== 1) grip(shown ? 1 : 200); else g.pose(LOW, 200); var me = ++z, ok = function (f) { return function () { if (me === z) return f(); }; };
      if (shown) { shake(MID); o.mood('think'); return; }
      function real() { t.talk(true); say.push(bub(800, 316, 92, 'Go!')); shake(MID); o.mood('worried'); return s.wait(700).then(ok(function () { o.pose({ f: [.62, .22] }); var q = s.add(K.text('?', 348, 130, { size: 62, font: 'sign', f: P.hi }), 'fx'); say.push(q); q.pop(); return s.wait(400); })).then(function () { t.talk(false); }); }
      if (i === 0) return s.wait(250).then(ok(real));
      if (i === 1) { var b = think(s, 490, 190, 150, 84, K.text('Go!', 0, 16, { size: 44, font: 'sign' })); say.push(b); return s.wait(750).then(ok(function () { b.hide(200); t.talk(true); say.push(bub(800, 316, 92, 'Go!')); shake(1); o.mood('happy'); return s.wait(700); })).then(ok(function () { grip(160); say.pop().del(); return real(); })); }
      var c = think(s, 748, 262, 190, 84, K.text('Go! Go!', 0, 13, { size: 32, font: 'sign' })); say.push(c); return s.wait(800).then(ok(function () { c.hide(200); return real(); })).then(ok(function () { shake(0); g.pose(LOW); say.slice(1).forEach(function (n) { n.hide(150); }); return s.wait(650); }));
    },
    right: function () { g.mood('shock'); } };
},

/* 10. the quietest boom in the country */
function (s) {
  dome(s); var q = spaceFilm(s), c = s.actor('Commander Idris', { x: 560, y: 640, sc: .9, mood: 'calm' }), g = s.actor('Mr Gale', { x: 820, y: 680, sc: .84, dir: -1, mood: 'think', pose: 'hips' });
  for (var i = 0; i < 20; i++) if (i < 7 || i > 12) crowd(s, 40 + i * 64 + (i % 2) * 10, 712 - (i % 3) * 14, i, .9);
  var dark = s.add(K.rect(-60, -60, 1400, 840, { f: '#06080f', w: 0 }), 'fx'), go = s.add(K.g(K.rect(-62, -38, 124, 70, { f: P.white, w: 5, r: 26 }) + K.text('Go!', 0, 10, { size: 40, font: 'sign' }), { x: 694, y: 462 }), 'fx'); dark.set({ op: 0 }); go.hide(); var clap = false;
  s.tick(function (t) { if (!clap) return; var k = s.RM ? .4 : Math.abs(Math.sin(t * 9)); c.hand.f = [.1 + .3 * k, .2]; c.hand.b = [.72 - .32 * k, .2]; });
  return { alt: 'The dome goes dark. A huge white flash fills the screen. There are no letters this time. In the front row Commander Idris stands up and claps. The crowd cheers.',
    enter: function () { go.pop(); s.wait(500).then(function () { go.hide(); return dark.to({ op: .86 }, 250); }).then(function () { return s.wait(350); }).then(function () { dark.hide(); q.burst(true); q.lit(); c.mood('shock'); return s.wait(300); }).then(function () { clap = true; c.mood('happy'); c.pname = 'clap'; }); },
    say: function (j) { if (j === 0) { s.wait(2600).then(function () { clap = false; c.pose('pointup'); }); } else { clap = true; g.pose('up'); g.mood('happy'); c.look(820, 300); } },
    do: function (done) { clap = true; s.tap({ x: 330, y: 100, w: 620, h: 230 }, 'The screen', function () { var e = s.add(K.g(K.rect(-170, -56, 340, 112, { f: P.paper, pr: 1 }) + K.text('THE END', 0, 18, { size: 56, font: 'sign' }), { x: 640, y: 214 }), 'fx'); e.pop(); s.sfx.ok(); s.confetti(640, 420, 24); g.hop(2); s.wait(1300).then(done); }); } };
}
] },
2: CH2() });

/* ---------------- pieces for chapter 1 ---------------- */
var EARS = { f: [.3, -.9], b: [-.3, -.9] };
function think(s, x, y, w, h, c) { var n = s.add(K.g(K.rect(-w / 2, -h / 2, w, h, { f: P.white, w: 5, dash: '14 11', r: 38 }) + c, { x: x, y: y }), 'fx'); n.pivot(x, y); n.pop(); return n; }
function wallClock(x, y, r, h, m) { var s = K.circ(x, y, r, { f: P.white, pr: 1, w: 6 }), i, a; for (i = 0; i < 12; i++) { a = i * Math.PI / 6; s += K.line(x + Math.sin(a) * r * .84, y - Math.cos(a) * r * .84, x + Math.sin(a) * r * (i % 3 ? .74 : .64), y - Math.cos(a) * r * (i % 3 ? .74 : .64), { w: i % 3 ? 3 : 5 }); } var H = (h % 12 + m / 60) * Math.PI / 6, M = m * Math.PI / 30; return s + K.line(x, y, x + Math.sin(H) * r * .44, y - Math.cos(H) * r * .44, { w: 7 }) + K.line(x, y, x + Math.sin(M) * r * .7, y - Math.cos(M) * r * .7, { w: 5, s: P.accent }) + K.circ(x, y, 5, { f: P.ink, w: 0 }); }
/* a wheel with people in its cars. Turns while o.speed is not 0. */
function wheel(s, x, y, r, o) {
  o = o || {}; s.add(K.path('M' + x + ',' + y + 'L' + (x - r * .52) + ',' + (o.foot || 566) + 'M' + x + ',' + y + 'L' + (x + r * .52) + ',' + (o.foot || 566), { w: 14 }), o.layer); var g = K.circ(0, 0, r, { w: 7 }) + K.circ(0, 0, r * .84, { w: 5 }), i, a; for (i = 0; i < 10; i++) { a = i / 10 * 6.283; g += K.line(0, 0, Math.cos(a) * r, Math.sin(a) * r, { w: 4 }); } for (i = 0; i < 30; i++) { a = i / 30 * 6.283; g += K.circ(Math.cos(a) * r * .92, Math.sin(a) * r * .92, 5.5, { f: [P.hi, P.accent, P.paper][i % 3], w: 0, cls: 'blk b' + i % 4 }); } g += K.circ(0, 0, 15, { f: P.accent2 });
  var rim = s.add(g, o.layer), cars = [], ang = o.a || 0, api = { speed: o.speed == null ? .12 : o.speed, cars: cars, r: r, x: x, y: y }; rim.set({ x: x, y: y });
  for (i = 0; i < 10; i++) { var z = r / 160, n = s.add('<g class="ppl">' + (o.empty ? '' : face(-9 * z, -6 * z, 12 * z, i * 2 + 1, 'smile') + face(10 * z, -4 * z, 10.5 * z, i + 3, 'smile')) + '</g>' + K.path('M' + -24 * z + ',2C' + -24 * z + ',' + 32 * z + ' ' + 24 * z + ',' + 32 * z + ' ' + 24 * z + ',2Z', { f: [P.accent, P.accent2, P.paper, P.blue, P.green][i % 5], w: 5 }) + K.path('M' + -22 * z + ',2L0,' + -26 * z + 'L' + 22 * z + ',2', { w: 3.5 }), o.layer); cars.push(n); }
  function put() { rim.set({ rot: ang * 57.2958 }); cars.forEach(function (n, i) { var b = ang + i / 10 * 6.28318; n.set({ x: x + Math.cos(b) * r, y: y + Math.sin(b) * r + 20 * r / 160 }); n.low = Math.sin(b); }); } put(); s.tick(function (t, dt) { if (!api.speed || (s.RM && !api.force)) return; ang += api.speed * dt; put(); }); return api;
}
function train() { var s = K.path('M100,-44L100,-78L120,-78L120,-44', { f: P.ink }) + K.rect(58, -44, 76, 34, { f: P.accent, pr: 1 }) + K.rect(58, -74, 34, 32, { f: P.accent2, pr: 1 }) + K.circ(78, -8, 11, { f: P.metal }) + K.circ(112, -8, 11, { f: P.metal }); for (var i = 0; i < 3; i++) s += K.line(58 - i * 76, -18, 42 - i * 76, -18, { w: 6 }) + face(2 - i * 76, -46, 12, i * 2, 'smile') + face(24 - i * 76, -44, 11, i + 3, 'smile') + K.rect(-16 - i * 76, -36, 58, 26, { f: [P.blue, P.green, P.accent2][i], pr: 1 }) + K.circ(-2 - i * 76, -8, 9, { f: P.metal, w: 4 }) + K.circ(28 - i * 76, -8, 9, { f: P.metal, w: 4 }); return K.g(s, { x: 0, y: 566 }); }
function starTent(x, y) { var d = 'M' + (x - 196) + ',' + y + 'L' + (x - 196) + ',' + (y - 92) + 'C' + (x - 190) + ',' + (y - 250) + ' ' + (x + 190) + ',' + (y - 250) + ' ' + (x + 196) + ',' + (y - 92) + 'L' + (x + 196) + ',' + y + 'Z', s = K.rect(x - 46, y - 330, 92, 130, { f: P.paper, pr: 1 }) + K.path('M' + (x - 58) + ',' + (y - 328) + 'L' + x + ',' + (y - 378) + 'L' + (x + 58) + ',' + (y - 328) + 'Z', { f: P.accent, pr: 1 }) + K.path(d, { f: P.white, pr: 1, w: 6 }) + K.shade('M' + (x + 90) + ',' + (y - 190) + 'C' + (x + 160) + ',' + (y - 168) + ' ' + (x + 192) + ',' + (y - 140) + ' ' + (x + 196) + ',' + (y - 92) + 'L' + (x + 196) + ',' + y + 'L' + (x + 90) + ',' + y + 'Z', 1);
  s += K.path('M' + (x - 92) + ',' + (y - 196) + 'C' + (x - 124) + ',' + (y - 130) + ' ' + (x - 126) + ',' + (y - 60) + ' ' + (x - 124) + ',' + y + 'M' + (x + 92) + ',' + (y - 196) + 'C' + (x + 124) + ',' + (y - 130) + ' ' + (x + 126) + ',' + (y - 60) + ' ' + (x + 124) + ',' + y, { w: 4, o: .45 }) + wallClock(x, y - 272, 40, 6, 0) + K.path('M' + (x - 46) + ',' + y + 'L' + (x - 46) + ',' + (y - 92) + 'A46,46 0 0,1 ' + (x + 46) + ',' + (y - 92) + 'L' + (x + 46) + ',' + y + 'Z', { f: P.ink });
  return s + K.rect(x - 158, y - 186, 316, 56, { f: '#16203f', pr: 1, r: 5 }) + K.text('STAR TENT', x, y - 145, { size: 40, font: 'sign', f: P.hi }); }
/* one small face. r is its size, k picks skin and hair, m the mouth: smile, oh, flat */
function face(x, y, r, k, m, o) { o = o || {}; var z = r / 34, sk = K.SKIN[((k % 6) + 6) % 6]; return K.g((o.body ? K.path('M-58,92C-58,20 -38,30 0,30C38,30 58,20 58,92Z', { f: o.body, w: 5 / Math.max(z, .5) }) : '') + K.circ(0, 0, 34, { f: sk, w: 4 / Math.max(z, .45) }) + K.path('M-34,-4C-34,-50 34,-50 34,-4C16,-22 -10,-24 -34,-4Z', { f: ['#1d1512', '#a9522a', '#3a2418', '#d8d2c8', '#7a3f24'][k % 5], w: 3 / Math.max(z, .45) }) + K.circ(-8, 0, 4.5, { f: P.ink, w: 0 }) + K.circ(15, 0, 4.5, { f: P.ink, w: 0 }) + (m === 'oh' ? K.ell(4, 17, 7, 9, { f: P.ink, w: 0 }) : K.path(m === 'flat' ? 'M-6,15L16,15' : 'M-8,11Q4,24 17,11', { w: 5 })), { x: x, y: y, sc: z }); }
/* people in the seats, seen from behind */
function crowd(s, x, y, k, z) { return s.add(K.g('<g class="' + (k % 2 ? 'bob' : '') + '">' + K.path('M-62,120C-62,6 -40,-14 0,-14C40,-14 62,6 62,120Z', { f: [P.accent, P.blue, P.green, P.accent2, P.violet, P.rose, P.orange][k % 7], pr: 1 }) + K.circ(0, -44, 35, { f: ['#1d1512', '#a9522a', '#3a2418', '#b9b3a8', '#7a3f24'][k * 3 % 5] }) + (k % 4 === 1 ? K.path('M-38,-48C-36,-92 36,-92 38,-48Z', { f: P.accent2, w: 5 }) : k % 4 === 3 ? K.circ(24, -76, 15, { f: '#1d1512' }) + K.circ(-24, -76, 15, { f: '#1d1512' }) : '') + '</g>', { x: x, y: y, sc: z }), 'fg'); }
function topHat() { return K.path('M-34,-44L-42,-136C-14,-146 30,-146 50,-136L40,-44Z', { f: '#22284a' }) + K.path('M-36,-66C-10,-58 20,-58 42,-66L41,-46C16,-40 -12,-40 -34,-46Z', { f: P.accent2 }) + K.path('M-64,-42C-40,-30 40,-30 70,-42C66,-54 48,-50 40,-46C10,-40 -12,-40 -36,-46C-48,-50 -62,-54 -64,-42Z', { f: '#22284a' }); }
function tin(x, y, a, d) { return K.g(K.rect(d > 0 ? -34 : 0, -17, 34, 34, { f: P.metal, r: 4 }) + K.line(d > 0 ? -24 : 24, -16, d > 0 ? -24 : 24, 16, { w: 3 }) + K.line(d > 0 ? -12 : 12, -16, d > 0 ? -12 : 12, 16, { w: 3 }), { x: x, y: y, rot: a }); }

/* ---- the dome and its film ---- */
var SCR = 'M300,86Q640,62 980,86L980,346Q640,368 300,346Z';
function dome(s) { s.bg('dome', L.dome({ stars: 34, seed: 11 }) + K.path('M286,72Q640,46 994,72L994,360Q640,384 286,360Z', { f: '#6b5f86', pr: 1, w: 6 }) + K.path(SCR, { f: '#0b0f20', w: 5 })); }
function desk(x, y, w) { var s = K.path('M' + (x + 14) + ',' + y + 'L' + (x + w - 14) + ',' + y + 'L' + (x + w) + ',' + (y + 66) + 'L' + x + ',' + (y + 66) + 'Z', { f: '#5f557f', pr: 1 }) + K.rect(x, y + 66, w, 130, { f: '#332d4a', pr: 1 }); for (var i = 0; i < 6; i++) s += K.line(x + 34 + i * (w - 68) / 5, y + 12, x + 34 + i * (w - 68) / 5, y + 54, { w: 5 }) + K.rect(x + 24 + i * (w - 68) / 5, y + 14 + i * 7 % 24, 20, 13, { f: P.accent, w: 4, r: 2 }); return s; }
/* the pirate ship: about 210 long, centred on 0,0 */
function pirateShip(x, y, z) { return K.g(K.path('M-74,-22L-118,-62L-52,-44ZM-74,22L-118,62L-52,44Z', { f: P.accent2 }) + K.path('M-92,-20L-118,-14L-104,0L-118,14L-92,20Z', { f: P.orange }) + K.path('M-92,0C-88,-44 26,-60 104,0C26,60 -88,44 -92,0Z', { f: P.accent, pr: 1 }) + K.shade('M-90,12C-20,34 60,22 104,0C26,60 -84,42 -90,12Z', 2) + [-46, -6].map(function (v) { return K.circ(v, -4, 15, { f: P.hi }); }).join('') + K.line(32, -38, 32, -86, { w: 5 }) + K.path('M32,-86L78,-80L66,-68L78,-54L32,-56Z', { f: P.ink, w: 4 }) + K.circ(50, -71, 7, { f: P.white, w: 0 }), { x: x, y: y, sc: z || 1 }); }
/* the far-off ship, cut open at its window so we see the crew's room */
function crewRoom(lit, mood, ring) { return K.rect(-74, -40, 150, 74, { f: lit ? '#fff6cf' : '#33415f', w: 0 }) + [-44, 0, 44].map(function (v, i) { return face(v - 4, 14, 19, [1, 4, 0][i], mood) + (lit ? '' : ''); }).join('') + (lit ? '' : K.rect(-74, -40, 150, 74, { f: '#0e1730', w: 0, o: .42 })) + K.g(K.circ(0, 0, 11, { f: ring ? P.accent : '#7d3b3b', w: 4 }) + (ring ? K.path('M-19,-8q-7,8 0,16M19,-8q7,8 0,16', { s: P.accent, w: 5 }) : ''), { x: 56, y: -24, cls: 'al' }); }
function crewShip() { return K.path('M84,-26L128,-66L70,-54ZM84,26L128,66L70,54Z', { f: P.violet }) + K.path('M-122,-4C-60,-84 92,-66 104,0C92,66 -60,78 -122,-4Z', { f: '#9fb3cc', pr: 1 }) + K.shade('M-118,6C-50,40 60,32 104,2C92,66 -60,78 -118,6Z', 2); }
function spaceFilm(s) {
  var id = 'scrc' + (K._sc = (K._sc || 0) + 1); var all = s.add('<clipPath id="' + id + '"><path d="' + SCR + '"/></clipPath><g clip-path="url(#' + id + ')"><rect x="290" y="60" width="700" height="310" fill="#0b0f20"/>' + (function () { var r = K.rnd(4), q = ''; for (var i = 0; i < 46; i++) q += K.circ(300 + r() * 680, 80 + r() * 270, 1.4 + r() * 2, { f: P.paper, w: 0 }); return q; })() + '<g class="bits"></g><g class="pa"></g><g class="pb"></g><rect class="wh" x="280" y="50" width="720" height="330" fill="#fff" opacity="0"/></g>' + K.path(SCR, { w: 6 }));
  var wrap = function (c) { var e = all.q(c), n = new K.N(e, s); return n; }, a = wrap('.pa'), b = wrap('.pb'), bits = all.q('.bits'), wh = all.q('.wh'), ring = false, lit = false;
  a.html(pirateShip(0, 0, .86)); a.set({ x: 432, y: 218 }); b.set({ x: 818, y: 214 }); function room(m) { b.html(crewShip() + crewRoom(lit, m, ring) + K.rect(-74, -40, 150, 74, { w: 6, r: 3 })); } room('smile');
  var jump = 0; s.tick(function (t) { var d = s.RM ? 0 : Math.sin(t * 1.1) * 5; if (!api.out) a.set({ y: 218 + d }); b.set({ y: 214 - d * .7 - (ring && jump > 0 ? Math.abs(Math.sin(jump * 12)) * 9 : 0) }); if (ring) { jump = Math.max(0, jump - .016); var e = b.q('.al'); if (e && !s.RM) e.setAttribute('transform', 'translate(' + (56 + Math.sin(t * 60) * 3) + ',-24)'); } });
  function star(r, c, w) { var q = ''; for (var i = 0; i < 24; i++) { var g = i / 24 * 6.283, z = r * (i % 2 ? .6 : 1 + (i * 7 % 5) * .06); q += (i ? 'L' : 'M') + (Math.cos(g) * z * 1.1).toFixed(1) + ',' + (Math.sin(g) * z).toFixed(1); } return K.path(q + 'Z', { f: c, w: w }); }
  function debris(k) { var r = K.rnd(8), q = ''; for (var i = 0; i < 22; i++) { var g = r() * 6.283, d = (26 + r() * 84) * k; q += K.g(i % 3 ? K.poly([[-9, -6], [8, -8], [5, 9]], { f: [P.accent, P.accent2, P.orange][i % 3], w: 3 }) : K.rect(-8, -5, 16, 10, { f: P.metal, w: 3 }), { x: 432 + Math.cos(g) * d * 1.1, y: 218 + Math.sin(g) * d, rot: Math.round(r() * 360 * k) }); } return q; }
  var api = { a: a, b: b, out: false,
    reset: function () { api.out = false; ring = lit = false; bits.innerHTML = ''; a.show(); wh.setAttribute('opacity', 0); room('smile'); },
    burst: function (big) { api.out = true; a.hide(); bits.innerHTML = K.g(star(100, P.white, 0), { x: 432, y: 218 }); if (big) { s.tween(big ? 900 : 500, function (k) { wh.setAttribute('opacity', (1 - k) * .96); }, 'out'); } s.tween(1300, function (k) { bits.innerHTML = (k < .99 ? K.g(star(96 * (1 - k * .55), P.accent2, 4) + star(70 * (1 - k * .6), P.white, 0), { x: 432, y: 218 }) : '') + debris(.35 + .65 * k); }, 'out').then(function () { bits.innerHTML = K.g(star(46, P.accent2, 4) + star(30, P.white, 0), { x: 432, y: 218 }) + debris(1); }); },
    lit: function () { lit = true; room('oh'); }, alarm: function () { ring = true; jump = 1.2; room('oh'); }, still: function () { jump = 0; } };
  return api;
}
function fader(s, x, k, up) { var w = k === 'FLASH'; s.add(K.rect(x - 7, 486, 14, 96, { f: P.ink, w: 0, r: 7 }) + [0, 1, 2, 3].map(function (i) { return K.line(x - 24, 492 + i * 28, x - 14, 492 + i * 28, { w: 3, s: P.paper, o: .6 }); }).join('') + K.rect(x - 24, (up ? 490 : 556) - 2, 48, 26, { f: w ? P.hi : up ? P.green : P.accent, pr: 1, r: 4 }) + K.text(k, x, 466 + 2, { size: w ? 27 : 27, f: P.white, font: 'sign' }), 'fg'); }

/* ---- the workshop and the bell jar ---- */
function work(s) { s.bg('work', L.workshop({ time: 'dusk', lamp: false })); }
/* an electric bell, centred on its gong. The hammer is drawn three times, two of them faint, because it moves so fast */
function bell(still) { var h = K.path('M30,62L45,8', { w: 7 }) + K.circ(47, 4, 9, { f: P.metal, w: 4 }); return K.rect(-22, 30, 62, 42, { f: P.metal, r: 5 }) + K.rect(-12, 42, 26, 18, { f: P.accent, w: 4, r: 3 }) + (still ? '' : '<g opacity=".28" transform="rotate(20 30 62)">' + h + '</g><g opacity=".45" transform="rotate(11 30 62)">' + h + '</g>') + K.circ(0, 0, 38, { f: P.accent2, w: 5 }) + K.circ(0, 0, 23, { w: 3, o: .5 }) + K.circ(0, 0, 7, { f: P.ink, w: 0 }) + K.path('M-24,-12A28,28 0 0,1 -8,-27', { s: P.white, w: 5 }) + '<g class="ham">' + h + '</g>'; }
var JAR = 'M-88,0L-88,-170C-88,-236 -48,-258 0,-258C48,-258 88,-236 88,-170L88,0Z';
function jarFrame(b) { return K.path('M-62,0L-62,-206L62,-206L62,0', { w: 9 }) + K.path('M-62,0L-62,-206L62,-206L62,0', { w: 3, s: P.metal }) + (b ? K.path('M-20,-206l-6,16l12,12l-12,12l8,16M28,-206l6,16l-12,12l12,12l-4,22', { s: P.red, w: 6 }) + K.g(bell(), { y: -116, x: -2, cls: 'bl' }) : ''); }
function miniJar(b) { return jarFrame(b) + K.path(JAR, { f: P.glass, w: 0, o: .35 }) + K.path(JAR, { w: 7 }) + K.path('M-66,-60L-66,-168C-66,-196 -54,-216 -38,-226', { s: '#fff', w: 8, o: .9 }) + K.rect(-106, -2, 212, 18, { f: P.metal2, pr: 1, r: 4 }); }
function rig(s) {
  s.add(K.path('M724,458C760,440 800,470 886,442', { w: 17 }) + K.path('M724,458C760,440 800,470 886,442', { w: 8, s: '#6d6a78' }) + K.path('M530,460C512,466 496,460 480,456', { w: 17 }) + K.path('M530,460C512,466 496,460 480,456', { w: 8, s: '#6d6a78' }));
  s.add(K.rect(454, 440, 32, 28, { f: P.metal2, r: 4 })); var lever = s.add(K.rect(-6, -32, 12, 34, { f: P.accent, w: 4, r: 4 })); lever.set({ x: 470, y: 440, rot: 70 });
  s.add(K.rect(456, -60, 200, 62, { f: P.wood2, w: 5 }) + K.path('M478,6L478,492M478,6L628,6', { w: 6, s: P.sand }) + K.path('M478,6L478,492M478,6L628,6', { w: 2 }) + K.circ(478, 12, 15, { f: P.metal, w: 5 }) + K.circ(628, 12, 15, { f: P.metal, w: 5 })); var rope = s.add(K.path('M628,20L628,186', { w: 6, s: P.sand, cls: 'rp' }) + K.path('M628,20L628,186', { w: 2, cls: 'rp' })), crank = s.add(K.circ(0, 0, 19, { f: P.metal }) + K.line(0, 0, 15, 0, { w: 9 }) + K.circ(15, 0, 7, { f: P.accent, w: 4 }), 'mid'); crank.set({ x: 478, y: 496 });
  function lift(k) { var y = -158 * k; glass.set({ y: y }); [].forEach.call(rope.el.querySelectorAll('.rp'), function (e) { e.setAttribute('d', 'M628,20L628,' + (186 + y)); }); crank.set({ rot: 720 * k }); return [478 + Math.cos(k * 12.566) * 15, 496 + Math.sin(k * 12.566) * 15]; }
  var inner = s.add(K.g(jarFrame(1), { x: 628, y: 454 })), glass = s.add(K.g(K.path(JAR, { f: P.glass, w: 0, o: .3 }) + K.path(JAR, { w: 8 }) + K.path(JAR, { w: 2.5, s: P.white, o: .8 }) + K.path('M-66,-50L-66,-168C-66,-196 -54,-216 -38,-226M-50,-40L-50,-110', { s: '#fff', w: 8, o: .9 }) + K.circ(0, -268, 13, { f: P.glass }), { x: 628, y: 454 })); s.add(K.rect(520, 452, 216, 18, { f: P.metal2, pr: 1, r: 4 }));
  var mt = s.add(K.rect(738, 316, 142, 154, { f: P.accent2, pr: 1, r: 8 }) + K.gauge(809, 380, 52, { lo: 0, hi: 10, v: 8.8, ticks: 8 }) + K.text('quiet', 775, 459, { size: 26 }) + K.text('loud', 845, 459, { size: 26 })), pm = s.add(K.rect(890, 412, 98, 58, { f: P.blue, pr: 1, r: 8 }) + K.rect(900, 390, 30, 26, { f: P.metal, pr: 1 }) + '<g class="onoff"></g>');
  var ui = s.add(K.g(K.text('RING!', 0, 0, { size: 46, font: 'sign', f: P.hi }).replace('<text', '<text stroke="' + P.ink + '" stroke-width="10" paint-order="stroke" stroke-linejoin="round"'), {}), 'mid'), lv = 1, on = false; ui.set({ x: 628, y: 158 });
  function lab(t) { pm.q('.onoff').innerHTML = K.text('PUMP', 939, 378, { size: 26, f: P.paper }) + K.g(K.rect(-36, -18, 72, 36, { f: on ? P.green : P.ink, w: 4, r: 4 }) + K.text(on ? 'ON' : 'OFF', 0, 10, { size: 27, f: P.white }), { x: 939, y: 442 }); } lab();
  function level(v) { lv = v; mt.q('.needle').setAttribute('transform', 'rotate(' + (-120 + 240 * (.3 + 8.5 * v) / 10).toFixed(1) + ' 809 380)'); }
  function ringing(v) { ui.set({ op: v < .1 ? 0 : v, sc: .4 + .6 * v }); }
  var h = inner.q('.ham'), b = inner.q('.bl'); s.tick(function (t) { if (s.RM) return; h.setAttribute('transform', 'rotate(' + (8 + 8 * Math.sin(t * 52)).toFixed(1) + ' 30 62)'); b.setAttribute('transform', 'translate(' + (-2 + Math.sin(t * 52) * 1.6).toFixed(1) + ',-116)'); if (on) pm.set({ x: Math.sin(t * 40) * 1.5 }); });
  function go(a, z, ms) { return s.tween(ms, function (k) { var v = a + (z - a) * k; level(v); ringing(v); }); }
  return { lift: lift, glass: glass, ui: ui, level: level, ring: ringing, lever: lever,
    pump: function (v) { on = v; lab(); }, reset: function () { level(1); ringing(1); on = false; lab(); lever.set({ rot: 70 }); },
    pumpOut: function (ms) { on = true; lab(); s.sfx.buzz(); return go(1, .06, ms); }, letIn: function (ms) { on = false; lab(); s.sfx.fizz(); lever.to({ rot: 0 }, 200); return go(.06, 1, ms); },
    screen: function () { return s.add(K.path('M486,176L528,200L528,652L486,676Z', { f: P.glass, w: 0, o: .42 }) + K.path('M486,176L528,200L528,652L486,676Z', { w: 6 }) + K.path('M498,240L516,250M498,262L516,272', { s: '#fff', w: 5 }) + K.path('M474,682L500,672M518,654L544,660', { w: 10 }), 'fg'); } };
}
/* ---- air drawn as dots: every dot has the same size everywhere ---- */
var DOT = 6.5;
function dot(x, y, c) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + DOT + '" fill="' + (c || P.blue) + '" stroke="' + P.ink + '" stroke-width="2"/>'; }
function dotRow(a) { return a.map(function (q) { return dot(q[0], q[1]); }).join(''); }
function scatter(n, seed, gap, W, H, ok) { var r = K.rnd(seed), a = [], z = 0; while (a.length < n && z++ < 20000) { var x = r() * W, y = r() * H; if (!ok(x, y) || a.some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < gap; })) continue; a.push([x, y]); } return a; }
/* round window, centred on 0,0 */
function win(n, t) { var a = n === 1 ? [[112, 66]] : scatter(n, 23, 17, 184, 184, function (x, y) { return Math.hypot(x - 92, y - 92) < 80; }); return K.circ(0, 0, 96, { f: P.ink, w: 0 }) + K.circ(0, 0, 90, { f: P.white, w: 0 }) + K.g(dotRow(a), { x: -92, y: -92 }) + K.tag(t, 0, 124, { size: 27 }); }
function pull(h) { return K.rect(286, 70 + Math.min(h, 0) - Math.min(h, 0), 708, 348 + h, { f: P.paper, pr: 1 }) + K.rect(272, 58, 736, 20, { f: P.wood, pr: 1, r: 8 }); }
/* bell, air, ear. Dots swing along the line from bell to ear about their own places. */
function model(s, yc, layer) {
  var X0 = 392, XD = 912, H = 92, A = 10, LAM = 176, F = .85, cy = yc, n = s.add('', layer);
  var flesh = 'M986,' + (cy - 104) + 'L886,' + (cy - 104) + 'C846,' + (cy - 110) + ' 806,' + (cy - 78) + ' 816,' + (cy - 46) + 'C822,' + (cy - 26) + ' 842,' + (cy - 26) + ' 858,' + (cy - 22) + 'L934,' + (cy - 22) + 'L934,' + (cy + 22) + 'L858,' + (cy + 22) + 'C838,' + (cy + 28) + ' 838,' + (cy + 46) + ' 830,' + (cy + 62) + 'C826,' + (cy + 88) + ' 856,' + (cy + 96) + ' 886,' + (cy + 92) + 'L986,' + (cy + 92) + 'Z';
  var pts = scatter(140, 31, 21.5, XD - X0, H * 2, function (x, y) { var px = X0 + x, d = y - H; if (px < 416 && d > -24 && d < 70) return false; if (px > XD - 13 - 2) return false; if (px > 846) return Math.abs(d) < 14; if (px > 792) return Math.abs(d) < (846 - px) * .1 + 12; return true; }).map(function (q) { return [X0 + q[0], cy - H + q[1]]; }), mark = [0, 0, 0], best = [1e9, 1e9, 1e9]; [500, 620, 740].forEach(function (tx, m) { pts.forEach(function (q, i) { var d = Math.abs(q[0] - tx) + Math.abs(q[1] - cy) * 2; if (d < best[m]) { best[m] = d; mark[m] = i; } }); });
  n.html(K.rect(294, cy - 112, 692, 214, { f: '#eef4f2', w: 0 }) + '<g class="be">' + K.g(bell(true), { x: 346, y: cy - 8 }) + '</g><g class="dts">' + pts.map(function (q) { return dot(q[0], q[1]); }).join('') + '</g>' + K.path(flesh, { f: K.SKIN[2], w: 5 }) + K.path('M906,' + (cy - 78) + 'C870,' + (cy - 82) + ' 846,' + (cy - 70) + ' 846,' + (cy - 50), { w: 4, o: .6 }) + K.text('ear', 930, cy - 54, { size: 28 }) + '<path class="dr" stroke="' + P.accent + '" stroke-width="8" stroke-linecap="round" fill="none"/>' + K.line(XD, cy + 30, XD, cy + 112, { w: 4 }) + K.tag('ear drum', 908, cy + 132, { size: 28 }) + '<g class="bd"></g>');
  var dts = n.q('.dts').children, be = n.q('.be'), dr = n.q('.dr'), on = false, amp = 0, t0 = 0;
  function xi(x, t) { var d = x - X0, ph = t * F - d / LAM, lead = K.clamp(ph * 1.2, 0, 1); return A * amp * lead * Math.sin(ph * 6.28318); }
  function put(t) { for (var i = 0; i < pts.length; i++) dts[i].setAttribute('cx', (pts[i][0] + xi(pts[i][0], t)).toFixed(1)); be.setAttribute('transform', 'translate(' + (xi(X0, t) * .8).toFixed(1) + ',0)'); var w = xi(XD, t); dr.setAttribute('d', 'M' + XD + ',' + (cy - 21) + 'Q' + (XD + w * 1.5).toFixed(1) + ',' + cy + ' ' + XD + ',' + (cy + 21)); } put(0);
  var home = s.add('', layer);
  s.tick(function (t, dt) { if (!on) return; t0 += dt * (s.RM ? .35 : 1); put(t0); });
  var PL = [[346, cy + 84], [404, cy - 84], [610, cy - 84], [846, cy - 128], [956, cy]];
  return { n: n, run: function (v) { on = v; amp = v ? 1 : 0; t0 = s.RM ? 4 : 2.2; put(v ? t0 : 0); mark.forEach(function (i) { dts[i].setAttribute('fill', v ? P.accent : P.blue); }); home.html(v ? mark.map(function (i) { return K.path('M' + pts[i][0].toFixed(1) + ',' + (pts[i][1] - 24).toFixed(1) + 'l0,10M' + pts[i][0].toFixed(1) + ',' + (pts[i][1] + 14).toFixed(1) + 'l0,10', { s: P.accent, w: 5 }); }).join('') : ''); },
    badges: function (q) { n.q('.bd').innerHTML = q.map(function (c, i) { return K.circ(PL[c][0], PL[c][1], 24, { f: P.hi, w: 5 }) + K.text(i + 1, PL[c][0], PL[c][1] + 11, { size: 32 }); }).join(''); } };
}
function filmCard() { return K.g(K.rect(-82, -62, 164, 124, { f: P.ink, pr: 1, r: 5 }) + '<g transform="translate(-72,-52) scale(.637,.52)">' + film('P', true) + '</g>'); }

/* ---- the five film scenes, each 226 x 200 ---- */
function earMark(x, y, z) { return K.g(K.circ(0, 0, 21, { f: P.ink, w: 0 }) + K.path('M-8,13C-10,6 -5,3 -9,-3C-14,-17 12,-21 12,-4C12,4 4,5 3,11C1,17 -6,18 -8,13Z', { f: P.hi, w: 0 }) + K.path('M-3,-3C-4,-10 7,-10 6,-3C5,1 1,0 0,4', { w: 3 }), { x: x, y: y, sc: z || 1 }); }
function film(k, ic) {
  var id = 'fl' + k + (ic ? 'i' : '') + (K._fl = (K._fl || 0) + 1), T = function (t, x, y, f, z) { return ic ? '' : K.text(t, x, y, { size: z || 27, f: f || P.white }); }, r = K.rnd(k.charCodeAt(0)), s = '', i, st = function () { var q = ''; for (i = 0; i < 20; i++) q += K.circ(r() * 226, r() * 200, 1 + r() * 1.6, { f: P.paper, w: 0 }); return q; };
  if (k === 'P') s = K.rect(0, 0, 226, 200, { f: '#2a7f95', w: 0 }) + K.path('M0,16q14,-10 28,0t28,0t28,0t28,0t28,0t28,0t28,0t28,0t28,0', { s: '#8fd0d8', w: 4 }) + K.path('M-4,164C40,154 90,172 140,162S210,160 230,166L230,204L-4,204Z', { f: P.sand }) + '<g class="src">' + K.path('M60,92L30,168M60,92L92,168', { w: 8 }) + K.rect(38, 62, 46, 36, { f: P.accent2, pr: 1, r: 4 }) + K.rect(54, 98, 13, 42, { f: P.metal, w: 4 }) + K.path('M54,140L67,140L60.500,170Z', { f: P.metal2, w: 4 }) + K.path('M54,118l13,-8M54,132l13,-8', { w: 3 }) + '</g>' + K.path('M44,172q16,-12 34,0', { s: P.floor, w: 6 }) + '<g class="lis">' + K.path('M150,166l-6,-38M168,166l4,-38', { w: 15 }) + K.path('M150,166l-6,-38M168,166l4,-38', { w: 7, s: P.night }) + K.rect(174, 92, 16, 38, { f: P.accent2, w: 4, r: 6 }) + K.rect(138, 88, 40, 46, { f: '#2f4a8a', r: 9 }) + K.path('M142,100L118,118', { w: 15 }) + K.path('M142,100L118,118', { w: 7, s: '#2f4a8a' }) + K.circ(157, 72, 23, { f: P.metal }) + K.circ(152, 73, 15, { f: K.SKIN[2], w: 4 }) + K.circ(147, 72, 2.5, { f: P.ink, w: 0 }) + K.circ(157, 72, 2.5, { f: P.ink, w: 0 }) + K.path('M147,79q5,5 10,0', { w: 3 }) + earMark(200, 62) + '</g>' + [[176, 40, 5], [184, 28, 7]].map(function (q) { return K.circ(q[0], q[1], q[2], { f: '#8fd0d8', w: 3 }); }).join('') + T('water', 89, 52);
  if (k === 'Q') s = K.rect(0, 0, 226, 200, { f: '#0b0f20', w: 0 }) + st() + '<g class="src">' + (function () { var q = ''; for (i = 0; i < 20; i++) { var a = i / 20 * 6.283, z = i % 2 ? 24 : 44; q += (i ? 'L' : 'M') + (52 + Math.cos(a) * z).toFixed(1) + ',' + (128 + Math.sin(a) * z).toFixed(1); } return K.path(q + 'Z', { f: P.accent2, w: 4, s: P.accent }); })() + K.circ(52, 128, 16, { f: P.white, w: 0 }) + K.poly([[18, 92], [34, 84], [30, 100]], { f: P.accent, w: 3 }) + K.poly([[88, 158], [102, 150], [98, 168]], { f: P.accent, w: 3 }) + K.poly([[14, 158], [26, 166], [12, 172]], { f: P.accent, w: 3 }) + '</g><g class="lis">' + K.path('M128,112C146,78 212,84 218,114C212,144 146,148 128,112Z', { f: '#9fb3cc' }) + K.rect(150, 96, 52, 30, { f: '#fff6cf', w: 4, r: 3 }) + face(164, 113, 9.5, 1, 'smile') + face(188, 113, 9.5, 4, 'smile') + earMark(178, 64) + '</g>' + T('space', 96, 48);
  if (k === 'R') s = K.rect(0, 0, 226, 200, { f: '#a8b9cc', w: 0 }) + K.path('M0,34L226,34M76,34L76,158M150,34L150,158', { w: 3, o: .4 }) + K.rect(-4, 156, 234, 48, { f: '#6d7489' }) + K.path('M90,70a26,26 0 1,0 .1,0Z', { f: '#7d8aa4', w: 4 }) + K.path('M66,96l50,0M91,71l0,50', { w: 4 }) + '<g transform="translate(8,12)"><g class="src">' + K.rect(18, 66, 36, 14, { f: P.metal2, w: 4 }) + K.path('M22,66C22,34 50,34 50,66Z', { f: P.accent }) + K.path('M14,42l-8,-7M58,42l8,-7M36,30l0,-10', { s: P.accent, w: 5 }) + '</g></g><g class="lis">' + face(142, 116, 17, 2, 'oh', { body: P.blue }) + face(184, 112, 17, 5, 'oh', { body: P.green }) + earMark(198, 64) + '</g>' + K.rect(-4, 166, 234, 40, { f: '#6d7489', w: 4 }) + T('air inside', 128, 26, P.ink);
  if (k === 'S') s = K.rect(0, 0, 226, 200, { f: '#0b0f20', w: 0 }) + st() + K.path('M240,46L134,46C96,50 82,86 82,120C82,160 100,188 134,192L240,192Z', { f: '#8f95a8', w: 5 }) + K.path('M240,62L138,62C110,66 98,92 98,120C98,150 112,172 138,176L240,176Z', { f: '#f3e7c6', w: 4 }) + '<g class="lis">' + face(142, 106, 15, 3, 'oh', { body: P.accent2 }) + face(194, 102, 15, 0, 'oh', { body: P.violet }) + earMark(168, 82, .8) + '</g>' + K.path('M101,133L230,133L230,173L138,173C118,171 104,154 101,133Z', { f: '#f3e7c6', w: 0 }) + T('air inside', 168, 158, P.ink, 25) + K.path('M26,154l-7,28M40,154l6,28', { w: 17 }) + K.path('M26,154l-7,28M40,154l6,28', { w: 9, s: P.white }) + K.rect(14, 108, 38, 50, { f: P.white, r: 10 }) + K.circ(33, 88, 22, { f: P.white }) + K.circ(38, 88, 15, { f: K.SKIN[3], w: 4 }) + K.path('M26,80l24,5', { w: 4 }) + K.circ(36, 86, 5, { f: P.ink, w: 0 }) + K.circ(46, 88, 2.5, { f: P.ink, w: 0 }) + K.path('M36,97q6,4 10,0', { w: 3 }) + '<g class="src">' + K.path('M42,122L58,116', { w: 15 }) + K.path('M42,122L58,116', { w: 7, s: P.white }) + K.line(58, 130, 64, 96, { w: 7 }) + K.g(K.rect(-13, -8, 30, 17, { f: P.metal, w: 4, r: 2 }), { x: 66, y: 95, rot: 8 }) + '</g>' + T('space', 86, 32);
  if (k === 'T') { var hull = function (x, f) { return K.path('M' + x + ',86C' + x + ',56 ' + (x + 94) + ',56 ' + (x + 94) + ',86L' + (x + 94) + ',206L' + x + ',206Z', { f: f, w: 5 }) + K.path('M' + (x + 11) + ',92C' + (x + 11) + ',72 ' + (x + 83) + ',72 ' + (x + 83) + ',92L' + (x + 83) + ',186L' + (x + 11) + ',186Z', { f: '#f3e7c6', w: 4 }); }; s = K.rect(0, 0, 226, 200, { f: '#0b0f20', w: 0 }) + st() + hull(10, P.accent) + hull(122, '#8f95a8') + face(59, 108, 15, 4, 'smile', { body: P.violet }) + K.rect(12.5, 184, 89, 24, { f: P.accent, w: 0 }) + K.line(21, 186, 93, 186, { w: 4 }) + '<g class="src">' + K.path('M36,148L82,148L76,182L42,182Z', { f: P.accent2 }) + K.ell(59, 148, 23, 7, { f: P.paper, w: 4 }) + K.path('M40,150l8,30M78,150l-8,30', { w: 3 }) + '</g>' +  K.path('M44,122L52,146M74,122L66,146', { w: 6 }) + '<g class="lis">' + face(152, 136, 15, 1, 'flat', { body: P.green }) + face(186, 142, 15, 5, 'flat', { body: P.blue }) + earMark(169, 102, .86) + '</g>' + K.rect(124.5, 184, 89, 24, { f: '#8f95a8', w: 0 }) + K.line(133, 186, 205, 186, { w: 4 }) + K.line(113, 52, 113, 90, { s: P.hi, w: 4 }) + K.path('M106,82L113,94L120,82', { s: P.hi, w: 4 }) + T('space', 113, 42); }
  return '<clipPath id="' + id + '"><rect width="226" height="200" rx="4"/></clipPath><g clip-path="url(#' + id + ')">' + s + '</g>' + K.rect(0, 0, 226, 200, { w: 6, r: 4 }) + (ic ? '' : K.rect(-3, -3, 42, 42, { f: P.hi, w: 5, r: 4 }) + K.text(k, 18, 29, { size: 32, font: 'sign' }));
}

/* =============== CHAPTER 2: FLASH, THEN BANG =============== */
function CH2() { return { beats: [

/* 1. a flash, and no bang */
function (s) {
  s.bg('field', L.sky('dusk', { sun: false }));
  var C = storm(s, 850, 326); s.add(K.hills(492, 62, 4.6, '#31497a') + K.tent(1150, 566, 260, 280) + K.tent(150, 566, 230, 250, { a: P.blue }) + K.grass(556, 210, { f: '#4a7d62' }), 'bg'); wheel(s, 424, 302, 166, { speed: .2, foot: 572 }); s.add(K.bulbs(-30, 30, 1310, 30, 26, 24));
  var w = s.add(watch()), g = s.actor('Mr Gale', { x: 590, y: 684, sc: .8, pose: 'rest', mood: 'happy' }), t = s.actor('Tamsin', { x: 766, y: 680, sc: .84, mood: 'think' }), o = s.actor('Otis', { x: 920, y: 680, sc: .9, dir: -1, mood: 'shock' }); w.set({ x: 880, y: 170 }); watchSet(w, 0); o.look(850, 360); t.look(900, 300);
  return { alt: 'Dusk at the fair. The big wheel turns, full of people. Far away, over a hill, dark clouds light up with one bright flash. A large stopwatch in the corner reads 0 seconds.',
    enter: function () { s.wait(500).then(function () { return C.flash(); }); },
    say: function () { g.pose('point'); s.wait(1300).then(function () { g.pose('wave'); o.turn(-1); }); },
    cap: function () { t.turn(1); o.turn(-1); g.pose('hips'); },
    do: function (done) { s.tap({ x: 880, y: 170, r: 92 }, 'The stopwatch', function () { s.sfx.click(); s.tween(2400, function (k) { watchSet(w, k * 12); }, 'lin').then(done); t.look(880, 170); g.look(880, 170); }); } };
},

/* 2. thunder at 21 seconds: everyone down */
function (s) {
  s.bg('gate', L.sky('storm') + K.hills(486, 60, 2, '#3d5273') + K.tent(1170, 566, 250, 270) + K.grass(556, 210, { f: '#426f5c' }));
  var W = wheel(s, 448, 262, 178, { speed: .2, foot: 600 }), lamps = s.add(K.bulbs(-30, 26, 1310, 26, 26, 22)), w = s.add(watch()); w.set({ x: 850, y: 158, sc: .94 }); watchSet(w, 12);
  s.add(K.rect(842, 380, 16, 200, { f: P.wood2, w: 5 }) + K.board(714, 256, 272, 140, { f: P.hi }) + K.text('HEAR THUNDER?\nCLOSE THE RIDE.\nGO INDOORS.', 850, 299, { size: 29, lh: 39 }));
  s.add(K.rect(674, 500, 24, 130, { f: P.ink, pr: 1 }) + K.rect(634, 424, 104, 104, { f: P.metal, pr: 1, r: 8 })); var b = s.add(K.circ(0, 0, 39, { f: P.ink, w: 0 }) + '<g class="cap">' + K.circ(0, -5, 35, { f: P.red, w: 5 }) + K.path('M-20,-14A24,24 0 0,1 -2,-28', { s: P.white, w: 5 }) + '</g>'); b.set({ x: 686, y: 476 });
  var t = s.actor('Tamsin', { x: 860, y: 672, sc: .88, mood: 'calm', layer: 'fg' }), o = s.actor('Otis', { x: 574, y: 676, sc: .92, mood: 'worried', layer: 'fg' });
  return { alt: 'The stopwatch stops at 21 seconds. A long, low rumble shakes the lamps. Tamsin points to a sign. It says: Hear thunder? Close the ride. Go indoors. Next to it is a big red button.',
    enter: function () { s.tween(1100, function (k) { watchSet(w, 12 + 9 * k); }, 'lin').then(function () { s.sfx.click(); s.sfx.boom(); o.mood('shock'); o.hop(1); s.quake(9, 1100); var r = s.add(K.g(K.text('RUMBLE', 0, 0, { size: 50, font: 'sign', f: P.paper }).replace('<text', '<text stroke="' + P.ink + '" stroke-width="12" paint-order="stroke" stroke-linejoin="round"'), { x: 470, y: 130, rot: -4 }), 'fx'); s.tween(1500, function (k) { lamps.set({ x: Math.sin(k * 60) * 6 * (1 - k), y: Math.cos(k * 50) * 4 * (1 - k) }); r.set({ x: Math.sin(k * 70) * 5 * (1 - k), op: k > .8 ? (1 - k) * 5 : 1 }); }, 'lin').then(function () { r.del(); }); }); },
    say: function () { t.mood('cross'); t.pose('pointup'); t.look(850, 320); },
    do: function (done) { t.pose('rest'); o.pose('think'); s.tap({ x: 686, y: 474, r: 50 }, 'The red button', function () { b.q('.cap').setAttribute('transform', 'translate(0,6)'); s.sfx.buzz(); o.pose('wave'); o.mood('calm'); t.pose('point'); W.force = true; W.speed = 2.1; var gone = {};
      s.tick(function () { W.cars.forEach(function (c, i) { if (gone[i] || c.low < .9) return; gone[i] = 1; c.q('.ppl').innerHTML = ''; runner(s, c.x, 606, i * 2 + 1, 0); runner(s, c.x - 34, 606, i + 3, 1); }); });
      s.wait(3100).then(function () { W.speed = 0; W.cars.forEach(function (c) { c.q('.ppl').innerHTML = ''; }); s.sfx.clank(); var g = s.add(K.tag('CLOSED', 448, 262, { size: 46, font: 'sign', bg: P.red, f: P.white, pad: 16 }), 'fx'); g.pop(); return s.wait(900); }).then(done); }); } };
},

/* 3. the hammer film */
function (s) {
  hall(s); board(s, 400, 86, 440, 190); folk(s);
  var g = s.actor('Mr Gale', { x: 362, y: 690, sc: .8, layer: 'fg', pose: { f: [.2, -1.02], b: [-.12, .9] }, mood: 'happy' }), t = s.actor('Tamsin', { x: 808, y: 680, sc: .88, dir: -1, layer: 'fg', pose: 'rest' }), tb = s.add(K.g(K.rect(-104, -72, 208, 144, { f: P.ink, pr: 1, r: 10 }) + K.g(clip(0), { x: -92, y: -60, sc: [1.165, 1.155] }), {}), 'fg'); tb.set({ x: 656, y: 430 }); tb.hide();
  var D = null, sheet = s.add(pull(300), 'fx'); sheet.set({ y: -820 });
  return { tall: true, alt: 'Inside the village hall. The walls are brick, the doors are shut and rain runs down the window. Everyone sits well away from them, safe and dry. Tamsin has a film of a hammer that hits a metal pad. Then a side view shows the hammer on the left, the camera on the right, and a double arrow marked 340 metres between them. Below it is a film strip with four pictures, 0, 1, 2 and 3 seconds. Only the first is filled.',
    say: function (j) { if (j === 0) { g.pose({ f: [.2, -1.02], b: [-.12, .9] }); } else { g.mood('think'); g.pose('think'); tb.pop(); t.at(762, 498, 'f'); g.look(660, 430); } },
    task: function () { s.L.fg.style.display = 'none'; sheet.to({ y: 0 }, 380, 'out'); D = film340(s); },
    build: { label: 'Play the film', mount: function (w) { w.text('Drag CLANG onto one of the four pictures. Then play the film.'); D.arm(); }, check: function () { return D.play(); }, solve: function () { D.put(1); } },
    right: function () { D.full(); } };
},

/* 4. so how far did it come? */
function (s) {
  hall(s); board(s, 300, 78, 680, 112); folk(s); s.add(K.text('First flash: 8:30.\nThunder 21 seconds later.', 640, 124, { size: 33, lh: 44 }));
  var st = s.add(K.g(strip([clip(0) + noEar(132, 26), clip(1), clip(2), clip(2)]), { x: 289, y: 202 }) + K.g(clang(1), { x: 289 + 14 + 172 + 79, y: 202 + 82 })), row = null;
  var g = s.actor('Mr Gale', { x: 354, y: 706, sc: .8, layer: 'fg', mood: 'happy', pose: 'rest' }), o = s.actor('Otis', { x: 800, y: 690, sc: .94, dir: -1, layer: 'fg', mood: 'think' });
  return { alt: 'The film strip is full. At 0 seconds the hammer lands, with a crossed-out ear. At 1 second there is a big clang. The whiteboard says: First flash 8:30. Thunder 21 seconds later.',
    say: function (j) { if (j === 0) { g.pose({ f: [.2, -1.02], b: [-.12, .9] }); g.mood('shock'); g.hop(1); } else { o.pose('shrug'); o.mood('happy'); g.pose('think'); } },
    task: function () { o.pose('think'); },
    right: function () { if (row) return; st.hide(200); row = s.add(K.rect(290, 212, 700, 150, { f: P.white, pr: 1, r: 4 }) + K.g(bolt(0, 0, .95), { x: 960, y: 290 }) + tinyFair(330, 318, .9)); for (var i = 0; i < 7; i++) (function (i) { var q = s.add(K.rect(378 + i * 78, 250, 74, 82, { f: i % 2 ? P.hi : P.accent2, w: 4 }) + K.text('1 km', 415 + i * 78, 284, { size: 28 }) + K.text('3 s', 415 + i * 78, 320, { size: 28 })); q.hide(); s.wait(150 + i * 130).then(function () { q.pop(); s.sfx.pop(); }); })(i); o.pose('up'); o.mood('happy'); o.hop(2); g.mood('shock'); } };
},

/* 5. the gaps get shorter */
function (s) {
  hall(s); board(s, 290, 70, 700, 366); folk(s, true); var M = stormMap(442, 236, 18, [0], .58); s.add(M.svg + K.text('1 ring = 1 km', 442, 418, { size: 28 })); var marks = s.add('');
  s.add(K.grid(604, 92, [['Flash at', 126], ['Gap between\nflash and thunder', 248]], [['8:30', '21 s'], ['8:36', '15 s'], ['8:42', '9 s']], { size: 29, hs: 27, rh: 50 }));
  var o = s.actor('Otis', { x: 764, y: 690, sc: .94, layer: 'fg', mood: 'worried' }), t = s.actor('Tamsin', { x: 912, y: 690, sc: .88, dir: -1, layer: 'fg', mood: 'calm' }), ov = null; o.pose(EARS);
  function show(ms) { marks.html(''); return [1, 2].reduce(function (p, i) { return p.then(function () { marks.html(M.mark(1) + (i === 2 ? M.mark(2) : '')); s.sfx.zap(); return s.wait(ms); }); }, s.wait(1)); }
  function wipe() { if (ov) { ov.del(); ov = null; } marks.html(''); }
  return { alt: 'A map on the whiteboard. The fair is in the middle, with a ring for each kilometre. One lightning mark sits on the 7 kilometre ring. A table lists three flashes. Flash at 8:30, gap 21 seconds. Flash at 8:36, gap 15 seconds. Flash at 8:42, gap 9 seconds. Otis has his hands over his ears.',
    enter: function () { s.sfx.boom(); s.quake(6, 400); o.hop(1); },
    task: function () { o.pose('think'); },
    choose: function (i, op, shown) {
      wipe(); if (shown) { marks.html(M.mark(1) + M.mark(2)); return; }
      if (i === 1) return show(500);
      if (i === 0) { ov = think(s, 640, 252, 690, 352, K.path('M-180,40L170,40', { w: 5 }) + K.g(clang(1), { x: 96, y: -8 }) + K.g(tink(), { x: -96, y: 4 }) + K.arrow(170, 40, 214, 40, { w: 8 }) + K.text('loud in front?', 0, 84, { size: 32 })); return s.wait(800).then(function () { ov.del(); ov = s.add(twoClips(), 'fx'); ov.pop(); s.sfx.clank(); return s.wait(1400); }).then(function () { wipe(); return show(150); }); }
      ov = think(s, 640, 252, 690, 352, K.g(K.cloud(0, 0, 1.5, { f: '#8d98b4', dark: 1 }), { x: 0, y: -6 }) + K.rect(-46, 20, 92, 22, { f: P.metal, w: 4, r: 3 }) + K.text('BANG', 0, 2, { size: 38, font: 'sign', f: P.hi }).replace('<text', '<text stroke="' + P.ink + '" stroke-width="9" paint-order="stroke" stroke-linejoin="round"') + K.text('shut in?', 0, 90, { size: 32 })); return s.wait(800).then(function () { ov.del(); ov = s.add(K.rect(292, 72, 696, 362, { f: P.white, pr: 1, r: 4 }) + K.g(bolt(0, 0, 1.1), { x: 420, y: 226 }) + K.g(K.cloud(0, 0, 1.25, { f: '#aab3ca' }), { x: 630, y: 232 }) + tinyFair(872, 300, 1.25) + '<g class="arc"></g>', 'fx'); var a = ov.q('.arc'); return s.tween(1200, function (k) { a.innerHTML = arcs(450 + k * 372, 232, 60); }, 'lin'); }).then(function () { wipe(); return show(150); });
    },
    right: function () { o.mood('shock'); t.pose('pointup'); } };
},

/* 6. the graph is not a hill */
function (s) {
  hall(s); board(s, 284, 70, 712, 410); var T0 = [0, 6, 12, 18, 30, 36], D0 = [7, 5, 3, 2, 4, 6], GAP = [[0, 21], [6, 15], [12, 9], [18, 6], [30, 12], [36, 18]], cl = function (v) { var m = 30 + v; return (m >= 60 ? 9 : 8) + ':' + ('0' + m % 60).slice(-2); };
  var A = K.axes({ x: 404, y: 340, w: 386, h: 228, x0: 0, x1: 36, y0: 0, y1: 8, xt: [0, 6, 12, 18, 24, 30, 36], yt: [0, 1, 2, 3, 4, 5, 6, 7, 8], xf: cl, yf: function (v) { return v % 2 ? '' : v; }, grid: true, padl: 116, padt: 36, padb: 134, yl: 'distance from\nthe fair (km)', yoff: 84, xl: 'time of flash (evening)' }), pts = T0.map(function (t, i) { return [t, D0[i]]; });
  s.add(A.svg + K.rect(292, 418, 530, 50, { f: P.hi, w: 0 }) + K.line(290, 418, 824, 418, { w: 3 }) + K.text('gap', 342, 453, { size: 28 }) + GAP.map(function (q) { return K.text(q[1] + ' s', A.X(q[0]), 453, { size: 27, id: 'gp' + q[0] }); }).join('')); var hi = s.add(''); s.add(A.line(pts) + pts.map(function (p) { return K.circ(A.X(p[0]), A.Y(p[1]), 8, { f: P.paper, w: 5 }); }).join(''));
  var M = stormMap(911, 156, 9, [0, 1, 2, 3, 4, 5], .36); s.add(K.rect(832, 76, 158, 246, { f: P.white, pr: 1, r: 4 }) + M.svg + K.text('1 ring\n= 1 km', 910, 268, { size: 28, lh: 34 }));
  s.add(wallClock(930, 392, 52, 9, 10));
  var g = s.actor('Mr Gale', { x: 560, y: 790, sc: .78, layer: 'fg', mood: 'happy' }), t = s.actor('Tamsin', { x: 912, y: 742, sc: .88, dir: -1, layer: 'fg', mood: 'think' }), cane = s.add('', 'fx'), ov = null, tr = false;
  function pt(k) { var x = k * 36, i = 0; while (i < 4 && x > T0[i + 1]) i++; return [A.X(x), A.Y(K.lerp(D0[i], D0[i + 1], (x - T0[i]) / (T0[i + 1] - T0[i])))]; }
  function tip(k) { var p = pt(k), h = [610, 560]; g.at(h[0], h[1], 'f', 1); cane.html(K.line(h[0], h[1], p[0], p[1], { w: 10 }) + K.line(h[0], h[1], p[0], p[1], { w: 4, s: P.wood }) + K.circ(p[0], p[1], 7, { f: P.accent2, w: 4 })); }
  function read(n) { return pts.slice(3, 3 + n).map(function (p, i) { var q = [3, 4, 5][i]; return K.path('M' + A.X(p[0]) + ',' + A.Y(p[1]) + 'L' + A.X(0) + ',' + A.Y(p[1]), { s: P.green, w: 6, dash: '13 9' }) + K.rect(A.X(p[0]) - 29, 423, 58, 40, { s: P.green, w: 5, r: 6 }) + M.reach(q); }).join(''); }
  function clear() { if (ov) { ov.del(); ov = null; } hi.html(''); }
  function real() { return [1, 2, 3].reduce(function (p, n) { return p.then(function () { hi.html(read(n)); s.sfx.pop(); return s.wait(350); }); }, s.wait(1)); }
  return { alt: 'A line graph on the whiteboard. Across is the time of each flash, from 8:30 to 9:06 in the evening. Up is the distance from the fair in kilometres. The points are 8:30, 7; 8:36, 5; 8:42, 3; 8:48, 2; 9:00, 4; 9:06, 6. Under it are the gaps: 21, 15, 9, 6, 12 and 18 seconds. A map beside it has six lightning marks. The clock shows ten past nine.',
    enter: function () { tip(0); },
    say: function () { tr = true; s.tween(3400, function (k) { if (tr) tip(k); }, 'lin'); },
    task: function () { tr = false; cane.hide(); g.pose('think'); },
    choose: function (i, op, shown) {
      clear(); if (shown) { hi.html(read(3)); return; } if (i === 0) return real();
      if (i === 1) { var d = 'M' + A.X(0) + ',' + A.Y(0) + pts.map(function (p) { return 'L' + A.X(p[0]) + ',' + A.Y(p[1]); }).join('') + 'L' + A.X(36) + ',' + A.Y(0) + 'Z'; ov = s.add(K.path(d, { f: P.grass, w: 5, dash: '14 11', o: .9 }) + K.tree(A.X(4), A.Y(5.6), .3) + K.tree(A.X(32.5), A.Y(4.8), .3) + '<g class="c">' + K.cloud(0, -24, .5, { f: '#8d98b4', dark: 1 }) + '</g>', 'fx'); var c = ov.q('.c'); return s.tween(1100, function (k) { var p = pt(.5 + k * .5); c.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')'); }, 'lin').then(function () { return ov.hide(250); }).then(real); }
      ov = think(s, 600, 212, 330, 190, K.gauge(-70, 4, 70, { lo: 0, hi: 10, v: 3, ticks: 6 }) + K.cloud(84, -6, .62, { f: '#8d98b4', dark: 1 }) + K.path('M24,-36l-26,0M22,-12l-34,0M24,12l-26,0', { w: 6 }) + K.text('faster?', 88, 62, { size: 30 })); var nd = ov.q('.needle'); return s.tween(950, function (k) { nd.setAttribute('transform', 'rotate(' + (-48 + 140 * k) + ' -70 4)'); }).then(function () { return ov.hide(200); }).then(real);
    },
    right: function () { g.mood('shock'); t.mood('happy'); t.pose('wave'); } };
},

/* 7. not yet */
function (s) {
  hall(s); var bd = s.add(K.rect(394, 84, 424, 130, { f: P.hi, pr: 1, r: 4 }) + K.text('WAIT 30 MINUTES\nAFTER THE LAST\nTHUNDER.', 606, 124, { size: 32, lh: 38 })), dg = null; folk(s, true); s.add(wallClock(925, 176, 54, 9, 10));
  var g = s.actor('Mr Gale', { x: 500, y: 690, sc: .8, layer: 'fg', mood: 'happy' }), t = s.actor('Tamsin', { x: 850, y: 686, sc: .88, dir: -1, layer: 'fg', mood: 'cross', pose: { f: [.98, -.08], b: [-.98, -.08] } });
  g.hold(K.g(K.line(0, 0, 0, -56, { w: 10 }) + K.rect(-74, -116, 148, 64, { f: P.green, pr: 1, r: 4 }) + K.text('OPEN', 0, -71, { size: 42, font: 'sign', f: P.white }), {}), { x: 0, y: 0 }); g.pose({ f: [.72, -.05], b: [-.4, .6] }, 0);
  return { alt: 'The hall clock shows ten past nine. Mr Gale runs for the door with a sign that says Open. Tamsin stands in the way with her arms out. A notice says: Wait 30 minutes after the last thunder.',
    enter: function () { g.x = 380; g.walk(560, { speed: 420 }).then(function () { g.mood('shock'); g.rot = -7; return g.to({ rot: 0 }, 300); }); },
    say: function (j) { if (j === 1) { t.pose('hips'); t.mood('calm'); g.mood('think'); g.hold(K.g(K.rect(-52, -38, 104, 76, { f: P.white, pr: 1, r: 3 }), {}), { x: 20, y: -12 }); g.pose({ f: [.8, .3], b: [.3, .5] }); g.hold(K.g(K.rect(-5, -40, 10, 50, { f: P.accent, w: 4 }) + K.path('M-5,10l5,12l5,-12z', { f: P.paper, w: 3 }), { rot: 30 }), { hand: 'b' }); } },
    model: function () { bd.hide(); dg = s.add(K.rect(392, 78, 440, 176, { f: P.white, pr: 1, r: 4 }) + K.g(bolt(0, 0, .8), { x: 436, y: 150 }) + tinyFair(776, 190, 1) + K.g('', {}) + '<g class="li"></g><g class="so"></g>' + K.text('light', 606, 122, { size: 28 }) + K.text('sound', 606, 236, { size: 28 })); dg.q('.li').innerHTML = K.arrow(470, 142, 732, 142, { c: P.hi, w: 11 }); var so = dg.q('.so'); s.tween(2600, function (k) { so.innerHTML = arcs(480 + k * 250, 186, 34); }, 'lin'); g.mood('happy'); t.mood('happy'); } };
},

/* 8. the singer on the screen */
function (s) { var S = field(s), o = s.actor('Otis', { x: 920, y: 704, sc: .96, dir: -1, mood: 'shock' });
  return { alt: 'Night, with a clear sky. The big wheel turns again, covered in lights. On the left, far away, a tiny singer stands on a stage beside the loudspeakers. On the right, at the back of the crowd, a big screen shows her face. A cable carries the picture from the stage to the screen. A double arrow marked 340 metres runs from the loudspeakers to the back of the crowd.',
    say: function () { o.pose({ f: [.5, -.62], b: [-.12, .9] }); o.look(864, 210); },
    task: function () { o.pose('think'); o.mood('think'); },
    choose: function (i, op, shown) { S.mode(0, 0); if (shown) return S.mode(3, 1); if (i === 2) { S.mode(3, 1); return s.wait(1900); } S.mode(i + 1, 0); return s.wait(1900).then(function () { S.mode(i + 1, 1); return s.wait(500); }); },
    right: function () { o.mood('happy'); o.pose('up'); } };
},

/* 9. one storm */
function (s) {
  var S = field(s, true); S.mode(3, 1); S.dance = true; var o = s.actor('Otis', { x: 920, y: 704, sc: .96, dir: -1, mood: 'happy', pose: 'up' }), g = s.actor('Mr Gale', { x: 560, y: 680, sc: .8, mood: 'happy' });
  var po = s.add('', 'fx'), P1 = K.rect(-96, -62, 192, 124, { f: P.paper, pr: 1 }) + K.text('TWO\nSTORMS', 0, -8, { size: 40, font: 'sign', lh: 44 }), cut = 'M0,-70L10,-44L-8,-20L9,6L-9,30L6,70'; var torn = false;
  function half(l) { var id = 'tr' + l + (K._tr = (K._tr || 0) + 1); return '<clipPath id="' + id + '"><path d="' + cut + (l ? 'L-130,70L-130,-70Z' : 'L130,70L130,-70Z') + '"/></clipPath><g class="h' + l + '"><g clip-path="url(#' + id + ')">' + P1 + '</g>' + K.path(cut, { w: 4 }) + '</g>'; }
  po.html(half(1) + half(0)); po.set({ x: 560, y: 574 }); g.pose({ f: [.62, .22], b: [-.62, .22] }, 0);
  function tear(k) { po.q('.h1').setAttribute('transform', 'translate(' + -46 * k + ',' + 8 * k + ') rotate(' + -20 * k + ')'); po.q('.h0').setAttribute('transform', 'translate(' + 46 * k + ',' + 8 * k + ') rotate(' + 20 * k + ')'); }
  return { alt: 'On the big screen the singer\u2019s lips and the words now match. The crowd at the back dances. The big wheel turns under the stars. Mr Gale tears up a poster that says: Two storms.',
    say: function (j) { if (j === 0) { o.hop(2); } else if (!torn) { torn = true; s.sfx.paper(); g.pose({ f: [.98, .1], b: [-.98, .1] }, 500); s.tween(500, tear); } },
    do: function (done) { if (!torn) tear(1); s.tap({ x: 610, y: 205, r: 110 }, 'The big wheel', function () { S.w.force = true; S.w.speed = 1.6; s.sfx.win(); o.hop(3); g.pose('up'); po.to({ y: 900 }, 500, 'in').then(function () { po.hide(); }); s.confetti(610, 300, 30); s.wait(1700).then(done); }); } };
}
] }; }

/* ---------------- pieces for chapter 2 ---------------- */
function bolt(x, y, z, f) { return K.g(K.path('M6,-44L-22,6L-4,4L-14,44L22,-12L4,-10L22,-44Z', { f: f || P.hi, w: z < .4 ? 1.7 / z : z < .7 ? 2.6 / z : 5 / Math.sqrt(z) }), { x: x, y: y, sc: z }); }
function watch() { var s = K.rect(-13, -104, 26, 26, { f: P.metal, r: 4 }) + K.g(K.rect(-9, -98, 18, 18, { f: P.metal, r: 4 }), { rot: 40 }) + K.circ(0, 0, 82, { f: P.metal, pr: 1, w: 6 }) + K.circ(0, 0, 68, { f: P.white, w: 5 }), i, a; for (i = 0; i < 60; i += 5) { a = i * 6 * Math.PI / 180; s += K.line(Math.sin(a) * 62, -Math.cos(a) * 62, Math.sin(a) * (i % 15 ? 53 : 47), -Math.cos(a) * (i % 15 ? 53 : 47), { w: i % 15 ? 4 : 6 }); } return s + '<g class="wh">' + K.path('M-4,12L0,-56L4,12Z', { f: P.accent, w: 3.5, s: P.accent }) + '</g>' + K.circ(0, 0, 7, { f: P.ink, w: 0 }) + K.rect(-46, 52, 92, 42, { f: P.white, w: 5, r: 5 }) + K.text('0 s', 0, 84, { size: 34, cls: 'wt' }); }
function watchSet(n, v) { n.q('.wh').setAttribute('transform', 'rotate(' + (v * 6).toFixed(1) + ')'); n.q('.wt').textContent = Math.floor(v + .001) + ' s'; }
function storm(s, x, y) { var d = function (f) { return K.cloud(-92, 14, 1, { f: f, dark: 1 }) + K.cloud(88, 18, 1.05, { f: f, dark: 1 }) + K.cloud(0, -14, 1.3, { f: f, dark: 1 }); }, n = s.add(K.g(bolt(0, 88, 1.5) + '', { x: x, y: y }), 'bg'), c = s.add(K.g(d('#55607f'), { x: x, y: y })), l = s.add(K.g(d('#fff0bd'), { x: x, y: y })), sky = s.add(K.rect(-40, -40, 1360, 800, { f: '#fff6d8', w: 0 }), 'fx'); sky.el.style.pointerEvents = 'none'; n.set({ op: 0 }); l.set({ op: 0 }); sky.set({ op: 0 }); return { flash: function () { n.set({ op: 1 }); l.set({ op: 1 }); return s.tween(1500, function (k) { sky.set({ op: .55 * Math.max(0, 1 - k * 3) }); l.set({ op: k < .35 ? 1 : 1 - (k - .35) / .65 * .55 }); n.set({ op: k < .5 ? 1 : 1 - (k - .5) * 2 }); }, 'lin'); } }; }
function runner(s, x, y, k, d) { var n = s.add('', 'mid'), c = [P.accent, P.blue, P.green, P.accent2, P.violet][k % 5]; n.html(K.g('<g class="lg"></g>' + face(0, -74, 17, k, 'smile', { body: c }), {})); var t0 = d * .3, lg = n.q('.lg'); s.tween(2600, function (q, r) { var xx = x + r * (1360 - x), p = r * 60 + d; n.set({ x: xx, y: y - Math.abs(Math.sin(p)) * 7 }); lg.innerHTML = K.path('M-9,-30L' + (-9 + Math.sin(p) * 15) + ',0M9,-30L' + (9 - Math.sin(p) * 15) + ',0', { w: 12 }); }, 'lin').then(function () { n.del(); }); }

/* ---- the village hall ---- */
function hall(s) {
  var w = '', r = K.rnd(12), i, j; for (j = 0; j < 15; j++) { w += 'M-40,' + (j * 34 - 20) + 'L1320,' + (j * 34 - 20); for (i = -1; i < 17; i++) w += 'M' + (i * 84 + (j % 2) * 42) + ',' + (j * 34 - 20) + 'l0,34'; }
  var wet = function (x, y, a, b) { var d = ''; for (i = 0; i < 16; i++) { var q = x + r() * a, v = y + r() * b; d += 'M' + q.toFixed(0) + ',' + v.toFixed(0) + 'l-6,20'; } return K.rect(x, y, a, b, { f: '#33415f', w: 0 }) + K.hills(y + b - 20, 20, 2, '#26324c') + K.path(d, { s: '#a9bdd8', w: 4 }); }, curt = function (x, y, h) { return K.path('M' + x + ',' + y + 'L' + (x + 34) + ',' + y + 'C' + (x + 30) + ',' + (y + h * .5) + ' ' + (x + 24) + ',' + (y + h * .8) + ' ' + (x + 4) + ',' + (y + h) + 'L' + (x - 6) + ',' + (y + h) + 'Z', { f: P.accent2, pr: 1 }); };
  s.bg('hall', K.rect(-40, -40, 1360, 540, { f: '#b9694f', w: 0 }) + K.path(w, { s: '#8f4a3a', w: 3, o: .7 }) + K.rect(-40, 470, 1360, 20, { f: P.wood2, w: 5 }) + K.planks(490, 270, { f: '#a8744a' }) + K.window(60, 150, 150, 190, wet(60, 150, 150, 190)) + curt(44, 136, 226) + K.window(300, 128, 70, 120, wet(300, 128, 70, 120)) +
    K.rect(862, 250, 128, 226, { f: P.paper, pr: 1 }) + K.rect(874, 262, 104, 214, { f: '#3a6a5a' }) + K.line(926, 262, 926, 476, { w: 5 }) + K.rect(882, 276, 36, 60, { f: '#33415f', w: 4 }) + K.rect(934, 276, 36, 60, { f: '#33415f', w: 4 }) + K.rect(890, 376, 72, 12, { f: P.metal, w: 4, r: 4 }) +
    K.rect(1040, 190, 220, 16, { f: P.wood, pr: 1 }) + [1070, 1120, 1170, 1220].map(function (x, i) { return K.line(x, 206, x, 222, { w: 7 }) + K.path('M' + (x - 22) + ',330C' + (x - 24) + ',260 ' + (x - 12) + ',226 ' + x + ',222C' + (x + 12) + ',226 ' + (x + 24) + ',260 ' + (x + 22) + ',330Z', { f: [P.accent2, P.blue, P.green, P.accent][i], pr: 1 }); }).join('') + K.bulbs(-20, 20, 640, 14, 12, 20) + K.bulbs(640, 14, 1300, 20, 12, 20));
}
/* people on benches in the middle of the room, far from the window and the door */
function folk(s, few) { s.add(K.rect(430, 520, 300, 16, { f: P.wood, pr: 1 }) + K.path('M450,536l0,48M710,536l0,48', { w: 10 }) + [[470, 1], [540, 4], [614, 3], [688, 6]].map(function (q, i) { return K.path('M' + (q[0] - 11) + ',522l0,52M' + (q[0] + 11) + ',522l0,52', { w: 17 }) + K.path('M' + (q[0] - 11) + ',522l0,46M' + (q[0] + 11) + ',522l0,46', { w: 9, s: '#4a5578' }) + face(q[0], 462, 23, q[1], i % 2 ? 'smile' : 'flat', { body: [P.blue, P.accent2, P.violet, P.green][i] }); }).join('')); }
function board(s, x, y, w, h) { return s.add(K.rect(x - 8, y - 8, w + 16, h + 16, { f: P.metal, pr: 1, r: 6 }) + K.rect(x, y, w, h, { f: P.white, w: 4 }) + K.rect(x + w * .36, y + h + 4, w * .28, 11, { f: P.metal2, w: 4 })); }

/* ---- the hammer film. One picture is 158 x 104 ---- */
function striker(x, y, z, up) { var a = up ? 62 : 0; return K.g(K.rect(-58, -142, 24, 142, { f: P.accent, w: 4.5 }) + [-118, -92, -66, -40].map(function (v) { return K.line(-52, v, -40, v, { w: 3.5 }); }).join('') + K.circ(-46, -150, 15, { f: P.accent2, w: 4.5 }) + K.rect(-72, -8, 150, 9, { f: P.wood2, w: 4 }) + K.rect(-24, -24, 46, 16, { f: P.metal, w: 4.5, r: 2 }) + K.path('M78,-40l-5,40M94,-40l5,40', { w: 11 }) + face(86, -88, 19, 2, 'smile', { body: P.blue }) + '<g class="mal" transform="rotate(' + a + ' 66 -44)">' + K.line(66, -44, 2, -38, { w: 9 }) + K.line(66, -44, 2, -38, { w: 3, s: P.wood }) + K.rect(-20, -54, 30, 30, { f: P.ink, w: 4, r: 3 }) + K.rect(-15, -50, 20, 8, { f: P.metal2, w: 0 }) + '</g>' + K.circ(64, -44, 7, { f: K.SKIN[2], w: 4 }), { x: x, y: y, sc: z }); }
/* k = 0: the hit. Later pictures: the hammer rests on the pad */
function clip(k) { return K.rect(0, 0, 158, 104, { f: '#a9d3da', w: 0 }) + K.rect(0, 84, 158, 20, { f: '#7fa860', w: 0 }) + striker(64, 90, .56) + (k === 0 ? K.path('M52,54L45,42M62,51L62,37M72,54L79,42', { s: P.accent, w: 5 }) : ''); }
function noEar(x, y) { return K.g(K.circ(0, 0, 21, { f: P.ink, w: 0 }) + K.path('M-8,13C-10,6 -5,3 -9,-3C-14,-17 12,-21 12,-4C12,4 4,5 3,11C1,17 -6,18 -8,13Z', { f: P.hi, w: 0 }) + K.path('M-3,-3C-4,-10 7,-10 6,-3C5,1 1,0 0,4', { w: 3 }) + K.line(-17, -17, 17, 17, { s: P.red, w: 7 }), { x: x, y: y }); }
function clang(z) { var d = ''; for (var i = 0; i < 24; i++) { var a = i / 24 * 6.283, q = i % 2 ? .74 : 1; d += (i ? 'L' : 'M') + (Math.cos(a) * 84 * q).toFixed(1) + ',' + (Math.sin(a) * 44 * q).toFixed(1); } return K.g(K.path(d + 'Z', { f: P.accent2, w: 5 }) + K.text('CLANG', 0, 11, { size: 30, font: 'sign' }), { sc: z }); }
function tink() { return K.rect(-36, -20, 72, 38, { f: P.white, w: 4, r: 19 }) + K.text('tink', 0, 9, { size: 27 }); }
/* four pictures with their times. Top left at 0,0; 702 x 166 */
function strip(f) { var s = K.rect(0, 0, 702, 162, { f: P.ink, w: 0, r: 4 }), i; for (i = 0; i < 27; i++) s += K.rect(9 + i * 26, 5, 12, 8, { f: P.paper, w: 0, r: 2 }); for (i = 0; i < 4; i++) { var x = 14 + i * 172, id = 'cl' + i + (K._cl = (K._cl || 0) + 1); s += '<clipPath id="' + id + '"><rect width="158" height="104"/></clipPath>' + K.g(K.rect(0, 0, 158, 104, { f: '#e9dfc4', w: 0 }) + '<g class="fr' + i + '" clip-path="url(#' + id + ')">' + (f[i] || '') + '</g>', { x: x, y: 20 }) + K.text(i + ' s', x + 79, 152, { size: 29, f: P.paper }); } return s; }
/* sound drawn as three short curves. The front one is exactly at x */
function arcs(x, y, h) { return [0, 1, 2].map(function (i) { var q = h * (1 - i * .14), v = x - i * 17; return K.path('M' + (v - h * .22).toFixed(1) + ',' + (y - q / 1) + 'Q' + (v + h * .22).toFixed(1) + ',' + y + ' ' + (v - h * .22).toFixed(1) + ',' + (y + q / 1), { s: P.blue, w: 8, o: 1 - i * .22 }); }).join(''); }
function film340(s) {
  var X1 = 384, X2 = 896, Y = 224, sy = 398, FX = function (i) { return 289 + 14 + i * 172 + 79; }, at = -1, done = false;
  var side = s.add(K.rect(294, 84, 692, 142, { f: '#a9d3da', w: 0 }) + K.rect(294, Y, 692, 16, { f: '#7fa860', w: 4 }) + K.text('not to scale', 640, 122, { size: 28 }) + striker(X1, Y, .8, true) + K.path('M922,' + Y + 'L916,' + (Y - 54) + 'L900,' + Y + 'M916,' + (Y - 54) + 'L936,' + Y, { w: 7 }) + K.rect(906, Y - 84, 48, 32, { f: P.ink, r: 4 }) + K.rect(X2, Y - 76, 14, 16, { f: P.metal, w: 4 }) + K.circ(X2 + 24, Y - 90, 9, { f: P.metal2, w: 4 }) + K.circ(X2 + 44, Y - 92, 9, { f: P.metal2, w: 4 }) + '<g class="arc"></g><g class="ear"></g>' + K.arrow(600, 268, X1, 268, { w: 9 }) + K.arrow(680, 268, X2, 268, { w: 9 }) + K.tag('340 m', 640, 268, { size: 34 }), 'fx');
  s.add(K.rect(300, 300, 680, 88, { f: P.hi, pr: 1, r: 4 }) + K.text('Light: about 300 000 000 metres each second', 640, 336, { size: 28 }) + K.text('Sound in air: about 340 metres each second', 640, 372, { size: 28 }), 'fx');
  var st = s.add(K.g(strip([clip(0)]), { x: 289, y: sy }), 'fx'), head = s.add(K.path('M-13,-24L13,-24L0,-4Z', { f: P.accent, w: 4 }) + K.line(0, -4, 0, 106, { s: P.accent, w: 5 }), 'fx'), m = s.add(clang(1), 'fx'), mal = side.q('.mal'), arc = side.q('.arc'), ear = side.q('.ear'); head.set({ x: FX(0), y: sy + 18 }); head.hide(); m.set({ x: 640, y: 636 });
  function put(i) { at = i; m.to({ x: FX(i), y: sy + 74 }, 180, 'out'); }
  function home() { at = -1; return m.to({ x: 640, y: 636 }, 320, 'out'); }
  function mallet(k) { mal.setAttribute('transform', 'rotate(' + (62 * k) + ' 66 -44)'); }
  function fill(n) { for (var i = 1; i <= n; i++) st.q('.fr' + i).innerHTML = clip(2); }
  function hit(go) { mallet(1); arc.innerHTML = ''; ear.innerHTML = ''; return s.tween(260, function (k) { mallet(1 - k); }, 'in').then(function () { s.sfx.click(); ear.innerHTML = noEar(856, Y - 74); st.q('.fr0').innerHTML = clip(0) + noEar(132, 26); if (!go) arc.innerHTML = arcs(X1 + 46, Y - 50, 26); }); }
  return { put: put,
    arm: function () { s.drag(m, { home: true, label: 'CLANG marker', key: 86, hit: { x: -86, y: -46, w: 172, h: 92 }, start: function () { at = -1; }, drop: function (x, y) { if (y > sy - 60 && y < sy + 210) { var i = K.clamp(Math.round((x - FX(0)) / 172), 0, 3); put(i); return true; } at = -1; return false; } }); },
    full: function () { done = true; m.lock = true; fill(3); mallet(0); arc.innerHTML = ''; ear.innerHTML = earMark(856, Y - 74); st.q('.fr0').innerHTML = clip(0) + noEar(132, 26); head.hide(); m.set({ x: FX(1), y: sy + 74 }); },
    play: function () {
      if (at < 0) return null; m.lock = true; var a = at;
      return hit(a === 1).then(function () { if (a !== 1) return s.wait(a ? 400 : 1000).then(function () { s.sfx.no(); return m.shake(); }).then(home).then(function () { m.lock = false; arc.innerHTML = ''; ear.innerHTML = ''; st.q('.fr0').innerHTML = clip(0); mallet(1); return a === 0 ? 0 : 1; });
        head.show(); var rung = false; return s.tween(2800, function (k) { var t = k * 3; head.set({ x: FX(t) }); if (t < 1) arc.innerHTML = arcs(K.lerp(X1, X2, t), Y - 50, 26); else if (!rung) { rung = true; arc.innerHTML = ''; ear.innerHTML = earMark(856, Y - 74); s.sfx.bell(); m.pivot(0, 0); m.to({ sc: 1.25 }, 120).then(function () { m.to({ sc: 1 }, 160); }); } fill(Math.min(3, Math.floor(t + .02))); }, 'lin').then(function () { return true; }); });
    } };
}
/* two clips filmed from one spot: a hard hit and a soft tap */
function twoClips() { function row(y, big) { return K.text(big ? 'hard hit' : 'soft tap', 380, y + 62, { size: 30 }) + [0, 1].map(function (i) { var id = 'tc' + big + i; return '<clipPath id="' + id + '"><rect width="158" height="104"/></clipPath>' + K.g(K.g(clip(big && !i ? 0 : 2), {}).replace('<g>', '<g clip-path="url(#' + id + ')">') + K.rect(0, 0, 158, 104, { w: 5 }) + (i ? K.g(big ? clang(.95) : tink(), { x: 80, y: 46 }) : noEar(132, 26)), { x: 470 + i * 186, y: y }); }).join('') + K.text('1 s late', 912, y + 62, { size: 30 }); } return K.rect(292, 72, 696, 362, { f: P.white, pr: 1, r: 4 }) + K.text('0 s', 549, 122, { size: 30 }) + K.text('1 s', 735, 122, { size: 30 }) + row(140, 1) + row(282, 0); }

/* ---- the storm map: one ring for each kilometre ---- */
var WAY = [[7, 150], [5, 143], [3, 120], [2, 60], [4, 27], [6, 17]];
function tinyFair(x, y, z) { return K.g(K.path('M0,-44L-26,-20L-22,0L22,0L26,-20Z', { f: P.accent, w: 4 }) + K.path('M0,-44L-8,-20L-7,0L7,0L8,-20Z', { f: P.paper, w: 3 }) + K.path('M0,-44l0,-12l12,5l-12,5', { f: P.accent2, w: 3 }), { x: x, y: y, sc: z }); }
function stormMap(x, y, sp, show, z) {
  var s = K.circ(x, y, sp * 8, { f: '#cfe0c4', w: 4 }), i; for (i = 7; i > 0; i--) s += K.circ(x, y, sp * i, { w: sp > 12 ? 2.5 : 1.8, o: .75 }); s += tinyFair(x, y + 8 * (sp > 12 ? 1 : .5), sp > 12 ? .52 : .3);
  function at(i) { var a = WAY[i][1] * Math.PI / 180; return [x + Math.cos(a) * WAY[i][0] * sp, y - Math.sin(a) * WAY[i][0] * sp]; }
  function mark(i) { var p = at(i); return bolt(p[0] + 14 * z, p[1] - 44 * z, z) + K.circ(p[0], p[1], sp > 12 ? 5 : 3.5, { f: P.accent, w: sp > 12 ? 3 : 2 }); }
  return { svg: s + show.map(mark).join(''), mark: mark, at: at, reach: function (i) { var p = at(i); return K.line(x, y, p[0], p[1], { s: P.green, w: 5 }); } };
}

/* ---- the night field: stage far left, screen and the back of the crowd on the right ---- */
function field(s, plain) {
  s.bg('night', L.sky('night', { mx: 1130, my: 130 }) + K.hills(470, 40, 2.2, '#22345c') + K.tent(1160, 520, 220, 240) + K.tent(130, 520, 220, 230, { a: P.blue }) + K.grass(466, 300, { f: '#2f5a50' }));
  var w = wheel(s, 610, 205, 122, { speed: .22, foot: 474 }), DIST = [446, 846];
  s.add(K.path('M446,352Q560,420 748,296', { w: 7 }) + K.path('M446,352Q560,420 748,296', { w: 2.5, s: P.hi }) + (plain ? '' : K.tag('picture', 598, 384, { size: 27 })));
  s.add(K.rect(290, 436, 154, 42, { f: P.wood2, pr: 1 }) + K.path('M296,436L296,318L440,318L440,436', { w: 8 }) + K.path('M282,322L368,284L454,322Z', { f: P.accent, pr: 1 }) + K.pool(352, 400, 40, P.hi, .35) + K.rect(408, 366, 36, 70, { f: P.ink, r: 3 }) + K.circ(426, 384, 10, { f: P.metal2, w: 3 }) + K.circ(426, 414, 13, { f: P.metal2, w: 3 }));
  s.add(K.path('M776,474L776,310M958,474L958,310', { w: 12 }) + K.rect(742, 108, 248, 204, { f: P.ink, pr: 1, r: 8 }) + '<clipPath id="bigs"><rect x="754" y="120" width="224" height="180"/></clipPath><g clip-path="url(#bigs)">' + K.rect(754, 120, 224, 180, { f: P.violet, w: 0 }) + K.pool(866, 214, 76, P.accent2, .6) + '</g>');
  var look = { h: 'adult', skin: 2, hair: 'curls', hc: '#c4562c', top: 'cardigan', tc: '#e2452f', legs: '#3b2a5e', boots: '#2a2030', voice: 1.3 }, big = s.add('<g clip-path="url(#bigs)">' + K.g(K.path('M-78,110C-78,60 -40,48 0,48C40,48 78,60 78,110Z', { f: look.tc, w: 5 }) + K.personSVG(look).head + K.g(K.line(0, 0, 14, 44, { w: 11 }) + K.circ(-2, -4, 12, { f: P.metal, w: 5 }), { x: 38, y: 54 }), { x: 860, y: 210, sc: 1.22 }) + '</g>'), sing = s.actor('Singer', { look: look, x: 350, y: 437, sc: .3, pose: { f: [.2, -.35], b: [-.6, -.2] } });
  for (var i = 0; i < 24; i++) s.add(K.g('<g class="dn">' + K.path('M-15,44C-15,10 -10,2 0,2C10,2 15,10 15,44Z', { f: [P.accent, P.blue, P.green, P.accent2, P.violet, P.rose][i % 6], w: 4 }) + K.circ(0, -8, 11, { f: ['#1d1512', '#a9522a', '#3a2418', '#d8d2c8'][i % 4], w: 4 }) + '</g>', { x: 478 + i * 16, y: 438 + (i % 3) * 9 }));
  if (!plain) s.add(K.arrow(590, 522, DIST[0], 522, { w: 10, c: P.paper }) + K.arrow(700, 522, DIST[1], 522, { w: 10, c: P.paper }) + K.path('M446,488l0,48M846,488l0,48', { s: P.paper, w: 4 }) + K.tag('340 m', 645, 522, { size: 34 }) + K.text('not to scale', 645, 582, { size: 28, f: P.paper }));
  var arc = s.add(''), word = s.add(''), api = { w: w, dance: false }, m = 0, dl = 0, T0 = 0, CY = 2.6, last = -1; word.set({ x: 916, y: 388 });
  var wd = [['LA!', 42, P.hi], ['LA!', 62, P.accent2], ['LA!', 42, P.hi], ['LA!', 42, P.hi]];
  api.mode = function (a, d) { m = a; dl = d; T0 = 0; }; var mo = big.q('.mo');
  s.tick(function (t, dt) {
    T0 += dt; var p = T0 % CY, open = p > .1 && p < .7, scr = p > .1 + dl && p < .7 + dl, heard = p > 1.1 && p < 1.7; sing.setMouth(open ? 'oh' : 'flat');
    var k = scr ? 1 : 0; if (k !== last) { last = k; if (k) { mo.setAttribute('d', 'M12,10C24,10 26,36 12,36C-2,36 0,10 12,10Z'); mo.setAttribute('fill', P.ink); } else { mo.setAttribute('d', 'M0,20Q12,30 24,19'); mo.setAttribute('fill', 'none'); } }
    var f = (p - .1); arc.html(f > 0 && f < 1 ? arcs(DIST[0] + (DIST[1] - DIST[0]) * f, 432, m === 1 ? 46 : 30).replace(/stroke="#[0-9a-f]+"/g, 'stroke="' + P.hi + '"') : '');
    var h = heard ? wd[m] : null, key = h ? m + 1 : 0; if (key !== api.k) { api.k = key; word.html(h ? K.text(h[0], 0, 0, { size: h[1], font: 'sign', f: h[2] }).replace('<text', '<text stroke="' + P.ink + '" stroke-width="10" paint-order="stroke" stroke-linejoin="round"') + (m === 2 ? K.path('M58,-54l0,44M58,-54l24,-8l0,44', { s: P.hi, w: 6 }) + K.ell(50, -8, 10, 7, { f: P.hi, w: 0 }) + K.ell(74, -16, 10, 7, { f: P.hi, w: 0 }) : '') : ''); }
    if (api.dance && !s.RM) [].forEach.call(s.root.querySelectorAll('.dn'), function (e, i) { e.setAttribute('transform', 'translate(' + (Math.sin(t * 6 + i) * 3).toFixed(1) + ',' + (-Math.abs(Math.sin(t * 6 + i * 1.3)) * 12).toFixed(1) + ')'); });
  });
  return api;
}
})();
