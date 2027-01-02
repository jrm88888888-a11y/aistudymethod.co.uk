/* P4: The sign that went dim, and the crane that would not let go */
(function () {
var K = window.K, P = K.P, L = K.place;
/* one size for each person, all through the story */
var SG = .74, ST = .82, SO = .86;
/* lamp colours: dimmest (sooty glass), dull orange at 3 V, bright at 12 V */
var OFF = '#8f94aa', SOOTY = '#85432b', DULL = '#d86e2b', BRIGHT = '#fff1a3';
var WIRE = '#e2452f', CARD = '#f7ead0', IRON = '#7f8698', COPPER = '#d98a45';
/* the crane that the pupil built in chapter 2 (used again in the next picture) */
var made = { turns: 200, cur: 2, big: false };

/* =============== CHAPTER 1 =============== */
SL.scenes('P4', { 1: { beats: [

/* 1. dusk: the dim sign over the gate */
function (s) {
  s.bg('gate', gateBg('dusk')); cars(s, [[0, '#3a8fc4'], [560, '#f5b22e'], [1130, '#c8ccd8']]); s.add(gateLeaves(), 'mid');
  var ins = s.add(signInside()); ins.hide(); var f = s.add(signFace([DULL, DULL, DULL, SOOTY])); f.pivot(640, 78);
  var g = s.actor('Mr Gale', { x: 400, y: 672, sc: SG, pose: 'wave', mood: 'happy' }), o = s.actor('Otis', { x: 880, y: 655, sc: SO, dir: -1, mood: 'worried' }); o.hold(ropeCoil(), { x: 8, y: 12 });
  return { alt: 'Dusk at the fair. Four big letters over the gate spell GALE. They glow a dull orange, and the E is the dimmest. Cars drive past.',
    say: function (j) { if (j === 1) { g.pose('hips'); g.mood('worried'); g.look(900, 150); o.pose('pointup'); o.look(640, 150); o.hop(1); } },
    do: function (done) { o.pose('rest'); s.tap({ x: 306, y: 78, w: 668, h: 150 }, 'The GALE sign', function () { s.sfx.clank(); ins.show(); f.to({ sy: .06 }, 620, 'in').then(function () { return s.cam(640, 200, 1.25, 500); }).then(function () { return s.wait(900); }).then(done); }); } };
},

/* 2. one loop, five ammeters, four of them under cards */
function (s) {
  s.bg('behind', behindBg()); var B = board(s, { lamps: [DULL, DULL, DULL, SOOTY], reads: [.2, .2, .2, .2, .2], on: true }), val = [null, null, .2, null, null], ix = { P: 0, Q: 1, S: 3, T: 4 };
  [0, 1, 3, 4].forEach(function (i) { B.cover(i, '?'); });
  var g = s.actor('Mr Gale', { x: 390, y: 678, sc: SG, pose: 'pointup', mood: 'proud' }), t = s.actor('Tamsin', { x: 890, y: 678, sc: ST, dir: -1, pose: 'hips' }), note, stp = {};
  function lift() { [0, 1, 3, 4].forEach(function (i, k) { s.wait(k * 160).then(function () { B.lift(i); s.sfx.paper(); }); }); }
  return { alt: 'The wires behind the sign make one single loop. Going round from plus on the 12 volt battery: ammeter P, lamp G, ammeter Q, lamp A, ammeter R, lamp L, ammeter S, lamp E, ammeter T, and back to minus. Ammeter R reads 0.2 amps. Cards cover the other four dials.',
    say: function (j) { if (j === 1) { g.pose('think'); t.pose('point'); t.look(640, 240); } },
    task: function () { t.pose('think'); g.look(640, 240); },
    build: { label: 'Lift the cards',
      mount: function (w) { ['P', 'Q', 'S', 'T'].forEach(function (k) { stp[k] = w.step('Ammeter ' + k, { min: 0, max: .5, step: .1, v: -.1, fmt: function (v) { return v < 0 ? '?' : v.toFixed(1) + ' A'; } }, function (v) { val[ix[k]] = v; B.cover(ix[k], v.toFixed(1) + ' A'); }); }); note = w.text('R reads 0.2 A. Set the other four.'); },
      check: function () { var un = [0, 1, 3, 4].filter(function (i) { return val[i] == null; }); if (un.length && window.SL_TEST) { [.4, .3, .1, 0].forEach(function (v, i) { stp['PQST'[i]].set(v); }); return this.check(); } if (un.length) { un.forEach(function (i) { B.cards[i].shake(); }); note.textContent = 'Set a reading on every card first.'; return null; }
        var e = .01, p = val[0], q = val[1], u = val[3], v = val[4], hi = function (x) { return x > .2 + e; }, lo = function (x) { return x < .2 - e; };
        if (![p, q, u, v].some(function (x) { return hi(x) || lo(x); })) return true;
        if (hi(p) && hi(q) && lo(u) && lo(v)) return B.ghostFlow('vanish').then(function () { return 0; });
        if (hi(p) && hi(v) && !lo(q) && !lo(u)) return B.ghostFlow('clash').then(function () { return 1; });
        return B.pulse().then(function () { return s.wait(250); }).then(function () { return 2; }); },
      solve: function () { ['P', 'Q', 'S', 'T'].forEach(function (k) { stp[k].set(.2); }); } },
    right: function () { lift(); B.flow(); t.pose('reach'); t.mood('happy'); g.mood('shock'); g.pose('up'); } };
},

/* 3. the rope ring: a model of the loop */
function (s) {
  s.bg('field', K.g(L.fair({ time: 'dusk', wheel: false, t1: 1180, t2: 96 }), { y: -70 }) + K.grass(486, 300, { f: '#4a7d62' })); s.add(K.g(miniBoard(), { x: 1124, y: 250, sc: .5 }));
  var C = { x: 652, y: 452, rx: 256, ry: 76 }, E = ring(C), adv = 0, en = 1;
  var bars = s.add('', 'fx'); s.add(K.tag('a model: Mr Gale is the battery,\nthe rope is the charge', 640, 196, { size: 26 }), 'mid');
  var W = ['G', 'A', 'L', 'E'].map(function (k, i) { var x = [470, 590, 710, 830][i], y = C.y - C.ry * Math.sqrt(1 - Math.pow((x - C.x) / C.rx, 2)), a = s.actor('Worker ' + k, { x: x - 6, y: y + 88, sc: .7, mood: i % 2 ? 'happy' : 'calm', look: Object.assign({}, CREW[i]), gloves: '#e9c27a' }); a.el.querySelector('.hd').insertAdjacentHTML('beforeend', K.rect(-19, -73, 42, 38, { f: P.paper, w: 4, r: 4 }) + K.text(k, 2, -43, { size: 34, font: 'sign' })); a.gx = [x - 20, x + 20]; a.at(x - 20, E.yb(x - 20), 'b', 1); a.at(x + 20, E.yb(x + 20), 'f', 1); return a; });
  var rope = s.add('', 'fg'), gl = s.add('', 'fx'), g = s.actor('Mr Gale', { x: 340, y: 655, sc: SG, mood: 'happy', layer: 'fg' }), o = s.actor('Otis', { x: 952, y: 640, sc: SO, dir: -1, mood: 'happy', layer: 'fg' });
  function draw() { var heat = K.clamp(adv / 700, 0, 1), c = mix('#e9c27a', '#ff8a3c', heat); rope.html(E.svg(adv));
    gl.html(W.map(function (a) { return a.gx.map(function (x) { var y = E.yb(x); return (heat > .15 ? K.path('M' + (x - 17) + ',' + (y - 15) + 'q5,-8 0,-15M' + (x + 17) + ',' + (y - 15) + 'q5,-8 0,-15', { s: '#ffb35c', w: 4, o: heat }) : '') + K.path('M' + (x - 12) + ',' + (y - 13) + 'Q' + x + ',' + (y - 20) + ' ' + (x + 12) + ',' + (y - 13) + 'L' + (x + 12) + ',' + (y + 6) + 'Q' + x + ',' + (y + 14) + ' ' + (x - 12) + ',' + (y + 6) + 'Z', { f: c, w: 4.5 }); }).join(''); }).join(''));
    bars.html(meterBar(292, 300, 'Rope in the ring', 1, '#d9b36c') + meterBar(610, 376, 'Mr Gale\u2019s store of energy', en, P.accent2)); var q = Math.sin(adv / 22) * 14; g.hand.f = rel(g, 404 + q, 462 - q * .5, 'f'); g.hand.b = rel(g, 392 - q, 478 + q * .5, 'b'); }
  function rel(a, x, y, h) { var p = a.shoulder(h), lx = (x - a.x) / (a.sc * a.dir), ly = (y - a.y) / a.sc; return [(lx - p[0]) / a.R, (ly - p[1]) / a.R]; }
  function pull(d) { adv += d; en = Math.max(.12, 1 - adv / 1050); draw(); }
  draw(); var first;
  return { alt: 'A model. Mr Gale pulls a closed ring of rope round. Four workers with G, A, L and E on their hats let it slide through their gloved hands. One bar shows the rope in the ring. Another bar shows Mr Gale\u2019s store of energy.',
    say: function (j) { if (!j) { o.pose('point'); var l = 0; first = s.tween(2400, function (k) { pull((k - l) * 300); l = k; }, 'io'); } else { g.mood('tired'); o.pose('rest'); } },
    do: function (done) { var pulled = 0, px = 0, fin = false; g.mood('calm');
      var h = s.add(K.g(K.circ(0, 0, 34, { f: P.hi }) + K.arrow(20, 0, -24, 0, { c: P.accent, w: 11 })), 'ui'), hx = 800; function hy(x) { return E.yf(hx + x); } h.set({ x: hx, y: hy(0) });
      function feed(d) { if (d <= 0) return; pull(d); pulled += d; if (pulled > 430 && !fin) { fin = true; h.lock = true; h.hide(200); g.mood('tired'); g.hop(1); s.sfx.ok(); s.wait(1300).then(done); } }
      s.drag(h, { label: 'Pull the rope to the left', key: 40, start: function () { px = h.x; }, move: function (x, y, n) { x = K.clamp(x, 500, hx); n.set({ x: x, y: E.yf(x) }); feed(px - x); px = x; }, home: true, drop: function () { px = hx; } }); h.setHome(hx, hy(0));
      s.auto(function () { var l = 0; s.tween(1500, function (k) { feed((k - l) * 460); l = k; }, 'lin'); }); } };
},

/* 4. swap two lamps */
function (s) {
  s.bg('behind', behindBg()); var B = board(s, { lamps: [OFF, OFF, OFF, OFF], reads: [0, 0, 0, 0, 0], tape: 3, on: false }), swapped = false, pick = -1, sg, cds = [], ring = s.add('', 'fx');
  var g = s.actor('Mr Gale', { x: 380, y: 678, sc: SG, pose: 'point', mood: 'calm' }), t = s.actor('Tamsin', { x: 640, y: 690, sc: ST, pose: 'rest' }), cr = s.add(K.crate(890, 690, .62)), o = s.actor('Otis', { x: 890, y: 640, sc: SO, dir: -1, pose: 'think', mood: 'think' });
  function swap(fast) { if (swapped) return; swapped = true; var a = B.lamps[3], b = B.lamps[0], d = LX[3] - LX[0], ms = fast ? 1 : 1100; s.sfx.whoosh(); s.tween(ms, function (k) { var h = Math.sin(k * Math.PI); a.set({ x: -d * k, y: h * 62 }); b.set({ x: d * k, y: -h * 34 }); }); }
  /* level of each PLACE after the swap */
  var LV = [SOOTY, DULL, DULL, DULL];
  function light(on) { B.clip(on); [0, 1, 2, 3].forEach(function (p) { B.glow(p === 0 ? 3 : p === 3 ? 0 : p, on ? LV[p] : OFF); }); for (var i = 0; i < 5; i++) B.read(i, on ? .2 : 0); s.sfx.click(); }
  function choose(i) { pick = i; ring.html(K.path('M' + LX[i] + ',76l-16,-26l32,0z', { f: P.accent }) + K.rect(LX[i] - 42, 78, 84, 176, { s: P.accent, w: 7, r: 12 })); if (sg && sg.v !== i) sg.set(i, true); }
  function hideCards() { cds.forEach(function (c) { c.del(); }); cds = []; }
  return { alt: 'The power is off and all four lamps are dark. A lamp with white tape on it, from E, is now at G. The lamp from G is now at E. Lamps A and L have not moved.',
    say: function (j) { if (j === 1) { o.pose('pointup'); o.mood('happy'); g.pose('think'); s.wait(300).then(function () { swap(); t.pose('up'); }); } },
    cap: function () { swap(true); t.pose('rest'); }, task: function () { swap(true); t.pose('rest'); o.pose('think'); g.look(640, 200); },
    build: { label: 'Switch on',
      mount: function (w) { sg = w.seg('Dimmest letter', ['G', 'A', 'L', 'E'], choose); LX.forEach(function (x, i) { s.tap({ x: x - 66, y: 80, w: 132, h: 180 }, 'Letter ' + 'GALE'[i], function () { if (!sg.locked) choose(i); }, { keep: true, ring: false, noauto: true }); }); w.text('Tap a letter in the picture, or here.'); },
      check: function () { if (pick < 0 && window.SL_TEST) choose(3); if (pick < 0) return null; if (pick === 0) return true; hideCards();
        /* cover the places that the pupil has not asked about, so that a wrong tap does not give the answer */
        (pick === 3 ? [0] : [0, 3]).forEach(function (p) { var c = s.add(K.g(K.rect(-40, -62, 80, 124, { f: CARD, r: 5 }) + K.text('?', 0, 18, { size: 54 }), { x: LX[p], y: 186 }), 'fx'); c.pop(); cds.push(c); });
        return s.wait(350).then(function () { light(true); return s.wait(1700); }).then(function () { light(false); hideCards(); return pick === 3 ? 0 : 1; }); },
      solve: function () { choose(0); } },
    right: function () { hideCards(); light(true); B.flow(); t.turn(-1); t.pose('pointup'); t.look(LX[0], 200); g.mood('shock'); g.pose('up'); o.pose('up'); o.hop(2); } };
},

/* 5. soot off, still dim: what about the voltage? */
function (s) {
  s.bg('behind', behindBg()); var B = board(s, { lamps: [SOOTY, DULL, DULL, DULL], reads: [.2, .2, .2, .2, .2], tape: 0, soot: 0, on: true, v: true }), fin = false;
  var t = s.actor('Tamsin', { x: 420, y: 678, sc: ST, pose: 'rest' }), cr = s.add(K.crate(890, 690, .62)), o = s.actor('Otis', { x: 890, y: 640, sc: SO, dir: -1, mood: 'calm', pose: 'rest' }), cloth = s.add('', 'fx'), ex = null;
  function rag(k) { return K.path('M-34,-8C-30,-30 -6,-22 4,-30C22,-34 38,-16 32,2C36,18 14,26 0,20C-18,30 -38,14 -34,-8Z', { f: mix('#fff8e8', '#5b5560', k * .55) }) + (k > .2 ? K.path('M-16,-8C-8,-20 12,-16 14,-4C10,8 -14,6 -16,-8Z', { f: P.ink, w: 0, o: k }) : ''); }
  function set(on) { B.clip(on); for (var i = 0; i < 4; i++) B.glow(i, on ? DULL : OFF); for (i = 0; i < 5; i++) B.read(i, on ? .2 : 0); s.sfx.click(); }
  var vm = s.add(K.path('M553,350C549,410 560,436 590,436M727,350C731,410 720,436 690,436', { w: 9 }) + K.path('M553,350C549,410 560,436 590,436', { s: P.accent, w: 4 }) + K.g(voltBox('12 V', 1), { x: 640, y: 436 }), 'fx'); vm.hide();
  /* moves the lamp, but stops at once if the pupil taps on */
  function carry(x, y, ms) { var l = B.lamps[0], a = l.x, b = l.y; return s.tween(ms, function (k) { if (!fin) l.set({ x: K.lerp(a, x, k), y: K.lerp(b, y, k) }); }, 'out'); }
  function end() { if (fin) return; fin = true; B.lamps[0].set({ x: 0, y: 0 }); B.soot(0); cloth.del(); set(true); vm.pop(); t.walk(492, { face: 1 }).then(function () { t.at(584, 446, 'f'); }); }
  function bad(t) { ex = s.add(t, 'fx'); ex.pop(); return s.wait(750).then(function () { ex.hide(150); }); }
  function share(fast) { var i = 0; return new Promise(function (ok) { (function f() { if (i > 3) return ok(); B.volt(i, '3 V'); s.sfx.pop(); i++; s.wait(fast ? 1 : 100).then(f); })(); }); }
  return { alt: 'The sooty lamp is clean now, so all four letters match. But all four are still a dull orange. Each lamp has 12 volts printed on it, and so does the battery. A voltmeter across the battery reads 12 volts.',
    enter: function () { set(false); s.wait(300).then(function () { return carry(74, 300, 600); }).then(function () { if (fin) return; cloth.html(rag(0)); t.pose({ f: [.95, -.1], b: [.6, .2] }); return s.tween(1100, function (k) { if (fin) return; cloth.set({ x: LX[0] + 74 + Math.sin(k * 22) * 20, y: 466 + Math.cos(k * 15) * 10 }); cloth.html(rag(k)); B.soot(1 - k); }, 'lin'); }).then(function () { if (fin) return; s.puff(LX[0] + 70, 470, '#3a3540', 5); return s.wait(200); }).then(function () { if (fin) return; cloth.to({ x: 470, y: 560 }, 300); return carry(0, 0, 500); }).then(end); },
    say: function (j) { if (j === 1) { end(); o.pose('shrug'); o.mood('think'); } },
    cap: end, task: function () { end(); o.pose('think'); t.mood('calm'); },
    choose: function (i, q, shown) { B.volt(-1); var p = shown ? Promise.resolve() : i === 0 ? bad(LX.map(function (x) { return K.g(K.rect(-32, -24, 64, 46, { f: '#ffffffee', w: 4, dash: '9 7', r: 8 }) + K.text('\u00bc', 0, 12, { size: 34 }), { x: x, y: 292 }); }).join('')) : i === 1 ? bad(K.g(K.rect(-126, -30, 252, 58, { f: '#ffffffee', w: 4, dash: '9 7', r: 8 }) + K.text('less than 12 V?', 0, 10, { size: 30 }), { x: 706, y: 512 })) : Promise.resolve();
      return p.then(function () { if (!shown && i === 0) return B.pulse(true); if (!shown && i === 1) { s.sfx.thud(); return vm.shake(); } }).then(function () { return share(shown); }).then(function () { return s.wait(shown ? 1 : 250); }); },
    right: function () { o.pose('up'); o.mood('happy'); } };
},

/* 6. wire it again */
function (s) {
  s.bg('behind', behindBg()); var B = board(s, { lamps: [DULL, DULL, DULL, DULL], reads: [.2, .2, .2, .2, .2], on: true, v: true }); for (var i = 0; i < 4; i++) B.volt(i, '3 V');
  var g = s.actor('Mr Gale', { x: 380, y: 678, sc: SG, pose: 'pointup', mood: 'worried' }), t = s.actor('Tamsin', { x: 880, y: 678, sc: ST, dir: -1, pose: 'rest' }), kit = s.add(wireBox(640, 600), 'act'); kit.hide();
  var R = null, cleared = false; function clear() { if (cleared) return; cleared = true; B.clip(false); for (var i = 0; i < 4; i++) { B.glow(i, OFF); } B.volt(-1); for (i = 0; i < 5; i++) B.read(i, 0); s.sfx.click(); kit.pop(); }
  return { alt: 'The old wires are gone and the battery is off. Four lamps sit in a row between two metal bars. The top bar is joined to plus. The bottom bar is joined to minus.', tall: true,
    say: function (j) { if (j === 1) { clear(); t.pose('reach'); g.pose('think'); } },
    task: function () { B.node.hide(); kit.hide(); g.hide(); t.hide(); R = rewire(s); },
    build: { label: 'Done',
      mount: function (w) { w.text('Tap two points to join them with a wire. Tap a wire to take it off.'); var r = w.row(), sw = w.button('Switch on', function () { R.power(!R.on()); }), br = w.button('Break one', function () { R.breakOne(); }), cl = w.button('Clear the wires', function () { R.clear(); }, 'link'); r.appendChild(sw); r.appendChild(br); r.appendChild(cl); R.sync = function () { sw.textContent = R.on() ? 'Switch off' : 'Switch on'; br.textContent = R.broken() < 0 ? 'Break one' : 'Mend it'; }; },
      check: function () { return R.check(); }, solve: function () { R.solve(); } },
    right: function () { R.finish(); } };
},

/* 7. bright: the parallel circuit */
function (s) {
  s.bg('gate', gateBg('dusk')); s.add(gateLeaves()); var out = false, f = s.add(signFace([BRIGHT, BRIGHT, BRIGHT, BRIGHT]));
  var c1 = s.add(car('#3a8fc4')), c2 = s.add(car('#f5b22e')), c3 = s.add(car('#3a9a72')); [c1, c2, c3].forEach(function (c, i) { c.set({ x: -200, y: 548 }); s.wait(i * 900).then(function () { return c.to({ x: [330, 150, -20][i] }, 1500, 'out'); }).then(function () { if (!i) return s.wait(500).then(function () { return c.to({ x: 392, y: 486, sc: .7 }, 900); }); }); });
  s.add(K.rect(548, 242, 440, 306, { f: CARD, pr: 1, r: 8 })); var C = s.add(''); function draw() { var I = out ? [.4, .4, 0, .4] : [.4, .4, .4, .4], sum = I.reduce(function (a, b) { return a + b; }, 0); C.html(parallel(I, sum)); } draw();
  var t = s.actor('Tamsin', { x: 470, y: 668, sc: ST, pose: 'pointup', mood: 'happy' });
  return { alt: 'The GALE sign blazes bright yellow-white and cars slow down. A circuit drawing shows four branches. Each has one lamp and an ammeter that reads 0.4 amps. The ammeter in the single wire next to the battery reads 1.6 amps.',
    enter: function () { s.sfx.bell(); },
    do: function (done) { t.pose('rest'); s.tap({ x: LETX[2] - 72, y: 82, w: 144, h: 144 }, 'The letter L', function () { out = true; s.sfx.pop(); f.html(signFace([BRIGHT, BRIGHT, null, BRIGHT])); draw(); t.pose('point'); var u = s.add(K.g(lamp({ c: OFF }), { rot: 24 }), 'fx'); u.set({ x: LETX[2], y: 220 }); u.to({ x: 600, y: 660, rot: 40 }, 900, 'in').then(function () { u.del(); s.sfx.drop(); return s.wait(2200); }).then(done); }); } };
},

/* 8. the flying ghost has no way back to the battery */
function (s) {
  s.bg('ride', rideBg()); var Z = ghostRig(s), G = s.add(ghost(), 'mid'), on = null; G.set({ x: 880, y: 92 }); s.add(stall(), 'mid');
  var RL = [[382, 8, 'up to 3 A', '£6'], [581, 15, 'up to 5 A', '£9'], [780, 4, 'up to 1 A', '£3']], reels = RL.map(function (r) { var n = s.add(K.g(reel(r[1]), { sc: 1.12 }) + K.path('M0,0L0,40', { w: 4 }) + K.tag(r[2] + '\n' + r[3], 0, 76, { size: 31 }), 'mid'); n.set({ x: r[0], y: 548 }); return n; });
  var g = s.actor('Mr Gale', { x: 930, y: 690, sc: SG, dir: -1, pose: 'point', mood: 'proud', layer: 'fg' }), t = s.actor('Tamsin', { x: 1180, y: 690, sc: ST, dir: -1, layer: 'fg' }), th = null, mk = s.add('', 'fx');
  function stop() { if (on) { on(); on = null; } Z.gap(null); Z.read(0, null); mk.html(''); if (th) { th.del(); th = null; } G.set({ x: 880, y: 92, rot: 0 }); }
  function run(k) { Z.gap(k); Z.read(4, 4); s.sfx.buzz(); var t0 = s.t; if (on) on(); on = s.tick(function (tm) { var q = tm - t0; G.set({ x: 880 + Math.sin(q * 2.2) * 62, y: 92, rot: Math.cos(q * 2.2) * -13 }); }); }
  return { alt: 'A bedsheet ghost hangs still from a line. One loop has a gap in it: battery, an ammeter that reads 0 amps, the ghost\u2019s motor, and then the gap. The motor takes 4 amps when it runs. Three reels of wire are for sale: up to 3 amps, 6 pounds; up to 5 amps, 9 pounds; up to 1 amp, 3 pounds.',
    say: function () { g.look(880, 180); }, cap: function () { g.pose('hips'); }, task: function () { g.walk(1150, { face: -1 }); },
    choose: function (i, o, shown) { stop(); if (i !== 1 && !shown) { th = s.add(K.g(K.rect(-70, -40, 140, 78, { f: '#ffffffee', w: 4, dash: '9 7', r: 10 }) + K.text(i ? 'nearly\n0 A?' : 'less\nthan 4 A?', 0, -8, { size: 27, lh: 30 }), { x: 700, y: 268 }), 'fx'); th.pop(); }
      return s.wait(i !== 1 && !shown ? 850 : 1).then(function () { if (th) { th.del(); th = null; } t.walk(950, { face: -1 }).then(function () { t.pose('point'); }); run(i === 1 ? 'thick' : 'lead'); if (i === 1) { s.sfx.coin(); return s.wait(900); } return s.wait(700).then(function () { var x = RL[i][0]; mk.html(K.path('M' + (x - 30) + ',474L' + (x + 30) + ',534M' + (x + 30) + ',474L' + (x - 30) + ',534', { s: P.ink, w: 17 }) + K.path('M' + (x - 30) + ',474L' + (x + 30) + ',534M' + (x + 30) + ',474L' + (x - 30) + ',534', { s: P.red, w: 9 })); reels[i].shake(); s.sfx.thud(); return s.wait(550); }); }); },
    right: function () { t.mood('happy'); } };
},

/* 9. why is last night's battery flat? */
function (s) {
  s.bg('ride', rideBg()); s.add(motorLine()); var ln = s.add(''), G = s.add(ghost(), 'fx'), Q = [];
  for (var i = 0; i < 6; i++) { var a = s.actor('Rider ' + i, { x: i < 4 ? 706 + i * 80 : 760 + i * 84, y: 640 + (i % 2) * 26, sc: .74, dir: i % 3 ? -1 : 1, mood: 'happy', pose: i % 2 ? 'up' : 'rest', look: FOLK[i] }); Q.push(a); }
  var g = s.actor('Mr Gale', { x: 385, y: 680, sc: SG, mood: 'worried', pose: 'hold', layer: 'fg' }), bt = s.add(flatBattery(), 'fx'); bt.set({ x: 530, y: 500 }); g.at(424, 520, 'f', 1); g.at(418, 545, 'b', 1);
  s.tick(function (t) { var q = Math.sin(t * 1.25); var x = 845 + q * 100, y = 226 + Math.cos(t * 2.5) * 20; G.set({ x: x, y: y, rot: -Math.cos(t * 1.25) * 15 }); ln.html(K.pline([[-40, 186], [x, y], [1320, 186]], { w: 5 })); }); var st = s.add('', 'fx');
  function store(k) { st.html(K.rect(440, 346, 232, 82, { f: P.paper, r: 4 }) + K.text('store of energy', 556, 378, { size: 27 }) + K.rect(456, 391, 200, 24, { f: P.white, w: 4 }) + (k > .01 ? K.rect(458, 393, 196 * k, 20, { f: P.accent2, w: 0 }) : '')); }
  return { alt: 'The ghost swoops over a laughing queue. An ammeter on each side of its motor reads 4 amps. Mr Gale holds up a flat battery with a label: last night\u2019s sign.',
    enter: function () { s.sfx.wind(); Q[1].hop(2); Q[3].hop(3); }, say: function () { g.look(500, 500); }, task: function () { g.mood('think'); Q.forEach(function (a) { a.pose('rest'); }); },
    model: function () { s.sfx.whoosh(); s.tween(1800, function (k) { store(1 - k); }, 'io'); g.mood('shock'); s.wait(1900).then(function () { g.mood('happy'); }); } };
},

/* 10. the gates open */
function (s) {
  s.bg('gatenight', gateBg('night')); s.add(signFace([BRIGHT, BRIGHT, BRIGHT, BRIGHT])); var l = s.add(gateLeaf(0)), r = s.add(gateLeaf(1)); l.pivot(332, 360); r.pivot(948, 360);
  var A = FOLK.map(function (f, i) { var a = s.actor('Guest ' + i, { x: i < 4 ? 316 - i * 82 : 964 + (i - 4) * 82, y: 566 + (i % 2) * 16, sc: .64, dir: i < 4 ? 1 : -1, mood: 'happy', look: f }); return a; });
  var g = s.actor('Mr Gale', { x: 430, y: 668, sc: SG, pose: 'up', mood: 'happy', layer: 'fg' }), o = s.actor('Otis', { x: 850, y: 644, sc: SO, dir: -1, mood: 'happy', pose: 'hips', layer: 'fg' });
  o.el.querySelector('.all').insertAdjacentHTML('afterbegin', K.path('M-20,-116C-52,-90 -66,-40 -74,-14C-58,-22 -46,-8 -34,-16C-22,-6 -6,-16 8,-12L20,-116Z', { f: '#d9d2c6', w: 5 }) + K.path('M-56,-44C-46,-60 -32,-52 -36,-38C-42,-26 -58,-30 -56,-44ZM-34,-84C-26,-92 -18,-84 -22,-76C-28,-70 -36,-76 -34,-84Z', { f: P.ink, w: 0, o: .75 }));
  s.add(K.line(-40, 262, 1320, 262, { w: 4 }), 'mid'); var G = s.add(K.g(ghost(), { sc: .8 }), 'mid'); s.tick(function (t) { var x = (t * 210) % 1700 - 200; G.set({ x: x, y: 262, rot: -10 }); });
  return { alt: 'Night. The GALE sign is bright. A crowd waits at the gate. Otis wears the sooty cloth as a cape, and the ghost flies past on its line.',
    enter: function () { o.hop(1); }, cap: function () { g.pose('hips'); },
    do: function (done) { s.tap({ x: 520, y: 290, w: 240, h: 180 }, 'The gate', function () { s.sfx.clank(); s.sfx.whistle(); g.pose('wave'); o.pose('up'); o.hop(3); l.to({ sx: .14 }, 700, 'out'); r.to({ sx: .14 }, 700, 'out').then(function () { A.forEach(function (a, i) { s.wait(i % 4 * 260).then(function () { return a.walk(i < 4 ? 590 - i * 34 : 690 + (i - 4) * 34, { speed: 520 }); }).then(function () { a.pose('up'); a.to({ y: 474, sc: .5 }, 700); }); }); return s.wait(2600); }).then(function () { s.confetti(640, 300, 26); return s.wait(700); }).then(done); }); } };
}
] },

/* =============== CHAPTER 2 =============== */
2: { beats: [

/* 1. the crane that never lets go */
function (s) {
  s.bg('booth', boothBg()); var Q = queue(s, 'reach'), B = booth(s, { x: 355, y: 246, duck: 0, N: 1 });
  var g = s.actor('Mr Gale', { x: 745, y: 672, sc: SG, dir: -1, pose: 'point', mood: 'happy', layer: 'fg' }), o = s.actor('Otis', { x: 905, y: 655, sc: SO, dir: -1, mood: 'cross', pose: 'hips', layer: 'fg' });
  return { alt: 'Night at the fair. A glass booth is full of painted ducks. Its sign says: win a steel duck! The crane has a big magnet, half red and half blue. One duck is stuck to it, high above the prize chute. Nine people wait with their arms out.',
    say: function (j) { if (j === 1) { o.pose('point'); g.pose('hips'); g.look(905, 500); } },
    do: function (done) { o.pose('rest'); s.button(540, 540, 'DROP', function (n) { n.lock = true; s.sfx.clank(); B.flap(1); B.mag.shake(); s.wait(380).then(function () { return B.mag.shake(); }).then(function () { s.sfx.thud(); return s.wait(300); }).then(function () { g.mood('worried'); g.look(355, 260); o.pose('shrug'); Q.forEach(function (a, i) { s.wait(i * 60).then(function () { a.mood('sad'); a.pose('rest'); }); }); return s.wait(1500); }).then(done); }, { auto: true }); } };
},

/* 2. which prizes will the magnet pull? */
function (s) {
  s.bg('booth', boothBg()); var Q = queue(s, 'rest'), B = booth(s, { x: 355, y: 246, duck: 0, N: 1, clear: 1 }), off = false, over = false, tk = [];
  var t = s.actor('Tamsin', { x: 676, y: 672, sc: ST, dir: -1, layer: 'fg' }), g = s.actor('Mr Gale', { x: 812, y: 680, sc: SG, dir: 1, pose: 'rest', mood: 'happy', layer: 'fg' }), bx = s.add(K.g(openBox(1), {}), 'fg'); bx.set({ x: 920, y: 646 });
  var board_ = s.add(K.rect(662, 74, 334, 500, { f: CARD, pr: 1, r: 8 }), 'fg'); board_.hide();
  var home = [[740, 138], [905, 138], [740, 300], [905, 300], [827, 464]], tags = ['iron', 'aluminium', 'copper', 'steel', 'rubber'], pull = [1, 0, 0, 1, 0], it = [], tg = [], at = {};
  PRIZE.forEach(function (f, i) { it[i] = s.add(f(), 'fg'); it[i].set({ x: home[i][0], y: home[i][1] }).hide(); tg[i] = s.add(K.tag(tags[i], 0, 0, { size: 27 }), 'fg'); tg[i].set({ x: home[i][0], y: home[i][1] + 66 }).hide(); });
  var bin = s.add('', 'fg');
  /* move prize i; a new move stops the old one */
  function mv(i, o, ms, e) { var k = tk[i] = (tk[i] || 0) + 1, n = it[i], a = { x: n.x, y: n.y, sc: n.sx, rot: n.rot }; return s.tween(ms, function (q) { if (tk[i] !== k) return; var c = {}; for (var z in o) c[z] = K.lerp(a[z], o[z], q); n.set(c); }, e); }
  function free(fast) { if (fast) { if (!off) { off = true; B.fall(600, 470, 1); B.to(560, 246, 1); } return; } function go(f) { return function () { return off ? new Promise(function () {}) : f(); }; } B.to(598, 246, 600).then(go(function () { return B.to(598, 318, 300); })).then(go(function () { t.at(630, 420, 'f'); return s.wait(350); })).then(go(function () { return B.mag.shake(); })).then(go(function () { off = true; s.sfx.pop(); B.fall(600, 470, 420); t.pose('hips'); s.wait(500).then(function () { if (!over) return B.to(560, 246, 500); }); })); }
  function put(i, b) { var n = 0, k; if (b == null) { delete at[i]; tg[i].show(); return mv(i, { x: home[i][0], y: home[i][1], sc: 1, rot: 0 }, 260, 'out'); } var u = Object.keys(at).filter(function (k) { return +k !== i && at[k][0] === b; }).map(function (k) { return at[k][1]; }); while (u.indexOf(n) >= 0) n++; at[i] = [b, n]; tg[i].hide(); it[i].front(); if (b) bin.front(); mv(i, b ? { x: 716 + n * 56, y: 604, sc: .62, rot: 0 } : { x: 424 + n * 46, y: 440 - (n % 2) * 8, sc: .58, rot: 0 }, 320, 'out'); }
  return { alt: 'Tamsin pulls the duck off the magnet by hand. Mr Gale puts down a box of new prizes. Each has a tag: an iron horseshoe, an aluminium robot, a copper bracelet, a steel bus and a rubber ball.',
    enter: function () { free(); }, say: function (j) { if (j === 0) { g.pose('low'); s.wait(700).then(function () { g.pose('point'); }); } else { free(true); t.turn(1); t.pose('point'); g.pose('think'); } },
    task: function () { free(true); g.walk(1330, { face: -1 }); t.walk(1210, { face: -1 }); bx.hide(); board_.show(); it.forEach(function (n, i) { n.show(); tg[i].show(); n.set({ sc: .2 }); s.wait(i * 90).then(function () { s.sfx.pop(); n.to({ sc: 1 }, 320, 'back'); }); }); bin.html(K.rect(672, 612, 310, 92, { f: P.wood, pr: 1 }) + K.path('M672,642L982,642M672,674L982,674', { w: 4 }) + K.text('BOX', 827, 669, { size: 34, font: 'sign' })); },
    sort: { keep: true, icons: PRIZE.map(function (f) { return f(); }), iconBox: '-58 -58 116 116', place: put },
    wrong: function (bad) { s.sfx.clank(); B.to(600, 246, 300).then(function () { if (over) return; bad.forEach(function (i) { var h = home[i]; if (pull[i] && at[i] == null) mv(i, { x: h[0] - 46, y: h[1], sc: 1, rot: -14 }, 180, 'out').then(function () { if (at[i] == null) mv(i, { x: h[0], y: h[1], sc: 1, rot: 0 }, 300, 'bounce'); }); }); return B.mag.shake(); }).then(function () { if (!over) return B.to(560, 246, 400); }); },
    right: function () { over = true; s.wait(350).then(function () { return B.to(470, 262, 500); }).then(function () { s.sfx.clank(); board_.hide(220); [[0, -24], [3, 24]].forEach(function (q) { it[q[0]].front(); mv(q[0], { x: 470 + q[1] * 1.25, y: 350 }, 220, 'in'); }); }); } };
},

/* 3. flip it: both ends pull */
function (s) {
  s.bg('booth', boothBg()); var Q = queue(s, 'rest'), B = booth(s, { x: 530, y: 300, duck: 0, N: 1, extra: 1 });
  s.add(K.crate(652, 674, 1.46), 'act'); var g = s.actor('Mr Gale', { x: 652, y: 551, sc: SG, dir: -1, mood: 'proud' }), t = s.actor('Tamsin', { x: 850, y: 672, sc: ST, dir: -1, pose: 'think', layer: 'fg' }); g.at(566, 352, 'f', 1);
  return { alt: 'The iron horseshoe and the steel bus now lie in the booth with the ducks. Mr Gale has his hand on the magnet. Its bottom end is marked N and its top end S. A steel duck hangs from the N end.',
    do: function (done) { s.tap({ x: 478, y: 226, w: 104, h: 150 }, 'The magnet', function () { var d = B.hang; g.look(530, 400); t.walk(462, { face: 1, speed: 620 }).then(function () { t.at(508, 470, 'f'); return s.wait(300); }).then(function () { s.sfx.pop(); return d.to({ x: 530, y: 480 }, 320, 'out'); }).then(function () { g.pose('rest'); s.sfx.whoosh(); return B.bar.to({ rot: 180 }, 760); }).then(function () { return s.wait(450); }).then(function () { s.sfx.clank(); t.pose('rest'); return d.to({ x: 530, y: 418 }, 150, 'in'); }).then(function () { B.mag.shake(); d.shake(); g.mood('shock'); g.pose('up'); g.hop(1); t.mood('happy'); return s.wait(1500); }).then(done); }, { ring: true }); } };
},

/* 4. a magnet with a switch */
function (s) {
  s.bg('shop', L.workshop({ time: 'night', bench: false, lamp: false })); var o = s.actor('Otis', { x: 372, y: 560, sc: SO + .06, mood: 'happy', pose: 'up' }), t = s.actor('Tamsin', { x: 822, y: 566, sc: ST, dir: -1, pose: 'rest', mood: 'calm' });
  s.add(L.bench(296, 470, 690), 'fg'); s.add(rig4(), 'fg'); var ar = s.add([head(640, 404, -90), head(790, 236, 0), head(955, 340, 90)].join(''), 'fg'); ar.hide(); var key = s.add(pressKey(false), 'fg'), C = [], on = false, r = K.rnd(4);
  var HANG = [[547, 414, 8], [560, 416, -4], [573, 414, -10], [551, 437, 10], [567, 438, -8]];
  for (var i = 0; i < 9; i++) { var c = s.add(clip(), 'fg'), h = [524 + i * 9 + (i % 2) * 3, 460 - (i % 3) * 3, 78 + r() * 24]; c.h = h; c.set({ x: h[0], y: h[1], rot: h[2] }); C.push(c); }
  function power(v) { if (on === v) return; on = v; key.html(pressKey(v)); s.sfx.click(); if (v) { ar.show(); HANG.forEach(function (h, i) { var c = C[i * 2 % 9]; c.to({ x: h[0], y: h[1], rot: h[2] }, 150 + i * 30, 'in').then(function () { s.sfx.click(); }); }); } else { ar.hide(); HANG.forEach(function (q, i) { var c = C[i * 2 % 9]; c.to({ x: c.h[0], y: c.h[1], rot: c.h[2] }, 260 + i * 30, 'bounce'); }); s.sfx.drop(); } }
  return { alt: 'The workshop. Red plastic-covered wire is wound round an iron bolt. Its ends go to a battery and a press switch, so they make one loop. Steel paper clips lie just under the bolt.',
    say: function (j) { if (j === 1) { o.pose('think'); t.pose('point'); } },
    do: function (done) { t.pose('rest'); var last = 0; s.hold({ x: 700, y: 440, r: 50 }, 'The press switch. Hold it down', 1.7, function (k) { if (k > last) power(true); else if (k < last) power(false); last = k; }, function () { power(true); s.wait(700).then(function () { power(false); o.mood('shock'); o.pose('up'); t.mood('happy'); return s.wait(1300); }).then(done); }); } };
},

/* 5. the table of five coils */
function (s) {
  s.bg('shop', L.workshop({ time: 'night', bench: false, lamp: false })); s.add(L.bench(296, 470, 690));
  var T = s.add(coilTable(), 'mid'), hl = s.add('', 'fx'), strip = s.add(K.rect(292, 412, 696, 284, { f: CARD, pr: 1, r: 6 }) + K.rect(310, 430, 660, 14, { f: P.wood, w: 4 }) + ROWS.map(function (r, i) { return K.g(coilSmall(r, 0, 0), { x: 378 + i * 134, y: 442, sc: 1.22 }); }).join(''), 'mid'); strip.hide();
  var g = s.actor('Mr Gale', { x: 380, y: 694, sc: SG, pose: 'pointup', mood: 'worried', layer: 'fg' }), t = s.actor('Tamsin', { x: 890, y: 694, sc: ST, dir: -1, pose: 'up', mood: 'proud', layer: 'fg' });
  T.pivot(640, 232);
  function rows(a, b) { hl.html([a, b].map(function (i) { return K.rect(292, TY0 + i * 44, 696, 44, { s: P.accent, w: 7 }) + K.rect(301 + i * 134, 420, 135, 268, { s: P.accent, w: 6, r: 8 }); }).join('')); }
  return { alt: 'Tamsin\u2019s table of five coils. P: 50 turns, iron core, 1 amp, small battery, lifts 5 clips. Q: 100 turns, iron, 1 amp, small battery, 11 clips. R: 100 turns, iron, 2 amps, small battery, 21 clips. S: 100 turns, empty, 2 amps, small battery, 0 clips. T: 100 turns, iron, 2 amps, large battery, 21 clips.',
    enter: function () { T.set({ rot: 180 }); s.sfx.paper(); T.to({ rot: 0 }, 620, 'back'); }, say: function () { s.wait(700).then(function () { t.pose('hips'); }); },
    task: function () { g.walk(1160, { face: -1 }); t.walk(1100, { face: -1 }); strip.show(); },
    sort: { keep: true }, wrong: function (bad) { rows.apply(null, [[0, 1], [1, 2], [2, 3], [2, 4]][bad[0]]); }, right: function () { hl.html(''); s.confetti(640, 420, 14); } };
},

/* 6. an empty coil and a compass, seen from above */
function (s) {
  s.bg('shop', L.workshop({ time: 'night', bench: false, lamp: false })); s.add(K.rect(288, 74, 704, 302, { f: '#c98d5a', pr: 1, r: 8 }) + K.path('M292,150L988,150M292,226L988,226M292,302L988,302', { w: 3, o: .25 }) + K.tag('seen from above', 412, 106, { size: 27 }));
  s.add(wire([[384, 220], [384, 330], [420, 330]]) + wire([[576, 330], [606, 330]]) + wire([[694, 330], [716, 330], [716, 220]]) + K.g(battery(150, 52), { x: 498, y: 330 }) + K.g(coilTop(360, 45), { x: 550, y: 200 })); var key = s.add(K.g(pressTop(false), { x: 650, y: 330 })), ar = s.add(head(384, 276, -90) + head(716, 282, 90)); ar.hide();
  s.add(K.g(compassFace(62), { x: 837, y: 200 }) + K.tag('north', 912, 112, { size: 28 }) + K.arrow(837, 134, 837, 84, { w: 8, c: P.ink, lw: 0 })); var nd = s.add(needle(50)); nd.set({ x: 837, y: 200 });
  var g = s.actor('Mr Gale', { x: 380, y: 684, sc: SG, pose: 'pointup', mood: 'proud', layer: 'fg' }), o = s.actor('Otis', { x: 900, y: 650, sc: SO, dir: -1, pose: 'think', mood: 'think', layer: 'fg' }), row = s.add(K.g(K.board(-200, -34, 400, 68, { f: P.white }) + K.text('S:  empty core,  0 clips', 0, 11, { size: 31 }), { x: 632, y: 432 }), 'fx'), th = null; row.hide();
  function rest() { key.html(K.g(pressTop(false), { x: 650, y: 330 })); ar.hide(); nd.set({ rot: 0 }); if (th) { th.del(); th = null; } }
  return { alt: 'Seen from above: an empty coil of copper wire lies left to right, with no core. A compass sits just past its right-hand end, on the line through the middle of the coil. The switch is open. The needle points straight up the page, to the north.',
    say: function (j) { if (!j) row.pop(); else { row.hide(200); g.pose('think'); o.pose('pointup'); } }, task: function () { row.hide(); o.pose('rest'); },
    choose: function (i, q, shown) { rest(); var p = Promise.resolve(); if (i && !shown) { th = s.add(K.g(K.circ(0, 0, 82, { s: P.paper, w: 5, dash: '12 9' }) + K.g(needle(50), { o: .5 }) + K.tag('stays still?', 0, 112, { size: 28 }), { x: 837, y: 200 }), 'fx'); th.pop(); p = s.wait(750); }
      return p.then(function () { if (th) { th.del(); th = null; } o.pose('reach'); key.html(K.g(pressTop(true), { x: 650, y: 330 })); s.sfx.click(); ar.show(); if (shown) { nd.set({ rot: 83 }); return; } return s.tween(1300, function (e, k) { nd.set({ rot: 83 * (1 - Math.cos(k * 15) * Math.exp(-k * 4.6)) }); }, 'lin').then(function () { nd.set({ rot: 83 }); return s.wait(100); }); }); },
    right: function () { nd.set({ rot: 83 }); o.mood('happy'); o.pose('up'); o.hop(2); g.mood('shock'); } };
},

/* 7. build the crane's new magnet */
function (s) {
  s.bg('crane', craneBg()); var R = crane(s, { silver: false }), st = { t: null, c: null, core: null, big: null }, seg = [], busy = false, C = null;
  var mini = s.add(K.rect(288, 76, 288, 200, { f: '#c98d5a', pr: 1, r: 8 }) + K.g(coilTop(150, 30), { x: 400, y: 176 }) + wire([[327, 276], [327, 184]]) + wire([[473, 184], [473, 276]]) + head(327, 236, -90) + head(473, 232, 90) + K.g(compassFace(34), { x: 528, y: 176 }) + K.g(needle(28), { x: 528, y: 176, rot: 83 }) + '<clipPath id="mb7"><rect x="290" y="78" width="284" height="196"/></clipPath><g clip-path="url(#mb7)"><g class="bl"></g></g>'), bolt = child(s, mini.q('.bl'), K.g(boltLying(), { x: 400, y: 176 })), arm = child(s, mini.q('.bl'), K.line(306, 300, 306, 190, { w: 34 }) + K.line(306, 300, 306, 190, { s: '#f7ead0', w: 24 }) + K.circ(306, 178, 16, { f: K.SKIN[0] })); bolt.set({ x: -70 }); arm.set({ x: -70 }); var cover = s.add(K.g(coilTop(150, 30, 1), { x: 400, y: 176 })), slot = s.add(K.rect(686, 196, 68, 150, { s: P.paper, w: 5, dash: '12 9', r: 8 }) + K.text('?', 720, 288, { size: 54, f: P.paper }));
  var t = s.actor('Tamsin', { x: 420, y: 684, sc: ST, mood: 'calm', layer: 'fg' }), crowd = s.add(backs(5, 640, 0), 'fg'), note;
  function show() { R.magnet(st); if (st.t != null || st.core != null) slot.hide(); if (C) C.set({ big: st.big, cur: 0, on: false, heat: false }); }
  function pick(k, v) { st[k] = v; if (R.held()) R.reset(); show(); if (note) note.textContent = 'Keep it below 3 A.'; }
  function off() { C.set({ on: false, cur: 0 }); s.sfx.click(); } function on() { C.set({ on: true, cur: st.c }); s.sfx.click(); if (st.c) s.sfx.buzz(); }
  function rest() { return R.move(720, 200, 300); }
  function run() { var iron = st.core === 1, old = st.core === 2, ni = iron ? st.t * st.c : 0;
    /* with the old magnet as the core the duck stays up, power or no power, until the pupil changes something */
    function stuck(n) { return s.wait(300).then(function () { t.mood('shock'); t.pose('point'); return R.mag.shake(); }).then(function () { return s.wait(350); }).then(function () { t.mood('calm'); t.pose('rest'); return n; }); }
    R.reset(); return R.move(720, 318, 380).then(function () {
      if (st.c >= 3) return (old ? R.grab() : Promise.resolve()).then(function () { on(); if (ni >= 400) R.grab(); else if (ni) R.tip(ni / 400, 700); C.set({ on: true, cur: 3, heat: true }); s.sfx.buzz(); t.mood('shock'); t.pose('pointup'); return s.wait(1000); }).then(function () { off(); if (!old) R.drop0(); t.pose('reach'); return s.wait(350); }).then(function () { t.mood('calm'); t.pose('rest'); return rest(); }).then(function () { return 0; });
      if (old) return R.grab().then(function () { on(); return R.move(720, 200, 350); }).then(function () { return R.move(948, 200, 450); }).then(function () { off(); return stuck(1); });
      on(); if (ni >= 400) return R.grab().then(function () { return R.move(720, 200, 420); }).then(function () { return R.move(948, 200, 620); }).then(function () { return s.wait(250); }).then(function () { off(); return R.fall(); }).then(function () { return true; });
      return s.wait(250).then(function () { if (!ni) return s.wait(700); return R.tip(ni / 400, 1000); }).then(function () { off(); return rest(); }).then(function () { return !iron ? 2 : !st.c ? 3 : st.big ? 4 : 5; }); }); }
  return { alt: 'A compass needle lines up with a coil that carries a current. Tamsin slides the iron bolt back into the coil. Beside her is the crane. Its old magnet is gone and there is a space for a coil, above the steel ducks and the prize chute.',
    enter: function () { s.wait(500).then(function () { s.sfx.whoosh(); arm.to({ x: 0 }, 900, 'io'); return bolt.to({ x: 0 }, 900, 'io'); }).then(function () { s.sfx.clank(); return arm.to({ y: 130 }, 350, 'in'); }); t.at(330, 560, 'f'); }, say: function () { s.wait(1200).then(function () { if (!C) t.pose('point'); }); },
    task: function () { mini.hide(); bolt.hide(); cover.hide(); C = control(s); t.walk(360, { face: 1 }); t.pose('rest'); show(); },
    build: { label: 'Press On, then Off',
      mount: function (w) { seg = [w.seg('Turns of wire', ['50', '100', '200', '400'], function (i) { pick('t', [50, 100, 200, 400][i]); }), w.seg('Current', ['0 A', '1 A', '2 A', '3 A'], function (i) { pick('c', i); }), w.seg('Core', ['Empty', 'Iron bolt', 'Old magnet'], function (i) { pick('core', i); }), w.seg('Battery', ['Small', 'Large'], function (i) { pick('big', !!i); })]; note = w.text('Choose one of each, then test it.'); },
      check: function () { var none = [st.t, st.c, st.core, st.big].indexOf(null) >= 0; if (none && window.SL_TEST) { [1, 1, 1, 1].forEach(function (v, i) { seg[i].set(v); }); none = false; } if (none) { note.textContent = 'Choose one of each first.'; slot.shake(); return null; } return run(); },
      solve: function () { [2, 2, 1, 0].forEach(function (v, i) { seg[i].set(v); }); } },
    right: function (shown) { made = { turns: st.t, cur: st.c, big: st.big }; if (shown) { R.move(948, 200, 300); R.gone(); } crowd.html(backs(5, 640, 1)); crowd.to({ y: -14 }, 160).then(function () { return crowd.to({ y: 0 }, 300, 'bounce'); }); s.sfx.coin(); t.mood('happy'); t.pose('up'); t.hop(2); } };
},

/* 8. the silver duck stays down */
function (s) {
  s.bg('crane', craneBg()); var R = crane(s, { silver: true }), C = control(s), tw = null, th = null, sc = null; R.magnet({ t: made.turns, c: made.cur, core: 1 }); C.set({ big: made.big, cur: made.cur, on: true, heat: false });
  var F = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = s.actor('Winner ' + i, { x: 614 + i * 52, y: 740 + (i % 2) * 10, sc: .5, mood: 'happy', pose: 'up', dir: i % 2 ? 1 : -1, look: FOLK[i], layer: 'fg' }); a.hold(i === 3 ? PRIZE[0]() : i === 6 ? PRIZE[3]() : duck(DUCKS[i % 5]), { y: i === 3 || i === 6 ? -44 : -8, sc: i === 3 || i === 6 ? .95 : 1.1 }); return a; });
  var g = s.actor('Mr Gale', { x: 372, y: 712, sc: SG, pose: 'pointup', mood: 'worried', layer: 'fg' }), k = s.actor('Girl', { x: 560, y: 690, sc: .82, mood: 'worried', look: GIRL, pose: 'point', layer: 'fg' });
  var chose = false; function touch() { if (chose) return; return R.move(720, 338, 480).then(function () { if (!chose) s.sfx.click(); return s.wait(400); }).then(function () { if (!chose) return R.move(720, 200, 520); }); }
  function clear() { if (th) { th.del(); th = null; } if (sc) { sc.del(); sc = null; } R.reset(); }
  function weigh(fast) { R.take(); sc = s.add(K.g('<g class="bm"></g>' + K.path('M-44,0L44,0L10,-26L8,-146L-8,-146L-10,-26Z', { f: P.metal, pr: 1 }), { x: 388, y: 690 }), 'fx'); var b = sc.q('.bm'); function put(a) { var c = Math.cos(a) * 80, d = Math.sin(a) * 80; function pan(x, y, col) { return K.path('M' + x + ',' + y + 'L' + (x - 36) + ',' + (y + 62) + 'M' + x + ',' + y + 'L' + (x + 36) + ',' + (y + 62), { w: 4 }) + K.g(duck(col, 1), { x: x, y: y + 62, sc: .84 }) + K.path('M' + (x - 42) + ',' + (y + 62) + 'L' + (x + 42) + ',' + (y + 62) + 'C' + (x + 30) + ',' + (y + 78) + ' ' + (x - 30) + ',' + (y + 78) + ' ' + (x - 42) + ',' + (y + 62) + 'Z', { f: P.accent2, w: 4 }); } b.innerHTML = K.line(-c, -146 + d, c, -146 - d, { w: 10 }) + pan(-c, -146 + d, DUCKS[0]) + pan(c, -146 - d, SILVER); } put(0); if (fast) { put(.3); return Promise.resolve(); } return s.tween(900, function (e, q) { put(.3 * (1 - Math.cos(q * 11) * Math.exp(-q * 4))); }, 'lin').then(function () { put(.3); s.sfx.clank(); return s.wait(300); }); }
  return { alt: 'Eight people hold up their prizes. A girl points at a shiny silver duck among the painted ones. It has no tag. The crane touches the silver duck and lifts nothing. The crane\u2019s ammeter reads ' + made.cur + ' amps, the same as before.',
    enter: function () { touch(); s.wait(1500).then(touch); }, task: function () { g.walk(90, { face: 1 }); k.pose('rest'); },
    choose: function (i, o, shown) { chose = true; clear(); var p = Promise.resolve(); if (i !== 1 && !shown) { th = s.add(i ? K.g(K.circ(0, 0, 74, { f: '#ffffffee', w: 5, dash: '12 9' }) + K.g(battery(104, 42, ' '), { y: -14 }) + K.text('empty?', 0, 42, { size: 28 }), { x: 404, y: 530 }) : K.g(K.path('M-62,40L-44,-26L44,-26L62,40Z', { f: '#ffffffee', w: 5, dash: '12 9' }) + K.circ(0, -40, 15, { w: 5, dash: '9 7' }) + K.text('heavy?', 0, 20, { size: 29 }), { x: 720, y: 440 }), 'fx'); th.pop(); p = s.wait(750); }
      return p.then(function () { if (th) { th.del(); th = null; } if (i === 2) { C.pulse(); return R.move(850, 200, 350).then(function () { return R.move(850, 318, 250); }).then(function () { return R.grab(1); }).then(function () { return R.move(850, 200, 320); }).then(function () { return s.wait(250); }); } return weigh(shown); }); },
    right: function () { s.add(K.g(K.line(20, 0, 34, 56, { w: 4 }) + K.tag('aluminium', 0, 0, { size: 28 }), { x: 430, y: 466 }), 'fx').pop(); g.mood('shock'); k.mood('happy'); } };
},

/* 9. a door that must let go */
function (s) {
  s.bg('dome', domeBg()); var D = fireDoor(s, 0, 0, 1);
  var g = s.actor('Mr Gale', { x: 430, y: 690, sc: SG, mood: 'proud', pose: 'pointup', layer: 'fg' }), o = s.actor('Otis', { x: 720, y: 656, sc: SO, mood: 'happy', pose: 'reach', layer: 'fg' }), k = s.actor('Girl', { x: 872, y: 656, sc: .82, dir: -1, mood: 'happy', look: GIRL, pose: 'carry', layer: 'fg' });
  g.hold(K.g(barMagnet(), { rot: 20 }), { y: -50, sc: .72 }); var sd = s.add(duck(SILVER, 1), 'fx'); sd.set({ x: 770, y: 586 }); s.wait(300).then(function () { sd.to({ x: 812, y: 572 }, 500); o.pose('rest'); k.hop(2); });
  return { alt: 'The Star Tent, a white dome. Its wide fire door is open, flat against the wall. An electromagnet on the wall holds a steel plate on the door. Its wires go through a red box marked FIRE ALARM, with a closed switch inside, to a battery and back. A stretched spring would pull the door shut. Mr Gale holds up his old crane magnet.',
    task: function () { g.walk(322, { face: 1 }); g.mood('calm'); }, model: function () { s.sfx.bell(); D.alarm().then(function () { g.mood('shock'); o.pose('up'); }); } };
},

/* 10. current off, drop */
function (s) {
  s.bg('finale', finaleBg()); var far = farCrane(s), D = fireDoor(s, 548, 205, .58), B = booth(s, { x: 355, y: 246, duck: 0, N: 0, em: 1, ox: 92, oy: 190, sc: .66 }), cab = s.add(cabinet(1), 'act'); cab.set({ x: 18, y: -46 }); var oldX = 690;
  var g = s.actor('Mr Gale', { x: 566, y: 684, sc: SG, mood: 'happy', pose: 'reach', layer: 'fg' }), old = s.add(K.g(barMagnet(), { rot: 78, sc: .5 }), 'fx'); old.set({ x: oldX, y: 424 }); g.at(650, 440, 'f', 1);
  function shut() { old.hide(); cab.html(cabinet(0)); }
  return { alt: 'The alarm test. The fire door swings shut by itself. Mr Gale drops his old magnet into a drawer marked: not for cranes. Far off, a scrapyard crane holds up an old car. The prize crane holds one last duck.',
    enter: function () { s.sfx.bell(); D.alarm(); s.wait(700).then(function () { return old.to({ y: 486 }, 300, 'in'); }).then(function () { s.sfx.clank(); shut(); g.pose('pointup'); }); },
    cap: function () { shut(); g.pose('hips'); },
    do: function (done) { s.button(92 + .66 * 540, 190 + .66 * 540, 'DROP', function (n) { n.lock = true; s.sfx.click(); B.off(); far.drop(); B.fall(355, 470, 420).then(function () { B.flap(1); return B.fall(355, 566, 260); }).then(function () { s.sfx.drop(); g.pose('up'); g.hop(2); s.confetti(400, 420, 24); return s.wait(1700); }).then(done); }, { auto: true, size: 30 }); } };
}
] }

});

