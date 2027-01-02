/* P1: The carousel, the kettle and the swing that never stops. Chapters 1 and 2 (chapter 3 is in P1b.js) */
(function () {
var K = window.K, P = K.P, L = K.place, TAU = Math.PI * 2;

/* =============== CHAPTER 1: the carousel that ran down =============== */
SL.scenes('P1', { 1: { beats: [

/* 1. dusk, the ride has stopped, a man sells boxes */
function (s) {
  s.bg('fairdusk', L.fair({ time: 'dusk', t1: 1180, t2: 300, wx: 110 }));
  s.add(gate(884, 590, 1));
  s.add(K.rect(774, 556, 130, 60, { f: P.wood2, pr: 1 }) + box(806, 558, .6) + box(870, 558, .6) + box(838, 500, .6));
  var sel = s.actor('Seller', { x: 956, y: 640, dir: -1, look: SELLER, pose: 'rest', mood: 'happy' });
  var c = carousel(s, 548, 600, .94, { door: 'shut' }); c.a = .35;
  var q = s.add([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return figure(KID[i % 8], 742 + i * 54, 640 + (i % 2) * 12, .62, { dir: -1, mood: ['sad', 'flat', 'oh', 'sad'][i % 4], f: i === 1 ? [.34, -.94] : null }); }).join(''), 'fg');
  var g = s.actor('Mr Gale', { x: 352, y: 668, mood: 'worried', pose: 'up', layer: 'fg' });
  return { alt: 'Dusk at a fair. A small carousel with six wooden horses stands still. Children wait in a long queue. At the gate a man has a stack of sealed boxes and a sign: fresh energy, 100 pounds a box.',
    enter: function () { c.v = 1.1; c.stop(1700); s.sfx.whistle(); s.wait(1700).then(function () { s.sfx.clank(); q.shake(); }); },
    say: function (j) { if (j === 0) { g.pose('up'); g.mood('worried'); } else { g.hold(wallet(0), { x: 4, y: -8 }); g.pose('hold'); g.mood('happy'); g.look(900, 300); sel.pose('wave'); } },
    do: function (done) { g.pose('point'); sel.pose('rest'); var n = 0; s.tap({ x: 548, y: 540, r: 52 }, 'The little door under the horses', function () { var k = function () { s.sfx.thud(); c.door.shake(); if (++n < 3) return s.wait(260).then(k); return s.wait(350).then(function () { c.setDoor('ajar'); s.sfx.clank(); g.hop(1); g.mood('shock'); return s.wait(800); }).then(done); }; k(); }); } };
},

/* 2. under the ride: what will the ring's thermometer say? */
function (s) {
  under(s); var M = mech(s), ring = s.add(screen(364, 440, '14.0 °C')), scr;
  s.add(screen(380, 150, '12.0 °C') + K.tag('air', 380, 206, { size: 30 }) + K.text('not to scale', 824, 576, { size: 27, f: P.paper }));
  s.add(K.path('M690,163L782,166M700,328L742,372M590,497L622,524M868,124L842,128', { w: 5, s: P.paper }) + K.tag('RING', 642, 160, { size: 30 }) + K.tag('they touch here', 628, 236, { size: 28 }) + K.tag('SPRING', 640, 322, { size: 30 }) + K.tag('HANDLE', 656, 540, { size: 30 }) + K.tag('AXLE', 916, 124, { size: 30 }) + K.arrow(742, 222, 808, 180, { c: P.accent2, w: 11 }));
  var t = s.actor('Tamsin', { x: 502, y: 660, mood: 'calm', layer: 'fg' }), o = s.actor('Otis', { x: 948, y: 642, dir: -1, pose: 'rest', layer: 'fg' }), heat;
  t.hold(glove(), { hand: 'b', x: -34, y: 0 }); function cover(ms) { t.at(402, 448, 'b', ms); } cover(0);
  function open() { s.sfx.click(); t.pose({ b: [-.5, .55] }); t.mood('happy'); if (!heat) { heat = s.add(HOT()); } heat.pop(); o.mood('shock'); return s.wait(700); }
  return { alt: 'A cut-open side view under the ride. A flat spiral spring sits in a toothed wheel. A winding handle is joined to it by a chain. An upright axle goes up through a metal ring to the horses. A thermometer is clipped to the ring, but Tamsin has her hand over its screen. Another thermometer says the air is 12.0 degrees Celsius.',
    say: function (j) { if (j === 1) { o.at(892, 470); o.mood('think'); t.look(900, 480); } else { o.pose('rest'); t.look(820, 300); } },
    task: function () { o.pose('think'); },
    choose: function (i, op, shown) {
      if (shown) { t.pose({ b: [-.5, .55] }, 0); if (!heat) heat = s.add(HOT()); return; }
      if (heat) heat.hide(); cover(120); if (i === 0) return s.wait(500).then(open);
      var th = thought(s, i === 1 ? screen(0, 0, '12.0 °C') : K.text('below', 0, -36, { size: 30 }) + screen(0, 8, '12.0 °C') + K.path('M0,48l0,28M-12,55l24,14M-12,69l24,-14', { s: P.blue, w: 5 }), 418, 322, 88);
      return s.wait(900).then(function () { th.hide(200); return open(); });
    },
    right: function () { t.mood('happy'); o.pose('up'); o.hop(2); } };
},

/* 3. four stores, and the pupil winds the spring */
function (s) {
  under(s); var M = mech(s); s.add(screen(364, 440, '14.0 °C')); s.add(K.tag('BRAKE ON', 912, 262, { size: 27, bg: P.accent, f: P.white }));
  var rows = [['CHEMICAL\nSTORE', 'food, fuel,\nbatteries'], ['ELASTIC\nSTORE', 'stretched or\nwound things'], ['KINETIC\nSTORE', 'moving things'], ['THERMAL\nSTORE', 'it holds more when\na thing gets hotter']], sg = rows.map(function (r, i) { var y = 104 + i * 68; var n = s.add(K.rect(290, y, 414, 63, { f: P.paper, pr: 1, r: 4 }) + K.rect(290, y, 158, 63, { f: [P.green, P.violet, P.blue, P.accent][i], r: 4 }) + K.text(r[0], 369, y + 27, { size: 26, f: P.white, lh: 27 }) + K.text(r[1], 576, y + (r[1].indexOf('\n') > 0 ? 27 : 41), { size: 26, lh: 27 })); return n; });
  var t = s.actor('Tamsin', { x: 502, y: 660, layer: 'fg', pose: 'pointup', mood: 'calm' }), o = s.actor('Otis', { x: 948, y: 642, dir: -1, layer: 'fg', pose: 'rest' });
  return { alt: 'Under the ride. The thermometer on the ring now says 14.0 degrees Celsius. Four signs name the chemical, elastic, kinetic and thermal stores. A big lever holds the brake on.',
    enter: function () { sg.forEach(function (n, i) { n.set({ y: -420 }); s.wait(160 + i * 130).then(function () { s.sfx.drop(); n.to({ y: 0 }, 380, 'bounce'); }); }); },
    say: function (j) { if (j === 1) { o.pose('shrug'); o.mood('think'); t.pose('rest'); t.look(900, 560); } },
    do: function (done) {
      o.pose('rest'); var CX = 565, CY = 480, R = 36, max = 3 * TAU, tot = 0, ok = false, last = null, arrow = s.add(K.path('M517,506A56,56 0 1,1 612,508', { s: P.hi, w: 8 }) + K.path('M600,496L610,514L628,500', { s: P.hi, w: 8 }), 'fx');
      function knob() { return [CX + Math.cos(tot + 1.9) * R, CY + Math.sin(tot + 1.9) * R]; }
      function put(q) { var b = Math.floor(tot / 1.05); tot = Math.min(max, q); if (Math.floor(tot / 1.05) !== b) s.sfx.click(); M.wind(tot / TAU * .5); var k = knob(); h.set({ x: k[0], y: k[1] }); if (!t.walking) t.at(k[0], k[1], 'f', 0); if (tot >= max - .01 && !ok) { ok = true; h.lock = true; arrow.hide(200); s.sfx.clank(); M.tight(); o.mood('shock'); o.hop(1); s.burst(825, 560, 'Tight!').then(function () { t.pose('hips'); t.mood('happy'); return s.wait(500); }).then(done); } }
      var h = s.add(K.circ(0, 0, 19, { f: P.accent, w: 5 }) + '<circle r="52" fill="transparent"/>', 'ui'), k0 = knob(); h.set({ x: k0[0], y: k0[1] });
      s.drag(h, { label: 'Winding handle. Press the right arrow key to turn it.', start: function () { last = null; }, move: function (x, y) { /* only forward turns count: a ratchet holds the spring */ var a = Math.atan2(y - CY, x - CX), d = (((a - (last == null ? tot + 1.9 : last)) % TAU) + TAU * 1.5) % TAU - Math.PI; last = a; if (d > 0 && !ok) put(tot + d); else { var k = knob(); h.set({ x: k[0], y: k[1] }); } } });
      h.el.addEventListener('keydown', function (e) { if (/Arrow|Enter| /.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); if (!ok) put(tot + .6); } }, true);
      t.look(560, 480); put(0);
      s.auto(function () { s.tween(1500, function (k) { if (!ok) put(max * k); }, 'lin'); }); } };
},

/* 4. brake off: a test run, and the gold bundle */
function (s) {
  s.bg('ride', L.fair({ time: 'dusk', t1: 1180, t2: 250, wx: 90 }));
  var c = carousel(s, 640, 600, 1, { door: 'clear' }), B = BRAKE(s, 436, 604);
  var t = s.actor('Tamsin', { x: 366, y: 660, pose: 'reach' }), g = s.actor('Mr Gale', { x: 918, y: 650, dir: -1, mood: 'happy' }), o = s.actor('Otis', { x: 506, y: 690, dir: 1, mood: 'happy', layer: 'fg' });
  s.add(K.table(806, 560, 184, 110) + [0, 1, 2, 3, 4, 5].map(function (i) { return K.g(K.rect(-11, -32, 22, 32, { f: P.white, w: 4, r: 3 }) + K.rect(-11, -32, 22, 9, { f: [P.green, P.violet, P.blue, P.accent, P.stone, P.stone][(i * 5 + 2) % 6], w: 3 }), { x: 880 + i * 20, y: 559, rot: (i - 2.5) * 5 }); }).join(''), 'fg');
  var bu = s.add(bundle(), 'fx'); bu.set({ x: 838, y: 530 }); var AT = [[376, 556], [640, 530], [586, 372], [640, 462]], HOME = [838, 530], at = -1, heat = s.add(warm(588, 470) + warm(692, 470)); heat.hide(); c.w = 1.5;
  function go(k) { if (k === at) return; at = k; var p = k < 0 ? HOME : AT[k]; s.sfx.whoosh(); arc(s, bu, p[0], p[1], 420); bu.to({ sc: k < 0 ? 1 : .8 }, 420); if (k === 3) heat.pop(); else heat.hide(); }
  function pre(q) { var n = 0; while (q[n] === n && n < 4) n++; return n - 1; }
  return { alt: 'The little door is shut and has a clear panel, so you can see the spring. The empty ride turns. On a table lie six cards and a small gold bundle with a question mark.',
    enter: function () { s.wait(250).then(function () { t.at(414, 470); B.off(); s.sfx.clank(); c.run(s); s.wait(500).then(function () { t.pose('rest'); }); }); },
    say: function (j) { if (j === 0) { o.pose('point'); o.hop(2); } else { g.pose('pointup'); g.hop(1); o.pose('think'); o.turn(1); } },
    cap: function () { bu.pop(); g.look(840, 530); }, task: function () { g.pose('think'); g.mood('think'); o.look(640, 500); bu.to({ sc: 1 }, 100); },
    order: { icons: ICONS(), place: function (q) { go(pre(q)); }, slip: function (q) { var f = 0; while (q[f] === f) f++; var gone = q.indexOf(4), push = q.indexOf(5), k = push >= 0 && (gone < 0 || push < gone) ? 1 : gone >= 0 ? 0 : q.indexOf(2) >= 0 && q.indexOf(2) < q.indexOf(1) ? 2 : -1;
      if (k === 0) { var p = at < 0 ? HOME : AT[at], gh = s.add(K.g(bundle(1), { x: p[0], y: p[1] }), 'fx'); bu.hide(); s.puff(p[0], p[1]); s.wait(1000).then(function () { gh.del(); bu.show(); bu.pop(); heat.pop(); }); }
      if (k === 1) { var p2 = at < 0 ? HOME : AT[at], gh2 = s.add(K.g(ICONS()[5], { x: p2[0], y: p2[1] - 70 }), 'fx'); gh2.pop(); bu.shake(); s.wait(1100).then(function () { gh2.hide(200); bu.shake(); }); }
      return k; } },
    right: function () { at = 9; go(3); o.pose('up'); o.hop(2); g.mood('shock'); } };
},

/* 5. four cards, two photos */
function (s) {
  s.bg('ride', L.fair({ time: 'dusk', t1: 1180, t2: 250, wx: 90 })); var c = carousel(s, 640, 600, 1, { door: 'clear' }); BRAKE(s, 436, 604).off(); c.a = .2;
  var b = s.add(K.rect(330, 540, 24, 200, { f: P.wood2, pr: 1 }) + K.rect(926, 540, 24, 200, { f: P.wood2, pr: 1 }) + K.rect(282, 66, 716, 490, { f: '#c98f54', pr: 1, r: 8 }) + K.rect(282, 66, 716, 490, { f: 'url(#diag)', w: 0 }) + chain4(), 'mid'), tags = s.add('', 'fx');
  b.add = s.add(photo(292, 308, 1) + photo(726, 308, 2), 'mid');
  var mid = s.add(K.text('Tamsin\nwound the\nspring. The\nride turned.', 640, 352, { size: 25, lh: 30 }) + K.arrow(566, 476, 714, 476, { c: P.ink, w: 12 }), 'mid'); mid.hide(); /* shown when nobody stands in front of it */
  var g = s.actor('Mr Gale', { x: 640, y: 704, pose: 'up', mood: 'worried', layer: 'fg' }), t = s.actor('Tamsin', { x: 160, y: 690, pose: 'hips', layer: 'fg' });
  return { alt: 'Four cards in a line: Tamsin, chemical store; spring, elastic store; ride, kinetic store; ring and air, thermal store. Arrows join them: she turns the handle, the spring pushes, parts rub. Below are two photos. Photo 1, before winding: the ride is still, the spring is loose, the ring thermometer says 14.0 degrees Celsius. Photo 2, after the ride stopped: the ride is still, the spring is loose, the ring thermometer says 16.0 degrees Celsius. Between the photos, Tamsin wound the spring and the ride turned.',
    enter: function () { b.set({ y: -640 }); b.add.set({ y: -640 }); c.v = 1.2; c.stop(900); s.wait(900).then(function () { s.sfx.whoosh(); b.add.to({ y: 0 }, 520, 'bounce'); return b.to({ y: 0 }, 520, 'bounce'); }).then(function () { s.sfx.thud(); }); },
    say: function (j) { if (j === 1) { g.pose('shrug'); g.walk(1120, { face: -1 }); t.walk(640).then(function () { t.pose('pointup'); t.look(420, 420); }); } },
    task: function () { mid.show(300); t.pose('rest'); t.walk(150, { face: 1 }); g.pose('think'); g.mood('think'); g.walk(1180, { face: -1 }); },
    sort: { keep: true, icons: ICONS().slice(0, 4) },
    right: function () { tags.html([['less', P.blue], ['same', P.metal], ['same', P.metal], ['more', P.accent]].map(function (q, i) { return K.g(K.tag(q[0], 0, 0, { size: 27, bg: q[1], f: i === 1 || i === 2 ? P.ink : P.white }), { x: 360 + i * 186.7 + [0, -6, 6, 0][i], y: 325, rot: i % 2 ? 3 : -3 }); }).join('')); tags.pop(); s.sfx.stamp(); } };
},

/* 6. the man with the boxes is at the door */
function (s) {
  closeup(s); var ph = s.add(K.g(photo(0, 0, 1), { x: 508, y: 102, sc: .955 }) + K.g(photo(0, 0, 2), { x: 508, y: 336, sc: .955 }));
  var g = s.actor('Mr Gale', { x: 390, y: 694, mood: 'worried', layer: 'fg' }), v = s.actor('Seller', { x: 886, y: 690, dir: -1, look: SELLER, mood: 'happy', layer: 'fg', pose: { f: [.3, .5], b: [-.3, .5] } });
  var bx = s.add(box(828, 606, .62) + box(946, 606, .62), 'fg'); g.hold(wallet(1), { x: 6, y: -14 }); g.pose('hold');
  return { alt: 'The seller stands at the little door with a box under each arm. Mr Gale has his wallet open. Two photos hang on the wall: 14.0 degrees before winding, 16.0 degrees after the ride stopped.',
    enter: function () { g.look(640, 220); s.wait(1300).then(function () { g.lx = 0; g.ly = 1; g.hr = 0; }); },
    task: function () { g.mood('think'); g.look(640, 300); },
    model: function () { g.hold(wallet(0), { x: 4, y: -8 }); s.sfx.thud(); g.mood('happy'); g.hop(2); v.mood('sad'); bx.to({ y: 20 }, 300); v.look(886, 800); } };
},

/* 7. the flat phone */
function (s) {
  closeup(s, 1); s.add(poster(694, 226)); var g = s.actor('Mr Gale', { x: 452, y: 694, mood: 'sad', layer: 'fg' }), o = s.actor('Otis', { x: 880, y: 694, dir: -1, layer: 'fg' });
  var PX = 566, PY = 392, ph = s.add(phone(), 'fg'); ph.set({ x: PX, y: PY + 40 }); g.at(PX - 8, PY + 70, 'f', 0); s.add(K.g(wallet(0), { x: 356, y: 610, rot: -8, sc: .8 }), 'fg').hide(); var heat;
  function warmUp(shown) { if (heat) heat.del(); heat = s.add('', 'fx'); g.mood('shock'); if (!shown) g.hop(1); s.sfx.fizz(); var w = s.add(warm(PX + 6, PY + 176) + warm(PX + 84, PY + 40) + warm(PX, PY - 96), 'fx'), D = [[-120, 60], [-150, -40], [-96, -150], [0, -190], [92, -84], [170, -60], [150, 50], [230, 10], [-40, -230], [24, -262]], ns = D.map(function () { var n = s.add(K.circ(0, 0, 11, { f: P.accent2, w: 4 }), 'fx'); n.set({ x: PX, y: PY + 40 }); return n; }); D.forEach(function (d, i) { var f = function (k) { ns[i].set({ x: PX + d[0] * k, y: PY + 40 + d[1] * k }); }; if (shown) f(1); else s.tween(900 + i * 40, f, 'out'); }); heat = { del: function () { w.del(); ns.forEach(function (n) { n.del(); }); } }; return s.wait(950); }
  return { alt: 'Mr Gale has shut his wallet. He holds up an old phone. Its screen is black and shows an empty battery.',
    enter: function () { g.pose('hold', 0); ph.hide(); s.wait(200).then(function () { s.sfx.paper(); g.at(PX - 8, PY + 70, 'f'); ph.pop(); s.sfx.buzz(); }); },
    say: function (j) { if (j === 0) { g.look(PX, PY); } else { o.pose('shrug'); o.mood('think'); g.look(880, 560); } },
    task: function () { o.pose('think'); g.look(PX, PY); },
    choose: function (i, op, shown) {
      if (heat) { heat.del(); heat = null; } if (shown) { warmUp(true); return; } g.mood('think'); if (i === 2) return warmUp();
      var th = thought(s, i === 0 ? K.g(bundle(1), { sc: 1.5 }) + K.path('M-62,-52l-14,-14M62,-52l14,-14M-66,44l-14,12M66,44l14,12', { w: 6 }) : SOCKET() , 780, 236, 104), bu = s.add(bundle(), 'fx'); bu.set({ x: PX, y: PY + 20 });
      (i === 1 ? arc(s, bu, 780, 262, 700) : s.tween(700, function (k) { bu.set({ op: 1 - k, sc: 1 + k * .5 }); })).then(function () { bu.del(); });
      return s.wait(1000).then(function () { th.hide(200); return warmUp(); });
    },
    right: function () { g.mood('happy'); o.pose('up'); o.hop(2); } };
},

/* 8. the real energy deal */
function (s) {
  s.bg('fairnight', L.fair({ time: 'night', t1: 1180, t2: 300, wx: 110, mx: 930, my: 150 })); var c = carousel(s, 604, 600, .94, { door: 'shut', kids: [0, 1, 2, 3, 4, 5], lit: 1 }); c.v = 1;
  s.add(box(496, 622, .8, 1));
  s.add(K.crate(720, 662, .62), 'act'); var t = s.actor('Tamsin', { x: 720, y: 666, sit: 50, dir: -1, mood: 'happy', pose: 'think' }), g = s.actor('Mr Gale', { x: 356, y: 676, mood: 'happy', layer: 'fg', pose: { f: [.5, .6], b: [-.5, .2] } }), o = s.actor('Otis', { x: 846, y: 694, dir: -1, mood: 'happy', layer: 'fg' });
  t.hold(potato(), { x: 0, y: -6 }); t.at(684, 550, 'f', 0);
  var Q = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var n = s.add(figure(KID[(i + 6) % 8], 0, 0, .58, { dir: -1, mood: 'grin', f: i % 2 ? [.34, -.94] : null }), 'mid'); n.set({ x: 902 + i * 52, y: 612 + (i % 2) * 8 }); return n; });
  var PATH = [[684, 542], [722, 576], [604, 536], [604, 372], [470, 250]];
  return { alt: 'Night. The carousel turns, full of laughing children. One of the boxes has split open and there is nothing in it. Tamsin sits by the little door and eats a big baked potato. Mr Gale bows to her.',
    enter: function () { s.sfx.bell(); g.to({ rot: 24 }, 600); },
    say: function (j) { if (j === 1) { g.to({ rot: 0 }, 400); g.pose('rest'); o.pose('wave'); var b = s.add(bundle(), 'fx'), i = 0; b.set({ x: PATH[0][0], y: PATH[0][1], sc: .9 }); (function f() { if (++i >= PATH.length) return s.wait(400).then(function () { s.puff(470, 250, P.hi, 9); b.hide(200); }); return arc(s, b, PATH[i][0], PATH[i][1], 420).then(function () { s.sfx.pop(); return s.wait(160); }).then(f); })(); } },
    do: function (done) { o.pose('point'); o.turn(1); s.tap({ x: 940, y: 556, r: 60 }, 'The queue', function () { c.stop(600); s.sfx.bell(); s.wait(700).then(function () { c.kids([]); [0, 1, 2, 3, 4, 5].forEach(function (i) { var n = s.add(figure(KID[i], 0, 0, .58, { dir: -1, mood: 'grin' }), 'mid'); s.tween(700, function (k) { n.set({ x: 540 - i * 20 - k * 420, y: 470 + Math.min(1, k * 4) * 140 - Math.abs(Math.sin(k * 14 + i)) * 14, op: k > .8 ? (1 - k) * 5 : 1 }); }, 'lin').then(function () { n.del(); }); });
        Q.slice(0, 6).forEach(function (n, i) { var x = n.x; s.wait(i * 110).then(function () { s.tween(620, function (k) { n.set({ x: K.lerp(x, 690 - i * 34, k), y: 612 - Math.abs(Math.sin(k * 12)) * 16 - (k > .7 ? (k - .7) * 450 : 0) }); }, 'lin').then(function () { n.hide(); s.sfx.pop(); }); }); }); Q.slice(6).forEach(function (n, i) { s.wait(500).then(function () { n.to({ x: 902 + i * 52 }, 600); }); }); return s.wait(1500); }).then(function () { c.kids([6, 7, 0, 1, 2, 3]); c.go(1.3); s.sfx.whistle(); s.confetti(600, 360, 20); return s.wait(1100); }).then(done); }); } };
}
] },

