/* C3: Three clear barrels, and a night on the Stack */
(function () {
var K = window.K, P = K.P, L = K.place;
var WATER = '#a9dbe4', DYE = '#2f7fc4';

/* =============== CHAPTER 1: Three clear barrels =============== */
SL.scenes('C3', { 1: { beats: [

/* 1. the foot of the cliff */
function (s) {
  s.bg('foot', cliffFoot()); s.add(liftCar(830, 470, .78)); s.add(boiler(945, 474, .82, 0));
  var door = s.add(cellarDoor(690, 472, false));
  var b1 = band(s, 1, 112, 604, 'trumpet'), b2 = band(s, 2, 226, 600, 'tuba'), b3 = band(s, 3, 334, 604, 'drum');
  s.add(trolley(566, 668, .86), 'fg'); var g = gran(s, { x: 440, y: 690, sc: .84, mood: 'happy' });
  var w = s.actor('Wren', { x: 668, y: 690, sc: .86, dir: -1, mood: 'worried', layer: 'fg' }), t = s.actor('Mr Tarn', { x: 826, y: 690, sc: .8, dir: -1, layer: 'fg', pose: 'hips' });
  var drips = s.tick(function () { if (Math.random() < .03) drop(s, 420 + Math.random() * 560, 176, 470, { sc: .5 }); });
  return { alt: 'The foot of a cliff after a storm. A small steam lift stands still beside a long zigzag of stone steps. A brass band, a big cake and Gran, in her wheelchair, are waiting. Lanterns shine at the top.',
    enter: function () { s.sfx.wind(); },
    say: function (j) { if (j === 0) { w.turn(1); w.pose('pointup'); w.look(760, 120); g.look(500, 120); g.wheel(18); } else { w.pose('rest'); w.turn(-1); t.turn(1); t.pose('point'); t.look(945, 400); w.turn(1); w.look(940, 420); } },
    do: function (done) { t.pose('rest'); t.turn(-1); w.turn(1); w.mood('calm'); g.look(690, 420); s.tap({ x: 638, y: 352, w: 104, h: 118 }, 'The cellar door', function () { door.html(cellarDoor(690, 472, true)); s.sfx.clank(); w.mood('happy'); w.hop(2).then(function () { return s.wait(700); }).then(done); }); } };
},

/* 2. three barrels, three clear jars */
function (s) {
  s.bg('cellar', cellar({ lamp: 1 })); s.add(stand(372, 402, 536)); var X = { P: 470, Q: 640, R: 810 }, KS = ['P', 'Q', 'R'];
  KS.forEach(function (k) { s.add(barrel(k, X[k], 404, 1.3)); }); s.add(plank(372, 492, 536));
  var ray = s.add(rays(640, 130)); ray.hide();
  var js = KS.map(function (k) { var n = s.add(waterJar(.92), 'fg'); n.set({ x: X[k], y: 492 }); return n; });
  var t = s.actor('Mr Tarn', { x: 344, y: 690, sc: .84, layer: 'fg', pose: 'hips' }), w = s.actor('Wren', { x: 944, y: 690, sc: .86, dir: -1, layer: 'fg', pose: 'rest' });
  return { alt: 'The cellar. Three barrels are marked P, Q and R in chalk. A glass jar of water stands in front of each one. All three jars look clear.',
    say: function (j) { if (j === 0) { t.pose('point'); t.look(700, 300); } else { t.pose('think'); w.mood('happy'); w.pose('point'); w.hop(1); } },
    do: function (done) {
      t.pose('rest'); w.pose('rest'); var seen = {}, n = 0, busy = false, all = false;
      var spark = s.add(js.map(function (q, i) { return '<g class="sp">' + ring(X[KS[i]], 438) + '</g>'; }).join(''), 'ui'); spark.el.style.pointerEvents = 'none';
      function lift(i) { if (busy || seen[i]) return true; busy = true; var j = js[i]; j.lock = true; spark.qa('.sp')[i].style.display = 'none'; j.front(); w.look(640, 200); t.look(640, 200);
        j.to({ x: 640, y: 262, rot: 0 }, 420, 'out').then(function () { ray.show(160); s.sfx.ok(); j.to({ rot: 9 }, 260).then(function () { return j.to({ rot: -9 }, 420); }).then(function () { return j.to({ rot: 0 }, 240); }).then(function () { ray.hide(150); return j.to({ x: X[KS[i]], y: 492 }, 380); }).then(function () { s.sfx.drop(); seen[i] = 1; busy = false; if (++n === 3) s.wait(500).then(done); else if (all) lift(seen[1] ? 2 : 1); }); }); return true; }
      js.forEach(function (j, i) { s.drag(j, { label: 'Jar ' + KS[i], home: true, hit: { x: -48, y: -108, w: 96, h: 112 }, x0: 320, x1: 960, y0: 200, y1: 492, move: function (x, y) { if (y < 330 && Math.abs(x - 640) < 160) lift(i); }, drop: function () { return lift(i); } }); });
      s.auto(function () { all = true; lift(0); }); } };
},

/* 3. salt in the dish */
function (s) {
  s.bg('cellar2', cellar({ lamp: 0 }) + sideBarrels()); s.add(L.bench(296, 450, 700)); var HP = s.add(hotplate(820, 450, 0));
  s.add(saltBag(954, 450, .74)); var D = dishNode(s, 600, 394, .9), TH = null;
  s.add(K.crate(402, 694, 1.24), 'fg'); var w = s.actor('Wren', { x: 940, y: 690, sc: .86, dir: -1, goggles: true, layer: 'fg', pose: 'hips' }), t = s.actor('Mr Tarn', { x: 402, y: 591, sc: .84, goggles: true, layer: 'fg' });
  var b = s.actor('Bosun', { x: 885, y: 236, dir: -1, sc: .95, layer: 'fg' }); s.add(perch(885, 238));
  t.hold(spoon(), { x: 0, y: 0, rot: -38, sc: .85, hand: 'f' }); var stop, grains = s.add('', 'fx'), moved = false;
  function grainsAt(k) { var r = K.rnd(5), q = ''; for (var i = 0; i < 34; i++) { var x0 = -44 + (r() - .5) * 30, a = r() * 6.28, d = Math.sqrt(r()), x1 = Math.cos(a) * d * 84, y1 = 14 + Math.sin(a) * d * 14, f = K.clamp(k * 1.6 - i * .018, 0, 1); var gone = K.clamp((k - .62) * 3 - r() * .12, 0, 1); if (gone < 1) q += K.rect(K.lerp(x0, x1, f) - 4, K.lerp(-22, y1, f * f) - 4, 8 * (1 - gone), 8 * (1 - gone), { f: '#fff', w: 2, s: '#7f9ba0' }); } return K.g(q, { x: 600, y: 394, sc: .9 }); }
  function toPlate() { return D.to({ x: 220, y: -44 }, 300).then(function () { s.sfx.click(); HP.html(hotplate(820, 450, 1)); }); }
  function dry(ms) { s.sfx.fizz(); var v = vapour(s, 820, 330, 110); return s.tween(ms, function (k) { D.lev(1 - k, K.clamp(k * 1.6 - .6, 0, 1)); }, 'lin').then(function () { v(); HP.html(hotplate(820, 450, 0)); }); }
  return { alt: 'Mr Tarn and Wren wear goggles. Mr Tarn stirs a spoonful of salt into a dish of clear water. Now the water is clear again. A small hotplate waits beside the dish.',
    enter: function () { t.at(494, 378, 'f', 10); s.tween(2300, function (k) { grains.html(grainsAt(k)); if (k > .3) t.hand.f = t.goal.f = [.9 + Math.sin(k * 44) * .12, -.5 + Math.cos(k * 44) * .03]; }, 'lin').then(function () { grains.html(''); }); s.wait(200).then(function () { s.sfx.pour(); }); },
    say: function (j) { if (j === 0) { w.look(608, 380); } else { grains.html(''); t.hold(''); t.pose('hips'); b.look(608, 400); b.hop(3); b.pose('flap'); s.wait(700).then(function () { b.pose('rest'); }); w.mood('shock'); } },
    task: function () { grains.html(''); w.mood('think'); w.pose('think'); t.look(790, 400); },
    choose: function (i, o, shown) {
      if (TH) { TH.del(); TH = null; } HP.html(hotplate(820, 450, 0)); if (shown) { D.set({ x: 220, y: -44 }); D.lev(0, 1); return; }
      D.set({ x: 0, y: 0 }); D.lev(1, 0);
      if (i) { TH = thought(s, 608, 210, i === 1 ? K.g(dish(0, 0), { y: -18, sc: .62 }) : K.g(dish(.25, 0, '#fff3d6'), { y: -18, sc: .62 })); return s.wait(700).then(toPlate).then(function () { return dry(800); }).then(function () { b.hop(1); if (TH) { TH.hide(200); } }); }
      return toPlate().then(function () { return dry(1100); }); },
    right: function () { w.mood('happy'); w.pose('up'); w.hop(2); t.pose('point'); b.mood('sad'); } };
},

/* 4. the model */
function (s) {
  s.bg('cellar2', cellar({ lamp: 0 }) + sideBarrels()); s.add(L.bench(296, 450, 700)); var hp = s.add(hotplate(400, 450, 0)), D = dishNode(s, 392, 356, .8); D.lev(0, 1);
  var M = s.add(model(s, 634, 262, 146)), t = s.actor('Mr Tarn', { x: 930, y: 690, sc: .84, dir: -1, goggles: true, layer: 'fg', pose: 'point' });
  var MO = MODEL, tags = s.add(K.tag('before heating', 634, 90, { size: 28 }) + K.tag('simple model, not to scale', 690, 436, { size: 27 }) + leader(812, 190, MO.w[0], MO.w[1]) + leader(812, 300, MO.s[0], MO.s[1]) + K.tag('water particle', 794, 190, { size: 27, a: 'l', pad: 9, bg: '#bfe0f0' }) + K.tag('salt particle', 794, 300, { size: 27, a: 'l', pad: 9, bg: '#f6d58d' }), 'fx');
  return { alt: 'The dish is dry, with a crust of white crystals. A round picture beside it shows the salty water as it was: many blue water particles, close together, with a few yellow salt particles spread among them.',
    enter: function () { tags.pop(); },
    say: function () { t.look(660, 270); },
    do: function (done) { s.tap({ x: 304, y: 400, w: 192, h: 60 }, 'The hotplate', function () {
      M.hide(200); tags.hide(200); t.pose('rest'); D.to({ x: -330 }, 420, 'in').then(function () { D.hide(); });
      var xs = [382, 574, 766], ds = []; hp.to({ x: -18 }, 300); [1, 2].forEach(function (i) { var h = s.add(hotplate(xs[i], 450, 1)); h.set({ x: 600 }); h.to({ x: 0 }, 420 + i * 120, 'out'); });
      s.wait(420).then(function () { hp.html(hotplate(400, 450, 1)); ['P', 'Q', 'R'].forEach(function (k, i) { var d = dishNode(s, xs[i], 361, .74); ds.push(d); d.set({ y: -260 }); s.add(K.tag(k, xs[i], 500, { size: 34, font: 'sign' }), 'fg').pop(); s.wait(i * 150).then(function () { s.sfx.drop(); d.to({ y: 0 }, 420, 'bounce'); }); }); return s.wait(900); }).then(function () { s.sfx.fizz(); xs.forEach(function (x) { vapour(s, x, 340, 80); }); return s.tween(1500, function (k) { ds.forEach(function (d) { d.lev(1 - k * .55, 0); }); }, 'lin'); }).then(function () { return s.wait(300); }).then(done); }); } };
},

/* 5. the washing up, and five buckets */
function (s) {
  s.bg('cellar3', cellar({ lamp: 0 }) + sideBarrels()); s.add(K.shelf(310, 206, 670));
  var XS = [410, 630, 850], ds = XS.map(function (x, i) { var d = dishNode(s, x, 160, .72); d.lev(0, i ? 0 : 1); if (i) s.add(shine(x, 160)); return d; });
  s.add(['P', 'Q', 'R'].map(function (k, i) { return K.tag(k, XS[i], 222, { size: 27, font: 'sign' }); }).join(''));
  s.tick(function (t, dt) { if (Math.random() < dt * 2.6) { var i = 1 + (Math.random() * 2 | 0); drop(s, XS[i] + (Math.random() - .5) * 120, 226, 262, { sc: .55 }); } });
  s.add(K.rect(296, 264, 300, 176, { f: P.wood, pr: 1, r: 6 }) + K.rect(308, 276, 276, 152, { f: '#33454a', w: 4 }) + K.text('P: one whole bucket\nwould leave\n200 g of salt.', 446, 318, { size: 27, f: P.paper, lh: 42 }));
  s.add(K.rect(612, 264, 376, 176, { f: P.paper, pr: 1, r: 3 }) + K.circ(624, 276, 6, { f: P.accent, w: 3 }) + K.circ(976, 276, 6, { f: P.accent, w: 3 }));
  var eng = s.add(boiler(676, 432, .86, 0, { port: 1 })), crust = s.add(''), bk = [0, 1, 2, 3, 4].map(function (i) { var n = s.add(bucket(.52, { lev: .8 })); n.set({ x: 762 + i * 48, y: 420 }); return n; }), lab = s.add(''), busy = null;
  var w = s.actor('Wren', { x: 390, y: 690, sc: .86, mood: 'proud', layer: 'fg', pose: 'hips' }), t = s.actor('Mr Tarn', { x: 860, y: 690, sc: .84, dir: -1, layer: 'fg', pose: 'rest' });
  w.hold(towel(), { hand: 'f' });
  function fill(k) { crust.html(portSalt(676, 432, .86, k)); } function wipe() { fill(0); lab.html(''); bk.forEach(function (n, i) { n.html(bucket(.52, { lev: .8 })); n.set({ x: 762 + i * 48, y: 420, rot: 0, op: 1 }); }); }
  function pour(i, z) { z = z || 1; var n = bk[i], x0 = n.x; return n.to({ x: 712, y: 350, rot: -50 }, 260 * z).then(function () { s.sfx.pour(); n.html(bucket(.52, { lev: 0 })); fill((i + 1) / 5); lab.html(K.tag((i + 1) * 200 + ' g', 850, 318, { size: 34 })); return s.wait(170 * z); }).then(function () { return n.to({ x: x0, y: 420, rot: 0 }, 220 * z); }); }
  return { alt: 'Three dishes on a shelf. Dish P has a thick white crust. Dishes Q and R have just been washed and drip water. A slate says that one whole bucket of P would leave 200 grams of salt. A drawing shows the engine with 5 buckets.',
    say: function (j) { if (j === 0) { w.pose({ f: [.55, -.6], b: [-.12, .9] }); w.mood('happy'); w.hop(1); } else { w.mood('shock'); w.pose('cover'); t.pose('pointup'); t.look(420, 160); } },
    task: function () { w.mood('calm'); w.pose('think'); w.hold('', {}); t.pose('point'); t.look(760, 380); },
    number: { ok: function (v) { var e = document.querySelector('.panel .num input'), kg = e && /kg/i.test(e.value); return kg ? v === 1 : v === 1000; } }, /* 1 kg is right too */
    wrong: function (i) { wipe(); if (i === 0) { pour(0).then(function () { bk.slice(1).forEach(function (n, k) { s.wait(k * 70).then(function () { n.to({ y: 400 }, 120).then(function () { n.to({ y: 420 }, 160, 'bounce'); }); }); }); }); } else if (i === 1) { ds[0].front(); ds[0].pivot(410, 162); ds[0].to({ sc: 1.35 }, 220, 'back').then(function () { return ds[0].shake(); }).then(function () { ds[0].to({ sc: 1 }, 250); }); } else if (i === 2) lab.html(K.tag('200 g in each', 850, 318, { size: 30 })); },
    right: function (shown) { wipe(); var p = Promise.resolve(); [0, 1, 2, 3, 4].forEach(function (i) { p = p.then(function () { return pour(i, .6); }); }); p.then(function () { s.sfx.thud(); lab.html(''); var b = s.add(saltBag(0, 0, .86, '1 kg'), 'fg'); b.set({ x: 776, y: 434 }); b.pop(); bk.forEach(function (n) { n.hide(200); }); w.mood('shock'); w.pose('up'); }); } };
},

/* 6. one minute of boiling */
function (s) {
  s.bg('cellar4', cellar({ lamp: 0 })); s.add(L.bench(296, 462, 700)); s.add(notebook(300, 76)); var hi = s.add(''), BX = [748, 906];
  s.add(clock(828, 132, 46, 1)); s.add(K.tag('1 minute', 828, 206, { size: 27 })); BX.forEach(function (x, i) { s.add(hotplate(x, 462, 1, 128)); });
  var bs = BX.map(function (x, i) { return s.add(boilBeaker(x, 420, .78, i ? 'R' : 'Q', '100 °C'), 'mid'); }); s.add(BX.map(function (x, i) { return K.tag('100 °C', x - 2, 252, { size: 30, bg: P.hi }) + K.tag(i ? 'R' : 'Q', x - 24, 392, { size: 30, font: 'sign' }); }).join(''), 'act'); bubbler(s, BX[0], 418, .78); bubbler(s, BX[1], 418, .78);
  s.add(K.g(K.rect(-142, -24, 284, 48, { f: P.white, pr: 1 }) + K.circ(-130, -14, 5, { f: P.accent, w: 3 }) + K.text('Q 100 °C.  R 100 °C.', 4, 10, { size: 27 }), { x: 648, y: 520, rot: -2 }), 'fg');
  s.add(barrel('P', 560, 704, .92, 1) + K.g(K.rect(-62, -92, 124, 96, { f: P.paper, pr: 1 }) + boiler(0, -4, .5, 0), { x: 680, y: 700 }) + saltBag(786, 704, .62, '1 kg'), 'mid');
  var t = s.actor('Mr Tarn', { x: 350, y: 700, sc: .82, goggles: true, layer: 'fg', pose: 'pointup' }), w = s.actor('Wren', { x: 940, y: 700, sc: .84, dir: -1, goggles: true, layer: 'fg', pose: 'write' }), TH;
  function row(a) { hi.html(a.map(function (i) { return K.rect(306, 242 + 44 * i, 328, 44, { s: P.accent, w: 7, r: 4 }); }).join('')); } 
  function rows() { var p = Promise.resolve(); [0, 1, 2].forEach(function (i) { p = p.then(function () { row([i]); s.sfx.click(); return s.wait(300); }); }); return p.then(function () { row([0, 1, 2]); }); }
  return { alt: 'Water from barrels Q and R boils in two beakers. Both thermometers read 100 degrees Celsius and a clock shows 1 minute. An open notebook shows readings for the salty mix: 1 minute, 100 degrees; 10 minutes, 101 degrees; 20 minutes, 102 degrees.',
    enter: function () { s.sfx.fizz(); },
    say: function (j) { if (j === 0) { t.look(460, 200); } else { t.pose('think'); w.pose('up'); w.mood('happy'); w.hop(2); } },
    task: function () { w.pose('point'); w.look(500, 250); w.mood('think'); t.pose('hips'); },
    choose: function (i, o, shown) { if (TH) { TH.del(); TH = null; } row([]); if (shown) { row([0, 2]); return; }
      if (i === 0) { TH = thought(s, 828, 366, K.thermo(-16, 78, .78, { h: 130, t: 18 }) + K.arrow(34, -42, 34, 44, { c: P.accent, w: 11 }), .84); return s.wait(700).then(rows).then(function () { TH.hide(200); }); }
      if (i === 1) { TH = thought(s, 828, 366, K.beaker(0, 52, 1, { c: '#b9b6a0', lev: .75 }), .84); return s.wait(700).then(function () { TH.hide(200); var l = s.add(rays(748, 378, .55) + rays(906, 378, .55)); s.sfx.click(); return s.wait(800).then(function () { l.hide(300); }); }); }
      return rows().then(function () { row([0, 2]); }); },
    right: function () { w.mood('shock'); w.pose('cover'); t.pose('pointup'); s.add(K.arrow(652, 366, 652, 262, { c: P.accent, w: 12 })).pop(); } };
},

/* 7. the graph and the valve */
function (s) {
  s.bg('cellar5', cellar({ lamp: 0 })); var G = graph(); s.add(G.svg);
  s.add(plank(300, 548, 350)); var dp = dishNode(s, 366, 508, .6); dp.lev(0, 1); s.add(K.tag('P', 366, 482, { size: 26, font: 'sign' }) + lowBeaker(500, 546, 'Q') + lowBeaker(592, 546, 'R'));
  var BX = { P: 796, Q: 880, R: 964 }, ks = ['P', 'Q', 'R'], flow = null, V, W, at = -1, lev;
  s.add(ks.map(function (k) { return pipe(pipePts(k)); }).join('') + pipe([[880, 300], [880, 366]])); ks.forEach(function (k) { s.add(barrel(k, BX[k], 176, .62)); }); flow = s.add('');
  s.add(K.rect(846, 352, 68, 20, { f: '#b98c2e', pr: 1, r: 4 }) + K.circ(880, 412, 46, { f: '#d9a441', pr: 1 }) + K.circ(880, 412, 34, { f: P.night2 })); var port = s.add(''), ga = s.add(''); function gauge(v) { ga.html(K.gauge(798, 420, 32, { lo: 0, hi: 10, v: v, ticks: 4 })); } gauge(0); s.add(pipe([[834, 414], [826, 414]]));
  lev = s.add(K.line(960, 440, 960, 356, { w: 17 }) + K.line(960, 440, 960, 356, { w: 8, s: P.metal }) + K.circ(960, 350, 17, { f: P.accent, pr: 1 }) + K.rect(938, 432, 44, 24, { f: '#b98c2e', pr: 1, r: 4 })); lev.pivot(960, 444); lev.set({ rot: -24 });
  V = s.dial({ x: 880, y: 262, r: 40, stops: ks, sweep: 110, v: -1, labels: false, label: 'Brass valve: barrel P, Q or R', f: '#d9a441' }, function (i) { at = i; clean(); }); V.node.el.setAttribute('aria-valuetext', 'off'); V.lock = true; s.add(K.text('off', 812, 290, { size: 26, a: 'r', f: P.paper }));
  var w = s.actor('Wren', { x: 716, y: 696, sc: .84, goggles: true, dir: -1, layer: 'fg', pose: 'point', mood: 'happy' }), t = s.actor('Mr Tarn', { x: 920, y: 700, sc: .8, dir: -1, goggles: true, layer: 'fg', pose: 'rest' }), rd = s.add('', 'fx');
  function clean() { flow.html(''); port.html(''); gauge(0); lev.set({ rot: -24 }); }
  function run(i) { var k = ks[i]; clean(); s.sfx.clank(); return lev.to({ rot: 24 }, 200).then(function () { s.sfx.pour(); return s.tween(500, function (q) { flow.html(pipeFlow(pipePts(k), q)); }, 'lin'); }).then(function () { return s.tween(900, function (q) { port.html(portView(880, 412, q, i === 1 ? 0 : i === 0 ? q : q * .7)); gauge(i === 1 ? q * 8 : Math.max(0, Math.sin(q * 9) * 2 * (1 - q))); }, 'lin'); }).then(function () { if (i === 1) { s.sfx.whistle(); } else { s.sfx.thud(); s.puff(880, 380, P.metal, 6); } return s.wait(200); }); }
  return { tall: true, alt: 'A graph of temperature against minutes of boiling, chalked on the cellar wall, for Q and R. Q reads 100, 100 and 100 degrees at 1, 10 and 20 minutes. R reads 100, 101 and 102. Next to it a brass valve joins pipes from barrels P, Q and R. Dish P, with its white crust, stands below.',
    enter: function () { G.draw(s); },
    say: function (j) { if (j === 1) { w.pose('rest'); w.turn(1); t.pose('pointup'); t.look(880, 200); t.turn(-1); } },
    task: function () { t.walk(1100, { face: -1 }); t.pose('rest'); w.pose('think'); w.turn(1); w.look(880, 260); V.lock = false;
      G.hits.forEach(function (h) { quiet(s.tap({ x: h.x - 45, y: h.y0, w: 90, h: h.h }, h.label, function () { s.sfx.click(); rd.html(K.circ(h.x, h.y, 19, { s: P.hi, w: 5 }) + K.tag(h.text, K.clamp(h.x, 324 + K.tw(h.text, 27) / 2, 714 - K.tw(h.text, 27) / 2), h.ty, { size: 27, bg: P.hi })); }, { keep: true, ring: false, noauto: true })); });
      ks.forEach(function (k, i) { quiet(s.tap({ x: BX[k] - 42, y: 92, w: 84, h: i === 1 ? 118 : 132 }, 'Turn the valve to barrel ' + k, function () { if (!V.lock) V.set(i); }, { keep: true, ring: false, noauto: true })); });
      quiet(s.tap({ x: 915, y: 325, w: 92, h: 128 }, 'Lever', function () { var b = document.querySelector('.panel .ft .b.main'); if (b && !b.disabled && SL.mode() === 'work') b.click(); }, { keep: true, ring: false, noauto: true })); },
    build: { label: 'Pull the lever', mount: function (w_) { W = w_; w_.text('Turn the brass valve to P, Q or R. Then pull the lever.'); w_.text('Tap a point on the graph to read it.'); },
      check: function () { if (at < 0) { V.node.shake(); return null; } V.lock = true; return run(at).then(function () { V.lock = false; return at === 1 ? true : at === 2 ? 0 : 1; }); },
      solve: function () { V.lock = false; V.set(1); at = 1; } },
    right: function (shown) { V.lock = true; rd.html(''); if (shown) { run(1); } steamUp(s, 798, 378); w.mood('happy'); w.pose('up'); w.hop(3); } };
},

/* 8. who put the white specks there? */
function (s) {
  s.bg('topdusk', cliffTop('dusk')); s.add(liftCar(1130, 512, 1.05, { top: 1 }));
  band(s, 1, 96, 590, 'trumpet'); band(s, 2, 196, 596, 'tuba');
  s.add(K.rect(414, 74, 452, 232, { f: P.wood, pr: 1, r: 4 }) + K.rect(428, 88, 424, 204, { f: '#c98d4c', w: 4 }) + K.g(photo('S'), { x: 440, y: 100 }) + K.g(photo('T'), { x: 646, y: 100 }) + K.line(470, 306, 470, 540, { w: 12 }) + K.line(812, 306, 812, 540, { w: 12 }), 'mid');
  s.add(K.tag('in the storm', 640, 74, { size: 28 }), 'mid');
  s.add(drumCase(384, 508, .88, 'S', 0), 'act'); s.add(drumCase(776, 508, .88, 'T', 1), 'act');
  var b = s.actor('Bosun', { x: 938, y: 500, dir: -1, sc: .92 }); b.mood('sad'); s.add(cakeTable(934, 566, .74), 'act');
  var g = gran(s, { x: 556, y: 694, sc: .84, mood: 'shock' }), big = s.add('', 'fx'), open = null, bt; 
  function zoom(k) { s.sfx.click(); if (open) { big.html(''); big.hide(); if (bt) bt.del(); bt = null; var was = open; open = null; if (k === was || k === 'x') return; } open = k; big.show(); big.html(zoomView(k)); big.cx = big.cy = 0; big.pivot(640, 330); big.pop(); bt = s.tap({ x: 440, y: 130, w: 400, h: 400 }, 'Close the big picture', function () { bt = null; zoom('x'); }, { ring: false, noauto: true }); }
  return { alt: 'The cliff top, with lanterns lit. Two black drum cases stand on the grass. The lid of case S is clean. The lid of case T has tiny white specks on it. Two photos from the storm show case S in the rain in the town square, and case T by the sea wall as waves break over it. Both lids are wet with clear drops. Bosun hides behind the cake.',
    say: function (j) { if (j === 0) { g.pose('point'); g.look(776, 440); g.wheel(22); } else { g.pose('hips'); g.look(930, 420); b.mood('calm'); b.pose('flap'); b.hop(3).then(function () { b.pose('rest'); }); } },
    task: function () { g.pose('think'); g.mood('think'); [['ps', 440, 100, 194, 180, 'Photo S'], ['pt', 646, 100, 194, 180, 'Photo T'], ['ls', 294, 400, 180, 110, 'The lid of case S'], ['lt', 686, 400, 180, 110, 'The lid of case T']].forEach(function (q) { quiet(s.tap({ x: q[1], y: q[2], w: q[3], h: q[4] }, 'Look closely: ' + q[5], function () { zoom(q[0]); }, { keep: true, ring: false, noauto: true })); s.add(lens(q[1] + q[3] - 22, q[2] + q[4] - (q[0][0] === 'l' ? 100 : 22)), 'act'); }); },
    model: function () { zoom('x'); if (bt) bt.del(); big.show(); big.set({ sc: 1, op: 1 }); var q = function (k) { big.html(dryDrop(k)); }; q(0); s.wait(600).then(function () { return s.tween(2200, q, 'lin'); }); g.mood('shock'); },
    right: function () { big.hide(200); g.mood('happy'); g.pose('wave'); b.mood('calm'); b.hop(2); } };
},

/* 9. the party */
function (s) {
  s.bg('topnight', cliffTop('night')); s.add(liftCar(880, 512, 1.06, { top: 1, q: 1 }));
  var bd = [band(s, 1, 90, 600, 'drum'), band(s, 2, 206, 590, 'tuba'), band(s, 3, 316, 546, 'trumpet', .72)]; s.add(K.g(cakeTable(0, 0, 1, 1), { x: 620, y: 556 }));
  var g = gran(s, { x: 392, y: 694, sc: .84, mood: 'happy' }), w = s.actor('Wren', { x: 770, y: 690, sc: .88, dir: -1, mood: 'happy', layer: 'fg', pose: 'hold' }), b = s.actor('Bosun', { x: 524, y: 496, dir: -1, sc: .9 });
  w.hold(plate(), { hand: 'f', x: 6, y: -8 }); var nut = K.g(K.path('M-10,2C-12,-12 12,-12 10,2C8,16 -8,16 -10,2Z', { f: P.wood, w: 4 }) + K.path('M-11,-2C-6,-12 6,-12 11,-2Z', { f: P.wood2, w: 4 }), {});
  var lan = s.add(lantern(640, 150, 1.25, 0)), t0 = 0; s.tick(function (t) { bd.forEach(function (q, i) { q.hop_ = Math.max(0, Math.sin(t * 6 + i * 2)) * 7; }); });
  return { alt: 'Night on the cliff top. The band plays, everyone has cake, and Gran holds out a nut for Bosun. The lift has a big chalk Q on it.',
    enter: function () { g.hold(nut, { hand: 'f', x: 8, y: -6 }); g.at(478, 470, 'f', 1); g.look(520, 440); },
    say: function (j) { if (j === 0) { s.wait(600).then(function () { b.hop(1); g.hold(''); s.sfx.pop(); s.add(K.g(nut, { x: 492, y: 486 }), 'fg'); }); } else { g.pose('rest'); g.turn(1); w.hold(''); w.pose('pointup'); w.hop(2); } },
    do: function (done) { w.pose('rest'); s.tap({ x: 640, y: 168, r: 54 }, 'The lantern', function () { s.sfx.bell(); lan.html(lantern(640, 150, 1.25, 1)); s.confetti(640, 260, 30); w.pose('up'); g.pose('up'); w.hop(3); b.pose('flap'); s.wait(1200).then(done); }); } };
}
] },

/* =============== CHAPTER 2: Night on the Stack =============== */
2: { beats: [

/* 1. cut off by the tide */
function (s) {
  s.bg('stack', stack('dusk')); s.add(campTent(930, 548, .78, P.blue) + campTent(1092, 560, .9, P.accent) + blanket(1010, 640)); s.add(sigLamp(726, 560, 1)); var box = s.add(batBox(726, 562));
  s.add(stove(428, 612, .8, 1) + pan(428, 566, .72, { soup: 1 })); steamer(s, 428, 520);
  var w = s.actor('Wren', { x: 618, y: 688, sc: .88, dir: -1, mood: 'shock', layer: 'fg' }), t = s.actor('Mr Tarn', { x: 880, y: 690, sc: .84, dir: -1, layer: 'fg', pose: 'rest' });
  return { alt: 'Sunset on a flat, grassy rock in a calm sea. Two tents stand on one side. A pan of soup warms on a camping stove on the other side. The stepping stones to the shore are under the water. A signal lamp shines on a pole, and harbour lights twinkle not far away.',
    say: function (j) { if (j === 0) { w.pose('point'); w.look(330, 430); w.hop(1); } else { w.pose('rest'); w.turn(1); w.mood('calm'); t.pose('pointup'); t.look(726, 170); } },
    do: function (done) { t.pose('rest'); s.tap({ x: 664, y: 476, w: 124, h: 92 }, 'The battery box', function () { s.sfx.clank(); box.html(batBox(726, 562, 1)); s.cam(726, 480, 1.7, 700).then(function () { return s.wait(700); }).then(done); }); } };
},

/* 2. the battery is low */
function (s) {
  s.bg('edge', stackEdge()); s.add(campTent(196, 560, .9, P.blue) + drinkBottle(312, 574)); s.add(K.path('M600,-20L600,300', { w: 22 }) + K.path('M600,-20L600,300', { w: 12, s: P.wood2 }) + K.path('M555,292C548,220 566,196 598,178M645,292C654,214 632,180 602,150', { w: 10 }) + K.path('M645,292C654,214 632,180 602,150', { w: 4, s: P.accent }));
  s.add(battery(600, 520, .94, .36)); var w = s.actor('Wren', { x: 838, y: 660, sc: .86, layer: 'fg', pose: 'behind' }), t = s.actor('Mr Tarn', { x: 402, y: 696, sc: .84, goggles: true, gloves: true, layer: 'fg', pose: 'point', mood: 'worried' });
  return { alt: 'The big battery of the lamp, in a clear case. The liquid inside is well below a line marked MIN. Mr Tarn wears goggles and gloves. Wren stands back and points at the sea. A drinking bottle stands by the tent.',
    say: function (j) { if (j === 0) { t.look(600, 420); } else { t.pose('hips'); w.mood('happy'); w.pose('point'); w.look(980, 470); w.hop(1); } },
    do: function (done) {
      w.pose('rest'); w.to({ x: 766 }, 200); var b = s.add(bucket(.86, { lev: 0 }), 'fg'), go = false; b.set({ x: 860, y: 590 }); b.pop(); var hint = s.add(ring(950, 490), 'ui'); hint.el.style.pointerEvents = 'none';
      function dip() { if (go) return true; go = true; b.lock = true; hint.hide(); b.to({ x: 944, y: 500, rot: 34 }, 340).then(function () { s.sfx.splash(); splash(s, 944, 480); return b.to({ y: 540 }, 260); }).then(function () { b.html(bucket(.86, { lev: .85, cloudy: 1 })); return b.to({ y: 470, rot: 0 }, 380); }).then(function () { return b.to({ x: 884, y: 590 }, 360); }).then(function () { s.sfx.thud(); w.mood('happy'); w.pose('up'); w.hop(2); return s.wait(700); }).then(done); return true; }
      s.drag(b, { label: 'The bucket', home: true, hit: { x: -56, y: -110, w: 112, h: 120 }, x0: 700, x1: 990, y0: 430, y1: 620, move: function (x, y) { if (x > 905 && y < 560) dip(); }, drop: function () { return dip(); } }); s.auto(dip); } };
},

/* 3. will the paper stop the salt? */
function (s) {
  s.bg('camp', camp()); s.add(flatRock(640, 548, 690)); var B = s.add(bucket(1.35, { lev: .86, cloudy: 1 }), 'act'); B.set({ x: 400, y: 540 }); var F = s.add(filter(0, 0)), wet = s.add('', 'fx');
  var mg = s.add(K.path('M368,338L400,440L436,336', { f: '#fffaf055', w: 4 }) + seaLens(394, 226, 116) + K.path('M780,330L742,400L834,336', { f: '#fffaf055', w: 4 }) + '<g class="pl">' + paperLens(806, 226, 112) + '</g>' + K.tag('not to scale', 604, 96, { size: 28 }) + K.path('M560,196L414,222', { w: 5 }) + K.circ(414, 222, 7, { f: P.ink, w: 0 }) + K.tag('salt is\ndissolved\nin here', 604, 200, { size: 28 }) + K.tag('grain of sand', 896, 362, { size: 26 }) + K.tag('filter paper', 800, 98, { size: 27 }));
  var w = s.actor('Wren', { x: 560, y: 690, sc: .88, dir: -1, mood: 'happy', layer: 'fg', pose: 'reach' }); w.at(462, 490, 'f', 1);
  return { alt: 'A bucket of cloudy sea water. A close look shows sand, bits of shell and scraps of seaweed, with clear water between them. A label says: salt is dissolved in here. Next to it, a funnel with filter paper stands in a clean jar. A close look shows that the holes in the paper are far smaller than a grain of sand.',
    say: function () { w.look(740, 420); w.turn(1); w.pose('point'); },
    task: function () { w.walk(560, { face: -1 }); w.turn(-1); w.at(462, 490, 'f'); },
    sort: { keep: true, icons: [sandIcon(), shellIcon(), K.circ(0, 0, 34, { w: 5, dash: '9 9' }), K.path('M0,-38C26,-4 30,8 24,22C16,38 -16,38 -24,22C-30,8 -26,-4 0,-38Z', { f: WATER, w: 5 })] },
    wrong: function () { var q = mg.q('.pl'); s.tween(900, function (k) { var z = 1 + .16 * Math.sin(k * Math.PI); q.setAttribute('transform', 'translate(806,226) scale(' + z.toFixed(3) + ') translate(-806,-226)'); }, 'lin'); },
    right: function () { mg.hide(200); w.mood('think'); w.walk(950, { face: -1 }); B.to({ x: 662, y: 340, rot: 62 }, 500).then(function () { s.sfx.pour(); wet.html(K.path('M724,352C738,362 742,380 742,408', { s: '#9cb9ae', w: 18 })); return s.tween(1500, function (k) { F.html(filter(k, k)); B.html(bucket(1.35, { lev: .86 * (1 - k), cloudy: 1 })); if (k > .96) wet.html(''); }, 'lin'); }).then(function () { wet.html(''); B.to({ x: 400, y: 540, rot: 0 }, 380); var g = s.add(K.path('M824,362L772,412', { w: 5 }) + K.tag('sand and bits', 894, 354, { size: 28 }) + K.path('M612,350L708,500', { w: 5 }) + K.tag('clear water, with\nsalt dissolved in it', 560, 322, { size: 28 }), 'fx'); g.pop(); }); } };
},

/* 4. the pan */
function (s) {
  s.bg('camp', camp()); s.add(flatRock(640, 548, 690)); var F = s.add(filter(1, 1, 392 - 742)); s.add(stove(842, 548, .9, 1) + pan(842, 496, .92, {})); steamer(s, 842, 430);
  var t = s.actor('Mr Tarn', { x: 722, y: 694, sc: .84, dir: -1, goggles: true, gloves: true, layer: 'fg', pose: 'hold' }), w = s.actor('Wren', { x: 540, y: 694, sc: .88, goggles: true, layer: 'fg', pose: 'rest' }), lens_ = s.add(''), LX = 640, ok;
  function view(k) { lens_.html(K.path('M600,300L640,470L684,300', { f: '#fffaf055', w: 4 }) + lidView(LX, 204, 124, k)); } view(0); var lid = s.add(tinLid(636, 474, .8), 'fg');
  var pans = s.add('', 'fx'); function board(ans) { pans.html(K.rect(318, 76, 644, 296, { f: P.white, pr: 1, r: 5 }) + K.line(640, 92, 640, 356, { w: 4, dash: '2 12' }) + K.text('before', 480, 118, { size: 32 }) + K.text('after', 800, 118, { size: 32 }) + cutPan(480, 262, 1, ans) + cutPan(800, 262, .5, ans) + K.text('salt 35 g', 480, 340, { size: 36 }) + K.text('salt ' + (ans ? '35' : '?') + ' g', 800, 340, { size: 36, f: ans ? P.accent : P.ink }) + K.arrow(604, 220, 676, 220, { w: 9 }) + (ans ? K.circ(560, 362, 0, {}) : '')); }
  return { alt: 'The jar now holds clear water. Sand and bits lie in the filter paper. Mr Tarn has dried one drop of the filtered water on a tin lid, and tiny white crystals are left. A pan of the filtered water sits on the stove.',
    enter: function () { t.at(660, 476, 'f', 1); s.sfx.fizz(); s.wait(300).then(function () { return s.tween(1700, view, 'lin'); }); },
    say: function () { w.mood('shock'); w.look(640, 300); s.wait(900).then(function () { view(1); if (ok) return; w.pose('pointup'); w.mood('think'); }); },
    task: function () { ok = 1; lens_.hide(150); lid.hide(150); board(0); pans.pop(); t.pose('hips'); w.pose('think'); },
    wrong: function (i) { if (i === 0) { var q = s.add(lidView(640, 212, 86, 1), 'fx'); q.pop().then(function () { return s.wait(1300); }).then(function () { q.hide(250); }); } else pans.shake(); },
    right: function () { board(1); var v = vapour(s, 800, 170, 120); s.wait(1600).then(v); w.mood('happy'); w.pose('up'); w.hop(2); pans.q && s.add(K.tag('each dot: 5 g of salt', 640, 398, { size: 27 }), 'fx').pop(); } };
},

/* 5. the empty jar */
function (s) {
  s.bg('camp1', camp(1)); var R = rig(s, {}); R.mist(true);
  var t = s.actor('Mr Tarn', { x: 336, y: 696, sc: .84, goggles: true, gloves: true, layer: 'fg', pose: 'reach' }), w = s.actor('Wren', { x: 944, y: 700, sc: .86, dir: -1, goggles: true, layer: 'fg', pose: 'shrug', mood: 'worried' }), TH, first = true;
  function start() { if (TH) { TH.del(); TH = null; } R.cloth(0); R.mist(true); R.jar(0); R.dripping(false); }
  return { tall: true, alt: 'A kettle of filtered sea water boils on a stove. A long metal tube runs from its spout down to an open jar. A gauge on the tube reads very hot. White mist comes out of the end of the tube and drifts away. The jar is empty and dry.',
    enter: function () { s.sfx.fizz(); },
    say: function () { w.look(791, 500); w.pose('point'); },
    task: function () { w.pose('think'); w.mood('think'); },
    choose: function (i, o, shown) { start(); if (shown) { R.mist(false); R.cloth(1); R.dripping(true); return; }
      if (i === 0) { TH = thought(s, 862, 186, K.jar(0, 58, 1.15, { lid: false, lev: .9, c: WATER })); var c = null; return s.wait(700).then(function () { c = s.add(clock(556, 156, 44, 0)); return s.tween(950, function (k) { c.html(clock(556, 156, 44, k * 20)); }, 'lin'); }).then(function () { R.jarShake(); TH.hide(200); return s.wait(250); }).then(function () { c.hide(200); }); }
      if (i === 2) { TH = thought(s, 862, 186, K.g(K.path('M-62,-34L62,-34L10,40L-10,40Z', { f: P.white, w: 5 }) + crystals(0, -4, 34, 15, 26, 3), {})); var q; return s.wait(700).then(function () { TH.hide(200); q = s.add(lidView(862, 186, 92, 0), 'fx'); q.pop(); return s.wait(200); }).then(function () { return s.tween(800, function (k) { q.html(lidView(862, 186, 92, k)); }, 'lin'); }).then(function () { return s.wait(350); }).then(function () { q.hide(200); }); }
      t.walk(640); return s.wait(500).then(function () { t.at(690, 380, 'f'); R.cloth(1); s.sfx.splash(); return s.wait(500); }).then(function () { R.mist(false); return s.wait(500); }).then(function () { t.walk(336, { face: 1 }); t.pose('rest'); R.dripping(true); return s.wait(1000); }); },
    right: function () { w.mood('happy'); w.pose('up'); w.hop(3); } };
},

/* 6. the logbook cards */
function (s) {
  s.bg('camp1', camp(1)); var R = rig(s, {}); R.cloth(1); R.jar(.3); R.dripping(true);
  var t = s.actor('Mr Tarn', { x: 336, y: 696, sc: .84, goggles: true, gloves: true, layer: 'fg', pose: 'hips', mood: 'proud' }), w = s.actor('Wren', { x: 944, y: 700, sc: .86, dir: -1, goggles: true, layer: 'fg', pose: 'carry', mood: 'happy' }); w.hold(logbook(5), { hand: 'f', x: 0, y: -6 });
  var nums = s.add('', 'fx'), AT = [[424, 402], [528, 388], [586, 290], [642, 346], [791, 522]];
  return { tall: true, alt: 'A cold, wet cloth is wrapped round the middle of the tube. Its own drips fall into a bowl on the ground. Clear drops fall from the low end of the tube into the jar. Wren holds the logbook, with five loose cards in it.',
    say: function () { t.pose('point'); t.look(791, 480); }, task: function () { t.pose('hips'); },
    order: { slip: function (q) { return q[0] === 2 || q[0] === 4 ? 2 : -1; }, icons: stepIcons(), iconBox: '-50 -50 100 100', place: function (q) { nums.html(q.map(function (c, i) { return K.circ(AT[c][0], AT[c][1], 24, { f: P.hi, w: 5 }) + K.text(i + 1, AT[c][0], AT[c][1] + 11, { size: 32, font: 'sign' }); }).join('')); } },
    right: function () { w.hold(logbook(0), { hand: 'f', x: 0, y: -6 }); w.hop(2); /* liquid in the kettle, a gas (spread out) on the way, liquid again after the cold part */
      var liq = K.path('M0,-16C11,-2 12,4 10,10C7,17 -7,17 -10,10C-12,4 -11,-2 0,-16Z', { f: WATER, w: 4 }), gas = [[-20, 4], [2, -10], [22, 6], [0, 14]].map(function (q) { return K.circ(q[0], q[1], 5, { f: P.white, w: 3 }); }).join(''), b = s.add(liq, 'fx'), ps = [[428, 410], [428, 372], [492, 372], [505, 300], [690, 357], [770, 381], [781, 530]]; b.set({ x: 428, y: 410 }); var p = Promise.resolve(); ps.slice(1).forEach(function (q, i) { p = p.then(function () { if (i === 1) b.html(gas); if (i === 4) b.html(liq); return b.to({ x: q[0], y: q[1] }, i === 5 ? 260 : 340, i === 5 ? 'in' : 'lin'); }); }); p.then(function () { s.sfx.drop(); b.del(); }); } };
},

/* 7. lid Q is clean */
function (s) {
  s.bg('camp2', camp(2)); s.add(stove(974, 520, .4, 0) + K.g(kettle(0), { x: 974, y: 497, sc: .36 }) + K.path('M340,372L340,326', { w: 10 }) + K.path('M340,372L340,326', { w: 4, s: P.paper }));
  s.add(K.path('M560,120L560,548', { w: 20 }) + K.path('M560,120L560,548', { w: 11, s: P.wood2 })); var beam = s.add(lampHead(560, 120, 1, .45)), B = s.add(battery(560, 560, .78, .36)), fl = s.add(harbourFlash(0)), lids = s.add(K.rect(706, 182, 288, 246, { f: P.white, pr: 1, r: 5 }) + K.g(lidTop(1), { x: 778, y: 308, sc: .92 }) + K.g(lidTop(0), { x: 922, y: 308, sc: .92 }) + K.tag('P', 778, 218, { size: 32, font: 'sign' }) + K.tag('Q', 922, 218, { size: 32, font: 'sign' }) + K.tag('from filter', 776, 404, { size: 26 }) + K.tag('from still', 926, 404, { size: 26 }));
  var t = s.actor('Mr Tarn', { x: 372, y: 694, sc: .84, goggles: true, gloves: true, layer: 'fg', pose: 'rest' }), w = s.actor('Wren', { x: 850, y: 696, sc: .88, dir: -1, goggles: true, layer: 'fg', pose: 'rest', mood: 'calm' }), full = false;
  t.hold(K.g(K.jar(0, 30, .62, { lid: false, lev: .7, c: WATER }), {}), { hand: 'f', x: 8, y: -6 });
  function bright() { beam.html(lampHead(560, 120, 1, 1)); } function blink() { var n = 0; (function f() { fl.html(harbourFlash(n % 2 ? 0 : 1)); if (n++ < 9) s.wait(n % 4 ? 260 : 620).then(f); else fl.html(harbourFlash(1)); })(); }
  function top() { if (full) return; full = true; t.at(520, 372, 'f', 400); s.wait(450).then(function () { s.sfx.pour(); t.hold(K.g(K.jar(0, 30, .62, { lid: false, lev: .25, c: WATER }), { rot: 62 }), { hand: 'f', x: 8, y: -6 }); return s.tween(1400, function (k) { B.html(battery(560, 560, .78, K.lerp(.36, .8, k))); }, 'lin'); }).then(function () { t.pose('rest'); t.hold(''); bright(); s.sfx.bell(); blink(); }); }
  return { alt: 'Two tin lids, side by side. Lid P, from the filter, has white crystals on it. Lid Q, from the still, is clean. Mr Tarn, in goggles and gloves, tops up the battery. The signal lamp shines, and across the water the harbour lamp flashes back. The stove is off, far away across the grass.',
    say: function (j) { if (j === 0) { top(); } else { w.pose('up'); w.mood('happy'); w.hop(2); w.look(360, 260); w.pose('point'); blink(); } },
    task: function () { top(); w.pose('think'); }, model: function () { blink(); w.pose('wave'); t.pose('wave'); }, right: function () { bright(); w.pose('up'); w.hop(2); } };
},

/* 8. the blue bowl */
function (s) {
  s.bg('home', home('day')); var beam = s.add(K.path('M312,116L430,116L900,446L470,446Z', { f: P.hi, w: 0, o: .28 })), S = solar(s, 640, 438, 1); S.draw({});
  s.add(K.g(K.rect(-34, -19, 62, 38, { f: P.glass, w: 5, r: 6 }) + K.rect(28, -11, 18, 22, { f: P.ink, w: 4 }) + K.rect(-26, -4, 42, 20, { f: DYE, w: 0 }), { x: 902, y: 418, rot: 8 }) + K.path('M948,436C962,426 980,434 974,440Z', { f: DYE, w: 4 }));
  var b = s.actor('Bosun', { x: 928, y: 268, dir: -1, sc: .95, layer: 'fg' }); s.add(perch(928, 270)); blueBeak(b);
  var w = s.actor('Wren', { x: 400, y: 694, sc: .88, layer: 'fg', pose: 'hips', mood: 'think' }), TH;
  function day() { var t0 = Date.now(); s.sfx.whoosh(); return s.tween(1150, function (k) { beam.set({ x: 60 * k }); S.draw({ k: k }); }, 'lin').then(function () { return s.wait(100); }); }
  return { tall: true, alt: 'Side view of a wide bowl of blue water on the counter. An empty cup stands in the middle, with its rim above the water. Clear film covers the bowl. A pebble on the film makes it dip to a low point right above the cup. Sun shines in from the window.',
    say: function (j) { if (j === 0) { b.hop(2); b.pose('flap'); s.wait(700).then(function () { b.pose('rest'); }); } else { w.pose('point'); w.mood('happy'); } },
    task: function () { w.pose('think'); },
    choose: function (i, o, shown) { if (TH) { TH.del(); TH = null; } if (shown) { S.draw({ k: 1 }); return; } S.draw({}); beam.set({ x: 0 });
      if (i) { TH = thought(s, 650, 160, K.path('M-76,-20Q0,16 76,-20', { w: 7 }) + (i === 1 ? [-44, -14, 16, 46].map(function (x) { return K.path('M' + x + ',' + (6 - Math.abs(x) * .18) + 'c13,17 12,30 0,30c-12,0 -13,-13 0,-30Z', { f: DYE, w: 4 }); }).join('') : ''), .84); return s.wait(700).then(day).then(function () { TH.hide(200); }); } return day(); },
    right: function () { w.mood('happy'); w.pose('up'); w.hop(2); b.hop(2); } };
},

/* 9. evening in the Stores */
function (s) {
  s.bg('home2', home('night')); var S = solar(s, 524, 438, .82); S.draw({ k: 1 }); var lb = s.add(openBook(754, 438)), stop;
  s.add(K.path('M-74,-30L-62,0L62,0L74,-30Z', { f: P.accent2, pr: 1, tr: 'translate(902,438)' })); var b = s.actor('Bosun', { x: 902, y: 420, dir: -1, sc: .9 }); blueBeak(b); s.add(K.rect(300, 440, 680, 24, { f: P.wood, pr: 1, r: 4 }) + K.rect(320, 464, 640, 100, { f: P.wood2, pr: 1 }), 'fg'); s.add(K.g(K.ell(0, -30, 74, 11, { f: WATER }), { x: 902, y: 438, o: .85 }), 'fg'); s.add(K.g(K.path('M-74,-26L-62,0L62,0L74,-26Q0,-10 -74,-26Z', { f: P.accent2, w: 5 }), { x: 902, y: 438 }), 'fg');
  s.tick(function (t, dt) { if (Math.random() < dt * 5) { var dx = (Math.random() - .5) * 150, d = s.add(dropSVG(.6), 'fx'); s.tween(520, function (k) { d.set({ x: 902 + dx * (.4 + k * .6), y: 404 - Math.sin(k * 3.14) * 62 + k * 20 }); }, 'lin').then(function () { d.del(); }); } });
  var w = s.actor('Wren', { x: 372, y: 694, sc: .88, layer: 'fg', pose: 'rest', mood: 'happy' }), t = s.actor('Mr Tarn', { x: 926, y: 704, sc: .84, dir: -1, layer: 'fg', pose: 'rest', mood: 'happy' });
  return { alt: 'Evening in the Stores. Clear drops hang under the film and run down to the dip. The cup holds a little clear water. The water in the bowl is a deeper blue. Bosun splashes in a dish of fresh tap water. Through the window, the signal lamp shines on the Stack.',
    enter: function () { b.pose('flap'); s.wait(1200).then(function () { b.pose('rest'); }); },
    say: function (j) { if (j === 0) { w.pose('point'); w.look(524, 400); } else { w.pose('rest'); t.pose('pointup'); } },
    do: function (done) { t.pose('rest'); s.tap({ x: 694, y: 340, w: 122, h: 104 }, 'The logbook', function () { s.sfx.paper(); s.tween(260, function (k) { lb.pivot(754, 438); lb.set({ sx: 1 - k * .5 }); }).then(function () { lb.html(shutBook(754, 438)); lb.set({ sx: 1 }); s.sfx.thud(); w.pose('up'); w.hop(2); b.pose('flap'); return s.wait(900); }).then(done); }); } };
}
] } });

/* ------------------------------------------------------------------ */
/* ---------- people and their things ---------- */
/* Gran and her wheelchair. Ground is at o.y. The chair belongs to her figure, so it goes where she goes. */
function gran(s, o) {
  var sc = o.sc || .84, a = s.actor('Gran', { x: o.x, y: o.y - 14 * sc, sc: sc, dir: o.dir || 1, sit: 74, mood: o.mood, pose: 'rest', layer: o.layer || 'fg' }), fr = P.accent2, wy = -42, r = 56;
  function tubes(p, w) { return K.limb(p, w || 7, fr)[0]; } function add(h, before) { var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = h; a.p.all.insertBefore(g, before); return g; }
  a.p.shd.setAttribute('cx', 14); a.p.shd.setAttribute('cy', 16); a.p.shd.setAttribute('rx', 86);
  add(K.circ(14, wy - 4, r - 3, { w: 8, s: P.ink }) + K.circ(14, wy - 4, r - 3, { w: 2.5, s: P.metal2 }) +
    K.circ(58, 0, 14, { f: P.metal, w: 7 }) + K.circ(58, 0, 3.5, { f: P.ink, w: 0 }) + tubes([[58, -4], [58, -20], [50, -44]]) +
    K.path('M-30,-48L-46,-150C-46,-158 -36,-160 -32,-154L-10,-52Z', { f: '#2f7f86' }) + tubes([[-34, -46], [-42, -100], [-50, -148]]) + tubes([[-50, -148], [-54, -160], [-72, -158]]) + K.line(-62, -158, -80, -157, { w: 14 }) +
    tubes([[-38, -46], [10, -46], [62, -46]]) + K.rect(-34, -60, 98, 14, { f: '#2f7f86', r: 6 }) + tubes([[62, -46], [74, -30], [80, 2]]), a.p.legs);
  add(K.path('M34,4L112,4', { w: 13 }) + K.path('M36,4L110,4', { w: 4, s: P.metal }), a.p.bd);
  var g = add('<g transform="translate(-4,' + wy + ')"><g class="wh">' + [0, 1, 2, 3, 4, 5].map(function (i) { var t = i / 6 * Math.PI; return K.line(Math.cos(t) * (r - 4), Math.sin(t) * (r - 4), -Math.cos(t) * (r - 4), -Math.sin(t) * (r - 4), { w: 3, s: P.metal2 }); }).join('') + K.circ(0, 0, r, { w: 12 }) + K.circ(0, 0, r - 10, { w: 7 }) + K.circ(0, 0, r - 10, { w: 3, s: P.metal }) + K.circ(0, 0, 11, { f: fr, w: 5 }) + K.circ(0, -r, 2.5, { f: P.metal, w: 0 }) + '</g></g>' + tubes([[-32, -104], [4, -108], [40, -104]], 9), a.p.arms).querySelector('.wh');
  var x0 = a.x, rot = 0; s.tick(function () { if (a.x !== x0) { rot += (a.x - x0) * a.dir / (r * sc) * 57.3; x0 = a.x; g.setAttribute('transform', 'rotate(' + rot.toFixed(1) + ')'); } });
  a.wheel = function (d) { return a.to({ x: a.x + d }, 420); }; return a;
}
function band(s, n, x, y, inst, sc) { var c = ['', P.accent, P.accent, P.accent][n], a = s.actor('Band' + n, { x: x, y: y, sc: sc || .8, look: { h: 'adult', skin: [0, 0, 1, 2][n], hair: ['', 'short', 'bun', 'pony'][n], hc: ['', '#5a3820', '#b0662e', '#1d1512'][n], top: 'coat', tc: c, legs: '#2b2f33', boots: '#1d1d1d', hat: 'peaked', hatc: '#2f4858' }, pose: 'hold' }), br = '#eaa836';
  if (inst === 'trumpet') { a.pose({ f: [.7, -.18], b: [.95, -.1] }, 0); a.hold(K.path('M-44,0L54,0', { w: 17 }) + K.path('M-44,0L54,0', { w: 8, s: br }) + K.path('M50,-6C66,-8 78,-20 84,-30L84,30C78,20 66,8 50,6Z', { f: br }) + K.path('M-10,0L-10,22Q-10,30 0,30L24,30Q34,30 34,20L34,0', { w: 5 }) + K.path('M4,-2l0,-15M15,-2l0,-15M26,-2l0,-15', { w: 7 }), { x: 2, y: -4 }); }
  if (inst === 'tuba') { a.pose({ f: [.5, .3], b: [.7, .6] }, 0); a.hold(K.path('M-20,-60C-24,-90 -46,-104 -62,-110L56,-118C40,-108 26,-92 26,-62L26,30C26,62 -20,62 -20,30Z', { f: br, pr: 1 }) + K.ell(-3, -114, 60, 13, { f: '#b98c2e' }) + K.path('M4,-44L4,24M-20,-10C-50,-10 -50,40 -20,40', { w: 6 }) + K.path('M26,-30L44,-30M26,-14L44,-14M26,2L44,2', { w: 7 }), { x: 2, y: 2 }); }
  if (inst === 'drum') { a.pose({ f: [.9, .1], b: [.1, .1] }, 0); a.hold(K.circ(0, 46, 58, { f: P.paper, pr: 1 }) + K.circ(0, 46, 58, { w: 12, s: P.ink }) + K.circ(0, 46, 58, { w: 5, s: P.accent }) + K.g(K.line(0, 0, 34, -28, { w: 9 }) + K.line(0, 0, 34, -28, { w: 4, s: P.wood }) + K.circ(36, -30, 11, { f: P.paper, w: 5 }), { x: 2, y: 2 }), { x: -8, y: 0 }); }
  return a; }
function towel() { return K.path('M-16,-4C-20,30 -22,56 -18,78L24,74C20,50 20,26 18,-6Z', { f: P.white, pr: 1 }) + K.path('M-19,58L22,54M-19,66L22,62', { s: P.accent, w: 5 }); }
function spoon() { return K.g(K.line(0, 4, 42, 62, { w: 10 }) + K.line(0, 4, 42, 62, { w: 4, s: P.metal }) + K.ell(48, 70, 17, 10, { f: P.metal, w: 5 })); }
function plate() { return K.ell(0, 6, 38, 9, { f: P.white, w: 5 }) + K.path('M-18,2L-14,-26L20,-20L22,2Z', { f: '#f3d79b', w: 5 }) + K.path('M-14,-26L20,-20L21,-10L-15,-16Z', { f: P.white, w: 4 }) + K.circ(4, -28, 6, { f: P.accent, w: 4 }); }
function blueBeak(b) { var j = b.el.querySelector('.hd'); if (!j) return; var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = K.path('M44,-117C55,-112 59,-102 54,-86C50,-93 46,-96 40,-96C44,-102 45,-110 44,-117Z', { f: DYE, w: 4 }); j.appendChild(g); }
function perch(x, y) { return K.line(x - 62, y + 12, x + 62, y + 12, { w: 16 }) + K.line(x - 62, y + 12, x + 62, y + 12, { w: 7, s: P.wood }) + K.path('M' + (x - 50) + ',' + (y + 8) + 'L' + (x - 50) + ',-20M' + (x + 50) + ',' + (y + 8) + 'L' + (x + 50) + ',-20', { w: 3.5 }); }

/* ---------- small helpers ---------- */
/* after a tap with a finger or mouse, drop the focus box; the keyboard keeps it */
function quiet(n) { n.el.addEventListener('pointerup', function () { setTimeout(function () { n.el.blur(); }, 30); }); return n; }
function ring(x, y) { return '<g class="ring"><circle cx="' + x + '" cy="' + y + '" r="50"/><circle cx="' + x + '" cy="' + y + '" r="50"/></g>'; }
function dropSVG(z) { return K.g(K.path('M0,-12C8,-1 9,4 7,8C5,13 -5,13 -7,8C-9,4 -8,-1 0,-12Z', { f: '#d5f1f5', w: 4 }), { sc: z || 1 }); }
function drop(s, x, y0, y1, o) { o = o || {}; var d = s.add(dropSVG(o.sc), o.layer || 'fx'); d.set({ x: x, y: y0 }); return s.tween(o.ms || Math.max(160, Math.sqrt(y1 - y0) * 34), function (k) { d.set({ y: K.lerp(y0, y1, k * k) }); }, 'lin').then(function () { d.del(); }); }
function splash(s, x, y) { for (var i = 0; i < 9; i++) (function (i) { var d = s.add(dropSVG(1.1), 'fx'), vx = (i - 4) * 20; s.tween(600, function (k) { d.set({ x: x + vx * k, y: y - 90 * Math.sin(k * 3.14) }); }, 'lin').then(function () { d.del(); }); })(i); }
/* water going off slowly: thin curling lines, never a cloud */
function vapour(s, x, y, w, layer) { var q = 0, on = true, off = s.tick(function (t, dt) { q -= dt; if (q > 0) return; q = .16; var n = s.add(K.path('M0,0C-8,-10 8,-18 0,-28C-8,-38 6,-44 2,-52', { s: P.paper, w: 5 }), layer || 'fx'), xx = x + (Math.random() - .5) * w; s.tween(900, function (k) { n.set({ x: xx, y: y - k * 70, op: .8 * (1 - k) }); }, 'lin').then(function () { n.del(); }); }); return function () { if (on) { on = false; off(); } }; }
function steamer(s, x, y) { return vapour(s, x, y, 50); }
function steamUp(s, x, y) { s.sfx.fizz(); var n = 0; s.tick(function () { if (n++ % 9 || n > 260) return; var c = s.add(K.circ(0, 0, 13, { f: P.white, w: 3.5, s: P.metal2 }), 'fx'), d = (Math.random() - .5) * 70; s.tween(800, function (k) { c.set({ x: x + d * k, y: y - 80 * k, sc: .5 + k * 1.3, op: 1 - k }); }, 'out').then(function () { c.del(); }); }); }
function thought(s, x, y, svg, z) { var n = s.add(K.g(K.circ(0, 0, 104, { f: P.white, w: 5, dash: '12 10' }) + svg, { x: x, y: y, sc: z || 1 }), 'fx'); n.pop(); return n; }
function rays(x, y, z) { var q = ''; for (var i = 0; i < 16; i++) { var a = i / 16 * 6.283; q += K.line(Math.cos(a) * 92, Math.sin(a) * 92, Math.cos(a) * (i % 2 ? 122 : 140), Math.sin(a) * (i % 2 ? 122 : 140), { w: 8, s: P.hi }); } return K.g(K.circ(0, 0, 84, { f: P.hi, w: 0, o: .4 }) + q, { x: x, y: y + 78 * (z ? 0 : 1), sc: z || 1 }); }
function leader(x1, y1, x2, y2) { return K.line(x1, y1, x2, y2, { w: 5 }) + K.circ(x2, y2, 6, { f: P.ink, w: 0 }); }
/* small square crystals heaped in an ellipse */
function crystals(x, y, rx, ry, n, seed, z) { var r = K.rnd(seed || 2), q = ''; z = z || 1; for (var i = 0; i < n; i++) { var a = r() * 6.283, d = Math.sqrt(r()), w = (7 + r() * 6) * z; q += K.g(K.rect(-w / 2, -w / 2, w, w, { f: '#fff', w: 2.2, s: '#8aa3a7' }), { x: x + Math.cos(a) * d * rx, y: y + Math.sin(a) * d * ry, rot: Math.round(r() * 90) }); } return q; }

/* ---------- the dish: rim at 0,0; foot at y 62; 260 wide ---------- */
function dish(lev, crust, c) {
  var s = K.path('M-130,0C-124,40 -84,60 -56,62L56,62C84,60 124,40 130,0Z', { f: '#2f6f78', pr: 1 }) + K.shade('M30,20L128,6C122,40 84,60 56,62L20,62Z', 2) + K.ell(0, 0, 130, 32, { f: '#21505a' }) + K.ell(0, 13, 84, 16, { s: '#3f8c95', w: 5 }) + K.ell(0, 13, 48, 9, { s: '#3f8c95', w: 4 });
  if (crust > 0) s += crystals(0, 13, 92, 15, Math.round(95 * crust), 7, 1) + crystals(0, 11, 62, 10, Math.round(55 * crust), 4, 1.05);
  if (lev > 0) { var rx = K.lerp(62, 118, lev), y = K.lerp(15, 4, lev); s += K.ell(0, y, rx, rx * .235, { f: c || '#bfe9f0', s: '#eafbff', w: 4, o: c ? .95 : .42 }) + K.path('M' + (-rx * .7).toFixed(1) + ',' + (y - 3) + 'q' + (rx * .3).toFixed(1) + ',-10 ' + (rx * .62).toFixed(1) + ',-10', { s: '#fff', w: 5, o: .9 }); }
  return s + K.path('M-122,6C-114,36 -92,50 -74,54', { s: '#fff', w: 5, o: .35 });
}
function dishNode(s, x, y, z) { var n = s.add(K.g('<g class="dd">' + dish(1, 0) + '</g>', { x: x, y: y, sc: z })); n.lev = function (l, c) { n.q('.dd').innerHTML = dish(l, c); return n; }; return n; }
function shine(x, y) { return K.path('M' + (x - 62) + ',' + (y - 8) + 'q24,-12 52,-12M' + (x + 20) + ',' + (y + 12) + 'q20,0 34,-6', { s: '#fff', w: 6 }) + [[-84, 20], [-40, 40], [36, 38], [82, 22]].map(function (q) { return K.g(dropSVG(.7), { x: x + q[0], y: y + q[1] }); }).join(''); }
function hotplate(x, y, on, w) { w = w || 180; return K.rect(x - w / 2, y - 34, w, 34, { f: P.metal, pr: 1, r: 6 }) + K.rect(x - w / 2 + 12, y - 44, w - 24, 11, { f: on ? '#e2572f' : P.metal2, r: 4 }) + K.circ(x + w / 2 - 24, y - 16, 9, { f: P.ink, w: 0 }) + K.circ(x - w / 2 + 24, y - 16, 7, { f: on ? P.accent : P.metal2, w: 4 }); }
function saltBag(x, y, s, w) { return K.g(K.path('M-44,0L-48,-92L-30,-112L30,-112L48,-92L44,0Z', { f: '#ecd9ae', pr: 1 }) + K.shade('M16,-112L30,-112L48,-92L44,0L12,0Z', 2) + K.path('M-30,-112L-34,-128L34,-128L30,-112', { f: '#ecd9ae', w: 5 }) + K.rect(-36, -84, 72, 62, { f: P.white, w: 4 }) + K.text('SALT', 0, w ? -58 : -44, { size: w ? 24 : 27, font: 'sign', f: P.blue, cls: 'deco' }) + (w ? K.text(w, 0, -32, { size: 27, cls: s < .7 ? 'deco' : '' }) : ''), { x: x, y: y, sc: s || 1 }); }

/* ---------- the cliff ---------- */
function cliffFoot() {
  var face = 'M392,486L380,410L402,350L384,270L410,210L398,168L1330,168L1330,486Z', st = '', i, j, x0 = 430, x1 = 606, n = 5, h = 302 / n;
  for (i = 0; i < n; i++) { var a = i % 2 ? x1 : x0, b = i % 2 ? x0 : x1, y = 472 - i * h, d = 'M' + a + ',' + y; for (j = 1; j <= 11; j++) d += 'L' + (a + (b - a) * (j - 1) / 11).toFixed(1) + ',' + (y - h * j / 11).toFixed(1) + 'L' + (a + (b - a) * j / 11).toFixed(1) + ',' + (y - h * j / 11).toFixed(1); st += K.path(d + 'L' + b + ',' + (y - h + 13) + 'L' + a + ',' + (y + 13) + 'Z', { f: '#dccfa8', w: 4 }) + K.path('M' + a + ',' + (y - 26) + 'L' + b + ',' + (y - h - 26), { w: 3 }); }
  return L.sky('dusk', { mx: 250, my: 352 }) + [[1040, 46, 1.3], [1210, 88, 1.2]].map(function (q) { return K.cloud(q[0], q[1], q[2], { f: '#8d8a8c', dark: 1 }); }).join('') + K.cloud(330, 96, .8, { f: '#f3cfa2' }) + K.sea(404, 500, '#3f7f86') + K.path(face, { f: '#a98a63', pr: 1 }) + K.shade('M1000,168L1330,168L1330,486L1000,486C1020,380 980,280 1000,168Z', 1) +
    [228, 296, 360, 424].map(function (y, i) { return K.path('M' + (392 + i % 2 * 6) + ',' + y + 'C620,' + (y + 16) + ' 900,' + (y - 14) + ' 1330,' + (y + 8), { w: 4, o: .3 }); }).join('') + K.path('M392,188L390,166C600,156 1000,160 1330,162L1330,184C1100,196 900,180 740,192S480,182 392,188Z', { f: P.grass, pr: 1 }) +
    K.tent(660, 166, 84, 74, { door: false }) + [420, 600, 890, 1010, 1150].map(function (x) { return K.line(x, 164, x, 88, { w: 6 }); }).join('') + lanternRow(420, 90, 600, 90, 4) + lanternRow(600, 90, 890, 90, 5) + lanternRow(890, 90, 1150, 90, 5) + st + K.flags(472, 300, { f: '#9a9c90' }) +
    K.ell(380, 560, 90, 14, { f: '#e0a374', w: 4, o: .8 }) + K.ell(860, 620, 130, 16, { f: '#e0a374', w: 4, o: .8 });
}
function lanternRow(x1, y1, x2, y2, n) { var s = K.path('M' + x1 + ',' + y1 + 'Q' + (x1 + x2) / 2 + ',' + ((y1 + y2) / 2 + 36) + ' ' + x2 + ',' + y2, { w: 4 }), cs = [P.hi, P.accent, '#f6c98a']; for (var i = 1; i < n; i++) { var t = i / n, x = K.lerp(x1, x2, t), y = K.lerp(y1, y2, t) + 72 * t * (1 - t); s += K.ell(x, y + 15, 11, 14, { f: cs[i % 3], w: 4, cls: 'blk b' + i % 4 }); } return s; }
function lantern(x, y, s, lit) { return K.g(K.line(0, -200, 0, -44, { w: 5 }) + (lit ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { var a = i / 12 * 6.283; return K.line(Math.cos(a) * 62, Math.sin(a) * 62 + 4, Math.cos(a) * 88, Math.sin(a) * 88 + 4, { s: P.hi, w: 8 }); }).join('') : '') + K.path('M-18,-38C-50,-26 -50,34 -18,46L18,46C50,34 50,-26 18,-38Z', { f: lit ? P.hi : P.accent, pr: 1 }) + K.path('M-6,-38C-20,-20 -20,28 -6,46M8,-38C22,-20 22,28 8,46', { w: 3.5 }) + K.rect(-20, -46, 40, 10, { f: P.ink, w: 3 }) + K.rect(-20, 44, 40, 10, { f: P.ink, w: 3 }) + K.path('M0,54l0,26M-7,54l-2,20M7,54l2,20', { w: 4, s: P.accent2 }), { x: x, y: y, sc: s || 1 }); }
function cellarDoor(x, y, open) { return K.path('M-56,0L-56,-72C-56,-130 56,-130 56,-72L56,0Z', { f: P.stone, pr: 1, tr: 'translate(' + x + ',' + y + ')' }) + K.g(open ? K.path('M-40,0L-40,-68C-40,-108 40,-108 40,-68L40,0Z', { f: P.night2 }) + K.path('M-28,-6l56,0M-22,-20l44,0M-16,-34l32,0', { w: 5, s: P.stone2 }) + K.path('M-40,0L-40,-68C-46,-90 -66,-90 -70,-70L-70,10Z', { f: P.accent }) : K.path('M-40,0L-40,-68C-40,-108 40,-108 40,-68L40,0Z', { f: P.accent }) + K.path('M-14,0L-14,-96M14,0L14,-96', { w: 4 }) + K.path('M-40,-20L30,-20M-40,-62L30,-62', { w: 7 }) + K.circ(26, -42, 6, { f: P.hi, w: 4 }), { x: x, y: y }) + K.tag('CELLAR', x, y - 130, { size: 22, font: 'sign', bg: P.ink, f: P.hi, tcls: 'deco' }); }
/* brass boiler: stands on x,y. 120 wide, 170 tall with its chimney */
function boiler(x, y, s, v, o) { o = o || {}; var b = '#d9a441'; return K.g(K.path('M14,-120L16,-176L42,-176L44,-112Z', { f: '#3a474b', pr: 1 }) + K.rect(8, -186, 42, 14, { f: '#3a474b' }) + K.path('M-54,-12L-54,-92C-54,-136 54,-136 54,-92L54,-12Z', { f: b, pr: 1 }) + K.shade('M18,-123C40,-120 54,-110 54,-92L54,-12L18,-12Z', 2) + K.path('M-54,-92L54,-92M-54,-34L54,-34', { w: 5 }) + [-42, -14, 14, 42].map(function (q) { return K.circ(q, -84, 2.5, { f: P.ink, w: 0 }) + K.circ(q, -42, 2.5, { f: P.ink, w: 0 }); }).join('') + K.rect(-62, -14, 124, 16, { f: P.ink, r: 3 }) + (o.port ? K.circ(0, -63, 23, { f: P.glass, w: 6 }) : K.gauge(0, -64, 21, { v: v, lo: 0, hi: 10, ticks: 4 })) + K.rect(-20, -30, 40, 16, { f: v ? '#ec7f37' : P.night2, w: 4 }), { x: x, y: y, sc: s || 1 }); }
function portSalt(x, y, s, k) { if (k <= 0) return ''; return K.g('<clipPath id="ps3"><circle cx="0" cy="-63" r="20"/></clipPath><g clip-path="url(#ps3)">' + K.rect(-24, -43 - 36 * k, 48, 40, { f: '#fff', w: 3, s: '#8aa3a7' }) + crystals(0, -42 - 34 * k, 18, 4, 14, 3, .8) + '</g>', { x: x, y: y, sc: s }); }
/* the lift car: floor at x,y; 140 wide, 170 tall, with its rails */
function liftCar(x, y, s, o) { o = o || {}; var rl = o.top ? K.path('M-84,14L-84,-210M84,14L84,-210M-96,-210L96,-210', { w: 15 }) + K.path('M-84,14L-84,-210M84,14L84,-210M-96,-210L96,-210', { w: 6, s: P.metal }) : K.path('M-84,0L-84,-476M84,0L84,-476M-96,-476L96,-476', { w: 15 }) + K.path('M-84,0L-84,-476M84,0L84,-476M-96,-476L96,-476', { w: 6, s: P.metal }), top = o.top ? -210 : -476; for (var q = top + 46, i = 0; q < -10; q += 54, i++) rl += K.path('M-84,' + q + 'L84,' + (q + 30), { w: 4, o: .6 }); return K.g(rl + K.line(0, top, 0, -168, { w: 5 }) + K.circ(0, top, 24, { f: P.accent2, pr: 1 }) + K.circ(0, top, 6, { f: P.ink, w: 0 }) + K.rect(-70, -150, 140, 150, { f: '#5f3a22', o: .9, w: 5 }) + K.path('M-84,-148L-60,-178L60,-178L84,-148Z', { f: P.accent, pr: 1 }) + K.path('M-84,-148q14,16 28,0t28,0t28,0t28,0t28,0t28,0', { f: P.paper, w: 4 }) + K.rect(-76, -76, 152, 72, { f: o.q ? '#2f5a60' : '#2f7f86', pr: 1, r: 3 }) + (o.q ? K.text('Q', 0, -14, { size: 84, font: 'sign', f: P.paper }) : [-50, -25, 0, 25, 50].map(function (v) { return K.line(v, -72, v, -8, { w: 4 }); }).join('')) + K.rect(-86, -6, 172, 14, { f: P.wood, pr: 1 }) + (o.top ? K.path('M-66,8L66,8L84,44L-84,44Z', { f: P.wood, pr: 1 }) + K.path('M-72,20L72,20M-78,32L78,32', { w: 3 }) : ''), { x: x, y: y, sc: s }); }
function cliffTop(t) { var n = t === 'night'; return L.sky(t, { mx: n ? 1100 : 250, my: n ? 110 : 372, stars: 70 }) + K.sea(430, 560, n ? '#1f5f6b' : '#3f7f86') + K.grass(530, 240, { f: n ? '#3f6b4c' : '#7d9450', seed: 5 }) + [80, 340, 940, 1230].map(function (x) { return K.line(x, 540, x, 24, { w: 9 }); }).join('') + lanternRow(-60, 30, 80, 30, 3) + lanternRow(80, 30, 340, 30, 5) + lanternRow(340, 30, 940, 30, 11) + lanternRow(940, 30, 1230, 30, 5); }
function cake(cut) { return K.ell(0, -4, 78, 13, { f: P.metal }) + K.rect(-62, -52, 124, 48, { f: '#f6dfae', pr: 1, r: 6 }) + K.path('M-62,-44q12,20 24,2t26,2t26,-2t24,2t24,-4l0,-8l-124,0Z', { f: P.white, w: 4 }) + K.rect(-44, -94, 88, 42, { f: '#eea98f', pr: 1, r: 6 }) + K.path('M-44,-86q11,18 22,2t22,2t22,-2t22,-2l0,-8l-88,0Z', { f: P.white, w: 4 }) + K.rect(-26, -128, 52, 34, { f: '#f6dfae', pr: 1, r: 5 }) + K.path('M-26,-122q9,14 17,2t17,0t18,0l0,-8l-52,0Z', { f: P.white, w: 4 }) + [-14, 2, 18].map(function (x) { return K.circ(x, -134, 7, { f: P.accent, w: 4 }); }).join('') + [-46, -16, 16, 46].map(function (x) { return K.circ(x, -22, 5, { f: P.accent2, w: 3 }); }).join('') + (cut ? K.path('M20,-52L62,-52L62,-4L34,-4Z', { f: '#5f3a22', w: 4 }) + K.path('M20,-52L34,-4L34,-30Z', { f: '#f3c04b', w: 4 }) : ''); }
function trolley(x, y, s) { return K.g(K.g(cake(), { y: -66 }) + K.rect(-82, -68, 164, 14, { f: P.wood, pr: 1 }) + K.path('M-70,-54L-70,-14M70,-54L70,-14M-70,-28L70,-28', { w: 7 }) + K.circ(-70, -10, 11, { f: P.metal, w: 5 }) + K.circ(70, -10, 11, { f: P.metal, w: 5 }), { x: x, y: y, sc: s }); }
function cakeTable(x, y, s, cut) { return K.g(K.rect(cut ? -142 : -92, -60, cut ? 234 : 184, 15, { f: P.wood, pr: 1, r: 3 }) + K.path('M' + (cut ? -126 : -78) + ',-46L' + (cut ? -126 : -78) + ',20M78,-46L78,20', { w: 13 }) + K.path('M-88,-46L88,-46L82,-14q-14,12 -27,0t-27,0t-28,0t-27,0t-27,0t-28,0Z', { f: P.paper, pr: 1 }) + K.g(cake(cut), { x: cut ? 12 : 22, y: -60, sc: cut ? .96 : .86 }) + (cut ? '' : K.g(K.path('M-24,0L-27,-58L-14,-72L16,-72L27,-58L24,0Z', { f: P.white, pr: 1 }) + K.path('M-27,-44L27,-44L26,-18L-26,-18Z', { f: P.rose, w: 4 }) + K.text('ICING\nSUGAR', 0, -33, { size: 12.5, cls: 'deco' }), { x: -66, y: -60, sc: 1.2 })), { x: x, y: y, sc: s }); }
function barrelTop(x, y) { return K.g(K.path('M-44,0L44,0C54,30 54,60 50,100L-50,100C-54,60 -54,30 -44,0Z', { f: P.wood, pr: 1 }) + K.path('M-50,32L50,32', { w: 8 }) + K.ell(0, 0, 44, 9, { f: P.wood2 }), { x: x, y: y }); }

/* ---------- the cellar ---------- */
function cellar(o) { var s = K.rect(-40, -40, 1360, 640, { f: '#6d8f8b', w: 0 }), r = K.rnd(11), y, x, i = 0; for (y = 44; y < 590; y += 62, i++) for (x = -120 + (i % 2) * 70; x < 1320; x += 140) { var k = r(); if (k > .72) s += K.rect(x + 4, y + 4, 132, 54, { f: k > .86 ? '#7c9d97' : '#5f817e', w: 0, r: 8 }); s += K.path('M' + x + ',' + (y + 6) + 'l0,50M' + (x + 6) + ',' + y + 'l128,0', { w: 3, o: .28 }); }
  return s + K.fade(-40, 430, 1360, 160, { dir: 'up', o: .18, gap: 18 }) + K.flags(584, 200, { f: '#9b957f' }) + K.rect(-40, -40, 1360, 74, { f: P.wood2, pr: 1 }) + [110, 400, 880, 1170].map(function (x) { return K.rect(x - 24, -40, 48, 92, { f: P.wood, pr: 1 }); }).join('') + K.path('M150,584L150,330C150,180 -90,180 -90,330L-90,584Z', { f: '#37504f' }) + K.path('M150,584L150,330C150,180 -90,180 -90,330', { w: 30, s: P.ink }) + K.path('M150,584L150,330C150,180 -90,180 -90,330', { w: 20, s: P.stone }) + [0, 1, 2, 3].map(function (i) { return K.rect(-60 + i * 4, 560 - i * 54, 196 - i * 8, 54, { f: P.stone2, w: 4 }); }).join('') +
    (o && o.lamp ? '<path d="M600,128L680,128L860,584L420,584Z" fill="' + P.hi + '" opacity=".18"/>' + K.line(640, 30, 640, 60, { w: 5 }) + K.path('M620,62L660,62L668,78L612,78Z', { f: P.ink, w: 4 }) + K.rect(618, 78, 44, 46, { f: P.hi, w: 5, r: 8 }) + K.path('M640,116C630,108 634,98 640,90C646,98 650,108 640,116Z', { f: P.accent, w: 3 }) + K.rect(610, 122, 60, 12, { f: P.ink, w: 3 }) : ''); }
function sideBarrels() { return barrel('P', 1086, 590, 1.25, 0, 1) + barrel('Q', 1232, 590, 1.25, 0, 1) + barrel('R', 1160, 420, 1.2, 0, 1); }
/* chalk letter, and a pale mark where the label was */
function barrel(k, x, y, s, cross, deco) { return K.g(K.barrel(0, 0, 1) + K.g(K.rect(-17, -18, 34, 36, { f: '#dba671', w: 0 }) + K.path('M-17,-18L-6,-18L-17,-8Z', { f: P.paper, w: 2.5 }), { x: -25, y: -65, rot: -6 }) + K.text(k, cross ? 0 : 20, cross ? -101 : -49, { size: cross ? 34 : 46, font: 'sign', f: '#fffaf0', cls: deco ? 'deco' : '' }) + (cross ? K.path('M-30,-86L30,-10M30,-86L-30,-10', { s: '#fffaf0', w: 9 }) : ''), { x: x, y: y, sc: s }); }
function stand(x, y, w) { return K.rect(x, y, w, 16, { f: P.wood2, pr: 1 }) + [x + 20, x + w - 38].map(function (q) { return K.rect(q, y + 16, 18, 184, { f: P.wood2, pr: 1 }); }).join(''); }
function plank(x, y, w) { return K.rect(x, y, w, 20, { f: P.wood, pr: 1, r: 3 }) + K.shadeR(x + w * .6, y + 2, w * .4 - 2, 16, 1) + K.rect(x + 34, y + 20, 22, 130, { f: P.wood2, pr: 1 }) + K.rect(x + w - 56, y + 20, 22, 130, { f: P.wood2, pr: 1 }); }
function waterJar(z) { return K.jar(0, 0, z, { lid: false, c: WATER, lev: .78 }); }

/* ---------- the model of salty water: one fixed, close, random packing ---------- */
function pack(w, h, r, seed) { var rn = K.rnd(seed), n = Math.floor(.84 * w * h / (Math.PI * r * r)), A = [], i, j, q; for (i = 0; i < n; i++) A.push([rn() * w, rn() * h]); for (q = 0; q < 420; q++) for (i = 0; i < n; i++) { for (j = i + 1; j < n; j++) { var dx = A[j][0] - A[i][0], dy = A[j][1] - A[i][1], d = Math.hypot(dx, dy) || .01; if (d < 2 * r) { var k = (2 * r - d) / 2 / d; A[i][0] -= dx * k; A[i][1] -= dy * k; A[j][0] += dx * k; A[j][1] += dy * k; } } A[i][0] = K.clamp(A[i][0], 0, w); A[i][1] = K.clamp(A[i][1], 0, h); } return A; }
function model(s, cx, cy, R) { var r = 17.4, W = R * 2 + 40, A = pack(W, W, r, 8).map(function (p) { return [p[0] - W / 2, p[1] - W / 2]; }), T = [[-78, -74], [30, -96], [-12, -8], [88, -20], [-92, 46], [44, 78], [-34, 104]], S = []; T.forEach(function (t) { var b = -1, bd = 1e9; A.forEach(function (p, i) { var d = Math.hypot(p[0] - t[0], p[1] - t[1]); if (d < bd && S.every(function (k) { return Math.hypot(A[k][0] - p[0], A[k][1] - p[1]) > r * 3.6; })) { bd = d; b = i; } }); if (b >= 0) S.push(b); });
  var h = A.map(function (p, i) { var y = S.indexOf(i) >= 0; return K.g(K.circ(0, 0, r - 1.6, { f: y ? '#eaa836' : P.blue, w: 3.5 }) + '<path d="M-8,-3A9,9 0 0,1 0,-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>', { x: p[0], y: p[1] }); }).join('');
  var n = { svg: K.path('M430,362L' + (cx - R * .8) + ',' + (cy - R * .6) + 'M430,374L' + (cx - R * .72) + ',' + (cy + R * .7), { w: 4 }) + '<clipPath id="mdl"><circle cx="0" cy="0" r="' + R + '"/></clipPath>' + K.g(K.circ(0, 0, R + 8, { f: P.wood, pr: 1 }) + K.circ(0, 0, R, { f: '#e6f4f4', w: 0 }) + '<g clip-path="url(#mdl)">' + h + '</g>' + K.circ(0, 0, R, { w: 7 }), { x: cx, y: cy }) };
  var best = function (f) { var b = null, bd = 1e9; A.forEach(function (p, i) { if (Math.hypot(p[0], p[1]) > R - r) return; var d = f(p, i); if (d < bd) { bd = d; b = p; } }); return [b[0] + cx, b[1] + cy]; }; MODEL = { s: best(function (p, i) { return S.indexOf(i) < 0 ? 1e9 : Math.hypot(p[0] - 110, p[1] - 10); }), w: best(function (p, i) { return S.indexOf(i) >= 0 ? 1e9 : Math.hypot(p[0] - 90, p[1] + 80); }) }; return n.svg; }
var MODEL;

/* ---------- beat 6 and 7 ---------- */
function notebook(x, y) { return K.rect(x, y, 340, 310, { f: P.white, pr: 1, r: 6 }) + K.rect(x - 2, y, 344, 310, { w: 5, r: 6 }) + K.text('More of our salty', x + 16, y + 34, { size: 25, a: 'l' }) + K.text('mix, boiling in', x + 16, y + 64, { size: 25, a: 'l' }) + K.text('a beaker', x + 16, y + 94, { size: 25, a: 'l' }) +
    K.g(K.beaker(0, 0, .72, { c: WATER, lev: .6 }) + K.thermo(4, -8, .42, { h: 130, t: 80 }), { x: x + 292, y: y + 96 }) + K.g(K.line(0, 0, 32, -24, { w: 8 }) + K.line(0, 0, 32, -24, { w: 3, s: P.metal }) + K.ell(-10, 6, 15, 8, { f: P.metal, w: 4 }) + crystals(-10, 2, 10, 4, 10, 3, .6), { x: x + 222, y: y + 88 }) +
    K.grid(x + 6, y + 108, [['Minutes\nof boiling', 156], ['Temperature', 172]], [['1', '100 °C'], ['10', '101 °C'], ['20', '102 °C']], { rh: 44, hh: 58, size: 28, hs: 24 }) + K.path('M' + (x + 40) + ',' + (y - 10) + 'l0,20M' + (x + 90) + ',' + (y - 10) + 'l0,20M' + (x + 250) + ',' + (y - 10) + 'l0,20M' + (x + 300) + ',' + (y - 10) + 'l0,20', { w: 7 }); }
function clock(x, y, r, min) { var s = K.circ(x, y, r, { f: P.white, pr: 1 }), i, a; for (i = 0; i < 12; i++) { a = i / 12 * 6.283; s += K.line(x + Math.sin(a) * r * .84, y - Math.cos(a) * r * .84, x + Math.sin(a) * r * .68, y - Math.cos(a) * r * .68, { w: i % 3 ? 3 : 5 }); } a = min / 60 * 6.283; if (min > 0) s += K.path('M' + x + ',' + y + 'L' + x + ',' + (y - r * .6) + 'A' + r * .6 + ',' + r * .6 + ' 0 0,1 ' + (x + Math.sin(a) * r * .6) + ',' + (y - Math.cos(a) * r * .6) + 'Z', { f: P.accent, w: 0, o: .55 }); return s + K.line(x, y, x + Math.sin(a) * r * .74, y - Math.cos(a) * r * .74, { w: 6, s: P.accent }) + K.circ(x, y, 6, { f: P.ink, w: 0 }) + K.rect(x - 8, y - r - 16, 16, 13, { f: P.metal, w: 4 }); }
function boilBeaker(x, y, z, k, read) { return K.g(K.thermo(8, -14, .78, { h: 190, t: 100, hi: 108 }), { x: x, y: y }) + K.beaker(x, y, 1.02, { c: WATER, lev: .74 }).replace('opacity=".75"', 'opacity=".25"').replace('fill="' + WATER + '"', 'fill="' + WATER + '" opacity=".6"'); }
function bubbler(s, x, y) { var q = 0; s.tick(function (t, dt) { q -= dt; if (q > 0) return; q = .11; var r = 4 + Math.random() * 5, n = s.add(K.circ(0, 0, r, { f: '#fff', w: 2.5 }), 'mid'), xx = x + (Math.random() - .5) * 60; s.tween(620, function (k) { n.set({ x: xx + Math.sin(k * 9) * 4, y: y - 8 - k * 62, op: k > .9 ? 0 : 1 }); }, 'lin').then(function () { n.del(); }); }); vapour(s, x, y - 104, 60, 'mid'); }
function lowBeaker(x, y, k) { return K.beaker(x, y, .72, { c: WATER, lev: .14 }) + K.tag(k, x, y - 42, { size: 26, font: 'sign' }); }
function graph() {
  var A = K.axes({ bg: false, x: 404, y: 378, w: 300, h: 270, x0: 0, x1: 20, y0: 98, y1: 104, xt: [0, 5, 10, 15, 20], yt: [98, 99, 100, 101, 102, 103, 104], xl: 'minutes of boiling', yl: 'temperature (°C)', grid: true, yoff: 74 }), ch = '#f4ead2', cq = '#8fd8e6', cr = '#ffc061', X = A.X, Y = A.Y;
  function dots(pts, c, z) { return pts.map(function (p) { return K.circ(X(p[0]), Y(p[1]), z || 9, { f: c, w: 4, s: '#26363a' }); }).join(''); }
  var Q = [[1, 100], [10, 100], [20, 100]], R = [[1, 100], [10, 101], [20, 102]];
  var svg = K.rect(300, 72, 440, 390, { f: P.wood, pr: 1, r: 6 }) + K.rect(310, 82, 420, 370, { f: '#2c4044', w: 4 }) + A.svg.split(P.ink).join(ch) + K.text('this scale starts at 98', 560, 366, { size: 25, f: ch }) + '<g class="ln">' + A.line(R, { c: cr, w: 7 }) + A.line(Q, { c: cq, w: 7 }) + '</g>' + K.circ(X(1), Y(100), 14, { f: cr, w: 4, s: '#26363a' }) + dots(R.slice(1), cr, 10) + dots(Q, cq, 9) + K.tag('R', X(15), Y(101.5), { size: 30, font: 'sign', bg: cr }) + K.tag('Q', X(15), Y(100), { size: 30, font: 'sign', bg: cq });
  function H(x, v, y0, h, t, ty) { return { x: X(x), y: Y(v), y0: y0, h: h, text: t, label: t, ty: ty }; }
  return { svg: svg, draw: function () {}, hits: [H(1, 100, Y(100) - 45, 90, 'Q and R: 1 min, 100 °C', 146), H(10, 101, Y(101) - 68, 90, 'R: 10 min, 101 °C', 146), H(10, 100, Y(100) - 23, 78, 'Q: 10 min, 100 °C', 146), H(20, 102, Y(102) - 45, 90, 'R: 20 min, 102 °C', 146), H(20, 100, Y(100) - 45, 90, 'Q: 20 min, 100 °C', 146)] };
}
function pipe(pts) { return K.pline(pts, { w: 21 }) + K.pline(pts, { w: 11, s: '#d9a441' }); }
function pipePts(k) { return k === 'P' ? [[796, 180], [796, 216], [840, 238]] : k === 'Q' ? [[880, 180], [880, 222]] : [[964, 180], [964, 216], [920, 238]]; }
function pipeFlow(pts, k) { var L_ = 0, i, d = []; for (i = 1; i < pts.length; i++) { d.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); L_ += d[i - 1]; } var go = L_ * Math.min(1, k * 2), out = [pts[0]]; for (i = 1; i < pts.length && go > 0; i++) { var f = Math.min(1, go / d[i - 1]); out.push([K.lerp(pts[i - 1][0], pts[i][0], f), K.lerp(pts[i - 1][1], pts[i][1], f)]); go -= d[i - 1]; } return K.pline(out, { w: 8, s: WATER }) + (k > .5 ? K.pline([[880, 304], [880, K.lerp(304, 352, k * 2 - 1)]], { w: 8, s: WATER }) : ''); }
/* the round glass in the engine pipe: water boils away and leaves what was in it */
function portView(x, y, k, salt) { var top = y + 32 - 44 * Math.min(1, k * 2.4), low = k > .42 ? top + 30 * (k - .42) / .58 : top; return '<clipPath id="pv3"><circle cx="' + x + '" cy="' + y + '" r="32"/></clipPath><g clip-path="url(#pv3)">' + K.rect(x - 34, low, 68, 80, { f: WATER, w: 3, s: '#fff' }) + (salt > .2 ? crystals(x, y + 24, 30, 9, Math.round(44 * salt), 5, .9) + crystals(x - 26, y, 6, 24, Math.round(18 * salt), 6, .9) + crystals(x + 26, y, 6, 24, Math.round(18 * salt), 9, .9) : '') + '</g>'; }

