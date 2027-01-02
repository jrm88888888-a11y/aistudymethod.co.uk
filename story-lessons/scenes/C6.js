/* C6: The empty drawer, and a jar of astatine */
(function () {
var K = window.K, P = K.P, L = K.place;

/* ---- facts on the cards (from the script; masses rounded) ---- */
var EL = {
  Na: { n: 'sodium', m: '23', look: ['soft silvery', 'metal'], rx: ['fizzes fast', 'in water'], cl: 1 },
  Si: { n: 'silicon', m: '28', look: ['shiny grey', 'solid'], rx: ['no reaction seen', 'in water'], cl: 4 },
  Cl: { n: 'chlorine', m: '35.5', look: ['pale green gas'], salt: 1 },
  K: { n: 'potassium', m: '39', look: ['soft silvery', 'metal'], rx: ['bursts into lilac', 'flames in water'], cl: 1 },
  Br: { n: 'bromine', m: '80', look: ['red-brown liquid'], salt: 1 },
  Rb: { n: 'rubidium', m: '85', look: ['soft silvery', 'metal'], rx: ['reacts violently', 'with water'], cl: 1 },
  Sn: { n: 'tin', m: '119', look: ['shiny silvery-', 'grey solid'], rx: ['no reaction seen', 'in water'], cl: 4 },
  I: { n: 'iodine', m: '127', look: ['shiny dark', 'grey solid'], salt: 1 }
};
var JARS = [
  { k: 'P', look: 'shiny black solid', w: 'no reaction seen', cl: '4', m: '12' },
  { k: 'Q', look: 'soft silvery metal', w: 'bubbles', cl: '2', m: '40' },
  { k: 'R', look: 'shiny grey solid', w: 'no reaction seen', cl: '3', m: '75' },
  { k: 'S', look: 'shiny grey-white solid', w: 'no reaction seen', cl: '4', m: '73' }];
/* the rack: middle of each hole. It keeps this place on the table in beats 2 to 5 */
var HX = [371, 518, 665], HY = [238, 336, 434], HOLE = { Na: [0, 0], Si: [0, 1], Cl: [0, 2], K: [1, 0], gap: [1, 1], Br: [1, 2], Rb: [2, 0], Sn: [2, 1], I: [2, 2] };
var LINE = ['K', 'Br', 'Rb', 'Sn', 'I'];

/* ---- drawing ---- */
/* text that shrinks a little if the words are too wide for the space */
function T(t, x, y, z, max, o) { o = Object.assign({}, o); var w = K.tw(t, z, o.weight || 800, o.font === 'sign' ? 'sl-cinder' : 'Nunito'); o.size = max && w > max ? Math.floor(z * max / w * 10) / 10 : z; return K.text(t, x, y, o); }
var JAR = 'M-34,-84Q-44,-78 -44,-66L-44,-8Q-44,0 -36,0L36,0Q44,0 44,-8L44,-66Q44,-78 34,-84Z';
/* a sealed jar with the element in it. Stands on x,y; 92 wide, 110 tall */
function lump(c, hi) { return K.path('M-30,-3L-32,-24L-14,-42L12,-38L32,-22L29,-3Z', { f: c, w: 4 }) + K.path('M-32,-24L-8,-20L12,-38M-8,-20L-4,-4', { s: hi || '#fff', w: 3.5, o: .8 }); }
function stuff(k) { var oil = { Na: 1, K: 1, Rb: 1, Q: 1, Sr: 1 }[k]; if (oil) return K.path('M-42,-58L42,-58L42,-8Q42,-2 36,-2L-36,-2Q-42,-2 -42,-8Z', { f: '#efdb95', w: 0 }) + K.line(-42, -58, 42, -58, { s: '#fff', w: 3, o: .8 }) + lump(k === 'Sr' ? '#d8d6bd' : '#cdd5d8');
  if (k === 'Cl' || k === 'X') return K.path(JAR, { f: '#d5e07c', w: 0 }) + K.path('M-26,-26q12,-10 24,0t24,0M-20,-48q10,-8 20,0t20,0', { s: '#aebd4f', w: 4, o: .8 });
  if (k === 'Br') return K.path(JAR, { f: '#dfa878', w: 0 }) + K.path('M-42,-44L42,-44L42,-8Q42,-2 36,-2L-36,-2Q-42,-2 -42,-8Z', { f: '#8a2f18', w: 0 }) + K.line(-42, -44, 42, -44, { s: '#fff', w: 3, o: .6 });
  if (k === 'I') return [[-26, -4, 20], [-4, -4, -16], [18, -4, 12], [-14, -20, -24], [10, -20, 30]].map(function (q) { return K.g(K.path('M-15,0L-9,-20L10,-22L16,-2Z', { f: '#41454f', w: 3.5 }) + K.line(-6, -16, 7, -17, { s: '#aab2c2', w: 3 }), { x: q[0], y: q[1], rot: q[2] }); }).join('');
  return lump({ Si: '#7d8d9b', Sn: '#b4bdc0', P: '#282b2e', R: '#8b9196', S: '#cfd2cb' }[k] || '#aaa', k === 'P' ? '#7c8488' : '#fff'); }
function sample(k, x, y, s, o) { o = o || {}; return K.g(K.path(JAR, { f: P.glass, w: 0, o: .9 }) + stuff(k) + K.path(JAR, { w: 5 }) + K.rect(-38, -106, 76, 20, { f: o.lid || P.metal, r: 3 }) + K.path('M-34,-84L34,-84', { s: P.accent, w: 6 }) + K.path('M-32,-66L-32,-44', { s: '#fff', w: 6, o: .85 }) + (o.tag ? K.tag(o.tag, 0, o.ty || -30, { size: o.tz || 28, font: o.sign ? 'sign' : undefined }) : ''), { x: x, y: y, sc: s || 1 }); }
/* small picture of how it reacts. Centred on 0,0; about 90 x 66 */
function rx(k, x, y, s) { var b = 'M-42,-4L-34,24Q-32,30 -24,30L24,30Q32,30 34,24L42,-4Z', w = K.path(b, { f: '#a9d6dc', w: 4 }) + K.path('M-46,-10L-42,-4M46,-10L42,-4', { w: 4 }), m = '#dfe5e6', q = '';
  if (k === 'Li') q = w + K.circ(0, -4, 8, { f: m, w: 3.5 }) + [[-15, -12, 5], [15, -14, 5], [0, -24, 4.5]].map(function (p) { return K.circ(p[0], p[1], p[2], { f: '#fff', w: 3 }); }).join('');
  else if (k === 'Cl' || k === 'Br' || k === 'I') q = K.path('M-46,18C-40,30 40,30 46,18Z', { f: P.metal, w: 4 }) + K.path('M-34,18C-22,-2 -12,-16 0,-16C12,-16 22,-2 34,18Z', { f: '#fff', w: 4 }) + [[-10, 6], [6, -2], [14, 10], [-2, 12], [-18, 13]].map(function (p) { return K.rect(p[0], p[1], 5, 5, { f: '#fff', w: 2 }); }).join('');
  else if (k === 'Si' || k === 'Sn') q = w + K.path('M-12,28L-10,16L4,12L14,20L12,28Z', { f: k === 'Si' ? '#7d8d9b' : '#b4bdc0', w: 3.5 });
  else if (k === 'Na') q = w + K.circ(0, -4, 8, { f: m, w: 3.5 }) + [[-16, -12, 6], [16, -12, 6], [-26, -22, 4.5], [0, -24, 6], [26, -24, 5], [-10, -34, 4.5], [13, -36, 4]].map(function (p) { return K.circ(p[0], p[1], p[2], { f: '#fff', w: 3 }); }).join('');
  else if (k === 'K') q = K.path('M-4,-4C-26,-10 -24,-30 -14,-42C-12,-34 -8,-32 -6,-30C-6,-44 2,-50 6,-56C10,-44 18,-40 18,-30C22,-32 23,-36 24,-40C32,-24 24,-8 6,-4Z', { f: '#b791dc', w: 3.5 }) + K.path('M0,-6C-10,-12 -6,-24 2,-32C10,-24 12,-12 4,-6Z', { f: '#eadcf6', w: 0 }) + w + K.circ(0, -4, 7, { f: m, w: 3.5 });
  else { var d = ''; for (var i = 0; i < 20; i++) { var a = i / 20 * 6.283, r = i % 2 ? 14 : 27; d += (i ? 'L' : 'M') + (Math.cos(a) * r * 1.5).toFixed(1) + ',' + (Math.sin(a) * r - 11).toFixed(1); } q = K.path(d + 'Z', { f: P.hi, w: 3.5 }) + w + [[-46, -20], [47, -20]].map(function (p) { return K.path('M' + p[0] + ',' + (p[1] - 8) + 'c5,7 5,12 0,12c-5,0 -5,-5 0,-12z', { f: '#a9d6dc', w: 3 }); }).join(''); }
  return K.g(q, { x: x, y: y, sc: s || 1 }); }
/* one rack card, 140 x 90, centred on 0,0. face: front (mass), back (looks and reaction), both */
function card(k, face, o) { o = o || {}; var e = EL[k], s = (o.lit ? K.rect(-78, -52, 156, 104, { f: P.hi, w: 4, r: 9 }) : '') + K.rect(-72, -45, 144, 90, { f: o.f || P.white, w: 4, r: 6 }) + T(e.n, 0, -18, 28, 128);
  if (face === 'back') return s + sample(k, -33, 39, .44) + rx(k, 29, 19, .66);
  if (face === 'both') return s + rx(k, -34, 17, .62) + T(e.m, 31, 27, 38, 64);
  return s + T('atomic mass', 0, 6, 24, 132, { weight: 700 }) + K.text(e.m, 0, 39, { size: 35 }); }
/* the blank card for the gap */
function blank(m, o) { o = o || {}; return K.rect(-72, -45, 144, 90, { f: o.f || (m ? P.white : P.hi), w: 4, r: 6 }) + (m ? K.text(o.top || '?', 0, -16, { size: 30 }) + T('atomic mass', 0, 8, 24, 132, { weight: 700 }) + T('about 73.5', 0, 35, 27, 128) : K.text('?', 0, 20, { size: 56 })); }
/* the empty rack: brass plate, nine holes */
function rack(o) { o = o || {}; var s = K.rect(290, 140, 456, 382, { f: P.wood, pr: 1, r: 6 }) + K.shadeR(722, 190, 22, 330, 2) + K.rect(302, 149, 432, 38, { f: '#e6b944', w: 4, r: 3 }) + K.circ(314, 168, 4, { f: P.ink, w: 0 }) + K.circ(722, 168, 4, { f: P.ink, w: 0 }) + K.text('LIGHTEST ATOMS FIRST', 324, 177, { size: 25.5, a: 'l', font: 'sign' });
  HY.forEach(function (y) { HX.forEach(function (x) { s += K.rect(x - 73, y - 47, 146, 94, { f: '#5f3a22', w: 4 }) + K.path('M' + (x - 70) + ',' + (y - 45) + 'l140,0l-10,12l-120,0z', { f: '#3e2516', w: 0 }); }); });
  return s + K.text('masses rounded', 518, 510, { size: 24, f: P.paper, weight: 700 }); }
function at(k) { var h = HOLE[k]; return { x: HX[h[1]], y: HY[h[0]] }; }
function put(k, svg) { var p = at(k); return K.g(svg, p); }
function full(face, skip) { return Object.keys(EL).filter(function (k) { return k !== skip; }).map(function (k) { return put(k, card(k, face)); }).join(''); }
/* the lit, empty hole */
function glow() { var p = at('gap'); return K.rect(p.x - 72, p.y - 47, 144, 94, { f: P.hi, w: 5 }) + K.rect(p.x - 62, p.y - 37, 124, 74, { s: P.accent, w: 4, dash: '10 9' }); }
/* big reading card at the right: looks, reaction, chlorine */
function info(k, mass) { var e = EL[k], x = 873, y = 84, l = [], s; if (e.salt) l = e.look.concat([0, 'reacts with', 'sodium to make', 'a white salt']); else l = e.look.concat([0], e.rx, [0, 'joined with chlorine:', e.cl + ' chlorine atom' + (e.cl > 1 ? 's' : ''), 'for each atom']); if (mass) l = l.concat([0, 'atomic mass ' + e.m]);
  s = K.rect(756, y, 234, 416, { f: P.paper, pr: 1, r: 8 }) + K.rect(756, y, 234, 48, { f: P.ink, r: 8 }) + K.text(e.n, x, y + 35, { size: 32, f: P.hi }) + sample(k, 816, y + 150, .8) + rx(k, 926, y + 116, .98); var yy = y + 186; l.forEach(function (t) { if (!t) { s += K.line(776, yy - 15, 970, yy - 15, { w: 2.5, o: .35 }); yy += mass ? 8 : 11; } else { s += T(t, x, yy, 26, 216, { weight: 700 }); yy += mass ? 25.5 : 30; } }); return s; }
/* a yard behind the Stores, a big table seen from a little above */
function yard(s) { s.bg('yard', L.harbour({ time: 'day', sx: 1164, vx: 900, vs: .9 }).replace(/class="tx sign "/g, 'class="tx sign deco"')); }
function table() { return K.poly([[236, 500], [1044, 500], [1106, 712], [174, 712]], { f: '#d9a05f', pr: 1 }) + [[218, 552, 1062], [200, 606, 1078], [188, 660, 1092]].map(function (q) { return K.line(q[0], q[1], q[2], q[1], { w: 3, o: .35 }); }).join('') + K.rect(172, 712, 936, 26, { f: P.wood, pr: 1, r: 3 }) + K.rect(214, 738, 34, 60, { f: P.wood2 }) + K.rect(1032, 738, 34, 60, { f: P.wood2 }); }
/* n bubbles that climb for ever from y to y-h. More bubbles at the same speed = a faster reaction */
function bubbler(s, x, y, w, h, n, layer) { var r = K.rnd(n + 3), B = [], i, g = s.add('', layer || 'fg'); for (i = 0; i < n; i++) B.push([(r() - .5) * w, (i + r() * .5) / n, 3.4 + r() * 2.4]); g.html(B.map(function (b) { return K.circ(0, 0, b[2], { f: '#fff', w: 2.6 }); }).join('')); var c = g.el.children; function draw(t) { B.forEach(function (b, i) { var k = (b[1] + t * .62) % 1; c[i].setAttribute('transform', 'translate(' + (x + b[0] + Math.sin(k * 9 + i) * 3).toFixed(1) + ',' + (y - h * k).toFixed(1) + ')'); }); } draw(0); var stop = s.tick(function (t) { draw(s.RM ? 0 : t); }); g.end = function () { stop(); g.del(); }; return g; }
function bowl(x, y, s) { return K.g(K.path('M-78,-70L-62,-10Q-58,0 -46,0L46,0Q58,0 62,-10L78,-70Z', { f: P.glass, w: 0, o: .9 }) + K.path('M-74,-56L-62,-10Q-58,0 -46,0L46,0Q58,0 62,-10L74,-56Z', { f: '#9fd0dc', w: 0 }) + K.line(-74, -56, 74, -56, { s: '#fff', w: 4, o: .8 }) + K.path('M-84,-74L-78,-70L-62,-10Q-58,0 -46,0L46,0Q58,0 62,-10L78,-70L84,-74', { w: 5 }), { x: x, y: y, sc: s || 1 }); }
function cupboard(x, y, open) { return K.rect(x, y, 130, 176, { f: open ? '#34403f' : P.accent2, pr: 1 }) + (open ? K.g(K.path('M0,0L34,-10L34,184L0,176Z', { f: P.accent2, w: 5 }), { x: x + 130, y: y }) : K.rect(x + 10, y + 10, 110, 156, { w: 4 }) + K.path('M' + (x + 65) + ',' + (y + 47) + 'l26,44l-52,0z', { f: P.paper, w: 5 }) + K.text('!', x + 65, y + 86, { size: 31, font: 'sign', cls: 'deco' }) + K.tag('POISON', x + 65, y + 116, { size: 27, font: 'sign', bg: P.ink, f: P.hi }) + K.tag('R: arsenic', x + 55, y + 22, { size: 27 })); }
function stores(s, key) { s.bg(key || 'stores', L.inside({ lamp: false })); }
function counter(y) { return K.rect(268, y, 744, 24, { f: P.wood, pr: 1, r: 4 }) + K.rect(288, y + 24, 704, 590 - y - 24, { f: P.wood2, pr: 1 }) + [400, 520, 640, 760, 880].map(function (x) { return K.line(x, y + 30, x, 584, { w: 3, o: .4 }); }).join(''); }
/* send a person off the stage for good, even if they are still walking in */
function exit(s, a, x) { var c = a.x, d = x < c ? -1 : 1; if (s.RM) c = x; s.tick(function (t, dt) { c = d > 0 ? Math.min(x, c + 560 * dt * K.FAST) : Math.max(x, c - 560 * dt * K.FAST); a.x = c; a.dir = d; a.walking = c !== x; }); }
/* put a hand on a place as if the person already stood at X, facing D (they may still be walking there) */
function grab(a, X, D, x, y, h, ms) { var ox = a.x, od = a.dir; a.x = X; a.dir = D; a.at(x, y, h, ms); a.x = ox; a.dir = od; }
/* a thought: dashed round picture */
function thought(s, x, y, r, inside) { var g = s.add(K.g(K.circ(0, 0, r, { f: P.white, w: 5, dash: '12 10' }) + inside, { x: x, y: y }), 'fx'); g.pop(); return g; }

/* =============== CHAPTER 1 =============== */
SL.scenes('C6', { 1: { beats: [

/* 1. the morning after, outside the Stores */
function (s) {
  var brick = '', r = K.rnd(4), i; for (i = 0; i < 70; i++) { var bx = Math.round(r() * 32) * 42 - 40, by = Math.round(r() * 18) * 30 - 20; brick += K.path('M' + bx + ',' + by + 'l40,0l0,26', { w: 3, o: .28 }); }
  var room = K.rect(300, 110, 480, 300, { f: '#34606a', w: 0 }) + K.rect(300, 340, 480, 70, { f: '#a9713f', w: 0 }) + K.line(300, 340, 780, 340, { w: 4 }) + K.rect(540, 122, 232, 12, { f: P.wood2, w: 4 }) + [[566, 40, '#dc4a2b'], [612, 30, '#eaa836'], [656, 46, '#4f9d5d'], [706, 34, '#2c86b8']].map(function (q) { return K.rect(q[0], 122 - q[1] + 12 - 12, 32, q[1], { f: q[2], w: 4 }); }).join('');
  s.bg('front', K.rect(-40, -40, 1360, 640, { f: '#c46a45', w: 0 }) + brick + K.fade(-40, 380, 1360, 190, { dir: 'up', o: .22, gap: 18 }) + K.flags(580, 190) + K.rect(-40, 566, 1360, 18, { f: P.sand, pr: 1 }) +
    K.rect(300, 16, 680, 62, { f: P.ink, r: 4 }) + K.text('THE STORES', 640, 62, { size: 46, f: P.hi, font: 'sign' }) + '<clipPath id="shopw"><rect x="300" y="110" width="480" height="300"/></clipPath><g clip-path="url(#shopw)">' + room + '</g>' + K.rect(300, 110, 480, 300, { w: 7 }) + K.rect(286, 96, 508, 328, { w: 6, s: P.ink }) + K.rect(293, 103, 494, 314, { w: 9, s: P.paper }) + K.rect(276, 420, 528, 20, { f: P.paper, pr: 1 }) +
    K.door(838, 190, 136, 376, { f: '#2f7f86' }) + K.g(K.rect(-130, -15, 260, 30, { f: P.hi, pr: 1 }) + [-110, -70, -30, 10, 50, 90].map(function (x) { return K.path('M' + x + ',-13l20,0l-12,26l-20,0z', { f: P.ink, w: 0 }); }).join(''), { x: 906, y: 330, rot: -28 }) + K.g(K.rect(-130, -15, 260, 30, { f: P.hi, pr: 1 }) + [-110, -70, -30, 10, 50, 90].map(function (x) { return K.path('M' + x + ',-13l20,0l-12,26l-20,0z', { f: P.ink, w: 0 }); }).join(''), { x: 906, y: 352, rot: 24 }) +
    K.window(60, 120, 150, 190, K.rect(60, 120, 150, 190, { f: '#34606a', w: 0 })) + K.path('M1060,-40l20,90l-26,60l30,80l-18,70', { w: 5, o: .6 }) + K.barrel(1150, 590, 1));
  /* the room inside: rack on its side, six drawers on the floor, four loose jars */
  function dr(k, x, y, rot) { return K.g((k ? sample(k, 0, -6, .46) : '') + K.rect(-31, -22, 62, 30, { f: P.wood, w: 4 }) + K.rect(-10, -11, 20, 7, { f: P.metal, w: 3 }) + (k ? '' : K.path('M-31,-22L-22,-34L22,-34L31,-22Z', { f: '#3e2516', w: 4 })), { x: x, y: y, rot: rot }); }
  s.add([['K', 350, 356, 0], ['Br', 424, 350, -4], ['', 494, 358, 5], ['I', 356, 402, 3], ['Sn', 436, 400, 0], ['Rb', 512, 404, -3]].map(function (q) { return dr.apply(null, q); }).join('') + sample('P', 578, 404, .46) + sample('Q', 628, 396, .46) + sample('R', 678, 405, .46) + sample('S', 728, 396, .46));
  function mini() { var q = K.rect(-96, -84, 192, 168, { f: P.wood, pr: 1, r: 4 }) + K.rect(-88, -78, 176, 20, { f: '#e6b944', w: 3 }); [0, 1, 2].forEach(function (j) { [0, 1, 2].forEach(function (i) { q += K.rect(-88 + i * 60, -52 + j * 44, 56, 40, { f: j ? '#4a2c19' : P.wood2, w: 4 }) + (j ? '' : K.rect(-78 + i * 60, -44, 36, 15, { f: P.white, w: 2.5 }) + K.rect(-70 + i * 60, -24, 20, 6, { f: P.metal, w: 2.5 })); }); }); return q; }
  var rk = s.add(mini()); rk.set({ x: 620, y: 254, rot: 90 });
  s.add(K.g(K.path('M326,440l0,16', { w: 6 }) + K.path('M306,458C320,452 334,452 346,458L352,482L372,486L376,570L276,570L280,486L300,482Z', { f: P.green, pr: 1 }) + K.path('M306,458q20,20 40,0', { w: 4 }), { x: 46, y: 0 }) + K.tag('You,\napprentice', 372, 530, { size: 27 }));
  var w = s.actor('Wren', { x: 556, y: 694, mood: 'worried', pose: 'pointup' }), t = s.actor('Mr Tarn', { x: 716, y: 700, dir: -1, pose: 'rest' });
  var g1 = s.add(K.tag('Wren, 13, helper', 512, 438, { size: 27 }) + K.tag('Mr Tarn, keeper\nof the Stores', 882, 500, { size: 27 }), 'fx');
  return { alt: 'Morning outside the Stores. Tape crosses the door. Through the window a wooden rack lies on its side. Six small drawers are on the floor: five hold a sealed jar and one is empty. Four more sealed jars have no labels.',
    enter: function () { w.look(560, 250); s.quake(7, 500); s.sfx.thud(); },
    say: function (j) { if (j === 0) { w.pose('pointup'); } else { w.pose('think'); w.mood('think'); t.pose('hips'); } },
    do: function (done) { g1.hide(200); t.goggles(); t.gloves(true); t.pose('rest'); w.pose('rest'); s.tap({ x: 530, y: 152, w: 184, h: 204 }, 'The rack', function () {
      w.walk(910, { face: -1 }); s.sfx.clank(); t.look(620, 230); g1.hide(); rk.del(); rk = s.add(mini(), 'fg'); rk.set({ x: 620, y: 254, rot: 90 }); t.walk(778, { face: -1 }); grab(t, 778, -1, 704, 476, 'f', 200); grab(t, 778, -1, 712, 500, 'b', 200);
      rk.to({ rot: 0, x: 580, y: 350, sc: 1.1 }, 700).then(function () { s.sfx.thud(); return rk.to({ x: 585, y: 386, sc: 1.3 }, 400, 'back'); }).then(function () { w.mood('happy'); w.hop(1); return s.wait(900); }).then(done); }); } };
},

/* 2. five loose cards and a brass plate */
function (s) {
  yard(s); var t = s.actor('Mr Tarn', { x: 880, y: 600, dir: -1, layer: 'mid', pose: 'rest' });
  s.add(table() + rack()); s.add(['Na', 'Si', 'Cl'].map(function (k) { return put(k, card(k, 'front')); }).join(''));
  var b = s.actor('Bosun', { x: 690, y: 142, sc: .72 });
  /* order in the script: rubidium, iodine, potassium, tin, bromine */
  var TALK = { Rb: [356, 572, -7], I: [500, 596, 5], K: [644, 570, -4], Sn: [784, 600, 6], Br: [922, 572, -6] }, LOW = { Rb: [356, 660, -4], I: [499, 664, 3], K: [641, 659, -3], Sn: [782, 664, 4], Br: [924, 660, -3] }, n = {};
  ['Rb', 'I', 'K', 'Sn', 'Br'].forEach(function (k) { n[k] = s.add(card(k, 'front'), 'fg'); n[k].set({ x: TALK[k][0], y: TALK[k][1], rot: TALK[k][2] }); });
  var slots = s.add([0, 1, 2, 3, 4].map(function (i) { return K.rect(360 + i * 141 - 66, 528, 132, 86, { s: P.ink, w: 3, dash: '9 9', r: 6, o: .5 }); }).join(''), 'act'); slots.hide();
  function go(seq) { LINE.forEach(function (k, i) { var p = seq.indexOf(i); if (p >= 0) n[k].to({ x: 360 + p * 141, y: 571, rot: 0 }, 260, 'out'); else n[k].to({ x: LOW[k][0], y: LOW[k][1], rot: LOW[k][2] }, 260, 'out'); }); }
  return { tall: true, alt: 'A wooden rack on a table, three holes across and three down. Only the top row is full: sodium 23, silicon 28, chlorine 35.5. Five loose cards lie on the table. A brass plate reads: lightest atoms first.',
    say: function (j) { if (j === 0) { b.pose('flap'); b.hop(3); b.look(800, 300); } else { b.pose('rest'); b.turn(-1); b.mood('sad'); t.at(760, 300, 'f'); t.look(520, 170); } },
    task: function () { slots.show(200); go([]); b.mood('calm'); t.pose('rest'); t.look(600, 560); },
    order: { place: go, slip: function (q) { var j = q.join(''); if (j === '43210') return 1; if (j === '02134') return 2; return q[0] === 2 || (q[0] === 0 && q[1] === 2) ? 0 : -1; } }, wrong: function () { b.pose('flap'); s.sfx.squawk(); s.wait(700).then(function () { b.pose('rest'); }); t.mood('think'); },
    right: function () { t.mood('happy'); t.pose('wave'); LINE.forEach(function (k, i) { s.wait(i * 110).then(function () { return n[k].to({ y: 556 }, 110, 'out'); }).then(function () { n[k].to({ y: 571 }, 130, 'in'); }); }); } };
},

/* 3. fill the rack */
function (s) {
  yard(s); var t = s.actor('Mr Tarn', { x: 880, y: 600, dir: -1, layer: 'mid', pose: 'rest' });
  s.add(table() + rack()); var top = s.add(['Na', 'Si', 'Cl'].map(function (k) { return put(k, card(k, 'front')); }).join(''));
  s.add(K.text('lightest', 292, 700, { size: 27, a: 'l' }) + K.text('heaviest', 990, 700, { size: 27, a: 'r' }) + K.path('M412,691L866,691', { w: 4, dash: '2 12' }));
  var C = LINE.map(function (k, i) { var n = s.add(card(k, 'front'), 'fg'); n.k = k; n.i = i; n.set({ x: 360 + i * 141, y: 612 }); return n; }), cell = {}, card_ = null, face = 'front', over = false;
  /* cells 0..5 are the free holes: row 2 left to right, then row 3 */
  function xy(c) { return { x: HX[c % 3], y: HY[1 + Math.floor(c / 3)] }; }
  function home(n) { return cell[n.i] != null ? xy(cell[n.i]) : { x: 360 + n.i * 141, y: 612 }; }
  function next() { for (var i = 0; i < 5; i++) if (cell[i] == null) return i; return -1; }
  function light() { var q = next(); C.forEach(function (n) { n.html(card(n.k, face, { lit: !over && n.i === q })); n.lock = over || (cell[n.i] == null && n.i !== q); }); }
  function settle() { C.forEach(function (n) { var h = home(n); n.setHome && n.setHome(h.x, h.y); n.to({ x: h.x, y: h.y, rot: 0 }, 220, 'out'); }); light(); }
  function read(k) { if (!card_) return; card_.html(info(k)); card_.pivot(873, 290); card_.set({ sc: .94 }); card_.to({ sc: 1 }, 160, 'back'); }
  function drop(x, y, n) { var b = -1, bd = 92; for (var c = 0; c < 6; c++) { var p = xy(c), d = Math.hypot(p.x - x, (p.y - y) * 1.2); if (d < bd) { bd = d; b = c; } } var old = cell[n.i]; if (b < 0) delete cell[n.i]; else { C.forEach(function (m) { if (m !== n && cell[m.i] === b) { if (old != null) cell[m.i] = old; else delete cell[m.i]; } }); cell[n.i] = b; } settle(); return true; }
  /* a wobble that does not touch x: n.shake() ends by putting x back, and would undo a move made by solve() */
  function jig(n) { s.tween(360, function (k) { n.set({ rot: Math.sin(k * 25) * 5 * (1 - k) }); }, 'lin'); }
  function who(c) { for (var i in cell) if (cell[i] === c) return C[i].k; return null; }
  function flip() { face = 'back'; C.forEach(function (n, i) { s.wait(i * 130).then(function () { s.sfx.paper(); return n.to({ sx: .03 }, 130, 'in'); }).then(function () { n.html(card(n.k, 'back')); return n.to({ sx: 1 }, 160, 'out'); }); }); top.html(['Na', 'Si', 'Cl'].map(function (k) { return put(k, card(k, 'back')); }).join('')); }
  var FAM = { Na: 'a', K: 'a', Rb: 'a', Si: 'b', Sn: 'b', Cl: 'c', Br: 'c', I: 'c' }, COL = ['a', 'b', 'c'];
  return { tall: true, alt: 'Five cards lie in a line on the table, lightest to heaviest: potassium, bromine, rubidium, tin, iodine. They turn over to show how each element looks and reacts. The rack has six free holes below sodium, silicon and chlorine.',
    say: function () { flip(); t.at(764, 250, 'f'); t.look(520, 240); },
    task: function () { face = 'back'; t.pose('rest'); exit(s, t, 1150); card_ = s.add(info('K'), 'act'); card_.pop(); C.forEach(function (n) { n.set({ sx: 1 }); s.drag(n, { drop: drop, key: 49, label: EL[n.k].n + ' card', start: function () { read(n.k); } }); n.el.addEventListener('click', function () { read(n.k); }); n.el.addEventListener('focus', function () { read(n.k); }); }); settle(); ['Na', 'Si', 'Cl'].forEach(function (k) { var p = at(k); s.tap({ x: p.x - 70, y: p.y - 45, w: 140, h: 90 }, 'Read the ' + EL[k].n + ' card', function () { read(k); }, { ring: false, keep: true, noauto: true }); }); },
    build: { label: 'Done', mount: function (w) { w.text('Drag the lit card to a hole. Tap any card to read it.'); },
      check: function () { var q = next(), i, bad = []; if (q >= 0) { jig(C[q]); return null; } for (i = 0; i < 6; i++) if (who(i) && FAM[who(i)] !== COL[i % 3]) bad.push(who(i)); C.forEach(function (n) { if (bad.indexOf(n.k) >= 0) jig(n); });
        if (!who(5)) return 2; if (who(1) === 'Br') return 0; if (who(4) === 'I' && who(5) === 'Sn') return 1; if (bad.length) return 'Look at ' + EL[bad[0]].n + '. Does it react like the top card in its column?';
        if (who(0) !== 'K') return 'Every column matches. But potassium is the lightest of the five, so it comes before rubidium.'; if (who(1) === 'Sn') return 'Every column matches. But tin, 119, is heavier than bromine, 80. Which one comes first?'; if (who(2) !== 'Br') return 'Every column matches. But bromine is lighter than iodine. Which one comes first?'; return true; },
      solve: function () { cell = { 0: 0, 1: 2, 2: 3, 3: 4, 4: 5 }; over = true; settle(); } },
    right: function () { over = true; settle(); [0, 1, 2].forEach(function (c) { s.wait(250 + c * 260).then(function () { s.sfx.pop(); var g = s.add(K.rect(HX[c] - 76, 187, 152, 298, { s: P.hi, w: 9, r: 8 }), 'fx'); return s.wait(620).then(function () { return g.hide(200); }); }); }); } };
},

/* 4. the gap, and a ruler of masses */
function (s) {
  yard(s); var t = s.actor('Mr Tarn', { x: 940, y: 600, dir: -1, layer: 'mid' }), w = s.actor('Wren', { x: 812, y: 572, dir: -1, layer: 'mid', mood: 'shock', pose: 'rest' });
  s.add(table() + rack()); s.add(full('front')); s.add(glow()); var p = at('gap'), bl = s.add(blank(), 'fg'); bl.set({ x: p.x, y: p.y });
  s.add(K.rect(592, 128, 150, 358, { s: P.accent, w: 8, r: 10 }) + K.tag('group', 665, 112, { size: 30, bg: P.accent, f: P.white }) + K.rect(294, 188, 472, 100, { s: P.blue, w: 8, r: 10 }) + K.tag('period', 826, 238, { size: 30, bg: P.blue, f: P.white }), 'act');
  /* one ruler for both columns: 4 units for each 1 of atomic mass */
  var X = function (v) { return 318 + v * 4; }, q = K.rect(300, 590, 680, 30, { f: P.hi, w: 4, r: 3 }), v; for (v = 0; v <= 160; v += 10) q += K.line(X(v), 620, X(v), v % 50 ? 610 : 602, { w: 3 });
  [['chlorine 35.5', 35.5], ['bromine 80', 80], ['iodine 127', 127]].forEach(function (m) { q += K.text(m[0], X(m[1]), 560, { size: 26 }) + K.path('M' + X(m[1]) + ',568L' + X(m[1]) + ',596', { w: 6 }); });
  [['silicon 28', 28], ['tin 119', 119]].forEach(function (m) { q += K.text(m[0], X(m[1]), 664, { size: 26 }) + K.path('M' + X(m[1]) + ',640L' + X(m[1]) + ',614', { w: 6, s: P.accent }); });
  var ru = s.add(q, 'act'), fl = s.add('', 'fg');
  function flag(v) { var off = v > 164 || v < -2, x = X(off ? (v < 0 ? 0 : 164) : v); fl.html(K.path('M' + x + ',618L' + x + ',682', { w: 6, s: P.blue }) + (off ? K.tag(v < 0 ? '← ' + v : v + ' →', v < 0 ? 340 : 930, 690, { size: 28, bg: P.blue, f: P.white }) : K.tag(String(v), x, 690, { size: 28, bg: P.blue, f: P.white }))); }
  return { tall: true, alt: 'The rack is full except for the middle hole. Row 1: sodium 23, silicon 28, chlorine 35.5. Row 2: potassium 39, an empty hole, bromine 80. Row 3: rubidium 85, tin 119, iodine 127. The right-hand column is labelled group. The top row is labelled period. A ruler shows the masses.',
    enter: function () { s.sfx.pop(); bl.to({ y: p.y - 40, rot: -8, sc: 1.08 }, 260, 'out').then(function () { return bl.to({ y: p.y, rot: 0, sc: 1 }, 420, 'bounce'); }); },
    say: function (j) { if (j === 0) { w.at(752, 400, 'f'); w.look(520, 340); } else { w.mood('think'); w.pose('think'); grab(t, 940, -1, 866, 338, 'f'); t.look(665, 330); } },
    task: function () { t.pose('rest'); },
    number: { say: function (v) { fl.show(); flag(v); s.sfx.drop(); fl.set({ y: -14 }); fl.to({ y: 0 }, 260, 'bounce'); } },
    right: function () { flag(73.5); bl.to({ sx: .03 }, 130).then(function () { bl.html(blank(true)); return bl.to({ sx: 1 }, 180, 'back'); }); w.mood('happy'); w.pose('up'); w.hop(2); t.mood('happy'); } };
},

/* 5. the old test book */
function (s) {
  yard(s); var t = s.actor('Mr Tarn', { x: 946, y: 600, dir: -1, layer: 'mid', pose: 'rest' }), w = s.actor('Wren', { x: 812, y: 572, dir: -1, layer: 'mid', mood: 'happy' });
  s.add(table() + rack()); s.add(full('both')); s.add(glow()); var gp = at('gap'), bl = s.add(blank(true), 'act'); bl.set({ x: gp.x, y: gp.y });
  var cur = 0, put_ = {}, rd = null;
  var bk = s.add(K.path('M282,532C400,524 480,526 506,536C560,524 860,522 998,532L1004,716L276,716Z', { f: P.accent2, pr: 1 }) + K.path('M292,530C400,522 480,526 504,536L504,706L288,706Z', { f: P.white }) + K.path('M504,536C560,524 800,522 950,527L962,546L952,558L974,566L988,574L992,706L504,706Z', { f: P.white }) + K.path('M504,536L504,706', { w: 5 }) + K.fade(506, 540, 22, 160, { dir: 'right', o: .3, gap: 10 }), 'act'), pg = s.add('', 'act'), tb = s.add('', 'act');
  function page(i, d) { cur = i; var j = JARS[i], x = 530, l = function (a, b, y) { var w = K.tw(a, 26); return K.text(a, x, y, { size: 26, a: 'l', f: P.accent }) + K.text(b, x + w + 9, y, { size: 26, a: 'l' }); }; pg.html(l('looks', j.look, 566) + l('in water', j.w, 598) + K.text('joined with chlorine', x, 630, { size: 26, a: 'l', f: P.accent }) + K.text(j.cl + ' chlorine atoms for each atom', x, 661, { size: 26, a: 'l' }) + l('atomic mass', j.m, 693) + K.text('masses rounded', 980, 694, { size: 23.5, a: 'r', weight: 700, o: .8 })); if (d) { s.sfx.paper(); pg.set({ x: d * 40, op: 0 }); pg.to({ x: 0, op: 1 }, 180, 'out'); } tabs(); }
  function tabs() { tb.html(JARS.map(function (j, i) { var x = 298 + (i % 2) * 102, y = 538 + Math.floor(i / 2) * 84; return K.rect(x, y, 98, 80, { f: i === cur ? P.hi : put_[i] == null ? P.paper : P.metal, w: i === cur ? 6 : 4, r: 6 }) + sample(j.k, x + 66, y + 74, .58) + K.text(j.k, x + 22, y + 52, { size: 38, font: 'sign' }); }).join('')); }
  page(0);
  function read(k) { rd.html(info(k, true)); rd.pivot(873, 290); rd.set({ sc: .94 }); rd.to({ sc: 1 }, 160, 'back'); }
  return { tall: true, alt: 'An old test book lies open below the rack. It has results for four jars, P, Q, R and S. Each result says how it looks, what it does in water, how it joins with chlorine, and its atomic mass. The middle hole of the rack is still empty.',
    enter: function () { [bk, pg, tb].forEach(function (n) { n.set({ y: 60 }); n.to({ y: 0 }, 260, 'bounce'); }); s.sfx.thud(); },
    say: function () { w.at(754, 372, 'f'); w.look(371, 336); t.mood('think'); var o = s.add(K.rect(at('K').x - 76, at('K').y - 51, 152, 102, { s: P.accent, w: 8, r: 8 }), 'fx'); s.wait(2600).then(function () { o.hide(300); }); s._k = o; },
    task: function () { if (s._k) s._k.hide(); w.pose('think'); w.mood('think'); w.look(700, 620); t.look(700, 620); rd = s.add(K.tag('Tap any card\nin the rack\nto read it', 873, 232, { size: 29 }), 'act'); rd.pop();
      JARS.forEach(function (j, i) { s.tap({ x: 298 + (i % 2) * 102, y: 538 + Math.floor(i / 2) * 84, w: 98, h: 80 }, 'Read jar ' + j.k, function () { page(i, i > cur ? 1 : -1); }, { ring: false, keep: true, noauto: true }); });
      Object.keys(EL).forEach(function (k) { var p = at(k); s.tap({ x: p.x - 70, y: p.y - 45, w: 140, h: 90 }, 'Read the ' + EL[k].n + ' card', function () { read(k); }, { ring: false, keep: true, noauto: true }); });
      var z = s.add('<rect x="506" y="530" width="486" height="180" fill="transparent"/>', 'ui'), x0 = null; z.el.style.touchAction = 'pan-y'; z.el.addEventListener('pointerdown', function (e) { x0 = e.clientX; try { z.el.setPointerCapture(e.pointerId); } catch (q) {} }); z.el.addEventListener('pointerup', function (e) { if (x0 == null) return; var d = e.clientX - x0; x0 = null; if (Math.abs(d) > 24) page((cur + (d < 0 ? 1 : 3)) % 4, d < 0 ? 1 : -1); }); },
    sort: { keep: true, icons: JARS.map(function (j) { return sample(j.k, 0, 0, 1); }), iconBox: '-56 -114 112 122', place: function (i, b) { if (b == null) { delete put_[i]; return page(i); } put_[i] = b; var n = [0, 1, 2, 3].filter(function (q) { return put_[q] == null; }); if (n.length) page(n[0], 1); else tabs(); } },
    right: function () { [0, 1, 2, 3].forEach(function (i) { put_[i] = i === 3 ? null : 1; }); page(3); var c = s.add(blank(true, { top: 'jar S' }), 'fx'); c.set({ x: 360, y: 640, rot: -12 }); s.wait(150).then(function () { return c.to({ x: gp.x, y: gp.y, rot: 0 }, 520, 'back'); }).then(function () { s.sfx.clank(); s.burst(gp.x + 40, gp.y - 130, 'It fits!'); }); } };
},

/* 6. the label under the lining */
function (s) {
  stores(s); var HY0 = -62; s.add(K.g(rack() + full('both') + glow() + put('gap', blank(true, { top: 'jar S' })), { x: 0, y: HY0 })); var ar = s.add('', 'fx');
  var cb = s.add(cupboard(858, 250, true) + sample('R', 912, 392, .84) + K.tag('R: arsenic', 912, 408, { size: 27 })); s.add(counter(534));
  s.add(sample('P', 350, 536, .62) + K.tag('P: carbon', 350, 566, { size: 27 }) + sample('Q', 520, 536, .62) + K.tag('Q: calcium', 520, 566, { size: 27 }) + sample('S', 664, 536, .62) + K.tag('S: ?', 664, 566, { size: 27 }));
  var t = s.actor('Mr Tarn', { x: 960, y: 690, dir: -1, goggles: true, gloves: true, layer: 'fg', pose: 'rest' }), w = s.actor('Wren', { x: 800, y: 680, dir: 1, layer: 'fg', mood: 'shock' });
  var dr = s.add(K.path('M-62,-26L-46,-48L46,-48L62,-26Z', { f: '#3e2516' }) + K.rect(-62, -26, 124, 46, { f: P.wood, pr: 1 }) + K.rect(-16, -10, 32, 10, { f: P.metal, w: 4 }), 'fg'); dr.set({ x: 800, y: 606 }); w.at(758, 612, 'b', 1); w.at(846, 612, 'f', 1);
  var lb = s.add(K.g(K.path('M-112,-66L104,-70L112,-52L108,64L-106,70L-114,40Z', { f: '#ead9a4', pr: 1 }) + K.text('1872.', 0, -28, { size: 34, font: 'sign' }) + K.text('KEPT EMPTY.', 0, 10, { size: 32, font: 'sign' }) + K.text('NOT FOUND YET.', 0, 48, { size: 29, font: 'sign' }), { x: 872, y: 160 }), 'fx');
  return { alt: 'Inside the Stores. Jar S now has a place in the rack. The labels on three other jars read carbon, calcium and arsenic. Wren has lifted the lining of the empty drawer. An old label under it reads: 1872. Kept empty. Not found yet.',
    enter: function () { lb.set({ x: -70, y: 400, sc: .2 }); lb.to({ x: 0, y: 0, sc: 1 }, 700, 'back'); s.sfx.paper(); },
    say: function () { w.look(872, 160); w.mood('happy'); s.wait(1100).then(function () { t.at(878, 438, 'f'); s.sfx.clank(); cb.html(cupboard(858, 250, false)); }); },
    task: function () { cb.html(cupboard(858, 250, false)); w.mood('think'); t.pose('rest'); },
    model: function () { ar.html(['Si', 'Sn', 'K', 'Br'].map(function (k) { var p = at(k); return K.rect(p.x - 74, p.y + HY0 - 49, 148, 98, { s: P.accent, w: 9, r: 8 }); }).join('')); ar.pop(); w.mood('happy'); w.hop(2); } };
},

/* 7. Mendeleev's gap */
function (s) {
  stores(s); var bk = s.add(K.path('M312,104C440,84 580,88 640,112C700,88 840,84 968,104L976,404L304,404Z', { f: P.accent, pr: 1 }) + K.path('M322,98C440,80 580,84 640,108L640,392C580,372 440,372 322,386Z', { f: P.paper }) + K.path('M958,98C840,80 700,84 640,108L640,392C700,372 840,372 958,386Z', { f: P.paper }) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return K.path('M352,' + (150 + i * 27) + 'C440,' + (136 + i * 27) + ' 540,' + (138 + i * 27) + ' ' + (i % 3 === 2 ? 560 : 612) + ',' + (150 + i * 27), { w: 5, o: .28 }); }).join('') + K.fade(642, 120, 30, 260, { dir: 'right', o: .3, gap: 11 }) + ['silicon', '', 'tin'].map(function (n, i) { return K.rect(690, 110 + i * 70, 170, 70, { f: i === 1 ? P.white : P.sand, w: 5 }) + (n ? K.text(n, 775, 155 + i * 70, { size: 32 }) : ''); }).join('') + K.text('part of the table', 800, 356, { size: 28 }));
  s.add(counter(540)); s.add(sample('S', 640, 542, 1, { tag: 'S', sign: 1, tz: 34 }));
  var t = s.actor('Mr Tarn', { x: 400, y: 702, layer: 'fg', pose: 'pointup' }), w = s.actor('Wren', { x: 880, y: 680, dir: -1, layer: 'fg' }), b = s.actor('Bosun', { x: 1120, y: 300, dir: -1, sc: .8 });
  var lab = s.add(K.tag('GERMANIUM', 0, 0, { size: 30, font: 'sign' }), 'act'); lab.set({ x: 1108, y: 312 }); lab.hide();
  /* chart: your rack, his table, the real thing */
  var cx = [504, 666, 828], rw = [[160, 64], [224, 60], [284, 104]], rn = ['atomic mass', 'colour', 'chlorine atoms\nfor each atom\nof the element'], val = [['about 73.5', 'about 72', '72.6'], ['grey', 'grey', 'grey-white'], ['4', '4', '4']];
  var ch = s.add(K.rect(290, 84, 700, 304, { f: P.white, pr: 1, r: 4 }) + K.rect(290, 84, 700, 76, { f: P.ink, r: 4 }) + K.text('Your\nrack', cx[0] + 81, 116, { size: 28, f: P.hi, lh: 32 }) + K.text('Mendeleev,\n1871', cx[1] + 81, 116, { size: 27, f: P.hi, lh: 32 }) + K.text('Germanium,\nfound 1886', cx[2] + 81, 116, { size: 27, f: P.hi, lh: 32 }) + cx.map(function (x) { return K.line(x, 160, x, 388, { w: 4 }) + K.line(x, 94, x, 150, { s: P.paper, w: 3, o: .6 }); }).join('') + rw.map(function (r, i) { return (i ? K.line(290, r[0], 990, r[0], { w: 4 }) : '') + (i < 2 ? K.text(rn[i], 302, r[0] + r[1] / 2 + 10, { size: 28, a: 'l' }) : K.text(rn[i], 302, r[0] + 30, { size: 26, a: 'l', lh: 31 })); }).join('') + rw.map(function (r, i) { return '<g class="r' + i + '">' + cx.map(function (x) { return K.rect(x + 8, r[0] + 8, 146, r[1] - 16, { f: P.sand, w: 3, r: 4 }); }).join('') + '</g>'; }).join(''), 'mid'); ch.hide();
  return { alt: 'A big old book shows part of a printed table. Silicon is above a blank space, and tin is below it. Jar S stands on the counter.',
    say: function (j) { if (j === 1) { w.mood('happy'); w.pose('up'); w.hop(2); t.pose('rest'); lab.show(); lab.to({ x: 760, y: 470 }, 950, 'io').then(function () { s.sfx.paper(); return lab.to({ x: 640, y: 516 }, 240, 'in'); }); b.fly(772, 440, 950).then(function () { b.fly(1100, 300, 900); }); } else t.look(775, 200); },
    do: function (done) { lab.show(); lab.set({ x: 640, y: 516 }); w.pose('rest'); bk.hide(220); ch.show(); ch.set({ x: 900 }); ch.to({ x: 0 }, 420, 'out'); var left = 3; rw.forEach(function (r, i) { s.tap({ x: 290, y: r[0], w: 700, h: r[1], r: 27 }, 'Compare the row: ' + rn[i].replace(/\n/g, ' '), function () { var g = ch.q('.r' + i); g.innerHTML = ''; val[i].forEach(function (v, j) { s.wait(j * 260).then(function () { s.sfx.pop(); var n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.innerHTML = T(v, cx[j] + 81, r[0] + r[1] / 2 + 11, 32, 146, { f: j === 1 ? P.accent : P.ink }); g.appendChild(n); }); }); if (!--left) { t.mood('happy'); w.hop(1); s.wait(1900).then(done); } }); }); } };
},

/* 8. the museum's gap */
function (s) {
  s.bg('stores', L.inside({ lamp: false })); function box(x, y, n, a, f) { return K.rect(x, y, 226, 104, { f: f || P.white, pr: 1, r: 4 }) + K.text(n, x + 113, y + 34, { size: 30 }) + (a === '?' ? K.text('?', x + 113, y + 88, { size: 50, f: P.accent }) : a.map(function (t, i) { return T(t, x + 113, y + 64 + i * 29, 26, 212, { weight: 700 }); }).join('')); }
  s.add(box(534, 84, 'calcium', ['bubbles steadily', 'in water']) + box(300, 192, 'rubidium', ['reacts violently', 'with water']) + box(534, 300, 'barium', ['bubbles quickly', 'in water'])); var sr = s.add(box(534, 192, 'strontium', '?', P.hi));
  s.add(K.path('M768,90L784,90L784,398L768,398', { s: P.accent, w: 7 }) + K.tag('group', 838, 318, { size: 30, bg: P.accent, f: P.white }));
  s.add(K.board(800, 84, 190, 186, { f: '#ead9a4', pins: 1, size: 26, a: 'c', lh: 30, lines: ['Strontium.', 'Our card has', 'lost its water', 'test. Can', 'you help?'] }));
  s.add(counter(530)); s.add(bowl(640, 532, 1)); var sc = s.add(K.rect(540, 418, 200, 116, { f: '#ffffff44', w: 5 }) + K.path('M560,440L596,428M560,470L640,436', { s: '#fff', w: 6, o: .8 }) + K.path('M534,536L560,536M720,536L746,536', { w: 9 }), 'act');
  var j = s.add(sample('Sr', 800, 532, .84), 'act'), t = s.actor('Mr Tarn', { x: 938, y: 684, dir: -1, goggles: true, gloves: true, layer: 'fg', pose: 'rest' }), w = s.actor('Wren', { x: 344, y: 674, goggles: true, layer: 'fg', mood: 'think', pose: 'think' }), live = [], ps = null, thb = null;
  s.add(K.g(K.rect(-70, -76, 140, 76, { f: '#c99a5c', pr: 1 }) + K.path('M-70,-76L-96,-104L-20,-104L0,-76L20,-104L96,-104L70,-76', { f: '#dcb277' }) + K.path('M0,-76L0,0M-70,-40L70,-40', { w: 4 }), { x: 1130, y: 560 }));
  function clear() { live.forEach(function (b) { b.end ? b.end() : b.del(); }); live = []; if (ps) { ps.del(); ps = null; } if (thb) { thb.del(); thb = null; } }
  /* two framed pictures from the museum, so the pupil can compare speeds */
  function frame(x, n, b) { live.push(s.add(K.rect(x - 66, 412, 132, 120, { f: P.white, pr: 1, r: 4 }) + bowl(x, 496, .66) + K.path('M' + (x - 9) + ',492l3,-9l9,-3l7,6l-1,6z', { f: '#cdd5d8', w: 3 }) + K.text(n, x, 523, { size: 26 }), 'act')); live.push(bubbler(s, x, 484, 30, 28, b, 'act')); }
  function real(now) { ps = s.add(K.path('M-11,6L-9,-7L4,-11L13,-2L10,7Z', { f: '#d8d6bd', w: 4 }), 'mid'); j.hide(); if (now) { ps.set({ x: 640, y: 520 }); t.pose('rest'); live.push(bubbler(s, 640, 508, 44, 34, 9, 'mid')); frame(474, 'calcium', 4); frame(806, 'barium', 20); return; } t.at(700, 420, 'f', 150); ps.set({ x: 690, y: 420 }); return ps.to({ x: 640, y: 440 }, 160).then(function () { t.pose('rest', 400); return ps.to({ y: 520 }, 320, 'in'); }).then(function () { s.sfx.splash(); s.sfx.fizz(); live.push(bubbler(s, 640, 508, 44, 34, 9, 'mid')); return s.wait(180); }).then(function () { frame(474, 'calcium', 4); frame(806, 'barium', 20); return s.wait(620); }); }
  return { alt: 'Four boxes. One column, labelled group, has calcium on top, which bubbles steadily in water, then strontium with a question mark, then barium, which bubbles quickly in water. To the left of strontium is rubidium, which reacts violently with water. A bowl of water stands behind a safety screen. Nothing is in it.',
    say: function () { w.mood('happy'); w.pose('pointup'); w.look(640, 250); s.wait(700).then(function () { w.look(640, 90); return s.wait(500); }).then(function () { w.look(640, 380); }); },
    task: function () { w.pose('think'); w.look(640, 250); },
    choose: function (i, o, shown) { clear(); j.show(); if (shown) return real(true); var w0 = Promise.resolve(); if (i === 0) { thb = thought(s, 466, 462, 64, rx('Rb', 0, 10, 1.1)); w.mood('shock'); w.pose('cover'); w0 = s.wait(600); } if (i === 1) { thb = thought(s, 466, 462, 64, K.g(bowl(0, 34, .62) + [[-10, 14], [4, 2], [12, 18], [-4, -2]].map(function (q) { return K.circ(q[0], q[1], 5, { f: '#fff', w: 3 }); }).join('') + K.text('calcium', 0, -24, { size: 25 }))); w0 = s.wait(700); } return w0.then(function () { if (thb) { thb.del(); thb = null; } w.mood('calm'); w.pose('rest'); return real(); }); },
    right: function () { sr.html(box(534, 192, 'strontium', ['bubbles at a speed', 'between these two'], P.hi)); sr.pop(); w.mood('happy'); w.pose('up'); w.hop(2); t.mood('happy'); } };
},

/* 9. open again */
function (s) {
  s.bg('open', L.inside({ lamp: false })); var dy = -54; s.add(K.g(rack() + full('front'), { x: 0, y: dy }));
  var b = s.actor('Bosun', { x: 700, y: 88, dir: -1, sc: .55 }); s.add(K.path('M616,74L672,74L664,88L624,88Z', { f: P.blue, w: 4 }) + K.path('M622,74q22,-16 44,0', { f: '#c9a14a', w: 4 }));
  s.add(K.rect(812, 600, 150, 20, { f: P.wood, pr: 1 }) + K.path('M830,620l-8,60M944,620l8,60', { w: 12 }), 'mid');
  var w = s.actor('Wren', { x: 880, y: 602, dir: -1, mood: 'happy', pose: 'up' });
  [[346, 1, 'short', '#5a3820', P.blue, 2, 'beanie'], [492, 0, 'bob', '#d8d2c8', P.rose, 1, ''], [640, 1, 'pony', '#7a3f24', P.green, 4, '']].forEach(function (q, i) { var a = s.actor('Extra' + i, { x: q[0], y: 760, layer: 'fg', pose: 'carry', mood: i === 1 ? 'happy' : 'calm', look: { h: 'adult', skin: q[1], hair: q[2], hc: q[3], top: 'cardigan', tc: q[4], legs: '#3f4a5a', boots: '#3a2420', hat: q[6], hatc: P.accent2, voice: 1 } }); a.hold(K.path('M-34,0L34,0L26,36L-26,36Z', { f: '#c99a5c', w: 5 }) + K.path('M-30,0C-26,-36 26,-36 30,0', { w: 5 }) + K.path('M-30,12L30,12M-28,24L28,24', { w: 3, o: .5 }), { x: -8, y: 6 }); });
  /* the full drawer, held up by Wren: jar S, its label back on */
  var d = s.add(K.path('M-92,-12L-72,-44L72,-44L92,-12Z', { f: '#3e2516' }) + sample('S', 0, -14, 1.16) + K.tag('GERMANIUM', 0, -50, { size: 29, font: 'sign' }) + K.rect(-92, -12, 184, 74, { f: P.wood, pr: 1, r: 4 }) + K.rect(-82, -2, 164, 44, { f: P.white, w: 4, r: 4 }) + K.text('about 73.5', 0, 31, { size: 31 }) + K.rect(-20, 46, 40, 10, { f: P.metal, w: 4, r: 4 }), 'fx'); d.set({ x: 868, y: 330 }); w.at(826, 398, 'f', 1); w.at(914, 398, 'b', 1);
  return { alt: 'The Stores is open again. People queue with baskets. The rack is back on the wall. Wren holds up the last drawer. In it is a sealed jar labelled germanium, and a card that reads about 73.5.',
    enter: function () { s.sfx.bell(); }, say: function () { w.look(868, 280); b.hop(1); },
    do: function (done) { s.tap({ x: 776, y: 190, w: 184, h: 204 }, 'The full drawer', function () { w.pose('point'); d.front(); d.to({ x: HX[1], y: HY[1] + dy + 6, sc: .74 }, 650, 'io').then(function () { s.sfx.clank(); d.html(K.rect(-98, -66, 196, 122, { f: P.white, w: 5, r: 8 }) + K.text('germanium', 0, -30, { size: 33 }) + sample('S', -48, 48, .64) + K.text('about\n73.5', 34, 6, { size: 35, lh: 35 })); s.burst(HX[1] + 10, 170, 'Home!'); w.pose('up'); w.hop(2); b.hop(2); s.confetti(518, 300, 20); return s.wait(1300); }).then(done); }); } };
}
] }
,

/* =============== CHAPTER 2 =============== */
2: { beats: [

/* 1. the sale */
function (s) {
  museum(s); var fc = s.add(fume(0)); s.add(plinth(626, 500, 122)); s.add(tin(626, 502));
  var p = s.actor('Mr Pike', { x: 400, y: 664, mood: 'happy', pose: 'hips' }), w = s.actor('Wren', { x: 774, y: 660, dir: -1, mood: 'shock', pose: 'up' }), t = s.actor('Mr Tarn', { x: 1190, y: 676, dir: -1, goggles: true, gloves: true, layer: 'fg' });
  var j = s.add(sample('X', 0, 0, .96), 'act'); j.set({ x: 488, y: 446 }); p.at(488, 452, 'f', 1);
  return { alt: 'A small museum in the Stores. A cheerful man in a bright orange coat holds up a sealed glass jar of pale green gas. A money tin reads: museum fund, 200 pounds. A fume cupboard stands on the right.',
    say: function (k) { if (k === 0) { p.look(700, 420); j.to({ y: 434 }, 160).then(function () { j.to({ y: 446 }, 240, 'bounce'); }); } else { w.pose('think'); w.mood('think'); w.look(640, 470); } },
    do: function (done) { w.look(488, 400); s.tap({ x: 488, y: 396, r: 62 }, 'The jar', function () { t.walk(596).then(function () { t.pose('carry'); p.mood('shock'); p.pose('rest'); w.mood('worried'); s.sfx.clank(); return j.to({ x: 516, y: 470 }, 200); }).then(function () { j.hide(); t.hold(sample('X', 0, 4, .96)); t.at(650, 480, 'f'); t.at(630, 480, 'b'); w.walk(494, { face: 1 }); return t.walk(800, { face: 1 }); }).then(function () { t.at(900, 420, 'f', 260); return s.wait(260); }).then(function () { t.hold(''); fc.html(fume(1, 1)); s.sfx.clank(); t.pose('rest'); return s.wait(260); }).then(function () { fc.html(fume(2, 1)); s.sfx.thud(); return s.wait(1100); }).then(done); }); } };
},

/* 2. the chart of melting points */
function (s) {
  museum(s); s.add(fume(2, 1)); var ch = s.add(melt('?'), 'act'); ch.pivot(290, 80); ch.set({ sc: .8 });
  var p = s.actor('Mr Pike', { x: 912, y: 696, dir: -1, mood: 'proud', pose: 'arms', layer: 'fg' }), t = s.actor('Mr Tarn', { x: 742, y: 768, dir: -1, layer: 'fg', pose: 'rest' }), dot = null, v = null;
  function draw() { dot.html((v == null ? '' : K.g(K.tag(num(v) + ' °C', 782, 142, { size: 34, bg: P.hi }), { x: -900, y: -MY(v) })) + K.circ(0, 0, 50, { f: 'transparent', w: 0 }) + K.circ(0, 0, 25, { f: v == null ? P.white : P.accent, w: 5, dash: v == null ? '8 7' : '' }) + (v == null ? K.text('?', 0, 12, { size: 34 }) : K.path('M-8,-5L0,-14L8,-5M-8,5L0,14L8,5', { s: P.white, w: 4 }))); }
  function set(n) { v = K.clamp(Math.round(n / 5) * 5, -150, 350); AST = v; dot.set({ x: 900, y: MY(v) }); draw(); }
  return { tall: true, alt: 'A chart of melting point in degrees Celsius, going down Group 7. Chlorine is at minus 101, bromine at minus 7, iodine at 114. Astatine has only a question mark. A dashed line marks the room today, 20 degrees. Above the line: still solid. Below the line: already melted.',
    enter: function () { ch.set({ sy: .05 }); ch.to({ sy: .8 }, 520, 'out'); s.sfx.paper(); },
    say: function (j) { if (j === 1) { ch.set({ sc: .8 }); t.pose('pointup'); t.look(700, 300); p.mood('calm'); } else p.look(700, 300); },
    task: function () { exit(s, p, 1180); exit(s, t, 1120); ch.html(melt('')); ch.set({ sy: .8 }); ch.to({ sc: 1 }, 320, 'out'); dot = s.add('', 'fx'); dot.set({ x: 900, y: 462 }); draw(); dot.pop(); s.drag(dot, { x0: 900, x1: 900, y0: 114, y1: 490, key: 7.52, label: 'Astatine dot. Use the up and down arrow keys.', move: function (x, y) { set(-150 + (490 - y) / 376 * 500); } }); },
    build: { label: 'Done', mount: function (w) { w.text('Drag the astatine dot up its line.'); },
      check: function () { if (v == null) { dot.shake(); return null; } if (v > 130) return true; dot.shake(); return v >= 110 ? 0 : v < 20 ? 1 : 2; },
      solve: function () { dot.lock = true; set(235); } },
    right: function () { dot.lock = true; var d = [[760, MY(114)], [900, MY(v)]], g = s.add(K.pline(d, { s: P.accent, w: 6, dash: '4 13' }), 'fg'); g.hide(); g.show(400); s.sfx.ok(); } };
},

/* 3. three strips of test paper */
function (s) {
  museum(s); s.add(fume(2, 1)); var ch = s.add(melt('dot'), 'act'); ch.pivot(290, 80); ch.set({ sc: .8 });
  var box = s.add(strips(), 'act'); box.pivot(290, 80); box.set({ sc: .8 }); box.hide(); var bd = s.add('', 'fx');
  var p = s.actor('Mr Pike', { x: 912, y: 696, dir: 1, mood: 'shock', pose: 'think', layer: 'fg' }), t = s.actor('Mr Tarn', { x: 742, y: 772, dir: -1, layer: 'fg', goggles: true, gloves: true, pose: 'rest' });
  var ROW = [1, 0, 2];
  return { tall: true, alt: 'Three rows of test paper behind the glass of the fume cupboard, at the start, soon after, and later. Bromine: yellow, red, white. Chlorine: yellow, white, white. Iodine: yellow, stained brown, stained brown. Mr Tarn wears goggles and gloves.',
    say: function (j) { if (j === 0) { p.look(920, 320); t.look(920, 320); t.turn(1); } else { t.turn(-1); t.pose('pointup'); p.turn(-1); p.mood('calm'); ch.to({ x: -760 }, 420, 'in').then(function () { ch.hide(); }); box.show(); box.qa('.c1,.c2').forEach(function (e) { e.setAttribute('opacity', 0); }); s.sfx.pour(); s.wait(1100).then(function () { box.qa('.c1').forEach(function (e) { e.setAttribute('opacity', 1); }); s.sfx.pop(); return s.wait(1100); }).then(function () { box.qa('.c2').forEach(function (e) { e.setAttribute('opacity', 1); }); s.sfx.pop(); }); } },
    task: function () { ch.hide(); box.show(); box.qa('.c1,.c2').forEach(function (e) { e.setAttribute('opacity', 1); }); box.to({ sc: 1 }, 320, 'out'); exit(s, p, 1180); exit(s, t, 1110); },
    order: { place: function (seq) { bd.html(seq.map(function (c, i) { return c < 3 ? K.circ(947, 199 + ROW[c] * 80, 21, { f: P.hi, w: 5 }) + K.text(i + 1, 947, 209 + ROW[c] * 80, { size: 30 }) : ''; }).join('')); },
      slip: function (q) { var at = function (c) { return q.indexOf(c); }; if (at(2) < at(1) && at(1) < at(0)) return 0; if (at(0) < at(1) && at(1) < at(2) && at(3) < at(2)) return 1; return -1; } },
    right: function () { s.confetti(640, 200, 18); } };
},

/* 4. two groups, two trends */
function (s) {
  museum(s); s.add(fume(2, 1)); var b = s.add(groups(), 'act'), fx = s.add('', 'fx'); b.pivot(290, 80); b.set({ sc: .8 });
  var p = s.actor('Mr Pike', { x: 352, y: 706, mood: 'proud', layer: 'fg', pose: 'rest' }), w = s.actor('Wren', { x: 908, y: 690, dir: -1, mood: 'worried', pose: 'think', layer: 'fg' });
  return { tall: true, alt: 'Two columns. Group 1, top to bottom: lithium fizzes gently in water, sodium fizzes fast, potassium bursts into lilac flames. Group 7, top to bottom: chlorine, bromine and iodine, each with its row of test strips, then astatine with a question mark.',
    say: function () { grab(p, 352, 1, 410, 436, 'f'); p.look(440, 300); var o = s.add(K.rect(287, 114, 267, 70, { s: P.accent, w: 7, r: 6 }), 'fx'); s.wait(1500).then(function () { s.sfx.tap(); return o.to({ y: 136 }, 300); }).then(function () { return s.wait(1400); }).then(function () { o.hide(200); }); s._o = o; w.look(640, 240); },
    task: function () { if (s._o) s._o.hide(); b.to({ sc: 1 }, 320, 'out'); exit(s, p, 20); exit(s, w, 1150); },
    choose: function (i, o, shown) { fx.html(''); fx.set({ op: 1 }); b.html(groups());
      if (i === 0) { b.html(groups(1)); s.sfx.pop(); return s.wait(shown ? 1 : 900); }
      if (i === 1) { fx.html(K.rect(286, 462, 708, 89, { s: P.hi, w: 8, dash: '14 12', r: 8 }) + K.text('?', 453, 524, { size: 50, f: P.hi })); fx.shake(); return s.wait(950).then(function () { fx.html(K.rect(626, 76, 368, 476, { s: P.accent, w: 9, r: 8 })); s.sfx.pop(); return s.wait(850); }); }
      fx.html(K.rect(630, 211, 360, 81, { f: P.white, w: 6, dash: '14 12', r: 6 }) + K.text('chlorine', 646, 240, { size: 28, a: 'l' }) + [0, 1, 2].map(function (q) { return paper(644 + q * 114, 247, 108, 38, 'y', 26); }).join('')); return s.wait(950).then(function () { fx.html(K.rect(626, 207, 368, 89, { s: P.accent, w: 9, r: 8 })); s.sfx.fizz(); return s.wait(850); }); },
    right: function () { b.html(groups(1)); fx.html(''); } };
},

/* 5. tea, and a note */
function (s) {
  museum(s, 'tea'); s.add(fume(2, 1)); s.add(K.path('M484,662L484,596L398,596L398,662M484,600L492,470', { w: 15 }) + K.path('M484,662L484,596L398,596L398,662M484,600L492,470', { w: 7, s: P.wood }), 'mid');
  var note = s.add(K.g(K.rect(-180, -92, 360, 184, { f: P.white, pr: 1, r: 3 }) + K.text('To the man on the boat:', 0, -50, { size: 29 }) + [0, 1, 2].map(function (i) { return K.line(-150, -4 + i * 36, 150, -4 + i * 36, { w: 3, o: .35 }); }).join(''), { x: 620, y: 196 })), st = s.add('', 'fx');
  var p = s.actor('Mr Pike', { x: 430, y: 662, dir: -1, sit: true, mood: 'sad' }), w = s.actor('Wren', { x: 318, y: 664, mood: 'happy' }), t = s.actor('Mr Tarn', { x: 920, y: 696, dir: -1, pose: 'rest', layer: 'fg' });
  s.add(K.table(530, 520, 320, 142), 'fg'); s.add([['Cl', 'chlorine'], ['Br', 'bromine'], ['I', 'iodine']].map(function (q, i) { return K.g(K.rect(-52, -142, 104, 142, { f: P.white, pr: 1, r: 4 }) + sample(q[0], 0, -42, .84) + T(q[1], 0, -13, 27, 98), { x: 580 + i * 110, y: 520 }); }).join(''), 'fg');
  var cup = s.add(K.path('M-20,-22L20,-22C20,-4 12,2 0,2C-12,2 -20,-4 -20,-22Z', { f: P.white, w: 4 }) + K.path('M20,-18q12,4 -4,12', { w: 4 }) + K.ell(0, -22, 20, 4, { f: '#a5662e', w: 3 }) + K.path('M-4,-32q-6,-8 0,-16t0,-16', { s: P.paper, w: 5, cls: 'steam' }), 'fg'); cup.set({ x: 396, y: 566 }); p.at(404, 566, 'f', 1); p.at(420, 566, 'b', 1);
  w.hold(K.path('M-24,-20C-32,8 -18,18 0,18C18,18 32,8 24,-20Z', { f: P.blue, w: 5 }) + K.path('M24,-8L42,-18M-24,-12C-46,-16 -46,10 -26,8', { w: 6 }) + K.path('M-12,-22q12,-10 24,0', { f: P.blue, w: 4 }), { x: 12, y: 4, rot: 24 }); w.at(352, 520, 'f', 1);
  var tea = s.add(K.path('M400,516Q402,530 400,542', { s: '#a5662e', w: 6 }), 'fg'); tea.hide();
  return { alt: 'Mr Pike sits on a chair with a cup of tea from Wren. Cards on the table show chlorine, a pale green gas, bromine, a red-brown liquid, and iodine, a dark grey solid. The jar of green gas is still locked in the fume cupboard. A blank note waits on the wall.',
    enter: function () { tea.show(); s.sfx.pour(); s.wait(1300).then(function () { tea.hide(); w.pose('rest'); }); }, say: function (j) { if (j === 0) { p.look(330, 700); } else { t.at(806, 482, 'f'); t.look(580, 440); p.look(330, 560); } },
    task: function () { t.pose('rest'); t.look(620, 200); w.look(620, 200); }, model: function () { st.html(K.rect(-150, -34, 300, 68, { f: P.white, s: P.red, w: 8, r: 6 }) + K.text('NOT ASTATINE', 0, 16, { size: 42, font: 'sign', f: P.red })); st.set({ x: 620, y: 226, rot: -7, sc: 2.2, op: 0 }); st.to({ sc: 1, op: 1 }, 220, 'in').then(function () { s.sfx.stamp(); s.quake(6, 220); }); p.mood('calm'); w.hop(2); } };
},

/* 6. an empty stand */
function (s) {
  museum(s, 'stand'); s.add(fume(2, 1)); s.add(stand(722, 430)); s.add(K.path('M418,580l-8,74M526,580l8,74', { w: 12 }) + K.rect(397, 562, 150, 20, { f: P.wood, pr: 1 })); var w = s.actor('Wren', { x: 472, y: 564, mood: 'happy' }), t = s.actor('Mr Tarn', { x: 958, y: 694, dir: -1, layer: 'fg', pose: 'rest' });
  var c = s.add(astCard(), 'fx'); c.set({ x: 472, y: 528, sc: .86 }); w.at(424, 476, 'b', 1); w.at(520, 476, 'f', 1);
  return { alt: 'In the museum there is an empty glass stand. Wren holds up a card for it. The card reads: Astatine. Our prediction: a solid, less reactive than iodine.',
    say: function (j) { if (j === 0) { w.look(946, 420); } else { w.mood('sad'); t.look(460, 400); t.pose('shrug'); } },
    do: function (done) { t.pose('rest'); s.tap({ x: 314, y: 470, w: 316, h: 116 }, 'The card', function () { w.pose('up'); c.to({ x: 706, y: 506, rot: 0, sc: 1 }, 620, 'back').then(function () { s.sfx.clank(); w.mood('happy'); w.pose('wave'); t.mood('proud'); t.pose('wave'); return s.wait(1300); }).then(done); }); } };
},

/* 7. the krypton balloon */
function (s) {
  hall(s); var ch = s.add(gases(0)), p = s.actor('Mr Pike', { x: 892, y: 660, dir: -1, mood: 'happy' }), b = s.add(balloon(), 'fg'), gh = null, DOWN = { x: 858, y: 628 };
  function hug() { b.hide(); p.at(822, 590, 'f', 1); p.at(934, 592, 'b', 1); p.hold(balloon(), { x: 56, y: -46 }); p.mood('happy'); } hug();
  function fall() { var h = p.handXY('f'); p.hold(''); b.show(); b.set({ x: h[0] + 56, y: h[1] - 46, sx: 1, sy: 1, rot: 0 }); p.pose('shrug'); return b.to(DOWN, 480, 'in').then(function () { s.sfx.thud(); p.mood('shock'); b.set({ sx: 1.14, sy: .84, y: DOWN.y + 8 }); return b.to({ sx: 1, sy: 1, y: DOWN.y - 20 }, 150, 'out'); }).then(function () { return b.to({ y: DOWN.y }, 170, 'in'); }).then(function () { s.burst(886, 270, 'Thud.'); p.hop(1); return s.wait(450); }); }
  return { tall: true, alt: 'A bar chart of the mass of one litre of gas, in grams. Helium 0.2, neon 0.9, argon 1.8. Krypton has a question mark and no bar. A dashed line at 1.3 is labelled air. Mr Pike hugs a fat balloon labelled krypton with both arms.',
    say: function () { p.look(640, 200); p.hop(1); }, task: function () { p.look(560, 400); },
    choose: function (i, o, shown) { if (gh) { gh.del(); gh = null; } if (shown) { p.hold(''); b.show(); b.set({ x: DOWN.x, y: DOWN.y, sx: 1, sy: 1 }); p.pose('shrug'); return; } hug(); var w0 = Promise.resolve();
      if (i === 0) { gh = s.add(K.g(K.path('M0,-76C48,-76 68,-40 64,-6C58,36 20,62 0,68C-20,62 -58,36 -64,-6C-68,-40 -48,-76 0,-76Z', { f: '#ffffff88', w: 5, dash: '12 10' }) + K.path('M0,70q10,24 -4,46', { w: 4, dash: '8 8' })), 'fx'); gh.set({ x: 870, y: 500 }); w0 = gh.to({ y: 170 }, 620, 'out'); }
      if (i === 2) { gh = thought(s, 870, 250, 66, K.text('?', 0, 30, { size: 88, font: 'sign' })); w0 = s.wait(700); }
      return w0.then(function () { if (gh) { gh.hide(150); } return fall(); }); },
    right: function () { s.tween(700, function (k) { ch.html(gases(k)); }, 'out').then(function () { ch.html(gases(1)); s.sfx.pop(); }); p.mood('worried'); } };
},

/* 8. no sale */
function (s) {
  hall(s, 'cake'); s.add(K.shelf(296, 336, 318, cake(358, 336) + tin(514, 338))); s.add(stand(690, 430)); var c = s.add(astCard()); c.set({ x: 690, y: 506 });
  var b = s.actor('Bosun', { x: 690, y: 300, dir: -1, sc: .82 }), p = s.actor('Mr Pike', { x: 410, y: 690, mood: 'happy', layer: 'fg' }), w = s.actor('Wren', { x: 942, y: 672, dir: -1, mood: 'happy', layer: 'fg' }); var bl = s.add(balloon(), 'fg'); bl.set({ x: 566, y: 648, rot: 12 });
  p.hold(K.ell(0, 0, 34, 8, { f: P.white, w: 4 }) + K.path('M-24,-4L-20,-34L24,-26L22,-2Z', { f: '#f0c77a', w: 4 }) + K.path('M-20,-34L24,-26L23,-14L-22,-20Z', { f: P.rose, w: 4 }) + K.circ(2, -38, 6, { f: P.red, w: 3 }), { hand: 'b', x: -6, y: -8 }); p.at(350, 556, 'b', 1);
  return { alt: 'The balloon lies on the floor by Mr Pike. He laughs and buys a slice of cake. The tin still reads 200 pounds. Bosun the parrot sits on top of the empty stand.',
    enter: function () { p.at(470, 470, 'f', 1); var co = s.add(K.circ(0, 0, 13, { f: P.hi, w: 4 }) + K.line(0, -5, 0, 5, { w: 3 }), 'fx'); s.tween(700, function (k) { co.set({ x: 470 + 50 * k, y: 460 - 220 * Math.sin(k * 2.35) + 0 * k, rot: k * 360 }); }, 'lin').then(function () { s.sfx.coin(); co.del(); p.pose({ f: [.12, .9] }); }); },
    say: function (j) { if (j === 0) { b.pose('flap'); b.hop(3); s.wait(900).then(function () { b.pose('rest'); }); p.look(706, 240); } else { b.pose('rest'); w.pose('up'); w.hop(2); } },
    do: function (done) { w.pose('rest'); s.tap({ x: 624, y: 300, w: 132, h: 132 }, 'The empty stand', function () { s.sfx.clank(); b.pose('flap'); b.fly(690, 222, 350).then(function () { return b.fly(690, 300, 350); }); s.confetti(690, 380, 24); w.pose('up'); w.hop(2); p.hop(2); s.burst(820, 230, 'No sale!').then(function () { return s.wait(300); }).then(done); }); } };
}
] } });