/* =============== CHAPTER 2: the generator bill =============== */
2: { beats: [

/* 1. a frosty night, five pounds for electricity */
function (s) {
  var F = frost(s, { film: 0 }), m = F.meter;
  var g = s.actor('Mr Gale', { x: 464, y: 682, mood: 'happy', layer: 'fg' }), t = s.actor('Tamsin', { x: 868, y: 686, dir: -1, layer: 'fg', mood: 'calm' }); g.hold(moneyJar(5), { x: 0, y: 26 }); g.at(526, 520, 'f', 0);
  return { alt: 'A frosty night at the fair. Cold people queue at a tea stall. Children sit on hay bales in front of a big dark screen. A generator has a meter that says 0.0 kilowatt-hours and a tag: 50p for each kilowatt-hour. Mr Gale holds a jar with 5 pounds in it.',
    enter: function () { s.sfx.wind(); }, say: function (j) { if (j === 0) { var n = 0; g.hop(1); (function f() { if (n++ < 4) { s.sfx.coin(); g.at(526, n % 2 ? 496 : 524, 'f', 160).then(f); } })(); } else { g.at(526, 520, 'f'); t.pose('point'); t.mood('worried'); g.mood('worried'); } },
    do: function (done) { t.pose('rest'); s.tap({ x: 560, y: 406, w: 190, h: 82 }, 'The meter', function () { s.sfx.buzz(); F.gen.shake(); m.on(); s.cam(655, 440, 1.55, 600); var q = s.add(K.tag('We can pay for 10 kWh', 704, 364, { size: 27, bg: P.hi }), 'fx'); q.hide(); s.wait(700).then(function () { q.pop(); return s.wait(1900); }).then(done); }); } };
},

/* 2. BANNED */
function (s) {
  stall(s); s.add(counter(), 'fg'); var t = s.actor('Tea seller', { x: 704, y: 612, look: TEA, mood: 'calm', pose: 'rest' });
  s.add(K.g(KETTLE(), { x: 534, y: 374, sc: 2.05 }) + K.g(POPCORN(), { x: 838, y: 384, sc: 1.85 }) + K.tag('1.5 kW', 838, 448, { size: 30 }), 'fg'); var lab = s.add(K.tag('3 kW', 534, 434, { size: 32 }), 'fg');
  var ban = s.add(K.g(BANNED(0, 0), { x: 534, y: 350, sc: .8 }), 'fg'); ban.hide();
  var g = s.actor('Mr Gale', { x: 340, y: 694, mood: 'cross', layer: 'fg', pose: 'pointup' }), o = s.actor('Otis', { x: 934, y: 694, dir: -1, layer: 'fg', mood: 'sad', pose: 'arms' });
  /* a long rubber stamp, held by its handle */
  function stamp(rot) { g.hold(K.rect(-14, -8, 148, 16, { f: P.wood, pr: 1, r: 8 }) + K.rect(128, -34, 22, 68, { f: P.ink, r: 4 }), { rot: rot }); }
  if (!s.RM) s.tick(function (tm) { o.hx_ = o.hx_ || o.x; if (!o.walking) o.x = o.hx_ + Math.sin(tm * 46) * 1.6; });
  return { alt: 'The tea stall. Mr Gale bangs a red stamp, banned, on a big kettle. The kettle is labelled 3 kilowatts. A popcorn maker is labelled 1.5 kilowatts. Otis shivers in his scarf.',
    enter: function () { g.at(408, 436, 'f', 0); stamp(-105); s.wait(450).then(function () { return s.tween(220, function (k) { stamp(K.lerp(-105, -32, k)); }, 'in'); }).then(function () { s.sfx.stamp(); s.quake(8, 260); ban.show(); ban.pivot(534, 350); ban.set({ sc: 1.25 }); ban.to({ sc: 1 }, 180); t.mood('shock'); t.pose('cover'); return s.tween(300, function (k) { stamp(K.lerp(-32, -105, k)); }); }).then(function () { return s.wait(250); }).then(function () { g.hold(''); g.pose('hips'); }); },
    say: function (j) { if (j === 1) { t.mood('sad'); t.pose('shrug'); o.mood('worried'); g.look(900, 560); } },
    do: function (done) { s.tap({ x: 534, y: 434, r: 50 }, "The kettle's label", function () { s.sfx.paper(); var b = s.add(K.g(K.rect(-176, -88, 352, 176, { f: P.paper, pr: 1, r: 8 }) + K.circ(-150, -62, 8, { f: P.ink, w: 0 }) + K.text('KETTLE', 0, -42, { size: 34, font: 'sign' }) + K.text('3 kW', 0, 20, { size: 62 }) + K.text('3000 J each second', 0, 64, { size: 31, weight: 700 }), { x: 600, y: 178 }), 'fx'); b.pop(); lab.hide(); s.wait(2300).then(done); }); } };
},

/* 3. which part of the graph is the kettle? */
function (s) {
  stall(s); s.add(counter(), 'fg'); s.add(K.g(KETTLE(), { x: 862, y: 410, sc: 1.2 }) + K.g(POPCORN(), { x: 954, y: 410, sc: 1.2 }), 'fg'); var G = graph(s);
  var t = s.actor('Tamsin', { x: 884, y: 694, dir: -1, layer: 'fg', mood: 'calm' }); t.at(806, 536, 'f', 0); var tok, st;
  var SPOT = [[496, 226], [600, 190], [690, 250]], Q = [528, 262];
  function steps(shown) { if (!st) st = s.add(G.step(4, .1, 8, .2) + G.step(12, .3, 16, .5) + G.step(18, .5, 22, .5) + K.tag('+0.1 in 4 min', 560, 421, { size: 27 }) + K.tag('+0.2 in 4 min', 706, 318, { size: 26 }) + K.tag('+0 in 4 min', 716, 222, { size: 26 }), 'fx'); if (!shown) { st.hide(); st.show(260); s.sfx.ok; } }
  function token(x, y, d) { if (tok) tok.del(); tok = s.add(K.g(K.circ(0, 0, 47, { f: P.white, w: 5, dash: d ? '11 9' : null }) + K.g(KETTLE(), { x: -3, y: 2, sc: .72 }), {}), 'fx'); tok.set({ x: x, y: y }); return tok; }
  return { alt: 'A line graph on a clipboard, dated last week. Across: time in minutes, 0 to 24. Up: meter reading in kilowatt-hours, 0 to 0.6. Part P climbs from 0 to 0.3 between 0 and 12 minutes. Part Q climbs from 0.3 to 0.5 between 12 and 16 minutes. Part R stays level at 0.5 from 16 to 24 minutes.',
    enter: function () { G.grow(); }, task: function () { t.mood('think'); },
    choose: function (i, op, shown) { if (shown) { steps(true); token(Q[0], Q[1]); return; } if (st) { st.del(); st = null; }
      if (i === 1) { steps(); token(Q[0], 60).to({ y: Q[1] }, 500, 'bounce'); s.sfx.drop(); return s.wait(1100); }
      var a = [[612, 384], 0, [716, 244]][i]; token(a[0], a[1], 1); tok.set({ sc: .3 }); tok.to({ sc: 1 }, 260, 'back'); return s.wait(800).then(function () { steps(); return s.wait(300); }).then(function () { tok.shake(); return s.wait(250); }).then(function () { var n = token(a[0], a[1]); s.sfx.whoosh(); return arc(s, n, Q[0], Q[1], 450); }).then(function () { return s.wait(200); }); },
    right: function () { t.mood('happy'); t.hop(1); } };
},

/* 4. three boils tonight */
function (s) {
  stall(s); s.add(counter(), 'fg'); s.add(K.g(KETTLE(), { x: 866, y: 384, sc: 1.8 }) + K.tag('3 kW', 866, 430, { size: 32 }) + [0, 1, 2].map(function (i) { return K.g(MUG(), { x: 474 + i * 46, y: 446, sc: .8 }); }).join(''), 'fg'); var G = graph(s, 1), tag = s.add(K.tag('kettle', 520, 264, { size: 34, bg: P.hi }) + K.arrow(562, 250, 604, 240, { c: P.ink, w: 9 }), 'fx'); tag.hide(); var t = s.actor('Tamsin', { x: 366, y: 694, layer: 'fg', pose: 'write' }), e = s.actor('Tea seller', { x: 642, y: 612, look: TEA, mood: 'happy', pose: 'pointup' });
  e.hold([-9, 0, 9].map(function (d) { return K.line(d * .7, 0, d * 1.5, -25, { w: 13 }) + K.line(d * .7, 0, d * 1.5, -25, { w: 6, s: K.SKIN[1] }); }).join('')); t.hold(K.g(K.rect(-30, -24, 60, 44, { f: P.white, pr: 1 }) + K.path('M0,-24L0,20M-22,-10l14,0M-22,0l14,0M8,-10l14,0', { w: 3 }), {}), { hand: 'b', y: 4 });
  var f = s.add(K.board(296, 78, 688, 72, { f: P.paper, pins: 1 }) + K.text('energy (kWh) = power (kW) × time (hours)', 640, 124, { size: 30 }) + K.tag('tonight: 12 minutes', 640, 200, { size: 30, bg: P.hi })), cl = s.add('', 'fx'), steam = s.add(STEAM(964, 318), 'fx');
  function clock() { var a = -Math.PI / 2, b = a + TAU * .2; cl.html(K.circ(400, 268, 82, { f: P.white, pr: 1 }) + K.path('M400,268L400,194A74,74 0 0,1 ' + (400 + 74 * Math.cos(b)).toFixed(1) + ',' + (268 + 74 * Math.sin(b)).toFixed(1) + 'Z', { f: P.accent2, w: 4 }) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { var c = i / 12 * TAU; return K.line(400 + Math.sin(c) * 68, 268 - Math.cos(c) * 68, 400 + Math.sin(c) * 78, 268 - Math.cos(c) * 78, { w: 4 }); }).join('') + K.tag('12 of 60 minutes', 408, 376, { size: 27 })); cl.pop(); }
  return { alt: 'The word kettle drops onto the steep part of the graph. A board says: energy in kilowatt-hours equals power in kilowatts times time in hours. The tea seller holds up three fingers. The kettle is labelled 3 kilowatts, tonight 12 minutes.',
    enter: function () { f.set({ y: -330 }); s.wait(300).then(function () { s.sfx.stamp(); tag.show(); tag.set({ y: -160 }); return tag.to({ y: 0 }, 360, 'bounce'); }).then(function () { return s.wait(1300); }).then(function () { tag.to({ x: -780 }, 500, 'in'); return G.node.to({ x: -780 }, 500, 'in'); }).then(function () { tag.hide(); G.node.hide(); s.sfx.drop(); return f.to({ y: 0 }, 420, 'bounce'); }); },
    say: function () { e.hop(1); t.look(620, 400); }, task: function () { t.look(840, 300); },
    number: { say: function (v, ok) { if (!ok) clock(); } },
    right: function () { clock(); steam.hide(); var b = s.add(K.board(802, 160, 188, 108, { f: P.white }) + K.text('3 × 0.2', 896, 204, { size: 34 }) + K.text('= 0.6 kWh', 896, 250, { size: 33, f: '#1f7a52' }), 'fx'); b.pop(); e.pose('up'); t.mood('happy'); } };
},

/* 5. plan the night: five cards and a dial */
function (s) {
  plan(s); var g = s.actor('Mr Gale', { x: 916, y: 486, dir: -1, mood: 'cross' }), o = s.actor('Otis', { x: 786, y: 374, dir: -1, mood: 'think' });
  var overlay = s.add(K.rect(-40, -40, 1360, 800, { f: P.ink, w: 0, o: .62 }), 'mid'), D = dial(s, 392, 180, 98), C = CARDS(), cards = [], sel = -1, W, ctl, E0 = 15.8, dirty = false, busy = false; overlay.hide();
  s.add(K.rect(276, 290, 728, 270, { f: P.wood2, pr: 1, r: 6 }) + K.rect(288, 302, 704, 246, { f: '#c98f54', w: 4 }), 'fg');
  C.forEach(function (c, i) { c.v = c.t; var n = s.add('', 'fg'); n.set({ x: 352 + i * 144, y: 308 }); cards.push(n); face(i); });
  var ban = s.add(K.g(BANNED(0, 0), { x: 352, y: 360, sc: .62 }), 'fg'), disp = s.add(''), hr = ''; show(E0);
  function tt(i, v) { return i === 0 ? (v ? v + ' minutes' : 'off') : v === 0 ? 'off' : v === .5 ? '½ hour' : v === 1 ? '1 hour' : v + ' hours'; }
  function face(i, on) { var c = C[i], ch = c.v !== c.t; cards[i].html((sel === i ? K.rect(-70, -4, 140, 242, { s: P.hi, w: 9, r: 8 }) : '') + K.rect(-65, 0, 130, 234, { f: P.white, pr: 1, r: 6 }) + K.g(c.pic(c.v > 0), { x: 0, y: 52, sc: .74, o: c.v > 0 ? 1 : .35 }) + K.text(c.name, 0, c.name.indexOf('\n') > 0 ? 116 : 129, { size: 25, weight: 700, lh: 26 }) + K.text(c.p, 0, 182, { size: 33 }) + (ch ? K.rect(-60, 190, 120, 36, { f: P.hi, w: 0, r: 5 }) : '') + K.text(tt(i, c.v), 0, 217, { size: i ? 25 : 22.8 })); }
  function total() { return C.reduce(function (a, c, i) { return a + c.kw * (i ? c.v : c.v / 60); }, 0); }
  function r1(v) { return (Math.round(v * 10 + 1e-6) / 10).toFixed(1); }
  function show(v, h) { var ov = v != null && v > 10.0001; disp.html(K.rect(510, 104, 220, 78, { f: P.ink, pr: 1, r: 8 }) + K.text(v == null ? '? kWh' : r1(v) + ' kWh', 620, 158, { size: 44, f: v == null ? P.paper : ov ? '#ff8a6e' : '#8fe3a6' }) + (h == null ? K.text('We can pay', 620, 218, { size: 27, f: P.paper }) + K.text('for 10 kWh.', 620, 250, { size: 27, f: P.paper }) : K.text('hour ' + h + ' of 6', 620, 226, { size: 30, f: P.hi }))); D.set(v || 0); }
  function touch() { dirty = true; show(null); overlay.hide(); g.mood('think'); g.pose('think'); o.mood('think'); o.pose('think'); }
  function pick(i) { if (W && W.locked || busy) return; if (sel >= 0 && sel !== i) { C[sel].v = C[sel].t; var p = sel; sel = -1; face(p); cards[p].to({ y: 308 }, 160); } sel = i; cards[i].to({ y: 296 }, 180, 'back'); face(i); overlay.hide(); show(dirty && Math.abs(total() - E0) > 1e-6 ? null : total()); if (ctl) ctl.remove(); var h = W.host, c = C[i], st = W.step(c.nm, { min: 0, max: c.t, step: i ? .5 : 4, v: c.v, fmt: function (v) { return tt(i, v); } }, function (v) { c.v = v; face(i); touch(); }); ctl = h.lastChild; h.insertBefore(ctl, h.querySelector('.rw')); ctl.st = st; }
  function set(v) { if (sel < 0 || W.locked || busy) return; C[sel].v = v; ctl.st.set(v, true); face(sel); if (v === C[sel].t) { dirty = false; show(total()); } else touch(); }
  /* the whole night in fast forward: every machine runs for its own time, the meter adds power x time */
  function run() { var Tm = C.map(function (c, i) { return i ? c.v : c.v / 60; }), zapped = false; dirty = true; overlay.hide(); s.sfx.whoosh(); return s.tween(1900, function (k) { var h = 6 * k, e = 0; C.forEach(function (c, i) { e += c.kw * Math.min(h, Tm[i]); cards[i].el.setAttribute('opacity', h < Tm[i] || k >= 1 ? 1 : .5); }); show(e, Math.min(6, Math.ceil(h))); if (e > 10.0001 && !zapped) { zapped = true; s.sfx.zap(); overlay.show(); g.mood('shock'); g.pose('cover'); o.mood('shock'); } }, 'lin').then(function () { show(total()); if (total() <= 10.0001) { g.mood('happy'); g.pose('up'); o.pose('up'); o.mood('happy'); o.hop(2); } else { g.mood('worried'); o.mood('worried'); } return s.wait(350); }); }
  return { tall: true, alt: 'A board shows five cards. Kettle: 3 kilowatts, 12 minutes. Big screen: 500 watts, 2 hours. Path lights: 200 watts, 6 hours. Popcorn maker: 1.5 kilowatts, 2 hours. Booth heater: 2 kilowatts, 5 hours. A dial reads 15.8 kilowatt-hours, in red, past a line at 10.',
    enter: function () { s.wait(500).then(function () { s.sfx.paper(); var w = s.add(K.g(K.path('M-34,-20C-20,-34 20,-30 36,-16C40,4 26,24 0,26C-26,24 -42,4 -34,-20Z', { f: P.rose, pr: 1 }), {}), 'fx'); w.set({ x: 300, y: 350 }); s.tween(900, function (k) { w.set({ x: 352 + Math.sin(k * 19) * 46, y: 352 + k * 14 }); ban.set({ op: 1 - k }); }, 'lin').then(function () { w.del(); ban.del(); ban = null; }); }); },
    say: function (j) { var c = cards[j + 1]; if (j === 0) { g.pose('point'); g.mood('shock'); } else { g.pose('hips'); o.pose('point'); } s.sfx.pop(); c.to({ y: 290 }, 220, 'back').then(function () { return s.wait(900); }).then(function () { c.to({ y: 308 }, 220); }); },
    task: function () { if (ban) { ban.hide(); } g.pose('think'); g.mood('think'); o.pose('think'); C.forEach(function (c, i) { s.tap({ x: 352 + i * 144 - 66, y: 304, w: 132, h: 242 }, 'Card: ' + c.nm + ', ' + c.p, function () { s.sfx.paper(); pick(i); }, { keep: true, ring: false, noauto: true }); }); },
    build: { label: 'TEST the night', mount: function (w) { W = w; w.text('Tap a card in the picture. Then change its time.'); var r = w.row(); r.appendChild(w.button('Turn it off', function () { set(0); })); r.appendChild(w.button('Put it back', function () { if (sel >= 0) set(C[sel].t); })); var l0 = w.lock; w.lock = function () { l0(); w.locked = true; }; },
      check: function () { if (sel < 0 || C[sel].v === C[sel].t) return null; var i = sel, v = C[i].v, E = total(), on = [].filter.call(W.host.querySelectorAll('button'), function (b) { return !b.disabled; }); busy = true; on.forEach(function (b) { b.disabled = true; }); /* nothing can change while the night runs */
        return run().then(function () { busy = false; on.forEach(function (b) { b.disabled = false; }); if (i !== 4) return v === 0 ? i : 4; if (E > 10.0001) return 5; return v === 2 ? true : { win: 'The night now uses ' + r1(E) + ' kWh, so it fits. The heater had a big power and a long time. It could even stay on for 2 hours.' }; }); },
      solve: function () { var k = W.locked; W.locked = false; pick(4); set(2); if (k) W.lock(); } },
    right: function (shown) { overlay.hide(); if (shown) { show(total()); g.mood('happy'); o.mood('happy'); g.pose('rest'); o.pose('rest'); } } };
},

/* 6. two bars, a mug of tea and a bill in a hurry */
function (s) {
  plan(s); var G = K.axes({ x: 394, y: 420, w: 236, h: 300, x0: 0, x1: 236, y0: 0, y1: 1.2, yt: [0, .2, .4, .6, .8, 1, 1.2], yf: function (v) { return v.toFixed(1); }, yl: 'energy in kWh', grid: 1, padb: 132, padt: 30, padl: 100 });
  function bar(x, v, c, id) { return '<g class="' + id + '">' + K.rect(x, G.Y(v), 76, 420 - G.Y(v), { f: c, w: 5 }) + '</g>'; }
  var A = s.add(G.svg), b1 = s.add(bar(408, .6, P.accent2, 'b')), b2 = s.add(bar(534, 1, P.blue, 'b')); s.add(K.text('kettle', 446, 458, { size: 28 }) + K.text('3 kW,\n12 minutes', 446, 488, { size: 24, weight: 700, lh: 28 }) + K.text('big screen', 576, 458, { size: 28 }) + K.text('500 W,\n2 hours', 576, 488, { size: 24, weight: 700, lh: 28 }));
  b1.pivot(446, 420); b2.pivot(572, 420);
  var D = dial(s, 752, 148, 66, 1); D.set(9.8); s.add(K.rect(684, 224, 136, 46, { f: P.ink, r: 6 }) + K.text('9.8 kWh', 752, 257, { size: 31, f: '#8fe3a6' }));
  s.add(K.rect(842, 78, 146, 192, { f: P.white, pr: 1, r: 6 }) + K.g(HEATER(1), { x: 915, y: 126, sc: .72 }) + K.text('heater', 915, 196, { size: 27, weight: 700 }) + K.rect(852, 212, 126, 42, { f: P.hi, w: 0, r: 5 }) + K.text('2 hours', 915, 243, { size: 30 }));
  var bill = s.add(billSVG(0)), help = s.add('', 'fx');
  var t = s.actor('Tamsin', { x: 712, y: 712, layer: 'fg', pose: 'write' }), n = s.actor('Nell', { x: 956, y: 722, dir: -1, layer: 'fg', mood: 'happy' }), o = s.actor('Otis', { x: 836, y: 716, dir: -1, layer: 'fg', mood: 'shock' });
  n.p.bd.insertAdjacentHTML('beforeend', K.path('M-44,-82C-20,-102 26,-102 46,-82C58,-40 56,0 50,34L14,40C18,0 16,-40 4,-74C-6,-40 -12,0 -10,40L-46,34C-56,0 -56,-40 -44,-82Z', { f: P.rose, w: 5 }) + K.path('M-48,-30L-10,-26M-48,4L-12,8M20,-26L54,-30M18,8L52,4', { s: P.accent, w: 6 })); n.hold(MUG(1), { x: 0, y: -10 }); n.pose('hold', 0);
  t.hold(K.g(K.rect(-4, -34, 8, 40, { f: P.accent2, w: 4 }), { rot: 24 }));
  return { alt: 'A bar chart of energy in kilowatt-hours. Kettle, 3 kilowatts for 12 minutes: 0.6. Big screen, 500 watts for 2 hours: 1.0. The dial reads 9.8, in green. The heater card says 2 hours. Tamsin writes a bill: popcorn maker, 2 hours times 50p equals 1 pound. Nell, the ticket seller, has a blanket and a mug of tea.',
    enter: function () { b1.set({ sy: .01 }); b2.set({ sy: .01 }); b1.to({ sy: 1 }, 700, 'out'); s.wait(250).then(function () { b2.to({ sy: 1 }, 900, 'out'); }); },
    say: function (j) { if (j === 0) { o.pose('point'); o.hop(1); o.look(590, 300); } else { o.pose('rest'); o.mood('think'); t.pose('pointup'); s.sfx.paper(); bill.pop(); } },
    task: function () { t.look(830, 340); o.look(820, 340); },
    number: { say: function (v, ok) { if (ok) { help.html(''); return; } var q = { 100: 'first: how many kWh?', 75: 'first: how many kWh?', 1.5: '£1 = 100p', 3: '3 kWh, so now × 50p' }[v] || 'first: how many kWh?'; help.html(K.tag(q, 838, 424, { size: 28, bg: P.hi })); help.pop(); t.mood('think'); } },
    right: function () { help.html(''); bill.html(billSVG(1)); s.sfx.paper(); t.mood('shock'); o.mood('happy'); o.pose('up'); o.hop(1); } };
},

/* 7. Gran's heater and Otis's laptop */
function (s) {
  s.bg('film', L.fair({ time: 'night', t1: 1190, t2: 150, wheel: false, mx: 330, my: 60, moon: false }) + FROST()); var fm = filmScreen(s, 846, 196, 286, 190, 560);
  s.add(bale(1110, 600, .9) + backKid(3, 1078, 552, .66) + backKid(6, 1146, 552, .66) + backKid(1, 1212, 604, .66)); s.add(bale(852, 672, 1.15)); var o = s.actor('Otis', { x: 868, y: 682, dir: -1, sit: 44, sc: 1.1, mood: 'think' }), t = s.actor('Tamsin', { x: 356, y: 700, layer: 'fg' });
  var lap = s.add(LAPTOP(), 'fg'); lap.set({ x: 806, y: 600 }); o.at(806, 596, 'f', 0); o.at(828, 600, 'b', 0); s.add(K.tag('50 W', 712, 556, { size: 32, bg: P.hi }), 'fg');
  var note = s.add('', 'mid'), rub = 0; function bill2(k) { note.html(K.rect(422, 458, 208, 112, { f: P.white, pr: 1, r: 4 }) + K.text('Popcorn maker', 526, 492, { size: 26, weight: 700 }) + K.text(k ? '£1.50' : '£1', 526, 544, { size: 42, f: k ? '#1f7a52' : P.ink })); } bill2(0); t.at(430, 540, 'f', 0);
  var gr = s.add('<clipPath id="grc"><circle r="106"/></clipPath>' + K.circ(0, 0, 106, { f: '#c98f9a', w: 0 }) + '<g clip-path="url(#grc)">' + K.rect(-110, -110, 220, 220, { f: 'url(#wallp)', w: 0 }) + K.rect(-110, 62, 220, 60, { f: P.floor, w: 5 }) + figure(Object.assign({}, K.CAST.Gran, { skin: 0, hair: 'curls' }), -38, 150, .86, { mood: 'smile', f: [.7, .2] }) + K.g(HEATER(1), { x: 50, y: 44, sc: .82 }) + '</g>' + K.circ(0, 0, 106, { w: 7 }) + K.tag('2 kW for 1 hour', 0, 106, { size: 28, bg: P.hi })); gr.set({ x: 398, y: 196 }); gr.hide();
  var tk = s.add('<g class="lv"></g>' + K.rect(556, 92, 90, 196, { w: 6, r: 10 }) + K.rect(580, 74, 42, 18, { f: P.metal }) + K.path('M572,116L572,190', { s: '#fff', w: 7, o: .8 }) + K.tag('same\nenergy', 601, 330, { size: 28 })), cnt = s.add(''), ghost; tk.hide();
  function level(k) { tk.q('.lv').innerHTML = K.rect(556, 92, 90, 196, { f: '#2c3765', w: 0, r: 10 }) + (k > .004 ? K.rect(560, 92 + 192 * (1 - k), 82, 196 * k - (k > .02 ? 3 : 0), { f: P.accent2, w: 0, r: 5 }) + K.line(560, 92 + 192 * (1 - k), 642, 92 + 192 * (1 - k), { s: P.hi, w: 5 }) : ''); } level(1);
  function count(h) { cnt.html(K.rect(514, 388, 176, 54, { f: P.ink, r: 6 }) + K.text(h + (h === 1 ? ' hour' : ' hours'), 602, 426, { size: 34, f: P.hi })); }
  return { alt: 'The film plays on the big screen. Otis sits on a hay bale with a laptop on his knees: 50 watts. A round picture shows Gran by her heater: 2 kilowatts. Tamsin changes the popcorn bill to 1 pound 50.',
    enter: function () { s.wait(500).then(function () { s.sfx.paper(); return s.tween(500, function (k) { t.hand.f[0] += Math.sin(k * 40) * .03; }, 'lin'); }).then(function () { bill2(1); t.pose({ b: [-.02, .66] }); t.mood('happy'); s.wait(300).then(function () { s.sfx.pop(); gr.show(); gr.pivot(0, 0); gr.set({ sc: .2 }); gr.to({ sc: 1 }, 340, 'back'); }); }); },
    say: function () { o.look(400, 300); }, task: function () { t.mood('think'); tk.show(300); },
    choose: function (i, op, shown) { if (ghost) { ghost.del(); ghost = null; } if (shown) { level(0); count(40); return; } level(1); cnt.html('');
      var p = i === 0 ? Promise.resolve() : (ghost = s.add(K.g(K.rect(-88, -28, 176, 56, { f: P.white, w: 5, dash: '12 10', r: 6 }) + K.text(i === 1 ? '1 hour' : '2 minutes', 0, 11, { size: 31 }), { x: 602, y: 414 }), 'fx'), ghost.pop(), s.wait(800).then(function () { ghost.hide(200); }));
      return p.then(function () { s.sfx.fizz(); return s.tween(1100, function (k) { var h = Math.round(40 * k); level(1 - k); count(h); }, 'lin'); }).then(function () { s.sfx.bell(); return s.wait(200); }); },
    right: function () { o.mood('shock'); o.hop(1); t.mood('happy'); } };
},

/* 8. ten pence left */
function (s) {
  var F = frost(s, { film: 2, read: '9.8 kWh', on: 1, clap: 1 }), j = s.add(moneyJar(.1), 'fg'); j.set({ x: 655, y: 352, sc: 1.18 });
  var g = s.actor('Mr Gale', { x: 470, y: 690, mood: 'proud', layer: 'fg' }), o = s.actor('Otis', { x: 868, y: 694, dir: -1, mood: 'happy', layer: 'fg' });
  g.hold(MUG(1), { x: 4, y: -8 }); g.pose({ f: [.42, -.06], b: [-.3, .5] }, 0);
  var sg = s.add(K.rect(366, 128, 12, 92, { f: P.wood, pr: 1 }) + K.rect(292, 84, 250, 104, { f: P.hi, pr: 1, r: 6 }) + K.text('POWER', 417, 126, { size: 33, font: 'sign' }) + K.text('× TIME', 417, 168, { size: 33, font: 'sign', f: '#c5341f' }), 'mid');
  return { alt: 'The film has ended and everyone claps. The meter says 9.8 kilowatt-hours. A jar stands on the generator with one small coin in it. Mr Gale drinks tea under a new sign: power times time.',
    enter: function () { s.sfx.ok(); if (!s.RM) F.clap(); sg.set({ y: -330 }); s.wait(300).then(function () { return sg.to({ y: 0 }, 420, 'bounce'); }).then(function () { s.sfx.thud(); }); },
    say: function (k) { if (k === 1) { o.pose('shrug'); } else g.hop(1); },
    do: function (done) { o.pose('point'); s.tap({ x: 655, y: 346, r: 52 }, 'The jar', function () { s.sfx.coin(); j.to({ y: 330 }, 130, 'out').then(function () { s.sfx.coin(); return j.to({ y: 352 }, 320, 'bounce'); }); var b = s.add(K.board(434, 66, 442, 142, { f: P.paper }) + K.text('£5.00 − £4.90', 655, 124, { size: 44 }) + K.text('= 10p', 655, 180, { size: 48, f: '#1f7a52' }), 'fx'); sg.to({ y: -330 }, 200).then(function () { sg.hide(); }); s.wait(400).then(function () { b.show(); b.pop(); }); b.hide(); g.hop(2); s.wait(2300).then(done); }); } };
}
] }
});