/* ---------- beat 8 ---------- */
function specks(n, rx, ry, seed, z) { var r = K.rnd(seed), s = ''; for (var i = 0; i < n; i++) { var a = r() * 6.283, d = Math.sqrt(r()) * .94; s += '<circle cx="' + (Math.cos(a) * d * rx).toFixed(1) + '" cy="' + (Math.sin(a) * d * ry).toFixed(1) + '" r="' + ((1.3 + r() * 1.5) * (z || 1)).toFixed(1) + '"/>'; } return '<g fill="#fff">' + s + '</g>'; }
function lidDrops(n, rx, ry, seed, z) { var r = K.rnd(seed), s = ''; for (var i = 0; i < n; i++) { var a = r() * 6.283, d = Math.sqrt(r()) * .9, q = (3 + r() * 1.6) * (z || 1); s += K.g(K.ell(0, 0, q * 1.25, q, { f: '#b9e2ea', w: 1.6, s: '#eafbff' }) + '<circle cx="' + (-q * .4).toFixed(1) + '" cy="' + (-q * .3).toFixed(1) + '" r="' + (q * .28).toFixed(1) + '" fill="#fff"/>', { x: Math.cos(a) * d * rx, y: Math.sin(a) * d * ry }); } return s; }
function drumCase(x, y, s, k, sp) { return K.g(K.path('M-98,-74L-98,-12C-98,22 98,22 98,-12L98,-74Z', { f: '#2b3438', pr: 1 }) + K.shade('M30,-50L98,-70L98,-12C98,4 66,12 30,15Z', 2) + K.path('M-98,-52C-98,-18 98,-18 98,-52', { w: 5, s: '#0f1d22' }) + K.path('M-70,-34l0,34M70,-34l0,34', { w: 15, s: '#8a5a2e' }) + K.ell(0, -76, 102, 38, { f: '#2b3438' }) + K.ell(0, -80, 98, 35, { f: '#1d2529', w: 4 }) + K.path('M-74,-92C-50,-106 -10,-110 20,-108', { s: '#55656b', w: 5 }) + K.g(sp ? specks(110, 92, 31, 5, .9) : '', { y: -80 }) + K.tag(k, 0, -6, { size: 38, font: 'sign' }), { x: x, y: y, sc: s }); }
/* a photo, 194 x 180 */
function photo(k) { var id = 'ph' + k + (photo.n = (photo.n || 0) + 1), T = k === 'T', r = K.rnd(4), rain = ''; for (var i = 0; i < 34; i++) rain += 'M' + (r() * 190).toFixed(0) + ',' + (r() * 150).toFixed(0) + 'l-5,14'; var sky = K.rect(0, 0, 190, 150, { f: '#6f8f93', w: 0 }) + K.cloud(50, 16, .5, { f: '#a9b9b6' }) + K.cloud(140, 12, .6, { f: '#a9b9b6' });
  var sc = T ? sky + K.rect(0, 56, 190, 30, { f: '#2f7f86', w: 0 }) + K.path('M0,58q12,-8 24,0t24,0t24,0t24,0t24,0t24,0t24,0t24,0', { s: P.paper, w: 3 }) + K.path('M70,92C64,76 78,64 72,46C82,52 82,38 92,28C97,36 104,20 119,12C121,24 132,14 147,8C146,22 158,18 172,22C169,32 184,36 196,42L196,92Z', { f: '#e9f4f2', w: 4 }) + K.path('M90,82C86,66 92,54 98,46M110,82C106,58 114,44 122,34M132,82C130,56 138,42 146,32M154,82C156,60 164,48 174,42', { w: 3.5, s: '#5fa7ad' }) + K.rect(-6, 82, 210, 22, { f: P.stone, w: 4 }) + K.path('M30,82l0,22M74,82l0,22M118,82l0,22M162,82l0,22', { w: 3 }) + K.path('M66,86C74,76 84,90 92,82S108,90 118,82S136,90 146,82S164,90 174,82L196,84L196,92L184,92L182,104L174,104L172,93L142,93L140,108L130,108L128,93L100,93L98,102L90,102L88,92Z', { f: '#e9f4f2', w: 3 }) + K.rect(0, 104, 190, 50, { f: '#85806e', w: 0 }) + [[60, 50], [82, 36], [70, 70], [104, 8], [48, 74], [90, 104], [56, 98]].map(function (q) { return K.g(dropSVG(.55), { x: q[0], y: q[1] }); }).join('')
    : sky + K.path('M-6,104L-6,52L20,30L48,52L48,104ZM48,104L48,62L74,42L100,62L100,104ZM100,104L100,48L128,24L156,48L156,104ZM156,104L156,62L178,44L204,62L204,104Z', { f: '#c98d5c', w: 4 }) + [[12, 62], [66, 70], [118, 60], [170, 70]].map(function (q) { return K.rect(q[0], q[1], 16, 18, { f: P.hi, w: 3 }); }).join('') + K.rect(0, 104, 190, 50, { f: '#a29c86', w: 0 }) + K.path('M0,118l190,0M0,136l190,0M40,104l-10,14M110,104l-6,14M160,118l8,18M70,118l-6,18', { w: 2, o: .4 }) + '<path d="' + rain + '" stroke="#eafbff" stroke-width="2.5" stroke-linecap="round"/>';
  return K.rect(0, 0, 194, 180, { f: P.white, pr: 1 }) + '<clipPath id="' + id + '"><rect x="6" y="6" width="182" height="142"/></clipPath><g clip-path="url(#' + id + ')">' + K.g(sc, { x: 2, y: 2 }) + K.g(K.path('M-46,-22L-46,8C-46,22 46,22 46,8L46,-22Z', { f: '#2b3438', w: 4 }) + K.ell(0, -22, 47, 17, { f: '#1d2529', w: 4 }) + K.g(lidDrops(13, 40, 12, 9, .9), { y: -22 }), { x: T ? 72 : 96, y: 128 }) + '</g>' + K.rect(6, 6, 182, 142, { w: 4 }) + K.text(k, 97, 174, { size: 27, font: 'sign' }); }
