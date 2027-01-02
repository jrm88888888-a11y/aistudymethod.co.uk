/* C4: The wax thief, and the chain and the bonfire (chapters 1 and 2). Chapter 3 is in C4b.js */
(function () {
var K = window.K, P = K.P, L = K.place;
var WX = [470, 546, 622, 800, 876, 952]; /* the six lanterns on the harbour wall */

SL.scenes('C4', {
/* =============== CHAPTER 1 =============== */
1: { beats: [

/* 1. six short candles, one guilty cat */
function (s) {
  s.bg('quay-dawn', quay('dawn'));
  s.add(WX.map(function (x) { return lantern(x, 486, { h: 38 }); }).join(''));
  var h = act(s, 'Mrs Hale', { x: 362, y: 655, mood: 'cross', layer: 'fg' }), c = s.actor('Smudge', { x: 714, y: 486 }), b = s.actor('Bosun', { x: 952, y: 374, dir: -1, sc: .95 });
  h.hold(K.g(lantern(0, 0, { h: 38 }), { y: 92, sc: .8 })); hand(h, 436, 500, 'f', 0);
  h.hold(box(), { hand: 'b', y: -28 }); hand(h, 322, 548, 'b', 0); c.mood('sad');
  return { alt: 'Early morning on a small harbour. Six candles stand in glass lanterns on the wall. Each is a little shorter than the mark on its glass. Mrs Hale holds a box of candles. A round black cat sits on the wall, looking guilty.',
    enter: function () { s.sfx.wind(); },
    say: function (j) { if (j === 0) { h.look(560, 400); } else { h.look(714, 400); b.pose('flap'); s.wait(700).then(function () { b.pose('rest'); }); c.hop(1); s.sfx.meow(); } },
    cap: function () { h.pose({ f: [.55, .62] }); },
    do: function (done) { s.tap({ x: 714, y: 424, r: 62 }, 'Smudge the cat', function () { s.sfx.meow(); c.mood('calm'); c.hop(2).then(function () { b.fly(1100, 250, 1000); return c.fly(860, 640, 600); }).then(function () { h.mood('think'); h.look(980, 600); return c.fly(1120, 640, 700); }).then(function () { return s.wait(250); }).then(done); }); } };
},

/* 2. one lit, one not */
function (s) {
  s.bg('stores', L.inside({ lx: 926 })); s.add(L.bench(296, 440, 420));
  var C = [400, 612].map(function (x, i) { return s.add(K.balance(x, 440, 1, { read: '200.0 g', rid: 'b2r' + i }) + '<g class="cn">' + candle(x, 372, 90, !i) + '</g>'); });
  s.add(K.tag('lit', 400, 496, { size: 30 }) + K.tag('not lit', 612, 496, { size: 30 }));
  catBed(s, 926, 568);
  var t = act(s, 'Mr Tarn', { x: 790, y: 684, goggles: true }), ck = s.add(clock(52), 'act'); ck.set({ x: 790, y: 354 }); hand(t, 836, 394, 'f', 0); hand(t, 744, 394, 'b', 0);
  function time(m) { turn(ck.q('.mh'), m * 6); turn(ck.q('.hh'), 240 + m / 2); var g = 200 - 2 * m / 30; C[0].q('#b2r0').textContent = g.toFixed(1) + ' g'; C[0].q('.cn').innerHTML = candle(400, 372, 90 * g / 200, true); }
  time(0);
  return { alt: 'Inside the Stores. Two identical candles stand on two identical open balances. One is lit and one is not. Both balances read 200.0 grams. Smudge is asleep in a basket across the room. Mr Tarn holds up a clock.',
    say: function () { s.sfx.click(); },
    do: function (done) { var ok, sl = s.slider({ x: 400, y: 166, w: 212, min: 0, max: 30, step: 5, v: 0, label: 'Minutes on the clock', fmt: function (v) { return v + ' min'; } }, function (v) { time(v); if (v === 30 && !ok) { ok = sl.lock = true; s.sfx.bell(); t.mood('think'); t.look(400, 400); s.wait(400).then(function () { var a = s.add(K.arrow(296, 376, 296, 428, { c: P.accent, w: 12 }), 'fx'); a.pop(); return s.wait(1500); }).then(done); } }); s.auto(function () { sl.set(30); }); } };
},

/* 3. the gas catcher */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); var R = rig(s, { label: 1 });
  s.add(K.shelf(300, 184, 124)); catBed(s, 374, 722, -1);
  var b = s.actor('Bosun', { x: 368, y: 184, sc: .76 }), h = act(s, 'Mrs Hale', { x: 490, y: 722, sc: .82, mood: 'cross', goggles: true, layer: 'fg', pose: 'hips' }), t = act(s, 'Mr Tarn', { x: 652, y: 724, sc: .82, goggles: true, layer: 'fg' }), cord = s.add(K.line(552, 132, 552, -90, { w: 6 })); cord.hide();
  return { alt: 'A glass chimney stands over a lit candle on balance 1. Air goes in through a small cleaner tube. A pipe leads from the top of the chimney to two fat tubes of white grains on balance 2, then to a pump. Balance 1 reads 200.0 grams. Balance 2 reads gained 0.0 grams.',
    enter: function () { R.glass.set({ y: -70 }); R.air.hide(); cord.show(); cord.set({ y: -70 }); t.pose('pointup', 0); t.look(560, 200); cord.to({ y: 0 }, 1100, 'io'); R.glass.to({ y: 0 }, 1100, 'io').then(function () { s.sfx.click(); R.air.show(200); R.flow(true); t.pose('rest'); cord.hide(200); }); },
    say: function (j) { if (j === 0) { h.look(360, 150); } else { h.look(780, 300); h.pose('point'); t.look(442, 500); } },
    cap: function () { h.pose('arms'); h.mood('think'); },
    choose: function (i, o, shown) { if (shown) { R.time(1); return; } R.time(0); var p = Promise.resolve(), g; if (!o.ok) { g = s.add(K.g(guess(i), { x: 852, y: 596 }), 'fx'); g.pop(); p = s.wait(750); }
      return p.then(function () { s.sfx.fizz(); return s.tween(1000, function (k) { R.time(k); }, 'lin'); }).then(function () { s.sfx.bell(); h.mood('shock'); return s.wait(250); }).then(function () { if (g) g.hide(200); }); },
    right: function () { h.mood('shock'); h.look(780, 380); b.hop(1); t.mood('happy'); } };
},

/* 4. two numbers that do not match */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); var R = rig(s, { out: 1 }); R.time(1);
  s.add(K.path('M400,212C420,260 440,330 478,388', { w: 4, dash: '3 10' }) + K.board(290, 122, 168, 86, { f: P.paper }) + K.text('candle', 374, 154, { size: 28 }) + K.text('lost 2.0 g', 374, 192, { size: 32, f: P.accent }));
  s.add(K.board(786, 84, 206, 86, { f: P.paper }) + K.text('catcher tubes', 889, 116, { size: 28 }) + K.text('gained 8.9 g', 889, 154, { size: 32, f: '#2f7d46' }));
  catBed(s, 374, 722, -1); var h = act(s, 'Mrs Hale', { x: 490, y: 722, sc: .82, wear: { glasses: 1 }, layer: 'fg', mood: 'shock' }), w = act(s, 'Wren', { x: 644, y: 724, sc: .95, layer: 'fg', mood: 'shock', pose: 'shrug' });
  var bar;
  function show(ans) { if (bar) bar.del(); var x0 = 727, k = 28.5, y = 592; bar = s.add(K.board(710, 484, 286, 226, { f: P.white }) + K.text('all the gases: 8.9 g', 853, 524, { size: 27 }) + K.path('M' + x0 + ',548l0,-10l' + 8.9 * k + ',0l0,10', { w: 4 }) + K.rect(x0, y - 34, 2 * k, 56, { f: P.sand, w: 5 }) + K.rect(x0 + 2 * k, y - 34, 6.9 * k, 56, { f: ans ? P.hi : P.white, w: 5, dash: ans ? null : '11 9' }) + K.text(ans ? '6.9 g' : '?', x0 + 5.45 * k, y + 6, { size: 34 }) + K.text('wax\n2.0 g', x0 + 34, 648, { size: 27, lh: 32 }) + K.text('something\nelse', x0 + 5.45 * k, 648, { size: 27, lh: 32 }), 'fg'); bar.pop(); }
  return { alt: 'Two balances. Balance 1, the candle: lost 2.0 grams. Balance 2, the catcher tubes: gained 8.9 grams. Mrs Hale has her glasses on and stares. Wren holds out her hands.',
    enter: function () { h.look(550, 380); s.wait(500).then(function () { h.look(560, 700); return s.wait(350); }).then(function () { h.look(790, 380); h.pose('up'); return s.wait(500); }).then(function () { h.pose('think'); }); },
    say: function () { w.look(790, 380); w.hop(1); }, task: function () { w.pose('think'); w.mood('think'); h.mood('think'); },
    wrong: function () { show(false); }, right: function () { show(true); w.mood('happy'); w.pose('up'); } };
},

/* 5. three tests, one line */
function (s) {
  s.bg('tests', K.room({ wall: '#8fc1b4', low: '#7bb0a4' }));
  var c1 = s.add(card(290)), c2 = s.add(card(526)), c3 = s.add(card(762));
  s.add(K.text('No fresh oxygen,\nno flame', 404, 274, { size: 26, lh: 30 }) + K.text('These drops\nare water', 640, 274, { size: 27, lh: 30 }));
  /* card 1: the jar comes down, the flame dies */
  c1.el.appendChild(G('<g class="f1">' + candle(404, 226, 74, true, .62) + '</g>')); var jar = s.add(K.path('M352,228L352,128Q352,98 382,98L426,98Q456,98 456,128L456,228', { f: '#d9efe988', w: 5 }) + K.path('M366,132L366,186', { s: '#fff', w: 6, o: .9 })); s.add(K.line(338, 229, 470, 229, { w: 7 }));
  /* card 2: cold lid, clear drops */
  s.add(candle(640, 228, 44, true, .62) + K.path('M574,118L708,100', { w: 17 }) + K.path('M574,118L708,100', { w: 8, s: P.metal }) + K.path('M704,92L744,84M706,110L744,112', { w: 6 }) + K.line(574, 229, 706, 229, { w: 7 })); var dr = s.add('');
  function drops(k) { dr.html([[586, 126, 0], [612, 123, .2], [660, 117, .5], [690, 112, .3]].map(function (q) { var v = K.clamp((k - q[2]) * 1.8, 0, 1); return v ? drop(q[0], q[1] + v * 20, .75 * v + .25) : ''; }).join('')); }
  /* card 3: gases bubble through limewater */
  var c = s.add(K.path('M778,217L778,150Q778,138 790,132L796,128L796,112L812,112L812,128L818,132Q830,138 830,150L830,217', { f: '#d9efe999', w: 4 }) + K.rect(772, 217, 12, 10, { f: P.wood, w: 3 }) + K.rect(824, 217, 12, 10, { f: P.wood, w: 3 }) + candle(804, 226, 32, true, .42) + pipe('M804,114L804,100L900,100L900,206', 12) + K.rect(834, 98, 38, 34, { f: P.accent2, w: 4, r: 4 }) + K.circ(853, 115, 11, { f: P.white, w: 3 }) + K.path('M846,115L860,115M853,108L853,122', { w: 3 }) + K.line(774, 229, 966, 229, { w: 7 }) + K.path('M858,142L862,222Q862,227 868,227L934,227Q940,227 940,222L944,142', { f: '#d9efe966', w: 0 }) + '<path class="lw" d="M859,160L862,222Q862,227 868,227L934,227Q940,227 940,222L943,160Z" fill="#cfe6ea"/>' + K.path('M858,142L862,222Q862,227 868,227L934,227Q940,227 940,222L944,142', { w: 5 })); c3.front(); c.front();
  s.add(K.text('Carbon dioxide\nturns limewater\nmilky', 876, 259, { size: 27, lh: 28 }));
  function milk(k) { c.q('.lw').setAttribute('fill', mix('#bfdfe6', '#fffdf4', k)); }
  /* the board */
  var SX = [360, 516, 772, 928], bd = s.add(''), at = [null, null, null, null], lit = false;
  function board() { bd.html(eqBoard(SX, lit)); } board();
  var sign = s.add(K.tag('ADULTS DO THESE TESTS', 640, 497, { size: 27, font: 'sign', bg: P.hi }));
  var T = ['wax', 'oxygen', 'carbon\ndioxide', 'water', 'hydrogen', 'heat and\nlight', 'soot', 'wax gas'], N = [], W, over = false;
  var ORD = [3, 6, 1, 4, 7, 0, 5, 2]; /* tile on each place of the tray: mixed, so the first row is not the answer */
  function tray(i) { var q = ORD.indexOf(i); return [374 + q % 4 * 177, 566 + Math.floor(q / 4) * 88]; }
  function go(i, x, y) { var n = N[i]; n.hx = x; n.hy = y; n.to({ x: x, y: y }, 220, 'out'); }
  function put(i, k) { var o = at.indexOf(i), was = k >= 0 ? at[k] : null; if (o >= 0) at[o] = null; if (k < 0) return go(i, tray(i)[0], tray(i)[1]); if (was != null && was !== i) { if (o >= 0) { at[o] = was; go(was, SX[o], 416); } else go(was, tray(was)[0], tray(was)[1]); } at[k] = i; go(i, SX[k], 416); }
  function tiles() { ORD.forEach(function (i) { var t = T[i], q = t.split('\n').length > 1, n = s.add(K.rect(-66, -39, 132, 78, { f: P.hi, pr: 1, r: 5 }) + K.text(t, 0, q ? -5 : 9, { size: 27, lh: 29 }), 'fg'); N[i] = steady(n); n.hx = tray(i)[0]; n.hy = tray(i)[1]; n.set({ x: n.hx, y: n.hy });
    s.drag(n, { label: 'Tile: ' + t.replace('\n', ' '), key: 40, drop: function (x, y) { if (over) { go(i, n.hx, n.hy); return true; } if (Math.hypot(x - n.hx, y - n.hy) < 14) { if (at.indexOf(i) >= 0) put(i, -1); else { var e = at.indexOf(null); e >= 0 ? put(i, e) : go(i, n.hx, n.hy); } return true; } var k = -1, bb = 90; SX.forEach(function (sx, j) { var d = Math.abs(x - sx) + Math.max(0, Math.abs(y - 416) - 50); if (d < bb) { bb = d; k = j; } }); put(i, k); return true; } }); }); }
  var t = act(s, 'Mr Tarn', { x: 900, y: 740, sc: .82, dir: -1, goggles: true, layer: 'fg', pose: 'pointup' }), w = act(s, 'Wren', { x: 370, y: 736, goggles: true, layer: 'fg', mood: 'think' }); w.look(404, 200);
  drops(1); milk(1);
  return { tall: true, alt: 'Three test cards. One: a jar is lowered over a candle and the flame dies, with plenty of wax left. Two: a cold lid above a flame has clear drops on it, which are water. Three: gases from a candle bubble through limewater, which turns milky. That shows carbon dioxide. Below is a board with two empty spaces, an arrow, and two empty spaces.',
    enter: function () { var f = c1.q('.f1'); jar.set({ y: -40, op: .0 }); drops(0); milk(0); jar.to({ y: 0, op: 1 }, 800, 'io').then(function () { s.sfx.click(); return s.wait(500); }).then(function () { f.innerHTML = candle(404, 226, 74, false) + K.path('M404,146C396,138 412,130 404,118', { s: P.metal2, w: 5 }); }); s.wait(700).then(function () { return s.tween(1100, drops, 'lin'); }); s.wait(1100).then(function () { bubs(); return s.tween(1400, milk, 'lin'); }); },
    say: function () { t.look(640, 400); },
    task: function () { t.walk(1150); w.walk(110); tiles(); sign.to({ y: 2 }, 200); },
    build: { mount: function (q) { W = q; q.text('Drag a tile to a space. Or tap it to send it to the next empty space.'); q.button('Clear the board', function () { at.slice().forEach(function (i) { if (i != null) put(i, -1); }); }, 'link'); },
      check: function () { var l = [at[0], at[1]], r = [at[2], at[3]], hasL = function (i) { return l.indexOf(i) >= 0; }, hasR = function (i) { return r.indexOf(i) >= 0; }; if (at.indexOf(null) >= 0) { at.forEach(function (v, k) { if (v == null) { var q = s.add(K.rect(SX[k] - 66, 375, 132, 82, { s: P.accent, w: 8, r: 5 }), 'fx'); q.shake().then(function () { q.hide(300); }); } }); s.sfx.no(); return null; }
        if (hasR(4)) return 0; if (hasR(5)) return 1; if (hasR(7)) return 2; if (hasL(7)) return 3; if (hasR(6)) return 4; if (hasR(1)) return 5;
        if (hasL(0) && hasL(1) && hasR(2) && hasR(3)) return true;
        if (hasL(2) || hasL(3)) return 'The left is for what goes in. The tests found water and carbon dioxide in the gases that come off.'; if (hasR(0)) return 'The right is for what you make. Wax is what you start with.';
        return 'The left is for what goes in. Which two things does the flame need?'; },
      solve: function () { at.slice().forEach(function (i) { if (i != null) put(i, -1); }); at = [null, null, null, null]; [0, 1, 2, 3].forEach(function (i) { put(i, i); }); } },
    right: function () { over = lit = true; board(); N.forEach(function (n, i) { n.lock = true; if (at.indexOf(i) < 0) n.hide(200); else n.html(eqTile(T[i])); }); s.sfx.bell(); sign.to({ y: 2 }, 100); t.mood('happy'); w.mood('happy'); t.walk(900); w.walk(370); } };
  function bubs() { for (var i = 0; i < 12; i++) (function (i) { s.wait(i * 130).then(function () { var b = s.add(K.circ(0, 0, 5, { f: '#fff', w: 3 })), x = 888 + i % 3 * 12; return s.tween(420, function (k) { b.set({ x: x, y: 212 - k * 46 }); }, 'lin').then(function () { b.del(); }); }); })(i); }
},

/* 6. wire wool goes up */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); s.add(L.bench(296, 440, 600) + K.barrel(938, 572, 1));
  s.add(K.rect(296, 92, 690, 64, { f: P.hi, pr: 1, r: 6 }) + K.text('wax + oxygen', 416, 135, { size: 33 }) + K.arrow(536, 124, 600, 124, { w: 10 }) + K.text('carbon dioxide + water', 794, 135, { size: 33 }));
  s.add(K.g(K.rect(0, 0, 222, 252, { f: P.white, pr: 1, r: 4 }) + K.rect(12, 50, 198, 190, { f: '#cfe3d6', w: 4 }) + K.text('before', 111, 38, { size: 30 }) + K.balance(111, 234, 1, { read: '5.0 g' }) + trayPlate(111, 166) + K.g(wool(0), { x: 111, y: 154 }), { x: 340, y: 186 }));
  s.add(K.arrow(574, 330, 632, 330, { c: P.accent, w: 12 })); var tg = s.add(K.tag('after', 740, 232, { size: 30 }));
  var B = s.add(K.balance(740, 440, 1, { read: '5.6 g', rid: 'b6r' }) + trayPlate(740, 372)), w = s.add(K.g(wool(1), { x: 740, y: 360 }));
  var b = s.actor('Bosun', { x: 938, y: 438, dir: -1 }), t = act(s, 'Mr Tarn', { x: 346, y: 722, sc: .86, goggles: true, layer: 'fg' }); act(s, 'Wren', { x: 1120, y: 660, dir: -1, goggles: true, mood: 'shock', layer: 'fg' });
  var two; function pair(k) { if (two) two.del(); two = s.add(twoCells(k), 'fx'); return two; }
  return { alt: 'The word equation is full and lit up. Below it, one open balance, before and after. Before: grey wire wool, 5.0 grams. After: a dark crumbly solid on the same tray, 5.6 grams. Everyone wears eye protection and stands back.',
    enter: function () { var r = B.q('#b6r'); w.html(K.g(wool(0), { x: 740, y: 360 })); r.textContent = '5.0 g'; tg.hide(); s.sfx.fizz(); var n = 0, off = s.tick(function (tm, dt) { n -= dt; if (n < 0) { n = .05; spark(s, 740, 335); } }); s.tween(1900, function (k) { w.html(K.g(wool(k), { x: 740, y: 360 })); r.textContent = (5 + .6 * k).toFixed(1) + ' g'; }, 'lin').then(function () { off(); tg.pop(); }); },
    say: function (j) { if (j === 1) { t.pose('pointup'); t.look(740, 380); b.look(740, 420); } },
    task: function () { t.pose('rest'); },
    choose: function (i, o, shown) { if (shown) { pair(0); return; } if (i) { pair(i).pop(); return s.wait(950).then(function () { pair(0).pop(); return s.wait(900); }); } pair(0).pop(); return s.wait(1200); },
    right: function () { b.hop(1); t.mood('happy'); } };
},

