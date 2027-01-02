/* P6, chapter 3: The star from the year you were born */
(function () {
var K = window.K, P = K.P, L = K.place;
var RX = 350, RD = 145, RY = 222; /* the rail: mark n is at RX + n * RD */
var LY = 352; /* first row of the list */
var STAR = [540, 190]; /* the real Altair, in beats 7 and 8 */

SL.scenes('P6', { 3: { beats: [

/* 1. dusk, the Star Tent cut open so that we can see in */
function (s) {
  s.bg('out', L.fair({ time: 'dusk', tents: false, wx: 110 }) + K.tent(1190, 560, 230, 250) + starTent());
  s.add(banner(640, 88)); s.add(K.g(K.board(-72, -72, 144, 132, { f: P.hi, pins: 1 }) + K.text('BACK IN\nTHE UK.\nAUGUST.', 0, -20, { size: 27, lh: 31 }), { x: 404, y: 346, rot: -3 }));
  s.add(projector(914, 622, .95, true)); var tb = s.add(K.table(512, 486, 196, 140) + toyRail(612, 486)), toy = s.add(bead(0, 0, 9), 'act'); toy.set({ x: 680, y: 456 });
  var ck = s.add(cake(354, 606, .74, false), 'act');
  var o = s.actor('Otis', { x: 412, y: 650, sc: .9, mood: 'happy', pose: { f: [-.15, .72], b: [-.62, .55] } }), g = s.actor('Mr Gale', { x: 796, y: 640, sc: .84, dir: -1, pose: 'hips' }); s.tick(function () { ck.set({ y: -(o.hop_ || 0) * .9 }); }); /* the cake goes up and down with him */
  return { alt: 'Dusk at the fair in August. The side of a big white dome is cut away, so we can see in. Otis hides a birthday cake behind his back. Mr Gale stands by the star projector. A banner says that Tamsin is 17 tonight. Otis has made a model: a rail on a table.',
    say: function (j) { if (j === 0) { o.hop(2); } else { g.mood('proud'); g.pose('shrug'); o.mood('worried'); o.look(800, 360); s.wait(700).then(function () { g.pose('pointup'); }); } },
    do: function (done) { g.pose('hips'); o.mood('think'); s.tap({ x: 612, y: 448, r: 62 }, 'Otis\'s model', function () { s.sfx.bell(); o.mood('happy'); g.look(612, 450); s.cam(612, 440, 2.1, 800); s.tween(900, function (k) { toy.set({ x: 680 - 60 * k }); }, 'lin').then(function () { return s.wait(250); }).then(done); }); } };
},

/* 2. the rail, the bead and the dial */
function (s) {
  inTent(s, {}); var o = s.actor('Otis', { x: 338, y: 645, sc: .9, pose: 'pointup' }), g = s.actor('Mr Gale', { x: 464, y: 634, sc: .84, pose: 'think', mood: 'think' });
  s.add(railSVG({ lab: 1 })); var lit = s.add(onDome(false)), clk = s.add(''), b = s.add(bead(0, 0, 17), 'act'), say = s.add(''), d, D = 0, dead;
  s.add(K.tag('model, not to scale', 664, 524, { size: 26 }));
  function card() { say.html(K.board(544, 326, 240, 168, { f: P.paper }) + K.text('The bead leaves\nthe star', 664, 358, { size: 27, lh: 31 }) + K.rect(578, 402, 62, 50, { f: P.hi, w: 4, r: 4 }) + K.text(D, 609, 440, { size: 40 }) + K.text('years', 694, 436, { size: 27 }) + K.text('before tonight', 664, 480, { size: 27 })); } card();
  function at(ly) { b.set({ x: RX + ly * RD, y: RY - 21, op: 1 }); }
  function reset() { at(4); b.el.style.display = ''; lit.html(onDome(false)); clk.html(''); }
  function clock(y) { clk.html(K.rect(470, 122, 340, 52, { f: y ? P.ink : P.accent, w: 5, s: P.paper, r: 8 }) + K.text(y ? y + (y === 1 ? ' year' : ' years') + ' before tonight' : 'TONIGHT', 640, 158, { size: 29, f: y ? P.hi : P.paper })); }
  /* the clock runs from D years ago to tonight. The bead leaves at the start and moves one light year each year. */
  function run() { var last = null, came = false; reset(); d.lock = true; clock(D); dead = {}; s.sfx.click();
    return s.wait(250).then(function () { return D ? s.tween(Math.min(D * 440, 1800), function (k) { var t = D * k, y = Math.ceil(D - t - 1e-6); if (y !== last) { last = y; clock(y); if (y < D) s.sfx.click(); } if (t < 4) at(4 - t); else { at(0); if (!came) { came = true; s.sfx.bell(); lit.html(onDome(true)); } if (t > 4.5) { b.el.style.display = 'none'; lit.html(onDome(false)); } } }, 'lin') : null; })
      .then(function () { if (!D) { s.sfx.bell(); clock(0); return s.tween(500, function (k) { b.set({ sc: 1 + .35 * Math.sin(k * Math.PI) }); }).then(function () { b.set({ sc: 1 }); }); } if (D > 4) { b.el.style.display = 'none'; lit.html(onDome(false)); } if (D === 4) { at(0); lit.html(onDome(true)); } if (D < 4) at(4 - D); clock(0); return s.wait(300); })
      .then(function () { if (D !== 4) { d.lock = false; g.mood(D ? 'think' : 'shock'); } return D === 4 ? true : D === 0 ? 0 : D < 4 ? 1 : 2; }); }
  function arm() { if (d) return; d = s.dial({ x: 884, y: 420, r: 50, stops: ['0', '1', '2', '3', '4', '5', '6', '7', '8'], sweep: 256, gap: 32, size: 29, label: 'How many years before tonight the bead leaves the star' }, function (i) { D = i; card(); reset(); }); tint(d.node); d.node.q('circle').setAttribute('r', 104); /* so that a tap on a number works too */ }
  reset(); arm(); d.lock = true;
  return { tall: true, alt: 'A straight rail with five marks: 0 at a small model of the tent, then 1, 2, 3 and 4 light years. Star P is a lamp at mark 4, with one bright bead beside it. A dial, from 0 to 8, sets how many years before tonight the bead leaves the star.',
    enter: function () { b.pop(); },
    say: function () { o.look(900, 200); s.wait(500).then(function () { b.hopp = s.tween(900, function (k) { b.set({ y: RY - 21 - Math.abs(Math.sin(k * Math.PI * 3)) * 20 * (1 - k) }); }, 'lin').then(function () { at(4); }); }); },
    task: function () { o.pose('rest'); d.lock = false; },
    build: { label: 'GO', mount: function () {}, check: run, solve: function () { D = 4; d.set(4); d.lock = true; card(); reset(); at(0); clock(0); lit.html(onDome(true)); } },
    right: function () { d.lock = true; g.mood('happy'); o.mood('happy'); o.pose('up'); o.hop(2); s.sfx.ok(); } };
},

/* 3. many beads, the list of real stars, the cook */
function (s) {
  inTent(s, {}); s.add(railSVG({ lab: 1 })); s.add(onDome(true)); stream(s);
  var g = s.actor('Mr Gale', { x: 484, y: 634, sc: .84, mood: 'happy', pose: { f: [.5, -.1], b: [.95, -.05] } }), c = s.actor('Cook', { look: COOK(), x: 150, y: 638, sc: .84, cut: 1, pose: { b: [-.3, -1], f: [.12, .9] } }), o = s.actor('Otis', { x: 334, y: 648, sc: .9, pose: 'rest' }); toque(c); c.hold(buns(), { y: -14, hand: 'b' });
  var lis = s.add(list(false)), big = s.add(list(true)), seats = s.add('', 'fg'), at = {}, okk = {}, face = [0, 1, 2, 3].map(function (i) { var n = s.add(K.g(head(i), { sc: [.44, .27, .31, .4][i] }), 'fg'); n.hide(); return n; }); lis.set({ y: -500 }); lis.hide(); big.hide();
  function row(b) { return LY + b * 55; }
  function spots() { [0, 1, 2, 3].forEach(function (b) { var l = Object.keys(at).filter(function (i) { return at[i] === b; }); var st = l.length > 1 ? Math.min(32, 36 / (l.length - 1)) : 0; l.forEach(function (i, n) { face[i].to({ x: (l.length > 1 ? 946 : 938) + (n - (l.length - 1) / 2) * st, /* side by side, never over the words */ y: row(b) + 7 }, 220, 'out'); }); }); }
  function glow() { big.qa('.sg').forEach(function (e, b) { var on = Object.keys(at).some(function (i) { return at[i] === b && okk[i]; }); e.innerHTML = starGlyph(0, 0, on ? 8 : 6, on); }); }
  return { alt: 'More beads of light follow the first one along the rail, so star P stays lit. A list of four real stars: Sirius, about 9 light years; Altair, about 17; Vega, about 25; Arcturus, about 37.',
    say: function (j) { if (j === 0) { g.look(520, 90); s.tween(1000, function (k) { if (g.hush) return; g.hand.f = [.72, -.06 + Math.sin(k * 25) * .07]; g.hand.b = [1.2, -Math.sin(k * 25) * .07]; }, 'lin').then(function () { if (!g.hush) g.pose('pointup'); }); o.look(484, 400); } else { g.hush = 1; g.pose('rest'); g.turn(1); g.mood('proud'); c.walk(406, { speed: 300 }).then(function () { c.mood('happy'); }); s.sfx.paper(); lis.el.style.display = ''; lis.to({ y: 0 }, 650, 'bounce'); o.pose('hips'); o.mood('happy'); o.hop(1); } },
    task: function () { lis.hide(); big.show(); big.set({ op: 1 }); glow(); c.hide(); g.hide(); o.walk(336, { face: 1 }).then(function () { o.pose('point'); }); },
    sort: { icons: [0, 1, 2, 3].map(head), iconBox: '-74 -148 156 204',
      place: function (i, b) { if (b == null) { delete at[i]; face[i].hide(); } else { var fresh = at[i] == null; at[i] = b; if (fresh) { face[i].el.style.display = ''; face[i].set({ x: 938, y: 590, op: 1 }); } } spots(); glow(); }, lock: function (i) { okk[i] = 1; glow(); } },
    right: function () { [0, 1, 2, 3].forEach(function (i) { okk[i] = 1; }); glow(); o.mood('happy'); o.pose('up'); o.hop(2); } };
},

/* 4. back away from the Sun */
function (s) {
  inTent(s, { plain: 1, bare: 1 }); var beam = s.add(''), clip = '<clipPath id="domec"><path d="M-40,-40L1320,-40L1320,462C1000,420 280,420 -40,462Z"/></clipPath>';
  var V = s.add(clip + '<g clip-path="url(#domec)"><g class="sky"></g></g><g class="lab"></g>'), pr = s.add(wings()) && s.add(projector(930, 632, .95, true), 'act'), o = s.actor('Otis', { x: 346, y: 645, sc: .9, pose: 'think', mood: 'think' }), k0 = 0, live = false, sl, over;
  var PL = [[148, 7, '#b9a99a', .5], [174, 11, '#f0d9a0', 2.5], [205, 12, '#4f9ad0', 5.4], [240, 9, '#d9643c', 3.55], [318, 27, '#dcae78', 6.16], [405, 22, '#e6cb8c', 2.95], [470, 16, '#9fd3d6', .95], [532, 15, '#4a73c4', 4.2]], END = 30 / 532;
  function planet(x, y, r, c, a, i) { /* a = the way to the Sun, in degrees: that half is lit */
    var ring = i === 5 ? K.ell(0, 0, r * 1.9, r * .55, { s: '#d8c08a', w: Math.max(1.5, r * .22) }) : '', lit = '<path d="M0,' + -r + 'A' + r + ',' + r + ' 0 0,1 0,' + r + 'Z" fill="' + c + '"/>';
    return '<g transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')">' + '<circle r="' + r.toFixed(2) + '" fill="#050a18"/><g transform="rotate(' + a.toFixed(1) + ')">' + lit + '</g>' + '<circle r="' + r.toFixed(2) + '" fill="none" stroke="#5f6f9c" stroke-width="' + Math.min(3, r * .25).toFixed(2) + '"/>' + ring + '</g>'; }
  function draw(t) { var z = Math.pow(END, k0), sx = K.lerp(640, 446, k0 * k0), sy = K.lerp(250, 300, k0 * k0), q = ''; 
    PL.forEach(function (p, i) { var R = p[0] * z, last = i === 7; q += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="' + R.toFixed(1) + '" fill="none" stroke="' + (last ? P.sand : '#6f7fb0') + '" stroke-width="' + (last ? 2.6 : 2.2) + '" opacity="' + (last ? 1 : Math.max(0, .8 - k0 * .95)).toFixed(2) + '"/>'; });
    PL.forEach(function (p, i) { var R = p[0] * z, a = p[3] - (s.RM ? 0 : t) * .16 * Math.pow(136 / p[0], 1.5), x = sx + Math.cos(a) * R, y = sy + Math.sin(a) * R; if (p[1] * z > .9) q += planet(x, y, p[1] * z, p[2], a * 180 / Math.PI + 180, i); });
    q += sunny(sx, sy, Math.max(6.5, 84 * z), P.hi); var ax = sx + 404 * z / END, ay = sy - 158 * z / END; /* Altair moves in as the view backs away: same scale as the ring */ q += sunny(ax, ay, 6.5, '#ffffff'); V.q('.sky').innerHTML = q;
    var l = K.tag('not to scale', 884, 392, { size: 26 }); l += K.tag('the Sun', sx, sy - K.lerp(84 * z + 40, 532 * z + 27, K.clamp((k0 - .36) / .2, 0, 1)), { size: 28, bg: P.hi }); if (k0 > .9) l += K.tag('our solar system', sx + 20, sy + 64, { size: 28 }); if (ax < 930) l += K.tag('Altair', ax + 4, ay + 48, { size: 28 }); if (live) V.q('.lab').innerHTML = l; }
  function first() { V.q('.sky').innerHTML = sunny(640, 230, 7, '#ffffff'); V.q('.lab').innerHTML = K.tag('Altair', 640, 290, { size: 30 }); beam.html('<path d="M918,470L657,210A26,26 0 0,0 623,250Z" fill="' + P.hi + '" opacity=".16"/>'); } first();
  function sun() { if (live) return; live = true; s.sfx.whoosh(); beam.html(''); draw(0); s.tick(function (t) { draw(t); }); o.mood('shock'); o.pose('up'); }
  return { alt: 'The projector shows Altair as a small white dot on the dome. Then a new picture comes: the Sun, a huge glowing ball, with planets round it. Each planet is lit only on the side that faces the Sun. A slider makes the view back away.',
    say: function () { o.pose('pointup'); o.look(640, 230); }, cap: sun,
    do: function (done) { sun(); s.wait(700).then(function () { o.pose('rest'); o.mood('think'); }); s.add(K.text('close', 470, 504, { size: 27, f: P.paper }) + K.text('far away', 800, 504, { size: 27, f: P.paper })); sl = s.slider({ x: 470, y: 458, w: 330, min: 0, max: 40, step: 1, show: false, label: 'Back away from the Sun', fmt: function (v) { return v === 0 ? 'close to the Sun' : v === 40 ? 'very far away' : 'further away'; } }, function (v) { var a = k0; over = {}; var me = over; s.tween(160, function (e) { if (me === over) { k0 = K.lerp(a, v / 40, e); draw(s.t); } }, 'out'); if (v === 40 && !sl.lock) { sl.lock = true; s.wait(300).then(function () { s.sfx.bell(); o.mood('happy'); o.pose('pointup'); return s.wait(2600); }).then(done); } }); s.auto(function () { sl.set(40); }); } };
},

/* 5. the ticket */
function (s) {
  inTent(s, {}); s.add(press(534, 640, true)); var cr = s.add(crank(436, 512), 'act'); cr.pivot(436, 512);
  var g = s.actor('Mr Gale', { x: 360, y: 634, sc: .8, mood: 'happy', pose: 'rest' }), o = s.actor('Otis', { x: 888, y: 648, sc: .9, dir: -1, mood: 'proud', pose: 'hold' }); handAt(g, 360, 1, 429, 550); o.hold(pencil(), { rot: -30 });
  s.add(bigTicket()); var marks = s.add('', 'fg'), th = s.add('', 'fx'), T = {}, X = 622, Y = 486;
  function md() { marks.html(Object.keys(T).map(function (i) { return i === '2' ? K.path('M432,311C520,298 560,318 640,304S740,300 768,308', { s: P.accent, w: 9 }) : K.path('M936,' + (212 + i * 44) + 'l12,13l22,-28', { s: P.green, w: 9 }); }).join('')); }
  function panel(dash, inside) { th.html(K.g(K.rect(-200, -92, 400, 184, { f: '#15203d', s: dash ? P.hi : P.paper, w: 6, r: 10, dash: dash ? '14 11' : null }) + inside, { x: X, y: Y })); }
  function toyR(ly) { return K.line(-130, 34, 130, 34, { s: P.paper, w: 7 }) + [0, 1, 2, 3, 4].map(function (i) { return K.line(-130 + i * 65, 26, -130 + i * 65, 44, { s: P.paper, w: 4 }); }).join('') + K.g(miniTent(), { x: -140, y: 30, sc: .62 }) + sunny(140, -2, 15, P.hi) + nm('star P', 138, -44) + bead(-130 + 65 * ly, 22, 10); }
  function nm(q, x, y) { return K.text(q, x, y, { size: 27, f: P.paper }); }
  function halfBall(x, y, r) { return K.circ(x, y, r, { f: '#050a18', w: 3, s: '#8090bb' }) + '<path d="M' + x + ',' + (y - r) + 'A' + r + ',' + r + ' 0 0,0 ' + x + ',' + (y + r) + 'Z" fill="#fff"/>'; }
  function ring(x, r) { return K.ell(x, 0, r, r * .46, { s: P.sand, w: 3 }) + sunny(x, 0, r > 60 ? 16 : 7, P.hi); }
  return { tall: true, alt: 'A birthday ticket. It reads: Altair, for Tamsin. See the real star when the roof opens. Altair makes its own light. Altair is outside our solar system. Altair is 17 years old. The light you see set out years ago.',
    enter: function () { s.sfx.paper(); },
    say: function () { s.tween(700, function (k) { turn(g, cr, 436, 512, Math.sin(k * Math.PI) * 50); }); o.hop(1); },
    task: function () { o.pose('write'); o.mood('think'); g.pose('rest'); g.mood('calm'); },
    choose: function (i, op, shown) {
      function real() { T[i] = 1; md(); s.sfx.stamp(); }
      if (i === 2) { th.html(''); real(); o.mood('happy'); o.pose('up'); if (shown) return; g.mood('shock'); panel(false, sunny(96, -40, 9, '#fff') + nm('Altair', 96, 12)); var kid = boyGale(); th.html(th.el.innerHTML + K.g(kid, { x: X - 84, y: Y + 84, sc: .52 })); th.pop(); return s.wait(1500); }
      if (shown) return; var seq;
      if (i === 0) { var nn = nm('the Sun', -120, 76) + nm('Altair', 112, 76); panel(true, sunny(-120, -14, 30, P.hi) + K.arrow(-66, -14, 66, -14, { c: P.hi, w: 12 }) + halfBall(112, -14, 30) + nn); seq = function () { panel(false, sunny(-120, -14, 30, P.hi) + sunny(112, -14, 30, '#fff') + nn); }; }
      if (i === 1) { panel(true, ring(0, 150) + sunny(78, -32, 13, '#fff') + K.circ(-132, 28, 9, { f: '#4f9ad0', w: 0 }) + K.circ(40, 66, 8, { f: '#d9643c', w: 0 })); seq = function () { s.sfx.whoosh(); return s.tween(600, function (k) { panel(k < .3, ring(K.lerp(0, -110, k), K.lerp(150, 30, k)) + sunny(K.lerp(78, 134, k), K.lerp(-32, -24, k), K.lerp(13, 9, k), '#fff') + (k === 1 ? nm('solar system', -104, 56) + nm('Altair', 134, 24) : '')); }); }; }
      if (i === 3) { panel(true, toyR(0) + K.text('at once?', 0, -20, { size: 30, f: P.hi })); s.sfx.zap(); seq = function () { return s.tween(900, function (k) { panel(false, toyR(4 - 4 * k)); }, 'lin'); }; }
      th.pop(); return s.wait(700).then(seq).then(function () { real(); return s.wait(200); }); },
    right: function () { s.wait(900).then(function () { g.mood('happy'); o.hop(2); }); } };
},

/* 6. a flash to Sirius and back */
function (s) {
  inTent(s, {}); var A = 396, B = 880, run, tk = s.add(''), age = s.add('', 'fx'), ar = s.add(''), fl = s.add(bead(0, 0, 17), 'act'), bm = s.add(K.g('<path d="M44,-34L420,-84L420,84L44,34Z" fill="' + P.hi + '"/>' , { x: 468, y: 550, rot: -42 }), 'bg'); fl.hide(); bm.set({ op: 0 });
  s.add(K.line(360, 140, 922, 140, { w: 17 }) + K.line(360, 140, 922, 140, { s: P.metal, w: 8 }) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return K.line(360 + i * 562 / 9, 126, 360 + i * 562 / 9, 156, { s: P.paper, w: 4 }); }).join('') + earth(338, 140, 38) + sunny(938, 140, 24, '#fff') + K.tag('about 9 light years', 640, 94, { size: 30 }) + K.tag('Earth', 338, 206, { size: 28 }) + K.tag('Sirius', 938, 206, { size: 28 }) + K.tag('model, not to scale', 640, 350, { size: 26 }));
  function arrows(a, b) { ar.html(fat(A, B, 216, a) + fat(B, A, 290, b)); } arrows();
  s.add(press(640, 640)); var cr = s.add(crank(740, 512), 'act'); cr.pivot(740, 512);
  var lamp = s.add(bigLamp(468, 640, false), 'act'), o = s.actor('Otis', { x: 350, y: 646, sc: .9, mood: 'happy', pose: 'think' }), g = s.actor('Mr Gale', { x: 818, y: 646, sc: .78, dir: -1, mood: 'happy' }), old = s.actor('Otis at 28', { look: Object.assign({}, K.CAST.Otis, { h: 'adult', stubble: true, glasses: false }), x: 350, y: 646, sc: .9, pose: 'pointup', mood: 'happy' }); old.hide(); handAt(g, 818, -1, 733, 550);
  function tag(v) { age.html(v == null ? '' : K.tag('Otis: ' + v, 508, 420, { size: 30, bg: P.hi })); }
  function flash(y) { /* y = years since he flashed: 0 to 18 */ var q = y <= 9 ? [K.lerp(360, 922, y / 9), 140] : [K.lerp(922, 360, (y - 9) / 9), 140]; fl.el.style.display = ''; fl.set({ x: q[0], y: q[1], op: 1 }); tag(10 + Math.floor(y + 1e-6)); }
  function play(y, ms, me) { var ly = -1; lamp.html(bigLamp(468, 640, true)); s.sfx.click(); o.pose('think'); flash(0); bm.set({ op: .6 }); s.wait(260).then(function () { bm.to({ op: 0 }, 300); lamp.html(bigLamp(468, 640, false)); }); return s.tween(ms, function (k) { if (run !== me) return; var q = y * k; flash(q); if (Math.floor(q) !== ly) { ly = Math.floor(q); s.sfx.click(); } }, 'lin'); }
  return { alt: 'The rail again, with Earth at one end and the star Sirius at the other, about 9 light years away. Under it are two empty arrows: one from Earth to Sirius, and one from Sirius to Earth. Otis stands by a big lamp. Tickets come off the printer.',
    enter: function () { var go = s.tick(function () { if (g.walking || Math.abs(g.x - 818) > 4) return; go(); print(); }); /* wait until he stands at the crank */ function print() { s.tween(1500, function (k) { if (g.hush) cr.set({ rot: k * 720 }); else turn(g, cr, 740, 512, k * 720); }, 'lin'); [0, 1, 2].forEach(function (i) { s.wait(300 + i * 420).then(function () { s.sfx.paper(); var t = s.add(smallTicket(), 'act'); s.tween(420, function (k) { t.set({ x: K.lerp(590, 556 - i * 7, k), y: K.lerp(588, 628 - i * 9, k), rot: -8 + i * 7, sc: .85 }); }); }); }); } },
    say: function () { o.look(938, 140); o.mood('happy'); }, task: function () { o.pose('think'); g.hush = 1; g.pose('rest'); },
    number: { say: function (v, ok) { var me = run = {}; if (ok) { play(18, 1700, me).then(function () { if (run !== me) return; fin(); s.sfx.win(); }); return; } if (v >= 10 && v < 28) { play(v - 10, 300 + (v - 10) * 80, me); } else { tag(null); fl.hide(); o.pose('shrug'); } } },
    right: function (shown) { if (shown) { run = {}; fin(); } } };
  function fin() { flash(18); arrows('9 years', '9 years'); tag(28); o.hide(); old.show(); old.hop(1); s.puff(350, 520); g.pose('up'); }
},

/* 7. the roof rolls back: the real sky */
function (s) {
  night(s); var roof = [roofHalf(-1), roofHalf(1)].map(function (q) { return s.add(q, 'mid'); }), al = s.add('', 'mid'); s.add(lowWall(), 'mid');
  s.add(projector(700, 626, .9, false), 'mid'); s.add(winch(950, 636)); var cr = s.add(crank(938, 532), 'act'); cr.pivot(938, 532);
  var g = s.actor('Mr Gale', { x: 404, y: 634, sc: .84, mood: 'happy' }), t = s.actor('Tamsin', { x: 852, y: 640, sc: .9, pose: 'reach', mood: 'happy' }); s.add(guests(), 'fg');
  var beads = s.add('', 'fx');
  function name() { al.html(K.line(STAR[0] + 14, STAR[1] - 4, STAR[0] + 42, STAR[1] - 14, { s: P.paper, w: 3 }) + K.tag('Altair', STAR[0] + 96, STAR[1] - 22, { size: 30 })); }
  return { alt: 'Guests sit in the tent. The projector is off. Tamsin turns a handle and the roof rolls back. Above is the real night sky, with the real Altair: a small white dot about halfway up.',
    enter: function () { s.sfx.clank(); var h = s.tick(function () { if (roof.done) return; turn(t, cr, 938, 532, 70 + 40 * Math.sin(s.t * 9)); }); s.tween(1800, function (k) { roof[0].set({ x: -612 * k }); roof[1].set({ x: 612 * k }); }).then(function () { roof.done = true; h(); t.turn(-1); t.pose('rest'); t.look(STAR[0], STAR[1]); name(); }); g.look(540, 190); },
    say: function () { g.pose('pointup'); g.look(STAR[0], STAR[1]); s.wait(1700).then(function () { g.pose({ f: [-.12, .9], b: [-.16, -.62] }); g.mood('think'); g.look(640, 600); }); },
    task: function () { roof[0].set({ x: -612 }); roof[1].set({ x: 612 }); name(); g.pose({ f: [-.12, .9], b: [-.16, -.62] }); },
    model: function () { g.pose('rest'); g.mood('happy'); s.sfx.bell(); var n = 9, put = function (p) { var q = ''; for (var i = 0; i < n; i++) { var k = (i + p) / n; if (k > .05) q += bead(K.lerp(STAR[0], 560, k) - Math.sin(k * 3.14) * 26, K.lerp(STAR[1], 540, k), 8); } beads.html(q + K.tag('about 17 years on the way', 728, 330, { size: 28 })); }; put(.6); if (!s.RM) s.tick(function (t) { put(t * .5 % 1); }); } };
},

/* 8. happy birthday */
function (s) {
  night(s); var al = s.add(K.line(STAR[0] + 14, STAR[1] - 4, STAR[0] + 42, STAR[1] - 14, { s: P.paper, w: 3 }) + K.tag('Altair', STAR[0] + 96, STAR[1] - 22, { size: 30 }), 'mid'); 
  s.add(K.rect(764, 380, 14, 120, { f: P.wood2 }) + K.rect(950, 380, 14, 120, { f: P.wood2 }) + K.rect(752, 236, 234, 158, { f: P.wood, pr: 1 }), 'mid'); var po = s.add(K.g(K.rect(-110, -69, 220, 140, { f: P.hi, pr: 1 }) + K.text('TONIGHT\'S\nALTAIR!\nDOORS OPEN\nIN 17 YEARS.', 0, -36, { size: 27, lh: 32 }), { x: 869, y: 315 }), 'mid');
  var g = s.actor('Mr Gale', { x: 692, y: 586, sc: .8, layer: 'mid', mood: 'proud' }); handAt(g, 692, 1, 764, 388); s.add(lowWall(), 'mid');
  var t = s.actor('Tamsin', { cut: 1, x: 404, y: 642, sc: .92, mood: 'calm', pose: { f: [.12, .9], b: [-.42, .22] } }), o = s.actor('Otis', { x: 592, y: 646, sc: .92, dir: -1, mood: 'happy', pose: { f: [.66, -.04], b: [1.16, -.04] } }); t.hold(smallTicket(), { x: -8, y: -12, rot: -10, hand: 'b' }); t.look(STAR[0], STAR[1]);
  var ck = s.add(cake(0, 0, .86, true), 'fg'); ck.set({ x: 512, y: 566 }); var lift = { y: 46 }; s.tick(function () { ck.set({ y: 566 + lift.y - (o.hop_ || 0) * .92 }); }); s.add(guests(1), 'fg');
  return { alt: 'The roof is open. Tamsin looks up at the real Altair and holds her ticket. Otis lifts a birthday cake. Outside, Mr Gale pins up a poster: Tonight\'s Altair! Doors open in 17 years.',
    enter: function () { s.tween(700, function (k) { lift.y = 46 * (1 - k); }, 'back'); s.sfx.stamp(); },
    say: function (j) { if (j === 0) { o.look(STAR[0], STAR[1]); g.look(STAR[0], STAR[1]); } else { t.look(560, 560); t.mood('happy'); o.look(408, 440); o.hop(2); } },
    do: function (done) { t.look(STAR[0], STAR[1]); o.look(STAR[0], STAR[1]); s.tap({ x: STAR[0], y: STAR[1], r: 46 }, 'Altair', function () { s.sfx.win(); var h = s.add(halo(STAR[0], STAR[1], 20), 'fx'); h.pivot(STAR[0], STAR[1]); h.set({ sc: .4 }); h.to({ sc: 1.5 }, 900, 'out'); t.mood('happy'); t.pose('up'); t.hop(2); g.mood('happy'); g.hop(2); s.confetti(600, 620, 30); s.wait(1700).then(done); }); } };
}
] } });

/* ================= pieces ================= */
/* put a hand at a place, worked out from where the person will stand (they may still be walking there) */
function handAt(a, x, dir, hx, hy) { var X = a.x, D = a.dir; a.x = x; a.dir = dir; a.at(hx, hy); a.x = X; a.dir = D; }
/* turn a crank (drawn at cx, cy) and keep the hand on its knob */
function turn(a, cr, cx, cy, rot) { var q = rot / 57.3, c = Math.cos(q), n = Math.sin(q); cr.set({ rot: rot }); a.at(cx - 7 * c - 38 * n, cy - 7 * n + 38 * c, 'f', 0); }
function r1(n) { return Math.round(n * 10) / 10; }
function dots(r, n, z) { var q = ''; for (var i = 0; i < n; i++) { var a = (i + .5) / n * 6.283; q += '<circle cx="' + r1(Math.cos(a) * r) + '" cy="' + r1(Math.sin(a) * r) + '" r="' + r1(z) + '"/>'; } return q; }
/* a star: light leaves it the same on every side */
function halo(x, y, r, c) { var n = Math.max(10, Math.min(40, Math.round(r * .55) + 8)), z = Math.max(1.6, 6.283 * r * 1.3 / n * .2); return '<g fill="' + (c || P.hi) + '" transform="translate(' + r1(x) + ',' + r1(y) + ')">' + dots(r * 1.16 + z * 2.2, n, z) + '<g opacity=".75">' + dots(r * 1.28 + z * 5, n, z * .68) + '</g><g opacity=".5">' + dots(r * 1.38 + z * 7.6, n, z * .42) + '</g></g>'; }
function sunny(x, y, r, c) { return halo(x, y, r, c) + '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="' + c + '"/>' + (r > 40 ? '<g opacity=".55" fill="' + P.accent2 + '" transform="translate(' + r1(x) + ',' + r1(y) + ')">' + dots(r * .9, 44, r * .035) + dots(r * .8, 38, r * .022) + '</g>' : ''); }
function starGlyph(x, y, r, on) { return on ? sunny(x, y, r, '#ffffff') : K.circ(x, y, r, { f: '#ffffff', w: 0 }); }
function bead(x, y, r) { return K.circ(x, y, r, { f: P.accent2, w: Math.max(3, r * .28) }) + K.circ(x, y, r * .52, { f: '#fffbe0', w: 0 }); }
/* small dome, stands on 0,0, 110 wide */
function miniTent() { return K.path('M-52,0C-52,-52 -28,-76 0,-76C28,-76 52,-52 52,0Z', { f: P.white }) + K.shade('M12,-74C34,-70 52,-46 52,0L22,0C28,-30 24,-56 12,-74Z', 1) + K.path('M0,-76C-22,-54 -26,-24 -26,0M0,-76C22,-54 26,-24 26,0', { w: 3 }) + K.path('M-12,0L-12,-22Q0,-34 12,-22L12,0Z', { f: P.ink, w: 3 }) + K.path('M0,-76l0,-18l16,6l-16,6', { f: P.accent, w: 3.5 }); }
function lampStar(x, y) { return K.rect(x - 15, y - 26, 30, 24, { f: P.metal2 }) + K.circ(x, y - 54, 29, { f: P.hi }) + K.path('M' + (x - 9) + ',' + (y - 28) + 'l0,-22c0,-12 9,-12 9,-2c0,10 9,10 9,-2l0,24', { w: 3.5 }) + [-150, -115, -65, -30].map(function (a) { var c = Math.cos(a / 57.3), q = Math.sin(a / 57.3); return K.line(x + c * 40, y - 54 + q * 40, x + c * 52, y - 54 + q * 52, { s: P.hi, w: 6 }); }).join(''); }
/* the rail, with five marks at equal steps */
function railSVG() { var q = K.rect(RX - 56, RY + 10, 20, 0, {}), i; q = K.line(RX - 30, RY, RX + 4 * RD + 30, RY, { w: 22 }) + K.line(RX - 30, RY, RX + 4 * RD + 30, RY, { s: P.metal, w: 12 }); for (i = 0; i < 5; i++) q += K.line(RX + i * RD, RY - 9, RX + i * RD, RY + 24, { s: P.ink, w: 12 }) + K.line(RX + i * RD, RY - 7, RX + i * RD, RY + 22, { s: P.hi, w: 6 }) + K.text(i, RX + i * RD, RY + 56, { size: 36, f: P.paper }); return q + K.g(miniTent(), { x: RX - 4, y: RY - 34, sc: .8 }) + K.g(lampStar(0, 0), { x: RX + 4 * RD + 12, y: RY - 34, sc: .84 }) + K.tag('our tent', RX + 4, 82, { size: 27 }) + K.tag('star P', RX + 4 * RD + 8, 82, { size: 27 }) + K.text('light years from the tent', 720, RY + 90, { size: 27, f: P.paper }); }
/* what people in the tent see of star P */
function onDome(on) { return (on ? sunny(520, 96, 11, '#fff') : K.circ(520, 96, 15, { s: P.metal2, w: 4, dash: '7 8' })) + K.text('star P on the dome', 552, 106, { size: 28, a: 'l', f: P.paper }); }
/* beads that leave the lamp all the time and reach the tent all the time */
function stream(s) { var g = s.add('', 'act'), gap = .5; function put(p) { var q = ''; for (var k = p; k <= 4.001; k += gap) q += bead(RX + k * RD, RY - 21, 14); g.html(q); } put(.5); if (!s.RM) s.tick(function (t) { put(gap - (t * .5) % gap); }); return g; }
function tint(n) { n.qa('text').forEach(function (e) { e.setAttribute('fill', P.paper); }); n.qa('path').slice(0, 9).forEach(function (e) { e.setAttribute('stroke', P.paper); }); }

/* inside the Star Tent. Ribs run up to the top; a low wall, benches and a door flap at the sides */
function inTent(s, o) { var st = o.plain ? '' : tinyStars(64, 5, 400); s.bg('tent', K.rect(-40, -40, 1360, 800, { f: '#15203d', w: 0 }) + ribs() + st + insideWall() + lights() + rug() + (o.bare ? '' : wings())); }
function tinyStars(n, seed, h) { var r = K.rnd(seed), q = ''; for (var i = 0; i < n; i++) q += '<circle cx="' + r1(r() * 1280) + '" cy="' + r1(r() * h) + '" r="' + r1(.9 + r() * 1.3) + '"/>'; return '<g fill="' + P.paper + '" opacity=".75">' + q + '</g>'; }
function ribs(c) { return [-40, 130, 300, 470, 810, 980, 1150, 1320].map(function (x) { return K.path('M640,-90Q' + (640 + (x - 640) * .92) + ',60 ' + x + ',440', { s: c || '#25335f', w: 4 }); }).join(''); }
function insideWall() { var q = K.path('M-40,462C280,420 1000,420 1320,462L1320,540L-40,540Z', { f: '#22315c', w: 5 }); for (var i = 0; i < 15; i++) { var x = i * 92; q += K.path('M' + x + ',' + r1(450 - Math.sin(i / 14 * 3.14) * 18) + 'l0,80', { w: 3, o: .5 }); } return q + K.path('M-40,520C200,478 1080,478 1320,520L1320,760L-40,760Z', { f: '#32446f', pr: 1 }) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return K.path('M' + (80 + i * 140) + ',' + r1(504 - Math.sin(i / 8 * 3.14) * 14) + 'L' + r1(640 + (80 + i * 140 - 640) * 1.6) + ',760', { w: 3, o: .35 }); }).join(''); }
function rug() { return K.ell(640, 644, 330, 56, { f: '#8d3350', w: 5 }) + K.ell(640, 644, 292, 45, { s: P.accent2, w: 5, dash: '2 15' }) + K.ell(640, 644, 246, 35, { f: '#a9404f', w: 4 }); }
function lights() { var q = '', i, x; for (i = 0; i < 17; i++) { x = -8 + i * 81; if (Math.abs(x - 640) < 365) continue; q += K.circ(x, 462 - 31.5 * 4 * ((x + 40) / 1360) * (1 - (x + 40) / 1360) + 1, 7, { f: P.hi, w: 3.5, cls: 'blk b' + i % 4 }); } return q; }
function wings() { /* left: the door flap. right: stacked benches and bunting */
  var D = 'M20,560L20,300Q110,210 200,300L200,560Z', d = '<clipPath id="flap"><path d="' + D + '"/></clipPath>' + K.path(D, { f: P.accent, pr: 1 }) + '<g clip-path="url(#flap)">' + [56, 128].map(function (x) { return K.rect(x, 240, 36, 330, { f: P.paper, w: 0 }); }).join('') + '</g>' + K.path(D, { w: 6 }) + K.path('M110,252L110,560', { w: 5 }) + K.shade('M140,262Q180,276 200,300L200,560L140,560Z', 2);
  var b = [0, 1, 2].map(function (i) { return K.rect(1068 + i * 8, 566 - i * 46, 210, 18, { f: P.wood, pr: 1 }) + K.path('M' + (1092 + i * 8) + ',' + (584 - i * 46) + 'l0,26M' + (1250 + i * 8) + ',' + (584 - i * 46) + 'l0,26', { w: 9 }); }).join(''), cs = [P.accent, P.accent2, P.paper, P.blue, P.green], f = K.path('M-40,2Q640,74 1320,2', { w: 4 });
  for (var i = 0; i < 24; i++) { var t = (i + .5) / 24, x = -40 + 1360 * t, y = 2 + 72 * 2 * t * (1 - t) * 1.0; f += K.path('M' + r1(x - 15) + ',' + r1(y) + 'l30,0l-15,26Z', { f: cs[i % 5], w: 3.5 }); } return d + b + f; }