function lens(x, y) { return K.line(x + 8, y + 8, x + 20, y + 20, { w: 17, s: P.paper }) + K.circ(x, y, 17, { f: P.paper, w: 0 }) + K.line(x + 8, y + 8, x + 20, y + 20, { w: 9 }) + K.circ(x, y, 13, { f: '#eafbffcc', w: 5 }); }
function zoomView(k) { var R = 196, id = 'zv', c = k[0] === 'p' ? K.g(photo(k === 'ps' ? 'S' : 'T'), { x: -206, y: -192, sc: 2.13 }) : K.rect(-210, -210, 420, 420, { f: '#1d2529', w: 0 }) + K.path('M-150,-96C-80,-150 20,-160 90,-140', { s: '#55656b', w: 8 }) + (k === 'lt' ? specks(150, 190, 190, 5, 2.7) : ''); return K.g(k[0] === 'p' ? c : '<clipPath id="' + id + '"><circle r="' + R + '"/></clipPath>' + K.circ(0, 0, R + 8, { f: P.wood, pr: 1 }) + '<g clip-path="url(#' + id + ')">' + c + '</g>' + K.circ(0, 0, R, { w: 8 }) + K.tag('lid ' + (k === 'lt' ? 'T' : 'S') + ', now', 0, 160, { size: 30 }), { x: 640, y: 330 }); }
/* a drop of sea water on the lid dries: k 0 to 1 */
function dryDrop(k) { var q = 1 - k; return K.g('<clipPath id="dd3"><circle r="170"/></clipPath>' + K.circ(0, 0, 178, { f: P.wood, pr: 1 }) + '<g clip-path="url(#dd3)">' + K.rect(-180, -180, 360, 360, { f: '#1d2529', w: 0 }) + [[-60, -50, 78], [74, 20, 66], [-40, 84, 52]].map(function (d, i) { var z = d[2] * Math.sqrt(Math.max(0, q)); return (k > .55 ? crystals(d[0], d[1], d[2] * .5, d[2] * .4, Math.round((k - .55) / .45 * 20), 3 + i, .95) : '') + (z > 6 ? K.ell(d[0], d[1], z, z * .8, { f: '#b9e2ea', s: '#eafbff', w: 4, o: .75 }) + K.path('M' + (d[0] - z * .5) + ',' + (d[1] - z * .2) + 'q' + z * .2 + ',-' + z * .3 + ' ' + z * .5 + ',-' + z * .34, { s: '#fff', w: 6 }) : ''); }).join('') + '</g>' + K.circ(0, 0, 170, { w: 7 }) + K.tag('lid T, drying', 0, 148, { size: 29 }), { x: 640, y: 290 }); }