/* ================= people who have no name ================= */
var KID = [
  { h: 'small', skin: 1, hair: 'mop', hc: '#a9522a', top: 'jumper', tc: '#e5a13a', legs: '#3b4a7a', boots: '#3a2a3a', hat: 'beanie', hatc: '#3a8fc4', scarf: '#e2452f' },
  { h: 'small', skin: 0, hair: 'pony', hc: '#d9a23c', top: 'anorak', tc: '#c94f7c', legs: '#3b2a5e', boots: '#f5b22e' },
  { h: 'small', skin: 0, hair: 'bob', hc: '#e0b050', top: 'jumper', tc: '#3a9a72', legs: '#5a3f6a', boots: '#7a3f24', hat: 'bobble', hatc: '#7d5aa0' },
  { h: 'small', skin: 2, hair: 'short', hc: '#2a1a16', top: 'anorak', tc: '#3a8fc4', legs: '#40404f', boots: '#e2452f', hat: 'flatcap', hatc: '#8a5a48' },
  { h: 'small', skin: 1, hair: 'short', hc: '#3a2418', top: 'jumper', tc: '#f0979a', legs: '#2c4f6a', boots: '#2b2b38', hat: 'beanie', hatc: '#f5b22e' },
  { h: 'small', skin: 2, hair: 'pony', hc: '#1d1512', top: 'raincoat', tc: '#f0b93a', legs: '#2f5f73', boots: '#3a9a72', hat: 'bobble', hatc: '#3a9a72' },
  { h: 'small', skin: 0, hair: 'mop', hc: '#5a3820', top: 'anorak', tc: '#7d5aa0', legs: '#4a4f38', boots: '#4a2a3a', hat: 'beanie', hatc: '#e2452f' },
  { h: 'small', skin: 1, hair: 'bob', hc: '#5a3820', top: 'jumper', tc: '#fbecc9', legs: '#c5515c', boots: '#3b2a5e', hat: 'bobble', hatc: '#3a8fc4', scarf: '#3a9a72' }
];
var SELLER = { h: 'adult', skin: 0, hair: 'short', hc: '#8a5a2a', top: 'coat', tc: '#5d7a4a', legs: '#3b3550', boots: '#3a2420', hat: 'sunhat', stubble: true, voice: .9 };
/* a still person for crowds. o: dir, mood (mouth name), f / b (hands), red (cold nose), sit */
function figure(Lk, x, y, sc, o) {
  o = o || {}; var B = K.BUILD[Lk.h || 'adult'], pv = K.personSVG(Lk), leg = o.sit ? B.leg * .5 : B.leg, R = B.tor * .98, fx = B.hip * .52, s = '', sl = Lk.top === 'apron' ? Lk.tc : Lk.top === 'overalls' ? Lk.shirt || P.paper : Lk.tc, hd = pv.head;
  if (o.mood && K.MOUTH[o.mood]) { var d = K.MOUTH[o.mood]; hd = hd.replace('class="mo" d="' + K.MOUTH.smile + '"', 'class="mo" d="' + (d === 'O' ? 'M12,15C19,15 20,31 12,31C4,31 5,15 12,15Z' : d) + '"'); if (d === 'O' || d.slice(-1) === 'Z') hd = hd.replace('stroke-linejoin="round" fill="none"/>' + (Lk.tache ? '' : ''), 'stroke-linejoin="round" fill="' + P.ink + '"/>'); }
  if (o.back !== true) [-1, 1].forEach(function (i) { var hx = i * fx, x1 = o.sit ? hx + 30 : hx; s += K.limb([[hx, -leg + 4], [o.sit ? hx + 34 : hx + 4, -leg * (o.sit ? 1 : .5)], [x1, -20]], 20, Lk.legs || '#444')[0] + K.g(K.path('M-14,-27L11,-27L12,-13C22,-11 28,-5 28,0L-14,0Z', { f: Lk.boots || '#333', w: 5 }), { x: x1, y: 0 }); });
  s += K.g(pv.body, { x: 0, y: -leg }) + K.g(hd + (o.red ? K.circ(17, 4, 7, { f: '#e2452f', w: 3 }) : ''), { x: 0, y: -leg - B.tor - 39 * B.head, sc: B.head });
  var arms = '', hands = ''; [['b', -B.sh + 7, o.b || [-.12, .9]], ['f', B.sh - 6, o.f || [.12, .9]]].forEach(function (a) { var ay = -leg - B.tor + 21, hx = a[1] + a[2][0] * R, hy = ay + a[2][1] * R, sg = a[0] === 'f' ? 1 : -1; arms += K.limb([[a[1], ay], [(a[1] + hx) / 2 + sg * 12, (ay + hy) / 2 + 4], [hx, hy]], 17, sl)[0]; hands += K.circ(hx, hy, 12, { f: pv.skin, w: 5 }) + (a[0] === 'f' && o.hold ? K.g(o.hold, { x: hx, y: hy }) : ''); });
  return K.g(s + arms + hands, { x: x, y: y, sc: [(sc || 1) * (o.dir || 1), sc || 1] });
}