/* ---- chapter 1 pieces ---- */
function mix(a, b, k) { var p = function (c, i) { return parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); }, s = '#'; for (var i = 0; i < 3; i++) { var v = Math.round(p(a, i) + (p(b, i) - p(a, i)) * k); s += (v < 16 ? '0' : '') + v.toString(16); } return s; }
/* colour of a lamp made for 12 V when it gets v volts */
function glowAt(v) { var S = [[0, OFF], [.4, '#6b4238'], [3, DULL], [6, '#f0913a'], [9, '#fbc24e'], [12, BRIGHT]]; if (v < .05) return OFF; for (var i = 1; i < S.length; i++) if (v <= S[i][0] + 1e-6) return mix(S[i - 1][1] === OFF ? '#6b4238' : S[i - 1][1], S[i][1], (v - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return BRIGHT; }
var CREW = [{ h: 'adult', skin: 1, hair: 'bun', hc: '#1d1512', top: 'jumper', tc: '#3a8fc4', legs: '#2f2547', boots: '#1f1420', hat: 'beanie', hatc: '#e2452f' }, { h: 'adult', skin: 0, hair: 'short', hc: '#5a3820', top: 'anorak', tc: '#f5b22e', legs: '#3b4660', boots: '#4a2f2a', hat: 'beanie', hatc: '#3a9a72' }, { h: 'adult', skin: 0, hair: 'long', hc: '#a9522a', top: 'jumper', tc: '#7d5aa0', legs: '#3a4a52', boots: '#3a2420', hat: 'beanie', hatc: '#f5b22e' }, { h: 'adult', skin: 1, hair: 'curls', hc: '#7a3f24', top: 'anorak', tc: '#3a9a72', legs: '#4a3f55', boots: '#2b1d1a', hat: 'beanie', hatc: '#3a8fc4' }];
var FOLK = [{ h: 'kid', skin: 1, hair: 'mop', hc: '#7a3f24', top: 'anorak', tc: '#3a8fc4', legs: '#2f2547', boots: '#e2452f' }, { h: 'adult', skin: 0, hair: 'bun', hc: '#5a3820', top: 'coat', tc: '#3a9a72', legs: '#2f2547', boots: '#1f1420' }, { h: 'kid', skin: 3, hair: 'curls', hc: '#2a1a16', top: 'jumper', tc: '#f5b22e', legs: '#7d5aa0', boots: '#1f1420' }, { h: 'adult', skin: 0, hair: 'short', hc: '#a9522a', top: 'anorak', tc: '#e2452f', legs: '#3b4660', boots: '#4a2f2a' }, { h: 'kid', skin: 1, hair: 'pony', hc: '#3a2418', top: 'jumper', tc: '#f0979a', legs: '#3a5f8f', boots: '#4a2f2a' }, { h: 'adult', skin: 0, hair: 'curls', hc: '#d8d2c8', top: 'cardigan', tc: '#7d5aa0', legs: '#3b2a5e', boots: '#2b1d1a', glasses: true }, { h: 'small', skin: 0, hair: 'bob', hc: '#f0c27a', top: 'jumper', tc: '#3a9a72', legs: '#2f2547', boots: '#e2452f' }, { h: 'adult', skin: 2, hair: 'slick', hc: '#1d1512', top: 'coat', tc: '#3a5f8f', legs: '#2f2547', boots: '#1f1420' }];
/* a lamp. 0,0 = where its holder sits on the wire. o: c colour, v (print 12 V), tape, soot 0..1, broken */
function lamp(o) { o = o || {}; var c = o.c || OFF, lit = c !== OFF, br = c === BRIGHT, s = '', i; if (br) for (i = 0; i < 9; i++) { var a = (-200 + i * 27.5) * Math.PI / 180; s += K.line(Math.cos(a) * 38, -76 + Math.sin(a) * 38, Math.cos(a) * 48, -76 + Math.sin(a) * 48, { s: '#f5b22e', w: 5 }); }
  s += K.path('M-12,-34C-12,-48 -30,-54 -30,-76A30,30 0 1,1 30,-76C30,-54 12,-48 12,-34Z', { f: c }) + K.path(o.broken ? 'M-7,-36L-10,-70L-5,-62M7,-36L10,-70L4,-66' : 'M-7,-36L-10,-70L-4,-60L0,-70L4,-60L10,-70L7,-36', { s: lit ? (br ? '#e2452f' : '#ffd38a') : P.ink, w: 3.5 }) + K.path('M-20,-84A22,22 0 0,1 -6,-97', { s: '#fff', w: 5, o: .75 });
  if (o.soot) s += K.path('M-27,-84C-18,-104 0,-106 8,-96C0,-88 -4,-76 -16,-72ZM10,-66C20,-74 29,-76 29,-70C26,-58 18,-52 10,-52ZM12,-98C20,-98 26,-90 27,-84C20,-82 12,-86 12,-98Z', { f: '#17141c', w: 0, o: .82 * o.soot });
  if (o.tape) s += K.g(K.rect(-33, -7, 66, 15, { f: '#fffdf6', w: 4, r: 2 }), { y: -58, rot: -7 });
  return s + (o.v ? K.rect(-30, -37, 60, 31, { f: P.metal, w: 4, r: 3 }) + K.text('12 V', 0, -12, { size: 26 }) : K.path('M-15,-36L15,-36L13,-10L-13,-10Z', { f: P.metal, w: 4 }) + K.path('M-14,-27L14,-27M-13,-19L13,-19', { w: 3 })) + K.rect(-20, -9, 40, 19, { f: P.ink, w: 3, r: 4 }); }
/* an ammeter with its reading below. v of max */
function dial(v, max, o) { o = o || {}; var a = -62 + 124 * K.clamp(v / max, 0, 1), s = K.circ(0, 0, 30, { f: P.white }), i; for (i = 0; i <= 5; i++) { var b = (-62 + 124 * i / 5) * Math.PI / 180; s += K.line(Math.sin(b) * 25, 8 - Math.cos(b) * 27, Math.sin(b) * 20, 8 - Math.cos(b) * 21, { w: 3 }); } return s + K.g(K.path('M-3.5,3L0,-26L3.5,3Z', { f: P.accent, w: 2 }), { y: 10, rot: a.toFixed(1) }) + K.circ(0, 10, 5, { f: P.ink, w: 0 }) + K.g(reading(v, o), { x: o.px || 0, y: o.py || 48 }); }
function reading(v, o) { o = o || {}; return K.rect(-35, -16, 70, 32, { f: P.ink, w: 0, r: 4 }) + K.text((v === Math.round(v) && o.int ? String(v) : v.toFixed(1)) + ' A', 0, 10, { size: 27, f: P.hi }); }
function voltBox(t, big) { var w = big ? 104 : 62, h = big ? 62 : 38; return K.rect(-w / 2, -h / 2, w, h, { f: '#3a9a72', r: 6, w: big ? 5 : 4 }) + K.rect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, { f: P.white, w: 0, r: 3 }) + K.text(t, 0, big ? 13 : 10, { size: big ? 38 : 27 }); }
function battery(w, h, t, dc) { var e = w < 160 ? 32 : 40; return K.rect(-w / 2, -h / 2, w, h, { f: P.accent2, r: 6 }) + K.rect(-w / 2, -h / 2, e, h, { f: P.accent, r: 6 }) + K.rect(w / 2 - e, -h / 2, e, h, { f: P.ink, r: 6 }) + K.text('+', -w / 2 + e / 2, 13, { size: 38, f: P.white, cls: dc }) + K.text('\u2212', w / 2 - e / 2, 13, { size: 38, f: P.white, cls: dc }) + K.text(t || '12 V', 0, 11, { size: w < 160 ? 28 : 31, cls: dc }); }
function wire(pts, c, w) { w = w || 6; return K.pline(pts, { w: w + 7, cap: 'butt' }) + K.pline(pts, { s: c || WIRE, w: w, cap: 'butt' }); }
function head(x, y, r, z) { z = z || 9; return K.g(K.path('M' + -z + ',' + -z + 'L' + z + ',0L' + -z + ',' + z + 'Z', { f: P.hi, w: 3.5 }), { x: x, y: y, rot: r, cls: 'ah' }); }

/* the loop behind the sign. Dials at DX, lamps at LX, wire at y = 236, battery below */
var DX = [342, 491, 640, 789, 938], LX = [416.5, 565.5, 714.5, 863.5], WY = 236, BY = 345, LOOP = [[548, 345], [306, 345], [306, 236], [974, 236], [974, 345], [732, 345]];
function onLoop(d) { for (var i = 1; i < LOOP.length; i++) { var a = LOOP[i - 1], b = LOOP[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return LOOP[5]; }
var LLEN = 242 + 109 + 668 + 109 + 242;
function loopWire() { return wire(LOOP.slice(0).map(function (p, i) { return i ? p : [500, 345]; })) + [378, 453, 528, 603, 677, 752, 827, 901].map(function (x) { return head(x, WY, 0, 7); }).join('') + head(306, 322, -90) + head(974, 322, 90) + head(410, 345, 180) + head(860, 345, 180); }
function board(s, o) {
  var n = s.add(''), me = { node: n, lamps: [], cards: {} }, st = { c: o.lamps.slice(), soot: o.soot }, NS = 'http://www.w3.org/2000/svg';
  n.html(K.rect(284, 72, 712, 314, { f: CARD, pr: 1, r: 6 }) + K.rect(294, 82, 692, 294, { w: 3, o: .3, r: 4 }) + loopWire() + ['G', 'A', 'L', 'E'].map(function (k, i) { return K.text(k, LX[i], 117, { size: 40, font: 'sign' }); }).join('') + ['P', 'Q', 'R', 'S', 'T'].map(function (k, i) { return K.text(k, DX[i], 194, { size: 28 }); }).join('') + '<g class="dots"></g>');
  function sub(svg) { var w = document.createElementNS(NS, 'g'); w.innerHTML = svg; n.el.appendChild(w); return new K.N(w, s); }
  var clip = sub(wire([[500, 345], [552, 345]]) + K.path('M534,333L560,338L560,352L534,357Z', { f: P.metal, w: 4 })); clip.pivot(500, 345);
  sub(K.g(battery(168, 58), { x: 640, y: 345 }) + K.rect(548, 335, 10, 20, { f: P.metal, w: 3 }) + K.rect(722, 335, 10, 20, { f: P.metal, w: 3 }));
  var dl = DX.map(function (x, i) { var d = sub(''); d.set({ x: x, y: WY }); return d; }), vl = LX.map(function (x) { var d = sub(''); d.set({ x: x, y: WY }); return d; });
  LX.forEach(function (x, i) { var w = sub('<g class="in"></g>'); w.home = x; w.base = new K.N(w.el, s); var g = w; g.cx = 0; var q = sub(''); q.el.appendChild(w.el); w.el.setAttribute('transform', 'translate(' + x + ',' + WY + ')'); var mv = new K.N(q.el, s); mv.inner = w.el; me.lamps.push(mv); });
  function paint(i) { me.lamps[i].inner.innerHTML = lamp({ c: st.c[i], v: o.v, tape: o.tape === i, soot: i === o.soot && st.sk != null ? st.sk : 0 }); } for (var i = 0; i < 4; i++) paint(i);
  me.glow = function (i, c) { st.c[i] = c; paint(i); }; me.soot = function (k) { st.sk = k; paint(o.soot); };
  me.read = function (i, v) { dl[i].html(dial(v, .5, { px: i ? i === 4 ? -9 : 0 : 9 })); }; o.reads.forEach(function (v, i) { me.read(i, v); });
  me.clip = function (on) { clip.set({ rot: on ? 0 : 38 }); [].forEach.call(n.el.querySelectorAll('.ah'), function (e) { e.style.display = on ? '' : 'none'; }); }; me.clip(o.on);
  me.volt = function (i, t) { if (i < 0) return vl.forEach(function (v) { v.html(''); }); vl[i].html(K.path('M-24,0L-24,34M24,0L24,34', { w: 5 }) + K.g(voltBox(t), { y: 50 })); };
  me.cover = function (i, t) { var c = me.cards[i]; if (!c) { c = me.cards[i] = s.add('', 'mid'); c.set({ x: DX[i] + (i ? i === 4 ? -6 : 0 : 6), y: WY + 14 }); } c.html(K.rect(-40, -48, 80, 102, { f: P.hi, pr: 1, r: 5 }) + K.circ(0, -36, 5, { f: P.accent, w: 3 }) + K.text(t, 0, 14, { size: t === '?' ? 50 : 28 })); };
  me.lift = function (i) { var c = me.cards[i]; if (c) c.to({ y: WY - 190, rot: i < 2 ? -24 : 24, op: 0 }, 520, 'in').then(function () { c.hide(); }); };
  me.flow = function () { var N = 22, g = n.q('.dots'), q = []; for (var i = 0; i < N; i++) q.push(K.circ(0, 0, 5.5, { f: P.hi, w: 2.5 })); g.innerHTML = q.join(''); var c = [].slice.call(g.children); function put(t) { c.forEach(function (e, i) { var p = onLoop((i / N * LLEN + t * 62) % LLEN); e.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')'); }); } put(0); if (!s.RM) s.tick(put); };
  me.pulse = function (dials) { var z = dials ? dl : [].slice.call(n.el.querySelectorAll('.ah')); return s.tween(750, function (k) { var q = 1 + Math.abs(Math.sin(k * 6.283)) * (dials ? .16 : .9); z.forEach(function (e) { if (dials) e.set({ sc: q }); else { var b = e.dataset.b || (e.dataset.b = e.getAttribute('transform')); e.setAttribute('transform', k >= 1 ? b : b + ' scale(' + q.toFixed(2) + ')'); } }); }, 'lin'); };
  /* what a wrong set of readings would mean, as a dashed "thought" picture */
  me.ghostFlow = function (kind) { var van = kind === 'vanish', g = s.add('', 'fx'), q = s.add('', 'fx'); return s.tween(1500, function (k) { var gone = {}, h = '', i, x, d, b; for (i = 0; i < 12; i++) { if (van) { b = LX[i % 4]; x = 306 + k * 1120 - i * 42; if (x < 306) continue; if (x > b) { gone[b] = 1; continue; } } else { d = k * 600 - (i >> 1) * 48; if (d < 0) continue; if (d > 334) { gone[640] = 1; continue; } x = i % 2 ? 974 - d : 306 + d; } h += K.circ(x, WY, 10, { f: '#ffffffee', w: 3.5, dash: '6 5' }); } g.html(h); q.html(Object.keys(gone).map(function (b) { return K.g(K.circ(0, 0, 25, { f: '#ffffffee', w: 4, dash: '7 6' }) + K.text('?', 0, 13, { size: 36 }), { x: +b, y: van ? 160 : 150 }); }).join('')); }, 'lin').then(function () { return s.wait(250); }).then(function () { g.del(); q.del(); return me.pulse(); }); };
  return me;
}
/* the rope ring: points at equal steps along an ellipse, so that every mark moves at the same speed */
function ring(C) { var T = [], n = 720, l = 0, px, py, i, a; for (i = 0; i <= n; i++) { a = Math.PI + i / n * Math.PI * 2; var x = C.x + Math.cos(a) * C.rx, y = C.y + Math.sin(a) * C.ry; if (i) l += Math.hypot(x - px, y - py); T.push([l, x, y]); px = x; py = y; } function at(d) { d = (d % l + l) % l; var lo = 0, hi = n; while (hi - lo > 1) { var m = lo + hi >> 1; if (T[m][0] > d) hi = m; else lo = m; } var k = (d - T[lo][0]) / (T[hi][0] - T[lo][0] || 1); return [T[lo][1] + (T[hi][1] - T[lo][1]) * k, T[lo][2] + (T[hi][2] - T[lo][2]) * k]; }
  var cs = ['#e2452f', '#3a8fc4', '#fff8e8', '#3a9a72']; return { len: l, yb: function (x) { return C.y - C.ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - C.x) / C.rx, 2))); }, yf: function (x) { return C.y + C.ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - C.x) / C.rx, 2))); },
    svg: function (adv) { var s = K.ell(C.x, C.y, C.rx, C.ry, { w: 21 }) + K.ell(C.x, C.y, C.rx, C.ry, { s: '#d9b36c', w: 13 }), i, N = 88, d = ''; for (i = 0; i < N; i++) { var p = at(i / N * l + adv), q = at(i / N * l + adv + 7); d += 'M' + p[0].toFixed(1) + ',' + (p[1] + 4).toFixed(1) + 'L' + q[0].toFixed(1) + ',' + (q[1] - 4).toFixed(1); } s += K.path(d, { s: '#8a5f2c', w: 2.5 }); for (i = 0; i < 16; i++) { var a = at(i / 16 * l + adv - 9), m = at(i / 16 * l + adv), b = at(i / 16 * l + adv + 9); s += K.path('M' + a.join(',') + 'Q' + m.join(',') + ' ' + b.join(','), { w: 23, cap: 'butt' }) + K.path('M' + at(i / 16 * l + adv - 6).join(',') + 'L' + at(i / 16 * l + adv + 6).join(','), { s: cs[i % 4], w: 15, cap: 'butt' }); } return s; } }; }