/* ---------- chapter 2: the Stack ---------- */
function shore(x, y, s, n) { return K.g(L.volcano(0, 0, .62, { night: n, f: n ? null : '#b5705c' }) + K.path('M-330,4C-260,-20 200,-22 330,4Z', { f: n ? '#1d3f49' : '#6f4a45', w: 4 }) + [-210, -160, -112, -60, 40, 92, 140, 188].map(function (v, i) { var h = 22 + i * 7 % 16; return K.rect(v, -h - 6, 36, h, { f: n ? '#2f5560' : '#9c5a4c', w: 3.5 }) + K.path('M' + (v - 4) + ',' + (-h - 6) + 'l22,-15l22,15Z', { f: n ? '#26464f' : '#7a4238', w: 3.5 }) + K.rect(v + 8, -h + 1, 8, 9, { f: P.hi, w: 2 }) + K.rect(v + 21, -h + 1, 8, 9, { f: P.hi, w: 2 }); }).join('') + K.path('M-262,-2L-256,-58L-240,-58L-234,-2Z', { f: P.paper, w: 4 }) + K.rect(-259, -72, 22, 15, { f: P.hi, w: 4 }) + K.path('M-262,-72L-248,-84L-234,-72Z', { f: P.accent, w: 3.5 }), { x: x, y: y, sc: s || 1 }); }
function tufts(y0, x0, x1, n, seed) { var r = K.rnd(seed || 7), s = ''; for (var i = 0; i < n; i++) { var a = x0 + r() * (x1 - x0), b = y0 + r() * (730 - y0); s += K.path('M' + a.toFixed(0) + ',' + b.toFixed(0) + 'q3,-12 8,-14m-4,14q-1,-10 -6,-13', { w: 3, o: .4 }); } return s; }
function turf(d, y, x0, x1, n) { var t = 'M' + x0 + ',' + y, r = K.rnd(3); for (var x = x0; x < x1; x += 15) t += 'L' + (x + 6) + ',' + (y - 5 - r() * 9).toFixed(1) + 'L' + Math.min(x1, x + 15) + ',' + (y + r() * 3).toFixed(1); return d + K.path(t, { w: 4 }) + tufts(y + 22, x0 + 20, x1 - 20, n || 26); }
function stack(t) { var n = t === 'night'; return L.sky(t, { mx: 1080, my: 300 }) + K.cloud(520, 92, .8, { f: '#f3c08c' }) + K.cloud(250, 150, .6, { f: '#f3c08c' }) + shore(520, 366, .92, n) + K.sea(362, 770, n ? '#1f5f6b' : '#4a8288') +
    [[452, 398, .5], [420, 418, .62], [384, 444, .76], [340, 476, .92]].map(function (q) { return K.g(K.ell(0, 0, 40, 12, { f: '#2c5f68', w: 3, o: .85 }) + K.path('M-34,-5q16,-8 34,0t34,0', { s: P.paper, w: 4, o: .9 }), { x: q[0], y: q[1], sc: q[2] }); }).join('') +
    K.path('M330,770L318,650L300,600L352,528L430,500L1190,496L1262,540L1340,600L1340,770Z', { f: P.stone, pr: 1 }) + K.path('M336,612L372,546L440,516L1186,512L1250,556L1340,620L1340,770L352,770Z', { f: n ? '#3f6b4c' : '#84974f', w: 5 }) + tufts(560, 400, 1250, 34) + K.path('M300,602q22,10 44,0M310,660q16,10 36,2', { s: P.paper, w: 5 }); }