/* the outside of the tent, with one side cut away */
function starTent() { var d = 'M244,606C244,262 400,126 640,126C880,126 1036,262 1036,606Z', c = 'M486,606L486,430C492,280 600,206 736,206C884,206 984,330 990,606Z';
  return K.path(d, { f: P.white, pr: 1 }) + K.shade('M300,606C306,300 440,160 640,126C400,126 244,262 244,606Z', 1) + K.path('M640,126C520,190 410,330 396,606', { w: 4, o: .6 }) + K.path('M640,126C560,110 540,104 530,98M640,126l0,-6', { w: 3, o: 0 }) +
    K.g(K.rect(-128, -24, 256, 46, { f: P.ink, r: 4 }) + K.text('THE STAR TENT', 0, 11, { size: 27, font: 'sign', f: P.hi }), { x: 736, y: 182 }) + K.path('M244,606C244,560 246,530 250,500L1030,500C1034,530 1036,560 1036,606Z', { f: 'none', w: 0 }) +
    '<clipPath id="cutc"><path d="' + c + '"/></clipPath>' + K.path(c, { f: '#15203d', w: 0 }) + '<g clip-path="url(#cutc)">' + K.g(tinyStars(60, 9, 420), { x: 80, y: 190, sc: .8 }) + K.path('M480,590L1000,590L1000,640L480,640Z', { f: '#32446f', w: 5 }) + '</g>' + K.path(c, { w: 11, s: P.paper }) + K.path(c, { w: 4 }) + K.path('M230,606L1050,606', { w: 12 }) + K.path('M230,606L1050,606', { w: 4, s: P.accent2 }); }