function meterBar(x, w, t, k, c) { return K.rect(x, 76, w, 78, { f: P.paper, pr: 1, r: 5 }) + K.text(t, x + w / 2, 108, { size: 28 }) + K.rect(x + 16, 118, w - 32, 24, { f: P.white, w: 4 }) + K.rect(x + 18, 120, (w - 36) * k, 20, { f: c, w: 0 }); }
function ropeCoil() { return [0, 1, 2, 3].map(function (i) { return K.ell(0, i * 4, 34 - i * 2, 24 - i, { w: 11 }) + K.ell(0, i * 4, 34 - i * 2, 24 - i, { s: '#d9b36c', w: 6 }); }).join(''); }
function miniBoard() { return K.rect(-170, 120, 20, 330, { f: P.wood2 }) + K.rect(150, 120, 20, 330, { f: P.wood2 }) + K.rect(-200, -60, 400, 200, { f: CARD, pr: 1 }) + K.path('M-170,40L170,40L170,110L-170,110Z', { w: 6, s: WIRE }) + [-136, -68, 0, 68, 136].map(function (x) { return K.g(K.circ(0, 0, 24, { f: P.white }) + K.line(0, 8, -6, -16, { s: P.accent, w: 4 }), { x: x, y: 40 }); }).join('') + [-102, -34, 34, 102].map(function (x, i) { return K.circ(x, 6, 16, { f: i === 3 ? SOOTY : DULL }); }).join(''); }
/* places of chapter 1 */
function behindBg() { return K.g(L.fair({ time: 'dusk', wx: 120, t1: 1150, t2: 640 }), { y: -40 }) + K.rect(300, 380, 26, 190, { f: P.wood2, pr: 1 }) + K.rect(954, 380, 26, 190, { f: P.wood2, pr: 1 }) + K.grass(560, 220, { f: '#4a7d62' }); }
var LETX = [392, 557, 722, 887];
function gateBg(t) { var n = t === 'night', s = ''; for (var x = -30; x < 300; x += 42) s += K.path('M' + x + ',470L' + x + ',372l7,-14l7,14L' + (x + 14) + ',470', { f: '#3b4670', w: 4 }) + K.path('M' + (x + 1012) + ',470L' + (x + 1012) + ',372l7,-14l7,14L' + (x + 1026) + ',470', { f: '#3b4670', w: 4 }); return K.g(L.fair({ time: t, wx: 150, t1: 1130, t2: 560, moon: false }), { y: -90 }) + K.path('M-40,400L300,400M980,400L1320,400', { w: 10 }) + s + L.road(470, 90) + K.flags(560, 200, { f: n ? '#4d5478' : '#6c6f8c' }) + K.rect(304, 220, 28, 252, { f: P.wood2, pr: 1 }) + K.rect(948, 220, 28, 252, { f: P.wood2, pr: 1 }); }
function gateLeaf(r) { var x = r ? 640 : 332, s = '', i; for (i = 0; i < 7; i++) s += K.line(x + 22 + i * 44, 282 + (r ? i : 6 - i) * -5 + 22, x + 22 + i * 44, 468, { w: 8 }) + K.circ(x + 22 + i * 44, 278 + (r ? i : 6 - i) * -5 + 22, 7, { f: P.accent2, w: 4 }); return s + K.path('M' + (x + 4) + ',330L' + (x + 304) + ',330M' + (x + 4) + ',452L' + (x + 304) + ',452', { w: 11 }) + K.rect(x + 3, 300, 302, 168, { w: 7 }) + K.circ(x + 154, 392, 30, { f: P.accent2 }) + K.text('G', x + 154, 406, { size: 38, font: 'sign', cls: 'deco' }); }
function gateLeaves() { return gateLeaf(0) + gateLeaf(1); }
function signFace(c) { return K.rect(300, 78, 680, 150, { f: '#22284a', pr: 1, r: 8 }) + K.rect(312, 90, 656, 126, { w: 4, s: P.accent2, r: 4 }) + (c[0] === BRIGHT ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(function (i) { return K.circ(318 + i * 43, 90, 6, { f: P.hi, w: 3, cls: 'blk b' + i % 4 }) + K.circ(318 + i * 43, 216, 6, { f: P.hi, w: 3, cls: 'blk b' + (i + 2) % 4 }); }).join('') : '') + c.map(function (k, i) { var b = k === BRIGHT; return (b ? '<text x="' + LETX[i] + '" y="203" font-size="140" text-anchor="middle" class="tx sign" fill="' + P.accent2 + '" stroke="' + P.accent2 + '" stroke-width="38" stroke-linejoin="round">' + 'GALE'[i] + '</text>' : '') + '<text x="' + LETX[i] + '" y="203" font-size="140" text-anchor="middle" class="tx sign" fill="' + (k || '#4a5070') + '" stroke="' + P.ink + '" stroke-width="12" paint-order="stroke" stroke-linejoin="round">' + 'GALE'[i] + '</text>'; }).join(''); }
function signInside() { return K.rect(300, 78, 680, 150, { f: CARD, r: 8 }) + wire([[330, 190], [950, 190], [950, 212], [690, 212]]) + wire([[330, 190], [330, 212], [590, 212]]) + K.rect(588, 198, 104, 28, { f: P.accent2, w: 4 }) + LETX.map(function (x, i) { return K.g(lamp({ c: i === 3 ? SOOTY : DULL }), { x: x, y: 190, sc: .9 }); }).join(''); }
function car(c) { return K.path('M-84,-18C-88,-40 -72,-48 -52,-50C-38,-74 -24,-82 4,-82C32,-82 44,-70 56,-50C76,-46 86,-38 84,-18Z', { f: c, pr: 1 }) + K.path('M-40,-50C-30,-66 -22,-72 -4,-72L-4,-50ZM8,-72C28,-72 34,-64 42,-50L8,-50Z', { f: P.glass, w: 4 }) + K.circ(24, -56, 9, { f: K.SKIN[1], w: 3.5 }) + K.circ(-46, -14, 17, { f: P.ink, w: 4 }) + K.circ(-46, -14, 7, { f: P.metal, w: 0 }) + K.circ(46, -14, 17, { f: P.ink, w: 4 }) + K.circ(46, -14, 7, { f: P.metal, w: 0 }) + K.path('M80,-36L150,-50L150,-10Z', { f: P.hi, w: 0, o: .45 }) + K.rect(74, -40, 10, 12, { f: P.hi, w: 3 }); }
function cars(s, l) { var ns = l.map(function (q) { return s.add(car(q[1])); }); function put(t) { ns.forEach(function (n, i) { n.set({ x: (l[i][0] + t * 250) % 1700 - 200, y: 546 }); }); } put(1.6); if (!s.RM) s.tick(function (t) { put(t + 1.6); }); }