/* 7. five minutes to the boat */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); s.add(L.bench(620, 440, 276) + K.window(318, 104, 264, 190, L.sky('dusk', { sun: false }) + K.sea(226, 320) + L.ferry(456, 268, .5, { lit: 1 })));
  s.add(K.balance(752, 440, 1, { read: '5.6 g' }) + trayPlate(752, 372) + K.g(wool(1), { x: 752, y: 360 })); catBed(s, 938, 572);
  var cd = s.add(K.rect(-102, -86, 204, 172, { f: P.white, pr: 1, r: 4 }) + K.rect(-102, -86, 204, 46, { f: P.ink, r: 4 }) + K.text('THE WAX THIEF', 0, -53, { size: 27, font: 'sign', f: P.hi }) + K.path('M-80,-8l160,0M-80,24l160,0M-80,56l110,0', { w: 4, o: .35 }), 'fg'); cd.set({ x: 524, y: 444 }); var h = act(s, 'Mrs Hale', { x: 372, y: 714, mood: 'worried', layer: 'fg' }); hand(h, 440, 520, 'f', 0); act(s, 'Wren', { x: 1120, y: 690, dir: -1, mood: 'worried', layer: 'fg' });
  return { alt: 'The tray of crumbly solid still reads 5.6 grams. Mrs Hale holds out a card. It is headed The Wax Thief, and it is blank. Through the window, the evening boat is ready to leave. Smudge is asleep in her basket.',
    enter: function () { s.sfx.whistle(); steam(s, 494, 176); s.wait(1400).then(function () { steam(s, 494, 176); }); }, say: function () { s.wait(1200).then(function () { h.look(940, 480); }); },
    model: function () { h.mood('happy'); var g = s.add(K.g(K.rect(-88, -30, 176, 60, { f: P.white, s: '#2f7d46', w: 8, r: 6 }) + K.text('SOLVED', 0, 15, { size: 42, font: 'sign', f: '#2f7d46' }), { x: 528, y: 470, rot: -10 }), 'fg'); g.pivot(528, 470); g.set({ sc: 2, op: 0 }); g.to({ sc: 1, op: 1 }, 220, 'in').then(function () { s.sfx.stamp(); }); } };
},

/* 8. Smudge stays */
function (s) {
  s.bg('quay-night', quay('night')); var bt = s.add(L.ferry(0, 0, .3, { lit: 1 })); bt.set({ x: 716, y: 432 });
  var gas = s.add(''), la = s.add(''); function lamps(n) { la.html(WX.map(function (x, i) { return (i < n ? K.pool(x, 436, 34, P.hi, .28) : '') + lantern(x, 486, { h: 48, lit: i < n }); }).join('')); gas.html(WX.map(function (x, i) { return i < n ? '<g class="bob">' + K.arrow(x - 13, 346, x - 13, 268, { c: '#aeb9b6', w: 9, lw: 3 }) + K.arrow(x + 13, 346, x + 13, 268, { c: '#6cc0de', w: 9, lw: 3 }) + '</g>' : ''; }).join('')); } lamps(5);
  s.add(K.tag('carbon dioxide', 520, 216, { size: 30, bg: '#c9d3cd' }) + K.tag('water vapour', 846, 216, { size: 30, bg: '#a9dbeb' }));
  s.add(K.path('M630,488C640,466 690,462 724,468C770,462 800,470 806,490C812,520 780,524 764,516C740,530 690,516 672,526C650,530 622,516 630,488Z', { f: '#2f6a62', pr: 1 }) + K.path('M660,500C690,492 740,500 780,494', { w: 4 }), 'act'); s.actor('Smudge', { x: 716, y: 480, sc: .9, sleep: true });
  var h = act(s, 'Mrs Hale', { x: 362, y: 655, mood: 'happy', layer: 'fg', wear: { top: 'cardigan', tc: '#a8456a' } }), w = act(s, 'Wren', { x: 560, y: 716, mood: 'happy', layer: 'fg' });
  return { alt: 'Night on the harbour. The boat sails away. Smudge is asleep on Mrs Hale’s coat. Five candles are lit and one is not. Arrows drift up from the flames, labelled carbon dioxide and water vapour.',
    enter: function () { s.sfx.whistle(); bt.to({ x: 690, y: 424, sc: .72 }, 7000, 'lin'); },
    say: function (j) { if (j === 0) { hand(h, 436, 470); h.look(600, 250); } else { w.pose('pointup'); w.look(640, 230); h.look(560, 560); } },
    do: function (done) { h.pose('rest'); w.pose('rest'); w.turn(1); w.look(952, 430); s.tap({ x: 952, y: 436, r: 54 }, 'The last candle', function () { lamps(6); s.sfx.ok(); w.pose('up'); w.hop(2); h.pose('wave'); s.wait(1300).then(done); }); } };
}
] },