function banner(x, y) { var t = 'TAMSIN IS 17 TONIGHT!', w = K.tw(t, 38, 400, 'sl-fair') / 2 + 34; return K.path('M' + (x - w - 90) + ',' + (y - 50) + 'L' + (x - w) + ',' + (y - 14) + 'M' + (x + w + 90) + ',' + (y - 50) + 'L' + (x + w) + ',' + (y - 14), { w: 5 }) + K.rect(x - w, y - 32, w * 2, 62, { f: P.accent, pr: 1, r: 4 }) + K.text(t, x, y + 13, { size: 38, font: 'sign', f: P.white }); }
function toyRail(x, y) { return K.rect(x - 84, y - 20, 168, 9, { f: P.metal, w: 4 }) + K.path('M' + (x - 70) + ',' + (y - 11) + 'l0,10M' + (x + 70) + ',' + (y - 11) + 'l0,10', { w: 6 }) + [-68, -34, 0, 34, 68].map(function (q) { return K.line(x + q, y - 24, x + q, y - 11, { w: 3 }); }).join('') + K.g(miniTent(), { x: x - 72, y: y - 20, sc: .46 }) + K.g(lampStar(0, 0), { x: x + 84, y: y - 20, sc: .48 }); }
/* star projector: two balls full of small holes on a stand. Stands on x,y; about 190 tall */
function projector(x, y, s, on) { var ball = function (q, c) { return K.circ(0, q, 36, { f: P.metal2, pr: 1 }) + K.g(dots(25, 10, 3.4) + dots(13, 6, 3.4) + '<circle r="3.400"/>', { x: 0, y: q }).replace('<g ', '<g fill="' + (on ? P.hi : P.ink) + '" ') + K.shade('M8,' + (q - 35) + 'A36,36 0 0,1 8,' + (q + 35) + 'Q26,' + q + ' 8,' + (q - 35) + 'Z', 2); };
  return K.g(K.path('M0,-64L-44,0M0,-64L44,0M0,-64L0,-4', { w: 13 }) + K.path('M0,-64L-44,0M0,-64L44,0M0,-64L0,-4', { w: 5, s: P.accent2 }) + K.g(K.rect(-22, -18, 44, 36, { f: P.accent }) + K.path('M-22,-6l44,0M-22,6l44,0', { w: 3 }) + ball(-50) + ball(50), { x: 0, y: -118, rot: 32 }), { x: x, y: y, sc: s }); }