function stackEdge() { return L.sky('dusk', { mx: 980, my: 322 }) + K.cloud(330, 110, .8, { f: '#f3c08c' }) + shore(470, 372, .8) + K.sea(368, 770, '#4a8288') + K.path('M-40,470L820,466L868,520L842,566L900,640L880,770L-40,770Z', { f: P.stone, pr: 1 }) + turf(K.path('M-40,486L806,482L838,522L812,570L858,640L846,770L-40,770Z', { f: '#84974f', w: 5 }), 486, -40, 806, 24); }
/* night at the camp. far: 1 = tents and lamp far off, 2 = the lamp is near */
function camp(far) { return L.sky('night', { mx: 1090, my: 96, stars: 60 }) + shore(360, 372, .74, 1) + K.sea(368, 500, '#1f5f6b') + turf(K.rect(-40, 480, 1360, 300, { f: '#3f6b4c', w: 0 }), 482, -40, 1320, 34) + (far === 1 ? K.g(campTent(0, 0, .5, P.blue) + campTent(96, 4, .5, P.accent), { x: 1092, y: 498 }) + K.g(K.line(0, 0, 0, -120, { w: 7 }) + K.circ(0, -126, 11, { f: P.hi, w: 4 }) + K.rect(-14, -18, 28, 18, { f: P.accent2, w: 4 }), { x: 1256, y: 494 }) : far === 2 ? campTent(120, 560, .8, P.accent) : campTent(150, 540, .8, P.blue) + campTent(1190, 560, .85, P.accent)); }
function campTent(x, y, s, c) { return K.g(K.path('M-120,0L-20,-130L70,-130L140,0Z', { f: c, pr: 1 }) + K.shade('M70,-130L140,0L62,0L-20,-130Z', 2) + K.path('M-120,0L-20,-130L62,0Z', { f: c }) + K.path('M-44,0L-20,-104L-2,0Z', { f: P.night2, w: 4 }) + K.path('M-20,-130L-20,-146M-120,0L-148,10M140,0L164,10', { w: 5 }), { x: x, y: y, sc: s }); }
function blanket(x, y) { return K.g(K.path('M-70,0L-50,-26L60,-26L76,0Z', { f: P.accent2, pr: 1 }) + K.path('M-28,0L-16,-26M14,0L16,-26M44,0L42,-26', { w: 4, s: P.accent }), { x: x, y: y }); }
function lampHead(x, y, s, k) { var b = P.hi; return (k > .9 ? K.path('M0,-6L-900,-90L-900,90Z', { f: b, w: 0, o: .3 }) + K.path('M0,-6L900,-90L900,90Z', { f: b, w: 0, o: .3 }) : '').replace(/^(.+)$/, function (q) { return K.g(q, { x: x, y: y }); }) + K.g((k > .9 ? K.pool(0, 0, 54, b, .45) : K.pool(0, 0, 40, b, .2)) + K.rect(-30, -34, 60, 62, { f: k > .9 ? '#fff6cf' : '#e0b85a', pr: 0, r: 6 }) + K.path('M0,-34L0,28', { w: 3.5, o: .6 }) + K.path('M-40,-34L0,-62L40,-34Z', { f: P.accent, pr: 1 }) + K.rect(-38, 26, 76, 13, { f: P.ink, w: 3 }), { x: x, y: y, sc: s }); }
function sigLamp(x, y, k) { return K.line(x, y, x, 190, { w: 19 }) + K.line(x, y, x, 190, { w: 10, s: P.wood2 }) + lampHead(x, 160, .95, k); }
function batBox(x, y, open) { return K.g(K.rect(-58, -72, 116, 72, { f: P.accent2, pr: 1, r: 4 }) + K.shadeR(18, -70, 38, 68, 2) + (open ? K.path('M-58,-72L-46,-112L70,-112L58,-72Z', { f: P.accent2 }) + K.rect(-44, -60, 88, 48, { f: P.night2, w: 4 }) + K.rect(-32, -42, 64, 30, { f: P.glass, w: 4 }) : K.path('M-58,-52L58,-52', { w: 5 }) + K.path('M4,-46L-14,-22L-1,-22L-7,-4L15,-29L2,-29Z', { f: P.ink, w: 2 }) + K.rect(-10, -60, 20, 15, { f: P.metal, w: 4 })), { x: x, y: y }); }
/* clear-cased battery: foot at x,y; 300 x 230. lev: depth of liquid, 0 to 1. MIN is at .66 */
function battery(x, y, s, lev) { var h = 190, top = -h * lev - 8, m = -h * .66 - 8, q = ''; [-98, 0, 98].forEach(function (c) { for (var i = -3; i <= 3; i++) q += K.rect(c + i * 11 - 4, -124, 8, 108, { f: i % 2 ? '#8a6a5a' : P.metal2, w: 2.5 }); q += K.rect(c - 36, -130, 72, 9, { f: P.metal2, w: 3 }); });
  return K.g(K.rect(-150, -206, 300, 206, { f: '#e4f3f0', r: 8, w: 0 }) + q + K.rect(-147, top, 294, -top - 3, { f: '#4fa9c4', w: 0, o: .62 }) + K.line(-147, top, 147, top, { s: '#fff', w: 5 }) + K.line(-147, top + 4, 147, top + 4, { s: P.blue, w: 3 }) + K.path('M-49,-204L-49,-4M49,-204L49,-4', { w: 5 }) + K.rect(-150, -206, 300, 206, { r: 8, w: 7 }) + K.line(-150, m, 150, m, { s: P.accent, w: 5, dash: '14 9' }) + K.rect(-158, -226, 316, 26, { f: '#3a474b', pr: 1, r: 5 }) + [-98, 0, 98].map(function (c) { return K.rect(c - 15, -242, 30, 18, { f: P.accent2, w: 5, r: 4 }); }).join('') + K.rect(-58, -250, 18, 26, { f: P.metal, w: 5 }) + K.rect(40, -250, 18, 26, { f: P.metal, w: 5 }) + K.tag('MIN', 192, m, { size: 30 }) + K.path('M-132,-180L-132,-120', { s: '#fff', w: 8 }), { x: x, y: y, sc: s }); }