/* ================= chapter 1 pieces ================= */
function horse(c, m, sd) { return K.path('M-38,-48C-60,-52 -64,-30 -56,-12C-48,-22 -44,-32 -34,-36Z', { f: m, w: 4 }) + K.limb([[-26, -32], [-16, -18], [-24, -4]], 8, K.darker(c, .8))[0] + K.limb([[18, -32], [32, -16], [24, -4]], 8, K.darker(c, .8))[0] + K.limb([[-32, -36], [-44, -18], [-34, -3]], 9, c)[0] + K.limb([[24, -38], [48, -32], [44, -14]], 9, c)[0] + K.path('M-36,-30C-44,-50 -30,-60 -12,-56C2,-53 12,-58 18,-72C22,-86 32,-98 40,-98L44,-106L49,-96C56,-90 64,-78 68,-70C66,-62 58,-60 50,-66C44,-68 40,-66 38,-58C37,-44 34,-34 24,-28C6,-24 -20,-22 -36,-30Z', { f: c, w: 4.5 }) + K.path('M42,-102C26,-104 12,-86 8,-58C14,-56 18,-60 20,-66C24,-80 32,-92 46,-96Z', { f: m, w: 4 }) + K.path('M-22,-59C-10,-54 4,-54 14,-60L10,-38C2,-34 -10,-34 -16,-38Z', { f: sd, w: 4 }) + K.circ(51, -84, 3, { f: P.ink, w: 0 }) + K.path('M46,-94L52,-66M53,-76L62,-64', { w: 3 }); }
function HC(i) { return [[P.paper, P.accent, P.blue], [P.rose, P.violet, P.accent2], [P.accent2, P.wood2, P.accent], [P.white, P.blue, P.violet], ['#9cc7d8', P.ink, P.accent], [P.sand, P.green, P.accent]][i]; }
function rider(k) { var q = KID[k], pv = K.personSVG(q); return K.g(K.g(pv.body, { x: 0, y: 0 }) + K.limb([[20, -42], [34, -24], [44, -30]], 15, q.tc)[0] + K.limb([[8, 4], [26, 14], [14, 36]], 17, q.legs)[0] + K.g(pv.head.replace(K.MOUTH.smile, K.MOUTH.grin).replace('stroke-linejoin="round" fill="none"/>', 'stroke-linejoin="round" fill="' + P.ink + '"/>'), { x: 0, y: -100 }), { x: -6, y: -50, sc: .5 }); }
/* the spring, in its own plane. w = extra turns wound (0 loose to 1.5 tight), out = how far the wheel has turned (radians). Its length never changes. */
function springD(w, out) {
  var N = 3 + w, r0 = 15, R = 92, L0 = Math.PI * 3 * (R + r0), lo = .5, hi = 60, p, pts, k, i; out = out || 0;
  function mk(p) { var a = [], n = 190, len = 0; for (i = 0; i <= n; i++) { var u = N * i / n, m = N - .5, r = u < m ? r0 + p * u : K.lerp(r0 + p * m, R, (u - m) / .5), th = out + TAU * (N - u) + .6; a.push([Math.cos(th) * r, Math.sin(th) * r]); if (i) len += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]); } a.len = len; return a; }
  if (w < .002) pts = mk((R - r0) / 3); else for (k = 0; k < 16; k++) { p = (lo + hi) / 2; pts = mk(p); if (pts.len > L0) hi = p; else lo = p; }
  return 'M' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join('L');
}
var STEEL = '#2f618f';
/* toothed wheel with the spring in it, centred on 0,0 */
function wheelSVG(w, out) { return '<g class="wh" transform="rotate(' + (out || 0) * 180 / Math.PI + ')">' + K.circ(0, 0, 113, { w: 13, dash: '12 11.66', cap: 'butt' }) + K.circ(0, 0, 106, { f: P.paper, w: 6 }) + K.g(K.circ(0, 0, 7, { f: P.accent, w: 4 }), { x: Math.cos(.6) * 94, y: Math.sin(.6) * 94 }) + '</g><path class="sp" d="' + springD(w, out) + '" fill="none" stroke="' + STEEL + '" stroke-width="5.5" stroke-linecap="round"/><g class="ar" transform="rotate(' + (w * 360 + (out || 0) * 180 / Math.PI) + ')">' + K.circ(0, 0, 15, { f: P.metal, w: 5 }) + K.rect(-5, -5, 10, 10, { f: P.ink, w: 0 }) + '</g>'; }
/* the door in the base: 'shut' | 'ajar' | 'clear'. stands on 0,0 */
function doorSVG(m) { return m === 'clear' ? K.rect(-82, -152, 164, 148, { f: P.wood2, pr: 1, r: 4 }) + K.rect(-70, -142, 140, 126, { f: '#3a2b3f', w: 5 }) : K.rect(-50, -132, 100, 130, { f: m === 'ajar' ? '#241c30' : P.wood2, w: 5 }) + (m === 'ajar' ? K.pool(4, -66, 16, P.hi, .8) + K.path('M-50,-132L-84,-144L-84,8L-50,-2Z', { f: P.accent2 }) : K.rect(-42, -124, 84, 116, { f: P.accent2, pr: 1 }) + K.path('M-42,-96L42,-96M-42,-36L42,-36', { w: 4 }) + K.circ(28, -66, 7, { f: P.ink, w: 0 }) + K.circ(0, -66, 12, { w: 5 })); }
/* the carousel. Ground at y; base 170, pillar 215, roof 110. Returns an object that turns. */
function carousel(s, x, y, sc, o) {
  o = o || {}; var B = 170, T = -B - 218, i, str = '', sk = '', rf = '', n = 8;
  for (i = 0; i < n; i++) sk += K.path('M' + (-168 + i * 42) + ',' + -B + 'L' + (-126 + i * 42) + ',' + -B + 'L' + (-118 + i * 39.300) + ',0L' + (-157 + i * 39.300) + ',0Z', { f: i % 2 ? P.paper : P.accent, w: 3 });
  for (i = 0; i < 6; i++) { rf += '<path d="M0,' + (T - 108) + 'L' + (-196 + i * 65.33) + ',' + T + 'L' + (-196 + (i + 1) * 65.33) + ',' + T + 'Z" fill="' + (i % 2 ? P.paper : P.accent) + '"/>'; }
  for (i = 0; i < 8; i++) rf += K.path('M' + (-196 + i * 49) + ',' + (T - 2) + 'l49,0l0,16a24.5,20 0 0,1 -49,0Z', { f: i % 2 ? P.accent2 : P.blue, w: 4 }) + K.circ(-171.5 + i * 49, T + 15, 6, { f: P.hi, w: 3, cls: 'blk b' + i % 4 });
  var g = s.add(K.g(K.ell(0, 2, 184, 13, { f: P.ink, w: 0, o: .3 }) + sk + K.shadeR(60, -B, 104, B, 1) + '<g class="dr"></g><g class="in"></g>' + K.ell(0, -B - 6, 184, 15, { f: P.wood, w: 5 }) + K.rect(-184, -B - 6, 368, 13, { f: P.wood2, r: 5 }) + '<g class="bk"></g>' + K.rect(-26, T, 52, 212, { f: P.paper, pr: 1 }) + [0, 1, 2, 3].map(function (j) { return K.path('M0,' + (T + 24 + j * 52) + 'l15,22l-15,22l-15,-22z', { f: j % 2 ? P.blue : P.accent2, w: 4 }); }).join('') + '<g class="ft"></g>' + rf + K.shade('M0,' + (T - 108) + 'L60,' + T + 'L196,' + T + 'Z', 1) + K.path('M0,' + (T - 108) + 'L-196,' + T + 'M0,' + (T - 108) + 'L196,' + T, {}) + K.path('M0,' + (T - 108) + 'l0,-24l26,9l-26,9', { f: P.accent2, w: 4 }), { x: x, y: y, sc: sc })), C = { node: g, a: .35, v: 0, tv: 0, w: 0, door: null }, H = [], bk = g.q('.bk'), ft = g.q('.ft'), NS = 'http://www.w3.org/2000/svg';
  for (i = 0; i < 6; i++) { var e = document.createElementNS(NS, 'g'), c = HC(i); e.innerHTML = K.line(0, 2, 0, -222, { w: 11 }) + K.line(0, 2, 0, -222, { w: 4, s: P.hi }) + '<g class="hh">' + horse(c[0], c[1], c[2]) + '<g class="rd"></g></g>'; bk.appendChild(e); H.push(e); }
  C.place = function () { H.forEach(function (e, i) { var t = C.a + i * TAU / 6, d = Math.cos(t), z = (.72 + .12 * d), sx = (d < 0 ? -1 : 1) * Math.max(.34, Math.abs(d)) * z, p = d > 0 ? ft : bk; e.setAttribute('transform', 'translate(' + (Math.sin(t) * 142).toFixed(1) + ',' + (-B - 8 + d * 9).toFixed(1) + ') scale(' + sx.toFixed(3) + ',' + z.toFixed(3) + ')'); e.querySelector('.hh').setAttribute('transform', 'translate(0,' + (-30 + Math.sin(t * 2 + i) * 9).toFixed(1) + ')'); if (e.parentNode !== p) p.appendChild(e); }); };
  C.kids = function (l) { H.forEach(function (e, i) { e.querySelector('.rd').innerHTML = l[i] == null ? '' : rider(l[i]); }); };
  C.setDoor = function (m) { C.door = { el: g.q('.dr') }; g.q('.dr').innerHTML = doorSVG(m); if (m === 'clear') { g.q('.in').innerHTML = K.rect(-5, -B, 10, 78, { f: P.metal, w: 4 }) + K.rect(-22, -142, 15, 12, { f: P.metal2, w: 4 }) + K.rect(7, -142, 15, 12, { f: P.metal2, w: 4 }) + '<g class="sw" transform="translate(0,-66) scale(.42)"></g>'; C.spring(); } C.door.shake = function () { var q = g.q('.dr'); s.tween(260, function (k) { q.setAttribute('transform', 'translate(' + (Math.sin(k * 25) * 4 * (1 - k)).toFixed(1) + ',0)'); }, 'lin'); }; };
  C.spring = function () { var q = g.q('.sw'); if (q) { q.innerHTML = wheelSVG(C.w, (1.5 - C.w) * TAU).replace('stroke-width="5.5"', 'stroke-width="7"'); } };
  C.stop = function (ms) { var v = C.v; C.free = true; s.tween(ms || 900, function (k) { C.v = v * (1 - k); }, 'lin').then(function () { C.v = 0; }); };
  C.go = function (v) { s.tween(600, function (k) { C.v = v * k; }); };
  /* clockwork run: the spring loosens as the ride turns, then the ride stops. 9 turns of the ride for 1.5 turns of the wheel */
  C.run = function () { s.go_ = s.tick(function (t, dt) { var left = C.w / 1.5; C.v = left <= 0 ? 0 : Math.min(1.6, C.v + dt * 1.5, .12 + left * 9); C.w = Math.max(0, C.w - C.v * dt / TAU / 6); C.spring(); if (!C.w) { C.v = 0; s.go_(); } }); };
  C.setDoor(o.door || 'shut'); if (o.kids) C.kids(o.kids); C.place(); s.tick(function (t, dt) { if (C.v) { C.a += C.v * dt; C.place(); } else if (C.la !== C.a) { C.la = C.a; C.place(); } }); return C;
}
function gate(x, y) { return K.rect(x - 116, y - 396, 18, 396, { f: P.wood, pr: 1 }) + K.rect(x + 92, y - 396, 18, 396, { f: P.wood, pr: 1 }) + K.rect(x - 116, y - 404, 226, 118, { f: P.hi, pr: 1, r: 5 }) + K.text('FRESH', x - 3, y - 366, { size: 33, font: 'sign' }) + K.text('ENERGY', x - 3, y - 331, { size: 33, font: 'sign', f: '#c5341f' }) + K.text('£100 A BOX', x - 3, y - 298, { size: 28 }); }
function box(x, y, sc, open) { return K.g((open ? K.path('M-50,-60L50,-60L40,-84L-40,-84Z', { f: '#3a2b2a' }) + K.path('M-50,-60L-84,-88L-66,-102L-38,-82ZM50,-60L86,-82L72,-100L40,-82Z', { f: '#d9a765', w: 5 }) + K.path('M-50,-60L50,-60L50,0L-50,0Z', { f: '#d9a765', pr: 1 }) + K.path('M8,-60L-4,-40L10,-28L2,-12', { w: 5 }) : K.rect(-50, -96, 100, 96, { f: '#d9a765', pr: 1, r: 2 }) + K.rect(-11, -96, 22, 96, { f: P.paper, w: 4 }) + K.shadeR(20, -94, 30, 94, 2)) + K.g(K.path('M-24,-20L-24,20L24,20L24,-20Z', { f: P.accent, w: 4 }) + K.path('M5,-16L-9,3L1,3L-4,17L11,-3L1,-3Z', { f: P.hi, w: 3 }), { x: open ? -22 : 0, y: open ? -28 : -46 }), { x: x, y: y, sc: sc }); }
function wallet(open) { return open ? K.path('M-40,-14L0,-4L40,-14L40,24L0,34L-40,24Z', { f: '#7a4526' }) + K.path('M-34,-14L-30,-44L-4,-38L-4,-6ZM4,-6L8,-40L34,-46L36,-14Z', { f: '#9ecf9a', w: 4 }) + K.path('M0,-4L0,34', { w: 4 }) + K.circ(-18, -26, 6, { w: 3 }) + K.circ(22, -28, 6, { w: 3 }) : K.rect(-34, -22, 68, 44, { f: '#7a4526', r: 8 }) + K.path('M-28,-22L-24,-32L26,-32L30,-22', { f: '#9ecf9a', w: 4 }) + K.rect(14, -8, 24, 16, { f: P.accent2, w: 4, r: 4 }); }
/* the room under the ride, cut open */
function under(s) {
  var k, st = L.sky('dusk', { sun: false }) + K.hills(470, 60, 2, '#31497a') + K.tent(40, 590, 240, 250) + K.grass(590, 180) + K.rect(178, 84, 924, 510, { f: '#7c4a3c', w: 0 });
  for (k = 0; k < 15; k++) st += K.line(190 + k * 62, 90, 190 + k * 62, 590, { w: 3, o: .35 });
  st += K.shadeR(178, 84, 924, 60, 2) + K.rect(178, 590, 924, 26, { f: P.wood2 }) + K.rect(160, 84, 24, 532, { f: P.accent, pr: 1 }) + K.rect(1096, 84, 24, 532, { f: P.accent, pr: 1 }) + K.rect(790, -60, 70, 140, { f: P.paper, pr: 1 }) + K.path('M825,-30l20,28l-20,28l-20,-28z', { f: P.blue, w: 4 });
  [[300, 0], [470, 1], [645, 2], [985, 4]].forEach(function (q) { var c = HC(q[1]); st += K.line(q[0], -60, q[0], 80, { w: 13 }) + K.line(q[0], -60, q[0], 80, { w: 5, s: P.hi }) + K.g(horse(c[0], c[1], c[2]), { x: q[0], y: 66, sc: 1.15 }); });
  s.bg('under', st + K.rect(140, 74, 1000, 24, { f: P.wood, pr: 1, r: 4 }));
}
function mech(s) {
  var X = 825, Y = 410, CX = 565, CY = 480, g = s.add(
    /* chain from the handle's small wheel to the spring's middle, behind the big wheel */
    '<g class="chn">' + K.path('M' + (CX - 2) + ',' + (CY - 13) + 'L' + (X - 4) + ',' + (Y - 26) + 'M' + (CX + 2) + ',' + (CY + 13) + 'L' + (X + 4) + ',' + (Y + 26), { w: 9, s: P.ink }) + '<path class="ch1" d="M' + (CX - 2) + ',' + (CY - 13) + 'L' + (X - 4) + ',' + (Y - 26) + '" stroke="' + P.metal + '" stroke-width="4" stroke-dasharray="7 6" fill="none"/><path class="ch2" d="M' + (X + 4) + ',' + (Y + 26) + 'L' + (CX + 2) + ',' + (CY + 13) + '" stroke="' + P.metal + '" stroke-width="4" stroke-dasharray="7 6" fill="none"/></g>' +
    K.rect(762, 98, 20, 88, { f: P.wood, pr: 1 }) + K.rect(868, 98, 20, 88, { f: P.wood, pr: 1 }) + K.ell(X, 150, 43, 9, { f: P.metal2, w: 4 }) +
    K.rect(X - 14, 98, 28, 166, { f: P.metal, w: 5 }) + '<path class="ax" d="M' + (X - 8) + ',102L' + (X - 8) + ',262" stroke="' + P.ink + '" stroke-width="5" stroke-dasharray="14 12" opacity=".4"/>' + K.shadeR(X + 3, 98, 10, 166, 2) +
    ring(X) + K.path('M' + (X - 18) + ',258L' + (X + 18) + ',258L' + (X + 32) + ',294L' + (X - 32) + ',294Z', { f: P.metal2, w: 5 }) + K.path('M' + (X - 8) + ',260l-6,32M' + (X + 8) + ',260l6,32', { w: 4 }) +
    '<g class="whl" transform="translate(' + X + ',' + Y + ')"></g>' +
    '<g class="brk">' + K.rect(840, 200, 20, 36, { f: P.accent, w: 5 }) + K.path('M858,218L906,218L968,168', { w: 19 }) + K.path('M858,218L906,218L968,168', { w: 10, s: P.accent2 }) + K.circ(972, 164, 15, { f: P.accent }) + K.circ(906, 218, 8, { f: P.metal, w: 4 }) + '</g>' +
    '<g class="crk"></g>' + K.path('M762,166L730,166C700,166 712,112 690,112L290,112C268,112 268,440 306,440', { w: 5, s: P.hi }) + K.rect(752, 158, 32, 16, { f: P.hi, w: 4, r: 3 })), M = { w: 0 };
  function ring(X) { return [[X - 43, 29], [X + 14, 29]].map(function (q) { return K.rect(q[0], 150, q[1], 36, { f: P.metal2, w: 5 }) + K.rect(q[0], 150, q[1], 36, { f: 'url(#diag)', w: 0 }); }).join(''); }
  M.wind = function (w) { M.w = w; g.q('.whl').innerHTML = wheelSVG(w, 0); var a = w * 2 * 360 + 1.9 * 180 / Math.PI; g.q('.crk').innerHTML = K.g(K.circ(0, 0, 13, { f: P.metal, w: 5 }) + K.g(K.rect(-7, -7, 52, 14, { f: P.metal, w: 5, r: 7 }) + K.circ(36, 0, 15, { f: P.accent }), { rot: a }) + K.circ(0, 0, 5, { f: P.ink, w: 0 }), { x: CX, y: CY }); var d = -w * 2 * TAU * 13; g.q('.ch1').setAttribute('stroke-dashoffset', d.toFixed(1)); g.q('.ch2').setAttribute('stroke-dashoffset', d.toFixed(1)); };
  M.tight = function () { }; M.wind(0); return M;
}
/* digital thermometer, centred */
function screen(x, y, t) { return K.g(K.rect(-76, -33, 152, 66, { f: P.metal, pr: 1, r: 8 }) + K.rect(-65, -23, 130, 46, { f: P.ink, w: 0, r: 4 }) + K.text(t, 0, 12, { size: 33, f: P.hi }), { x: x, y: y }); }
function glove() { return K.path('M58,22C40,36 10,36 -4,32L-58,34C-72,34 -72,18 -60,17C-76,16 -76,0 -62,-1C-76,-4 -74,-18 -60,-17C-68,-24 -60,-35 -48,-31L2,-26C6,-44 24,-50 30,-40C34,-32 28,-24 32,-18L62,-12Z', { f: P.orange, w: 5 }) + K.path('M-60,17L-20,16M-62,-1L-20,-1M-60,-17L-20,-16', { w: 4 }) + K.path('M50,-16L48,26', { w: 6, s: P.paper }); }
function HOT() { return K.g(warm(0, 0), { x: 734, y: 130, sc: .9 }) + K.g(warm(0, 0), { x: 896, y: 184, sc: .72 }); }
function warm(x, y) { return K.g([-16, 0, 16].map(function (d) { return K.path('M' + d + ',18c-9,-9 9,-14 0,-24s9,-14 0,-22', { s: P.orange, w: 6 }); }).join(''), { x: x, y: y }); }
function thought(s, svg, x, y, r) { var n = s.add(K.g(K.circ(0, 0, r, { f: P.white, w: 5, dash: '13 11' }) + K.circ(-r * .82, r * .92, 13, { f: P.white, w: 4, dash: '7 6' }) + K.circ(-r * 1.02, r * 1.18, 7, { f: P.white, w: 4 }) + svg, { x: x, y: y }), 'fx'); n.pop(); return n; }
function bundle(ghost) { var o = ghost ? { f: P.white, w: 4, dash: '8 7' } : { f: P.accent2, w: 5 }; return K.path('M-3,-14C-10,-36 -32,-34 -24,-20C-20,-14 -10,-12 -3,-12C4,-12 18,-14 22,-22C30,-36 8,-36 -3,-14Z', o) + K.path('M-30,8C-32,32 32,32 30,8C28,-12 12,-15 0,-15C-12,-15 -28,-12 -30,8Z', o) + (ghost ? '' : K.shade('M8,-14C20,-14 28,-8 30,8C31,26 10,27 2,26C16,18 16,0 8,-14Z', 1) + K.text('?', 0, 18, { size: 30 })); }
function arc(s, n, x, y, ms) { var a = n.x, b = n.y; return s.tween(ms || 420, function (k) { n.set({ x: K.lerp(a, x, k), y: K.lerp(b, y, k) - Math.sin(k * Math.PI) * 60 }); }, 'io'); }
function BRAKE(s, x, y) { var h = s.add(K.path('M0,0L-22,-130', { w: 18 }) + K.path('M0,0L-22,-130', { w: 9, s: P.accent2 }) + K.circ(-22, -134, 15, { f: P.accent })), b = s.add(K.g(K.path('M-34,0L-22,-36L22,-36L34,0Z', { f: P.metal2, pr: 1 }) + K.circ(0, -20, 7, { f: P.ink, w: 0 }), { x: x, y: y })); h.set({ x: x, y: y - 18, rot: 24 }); return { off: function () { h.to({ rot: -2 }, 260, 'back'); } }; }
/* pictures for the chips and cards, each in a 100 x 100 box */
function ICONS() { var hd = K.personSVG(K.CAST.Tamsin).head; return [
  K.g(hd, { x: -12, y: -4, sc: .72 }) + K.g(potato(), { x: 24, y: 30, sc: .66 }),
  K.g(wheelSVG(1.5, 0).replace('stroke-width="5.5"', 'stroke-width="6.5"'), { sc: .39 }),
  K.line(-4, -48, -4, 48, { w: 9 }) + K.line(-4, -48, -4, 48, { w: 3, s: P.hi }) + K.g(horse(P.paper, P.accent, P.blue), { x: -4, y: 42, sc: .72 }),
  K.rect(-9, -46, 18, 92, { f: P.metal, w: 5 }) + K.rect(-32, -14, 22, 28, { f: P.metal2, w: 5 }) + K.rect(10, -14, 22, 28, { f: P.metal2, w: 5 }) + K.g(warm(0, 0), { x: -34, y: -26, sc: .55 }) + K.g(warm(0, 0), { x: 34, y: -26, sc: .55 }),
  K.g(bundle(1), { sc: 1.1 }) + K.path('M-38,-36l-8,-8M38,-36l8,-8M-40,32l-8,8M40,32l8,8', { w: 5 }),
  K.path('M-46,-12L-8,-12L-8,-30L40,0L-8,30L-8,12L-46,12Z', { f: P.accent2 }) ]; }