/* birthday cake, stands on a plate at x,y; 1 and 7 candles */
function cake(x, y, s, lit) { var fl = function (q) { return lit ? K.g(K.flame(0, 0, .42), { x: q, y: -124 }) : ''; }; return K.g(K.ell(0, 0, 62, 10, { f: P.metal }) + K.path('M-46,-4L-46,-50Q0,-64 46,-50L46,-4Q0,8 -46,-4Z', { f: '#8a4a30', pr: 1 }) + K.path('M-46,-50Q0,-64 46,-50L46,-38C38,-22 30,-40 22,-32C12,-18 4,-38 -6,-32C-16,-18 -24,-40 -32,-32C-40,-24 -46,-34 -46,-40Z', { f: '#ffe9ef' }) + K.path('M-46,-16Q0,-4 46,-16', { s: P.accent2, w: 6 }) + K.path('M-26,-88L-16,-94L-16,-58', { w: 15 }) + K.path('M-26,-88L-16,-94L-16,-58', { w: 7, s: P.accent }) + K.path('M8,-92L30,-92L16,-58', { w: 15 }) + K.path('M8,-92L30,-92L16,-58', { w: 7, s: P.blue }) + K.line(-16, -101, -16, -108, { w: 4 }) + K.line(20, -99, 20, -108, { w: 4 }) + (lit ? K.flame(-16, -106, .46) + K.flame(20, -106, .46) : ''), { x: x, y: y, sc: s }); }