/* =============== CHAPTER 2 =============== */
2: { beats: [

/* 1. the lift is shut */
function (s) {
  s.bg('foot', foot()); s.add(gantry(700, 238, 565, 150) + chain(565, 162, 8, { c: '#8a5a3e' }));
  s.add(K.path('M524,640l12,-5l7,6l-9,5zM548,634l11,-3l5,7l-10,3zM566,645l13,-4l3,7l-11,3zM538,652l10,-3l6,6l-11,2zM556,655l8,-3l6,5l-9,2z', { f: P.rust, w: 3, tr: 'translate(20,0)' }) + cage(565, 616, 124, 190) + K.tag('SHUT', 565, 508, { size: 36, font: 'sign', bg: P.red, f: P.paper }));
  var lk = s.add(K.g(link(1, { c: P.rust, w: 4 }), { x: 565, y: 392, sc: 1.25 }));
  s.add(logs(898, 240, .55)); s.actor('Extra1', { x: 812, y: 240, sc: .4, pose: 'carry', hold: K.rect(-50, -8, 84, 15, { f: P.wood, w: 6, r: 7 }), look: { h: 'adult', skin: 4, hair: 'short', hc: '#1d1512', top: 'anorak', tc: '#2c86b8', legs: '#3a3a42', boots: '#222', hat: 'beanie', hatc: '#eaa836' } }); s.actor('Extra2', { x: 972, y: 240, sc: .4, dir: -1, pose: 'reach', look: { h: 'adult', skin: 1, hair: 'pony', hc: '#7a3f24', top: 'coat', tc: '#7c5aa6', legs: '#3a3a42', boots: '#222' } });
  s.add(trolley(776, 668), 'act'); var w = act(s, 'Wren', { x: 344, y: 664, sc: .93, mood: 'worried' }), t = act(s, 'Mr Tarn', { x: 456, y: 660, sc: .95, mood: 'sad' }), b = act(s, 'Mrs Bell', { x: 892, y: 668, dir: -1, mood: 'worried' }); hand(b, 836, 560, 'f', 0);
  return { alt: 'Dusk at the foot of a cliff. A lift rests on the ground with a sign that says shut. Above it hangs a chain, and brown flakes lie below. At the top, people stack wood for a bonfire. Mrs Bell has a huge pot of soup on a trolley. A long stair climbs the cliff.',
    say: function (j) { if (j === 0) { hand(t, 540, 404); t.look(565, 380); } else { w.pose('pointup'); w.look(900, 260); b.look(900, 240); t.look(344, 480); } },
    do: function (done) { w.pose('rest'); s.tap({ x: 565, y: 392, r: 48 }, 'The old link', function () { s.sfx.clank(); lk.shake(); var z = s.add(K.g(K.circ(0, 0, 178, { f: P.white, pr: 1 }) + K.circ(0, 0, 178, { w: 9 }) + bigLink(0, -4, { c: P.rust, thin: 1, was: 1 }) + K.path('M-104,92l20,-8l10,12l-18,8zM70,112l22,-4l4,13l-22,5zM-24,138l18,-7l12,10l-20,7z', { f: P.rust, w: 4 }) + K.tag('new', 112, -112, { size: 30 }) + K.path('M92,-92L60,-70', { w: 4 }) + K.tag('now', -116, -96, { size: 30, bg: '#d9a07f' }) + K.path('M-92,-78L-54,-56', { w: 4 }), { x: 640, y: 300 }), 'fx'); z.pop(); w.mood('shock'); s.wait(2600).then(done); }); } };
},

/* 2. what makes rust? */
function (s) {
  s.bg('shop', L.workshop({ time: 'night', lamp: false })); s.add(hook(930, 92) + chain(930, 104, 7, { c: P.metal2, sc: 1.05 }));
  s.add(K.rect(292, 78, 572, 264, { f: P.white, pr: 1, r: 5 }) + ['P', 'Q', 'R'].map(function (k, i) { var x = 392 + i * 186; return (i ? K.line(x - 92, 92, x - 92, 328, { w: 3, o: .3 }) : '') + K.g(tube(k, 0), { x: x, y: 268, sc: .98 }) + K.circ(x - 62, 116, 23, { f: P.ink, w: 0 }) + K.text(k, x - 62, 127, { size: 32, f: P.hi, font: 'sign' }) + K.text(['half in water,\nopen top', 'dry air,\ndrying grains', 'boiled water,\noil on top'][i], x, 298, { size: 27, lh: 30 }); }).join(''));
  s.add(rack(580, 470, .7, [1, 0, 0])); var cl = s.add(cloth()), off = false;
  var t = act(s, 'Mr Tarn', { x: 356, y: 716, sc: .95, layer: 'fg' }), w = act(s, 'Wren', { x: 812, y: 712, dir: -1, mood: 'think', pose: 'think', layer: 'fg' }), b = s.actor('Bosun', { x: 930, y: 470, dir: -1, sc: .95 });
  var res; function result(now) { if (!res) res = s.add(K.g(K.rect(-156, -98, 312, 196, { f: P.white, pr: 1, r: 8 }) + trio([1, 0, 0]), { x: 586, y: 604 }), 'fx'); res.show(); if (!now) res.pop(); }
  function trio(ru) { return ['P', 'Q', 'R'].map(function (k, j) { return K.g(tube(k, ru[j]), { x: -98 + j * 98, y: 84, sc: .88 }) + K.text(k, -62 + j * 98, 82, { size: 28, font: 'sign' }); }).join(''); }
  function lift(now) { if (off) return Promise.resolve(); off = true; if (now) { cl.hide(); return Promise.resolve(); } s.sfx.whoosh(); hand(t, 420, 400); return cl.to({ x: -150, y: -120, rot: -26, op: 0 }, 500, 'in').then(function () { cl.hide(); hand(t, 440, 440); w.mood('shock'); }); }
  return { alt: 'The workshop at night. A clean grey chain hangs on a hook. Three tubes stand in a rack under a cloth. A card shows how each was set up with a clean nail. P: nail half in water, open top. Q: dry air, drying grains at the bottom, closed with a bung. R: under boiled water, with oil on top, closed.',
    say: function (j) { if (j === 0) { b.hop(1); w.look(930, 380); } else { t.look(930, 200); t.pose('point'); s.wait(900).then(function () { t.look(580, 420); hand(t, 444, 462); }); } },
    choose: function (i, o, shown) { if (res) res.hide(); if (shown) { lift(true); result(true); return; } var p = Promise.resolve(), g; if (!o.ok) { g = s.add(K.g(bubble(312, 196) + trio(i === 0 ? [1, 0, 1] : [1, 1, 1]), { x: 586, y: 604 }), 'fx'); g.pop(); p = s.wait(850); } return p.then(function () { return lift(); }).then(function () { if (g) g.hide(); result(); return s.wait(700); }); },
    right: function () { b.fly(1100, 470, 700); t.mood('happy'); } };
},

/* 3. two sealed jars */
function (s) {
  s.bg('shop', L.workshop({ time: 'night', lamp: false })); s.add(rack(368, 470, .58, [1, 0, 0]) + ['P', 'Q', 'R'].map(function (k, i) { return K.text(k, 322 + i * 46, 362, { size: 30, font: 'sign' }); }).join(''));
  var F = film(s, { y: 72, jh: 124 }), t = act(s, 'Mr Tarn', { x: 710, y: 724, sc: .8, layer: 'fg' }), w = act(s, 'Wren', { x: 356, y: 712, sc: .9, mood: 'think', layer: 'fg' });
  var g = { w: 21, s: 21 }, Z = {}, W, gh = s.add(''), told = false, play = s.add(K.circ(710, 344, 34, { f: P.paper, w: 5 }) + K.path('M700,328L700,360M720,328L720,360', { w: 9 }));
  /* the film goes back to its start when a needle is touched again */
  function rew() { if (F.still) return; F.still = true; gh.html(''); F.set(0); F.need('w', g.w); F.need('s', g.s); play.show(); }
  function aim(k) { var a = ang(g[k]) * Math.PI / 180; if (Z[k]) { Z[k].set({ x: F.cx[k] + Math.sin(a) * 98, y: F.cy - Math.cos(a) * 98 }); Z[k].el.setAttribute('aria-valuenow', g[k]); Z[k].el.setAttribute('aria-valuetext', g[k] + '% oxygen'); } F.need(k, g[k]); }
  function val(k, v) { rew(); v = K.clamp(Math.round(v), 0, 25); if (v !== g[k]) { g[k] = v; s.sfx.click(); } aim(k); }
  function grips() { ['w', 's'].forEach(function (k) { if (Z[k]) Z[k].del(); var n = Z[k] = steady(s.add(K.circ(0, 0, 46, { f: 'transparent', w: 0 }) + K.circ(0, 0, 19, { f: P.accent2, w: 5 }) + K.path('M-6,-5L-6,5M0,-7L0,7M6,-5L6,5', { w: 3 }), 'ui'));
      s.drag(n, { role: 'slider', label: k === 'w' ? 'Damp iron wool: oxygen after one week' : 'Burning splint: oxygen after one week', start: rew, move: function (x, y) { var d = Math.atan2(x - F.cx[k], F.cy - y) * 180 / Math.PI; if (Math.abs(d) > 140) d = g[k] > 12 ? 120 : -120; val(k, (K.clamp(d, -120, 120) + 120) / 9.6); } });
      n.el.setAttribute('aria-valuemin', 0); n.el.setAttribute('aria-valuemax', 25); n.el.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d && !n.lock) { e.preventDefault(); e.stopImmediatePropagation(); val(k, g[k] + d); } }, true); aim(k); }); }
  function run() { var q = { w: g.w, s: g.s }; play.hide(); ['w', 's'].forEach(function (k) { Z[k].hide(); }); gh.html(['w', 's'].map(function (k) { return K.g(K.path('M0,0L0,-82', { w: 6, dash: '9 8', s: P.blue }) + K.circ(0, -98, 13, { f: P.white, s: P.blue, w: 5, dash: '7 6' }), { x: F.cx[k], y: F.cy, rot: ang(q[k]) }); }).join('')); F.still = false; F.set(0); s.sfx.whoosh(); w.look(840, 200);
    var leg = function (a, b, ms) { return s.tween(ms, function (k) { F.set(k >= 1 ? b : K.lerp(a, b, k)); }, 'lin').then(function () { s.sfx.click(); return s.wait(160); }); };
    return leg(0, .25, 750).then(function () { return leg(.25, .6, 800); }).then(function () { return leg(.6, 1, 800); }).then(function () { s.sfx.bell(); }).then(function () { return q; }); }
  function back() { ['w', 's'].forEach(function (k) { Z[k].show(); }); } /* the needles keep the true end; the handles wait on the pupil's own guess */
  return { tall: true, alt: 'The cloth is off. The nail in P is brown and flaky. The nails in Q and R are grey. A screen shows a film, paused at the start: two identical sealed jars, one with damp iron wool and one with a burning splint. Each has an oxygen meter that reads 21 percent.',
    say: function (j) { if (j === 0) { t.turn(-1); t.pose('point'); t.look(358, 440); s.wait(1500).then(function () { t.turn(1); t.look(860, 200); t.pose('pointup'); }); } else { t.pose('rest'); w.pose('shrug'); w.look(560, 300); } },
    task: function () { w.pose('think'); grips(); },
    build: { label: 'Play the film', mount: function (q) { W = q; },
      check: function () { return run().then(function (q) { back(); if (q.w > 21 || q.s > 21) return 2; if (q.w === 21) return 0; if (q.s === 21) return 1; if (q.s === 0 && !told) { told = true; W.text(SL.X.t.slips[3][2]); } return true; }); },
      solve: function () { g.w = 1; g.s = 16; aim('w'); aim('s'); F.set(1); } },
    right: function () { ['w', 's'].forEach(function (k) { Z[k].hide(); Z[k].lock = true; }); play.hide(); F.set(1); w.mood('shock'); w.pose('up'); t.mood('happy'); } };
},

/* 4. drag the week along */
function (s) {
  s.bg('shop', L.workshop({ time: 'night', lamp: false })); var F = film(s, { y: 62, jh: 92, over: 1 }), w = act(s, 'Wren', { x: 356, y: 516, mood: 'shock', pose: 'up' });
  var X = [563, 689, 814, 936], H = ['start', '1 minute', '1 day', '1 week'], D = { s: [21, 16, 16, 16], w: [21, 21, 12, 1] }, K4 = [0, .25, .6, 1], seen = 0;
  s.add(K.rect(288, 398, 708, 156, { f: P.white, pr: 1, r: 5 }) + K.rect(288, 398, 708, 80, { f: P.ink, r: 5 }) + K.text('oxygen, in %', 392, 447, { size: 27, f: P.paper }) + H.map(function (h, i) { return K.text(h, X[i], 426, { size: 27, f: P.paper }); }).join('') + K.line(290, 516, 994, 516, { w: 3, o: .5 }) + [500, 626, 752, 876].map(function (x) { return K.line(x, 478, x, 552, { w: 3, o: .5 }); }).join('') + K.text('burning splint', 394, 506, { size: 27 }) + K.text('damp iron wool', 394, 544, { size: 27 }), 'fg'); var cells = s.add('', 'fg');
  function fill() { cells.html(H.map(function (h, i) { return i <= seen ? K.text(D.s[i], X[i], 511, { size: 30, f: P.accent }) + K.text(D.w[i], X[i], 546, { size: 30, f: P.rust }) : ''; }).join('')); } fill();
  return { alt: 'The film again, with a table below it: oxygen in the jar, in percent. Rows: burning splint and damp iron wool. Columns: start, 1 minute, 1 day, 1 week.',
    say: function () { w.look(700, 200); w.hop(2); }, cap: function () { w.pose('point'); w.mood('happy'); },
    do: function (done) { var ok, at = 0, tk, sl = s.slider({ x: X[0], y: 455, w: 376, min: 0, max: 3, step: 1, v: 0, show: false, label: 'Time', fmt: function (v) { return H[v]; } }, function (v) { var a = at, me = tk = {}; w.look(700, 220); s.tween(500, function (k) { if (tk !== me) return; at = K.lerp(a, K4[v], k); F.set(at); }, 'lin').then(function () { if (tk !== me) return; seen = Math.max(seen, v); fill(); if (v === 3 && !ok) { ok = sl.lock = true; s.sfx.bell(); w.mood('shock'); s.wait(2200).then(done); } }); }); s.auto(function () { sl.set(3); }); } };
},