/* ---- chapter 2 pieces ---- */
var AST = null;
function num(v) { return String(v).replace('-', '−'); }
function frame_(x, y, w, h, inside) { return K.rect(x - 12, y - 12, w + 24, h + 24, { f: P.wood2, pr: 1 }) + K.rect(x, y, w, h, { f: P.paper }) + inside; }
function fossil(x, y, s) { return K.g(K.circ(0, 0, 40, { f: P.stone, pr: 1 }) + K.path('M0,0c8,-10 20,2 10,14c-14,12 -34,-2 -28,-22c8,-22 42,-18 46,8c0,26 -28,36 -46,24', { w: 5 }), { x: x, y: y, sc: s }); }
function museum(s, key) { s.bg(key || 'museum', K.room({ wall: '#dfae78', low: '#a4563a' }) + K.path('M-40,40L1320,40', { w: 10 }) + K.path('M-40,40L1320,40', { s: P.hi, w: 4 }) + frame_(60, 120, 150, 120, K.rect(60, 120, 150, 120, { f: P.sky }) + K.path('M62,238L110,160L128,166L150,160L206,238Z', { f: P.far }) + K.circ(184, 144, 12, { f: P.hi, w: 4 })) + plinth(130, 460, 130) + fossil(130, 418, 1) + K.path('M56,460L56,356L204,356L204,460', { w: 5 }) + K.path('M76,372l0,50', { s: '#fff', w: 6, o: .8 }) + frame_(1090, 120, 120, 150, K.rect(1090, 120, 120, 150, { f: P.sand }) + K.jar(1150, 262, .9, { c: P.blue, lid: P.accent })) + plinth(1150, 470, 120) + K.rock(1150, 470, .9, '#8f6a8e')); }
/* the other end of the same room */
function hall(s, key) { s.bg(key || 'hall', K.room({ wall: '#dfae78', low: '#a4563a' }) + K.path('M-40,40L1320,40', { w: 10 }) + K.path('M-40,40L1320,40', { s: P.hi, w: 4 }) + K.window(70, 120, 150, 180, L.sky('dusk', { sun: false }) + K.sea(230, 320)) + plinth(150, 470, 120) + K.jar(150, 470, .9, { c: P.green }) + frame_(1080, 130, 140, 110, K.rect(1080, 130, 140, 110, { f: P.sky }) + L.boat(1150, 226, .5)) + plinth(1150, 460, 130) + fossil(1150, 418, 1)); }
function plinth(x, y, w) { return K.rect(x - w / 2 + 10, y + 16, w - 20, 600 - y - 16, { f: P.paper, pr: 1 }) + K.shadeR(x + 4, y + 18, w / 2 - 14, 580 - y, 1) + K.rect(x - w / 2, y, w, 18, { f: P.sand, pr: 1 }) + K.rect(x - w / 2, 592, w, 18, { f: P.sand, pr: 1 }); }
function tin(x, y) { return K.g(K.rect(-76, -84, 152, 84, { f: P.blue, pr: 1, r: 5 }) + K.rect(-82, -98, 164, 18, { f: P.metal, r: 4 }) + K.rect(-20, -94, 40, 7, { f: P.ink, w: 0 }) + T('MUSEUM FUND', 0, -58, 21.5, 144, { font: 'sign', f: P.hi }) + K.rect(-46, -50, 92, 41, { f: P.paper, w: 4, r: 3 }) + K.text('£200', 0, -18, { size: 33 }), { x: x, y: y }); }
function cake(x, y) { return K.g(K.ell(0, -6, 58, 9, { f: P.metal }) + K.path('M-46,-8L-46,-54Q0,-66 46,-54L46,-8Q0,0 -46,-8Z', { f: '#f0c77a', pr: 1 }) + K.path('M-46,-34Q0,-26 46,-34L46,-54Q0,-66 -46,-54Z', { f: P.rose }) + K.path('M10,-58L40,-50L40,-8L10,-4Z', { f: '#dba552', w: 4 }) + [-32, -12, 4].map(function (q) { return K.circ(q, -66, 6, { f: P.red, w: 3 }); }).join(''), { x: x, y: y }); }
/* the fume cupboard. st: 0 open and empty, 1 open, 2 glass pulled down. j: the sealed jar is in it */
function fume(st, j) { var x = 842, g = st === 2 ? 190 : 190; return K.rect(890, -40, 62, 160, { f: P.metal2, pr: 1 }) + K.path('M890,20L952,20M890,70L952,70', { w: 4 }) + K.rect(x, 116, 158, 470, { f: P.metal, pr: 1, r: 5 }) + K.shadeR(x + 128, 120, 28, 462, 1) + [0, 1, 2, 3].map(function (i) { return K.line(x + 34, 134 + i * 11, x + 124, 134 + i * 11, { w: 4 }); }).join('') + K.rect(x + 12, 186, 134, 212, { f: '#4b6a6e' }) + K.rect(x + 12, 386, 134, 12, { f: P.metal2, w: 4 }) + (j ? sample('X', 921, 388, .96) : '') +
  K.rect(x + 12, g, 134, st === 2 ? 204 : 64, { f: '#e4f6f355', w: 5 }) + K.path(st === 2 ? 'M' + (x + 28) + ',300L' + (x + 74) + ',210M' + (x + 46) + ',320L' + (x + 84) + ',246' : 'M' + (x + 28) + ',240L' + (x + 60) + ',200', { s: '#fff', w: 5, o: .8 }) + K.rect(x + 52, (st === 2 ? 380 : 240), 54, 12, { f: P.accent2, w: 4, r: 4 }) + K.rect(x + 14, 420, 130, 150, { f: P.metal2, w: 4 }) + K.circ(x + 122, 494, 6, { f: P.hi, w: 4 }) + K.tag('FUMES OUT', 921, 444, { size: 21, font: 'sign', bg: P.hi, tcls: 'deco' }); }