/* ---- the wiring board (beat 6). Points 0-7: left and right side of G, A, L, E. 8: + bar. 9: - bar ---- */
function rewire(s) {
  var X = [470, 615, 760, 905], TY = 404, N = 'GALE', me = {}, W = [], sel = -1, on = false, brk = -1, lastBrk = -1, lock = false, px = function (i) { return X[i >> 1] + (i % 2 ? 42 : -42); }, nm = function (i) { return i === 8 ? 'the plus bar' : i === 9 ? 'the minus bar' : (i % 2 ? 'the right' : 'the left') + ' side of lamp ' + N[i >> 1]; };
  s.add(K.rect(284, 66, 712, 606, { f: CARD, pr: 1, r: 8 }) + K.rect(294, 76, 692, 586, { w: 3, o: .3, r: 4 }));
  s.add(wire([[326, 290], [326, 258]]) + wire([[326, 192], [326, 118], [392, 118]]) + wire([[326, 430], [326, 604], [392, 604]], '#3a8fc4') + K.g(K.rect(-36, -72, 72, 144, { f: P.accent2, r: 6 }) + K.rect(-36, -72, 72, 42, { f: P.accent, r: 6 }) + K.rect(-36, 30, 72, 42, { f: P.ink, r: 6 }) + K.text('+', 0, -38, { size: 40, f: P.white }) + K.text('\u2212', 0, 64, { size: 40, f: P.white }) + K.text('12 V', 0, 10, { size: 27 }), { x: 330, y: 360 }) +
    K.rect(386, 105, 592, 26, { f: P.metal, pr: 1, r: 5 }) + K.rect(386, 591, 592, 26, { f: P.metal, pr: 1, r: 5 }) + K.g(K.circ(0, 0, 21, { f: P.accent }) + K.text('+', 0, 12, { size: 36, f: P.white }), { x: 394, y: 118 }) + K.g(K.circ(0, 0, 21, { f: P.ink }) + K.text('\u2212', 0, 12, { size: 36, f: P.white }), { x: 394, y: 604 }));
  var sw = s.add(''), lw = s.add(''), ll = s.add(''), top = s.add('', 'fx'), msg = null;
  /* each lamp as a real lamp: current goes as voltage to the power 0.55, 0.4 A at 12 V */
  function nets(extra) { var p = []; for (var i = 0; i < 10; i++) p[i] = i; function f(i) { return p[i] === i ? i : (p[i] = f(p[i])); } W.concat(extra ? [extra] : []).forEach(function (w) { p[f(w[0])] = f(w[1]); }); return p.map(function (x, i) { return f(i); }); }
  function volts() { var n = nets(), V = {}, k, i, it, out = [0, 0, 0, 0]; n.forEach(function (r) { V[r] = 6; }); V[n[8]] = 12; V[n[9]] = 0; var free = Object.keys(V).map(Number).filter(function (r) { return r !== n[8] && r !== n[9]; });
    var ls = [0, 1, 2, 3].filter(function (i) { return i !== brk && n[i * 2] !== n[i * 2 + 1]; }), g = function (i) { var v = Math.max(.02, Math.abs(V[n[i * 2]] - V[n[i * 2 + 1]])); return .4 * Math.pow(v / 12, .55) / v; };
    for (it = 0; it < 500; it++) free.forEach(function (r) { var a = 0, b = 0; ls.forEach(function (i) { var o = n[i * 2] === r ? n[i * 2 + 1] : n[i * 2 + 1] === r ? n[i * 2] : -1; if (o < 0) return; var c = g(i); a += c * V[o]; b += c; }); if (b) V[r] += (a / b - V[r]) * .7; });
    /* a part that is not joined to both bars carries no current */
    var re = function (st) { var q = {}, l = [st]; q[st] = 1; while (l.length) { var r = l.pop(); ls.forEach(function (i) { var a = n[i * 2], b = n[i * 2 + 1], o = a === r ? b : b === r ? a : -1; if (o >= 0 && !q[o]) { q[o] = 1; l.push(o); } }); } return q; }, A = re(n[8]), B = re(n[9]); ls.forEach(function (i) { var a = n[i * 2], b = n[i * 2 + 1]; if (!(A[a] && B[a])) return; var v = Math.abs(V[a] - V[b]); out[i] = v < .03 ? 0 : v; }); return out; }
  function fmt(v) { var r = Math.round(v * 10) / 10; return (Math.abs(r - Math.round(r)) < .05 ? Math.round(r) : r) + ' V'; }
  function way(w) { var a = w[0], b = w[1]; if (b > 7) { var x = px(a); return 'M' + x + ',' + TY + 'L' + x + ',' + (b === 8 ? 118 : 604); } var x1 = px(a), x2 = px(b), d = Math.abs(x2 - x1), c = TY + (34 + d * .23) / .75; return 'M' + x1 + ',' + TY + 'C' + x1 + ',' + c + ' ' + x2 + ',' + c + ' ' + x2 + ',' + TY; }
  var COL = ['#e2452f', '#3a8fc4', '#3a9a72', '#ee7d35', '#7d5aa0', '#f0979a'];
  function draw() {
    sw.html(K.g(K.circ(0, 0, 9, { f: P.metal }) + K.circ(0, -66, 9, { f: P.metal }) + K.g(K.line(0, 0, 0, -66, { w: 13 }) + K.line(0, -4, 0, -60, { s: P.hi, w: 5 }), { rot: on ? 0 : -36 }), { x: 326, y: 258 }));
    lw.html(W.map(function (w, i) { var d = way(w); return '<g class="wr" data-i="' + i + '" role="button" tabindex="0" aria-label="Wire from ' + nm(w[0]) + ' to ' + nm(w[1]) + '. Take it off"><path d="' + d + '" stroke="transparent" stroke-width="40" fill="none" pointer-events="stroke"/>' + K.path(d, { w: 13 }) + K.path(d, { s: COL[w[2] % 6], w: 6 }) + '</g>'; }).join(''));
    [].forEach.call(lw.el.querySelectorAll('.wr'), function (e) { e.style.cursor = 'pointer'; var off = function (q) { q.preventDefault(); q.stopPropagation(); if (lock) return; W.splice(+e.dataset.i, 1); s.sfx.drop(); cut(); }; e.addEventListener('click', off); e.addEventListener('keydown', function (q) { if (q.key === 'Enter' || q.key === ' ') off(q); }); });
    var v = on ? volts() : [0, 0, 0, 0]; me.v = v;
    ll.html(X.map(function (x, i) { return K.g(lamp({ c: on ? glowAt(v[i]) : OFF, broken: brk === i }) + K.rect(-62, 2, 124, 24, { f: P.wood, w: 5, r: 4 }) + K.text(N[i], 0, -120, { size: 34, font: 'sign' }) + (on && brk !== i ? K.text(fmt(v[i]), 0, -164, { size: 28 }) : ''), { x: x, y: 390 }) + (brk === i ? K.tag('broken', x, 172, { size: 27, bg: P.hi }) : ''); }).join('') + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return K.circ(px(i), TY, 12, { f: sel === i ? P.hi : P.metal, w: sel === i ? 7 : 5 }); }).join(''));
    top.html(sel < 0 ? '' : sel < 8 ? K.circ(px(sel), TY, 25, { s: P.accent, w: 7 }) : K.rect(380, sel === 8 ? 97 : 583, 604, 42, { s: P.accent, w: 7, r: 8 })); me.sync && me.sync();
  }
  function cut() { on = false; brk = -1; draw(); } /* the battery goes off whenever the wiring changes */
  function say(t) { if (msg) msg.del(); msg = s.add(K.tag(t, 680, 356, { size: 30, bg: P.accent, f: P.white, pad: 20 }), 'fx'); var m = msg; m.pop(); s.wait(2600).then(function () { m.hide(200); }); }
  function join(a, b) { if (a > b) { var t = a; a = b; b = t; } if (W.some(function (w) { return w[0] === a && w[1] === b; })) return; var n = nets([a, b]); if (n[8] === n[9]) { s.sfx.no(); return say('Never do this.\nThe wire would get very hot.'); } var c = 0; while (W.some(function (w) { return w[2] === c; })) c++; W.push([a, b, c]); s.sfx.click(); }
  function tap(i) { if (lock) return; if (msg) { msg.hide(); } if (sel === i) sel = -1; else if (sel < 0) sel = i; else { var a = sel; sel = -1; join(a, i); } on = false; brk = -1; draw(); }
  for (var i = 0; i < 8; i++) (function (i) { s.tap({ x: px(i) - 36, y: 350, w: 72, h: 104 }, nm(i).replace(/^t/, 'T'), function () { tap(i); }, { keep: true, ring: false, noauto: true }); })(i);
  s.tap({ x: 384, y: 74, w: 600, h: 84 }, 'The plus bar', function () { tap(8); }, { keep: true, ring: false, noauto: true }); s.tap({ x: 384, y: 560, w: 600, h: 92 }, 'The minus bar', function () { tap(9); }, { keep: true, ring: false, noauto: true });
  me.on = function () { return on; }; me.broken = function () { return brk; }; me.power = function (v) { if (lock) return; on = v; sel = -1; s.sfx.click(); draw(); };
  me.breakOne = function (q) { if (lock && !q) return; if (brk >= 0) { brk = -1; return draw(); } lastBrk = (lastBrk + 1) % 4; brk = lastBrk; on = true; s.sfx.pop(); draw(); }; me.clear = function () { if (lock) return; W = []; sel = -1; cut(); }; me.wires = function (l) { W = l.map(function (w, i) { return [w[0], w[1], i]; }); cut(); };
  me.check = function () { if (!W.length && window.SL_TEST) me.wires([[0, 8], [1, 2], [3, 4], [5, 6], [7, 9]]); if (!W.length) { say('Tap two points to join them.'); return null; } lock = true; sel = -1; brk = -1; on = true; s.sfx.click(); draw(); var v = me.v, n = nets(), full = v.every(function (x) { return x > 11.99; }), dark = v.some(function (x) { return x < .03; }), one = v.every(function (x) { return Math.abs(x - 3) < .02; });
    return s.wait(1200).then(function () { if (full) return true; if (dark) { var g = s.add(X.map(function (x, i) { return v[i] < .03 ? K.rect(x - 52, 270, 104, 156, { s: P.accent, w: 6, dash: '12 9', r: 12 }) : ''; }).join(''), 'fx'); return s.wait(1000).then(function () { g.del(); return 0; }); } if (one) { me.breakOne(true); return s.wait(1300).then(function () { return 1; }); } return 2; }).then(function (r) { lock = false; if (r !== true) { brk = -1; on = false; draw(); } return r; }); };
  me.solve = function () { lock = false; W = []; [0, 1, 2, 3].forEach(function (i) { W.push([i * 2, 8, 0], [i * 2 + 1, 9, 1]); }); brk = -1; sel = -1; on = true; draw(); };
  me.finish = function () { lock = true; on = true; brk = -1; draw(); s.sfx.win(); s.confetti(680, 300, 18); s.wait(1300).then(function () { lastBrk = 1; me.breakOne(true); }); };
  draw(); return me;
}
/* four branches. I = the four currents */
function parallel(I, sum) { var X = [732, 800, 868, 936], t = 286, b = 484, f = function (v) { return v ? v.toFixed(1) : '0'; }; return wire([[594, 330], [594, t], [936, t], [936, b], [594, b], [594, 440]]) + [0, 1, 2].map(function (i) { return wire([[X[i], t], [X[i], b]]); }).join('') + X.map(function (x, i) { return (i < 3 ? K.circ(x, t, 6, { f: P.ink, w: 0 }) + K.circ(x, b, 6, { f: P.ink, w: 0 }) : '') + (I[i] ? K.circ(x, 337, 26, { f: BRIGHT }) + K.text('GALE'[i], x, 348, { size: 31, font: 'sign' }) : K.rect(x - 14, 316, 28, 42, { f: CARD, w: 0 }) + K.circ(x, 312, 6, { f: P.metal, w: 4 }) + K.circ(x, 362, 6, { f: P.metal, w: 4 }) + K.text('GALE'[i], x, 347, { size: 28, font: 'sign', o: .55 })) + K.g(dial(I[i], .5, { int: 1 }), { x: x, y: 404, sc: .92 }); }).join('') + K.g(dial(sum, 2, {}), { x: 660, y: t + 2, sc: .92 }) + K.g(K.rect(-35, -56, 70, 112, { f: P.accent2, r: 6 }) + K.rect(-35, -56, 70, 34, { f: P.accent, r: 6 }) + K.rect(-35, 22, 70, 34, { f: P.ink, r: 6 }) + K.text('+', 0, -27, { size: 36, f: P.white }) + K.text('\u2212', 0, 51, { size: 36, f: P.white }) + K.text('12 V', 0, 9, { size: 26 }), { x: 592, y: 385 }) + head(616, t, 0, 7) + head(697, t, 0, 7) + head(690, b, 180, 8) + K.text(I.map(f).join(' + ') + ' = ' + sum.toFixed(1) + ' A', 768, 531, { size: 28 }); }
function wireBox(x, y) { return K.g(K.path('M-70,-46C-90,-84 -40,-96 -30,-58M-20,-50C-30,-104 30,-100 20,-50M34,-48C44,-90 90,-76 64,-44', { w: 13 }) + K.path('M-70,-46C-90,-84 -40,-96 -30,-58', { s: '#e2452f', w: 6 }) + K.path('M-20,-50C-30,-104 30,-100 20,-50', { s: '#3a9a72', w: 6 }) + K.path('M34,-48C44,-90 90,-76 64,-44', { s: '#3a8fc4', w: 6 }) + K.rect(-86, -50, 172, 56, { f: P.wood, pr: 1 }) + K.text('WIRES', 0, -11, { size: 30, font: 'sign' }) + K.rect(-130, 14, 260, 14, { f: P.metal, r: 4 }) + K.rect(-130, 36, 260, 14, { f: P.metal, r: 4 }), { x: x, y: y }); }