function drinkBottle(x, y) { return K.g(K.path('M-15,0L-15,-50C-15,-60 -7,-62 -7,-72L7,-72C7,-62 15,-60 15,-50L15,0Z', { f: '#bfe3ea', pr: 1 }) + K.rect(-9, -84, 18, 13, { f: P.accent, w: 4 }) + K.rect(-15, -42, 30, 22, { f: P.blue, w: 4 }), { x: x, y: y, sc: 1.1 }); }
/* bucket: foot at 0,0. 112 wide, 92 tall */
function bucket(s, o) { var id = 'bk' + (bucket.n = (bucket.n || 0) + 1), c = o.cloudy ? '#a7b79d' : WATER; return K.g(K.path('M-52,-88C-46,-138 46,-138 52,-88', { w: 5 }) + K.ell(0, -88, 56, 14, { f: '#5f7478' }) + (o.lev > 0 ? '<clipPath id="' + id + '"><ellipse cx="0" cy="-88" rx="53" ry="12"/></clipPath><g clip-path="url(#' + id + ')">' + K.ell(0, -88 + (1 - o.lev) * 26, 52, 12, { f: c, w: 3, s: '#fff' }) + (o.cloudy ? [[-26, -86], [-6, -80], [14, -87], [30, -82], [2, -90]].map(function (q, i) { return K.circ(q[0], q[1] + 6, 3, { f: i % 2 ? '#8a6a3a' : '#4f7a4a', w: 0 }); }).join('') : '') + '</g>' : '') + K.path('M-56,-88C-56,-68 56,-68 56,-88L42,0C34,8 -34,8 -42,0Z', { f: P.metal, pr: 1 }) + K.shade('M14,-73C40,-75 56,-80 56,-88L42,0C34,6 20,7 12,7Z', 2) + K.path('M-50,-48C-30,-36 30,-36 50,-48', { w: 4 }), { sc: s }); }
function flatRock(x, y, w) { return K.path('M' + (x - w / 2) + ',' + y + 'L' + (x + w / 2) + ',' + y + 'L' + (x + w / 2 - 14) + ',' + (y + 40) + 'L' + (x + w * .3) + ',' + (y + 60) + 'L' + (x - w * .34) + ',' + (y + 54) + 'L' + (x - w / 2 + 16) + ',' + (y + 34) + 'Z', { f: P.stone, pr: 1 }) + K.shade('M' + (x + w * .1) + ',' + y + 'L' + (x + w / 2) + ',' + y + 'L' + (x + w / 2 - 14) + ',' + (y + 40) + 'L' + (x + w * .3) + ',' + (y + 60) + 'L' + (x + w * .06) + ',' + (y + 58) + 'Z', 1); }
/* funnel, paper and jar at x 742, foot at y 546. k: how full the jar is; bits: 0 to 1 */
function filter(k, bits, dx) { var r = K.rnd(6), q = '', i, n = Math.round(60 * bits); for (i = 0; i < n; i++) { var t = r(), y = 424 + t * 26, hw = 54 - t * 34; q += K.circ(742 + (r() - .5) * 2 * hw, y, 3 + r() * 2, { f: '#c99a4c', w: 1.5 }); } if (bits > .4) q += K.g(shellBit(), { x: 726, y: 426, sc: .5, rot: 30 }) + K.g(shellBit(), { x: 764, y: 430, sc: .42, rot: 150 }) + K.path('M744,428q10,-12 20,-4q8,6 16,-4', { s: '#3f7a4a', w: 6 });
  return K.g(K.jar(742, 546, 1.12, { lid: false, c: WATER, lev: .82 * k }) + K.path('M664,384L820,384L762,462L758,506L726,506L722,462Z', { f: '#d9efe9', o: .8 }) + K.path('M676,388L808,388L744,466Z', { f: P.white, w: 4 }) + K.path('M710,388L744,466L776,388', { w: 3, o: .5 }) + q + K.path('M664,384L820,384', { w: 8 }) + (k > 0 && k < 1 ? K.path('M742,508L742,' + (540 - 80 * k), { s: WATER, w: 6 }) : ''), { x: dx || 0 }); }