/* 5. grease, rope or torch? */
function (s) {
  var inW = L.sky('storm') + '<g transform="translate(120,30) scale(.62)">' + K.sea(300, 560) + K.path('M330,520L330,250L480,240C520,300 500,380 540,520Z', { f: '#8d8467' }) + K.path('M326,256L330,236L484,232L490,252C440,262 380,250 326,256Z', { f: P.grass }) + '</g>' + K.rain(260, 5);
  s.bg('shop', L.workshop({ time: 'storm', lamp: false })); s.add('<clipPath id="wrn"><path d="M70,120h81v91h-81zM159,120h81v91h-81zM70,219h81v91h-81zM159,219h81v91h-81z"/></clipPath><g clip-path="url(#wrn)">' + K.rain(260, 7) + '</g>' + K.window(318, 108, 190, 190, inW)); s.add(hook(930, 92)); var ch = s.add(chain(930, 104, 7, { c: P.metal2, sc: 1.05 }));
  s.add(K.rect(594, 128, 220, 196, { f: '#e9f0e2', pr: 1, r: 3 }) + K.circ(704, 134, 7, { f: P.accent, w: 3.5 }) + K.path('M800,310L740,310C734,280 744,250 738,214L800,214M752,214L752,166L654,166M752,190L730,166', { w: 5 }) + chain(660, 168, 3, { c: P.metal2, sc: .62 }) + K.rect(638, 226, 44, 62, { w: 5 }) + K.line(638, 262, 682, 262, { w: 4 }) + K.path('M610,310l110,0', { w: 5 }) + tin(520, 470) + rope(664, 470) + torch(806, 470) + brush(900, 470)); var t = act(s, 'Mr Tarn', { x: 356, y: 716, sc: .95, pose: 'think', mood: 'think', layer: 'fg' }); act(s, 'Wren', { x: 1110, y: 690, dir: -1, mood: 'think', pose: 'think', layer: 'fg' });
  var pn; function panel(h, th) { if (pn) pn.del(); pn = s.add(K.g((th ? bubble(316, 290) : K.rect(-158, -145, 316, 290, { f: P.white, pr: 1, r: 8 })) + h, { x: 704, y: 238 }), 'fx'); return pn; }
  function wet(y) { return [-120, -84, 84, 120, -104, 104].map(function (x, i) { return drop(x, y + (i * 37) % 90, 1.1); }).join(''); }
  function gate(c) { return '<clipPath id="gtc"><rect x="-144" y="-131" width="288" height="214" rx="4"/></clipPath><g clip-path="url(#gtc)">' + K.rect(-150, -140, 300, 240, { f: '#86a5a2', w: 0 }) + K.rect(-150, 52, 300, 50, { f: P.grass, w: 5 }) + [-118, 118].map(function (x) { return K.rect(x - 15, -56, 30, 110, { f: P.stone }); }).join('') + K.path('M-100,-36L100,-36M-100,34L100,34', { w: 17 }) + K.path('M-100,-36L100,-36M-100,34L100,34', { w: 8, s: c }) + [-82, -49, -16, 17, 50, 83].map(function (x) { return K.line(x, -58, x, 44, { w: 15 }) + K.line(x, -58, x, 44, { w: 6, s: c }); }).join('') + [-120, -70, -20, 40, 96, 130, -96, 10, 70].map(function (x, i) { return K.line(x, -120 + i * 53 % 150, x - 7, -98 + i * 53 % 150, { s: P.paper, w: 4, o: .9 }); }).join('') + '</g>' + K.rect(-144, -131, 288, 214, { w: 5, r: 4 }); }
  function show(i) { if (i === 1) { ch.html(chain(930, 104, 7, { c: P.metal2, sc: 1.05, grease: 1 })); panel(K.g(bigLink(0, 0, { c: P.metal2, grease: 1 }), { sc: .86, y: 6 }) + K.text('water', -106, -106, { size: 28 }) + K.text('air', 112, -106, { size: 28 }) + [-50, 6, 62].map(function (y) { return drop(-126, y, 1.5) + K.arrow(136, y, 96, y, { c: '#dfe9e6', w: 10 }); }).join('')); }
    if (i === 0) panel(gate('#9aa6a2') + K.text('far side of the island', 0, 120, { size: 27 })); if (i === 2) panel(K.g(bigLink(0, 0, { c: P.metal2 }), { sc: .76, y: -24 }) + K.text('no rust comes out', 0, 126, { size: 28 })); }
  return { alt: 'The new grey chain hangs on its hook. On the bench are a tin of grease, a coil of rope, and a gas torch with a wire brush. Rain blows past the window.',
    enter: function () { s.sfx.wind(); }, say: function () { t.look(420, 200); s.wait(1300).then(function () { t.look(930, 250); t.pose('point'); }); }, task: function () { t.pose('think'); },
    choose: function (i, o, shown) { ch.html(chain(930, 104, 7, { c: P.metal2, sc: 1.05 })); if (i === 1) { if (!shown) { s.sfx.pour(); show(1); pn.pop(); return s.wait(1300); } return show(1); }
      if (i === 0) { panel(K.g(chain(0, 0, 5, { c: P.rust }), { x: -112, y: -84 }) + K.g(chain(0, 0, 5, { c: P.metal2 }), { x: 112, y: -84 }) + K.path('M-76,-20L76,-20M-60,-32L-78,-20L-60,-8M60,-32L78,-20L60,-8', { w: 7 }) + K.text('far apart', 0, -46, { size: 28 }) + K.text('so no rust?', 0, 110, { size: 30 }), 1).pop(); return s.wait(900).then(function () { show(0); pn.pop(); return s.wait(400); }).then(function () { s.sfx.wind(); return s.tween(700, function (k) { pn.html(K.g(K.rect(-158, -145, 316, 290, { f: P.white, pr: 1, r: 8 }) + gate(mix('#9aa6a2', P.rust, k)) + K.text('far side of the island', 0, 120, { size: 27 }), { x: 704, y: 238 })); }, 'lin'); }); }
      panel(K.g(bigLink(0, 0, { c: P.metal2 }), { sc: .76, y: -30 }) + K.g(K.flame(0, 0, .9), { x: -100, y: 84 }) + K.path('M-18,52l16,-6l9,10l-14,7zM24,66l17,-3l4,11l-17,4zM-8,86l14,-5l9,8l-15,6z', { f: P.rust, w: 4 }) + K.text('rust comes out?', 0, 124, { size: 28 }), 1).pop(); return s.wait(850).then(function () { show(2); pn.pop(); s.sfx.fizz(); return s.wait(600); }).then(function () { s.sfx.wind(); return s.tween(600, function (k) { pn.html(K.g(K.rect(-158, -145, 316, 290, { f: P.white, pr: 1, r: 8 }) + K.g(bigLink(0, 0, { c: mix(P.metal2, P.rust, k) }), { sc: .76, y: -24 }) + wet(-90) + K.text('out in the rain', 0, 126, { size: 28 }), { x: 704, y: 238 })); }, 'lin'); }); },
    right: function () { t.mood('happy'); t.pose('wave'); } };
},

/* 6. a sachet in the cake */
function (s) {
  s.bg('top', topOf()); s.add(chain(365, 194, 3, { c: P.metal2, grease: 1 })); var cg = s.add(cage(365, 568, 142, 292, 1)), b = act(s, 'Mrs Bell', { x: 346, y: 560, sc: .9, mood: 'happy' }), pt = s.add(K.g(pot(), { x: 398, y: 558, sc: .56 }), 'act'), cf = s.add(cage(365, 568, 142, 292, 2), 'act');
  s.add(logs(880, 566, 1.05) + [[1064, 566], [1118, 566], [1090, 544]].map(function (q) { return K.path('M' + (q[0] - 30) + ',' + q[1] + 'C' + (q[0] - 40) + ',' + (q[1] - 24) + ' ' + (q[0] + 40) + ',' + (q[1] - 24) + ' ' + (q[0] + 30) + ',' + q[1] + 'Z', { f: P.sand, pr: 1 }); }).join('')); var w = act(s, 'Wren', { x: 506, y: 568, mood: 'shock' }); w.hold(K.g(packet(0, 1), { sc: .46, x: 20, y: -26 })); w.pose('hold', 0);
  var sm = s.add(K.g(sachet(0, 0), { sc: .28 })), big = s.add(K.g(sachet(0, 1), { x: 776, y: 250, rot: -5 }), 'fx'), pn, lo; sm.set({ x: 566, y: 552, rot: 12 });
  var body = function (o) { var x = [668, 884]; return K.rect(560, 78, 432, 348, { f: P.white, pr: 1, r: 8 }) + K.line(776, 96, 776, 402, { w: 3, o: .3 }) + K.text('sealed', x[0], 116, { size: 30 }) + K.text('1 week later', x[1], 116, { size: 30 }) + x.map(function (q, i) { return K.g(packet(o.before ? 1 : i), { x: q, y: 212 }) + (o.ox ? K.text('oxygen', q, 412, { size: 27 }) + dialHalf(q, 380, o.ox[i]) : i ? K.text('?', q, 388, { size: 76, font: 'sign' }) : ''); }).join(''); };
  function board(o) { if (pn) pn.del(); pn = s.add(body(o), 'fx'); } function low(h, th) { if (lo) lo.del(); lo = s.add(K.g((th ? bubble(520, 144) : K.rect(-260, -72, 520, 144, { f: P.white, pr: 1, r: 8 })) + h, { x: 732, y: 640 }), 'fx'); return lo; }
  function fe(x, y, d) { return d ? K.circ(x, y, 23, { w: 4, dash: '7 7' }) + K.path('M' + (x - 9) + ',' + (y - 9) + 'l18,18m0,-18l-18,18', { w: 4, s: P.accent }) : dot('Fe', x, y, 23); }
  function dot(e, x, y, r) { return K.atom(e, x, y, r, { label: false }) + K.text(e, x, y + 8.5, { size: 25, f: K.ATOM[e][1] }); }
  function atoms() { return [0, 1, 2, 3].map(function (i) { return fe(-218 + i % 2 * 46, -42 + (i > 1 ? 46 : 0)); }).join('') + K.arrow(-136, -18, -84, -18, { w: 10 }) + [0, 1].map(function (r) { return [0, 1, 2, 3, 4].map(function (c) { var x = -46 + c * 41 + r * 14, y = r ? 3 : -40; return c % 2 ? dot('Fe', x, y, 23) : dot('O', x, y, 18); }).join(''); }).join('') + K.text('iron', -195, 60, { size: 27 }) + K.text('iron and oxygen, joined', 78, 60, { size: 27 }) + K.text('model', 204, -10, { size: 27 }); }
  return { alt: 'Night, at the top of the cliff. The lift works again and the soup has come up with Mrs Bell. Wren has opened a packet of cake. A small paper sachet has dropped out. It says: Iron powder. Do not eat.',
    enter: function () { var up = [cg, cf, pt]; up.forEach(function (n) { n.set({ y: 250 }); }); b.y += 250; s.sfx.clank(); up.forEach(function (n) { n.to({ y: 0 }, 1300, 'io'); }); b.to({ y: 560 }, 1300); big.hide(); sm.set({ x: 560, y: 440, rot: -50, op: 0 }); s.wait(900).then(function () { sm.set({ op: 1 }); return sm.to({ x: 566, y: 552, rot: 12 }, 500, 'in'); }).then(function () { s.sfx.paper(); w.look(566, 560); big.pop(); }); },
    say: function () { w.pose({ b: [.4, .3] }); b.look(506, 420); }, task: function () { big.hide(); board({}); pn.pop(); w.mood('think'); w.look(776, 200); },
    choose: function (i, o, shown) { var tr = function () { board({ ox: [.84, .2] }); }; if (lo) { lo.del(); lo = null; } if (shown) { tr(); return; }
      if (i === 0) { board({ ox: [.84, .84] }); s.sfx.fizz(); return s.tween(1300, function (k) { board({ ox: [.84, K.lerp(.84, .2, k)] }); }); }
      if (i === 1) { board({}); low([0, 1, 2, 3].map(function (q) { return fe(-190 + q * 50, 0, q > 1); }).join('') + K.text('some iron gone?', 130, 10, { size: 30 }), 1).pop(); return s.wait(1000).then(function () { low(atoms()).pop(); tr(); return s.wait(1050); }); }
      board({ before: 1, ox: [.84, .84] }); low(K.text('rusty from the start?', 0, 10, { size: 32 }), 1).pop(); return s.wait(1100).then(function () { lo.hide(150); board({ ox: [.84, .84] }); return s.tween(800, function (k) { board({ ox: [.84, K.lerp(.84, .2, k)] }); }); }); },
    right: function () { w.mood('happy'); w.hop(2); b.mood('happy'); } };
},