/* ---- the ghost ride ---- */
function rideBg() { return K.g(L.fair({ time: 'night', wx: 60, t1: 1200, t2: 150, moon: false, bulbs: false }), { y: -30 }); }
function ghost() { return K.line(0, 0, 0, 26, { w: 6 }) + K.circ(0, 0, 9, { f: P.metal, w: 4 }) + K.path('M0,22C34,22 44,52 46,86C48,116 58,138 66,158C52,150 44,172 30,160C20,152 12,174 -2,162C-14,152 -22,174 -34,160C-44,150 -54,168 -66,156C-56,136 -48,116 -46,86C-44,52 -34,22 0,22Z', { f: P.white, pr: 1 }) + K.shade('M10,24C38,28 44,56 46,86C48,116 58,138 66,158C52,150 44,172 30,160C30,120 26,60 10,24Z', 1) + K.ell(-14, 64, 7, 11, { f: P.ink, w: 0 }) + K.ell(14, 64, 7, 11, { f: P.ink, w: 0 }) + K.path('M-14,90C-8,108 10,108 16,90Z', { f: P.ink, w: 3 }) + K.path('M-44,92C-66,86 -72,72 -76,62M44,92C66,86 72,72 76,62', { w: 15, s: P.ink }) + K.path('M-44,92C-66,86 -72,72 -76,62M44,92C66,86 72,72 76,62', { w: 7, s: P.white }); }
function motor() { return K.rect(-52, -34, 104, 68, { f: P.blue, pr: 1, r: 12 }) + K.path('M-26,-32L-26,32M26,-32L26,32', { w: 4 }) + K.circ(0, 0, 20, { f: P.metal }) + K.path('M-14,0L14,0M0,-14L0,14', { w: 5 }) + K.rect(-62, -12, 12, 24, { f: P.metal, w: 4 }) + K.rect(50, -12, 12, 24, { f: P.metal, w: 4 }); }
/* battery, ammeter, motor, gap. The loop is 390 wide */
function ghostRig(s) {
  s.add(K.rect(286, 74, 500, 358, { f: CARD, pr: 1, r: 8 }) + K.line(470, 92, 1320, 92, { w: 5 }) + K.line(520, 110, 520, 92, { w: 7 })); 
  s.add(wire([[436, 388], [330, 388], [330, 148], [458, 148]]) + wire([[582, 148], [700, 148], [700, 168]]) + wire([[700, 368], [700, 388], [604, 388]])  + K.g(motor(), { x: 520, y: 148 }) + K.g(battery(168, 62), { x: 520, y: 388 }) + K.tag('Takes 4 A\nwhen it runs', 520, 244, { size: 27 }));
  var hd = s.add(head(384, 388, 180) + head(330, 320, -90) + head(396, 148, 0) + head(650, 148, 0) + head(646, 388, 180)), g = s.add(''), a = s.add(''), b = s.add('');
  function none() { return K.circ(700, 172, 9, { f: P.metal, w: 4 }) + K.circ(700, 364, 9, { f: P.metal, w: 4 }) + K.text('gap', 738, 276, { size: 28 }); }
  var api = { gap: function (k) { if (k) hd.show(); else hd.hide(); if (!k) g.html(none()); else if (k === 'thick') g.html(wire([[700, 168], [700, 368]], COPPER, 15)); else g.html(wire([[700, 176], [700, 360]], '#3a9a72', 15) + [176, 360].map(function (y, i) { return K.g(K.path('M-14,-18L14,-18L8,16L-8,16Z', { f: i ? P.ink : P.accent, w: 4 }), { x: 700, y: y, rot: i ? 0 : 180 }); }).join('') + K.tag('Tamsin\u2019s lead', 578, 333, { size: 27, pad: 9 })); },
    read: function (v, w) { a.html(K.g(dial(v, 5, { int: 1 }), { x: 330, y: 234 })); b.html(w == null ? '' : K.g(dial(w, 5, { int: 1, py: 46 }), { x: 700, y: 246 })); } };
  api.gap(null); api.read(0, null); return api;
}
function reel(w) { var s = K.rect(-28, -72, 56, 56, { f: COPPER, w: 4 }); for (var x = -28 + w / 2; x < 29 - w / 4; x += w) s += K.line(x, -71, x, -17, { w: w > 10 ? 5 : w > 5 ? 3.5 : 2 }); return s + K.rect(-42, -88, 84, 17, { f: P.wood, pr: 1, r: 4 }) + K.rect(-42, -17, 84, 17, { f: P.wood, pr: 1, r: 4 }) + K.path('M28,-' + 26 + 'C44,-24 40,-6 50,4', { w: w + 6 }) + K.path('M28,-' + 26 + 'C44,-24 40,-6 50,4', { s: COPPER, w: w }); }
function stall() { return K.rect(286, 548, 590, 20, { f: P.wood, pr: 1, r: 3 }) + K.rect(300, 568, 562, 160, { f: P.accent, pr: 1 }) + [0, 1, 2, 3, 4].map(function (i) { return K.rect(340 + i * 112, 568, 56, 160, { f: P.paper, w: 0 }); }).join('') + K.rect(300, 568, 562, 160, { w: 5 }); }
function motorLine() { return wire([[-40, 124], [1320, 124]]) + K.g(motor(), { x: 640, y: 124 }) + K.g(dial(4, 5, { int: 1, px: 70, py: .1 }), { x: 430, y: 124 }) + K.g(dial(4, 5, { int: 1, px: 70, py: .1 }), { x: 806, y: 124 }) + head(360, 124, 0) + head(566, 124, 0) + head(740, 124, 0) + head(950, 124, 0); }
function flatBattery() { return K.rect(-24, -66, 20, 14, { f: P.metal, w: 4 }) + K.rect(28, -66, 20, 14, { f: P.metal, w: 4 }) + K.rect(-110, -54, 220, 112, { f: '#a9a2ae', pr: 1, r: 6 }) + K.shadeR(20, -50, 80, 104, 2) + K.rect(-102, -36, 204, 78, { f: P.paper, w: 4 }) + K.text('LAST NIGHT\u2019S\nSIGN', 0, -4, { size: 28, lh: 32 }); }

