/* C2: The poison cupboard, and the case of the missing gas */
(function () {
var K = window.K, P = K.P, L = K.place;
var ROOM = '412.36 kg', STEEL = '642.5 g', WATER = '#3f8f9c';

/* =============== CHAPTER 1 =============== */
SL.scenes('C2', { 1: { beats: [

/* 1. night, rain, the hall and the Stores */
function (s) {
  s.bg('harbour', L.harbour({ time: 'night', moon: false, sx: 850, ss: .92, vx: 250, behind: L.ferry(636, 548, .62, { lit: 1 }) }));
  s.add(hall()); var dr = s.add(K.rect(806, 457, 77, 133, { f: P.hi }) + K.path('M806,457L772,444L772,604L806,590Z', { f: '#2f7f86' }) + K.circ(780, 528, 5, { f: P.hi, w: 3 })); dr.hide();
  var two = s.add(twoInOne()); two.set({ x: 560, y: 622 });
  s.add(K.rain(80), 'fx');
  var w = s.actor('Wren', { x: 552, y: 672, mood: 'worried', pose: 'point', dir: -1 });
  return { alt: 'Night and heavy rain. A ferry is tied up. The lit window of a hall is full of people wrapped in blankets. Two more shuffle up to it, sharing one blanket. Next to the hall is a tall shop, the Stores. Wren points at the people.',
    enter: function () { s.sfx.wind(); s.tween(2400, function (k) { two.set({ x: 660 - 262 * k, y: 622 - Math.abs(Math.sin(k * 24)) * 7, rot: Math.sin(k * 24) * 3 }); }, 'lin').then(function () { two.set({ x: 398, y: 622, rot: 0 }); }); },
    say: function () { w.look(400, 440); },
    do: function (done) { w.turn(1); w.pose('wave'); w.look(850, 500); s.tap({ x: 800, y: 450, w: 92, h: 144 }, 'The Stores door', function () { w.pose('rest'); s.sfx.bell(); dr.show(); w.walk(828).then(function () { w.hide(); return s.wait(200); }).then(done); }); } };
},

/* 2. the sack, the label, the two cards */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); s.add(K.board(296, 130, 262, 124, { f: P.paper, pins: 1, lines: ['Sodium:', 'a dangerous metal'], size: 27, a: 'c', lh: 38 }) + K.board(586, 130, 340, 124, { f: P.paper, pins: 1, lines: ['Chlorine: a poisonous,', 'pale green gas'], size: 27, a: 'c', lh: 38 }));
  var cb = s.add(cupboard(800, 330, true)), sk = s.add(''), t = s.actor('Mr Tarn', { x: 350, y: 650, pose: 'point' }), w = s.actor('Wren', { x: 560, y: 650, mood: 'calm' }); hug(w, -1); sk.hide();
  var zoom = s.add(K.path('M640,430L580,556L690,452Z', { f: P.white }) + K.ell(706, 388, 120, 78, { f: P.white }) + K.path('M640,432L690,452', { s: P.white, w: 9 }) + K.text('SALT', 706, 382, { size: 52, font: 'sign', f: P.blue }) + K.text('sodium chloride', 706, 418, { size: 27 }), 'fx'); zoom.hide(); zoom.pivot(600, 540);
  var gh = null, put = 0; function clear() { if (gh) { gh.del(); gh = null; } }
  function bub(c) { clear(); gh = s.add(K.circ(690, 462, 8, { f: P.white, w: 4 }) + K.circ(668, 444, 13, { f: P.white, w: 4 }) + K.circ(560, 390, 104, { f: P.white, w: 5, dash: '12 9' }) + '<g class="c"></g>', 'fx'); gh.pivot(560, 390); gh.q('.c').innerHTML = K.g(c, { x: 560, y: 390 }); return gh.to({ sc: 1 }, 1).then(function () { return gh.pop(); }); }
  function inner(c) { if (gh) gh.q('.c').innerHTML = K.g(c, { x: 560, y: 390 }); }
  function shut() { clear(); cb.html(cupboard(800, 330, false)); sk.hide(); w.hold(''); w.x = 762; w.dir = -1; w.pose({ f: [.5, .62], b: [-.72, .5] }); w.mood('worried'); w.look(560, 390); t.x = 350; t.dir = 1; t.pose('rest'); t.look(560, 390); put = 1; }
  function found() { clear(); cb.html(cupboard(800, 330, true)); sk.show(); sk.html(sack(890, 572, .84, { open: 1 })); w.x = 600; w.dir = 1; w.mood('shock'); w.pose('rest'); w.look(890, 480); t.x = 738; t.dir = 1; t.look(890, 480); t.at(834, 486, 'f', 1); }
  return { alt: 'Inside the Stores. Wren hugs a kitchen sack. Its label says salt and, in small print, sodium chloride. One card on the wall says: sodium, a dangerous metal. The other says: chlorine, a poisonous, pale green gas.',
    say: function (j) { if (j === 1) { w.mood('shock'); w.hop(2); hug(w, 1); w.look(700, 380); s.sfx.thud(); zoom.show(); zoom.set({ sc: .2 }); zoom.to({ sc: 1 }, 380, 'back'); t.mood('think'); t.pose('rest'); t.look(560, 480); } },
    cap: function () { zoom.hide(); hug(w, 1); w.mood('worried'); w.walk(752, { face: 1 }).then(function () { if (put) return; w.hold(''); w.pose('reach'); sk.html(sack(890, 572, .84)); sk.show(); sk.set({ x: -76, y: -8 }); return sk.to({ x: 0, y: 0 }, 260, 'out'); }).then(function () { return s.wait(120); }).then(function () { if (put) return; s.sfx.clank(); shut(); s.quake(8, 260); s.puff(890, 580, P.sand, 6); w.hop(1); }); },
    task: function () { s.wait(1500).then(function () { if (!put) shut(); }); },
    choose: function (i, o, shown) { shut(); t.mood('calm');
      if (shown) return found();
      if (i === 0) return bub(crystals()).then(function () { return s.wait(650); }).then(function () { s.sfx.pop(); s.puff(560, 390, P.white, 8); inner(mix(1)); w.pose('cover'); w.mood('shock'); return gh.shake(); }).then(function () { return s.wait(400); });
      if (i === 1) return bub(two(46, 0)).then(function () { return s.tween(600, function (k) { inner(two(46 - 42 * k, k > .9)); }, 'in'); }).then(function () { s.sfx.pop(); return s.wait(420); }).then(function () { s.sfx.zap(); w.mood('shock'); w.hop(1); return s.tween(460, function (k) { inner(two(4 + 46 * k, 0)); }, 'back'); }).then(function () { return s.wait(250); });
      return bub(mix(1)).then(function () { return s.wait(700); }).then(function () { clear(); w.walk(600, { face: 1 }); return t.walk(738, { face: 1 }); }).then(function () { s.sfx.clank(); found(); sk.pivot(890, 572); return sk.pop(); }).then(function () { return s.wait(400); }); }
  };
},

/* 3. the zoom dial */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); s.add(cupboard(1040, 330, false));
  var CX = 656, CY = 274, R = 172;
  s.add(K.table(400, 546, 470, 120)); s.add(K.rect(416, 530, 170, 15, { f: '#20262a', pr: 1, r: 4 })); var heap = s.add(grains(500, 529));
  var w = s.actor('Wren', { x: 356, y: 664, pose: { f: [.92, -.42], b: [.3, .7] }, mood: 'happy' }), t = s.actor('Mr Tarn', { x: 694, y: 652, dir: -1, pose: 'rest' }); t.el.parentNode.insertBefore(t.el, w.el); s.L.mid.insertBefore(t.el, s.L.mid.firstChild);
  w.hold(K.g(K.line(0, 0, 0, -28, { w: 12 }) + K.circ(0, -56, 30, { f: '#d9efe9aa', w: 8 }), { rot: 46 }));
  var C = s.add('<clipPath id="zoomc"><circle cx="' + CX + '" cy="' + CY + '" r="' + R + '"/></clipPath>' + K.path('M462,447L481,207L747,438L510,489Z', { f: P.white, w: 0, o: .4 }) + K.circ(CX, CY, R + 15, { f: P.wood, pr: 1 }) + '<g clip-path="url(#zoomc)"><rect x="' + (CX - 200) + '" y="' + (CY - 200) + '" width="400" height="400" fill="#20262a"/><g class="v v0"></g><g class="v v1"></g><g class="v v2"></g></g>' + K.circ(CX, CY, R, { w: 7 }) + '<g class="lab"></g>'), seen = 0;
  C.q('.v0').innerHTML = scatter(CX, CY); C.q('.v1').innerHTML = K.g(oneCrystal(), { x: CX, y: CY }); C.q('.v2').innerHTML = K.g(saltGrid(8, 8, 26), { x: CX - 208, y: CY - 208 });
  var names = ['salt, as you see it', 'normal microscope', 'much, much closer'], at = 0, tk = 0;
  var key = s.add(K.tag('Na  sodium', 372, 142, { size: 27, bg: '#8b5fb0', f: '#fff' }) + K.tag('Cl  chlorine', 372, 200, { size: 27, bg: '#3f8735', f: '#fff' }) + K.tag('model,\nnot to scale', 372, 278, { size: 27 })); key.hide();
  function sc(j, q, o) { var v = C.q('.v' + j); v.setAttribute('opacity', o); v.setAttribute('transform', 'translate(' + (CX * (1 - q)).toFixed(1) + ',' + (CY * (1 - q)).toFixed(1) + ') scale(' + q.toFixed(3) + ')'); }
  function view(k) { [0, 1, 2].forEach(function (j) { sc(j, 1, j === k ? 1 : 0); }); C.q('.lab').innerHTML = K.tag(names[k], CX, CY - R - 8, { size: 28 }); } view(0); C.hide();
  function zoom(k) { var a = at, me = ++tk, inw = k > a; at = k; s.sfx.whoosh(); view(k); if (k === 2) key.pop(); else key.hide(); s.tween(620, function (e) { if (me !== tk) return; sc(k, inw ? .12 + .88 * e : 3 - 2 * e, Math.min(1, e * 2)); sc(a, inw ? 1 + 5 * e : 1 - .88 * e, Math.max(0, 1 - e * 1.6)); }, 'out').then(function () { if (me === tk) view(k); }); }
  function open() { if (seen) return; seen = 1; heap.show(); t.hold(''); C.pop(); }
  return { alt: 'Wren leans over a black tray with a magnifying glass. A big round view shows what is on the tray: small white crystals. Mr Tarn stands by the table.',
    enter: function () { heap.hide(); t.at(606, 486, 'f', 1); t.hold(spoon(1), { rot: 0 }); s.wait(350).then(function () { s.sfx.pour(); t.hold(spoon(0), { rot: -24 }); heap.show(); for (var i = 0; i < 12; i++) (function (i) { s.wait(i * 35).then(function () { var g = s.add(K.rect(-3, -3, 7, 7, { f: '#fff', w: 2 }), 'fx'); g.set({ x: 528 + i % 5 * 5, y: 476 }); s.tween(260, function (k) { g.set({ x: 528 + i % 5 * 5 - 36 * k, y: 476 + 46 * k * k }); }, 'lin').then(function () { g.del(); }); }); })(i); return s.wait(750); }).then(function () { t.hold(''); t.pose('rest'); open(); return t.walk(934, { face: -1 }); }); },
    say: function (j) { if (j === 0) w.look(500, 520); else { open(); w.look(900, 300); t.pose('pointup'); } },
    do: function (done) { open(); if (t.x < 930) t.x = 934; t.dir = -1; t.pose('rest'); w.look(CX, CY); var ok, d = s.dial({ x: 912, y: 196, r: 46, stops: ['1', '2', '3'], sweep: 104, gap: 28, label: 'Zoom dial', f: P.accent2 }, function (i) { if (ok) return; zoom(i); w.mood(i === 1 ? 'think' : 'happy'); if (i === 2) { ok = true; d.lock = true; w.mood('shock'); w.hop(2); t.mood('happy'); s.wait(2600).then(function () { d.node.hide(200); w.mood('happy'); done(); }); } }); s.auto(function () { d.set(2); }); } };
},

/* 4. four drawers, three cupboards */
function (s) {
  s.bg('drawers', K.room({ wall: '#8fc1b4', boards: false }));
  var XS = [378, 552, 726, 900], DY = 156, CXS = [290, 529, 768], KS = ['P', 'Q', 'R', 'S'], sgn = [['ELEMENT', 'one type\nof atom'], ['COMPOUND', 'different types\nof atom, joined'], ['MIXTURE', 'substances\ntogether, but\nnot joined']], cup;
  cup = sgn.map(function (q, i) { var x = CXS[i], n = q[1].split('\n').length; return s.add(K.rect(x, 284, 222, 268, { f: P.wood2, pr: 1 }) + K.rect(x + 11, 420, 200, 120, { f: '#5f3a22', w: 4 }) + K.rect(x + 2, 322, 218, 92, { f: P.paper, w: 4 }) + K.text(q[1], x + 111, 377 - (n - 1) * 13, { size: 25, lh: 26 }) + K.rect(x - 4, 284, 230, 40, { f: P.ink, r: 4 }) + K.text(q[0], x + 111, 314, { size: 31, f: P.hi, font: 'sign' }) + '<g class="glow"></g>'); });
  var ds = KS.map(function (k, i) { return s.add(drawer(k, XS[i], DY)); }); ds.forEach(function (d, i) { d.pivot(XS[i], DY); d.set({ y: -400 }); });
  s.add((function () { var x = 288, W = [['Cl', 'chlorine'], ['Na', 'sodium'], ['N', 'nitrogen'], ['O', 'oxygen'], ['Fe', 'iron']], g = (700 - W.reduce(function (a, q) { return a + 42 + K.tw(q[1], 25); }, 0)) / 4, o = ''; W.forEach(function (q) { o += atm(q[0], x + 18, 592, 18) + K.text(q[1], x + 41, 601, { size: 25, a: 'l' }); x += 42 + K.tw(q[1], 25) + g; }); return o; })());
  var t = s.actor('Mr Tarn', { x: 372, y: 706, sc: .86, pose: { f: [.7, -.62], b: [-.12, .9] }, layer: 'fg' }), w = s.actor('Wren', { x: 1110, y: 660, dir: -1, pose: 'think' });
  var slot = {}, spit = {}, cost = null;
  function home(i) { ds[i].qa('text').forEach(function (e) { e.classList.remove('deco'); }); if (spit[i] == null) return ds[i].to({ x: 0, y: 0, sc: 1, rot: 0 }, 260, 'out'); var b = spit[i], a = ds[i], x = a.x, y = a.y; delete spit[i]; cup[b].shake(); s.sfx.thud(); s.puff(CXS[b] + 111, 470, P.sand, 6); return s.tween(620, function (k) { a.set({ x: x * (1 - k), y: y * (1 - k) - Math.sin(k * 3.14) * 90, rot: k * 360, sc: .5 + .5 * k }); }, 'io').then(function () { a.set({ x: 0, y: 0, rot: 0, sc: 1 }); }); }
  return { tall: true, alt: 'Four drawers, P, Q, R and S. Each has a round window that shows its particles. P: three separate pairs of chlorine atoms. Q: sodium and chlorine atoms in turn, touching, in a square grid. R: pairs of nitrogen atoms and pairs of oxygen atoms, with gaps between the pairs. S: iron atoms packed in rows. Three cupboards stand open: element, one type of atom; compound, different types of atom, joined; mixture, substances together, but not joined.',
    enter: function () { ds.forEach(function (d, i) { s.wait(150 + i * 130).then(function () { s.sfx.drop(); d.to({ y: 0 }, 420, 'bounce'); }); }); },
    task: function () { t.walk(90, { face: 1 }); },
    sort: { keep: true, icons: KS.map(function (k) { return drawerWin(k).replace(/dw/g, 'ic'); }), iconBox: '-80 -80 160 160', place: function (i, b) { delete slot[i]; if (b == null) return home(i); var used = Object.keys(slot).filter(function (k) { return slot[k][0] === b; }).map(function (k) { return slot[k][1]; }), n = 0; while (used.indexOf(n) >= 0) n++; slot[i] = [b, n]; ds[i].qa('text').forEach(function (e) { e.classList.add('deco'); }); ds[i].front(); ds[i].to({ x: CXS[b] + 62 + n % 2 * 98 - XS[i], y: 473 + (n > 1 ? 22 : 0) - DY, sc: .53, rot: 0 }, 300, 'out'); } },
    wrong: function (bad) { bad.forEach(function (i) { if (slot[i]) spit[i] = slot[i][0]; }); w.mood('shock'); w.hop(1); },
    right: function () { t.pose('up'); w.mood('happy'); w.pose('up'); w.hop(2); cup[1].q('.glow').innerHTML = K.rect(521, 277, 238, 282, { s: P.hi, w: 9, r: 6 }); } };
},

/* 5. jars X and Y and the magnet */
function (s) {
  s.bg('counter', L.inside({ counter: 1, lamp: false })); s.add(mini('COMPOUND', 300) + rays(359, 222)); s.add(K.g(cupboard(0, 0, false), { x: 876, y: 128, sc: .6 }));
  var b = s.actor('Bosun', { x: 660, y: 440, dir: 1 }), jx = s.add(K.g(jar('X'), { x: 540, y: 440, sc: 1.15 })), jy = s.add(K.g(jar('Y'), { x: 780, y: 440, sc: 1.15 })); s.add(jarTag('X', 540) + jarTag('Y', 780));
  var t = s.actor('Mr Tarn', { x: 340, y: 650, pose: 'rest', layer: 'fg' }), w = s.actor('Wren', { x: 944, y: 650, dir: -1, pose: 'think', layer: 'fg' });
  var F = fishing(s, t, 540, 226), tags = s.add(outTags(), 'fx'), gh = null; tags.hide();
  function gogs() { [t, w].forEach(function (a) { a.goggles(true); }); }
  function start() { if (gh) { gh.del(); gh = null; } tags.hide(); F.clean(); jx.html(K.g(jar('X'), { x: 540, y: 440, sc: 1.15 })); F.m.set({ x: 660, y: 200 }); b.x = 660; b.y = 440; b.hr = 0; w.mood('calm'); }
  function end() { start(); F.load(); jx.html(K.g(jar('Xs'), { x: 540, y: 440, sc: 1.15 })); F.m.set({ x: 540, y: 232 }); tags.show(); }
  /* iron jumps from jar X to the poles and stays there */
  function leap() { var r = K.rnd(7), A = F.grains.map(function (g) { return [540 + (r() - .5) * 78, 392 + r() * 36, r() * 180, g]; }), h = s.add('', 'fx'); s.sfx.fizz(); return s.tween(520, function (k) { h.html(A.map(function (a) { return filing(K.lerp(a[0], F.m.x + a[3][0], k), K.lerp(a[1], F.m.y + a[3][1], k), a[2] + k * 200); }).join('')); if (k > .3) jx.html(K.g(jar('Xs'), { x: 540, y: 440, sc: 1.15 })); }, 'in').then(function () { h.del(); F.load(); s.sfx.clank(); }); }
  function real() { return F.to(780, 200, 420).then(function () { return F.to(780, 327, 260); }).then(function () { b.look(900, 420); s.sfx.thud(); return F.m.shake(); }).then(function () { return s.wait(300); }).then(function () { return F.to(780, 200, 220); }).then(function () { b.dir = -1; return F.to(540, 200, 380); }).then(function () { return F.to(540, 327, 240); }).then(leap).then(function () { w.mood('shock'); w.hop(1); b.pose('flap'); b.hop(2); return F.to(540, 232, 300); }).then(function () { b.pose('rest'); b.dir = 1; tags.show(); return s.wait(200); }); }
  return { alt: 'Two jars on the counter. Jar X holds a speckled grey and yellow powder. Jar Y holds a black solid. Bosun the parrot stands between them. Mr Tarn holds a rod with a magnet on a string. The magnet is wrapped in cling film. He and Wren put on eye protection. Behind them, the compound cupboard holds drawer Q.',
    enter: function () { s.wait(500).then(function () { gogs(); s.sfx.click(); w.hop(1); }); },
    say: function (j) { if (j === 0) { b.pose('flap'); s.wait(800).then(function () { b.pose('rest'); }); } else { gogs(); b.dir = -1; b.look(340, 420); t.look(660, 360); } },
    task: function () { gogs(); b.dir = 1; },
    choose: function (i, o, shown) { gogs(); if (shown) return end(); start(); var g = Promise.resolve();
      if (i === 1) { F.m.set({ x: 540, y: 200 }); gh = s.add(think2(780, 214, magTip(0) + magTip(1)), 'fx'); }
      if (i === 2) { F.m.set({ x: 780, y: 200 }); gh = s.add(think2(540, 206, K.g(jar('X'), { y: 64, sc: .8 }) + K.path('M-34,-36l68,0l0,24l-68,0z', { f: P.hi, w: 4 }) + K.path('M-16,-36l0,-14a16,16 0 0,1 32,0l0,14', { w: 7 })), 'fx'); }
      if (gh) g = gh.pop().then(function () { return s.wait(750); }).then(function () { s.sfx.pop(); return gh.hide(150); });
      return g.then(real); },
    right: function () { w.mood('happy'); b.mood('sad'); } };
},

/* 6. what the magnet showed */
function (s) {
  s.bg('counter', L.inside({ counter: 1, lamp: false })); s.add(mini('COMPOUND', 300)); var pc = s.add(K.g(cupboard(0, 0, false), { x: 876, y: 128, sc: .6 }));
  s.add(K.g(jar('Xs'), { x: 540, y: 440, sc: 1.15 }) + K.g(jar('Y'), { x: 780, y: 440, sc: 1.15 }) + jarTag('X', 540) + jarTag('Y', 780));
  var t = s.actor('Mr Tarn', { x: 340, y: 650, goggles: true, layer: 'fg', pose: 'rest' }), w = s.actor('Wren', { x: 944, y: 650, dir: -1, goggles: true, layer: 'fg', pose: 'think', mood: 'think' }), b = s.actor('Bosun', { x: 660, y: 440 }); b.mood('sad');
  var F = fishing(s, t, 540, 232); F.load(); s.add(outTags(), 'fx');
  return { alt: 'The magnet is covered in grey iron from jar X. Yellow powder is left behind in jar X. No iron came out of the black solid in jar Y. On the wall is the locked poison cupboard.',
    say: function () { w.look(540, 300); s.wait(1000).then(function () { w.look(780, 360); return s.wait(700); }).then(function () { w.look(930, 200); w.mood('worried'); w.pose({ f: [-.1, -.5], b: [.3, .6] }); pc.shake(); }); }, task: function () { w.look(300, 500); w.mood('calm'); w.pose('think'); },
    model: function () { w.mood('happy'); w.pose('up'); w.hop(2); t.mood('happy'); b.mood('calm'); b.hop(1); } };
},

/* 7. the marble doorstop */
function (s) {
  s.bg('door', L.sky('night', { moon: false }) + K.sea(350, 476, '#1f5f6b') + K.flags(470, 290, { f: '#8d9890' }) + K.rect(200, -40, 330, 528, { f: '#c46a45', pr: 1 }) + K.shadeR(410, -40, 120, 526, 2) + K.rect(290, 130, 180, 358, { f: P.hi, pr: 1 }) + K.rect(276, 114, 208, 18, { f: P.paper }) + K.rect(262, 482, 250, 16, { f: P.stone }));
  s.add(K.ell(850, 548, 132, 30, { f: WATER })); var ring = s.add(''); s.add(K.rain(70), 'fx');
  var m = s.add(marble()), lip = s.add(K.path('M784,552C800,540 900,540 916,552C900,574 800,574 784,552Z', { f: WATER, w: 0 }) + K.path('M778,552C800,566 900,566 922,552', { s: P.paper, w: 4, o: .8 })), w = s.actor('Wren', { x: 400, y: 552, mood: 'shock', rot: 14 }); hug(w, 1); lip.hide();
  var tag = s.add(K.path('M640,478C650,464 646,456 646,442', { w: 4 }) + K.tag('Marble.\nCalcium carbonate.', 650, 396, { size: 30 }), 'fx'), gh = null, n = 0; tag.hide(); tag.pivot(646, 470); m.set({ x: 500, y: 540 });
  function rings(t) { ring.html([[770, 544, 0], [880, 556, .4], [930, 544, .7]].map(function (q) { var k = (t * .8 + q[2]) % 1; return K.ell(q[0], q[1], 4 + 22 * k, 1.5 + 5 * k, { s: P.paper, w: 3, o: (1 - k) * .7 }); }).join('')); } rings(.3); if (!s.RM) s.tick(rings);
  function splash() { s.sfx.splash(); for (var i = 0; i < 11; i++) (function (i) { var d = s.add(drop(), 'fx'), vx = (i - 5) * 30; s.tween(620, function (k) { d.set({ x: 850 + vx * k, y: 536 - (60 + (i * 7 % 5) * 26) * Math.sin(k * 3.14) + 14 * k }); }, 'lin').then(function () { d.del(); }); })(i); }
  function drips(me) { [[-34, 0], [30, 260], [4, 520]].forEach(function (q) { s.wait(q[1]).then(function () { if (me !== n) return; var d = s.add(drop(.7), 'fx'); s.tween(360, function (k) { d.set({ x: 850 + q[0], y: 512 + 36 * k * k }); }, 'lin').then(function () { d.del(); s.sfx.drop(); }); }); }); }
  function start() { n++; if (gh) { gh.del(); gh = null; } lip.hide(); m.set({ x: 640, y: 530, rot: 0 }); m.html(marble()); tag.hide(); w.mood('think'); }
  function wet() { m.set({ x: 850, y: 560, rot: 0 }); m.html(marble(1)); lip.show(); }
  function land() { var me = n; return s.tween(640, function (k) { m.set({ x: K.lerp(640, 850, k), y: K.lerp(530, 560, k) - Math.sin(k * 3.14) * 56, rot: k * 360 }); }, 'in').then(function () { wet(); splash(); s.sfx.thud(); return s.wait(420); }).then(function () { drips(me); return s.wait(620); }); }
  return { alt: 'Night. Wren has tripped over the doorstop on her way out of the Stores, still hugging the sack of salt. A smooth white rock rolls towards a puddle of rain. Its tag reads: Marble. Calcium carbonate.',
    enter: function () { s.sfx.thud(); w.hop(1); m.to({ x: 640, y: 530, rot: 360 }, 700, 'out').then(function () { m.set({ rot: 0 }); tag.pop(); }); s.wait(450).then(function () { w.to({ rot: 0 }, 300); }); },
    say: function () { w.look(640, 520); s.wait(900).then(function () { w.mood('worried'); w.look(850, 540); }); },
    task: function () { w.rot = 0; w.mood('think'); w.look(850, 540); },
    choose: function (i, o, shown) { start(); if (shown) { wet(); return; } var g = Promise.resolve(), c = null;
      if (i === 0) c = marble() + froth();
      if (i === 2) c = marble() + [[-62, 20], [-40, 42], [-14, 30], [10, 48], [36, 30], [60, 44], [66, 16]].map(function (q) { return K.rect(q[0] - 7, q[1] - 6, 14, 12, { f: P.metal, w: 4 }); }).join('');
      if (c) { gh = s.add(think2(850, 268, K.g(c, { y: 8 }), 108), 'fx'); w.mood('shock'); g = gh.pop().then(function () { if (i) return s.wait(800); s.sfx.fizz(); return s.tween(850, function (k) { gh.set({ x: Math.sin(k * 50) * 5, y: Math.sin(k * 39) * 4 }); }, 'lin'); }).then(function () { return gh.hide(150); }); }
      return g.then(land).then(function () { w.mood('calm'); }); },
    right: function () { w.mood('happy'); w.hop(2); } };
},

/* 8. supper */
function (s) {
  s.bg('hall', K.room({ wall: '#e3b671', low: '#c98d4c' }) + K.window(420, 120, 120, 140, L.sky('night', { moon: false })) + K.window(690, 120, 120, 140, L.sky('night', { moon: false }))); s.add(K.bulbs(-20, 30, 1300, 30, 22, 30));
  var eat = [[752, 578, 1, P.blue], [846, 578, 4, P.green], [330, 578, 3, P.violet]].map(function (q, i) { var n = s.add(diner(q[2], q[3], i)); n.set({ x: q[0], y: q[1] }); return n; });
  var cook = s.actor('Mrs Bell', { x: 496, y: 584, mood: 'happy', layer: 'mid' }); cook.at(560, 318, 'f', 1);
  var pot = s.add(L.bench(290, 446, 660) + sack(418, 446, .7, { open: 1 }) + K.g(K.path('M-88,-96L-80,-10Q-78,0 -66,0L66,0Q78,0 80,-10L88,-96Z', { f: P.metal2, pr: 1 }) + K.shade('M20,-96L88,-96L80,-10Q78,0 66,0L10,0Z', 2) + K.ell(0, -96, 90, 18, { f: P.accent }) + K.ell(0, -96, 74, 11, { f: '#ec7f37', w: 0 }) + K.path('M-88,-72C-112,-72 -112,-36 -84,-38M88,-72C112,-72 112,-36 84,-38', { w: 9 }), { x: 606, y: 446, sc: .9 }) + bowl(752, 446) + bowl(846, 446) + bowl(322, 446));
  s.add([0, 1, 2].map(function (i) { return K.g(K.path('M0,0C-16,-22 14,-36 0,-60C-12,-78 10,-90 2,-108', { s: P.paper, w: 9, cls: 'steam' }), { x: 590 + i * 34, y: 338 }); }).join(''), 'fx');
  s.add([70, 160, 1060, 1150, 1230].map(function (x, i) { return K.g(diner(i * 2 + 1, [P.accent, P.blue, P.accent2, P.rose, P.green][i], i) + K.path('M-36,-106L36,-106C34,-80 20,-72 0,-72C-20,-72 -34,-80 -36,-106Z', { f: P.paper, w: 5 }), { x: x, y: 640 - (i % 2) * 20 }); }).join(''), 'mid');
  s.add(K.g(cupboard(0, 0, true), { x: 878, y: 196, sc: .56 })); var b = s.actor('Bosun', { x: 926, y: 196, dir: -1, sc: .84 });
  var w = s.actor('Wren', { x: 706, y: 668, dir: -1, mood: 'happy', layer: 'fg' }), t = s.actor('Mr Tarn', { x: 930, y: 668, dir: -1, layer: 'fg', sc: .92 });
  return { alt: 'The hall is warm. Steam rises from a big pot. The cook sprinkles a pinch of salt into the soup. The salt sack is beside her. People eat and smile. Bosun sits on the empty poison cupboard. Its door is open.',
    enter: function () { for (var i = 0; i < 16; i++) (function (i) { s.wait(300 + i * 70).then(function () { var g = s.add(K.rect(-3, -3, 7, 7, { f: '#fff', w: 2 }), 'fx'); s.tween(260, function (k) { g.set({ x: 560 + i % 4 * 5, y: 328 + k * 30 }); }, 'in').then(function () { g.del(); }); }); })(i); },
    say: function (j) { if (j === 0) { w.hop(2); w.pose('up'); w.look(440, 400); } else { w.pose('rest'); t.pose('pointup'); w.turn(1); w.look(930, 420); t.pose({ f: [.86, -.42], b: [-.12, .9] }); } },
    do: function (done) { t.pose('rest'); w.turn(-1); w.look(606, 360); s.tap({ x: 606, y: 360, r: 70 }, 'The soup', function () { s.sfx.splash(); w.pose('up'); t.mood('happy'); cook.mood('proud'); b.pose('flap'); b.hop(2); eat.forEach(function (e, i) { var y = e.y; s.wait(i * 120).then(function () { return s.tween(520, function (k) { e.set({ y: y - Math.abs(Math.sin(k * 6.28)) * 18 }); }, 'lin'); }); }); s.burst(606, 236, 'Yum!').then(function () { b.pose('rest'); }).then(done); }); } };
}
] },