/* melting point chart: true scale. a: '?' empty space, 'dot' the dot the pupil placed, '' nothing */
function MY(v) { return 490 - (v + 150) / 500 * 376; }
function melt(a) { var t = [], i; for (i = -150; i <= 350; i += 50) t.push(i); var A = K.axes({ x: 410, y: 490, w: 560, h: 376, x0: 0, x1: 4, y0: -150, y1: 350, yt: t, yf: num, grid: 1, padl: 120, padt: 34, padb: 66, yl: 'melting point in °C', yoff: 92 }), hot = a === 'dot';
  var s = A.svg + K.rect(412, 114, 566, MY(20) - 114, { f: P.sand, w: 0, o: .45 }) + K.path('M410,' + MY(20) + 'L978,' + MY(20), { s: P.blue, w: 6, dash: '16 11' }) + K.text('the room today, 20 °C', 424, MY(20) - 12, { size: 28, a: 'l', f: P.blue }) + K.text('still solid', 424, MY(20) - 62, { size: 32, a: 'l' }) + K.text('already melted', 801, MY(20) + 42, { size: 27 }) + ['chlorine', 'bromine', 'iodine', 'astatine'].map(function (n, i) { return K.line(480 + i * 140, 490, 480 + i * 140, 499, { w: 4 }) + K.text(n, 480 + i * 140, 538, { size: 30 }); }).join('') + K.line(900, 114, 900, 490, { w: 3, dash: '3 10', o: .5 }) +
    [['Cl', -101, 480, 534, 26, 470, -24, 'c'], ['Br', -7, 620, 674, 40, 594, 11, 'r'], ['I', 114, 760, 814, 26, 760, -24, 'c']].map(function (q) { var y = MY(q[1]); return K.circ(q[2], y, 15, { f: P.accent, w: 5 }) + K.text(num(q[1]), q[5], y + q[6], { size: 29, a: q[7] }) + sample(q[0], q[3], y + q[4], .5); }).join('') +
    K.text('Fluorine, above chlorine,\nis not shown.', 712, 450, { size: 26, weight: 700, lh: 29 }); var v = AST != null && AST > 130 ? AST : 235;
  return s + (a === '?' ? K.circ(900, 462, 25, { f: P.white, w: 5, dash: '8 7' }) + K.text('?', 900, 474, { size: 34 }) : hot ? K.pline([[760, MY(114)], [900, MY(v)]], { s: P.accent, w: 5, dash: '4 13' }) + K.circ(900, MY(v), 34, { f: P.hi, w: 5 }) + K.circ(900, MY(v), 17, { f: P.accent, w: 5 }) : ''); }