/* ---- chapter 2 pieces ---- */
var DUCKS = ['#f5b22e', '#3a8fc4', '#3a9a72', '#e2452f', '#7d5aa0'], SILVER = '#dfe5ee', GIRL = { h: 'kid', skin: 5, hair: 'puffs', hc: '#141010', top: 'raincoat', tc: '#f0979a', legs: '#3b4660', boots: '#3a9a72', voice: 1.6 };
/* a hollow tin duck. Stands on 0,0. 56 tall */
function duck(c, plain) { var sv = c === SILVER; return K.path('M-34,-18C-34,-2 -20,0 0,0C24,0 38,-8 38,-28C30,-22 20,-26 8,-30C15,-35 16,-41 14,-46C10,-59 -12,-59 -16,-46C-18,-38 -14,-32 -13,-28C-24,-32 -34,-30 -34,-18Z', { f: c, w: 4.5 }) + K.path('M-16,-47L-31,-42L-15,-36Z', { f: '#ee7d35', w: 4 }) + K.circ(-5, -46, 3.4, { f: P.ink, w: 0 }) + K.path('M-6,-20C4,-24 20,-20 24,-14C14,-8 0,-8 -6,-20Z', { f: sv ? '#b9c1cf' : mix(c, '#1b1a33', .22), w: 3.5 }) + K.path('M-27,-16C-26,-9 -20,-7 -14,-6', { s: '#fff', w: 4, o: .75 }) + (sv && !plain ? K.path('M44,-52l0,14M37,-45l14,0M-40,-58l0,10M-45,-53l10,0', { s: '#fff', w: 4 }) : ''); }
/* bar magnet centred on 0,0. N at the bottom */
function barMagnet() { return K.rect(-31, -60, 62, 60, { f: '#3a8fc4' }) + K.rect(-31, 0, 62, 60, { f: P.red }) + K.text('S', 0, -16, { size: 42, f: P.white }) + K.text('N', 0, 45, { size: 42, f: P.white }) + K.path('M-22,-50L-22,-10M-22,10L-22,50', { s: '#fff', w: 5, o: .45 }); }
var PRIZE = [
  function () { return K.path('M-40,38C-58,-10 -40,-46 0,-46C40,-46 58,-10 40,38L16,38C30,0 24,-20 0,-20C-24,-20 -30,0 -16,38Z', { f: IRON, w: 5 }) + [[-34, 10], [-30, -18], [0, -33], [30, -18], [34, 10]].map(function (p) { return K.circ(p[0], p[1], 4, { f: P.ink, w: 0 }); }).join(''); },
  function () { return K.path('M-26,0L-46,-16L-48,-30M26,0L46,-16L48,-30M-12,34L-14,48M12,34L14,48', { w: 7 }) + K.path('M0,-46L0,-56', { w: 5 }) + K.circ(0, -56, 5, { f: P.accent2, w: 3 }) + K.path('M-26,-36L-22,-44L22,-44L26,-36L26,30L22,38L-22,38L-26,30Z', { f: '#dfe5ee', w: 5 }) + K.rect(-26, -4, 52, 28, { f: P.green, w: 4 }) + K.circ(-10, -22, 7, { f: P.white, w: 4 }) + K.circ(10, -22, 7, { f: P.white, w: 4 }) + K.path('M-10,10q10,8 20,0', { s: P.white, w: 4 }); },
  function () { return K.ell(0, 0, 44, 32, { w: 17 }) + K.ell(0, 0, 44, 32, { s: COPPER, w: 9 }) + K.path('M-34,-14C-26,-26 -8,-31 6,-30', { s: '#fff', w: 3, o: .8 }); },
  function () { return K.path('M-52,26L-52,-34Q-52,-42 -44,-42L40,-42Q50,-42 52,-30L54,26Z', { f: P.red, w: 5 }) + K.rect(-44, -34, 88, 18, { f: P.glass, w: 4 }) + K.rect(-44, -6, 66, 16, { f: P.glass, w: 4 }) + K.path('M-18,-34l0,18M10,-34l0,18M-20,-6l0,16', { w: 4 }) + K.rect(28, -6, 16, 30, { f: P.white, w: 4 }) + K.circ(-28, 28, 12, { f: P.ink, w: 4 }) + K.circ(28, 28, 12, { f: P.ink, w: 4 }) + K.circ(-28, 28, 4, { f: P.metal, w: 0 }) + K.circ(28, 28, 4, { f: P.metal, w: 0 }); },
  function () { return K.circ(0, 0, 40, { f: P.violet, w: 5 }) + K.path('M-38,-12C-14,-26 14,-26 38,-12M-38,12C-14,26 14,26 38,12', { s: P.accent2, w: 8 }) + K.circ(0, 0, 40, { w: 5 }) + K.path('M-20,-24q8,-8 16,-8', { s: '#fff', w: 5, o: .8 }); }
];
function openBox() { return [0, 3, 1].map(function (p, i) { return K.g(PRIZE[p](), { x: -44 + i * 44, y: -92, sc: .6 }); }).join('') + K.rect(-76, -84, 152, 84, { f: P.wood, pr: 1 }) + K.path('M-76,-56L76,-56M-76,-28L76,-28', { w: 4 }) + K.text('NEW', 0, -30, { size: 32, font: 'sign' }); }
function boothBg() { return L.fair({ time: 'night', wx: 120, t1: 1180, t2: 900, moon: false }) + K.g(K.path('M-164,110L-164,236M164,110L164,236M-164,0L-164,126M164,0L164,126', { w: 9 }) + K.rect(-176, 0, 352, 16, { f: P.wood, pr: 1 }) + K.rect(-176, 116, 352, 16, { f: P.wood, pr: 1 }) + K.path('M-164,16L164,116M164,16L-164,116M-164,132L164,232M164,132L-164,232', { s: P.wood2, w: 5 }), { x: 830, y: 222 }); }
/* nine people who have paid, on two steps behind */
function queue(s, pose) { var o = []; for (var i = 0; i < 9; i++) { var b = i > 3, j = b ? i - 4 : i; o.push(s.actor('Queue ' + i, { x: b ? 690 + j * 70 : 725 + j * 70, y: b ? 338 : 222, sc: .44, dir: -1, mood: pose === 'reach' ? 'happy' : 'sad', pose: pose, look: FOLK[i % 8], wear: i === 8 ? { tc: '#f5b22e', hc: '#e9e4d6' } : {}, layer: 'mid' })); } return o; }
function child(s, par, svg) { var w = document.createElementNS('http://www.w3.org/2000/svg', 'g'); w.innerHTML = svg || ''; par.appendChild(w); return new K.N(w, s); }
/* the glass prize booth. Drawn 300-650 wide, 76-612 tall; ox, oy, sc move it. x, y = middle of the magnet */
function booth(s, o) {
  var G = s.add(''), E = G.el, me = {}, heap = [[424, 0], [470, 1], [516, 2], [562, 3], [608, 4], [446, 3], [494, 4], [540, 0], [586, 1]]; if (o.extra) heap = [[440, 3], [614, 2], [594, 4]]; if (o.clear) heap = [[424, 0], [470, 1], [516, 2], [446, 3], [494, 4], [540, 0]]; G.set({ x: o.ox || 0, y: o.oy || 0, sc: o.sc || 1 });
  child(s, E, K.rect(306, 136, 338, 340, { f: '#2b4272', w: 0 }) + K.shadeR(306, 136, 338, 90, 2) + K.rect(312, 156, 326, 12, { f: P.metal, w: 4 }) + heap.map(function (h, i) { return K.g(duck(DUCKS[h[1]]), { x: h[0], y: o.extra ? [428, 430, 470][i] : i < (o.clear ? 3 : 5) ? 430 : 470, sc: [i % 2 ? -.84 : .84, .84] }); }).join('') + (o.extra ? K.g(PRIZE[0](), { x: 428, y: 442, sc: .6, rot: -14 }) + K.g(PRIZE[3](), { x: 486, y: 446, sc: .64 }) : '') + K.rect(312, 392, 84, 84, { f: P.ink }) + K.path('M312,392L322,404L386,404L396,392', { f: P.metal2, w: 4 }));
  var cab = child(s, E), mag = me.mag = child(s, E), br = child(s, mag.el, K.path('M0,-96L0,-82M-44,4L-44,-82L44,-82L44,4', { w: 9 }) + K.circ(-38, 0, 8, { f: P.metal, w: 4 }) + K.circ(38, 0, 8, { f: P.metal, w: 4 })), bar = me.bar = child(s, mag.el, o.em ? K.g(emag({ t: 200, core: 1 }), { y: -84, sc: .84 }) : barMagnet()); if (o.em) br.hide();
  var hang = me.hang = child(s, E, duck(DUCKS[o.duck || 0])), stuck = true;
  child(s, E, K.rect(306, 136, 338, 340, { f: '#dff0ee', o: .1, w: 0 }) + K.path('M560,236L626,170M576,262L626,212M322,372L352,342', { s: '#fff', w: 6, o: .45 }) + K.rect(306, 136, 338, 340, { w: 9 }) + K.rect(296, 76, 358, 60, { f: P.accent, pr: 1, r: 6 }) + K.text('WIN A STEEL DUCK!', 475, 116, { size: 27, font: 'sign', f: P.white, cls: o.sc ? 'deco' : '' }) + K.rect(296, 476, 358, 130, { f: P.accent, pr: 1, r: 4 }) + K.shadeR(560, 480, 90, 122, 2) + K.rect(470, 504, 140, 72, { f: P.accent2, w: 5, r: 8 }) + K.text('DROP', 540, 552, { size: 34, f: P.ink, cls: 'deco' }) + K.rect(314, 500, 84, 92, { f: P.ink }) + K.path('M320,606L320,624M630,606L630,624', { w: 14 }));
  var flap = child(s, E), out = child(s, E); flap.html(K.rect(318, 504, 76, 84, { f: P.metal2, w: 4 }) + K.text('PRIZES', 356, 552, { size: 17, cls: 'deco' })); flap.pivot(356, 504);
  function put(x, y) { me.x = x; me.y = y; mag.set({ x: x, y: y }); cab.html(K.rect(x - 26, 148, 52, 26, { f: P.accent2, w: 4, r: 4 }) + K.line(x, 172, x, y - 88, { w: 6 }) + (o.em ? wire([[x + 14, 190], [x + 52, 190], [x + 52, 186], [640, 186]]) + wire([[x + 14, 204], [640, 204]], '#3a8fc4') : '')); if (stuck) hang.set({ x: x, y: y + 60 + 57 }); } me.put = put; put(o.x, o.y);
  var go = 0; me.to = function (x, y, ms) { var a = me.x, b = me.y, id = ++go; return s.tween(ms || 500, function (k) { if (id === go) put(K.lerp(a, x, k), K.lerp(b, y, k)); }); };
  me.fall = function (x, y, ms) { stuck = false; if (y > 480) out.el.appendChild(hang.el); return hang.to({ x: x, y: y }, ms, 'in'); };
  me.flap = function (v) { flap.to({ sy: v ? .2 : 1 }, 200); }; me.off = function () { stuck = false; }; return me;
}
/* ---- workshop pieces ---- */
function coilWraps(x, y, w, n, h, c) { var s = ''; for (var i = 0; i < n; i++) { var yy = y + h * (i + .5) / n; s += K.line(x - w / 2, yy + 3, x + w / 2, yy - 3, { w: h / n + 3.5 }) + K.line(x - w / 2, yy + 3, x + w / 2, yy - 3, { s: c || P.red, w: h / n - 2.2 }); } return s; }
function bolt(x, y, h, w) { w = w || 26; return K.rect(x - w * .95, y, w * 1.9, 18, { f: IRON, w: 5, r: 3 }) + K.line(x - w * .3, y + 1, x - w * .3, y + 17, { w: 3 }) + K.rect(x - w / 2, y + 18, w, h - 18, { f: IRON, w: 5, r: 2 }) + [0, 1, 2].map(function (i) { return K.line(x - w / 2 + 2, y + h - 6 - i * 7, x + w / 2 - 2, y + h - 9 - i * 7, { w: 2.5 }); }).join(''); }
/* battery, press switch, coil round a bolt: one loop */
function rig4() { return K.rect(430, 456, 90, 14, { f: P.metal, pr: 1, r: 3 }) + K.rect(462, 168, 12, 290, { f: P.metal, pr: 1 }) + K.rect(456, 188, 84, 14, { f: P.metal, w: 4 }) + wire([[574, 236], [955, 236], [955, 440], [918, 440]]) + wire([[782, 440], [738, 440]]) + wire([[662, 440], [640, 440], [640, 362], [574, 362]]) + bolt(560, 186, 214) + coilWraps(560, 230, 46, 13, 138) + K.rect(534, 182, 52, 22, { f: P.metal, w: 4 }) + K.g(battery(140, 54), { x: 850, y: 440 }) + K.tag('iron bolt', 372, 130, { size: 28 }) + K.path('M440,136C500,140 560,150 560,180', { w: 4 }); }
function pressKey(on) { return K.rect(654, 450, 92, 20, { f: P.wood, w: 5, r: 3 }) + K.circ(664, 440, 7, { f: P.metal, w: 4 }) + K.circ(736, 440, 7, { f: P.metal, w: 4 }) + (on ? K.path('M664,440L736,440', { w: 9 }) + K.path('M664,440L736,440', { s: P.hi, w: 3 }) + K.rect(684, 422, 32, 14, { f: P.accent, r: 6 }) : K.path('M664,440L728,414', { w: 9 }) + K.g(K.rect(-16, -18, 32, 14, { f: P.accent, r: 6 }), { x: 700, y: 424, rot: -22 })); }
function clip() { return K.path('M-3,-8L-3,6A4,4 0 0,0 5,6L5,-9A6,6 0 0,0 -7,-9L-7,8', { s: P.ink, w: 5.5 }) + K.path('M-3,-8L-3,6A4,4 0 0,0 5,6L5,-9A6,6 0 0,0 -7,-9L-7,8', { s: '#e3e7ef', w: 2.2 }); }
var ROWS = [['P', '50', 'iron', '1 A', 'small', '5'], ['Q', '100', 'iron', '1 A', 'small', '11'], ['R', '100', 'iron', '2 A', 'small', '21'], ['S', '100', 'empty', '2 A', 'small', '0'], ['T', '100', 'iron', '2 A', 'large', '21']], TY0 = 168;
function coilTable() { var s = K.grid(292, 76, [['Coil', 84], ['Turns\nof wire', 118], ['Core (what\nis inside)', 158], ['Current', 118], ['Battery', 114], ['Clips\nlifted', 104]], ROWS, { rh: 44, hh: 92, size: 28, hs: 27 }); return s; }
/* one coil from the table, with exactly the right number of clips */
function coilSmall(r, x, y) { var n = +r[5], t = +r[1], s = K.line(x, y, x, y + 14, { w: 7 }), i, k = 0, row = 0; if (r[2] === 'iron') s += bolt(x, y + 12, 98, 17); else s += K.rect(x - 12, y + 30, 24, 62, { f: CARD, w: 4 }) + K.ell(x, y + 92, 12, 5, { f: P.ink, w: 3 }); s += coilWraps(x, y + 33, 34, t / 10, t === 50 ? 28 : 56); while (k < n) { var m = Math.min(n - k, n > 11 ? 7 : n > 5 ? 6 : 5); for (i = 0; i < m; i++) s += K.g(clip(), { x: x + (i - (m - 1) / 2) * 14, y: y + 122 + row * 24, rot: (i - (m - 1) / 2) * -3 }); k += m; row++; } return s + K.g(K.circ(0, 0, 19, { f: P.ink, w: 0 }) + K.text(r[0], 0, 10, { size: 28, f: P.hi }), { x: x - 40, y: y + 30 }); }
/* things seen from above */
function coilTop(w, h, frontOnly) { var s = '', n = Math.round(w / 9), i; if (!frontOnly) s += K.ell(w / 2, 0, h * .2, h / 2, { f: P.ink, w: 5 }); s += frontOnly ? '' : K.rect(-w / 2, -h / 2, w, h, { f: COPPER, w: 5 }); for (i = 0; i < n; i++) { var x = -w / 2 + w * (i + .5) / n; s += K.path('M' + (x - 1.5) + ',' + -h / 2 + 'Q' + (x + 4) + ',0 ' + (x + 1.5) + ',' + h / 2, { w: w / n + 1.5, cap: 'butt' }) + K.path('M' + (x - 1.5) + ',' + -h / 2 + 'Q' + (x + 4) + ',0 ' + (x + 1.5) + ',' + h / 2, { s: COPPER, w: w / n - 2.4, cap: 'butt' }); } return s + (frontOnly ? '' : K.ell(w / 2 + 1, 0, h * .2, h / 2, { f: P.ink, s: COPPER, w: 5 }) + K.ell(w / 2 + 1, 0, h * .2 + 3, h / 2 + 3, { w: 3 })); }
function boltLying() { return K.rect(-104, -17, 20, 34, { f: IRON, w: 4, r: 3 }) + K.rect(-84, -9, 172, 18, { f: IRON, w: 4, r: 2 }); }
function compassFace(r) { var s = K.circ(0, 0, r, { f: P.accent2, pr: 1 }) + K.circ(0, 0, r * .84, { f: P.white, w: 4 }); for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; s += K.line(Math.sin(a) * r * .8, -Math.cos(a) * r * .8, Math.sin(a) * r * (i % 3 ? .72 : .64), -Math.cos(a) * r * (i % 3 ? .72 : .64), { w: 3 }); } return s; }
function needle(r) { var q = r * .2; return K.path('M' + -q + ',0L0,' + -r + 'L' + q + ',0Z', { f: P.red, w: 3.5 }) + K.path('M' + -q + ',0L0,' + r + 'L' + q + ',0Z', { f: P.white, w: 3.5 }) + K.circ(0, 0, q * .5, { f: P.ink, w: 0 }); }
function pressTop(on) { return K.rect(-44, -24, 88, 48, { f: P.wood, w: 5, r: 5 }) + K.circ(-32, 0, 7, { f: P.metal, w: 4 }) + K.circ(32, 0, 7, { f: P.metal, w: 4 }) + K.g(K.rect(-34, -6, 68, 12, { f: on ? P.hi : P.metal, w: 4, r: 4 }) + K.circ(6, 0, 13, { f: P.accent, w: 4 }), on ? {} : { x: 0, y: -4, rot: -32 }); }
/* ---- the crane ---- */
/* the magnet that the pupil builds. 0,0 = top of it, 165 long. Coil not to scale */
function emag(o) { var s = '', len = o.t === 50 ? 62 : 124, lay = o.t === 400 ? 4 : o.t === 200 ? 2 : 1, i; if (o.core === 1) s += bolt(0, 0, 165, 32); else if (o.core === 2) s += K.rect(-17, 0, 34, 82, { f: '#3a8fc4' }) + K.rect(-17, 82, 34, 83, { f: P.red }) + K.text('N', 0, 160, { size: 27, f: P.white }); else s += K.rect(-17, 10, 34, 138, { f: P.paper, w: 4 }) + K.ell(0, 148, 17, 6, { f: P.ink, w: 4 }); if (o.t) for (i = lay; i > 0; i--) s += coilWraps(0, 20 + (124 - len) + (lay - i) * 3, 38 + i * 15, Math.round((len - (lay - i) * 6) / 9), len - (lay - i) * 6, i % 2 ? P.red : '#c2361f'); return s; }
function craneBg() { return L.fair({ time: 'night', wx: 120, t1: 1190, t2: 470, moon: false, bulbs: false }); }
function crane(s, o) {
  var me = { x: 720, y: 200 }, DX2 = [[652, 1], [720, 0], [788, 3], [850, 2]], DS = []; s.add(K.rect(622, 560, 372, 74, { f: P.accent, pr: 1 }) + K.shadeR(880, 563, 110, 68, 2) + K.rect(906, 566, 84, 62, { f: P.ink }) + K.path('M906,520L900,560L996,560L990,520Z', { f: P.metal2, pr: 1 }) + K.ell(948, 520, 42, 10, { f: P.ink }) + K.path('M630,560L630,84M986,520L986,84', { w: 20 }) + K.path('M630,560L630,84M986,520L986,84', { s: P.accent2, w: 11 }) + K.rect(596, 76, 396, 18, { f: P.accent2, pr: 1, r: 4 }) + K.path('M636,110l22,-16M980,110l-22,-16', { w: 6 }));
  var cab = s.add(''), mg = me.mag = s.add(''), holding = null, st = null, won = null;
  DX2.forEach(function (d, i) { var n = s.add(duck(o.silver && i === 1 ? SILVER : DUCKS[d[1]]), i === 1 ? 'act' : 'mid'); n.h = d[0]; n.set({ x: d[0], y: 560 }); DS.push(n); });
  function draw() { var x = me.x, y = me.y, ly = y + (st && st.t === 50 ? 88 : 26), one = st && st.t && st.t < 200; cab.html((st && st.t ? wire([[572, 130], [606, 130], [606, 108], [x + 20, 108], [x + 20, ly]]) + wire([[572, 300], [614, 300], [614, 124]].concat(one ? [[x - 42, 124], [x - 42, y + 140], [x - 20, y + 140]] : [[x - 20, 124], [x - 20, ly]]), '#3a8fc4') : '') + K.rect(x - 30, 90, 60, 24, { f: P.accent, w: 4, r: 4 }) + K.line(x, 114, x, y, { w: 7 })); mg.set({ x: x, y: y }); if (holding) holding.set({ x: x, y: y + 165 + 57, rot: 0 }); }
  me.magnet = function (q) { st = q; mg.html(q.t != null || q.core != null ? emag({ t: q.t, core: q.core == null ? 0 : q.core }) : K.path('M0,0C0,14 -16,10 -16,24A16,16 0 0,0 16,24', { w: 9 })); draw(); };
  var go = 0; me.held = function () { return !!holding; };
  me.move = function (x, y, ms) { var a = me.x, b = me.y, id = ++go; return s.tween(ms, function (k) { if (id !== go) return; me.x = K.lerp(a, x, k); me.y = K.lerp(b, y, k); draw(); }); };
  me.grab = function (i) { var d = i == null ? DS[1] : DS[3]; if (i != null) { d = DS[3]; } d.front(); return d.to({ x: me.x, y: me.y + 222, rot: 0 }, 140, 'in').then(function () { holding = d; s.sfx.clank(); }); };
  me.drop0 = function () { if (!holding) return; var d = holding; holding = null; d.to({ x: d.h, y: 560 }, 160, 'in'); };
  me.fall = function () { var d = holding; holding = null; return d.to({ y: 540, sc: .9 }, 420, 'in').then(function () { d.hide(); s.sfx.drop(); return s.wait(200); }).then(function () { var n = won = s.add(duck(DUCKS[0]), 'fg'); n.set({ x: 948, y: 560 }); return n.to({ x: 940, y: 628 }, 260, 'bounce'); }); };
  me.take = function () { DS[1].hide(); }; me.gone = function () { holding = null; DS[1].hide(); if (!won) { won = s.add(duck(DUCKS[0]), 'fg'); won.set({ x: 940, y: 628 }); } };
  me.tip = function (k, ms) { s.sfx.click(); var d = DS[1], a = 6 + 18 * k; return s.tween(ms, function (e, q) { d.set({ rot: -a * Math.abs(Math.sin(q * 9.425)), y: 560 - a * .4 * Math.abs(Math.sin(q * 9.425)) }); }, 'lin').then(function () { d.set({ rot: 0, y: 560 }); }); };
  me.reset = function () { holding = null; go++; DS.forEach(function (d) { d.show(); d.set({ x: d.h, y: 560, rot: 0 }); }); me.x = 720; me.y = 200; draw(); };
  me.magnet({}); return me;
}
/* battery, switch, ammeter and heat light: the other half of the crane's loop */
function control(s) { s.add(K.rect(288, 72, 284, 362, { f: CARD, pr: 1, r: 8 })); var n = s.add(''), st = { big: null, cur: 0, on: false, heat: false }, me = {}; me.set = function (o) { Object.assign(st, o); var w = st.big == null ? 120 : st.big ? 176 : 112, h = st.big ? 78 : 46;
    n.html(wire([[404 - w / 2, 300], [306, 300], [306, 130], [572, 130]]) + wire([[404 + w / 2, 300], [512, 300]], '#3a8fc4') + wire([[556, 300], [574, 300]], '#3a8fc4') + (st.on && st.cur ? head(306, 214, -90) + head(524, 130, 0) : '') + K.g(K.circ(0, 0, 8, { f: P.metal, w: 4 }) + K.circ(44, 0, 8, { f: P.metal, w: 4 }) + K.g(K.line(0, 0, 44, 0, { w: 13 }) + K.line(3, 0, 40, 0, { s: P.hi, w: 5 }), { rot: st.on ? 0 : -38 }), { x: 512, y: 300 }) + '<g class="am" transform="translate(420,128) scale(1.42)">' + dial(st.on ? st.cur : 0, 3, { int: 1 }) + '</g>' +
      (st.big == null ? K.rect(344, 274, 120, 52, { f: CARD, w: 4, dash: '10 8', r: 6 }) + K.text('battery', 404, 309, { size: 27 }) : K.g(K.rect(-w / 2, -h / 2, w, h, { f: P.accent2, r: 6 }) + K.rect(-w / 2, -h / 2, 34, h, { f: P.accent, r: 6 }) + K.rect(w / 2 - 34, -h / 2, 34, h, { f: P.ink, r: 6 }) + K.text('+', -w / 2 + 17, 12, { size: 36, f: P.white }) + K.text('\u2212', w / 2 - 17, 12, { size: 36, f: P.white }), { x: 404, y: 300 })) +
      (st.heat ? K.g([0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i / 8 * 6.283; return K.line(Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * 41, Math.sin(a) * 41, { s: P.red, w: 6 }); }).join(''), { x: 342, y: 386 }) : '') + K.circ(342, 386, 22, { f: st.heat ? P.red : '#6b5560' }) + K.path('M332,378q5,-7 12,-7', { s: '#fff', w: 4, o: .7 }) + K.text('TOO HOT', 466, 397, { size: 31, f: st.heat ? P.red : P.ink, o: st.heat ? 1 : .6 })); };
  me.pulse = function () { return s.tween(500, function (k) { var e = n.q('.am'); if (e) e.setAttribute('transform', 'translate(420,128) scale(' + (1.42 + Math.abs(Math.sin(k * 6.28)) * .14).toFixed(3) + ')'); }, 'lin'); }; me.set({}); return me; }