/* =============== CHAPTER 2 =============== */
2: { beats: [
/* 1. the glass room on the balance */
function (s) {
  s.bg('glassroom', gr()); glassRoom(s, {});
  var v = s.actor('Inspector Vane', { x: 336, y: 650, mood: 'cross', pose: 'write' }), w = s.actor('Wren', { x: 940, y: 656, dir: -1, mood: 'worried' }); v.hold(note(), { hand: 'b' });
  return { alt: 'Morning in the Stores. A glass room stands on a huge balance. Inside are a gas lamp, now out, and the gas bottle that fed it through a hose. The inside of the glass is misty. The door has a label and a seal. Inspector Vane writes in a notebook.',
    say: function (j) { if (j === 0) { v.pose({ f: [.98, -.1], b: [.3, .5] }); v.look(700, 440); } else { v.pose('write'); w.pose('shrug'); w.hop(1); v.look(940, 500); } },
    do: function (done) { w.pose('rest'); v.x = 336; s.tween(500, function (k) { v.x = 336 + 30 * k; }); v.look(640, 330); s.tap({ x: 468, y: 176, w: 344, h: 300 }, 'The glass room', function () { s.sfx.clank(); s.cam(640, 330, 1.7, 700); var g = s.add(K.tag('SEALED\nNOTHING IN. NOTHING OUT.', 640, 318, { size: 27, font: 'sign', bg: P.hi, pad: 16 }), 'fx'); g.pop(); s.wait(2200).then(done); }); } };
},
/* 2. build CH4 */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); s.add(L.bench(400, 470, 480)); var TR = [['C', 'carbon', 484], ['H', 'hydrogen', 640], ['O', 'oxygen', 796]];
  var tray_ = s.add(K.rect(400, 372, 480, 98, { f: P.wood, pr: 1, r: 6 }) + TR.map(function (q) { return K.rect(q[2] - 72, 380, 144, 82, { f: '#dcc99c', w: 4 }) + atm(q[0], q[2] - 42, 405, 20) + atm(q[0], q[2], 405, 20) + atm(q[0], q[2] + 42, 405, 20) + K.text(q[1], q[2], 453, { size: 27 }); }).join(''));
  s.add(K.board(306, 116, 160, 74, { f: P.hi }) + formula('CH4', 386, 168, 46)); s.add(K.tag('methane', 386, 212, { size: 28 }));
  var v = s.actor('Inspector Vane', { x: 330, y: 680, layer: 'fg', pose: 'hips', mood: 'cross' }), t = s.actor('Mr Tarn', { x: 946, y: 680, layer: 'fg', dir: -1, pose: 'rest' }), B = s.add('', 'mid'), at = [], done = false, hit = [], MAX = 10; B.set({ x: 686, y: 236 });
  function draw(pop) { var cs = at.filter(function (a) { return a === 'C'; }).length, q = '', gap = Math.min(90, 280 / Math.max(1, cs - 1)), cx = [], i, spots = [], k = 0, j = 0; for (i = 0; i < cs; i++) cx.push((i - (cs - 1) / 2) * gap);
    if (cs === 1) spots = [[-68, 0], [68, 0], [0, -68], [0, 68], [-64, -64], [64, -64], [-64, 64], [64, 64], [-124, 0], [124, 0]]; else if (cs) { cx.forEach(function (x) { spots.push([x, -68]); }); cx.forEach(function (x) { spots.push([x, 68]); }); [[-1, 0], [1, 0], [-1, -62], [1, -62], [-1, 62], [1, 62]].forEach(function (p) { spots.push([p[0] * (cx[cs - 1] + 68), p[1]]); }); } else for (i = 0; i < at.length; i++) spots.push([((i % 5) - (Math.min(5, at.length) - 1) / 2) * 62, Math.floor(i / 5) * 62]);
    function one(a, ix, x, y, r) { q += '<g data-i="' + ix + '" role="button" tabindex="0" aria-label="Take off this ' + { C: 'carbon', H: 'hydrogen', O: 'oxygen' }[a] + ' atom" style="cursor:pointer">' + K.atom(a, x, y, r) + '</g>'; }
    at.forEach(function (a, ix) { if (a !== 'C') { var p = spots[k++] || [0, 0]; one(a, ix, p[0], p[1], a === 'O' ? 32 : 27); } }); at.forEach(function (a, ix) { if (a === 'C') one(a, ix, cx[j++], 0, 42); }); B.html(q);
    [].forEach.call(B.el.querySelectorAll('[data-i]'), function (e) { var off = function () { if (done) return; at.splice(+e.dataset.i, 1); s.sfx.drop(); draw(); }; e.addEventListener('click', off); e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); off(); } }); }); if (pop) s.sfx.pop(); }
  function put(a) { if (done) return; if (at.length >= MAX) { s.sfx.thud(); B.shake(); return; } at.push(a); draw(1); }
  function stop() { done = true; hit.forEach(function (h) { h.del(); }); hit = []; }
  return { tall: true, alt: 'A tray of model atoms with three parts: carbon, hydrogen and oxygen. A card shows the formula for methane, C H 4, with a small 4 after the H.',
    say: function (j) { if (j === 0) { v.hop(1); } else { t.pose({ f: [.16, -1], b: [-.12, .9] }); v.look(386, 160); t.look(386, 160); s.tween(900, function (k) { tray_.set({ x: Math.sin(k * 18) * 4 * (1 - k) }); }, 'lin'); } },
    task: function () { t.pose('rest'); v.pose('arms'); hit = TR.map(function (q) { return s.tap({ x: q[2] - 72, y: 376, w: 144, h: 90 }, 'Add a ' + q[1] + ' atom', function () { put(q[0]); }, { keep: true, ring: false, noauto: true }); }); },
    build: { mount: function (w) { var r = w.row(); [['C', 'Add carbon'], ['H', 'Add hydrogen'], ['O', 'Add oxygen']].forEach(function (q) { r.appendChild(w.button(q[1], function () { put(q[0]); })); }); w.text('Tap an atom on the model to take it off.'); w.button('Clear', function () { if (done) return; at = []; draw(); }, 'link'); },
      check: function () { var n = function (x) { return at.filter(function (a) { return a === x; }).length; }, c = n('C'), h = n('H'), o = n('O'); if (!at.length) return null; if (c === 1 && h === 4 && !o) return true; if (o) return 'CH₄ has no O in it, so methane has no oxygen atoms. Which two elements does the formula name?'; if (c === 4 && h === 4) return 0; if (c === 4 && h === 1) return 1; if (c === 1 && h === 1) return 2; return 'The formula says ' + 'CH₄. You have ' + c + ' C and ' + h + ' H. Look at which symbol the small 4 follows.'; },
      solve: function () { at = ['C', 'H', 'H', 'H', 'H']; draw(1); stop(); } },
    wrong: function () { v.mood('cross'); v.pose('hips'); t.mood('think'); s.sfx.buzz(); s.tween(700, function (k) { B.set({ rot: Math.sin(k * 19) * 13 * (1 - k) }); }, 'lin'); v.hop(1); },
    right: function () { stop(); B.set({ rot: 0 }); B.to({ sc: 1.15 }, 200, 'back'); v.mood('calm'); v.pose('rest'); t.mood('happy'); t.pose({ f: [.12, .9], b: [-.5, -.85] }); } };
},
/* 3. 2O2 */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); s.add(L.bench(440, 486, 400)); var fl = s.add(K.flame(640, 436, 1.5)); fl.pivot(640, 436); s.add(K.g(K.path('M-60,0L60,0L44,-24L-44,-24Z', { f: P.accent2 }) + K.rect(-16, -50, 32, 28, { f: P.metal }), { x: 640, y: 486 }));
  s.add(ch4(400, 196, 1) + K.tag('methane', 400, 306, { size: 28 }) + K.arrow(486, 240, 598, 330, { c: P.accent }) + K.arrow(762, 240, 682, 330, { c: P.accent })); var card = s.add(K.board(768, 108, 222, 184, { f: P.paper }) + formula('2O2', 879, 180, 64) + K.tag('oxygen', 879, 318, { size: 28 })), o = s.add(''), tk = 0;
  var t = s.actor('Mr Tarn', { x: 340, y: 694, sc: .86, layer: 'fg', pose: 'rest', goggles: true }), v = s.actor('Inspector Vane', { x: 930, y: 694, sc: .86, layer: 'fg', dir: -1, pose: 'write', goggles: true }); v.hold(note(), { hand: 'b' });
  function pairs() { return [828, 930].map(function (x) { return atm('O', x - 20, 244, 23) + atm('O', x + 20, 244, 23); }).join(''); }
  return { alt: 'A model of a methane molecule on the left: one carbon atom with four hydrogen atoms. On the right, a card that reads 2 O 2, with a big 2 in front and a small 2 after the O. Arrows show methane and oxygen meeting at a flame.',
    say: function () { t.pose('pointup'); t.look(879, 200); v.look(879, 200); },
    task: function () { t.pose('think'); },
    /* the pupil's own count lands on the card. If it is wrong, it will not stay on. */
    number: { say: function (val, ok) { if (ok) return; var me = ++tk, n = K.clamp(Math.round(val), 0, 12), z = n > 6 ? 13 : 19; if (!n) { card.shake(); return; } o.set({ x: 0, y: 0, rot: 0, op: 1, cx: 0, cy: 0 }); o.html(Array.apply(0, Array(n)).map(function (x, i) { var c = Math.min(6, n); return K.atom('O', 879 + (i % 6 - (c - 1) / 2) * (z * 2 + 6), (n > 6 ? 226 : 244) + Math.floor(i / 6) * 32, z, { label: z < 15 ? false : undefined }); }).join('')); o.show(); s.sfx.pop(); card.shake(); s.wait(700).then(function () { if (me !== tk) return; s.sfx.whoosh(); v.hop(1); v.mood('shock'); return s.tween(520, function (k) { if (me === tk) o.set({ y: 420 * k * k, rot: 0, op: 1 - k * k }); }, 'lin'); }).then(function () { if (me !== tk) return; o.html(''); o.set({ y: 0, op: 1 }); v.mood('think'); }); } },
    right: function () { tk++; o.set({ x: 0, y: 0, rot: 0, op: 1 }); o.html(pairs()); o.show(); o.cx = o.cy = 0; o.pop(); v.mood('happy'); t.mood('happy'); t.pose('wave'); s.tween(700, function (k) { fl.set({ sc: 1 + Math.sin(k * 3.14) * .4 }); }, 'lin'); } };
},
/* 4. nine atoms, two trays */
function (s) {
  s.bg('flame', K.rect(-40, -40, 1360, 800, { f: '#16333d', w: 0 }) + bigFlame());
  var NAME = { C: 'carbon', H: 'hydrogen', O: 'oxygen' }, el = ['C', 'H', 'H', 'H', 'H', 'O', 'O', 'O', 'O'], st = [[396, 200], [396, 140], [396, 260], [336, 200], [456, 200], [858, 140], [908, 140], [858, 250], [908, 250]], home = [[640, 104], [326, 142], [424, 96], [856, 96], [954, 142], [400, 226], [522, 164], [758, 164], [880, 226]], A = [], cntP = s.add('');
  s.add(tray(330, 366, 'CO₂', 'carbon dioxide') + tray(650, 366, 'H₂O', 'water'));
  function R(e) { return e === 'H' ? 27 : 33; }
  function count() { var n = { C: 0, H: 0, O: 0 }; A.forEach(function (a) { n[a.el_]++; }); cntP.html(K.g(K.rect(-150, -28, 300, 54, { f: P.paper, r: 4 }) + ['C', 'H', 'O'].map(function (e, i) { return atm(e, -112 + i * 96, -1, 20) + K.text(n[e], -72 + i * 96, 10, { size: 32 }); }).join(''), { x: 640, y: 326 })); }
  el.forEach(function (e, i) { var n = s.add(K.atom(e, 0, 0, R(e)), 'fg'); n.el_ = e; n.i = i; n.set({ x: st[i][0], y: st[i][1] }); A.push(n); }); count();
  [1, 2, 3, 4].forEach(function (i) { A[i].el.parentNode.insertBefore(A[i].el, A[0].el); });
  var T = [[], []], Made = [], tags = [], TX = [480, 800], apart = false;
  function seat(k) { var q = T[k].length; T[k].forEach(function (n, j) { var x = TX[k] + (j - (q - 1) / 2) * 64; n.setHome(x, 418); n.to({ x: x, y: 418 }, 180, 'out'); }); }
  function kinds(k) { return T[k].map(function (n) { return n.el_; }).sort().join(''); }
  function lift(k) { var f = kinds(k); if (!((k === 0 && f === 'COO') || (k === 1 && f === 'HHO'))) return; var l = T[k].slice(); T[k] = []; var mid = l.filter(function (n) { return n.el_ === (k ? 'O' : 'C'); })[0], ends = l.filter(function (n) { return n !== mid; }), px = [390, 640, 890][Made.length % 3], py = k ? 584 : 596; Made.push(k); l.forEach(function (n) { n.made = n.lock = true; }); s.sfx.ok(); mid.to({ x: px, y: py }, 500, 'back'); ends.forEach(function (e, j) { e.to({ x: px + (k ? (j ? 38 : -38) : (j ? 56 : -56)), y: py + (k ? 30 : 0) }, 500, 'back'); }); s.wait(350).then(function () { if (!l[0].made) return; var g = s.add(K.tag(k ? 'H₂O' : 'CO₂', px, 674, { size: 28 }), 'fg'); g.pop(); tags.push(g); }); }
  function out_(n) { T.forEach(function (t) { var i = t.indexOf(n); if (i >= 0) t.splice(i, 1); }); }
  function settle() { lift(0); lift(1); seat(0); seat(1); }
  function spot(n) { return n.spare ? [590 + (n.slot || 0) * 100, 250] : home[n.i]; }
  function drop_(x, y, n) { out_(n); var k = y > 340 && y < 545 ? (x < 640 ? 0 : 1) : -1; if (k >= 0 && T[k].length < 4) { T[k].push(n); settle(); return true; } n.setHome(spot(n)[0], spot(n)[1]); settle(); return false; }
  function arm(n) { var h = spot(n); s.drag(n, { home: true, drop: drop_, label: NAME[n.el_] + ' atom', hit: { x: -46, y: -46, w: 92, h: 92 } }); n.setHome(h[0], h[1]); }
  function add(e) { var sp = A.filter(function (n) { return n.spare; }); if (sp.length >= 2) { s.sfx.thud(); return; } var n = s.add(K.atom(e, 0, 0, R(e)), 'fg'); n.el_ = e; n.spare = true; n.slot = sp.length && sp[0].slot === 0 ? 1 : 0; A.push(n); n.set({ x: spot(n)[0], y: -40 }); arm(n); n.to({ y: 250 }, 380, 'bounce'); count(); s.sfx.pop(); }
  function back() { if (A.some(function (n) { return n.spare && n.made; })) return reset(); A = A.filter(function (n) { if (n.spare) { out_(n); n.del(); return false; } return true; }); settle(); count(); s.sfx.whoosh(); }
  function reset() { tags.forEach(function (g) { g.del(); }); tags = []; Made = []; T = [[], []]; A = A.filter(function (n) { if (n.spare) { n.del(); return false; } return true; }); A.forEach(function (n, i) { n.made = n.lock = false; n.setHome(home[i][0], home[i][1]); n.to({ x: home[i][0], y: home[i][1] }, 260, 'out'); }); count(); }
  function say2(f) { return ['C', 'H', 'O'].map(function (e) { var n = f.split(e).length - 1; return n ? n + ' ' + e : ''; }).filter(Boolean).join(' and '); }
  return { tall: true, alt: 'Close up on a slow flame. One methane molecule and two oxygen molecules drift in and come apart into nine loose atoms: 1 carbon, 4 hydrogen and 4 oxygen. Two plain trays wait, one for carbon dioxide and one for water.',
    say: function () { s.sfx.wind(); s.tween(900, function (k) { A.forEach(function (n, i) { n.set({ x: st[i][0] + (i < 5 ? 150 : i < 7 ? -170 : -170) * k, y: st[i][1] + Math.sin(k * 9 + (i < 5 ? 0 : i < 7 ? 2 : 4)) * 5 }); }); }, 'io').then(function () { if (apart) return; s.sfx.fizz(); return Promise.all(A.map(function (n, i) { return n.to({ x: home[i][0], y: home[i][1] }, 700, 'back'); })); }); },
    task: function () { apart = true; s.tw = []; A.forEach(function (n, i) { n.set({ x: home[i][0], y: home[i][1] }); arm(n); }); if (!s.RM) s.tick(function (t) { A.forEach(function (n) { if (!n.made && T[0].indexOf(n) < 0 && T[1].indexOf(n) < 0 && n.el.firstChild) n.el.firstChild.setAttribute('transform', 'translate(0,' + (Math.sin(t * 2 + (n.i || 9) * 1.7) * 4).toFixed(1) + ')'); else if (n.el.firstChild) n.el.firstChild.setAttribute('transform', 'translate(0,0)'); }); }); },
    build: { mount: function (w) { w.text('Drag atoms to a tray. A finished molecule lifts off.'); var r = w.row(); r.appendChild(w.button('Take a spare oxygen', function () { add('O'); })); r.appendChild(w.button('Take a spare hydrogen', function () { add('H'); })); r.appendChild(w.button('Put spares back', back, 'link')); r.appendChild(w.button('Start again', reset, 'link')); },
      check: function () { var c = kinds(0), h = kinds(1); if (A.length > 9) return 1; if (h === 'HOO') return 2; if (Made.length === 3 && Made.filter(function (k) { return k === 0; }).length === 1) return true; if (h === 'COO') return 'You have joined 1 C and 2 O. Which formula is that? Move them to the tray with that name.'; if (c === 'HHO') return 'You have joined 2 H and 1 O. Which formula is that? Move them to the tray with that name.'; if (c.length > 2) return 'The CO₂ tray holds ' + say2(c) + '. Look at which atom the small 2 counts.'; if (h.length > 2) return 'The H₂O tray holds ' + say2(h) + '. Look at which atom the small 2 counts.'; return 0; },
      solve: function () { reset(); var go = function (k, es) { es.forEach(function (e) { T[k].push(A.filter(function (n) { return n.el_ === e && !n.made && T[k].indexOf(n) < 0; })[0]); }); lift(k); }; go(0, ['C', 'O', 'O']); go(1, ['O', 'H', 'H']); go(1, ['O', 'H', 'H']); A.forEach(function (n) { n.lock = true; }); } },
    /* loose atoms rattle; a spare atom bounces off the sealed room */
    wrong: function (i) { var l = A.filter(function (n) { return !n.made && (i === 1 ? n.spare : true); }); l.forEach(function (n) { var x = n.x, y = n.y; s.tween(520, function (k) { if (!n.made) n.set({ x: x, y: y - Math.abs(Math.sin(k * 9.4)) * (i === 1 ? 60 : 24) * (1 - k) }); }, 'lin'); }); if (i === 1) { s.sfx.clank(); var g = s.add(K.tag('SEALED', 640, 190, { size: 40, font: 'sign', bg: P.hi }), 'fx'); g.pop(); s.wait(1100).then(function () { return g.hide(200); }).then(function () { g.del(); }); } else s.sfx.thud(); },
    right: function () { s.confetti(640, 560, 22); } };
},
/* 5. the ledger */
function (s) {
  s.bg('glassroom', gr()); glassRoom(s, { drops: 1, x: 390, sc: .5 }); var lg = s.add(ledger('?')), tk = 0; lg.pivot(740, 100); s.add(K.circ(740, 97, 8, { f: P.metal, w: 4 }) + K.rect(660, 428, 262, 56, { f: P.paper, pr: 1, r: 4 }) + ['C', 'H', 'O'].map(function (e, i) { return atm(e, 692 + i * 84, 456, 21) + K.text([1, 4, 4][i], 730 + i * 84, 467, { size: 32 }); }).join(''));
  var v = s.actor('Inspector Vane', { x: 560, y: 690, sc: .86, dir: -1, pose: 'write', mood: 'think' }), dots = s.add('');
  return { alt: 'Water runs down the inside of the glass room. Its door is still sealed. The inspector leans in to look from outside. A counter reads C 1, H 4, O 4. A ledger lists the masses. Before: methane 16 grams, oxygen used 64 grams. After: carbon dioxide 44 grams, water not known yet. The balance under the room read 412.36 kilograms last night and reads the same now.',
    enter: function () { s.tween(700, function (k) { v.x = 566 - 34 * k; v.rot = -7 * k; }, 'out'); v.look(400, 480); },
    say: function () { v.look(400, 500); v.pose({ f: [.7, -.1], b: [.3, .6] }); s.wait(1100).then(function () { v.rot = 0; v.look(740, 250); }); },
    task: function () { v.rot = 0; v.pose('think'); v.dir = 1; v.look(740, 250); },
    /* the ledger hangs on one nail, so a sum that does not balance tips it. Left = before, right = after. */
    number: { say: function (val, ok) { if (ok) return; var me = ++tk, d = 44 + val - 80, a = K.clamp(d / 6, -11, 11), tx = String(val); lg.html(ledger(tx.length > 5 ? '…' : tx + ' g', 0, 1)); s.sfx.clank(); lg.to({ rot: a }, 420, 'back').then(function () { v.mood('shock'); v.hop(1); return s.wait(1300); }).then(function () { if (me !== tk) return; lg.html(ledger('?')); v.mood('think'); return lg.to({ rot: 0 }, 300, 'back'); }); } },
    right: function () { tk++; s.tw = s.tw.filter(function () { return false; }); lg.set({ rot: 0 }); lg.html(ledger('36 g')); v.rot = 0; v.hop_ = 0; v.mood('happy'); v.pose('pointup'); s.sfx.stamp(); } };
},
/* 6. the report */
function (s) {
  s.bg('glassroom', gr()); glassRoom(s, { drops: 1, x: 390, sc: .5 }); s.add(ledger('36 g', 1) + K.circ(740, 97, 8, { f: P.metal, w: 4 }));
  var v = s.actor('Inspector Vane', { x: 720, y: 690, sc: .86, dir: 1, pose: 'write', mood: 'calm' }); v.hold(note(1), { hand: 'b', sc: 1.5, x: 4, y: -8 });
  var pen = K.g(K.rect(-6, -52, 12, 58, { f: P.accent, w: 4 }) + K.path('M-6,6l6,16l6,-16z', { f: P.paper, w: 3 }), { rot: 24 }), rp = s.add(K.board(302, 118, 172, 196, { f: P.white, head: 'REPORT' }) + K.path('M322,190l130,0M322,216l130,0M322,242l96,0', { w: 5, s: P.metal2 }) + K.g(K.rect(-66, -24, 132, 48, { s: P.red, w: 6, r: 5 }) + K.text('NO LEAK', 0, 12, { size: 30, font: 'sign', f: P.red }), { x: 388, y: 280, rot: -8 }), 'fx'); rp.hide(); v.hold(pen, { hand: 'f' });
  return { alt: 'The ledger balances: 80 grams before and 80 grams after. Before: methane and oxygen. After: carbon dioxide and water, and no methane. The inspector turns to a clean page and holds out a pen.',
    say: function () { s.sfx.paper(); s.wait(300).then(function () { v.pose({ f: [.96, -.12], b: [.1, .42] }); v.look(980, 420); }); },
    task: function () { v.pose({ f: [.96, -.12], b: [.1, .42] }); },
    model: function () { v.mood('happy'); v.pose('wave'); v.hop(1); s.sfx.stamp(); rp.pop(); } };
},
/* 7. the fizzing cup */
function (s) {
  s.bg('counter', L.inside({ counter: 1, lamp: false })); var C = cup(s, 620, 372); s.add(K.crate(470, 654, .95), 'act');
  var w = s.actor('Wren', { x: 470, y: 572, goggles: true, mood: 'happy', layer: 'fg' }), t = s.actor('Mr Tarn', { x: 946, y: 650, dir: -1, goggles: true, layer: 'fg', pose: 'rest' }), b = s.actor('Bosun', { x: 800, y: 440, dir: -1 }), fz, tab = s.add(K.rect(-15, -6, 30, 12, { f: '#fff', r: 4 }), 'fg'); w.at(540, 394, 'f', 1); w.hold(K.path('M0,0L70,-128M0,0L42,-134', { w: 11 }) + K.path('M0,0L70,-128M0,0L42,-134', { w: 4, s: P.metal }), {}); tab.set({ x: 595, y: 262 });
  function fizz(on) { if (fz) { fz(); fz = null; } if (on) { var q = 0; fz = s.tick(function (tm, dt) { q -= dt; if (q < 0) { q = .07; bub(); } }); s.sfx.fizz(); } }
  /* a bubble starts at the tablet, rises, and bursts at the top of the water */
  function bub() { var n = s.add(K.circ(0, 0, 4 + Math.random() * 5, { f: '#fff', w: 3 }), 'fg'), x = C.node.x + 596 + Math.random() * 48; s.tween(560, function (k) { n.set({ x: x + Math.sin(k * 8) * 3, y: 358 - k * 46, sc: 1, op: 1 }); }, 'lin').then(function () { return s.tween(120, function (k) { n.set({ sc: 1 + k, op: 1 - k }); }, 'lin'); }).then(function () { n.del(); }); }
  var bt = null, gh = null, gas = s.add(K.cloud(0, 0, 1.3, { f: '#eef6ea' }) + K.text('0.8 g of gas', -2, 6, { size: 29 }), 'fx'), run = 0; gas.set({ x: 484, y: 212 }); gas.hide();
  function still() { if (!run) w.pose('rest'); fizz(false); tab.hide(); C.read('119.2 g'); C.tab(0); w.hold(''); }
  function side() { C.node.set({ x: -136 }); w.x = 318; w.y = 650; w.dir = 1; b.x = 1120; b.y = 400; }
  function start() { run++; still(); side(); if (gh) { gh.del(); gh = null; } if (bt) { bt.del(); bt = null; } gas.hide(); w.pose('think'); w.mood('think'); t.x = 946; t.dir = -1; t.pose('rest'); }
  function done_() { bt = steelBottle(s, 740, 372); bt.lid(0); }
  /* the same test in a strong steel bottle with the lid screwed on */
  function steel() { var me = run; bt = steelBottle(s, 740, 372, 'fg'); bt.lid(.6); bt.read(' '); bt.b.set({ x: 182, y: 196 }); t.at(884, 530, 'f', 200); t.at(958, 530, 'b', 200); return bt.node.pop().then(function () { s.sfx.click(); return s.tween(560, function (k) { bt.lid(.6 - .6 * k, k); }, 'lin'); }).then(function () { s.sfx.clank(); t.pose({ f: [.96, -.4], b: [-.12, .9] }); return bt.b.to({ x: 0, y: 0 }, 420, 'io'); }).then(function () { s.sfx.thud(); bt.read(STEEL); t.pose('rest'); s.sfx.fizz(); return s.tween(1300, function (k) { bt.clock(k); }, 'lin'); }).then(function () { bt.clock(0); return s.wait(150); }); }
  function ghost(i) { var c = K.g(steelArt(0), { x: 0, y: 26, sc: .62 }) + K.text('641.7 g', 0, 62, { size: 30 }) + K.arrow(64, -40, 64, 22, { c: P.red, w: 9 }) + (i ? K.g(feather(), { x: -62, y: -20, rot: -20, sc: .8 }) : K.g(K.path('M-20,0l12,-6l-2,-14l10,8l12,-10l0,14l14,6l-14,6l2,14l-12,-8l-12,8l2,-13z', { f: P.hi, w: 4 }), { x: -64, y: -14 })); gh = s.add(think2(740, 200, c, 108), 'fx'); return gh.pop().then(function () { return s.wait(900); }).then(function () { return gh.hide(150); }); }
  return { alt: 'Wren stands on a crate and uses tongs to drop a tablet into an open cup of water on a balance. It reads 120.0 grams at the start. Bubbles rise and burst at the top of the water. When the fizzing stops, the balance reads 119.2 grams. Wren and Mr Tarn wear eye protection.',
    enter: function () { s.wait(450).then(function () { return s.tween(260, function (k) { tab.set({ x: 595 + 25 * k, y: 262 + 92 * k * k }); }, 'lin'); }).then(function () { if (run) return; tab.hide(); C.tab(1); C.read('120.0 g'); s.sfx.splash(); w.mood('happy'); w.hop(1); fizz(true); return s.tween(3000, function (k) { if (run) return; C.read((120 - .8 * k).toFixed(1) + ' g'); C.tab(1 - k); }, 'lin'); }).then(function () { if (!run) still(); }); },
    say: function (j) { if (j === 0) { b.look(700, 420); b.hop(2); } else { w.hold(''); w.mood('shock'); w.pose('cover'); } },
    task: function () { run++; still(); w.pose('think'); w.mood('think'); C.node.to({ x: -136 }, 500); w.to({ x: 318, y: 650 }, 420); b.fly(1120, 400, 600); },
    choose: function (i, o, shown) { start(); if (shown) { done_(); gas.show(); return; }
      if (i < 2) return ghost(i).then(steel).then(function () { w.mood('shock'); });
      gas.show(); gas.set({ x: 480, y: 300, sc: .2 }); s.sfx.fizz(); return gas.to({ x: 484, y: 212, sc: 1 }, 800, 'out').then(steel); },
    right: function (shown) { w.mood('happy'); w.pose('up'); if (!shown) w.hop(2); } };
},
/* 8. case closed */
function (s) {
  s.bg('counter', L.inside({ counter: 1, lamp: false })); steelBottle(s, 476, 372).lid(0);
  var t = s.actor('Mr Tarn', { x: 328, y: 650, goggles: true, layer: 'fg', pose: 'rest' }), v = s.actor('Inspector Vane', { x: 690, y: 650, layer: 'fg', mood: 'happy' }), w = s.actor('Wren', { x: 846, y: 650, dir: -1, goggles: true, mood: 'happy', layer: 'fg' }), b = s.actor('Bosun', { x: 952, y: 440, dir: -1 }); b.mood('sad');
  function grip(y, ms) { v.at(774, y, 'f', ms); w.at(774, y, 'f', ms); } grip(512, 1);
  var f = s.add(K.g(K.path('M-76,-52L-20,-52L-8,-66L76,-66L76,50L-76,50Z', { f: '#e0b565', pr: 1 }) + K.rect(-64, -42, 128, 76, { f: P.paper, w: 4 }) + K.text('THE\nMISSING\nGAS', 0, -18, { size: 25, lh: 24, font: 'sign' }), { x: 764, y: 388 })); f.hide();
  return { alt: 'The steel bottle, with its lid screwed on, sits on the balance. The reading is the same as at the start. The inspector shakes Wren by the hand. Bosun the parrot hides his head.',
    enter: function () { var n = 0; (function sh() { if (n++ > 5) return; grip(n % 2 ? 498 : 524, 130); s.wait(140).then(sh); })(); },
    cap: function () { s.wait(1000 / 6).then(function () { v.pose('rest'); w.pose('rest'); v.to({ x: 628 }, 300); w.to({ x: 890 }, 300); f.pop(); }); },
    do: function (done) { s.tap({ x: 764, y: 384, r: 70 }, 'The case file', function () { s.sfx.stamp(); var g = s.add(K.g(K.rect(-96, -30, 192, 60, { f: P.paper, s: P.red, w: 8, r: 6 }) + K.text('CLOSED', 0, 17, { size: 46, font: 'sign', f: P.red }), { x: 764, y: 388, rot: -12 }), 'fx'); g.pivot(764, 388); g.set({ sc: 2.4, op: 0 }); g.to({ sc: 1, op: 1 }, 220, 'in').then(function () { s.quake(8, 250); w.pose('up'); w.hop(2); b.mood('calm'); b.hop(1); t.pose('wave'); s.confetti(764, 400, 20); return s.wait(1100); }).then(done); }); } };
}
] } });