function shellBit() { return K.path('M-20,10C-22,-14 0,-22 20,-8L8,-2L14,8L0,6L-4,16Z', { f: '#f3d9c4', w: 4 }) + K.path('M-12,6L0,-12M-2,6L10,-8', { w: 2.5, o: .6 }); }
function seaLens(x, y, R) { var id = 'sl3', g = [[-66, -44], [-30, 62], [50, 52], [72, -30], [10, -74], [-84, 26], [6, 90]]; return K.g('<clipPath id="' + id + '"><circle r="' + R + '"/></clipPath>' + K.circ(0, 0, R + 8, { f: P.metal2, pr: 1 }) + K.circ(0, 0, R, { f: '#cfe9ea', w: 0 }) + '<g clip-path="url(#' + id + ')">' + g.map(function (q, i) { return K.g(K.path('M-13,-4L-4,-14L10,-10L15,4L4,13L-10,9Z', { f: i % 2 ? '#d6a65a' : '#c08a42', w: 4 }), { x: q[0], y: q[1], rot: i * 40, sc: 1 + i % 3 * .15 }); }).join('') + K.g(shellBit(), { x: -44, y: 16, sc: 1.2 }) + K.g(shellBit(), { x: 46, y: -62, sc: 1, rot: 110 }) + K.path('M30,16C44,4 54,22 68,10S92,16 104,4M30,16C44,24 50,34 66,28', { s: '#3f7a4a', w: 9 }) + K.path('M-20,-104C-28,-88 -12,-78 -22,-60', { s: '#3f7a4a', w: 8 }) + '</g>' + K.circ(0, 0, R, { w: 7 }), { x: x, y: y }); }
function paperLens(x, y, R) { var r = K.rnd(4), s = '', i, j; for (i = 0; i < 46; i++) { var a = r() * 260 - 130, b = r() * 260 - 130, t = r() * 3.14; s += K.line(a, b, a + Math.cos(t) * 70, b + Math.sin(t) * 70, { w: 3, s: '#d9cfb4' }); } for (i = -9; i <= 9; i++) for (j = -9; j <= 9; j++) s += '<circle cx="' + (i * 12.5 + (j % 2 ? 6 : 0) + (r() - .5) * 4).toFixed(1) + '" cy="' + (j * 12.5 + (r() - .5) * 4).toFixed(1) + '" r="2.3" fill="' + P.ink + '"/>'; return K.g('<clipPath id="pl3"><circle r="' + R + '"/></clipPath>' + K.circ(0, 0, R + 8, { f: P.metal2, pr: 1 }) + K.circ(0, 0, R, { f: P.white, w: 0 }) + '<g clip-path="url(#pl3)">' + s + K.path('M-14,112L-24,62L14,26L66,22L112,52L124,120Z', { f: '#d6a65a', w: 6 }) + K.path('M14,26L40,62L112,52M40,62L30,112', { w: 4, o: .5 }) + '</g>' + K.circ(0, 0, R, { w: 7 }), { x: x, y: y }); }
function sandIcon() { return [[-22, 10], [0, 16], [22, 10], [-11, -8], [12, -8], [0, -26]].map(function (q, i) { return K.path('M-13,-3L-4,-12L10,-9L13,5L2,12L-10,8Z', { f: i % 2 ? '#d6a65a' : '#c08a42', w: 4, tr: 'translate(' + q + ') rotate(' + i * 50 + ')' }); }).join(''); }
function shellIcon() { return K.g(shellBit(), { x: -12, y: -12, sc: 1.2 }) + K.g(shellBit(), { x: 16, y: 20, sc: 1, rot: 120 }); }
/* camping stove: foot at x,y. Top is y-58*s */
function stove(x, y, s, on) { return K.g(K.rect(-62, -24, 124, 24, { f: P.accent, pr: 1, r: 6 }) + K.circ(34, -12, 8, { f: P.paper, w: 4 }) + K.rect(-12, -38, 24, 14, { f: P.metal2, w: 4 }) + (on ? '<g class="flk">' + [-24, -8, 8, 24].map(function (v) { return K.path('M' + v + ',-38q-9,-9 0,-22q9,13 0,22Z', { f: '#3f9fd0', w: 3 }); }).join('') + '</g>' : '') + K.path('M-54,-24L-44,-58L44,-58L54,-24', { w: 6 }), { x: x, y: y, sc: s }); }
function pan(x, y, s, o) { return K.g(K.path('M84,-50L150,-58', { w: 17 }) + K.path('M84,-50L150,-58', { w: 7, s: P.wood2 }) + K.path('M-84,-64L-76,-10Q-74,0 -64,0L64,0Q74,0 76,-10L84,-64Z', { f: P.metal2, pr: 1 }) + K.shade('M20,-64L84,-64L76,-10Q74,0 64,0L14,0Z', 2) + K.ell(0, -64, 86, 15, { f: P.metal }) + K.ell(0, -62, 74, 10, { f: o.soup ? '#ec7f37' : '#bfe6ec', w: 4 }), { x: x, y: y, sc: s }); }
/* cut-away pan for the two drawings: same size, different depth; dots only after the answer: each is 5 g, seven in both */
function cutPan(x, y, lev, dots) { var h = 88 * lev, q = ''; if (dots) { var xs = [-78, -52, -26, 0, 26, 52, 78]; xs.forEach(function (v, i) { q += K.circ(v, -6 - h * (i % 2 ? .28 : .7), 7, { f: '#fff', w: 3.5 }); }); } return K.g(K.rect(-104, -6 - h, 208, h + 2, { f: '#9fd6e2', w: 0 }) + K.line(-102, -6 - h, 102, -6 - h, { s: '#fff', w: 5 }) + K.line(-102, -3 - h, 102, -3 - h, { s: P.blue, w: 3 }) + q + K.path('M-108,-108L-108,0L108,0L108,-108', { w: 10 }) + K.path('M108,-90L138,-96', { w: 12 }), { x: x, y: y }); }
function tinLid(x, y, s) { return K.g(K.ell(0, 0, 62, 15, { f: P.metal, pr: 1 }) + K.ell(0, -2, 50, 10, { f: '#dfe7e2', w: 4 }) + crystals(0, -2, 20, 4, 10, 3, .6), { x: x, y: y, sc: s }); }
/* looking down on a lid as one drop dries: k 0 to 1 */
function lidView(x, y, R, k) { var z = R * .56 * Math.sqrt(Math.max(0, 1 - k)); return K.g(K.circ(0, 0, R, { f: '#8fa3a4', pr: 1 }) + K.circ(0, 0, R * .86, { f: '#6f8688', w: 5 }) + K.path('M' + -R * .62 + ',' + -R * .3 + 'Q' + -R * .4 + ',' + -R * .66 + ' ' + R * .05 + ',' + -R * .7, { s: '#b9cacb', w: 6 }) + (k > .5 ? crystals(0, 0, R * .42, R * .36, Math.round((k - .5) * 2 * 30), 5, R / 110) : '') + (z > 5 ? K.ell(0, 0, z, z * .9, { f: '#cdeef3', s: '#fff', w: 4, o: .75 }) + K.path('M' + -z * .5 + ',' + -z * .3 + 'q' + z * .2 + ',' + -z * .3 + ' ' + z * .5 + ',' + -z * .3, { s: '#fff', w: 6 }) : ''), { x: x, y: y }); }
function lidTop(salt) { return K.circ(0, 0, 62, { f: '#8fa3a4', pr: 1 }) + K.circ(0, 0, 52, { f: '#6f8688', w: 5 }) + K.path('M-36,-18Q-24,-38 2,-40', { s: '#b9cacb', w: 6 }) + (salt ? crystals(0, 4, 32, 27, 30, 5, .85) : ''); }
function kettle(on) { return K.path('M-62,0C-78,-46 -52,-92 0,-94C52,-92 78,-46 62,0Z', { f: P.accent2, pr: 1 }) + K.shade('M18,-92C60,-84 76,-44 62,0L24,0C40,-40 38,-70 18,-92Z', 2) + K.path('M-40,-82C-44,-138 44,-138 40,-82', { w: 13 }) + K.path('M-40,-82C-44,-138 44,-138 40,-82', { w: 4, s: P.wood }) + K.path('M-24,-92C-20,-106 20,-106 24,-92Z', { f: P.accent2 }) + K.circ(0, -106, 6, { f: P.ink, w: 0 }); }