/* people seen from behind */
function backs(n, x0, up) { var s = '', c = ['#3a2418', '#1d1512', '#a9522a', '#d8d2c8', '#f0c27a'], t = [P.blue, P.green, P.violet, P.rose, P.accent2]; for (var i = 0; i < n; i++) { var x = x0 + i * 74, y = 684 + (i % 2) * 12; s += (up ? K.path('M' + (x - 22) + ',' + (y + 20) + 'L' + (x - 34) + ',' + (y - 52) + 'M' + (x + 22) + ',' + (y + 20) + 'L' + (x + 34) + ',' + (y - 52), { w: 20 }) + K.path('M' + (x - 22) + ',' + (y + 20) + 'L' + (x - 34) + ',' + (y - 44) + 'M' + (x + 22) + ',' + (y + 20) + 'L' + (x + 34) + ',' + (y - 44), { s: t[i % 5], w: 12 }) + K.circ(x - 34, y - 54, 9, { f: K.SKIN[K.folk(154 + i)[0]], w: 4 }) + K.circ(x + 34, y - 54, 9, { f: K.SKIN[K.folk(154 + i)[0]], w: 4 }) : '') + K.path('M' + (x - 32) + ',' + (y + 60) + 'C' + (x - 32) + ',' + y + ' ' + (x + 32) + ',' + y + ' ' + (x + 32) + ',' + (y + 60) + 'Z', { f: t[i % 5], w: 5 }) + K.circ(x, y - 14, 25, { f: K.folk(154 + i)[1], w: 5 }); } return s; }
/* ---- the Star Tent ---- */
function domeBg() { var s = L.fair({ time: 'night', wx: 60, tents: false, bulbs: false, moon: false }) + K.path('M150,566C150,150 420,-70 700,-70C980,-70 1250,150 1250,566Z', { f: P.white, pr: 1 }) + K.path('M700,-70C560,40 500,300 496,566M700,-70C860,40 900,300 904,566M560,-46C330,90 300,360 296,566M850,-46C1080,90 1110,360 1110,566', { w: 3, o: .28 }) + K.shade('M700,-70C980,-70 1250,150 1250,566L1110,566C1110,300 980,20 700,-70Z', 1); return s + [[250, 330, 12], [1060, 200, 14], [1130, 420, 11], [330, 130, 10]].map(function (q) { return star(q[0], q[1], q[2]); }).join('') + K.rect(-40, 560, 1360, 200, { f: '#2f5a50', w: 5 }); }
function star(x, y, r) { var d = ''; for (var i = 0; i < 10; i++) { var a = i / 10 * 6.283 - 1.571, q = i % 2 ? r * .9 : r * 2; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ',' + (y + Math.sin(a) * q).toFixed(1); } return K.path(d + 'Z', { f: P.accent2, w: 4 }); }
/* an open fire door, held by an electromagnet on the wall. The loop: battery, electromagnet, switch in the alarm box */
function fireDoor(s, x, y, sc) {
  var G = s.add(''), E = G.el, small = sc !== 1, me = {}, c = 1, on = true, pt = null; G.set({ x: x, y: y, sc: sc });
  child(s, E, '<clipPath id="dw' + (small ? 2 : 1) + '"><rect x="372" y="170" width="180" height="394"/></clipPath>' + K.rect(360, 158, 204, 406, { f: P.metal, pr: 1 }) + '<g clip-path="url(#dw' + (small ? 2 : 1) + ')">' + K.rect(372, 170, 180, 394, { f: '#15203d', w: 0 }) + K.g(K.stars(60, 4, 560), { x: 120, y: 60 }) + K.rect(372, 510, 180, 60, { f: '#2a3a63', w: 5 }) + '</g>' + K.rect(372, 170, 180, 394, { w: 5 }));
  var w1 = child(s, E, wire([[776, 250], [776, 140], [955, 140], [955, 214]]) + wire([[955, 290], [955, 400], [934, 400]]) + wire([[786, 400], [776, 400], [776, 300]]) + K.g(battery(148, 54, '12 V', small ? 'deco' : ''), { x: 860, y: 400 })), ar = child(s, E, head(776, 374, -90) + head(860, 140, 0) + head(955, 360, 90));
  child(s, E, K.rect(820, 178, 166, 142, { f: P.red, pr: 1, r: 8 }) + K.rect(930, 192, 48, 114, { f: P.white, w: 4, r: 4 }) + K.text('FIRE\nALARM', 876, 228, { size: 25, font: 'sign', f: P.white, lh: 32, cls: small ? 'deco' : '' }) + K.circ(876, 289, 15, { f: P.accent2 }) + K.circ(876, 289, 4, { f: P.ink, w: 0 })); var sw = child(s, E);
  child(s, E, K.rect(800, 244, 16, 62, { f: P.metal, w: 4 }) + K.rect(744, 262, 58, 26, { f: IRON, w: 5 }) + [0, 1, 2, 3, 4].map(function (i) { return K.line(759 + i * 9, 250, 756 + i * 9, 300, { w: 11 }) + K.line(759 + i * 9, 250, 756 + i * 9, 300, { s: P.red, w: 5 }); }).join(''));
  var sp = child(s, E), door = child(s, E);
  function draw() { var bx = 552 + 84 * c, ax = 396, n = 12, d = 'M' + ax + ',146', i; for (i = 0; i <= n; i++) d += 'L' + (ax + 12 + (bx - ax - 24) * i / n).toFixed(1) + ',' + (146 + (i === 0 || i === n ? 0 : i % 2 ? -11 : 11)); d += 'L' + bx + ',146'; sp.html(K.path(d, { w: 9 }) + K.path(d, { s: P.metal, w: 4 }) + K.circ(ax, 146, 8, { f: P.metal, w: 4 }) + K.path('M' + bx + ',146L' + bx + ',190', { w: 8 }) + K.circ(bx, 146, 7, { f: P.metal, w: 4 }));
    var ex = 552 + 180 * c, sk = (1 - Math.abs(c)) * 26, q = function (u) { return 552 + 180 * u * c; }, k = function (u) { return sk * u; }; door.html(K.poly([[552, 172], [ex, 172 - sk], [ex, 560 + sk], [552, 560]], { f: P.green }) + K.poly([[q(.14), 206 - k(.14)], [q(.86), 206 - k(.86)], [q(.86), 340 + k(.1)], [q(.14), 340]], { w: 4 }) + K.poly([[q(.14), 372], [q(.86), 372 + k(.3)], [q(.86), 528 + k(.86)], [q(.14), 528 + k(.14)]], { w: 4 }) + K.line(q(.72), 356, q(.9), 356, { w: 9 }) + (c > 0 ? K.rect(ex - 10 * c, 252 - sk, 20 * c + 3, 46, { f: IRON, w: 4 }) : K.rect(ex - 3, 252 - sk, 6, 46, { f: IRON, w: 3 })) + K.path('M552,200l0,24M552,500l0,24', { w: 12 })); }
  function swt(v) { on = v; sw.html(K.circ(955, 214, 6, { f: P.metal, w: 3 }) + K.circ(955, 288, 6, { f: P.metal, w: 3 }) + K.g(K.line(0, 0, 0, -74, { w: 11 }) + K.line(0, -3, 0, -70, { s: P.accent2, w: 4 }), { x: 955, y: 288, rot: v ? 0 : -24 })); if (v) ar.show(); else ar.hide(); }
  me.alarm = function () { c = 1; draw(); swt(true); if (pt) pt.hide(); return s.wait(300).then(function () { swt(false); s.sfx.click(); return s.wait(260); }).then(function () { s.sfx.whoosh(); return s.tween(900, function (k) { c = Math.cos(k * Math.PI); draw(); }, 'in'); }).then(function () { s.sfx.thud(); c = -1; draw(); return s.wait(200); }); };
  draw(); swt(true); if (!small) { child(s, E, K.tag('spring', 470, 106, { size: 27 }) + K.line(700, 318, 752, 292, { w: 4 }) + K.tag('electromagnet', 662, 334, { size: 27 })); pt = child(s, E, K.tag('steel plate', 656, 224, { size: 27 })); } return me;
}
/* ---- the last picture ---- */
function finaleBg() { return L.fair({ time: 'night', wheel: false, t1: 1250, t2: 60, moon: false, bulbs: false }) + K.path('M712,566C712,330 850,210 1010,210C1170,210 1300,330 1300,566Z', { f: P.white, pr: 1 }) + K.path('M1010,210C900,260 870,420 866,566M1010,210C1120,260 1150,420 1154,566', { w: 3, o: .28 }) + K.bulbs(-30, 40, 1320, 40, 26, 26); }
function farCrane(s) { var c = '#5b76ab', g = s.add(K.g(K.path('M646,400L654,128L676,128L684,400Z', { f: c, w: 4 }) + K.path('M650,330L681,290M681,330L650,290M652,250L679,210M679,250L652,210', { w: 3 }) + K.path('M590,128L806,128L800,144L596,144Z', { f: c, w: 4 }) + K.path('M665,92L600,128M665,92L796,128M665,92L665,128', { w: 4 }) + K.rect(590, 140, 30, 24, { f: c, w: 4 }) + K.line(780, 144, 780, 184, { w: 4 }) + K.rect(752, 184, 56, 14, { f: P.metal2, w: 4, r: 4 }) + K.path('M690,420C730,372 810,366 870,420Z', { f: '#3d5688', w: 4 }), { x: 1330, sc: [-1, 1] })), k = s.add(K.g(K.path('M-44,16L-46,0L-26,-4L-14,-18L16,-18L28,-4L46,0L44,16Z', { f: '#b3653c', w: 4 }) + K.path('M-14,-4L-8,-13L2,-13L2,-4ZM8,-13L14,-13L20,-4L8,-4Z', { f: '#22375f', w: 2.5 }) + K.circ(-26, 16, 8, { f: P.ink, w: 3 }) + K.circ(26, 16, 8, { f: P.ink, w: 3 }), {})); k.set({ x: 550, y: 218 }); return { drop: function () { return k.to({ y: 362, rot: 9 }, 620, 'in').then(function () { s.sfx.clank(); s.puff(550, 372, '#5b76ab', 6); return k.to({ rot: 3 }, 120); }); } }; }
function cabinet(open) { return K.rect(624, 452, 96, 176, { f: P.wood, pr: 1, r: 4 }) + K.shadeR(690, 455, 28, 170, 2) + (open ? K.path('M632,520L712,520L712,552L632,552Z', { f: P.ink, w: 4 }) + K.rect(622, 540, 100, 78, { f: P.wood, w: 5, r: 3 }) : K.rect(632, 532, 80, 84, { w: 4 })) + K.rect(604, 548, 136, 66, { f: P.paper, w: 4 }) + K.text('NOT FOR\nCRANES', 672, 576, { size: 27, lh: 29 }) + K.circ(672, 496, 6, { f: P.accent2, w: 4 }); }
})();