/* the cook */
function COOK() { return { h: 'adult', skin: 1, hair: 'bun', hc: '#6a3a22', top: 'apron', tc: '#d9883a', ac: '#fff6e2', legs: '#3d3a5a', boots: '#4a2a2a', stubble: false, voice: 1.05 }; }
function hatSVG() { return K.path('M-34,-40L-38,-72C-62,-84 -48,-116 -22,-106C-12,-128 24,-128 30,-106C56,-114 66,-84 42,-72L38,-40Z', { f: P.white, w: 5 }) + K.path('M-34,-52C-12,-44 18,-44 39,-52', { w: 4 }); }
function toque(a) { var h = a.p.hd.querySelector('.hd'), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = hatSVG(); h.appendChild(g); }
function buns() { return K.ell(0, 0, 62, 9, { f: P.metal }) + [-36, -12, 12, 36].map(function (x) { return K.path('M' + (x - 15) + ',-5C' + (x - 15) + ',-26 ' + (x + 15) + ',-26 ' + (x + 15) + ',-5Z', { f: '#dd9a4e', w: 4 }); }).join('') + [-24, 0, 24].map(function (x) { return K.path('M' + (x - 15) + ',-20C' + (x - 15) + ',-40 ' + (x + 15) + ',-40 ' + (x + 15) + ',-20Z', { f: '#e8ad62', w: 4 }); }).join(''); }
/* faces for the four people, in the order of the task's items */
function head(i) { var n = ['Tamsin', 'Mr Gale', 'Cook', 'Otis'][i]; return n === 'Cook' ? K.personSVG(COOK()).head + hatSVG() : K.personSVG(K.CAST[n]).head; }
function boyGale() { var k = K.personSVG(Object.assign({}, K.CAST['Mr Gale'], { h: 'kid', tache: null })), b = k.body.replace(/stp/g, 'stpkid'); return K.path('M-12,-74L-12,-8M12,-74L12,-8', { w: 24 }) + K.path('M-12,-74L-12,-8M12,-74L12,-8', { w: 15, s: '#2f2547' }) + K.path('M-26,0l0,-14l24,0l6,14zM2,0l0,-14l24,0l6,14z', { f: '#1f1420', w: 4 }) + K.g(b, { x: 0, y: -74 }) + K.limb([[24, -126], [50, -120], [62, -158]], 17, '#e5483d')[0] + K.circ(62, -160, 12, { f: k.skin }) + K.limb([[-24, -126], [-40, -100], [-30, -74]], 17, '#e5483d')[0] + K.circ(-30, -72, 12, { f: k.skin }) + K.g(k.head, { x: 0, y: -186, rot: -12 }); }
/* the list of real stars. big = with a seat for a face in every row */
function list(big) { var R = [['Sirius', 9], ['Altair', 17], ['Vega', 25], ['Arcturus', 37]], x = big ? 412 : 556, w = big ? 570 : 434, y = 324, q = K.rect(x, y, w, 222, { f: big ? '#0f1830' : P.paper, s: big ? P.hi : P.ink, pr: big ? 0 : 1, r: 6 }); R.forEach(function (r, i) { var yy = LY + i * 55; if (i) q += K.line(x + 12, yy - 27, x + w - 12, yy - 27, { w: 3, s: big ? '#46568a' : P.ink, o: big ? 1 : .35 }); q += (big ? '<g class="sg" transform="translate(' + (x + 30) + ',' + yy + ')"></g>' : '') + K.text(r[0], x + (big ? 58 : 18), yy + 10, { size: big ? 31 : 28, a: 'l', f: big ? P.hi : P.accent }) + K.text('about ' + r[1] + ' light years', big ? 620 : x + w - 16, yy + 10, { size: big ? 29 : 27, a: big ? 'l' : 'r', f: big ? P.paper : P.ink }) + (big ? K.circ(938, yy, 25, { s: P.metal2, w: 3.5, dash: '7 7' }) : ''); }); return q; }