/* test paper: y yellow, w white, r red, b stained brown. The word is on it, so colour is never the only clue */
function paper(x, y, w, h, c, z, cls) { var f = { y: '#f3d23f', w: '#ffffff', r: '#d8452f', b: '#8d5a2b' }[c], t = { y: 'yellow', w: 'white', r: 'red', b: h > 50 ? 'stained\nbrown' : 'brown' }[c], two = t.indexOf('\n') > 0; return K.g(K.rect(x, y, w, h, { f: f, w: 4, r: 2 }) + K.text(t, x + w / 2, y + h / 2 + (two ? -5 : z * .34), { size: z, f: c === 'r' || c === 'b' ? '#fff' : P.ink, weight: 700, lh: 27 }), { cls: cls }); }
var ROWS = { Br: ['bromine', 'yrw', '#b5522a'], Cl: ['chlorine', 'yww', '#dfe9a6'], I: ['iodine', 'ybb', '#7d4a20'] };
function strips() { var x = [536, 674, 812], s = K.rect(290, 80, 700, 488, { f: P.metal, pr: 1, r: 6 }) + K.rect(306, 110, 668, 318, { f: '#9db9b3', w: 5 }) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return K.line(330 + i * 82, 95, 384 + i * 82, 95, { w: 6 }); }).join('') + ['start', 'soon', 'later'].map(function (n, i) { return K.text(n, x[i] + 44, 146, { size: 30 }); }).join('');
  ['Br', 'Cl', 'I'].forEach(function (k, j) { var q = ROWS[k], y = 199 + j * 80; s += K.line(312, y - 41, 968, y - 41, { w: 3, o: .35 }) + K.beaker(348, y + 33, .62, { c: q[2], lev: .7 }) + K.text(q[0], 386, y + 11, { size: 30, a: 'l' }); [0, 1, 2].forEach(function (i) { s += paper(x[i] - 20, y - 31, 128, 62, q[1][i], 27, 'c' + i); }); });
  return s + K.path('M330,150L362,118M352,152L388,116', { s: '#fff', w: 6, o: .7 }) + K.rect(306, 404, 668, 24, { f: '#e4f6f3', w: 5 }) + K.rect(596, 402, 90, 14, { f: P.accent2, w: 4, r: 4 }) + K.text('same strength, same paper', 306, 462, { size: 27, a: 'l' }) + K.text('This paper is yellow when dry', 306, 492, { size: 27, a: 'l' }) + tail_(); }