/* 7. the spark and the blanket */
function (s) {
  s.bg('top', topOf()); s.add(chain(365, 194, 3, { c: P.metal2, grease: 1 }) + cage(365, 568, 142, 292)); fireSide(s, 944, 1.15);
  s.add(table7(734, 568, 2)); var bl = s.add(blanket(), 'act'), w = act(s, 'Wren', { x: 482, y: 568, mood: 'shock' }), t = act(s, 'Mr Tarn', { x: 588, y: 568 }); hand(t, 640, 412, 'f', 0); bl.set({ x: 640, y: 418, sc: .82 });
  var sn = [snap(530, K.g(table7(0, 62, 1), { sc: 1 }), '1'), snap(700, K.g(table7(0, 62, 3), { sc: 1 }), '2'), snap(870, K.g(bigLink(0, 0, { c: P.metal2, grease: 1 }), { sc: .5, y: 2 }), '')].map(function (h) { return s.add(h, 'fg'); }); sn[2].hide();
  var tg = s.add(K.tag('much later', 752, 402, { size: 28 }));
  return { alt: 'A bonfire burns behind a rope. Picture one: a paper tablecloth has caught fire from a spark. Picture two: a fire blanket lies over it. Much later, Mr Tarn has lifted the blanket. The fire is out and half of the cloth is still there.',
    enter: function () { s.sfx.fizz(); sn[0].pop(); sn[1].hide(); s.wait(500).then(function () { s.sfx.thud(); sn[1].pop(); }); bl.set({ x: 734, y: 450 }); bl.to({ x: 640, y: 418 }, 900); },
    say: function (j) { if (j === 0) { w.pose('point'); w.look(742, 470); } else { w.pose('think'); w.mood('think'); sn[2].pop(); s.sfx.pop(); t.look(870, 200); } },
    task: function () { w.look(700, 180); t.look(700, 180); },
    model: function () { var g = s.add(K.rect(470, 571, 516, 141, { f: P.white, pr: 1, r: 8 }) + K.line(728, 592, 728, 698, { w: 3, o: .3 }) + K.g(K.rect(-54, 20, 108, 10, { f: P.wood, w: 4 }) + K.path('M-50,19C-46,2 46,2 50,19Z', { f: P.hi, w: 4 }) + K.path('M-72,34C-74,-22 74,-22 72,34', { w: 17 }) + K.path('M-72,34C-74,-22 74,-22 72,34', { w: 8, s: P.white }), { x: 598, y: 664 }) + K.g(bigLink(0, 0, { c: P.metal2, grease: 1 }), { x: 858, y: 674, sc: .36, rot: 90 }) + [536, 598, 660, 812, 858, 904].map(function (x, i) { return K.arrow(x, 612, x, 636, { c: P.red, w: 8, lw: 3 }); }).join('') + K.text('oxygen', 598, 602, { size: 27 }) + K.text('oxygen', 858, 602, { size: 27 }), 'fg'); g.pop(); w.mood('happy'); t.mood('happy'); } };
},

/* 8. a fire in slow motion */
function (s) {
  s.bg('top', topOf()); s.add(chain(365, 194, 13, { c: P.metal2, grease: 1 })); var gl = s.add(K.path('M0,-16L4,-4L16,0L4,4L0,16L-4,4L-16,0L-4,-4Z', { f: '#fff', w: 0 })); gl.set({ x: 372, y: 300 }); s.tick(function (t) { var k = (t * .3) % 1; gl.set({ y: 220 + k * 180, op: Math.sin(k * 3.14), rot: k * 90 }); });
  s.add(cage(365, 840, 142, 292)); var fr = fireSide(s, 926, 1.2), b = s.actor('Bosun', { x: 334, y: 542, sc: .92 }); s.add(K.path('M326,546c-6,-12 14,-16 18,-6c12,0 12,14 0,14l-14,0c-10,0 -12,-8 -4,-8z', { f: P.accent2, w: 4 }) + K.path('M384,546l8,-6l3,6l7,-4l-3,7z', { f: P.accent2, w: 3 }), 'act'); b.mood('sad');
  s.add(trolley(706, 568), 'act'); var t = act(s, 'Mr Tarn', { x: 484, y: 568 }), w = act(s, 'Wren', { x: 590, y: 568, dir: -1, mood: 'happy' }), c = act(s, 'Mrs Bell', { x: 806, y: 568, dir: -1, mood: 'happy' }); c.hold(K.path('M0,0L-4,42', { w: 8 }) + K.path('M-20,40C-20,58 12,58 12,40Z', { f: P.metal2, w: 4 })); hand(c, 738, 372, 'f', 0); c.hold(bowl(), { hand: 'b', y: -6 }); hand(c, 770, 452, 'b', 0);
  ['#3f9f6b', '#a8456a'].forEach(function (q, i) { s.actor('Extra' + i, { x: 1090 + i * 96, y: 568, dir: -1, mood: 'happy', pose: 'hold', hold: bowl(), look: { h: i ? 'adult' : 'teen', skin: 4 - i * 3, hair: i ? 'bob' : 'short', hc: i ? '#8d5a2a' : '#1d1512', top: 'jumper', tc: q, legs: '#3a3a42', boots: '#222' } }); });
  return { alt: 'Night at the top of the cliff. Mrs Bell ladles soup by the bonfire. The lift hangs below on its greased chain, which shines in the firelight. Bosun sits on the lift with grease on his foot and looks cross.',
    say: function (j) { if (j === 0) { w.look(365, 400); w.pose('up'); w.hop(2); t.look(590, 400); } else { w.pose('rest'); t.look(365, 300); t.pose('pointup'); } },
    do: function (done) { w.turn(1); w.look(926, 420); t.pose('rest'); s.tap({ x: 926, y: 450, r: 74 }, 'The bonfire', function () { s.sfx.boom(); fr.to({ sc: 1.22 }, 260, 'back').then(function () { return fr.to({ sc: 1 }, 500); }); for (var i = 0; i < 16; i++) spark(s, 926, 380); w.pose('up'); w.hop(3); t.pose('wave'); c.mood('happy'); b.hop(2); s.wait(1500).then(done); }); } };
}
] }
});