function chain4() {
  var ic = ICONS(), t = [['Tamsin', 'chemical'], ['spring', 'elastic'], ['ride', 'kinetic'], ['ring, air', 'thermal']], w = ['she turns\nthe handle', 'the spring\npushes', 'parts\nrub'], s = '';
  t.forEach(function (q, i) { var x = 360 + i * 186.7; s += K.rect(x - 68, 162, 136, 134, { f: P.white, pr: 1, r: 6 }) + K.rect(x - 68, 162, 136, 10, { f: [P.green, P.violet, P.blue, P.accent][i], w: 4 }) + K.g(ic[i], { x: x, y: 206, sc: .62 }) + K.text(q[0], x, 259, { size: 25, weight: 700 }) + K.text(q[1], x, 285, { size: 27 }); if (i < 3) s += K.path('M' + (x + 30) + ',160L' + (x + 30) + ',148L' + (x + 156) + ',148', { w: 8 }) + K.path('M' + (x + 144) + ',144L' + (x + 168) + ',144L' + (x + 156) + ',163Z', { f: P.ink, w: 3 }) + K.text(w[i], x + 93, 102, { size: 26, lh: 29 }); }); return s;
}
function photo(x, y, n) {
  var h = [0, 1, 2].map(function (i) { var c = HC(i); return K.line(36 + i * 84, 10, 36 + i * 84, 62, { w: 6 }) + K.g(horse(c[0], c[1], c[2]), { x: 36 + i * 84, y: 58, sc: .42 }); }).join('');
  return K.g(K.rect(0, 0, 262, 240, { f: P.white, pr: 1, r: 3 }) + K.rect(10, 10, 242, 162, { f: '#7c4a3c', w: 4 }) + K.rect(12, 12, 238, 46, { f: '#9aa6c8', w: 0 }) + h + K.rect(10, 60, 242, 9, { f: P.wood, w: 4 }) + K.rect(70, 69, 12, 24, { f: P.metal, w: 4 }) + K.rect(54, 74, 15, 12, { f: P.metal2, w: 4 }) + K.rect(83, 74, 15, 12, { f: P.metal2, w: 4 }) + K.path('M98,80L122,80L140,98', { w: 4, s: P.hi }) + K.g(wheelSVG(0, 0).replace('stroke-width="5.5"', 'stroke-width="8"'), { x: 76, y: 130, sc: .33 }) + K.g(screen(0, 0, n === 1 ? '14.0 °C' : '16.0 °C'), { x: 184, y: 122, sc: .84 }) + K.text('PHOTO ' + n, 131, 200, { size: 26 }) + K.text(n === 1 ? 'before winding' : 'after the ride stopped', 131, 228, { size: 24, weight: 700 }), { x: x, y: y });
}
function closeup(s, night) {
  var st = L.sky(night ? 'night' : 'dusk', { sun: false, moon: false }), i; for (i = -1; i < 9; i++) st += K.rect(i * 156 - 30, 84, 156, 520, { f: i % 2 ? '#b8453b' : '#e5cfa0', w: 4 });
  st += K.shadeR(-40, 84, 1360, 50, 2) + [70, 250, 430, 610, 1000, 1180].map(function (x, i) { var c = HC(i); return K.line(x, -60, x, 80, { w: 13 }) + K.line(x, -60, x, 80, { w: 5, s: P.hi }) + K.g(horse(c[0], c[1], c[2]), { x: x, y: 62, sc: 1.1 }); }).join('') + K.rect(-40, 72, 1360, 24, { f: P.wood, pr: 1 });
  for (i = 0; i < 16; i++) st += K.circ(20 + i * 84, 84, 7, { f: P.hi, w: 3, cls: 'blk b' + i % 4 });
  st += K.rect(786, 224, 204, 380, { f: P.wood2, pr: 1 }) + K.rect(800, 238, 176, 366, { f: P.accent2, pr: 1 }) + K.path('M800,420L976,420', { w: 5 }) + K.circ(952, 470, 9, { f: P.ink, w: 0 });
  s.bg('closeup', st + K.grass(600, 170, { f: night ? '#2f5a50' : '#4a7d62' }));
}
function poster(x, y) { return K.g(K.rect(-82, -110, 164, 220, { f: P.paper, pr: 1 }) + K.rect(-70, -98, 140, 128, { f: P.blue, w: 4 }) + K.g(horse(P.white, P.accent, P.accent2), { x: -4, y: 14, sc: 1.05 }) + K.text('NIGHT', 0, 62, { size: 27, font: 'sign', cls: 'deco' }) + K.text('FAIR', 0, 92, { size: 27, font: 'sign', f: '#c5341f', cls: 'deco' }), { x: x, y: y, rot: -2 }); }
function phone() { return K.rect(-54, -100, 108, 196, { f: '#4a4f66', pr: 1, r: 12 }) + K.rect(-44, -82, 88, 140, { f: '#0d0d16', w: 4 }) + K.g(K.rect(-28, -15, 52, 30, { s: P.paper, w: 5, r: 4 }) + K.rect(25, -7, 8, 14, { f: P.paper, w: 0 }) + K.path('M-20,-7L-20,7', { s: P.accent, w: 6 }), { x: 0, y: -14 }) + K.circ(0, 76, 10, { w: 4, s: P.paper }) + K.path('M44,-82L20,-50L30,-34', { s: P.metal2, w: 3 }); }
function SOCKET() { return K.rect(-58, -52, 116, 104, { f: P.paper, w: 5, r: 8 }) + K.rect(-6, -36, 12, 26, { f: P.ink, w: 0 }) + K.rect(-36, 4, 24, 11, { f: P.ink, w: 0 }) + K.rect(12, 4, 24, 11, { f: P.ink, w: 0 }); }
function potato() { return K.path('M-38,4C-40,-20 -14,-28 6,-26C32,-24 42,-6 36,10C28,26 -32,28 -38,4Z', { f: '#b9783f', w: 5 }) + K.path('M-20,-8L-6,-22L4,-10L16,-22L24,-6L8,6L-8,6Z', { f: P.paper, w: 4 }) + K.rect(-6, -18, 15, 11, { f: P.hi, w: 3 }) + K.path('M-16,-34c-6,-8 6,-12 0,-20M14,-34c-6,-8 6,-12 0,-20', { s: P.paper, w: 5 }); }