/* ticket printer, stands on y, 200 wide. Paper comes out on the left side */
function press(x, y) { return K.g(K.path('M-84,0l0,-30M84,0l0,-30', { w: 16 }) + K.rect(-106, -106, 212, 82, { f: P.accent2, pr: 1, r: 8 }) + K.shadeR(30, -104, 74, 78, 2) + K.rect(-86, -150, 172, 46, { f: P.metal, pr: 1, r: 22 }) + K.path('M-60,-150l0,46M-30,-150l0,46M0,-150l0,46M30,-150l0,46M60,-150l0,46', { w: 3, o: .5 }) + K.rect(-88, -84, 92, 18, { f: P.ink, w: 4, r: 4 }) + K.text('TICKETS', 0, -40, { size: 24, font: 'sign', cls: 'deco' }), { x: x, y: y }); }
function crank(x, y) { return K.circ(x, y, 15, { f: P.metal }) + K.path('M' + x + ',' + y + 'L' + (x - 6) + ',' + (y + 36), { w: 14 }) + K.path('M' + x + ',' + y + 'L' + (x - 6) + ',' + (y + 36), { w: 6, s: P.metal }) + K.circ(x - 7, y + 38, 11, { f: P.accent }); }
function pencil() { return K.rect(-6, -52, 12, 58, { f: P.accent, w: 4 }) + K.path('M-6,6l6,16l6,-16z', { f: P.paper, w: 3.5 }); }
function smallTicket() { return K.path('M-32,-18L32,-18L32,-7A7,7 0 0,0 32,7L32,18L-32,18L-32,7A7,7 0 0,0 -32,-7Z', { f: P.hi, w: 4 }) + K.path('M-20,-7l28,0M-20,3l36,0', { w: 3.5 }) + K.circ(20, -7, 4, { f: P.accent, w: 0 }); }
function bigTicket() { var x = 408, y = 76, w = 580, h = 310, d = 'M' + x + ',' + y + 'L' + (x + w) + ',' + y + 'L' + (x + w) + ',' + (y + 76) + 'A16,16 0 0,0 ' + (x + w) + ',' + (y + 108) + 'L' + (x + w) + ',' + (y + h) + 'L' + x + ',' + (y + h) + 'L' + x + ',' + (y + 108) + 'A16,16 0 0,0 ' + x + ',' + (y + 76) + 'Z'; return K.path(d, { f: P.hi, pr: 1 }) + K.text('ALTAIR, for Tamsin.', 698, 124, { size: 40, font: 'sign', f: P.accent }) + K.text('See the real star when the roof opens.', 698, 162, { size: 27 }) + K.line(440, 180, 956, 180, { w: 4, dash: '2 12' }) + ['Altair makes its own light.', 'Altair is outside our solar system.', 'Altair is 17 years old.', 'The light you see set out years ago.'].map(function (t, i) { return K.text(t, 436, 226 + i * 44, { size: 29, a: 'l', weight: 700 }); }).join(''); }
function earth(x, y, r) { var id = 'ea' + r; return K.g('<clipPath id="' + id + '"><circle r="' + r + '"/></clipPath>' + K.circ(0, 0, r, { f: '#4f9ad0', w: 0 }) + '<g clip-path="url(#' + id + ')">' + K.g(K.path('M-10,-60C-34,-50 -44,-30 -30,-20C-18,-14 -22,0 -10,2C0,4 -2,-14 10,-16C24,-20 20,-44 8,-46ZM-16,10C-2,6 14,14 10,28C6,42 -2,52 -10,44C-16,34 -28,22 -16,10ZM30,-10C44,-14 60,0 54,14C44,24 28,8 30,-10Z', { f: '#5fa86a', w: 3 }), { sc: r / 50 }) + '</g>' + K.circ(0, 0, r, { w: 5 }), { x: x, y: y }); }
/* an arrow that is only an outline, until there is something to write in it */
function fat(a, b, y, t) { var d = b > a ? 1 : -1, h = b - d * 42, p = [[a, y - 20], [h, y - 20], [h, y - 34], [b, y], [h, y + 34], [h, y + 20], [a, y + 20]]; return K.poly(p, { f: t ? P.hi : '#15203d', s: P.paper, w: 5 }) + (t ? K.text(t, (a + b) / 2, y + 11, { size: 31 }) : ''); }
function bigLamp(x, y, on) { return K.g(K.path('M0,-60L-34,0M0,-60L34,0', { w: 13 }) + K.path('M0,-60L-34,0M0,-60L34,0', { w: 5, s: P.metal }) + K.g(K.path('M-40,-20L-6,-38L40,-40L40,40L-6,38L-40,20Z', { f: P.accent, pr: 1 }) + K.shade('M-40,4L40,4L40,40L-6,38L-40,20Z', 2) + K.ell(42, 0, 12, 41, { f: on ? '#fffbe0' : P.metal }), { x: 0, y: -90, rot: -42 }), { x: x, y: y }); }