/* ---------- small things ---------- */
function act(s, n, o) { var a = s.actor(n, o); a.tx = o.x; a.td = o.dir || 1; return a; }
/* bring a dragged thing to the front by moving the others: moving the thing itself would make the browser let go of it */
function steady(n) { n.front = function () { var e = n.el; while (e.nextSibling) e.parentNode.insertBefore(e.nextSibling, e); return n; }; return n; }
/* put a hand on a place, even while the person is still walking in */
function hand(a, X, Y, h, ms) { var x = a.x, d = a.dir; a.x = a.tx; a.dir = a.td; var p = a.at(X, Y, h, ms); a.x = x; a.dir = d; return p; }
function G(t) { var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = t; return g; }
function turn(e, d) { e.setAttribute('transform', 'rotate(' + d + ')'); }
function mix(a, b, k) { k = K.clamp(k, 0, 1); var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = function (n) { return Math.round(K.lerp(A >> n & 255, B >> n & 255, k)); }; return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); }
function drop(x, y, z) { return K.path('M0,-10C7,1 6,9 0,9C-6,9 -7,1 0,-10Z', { f: '#9ad4e2', w: 3.5, tr: 'translate(' + x + ',' + y.toFixed(1) + ') scale(' + (z || 1).toFixed(2) + ')' }); }
function candle(x, y, h, lit, z) { z = z || .8; var w = z < .5 ? 11 : z < .7 ? 16 : 20; return K.path('M' + (x - w) + ',' + y + 'l0,' + -h + 'q' + w * .6 + ',-6 ' + w + ',0t' + w + ',0l0,' + h + 'Z', { f: P.paper, w: 4.5 }) + K.shadeR(x + 3, y - h + 5, w - 4, h - 6, 1) + K.line(x, y - h, x, y - h - 11, { w: 4.5 }) + (lit ? K.flame(x, y - h - 7, z) : ''); }
function pipe(d, w) { return K.path(d, { w: w, cap: 'butt' }) + K.path(d, { w: w - 8, s: P.glass, cap: 'butt' }); }
function quay(t) { var n = t === 'night', r = K.rnd(4), b = '', x, y; for (y = 0; y < 2; y++) for (x = 440 - y * 40; x < 1300; x += 96 + r() * 40) if (x > 440) b += K.line(x, 512 + y * 30, x, 542 + y * 30, { w: 3, o: .5 }); return L.harbour({ time: t, stores: false, vx: 660, moon: true, mx: n ? 340 : 360, my: n ? 130 : 230 }) + L.stores(1130, 592, .9, { lit: n }).replace('class="tx sign', 'class="tx sign deco') + K.rect(440, 500, 900, 74, { f: n ? '#7f8a84' : P.stone2, pr: 1 }) + K.shadeR(440, 548, 900, 26, 2) + K.line(440, 542, 1320, 542, { w: 3, o: .5 }) + b + K.rect(426, 484, 920, 20, { f: n ? '#a8b2a8' : P.stone, pr: 1, r: 3 }); }
/* lantern, stands on x,y, 62 wide, 134 tall. The pale mark on the glass is last night's candle height. */
function lantern(x, y, o) { return K.g(K.circ(0, -122, 10, { w: 5 }) + K.path('M-34,-90L-17,-113L17,-113L34,-90Z', { f: '#35535d' }) + K.rect(-27, -90, 54, 82, { f: o.lit ? '#ffe9a8' : P.glass, w: 4 }) + K.path('M-10,-8l0,' + -o.h + 'q5,-4 10,0t10,0l0,' + o.h + 'Z', { f: P.white, w: 4 }) + K.line(0, -8 - o.h, 0, -17 - o.h, { w: 4 }) + (o.lit ? K.flame(0, -12 - o.h, .4) : K.line(-25, -58, -15, -58, { s: P.accent, w: 5, cap: 'butt' })) + K.path('M19,-80l0,26', { s: '#fff', w: 4 }) + K.rect(-34, -10, 68, 11, { f: '#35535d', w: 4.5 }), { x: x, y: y }); }
function box() { return [-20, -2, 16].map(function (x) { return K.rect(x - 7, -42, 14, 34, { f: P.white, w: 4 }) + K.line(x, -42, x, -49, { w: 3.5 }); }).join('') + K.rect(-34, -20, 68, 44, { f: P.accent2, pr: 1, r: 2 }) + K.text('CANDLES', 0, 7, { size: 13, cls: 'deco' }); }
/* Smudge in her basket on a barrel: stands on x,y */
function catBed(s, x, y, d) { s.add(K.barrel(x, y, 1), 'act'); s.actor('Smudge', { x: x, y: y - 158, sc: .92, dir: d || 1, sleep: true, cut: true }); s.add(K.path('M' + (x - 78) + ',' + (y - 166) + 'C' + (x - 74) + ',' + (y - 130) + ' ' + (x - 62) + ',' + (y - 128) + ' ' + (x - 50) + ',' + (y - 128) + 'L' + (x + 50) + ',' + (y - 128) + 'C' + (x + 62) + ',' + (y - 128) + ' ' + (x + 74) + ',' + (y - 130) + ' ' + (x + 78) + ',' + (y - 166) + 'Z', { f: '#d9a65c', pr: 1 }) + K.path('M' + (x - 70) + ',' + (y - 152) + 'q12,9 24,0t24,0t24,0t24,0t24,0t22,0M' + (x - 62) + ',' + (y - 139) + 'q10,8 20,0t20,0t20,0t20,0t20,0t22,0', { w: 3.5 }) + K.path('M' + (x - 82) + ',' + (y - 166) + 'L' + (x + 82) + ',' + (y - 166), { w: 13 }) + K.path('M' + (x - 82) + ',' + (y - 166) + 'L' + (x + 82) + ',' + (y - 166), { w: 5, s: '#d9a65c' }), 'act'); }
function clock(r) { var s = K.path('M-34,-44l-12,-14M34,-44l12,-14', { w: 9 }) + K.circ(0, 0, r, { f: P.accent, pr: 1 }) + K.circ(0, 0, r - 10, { f: P.white, w: 4 }); for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, q = r - 14, z = i % 3 ? 5 : 10; s += K.line(Math.sin(a) * q, -Math.cos(a) * q, Math.sin(a) * (q - z), -Math.cos(a) * (q - z), { w: 4 }); } return s + '<g class="hh">' + K.line(0, 0, 0, -r * .38, { w: 7 }) + '</g><g class="mh">' + K.line(0, 0, 0, -r * .6, { w: 5, s: P.accent }) + '</g>' + K.circ(0, 0, 5, { f: P.ink, w: 0 }); }
/* white grains packed in a box */
function grains(x, y, w, h, seed) { var r = K.rnd(seed), s = '', d = 11.5; for (var j = 0; j * d * .88 < h - 6; j++) for (var i = 0; i * d < w - (j % 2 ? 14 : 8); i++) s += K.circ(x + 6.5 + i * d + (j % 2 ? 5.5 : 0), y + h - 7 - j * d * .88, 5 + r() * 1.2, { f: '#fff', w: 2.2, s: '#7f8f8c' }); return s; }
/* the gas catcher. Bench top y = 430 */
function rig(s, o) {
  s.add(L.bench(290, 430, 704));
  /* cleaner tube */
  s.add(pipe('M300,386L330,386', 16) + pipe('M426,386L464,386', 16) + K.path('M352,408l-8,22l40,0l-8,-22', { f: P.metal2, w: 4 }) + K.rect(326, 362, 104, 48, { f: P.glass, w: 0, r: 8 }) + grains(330, 364, 96, 44, 3) + K.rect(326, 362, 104, 48, { w: 5, r: 8 }) + K.rect(320, 368, 11, 36, { f: P.wood, w: 4 }) + K.rect(425, 368, 11, 36, { f: P.wood, w: 4 }) + (o.label ? K.text('cleans and\ndries the air\ngoing in', 371, 276, { size: 27, lh: 30 }) : ''));
  /* balance 1 and its candle, on the sealed base */
  s.add(K.rect(452, 416, 200, 15, { f: '#2b3a40', w: 4, r: 4 })); var b1 = s.add(K.rect(480, 372, 144, 44, { f: P.metal, w: 4.5, r: 7 }) + K.rect(487, 378, 130, 32, { f: P.ink, w: 0, r: 4 }) + K.text('200.0 g', 552, 404, { size: 28, f: P.hi, font: 'num', id: 'rb1' }) + K.rect(545, 364, 14, 9, { f: P.metal2, w: 3.5 }) + K.rect(494, 356, 116, 9, { f: P.metal, w: 4.5, r: 4 }) + '<g class="cn"></g>');
  /* tubes on balance 2 */
  var b2 = s.add(K.rect(668, 380, 228, 50, { f: P.metal, pr: 1, r: 8 }) + K.rect(677, 388, 210, 34, { f: P.ink, w: 0, r: 4 }) + K.text('gained 0.0 g', 782, 415, { size: 28, f: P.hi, font: 'num', id: 'rb2' }) + K.rect(774, 370, 16, 11, { f: P.metal2, w: 4 }) + K.rect(684, 360, 196, 11, { f: P.metal, w: 5, r: 5 }) + pipe('M766,338L798,338', 18) + [738, 826].map(function (x, i) { return K.rect(x - 32, 222, 64, 138, { f: P.glass, w: 0, r: 8 }) + grains(x - 30, 236, 60, 122, 5 + i) + K.rect(x - 32, 222, 64, 138, { w: 5, r: 8 }) + K.rect(x - 27, 210, 54, 20, { f: P.wood, w: 4.5, r: 3 }); }).join(''));
  s.add(pipe('M826,212L826,186L936,186L936,352', 18));
  s.add(K.rect(900, 350, 80, 80, { f: P.accent2, pr: 1, r: 8 }) + K.text('pump', 940, 420, { size: 27 }) + '<g transform="translate(940,378)">' + K.circ(0, 0, 20, { f: P.white, w: 4 }) + '<g class="fan">' + K.path('M-13,0L13,0M0,-13L0,13', { w: 5 }) + '</g></g>');
  /* chimney and its pipe come down together */
  var gl = s.add(pipe('M552,176L552,140L738,140L738,212', 20) + K.path('M460,416L460,236C460,206 536,204 536,178L536,164L568,164L568,178C568,204 644,206 644,236L644,416Z', { f: '#d9efe92e', w: 5 }) + K.path('M476,246L476,330', { s: '#fff', w: 7, o: .9 }) + K.rect(530, 158, 44, 14, { f: P.wood, w: 4, r: 3 }));
  if (o.label) s.add(K.path('M836,150L830,206M820,150L744,206', { w: 3.5 }) + K.tag('catcher tubes', 872, 128, { size: 28 }));
  s.add(K.tag('balance 1', 552, 451, { size: 27 }) + K.tag('balance 2', 800, 451, { size: 27 }));
  var A = s.add([[288, 386, 318, 386], [488, 336, 488, 272], [616, 336, 616, 272], [620, 140, 676, 140], [866, 186, 914, 186], [982, 392, 1004, 392]].map(function (a) { return K.arrow(a[0], a[1], a[2], a[3], { c: P.blue, w: 9, lw: 3 }); }).join('')); if (o.out) A.hide();
  var R = { glass: gl, air: A, flow: function () { var f = s.root.querySelector('.fan'); s.tick(function (t) { f.setAttribute('transform', 'rotate(' + (t * 260 % 360).toFixed(0) + ')'); }); },
    time: function (k) { var m = 200 - 2 * k; b1.q('#rb1').textContent = m.toFixed(1) + ' g'; b2.q('#rb2').textContent = 'gained ' + (8.9 * k).toFixed(1) + ' g'; b1.q('.cn').innerHTML = candle(552, 355, 76 * m / 200, !o.out, .72); } };
  R.time(0); return R;
}
function bubble(w, h) { return K.rect(-w / 2, -h / 2, w, h, { f: P.white, w: 5, dash: '14 11', r: 26 }); }
function star(x, y, r) { var d = ''; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, q = i % 2 ? r * .5 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ',' + (y + Math.sin(a) * q).toFixed(1); } return K.path(d + 'Z', { f: P.hi, w: 4 }); }
/* chapter 1, beat 3: what each idea expects */
function guess(i) { var q = i === 3 ? 2 : i, s = bubble(290, 176) + candle(-112, 66, 44, true, .5) + K.rect(84, -14, 42, 80, { f: P.glass, w: 4, r: 6 }) + grains(85, -4, 40, 69, 2); s += [0, 1, 2, 3].map(function (j) { var x = -66 + j * 39; return q === 2 ? K.circ(x, 32, 16, { w: 4, dash: '7 7' }) + K.path('M' + (x - 8) + ',24l16,16m0,-16l-16,16', { w: 5, s: P.accent }) : q === 1 && j % 2 ? star(x, 32, 21) : K.circ(x, 32, 16, { f: P.sand, w: 4 }); }).join(''); return s + K.text(['gains 2.0 g', 'less than 2.0 g', 'gains 0 g'][q], 0, -44, { size: 34 }); }
function card(x) { return K.rect(x, 82, 228, 242, { f: P.white, pr: 1, r: 5 }) + K.rect(x + 9, 92, 210, 138, { f: '#a9cfc4', w: 4 }) + K.circ(x + 114, 88, 7, { f: P.accent, w: 3.5 }); }
function eqBoard(SX, lit) { return K.rect(290, 336, 708, 132, { f: lit ? '#3d7c55' : '#2c4a50', pr: 1, r: 8 }) + SX.map(function (x) { return K.rect(x - 66, 375, 132, 82, { f: lit ? P.hi : '#3d636a', s: lit ? P.ink : P.paper, w: 4, dash: lit ? null : '12 9', r: 5 }); }).join('') + K.text('+', 438, 430, { size: 38, f: P.paper }) + K.text('+', 850, 430, { size: 38, f: P.paper }) + K.arrow(594, 418, 694, 418, { c: lit ? P.hi : P.paper, w: 12 }) + K.text('reacts to make', 644, 365, { size: 27, f: P.paper }); }
function eqTile(t) { var q = t.indexOf('\n') > 0; return K.rect(-66, -39, 132, 78, { f: P.hi, w: 5, r: 5 }) + K.text(t, 0, q ? -5 : 9, { size: 27, lh: 29 }); }
function trayPlate(x, y) { return K.path('M' + (x - 66) + ',' + (y - 12) + 'L' + (x - 58) + ',' + y + 'L' + (x + 58) + ',' + y + 'L' + (x + 66) + ',' + (y - 12) + 'Z', { f: P.white, w: 4.5 }); }
/* wire wool, 0 = grey threads, 1 = dark crumbly solid. Stands on 0,0 */
function wool(k) { var r = K.rnd(12), s = '', i, hot = k > 0 && k < 1; for (i = 0; i < 30; i++) { var x = (r() - .5) * 74, y = -8 - r() * 44 * (1 - Math.pow(Math.abs(x) / 50, 2)), a = 9 + r() * 15, q = r() * 360, done = i / 30 < k - .12, now = hot && !done && i / 30 < k + .1, bw = done ? 9 : 3.5, c = now ? '#ff9a2e' : done ? '#3c4148' : '#6d7c82'; s += '<path transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + q.toFixed(0) + ')" d="M' + -a + ',0C' + -a + ',' + -a + ' ' + a + ',' + -a + ' ' + a + ',0C' + a + ',' + a * .8 + ' ' + -a * .4 + ',' + a * .7 + ' ' + -a * .3 + ',0" fill="none" stroke="' + c + '" stroke-width="' + bw + '" stroke-linecap="round"/>'; }
  if (k >= 1) for (s = '', r = K.rnd(8), i = 0; i < 34; i++) { var u = (r() - .5) * 92, v = -7 - r() * 42 * (1 - Math.pow(Math.abs(u) / 50, 2)), z = 7 + r() * 8; s += K.path('M' + (u - z).toFixed(1) + ',' + v.toFixed(1) + 'l' + (z * .6).toFixed(1) + ',' + (-z * .8).toFixed(1) + 'l' + z.toFixed(1) + ',' + (z * .2).toFixed(1) + 'l' + (z * .4).toFixed(1) + ',' + (z * .9).toFixed(1) + 'l' + (-z).toFixed(1) + ',' + (z * .4).toFixed(1) + 'Z', { f: i % 3 ? '#454b53' : '#5d646c', w: 3, s: '#1c2226' }); }
  return s; }
function spark(s, x, y) { var n = s.add(K.path('M-5,0L5,0M0,-5L0,5', { s: '#ffcf5a', w: 4 }), 'fx'), a = -Math.random() * 3.1, v = 50 + Math.random() * 70; s.tween(420, function (k) { n.set({ x: x + Math.cos(a) * v * k, y: y + Math.sin(a) * v * k + 50 * k * k, op: 1 - k }); }, 'lin').then(function () { n.del(); }); }
function steam(s, x, y) { for (var i = 0; i < 4; i++) (function (i) { s.wait(i * 120).then(function () { var n = s.add(K.circ(0, 0, 9, { f: '#fff', w: 3 })); return s.tween(800, function (k) { n.set({ x: x + k * 22, y: y - k * 46, sc: 1 + k, op: 1 - k }); }, 'out').then(function () { n.del(); }); }); })(i); }
/* chapter 1, beat 6: candle and wire wool side by side. 0 = what happens, 1 and 2 = the two other ideas */
function twoCells(k) { var th = k > 0, f = th ? bubble(528, 226) : K.rect(-264, -113, 528, 226, { f: P.white, pr: 1, r: 8 }), bal = function (x) { return K.rect(x - 70, 74, 140, 26, { f: P.metal, w: 4.5, r: 6 }) + K.rect(x - 6, 62, 12, 12, { f: P.metal2, w: 3.5 }) + K.rect(x - 62, 54, 124, 9, { f: P.metal, w: 4.5, r: 4 }); }, a = '', b = '';
  a = candle(-132, 54, 44, true, .5); b = K.path('M74,42L82,53L182,53L190,42Z', { f: P.white, w: 4 }) + K.g(wool(1), { x: 132, y: 42, sc: .8 });
  if (k === 0) a += [[-196, 0], [-70, -8], [-206, -44], [-58, -52]].map(function (q) { return K.arrow(q[0], q[1] + 26, q[0], q[1] - 12, { c: '#aeb9b6', w: 8, lw: 3 }); }).join('') + K.text('gases float off', -132, -80, { size: 28 }), b += K.text('solid stays put', 132, -80, { size: 28 }) + K.path('M132,-62l0,34m-10,-12l10,12l10,-12', { w: 5 });
  if (k === 1) a += K.rect(-144, -40, 24, 36, { w: 4, dash: '7 7' }) + K.path('M-184,-34l34,34m0,-34l-34,34', { w: 7, s: P.accent }) + K.text('wax destroyed', -132, -80, { size: 28 }), b += K.text('iron left alone', 132, -80, { size: 28 });
  if (k === 2) a += star(-190, -18, 24) + star(-74, -22, 24) + star(-196, 32, 16) + star(-66, 30, 16) + K.text('heat and light', -132, -80, { size: 28 }), b += K.text('iron does not', 132, -80, { size: 28 });
  return K.g(f + K.line(0, -96, 0, 96, { w: 4, o: .4 }) + a + b + bal(-132) + bal(132), { x: 726, y: 594 }); }