/* ================= chapter 2 pieces ================= */
var TEA = { h: 'adult', skin: 1, hair: 'bun', hc: '#7a3f24', top: 'apron', tc: '#7d5aa0', ac: '#fbecc9', legs: '#3b3550', boots: '#3a2420', voice: 1.1 };
var COLD = [{ h: 'adult', skin: 1, hair: 'short', hc: '#5a3820', top: 'coat', tc: '#3a6f8f', legs: '#33334a', boots: '#2b1d1a', hat: 'beanie', hatc: '#e2452f', scarf: '#f5b22e' }, { h: 'adult', skin: 0, hair: 'bob', hc: '#3a2418', top: 'coat', tc: '#8a4a6a', legs: '#33334a', boots: '#3a2420', hat: 'bobble', hatc: '#3a9a72', scarf: '#fbecc9' }, { h: 'teen', skin: 0, hair: 'long', hc: '#a9522a', top: 'anorak', tc: '#3a9a72', legs: '#3b3550', boots: '#3a2420', hat: 'beanie', hatc: '#7d5aa0' }, { h: 'adult', skin: 1, hair: 'grey', hc: '#d8d2c8', top: 'coat', tc: '#5b5f6a', legs: '#33334a', boots: '#2b1d1a', hat: 'flatcap', hatc: '#8a5a48', scarf: '#e2452f' }];
/* machines, each in a 100 x 100 box centred on 0,0 */
function KETTLE() { return K.path('M-20,-34C-58,-52 -64,20 -34,26', { w: 20 }) + K.path('M-20,-34C-58,-52 -64,20 -34,26', { w: 10, s: '#4a4f66' }) + K.path('M28,2L56,-26L46,-32L24,-16Z', { f: P.metal, w: 5 }) + K.path('M-34,40L-28,-20C-26,-36 26,-36 28,-20L34,40Z', { f: P.metal, pr: 1 }) + K.shade('M10,-32C22,-32 28,-28 28,-20L34,40L8,40C14,10 14,-10 10,-32Z', 2) + K.path('M-22,-30C-18,-44 18,-44 22,-30Z', { f: '#4a4f66' }) + K.circ(0, -44, 6, { f: P.accent, w: 4 }) + K.rect(-40, 38, 80, 11, { f: '#4a4f66', r: 4 }); }
function POPCORN() { var r = K.rnd(4), s = '', i; for (i = 0; i < 22; i++) s += K.circ(-26 + r() * 52, 16 - r() * 18, 5.5, { f: i % 3 ? P.white : P.hi, w: 2.5 }); return K.path('M-42,-38L42,-38L34,-50L-34,-50Z', { f: P.accent, pr: 1 }) + K.rect(-38, -38, 76, 64, { f: P.glass, w: 5 }) + K.path('M0,-38L0,-26M-16,-26L16,-26L12,-10L-12,-10Z', { f: P.metal, w: 4 }) + s + K.rect(-38, -38, 76, 64, { w: 5 }) + K.rect(-42, 24, 84, 25, { f: P.accent, pr: 1 }) + K.path('M-30,-32L-30,-6', { s: '#fff', w: 4 }); }
function HEATER(on) { return K.rect(-44, -34, 88, 68, { f: P.metal, pr: 1, r: 8 }) + K.rect(-34, -25, 68, 50, { f: '#33263a', w: 4 }) + [-13, 0, 13].map(function (y) { return K.path('M-28,' + y + 'q7,-7 14,0t14,0t14,0t14,0', { s: on ? P.orange : P.metal2, w: 6 }); }).join('') + K.path('M-28,34L-34,46M28,34L34,46', { w: 9 }); }
function SCREENPIC(on) { return K.path('M-26,24L-32,48M26,24L32,48', { w: 8 }) + K.rect(-50, -40, 100, 66, { f: P.ink, pr: 0, r: 4 }) + K.rect(-43, -33, 86, 52, { f: on ? P.blue : '#2b2f48', w: 0 }) + (on ? K.circ(18, -14, 11, { f: P.hi, w: 0 }) + K.path('M-43,19L-20,-6L-2,10L12,0L43,19Z', { f: P.paper, w: 0 }) : ''); }
function LIGHTS(on) { return [-32, 0, 32].map(function (x, i) { var y = i === 1 ? -8 : 0; return K.line(x, 46, x, y - 6, { w: 7 }) + K.path('M' + (x - 11) + ',' + (y - 10) + 'L' + (x - 8) + ',' + (y - 32) + 'L' + (x + 8) + ',' + (y - 32) + 'L' + (x + 11) + ',' + (y - 10) + 'Z', { f: on ? P.hi : P.metal2, w: 4 }) + K.path('M' + (x - 14) + ',' + (y - 32) + 'L' + x + ',' + (y - 44) + 'L' + (x + 14) + ',' + (y - 32) + 'Z', { f: P.green, w: 4 }); }).join('') + K.line(-46, 47, 46, 47, { w: 6 }); }
function CARDS() { return [{ nm: 'Kettle', name: 'kettle', p: '3 kW', kw: 3, t: 12, pic: KETTLE }, { nm: 'Big screen', name: 'big\nscreen', p: '500 W', kw: .5, t: 2, pic: SCREENPIC }, { nm: 'Path lights', name: 'path\nlights', p: '200 W', kw: .2, t: 6, pic: LIGHTS }, { nm: 'Popcorn maker', name: 'popcorn\nmaker', p: '1.5 kW', kw: 1.5, t: 2, pic: POPCORN }, { nm: 'Heater in the ticket booth', name: 'heater in\nthe booth', p: '2 kW', kw: 2, t: 5, pic: HEATER }]; }
function MUG(st) { return K.path('M16,-14C36,-18 36,14 14,12', { w: 9 }) + K.path('M-20,-22L20,-22L17,22L-17,22Z', { f: P.accent, pr: 1 }) + K.ell(0, -22, 20, 5, { f: '#8a5a38', w: 4 }) + (st ? K.path('M-6,-32c-8,-10 8,-14 0,-26M8,-32c-8,-10 8,-14 0,-26', { s: P.paper, w: 5 }) : ''); }
function STEAM(x, y) { return [0, 1, 2].map(function (i) { return K.g(K.path('M0,0C-16,-18 14,-30 0,-50C-12,-64 10,-74 2,-88', { s: P.paper, w: 9, cls: 'steam' }), { x: x + i * 20 - 20, y: y }); }).join(''); }
function COIN(sc) { return K.g(K.circ(0, 0, 19, { f: P.metal, pr: 1 }) + K.circ(0, 0, 14, { w: 2.5 }) + K.text('10', 0, 7, { size: 19, cls: 'deco' }), { sc: sc || 1 }); }
function moneyJar(v) { var d = 'M-30,-58L-30,-50Q-40,-44 -40,-34L-40,30Q-40,40 -30,40L30,40Q40,40 40,30L40,-34Q40,-44 30,-50L30,-58Z'; return K.path(d, { f: P.glass, w: 0, o: .9 }) + (v === 5 ? K.g(K.rect(-32, -17, 64, 34, { f: '#8cc7b4', w: 4, r: 3 }) + K.text('£5', 0, 11, { size: 33 }), { x: 0, y: 8, rot: -14 }) : K.g(COIN(.9), { x: -4, y: 21, rot: -8 })) + K.path(d, { w: 5 }) + K.rect(-36, -68, 72, 13, { f: P.accent, w: 4, r: 3 }) + K.path('M-29,-32L-29,-8', { s: '#fff', w: 5 }); }
function LAPTOP() { return K.path('M-34,0L30,0L36,10L-40,10Z', { f: P.metal2, w: 5 }) + K.path('M-36,0L-52,-48L10,-48L26,0Z', { f: '#4a4f66', w: 5 }) + K.circ(-13, -24, 6, { f: P.hi, w: 3 }); }
function BANNED(x, y) { return K.g(K.rect(-98, -30, 196, 60, { f: P.white, s: '#c5341f', w: 8, r: 6 }) + K.text('BANNED', 0, 14, { size: 37, font: 'sign', f: '#c5341f' }), { x: x, y: y, rot: -9 }); }
function FROST() { var r = K.rnd(12), s = '', i; for (i = 0; i < 90; i++) { var x = r() * 1290, y = 564 + r() * 150, z = 2 + r() * 3; s += 'M' + (x - z * 2).toFixed(1) + ',' + y.toFixed(1) + 'l' + (z * 4).toFixed(1) + ',0M' + x.toFixed(1) + ',' + (y - z * 2).toFixed(1) + 'l0,' + (z * 4).toFixed(1); } var d = ''; for (i = 0; i < 94; i++) d += 'M' + i * 14 + ',556l5,-' + (8 + r() * 8).toFixed(0); return K.path(s, { s: '#cfe4ee', w: 2.5, o: .75 }) + K.path(d, { s: '#cfe4ee', w: 4, o: .85 }); }
function bale(x, y, sc) { return K.g(K.rect(-74, -62, 148, 62, { f: P.sand, pr: 1, r: 6 }) + K.shadeR(18, -60, 54, 58, 1) + K.path('M-34,-62L-34,0M34,-62L34,0', { s: P.rust, w: 7 }) + K.path('M-62,-44l16,4M-18,-46l20,6M-10,-20l18,-4M48,-40l16,6M-60,-18l14,-5M46,-14l18,-4', { w: 3, o: .55 }), { x: x, y: y, sc: sc || 1 }); }
/* a child seen from behind, sitting: for the film crowd */
function backKid(k, x, y, sc) { var q = KID[k % 8], c = q.hatc || q.hc; return K.g(K.path('M-44,0C-46,-50 -32,-66 0,-66C32,-66 46,-50 44,0Z', { f: q.tc, pr: 1 }) + K.circ(0, -92, 37, { f: q.hc }) + (q.hat ? (q.hat === 'bobble' ? K.circ(0, -138, 13, { f: P.paper }) : '') + K.path('M-40,-92C-42,-142 42,-142 40,-92Z', { f: c }) + K.rect(-43, -98, 86, 17, { f: K.darker(c, .8), r: 7 }) : K.circ(-32, -118, 19, { f: q.hc }) + K.circ(32, -118, 19, { f: q.hc })), { x: x, y: y, sc: sc }); }
/* the LED screen. what: 0 dark, 1 film, 2 the end */
function film(w, h, what) { var x = -w / 2, y = -h / 2; return K.rect(x, y, w, h, { f: what ? '#274a86' : '#20243c', w: 0 }) + (!what ? K.path('M' + (x + 20) + ',' + (y + h * .5) + 'l' + h * .35 + ',' + -h * .36 + 'M' + (x + 24) + ',' + (y + h * .74) + 'l' + h * .62 + ',' + -h * .62, { s: '#3c4264', w: 9 }) : what === 2 ? K.text('THE END', 0, 16, { size: 42, font: 'sign', f: P.hi }) + K.path('M-90,40L90,40M-90,-44L90,-44', { s: P.paper, w: 5 }) : K.circ(w * .28, -h * .2, h * .17, { f: P.hi, w: 0 }) + K.path('M' + x + ',' + h * .5 + 'L' + x + ',' + h * .24 + 'C' + w * -.2 + ',' + h * .02 + ' ' + w * .1 + ',' + h * .42 + ' ' + w / 2 + ',' + h * .2 + 'L' + w / 2 + ',' + h / 2 + 'Z', { f: P.paper, w: 0 }) + '<g class="star">' + K.g(K.catSVG({}), { sc: h / 320 }) + '</g>'); }
function filmScreen(s, x, y, w, h, ground, what) { if (what == null) what = 1; var n = s.add(K.path('M' + (x - w * .36) + ',' + (y + h / 2) + 'L' + (x - w * .42) + ',' + ground + 'M' + (x + w * .36) + ',' + (y + h / 2) + 'L' + (x + w * .42) + ',' + ground, { w: 15 }) + K.rect(x - w / 2 - 11, y - h / 2 - 11, w + 22, h + 22, { f: '#3a3f5c', pr: 1, r: 6 }) + '<clipPath id="flm"><rect x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#flm)"><g class="pic" transform="translate(' + x + ',' + y + ')">' + film(w, h, what) + '</g></g>' + K.rect(x - w / 2, y - h / 2, w, h, { w: 5 })); if (what === 1) { var q = n.q('.star'), mv = function (t) { var k = (t * .11 + .3) % 1; q.setAttribute('transform', 'translate(' + (w * (k * 1.3 - .65)).toFixed(1) + ',' + (h * .36 - Math.abs(Math.sin(t * 5)) * 9).toFixed(1) + ')'); }; mv(0); if (!s.RM) s.tick(mv); } return n; }
/* the frosty ground: stall, queue, bales, screen, generator */
function frost(s, o) {
  s.bg('frost', L.fair({ time: 'night', t1: 1200, t2: 90, wheel: false, moon: false }) + FROST()); filmScreen(s, 850, 196, 268, 176, 560, o.film);
  /* tea stall */
  s.add(K.rect(286, 250, 170, 320, { f: P.wood2, pr: 1 }) + K.rect(298, 290, 146, 140, { f: o.on ? '#f2c46a' : '#5f3a22', w: 4 }) + figure(Object.assign({}, TEA), 352, 596, .8, { mood: o.clap ? 'grin' : 'smile', f: [.6, .1] }) + K.rect(278, 430, 186, 18, { f: P.wood, pr: 1 }) + K.rect(286, 448, 170, 122, { f: P.accent, pr: 1 }) + K.text('TEA', 371, 522, { size: 40, font: 'sign', f: P.hi, cls: 'deco' }) + K.g(MUG(1), { x: 420, y: 410, sc: .7 }) + [0, 1, 2, 3, 4].map(function (i) { return K.path('M' + (270 + i * 41) + ',214l41,0l0,40a20.5,16 0 0,1 -41,0Z', { f: i % 2 ? P.paper : P.blue, w: 4 }); }).join(''));
  s.add(COLD.concat(COLD).map(function (q, i) { return figure(q, 262 - i * 62, 634 + (i % 2) * 12, .78, { red: !o.clap, mood: o.clap ? 'grin' : ['sad', 'wobble', 'flat', 'sad'][i % 4], f: o.clap ? [.14, .3] : [-.2, .42], b: o.clap ? [.7, .26] : [.4, .46] }); }).slice(0, 5).reverse().join(''));
  /* bales and children */
  s.add(bale(742, 566, .84) + bale(872, 566, .84) + bale(1002, 566, .84)); var kids = [0, 1, 2, 3, 4, 5].map(function (i) { var n = s.add(backKid(i + 2, 716 + i * 62, 520, .62)); return n; });
  /* generator */
  var gen = s.add(K.ell(655, 604, 128, 12, { f: P.ink, w: 0, o: .35 }) + K.rect(736, 420, 18, 34, { f: P.metal2 }) + K.rect(548, 446, 214, 142, { f: P.green, pr: 1, r: 10 }) + K.shadeR(690, 448, 70, 138, 2) + K.path('M700,490l44,0M700,506l44,0M700,522l44,0', { w: 6 }) + K.path('M762,540C800,540 800,590 850,588', { w: 8 }) + [590, 720].map(function (x) { return K.circ(x, 588, 17, { f: P.ink }) + K.circ(x, 588, 6, { f: P.metal, w: 0 }); }).join('') + K.rect(558, 402, 194, 76, { f: P.metal, pr: 1, r: 8 }) + K.rect(570, 413, 170, 54, { f: P.ink, w: 0, r: 4 }) + '<g class="rd">' + K.text(o.read || '0.0 kWh', 655, 453, { size: 36, f: o.on ? '#8fe3a6' : '#c9b66a' }) + '</g>' + K.path('M640,478L632,492', { w: 4 }) + K.g(K.rect(-76, -38, 152, 76, { f: P.paper, pr: 1, r: 4 }) + K.text('50p for\neach kWh', 0, -6, { size: 29, lh: 31 }), { x: 672, y: 526, rot: -3 }));
  return { gen: gen, meter: { on: function () { gen.q('.rd').innerHTML = K.text('0.0 kWh', 655, 453, { size: 36, f: '#8fe3a6' }); } }, clap: function () { kids.forEach(function (n, i) { s.wait(i * 70).then(function f() { if (s.dead) return; n.to({ y: -12 }, 150, 'out').then(function () { return n.to({ y: 0 }, 150, 'in'); }).then(function () { return s.wait(500 + i * 60); }).then(f); }); }); } };
}
/* the tea stall from close by */
function stall(s) {
  var st = L.sky('night', { moon: false }) + K.hills(470, 60, 2, '#31497a') + K.tent(80, 600, 260, 280) + K.tent(1210, 600, 260, 300, { a: P.blue }) + K.rect(236, 60, 808, 540, { f: '#a5673c', w: 0 }), i;
  for (i = 0; i < 9; i++) st += K.line(236, 150 + i * 52, 1044, 150 + i * 52, { w: 3, o: .3 });
  st += K.shelf(290, 196, 320) + K.rect(312, 148, 50, 48, { f: P.blue, w: 4 }) + K.jar(396, 196, .5, { c: '#8a5a38', lid: P.accent2 }) + K.jar(446, 196, .5, { c: '#d9a765', lid: P.green }) + K.circ(500, 176, 20, { f: P.rose, w: 4 }) + K.rect(536, 140, 40, 56, { f: P.accent2, w: 4 }) + K.shelf(690, 196, 300) + [716, 752, 788].map(function (x) { return K.g(MUG(), { x: x, y: 176, sc: .8 }); }).join('') + K.rect(824, 144, 46, 52, { f: P.violet, w: 4 }) + K.rect(880, 152, 40, 44, { f: P.green, w: 4 }) + K.jar(952, 196, .5, { c: '#f4e3c0', lid: P.blue }) + K.shelf(300, 306, 300) + [330, 372, 414].map(function (x) { return K.g(MUG(), { x: x, y: 286, sc: .8 }); }).join('') + K.rect(452, 252, 42, 54, { f: P.green, w: 4 }) + K.rect(458, 272, 30, 18, { f: P.paper, w: 3 }) + K.rect(502, 244, 46, 62, { f: P.rose, w: 4 }) + K.rect(508, 268, 34, 20, { f: P.paper, w: 3 }) + K.shelf(700, 306, 280) + K.rect(724, 246, 44, 60, { f: P.accent2, w: 4 }) + K.rect(776, 256, 40, 50, { f: P.blue, w: 4 }) + K.jar(858, 306, .6, { c: '#f4e3c0', lid: P.accent }) + [912, 950].map(function (x) { return K.g(MUG(), { x: x, y: 286, sc: .8 }); }).join('');
  st += K.rect(222, 20, 26, 590, { f: P.wood2, pr: 1 }) + K.rect(1032, 20, 26, 590, { f: P.wood2, pr: 1 });
  for (i = 0; i < 14; i++) st += K.path('M' + (186 + i * 65) + ',-40l65,0l0,86a32.5,24 0 0,1 -65,0Z', { f: i % 2 ? P.paper : P.accent, w: 4 });
  s.bg('stall', st + K.grass(600, 170, { f: '#2f5a50' }) + K.g(FROST(), { x: 0, y: 44 }));
}
function counter() { var s = K.rect(232, 492, 816, 124, { f: P.blue, pr: 1 }), i; for (i = 0; i < 8; i++) s += K.rect(246 + i * 100, 506, 86, 96, { w: 4, o: .6 }); return s + K.shadeR(232, 492, 816, 22, 2) + K.rect(212, 470, 856, 24, { f: P.wood, pr: 1, r: 4 }); }
/* last week's graph, on a clipboard */
function graph(s, all) {
  var A = K.axes({ x: 402, y: 448, w: 354, h: 318, x0: 0, x1: 24, y0: 0, y1: .6, xt: [0, 4, 8, 12, 16, 20, 24], yt: [0, .1, .2, .3, .4, .5, .6], yf: function (v) { return v ? v.toFixed(1) : '0'; }, xl: 'time in minutes', yl: 'meter reading in kWh', grid: 1, yoff: 72, padl: 104, padt: 46, padb: 86 });
  var S = [[[0, 0], [12, .3], P.blue], [[12, .3], [16, .5], P.violet], [[16, .5], [24, .5], P.green]], n = s.add(K.rect(282, 66, 528, 492, { f: P.wood, pr: 1, r: 12 }) + A.svg + K.rect(484, 54, 124, 30, { f: P.metal, pr: 1, r: 6 }) + K.tag('last week', 506, 132, { size: 28, bg: P.hi }) + '<g class="ln"></g>' + [['P', 5, .2], ['Q', 13, .46], ['R', 18.4, .55]].map(function (q, i) { return K.text(q[0], A.X(q[1]), A.Y(q[2]) + 10, { size: 46, f: [P.blue, P.violet, '#1f7a52'][i], font: 'sign' }); }).join(''), 'fg');
  function draw(k) { var t = 24 * k; n.q('.ln').innerHTML = S.map(function (q) { if (t <= q[0][0]) return ''; var e = Math.min(1, (t - q[0][0]) / (q[1][0] - q[0][0])); return A.line([q[0], [K.lerp(q[0][0], q[1][0], e), K.lerp(q[0][1], q[1][1], e)]], { c: q[2], w: 9 }); }).join(''); } draw(1);
  return { node: n, grow: function () { s.tween(1500, draw, 'lin'); }, step: function (a, b, c, d) { return K.path('M' + A.X(a) + ',' + A.Y(b) + 'L' + A.X(c) + ',' + A.Y(b) + (d > b ? 'L' + A.X(c) + ',' + A.Y(d) : ''), { w: 5, dash: '9 8' }); } };
}
/* the plan board at night */
function plan(s) { s.bg('plan', L.fair({ time: 'night', t1: 1180, t2: 150, wheel: false, moon: false }) + FROST() + K.rect(262, 62, 756, 520, { f: '#2c3765', pr: 1, r: 8 }) + K.rect(290, 580, 24, 180, { f: P.wood2, pr: 1 }) + K.rect(966, 580, 24, 180, { f: P.wood2, pr: 1 })); }
/* round dial, 0 to 20 kWh, with a line at 10 */
function dial(s, x, y, r, small) { var n = s.add(K.gauge(x, y, r, { lo: 0, hi: 20, ticks: 4, nums: !small, nsize: 26 }).replace(/<g class="needle"/, K.path('M' + x + ',' + (y - r * .9) + 'A' + r * .9 + ',' + r * .9 + ' 0 0,1 ' + (x + r * .9 * Math.sin(2.094)).toFixed(1) + ',' + (y - r * .9 * Math.cos(2.094)).toFixed(1), { s: '#e2452f', w: small ? 7 : 9, cap: 'butt' }) + K.line(x, y - r * 1.12, x, y - r * .66, { w: 9, s: '#e2452f' }) + '<g class="needle"') + (small ? K.text('10', x - 25, y - r * .4, { size: 26 }) : '')); return { set: function (v) { n.q('.needle').setAttribute('transform', 'rotate(' + K.gaugeAngle(Math.min(20, v), 0, 20).toFixed(1) + ' ' + x + ' ' + y + ')'); } }; }
function billSVG(ok) { return K.rect(686, 284, 304, 118, { f: P.white, pr: 1, r: 3 }) + K.text('Popcorn maker:', 838, 318, { size: 28, weight: 700 }) + (ok ? K.text('3 kWh × 50p', 838, 352, { size: 30 }) + K.text('= £1.50', 838, 389, { size: 34, f: '#1f7a52' }) : K.text('2 hours × 50p', 838, 352, { size: 30 }) + K.text('= £1', 838, 389, { size: 34 })); }
})();