/* ---- beats 7 and 8: the real sky over the open tent ---- */
function night(s) { var sky = K.sky('#1a2749', '#2f4a82') + tinyStars(120, 11, 380) +
    '<g fill="#fff">' + [[7, -8, 2.1], [-7, 10, 1.7]].map(function (q) { return '<circle cx="' + (STAR[0] + q[0] * 1.5) + '" cy="' + (STAR[1] + q[1] * 1.5) + '" r="' + q[2] + '"/>'; }).join('') + '</g>' + K.circ(STAR[0], STAR[1], 6, { f: '#fff', w: 0 }) + '<g opacity=".8">' + halo(STAR[0], STAR[1], 6, '#fff') + '</g>';
  s.bg('tent', sky + K.hills(404, 40, 2, '#22386a') + K.wheel(130, 300, 130, { dark: 1 }) + K.tent(1170, 470, 220, 240, { door: false }) + K.path('M-40,520L1320,520L1320,760L-40,760Z', { f: '#32446f', w: 0 })); }
function lowWall() { return insideWall() + rug() + K.path('M-40,462C280,420 1000,420 1320,462', { w: 17 }) + K.path('M-40,462C280,420 1000,420 1320,462', { w: 8, s: P.paper }); }
/* half of the roof, rolled at its inner edge. d = -1 left, 1 right */
function roofHalf(d) { var x = d < 0 ? -40 : 640, e = 640; return '<clipPath id="rh' + d + '"><rect x="' + x + '" y="-40" width="680" height="520"/></clipPath><g clip-path="url(#rh' + d + ')">' + K.rect(-40, -40, 1360, 520, { f: '#15203d', w: 0 }) + ribs() + '</g>' + K.rect(d < 0 ? e - 30 : e, -40, 30, 500, { f: P.paper, pr: 0 }) + K.shadeR(d < 0 ? e - 12 : e + 16, -40, 12, 500, 2); }
function winch(x, y) { return K.rect(x - 24, y - 120, 24, 120, { f: P.wood2, pr: 1 }) + K.rect(x - 34, y - 124, 44, 52, { f: P.metal, pr: 1, r: 6 }) + K.line(x - 4, y - 124, x + 30, 430, { w: 5 }); }
/* people who sit with their backs to us and look up */
function guests(far) { var X = far ? [60, 170, 284, 716, 846, 972, 1086, 1200] : [70, 180, 292, 498, 604, 742, 960, 1070, 1190], hc = ['#2a1a16', '#a9522a', '#d8d2c8', '#5a3820', '#1d1512', '#c9a04a'], tc = [P.green, P.violet, P.accent2, P.blue, P.rose, P.accent]; return X.map(function (x, i) { var up = (i % 2) * 14, sm = i % 3 === 2 ? .84 : 1; return K.g(K.path('M-52,110C-54,34 -38,20 0,20C38,20 54,34 52,110Z', { f: tc[(i * 5 + 1) % 6], pr: 1 }) + K.shade('M10,20C40,20 54,34 52,110L16,110C24,70 22,40 10,20Z', 2) + K.rect(-11, 2, 22, 24, { f: K.SKIN[K.folk(165 + i)[0]], w: 5 }) + K.circ(-31, -14, 8, { f: K.SKIN[K.folk(165 + i)[0]] }) + K.circ(31, -14, 8, { f: K.SKIN[K.folk(165 + i)[0]] }) + K.circ(0, -20, 32, { f: K.folk(165 + i)[1] }) + (i % 4 === 1 ? K.circ(0, -58, 13, { f: K.folk(165 + i)[1] }) : '') + K.path('M-16,-38C-8,-46 6,-46 14,-40', { s: '#fff', w: 3, o: .35 }), { x: x, y: 660 + up, sc: sm }); }).join('') + K.rect(-40, 706, 1360, 30, { f: P.wood2, pr: 1 }); }
})();