/* ---- chapter 1 pieces ---- */
/* kitchen sack, stands on 0,0. open: its neck is open and heaped with white crystals */
function sack(x, y, s, o) { o = o || {}; return K.g((o.open ? K.path('M-50,-122C-40,-160 40,-164 50,-122Z', { f: '#fff', w: 5 }) + [[-22, -138], [0, -148], [20, -136], [4, -132], [-36, -128], [34, -128]].map(function (q, i) { return K.g(K.rect(-6, -6, 12, 12, { f: '#fff', w: 2.5, s: '#8fa3a8' }), { x: q[0], y: q[1], rot: i * 23 }); }).join('') : '') + K.path('M-62,0C-80,-40 -74,-96 -52,-120L-40,-126C-20,-118 22,-118 42,-126L54,-120C76,-96 82,-40 64,0Z', { f: '#ecd9ae', pr: 1 }) + K.shade('M30,-122L54,-120C76,-96 82,-40 64,0L20,0C40,-40 44,-90 30,-122Z', 2) + (o.open ? K.path('M-54,-122C-20,-108 24,-108 56,-122', { w: 11 }) + K.path('M-54,-122C-20,-108 24,-108 56,-122', { w: 5, s: '#ecd9ae' }) : K.path('M-52,-120C-62,-138 -50,-146 -40,-140C-20,-132 20,-132 42,-140C56,-146 64,-134 54,-120', { f: '#ecd9ae', w: 5 }) + K.path('M-46,-122C-20,-112 24,-112 48,-122', { w: 6, s: P.accent })) + K.rect(-54, -94, 110, 70, { f: P.white, w: 4 }) + K.text('SALT', 1, -58, { size: 38, font: 'sign', f: P.blue, cls: 'deco' }) + K.text('sodium chloride', 1, -35, { size: 14, cls: 'deco' }), { x: x, y: y, sc: s || 1 }); }
/* Wren hugs the sack: it moves with her, and her hands are on its sides */
function hug(w, d) { w.dir = d; w.pose({ f: [.47, .74], b: [-.47, .74] }, 0); w.hold(sack(0, 0, .82), { x: -57 * d, y: 46 }); }
/* poison cupboard. 180 wide, 250 tall, top left at x,y */
function cupboard(x, y, open) { return K.rect(x, y, 180, 250, { f: open ? '#34403f' : P.accent2, pr: 1 }) + (open ? K.rect(x + 12, y + 118, 156, 10, { f: P.wood, w: 4 }) + K.g(K.path('M0,0L30,-16L30,262L0,250Z', { f: P.accent2, w: 5 }), { x: x + 180, y: y }) : K.rect(x + 14, y + 14, 152, 222, { w: 4 }) + K.path('M' + (x + 90) + ',' + (y + 46) + 'l44,76l-88,0z', { f: P.paper, w: 6 }) + K.text('!', x + 90, y + 112, { size: 56, font: 'sign', cls: 'deco' }) + K.tag('POISON', x + 90, y + 160, { size: 28, font: 'sign', bg: P.ink, f: P.hi, tcls: 'deco' }) + K.circ(x + 150, y + 200, 9, { f: P.hi, w: 4 })); }
/* a person wrapped in a blanket, as a bust. Chin at 0,0 */
function wrapped(i, c, s) { return K.g(K.circ(0, -18, 20, { f: K.SKIN[i % 6], w: 4 }) + K.path('M-21,-20C-22,-46 22,-46 21,-20C10,-30 -10,-30 -21,-20Z', { f: ['#2a1a16', '#a9522a', '#d8d2c8'][i % 3], w: 4 }) + K.circ(-7, -18, 2.6, { f: P.ink, w: 0 }) + K.circ(7, -18, 2.6, { f: P.ink, w: 0 }) + K.path('M-5,-7q5,-4 10,0', { w: 3 }) + K.path('M-32,44C-36,4 -22,-8 0,4C22,-8 36,4 32,44Z', { f: c, w: 4 }) + K.path('M-28,22C-10,30 10,30 28,22M0,4L-4,44', { w: 3, o: .6 }), { sc: s || 1 }); }
function hall() { var c = [P.accent, P.blue, P.green, P.accent2, P.violet, P.rose, P.blue, P.accent]; return K.rect(292, 352, 224, 238, { f: '#d9c59a', pr: 1 }) + K.path('M274,352L404,274L534,352Z', { f: '#9c4a33', pr: 1 }) + K.shadeR(452, 352, 64, 236, 1) + '<clipPath id="hallw"><rect x="308" y="396" width="190" height="112"/></clipPath>' + K.rect(308, 396, 190, 112, { f: P.hi, w: 0 }) + '<g clip-path="url(#hallw)">' + [0, 1, 2, 3].map(function (i) { return K.g(wrapped(i + 2, c[i], .86), { x: 332 + i * 48, y: 448 }); }).join('') + [0, 1, 2, 3, 4].map(function (i) { return K.g(wrapped(i, c[7 - i]), { x: 314 + i * 46, y: 486 }); }).join('') + '</g>' + K.line(403, 396, 403, 508, { w: 4 }) + K.rect(308, 396, 190, 112, { w: 7 }) + K.rect(298, 508, 210, 12, { f: P.wood, w: 5 }) + K.tag('HALL', 404, 346, { size: 30, font: 'sign' }); }
/* two passengers under one blanket: four feet */
function twoInOne() { return K.path('M-34,0l0,-16M-12,0l0,-16M12,0l0,-16M34,0l0,-16', { w: 13 }) + K.g(wrapped(1, P.accent), { x: -20, y: -62 }) + K.g(wrapped(4, P.accent), { x: 22, y: -58 }) + K.path('M-58,-12C-64,-50 -52,-74 -26,-64C-10,-58 8,-58 24,-60C52,-68 62,-46 56,-12C20,-4 -24,-4 -58,-12Z', { f: P.accent, pr: 1 }) + K.path('M-54,-34C-20,-24 20,-24 56,-34M-54,-22C-20,-12 20,-12 54,-22', { w: 4, s: P.paper }); }
/* pictures for the thought bubbles, centred on 0,0 */
function crystals() { var r = K.rnd(4), q = K.path('M-76,46C-50,-4 -16,-30 2,-30C26,-30 54,2 78,46Z', { f: '#fff' }); for (var i = 0; i < 20; i++) { var x = -54 + r() * 108, h = 40 - Math.abs(x) * .62; q += K.g(K.rect(-7, -7, 14, 14, { f: '#fff', w: 3, s: '#8fa3a8' }), { x: x, y: 38 - r() * Math.max(6, h * 1.4), rot: r() * 90 }); } return q; }
function mix() { return K.g(K.cloud(0, 0, .95, { f: '#c9dd8c' }), { x: 6, y: -26 }) + K.g(K.cloud(0, 0, .5, { f: '#c9dd8c' }), { x: -40, y: -64 }) + K.path('M-56,62L-66,34L-36,12L8,18L34,10L60,36L50,62Z', { f: P.metal }) + K.shade('M8,18L34,10L60,36L50,62L14,62Z', 2) + K.path('M-46,38L-26,24L-6,28', { s: '#fff', w: 6 }); }
function two(d, q) { return K.atom('Na', -d, 0, 38) + K.atom('Cl', d, 0, 38) + (q ? K.circ(0, 0, 44, { f: P.white, w: 5, dash: '9 8' }) + K.text('?', 0, 22, { size: 62 }) : ''); }
function think2(x, y, c, r) { r = r || 100; return K.circ(x, y, r, { f: P.white, w: 5, dash: '12 9' }) + K.g(c, { x: x, y: y }); }
/* salt */
function saltGrid(nx, ny, r) { var s = ''; for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) s += atm((i + j) % 2 ? 'Cl' : 'Na', r + i * r * 2, r + j * r * 2, r); return s; }
function grains(x, y) { var r = K.rnd(9), q = ''; for (var i = 0; i < 34; i++) { var a = (r() + r() - 1) * 52; q += K.rect(x + a, y - 5 - r() * Math.max(2, 17 - Math.abs(a) * .3), 6, 6, { f: '#fff', w: 1.5, s: '#8fa3a8' }); } return q; }
function scatter(cx, cy) { var r = K.rnd(5), q = ''; for (var i = 0; i < 46; i++) { var a = r() * 6.28, z = Math.sqrt(r()) * 142, w = 15 + r() * 9; q += K.g(K.rect(-w / 2, -w / 2, w, w, { f: '#fff', w: 3, s: '#8fa3a8' }), { x: cx + Math.cos(a) * z, y: cy + Math.sin(a) * z * .86, rot: r() * 90 }); } return q; }
/* one cube-shaped crystal, seen large */
function oneCrystal() { var s = '#8fa3a8'; return K.path('M-96,-40L10,-10L10,112L-96,74Z', { f: '#dfeaec', w: 6, s: s }) + K.path('M10,-10L108,-52L108,62L10,112Z', { f: '#c3d3d7', w: 6, s: s }) + K.path('M-96,-40L4,-88L108,-52L10,-10Z', { f: '#fbfefe', w: 6, s: s }) + K.path('M-74,-4L-30,10M-74,16L-50,24M36,2L72,-14M-44,-46L0,-66', { w: 6, s: '#fff' }); }
function spoon(full) { return K.path('M0,0L-62,-6', { w: 9 }) + K.path('M0,0L-62,-6', { w: 3, s: P.metal }) + K.ell(-78, -7, 20, 10, { f: P.metal }) + (full ? K.path('M-94,-10C-90,-26 -66,-26 -62,-10Z', { f: '#fff', w: 4 }) : ''); }
/* an atom with a letter big enough to read on a phone */
function atm(el, x, y, r) { return K.atom(el, x, y, r, { label: false, w: 3.5 }) + K.text(el, x, y + 8, { size: 23, f: K.ATOM[el][1] }); }
function pair(a, x, y, r, rot) { var dx = Math.cos(rot) * r * .86, dy = Math.sin(rot) * r * .86; return atm(a, x - dx, y - dy, r) + atm(a, x + dx, y + dy, r); }
/* the four drawer windows: centred on 0,0, radius 74 */
function drawerWin(k) {
  var id = 'dw' + k, s = '<clipPath id="' + id + '"><circle r="74"/></clipPath>' + K.circ(0, 0, 74, { f: P.white, w: 0 }) + '<g clip-path="url(#' + id + ')">', i, j;
  if (k === 'P') s += pair('Cl', -22, -33, 18, .45) + pair('Cl', 36, 4, 18, 1.9) + pair('Cl', -26, 36, 18, .1);
  if (k === 'Q') for (j = -3; j < 3; j++) for (i = -3; i < 3; i++) if (Math.hypot(i + .5, j + .5) * 37 < 91) s += atm((i + j) % 2 ? 'Na' : 'Cl', (i + .5) * 37, (j + .5) * 37, 18.5);
  if (k === 'R') s += pair('N', -26, -36, 17, .25) + pair('O', 36, -20, 17, 1.9) + pair('N', 22, 42, 17, -.35) + pair('O', -38, 24, 17, 1.1);
  if (k === 'S') for (j = 0; j < 5; j++) for (i = 0; i < 6; i++) if (Math.hypot(-105 + i * 42 + (j % 2) * 21, -73 + j * 36.4) < 90) s += atm('Fe', -105 + i * 42 + (j % 2) * 21, -73 + j * 36.4, 21);
  return s + '</g>' + K.circ(0, 0, 74, { w: 7 });
}
function drawer(k, x, y) { return K.g(K.rect(-82, -84, 164, 200, { f: P.wood, pr: 1, r: 6 }) + K.shadeR(44, -84, 38, 200, 1) + drawerWin(k) + K.circ(-66, -68, 22, { f: P.ink, w: 0 }) + K.text(k, -66, -57, { size: 32, f: P.hi, font: 'sign' }) + K.rect(-34, 88, 68, 16, { f: P.metal, w: 4, r: 8 }), { x: x, y: y }); }
/* the COMPOUND cupboard on the wall, with drawer Q in it */
function mini(t, x) { return K.rect(x, 152, 118, 142, { f: P.wood2, pr: 1 }) + K.rect(x + 8, 160, 102, 126, { f: '#5f3a22', w: 4 }) + K.g(drawer('Q', 0, 0), { x: x + 59, y: 216, sc: .54 }).replace(/dwQ/g, 'dwMini').replace(/class="tx /g, 'class="tx deco ') + K.rect(x - 8, 122, 142, 34, { f: P.ink, r: 4 }) + K.text(t, x + 63, 147, { size: 25, f: P.hi, font: 'sign' }); }
function rays(x, y) { var q = ''; for (var i = -3; i <= 3; i++) q += K.line(x + 76, y + i * 20, x + 94 - Math.abs(i) * 2, y + i * 27, { s: P.hi, w: 6 }); return q; }
function powder(c1, c2, n, seed) { var r = K.rnd(seed), s = ''; for (var i = 0; i < n; i++) { var a = r(); s += K.circ(-36 + r() * 72, -5 - r() * 36, 3 + r() * 2.4, { f: a < .5 ? c1 : c2, w: 0 }); } return s; }
/* jar X: grey and yellow specks. Xs: the yellow powder left behind. Y: one black solid. Stands on 0,0 */
function jar(k) { var d = 'M-34,-96Q-46,-88 -46,-74L-46,-8Q-46,0 -38,0L38,0Q46,0 46,-8L46,-74Q46,-88 34,-96Z'; return K.path(d, { f: P.glass, w: 0, o: .85 }) + (k === 'X' ? K.path('M-44,-44C-20,-50 20,-40 44,-46L44,-8Q44,-2 38,-2L-38,-2Q-44,-2 -44,-8Z', { f: '#d9c06a', w: 0 }) + powder('#6f7478', '#f0c93e', 90, 4) : k === 'Xs' ? K.path('M-43,-30C-20,-36 20,-26 43,-32L43,-8Q43,-3 38,-3L-38,-3Q-43,-3 -43,-8Z', { f: '#f0c93e', w: 0 }) + powder('#d9b02f', '#f7dc6e', 40, 6).replace(/cy="-(3[0-9]|4[0-9])/g, 'cy="-12') : K.path('M-40,-4L-36,-34L-18,-50L8,-44L28,-52L40,-24L38,-4Z', { f: '#26292c', w: 4 }) + K.path('M-20,-34L-6,-26M10,-34L22,-22', { s: '#5c6468', w: 4 })) + K.path(d, { w: 5 }) + K.path('M-34,-98L34,-98', { w: 7, o: .5 }) + K.path('M-36,-74L-36,-54', { s: '#fff', w: 6, o: .9 }); }
function jarTag(k, x) { return K.tag(k, x, 478, { size: 36, font: 'sign', width: 40 }); }
function outTags() { return K.tag('iron out', 660, 232, { size: 28 }) + K.tag('no iron out', 808, 303, { size: 28 }); }
function filing(x, y, r) { return K.g(K.rect(-5, -2.5, 10, 5, { f: '#6f7478', w: 2 }), { x: x, y: y, rot: r }); }
/* a horseshoe magnet, poles down, wrapped in cling film */
function magnet() { return K.g(K.path('M-44,-64L-44,-10A44,44 0 0,0 44,-10L44,-64L18,-64L18,-12A18,18 0 0,1 -18,-12L-18,-64Z', { f: P.accent, w: 6 }) + K.rect(-44, -66, 26, 22, { f: P.metal, w: 6 }) + K.rect(18, -66, 26, 22, { f: P.metal, w: 6 }) + '<path d="M-52,-74L52,-74L54,36L-52,38Z" fill="#fff" opacity=".3"/><path d="M-50,-70C-30,-60 20,-66 50,-72M-50,28C-20,18 20,38 52,26M-50,-68L-48,34M50,-70L50,30" stroke="#fff" stroke-width="4" fill="none" opacity=".85"/>', { rot: 180, sc: .68 }); }
/* where iron filings sit on the poles, from the middle of the magnet */
function seats() { var r = K.rnd(3), q = []; for (var i = 0; i < 40; i++) q.push([(i % 2 ? 21 : -21) + (r() - .5) * 24, 44 + r() * 14, r() * 180]); return q; }
function magTip(on) { return on ? K.g(magnet(), { y: -38 }) + seats().map(function (q) { return filing(q[0], q[1] - 38, q[2]); }).join('') : K.g(jar('Y'), { y: 88, sc: .62 }); }
/* Mr Tarn holds a rod. The magnet hangs from it on a string */
function fishing(s, t, x, y) { var ln = s.add('', 'fg'), m = s.add(magnet() + '<g class="ir"></g>', 'fg'), g = seats(), F = { m: m, grains: g }; m.set({ x: x, y: y }); t.at(t.x + 84, t.y - 258, 'f', 1);
  function up() { var h = t.handXY('f'), tx = m.x, ty = Math.max(70, m.y - 142), dx = h[0] - tx, dy = h[1] - ty, l = Math.hypot(dx, dy) || 1; ln.html(K.line(h[0] + dx / l * 34, h[1] + dy / l * 34, tx, ty, { w: 11 }) + K.line(h[0] + dx / l * 34, h[1] + dy / l * 34, tx, ty, { w: 4, s: P.wood }) + K.line(tx, ty, m.x, m.y - 26, { w: 3 })); }
  up(); s.tick(up); F.to = function (a, b, ms) { return m.to({ x: a, y: b }, ms); }; F.load = function () { m.q('.ir').innerHTML = g.map(function (q) { return filing(q[0], q[1], q[2]); }).join(''); }; F.clean = function () { m.q('.ir').innerHTML = ''; }; return F; }
/* the doorstop, sits on 0,0 */
function marble(wet) { return K.g(K.path('M-56,-22C-58,-48 -30,-62 0,-62C34,-62 58,-46 56,-22C54,-2 30,2 0,2C-32,2 -54,0 -56,-22Z', { f: wet ? '#e9eee6' : P.white, pr: 1 }) + K.shade('M18,-61C42,-58 58,-44 56,-22C54,-2 30,2 4,2C34,-10 40,-40 18,-61Z', 1) + K.path('M-40,-36C-22,-46 -16,-26 4,-34C16,-40 22,-50 32,-48M-26,-10C-10,-18 6,-6 22,-16C30,-22 38,-20 46,-24', { s: P.metal2, w: 4 }) + (wet ? K.path('M-36,-44C-26,-52 -14,-54 -6,-54', { s: '#fff', w: 7 }) : ''), {}); }
function froth() { var r = K.rnd(12), q = ''; for (var i = 0; i < 26; i++) { var a = r() * 6.28, z = 50 + r() * 26; q += K.circ(Math.cos(a) * z, -30 + Math.sin(a) * z * .72, 5 + r() * 8, { f: P.glass, w: 3.5 }); } return q; }
function drop(k) { return K.g(K.path('M0,-9C7,2 5,9 0,9C-5,9 -7,2 0,-9Z', { f: '#8fd0d8', w: 3 }), { sc: k || 1 }); }
/* somebody eating soup: a bust, chin at about 0,-130 above the floor line */
function diner(i, c, h) { return K.g(K.circ(0, -60, 34, { f: K.SKIN[i % 6] }) + K.path('M-34,-70C-30,-104 30,-104 34,-70C14,-84 -14,-84 -34,-70Z', { f: ['#2a1a16', '#a9522a', '#d8d2c8'][h % 3] }) + K.path('M-12,-52q12,12 24,0', { w: 4 }) + K.circ(-12, -66, 4, { f: P.ink, w: 0 }) + K.circ(12, -66, 4, { f: P.ink, w: 0 }) + K.path('M-56,90C-56,-6 -40,-30 0,-28C40,-30 56,-6 56,90Z', { f: c, pr: 1 }), { y: -120, sc: .92 }); }
function bowl(x, y) { return K.g(K.ell(0, -32, 32, 7, { f: '#ec7f37' }) + K.path('M-32,-32C-30,-8 -16,0 0,0C16,0 30,-8 32,-32C14,-24 -14,-24 -32,-32Z', { f: P.paper }), { x: x, y: y }); }

/* ---- chapter 2 pieces ---- */
function gr() { return L.inside({ left: true, right: true, lamp: false }); }
function note(blank) { return K.rect(-22, -18, 42, 34, { f: P.paper, w: 4 }) + K.line(-22, -18, 20, -18, { w: 7 }) + (blank ? '' : K.path('M-14,-6l24,0M-14,4l18,0', { w: 3 })); }
/* the sealed glass room on its balance. A gas lamp (out) is fed by a hose from the gas bottle. Stands on y = 560 */
function glassRoom(s, o) { var x = o.x || 640, sc = o.sc || 1, sm = sc < .8, f = { x: x, y: 560, sc: sc }, D = [], r = K.rnd(6), i;
  s.add(K.g(K.rect(-230, -60, 460, 60, { f: P.metal, pr: 1, r: 8 }) + K.rect(-108, -51, 216, 42, { f: P.ink, w: 0, r: 4 }) + K.text(ROOM, 0, -19, { size: 32, f: P.hi, font: 'num', cls: sm ? 'deco' : '' }) + K.rect(-200, -82, 400, 18, { f: P.metal2, r: 8 }) + K.rect(-172, -380, 344, 298, { f: '#d9efe9', o: .85 }) +
    K.path('M-92,-94C-60,-74 30,-76 60,-90C88,-104 62,-190 84,-232L104,-238', { w: 11 }) + K.path('M-92,-94C-60,-74 30,-76 60,-90C88,-104 62,-190 84,-232L104,-238', { w: 4, s: P.orange }) +
    K.g(K.path('M-34,0L34,0L24,-20L-24,-20Z', { f: P.accent2 }) + K.rect(-9, -40, 18, 20, { f: P.metal }) + K.rect(-20, -48, 40, 10, { f: P.metal2, w: 4 }) + K.path('M-20,-48L-24,-96L24,-96L20,-48Z', { f: P.glass }) + K.path('M0,-50L0,-66M-8,-66L8,-66', { w: 5 }) + K.path('M-30,-96L30,-96L16,-114L-16,-114Z', { f: P.accent2 }), { x: -112, y: -84, sc: 1.2 }) +
    K.g(K.path('M-28,0L-28,-84C-28,-106 -14,-110 -10,-116L10,-116C14,-110 28,-106 28,-84L28,0Z', { f: P.accent, pr: 1 }) + K.rect(-10, -134, 20, 18, { f: P.metal }) + K.text('CH₄', 0, -44, { size: 27, f: P.paper, cls: sm ? 'deco' : '' }), { x: 116, y: -84, sc: 1.2 }) +
    K.rect(-54, -340, 112, 256, { f: '#eaf6f2', o: .55, w: 6 }) + K.circ(44, -204, 7, { f: P.hi, w: 4 }) +
    '<rect x="-170" y="-378" width="340" height="294" fill="#fff" opacity=".3"/><rect x="-170" y="-378" width="340" height="130" fill="url(#htw)"/>', f));
  if (o.drops) { var dn = s.add(''); for (i = 0; i < 12; i++) D.push([-150 + i * 27 + r() * 10, r(), .05 + r() * .09, 50 + r() * 50]); var go = function (t) { dn.html(K.g(D.map(function (q) { var k = (q[1] + t * q[2]) % 1, y = -364 + k * 252; return K.line(q[0], Math.max(-366, y - q[3]), q[0], y, { s: '#fff', w: 7, o: .9 }) + K.path('M' + q[0].toFixed(1) + ',' + (y - 14).toFixed(1) + 'c9,12 9,24 0,24c-9,0 -9,-12 0,-24Z', { f: '#5fb3c6', w: 3.5 }); }).join(''), f)); }; go(0); if (!s.RM) s.tick(go); }
  s.add(K.g(K.rect(-172, -380, 344, 298, { w: 9 }) + K.rect(-188, -398, 376, 22, { f: P.wood2 }) + K.path('M-148,-356L-148,-256M-130,-356L-130,-306', { s: '#fff', w: 7, o: .8 }) + K.rect(-34, -264, 72, 44, { f: P.hi, w: 4 }) + K.path('M-24,-250l52,0M-24,-238l40,0', { w: 4 }) + K.path('M58,-184l-18,0l0,26l18,0', { f: P.red, w: 4 }) + K.circ(58, -171, 13, { f: P.red, w: 4 }), f)); }
function formula(f, x, y, z, c) { var w = 0, i, out = []; for (i = 0; i < f.length; i++) { var small = /\d/.test(f[i]) && i > 0, sz = small ? z * .62 : z, ww = K.tw(f[i], sz); out.push([f[i], w + ww / 2, small ? z * .2 : 0, sz]); w += ww + 1; } return out.map(function (q) { return K.text(q[0], x - w / 2 + q[1], y + q[2], { size: q[3], f: c }); }).join(''); }
function ch4(x, y, s) { return K.g([[-62, 0], [62, 0], [0, -62], [0, 62]].map(function (p) { return K.atom('H', p[0], p[1], 27); }).join('') + K.atom('C', 0, 0, 42), { x: x, y: y, sc: s }); }
/* the flame, very close up */
function bigFlame() { return K.path('M640,-30C720,70 830,150 812,290C800,400 740,450 640,450C540,450 480,400 468,290C450,150 560,70 640,-30Z', { f: '#6b3f2a', w: 0 }) + K.path('M640,70C692,140 762,200 748,310C738,390 700,430 640,430C580,430 542,390 532,310C518,200 588,140 640,70Z', { f: '#a9602c', w: 0 }) + K.path('M640,190C668,230 700,270 692,330C686,384 668,410 640,410C612,410 594,384 588,330C580,270 612,230 640,190Z', { f: '#d99a3a', w: 0 }) + K.shade('M640,-30C720,70 830,150 812,290C800,400 740,450 640,450C740,400 760,200 640,-30Z', 1); }
function tray(x, y, f, n) { return K.rect(x, y, 300, 108, { f: P.wood, pr: 1, r: 8 }) + K.rect(x + 12, y + 12, 276, 84, { f: '#8a5a38', w: 4, r: 5 }) + K.tag(f + '  ' + n, x + 150, y + 126, { size: 27 }); }
/* q: what is in the water row. full: show the two totals. bad: the pupil's own number, not checked as right */
function ledger(q, full, bad) { var x = 490, y = 100, c1 = x + 125, c2 = x + 375, n = { size: 27, weight: 700 }; return K.rect(x, y, 500, 308, { f: P.white, pr: 1, r: 4 }) + K.rect(x, y, 500, 46, { f: P.ink, r: 4 }) + K.text('Before', c1, y + 34, { size: 30, f: P.paper }) + K.text('After', c2, y + 34, { size: 30, f: P.paper }) + K.line(x + 250, y + 46, x + 250, y + 206, { w: 4 }) + K.text('methane', c1, y + 78, n) + K.text('16 g', c1, y + 110, { size: 33 }) + K.text('oxygen used', c1, y + 152, n) + K.text('64 g', c1, y + 185, { size: 33 }) + K.text('carbon dioxide', c2, y + 78, n) + K.text('44 g', c2, y + 110, { size: 33 }) + K.text('water', c2, y + 152, n) + (q === '?' || bad ? K.rect(x + 312, y + 158, 126, 38, { f: P.hi, w: 4, dash: '8 7' }) : '') + K.text(q, c2, y + 188, { size: 33, f: q === '?' || bad ? P.ink : P.accent }) + K.line(x + 20, y + 206, x + 480, y + 206, { w: 4 }) + (full ? K.text('80 g', c1, y + 272, { size: 46 }) + K.text('=', x + 250, y + 272, { size: 46 }) + K.text('80 g', c2, y + 272, { size: 46 }) : K.text('Balance under the room', x + 250, y + 236, n) + K.text('last night', x + 200, y + 266, { size: 27, a: 'r', weight: 700 }) + K.text(ROOM, x + 230, y + 266, { size: 29, a: 'l' }) + K.text('now', x + 200, y + 296, { size: 27, a: 'r', weight: 700 }) + K.text(ROOM, x + 230, y + 296, { size: 29, a: 'l' })); }
function cup(s, x, y) { var n = s.add(K.balance(x, y + 68, 1, { read: ' ', rid: 'cupread' }) + K.beaker(x, y, .96, { c: '#8fd0dc', lev: .62 }) + '<g class="tab"></g>' + K.tag('start: 120.0 g', x, y + 106, { size: 28 })); return { node: n, read: function (t) { var e = n.q('#cupread'); if (e) e.textContent = t; }, tab: function (k) { n.q('.tab').innerHTML = k > .05 ? K.rect(x - 16 * k, y - 5 - 12 * k, 32 * k, 12 * k, { f: '#fff', w: 3, r: 4 }) : ''; } }; }
function steelArt(lift, turn) { var c = Math.cos((turn || 0) * 25) * 12; return K.path('M-38,0L-38,-82C-38,-100 -20,-104 -18,-112L18,-112C20,-104 38,-100 38,-82L38,0Z', { f: P.metal }) + K.shade('M8,-112L18,-112C20,-104 38,-100 38,-82L38,0L8,0Z', 2) + K.path('M-38,-66L38,-66M-38,-24L38,-24', { w: 5 }) + K.g(K.rect(-25, -138, 50, 28, { f: P.ink, r: 4 }) + K.line(c, -132, c, -116, { s: P.metal2, w: 5 }), { y: -46 * (lift || 0) }); }
function steelBottle(s, x, y, ly) { var n = s.add(K.balance(x, y + 68, 1, { read: STEEL, rid: 'steelread' }) + K.tag('start: ' + STEEL, x, y + 106, { size: 28 }) + '<g class="ck"></g>'), b = s.add('', ly), q = { node: n, b: b, del: function () { n.del(); b.del(); }, read: function (t) { n.q('#steelread').textContent = t; }, lid: function (k, t) { b.html(K.g(steelArt(k, t), { x: x, y: y })); }, clock: function (k) { n.q('.ck').innerHTML = k ? K.g(K.circ(0, 0, 32, { f: P.white }) + K.path('M0,-26l0,5M26,0l-5,0M0,26l0,-5M-26,0l5,0', { w: 4 }) + K.line(0, 0, Math.sin(k * 6.283) * 20, -Math.cos(k * 6.283) * 20, { w: 5, s: P.accent }), { x: x + 92, y: y - 120 }) : ''; } }; q.lid(0); return q; }
function feather() { return K.path('M-4,40C-22,10 -18,-26 10,-44C24,-16 16,20 -4,40Z', { f: P.white }) + K.path('M-10,54C-6,20 0,-10 8,-36M-12,4L0,8M14,-8L2,-2M-12,20L-4,22', { w: 4 }); }
})();