function tail_() { return K.text('Red: acidic. White: colour destroyed. Chlorine\nturns it red too, but too quickly to show.', 306, 522, { size: 27, weight: 700, lh: 29, a: 'l' }); }
/* Group 1 beside Group 7. Each row is one period, so sodium is level with chlorine and the space for fluorine is left open. end = 1 adds the two trends, after the answer */
function groups(end) { var s = K.rect(276, 66, 728, 492, { f: P.wood, pr: 1, r: 6 }) + K.rect(290, 80, 326, 42, { f: P.ink, r: 3 }) + K.text('Group 1', 453, 112, { size: 31, f: P.hi }) + K.rect(630, 80, 360, 42, { f: P.ink, r: 3 }) + K.text('Group 7', 810, 112, { size: 31, f: P.hi });
  [['Li', 'lithium', 'fizzes gently\nin water'], ['Na', 'sodium', 'fizzes fast'], ['K', 'potassium', 'bursts into\nlilac flames']].forEach(function (q, i) { var y = 126 + i * 85; s += K.rect(290, y, 326, 81, { f: P.white, w: 5, r: 4 }) + K.text(q[1], 304, y + 26, { size: 28, a: 'l' }) + K.text(q[2], 304, y + 49, { size: 26, a: 'l', weight: 700, lh: 24 }) + rx(q[0], 556, y + 51, .84); });
  [['Cl', 'chlorine'], ['Br', 'bromine'], ['I', 'iodine'], ['', 'astatine']].forEach(function (q, i) { var y = 211 + i * 85; s += K.rect(630, y, 360, 81, { f: P.white, w: 5, r: 4 }) + K.text(q[1], 646, y + 29, { size: 28, a: 'l' }) + (q[0] ? [0, 1, 2].map(function (j) { return paper(644 + j * 114, y + 36, 108, 38, ROWS[q[0]][1][j], 26); }).join('') : end ? '' : K.text('?', 810, y + 61, { size: 56, f: P.accent })); });
  return s + K.text('Fluorine, above chlorine,\nis not shown.', 810, 160, { size: 27, f: P.paper, weight: 700, lh: 32 }) + (end ? K.tag('lower: more reactive', 453, 430, { size: 29, bg: P.hi }) + K.tag('lower: less reactive', 810, 523, { size: 25, bg: P.hi }) : ''); }
