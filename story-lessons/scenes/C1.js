/* C1: One tap, three jobs, and the drum that groaned */
(function () {
var K = window.K, P = K.P, L = K.place;
var BRASS = '#d9a441', BRASS2 = '#b57f2e', WATER = '#3f9fc6', TIN = '#a9b3b1';
/* the three windows of the viewer: each 206 x 200 */
var WX = [309, 537, 765], WY = 96, WW = 206, WH = 200, BR = 15.5;

/* =============== CHAPTER 1 =============== */
SL.scenes('C1', { 1: { beats: [

/* 1. the stuck gate */
function (s) {
  s.bg('front', front({ time: 'dusk' }));
  s.add(gateShut() + gateStep()); var bs = farBoats(s);
  s.add(house({}) + pipeFront(false)); 
  var w = s.actor('Wren', { x: 572, y: 402, sc: .86, mood: 'worried', pose: 'wave' });
  return { alt: 'Dusk, with black clouds. A high harbour wall with a big wooden gate, shut. Out at sea, the lights of three small boats. Wren stands on the wall, next to the gate house.',
    enter: function () { s.sfx.wind(); },
    do: function (done) { w.pose('point'); w.turn(-1); s.tap({ x: 352, y: 268, w: 92, h: 132 }, 'The gate house door', function () { w.pose('rest'); s.sfx.clank(); w.walk(405, { speed: 260 }).then(function () { return s.wait(200); }).then(done); }); } };
},

/* 2. inside the gate house */
function (s) {
  s.bg('room', K.room({ wall: '#a9b7ab', low: '#8d9d93' }) + stoneLines() + pipesOnWall());
  s.add(K.path('M360,318L360,340C360,368 333,368 335,346', { w: 10 }) + K.path('M360,318L360,340C360,368 333,368 335,346', { w: 4, s: P.metal }) + K.tag('TOOL BOX', 360, 300, { size: 27, font: 'sign' }));
  s.add(tapSink(498, 560) + freezer(648, 560) + boiler(824, 560, 1, false));
  var cards = [0, 1, 2].map(function (i) { var n = s.add(job(i), 'mid'); n.set({ x: 408 + i * 232, y: 176 }); return n; });
  var t = s.actor('Mr Tarn', { x: 402, y: 700, layer: 'fg', pose: 'pointup' }), w = s.actor('Wren', { x: 930, y: 690, layer: 'fg', dir: -1, mood: 'think', pose: 'think' });
  return { alt: 'Inside the gate house: a water tap, a freezer full of ice blocks and a boiler. An empty hook is marked tool box. Three job cards hang on the wall: call, open and hold.',
    say: function (j) { if (j === 0) { s.wait(900).then(function () { t.pose('shrug'); t.look(330, 330); }); } else { t.pose('rest'); w.mood('worried'); w.pose('shrug'); } },
    do: function (done) { w.pose('think'); w.mood('think'); var n = 0; cards.forEach(function (c, i) { s.tap({ x: 408 + i * 232, y: 200, r: 60 }, ['Call', 'Open', 'Hold'][i] + ' job card', function () { c.front(); c.to({ sc: 1.14, rot: i === 1 ? 2 : -2 }, 200, 'back'); var p = i === 0 ? toot(s, c) : i === 1 ? nudge(s, c) : blow(s, c); w.look(408 + i * 232, 200); p.then(function () { return c.to({ sc: 1, rot: 0 }, 220); }).then(function () { if (++n === 3) { w.mood('happy'); done(); } }); }); }); } };
},

/* 3. the push */
function (s) {
  s.bg('section', section()); var wd = windLines(s);
  var g = s.add(gateSide()), ghost = s.add('', 'fx'), air = s.add('', 'fx'), rp = s.add(rightPlunger());
  s.add(K.tag('gate', 882, 118, { size: 28 })); s.add(K.arrow(982, 222, 902, 222, { c: P.paper, w: 16 }) + K.text('wind', 942, 196, { size: 28, f: P.paper }));
  s.add(post()); var lv = s.add(''), pl = s.add(''), w = s.actor('Wren', { x: 384, y: 350, sc: 1.12, layer: 'fg', mood: 'cross' }), k = 0; w.B = Object.assign({}, w.B);
  /* long lever: pivot at 672,130; the rod joins at x = 500; hands at x = 452 and 430. Her knees bend as she pushes, so her hands stay on it. The plunger moves 72 of about 738 units of air */
  function lever(q) { k = q; var yr = 174 + 72 * q, m = (yr - 130) / (500 - 672), y = function (x) { return 130 + m * (x - 672); }; w.B.leg = 74 - 24 * q; w.x = 384 + 14 * q;
    pl.html(K.line(500, yr, 500, 264 + 72 * q, { w: 13 }) + K.line(500, yr, 500, 264 + 72 * q, { w: 5, s: P.metal }) + K.rect(482, 258 + 72 * q, 36, 14, { f: P.accent, w: 4 }));
    lv.html(K.line(408, y(408), 682, y(682), { w: 20 }) + K.line(408, y(408), 682, y(682), { w: 10, s: P.accent2 }) + K.circ(672, 130, 10, { f: P.metal, w: 5 }) + K.circ(500, yr, 7, { f: P.metal, w: 4 }));
    w.at(452, y(452), 'f', 0); w.at(428, y(428), 'b', 0); }
  lever(0);
  function back() { ghost.html(''); air.html(''); return k > 0 ? s.tween(200, function (e) { lever(1 - e); }) : Promise.resolve(); }
  function push() { w.mood('cross'); return s.tween(420, lever, 'in').then(function () { s.sfx.clank(); s.quake(7, 260); w.mood('shock'); g.shake(); rp.shake(); return s.wait(450); }); }
  function was() { air.html(K.rect(482, 258, 36, 14, { w: 4, dash: '7 7', s: P.accent }) + K.arrow(542, 265, 542, 337, { w: 9, c: P.accent2 })); }
  return { tall: true, alt: 'A cutaway side view. A clear pipe bends down, along under the quay and up again. Wren holds a long lever that works a plunger in the left end. A stop ring sits a little way in. A second plunger in the right end rests against the gate.',
    enter: function () { s.sfx.wind(); }, say: function () { w.look(880, 300); },
    choose: function (i, o, shown) {
      if (shown) { ghost.html(''); lever(1); was(); w.mood('worried'); return; }
      return back().then(function () {
        if (i === 0) { ghost.html(K.path(PIPE(), { s: P.hi, w: 12, dash: '22 16' }) + K.path('M881,142L978,160L978,600L881,590Z', { f: '#ffffff66', w: 5, dash: '14 10' }) + K.arrow(900, 275, 964, 275, { c: P.hi, w: 14 })); ghost.show(200); return s.wait(700).then(function () { return ghost.hide(150); }).then(push); }
        if (i === 1) { ghost.html(K.arrow(500, 290, 500, 380, { c: P.hi, w: 14 }) + K.path('M500,390L500,470Q500,500 530,500L580,500', { s: P.hi, w: 10, dash: '18 16' }) + K.text('?', 626, 518, { size: 54, f: P.hi })); ghost.show(200); return s.wait(700).then(function () { return ghost.hide(150); }).then(push).then(function () { pushes(air); return s.wait(400); }); }
        return push();
      }).then(function () { if (i === 2) was(); w.mood('worried'); }); },
    right: function () { w.mood('think'); } };
},

/* 4. the viewer: ice, then water */
function (s) {
  s.bg('viewer', viewerRoom()); viewer(s); var A = [solid(s, WX[0]), liquid(s, WX[1])], frame = frames(s), sh = [0, 1].map(function (i) { return shutter(s, i); });
  plates(s, ['ICE', 'WATER', '?']); cloth(s); s.add(K.text('Model. Not to scale.\nEach ball is one water particle.', 312, 380, { size: 27, a: 'l', lh: 32 }));
  s.add(iceBlock(480, 534, 88, 70) + K.beaker(588, 538, .82, { c: WATER, lev: .7 }));
  var b = s.actor('Bosun', { x: 720, y: 546, sc: .8 }), t = s.actor('Mr Tarn', { x: 350, y: 772, layer: 'fg', pose: 'pointup' }), w = s.actor('Wren', { x: 936, y: 746, dir: -1, layer: 'fg', mood: 'tired', pose: 'hips' });
  return { alt: 'A brass viewer stands on the bench, with an ice block and a glass of water in front. It has three windows. Two are closed, and a cloth covers the third. A dial has two stops: ice and water.',
    say: function (j) { if (j === 1) { t.pose('rest'); w.mood('think'); w.look(690, 440); b.hop(2); } }, cap: function () { w.mood('calm'); },
    do: function (done) { t.pose('point'); var seen = {}, d = s.dial({ x: 820, y: 402, r: 36, v: -1, stops: ['ICE', 'WATER'], sweep: 120, gap: 22, size: 27, label: 'Viewer dial', f: BRASS }, function (i) {
        sh.forEach(function (n, j) { if (j === i) { s.sfx.clank(); n.to({ sy: .02 }, 320).then(function () { n.el.style.display = 'none'; }); } }); if (seen[i]) return; seen[i] = 1;
        var ring = s.add(K.circ(0, 0, BR + 9, { s: P.accent, w: 5, dash: '9 7' }), 'fx'), off = s.tick(function () { var q = A[i].list[i ? 8 : 12]; ring.set({ x: q.px + WX[i], y: q.py + WY }); });
        if (i === 0) { b.mood('sad'); w.mood('shock'); w.pose('point'); } s.wait(2300).then(function () { off(); ring.del(); if (seen[0] && seen[1] && !done.x) { done.x = 1; d.lock = true; w.mood('happy'); done(); } }); });
      d.node.el.setAttribute('aria-valuetext', 'off'); s.auto(function () { d.set(0); s.wait(2500).then(function () { d.set(1); }); }); } };
},

/* 5. Wren's drawing of steam */
function (s) {
  s.bg('viewer', viewerRoom()); viewer(s); solid(s, WX[0]); liquid(s, WX[1]); var st = gas(s, { x: WX[2], y: WY, w: WW, h: WH, n: 4, r: BR, v: 250, f: WATER, seed: 3 }); st.node.hide(); frames(s); plates(s, ['ICE', 'WATER', 'STEAM']); var c = cloth(s), off = false;
  s.add(K.text('Model. Not to scale.\nEach ball is one water particle.', 312, 380, { size: 27, a: 'l', lh: 32 })); s.add(iceBlock(370, 534, 88, 70) + K.beaker(478, 538, .82, { c: WATER, lev: .7 }));
  var b = s.actor('Bosun', { x: 576, y: 546, sc: .8 }), w = s.actor('Wren', { x: 700, y: 690, layer: 'fg', mood: 'happy', pose: 'rest' }), sheet = s.add('', 'mid'), th;
  function draw(r) { var pts = [[48, 52, 62, 24], [158, 44, -28, 60], [54, 150, 30, -58], [156, 146, -60, 22]]; sheet.html(K.rect(WX[2] - 10, 352, WW + 20, WH + 20, { f: '#fffdf4', pr: 1 }) + K.rect(WX[2], 362, WW, WH, { w: 4, s: P.metal2 }) + pts.map(function (q) { var x = WX[2] + q[0], y = 362 + q[1], l = Math.hypot(q[2], q[3]), u = q[2] / l, v = q[3] / l; return K.arrow(x + u * (r + 3), y + v * (r + 3), x + u * (r + 35), y + v * (r + 35), { w: 7 }) + K.circ(x, y, r, { f: WATER, w: 4 }); }).join('')); }
  draw(BR * 2); w.at(758, 530, 'f', 0); w.at(752, 560, 'b', 0);
  function reveal() { if (off) return Promise.resolve(); off = true; st.node.show(); s.sfx.whoosh(); w.look(868, 200); return c.to({ y: 330, x: 60, rot: 24, op: 0 }, 520, 'in').then(function () { c.hide(); w.mood('shock'); return s.wait(450); }); }
  function small() { return s.tween(600, function (k) { draw(K.lerp(BR * 2, BR, k)); }); }
  return { tall: true, alt: 'The viewer shows ice and water. A cloth covers the steam window. Wren holds up her drawing of steam: four balls, far apart, each with an arrow. Its frame is the same size as the windows.',
    say: function () { w.hop(1); },
    choose: function (i, o, shown) { if (th) th.del(); th = null; if (shown) { off = true; st.node.show(); c.hide(); draw(BR); return; }
      var p = i === 1 ? null : thought(s, 470, 590, 104, i === 0 ? '<g class="gr"></g>' : i === 2 ? K.circ(0, 0, 98, { f: P.accent2, w: 0, o: .75 }) + [[-44, -38], [40, -46], [-34, 42], [48, 36]].map(function (q) { return ball(q[0], q[1], BR, WATER); }).join('') : [[-54, -56], [-18, -72], [20, -70], [56, -54]].map(function (q) { return ball(q[0], q[1], BR, WATER); }).join(''));
      if (p) { th = p; if (i === 0) s.tween(600, function (k) { p.q('.gr') && (p.q('.gr').innerHTML = ball(0, 0, K.lerp(BR, 52, k), WATER)); }); return s.wait(750).then(reveal).then(function () { th = null; return p.hide(200); }); }
      return reveal().then(small); },
    right: function () { draw(BR); w.mood('happy'); w.hop(2); } };
},

/* 6. which window for which job? */
function (s) {
  s.bg('viewer', viewerRoom()); viewer(s); liquid(s, WX[0]); gas(s, { x: WX[1], y: WY, w: WW, h: WH, n: 4, r: BR, v: 250, f: WATER, seed: 3 }); solid(s, WX[2]); frames(s); var pt = plates(s, ['P', 'Q', 'R'], 1);
  s.add(K.text('Model. Not to scale. Real steam particles\nare much further apart.', 640, 380, { size: 27, lh: 32 }));
  var sh = [0, 1, 2].map(function (i) { return shutter(s, i); }), t = s.actor('Mr Tarn', { x: 356, y: 772, layer: 'fg', pose: 'pointup' });
  var slots = s.add(WX.map(function (x) { return K.rect(x + 3, 428, 200, 138, { w: 4, dash: '12 11', o: .6, r: 6 }); }).join('')); slots.hide();
  var home = [[412, 648, -3], [640, 652, 2], [868, 648, -2]], at = {}, seq = [], cd = [0, 1, 2].map(function (i) { var n = s.add(job(i, 1), 'act'); n.set({ x: [540, 706, 872][i], y: 656, rot: home[i][2], sc: .78 }); return n; });
  return { tall: true, alt: 'The viewer shows three moving windows, lettered P, Q and R. The names have been taken off. Three job cards lie on the bench: call, open and hold.',
    enter: function () { sh.forEach(function (n, i) { s.wait(250 + i * 220).then(function () { s.sfx.clank(); n.to({ sy: .02 }, 300).then(function () { n.hide(); }); }); }); },
    task: function () { t.walk(120); slots.show(200); cd.forEach(function (n, i) { if (at[i] == null) n.to({ x: home[i][0], y: home[i][1], sc: 1 }, 380, 'out'); }); },
    sort: { keep: true, icons: [0, 1, 2].map(function (i) { return jobPic(i); }), iconBox: '-62 -62 124 124', place: function (i, b) { var k = seq.indexOf(i); if (k >= 0) seq.splice(k, 1); if (b == null) { delete at[i]; cd[i].to({ x: home[i][0], y: home[i][1], rot: home[i][2], sc: 1 }, 260, 'out'); } else { at[i] = b; seq.push(i); cd[i].front(); }
        /* two cards under one window sit one below the other; the pile closes up when a card leaves */
        seq.forEach(function (c, j) { var n = seq.slice(0, j).filter(function (q) { return at[q] === at[c]; }).length; cd[c].to({ x: WX[at[c]] + 103 + n * 10, y: 497 + n * 30, rot: 0, sc: 1 }, 280, 'out'); }); } },
    right: function () { var nm = ['WATER', 'STEAM', 'ICE']; nm.forEach(function (q, i) { s.wait(200 + i * 260).then(function () { s.sfx.click(); return pt[i].to({ sy: .05 }, 130); }).then(function () { pt[i].html(plate(WX[i], q)); return pt[i].to({ sy: 1 }, 200, 'back'); }); }); s.wait(500).then(function () { toot(s, cd[0]); nudge(s, cd[1]); }); t.pose('up'); } };
},

/* 7. three jobs done */
function (s) {
  s.bg('front', front({ time: 'dusk' })); var far = farBoats(s, true), g = s.add(gateShut()), wat = s.add('', 'mid'); s.add(house({ open: 1, whistle: 1 }));
  var t = s.actor('Mr Tarn', { x: 366, y: 394, sc: .49, goggles: true, gloves: true, pose: 'reach' }); wat.html(pipeFront(false));
  s.add(gateStep(), 'act');
  var ic = s.add(iceBlock(0, 0, 78, 84), 'act'); ic.set({ x: 709, y: 480 }); ic.hide();
  var inset = s.add(K.path('M424,118L520,110L520,214L424,146Z', { f: '#ffffff44', w: 3, dash: '8 7' }) + '<clipPath id="ins"><circle cx="596" cy="164" r="84"/></clipPath>' + K.circ(596, 164, 84, { f: '#e9a06c', pr: 1 }) + '<g clip-path="url(#ins)"><g class="mist"></g>' + whistle(596, 232, 1.5) + '</g>' + K.circ(596, 164, 84, { w: 7 }), 'mid'); inset.hide();
  var b = s.actor('Bosun', { x: 572, y: 390, sc: .86 }), w = s.actor('Wren', { x: 958, y: 402, sc: .86, dir: -1, mood: 'happy' }), ran = false, stop;
  function mist() { var q = 0; stop = s.tick(function (tm, dt) { q -= dt; if (q > 0) return; q = .045; puffMist(s, inset.q('.mist'), 596, 232, 1.5); puffMist(s, mg.el, 400, 168, .8); }); } var mg = s.add('', 'mid');
  function go(now) { if (ran) return; ran = true; inset.pop(); mist(); s.sfx.whistle(); b.hop(2); s.wait(600).then(function () { t.pose('rest'); return s.tween(700, function (k) { wat.html(pipeFront(k)); }, 'lin'); }).then(function () { s.sfx.clank(); return s.tween(700, function (k) { g.html(gateOpen(k)); }); }).then(function () { ic.show(); s.sfx.thud(); return ic.to({ y: 604 }, 260, 'in'); }).then(function () { far.forEach(function (n, i) { s.wait(i * 500).then(function () { sailIn(s, n, i); }); }); }); }
  return { alt: 'The whistle blows and the clear pipe is full of blue water. The gate stands open, held by a big block of ice. Three boats sail in. Mr Tarn works the boiler alone, in gloves and goggles.',
    enter: go, say: function (j) { if (j === 1) { w.mood('think'); w.pose('point'); w.look(700, 540); } }, task: function () { w.pose('think'); },
    model: function () { w.mood('happy'); w.pose('rest'); b.hop(2); var bk = s.add(K.path('M-26,-22L26,-22L19,24L-19,24Z', { f: P.metal, pr: 1 }) + K.path('M-26,-22C-20,-52 20,-52 26,-22', { w: 5 }), 'fx'), wt = s.add('', 'act'); bk.set({ x: 920, y: 372 });
      w.walk(930, { face: -1 }).then(function () { w.at(872, 338, 'f'); return bk.to({ x: 846, y: 352 }, 350); }).then(function () { s.sfx.pour(); bk.to({ rot: -112 }, 250); return s.tween(2600, function (k) { var e = Math.min(1, k * 5), g = Math.max(0, k * 5 - 4), y = K.lerp(360, 606, e), y0 = K.lerp(360, 606, g), u = Math.sin(k * 60) * 2; if (g >= 1) return wt.html(''); wt.html(K.path('M' + (806 + u) + ',' + y0 + 'C' + (798 - u) + ',' + (y0 + 50) + ' ' + (804 + u) + ',' + (y - 40) + ' 796,' + y + 'L824,' + y + 'C818,' + (y - 50) + ' ' + (822 - u) + ',' + (y0 + 40) + ' ' + (822 + u) + ',' + y0 + 'Z', { f: '#8fd0d8', w: 4 }) + (e >= 1 ? K.ell(808, 610, 34 + 90 * k, 7 + 9 * k, { s: P.paper, w: 4, o: 1 - k * .7 }) + K.ell(808, 610, 26 + 40 * k, 6 + 4 * k, { f: '#8fd0d8', w: 4 }) : '')); }, 'lin'); }).then(function () { bk.hide(300); w.pose('shrug'); }); } };},

/* 8. the tin badge */
function (s) {
  s.bg('tin', K.room({ wall: '#cda87a', low: '#b58e60' }) + stoneLines());
  var inside = L.sky('dusk', { sun: false }) + K.sea(300, 470) + K.rect(290, 320, 250, 30, { f: P.stone }) + K.rect(396, 296, 60, 56, { f: P.wood2 }) + '<g class="wvz"></g>' + [318, 366].map(function (x, i) { return K.line(x, 400, x, 340, { w: 5 }) + K.path('M' + (x - 24) + ',398l50,0l-8,16l-34,0z', { f: [P.accent, P.blue][i], w: 4 }); }).join('');
  s.add(K.window(306, 252, 214, 190, inside));
  var w = s.actor('Wren', { x: 359, y: 566, sc: .88, mood: 'happy', layer: 'mid' }), b = s.actor('Bosun', { x: 472, y: 456, sc: .78, layer: 'mid' });
  /* they are outside: the wall below the glass and the frame go over them */
  s.add(K.rect(270, 452, 290, 110, { f: '#b58e60', w: 0 }) + K.line(250, 430, 250, 430, { w: 0 }) + [282, 380, 478].map(function (x) { return K.line(x, 466, x, 556, { w: 3, o: .5 }); }).join('') + K.path('M330,270L352,270L322,330ZM470,262L500,262L446,352L440,330Z', { f: '#fff', w: 0, o: .35 }) + K.line(413, 252, 413, 442, { s: P.wood2, w: 8 }) + K.rect(306, 252, 214, 190, { w: 5 }) + K.rect(296, 242, 234, 210, { w: 5 }) + K.rect(286, 450, 254, 14, { f: P.wood, w: 5 }), 'mid');
  var t = s.actor('Mr Tarn', { x: 690, y: 668, shield: true, gloves: true, pose: 'rest', layer: 'act' });
  s.add(K.rect(-40, 528, 1360, 26, { f: P.wood, pr: 1 }) + K.rect(-40, 554, 1360, 210, { f: P.wood2, w: 5 }) + [60, 300, 540, 780, 1020].map(function (x) { return K.rect(x, 576, 216, 190, { f: '#a5632f', w: 5, r: 4 }) + K.rect(x + 82, 596, 52, 14, { f: BRASS, w: 4, r: 6 }); }).join(''), 'fg');
  s.add(K.rect(776, 500, 130, 28, { f: P.metal2, pr: 1, r: 5 }) + K.circ(886, 514, 7, { f: P.red, w: 3 }) + K.path('M790,496L880,496', { s: P.orange, w: 9 }), 'fg');
  var pot = s.add('', 'fg'), mould = s.add('', 'fg'), strip = s.add('', 'mid'); pot.pivot(880, 470); mould.pivot(958, 500);
  /* m: how far the lump has melted. how: 1 = tilted and pouring (level top through the lip), 2 = emptied */
  function potD(m, t_, how) { pot.html('<clipPath id="ptc"><path d="M792,440L878,440L870,492L800,492Z"/></clipPath>' + K.path('M792,440L878,440L870,492L800,492Z', { f: '#4a5358' }) + '<g clip-path="url(#ptc)">' + (how === 2 ? '' : how === 1 ? K.path('M878,440L816,492L870,492Z', { f: TIN, w: 4 }) : m > 0 ? K.rect(790, 470 - m * 4, 90, 30, { f: TIN, w: 4 }) : '') + '</g>' + (m < 1 ? K.g(K.path('M-30,0L-24,-26L-4,-36L22,-30L32,-4L26,0Z', { f: TIN, w: 5 }) + K.path('M-10,-26L8,-22', { s: '#fff', w: 4 }), { x: 835, y: 478, sc: 1 - m * .6, o: 1 - m }) : '') + K.path('M792,440L878,440L870,492L800,492Z', { w: 6 }) + K.path('M798,472L745,478', { w: 15 }) + K.path('M798,472L745,478', { w: 7, s: P.wood })); }
  function mouldD(f) { mould.html(K.rect(916, 470, 80, 58, { f: '#3f474b', pr: 1, r: 4 }) + K.g(gateShape(), { x: 956, y: 499, sc: .36 }).replace(/#FILL/g, f)); }
  potD(0); mouldD('#23292c');
  function frame5(seq) { strip.html(K.rect(296, 74, 688, 158, { f: P.ink, pr: 0, r: 8 }) + [0, 1, 2, 3, 4].map(function (i) { var x = 306 + i * 136; return K.rect(x, 90, 124, 124, { f: P.white, w: 0, r: 4 }) + (seq[i] == null ? K.text(i + 1, x + 62, 172, { size: 56, f: P.metal, font: 'sign' }) : K.g(tinPic(seq[i], s.RM, 'st' + i), { x: x + 62, y: 152, sc: 1.18 })); }).join('') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(function (i) { return K.rect(312 + i * 49, 79, 20, 7, { f: P.paper, w: 0 }) + K.rect(312 + i * 49, 219, 20, 7, { f: P.paper, w: 0 }); }).join('')); } frame5([]);
  var told = 0;
  return { tall: true, alt: 'Indoors, Mr Tarn wears a face shield and thick gloves. A lump of grey tin sits in a pot on a hot plate, next to a dry mould. He is alone. Wren and Bosun watch through a closed window. Behind them, waves hit the shut gate.',
    enter: function () { var z = s.L.mid.querySelector('.wvz'); s.tick(function (tm) { var k = (tm * .5) % 1; if (z) z.innerHTML = K.path('M' + (420 - 30 * k) + ',322q-10,' + (-60 * Math.sin(k * 3.14)) + ' -24,' + (-34 * Math.sin(k * 3.14)) + 'q8,10 2,' + (20 * Math.sin(k * 3.14) + 14), { f: P.paper, w: 3 }); }); },
    say: function () { t.pose('point'); b.hop(1); }, task: function () { t.pose('rest'); },
    order: { icons: [0, 1, 2, 3, 4, 5].map(function (i) { return tinPic(i, s.RM, 'ic'); }), iconBox: '-52 -52 104 104', place: frame5,
      slip: function (q) { if (q.indexOf(5) >= 0) { var lost = q.indexOf(0) < 0 || q.indexOf(4) < 0; if (lost && !told) { told = 1; return 1; } return 0; } if (q.indexOf(2) < q.indexOf(1)) return 2; return -1; } },
    right: function () { frame5([0, 1, 2, 3, 4]); t.pose('think'); s.sfx.fizz(); s.tween(1100, potD, 'lin').then(function () { return t.walk(752); }).then(function () { return t.at(754, 477, 'f', 200); }).then(function () { t.at(802, 400, 'f', 420); return pot.to({ x: 27, y: 9, rot: 40 }, 420, 'out'); }).then(function () { potD(1, 0, 1); s.sfx.pour(); var j = s.add(K.path('M923,456C944,454 956,462 956,500', { w: 15 }) + K.path('M923,456C944,454 956,462 956,500', { s: '#cdd6d4', w: 8 }), 'fg'); return s.wait(600).then(function () { j.del(); mouldD(TIN); potD(1, 0, 2); t.at(754, 477, 'f', 420); return pot.to({ x: 0, y: 0, rot: 0 }, 420); }); }).then(function () { t.pose('up'); w.hop(2); }); } };
},

/* 9. morning */
function (s) {
  s.bg('morning', L.harbour({ time: 'day', stores: false, vx: 1130, vs: .8 }) + K.rect(-40, 396, 560, 30, { f: P.stone, pr: 1 }) + K.rect(660, 396, 700, 30, { f: P.stone, pr: 1 }) + K.rect(520, 360, 140, 76, { f: P.wood, pr: 1 }) + K.path('M566,360l0,76M612,360l0,76', { w: 4 }));
  [[446, 1, P.accent], [560, 2, P.blue], [674, 0, P.green]].forEach(function (q, i) { s.add(K.g(crewBoat(q[2], i), { x: q[0], y: 508, sc: .55 })); });
  var w = s.actor('Wren', { x: 352, y: 728, mood: 'happy', pose: 'wave', layer: 'fg' });
  s.add(closeUp(), 'act'); var bd = s.add(K.g(badge(), { x: 868, y: 290, sc: 1.1 }), 'act'); bd.pivot(868, 290);
  var b = s.actor('Bosun', { x: 722, y: 428, sc: 1.1, layer: 'fg' }); b.look(900, 420);
  return { alt: 'A calm morning. You wear an apron with a shiny tin badge in the shape of a gate. The crews of three boats wave. Bosun looks at himself in the badge.',
    enter: function () { s.wait(400).then(function () { b.hop(2); }); }, say: function () { s.wait(1700).then(function () { w.mood('shock'); w.pose('cover'); return s.wait(900); }).then(function () { w.mood('happy'); w.pose('shrug'); }); },
    do: function (done) { w.pose('up'); s.tap({ x: 868, y: 290, r: 76 }, 'Your badge', function () { s.sfx.bell(); bd.to({ sc: 1.25, rot: -6 }, 200, 'back'); s.confetti(850, 290, 26); b.pose('flap'); w.hop(3); s.wait(1100).then(done); }); } };
}
] },

/* =============== CHAPTER 2 =============== */
2: { beats: [

/* 1. the bonfire */
function (s) {
  s.bg('bonfire', L.beach({ time: 'night', mx: 800, vx: 1040 }) + cliffStores() + K.ell(540, 618, 250, 34, { f: P.orange, w: 0, o: .4 }));
  folk(s, 0, { x: 322, y: 612, sit: true, pose: 'hold', hold: guitar() }); folk(s, 1, { x: 190, y: 620, sit: true, pose: 'reach' }); folk(s, 4, { x: 676, y: 606, sit: true, dir: -1, pose: { f: [.62, .3], b: [-.12, .9] }, hold: '<g transform="scale(-1,1)">' + stick() + '</g>' }); folk(s, 3, { x: 1130, y: 630, dir: -1, pose: 'rest', mood: 'happy' }); folk(s, 2, { x: 70, y: 640, pose: 'rest' });
  s.add(K.path('M250,606L372,606M652,600L756,600', { w: 26 }) + K.path('M250,606L372,606M652,600L756,600', { w: 16, s: P.wood2 }), 'bg'); s.add(K.fire(540, 606, 1.35));
  var dr = s.add(K.g(drum({ b: 30 }), { x: 906, y: 586, sc: .92 }) + K.path('M900,479L990,474C1004,514 1004,554 990,590L886,590C902,554 888,514 900,479Z', { f: P.night2, w: 0, o: .62, cls: 'dk' }));
  s.add(K.crate(776, 606, .8));
  var w = s.actor('Wren', { x: 446, y: 690, layer: 'fg', mood: 'shock', pose: 'cover' }), b = s.actor('Bosun', { x: 774, y: 538, dir: 1 });
  function groan() { s.sfx.tone(95, .7, 'sawtooth', .08, 50); dr.shake(); } 
  return { alt: 'A warm night on the beach. Families sit round a big bonfire with music and food. Near the fire, half in shadow, lies something round and metal.',
    enter: groan, say: function (j) { if (j === 0) { s.wait(300).then(groan); w.look(900, 530); } else { w.pose('think'); w.mood('worried'); b.pose('flap'); s.wait(700).then(function () { b.pose('rest'); }); } },
    do: function (done) { s.tap({ x: 906, y: 522, r: 78 }, 'The thing that groaned', function () { groan(); dr.q('.dk').style.display = 'none'; s.cam(800, 480, 1.25, 600); s.quake(6, 400); w.hop(1); s.wait(1200).then(done); }); } };
},

/* 2. everyone back */
function (s) {
  s.bg('danger', L.sky('night', { mx: 1130 }) + K.sea(412, 560, '#1f5f6b') + K.rect(-60, 540, 1400, 240, { f: '#a59a78' }) + [130, 380, 560, 850, 1160].map(function (x, i) { return K.path('M' + x + ',' + (650 + i % 3 * 20) + 'q12,-9 24,0', { w: 3, o: .4 }); }).join(''));
  var far = s.add(K.ell(360, 598, 170, 26, { f: P.orange, w: 0, o: .4 }) + K.fire(330, 590, 1.1) + K.path('M590,420C640,380 700,470 760,590S1000,640 1400,636', { w: 5 }) + K.g(drum({ b: 36 }), { x: 520, y: 582, sc: 1.3 })), tg = s.add(K.path('M584,424C570,416 548,430 522,450', { w: 4 }) + K.g(K.tag('NEW. EMPTY.\nSEALED FOR\nA LEAK TEST.', 0, 0, { size: 27, pad: 9 }), { x: 518, y: 500, rot: -3 })), wall = s.add(K.rect(560, 404, 130, 300, { f: P.stone2, pr: 1 }) + [448, 492, 536, 580, 624, 668].map(function (y, i) { return K.path('M560,' + y + 'L690,' + y + 'M' + (i % 2 ? 600 : 644) + ',' + y + 'l0,-44', { w: 4, o: .6 }); }).join('') + K.rect(546, 388, 158, 24, { f: P.stone, pr: 1 }), 'mid');
  far.pivot(430, 585);
  var A = [s.actor('Mr Tarn', { x: 760, y: 668, dir: 1, pose: 'wave', mood: 'worried' }), s.actor('Wren', { x: 908, y: 672, dir: -1, mood: 'worried', layer: 'fg' }), folk(s, 0, { x: 980, y: 650, mood: 'shock', dir: -1 }), folk(s, 5, { x: 1060, y: 672, mood: 'worried', dir: -1 }), folk(s, 1, { x: 1130, y: 654, mood: 'shock', dir: -1 })], x0 = A.map(function (a) { return a.x; }), x1 = [764, 846, 912, 966, 1040], last = -9, kk = 0;
  function pan(k) { kk = k; tg.set({ op: Math.max(0, 1 - k * 4) }); far.set({ x: -90 * k, sc: 1 - .62 * k, y: -20 * k }); wall.set({ x: 800 * (1 - k) }); A.forEach(function (a, i) { a.x = K.lerp(x0[i], x1[i], k); }); } pan(0);
  s.tick(function (t) { var on = s.t - last < .25 && kk < 1; A.forEach(function (a) { if (a.walking && !on) a.ph = 0; a.walking = on; }); });
  return { alt: 'A steel drum lies on its side by the fire. Its two flat ends bulge outwards. Its tag says: new, empty, sealed for a leak test. A thin wire runs from its cap along the sand. Mr Tarn waves everybody away.',
    enter: function () { s.sfx.tone(95, .7, 'sawtooth', .08, 50); }, say: function (j) { if (j === 0) { A[0].hop(1); } else { A[0].pose('rest'); A[1].pose('shrug'); A[1].mood('shock'); } },
    do: function (done) { var end = false; A.forEach(function (a) { a.turn(1); a.pose('rest'); }); A[0].pose('wave'); var ar = s.add('<g class="nudge">' + K.arrow(670, 190, 950, 190, { c: P.hi, w: 34, lw: 5 }) + '</g>', 'ui'), n = s.add(K.rect(280, 70, 720, 640, { f: 'transparent', w: 0 }), 'ui');
      s.drag(n, { x0: 0, x1: 260, y0: 0, y1: 0, key: 40, label: 'Lead everyone to the right, behind the wall', move: function (x) { if (end) return; last = s.t; ar.set({ x: x * .3, op: 1 - x / 260 }); pan(x / 260); if (x >= 258) { end = true; n.lock = true; ar.hide(); s.sfx.ok(); A.forEach(function (a, i) { a.pose('rest'); a.mood(i ? 'calm' : 'happy'); a.turn(-1); }); s.wait(1200).then(done); } } });
      s.auto(function () { s.tween(900, function (k) { n.put(260 * k, 0); }); }); } };
},

/* 3. the model on a cool day */
function (s) {
  s.bg('seawall', seawall()); farDrum(s, { fire: 1, b: 34 }); var c = theCase(s, { full: 1 }), g = c.gas; s.add([0, 1, 2].map(function (i) { return K.circ(436 + i * 44, 394, 15, { f: P.night2, w: 5 }); }).join('')); s.add(K.tag('Model.\nNot to scale.\nA real drum holds\na huge number\nof particles.', 835, 214, { size: 30, pad: 20 }));
  var t = s.actor('Mr Tarn', { x: 560, y: 772, layer: 'fg', pose: 'pointup', dir: -1 }), w = s.actor('Wren', { x: 918, y: 744, layer: 'fg', dir: -1, mood: 'think' }); folk(s, 0, { x: 190, y: 768, layer: 'fg' }); folk(s, 5, { x: 80, y: 716, layer: 'fg' }); folk(s, 1, { x: 1060, y: 768, layer: 'fg', dir: -1 }); folk(s, 4, { x: 1170, y: 768, layer: 'fg', dir: -1 });
  return { alt: 'Behind a thick stone wall, far from the fire. Mr Tarn has opened a case. In it is a model drum, lying on its side. Twelve small balls fly about inside, far apart. An arrow flashes outwards each time one hits a wall.',
    enter: function () { var ld = s.add(K.rect(296, 78, 368, 364, { f: P.wood2, pr: 1, r: 12 }) + K.rect(318, 100, 324, 320, { f: P.wood, w: 5, r: 8 }) + K.path('M440,420C440,452 520,452 520,420', { w: 12 }) + K.rect(340, 408, 34, 26, { f: BRASS, w: 4 }) + K.rect(586, 408, 34, 26, { f: BRASS, w: 4 })); ld.pivot(480, 78); s.wait(500).then(function () { s.sfx.clank(); return ld.to({ sy: .03 }, 420, 'in'); }).then(function () { ld.hide(); }); },
    say: function () { w.look(480, 220); },
    do: function (done) { t.pose('point'); var q = g.list[4], n = 0, ring = s.add(K.circ(0, 0, 19, { s: P.ink, w: 5 }), 'fx'), lit = s.add('', 'fx'), last = -9, used = true, win = .5, pend = -9, auto = false, over = false;
      function lamps() { lit.html(K.g([0, 1, 2].map(function (i) { return K.circ(i * 44, 0, 15, { f: i < n ? P.hi : P.night2, w: 5 }); }).join(''), { x: 436, y: 394 })); } lamps();
      function good() { if (over) return; used = true; n++; lamps(); s.sfx.thud(); if (n === 3) { over = true; z.del(); w.mood('happy'); w.hop(1); s.wait(900).then(done); } }
      s.tick(function () { ring.set({ x: q.px + 345, y: q.py + 135 }); }); g.onhit = function (p) { if (p !== q && !auto) return; last = s.t; used = false; s.sfx.click(); if (auto || s.t - pend < .28) { pend = -9; good(); } };
      var z = s.tap({ x: 302, y: 84, w: 356, h: 350 }, 'Tap when the ringed particle hits a wall', function () { if (!used && s.t - last < win) good(); else { pend = s.t; win = Math.min(1.1, win + .12); } }, { keep: true, ring: false, noauto: true }); s.auto(function () { auto = true; }); } };
},

/* 4. the dial, and the build */
function (s) {
  s.bg('seawall', seawall()); farDrum(s, { fire: 1, b: 34 }); var c = theCase(s, { cloth: 1 }), g = c.gas, d = dial(s, 836, 198, 114); d.set(1.96)
  var t = s.actor('Mr Tarn', { x: 560, y: 772, layer: 'fg', pose: 'point' }), w = s.actor('Wren', { x: 920, y: 744, dir: -1, layer: 'fg', mood: 'worried' }), tg = s.add(K.line(742, 470, 742, 540, { w: 4 }) + K.circ(742, 470, 6, { f: BRASS, w: 4 }) + K.tag('NEW. EMPTY.\nSEALED FOR\nA LEAK TEST.', 742, 588, { size: 27 }), 'mid').hide(), v = [-1, -1, -1], N = [7, 12, 18], R = [6, 10, 15], V = [.6, 1, 1.4];
  function put() { g.set({ n: v[0] < 0 ? 12 : N[v[0]], r: v[1] < 0 ? 10 : R[v[1]], v: 150 * (v[2] < 0 ? 1 : V[v[2]]) }); c.cover(true); }
  function show() { var p = (N[v[0]] / 12) * V[v[2]] * V[v[2]]; c.cover(false); return c.dial.to(p, 600); } var S = [];
  return { tall: true, alt: 'A long wire runs to a round dial with three parts: same as the air outside, high, and danger. The needle points to danger. Beside it, the model still shows twelve balls at their cool-day speed. The small dial on the model is covered.',
    enter: function () { d.set(1); d.to(1.96, 900); }, task: function () { tg.pop(); t.pose('think'); w.pose('think'); },
    build: { mount: function (b) { ['Number of particles', 'Size of each particle', 'Speed'].forEach(function (q, i) { S[i] = b.seg(q, [['Fewer', 'Same', 'More'], ['Smaller', 'Same', 'Bigger'], ['Slower', 'Same', 'Faster']][i], function (j) { v[i] = j; put(); }); }); b.text('Set all three, then check.'); },
      check: function () { if (v.indexOf(-1) >= 0) return null; var r = v[1] === 2 ? 0 : v[0] === 2 ? 1 : v[0] === 0 || v[1] === 0 ? 2 : v[2] === 0 ? 3 : v[2] === 1 ? 'The model is still just as it was on the cool day. What does heating change?' : true; return show().then(function () { return s.wait(400); }).then(function () { return r; }); },
      solve: function () { v = [1, 1, 2]; S.forEach(function (q, i) { q.set(v[i], true); }); put(); show(); } },
    right: function () { w.mood('happy'); w.pose('up'); t.pose('rest'); } };
},

/* 5. which plan? */
function (s) {
  s.bg('seawall', seawall()); var fd = farDrum(s, { fire: 1, b: 34 }), c = theCase(s, { flame: 1 }), g = c.gas, d = dial(s, 836, 198, 114), ex = s.add('', 'fx'), th; d.set(1.96); c.dial.set(1.96); g.set({ v: 210 })
  var t = s.actor('Mr Tarn', { x: 560, y: 772, layer: 'fg', pose: 'rest' }), w = s.actor('Wren', { x: 920, y: 744, dir: -1, layer: 'fg', mood: 'shock' });
  function groan() { s.sfx.tone(95, .7, 'sawtooth', .08, 50); fd.drum.shake(); }
  function reset() { ex.html(''); if (th) th.del(); th = null; g.set({ v: 210 }); c.dial.set(1.96); c.fire(1); }
  return { alt: 'The model now has its twelve balls racing about, still far apart. Longer arrows flash on all four walls. The dial points to danger. Far down the beach the real drum groans by the fire.',
    enter: groan, say: function (j) { if (j === 0) { w.pose('point'); w.look(480, 220); } else { w.pose('rest'); w.mood('worried'); t.pose('hips'); } },
    choose: function (i, o, shown) { reset();
      function cool(ms) { c.fire(0); return s.tween(ms, function (k) { var f = K.lerp(1.4, 1, k); g.set({ v: 150 * f }); c.dial.set(f * f); }, 'lin'); }
      if (shown) { c.fire(0); g.set({ v: 150 }); c.dial.set(1); return; }
      if (i === 0) { s.sfx.splash(); t.pose('reach'); var q = 0, off = s.tick(function (tm, dt) { q -= dt; if (q > 0) return; q = .03; var n = s.add(K.path('M0,-9C7,2 5,9 0,9C-5,9 -7,2 0,-9Z', { f: '#8fd0d8', w: 3 }), 'fx'), x = 350 + Math.random() * 260; s.tween(420, function (k) { n.set({ x: x, y: K.lerp(74, 122, k) }); }, 'in').then(function () { n.del(); }); }); return cool(1900).then(function () { off(); t.pose('up'); }); }
      if (i === 1) { th = thought(s, 760, 590, 96, [[-40, 30], [-10, 50], [24, 40], [50, 20], [-56, 2], [4, 14]].map(function (p) { return ball(p[0], p[1], 10, P.accent2); }).join('') + K.text('z z', 14, -30, { size: 40 })); var ck = s.add(K.g(K.circ(0, 0, 50, { f: P.white, pr: 1 }) + '<g class="h1">' + K.line(0, 0, 0, -34, { w: 7 }) + '</g><g class="h2">' + K.line(0, 0, 22, 0, { w: 7 }) + '</g>', { x: 660, y: 118 }), 'fx'); return s.wait(700).then(function () { th && th.hide(200); return s.tween(1200, function (k) { ck.q('.h1').setAttribute('transform', 'rotate(' + k * 1080 + ')'); ck.q('.h2').setAttribute('transform', 'rotate(' + k * 90 + ')'); c.dial.set(1.96 + Math.sin(k * 30) * .03); }, 'lin'); }).then(function () { groan(); ck.hide(200); }); }
      th = thought(s, 760, 590, 96, K.rect(-66, -36, 132, 84, { w: 6 }) + [[-46, -22], [-20, -22], [6, -22], [32, -22], [50, -22]].map(function (p) { return ball(p[0], p[1], 9, P.accent2); }).join('') + K.arrow(-30, -40, -30, -74, { w: 9 }) + K.arrow(10, -40, 10, -74, { w: 9 }) + K.arrow(44, -40, 44, -74, { w: 9 })); return s.wait(700).then(function () { th && th.hide(200); ex.html(K.rock(400, 130, .5) + K.rock(478, 130, .62) + K.rock(560, 130, .5)); ex.set({ y: -60 }); return ex.to({ y: 0 }, 260, 'in'); }).then(function () { s.sfx.thud(); return s.wait(300); }).then(function () { groan(); fd.zoom(); return s.wait(900); }); },
    right: function () { w.mood('happy'); w.pose('up'); } };
},

/* 6. the hose and the graph */
function (s) {
  s.bg('seawall', seawall()); var fd = farDrum(s, { fire: 1, b: 34 }), jt = hose(s, 486, 520, 884, 388);
  var t = s.actor('Mr Tarn', { x: 400, y: 772, layer: 'fg', pose: 'carry' }), w = s.actor('Wren', { x: 930, y: 744, dir: -1, layer: 'fg', mood: 'happy' }); var nz = s.add(nozzle(), 'fg'); t.at(446, 540, 'f', 0); t.at(430, 562, 'b', 0);
  var G = graph(), gr = s.add(G.svg, 'fx'), mk = s.add('', 'fx'), scr = s.add(screen(), 'mid'); gr.pivot(640, 300); gr.hide();
  function mark(v, ok) { v = Math.max(0, Math.min(50, v)); mk.html(K.line(G.X(v), G.Y(0), G.X(v), G.Y(G.f(v)), { w: 6, dash: '10 9', s: ok ? P.green : P.accent }) + K.circ(G.X(v), G.Y(G.f(v)), 11, { f: ok ? P.green : P.accent, w: 4 }) + (v > 5 && v < 33 ? G.start(true) : '')); }
  return { tall: true, alt: 'From behind the wall, Mr Tarn sprays a long jet of water. It puts out the fire and runs over the drum. A line graph shows the pressure in the drum against the minutes since the fire was lit, 0 to 50. The line starts on a dashed line marked pressure at the start, climbs into a shaded part marked danger, comes down again and levels off.',
    enter: function () { s.sfx.fizz(); s.wait(900).then(function () { s.sfx.fizz(); fd.out(); }); }, say: function (j) { if (j === 0) { w.hop(2); } else { w.mood('worried'); w.pose('rest'); } },
    task: function () { jt.stop(); nz.hide(); scr.hide(); gr.pop(); t.hide(); w.walk(1130); },
    number: { say: function (v, ok) { mark(v, ok); } }, right: function () { mark(40, true); } };
},

/* 7. nobody moves */
function (s) {
  s.bg('seawall', seawall()); farDrum(s, { b: 24, smoke: 1, x: 950 }); var d = dial(s, 836, 198, 114, 1), c; d.set(1);
  var F = [folk(s, 0, { x: 340, y: 768, layer: 'fg', mood: 'think', pose: 'arms' }), folk(s, 5, { x: 424, y: 716, layer: 'fg', mood: 'worried', dir: -1 }), folk(s, 1, { x: 512, y: 768, layer: 'fg', dir: -1, mood: 'cross', pose: 'hips' }), folk(s, 4, { x: 606, y: 768, layer: 'fg', mood: 'think', pose: 'think' }), folk(s, 2, { x: 190, y: 768, layer: 'fg', mood: 'think' })];
  var w = s.actor('Wren', { x: 768, y: 744, layer: 'fg', dir: -1, mood: 'worried', pose: 'shrug' }), t = s.actor('Mr Tarn', { x: 934, y: 772, layer: 'fg', dir: -1, pose: 'hips' });
  return { alt: 'The fire is out and smoke drifts away. The dial points to: same as the air outside. The families behind the wall look at each other. Nobody has moved.',
    enter: function () { s.wait(700).then(function () { F[0].turn(1); F[2].turn(1); F[1].turn(1); return s.wait(900); }).then(function () { F[1].turn(-1); F[2].turn(-1); }); },
    model: function () { c = theCase(s, {}); c.node.pivot(480, 440); c.node.set({ sc: .2 }); c.node.to({ sc: 1 }, 350, 'back'); c.gas.set({ v: 210 }); c.dial.set(1.96); s.sfx.whoosh(); s.wait(700).then(function () { return s.tween(2000, function (k) { var f = K.lerp(1.4, 1, k); c.gas.set({ v: 150 * f }); c.dial.set(f * f); }, 'lin'); }).then(function () { F.forEach(function (f, i) { f.mood('happy'); f.pose(i % 2 ? 'up' : 'wave'); f.hop(2); }); w.mood('happy'); w.pose('up'); t.pose('wave'); }); } };
},

/* 8. the log book */
function (s) {
  s.bg('stores', L.inside({ counter: 0, lamp: false })); s.add(K.window(540, 120, 200, 150, L.sky('day', { mx: 690, my: 160 }) + K.sea(212, 290)));
  var t = s.actor('Mr Tarn', { x: 900, y: 650, dir: -1, pose: 'think', mood: 'think' }), w = s.actor('Wren', { x: 356, y: 640, sc: 1.06, mood: 'think' });
  t.p.hd.insertAdjacentHTML('beforeend', K.g(K.rect(-34, -4, 54, 9, { f: P.accent2, w: 4 }) + K.path('M20,-4L34,0L20,5Z', { f: P.paper, w: 3 }), { x: -40, y: -6, rot: -24 }));
  s.add(K.rect(-40, 540, 1360, 28, { f: P.wood, pr: 1 }) + K.rect(-40, 568, 1360, 200, { f: P.wood2, w: 5 }) + [60, 300, 540, 780, 1020].map(function (x) { return K.rect(x, 590, 216, 180, { f: '#a5632f', w: 5, r: 4 }) + K.rect(x + 82, 610, 52, 14, { f: BRASS, w: 4, r: 6 }); }).join(''), 'fg');
  s.add(logBook(), 'fg'); var mk = s.add('', 'fg'), c, ex = s.add('', 'fx'), LY = [350, 398, 446, 494];
  w.at(470, 470, 'f', 0); w.hold(K.g(K.rect(-4, -40, 8, 44, { f: P.accent, w: 4 }) + K.path('M-4,4l4,12l4,-12z', { f: P.paper, w: 3 }), { rot: 24 }));
  function model() { if (c) return; c = theCase(s, { top: 'fx' }); c.node.pivot(480, 440); c.node.set({ x: 320, y: -140, sc: .68 }); c.gas.set({ v: 210 }); c.dial.set(1.96); c.node.el.style.display = ''; }
  return { alt: 'Morning in the Stores. Wren writes in a big old book marked log. Mr Tarn reads over her shoulder, with a pencil behind his ear. The page has four lines of writing, each with a small sketch.',
    say: function () { s.wait(900).then(function () { t.pose('point'); w.mood('worried'); }); }, task: function () { w.at(432, 486, 'f'); w.mood('think'); },
    choose: function (i, o, shown) { model(); ex.front(); ex.html(''); c.gas.show(true); mk.html(K.rect(452, LY[i] - 33, 376, 44, { s: i === 1 ? P.accent : P.green, w: 6, r: 6 })); if (shown) return;
      if (i === 1) { return s.wait(900); }
      var G = [[-96, 20], [-60, -40], [20, 34], [70, -30], [100, 30]]; ex.html(K.g(i === 0 ? G.map(function (p) { return K.circ(p[0], p[1], 10, { f: P.orange, w: 3, dash: '5 4' }); }).join('') : i === 2 ? K.rect(20, -84, 110, 168, { w: 0, f: P.hi, o: .6 }) + K.rect(20, -84, 110, 168, { w: 5, dash: '10 8' }) : K.rect(-130, -84, 260, 168, { f: P.accent2, w: 0, o: .7 }), { x: 800, y: 154.6, sc: .68 })); return s.wait(750).then(function () { return ex.hide(150); }).then(function () { ex.html(''); ex.show(); return s.wait(700); }); },
    right: function () { mk.html(K.line(456, LY[1] - 10, 824, LY[1] - 10, { s: P.accent, w: 8 })); s.sfx.paper(); w.mood('happy'); t.mood('happy'); } };
},

/* 9. the football */
function (s) {
  s.bg('field', field()); var bl = s.add('', 'act'), pm = s.add('', 'act'), cr = s.add(K.crate(560, 560, 1.05), 'mid'), md = s.add('', 'fx'), G = [], th;
  var w = s.actor('Wren', { x: 400, y: 640, layer: 'act', mood: 'happy' }), b = s.actor('Bosun', { x: 690, y: 600, dir: -1 }); folk(s, 5, { x: 800, y: 560, sc: .8, dir: -1 }); folk(s, 1, { x: 900, y: 566, sc: .8, dir: -1, pose: 'wave' }); folk(s, 0, { x: 1090, y: 600, sc: .9, dir: -1 }); folk(s, 2, { x: 180, y: 600, sc: .9 });
  function pump(k) { var y = 500 - 40 * k; pm.html(K.path('M486,606C520,616 530,520 540,474', { w: 6 }) + K.rect(454, 530, 30, 84, { f: P.accent, pr: 1, r: 4 }) + K.line(469, 530, 469, y, { w: 8 }) + K.line(444, y, 494, y, { w: 14 }) + K.line(444, y, 494, y, { w: 5, s: P.wood }) + K.rect(440, 612, 58, 10, { f: P.metal2 })); w.at(482, y, 'f', 0); w.at(454, y, 'b', 0); }
  function ballAt(k) { bl.html(football(560, 470, 44, k)); } ballAt(0); pump(1);
  function model() { if (G.length) return Promise.resolve(); md.html(K.rect(300, 74, 680, 304, { f: BRASS, pr: 1, r: 10 }) + K.rect(312, 86, 656, 280, { f: P.white, w: 4, r: 6 }) + K.line(640, 86, 640, 366, { w: 4, o: .5 }) + '<path d="' + outline(SAG, 90) + '" transform="translate(477,214)" fill="#fdf3dc" stroke="' + P.ink + '" stroke-width="8"/>' + K.circ(803, 206, 92, { f: '#fdf3dc', w: 8 }) + K.text('flat ball', 477, 352, { size: 29 }) + K.text('hard ball', 803, 352, { size: 29 })); md.pivot(640, 240); md.pop(); G = [gas(s, { x: 477, y: 214, R: function (a) { return SAG(a) * 90 - 4; }, n: 6, r: 8, v: 120, f: P.orange, arrows: 22, base: 120, gap: 8, parent: md, seed: 5 }), gas(s, { x: 803, y: 206, R: function () { return 88; }, n: 12, r: 8, v: 120, f: P.orange, arrows: 22, base: 120, gap: 8, parent: md, seed: 8 })]; return s.wait(1100); }
  return { alt: 'A cool, cloudy day on the beach. Players wait for the match. Wren has pumped up a football. It is now round and hard.',
    enter: function () { var q = 0; s.tween(2400, function (k) { ballAt(Math.min(1, k * 1.05)); pump(.5 + .5 * Math.cos(k * Math.PI * 8)); var n = Math.floor(k * 4); if (n !== q) { q = n; s.sfx.noise(.2, 900, .1); } }, 'lin').then(function () { ballAt(1); pump(1); }); },
    say: function () { s.wait(2500).then(function () { w.pose('hips'); w.mood('think'); b.hop(1); }); },
    choose: function (i, o, shown) { if (th) { th.del(); th = null; } if (shown) { model(); return; } if (G.length || i === 2) return model();
      var s1 = ''; if (i === 0) [[-44, -30], [22, -48], [46, 16], [-16, 36], [-58, 30]].forEach(function (p) { s1 += football(p[0], p[1], 17, 1); }); else for (var y = -3; y < 4; y++) for (var x = -3; x < 4; x++) { var X = x * 20 + (y % 2 ? 10 : 0), Y = y * 17.4; if (Math.hypot(X, Y) < 66) s1 += ball(X, Y, 10, P.orange); }
      th = thought(s, 640, 230, 100, K.circ(0, 0, 80, { w: 6 }) + s1); var T = th; return s.wait(800).then(function () { T.hide(200); th = null; return model(); }); },
    right: function () { w.mood('happy'); w.pose('up'); w.hop(2); } };
},

/* 10. goal */
function (s) {
  s.bg('field', field()); s.add(K.g(drum({ b: 24, open: 1 }), { x: 898, y: 376, rot: 90, sc: .86 }) + K.path('M826,458C860,446 930,446 984,460C950,474 850,474 826,458Z', { f: P.sand, w: 5 }));
  s.add(K.crate(652, 462, .78) + K.crate(652, 398, .7) + K.path('M612,340C630,322 676,322 694,342L704,402C690,410 680,396 676,384C660,392 640,390 630,386C626,400 612,406 602,400Z', { f: P.accent, pr: 1 }));
  var b = s.actor('Bosun', { x: 776, y: 420, sc: .95, dir: -1 }), t = s.actor('Mr Tarn', { x: 344, y: 606, sc: .96, pose: 'hips' }), w = s.actor('Wren', { x: 506, y: 592, sc: .94, mood: 'happy', pose: 'arms' }), bl = s.add(football(0, 0, 32, 1), 'fg'); bl.set({ x: 596, y: 556 }); 
  var F = [folk(s, 0, { x: 1120, y: 560, sc: .85, dir: -1 }), folk(s, 1, { x: 1204, y: 590, sc: .9, dir: -1 }), folk(s, 5, { x: 1052, y: 610, sc: .9, dir: -1 }), folk(s, 4, { x: 190, y: 600, sc: .9 }), folk(s, 2, { x: 90, y: 620, sc: .9 })];
  return { alt: 'The match. Bosun is in goal. One goalpost is the old drum, standing on end, with its cap off and its two ends still bulging. The ball is at Wren\'s feet.',
    say: function () { t.pose('pointup'); t.look(898, 400); },
    do: function (done) { w.pose('rest'); s.tap({ x: 596, y: 556, r: 48 }, 'The ball', function () { s.sfx.thud(); w.hop(1); b.fly(742, 400, 500); s.tween(620, function (k) { bl.set({ x: K.lerp(596, 812, k), y: K.lerp(556, 380, k) - Math.sin(k * 3.14) * 70, rot: k * 520, sc: 1 - .36 * k }); }, 'lin').then(function () { s.sfx.ok(); s.confetti(790, 300, 24); s.burst(790, 230, 'GOAL!'); [w, t].concat(F).forEach(function (a) { a.pose('up'); a.mood('happy'); a.hop(3); }); bl.to({ y: 440 }, 300, 'bounce'); return s.wait(1500); }).then(done); }); } };
}
] } });

/* ================= pieces, chapter 1 ================= */
function ball(x, y, r, f) { return K.circ(x, y, r, { f: f, w: 3.5 }) + '<path d="M' + (x - r * .5) + ',' + (y - r * .2) + 'A' + r * .55 + ',' + r * .55 + ' 0 0,1 ' + x + ',' + (y - r * .55) + '" stroke="#fff" stroke-width="' + r * .18 + '" fill="none" stroke-linecap="round" opacity=".8"/>'; }
function thought(s, x, y, r, c) { var n = s.add(K.g(K.circ(0, 0, r, { f: P.white, w: 5, dash: '13 10' }) + c, { x: x, y: y }), 'fx'); n.pop(); return n; }
function blocks(x, y, w, h, f) { var s = K.rect(x, y, w, h, { f: f || P.stone2, pr: 1 }), j = 0; for (var q = y + 38; q < y + h; q += 38, j++) { s += K.line(x, q, x + w, q, { w: 3, o: .45 }); for (var i = x + (j % 2 ? 30 : 64); i < x + w - 8; i += 74) s += K.line(i, q - 38, i, q, { w: 3, o: .45 }); } return s; }
/* the harbour from inside: wall, gate gap at x 650-850, gate house on the left */
function front(o) { return L.sky('dusk', { mx: 930, my: 246 }) + K.g([[150, 70, 1.7], [470, 40, 1.9], [800, 66, 1.7], [1130, 50, 1.9]].map(function (q) { return K.cloud(q[0], q[1], q[2], { f: '#44616a', dark: 1 }); }).join(''), { cls: 'drift' }) + K.sea(284, 600) + blocks(-60, 400, 696, 204) + blocks(864, 400, 480, 204) + K.rect(-60, 388, 700, 22, { f: P.stone, pr: 1 }) + K.rect(860, 388, 480, 22, { f: P.stone, pr: 1 }) + K.sea(600, 770, P.sea2) + K.rect(628, 352, 26, 262, { f: P.stone, pr: 1 }) + K.rect(846, 352, 26, 262, { f: P.stone, pr: 1 }); }
function gateFace(x, y, w, h) { var s = K.rect(x, y, w, h, { f: P.wood, pr: 1 }); for (var i = 1; i < 6; i++) s += K.line(x + w * i / 6, y, x + w * i / 6, y + h, { w: 3, o: .6 }); return s + K.rect(x, y + 40, w, 20, { f: '#4a5358', w: 4 }) + K.rect(x, y + h - 62, w, 20, { f: '#4a5358', w: 4 }) + K.shadeR(x + w * .62, y, w * .38, h, 1); }
/* a stone step at the foot of the gate, with a lip. The ice block stands on it later */
function gateStep() { return K.rect(654, 604, 112, 20, { f: P.stone, pr: 1 }) + K.rect(750, 584, 16, 40, { f: P.stone, pr: 1 }); }
function gateShut() { return gateFace(654, 366, 192, 250); }
/* k: 0 shut, 1 open. The hinge is on the left post; the far edge swings out to sea */
function gateOpen(k) { var a = k * 1.2, w = 192 * Math.cos(a), d = 34 * Math.sin(a), x = 654, q = [[x, 366], [x + w, 366 - d * .2 + d * .5], [x + w, 616 - d], [x, 616]], s = K.poly(q, { f: P.wood, pr: 1 }); for (var i = 1; i < 6; i++) { var f = i / 6; s += K.line(x + w * f, K.lerp(q[0][1], q[1][1], f), x + w * f, K.lerp(q[3][1], q[2][1], f), { w: 3, o: .6 }); } return s + [.18, .8].map(function (v) { return K.poly([[x, K.lerp(366, 616, v)], [x + w, K.lerp(q[1][1], q[2][1], v)], [x + w, K.lerp(q[1][1], q[2][1], v) + 18], [x, K.lerp(366, 616, v) + 20]], { f: '#4a5358', w: 4 }); }).join(''); }
function fishBoat(c) { return K.path('M-70,-22L74,-22C68,4 56,14 40,16L-44,16C-60,12 -68,0 -70,-22Z', { f: c, pr: 1 }) + K.rect(-26, -62, 46, 40, { f: P.paper, w: 5 }) + K.rect(-16, -54, 24, 16, { f: P.hi, w: 4 }) + K.line(36, -22, 36, -96, { w: 5 }) + K.circ(36, -98, 10, { f: P.hi, w: 4 }); }
function farBoats(s, near) { return [[742, 336, .46], [852, 318, .42], [956, 346, .5]].map(function (q, i) { var n = s.add(fishBoat([P.accent, P.blue, P.green][i]), 'mid'); n.set({ x: q[0], y: q[1], sc: q[2] }); n.home = q; n.off = s.tick(function (t) { n.set({ x: q[0], y: q[1] + (s.RM ? 0 : Math.sin(t * 1.6 + i * 2) * 9), rot: s.RM ? 0 : Math.sin(t * 1.3 + i) * 6 }); }); return n; }); }
function sailIn(s, n, i) { n.off(); var ends = [[430, 672, .9], [590, 690, .95], [890, 680, .95]][i], x0 = n.x, y0 = n.y, s0 = n.sx; s.L.act.appendChild(n.el); return s.tween(500, function (k) { n.set({ x: K.lerp(x0, 808, k), y: K.lerp(y0, 372, k), rot: 0 }); }, 'io').then(function () { return s.tween(900, function (k) { n.set({ x: 808, y: K.lerp(372, 600, k), sc: K.lerp(s0, .52, k) }); }, 'lin'); }).then(function () { return s.tween(700, function (k) { n.set({ x: K.lerp(808, ends[0], k), y: K.lerp(600, ends[1], k), sc: K.lerp(.52, ends[2], k) }); }, 'out'); }); }
function house(o) { var s = blocks(304, 222, 190, 176, '#c98f5e') + K.path('M288,226L400,164L510,226Z', { f: P.accent, pr: 1 }); if (o.open) s += K.rect(322, 244, 154, 150, { f: '#4f3a2a', w: 6 }) + K.g(boiler(0, 0, 1, true), { x: 440, y: 394, sc: .56 }); else s += K.rect(358, 282, 78, 116, { f: P.sea2, pr: 1 }) + K.circ(422, 342, 6, { f: P.hi, w: 3 }) + K.rect(312, 290, 34, 36, { f: P.hi, w: 4 }) + K.rect(450, 290, 34, 36, { f: P.hi, w: 4 }); return s + whistle(400, 176, .8); }
/* steam whistle: a bowl with a slot, a gap, then the bell above it. Stands on 0,0 */
function whistle(x, y, s) { return K.g(K.rect(-7, -18, 14, 20, { f: BRASS2, w: 4 }) + K.path('M-20,-30L20,-30L13,-16L-13,-16Z', { f: BRASS, w: 4 }) + K.line(0, -30, 0, -46, { w: 5 }) + K.path('M-20,-44L-20,-74C-20,-90 20,-90 20,-74L20,-44Z', { f: BRASS, w: 4 }) + K.shade('M6,-84C14,-82 20,-80 20,-74L20,-44L6,-44Z', 2) + K.path('M-13,-50L-13,-72', { s: '#fff', w: 3.5 }) + K.circ(0, -90, 5, { f: BRASS2, w: 3.5 }), { x: x, y: y, sc: s }); }
/* mist: it starts well out from the slot, so a clear gap is left just above the slot */
function puffMist(s, host, x, y, z) { var d = Math.random() < .5 ? -1 : 1, e = document.createElementNS('http://www.w3.org/2000/svg', 'g'), r0 = 5 + Math.random() * 4; e.innerHTML = K.circ(0, 0, 1, { f: '#fffaf0', w: .22, s: '#9fb5b5' }); host.appendChild(e); var vx = 16 + Math.random() * 26, vy = 26 + Math.random() * 34; s.tween(1000, function (k) { var px = d * (34 + vx * k), py = -46 - vy * k, r = r0 * (1 + k * 1.1); e.setAttribute('transform', 'translate(' + (x + px * z) + ',' + (y + py * z) + ') scale(' + r * z + ')'); e.setAttribute('opacity', k > .7 ? (1 - k) * 3.2 : 1); }, 'lin').then(function () { e.remove(); }); }
/* the clear pipe seen from the front: down from the gate house, along, up, and round to the gate. k = how full of water (false: empty) */
function pipeFront(k) { var d = 'M470,398L470,540Q470,562 492,562L648,562Q670,562 670,540L670,500', s = K.path(d, { s: P.ink, w: 30, cap: 'butt' }) + K.path(d, { s: P.glass, w: 21, cap: 'butt' }); if (k) s += '<path d="' + d + '" stroke="' + WATER + '" stroke-width="21" fill="none" pathLength="100" stroke-dasharray="' + (k * 100).toFixed(1) + ' 200"/>'; return s + K.path('M464,404L464,538Q466,556 490,556L640,556', { s: '#fff', w: 4, o: .8 }) + K.rect(454, 394, 32, 12, { f: BRASS, w: 4 }) + K.circ(670, 496, 19, { f: BRASS, w: 5 }) + K.circ(670, 496, 8, { f: k ? WATER : P.glass, w: 4 }); }
function stoneLines() { var s = '', r = K.rnd(4); for (var i = 0; i < 26; i++) { var x = r() * 1280, y = r() * 400; s += K.path('M' + x.toFixed(0) + ',' + y.toFixed(0) + 'l' + (30 + r() * 40).toFixed(0) + ',0l0,' + (16 + r() * 10).toFixed(0), { w: 3, o: .22 }); } return s; }
function pipesOnWall() { return K.path('M-40,60L1320,60', { w: 22 }) + K.path('M-40,60L1320,60', { w: 12, s: BRASS }) + K.path('M824,60L824,330', { w: 22 }) + K.path('M824,60L824,330', { w: 12, s: BRASS }) + K.path('M498,60L498,360', { w: 16 }) + K.path('M498,60L498,360', { w: 7, s: P.metal }) + L.win(60, 160, 130, 130, false) + K.crate(130, 560, 1.2) + K.barrel(230, 560, 1) + K.barrel(1110, 560, 1.1) + K.crate(1210, 560, 1.1); }
function tapSink(x, y) { return K.g(K.path('M-48,-112L48,-112L40,-58L-40,-58Z', { f: P.white, pr: 1 }) + K.rect(-10, -58, 20, 58, { f: P.metal2 }) + K.path('M0,-206L0,-172C0,-160 22,-164 22,-150L22,-140', { w: 20 }) + K.path('M0,-206L0,-172C0,-160 22,-164 22,-150L22,-142', { w: 10, s: BRASS }) + K.path('M-16,-186L16,-186', { w: 12 }) + K.path('M-16,-186L16,-186', { w: 5, s: P.accent }) + K.path('M22,-132C28,-124 27,-118 22,-118C17,-118 16,-124 22,-132Z', { f: WATER, w: 3 }), { x: x, y: y }); }
function freezer(x, y) { return K.g(K.rect(-84, -200, 168, 200, { f: '#dbe9ea', pr: 1, r: 8 }) + K.rect(-68, -184, 136, 112, { f: '#3c6b7d', w: 5, r: 5 }) + iceBlock(-36, -76, 54, 44) + iceBlock(28, -76, 56, 46) + iceBlock(-4, -124, 52, 42) + K.path('M30,-140C44,-154 66,-148 70,-138C64,-128 44,-126 30,-140L18,-148L20,-130Z', { f: P.rose, w: 4 }) + K.path('M0,-62L0,-14M-20,-50L20,-26M-20,-26L20,-50', { s: P.blue, w: 6 }) + K.rect(54, -56, 10, 40, { f: P.metal2, w: 4 }) + K.shadeR(46, -198, 36, 196, 1), { x: x, y: y }); }
function boiler(x, y, s, fire) { return K.g(K.path('M-62,0L-62,-170C-62,-216 62,-216 62,-170L62,0Z', { f: '#b9573b', pr: 1 }) + K.shade('M20,-200C46,-198 62,-190 62,-170L62,0L20,0Z', 2) + K.path('M-62,-150L62,-150M-62,-84L62,-84', { w: 5 }) + K.gauge(0, -118, 22, { v: 6, ticks: 4 }) + K.rect(-34, -66, 68, 50, { f: '#2a2422', r: 6 }) + K.g(K.flame(-14, 0, .5) + K.flame(12, 0, .6), { x: 0, y: -20 }) + K.path('M-62,-166l-20,0l0,-18', { w: 8 }), { x: x, y: y, sc: s }); }
function iceBlock(x, y, w, h) { return K.g(K.rect(-w / 2, -h, w, h, { f: '#cfeaf2', pr: 1, r: 5 }) + K.path('M' + (-w / 2 + 2) + ',' + (-h * .78) + 'L' + w * .3 + ',' + (-h * .78) + 'L' + (w / 2 - 2) + ',' + -h * .96 + 'M' + w * .3 + ',' + (-h * .78) + 'L' + w * .3 + ',-3', { w: 3, o: .55 }) + K.path('M' + -w * .32 + ',' + -h * .6 + 'L' + -w * .1 + ',' + -h * .3, { s: '#fff', w: 6 }), { x: x, y: y }); }
/* job cards: centred on 0,0 */
function jobPic(i) { if (i === 0) return whistle(0, 52, 1.14) + '<g class="tt"></g>';
  if (i === 1) { var d = 'M-50,-36L-50,22Q-50,36 -36,36L-8,36Q6,36 6,22L6,0Q6,-12 18,-12L24,-12'; return K.path(d, { s: P.ink, w: 22, cap: 'butt' }) + K.path(d, { s: P.glass, w: 13, cap: 'butt' }) + '<g class="gt">' + K.rect(28, -48, 20, 96, { f: P.wood, w: 5 }) + '</g>'; }
  return K.rect(-58, -50, 26, 100, { f: P.stone, w: 5 }) + '<g class="gt">' + K.path('M34,-52L54,-44L54,52L34,44Z', { f: P.wood, w: 5 }) + '</g>' + K.rect(-26, -4, 54, 46, { w: 5, dash: '9 8', s: P.accent }); }
function job(i, small) { return K.rect(-102, -84, 204, 168, { f: P.paper, pr: 1, r: 6 }).replace(/height="168"/g, 'height="' + (small ? 138 : 176) + '"').replace(/y="-84"/g, 'y="' + (small ? -69 : -84) + '"') + (small ? K.text(['CALL', 'OPEN', 'HOLD'][i], -56, 10, { size: 29, font: 'sign' }) + K.g(jobPic(i), { x: 50, y: 0, sc: .8 }) : K.text(['CALL', 'OPEN', 'HOLD'][i], 0, -44, { size: 38, font: 'sign' }) + K.g(jobPic(i), { x: 0, y: 28, sc: .92 }) + K.circ(0, -84, 7, { f: P.accent, w: 3 })); }
function toot(s, n) { s.sfx.whistle(); var e = n.q('.tt'); return s.tween(700, function (k) { if (e) e.innerHTML = [-1, 1].map(function (d) { return [0, 1].map(function (i) { var x = d * (36 + i * 15 + Math.sin(k * 20) * 3); return K.path('M' + x + ',' + (-36 - i * 6) + 'q' + d * 12 + ',' + (20 + i * 6) + ' 0,' + (40 + i * 12), { w: 5, s: P.accent }); }).join(''); }).join(''); }, 'lin').then(function () { if (e) e.innerHTML = ''; }); }
function nudge(s, n) { var e = n.q('.gt'); s.sfx.clank(); return s.tween(700, function (k) { if (e) e.setAttribute('transform', 'translate(' + Math.sin(k * 3.14) * 12 + ',0)'); }, 'lin'); }
function blow(s, n) { var e = n.q('.gt'); s.sfx.wind(); return s.tween(700, function (k) { if (e) e.setAttribute('transform', 'translate(' + -Math.sin(k * 3.14) * 26 + ',0)'); }, 'lin'); }
/* ---- the cutaway of the quay ---- */
function PIPE() { return 'M500,262L500,470Q500,500 530,500L720,500Q750,500 750,470L750,305Q750,275 780,275L844,275'; }
function section() { var s = L.sky('dusk', { sun: false }) + K.g([[170, 60, 1.6], [560, 40, 1.8], [940, 60, 1.6], [1210, 50, 1.6]].map(function (q) { return K.cloud(q[0], q[1], q[2], { f: '#44616a', dark: 1 }); }).join(''), { cls: 'drift' }) + K.sea(330, 760) + K.sea(410, 770, P.sea2);
  s += blocks(-60, 350, 890, 420, P.stone2) + K.rect(-60, 340, 896, 20, { f: P.stone, pr: 1 }) + K.path(PIPE(), { s: '#5d5a4e', w: 82, cap: 'butt' }).replace('M500,262', 'M500,362').replace('L750,305Q750,275 780,275L844,275', 'L750,362') ;
  s += K.path(PIPE(), { s: P.ink, w: 50, cap: 'butt' }) + K.path(PIPE(), { s: P.glass, w: 40, cap: 'butt' }) + K.path('M486,290L486,468Q488,512 526,514L710,514', { s: '#fff', w: 5, o: .9 }) + K.path('M764,470L764,310', { s: '#fff', w: 5, o: .9 }) + K.rect(470, 254, 60, 12, { f: BRASS, w: 5 }) + K.rect(838, 246, 10, 58, { f: BRASS, w: 5 });
  /* the stop ring, cut through: a lug on each wall of the pipe */
  return s + K.rect(480, 346, 11, 13, { f: BRASS, w: 4 }) + K.rect(509, 346, 11, 13, { f: BRASS, w: 4 }) + K.line(526, 353, 566, 392, { w: 4, s: P.paper }) + K.tag('stop ring', 624, 412, { size: 28 }); }
function post() { return K.path('M655,340L668,126L676,126L691,340Z', { f: P.wood2, pr: 1 }) + K.rect(643, 332, 60, 12, { f: P.wood, w: 5 }); }
function gateSide() { return K.rect(866, 142, 32, 470, { f: P.wood, pr: 1 }) + K.shadeR(884, 142, 14, 470, 2) + [180, 330, 540].map(function (y) { return K.rect(860, y, 44, 18, { f: '#4a5358', w: 4 }); }).join(''); }
function rightPlunger() { return K.line(828, 275, 864, 275, { w: 13 }) + K.line(828, 275, 864, 275, { w: 5, s: P.metal }) + K.rect(816, 257, 14, 36, { f: P.accent, w: 4 }); }
/* the squashed air pushes the same on every wall, and on both plungers */
function pushes(n) { var c = { c: P.hi, w: 8, lw: 3 }, s = ''; [[500, 456, 1], [750, 456, 1]].forEach(function (q) { s += K.arrow(q[0] - 26, q[1], q[0] - 58, q[1], c) + K.arrow(q[0] + 26, q[1], q[0] + 58, q[1], c); }); [590, 670].forEach(function (x) { s += K.arrow(x, 474, x, 442, c) + K.arrow(x, 526, x, 558, c); }); n.html(s + K.arrow(900, 275, 932, 275, c)); n.show(200); }
function windLines(s) { return s.add(K.path('M1260,120q-60,-16 -120,0t-110,0M1230,300q-50,-14 -100,0t-90,0M1180,210q-40,-12 -80,0', { s: P.paper, w: 5, o: .7, cls: 'bob' })); }
/* ---- the viewer ---- */
function viewerRoom() { return K.room({ wall: '#a9b7ab', low: '#8d9d93', boards: false }) + stoneLines() + L.win(80, 130, 150, 150, false) + K.g(boiler(0, 0, 1, true), { x: 1130, y: 450, sc: 1.2 }) + K.rect(-40, 436, 1360, 330, { f: P.wood, pr: 1 }) + K.line(-40, 566, 1320, 566, { w: 4, o: .5 }) + [90, 330, 610, 880, 1120].map(function (x, i) { return K.line(x, i % 2 ? 440 : 568, x - 8, i % 2 ? 564 : 720, { w: 3, o: .4 }); }).join('') + K.path('M360,470q60,-8 120,0M700,540q50,-8 100,0M560,640q60,-8 120,0', { w: 3, o: .25 }); }
function viewer(s) { return s.add(K.rect(290, 76, 700, 366, { f: BRASS, pr: 1, r: 14 }) + K.shadeR(940, 80, 46, 358, 1) + [[304, 90], [976, 90], [304, 428], [976, 428]].map(function (q) { return K.circ(q[0], q[1], 5, { f: BRASS2, w: 3 }); }).join('') + K.rect(300, 352, 680, 78, { f: P.paper, w: 4, r: 5 }) + WX.map(function (x) { return K.rect(x, WY, WW, WH, { f: P.white, w: 0 }); }).join('')); }
function frames(s) { return s.add(WX.map(function (x) { return K.rect(x - 4, WY - 4, WW + 8, WH + 8, { w: 8, r: 4 }); }).join('')); }
function plate(x, t) { return K.rect(x + 34, 304, 138, 42, { f: P.ink, w: 4, r: 5 }) + K.text(t, x + 103, 336, { size: 31, font: 'sign', f: P.hi }); }
function plates(s, l) { return l.map(function (t, i) { var n = s.add(plate(WX[i], t)); n.pivot(WX[i] + 103, 325); return n; }); }
function shutter(s, i) { var x = WX[i], q = ''; for (var k = 0; k < 7; k++) q += K.rect(x, WY + k * 28.6, WW, 28.6, { f: k % 2 ? BRASS2 : '#c8913a', w: 3 }); var n = s.add(q + K.rect(x - 4, WY - 4, WW + 8, WH + 8, { w: 8, r: 4 })); n.pivot(x + 103, WY); return n; }
function cloth(s) { var x = WX[2] - 16; return s.add(K.path('M' + x + ',84C' + (x + 60) + ',74 ' + (x + 180) + ',76 ' + (x + 238) + ',86L' + (x + 244) + ',322C' + (x + 220) + ',352 ' + (x + 204) + ',320 ' + (x + 176) + ',340C' + (x + 150) + ',358 ' + (x + 128) + ',322 ' + (x + 98) + ',342C' + (x + 70) + ',356 ' + (x + 40) + ',322 ' + (x - 8) + ',338Z', { f: '#a8456a', pr: 1 }) + K.path('M' + (x + 50) + ',96C' + (x + 40) + ',180 ' + (x + 60) + ',250 ' + (x + 44) + ',320M' + (x + 128) + ',90C' + (x + 140) + ',170 ' + (x + 116) + ',240 ' + (x + 130) + ',326M' + (x + 196) + ',96C' + (x + 186) + ',170 ' + (x + 206) + ',240 ' + (x + 196) + ',320', { w: 4, o: .5 }) + K.shade('M' + (x + 150) + ',78L' + (x + 238) + ',86L' + (x + 244) + ',322L' + (x + 160) + ',340Z', 2)); }
function setP(L0) { L0.forEach(function (p) { p.el.setAttribute('transform', 'translate(' + p.px.toFixed(1) + ',' + p.py.toFixed(1) + ')'); }); }
function mk(s, x, y, L0, r, f) { var n = s.add(L0.map(function () { return '<g>' + ball(0, 0, r, f) + '</g>'; }).join('')); n.set({ x: x, y: y }); L0.forEach(function (p, i) { p.el = n.el.children[i]; p.px = p.x; p.py = p.y; }); setP(L0); return n; }
/* ice: 4 rows of 5, touching, each shaking on its own spot */
function solid(s, x) { var l = [], r = K.rnd(4), i; for (i = 0; i < 20; i++) l.push({ x: WW / 2 + (i % 5 - 2) * (BR * 2 + 1), y: WH - BR - 4 - Math.floor(i / 5) * (BR * 2 + 1), a: r() * 6.28, b: r() * 6.28, w: 13 + r() * 5 }); var n = mk(s, x, WY, l, BR, WATER); s.tick(function (t) { var A = s.RM ? 1.4 : 2.6; l.forEach(function (p) { p.px = p.x + Math.sin(t * p.w + p.a) * A; p.py = p.y + Math.cos(t * p.w * 1.13 + p.b) * A; }); setP(l); }); return { node: n, list: l }; }
/* water: 20 balls, touching, jumbled, always sliding past each other. Seven do not fit side by side, so no rows can form. They never leave the pool */
function liquid(s, x) { var l = [], r = K.rnd(11), i, d = BR * 2 + .6, lid = WH - 106 + BR; for (i = 0; i < 20; i++) l.push({ x: BR + 4 + r() * (WW - BR * 2 - 8), y: WH - BR - r() * 92, ph: r() * 6.28, q: .5 + r() * .8, e: i % 2 ? 0 : r() * .05 });
  function step(t, dt) { l.forEach(function (p, i) { var a = p.ph + t * (i % 2 ? 1 : -1) * .35 * p.q + Math.sin(t * .7 + i * 2) * 1.4; p.x += Math.cos(a) * 64 * dt; p.y += (Math.sin(a) * 64 + 22) * dt; if (p.y < lid) p.y += Math.min(lid - p.y, 160 * dt); }); for (var z = 0; z < 14; z++) { for (var a = 0; a < 20; a++) for (var b = a + 1; b < 20; b++) { var A = l[a], B = l[b], dx = B.x - A.x, dy = B.y - A.y, q = Math.hypot(dx, dy) || .01, D = d * (1 + (A.e + B.e) / 2); if (q < D) { var o = (D - q) / 2 / q; A.x -= dx * o; A.y -= dy * o; B.x += dx * o; B.y += dy * o; } } l.forEach(function (p) { p.x = K.clamp(p.x, BR + 2, WW - BR - 2); p.y = K.clamp(p.y, BR, WH - BR - 3); }); } l.forEach(function (p) { p.px = p.x; p.py = p.y; }); }
  for (i = 0; i < 260; i++) step(i / 60, 1 / 60); var n = mk(s, x, WY, l, BR, WATER); s.tick(function (t, dt) { step(t + 5, Math.min(dt, .04) * (s.RM ? .35 : 1)); setP(l); }); return { node: n, list: l }; }
/* gas: balls in a box (w,h) or in a round shape R(angle) about x,y. All at one steady speed v, in straight lines.
   arrows = length of the arrow shown at each hit when v = base; longer in proportion to v */
function gas(s, o) { var r = o.r || 10, v = o.v, rn = K.rnd(o.seed || 7), l = [], N = s.add('', o.layer), ag = '<g class="ar"></g><g class="bl"></g>', A, Bg, api, hide = false; if (o.parent) o.parent.el.appendChild(N.el); N.html(ag); N.set({ x: o.x, y: o.y }); A = N.q('.ar'); Bg = N.q('.bl');
  function add(i, n) { var p, a = .5 + i * 2.399; if (Math.abs(Math.cos(a)) < .3 || Math.abs(Math.sin(a)) < .3) a += .45; if (o.R) { var q = Math.sqrt((i + .6) / n) * .78, b = i * 2.399; p = { x: Math.cos(b) * o.R(b) * q, y: Math.sin(b) * o.R(b) * q }; } else { var c = Math.ceil(Math.sqrt(n * o.w / o.h)), rw = Math.ceil(n / c); p = { x: (i % c + .5 + (rn() - .5) * .5) * o.w / c, y: (Math.floor(i / c) + .5 + (rn() - .5) * .5) * o.h / rw }; } p.vx = Math.cos(a); p.vy = Math.sin(a); var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = ball(0, 0, r, o.f || P.blue); Bg.appendChild(e); p.el = e; p.px = p.x; p.py = p.y; l.push(p); }
  for (var i = 0; i < o.n; i++) add(i, o.n); setP(l);
  function norm(p) { var q = Math.hypot(p.vx, p.vy) || 1; p.vx /= q; p.vy /= q; if (Math.abs(p.vx) < .22) { p.vx = p.vx < 0 ? -.3 : .3; p.vy = p.vy < 0 ? -.954 : .954; } if (Math.abs(p.vy) < .22) { p.vy = p.vy < 0 ? -.3 : .3; p.vx = p.vx < 0 ? -.954 : .954; } }
  function hit(p, x, y, nx, ny) { if (o.arrows && !hide) { var L1 = o.arrows * v / (o.base || v), g0 = o.gap || 5, e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = K.arrow(x + nx * g0, y + ny * g0, x + nx * (g0 + L1), y + ny * (g0 + L1), { w: 8, c: P.accent, lw: 3, head: 17 }); A.appendChild(e); s.tween(s.RM ? 300 : 420 * K.FAST, function (k) { e.setAttribute('opacity', k > .6 ? (1 - k) * 2.5 : 1); }, 'lin').then(function () { e.remove(); }); } api.onhit && api.onhit(p); }
  s.tick(function (t, dt) { dt = Math.min(dt, .04) * (s.RM ? .45 : 1); l.forEach(function (p) { p.x += p.vx * v * dt; p.y += p.vy * v * dt;
      if (o.R) { var a = Math.atan2(p.y, p.x), D = Math.hypot(p.x, p.y), F = D - o.R(a) + r; if (F > 0) { var h = .01, gr = (o.R(a + h) - o.R(a - h)) / (2 * h) / D, nx = Math.cos(a) + Math.sin(a) * gr, ny = Math.sin(a) - Math.cos(a) * gr, q = Math.hypot(nx, ny); nx /= q; ny /= q; p.x -= nx * F; p.y -= ny * F; var w = p.vx * nx + p.vy * ny; if (w > 0) { p.vx -= 2 * w * nx; p.vy -= 2 * w * ny; var tw = Math.atan2(p.vy, p.vx), nn = Math.atan2(-ny, -nx), dd = Math.atan2(Math.sin(tw - nn), Math.cos(tw - nn)) * .8 + (Math.random() - .5) * .5; p.vx = Math.cos(nn + dd); p.vy = Math.sin(nn + dd); hit(p, p.x + nx * r, p.y + ny * r, nx, ny); } } }
      else { if (p.x < r) { p.x = r; if (p.vx < 0) { p.vx = -p.vx; hit(p, 0, p.y, -1, 0); } } else if (p.x > o.w - r) { p.x = o.w - r; if (p.vx > 0) { p.vx = -p.vx; hit(p, o.w, p.y, 1, 0); } } if (p.y < r) { p.y = r; if (p.vy < 0) { p.vy = -p.vy; hit(p, p.x, 0, 0, -1); } } else if (p.y > o.h - r) { p.y = o.h - r; if (p.vy > 0) { p.vy = -p.vy; hit(p, p.x, o.h, 0, 1); } } } });
    for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) { var a = l[i], b = l[j], dx = b.x - a.x, dy = b.y - a.y, q = Math.hypot(dx, dy); if (q < r * 2 && q > 0) { dx /= q; dy /= q; var ov = (r * 2 - q) / 2; a.x -= dx * ov; a.y -= dy * ov; b.x += dx * ov; b.y += dy * ov; var k = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy; if (k > 0) { a.vx -= k * dx; a.vy -= k * dy; b.vx += k * dx; b.vy += k * dy; norm(a); norm(b); } } }
    l.forEach(function (p) { p.px = p.x; p.py = p.y; }); setP(l); });
  return api = { node: N, list: l, show: function () {}, set: function (q) { if (q.v != null) v = q.v; if (q.r != null && q.r !== r) { r = q.r; l.forEach(function (p) { p.el.innerHTML = ball(0, 0, r, o.f || P.blue); }); } if (q.n != null) { while (l.length > q.n) { l.pop().el.remove(); } while (l.length < q.n) { var i = l.length; add(i, Math.max(12, q.n)); var p = l[i]; p.x = (.12 + .76 * rn()) * o.w; p.y = (.15 + .7 * rn()) * o.h; } } } }; }
/* ---- tin ---- */
/* the badge: a harbour gate with two posts */
function gateShape() { return K.path('M-70,64L-70,-44L-52,-62L-34,-44L-34,-30C-12,-52 12,-52 34,-30L34,-44L52,-62L70,-44L70,64Z', { f: '#FILL', w: 12 }); }
function badge() { return gateShape().replace('#FILL', '#cdd6d4') + K.path('M-34,-30L-34,62M34,-30L34,62M0,-46L0,62M-34,10L34,10', { w: 5 }) + K.shade('M34,-44L52,-62L70,-44L70,64L34,64Z', 1) + K.path('M-60,-34L-60,44M-22,-26L-22,0', { s: '#fff', w: 7 }) + K.g(K.circ(0, 0, 9, { f: '#dc4a2b', w: 3 }) + K.path('M6,-4C16,-5 18,2 14,9C11,4 8,4 4,4Z', { f: '#3a4047', w: 2 }) + K.circ(2, -2, 2, { f: P.ink, w: 0 }), { x: 16, y: 34 }); }
/* little moving pictures of the tin particles. Centred on 0,0, about 100 wide. Always 20 particles of one size (until the false card) */
var TR = 7.2, TD = 14.9, JUM = {};
/* jumbled particles that touch and slide past each other. fix: how many stay in their rows. Gives each particle's places, step by step */
function jumble(k, fix, X, F) { if (JUM[k]) return JUM[k]; var r = K.rnd(21 + k), lid = F - 3 * TD + 1, l = [], out = [], i, q; for (i = 0; i < 20; i++) l.push({ x: (i % 5 - 2) * TD + (i < fix ? 0 : (r() - .5) * 9), y: F - Math.floor(i / 5) * TD - (i < fix ? 0 : r() * 6), ph: r() * 6.28, q: .5 + r() * .8, e: i % 2 ? 0 : r() * .1, fx: i < fix });
  function step(t) { l.forEach(function (p, i) { if (p.fx) return; var a = p.ph + t * (i % 2 ? 1 : -1) * .35 * p.q + Math.sin(t * .7 + i * 2) * 1.4; p.x += Math.cos(a) * .8; p.y += Math.sin(a) * .5 + .5; if (p.y < lid) p.y += Math.min(lid - p.y, 2.2); }); for (var z = 0; z < 12; z++) { for (var a = 0; a < 20; a++) for (var b = a + 1; b < 20; b++) { var A = l[a], B = l[b], dx = B.x - A.x, dy = B.y - A.y, q = Math.hypot(dx, dy) || .01, D = TD * (1 + (A.e + B.e) / 2); if (q < D && !(A.fx && B.fx)) { var o = (D - q) / q, wa = A.fx ? 0 : B.fx ? 1 : .5; A.x -= dx * o * wa; A.y -= dy * o * wa; B.x += dx * o * (1 - wa); B.y += dy * o * (1 - wa); } } l.forEach(function (p) { if (p.fx) return; p.x = K.clamp(p.x, -X, X); p.y = Math.min(p.y, F); }); } }
  for (q = 0; q < 240; q++) step(q / 60); for (i = 0; i < 12; i++) { out.push(l.map(function (p) { return [p.x, p.y]; })); for (var n = 0; n < 14; n++) step(4 + (i * 14 + n) / 60); } return JUM[k] = out; }
function tinPic(k, still, id) { var r = K.rnd(6 + k), s = '', i;
  function dot(x, y, vals, d, beg) { return '<g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')"><g>' + K.circ(0, 0, TR, { f: TIN, w: 2.8 }) + (still ? '' : '<animateTransform attributeName="transform" type="translate" values="' + vals + '" dur="' + d + 's" begin="-' + beg + 's" repeatCount="indefinite"/>') + '</g></g>'; }
  function b(x, y, a, d) { var j = function () { return ((r() < .5 ? -1 : 1) * a * (.6 + r() * .4)).toFixed(1); }; return dot(x, y, '0,0;' + [0, 1, 2].map(function () { return j() + ',' + j(); }).join(';') + ';0,0', d, (r() * d).toFixed(2)); }
  function loose(fr, from) { var s = ''; for (var i = from; i < 20; i++) { var p0 = fr[0][i], v = fr.concat(fr.slice(0, -1).reverse()).map(function (f) { return (f[i][0] - p0[0]).toFixed(1) + ',' + (f[i][1] - p0[1]).toFixed(1); }); s += dot(p0[0], p0[1], v.join(';'), 5.2, 0); } return s; }
  if (k < 2) { for (i = 0; i < 20; i++) s += b((i % 5 - 2) * TD, 23 - Math.floor(i / 5) * TD, k ? 3.2 : .9, k ? .42 : .9); if (k) s += K.path('M-48,-26q-5,8 0,16M48,-26q5,8 0,16M-48,6q-5,8 0,16M48,6q5,8 0,16', { w: 3 }); return s; }
  if (k === 2) { for (i = 0; i < 10; i++) s += b((i % 5 - 2) * TD, 34 - Math.floor(i / 5) * TD, 1.9, .42); return s + loose(jumble(2, 10, 37, 34), 10); }
  if (k === 3) return K.path('M-46,-28L-46,44L46,44L46,-28', { w: 6, f: '#e9dcc0' }) + loose(jumble(3, 0, 34.4, 32.6), 0);
  if (k === 4) { s = K.path('M-49.5,43L-49.5,-20L-37.3,-35L-25,-20L-25,-12C-12,-16 12,-16 25,-12L25,-20L37.3,-35L49.5,-20L49.5,43Z', { w: 5, f: '#e9dcc0' }); for (i = 0; i < 18; i++) s += b((i % 6 - 2.5) * TD, 32 - Math.floor(i / 6) * TD, .9, .9); return s + b(-2.5 * TD, 32 - 3 * TD, .9, .9) + b(2.5 * TD, 32 - 3 * TD, .9, .9); }
  return K.path('M-34,-6C-34,-44 34,-44 34,-6C34,10 30,16 28,30C26,42 16,40 15,28C14,16 6,18 5,30C4,48 -10,48 -12,30C-13,18 -20,18 -22,26C-26,34 -34,20 -34,-6Z', { f: TIN, w: 5 }) + K.path('M-20,-12C-18,-24 -8,-30 0,-30', { s: '#fff', w: 5 }) + K.path('M-4,40c6,8 4,12 0,12c-5,0 -6,-5 0,-12z', { f: TIN, w: 3 }); }
/* a close look at your own apron */
function closeUp() { return '<clipPath id="cup"><circle cx="830" cy="290" r="164"/></clipPath>' + K.circ(830, 290, 164, { f: '#7a9a8a', pr: 1 }) + '<g clip-path="url(#cup)">' + K.path('M700,110L960,110L960,470L690,470Z', { f: '#7a9a8a', w: 0 }) + K.path('M652,262C676,200 716,196 730,186L930,186C946,196 984,200 1008,262L1008,480L652,480Z', { f: '#c9a15c', w: 6 }) + K.path('M744,190L724,100M916,190L938,100', { w: 34 }) + K.path('M744,190L724,100M916,190L938,100', { w: 23, s: '#b88a44' }) + K.circ(746, 206, 9, { f: BRASS, w: 4 }) + K.circ(914, 206, 9, { f: BRASS, w: 4 }) + K.path('M664,268C688,214 724,208 738,200L922,200C936,208 972,214 996,268', { w: 3, dash: '10 8', o: .6 }) + K.path('M752,400L948,400L948,480L752,480Z', { f: '#b88a44', w: 5 }) + K.path('M762,411L938,411', { w: 3, dash: '10 8', o: .6 }) + K.shade('M940,120L1010,120L1010,480L900,480C950,400 960,240 940,120Z', 2) + '</g>' + K.circ(830, 290, 164, { w: 9 }); }
function crewBoat(c, i) { var m = function (x, k, h) { return K.g(K.path('M-26,40C-26,0 -18,-10 0,-10C18,-10 26,0 26,40Z', { f: [P.accent2, P.green, P.rose][k], w: 5 }) + K.circ(0, -34, 26, { f: K.SKIN[K.folk(16 + i * 2 + (x > 0 ? 1 : 0))[0]], w: 5 }) + K.path('M-26,-42C-24,-68 24,-68 26,-42Z', { f: [P.blue, P.accent, P.ink][k], w: 5 }) + K.path('M-9,-26q9,9 18,0', { w: 4 }) + K.circ(-9, -36, 3.4, { f: P.ink, w: 0 }) + K.circ(9, -36, 3.4, { f: P.ink, w: 0 }) + '<g class="wvh">' + K.path('M22,2L44,-46', { w: 20 }) + K.path('M22,2L44,-46', { w: 11, s: [P.accent2, P.green, P.rose][k] }) + K.circ(46, -52, 10, { f: K.SKIN[K.folk(16 + i * 2 + (x > 0 ? 1 : 0))[0]], w: 4 }) + '</g>', { x: x, y: -62 }); }; return '<g class="bob">' + K.rect(-16, -150, 9, 120, { f: P.wood2, w: 4 }) + K.path('M-7,-146L26,-132L-7,-118Z', { f: P.hi, w: 4 }) + m(-52, i % 3, 0) + m(44, (i + 1) % 3, 0) + K.path('M-100,-34L104,-34C98,-4 84,10 64,14L-62,14C-84,8 -96,-10 -100,-34Z', { f: c, pr: 1 }) + K.path('M-98,-20L102,-20', { s: P.paper, w: 6 }) + '</g>'; }

/* ================= pieces, chapter 2 ================= */
var FOLK = [{ h: 'adult', skin: 3, hair: 'curls', hc: '#2a1a16', top: 'cardigan', tc: '#a8456a', legs: '#2f4858', boots: '#3a2c22', voice: 1 }, { h: 'adult', skin: 0, hair: 'short', hc: '#a9522a', top: 'anorak', tc: '#4f7f5d', legs: '#3c4247', boots: '#3a2c22', stubble: true, voice: .8 }, { h: 'adult', skin: 1, hair: 'long', hc: '#3a2418', top: 'coat', tc: '#7c5aa6', legs: '#2f3b44', boots: '#3a2c22', voice: 1 }, { h: 'adult', skin: 0, hair: 'short', hc: '#8a5a2a', top: 'jumper', tc: '#dc8a3a', legs: '#2f4858', boots: '#3a2c22', voice: .8 }, { h: 'teen', skin: 2, hair: 'pony', hc: '#1d1512', top: 'jumper', tc: '#2c86b8', legs: '#4b4f38', boots: '#dc4a2b', voice: 1.2 }, { h: 'small', skin: 1, hair: 'mop', hc: '#8a5a2a', top: 'jumper', tc: '#dc4a2b', legs: '#2f5f73', boots: '#3a2c22', voice: 1.6 }];
function folk(s, i, o) { return s.actor('Folk' + i, Object.assign({ look: FOLK[i] }, o)); }
function guitar() { return K.g(K.rect(8, -8, 84, 14, { f: P.wood2, w: 4 }) + K.circ(-22, 0, 32, { f: P.accent2, w: 5 }) + K.circ(10, 0, 22, { f: P.accent2, w: 5 }) + K.circ(-12, 0, 10, { f: P.ink, w: 0 }), { rot: -24 }); }
function stick() { return K.line(0, 0, 74, -14, { w: 7, s: P.wood2 }) + K.rect(68, -28, 26, 22, { f: P.white, w: 4, r: 8 }); }
function cliffStores() { return K.path('M-60,560L-60,330L120,322C190,330 220,400 236,470C250,510 270,540 290,556Z', { f: '#6f6a5c', pr: 1 }) + L.stores(80, 334, .62, { lit: 1 }).replace('class="tx sign "', 'class="tx sign deco"'); }
/* a steel drum on its side: 172 long, 116 high, centred on 0, lying on 0. b = how far the ends bulge */
function drum(o) { var b = o.b || 0, s = K.path('M78,-110Q' + (78 + b * 2) + ',-58 78,-6ZM-78,-110Q' + (-78 - b * 2) + ',-58 -78,-6Z', { f: P.metal, w: 5 }) + K.rect(-78, -114, 156, 112, { f: P.blue, pr: 1 }) + K.shadeR(-78, -46, 156, 44, 2) + K.path('M-28,-114L-28,-2M28,-114L28,-2', { w: 7 }) + K.rect(-86, -120, 13, 124, { f: P.metal2, w: 5, r: 3 }) + K.rect(73, -120, 13, 124, { f: P.metal2, w: 5, r: 3 }) + K.path('M-60,-96L-42,-96M-16,-96L12,-96', { s: '#fff', w: 6, o: .8 }); return s + (o.open ? K.ell(52, -100, 11, 8, { f: P.ink, w: 4 }) : K.rect(42, -128, 20, 16, { f: P.hi, w: 4, r: 3 })); }
/* from behind the wall at night, looking far down the beach */
function seawall() { return L.sky('night', { moon: false }) + K.sea(330, 400, '#1f5f6b') + K.path('M-60,392C200,372 420,398 640,386S1080,372 1320,390L1320,470L-60,470Z', { f: '#a59a78' }) + K.rect(-60, 436, 1400, 34, { f: P.stone, pr: 1 }) + blocks(-60, 470, 1400, 180, P.stone2) + K.flags(648, 130, { f: '#8d9890' }); }
function farDrum(s, o) { var x = o.x || 906, z = o.big ? .62 : .5, glow = s.add(o.fire ? K.ell(x - 60, 436, 70, 9, { f: P.orange, w: 0, o: .5 }) : ''), fr = s.add(o.fire ? K.fire(x - 74 * z * 2, 434, z * .72) : o.fire === undefined && o.b == null ? K.fire(x - 74, 432, .36) : K.path('M' + (x - 104) + ',432l52,-10m0,10l-52,-10', { w: 8 })), d = s.add(K.g(drum({ b: o.b == null ? 34 : o.b }), { x: x, y: 434, sc: z })), big; d.pivot(x, 410);
  function smoke(px) { var q = 0; s.tick(function (t, dt) { q -= dt; if (q > 0) return; q = .25; var n = s.add(K.circ(0, 0, 9, { f: '#9fb0ae', w: 3 }), 'bg'); s.tween(1700, function (k) { n.set({ x: px - k * 70 + Math.sin(k * 6) * 8, y: 420 - k * 110, sc: 1 + k, op: .85 * (1 - k) }); }, 'lin').then(function () { n.del(); }); }); }
  if (o.smoke) smoke(x - 78);
  return { drum: d, out: function () { glow.hide(300); fr.pivot(x - 74 * z * 2, 434); fr.to({ sc: .25 }, 700).then(function () { fr.html(K.path('M' + (x - 120) + ',432l56,-10m0,10l-56,-10', { w: 9 })); fr.set({ sc: 1 }); smoke(x - 92); }); },
    zoom: function () { var q = s.add(K.circ(742, 590, 104, { f: '#1f4450', pr: 1 }) + '<clipPath id="zmd"><circle cx="742" cy="590" r="104"/></clipPath><g clip-path="url(#zmd)">' + K.rect(630, 612, 230, 90, { f: '#a59a78', w: 4 }) + '</g>' + K.circ(742, 590, 104, { s: BRASS, w: 9 }) + K.circ(742, 590, 110, { w: 5 }) + '<g class="dz">' + K.g(drum({ b: 38 }), { x: 742, y: 644, sc: .82 }) + '</g>' + K.arrow(662, 590, 630, 590, { c: P.accent, w: 12 }) + K.arrow(822, 590, 854, 590, { c: P.accent, w: 12 }), 'fx'); q.pop().then(function () { return q.shake(); }).then(function () { return s.wait(2600); }).then(function () { q.hide(300); }); } }; }
function wire() { return K.path('M664,424C740,452 790,420 812,396C826,378 824,340 830,306', { w: 5 }) + K.path('M922,374C914,356 890,380 860,372C840,366 838,330 836,306', { w: 4 }); }
/* dial without numbers. p = pressure compared with the cool day. Same: up to 1.18. Danger: from 5/3 */
function ang(p) { return K.clamp(-70 + (p - 1) * 165, -112, 112); }
function arcZ(cx, cy, r, a, b) { var q = function (d, R) { d = d * Math.PI / 180; return (cx + Math.sin(d) * R).toFixed(1) + ',' + (cy - Math.cos(d) * R).toFixed(1); }; return 'M' + q(a, r) + 'A' + r + ',' + r + ' 0 0,1 ' + q(b, r) + 'L' + q(b, r * .74) + 'A' + r * .74 + ',' + r * .74 + ' 0 0,0 ' + q(a, r * .74) + 'Z'; }
function dialSVG(cx, cy, r, small) { var R = r * .93, w = small ? 3 : 4; return K.circ(cx, cy, r, { f: BRASS, pr: small ? 0 : 1, w: small ? 4 : 6 }) + K.circ(cx, cy, R, { f: P.white, w: 3 }) + K.path(arcZ(cx, cy, R, -120, -40), { f: '#6fb07a', w: w }) + K.path(arcZ(cx, cy, R, -40, 40), { f: P.yellow, w: w }) + K.path(arcZ(cx, cy, R, 40, 120), { f: P.red, w: w }) + (small ? '' : K.text('HIGH', cx, cy - 46, { size: 27 }) + K.tag('SAME AS THE\nAIR OUTSIDE', cx - 76, cy + 134, { size: 26, bg: '#b9dcb8', pad: 9 }) + K.tag('DANGER', cx + 92, cy + 122, { size: 27, bg: P.red, f: '#fff', pad: 10 })) + '<g class="nd">' + K.poly([[cx - r * .05, cy + r * .1], [cx, cy - r * .84], [cx + r * .05, cy + r * .1]], { f: P.ink, w: 3 }) + '</g>' + K.circ(cx, cy, r * .09, { f: P.ink, w: 0 }); }
function needle(s, n, cx, cy) { var cur = 1, e = n.q('.nd'), set = function (p) { cur = p; e.setAttribute('transform', 'rotate(' + ang(p).toFixed(1) + ' ' + cx + ' ' + cy + ')'); }; set(1); return { set: set, to: function (p, ms) { var a = cur; return s.tween(ms || 600, function (k) { set(K.lerp(a, p, k)); }, 'out'); } }; }
function dial(s, cx, cy, r, post) { var n = s.add((post ? K.rect(cx - 14, cy + 80, 28, 250, { f: P.wood, pr: 1 }) + K.rect(cx - 50, 424, 100, 16, { f: P.wood2, w: 5 }) : wire() + K.path('M664,210L' + (cx - r + 6) + ',' + cy, { w: 20 }) + K.path('M664,210L' + (cx - r + 6) + ',' + cy, { w: 10, s: BRASS2 })) + dialSVG(cx, cy, r)); var d = needle(s, n, cx, cy); d.node = n; return d; }
/* Mr Tarn's case, standing on the wall: the model drum is a closed box 270 x 180 at 345,135 */
function theCase(s, o) { var n = s.add(K.rect(296, 78, 368, 364, { f: P.wood2, pr: 1, r: 12 }) + K.rect(308, 90, 344, 340, { f: '#f1e2bd', w: 4, r: 6 }) + K.rect(333, 123, 294, 204, { f: P.metal2, w: 5, r: 4 }) + K.rect(327, 116, 15, 218, { f: P.metal, w: 4, r: 3 }) + K.rect(618, 116, 15, 218, { f: P.metal, w: 4, r: 3 }) + K.rect(345, 135, 270, 180, { f: P.white, w: 4 }) + (o.full ? '' : '<g class="fl"></g>'), o.top || 'mid'), g, d;
  g = gas(s, { x: 345, y: 135, w: 270, h: 180, n: 12, r: 10, v: 150, base: 150, arrows: 27, gap: 10, f: P.orange, parent: n, seed: 7 });
  var tx = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.el.appendChild(tx); if (o.full) { return { node: n, gas: g }; }
  tx.innerHTML = K.text('Model. Not\nto scale.', o.flame ? 462 : 416, o.top ? 387 : 390, { size: o.top ? 34.5 : 26, lh: o.top ? 33 : 29 }) + dialSVG(588, 388, 38, 1) + '<g class="clo">' + K.path('M540,352C560,338 612,338 636,350L642,424C626,434 614,422 600,430C584,438 568,424 536,430Z', { f: '#a8456a', w: 5 }) + K.path('M566,354C560,380 572,400 564,424M604,350C612,376 600,398 606,424', { w: 3, o: .5 }) + '</g>'; d = needle(s, n, 588, 388);
  n.el.appendChild(g.node.el); /* hit arrows are never hidden by the cloth or the small dial */
  var cl = n.q('.clo'), fl = n.q('.fl'), api = { node: n, gas: g, dial: d, cover: function (on) { cl.style.display = on ? '' : 'none'; if (on) d.set(1); }, fire: function (k) { if (fl) fl.innerHTML = k ? K.flame(352, 424, .9) + K.flame(332, 424, .6) + K.flame(374, 424, .6) : K.path('M330,420l44,-8m0,8l-44,-8', { w: 7 }); } }; api.cover(!!o.cloth); if (o.flame) api.fire(1); return api; }
function nozzle() { return K.path('M430,560C380,600 360,720 300,760', { w: 26 }) + K.path('M430,560C380,600 360,720 300,760', { w: 16, s: P.green }) + K.g(K.path('M-34,-13L24,-9L24,9L-34,13Z', { f: BRASS, pr: 1 }) + K.rect(22, -12, 12, 24, { f: BRASS2, w: 4 }), { x: 456, y: 538, rot: -38 }); }
/* a long jet of water from x1,y1 over the wall down to x2,y2 */
function hose(s, x1, y1, x2, y2) { var q = 0, on = true; function at(k) { return [K.lerp(x1, x2, k), K.lerp(y1, y2, k) - Math.sin(k * Math.PI) * 190]; } var d = 'M' + x1 + ',' + y1; for (var i = 1; i <= 24; i++) { var p = at(i / 24); d += 'L' + p[0].toFixed(0) + ',' + p[1].toFixed(0); } var n = s.add(K.path(d, { s: P.ink, w: 20 }) + K.path(d, { s: '#8fd0d8', w: 12 }) + '<path class="ds" d="' + d + '" stroke="#fff" stroke-width="5" stroke-dasharray="26 22" fill="none"/>', 'act'), e = n.q('.ds');
  s.tick(function (t, dt) { if (!on) return; e.setAttribute('stroke-dashoffset', (-t * 420 % 48).toFixed(1)); q -= dt; if (q > 0) return; q = .05; var r = s.add(K.circ(0, 0, 5, { f: '#8fd0d8', w: 3 }), 'act'), vx = (Math.random() - .5) * 120; s.tween(480, function (k) { r.set({ x: x2 + vx * k, y: y2 - 40 * Math.sin(k * 3.14) + 30 * k }); }, 'lin').then(function () { r.del(); }); }); return { stop: function () { on = false; n.hide(200); } }; }
function graph() { var A = K.axes({ x: 408, y: 458, w: 460, h: 322, x0: 0, x1: 50, y0: 0, y1: 7, xt: [0, 10, 20, 30, 40, 50], xl: 'Minutes since the fire was lit', yl: 'Pressure', yoff: 26, padl: 66, padt: 66, padb: 84 }), X = A.X, Y = A.Y, g = '', i; for (i = 0; i <= 50; i += 5) g += K.line(X(i), Y(0), X(i), Y(7), { w: 2, o: .28 }); for (i = 1; i <= 7; i++) g += K.line(X(0), Y(i), X(50), Y(i), { w: 2, o: .28 });
  function f(v) { return v <= 25 ? 3 + 3 * v / 25 : v <= 40 ? 6 - (v - 25) / 5 : 3; }
  function start(bg) { return (bg ? K.rect(X(19) - 128, Y(2.15) - 24, 256, 32, { f: P.white, w: 0 }) : '') + K.text('pressure at the start', X(19), Y(2.15), { size: 27, f: '#1f6a94' }); }
  return { X: X, Y: Y, f: f, start: start, svg: A.svg + K.rect(X(0), Y(7), 460, 92, { f: '#dc4a2b', w: 0, o: .24 }) + '<rect x="' + X(0) + '" y="' + Y(7) + '" width="460" height="92" fill="url(#diag)"/>' + g + K.line(X(0), Y(5), X(50), Y(5), { w: 3, s: P.red }) + K.text('Pressure in the drum', 638, 118, { size: 31 }) + K.text('DANGER', X(7.5), Y(6) + 6, { size: 30, font: 'sign', f: '#a82a12' }) + K.line(X(0), Y(3), X(50), Y(3), { w: 5, dash: '14 11', s: P.blue }) + start() + A.line([[0, 3], [25, 6], [30, 5], [35, 4], [40, 3], [50, 3]], { c: P.ink, w: 8 }) + K.circ(X(25), Y(6), 9, { f: P.hi, w: 4 }) + K.text('hose turned on', X(27.5), Y(6) - 4, { size: 27, a: 'l' }) }; }
/* the screen joined to the wire: the same line, small and without words */
function screen() { var G = graph(), x = function (v) { return 346 + v * 4.2; }, y = function (q) { return 262 - q * 19; }, p = function (a) { return a.map(function (q) { return [x(q[0]), y(q[1])]; }); }; return K.rect(312, 92, 276, 206, { f: BRASS, pr: 1, r: 10 }) + K.rect(326, 106, 248, 178, { f: P.white, w: 4, r: 5 }) + K.rect(x(0), y(7), 210, 38, { f: P.red, w: 0, o: .28 }) + K.pline([[x(0), y(7)], [x(0), y(0)], [x(50), y(0)]], { w: 4 }) + K.line(x(0), y(3), x(50), y(3), { w: 4, dash: '9 8', s: P.blue }) + K.pline(p([[0, 3], [25, 6], [40, 3], [50, 3]]), { w: 6 }) + K.path('M450,298C450,330 440,360 430,436', { w: 5 }); }
function logBook() { var s = K.path('M436,548L450,306C520,290 590,296 640,314C690,296 760,290 830,306L846,548C770,536 690,540 640,556C590,540 510,536 436,548Z', { f: '#7a3f2a', pr: 1 }) + K.path('M446,536L458,316C526,302 590,306 640,322C690,306 754,302 822,316L836,536C764,526 690,530 640,544C590,530 516,526 446,536Z', { f: P.white, w: 4 }), r = K.rnd(5), c = { w: 4 };
  function sq(y) { var d = 'M544,' + y, x = 544; while (x < 800) { var l = 20 + r() * 34; d += 'q' + l * .25 + ',-9 ' + l * .5 + ',0t' + l * .5 + ',0'; x += l; d += 'm10,0'; x += 10; } return K.path(d, { w: 4, s: '#4a6a78' }); }
  s += sq(346) + sq(394) + sq(442) + sq(490); function dot(x, y) { return K.circ(x, y, 5.5, { f: P.orange, w: 2.5 }); } function bx(y) { return K.rect(474, y - 20, 52, 32, { w: 4 }); }
  s += bx(346) + dot(486, 338) + dot(514, 346) + K.flame(500, 366, .2) + bx(394) + dot(485, 390) + dot(515, 390) + K.path('M493,390l7,0M507,390l-7,0', { w: 3.5 }) + bx(442) + dot(484, 432) + dot(500, 444) + dot(516, 432) + bx(490) + dot(485, 484) + dot(515, 484);
  return s + K.rect(604, 276, 74, 40, { f: P.accent, pr: 1, r: 4 }) + K.text('LOG', 641, 307, { size: 29, font: 'sign', f: P.paper }); }
function field() { return L.sky('day', { sun: false }) + K.g([[200, 80, 1.6], [560, 50, 1.8], [900, 90, 1.5], [1180, 60, 1.7]].map(function (q) { return K.cloud(q[0], q[1], q[2], { f: '#d5dcd2', dark: 1 }); }).join(''), { cls: 'drift' }) + L.volcano(1120, 340, .6) + K.sea(336, 430) + K.path('M-60,416C200,398 420,424 640,412S1080,398 1320,416L1320,770L-60,770Z', { f: P.sand, pr: 1 }) + [130, 380, 560, 850, 1160, 700, 300].map(function (x, i) { return K.path('M' + x + ',' + (500 + i % 4 * 50) + 'q12,-9 24,0', { w: 3, o: .35 }); }).join(''); }
/* football: k 0 = flat and soft, 1 = round and hard */
function football(x, y, r, k) { var w = r * (1 + .12 * (1 - k)), h = r * (.62 + .38 * k), yy = y + r - h, d = 'M' + -w + ',' + h * .15 + 'C' + -w + ',' + -h * (.5 + .05 * k) + ' ' + -w * .55 + ',' + -h * (.8 + .2 * k) + ' ' + -w * .1 + ',' + -h * (.72 + .28 * k) + 'C' + w * .5 + ',' + -h * (.95 + .07 * k) + ' ' + w + ',' + -h * .6 + ' ' + w + ',' + h * .1 + 'C' + w + ',' + h * .8 + ' ' + w * .6 + ',' + h + ' 0,' + h + 'C' + -w * .6 + ',' + h + ' ' + -w + ',' + h * .8 + ' ' + -w + ',' + h * .15 + 'Z'; if (k > .98) d = 'M' + -r + ',0A' + r + ',' + r + ' 0 1,1 ' + r + ',0A' + r + ',' + r + ' 0 1,1 ' + -r + ',0Z'; var q = function (a, b) { return (a * w).toFixed(1) + ',' + (b * h).toFixed(1); };
  return K.g(K.path(d, { f: P.white, w: Math.max(3, r * .11) }) + K.path('M' + [q(0, -.36), q(.34, -.1), q(.21, .3), q(-.21, .3), q(-.34, -.1)].join('L') + 'Z', { f: P.ink, w: 1 }) + K.path('M' + q(0, -.36) + 'L' + q(0, -.9) + 'M' + q(.34, -.1) + 'L' + q(.86, -.26) + 'M' + q(.21, .3) + 'L' + q(.5, .76) + 'M' + q(-.21, .3) + 'L' + q(-.5, .76) + 'M' + q(-.34, -.1) + 'L' + q(-.86, -.26), { w: Math.max(2, r * .08) }), { x: x, y: yy }); }
/* outline of a soft ball: smaller, flat underneath, dented on top */
function SAG(a) { var s = Math.sin(a), c = Math.cos(a); return .97 - (s > 0 ? .2 * s * s * s : .1 * Math.pow(-s, 3)) + .05 * c * c; }
function outline(F, r) { var d = ''; for (var i = 0; i < 72; i++) { var a = i / 72 * 6.2832; d += (i ? 'L' : 'M') + (Math.cos(a) * F(a) * r).toFixed(1) + ',' + (Math.sin(a) * F(a) * r).toFixed(1); } return d + 'Z'; }
})();