/* ---------- chapter 2 pieces ---------- */
/* one chain link, middle at 0,0. face: 1 = seen from the front, 0 = from the side */
function link(face, o) { var w = o.w || 7, e = face ? 'M-10,-10A10,10 0 0,1 10,-10L10,10A10,10 0 0,1 -10,10Z' : 'M0,-17L0,17'; return (o.grease ? K.path(e, { w: w + 15 }) + K.path(e, { w: w + 8, s: P.accent2 }) + K.path(e, { w: w - 1, s: o.c }) : K.path(e, { w: w + 7 }) + K.path(e, { w: w, s: o.c })); }
function chain(x, y, n, o) { var s = '', c = o.sc || 1, i; for (i = 1; i < n; i += 2) s += K.g(link(0, o), { x: x, y: y + (14 + i * 27) * c, sc: c }); for (i = 0; i < n; i += 2) s += K.g(link(1, o), { x: x, y: y + (14 + i * 27) * c, sc: c }); return s; }
/* close-up of a link, 190 wide and 230 tall at most. was = dashed outline of its old thickness */
function bigLink(x, y, o) { var e = function (d) { return 'M' + -(46 + d) + ',-44A' + (46 + d) + ',' + (46 + d) + ' 0 0,1 ' + (46 + d) + ',-44L' + (46 + d) + ',44A' + (46 + d) + ',' + (46 + d) + ' 0 0,1 ' + -(46 + d) + ',44Z'; }, w = o.thin ? 14 : 38, s = ''; if (o.grease) s += K.path(e(0), { w: w + 40 }) + K.path(e(0), { w: w + 31, s: P.accent2 }); if (o.was) s += K.path(e(22), { w: 4, dash: '11 9' }) + K.path(e(-22), { w: 4, dash: '11 9' }); s += K.path(e(0), { w: w + 10 }) + K.path(e(0), { w: w, s: o.c }); if (!o.thin) s += K.path('M-52,-30L-52,26', { s: '#fff', w: 6, o: .6 });
  if (o.thin) { var r = K.rnd(5); for (var i = 0; i < 20; i++) { var a = i / 20 * 6.283, px = Math.cos(a) * 46, py = Math.sin(a) * 46 + (Math.sin(a) > 0 ? 44 : -44) * Math.min(1, Math.abs(Math.sin(a)) * 3); s += K.path('M' + (px - 8).toFixed(1) + ',' + py.toFixed(1) + 'l' + (6 + r() * 4).toFixed(1) + ',-7l9,5l-4,8z', { f: i % 2 ? '#c27143' : P.rust, w: 3 }); } } return K.g(s, { x: x, y: y }); }
function hook(x, y) { return K.rect(x - 26, y - 14, 52, 16, { f: P.wood2, pr: 1, r: 3 }) + K.path('M' + x + ',' + y + 'l0,14c-14,2 -14,20 0,20c9,0 11,-6 10,-11', { w: 7 }); }
function gantry(x, y, px, top) { return K.rect(x - 9, top - 4, 18, y - top + 4, { f: P.wood2, pr: 1 }) + K.rect(px - 22, top - 12, x - px + 50, 17, { f: P.wood, pr: 1 }) + K.line(x - 60, top + 6, x - 4, top + 52, { w: 9 }) + K.circ(px, top + 6, 13, { f: P.metal2, w: 5 }); }
/* lift cage, stands on x,y. part 1 = back, 2 = front rail only */
function cage(x, y, w, h, part) { var a = x - w / 2, s = ''; if (part !== 2) s += K.rect(a + 5, y - h, w - 10, h, { f: '#7c8f8a', w: 4, o: .45 }) + K.line(a + w / 2, y - h - 4, a + w / 2, y - h - 26, { w: 9 }) + K.rect(a - 8, y - h - 6, w + 16, 20, { f: P.accent2, pr: 1, r: 3 }) + K.line(a + 5, y - h + 12, a + 5, y, { w: 11 }) + K.line(a + w - 5, y - h + 12, a + w - 5, y, { w: 11 }); if (part !== 1) s += K.rect(a - 6, y - 14, w + 12, 16, { f: P.wood, pr: 1 }) + K.rect(a, y - h * .3, w, 12, { f: P.accent2, w: 4.5 }) + K.path('M' + (a + 8) + ',' + (y - h * .3 + 14) + 'L' + (a + w - 8) + ',' + (y - 16) + 'M' + (a + w - 8) + ',' + (y - h * .3 + 14) + 'L' + (a + 8) + ',' + (y - 16), { w: 5 }); return s; }
function logs(x, y, s) { return K.g([[-64, 0, 6, -116], [64, 0, -6, -116], [-34, 0, 16, -126], [34, 0, -16, -126], [-4, 0, 0, -132]].map(function (q) { return K.line(q[0], q[1] - 6, q[2], q[3], { w: 21 }) + K.line(q[0], q[1] - 6, q[2], q[3], { w: 12, s: P.wood }); }).join('') + K.rect(-78, -18, 156, 18, { f: P.wood2, r: 9 }), { x: x, y: y, sc: s }); }
function pot() { return K.path('M-88,-96L-80,-10Q-78,0 -66,0L66,0Q78,0 80,-10L88,-96Z', { f: P.metal2, pr: 1 }) + K.shade('M20,-96L88,-96L80,-10Q78,0 66,0L10,0Z', 2) + K.ell(0, -96, 90, 18, { f: P.accent }) + K.ell(0, -96, 74, 11, { f: '#ec7f37', w: 0 }) + K.path('M-88,-72C-116,-72 -116,-36 -84,-38M88,-72C116,-72 116,-36 84,-38', { w: 9 }); }
function trolley(x, y) { return K.g(K.path('M-56,-74L-56,-22M56,-74L56,-22', { w: 9 }) + K.rect(-66, -82, 132, 14, { f: P.wood, pr: 1, r: 3 }) + K.rect(-62, -34, 124, 12, { f: P.wood, w: 5, r: 3 }) + K.circ(-44, -11, 11, { f: P.metal, w: 6 }) + K.circ(44, -11, 11, { f: P.metal, w: 6 }) + K.g(pot(), { y: -82, sc: .66 }) + [-18, 14].map(function (q) { return K.path('M' + q + ',-162C' + (q - 12) + ',-176 ' + (q + 10) + ',-186 ' + q + ',-202', { s: P.paper, w: 7, cls: 'steam' }); }).join(''), { x: x, y: y }); }
function bowl() { return K.path('M-22,-8C-20,14 20,14 22,-8Z', { f: P.paper, w: 4.5 }) + K.ell(0, -8, 22, 5, { f: '#ec7f37', w: 4 }); }
function foot() { function flight(x1, y1, x2, y2) { var n = 13, d = '', i, dx = (x2 - x1) / n, dy = (y2 - y1) / n; for (i = 0; i < n; i++) d += (i ? 'L' : 'M') + (x1 + dx * i).toFixed(1) + ',' + (y1 + dy * i).toFixed(1) + 'L' + (x1 + dx * i).toFixed(1) + ',' + (y1 + dy * (i + 1)).toFixed(1) + 'L' + (x1 + dx * (i + 1)).toFixed(1) + ',' + (y1 + dy * (i + 1)).toFixed(1); return K.path(d, { w: 15 }) + K.path(d, { w: 7, s: P.paper }) + K.path('M' + x1 + ',' + (y1 - 34) + 'L' + x2 + ',' + (y2 - 34), { w: 4, s: P.wood2 }); }
  return L.cliff({ time: 'dusk', side: 'r', edge: 640, top: 238, seaY: 470, mx: 420, my: 350 }) + flight(760, 606, 980, 484) + flight(980, 484, 760, 362) + flight(760, 362, 980, 240) + K.path('M-40,606C200,594 420,614 640,604S1080,594 1320,606L1320,760L-40,760Z', { f: P.sand, pr: 1 }) + K.fade(-40, 612, 1360, 60, { dir: 'down', o: .16 }) + [90, 250, 480, 720, 1040, 1190].map(function (x, i) { return K.path('M' + x + ',' + (676 + i % 3 * 16) + 'q12,-9 24,0', { w: 3, o: .4 }); }).join('') + K.rock(1090, 628, 1) + K.rock(1180, 640, .7); }
function topOf() { return L.cliff({ time: 'night', side: 'r', edge: 838, top: 566, seaY: 486, mx: 1150, my: 120 }) + K.bush(1230, 568, .8, '#3c6a4a') + gantry(462, 568, 365, 178); }
/* nail, point down at 0,0 */
function nail(rust) { if (!rust) return K.path('M-5,-86L-5,-9L0,0L5,-9L5,-86Z', { f: '#a9b6b2', w: 3.5 }) + K.rect(-13, -93, 26, 9, { f: '#a9b6b2', w: 3.5, r: 2 });
  var r = K.rnd(9), L_ = [], R_ = [], i, s; for (i = 0; i < 12; i++) { var y = -84 + i * 6.8; L_.push((-5 - r() * 4.5).toFixed(1) + ',' + (y + r() * 3).toFixed(1)); R_.unshift((5 + r() * 4.5).toFixed(1) + ',' + (y + r() * 3).toFixed(1)); } s = K.path('M' + L_.join('L') + 'L0,0L' + R_.join('L') + 'Z', { f: P.rust, w: 3.5 }) + K.path('M-14,-85L-15,-92L-6,-95L3,-93L12,-96L15,-88L10,-83L-4,-85Z', { f: P.rust, w: 3.5 });
  for (i = 0; i < 16; i++) s += K.circ((r() - .5) * 10, -8 - i * 4.8, 1.6 + r() * 1.8, { f: i % 3 ? '#d98a55' : '#7d3a1b', w: 0 }); return s; }