function stand(x, y) { return plinth(x, y, 150) + K.path('M' + (x - 62) + ',' + y + 'L' + (x - 62) + ',' + (y - 74) + 'C' + (x - 62) + ',' + (y - 130) + ' ' + (x + 62) + ',' + (y - 130) + ' ' + (x + 62) + ',' + (y - 74) + 'L' + (x + 62) + ',' + y + 'Z', { f: P.glass, o: .7 }) + K.path('M' + (x - 62) + ',' + y + 'L' + (x - 62) + ',' + (y - 74) + 'C' + (x - 62) + ',' + (y - 130) + ' ' + (x + 62) + ',' + (y - 130) + ' ' + (x + 62) + ',' + (y - 74) + 'L' + (x + 62) + ',' + y, {}) + K.circ(x, y - 124, 9, { f: P.hi, w: 4 }) + K.path('M' + (x - 42) + ',' + (y - 30) + 'L' + (x - 42) + ',' + (y - 70) + 'Q' + (x - 38) + ',' + (y - 88) + ' ' + (x - 24) + ',' + (y - 96), { s: '#fff', w: 6, o: .9 }) + K.ell(x, y - 8, 34, 7, { f: P.accent, w: 4 }); }
function astCard() { return K.rect(-180, -64, 360, 128, { f: P.paper, pr: 1, r: 5 }) + K.text('Astatine.', 0, -26, { size: 34 }) + T('Our prediction: a solid,', 0, 10, 29, 340, { weight: 700 }) + T('less reactive than iodine.', 0, 44, 29, 340, { weight: 700 }); }
function balloon() { return K.path('M0,70q12,22 -2,40t4,26', { w: 4 }) + K.path('M0,-76C48,-76 68,-40 64,-6C58,36 20,62 0,68C-20,62 -58,36 -64,-6C-68,-40 -48,-76 0,-76Z', { f: P.violet, pr: 1 }) + K.shade('M20,-73C58,-62 68,-36 64,-6C58,36 20,62 0,68C34,30 44,-30 20,-73Z', 2) + K.path('M-9,66L9,66L13,78L-13,78Z', { f: P.violet }) + K.path('M-42,-30Q-38,-54 -18,-60', { s: '#fff', w: 7, o: .85 }) + K.tag('KRYPTON', 0, 2, { size: 28, font: 'sign', pad: 7 }); }
/* mass of a litre of gas: true bars. k = how far krypton's bar has grown, 0 to 1 */
function gases(k) { var A = K.axes({ x: 404, y: 470, w: 360, h: 340, x0: 0, x1: 4, y0: 0, y1: 4, yt: [0, 1, 2, 3, 4], grid: 1, padl: 116, padt: 46, padb: 64 }), s = A.svg + '<g transform="translate(322,300) rotate(-90)">' + K.text('mass of 1 litre of gas,\nin grams (at 0 °C)', 0, 0, { size: 27, lh: 29 }) + '</g>';
  [['helium', .2], ['neon', .9], ['argon', 1.8], ['krypton', 3.7 * k]].forEach(function (q, i) { var x = 449 + i * 90, y = A.Y(q[1]), h = 470 - y; s += (q[1] ? K.rect(x - 28, y, 56, h, { f: P.blue }) : '') + (i === 3 && !k ? K.text('?', x, 452, { size: 52, f: P.accent }) : K.text(i === 3 ? '3.7' : q[1], x, h > 44 ? y + 33 : y - 9, { size: 29, f: h > 44 ? P.white : P.ink })) + K.text(q[0], x + (i === 3 ? 7 : 0), 508, { size: 27 }); });
  return s + K.path('M404,' + A.Y(1.3) + 'L786,' + A.Y(1.3), { s: P.accent, w: 6, dash: '15 10' }) + K.text('air', 414, A.Y(1.3) - 12, { size: 31, a: 'l', f: P.accent }); }
})();