/* ---------- the still ---------- */
function rig(s) {
  var puffs = [], A = [505, 300], B = [770, 381], at = function (k) { return [K.lerp(A[0], B[0], k), K.lerp(A[1], B[1], k)]; }, G = at(.655), R = {}, md = null, dr = null, jl = 0, clothOn = 0;
  s.add(K.rect(356, 496, 150, 22, { f: P.wood, pr: 1, r: 3 }) + K.path('M372,518L366,596M490,518L496,596', { w: 12 }) + stove(430, 496, .9, 1));
  s.add(K.limb([[478, 408], [508, 380], [505, 300]], 20, P.accent2)[0] + K.g(kettle(1), { x: 430, y: 444 }) + K.path('M400,286L420,352', { w: 5 }) + K.tag('filtered\nsea water', 392, 250, { size: 28 }));
  var ps = s.add(K.path('M592,560L600,340M727,560L718,370', { w: 9 }) + K.path('M592,560L600,340M727,560L718,370', { w: 3, s: P.wood })), tube = s.add(K.line(A[0], A[1], B[0], B[1], { w: 27, cap: 'butt' }) + K.line(A[0] - 2, A[1], B[0] - 3, B[1] - 1, { w: 17, s: P.metal, cap: 'butt' }) + K.line(A[0], A[1] - 4, B[0], B[1] - 4, { w: 4, s: '#fff', o: .8 }) + K.ell(B[0], B[1], 5, 13, { f: P.ink, w: 3 }));
  var bowl = s.add(K.path('M632,560C632,594 712,594 712,560Z', { f: P.blue, pr: 1 }) + K.ell(672, 560, 41, 8, { f: '#1d4f6a', w: 5 })), cl = s.add(K.path('M606,312C640,312 690,330 738,344L730,402C716,392 712,412 698,400C688,394 690,420 672,436C664,408 656,398 640,396C626,392 622,376 600,372Z', { f: '#7fb8d6', pr: 1 }) + K.path('M624,322L616,372M650,328L642,390M680,336L672,420M710,342L704,396', { w: 4, o: .45 }) + K.path('M606,312C640,312 690,330 738,344', { s: '#d8eef6', w: 5 })), gg = s.add(''), J = s.add('');
  function gauge(hot) { gg.html(K.line(G[0], G[1] - 10, G[0], G[1] - 32, { w: 11 }) + K.gauge(G[0], G[1] - 66, 36, { lo: 0, hi: 10, v: hot ? 9.2 : 1.2, ticks: 4, f: hot ? '#f7c9ae' : '#cfe8f2' }) + K.tag(hot ? 'very hot' : 'cold', G[0], G[1] - 130, { size: 30 })); }
  R.jar = function (l) { jl = l; J.html(K.jar(791, 562, 1.12, { lid: false, lev: l, c: WATER })); }; R.jar(0); R.jarShake = function () { J.shake(); };
  R.cloth = function (on) { clothOn = on; cl.el.style.display = on ? '' : 'none'; bowl.el.style.display = on ? '' : 'none'; gauge(!on); if (on) { cl.cx = cl.cy = 0; } }; R.cloth(0);
  /* mist starts after a short clear gap */
  R.mist = function (on) { if (md) { md(); md = null; } if (!on) { puffs.forEach(function (n) { n.gone = 1; n.hide(260); }); puffs = []; return; } var q = 0; md = s.tick(function (t, dt) { q -= dt; if (q > 0) return; q = .13; puff(0); }); for (var i = 0; i < 9; i++) puff(i / 9); };
  function puff(k0) { var n = s.add(K.circ(0, 0, 17, { f: '#f4f7f4', w: 3, s: '#9db3b5' }), 'mid'), up = 30 + Math.random() * 110, far = 130 + Math.random() * 90, f = function (k) { if (n.gone) return; k = k0 + k * (1 - k0); n.set({ x: 817 + far * k, y: 386 + 10 * k - up * k * k, sc: .55 + k * 1.5, op: .92 * (1 - k * k) }); }; f(0); puffs.push(n); if (puffs.length > 40) puffs.shift(); s.tween(1900 * (1 - k0) * K.FAST, f, 'lin').then(function () { n.del(); }); }
  R.dripping = function (on) { if (dr) { dr(); dr = null; } if (!on) return; var q = .1, w = .4; dr = s.tick(function (t, dt) { q -= dt; w -= dt; if (q < 0) { q = .62; drop(s, 781, 390, 552 - jl * 80, { layer: 'mid' }).then(function () { if (jl < .42) R.jar(Math.min(.42, jl + .035)); s.sfx.click && 0; }); } if (w < 0) { w = .9; drop(s, 672, 440, 556, { sc: .9, layer: 'mid' }); } }); };
  return R;
}
function logbook(n) { var s = K.path('M0,0C-20,-12 -50,-12 -64,-4L-60,46C-46,38 -18,40 0,50C18,40 46,38 62,46L66,-4C50,-12 20,-12 0,0Z', { f: P.white, pr: 1 }) + K.line(0, 0, 0, 50, { w: 4 }); if (!n) return s + K.path('M-50,8l36,2M-50,20l36,2M14,10l36,-2M14,22l36,-2M14,34l30,-2', { w: 3.5 }); for (var i = 0; i < n; i++) s += K.g(K.rect(-15, -11, 30, 22, { f: [P.hi, P.rose, '#bfe0f0', P.sand, '#cfe3b8'][i], w: 3.5 }), { x: -42 + i * 21, y: 8 + (i % 2) * 20, rot: (i - 2) * 11 }); return s; }
function stepIcons() { var k = K.g(kettle(1), { y: 40, sc: .72 }), d = K.path('M0,-14C10,-2 11,3 9,8C6,15 -6,15 -9,8C-11,3 -10,-2 0,-14Z', { f: WATER, w: 4 }); return [k + [-16, 4, 20].map(function (x, i) { return K.circ(x, 10 + i % 2 * 12, 7, { f: '#fff', w: 3.5 }); }).join(''), K.g(k, { sc: .8, y: 14 }) + K.path('M-6,-22c-9,-8 9,-14 0,-26', { w: 5, s: P.blue }) + crystals(0, 32, 26, 5, 12, 3, .8), K.line(-44, -14, 44, 14, { w: 24 }) + K.line(-43, -14, 43, 14, { w: 13, s: '#9fd0e4' }) + K.arrow(-34, -40, 20, -22, { w: 9, c: P.accent }), K.path('M-36,-36L36,-22L32,10L-40,-4Z', { f: '#7fb8d6', w: 5 }) + K.g(d, { x: 0, y: 30 }), K.jar(0, 46, .74, { lid: false, lev: .4, c: WATER }) + K.g(d, { y: -40, sc: .8 })]; }
function harbourFlash(k) { var x = 360 - 248 * .74, y = 372 - 65 * .74; x = 360 - 248 * .74; return k ? K.g([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var a = i / 10 * 6.283; return K.line(Math.cos(a) * 24, Math.sin(a) * 24, Math.cos(a) * (i % 2 ? 46 : 62), Math.sin(a) * (i % 2 ? 46 : 62), { s: P.hi, w: 7 }); }).join('') + K.circ(0, 0, 15, { f: '#fff6cf', w: 4 }), { x: 340, y: 322 }) : K.circ(340, 322, 10, { f: '#b98c2e', w: 4 }); }

/* ---------- home: the sun and the blue bowl ---------- */
function home(t) { var n = t === 'night'; return L.inside({ counter: 1, lamp: false, left: true, right: true }) + K.window(310, 116, 150, 150, n ? L.sky('night', { stars: 200, moon: false }) + K.sea(206, 290, '#1f5f6b') + K.path('M330,232L352,214L420,212L444,232Z', { f: '#3f6b4c', w: 4 }) + K.line(392, 214, 392, 176, { w: 5 }) + K.pool(392, 170, 15, P.hi, .5) + K.circ(392, 170, 8, { f: P.hi, w: 3 }) : L.sky('day', { mx: 352, my: 160 }) + K.sea(226, 290)); }
/* the bowl, seen from the side: middle at x, foot at y. 430 wide */
function filmY(v) { var a = Math.abs(v), t; for (t = 0; t < 1; t += .01) { var u = 1 - t, xx = 212 * u * u * u + 3 * 140 * u * u * t + 3 * 50 * u * t * t; if (xx <= a) return -178 * u * u * u - 3 * 168 * u * u * t - 3 * 142 * u * t * t - 132 * t * t * t; } return -132; }
function solar(s, x, y, z) { var n = s.add(''); return { node: n, draw: function (o) { var k = o.k || 0, wl = K.lerp(-74, -58, k), col = k ? mix('#4b9ad6', '#1f5fa8', k) : '#4b9ad6', q = '', i; var film = filmY;
  if (k > .15) for (i = 0; i < 12; i++) { var side = i % 2 ? 1 : -1, v0 = 196 - i * 13, v = side * Math.max(16, v0 - 50 * k * (i % 3) / 2), g = K.clamp((k - .15 - i * .03) * 3, 0, 1); if (g > 0) q += K.g(K.path('M-7,0C-8,10 -5,16 0,16C5,16 8,10 7,0Z', { f: '#e4f8fb', w: 3.5 }), { x: v, y: film(v) + 3, sc: .5 + g * .6 }); }
  if (k > .5) q += K.g(dropSVG(.95), { x: 0, y: -112 + ((k * 7) % 1) * 26 });
  n.html(K.g('<clipPath id="sb3"><path d="M-212,-180C-204,-60 -150,-4 -84,0L84,0C150,-4 204,-60 212,-180Z"/></clipPath>' + K.path('M-212,-180C-204,-60 -150,-4 -84,0L84,0C150,-4 204,-60 212,-180Z', { f: '#e2f2ee', w: 0, o: .8 }) + '<g clip-path="url(#sb3)">' + K.rect(-220, wl, 440, 90, { f: col, w: 0 }) + K.path('M-220,' + wl + 'L220,' + wl, { s: '#d8f0fa', w: 5 }) + '</g>' +
    K.path('M-46,-102L-38,-5L38,-5L46,-102Z', { f: '#f7fbf6', w: 0 }) + (k > .4 ? K.path('M-39,' + K.lerp(-12, -30, k) + 'L-38,-7L38,-7L40,' + K.lerp(-12, -30, k) + 'Z', { f: '#9ed9e6', w: 3, s: '#5fb0c6' }) : '') + K.path('M-46,-102L-38,-5L38,-5L46,-102', { w: 7 }) + K.path('M-46,-102L46,-102', { w: 3, o: .35 }) +
    K.path('M-212,-180C-204,-60 -150,-4 -84,0L84,0C150,-4 204,-60 212,-180', { w: 8 }) + K.path('M-176,-130C-168,-84 -150,-54 -128,-36', { s: '#fff', w: 7, o: .8 }) + q +
    K.path('M-226,-160L-212,-178C-140,-168 -50,-142 0,-132C50,-142 140,-168 212,-178L226,-160', { s: P.ink, w: 8 }) + K.path('M-212,-178C-140,-168 -50,-142 0,-132C50,-142 140,-168 212,-178', { s: '#eafbff', w: 3.5 }) + K.path('M-26,-140C-30,-166 24,-172 28,-144C24,-134 -18,-132 -26,-140Z', { f: P.stone2, w: 5 }), { x: x, y: y, sc: z })); } }; }
function mix(a, b, k) { var f = function (c, i) { return parseInt(c.substr(1 + i * 2, 2), 16); }; return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(K.lerp(f(a, i), f(b, i), k)).toString(16)).slice(-2); }).join(''); }
function openBook(x, y) { return K.g(K.path('M-8,0L8,0L0,-10Z', { f: P.ink }) + K.path('M0,-6C-18,-18 -44,-18 -58,-10L-54,-84C-40,-92 -16,-92 0,-80C16,-92 40,-92 54,-84L58,-10C44,-18 18,-18 0,-6Z', { f: P.white, pr: 1 }) + K.line(0, -6, 0, -80, { w: 4 }) + K.path('M-46,-72l32,4M-46,-58l32,4M-46,-44l32,4M-46,-30l32,4', { w: 3.5, o: .7 }) + K.path('M12,-34C12,-50 30,-50 30,-34ZM30,-46L50,-36', { f: P.accent2, w: 4 }) + K.rect(44, -32, 9, 12, { f: WATER, w: 3 }), { x: x, y: y }); }
function shutBook(x, y) { return K.g(K.rect(-34, -88, 68, 88, { f: P.accent, pr: 1, r: 4 }) + K.line(-22, -88, -22, 0, { w: 4 }) + K.rect(-10, -72, 36, 26, { f: P.paper, w: 4 }) + K.text('LOG', 8, -53, { size: 15, font: 'sign', cls: 'deco' }), { x: x, y: y }); }
})();