/* tubes P, Q and R. Stand on 0,0; 56 wide, 146 tall */
function tube(k, rust) { var in_ = 'M-26,-140L-26,-26A26,26 0 0,0 26,-26L26,-140Z', id = 'tc' + k + (tube.n = (tube.n || 0) + 1), w = function (y, h, c) { return '<rect x="-30" y="' + y + '" width="60" height="' + h + '" fill="' + c + '"/>'; }, s = '<clipPath id="' + id + '"><path d="' + in_ + '"/></clipPath>' + K.path(in_, { f: P.glass, w: 0 }) + '<g clip-path="url(#' + id + ')">'; if (k === 'P') s += w(-58, 60, '#8fd0dc') + K.line(-30, -58, 30, -58, { s: '#fff', w: 4 }); if (k === 'R') s += w(-112, 114, '#8fd0dc') + w(-124, 13, '#e9b84a') + K.line(-30, -112, 30, -112, { w: 2.5 }); s += K.g(nail(rust), { y: k === 'Q' ? -32 : -10, rot: k === 'P' ? 5 : -5 }); if (k === 'Q') { var r = K.rnd(4); for (var i = 0; i < 26; i++) s += K.circ(-22 + i % 7 * 7.4 + r() * 2, -5 - Math.floor(i / 7) * 8, 5, { f: '#fff', w: 2 }); } s += '</g>' + K.path('M-32,-146L-26,-140L-26,-26A26,26 0 0,0 26,-26L26,-140L32,-146', { w: 5 }) + K.path('M-15,-126L-15,-98', { s: '#fff', w: 5, o: .9 }); if (k !== 'P') s += K.path('M-22,-130L22,-130L28,-158L-28,-158Z', { f: P.wood, w: 5 }); return s; }
function rack(x, y, c, ru) { return K.g(K.rect(-150, -16, 300, 16, { f: P.wood, pr: 1, r: 3 }) + K.rect(-150, -110, 300, 12, { f: P.wood, w: 5, r: 3 }) + ['P', 'Q', 'R'].map(function (k, i) { return K.g(tube(k, ru[i]), { x: -80 + i * 80, y: -12 }); }).join('') + K.rect(-150, -74, 300, 13, { f: P.wood, w: 5, r: 3 }) + K.rect(-146, -112, 13, 104, { f: P.wood2, w: 5 }) + K.rect(133, -112, 13, 104, { f: P.wood2, w: 5 }), { x: x, y: y, sc: c }); }
function cloth() { var d = 'M462,466C458,420 470,386 484,362C496,344 538,344 548,356C556,344 604,344 614,356C624,344 664,344 676,362C690,386 702,420 698,466C680,456 668,474 650,464C630,456 616,474 596,464C578,456 560,474 540,464C520,456 502,474 484,464Z'; return K.path(d, { f: P.accent, pr: 1 }) + K.path('M500,352C492,390 494,430 500,462M581,352L581,462M660,352C668,390 666,430 660,462M470,400C540,412 620,412 692,400M464,436C540,446 620,446 698,436', { s: P.hi, w: 5, o: .85 }) + K.shade('M614,356C624,344 664,344 676,362C690,386 702,420 698,466C680,456 668,474 650,464C640,460 630,462 620,466Z', 2) + K.path(d, { w: 5 }); }
function ang(v) { return -120 + 9.6 * v; }
/* the film: two sealed jars with oxygen meters. set(k): k from 0 (start) to .25 (1 minute), .6 (1 day), 1 (1 week) */
function film(s, o) {
  var y = o.y, cx = { w: 572, s: 850 }, cy = y + 98, jt = y + 222, jb = jt + o.jh, bot = jb + (o.over ? 16 : 52);
  s.add(K.path('M490,-10L490,' + y + 'M950,-10L950,' + y, { w: 5 }) + K.rect(460, y, 532, bot - y, { f: '#dfe8dc', pr: 1, r: 4 }) + K.rect(454, y - 8, 544, 15, { f: P.wood2, r: 5 }));
  var J = {}, N = {}; ['w', 's'].forEach(function (k) { var x = cx[k], g = '', nu = ''; for (var v = 0; v <= 25; v++) { var a = ang(v) * Math.PI / 180, m = v % 5 === 0; g += K.line(x + Math.sin(a) * 82, cy - Math.cos(a) * 82, x + Math.sin(a) * (m ? 69 : 76), cy - Math.cos(a) * (m ? 69 : 76), { w: m ? 4.5 : 2.5 }); if (m) nu += K.text(v, x + Math.sin(a) * 52, cy - Math.cos(a) * 52 + 9, { size: 25 }); }
    s.add(K.path('M' + (x - 92) + ',' + jt + 'L' + (x - 92) + ',' + (jb - 12) + 'Q' + (x - 92) + ',' + jb + ' ' + (x - 80) + ',' + jb + 'L' + (x + 80) + ',' + jb + 'Q' + (x + 92) + ',' + jb + ' ' + (x + 92) + ',' + (jb - 12) + 'L' + (x + 92) + ',' + jt + 'Z', { f: '#f2f8f4', w: 5 })); J[k] = s.add('');
    s.add(K.path('M' + (x - 78) + ',' + (jt + 16) + 'l0,' + (o.jh * .4), { s: '#fff', w: 7 }) + K.rect(x - 98, jt - 30, 196, 34, { f: P.ink, r: 5 }) + K.text('oxygen', x, jt - 5, { size: 27, f: P.paper }) + K.circ(x, cy, 90, { f: P.white, w: 6 }) + g); s.add(nu); N[k] = s.add(''); s.add(K.tag(k === 'w' ? 'damp iron wool' : 'burning splint', x, o.over ? jb - 4 : jb + 26, { size: 27 })); });
  var tm = s.add('');
  function need(k, v) { N[k].html(K.g(K.poly([[-5, 12], [0, -80], [5, 12]], { f: P.accent, w: 2.5 }), { x: cx[k], y: cy, rot: ang(v) }) + K.circ(cx[k], cy, 9, { f: P.ink, w: 0 }) + K.text(Math.round(v) + '%', cx[k], cy + 76, { size: 28 })); }
  function set(k) { var sp = k < .25 ? 21 - 5 * k / .25 : 16, wo = k < .25 ? 21 : k < .6 ? 21 - 9 * (k - .25) / .35 : 12 - 11 * (k - .6) / .4, ru = (21 - wo) / 20, lit = k < .25, f = jb - (o.over ? 26 : 8), x = cx.s, q = lit ? k / .25 : 1; need('s', sp); need('w', wo); tm.html(K.tag(k <= 0 ? 'start' : k < .249 ? 'seconds' : k < .251 ? '1 minute' : k < .599 ? 'hours' : k < .601 ? '1 day' : k < .999 ? 'days' : '1 week', 711, y + 30, { size: 27, pad: 8 }));
    J.w.html(K.g(tangle(mix('#87959a', P.rust, ru)), { x: cx.w, y: f, sc: o.over ? .95 : 1.2 }) + drop(cx.w - 72, f - 8, .8) + drop(cx.w + 72, f - 14, .8));
    var X = x + 26, Y = f - (o.over ? 32 : 58), bx = K.lerp(X, x + 8, q * .5), by = K.lerp(Y, f - 26, q * .5); J.s.html(K.path('M' + (x - 56) + ',' + f + 'l34,0l-6,-20l-22,0Z', { f: P.metal2, w: 4 }) + K.line(x - 40, f - 14, bx, by, { w: 13 }) + K.line(x - 40, f - 14, bx, by, { w: 6, s: P.wood }) + K.line(K.lerp(bx, x - 40, .24), K.lerp(by, f - 14, .24), bx, by, { w: 9 }) + (lit ? K.flame(bx, by + 6, .62 - .2 * q) : K.path('M' + bx + ',' + (by - 8) + 'c-8,-8 8,-14 0,-24', { s: P.metal2, w: 5 }))); }
  set(0); return { cx: cx, cy: cy, need: need, set: set, still: true };
}
function tangle(c) { var r = K.rnd(12), s = ''; for (var i = 0; i < 26; i++) { var x = (r() - .5) * 88, y = -8 - r() * 40 * (1 - Math.pow(Math.abs(x) / 52, 2)), a = 9 + r() * 15; s += '<path transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + (r() * 360).toFixed(0) + ')" d="M' + -a + ',0C' + -a + ',' + -a + ' ' + a + ',' + -a + ' ' + a + ',0C' + a + ',' + a * .8 + ' ' + -a * .4 + ',' + a * .7 + ' ' + -a * .3 + ',0" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>'; } return s; }
function tin(x, y) { return K.g(K.rect(-52, -66, 104, 66, { f: P.accent2, pr: 1, r: 5 }) + K.ell(0, -66, 52, 12, { f: P.metal }) + K.ell(0, -66, 41, 7, { f: '#f6d48a', w: 3 }) + K.rect(-52, -46, 104, 32, { f: P.ink, w: 0 }) + K.text('GREASE', 0, -21, { size: 27, font: 'sign', f: P.hi }) + K.path('M10,-70L44,-112', { w: 13 }) + K.path('M10,-70L44,-112', { w: 5, s: P.wood }), { x: x, y: y }); }
function rope(x, y) { return K.g([0, 1, 2, 3].map(function (i) { return K.ell(0, -12 - i * 15, 56 - i * 3, 13, { w: 18 }) + K.ell(0, -12 - i * 15, 56 - i * 3, 13, { w: 9, s: P.sand }); }).join('') + K.path('M44,-50C70,-40 62,-8 82,-6', { w: 17 }) + K.path('M44,-50C70,-40 62,-8 82,-6', { w: 8, s: P.sand }), { x: x, y: y }); }
function torch(x, y) { return K.g(K.rect(-24, -72, 48, 72, { f: P.blue, pr: 1, r: 8 }) + K.shadeR(4, -68, 18, 64, 2) + K.rect(-10, -88, 20, 18, { f: P.metal }) + K.path('M0,-88L0,-106L-34,-120', { w: 15 }) + K.path('M0,-88L0,-106L-34,-120', { w: 7, s: P.metal2 }), { x: x, y: y }); }
function brush(x, y) { return K.g(K.path('M-44,-24L50,-24', { w: 20 }) + K.path('M-44,-24L50,-24', { w: 11, s: P.wood }) + K.path([0, 1, 2, 3, 4, 5, 6].map(function (i) { return 'M' + (-46 + i * 8) + ',-14l0,13'; }).join(''), { w: 4 }), { x: x, y: y }); }
/* packet of cake. rust: 0 grey powder, 1 brown. Middle at 0,0; 190 x 150 */
function packet(rust, open) { return K.path('M-92,-62L92,-62L86,-50L92,64L-92,64L-86,-50Z', { f: '#e6f2f0', w: 5 }) + (open ? '' : K.path('M-92,-76L92,-76L92,-58L-92,-58Z', { f: P.accent, w: 5 })) + K.path('M-92,56L92,56L92,74L-92,74Z', { f: P.accent, w: 5 }) + K.path('M-72,48L-72,-4C-60,-26 -6,-26 4,-4L4,48Z', { f: '#c98443', w: 5 }) + K.path('M-76,0C-70,-34 0,-34 8,0C2,10 -6,0 -14,6C-24,14 -32,0 -42,8C-52,14 -60,2 -76,0Z', { f: P.rose, w: 5 }) + K.circ(-34, -28, 8, { f: P.accent, w: 4 }) + (open ? '' : K.g(K.rect(-25, -33, 50, 66, { f: P.white, w: 4, r: 3 }) + K.rect(-17, -8, 34, 32, { f: rust ? P.rust : '#8f9a9d', w: 3.5 }) + K.shadeR(-17, -8, 34, 32, 1) + K.line(-14, -20, 14, -20, { w: 4 }), { x: 48, y: 14, rot: 6 })) + K.path('M-78,-44L-78,-22', { s: '#fff', w: 6 }); }
function sachet(r, big) { return K.rect(-140, -104, 280, 208, { f: P.white, pr: 1, r: 6 }) + K.path('M-140,-82L140,-82M-140,82L140,82', { w: 4, dash: '9 8' }) + K.text('IRON POWDER', 0, -18, { size: 38, font: 'sign', cls: big ? '' : 'deco' }) + K.text('DO NOT EAT', 0, 42, { size: 42, font: 'sign', f: P.red, cls: big ? '' : 'deco' }); }
/* small half dial with no numbers: v from 0 to 1 */
function dialHalf(x, y, v) { return K.path('M' + (x - 62) + ',' + y + 'A62,62 0 0,1 ' + (x + 62) + ',' + y + 'Z', { f: P.white, w: 5 }) + K.path('M' + (x - 46) + ',' + (y - 4) + 'A46,46 0 0,1 ' + (x + 46) + ',' + (y - 4), { s: '#e6c6ae', w: 12, cap: 'butt' }) + K.path('M' + (x - 46) + ',' + (y - 4) + 'A46,46 0 0,1 ' + (x - Math.cos(v * Math.PI) * 46).toFixed(1) + ',' + (y - 4 - Math.sin(v * Math.PI) * 46).toFixed(1), { s: P.red, w: 12, cap: 'butt' }) + K.g(K.poly([[-4, 0], [0, -50], [4, 0]], { f: P.ink, w: 2 }), { x: x, y: y - 4, rot: -90 + v * 180 }) + K.circ(x, y - 4, 7, { f: P.ink, w: 0 }); }
/* small table with a paper cloth. k: 1 burning, 2 half left, 3 under the blanket. Stands on x,y; 120 wide, 90 tall */
function table7(x, y, k) { var z = k === 2 ? 1.35 : .86; return K.g(K.path('M-52,-70L-52,0M52,-70L52,0', { w: 12 }) + K.path('M-52,-70L-52,0M52,-70L52,0', { w: 4, s: P.wood }) + K.rect(-66, -84, 132, 14, { f: P.wood, w: 5, r: 3 }) + (k === 2 ? K.path('M-70,-88L-4,-88L2,-82L-6,-76L4,-70L-8,-62L0,-54L-10,-44C-18,-40 -24,-50 -34,-44C-44,-38 -54,-48 -70,-42Z', { f: P.white, w: 4.5 }) + K.path('M-4,-88L2,-82L-6,-76L4,-70L-8,-62L0,-54L-10,-44', { w: 9, s: '#2b2522' }) + K.path('M-58,-80L-58,-50M-36,-80L-36,-52', { s: P.accent, w: 5 }) + K.path('M18,-86l12,-3l8,4M44,-87l10,-2', { w: 4, s: '#55504c' }) : k === 1 ? K.path('M-70,-88L70,-88L70,-44C56,-38 48,-50 34,-44C22,-38 10,-50 -4,-44C-16,-38 -28,-50 -40,-44C-50,-38 -58,-48 -70,-42Z', { f: P.white, w: 4.5 }) + K.path('M-54,-80L-54,-50M-28,-80L-28,-52M-2,-80L-2,-50', { s: P.accent, w: 5 }) + K.flame(38, -82, .95) + K.flame(60, -74, .7) + K.flame(16, -84, .6) : K.path('M-80,-40C-82,-84 -74,-100 -60,-100C-20,-108 30,-108 62,-100C78,-98 82,-82 80,-38C66,-30 56,-44 42,-36C26,-28 14,-44 0,-36C-16,-28 -28,-44 -44,-36C-56,-30 -66,-44 -80,-40Z', { f: P.metal, w: 5 }) + K.path('M-66,-86C-20,-94 30,-94 66,-86', { w: 3, o: .5 }) + K.path('M-40,-100L-40,-38M40,-102L40,-36', { s: P.red, w: 8 })), { x: x, y: y, sc: z }); }
function blanket() { return K.path('M-34,-6C-14,-14 14,-14 34,-6L38,112C26,120 16,106 2,114C-12,122 -24,108 -40,114Z', { f: P.metal, pr: 1 }) + K.path('M-16,-10L-20,114M16,-10L20,110', { s: P.red, w: 8 }) + K.path('M-34,-6C-14,-14 14,-14 34,-6L38,112C26,120 16,106 2,114C-12,122 -24,108 -40,114Z', { w: 5 }); }
function snap(x, h, n) { return K.rect(x - 78, 82, 156, 152, { f: P.white, pr: 1, r: 3 }) + K.rect(x - 68, 92, 136, 132, { f: '#9cbdb6', w: 4 }) + K.g(h, { x: x, y: 158 }) + (n ? K.circ(x - 66, 96, 19, { f: P.ink, w: 0 }) + K.text(n, x - 66, 106, { size: 28, f: P.hi, font: 'sign' }) : K.circ(x, 84, 7, { f: P.accent, w: 3.5 })); }
/* bonfire behind a rope, with sparks */
function fireSide(s, x, z) { s.add(K.pool(x, 470, 128, '#ec7f37', .32)); var f = s.add(K.fire(x, 566, z)); f.pivot(x, 566); s.add([x - 112, x + 112].map(function (q) { return K.rect(q - 7, 496, 14, 76, { f: P.paper, pr: 1 }); }).join('') + K.path('M' + (x - 112) + ',508Q' + x + ',552 ' + (x + 112) + ',508', { w: 13 }) + K.path('M' + (x - 112) + ',508Q' + x + ',552 ' + (x + 112) + ',508', { w: 5, s: P.sand }), 'act'); var n = .2; if (!s.RM) s.tick(function (t, dt) { n -= dt; if (n < 0) { n = .34; var q = s.add(K.circ(0, 0, 3.5, { f: P.hi, w: 0 })), dx = (Math.random() - .5) * 90; s.tween(1300, function (k) { q.set({ x: x + dx * k, y: 400 - k * 170, op: 1 - k }); }, 'lin').then(function () { q.del(); }); } }); return f; }
})();
