/*! music-labs.js: interactive music labs for aistudymethod.com (predict, then act, then a verdict).
 * One engine, 20 templates (M01-M20), each driven by a JSON config. Vanilla JS + Web Audio; no libraries, no CDN.
 * Public API: window.MusicLabs = { mountAll(root), mount(el), playMidi(url, opts), stopAll(), play(spec, opts),
 *   templates, version, theory, parseABC, parseNotes, validate(cfg), renderOffline(spec, secs) }
 * Sound starts only after a user gesture; the AudioContext is created lazily on the first click.
 */
(function () {
  'use strict';
  var VERSION = '1.0.0';
  var ML = {};
  var isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ------------------------------------------------------------------ small helpers */
  // loop guard: guard('what') returns a counter; call it once per iteration. Past MAX_ITER it throws, so a config that
  // would loop forever (a zero step, a group of 0, repeats that never end) gives an error message instead of a hang.
  var MAX_ITER = 200000;
  function guard(what, max) { var n = 0, lim = max || MAX_ITER; return function () { if (++n > lim) throw new Error(what + ': too many steps (over ' + lim + '); check the config values'); }; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // **bold**, *italic* and `code`, nothing else
  function md(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/`([^`]+)`/g, '<code>$1</code>'); }
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c !== null && c !== undefined && c !== false) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function s(tag, attrs, kids) { // SVG element
    var el = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function clone(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }
  function isObj(o) { return o && typeof o === 'object' && !Array.isArray(o); }
  // deep merge b into a (arrays of objects with ids are merged by id; other arrays replace)
  function merge(a, b) {
    if (!isObj(b)) return a;
    Object.keys(b).forEach(function (k) {
      var bv = b[k], av = a[k];
      if (Array.isArray(bv) && Array.isArray(av) && bv.length && isObj(bv[0]) && bv[0].id !== undefined && isObj(av[0]) && av[0].id !== undefined) {
        bv.forEach(function (it) {
          var t = av.filter(function (x) { return x.id === it.id; })[0];
          if (t) merge(t, it); else av.push(clone(it));
        });
      } else if (isObj(bv) && isObj(av)) merge(av, bv);
      else a[k] = clone(bv);
    });
    return a;
  }
  // set a.b.c = v; a path step may name an array element by its id ("parts.bass.on")
  function setPath(o, path, v) {
    var ks = String(path).split('.'), cur = o;
    for (var i = 0; i < ks.length - 1; i++) {
      var k = ks[i], nx;
      if (Array.isArray(cur)) nx = cur.filter(function (x) { return x && x.id === k; })[0] || cur[+k];
      else { if (cur[k] === undefined || cur[k] === null) cur[k] = {}; nx = cur[k]; }
      if (nx === undefined) return false;
      cur = nx;
    }
    var last = ks[ks.length - 1];
    if (Array.isArray(cur)) { var el = cur.filter(function (x) { return x && x.id === last; })[0]; if (el && isObj(v)) merge(el, v); return true; }
    cur[last] = v;
    return true;
  }
  function getPath(o, path) {
    var ks = String(path).split('.'), cur = o;
    for (var i = 0; i < ks.length; i++) {
      if (cur === undefined || cur === null) return undefined;
      var k = ks[i];
      if (Array.isArray(cur)) cur = cur.filter(function (x) { return x && x.id === k; })[0] || cur[+k];
      else cur = cur[k];
    }
    return cur;
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function fmtNum(x, dp) {
    if (typeof x !== 'number') return String(x);
    var t = x.toFixed(dp === undefined ? 2 : dp);
    if (dp === undefined && t.indexOf('.') >= 0) t = t.replace(/0+$/, '').replace(/\.$/, '');
    return (x < 0 ? '−' : '') + t.replace('-', '');
  }
  function rng(seed) { var x = (seed || 1) >>> 0 || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function warn(msg) { if (typeof console !== 'undefined') console.warn('[music-labs] ' + msg); }
  function err(msg) { if (typeof console !== 'undefined') console.error('[music-labs] ' + msg); }
  var uid = 0;

  /* ------------------------------------------------------------------ expressions */
  // A small safe expression language for targets and readouts: numbers, 'strings', names (letters, digits, _ .),
  // + - * / %, comparisons, && || !, a ? b : c, calls f(a, b), indexing t[i]. Names are lab variables.
  function tokenize(src) {
    var str = String(src).replace(/−/g, '-').replace(/×/g, '*'), out = [], i = 0, n = str.length, m;
    while (i < n) {
      var c = str[i], rest = str.slice(i);
      if (/\s/.test(c)) { i++; continue; }
      if ((m = /^(\d+\.?\d*|\.\d+)/.exec(rest))) { out.push({ t: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if ((m = /^[A-Za-z_$][A-Za-z0-9_.$]*/.exec(rest))) { out.push({ t: 'id', v: m[0] }); i += m[0].length; continue; }
      if (c === "'" || c === '"') { var j = i + 1, q = ''; while (j < n && str[j] !== c) q += str[j++]; out.push({ t: 's', v: q }); i = j + 1; continue; }
      if ((m = /^(==|!=|<=|>=|&&|\|\|)/.exec(rest))) { out.push({ t: 'op', v: m[0] }); i += 2; continue; }
      if ('+-*/%<>!?:(),[]'.indexOf(c) >= 0) { out.push({ t: 'op', v: c }); i++; continue; }
      throw new Error('Bad character "' + c + '" in expression: ' + src);
    }
    return out;
  }
  var BIN = { '||': 1, '&&': 2, '==': 3, '!=': 3, '<': 4, '<=': 4, '>': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
  function parseExpr(src) {
    var toks = tokenize(src), p = 0;
    function isOp(v) { var t = toks[p]; return t && t.t === 'op' && t.v === v; }
    function expect(v) { if (!isOp(v)) throw new Error('Expected "' + v + '" in: ' + src); p++; }
    function tern() { var c = bin(0); if (isOp('?')) { p++; var a = tern(); expect(':'); return { k: '?', c: c, a: a, b: tern() }; } return c; }
    function bin(min) {
      var left = un();
      for (;;) { var t = toks[p]; if (!t || t.t !== 'op' || !(t.v in BIN) || BIN[t.v] < min) break; p++; left = { k: 'b', o: t.v, a: left, b: bin(BIN[t.v] + 1) }; }
      return left;
    }
    function un() { if (isOp('-')) { p++; return { k: 'neg', a: un() }; } if (isOp('!')) { p++; return { k: 'not', a: un() }; } return prim(); }
    function prim() {
      var t = toks[p++], node;
      if (!t) throw new Error('Unexpected end of expression: ' + src);
      if (t.t === 'n' || t.t === 's') node = { k: 'lit', v: t.v };
      else if (t.t === 'id') {
        if (isOp('(')) { p++; var args = []; if (!isOp(')')) { for (;;) { args.push(tern()); if (isOp(',')) { p++; continue; } break; } } expect(')'); node = { k: 'call', f: t.v, args: args }; }
        else node = { k: 'id', v: t.v };
      } else if (t.v === '(') { node = tern(); expect(')'); }
      else if (t.v === '[') { var items = []; if (!isOp(']')) { for (;;) { items.push(tern()); if (isOp(',')) { p++; continue; } break; } } expect(']'); node = { k: 'arr', items: items }; }
      else throw new Error('Unexpected "' + t.v + '" in: ' + src);
      while (isOp('[')) { p++; var ix = tern(); expect(']'); node = { k: 'ix', a: node, i: ix }; }
      return node;
    }
    var ast = tern();
    if (p < toks.length) throw new Error('Unexpected "' + toks[p].v + '" in: ' + src);
    return ast;
  }
  function names(ast, out) { // free variable names in an expression
    out = out || [];
    if (!ast || typeof ast !== 'object') return out;
    if (ast.k === 'id') out.push(ast.v);
    ['a', 'b', 'c', 'i'].forEach(function (k) { if (ast[k]) names(ast[k], out); });
    (ast.args || ast.items || []).forEach(function (x) { names(x, out); });
    return out;
  }
  var XCACHE = {};
  function compile(src) {
    if (typeof src === 'number' || typeof src === 'boolean') return function () { return src; };
    var key = String(src);
    if (!XCACHE[key]) { var ast = parseExpr(key); XCACHE[key] = function (env) { return ev(ast, env); }; XCACHE[key].ast = ast; }
    return XCACHE[key];
  }
  function eq(a, b) { return typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : String(a) === String(b); }
  function ev(n, env) {
    switch (n.k) {
      case 'lit': return n.v;
      case 'id':
        if (env.v && n.v in env.v) return env.v[n.v];
        if (n.v === 'true') return true; if (n.v === 'false') return false;
        return 0; // unknown names (counters not yet bumped) read as 0; tools/check_config.js flags typos
      case 'arr': return n.items.map(function (x) { return ev(x, env); });
      case 'neg': return -ev(n.a, env);
      case 'not': return !ev(n.a, env);
      case '?': return ev(n.c, env) ? ev(n.a, env) : ev(n.b, env);
      case 'ix': { var arr = ev(n.a, env); return arr ? arr[Math.round(ev(n.i, env))] : undefined; }
      case 'b': {
        if (n.o === '&&') return ev(n.a, env) && ev(n.b, env);
        if (n.o === '||') return ev(n.a, env) || ev(n.b, env);
        var a = ev(n.a, env), b = ev(n.b, env);
        switch (n.o) {
          case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return a / b; case '%': return a % b;
          case '==': return eq(a, b); case '!=': return !eq(a, b);
          case '<': return a < b; case '<=': return a <= b; case '>': return a > b; case '>=': return a >= b;
        }
      }
      // falls through
      case 'call': {
        var vals = n.args.map(function (x) { return ev(x, env); });
        var f = (env.fn && env.fn[n.f]) || XFN[n.f];
        if (!f) throw new Error('Unknown function: ' + n.f);
        return f.apply(env, vals);
      }
    }
    throw new Error('Bad expression node');
  }
  var XFN = {
    min: Math.min, max: Math.max, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil,
    near: function (a, b, tol) { return Math.abs(a - b) <= (tol === undefined ? 1e-6 : tol); },
    len: function (a) { return a ? a.length : 0; },
    has: function (a, b) { if (Array.isArray(a)) return a.map(String).indexOf(String(b)) >= 0; return String(a).split(',').map(function (x) { return x.trim(); }).indexOf(String(b)) >= 0; },
    str: function (x) { return String(x); },
    fmt: function (x, dp) { return fmtNum(x, dp); },
    // same set of comma-separated items, any order: same('5,13', on_snare)
    same: function (a, b) { function n(x) { return (Array.isArray(x) ? x : String(x).split(',')).map(function (y) { return String(y).trim(); }).filter(Boolean).sort().join(','); } return n(a) === n(b); }
  };
  function evalExpr(src, vars, fns) { return compile(src)({ v: vars, fn: fns }); }
  // "{expr}" templates in text: "Delay {delay} beats"
  function tpl(text, vars, fns) {
    return String(text == null ? '' : text).replace(/\{([^{}]+)\}/g, function (all, x) {
      try { var r = evalExpr(x, vars, fns); return r === undefined ? all : (typeof r === 'number' ? fmtNum(r) : String(r)); } catch (e) { return all; }
    });
  }
  ML.expr = { compile: compile, parse: parseExpr, names: names, eval: evalExpr, tpl: tpl, fns: XFN };

  /* ------------------------------------------------------------------ music theory */
  var LETTERS = 'CDEFGAB', LPC = [0, 2, 4, 5, 7, 9, 11];
  var SH = '♯', FL = '♭', NA = '♮';
  // spelled note: {l: 0-6 (C..B), a: accidental -2..2, o: octave or undefined}
  function sp(l, a, o) { return { l: ((l % 7) + 7) % 7, a: a || 0, o: o }; }
  function spPc(n) { return (((LPC[n.l] + n.a) % 12) + 12) % 12; }
  function spMidi(n) { return 12 * (n.o + 1) + LPC[n.l] + n.a; }
  function accStr(a, ascii) { if (ascii) return a > 0 ? new Array(a + 1).join('#') : new Array(-a + 1).join('b'); return a === 2 ? '𝄪' : a === -2 ? '𝄫' : a === 1 ? SH : a === -1 ? FL : ''; }
  function spName(n, withOct, ascii) { return LETTERS[n.l] + (n.a === 2 && !ascii ? '𝄪' : accStr(n.a, ascii)) + (withOct && n.o !== undefined ? n.o : ''); }
  // "C#4", "Bb3", "F♯", "Ebb5", "c4" -> spelled note (octave optional)
  function parseSp(str) {
    var m = /^\s*([A-Ga-g])(##|#|x|bb|b|♯♯|♯|𝄪|♭♭|♭|𝄫|n|♮)?(-?\d)?\s*$/.exec(String(str));
    if (!m) return null;
    var acc = { '#': 1, '##': 2, x: 2, b: -1, bb: -2, '♯': 1, '♯♯': 2, '𝄪': 2, '♭': -1, '♭♭': -2, '𝄫': -2, n: 0, '♮': 0 }[m[2] || ''] || 0;
    return sp(LETTERS.indexOf(m[1].toUpperCase()), acc, m[3] !== undefined ? parseInt(m[3], 10) : undefined);
  }
  function midiOf(x, defOct) {
    if (typeof x === 'number') return x;
    var n = parseSp(x);
    if (!n) return null;
    if (n.o === undefined) n.o = defOct === undefined ? 4 : defOct;
    return spMidi(n);
  }
  var SHARPN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  var FLATN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  function midiName(m, opts) {
    opts = opts || {};
    if (typeof m === 'string') { if (midiOf(m) === null) return m; m = midiOf(m); }
    if (typeof m !== 'number' || !isFinite(m)) return '';
    var pc = ((m % 12) + 12) % 12, o = Math.floor(m / 12) - 1;
    var nm = opts.key ? spName(spellInKey(pc, opts.key)) : (opts.flats ? FLATN : opts.sharps ? SHARPS : SHARPN)[pc];
    if (opts.key) { var sn = spellInKey(pc, opts.key); o = Math.round((m - LPC[sn.l] - sn.a) / 12) - 1; }
    return opts.noOct ? nm : nm + o;
  }
  function hz(m, a4) { return (a4 || 440) * Math.pow(2, (m - 69) / 12); }
  function hzToMidi(f, a4) { return 69 + 12 * Math.log(f / (a4 || 440)) / Math.LN2; }

  // keys
  var MODES = { major: [0, 2, 4, 5, 7, 9, 11], ionian: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], aeolian: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], locrian: [0, 1, 3, 5, 6, 8, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11], melodic: [0, 2, 3, 5, 7, 9, 11] };
  var MODE_ALIAS = { '': 'major', maj: 'major', m: 'minor', min: 'minor', ion: 'ionian', aeo: 'aeolian', dor: 'dorian', phr: 'phrygian', lyd: 'lydian', mix: 'mixolydian', loc: 'locrian' };
  // "Eb", "E♭ major", "Dm", "F# minor", "D dorian", "Ador" -> {tonic, mode, name, steps}
  function parseKey(str) {
    if (str && typeof str === 'object') return str;
    var m = /^\s*([A-Ga-g](?:##|#|bb|b|♯|♭)?)\s*(.*?)\s*$/.exec(String(str || 'C'));
    if (!m) return null;
    var t = parseSp(m[1]); t.o = undefined;
    var mode = m[2].toLowerCase().replace(/\s+/g, '');
    if (mode in MODE_ALIAS) mode = MODE_ALIAS[mode];
    else { var k3 = mode.slice(0, 3); if (k3 in MODE_ALIAS && mode.length <= 3) mode = MODE_ALIAS[k3]; else if (!MODES[mode]) mode = /^m/.test(mode) ? 'minor' : 'major'; }
    var k = { tonic: t, mode: mode, steps: MODES[mode] };
    k.name = spName(t) + (mode === 'major' ? ' major' : mode === 'minor' ? ' minor' : ' ' + mode);
    k.short = spName(t) + (mode === 'minor' ? 'm' : '');
    return k;
  }
  function keyScale(key) { // spelled scale degrees 1-7
    key = parseKey(key);
    var t = key.tonic, tp = spPc(t);
    return key.steps.map(function (st, i) { var l = (t.l + i) % 7, want = (tp + st) % 12, a = want - LPC[l]; if (a > 6) a -= 12; if (a < -6) a += 12; return sp(l, a); });
  }
  // sharps (+) / flats (-) in the key signature (modes use their parent major)
  function keySig(key) {
    key = parseKey(key);
    var majorTonicPc = (spPc(key.tonic) - key.steps[0] + 12) % 12;
    var off = { major: 0, ionian: 0, dorian: 2, phrygian: 4, lydian: 5, mixolydian: 7, minor: 9, aeolian: 9, locrian: 11, harmonic: 9, melodic: 9 }[key.mode] || 0;
    majorTonicPc = (spPc(key.tonic) - off + 12) % 12;
    var sc = keyScale({ tonic: key.tonic, mode: key.mode, steps: MODES[key.mode === 'harmonic' || key.mode === 'melodic' ? 'minor' : key.mode] });
    var n = 0; sc.forEach(function (d) { n += d.a; });
    return n;
  }
  function spellInKey(pc, key) {
    var sc = keyScale(key), i, best = null;
    for (i = 0; i < 7; i++) if (spPc(sc[i]) === pc) return sc[i];
    // chromatic: raise the degree below (sharp keys / ascending) or lower the one above (flat keys)
    var sig = keySig(key);
    key = parseKey(key);
    if (key.mode === 'minor' || key.mode === 'aeolian') { var rel = (pc - spPc(key.tonic) + 12) % 12; if (rel === 11) return sp(sc[6].l, sc[6].a + 1); if (rel === 9) return sp(sc[5].l, sc[5].a + 1); }
    for (i = 0; i < 7; i++) {
      var d = sc[i];
      if (sig >= 0 && (spPc(d) + 1) % 12 === pc && d.a < 2) { best = sp(d.l, d.a + 1); break; }
      if (sig < 0 && (spPc(d) + 11) % 12 === pc && d.a > -2) { best = sp(d.l, d.a - 1); break; }
    }
    if (!best) { var nm = (sig < 0 ? FLATN : SHARPN)[pc]; best = parseSp(nm.replace('♯', '#').replace('♭', 'b')); }
    return best;
  }
  // circle of fifths: position 0 = C, +1 per sharp
  var CIRCLE_MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F'];
  var CIRCLE_MIN = ['A', 'E', 'B', 'F♯', 'C♯', 'G♯', 'E♭', 'B♭', 'F', 'C', 'G', 'D'];
  function circlePos(key) { key = parseKey(key); var pc = spPc(key.tonic); if (key.mode === 'minor' || key.mode === 'aeolian') pc = (pc + 3) % 12; return (pc * 7) % 12; }
  function circleDist(a, b) { var d = Math.abs(circlePos(a) - circlePos(b)) % 12; return Math.min(d, 12 - d); }
  function keyPcs(key) { return keyScale(key).map(spPc); }
  function sharedNotes(a, b) { var pa = keyPcs(a), pb = keyPcs(b); return pa.filter(function (x) { return pb.indexOf(x) >= 0; }).length; }

  // intervals
  var INAMES = ['unison', 'minor 2nd', 'major 2nd', 'minor 3rd', 'major 3rd', 'perfect 4th', 'tritone', 'perfect 5th', 'minor 6th', 'major 6th', 'minor 7th', 'major 7th', 'octave'];
  var ISHORT = ['P1', 'm2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];
  function intervalName(semis, a, b) {
    var sgn = semis < 0 ? -1 : 1, x = Math.abs(semis);
    if (a && b) { // spelled: number from letters, quality from semitones
      var lo = sgn > 0 ? a : b, hi = sgn > 0 ? b : a;
      var num = (hi.l - lo.l + 7 * ((hi.o || 0) - (lo.o || 0))) + 1, simple = ((num - 1) % 7) + 1, oct = Math.floor((num - 1) / 7);
      var base = [0, 0, 2, 4, 5, 7, 9, 11][simple], diff = x - 12 * oct - base;
      var perfect = simple === 1 || simple === 4 || simple === 5;
      var q = perfect ? { '-2': 'doubly diminished', '-1': 'diminished', 0: 'perfect', 1: 'augmented' }[diff] : { '-2': 'diminished', '-1': 'minor', 0: 'major', 1: 'augmented' }[diff];
      var ord = num === 8 ? 'octave' : (num === 1 ? 'unison' : ordinal(num));
      if (num === 8 && q === 'perfect') return 'octave';
      if (num === 1 && q === 'perfect') return 'unison';
      return (q || '?') + ' ' + ord;
    }
    if (x <= 12) return INAMES[x];
    var c = x % 12, o = Math.floor(x / 12);
    if (c === 0) return o === 1 ? 'octave' : o + ' octaves';
    return 'compound ' + INAMES[c] + ' (' + ['', 'minor 9th', 'major 9th', 'minor 10th', 'major 10th', 'perfect 11th', 'augmented 11th', 'perfect 12th', 'minor 13th', 'major 13th', 'minor 14th', 'major 14th'][c] + ')';
  }
  function ordinal(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  var CONSONANT = { 0: 1, 3: 1, 4: 1, 5: 0.5, 7: 1, 8: 1, 9: 1 }; // 4th: context-dependent

  // scales and collections (semitones above the tonic)
  var SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11], 'natural minor': [0, 2, 3, 5, 7, 8, 10], 'harmonic minor': [0, 2, 3, 5, 7, 8, 11], 'melodic minor': [0, 2, 3, 5, 7, 9, 11],
    ionian: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], locrian: [0, 1, 3, 5, 6, 8, 10],
    'major pentatonic': [0, 2, 4, 7, 9], 'minor pentatonic': [0, 3, 5, 7, 10], blues: [0, 3, 5, 6, 7, 10], 'major blues': [0, 2, 3, 4, 7, 9],
    'whole-tone': [0, 2, 4, 6, 8, 10], octatonic: [0, 1, 3, 4, 6, 7, 9, 10], 'octatonic (whole-half)': [0, 2, 3, 5, 6, 8, 9, 11], chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    'phrygian dominant': [0, 1, 4, 5, 7, 8, 10], hijaz: [0, 1, 4, 5, 7, 8, 10], bhairav: [0, 1, 4, 5, 7, 8, 11], yaman: [0, 2, 4, 6, 7, 9, 11], kafi: [0, 2, 3, 5, 7, 9, 10], bhairavi: [0, 1, 3, 5, 7, 8, 10], todi: [0, 1, 3, 6, 7, 8, 11], marwa: [0, 1, 4, 6, 7, 9, 11], khamaj: [0, 2, 4, 5, 7, 9, 10], asavari: [0, 2, 3, 5, 7, 8, 10], bilawal: [0, 2, 4, 5, 7, 9, 11], kalyan: [0, 2, 4, 6, 7, 9, 11],
    'in-sen': [0, 1, 5, 7, 10], hirajoshi: [0, 2, 3, 7, 8], slendro: [0, 2, 5, 7, 9], pelog: [0, 1, 3, 7, 8], 'mode 1 (whole-tone)': [0, 2, 4, 6, 8, 10], 'mode 2 (octatonic)': [0, 1, 3, 4, 6, 7, 9, 10], 'mode 3': [0, 2, 3, 4, 6, 7, 8, 10, 11]
  };
  var SCALE_ALIAS = { minor: 'natural minor', pentatonic: 'major pentatonic', 'whole tone': 'whole-tone', wholetone: 'whole-tone', 'major pent': 'major pentatonic', 'minor pent': 'minor pentatonic', diminished: 'octatonic' };
  function scaleSteps(name) { if (Array.isArray(name)) return name; var k = String(name || 'major').toLowerCase(); k = SCALE_ALIAS[k] || k; return SCALES[k] || null; }
  function stepPattern(steps) { // "T T S T T T S" incl. the step back to the octave
    var out = [];
    for (var i = 0; i < steps.length; i++) { var d = (i + 1 < steps.length ? steps[i + 1] : 12) - steps[i]; out.push(d === 1 ? 'S' : d === 2 ? 'T' : d === 3 ? 'T+S' : d + ''); }
    return out;
  }
  // name a pitch-class set relative to a tonic (exact match against the library)
  function nameScale(pcs, tonicPc) {
    var rel = pcs.map(function (p) { return ((p - tonicPc) % 12 + 12) % 12; }).sort(function (a, b) { return a - b; }).join(',');
    var pref = ['major', 'natural minor', 'harmonic minor', 'melodic minor', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian', 'major pentatonic', 'minor pentatonic', 'blues', 'whole-tone', 'octatonic', 'octatonic (whole-half)', 'chromatic'];
    var keys = pref.concat(Object.keys(SCALES).filter(function (k) { return pref.indexOf(k) < 0; }));
    for (var i = 0; i < keys.length; i++) if (SCALES[keys[i]].join(',') === rel) return keys[i];
    return null;
  }

  // chords. Qualities: semitones above the root.
  var QUAL = {
    '': [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8], sus4: [0, 5, 7], sus2: [0, 2, 7], '5': [0, 7],
    '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mmaj7: [0, 3, 7, 11], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], aug7: [0, 4, 8, 10], '7sus4': [0, 5, 7, 10],
    '6': [0, 4, 7, 9], m6: [0, 3, 7, 9], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], '9': [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15],
    '11': [0, 4, 7, 10, 14, 17], m11: [0, 3, 7, 10, 14, 17], '13': [0, 4, 7, 10, 14, 17, 21], '7#11': [0, 4, 7, 10, 18], '6/9': [0, 4, 7, 9, 14], quartal: [0, 5, 10], cluster: [0, 1, 2]
  };
  var QALIAS = { M: '', maj: '', major: '', min: 'm', minor: 'm', '-': 'm', '°': 'dim', o: 'dim', '+': 'aug', '°7': 'dim7', o7: 'dim7', 'ø': 'm7b5', 'ø7': 'm7b5', m7b5: 'm7b5', 'm7♭5': 'm7b5', M7: 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7', 'maj7': 'maj7', 'mM7': 'mmaj7', dom7: '7', sus: 'sus4', '7♭9': '7b9', '7♯9': '7#9', '+7': 'aug7', '7+': 'aug7', '7#5': 'aug7', add2: 'add9', 'm(maj7)': 'mmaj7' };
  var QDISPLAY = { '': '', m: 'm', dim: '°', aug: '+', dim7: '°7', m7b5: 'ø7', '7b9': '7♭9', '7#9': '7♯9', '7#11': '7♯11', mmaj7: 'm(maj7)', madd9: 'm(add9)' };
  // "C", "F#m7", "Bb/D", "G7b9", "E5" -> {root, q, ivs, bass, name}
  function parseChord(str) {
    var m = /^\s*([A-G](?:##|#|bb|b|♯|♭)?)([^/]*?)(?:\/([A-G](?:#|b|♯|♭)?))?\s*$/.exec(String(str));
    if (!m) return null;
    var q = m[2].replace(/\s+/g, ''); if (q in QALIAS) q = QALIAS[q];
    if (!(q in QUAL)) return null;
    var root = parseSp(m[1]);
    return { root: root, q: q, ivs: QUAL[q].slice(), bass: m[3] ? parseSp(m[3]) : null, name: spName(root) + (QDISPLAY[q] !== undefined ? QDISPLAY[q] : q) + (m[3] ? '/' + spName(parseSp(m[3])) : '') };
  }
  // spelled chord tones (thirds-based spelling from the root letter)
  var IVL = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 4, 9: 5, 10: 6, 11: 6, 13: 1, 14: 1, 15: 1, 17: 3, 18: 3, 21: 5 };
  function chordTones(ch) {
    return ch.ivs.map(function (iv, i) {
      var steps = IVL[iv]; if (iv === 6 && ch.q !== '7#11') steps = 4; if (iv === 8 && ch.q === 'aug' || iv === 8 && ch.q === 'aug7') steps = 4; if (iv === 9 && ch.q === 'dim7') steps = 6; if (iv === 15) steps = 1; if (iv === 18) steps = 3;
      if (ch.q === 'quartal') steps = [0, 3, 6][i]; if (ch.q === 'cluster') steps = [0, 1, 1][i];
      var l = (ch.root.l + steps) % 7, want = (spPc(ch.root) + iv) % 12, a = want - LPC[l]; if (a > 6) a -= 12; if (a < -6) a += 12;
      return sp(l, a);
    });
  }
  // Roman numerals: "V7", "ii6", "viio7", "iiø7", "Ic", "V65", "bVII", "V/V", "It6", "Fr6", "Ger6", "N6", "Cad64"
  var FIG = { '': 0, '5': 0, '53': 0, '6': 1, '63': 1, '64': 2, '7': 0, '65': 1, '43': 2, '42': 3, '2': 3, a: 0, b: 1, c: 2, d: 3 };
  function parseRoman(str, key) {
    key = parseKey(key || 'C');
    var raw = String(str).replace(/⁶/g, '6').replace(/⁴/g, '4').replace(/⁵/g, '5').replace(/³/g, '3').replace(/²/g, '2').replace(/⁷/g, '7').replace(/♭/g, 'b').replace(/♯/g, '#').replace(/\s+/g, '');
    var minor = key.mode === 'minor' || key.mode === 'aeolian' || key.mode === 'harmonic';
    var sc = keyScale(key), tonicPc = spPc(key.tonic);
    var mSec = /^(.+)\/(.+)$/.exec(raw);
    if (mSec) { // secondary: V/V -> V of the key on degree V
      var target = parseRoman(mSec[2], key); if (!target) return null;
      var tk = parseKey(spName(target.root) + (target.q === 'm' || target.q === 'm7' ? ' minor' : ' major'));
      var r = parseRoman(mSec[1], tk); if (r) r.label = str; return r;
    }
    var special = /^(It|Fr|Ger|N|Cad)(6|64)?$/.exec(raw);
    if (special) {
      var deg6 = sp(sc[5].l, sc[5].a - (minor ? 0 : 1)); // b6
      var d4 = sc[3], d1 = sc[0], d2 = sc[1];
      var tones;
      if (special[1] === 'It') tones = [deg6, d1, sp(d4.l, d4.a + 1)];
      else if (special[1] === 'Fr') tones = [deg6, d1, sp(d2.l, d2.a), sp(d4.l, d4.a + 1)];
      else if (special[1] === 'Ger') tones = [deg6, d1, sp(sc[2].l, sc[2].a - (minor ? 0 : 1)), sp(d4.l, d4.a + 1)];
      else if (special[1] === 'N') { var b2 = sp(d2.l, d2.a - 1); tones = [d4, deg6, b2]; return { root: b2, q: '', tones: [b2, d4, deg6], bassIdx: 1, label: str, deg: 2, fn: 'PD' }; }
      else { tones = [sc[4], sc[0], sc[2]]; return { root: sc[4], q: '', tones: [sc[0], sc[2], sc[4]], bassTone: sc[4], label: str, deg: 5, fn: 'D', cad64: true }; }
      return { root: deg6, q: 'aug6', tones: tones, bassIdx: 0, label: str, deg: 6, fn: 'PD' };
    }
    var m = /^(b|#)?(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(o|°|\+|ø|dim|aug)?(maj7|M7|7|9|6\/9)?(65|64|63|43|42|53|6|2|5|a|b|c|d)?(7)?$/.exec(raw);
    if (!m) return null;
    var nums = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'], deg = nums.indexOf(m[2].toLowerCase());
    var upper = m[2] === m[2].toUpperCase();
    var degSp = sc[deg];
    // minor keys: V and vii° use the raised leading note; root of vii in minor is the raised 7th
    var useHarm = minor && (deg === 4 || deg === 6) && upper === (deg === 4) && !m[1];
    if (minor && deg === 6 && !upper && !m[1]) degSp = sp(sc[6].l, sc[6].a + 1);
    if (m[1] === 'b') degSp = sp(degSp.l, degSp.a - 1);
    if (m[1] === '#') degSp = sp(degSp.l, degSp.a + 1);
    var qmark = m[3] || '', ext = m[4] || m[6] || '', fig = m[5] || '';
    if (/^(65|43|42|2)$/.test(fig)) ext = ext || '7';
    var q = upper ? '' : 'm';
    if (qmark === 'o' || qmark === '°' || qmark === 'dim') q = 'dim';
    if (qmark === '+' || qmark === 'aug') q = 'aug';
    if (qmark === 'ø') { q = 'dim'; ext = '7'; }
    var qq = q;
    if (ext === '7') {
      // seventh above the root from the key (harmonic minor for V, vii)
      var steps = useHarm || (minor && deg === 6) ? MODES.harmonic : key.steps;
      var rootPc = spPc(degSp), sev;
      if (m[1]) sev = q === '' ? 10 : 10; else sev = ((tonicPc + steps[(deg + 6) % 7]) - rootPc + 24) % 12;
      if (qmark === 'ø') qq = 'm7b5';
      else if (q === 'dim') qq = sev === 9 ? 'dim7' : 'm7b5';
      else if (q === '') qq = sev === 11 ? 'maj7' : '7';
      else if (q === 'm') qq = sev === 11 ? 'mmaj7' : 'm7';
      else qq = 'aug7';
      if (qmark === 'o' || qmark === '°') qq = 'dim7';
    } else if (ext === 'maj7' || ext === 'M7') qq = q === 'm' ? 'mmaj7' : 'maj7';
    else if (ext === '9') qq = q === 'm' ? 'm9' : '9';
    var ch = { root: degSp, q: qq, ivs: QUAL[qq] };
    var tns = chordTones(ch);
    var inv = FIG[fig] || 0;
    var fn = deg === 0 ? 'T' : (deg === 1 || deg === 3) ? 'PD' : (deg === 4 || deg === 6) ? 'D' : deg === 5 ? 'T' : 'T';
    return { root: degSp, q: qq, tones: tns, bassIdx: inv, label: str, deg: deg + 1, fn: fn };
  }
  // chord spec ("C7", "V7", {root,q}) in a key -> {tones (spelled), bass (spelled), label, name}
  function chordOf(x, key) {
    if (!x) return null;
    if (typeof x === 'object' && x.tones) return x;
    var str = String(x).trim(), r;
    if (/^[A-G]/.test(str) && !/^(It|Fr|Ger|N|Cad)/.test(str)) {
      var c = parseChord(str); if (!c) return null;
      var tns = chordTones(c);
      r = { root: c.root, q: c.q, tones: tns, bass: c.bass || tns[0], label: c.name, name: c.name };
      return r;
    }
    r = parseRoman(str, key);
    if (!r) return null;
    r.bass = r.bassTone || r.tones[Math.min(r.bassIdx || 0, r.tones.length - 1)];
    r.name = r.q === 'aug6' ? str : spName(r.root) + (QDISPLAY[r.q] !== undefined ? QDISPLAY[r.q] : r.q);
    return r;
  }
  // voicing: bass near E2-D3, upper voices close above, voice-led from the previous chord
  function voiceChord(ch, prev, opts) {
    opts = opts || {};
    var pcs = ch.tones.map(spPc), bassPc = spPc(ch.bass);
    var lo = opts.bassLo || 40, b = lo + ((bassPc - lo) % 12 + 12) % 12; // E2..D#3
    var n = opts.voices || 3, upperLo = opts.lo || 57, upperHi = opts.hi || 79;
    var tones = pcs.slice(); if (ch.cad64) tones = pcs.slice();
    if (tones.length > n) { // drop the 5th first
      var fifth = (spPc(ch.root) + 7) % 12; var fi = tones.indexOf(fifth); if (fi > 0 && tones.length > n) tones.splice(fi, 1);
      tones = tones.slice(0, n);
    }
    while (tones.length < n) tones.push(ch.cad64 ? bassPc : spPc(ch.root));
    var best = null, bestCost = 1e9;
    for (var base = upperLo; base < upperLo + 12; base++) {
      // close position starting from each chord tone
      for (var r = 0; r < tones.length; r++) {
        var v = [], cur = base - 1;
        for (var k = 0; k < tones.length; k++) {
          var pc = tones[(r + k) % tones.length], m = cur + 1 + (((pc - (cur + 1)) % 12) + 12) % 12;
          v.push(m); cur = m;
        }
        if (v[0] !== base && v[0] - base > 0) continue;
        if (v[v.length - 1] > upperHi) continue;
        var cost = 0;
        if (prev && prev.length === v.length) for (var j = 0; j < v.length; j++) cost += Math.abs(v[j] - prev[j]);
        else cost = Math.abs(v[0] - (opts.center || 64));
        if (cost < bestCost) { bestCost = cost; best = v; }
      }
    }
    return { bass: b, upper: best || [60, 64, 67] };
  }
  // identify a chord from midi notes -> {name, symbol, root, q, inv, bassPc}
  var IDQ = ['', 'm', 'dim', 'aug', '7', 'maj7', 'm7', 'dim7', 'm7b5', 'sus4', 'sus2', '6', 'm6', '9', 'add9', 'mmaj7', '7b9', '5', 'aug7', 'maj9', 'm9', '11', '13'];
  function identify(midis, key) {
    if (!midis || !midis.length) return null;
    var ms = midis.slice().sort(function (a, b) { return a - b; });
    var pcs = []; ms.forEach(function (m) { var p = ((m % 12) + 12) % 12; if (pcs.indexOf(p) < 0) pcs.push(p); });
    var bassPc = ((ms[0] % 12) + 12) % 12;
    if (pcs.length === 1) return { name: midiName(ms[0], { noOct: 1, key: key }), symbol: '', q: 'note', single: true };
    var best = null;
    pcs.forEach(function (rp) {
      var rel = pcs.map(function (p) { return (p - rp + 12) % 12; }).sort(function (a, b) { return a - b; }).join(',');
      IDQ.forEach(function (q, qi) {
        var set = QUAL[q].map(function (x) { return x % 12; }); var uniq = []; set.forEach(function (x) { if (uniq.indexOf(x) < 0) uniq.push(x); });
        var ok = uniq.slice().sort(function (a, b) { return a - b; }).join(',') === rel;
        var noFifth = !ok && uniq.length === pcs.length + 1 && uniq.indexOf(7) >= 0 && /^(7|maj7|m7|9)$/.test(q) && uniq.filter(function (x) { return x !== 7; }).sort(function (a, b) { return a - b; }).join(',') === rel;
        if (ok || noFifth) {
          var score = qi + (rp === bassPc ? 0 : 30) + (noFifth ? 5 : 0);
          if (!best || score < best.score) best = { rootPc: rp, q: q, score: score, omit5: noFifth };
        }
      });
    });
    if (!best) return { name: pcs.length + '-note set', symbol: '?', q: '?' };
    var rootName = key ? spName(spellInKey(best.rootPc, key)) : SHARPN[best.rootPc];
    var qd = QDISPLAY[best.q] !== undefined ? QDISPLAY[best.q] : best.q;
    var qset = QUAL[best.q].map(function (x) { return x % 12; });
    var bassIv = (bassPc - best.rootPc + 12) % 12, inv = qset.indexOf(bassIv);
    var symbol = rootName + qd + (inv > 0 ? '/' + (key ? spName(spellInKey(bassPc, key)) : SHARPN[bassPc]) : '');
    var QN = { '': 'major', m: 'minor', dim: 'diminished', aug: 'augmented', '7': 'dominant 7th', maj7: 'major 7th', m7: 'minor 7th', dim7: 'diminished 7th', m7b5: 'half-diminished 7th', sus4: 'suspended 4th', sus2: 'suspended 2nd', '6': 'major 6th', m6: 'minor 6th', '9': 'dominant 9th', add9: 'added 9th', '5': 'power chord (5)', mmaj7: 'minor-major 7th', '7b9': 'dominant 7th ♭9', aug7: 'augmented 7th', maj9: 'major 9th', m9: 'minor 9th', '11': 'dominant 11th', '13': 'dominant 13th' };
    var res = { name: rootName + ' ' + QN[best.q], symbol: symbol, root: rootName, rootPc: best.rootPc, q: best.q, quality: QN[best.q], inv: inv, bassPc: bassPc, pcs: pcs };
    if (key) {
      key = parseKey(key);
      var degIdx = keyPcs(key).indexOf(best.rootPc);
      var tri = best.q === '' || best.q === 'm' || best.q === 'dim' || best.q === 'aug';
      if (degIdx >= 0 || (key.mode === 'minor' && (best.rootPc - spPc(key.tonic) + 12) % 12 === 11)) {
        if (degIdx < 0) degIdx = 6;
        var rn = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][degIdx];
        if (/^(m|dim|m7|m7b5|dim7|m6|m9|mmaj7)$/.test(best.q)) rn = rn.toLowerCase();
        var suf = { dim: '°', aug: '+', dim7: '°7', m7b5: 'ø7' }[best.q] || '';
        var seventh = /7|9|11|13/.test(best.q) && best.q !== 'dim7' && best.q !== 'm7b5';
        var figsTri = ['', '6', '6/4'], figs7 = ['7', '6/5', '4/3', '4/2'];
        var apFig = tri || !seventh && !/7/.test(best.q) ? ['', '⁶', '⁶₄'][inv] || '' : ['⁷', '⁶₅', '⁴₃', '⁴₂'][inv] || '⁷';
        if (best.q === 'dim7' || best.q === 'm7b5') apFig = ['⁷', '⁶₅', '⁴₃', '⁴₂'][inv] || '⁷';
        res.roman = rn + suf + (seventh ? '7' : '') + (inv > 0 ? ['', 'b', 'c', 'd'][inv] : '');
        res.romanUK = res.roman;
        res.romanAP = rn + suf.replace('7', '') + apFig.replace(/^⁷$/, seventh || best.q === 'dim7' || best.q === 'm7b5' ? '⁷' : '');
        res.figures = (tri ? figsTri : figs7)[inv] || '';
        res.degree = degIdx + 1;
      }
    }
    return res;
  }

  ML.theory = { parseSp: parseSp, spName: spName, spPc: spPc, spMidi: spMidi, midiOf: midiOf, midiName: midiName, hz: hz, hzToMidi: hzToMidi, parseKey: parseKey, keyScale: keyScale, keySig: keySig,
    spellInKey: spellInKey, circlePos: circlePos, circleDist: circleDist, sharedNotes: sharedNotes, keyPcs: keyPcs, CIRCLE_MAJ: CIRCLE_MAJ, CIRCLE_MIN: CIRCLE_MIN,
    intervalName: intervalName, ISHORT: ISHORT, INAMES: INAMES, SCALES: SCALES, scaleSteps: scaleSteps, stepPattern: stepPattern, nameScale: nameScale,
    parseChord: parseChord, parseRoman: parseRoman, chordOf: chordOf, chordTones: chordTones, voiceChord: voiceChord, identify: identify, QUAL: QUAL, SHARPN: SHARPN, FLATN: FLATN, LETTERS: LETTERS, sp: sp, CONSONANT: CONSONANT };

  /* ------------------------------------------------------------------ notation: notes strings and ABC */
  // Events: {t: start in beats (crotchet = 1), d: length in beats, m: midi number or a drum name, v: 0-1, inst, part, acc (accent), st (staccato)}
  var DRUMS = ['kick', 'snare', 'hat', 'hihat', 'openhat', 'ohat', 'clap', 'rim', 'clave', 'cowbell', 'shaker', 'tom', 'hitom', 'lotom', 'conga', 'congahi', 'congalo', 'bongo', 'ride', 'crash', 'cymbal', 'tamb', 'tambourine', 'woodblock', 'triangle', 'click', 'clickhi', 'bell', 'agogo', 'agogolo', 'gong', 'tamtam', 'bassdrum', 'timp', 'stamp', 'snap', 'cajon', 'dha', 'dhin', 'na', 'tin', 'ta', 'ge', 'ke', 'tun', 'tit', 'kat', 'ka', 'ghe', 'tete', 'ketuk', 'kempul', 'kenong', 'gongageng', 'kendang', 'rattle', 'bell12', 'drumlo', 'drumhi', 'brush', 'pad', 'thunder', 'rain', 'wind', 'noise'];
  function isDrum(x) { return typeof x === 'string' && DRUMS.indexOf(x.toLowerCase()) >= 0; }

  // "C4 E4:2 [C4 E4 G4]:4 r:1 | >G4:0.5 'A4 kick" -> events. Durations are sticky. '>' accent, "'" staccato.
  function parseNotes(str, opts) {
    opts = opts || {};
    var ev = [], t = 0, dur = opts.dur || 1, bars = [0], toks = String(str).replace(/\[([^\]]*)\]/g, function (a, inner) { return '[' + inner.trim().split(/\s+/).join('+') + ']'; }).trim().split(/\s+/);
    toks.forEach(function (tok) {
      if (!tok) return;
      if (tok === '|' || tok === '||' || tok === '|]') { if (bars[bars.length - 1] !== t) bars.push(t); return; }
      var acc = false, st = false;
      while (/^[>']/.test(tok)) { if (tok[0] === '>') acc = true; else st = true; tok = tok.slice(1); }
      var m = /^(.*?)(?::(\d*\.?\d+(?:\/\d+)?))?$/.exec(tok), body = m[1];
      if (m[2]) { var fr = m[2].split('/'); dur = parseFloat(fr[0]) / (fr[1] ? parseFloat(fr[1]) : 1); }
      var pitches = body.replace(/^\[|\]$/g, '').split(/[+,]|\s/).filter(Boolean);
      pitches.forEach(function (p) {
        if (p === 'r' || p === 'z' || p === '-' || p === '.') return;
        var mm;
        if (isDrum(p)) mm = p.toLowerCase();
        else if (/^\d+$/.test(p)) mm = parseInt(p, 10);
        else { mm = midiOf(p, opts.oct); if (mm === null) throw new Error('Bad note "' + p + '" in: ' + str); }
        ev.push({ t: t, d: dur, m: mm, v: acc ? 0.95 : 0.72, acc: acc, st: st });
      });
      t += dur;
    });
    return { ev: ev, len: t, bars: bars };
  }

  // ---- ABC (the subset the missions use: fields, keys/modes, accidentals, octaves, lengths, chords, ties, slurs,
  // tuplets, broken rhythm, grace notes, decorations, inline fields, voices, repeats with 1st/2nd endings)
  function normAbc(src) { return String(src).replace(/\\n/g, '\n').replace(/\\\|/g, '|').replace(/\r/g, '').replace(/\|\s*(?=[XTMLQKV]:)/g, '\n'); }
  var FIELD = /^([A-Za-z]):(.*)$/;
  var HEADER_FIELDS = 'XTMLQKVCRNOSZPwWIGHB';
  function splitAbc(src) { // -> {fields:[[name, value, voiceBodyIndex]], bodies:[{voice, text}]}
    var text = normAbc(src), parts = text.split(/(\n| \/ | \| )/), items = [], body = '';
    function flush() { if (body.trim()) items.push({ b: body }); body = ''; }
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (seg === '\n' || seg === ' / ') { body += ' '; continue; }
      if (seg === ' | ') { body += ' | '; continue; }
      var tr = seg.trim();
      if (!tr) continue;
      if (/^%%/.test(tr) || /^%/.test(tr)) continue;
      var fm = FIELD.exec(tr);
      if (fm && HEADER_FIELDS.indexOf(fm[1]) >= 0 && !/^[A-Ga-g]:/.test(tr.slice(0, 2)) || fm && 'XTMLQKVw'.indexOf(fm[1]) >= 0) {
        // a field segment; V: may be followed by body text on the same segment (V:1 name="x" | A B c)
        flush();
        if (fm[1] === 'V') {
          var vm = /^V:\s*(\S+)((?:\s+[A-Za-z]+=(?:"[^"]*"|\S+))*)\s*(.*)$/.exec(tr);
          items.push({ f: 'V', v: vm[1], attrs: vm[2] });
          if (vm[3]) body += vm[3] + ' ';
        } else if (fm[1] === 'w' || fm[1] === 'W') { /* lyrics: ignore */ }
        else { var fv = fm[2], bi = fv.indexOf('|'); if (bi >= 0 && 'KMLQX'.indexOf(fm[1]) >= 0) { items.push({ f: fm[1], v: fv.slice(0, bi).trim() }); body += fv.slice(bi) + ' '; } else items.push({ f: fm[1], v: fv.trim() }); }
        continue;
      }
      // body; split out inline "V:" switches
      var re = /(^|\s)V:\s*(\S+)((?:\s+[A-Za-z]+=(?:"[^"]*"|\S+))*)/g, last = 0, mm;
      while ((mm = re.exec(tr))) { body += tr.slice(last, mm.index) + ' '; flush(); items.push({ f: 'V', v: mm[2], attrs: mm[3] }); last = mm.index + mm[0].length; }
      body += tr.slice(last) + ' ';
    }
    flush();
    return items;
  }
  function parseMeter(v) {
    v = String(v || '').trim();
    if (v === 'C') return [4, 4]; if (v === 'C|') return [2, 2]; if (!v || v === 'none') return null;
    var m = /^\(?(\d+(?:\+\d+)*)\)?\/(\d+)/.exec(v); if (!m) return null;
    return [m[1].split('+').reduce(function (a, b) { return a + parseInt(b, 10); }, 0), parseInt(m[2], 10), m[1].indexOf('+') > 0 ? m[1].split('+').map(Number) : null];
  }
  function parseFrac(v) { var m = /^(\d+)\/(\d+)$/.exec(String(v).trim()); return m ? parseInt(m[1], 10) / parseInt(m[2], 10) : parseFloat(v) || 0.125; }
  function abcKey(v) { // -> {acc: {letterIdx: acc}, key (parsed), perc}
    v = String(v || 'C').trim();
    var perc = /perc/.test(v); v = v.replace(/\b(perc|clef=\S+|treble|bass|alto|tenor|transpose=\S+|octave=\S+)\b/g, '').trim();
    if (!v || v === 'none' || v === 'HP' || v === 'Hp') return { acc: {}, key: parseKey('C'), perc: perc };
    var m = /^([A-G](?:#|b)?)\s*([A-Za-z]*)\s*(.*)$/.exec(v);
    var key = parseKey(m ? m[1] + ' ' + (m[2] || '') : 'C');
    var acc = {}; keyScale({ tonic: key.tonic, mode: key.mode, steps: MODES[key.mode === 'harmonic' || key.mode === 'melodic' ? 'minor' : key.mode] }).forEach(function (d) { if (d.a) acc[d.l] = d.a; });
    // explicit accidentals after the key: K:D ^c _b
    if (m && m[3]) m[3].split(/\s+/).forEach(function (x) { var a = /^([_^=]+)([a-gA-G])$/.exec(x); if (a) acc[LETTERS.indexOf(a[2].toUpperCase())] = a[1] === '=' ? 0 : (a[1][0] === '^' ? a[1].length : -a[1].length); });
    return { acc: acc, key: key, perc: perc };
  }
  var DYN = { pppp: 0.2, ppp: 0.28, pp: 0.36, p: 0.46, mp: 0.56, mf: 0.66, f: 0.78, ff: 0.88, fff: 0.96, ffff: 1, sfz: 0.95, sf: 0.95, fp: 0.8 };
  function parseABC(src) {
    var items = splitAbc(src);
    var head = { L: null, M: [4, 4], meterRaw: '4/4', K: abcKey('C'), Q: null, T: '' };
    var voices = [], vmap = {}, cur = null, seenK = false;
    function voice(id, attrs) {
      if (!vmap[id]) {
        var name = attrs && /name="([^"]*)"/.exec(attrs), clef = attrs && /clef=(\w+)/.exec(attrs);
        vmap[id] = { id: id, name: name ? name[1] : (voices.length ? 'Voice ' + id : 'Voice ' + id), clef: clef ? clef[1] : null, text: '', K: head.K, M: head.M, L: head.L };
        voices.push(vmap[id]);
      }
      return vmap[id];
    }
    items.forEach(function (it) {
      if (it.f) {
        if (it.f === 'V') { cur = voice(it.v, it.attrs); if (!seenK) seenK = true; return; }
        if (it.f === 'T' && !head.T) head.T = it.v;
        if (it.f === 'M') { var me = parseMeter(it.v); head.meterRaw = it.v; if (cur) cur.text += '[M:' + it.v + ']'; else head.M = me; }
        if (it.f === 'L') { if (cur) cur.text += '[L:' + it.v + ']'; else head.L = parseFrac(it.v); }
        if (it.f === 'Q') { var q = /(?:(\d+)\/(\d+)\s*=\s*)?(\d+)/.exec(it.v); if (q) head.Q = q[1] ? parseFloat(q[3]) * 4 * parseInt(q[1], 10) / parseInt(q[2], 10) : parseFloat(q[3]); }
        if (it.f === 'K') { seenK = true; if (cur) cur.text += '[K:' + it.v + ']'; else { head.K = abcKey(it.v); head.Kraw = it.v; } }
        return;
      }
      if (!cur) cur = voice('1');
      cur.text += ' ' + it.b;
    });
    if (!voices.length) voice('1');
    if (!head.L) { var mm = head.M ? head.M[0] / head.M[1] : 1; head.L = mm < 0.75 ? 1 / 16 : 1 / 8; }
    var res = { title: head.T, meter: head.M, meterRaw: head.meterRaw, tempo: head.Q, key: head.K.key, voices: [], beatsPerBar: head.M ? head.M[0] * 4 / head.M[1] : null };
    voices.forEach(function (v) {
      if (v.K === head.K || !v.Kset) v.K = head.K; v.M = head.M; v.L = head.L;
      var pv = parseAbcBody(v.text, v);
      res.voices.push({ id: v.id, name: v.name, clef: v.clef || (pv.low ? 'bass' : 'treble'), ev: pv.ev, bars: pv.bars, len: pv.len, meters: pv.meters, chordSyms: pv.chordSyms });
    });
    res.len = Math.max.apply(null, res.voices.map(function (v) { return v.len; }).concat([0]));
    res.bars = res.voices[0] ? res.voices[0].bars : [0];
    return res;
  }
  function parseAbcBody(text, v) {
    // 1. tokens
    var toks = [], i = 0, n = text.length, m;
    var NOTE = /^([_^=]{0,2})([A-Ga-gzxZ])([,']*)(\d*)(\/*)(\d*)/;
    var gTok = guard('ABC tokens', 4 * n + 1000);
    while (i < n) {
      gTok();
      var c = text[i], rest = text.slice(i);
      if (/\s/.test(c) || c === '\\' || c === 'y' || c === '`') { i++; continue; }
      if (c === '%') { var e = text.indexOf('\n', i); i = e < 0 ? n : e; continue; }
      if (c === '"') { var j = text.indexOf('"', i + 1); toks.push({ k: 'cs', v: text.slice(i + 1, j < 0 ? n : j) }); i = j < 0 ? n : j + 1; continue; }
      if (c === '!' || c === '+' && /^\+[a-zA-Z<>]+\+/.test(rest)) { var j2 = text.indexOf(c, i + 1); if (j2 < 0) throw new Error('ABC: unclosed ' + c + ' decoration'); toks.push({ k: 'dec', v: text.slice(i + 1, j2) }); i = j2 + 1; continue; }
      if (c === '.' ) { toks.push({ k: 'dec', v: 'staccato' }); i++; continue; }
      if (c === '~') { toks.push({ k: 'dec', v: 'roll' }); i++; continue; }
      if (/[HLMOPSTuv]/.test(c) && /^[HLMOPSTuv][_^=]?[A-Ga-g]/.test(rest)) { toks.push({ k: 'dec', v: { H: 'fermata', T: 'trill', M: 'mordent', L: 'accent' }[c] || '' }); i++; continue; }
      if (c === '{') { var j3 = text.indexOf('}', i); if (j3 < 0) throw new Error('ABC: unclosed { grace notes'); toks.push({ k: 'grace', v: text.slice(i + 1, j3) }); i = j3 + 1; continue; }
      if ((m = /^\[([A-Za-z]):([^\]]*)\]/.exec(rest))) { toks.push({ k: 'field', f: m[1], v: m[2] }); i += m[0].length; continue; }
      if ((m = /^(:*\|\]|\[\||:*\|+:*|::|:+)(\[?\d(?:[,-]\d)*)?/.exec(rest)) && m[0]) {
        var b = m[1];
        toks.push({ k: 'bar', v: b, end: b[0] === ':', start: b[b.length - 1] === ':' && b.length > 1 || b === '::', fin: /\]/.test(b) });
        if (m[2]) toks.push({ k: 'ending', v: parseInt(m[2].replace('[', ''), 10) });
        i += m[0].length; continue;
      }
      if ((m = /^\[(\d)/.exec(rest))) { toks.push({ k: 'ending', v: parseInt(m[1], 10) }); i += m[0].length; continue; }
      if ((m = /^\((\d)(?::(\d*))?(?::(\d*))?/.exec(rest))) { var p = parseInt(m[1], 10); toks.push({ k: 'tup', p: p, q: m[2] ? parseInt(m[2], 10) : ({ 2: 3, 3: 2, 4: 3, 6: 2, 8: 3 }[p] || 2), r: m[3] ? parseInt(m[3], 10) : p }); i += m[0].length; continue; }
      if (c === '(' || c === ')') { i++; continue; }
      if (c === '-') { toks.push({ k: 'tie' }); i++; continue; }
      if ((m = /^(>+|<+)/.exec(rest))) { toks.push({ k: 'broken', v: m[1] }); i += m[0].length; continue; }
      if (c === '[') { // chord
        var j4 = text.indexOf(']', i); if (j4 < 0) throw new Error('ABC: unclosed [ chord'); var inner = text.slice(i + 1, j4), after = /^(\d*)(\/*)(\d*)/.exec(text.slice(j4 + 1));
        var notes = [], k2 = 0, mm2;
        while (k2 < inner.length) { if ((mm2 = NOTE.exec(inner.slice(k2))) && mm2[0]) { notes.push(mm2); k2 += mm2[0].length; } else k2++; }
        toks.push({ k: 'chord', notes: notes, len: after });
        i = j4 + 1 + after[0].length; continue;
      }
      if ((m = NOTE.exec(rest)) && m[0]) { toks.push({ k: 'note', m: m }); i += m[0].length; continue; }
      if (c === '&') { i++; continue; }
      i++; // unknown character: skip
    }
    // 2. expand repeats
    var out = [], start = 0, pass = 1, skip = false, gRep = guard('ABC repeats', 4 * toks.length + 1000);
    for (var ti = 0; ti < toks.length; ti++) {
      gRep();
      var tk = toks[ti];
      if (tk.k === 'ending') { if (pass === 2 && tk.v === 1) skip = true; continue; }
      if (tk.k === 'bar') {
        if (tk.end) {
          if (skip) { skip = false; pass = 1; out.push({ k: 'bar', v: '|' }); if (tk.start) start = ti + 1; continue; }
          if (pass === 1) { out.push({ k: 'bar', v: '|' }); pass = 2; ti = start - 1; continue; }
          pass = 1; out.push({ k: 'bar', v: '|' }); if (tk.start) start = ti + 1; continue;
        }
        if (tk.start) { start = ti + 1; pass = 1; }
        if (!skip) out.push(tk);
        continue;
      }
      if (!skip) out.push(tk);
    }
    // 3. timing
    var ev = [], t = 0, bars = [0], meters = [], acc = {}, keyAcc = v.K.acc, L = v.L, vel = 0.7, dec = [], tup = null, tie = false, brokenNext = 1, lastEvs = [], low = 0, cnt = 0, chordSyms = [];
    var unit = 4 * L; // beats per L
    function lenOf(num, sl, den) { var x = num ? parseInt(num, 10) : 1, d = 1; if (sl) d = den ? parseInt(den, 10) : Math.pow(2, sl.length); return x / d; }
    function pitchOf(acStr, letter, oct) {
      var up = letter === letter.toLowerCase(), l = LETTERS.indexOf(letter.toUpperCase());
      var o = up ? 5 : 4; for (var q = 0; q < oct.length; q++) o += oct[q] === "'" ? 1 : -1;
      var a;
      if (acStr) { a = acStr[0] === '=' ? 0 : acStr[0] === '^' ? acStr.length : -acStr.length; acc[l + '_' + o] = a; }
      else if ((l + '_' + o) in acc) a = acc[l + '_' + o];
      else a = keyAcc[l] || 0;
      return 12 * (o + 1) + LPC[l] + a;
    }
    function place(midis, d, isRest) {
      var mult = brokenNext; brokenNext = 1;
      if (tup) { d = d * tup.q / tup.p; if (--tup.r <= 0) tup = null; }
      d *= mult;
      var decs = dec; dec = [];
      if (tie && lastEvs.length && !isRest) { // extend the tied notes
        var matched = false;
        lastEvs.forEach(function (le) { if (midis.indexOf(le.m) >= 0) { le.d += d; matched = true; } });
        tie = false;
        if (matched) { t += d; return; }
      }
      tie = false;
      var made = [];
      if (!isRest) midis.forEach(function (mm) {
        var e = { t: t, d: d, m: mm, v: vel };
        decs.forEach(function (x) {
          if (DYN[x]) { vel = DYN[x]; e.v = vel; }
          if (x === '>' || x === 'accent' || x === 'emphasis' || x === 'sfz' || x === 'sf') { e.acc = true; e.v = Math.min(1, e.v * 1.3); }
          if (x === 'staccato' || x === 'staccatissimo') e.st = true;
          if (x === 'trill' || x === 'tr' || x === 'mordent' || x === 'turn' || x === 'roll' || x === 'uppermordent' || x === 'lowermordent') e.orn = x;
          if (x === 'fermata') e.ferm = true;
          if (x === 'crescendo(' || x === '<(') e.cresc = 1;
        });
        if (!decs.length || !decs.some(function (x) { return DYN[x]; })) e.v = e.v || vel;
        ev.push(e); made.push(e); cnt++; if (mm < 57) low++;
      });
      else decs.forEach(function (x) { if (DYN[x]) vel = DYN[x]; });
      lastEvs = made.length ? made : lastEvs;
      t += d;
    }
    out.forEach(function (tk) {
      if (tk.k === 'cs') { chordSyms.push({ t: t, v: tk.v }); return; }
      if (tk.k === 'dec') { dec.push(tk.v); return; }
      if (tk.k === 'tie') { tie = true; return; }
      if (tk.k === 'tup') { tup = { p: tk.p, q: tk.q, r: tk.r }; return; }
      if (tk.k === 'broken') { var x = tk.v.length, f = tk.v[0] === '>' ? 2 - Math.pow(0.5, x) : Math.pow(0.5, x); if (lastEvs.length && lastEvs[0].t + lastEvs[0].d === t) { var old = lastEvs[0].d, nw = old * f; lastEvs.forEach(function (le) { le.d = nw; }); t += nw - old; } brokenNext = 2 - f; return; }
      if (tk.k === 'field') {
        if (tk.f === 'M') { var me = parseMeter(tk.v); if (me) meters.push({ t: t, m: me }); }
        if (tk.f === 'L') { L = parseFrac(tk.v); unit = 4 * L; }
        if (tk.f === 'K') keyAcc = abcKey(tk.v).acc;
        return;
      }
      if (tk.k === 'bar') { acc = {}; if (bars[bars.length - 1] !== t) bars.push(t); return; }
      if (tk.k === 'grace') {
        var gn = [], gi = 0, gm, gs = tk.v.replace(/^\//, '');
        while (gi < gs.length) { if ((gm = /^([_^=]{0,2})([A-Ga-g])([,']*)(\d*)(\/*)(\d*)/.exec(gs.slice(gi))) && gm[0]) { gn.push(pitchOf(gm[1], gm[2], gm[3])); gi += gm[0].length; } else gi++; }
        var gl = 0.08; gn.forEach(function (gp, k) { ev.push({ t: Math.max(0, t - gl * (gn.length - k)), d: gl, m: gp, v: vel * 0.8, grace: true }); });
        return;
      }
      if (tk.k === 'note') {
        var mm = tk.m, d = lenOf(mm[4], mm[5], mm[6]) * unit;
        if (mm[2] === 'z' || mm[2] === 'x') { place([], d, true); return; }
        if (mm[2] === 'Z') { var bpb = v.M ? v.M[0] * 4 / v.M[1] : 4; place([], (mm[4] ? parseInt(mm[4], 10) : 1) * bpb, true); return; }
        place([pitchOf(mm[1], mm[2], mm[3])], d);
        return;
      }
      if (tk.k === 'chord') {
        var notes = tk.notes.filter(function (q) { return 'zx'.indexOf(q[2]) < 0; });
        var inner = tk.notes[0] ? lenOf(tk.notes[0][4], tk.notes[0][5], tk.notes[0][6]) : 1;
        var dd = inner * lenOf(tk.len[1], tk.len[2], tk.len[3]) * unit;
        place(notes.map(function (q) { return pitchOf(q[1], q[2], q[3]); }), dd);
      }
    });
    if (bars[bars.length - 1] < t - 1e-9) bars.push(t);
    return { ev: ev, len: t, bars: bars, meters: meters, low: cnt && low / cnt > 0.6, chordSyms: chordSyms };
  }
  // ornaments -> extra notes (trill, mordent, turn) using scale steps of a key
  function expandOrnaments(ev, key) {
    var out = [];
    var pcs = key ? keyPcs(key) : null;
    function up(m) { if (!pcs) return m + 2; for (var k = 1; k <= 2; k++) if (pcs.indexOf(((m + k) % 12 + 12) % 12) >= 0) return m + k; return m + 2; }
    function dn(m) { if (!pcs) return m - 2; for (var k = 1; k <= 2; k++) if (pcs.indexOf(((m - k) % 12 + 12) % 12) >= 0) return m - k; return m - 2; }
    ev.forEach(function (e) {
      if (!e.orn || typeof e.m !== 'number') { out.push(e); return; }
      var u = up(e.m), q = 0.125, t = e.t, k = 0;
      if (e.orn === 'trill' || e.orn === 'tr') {
        var gTr = guard('trill', 20000);
        while (t + q <= e.t + e.d * 0.85) { gTr(); out.push({ t: t, d: q, m: k % 2 ? e.m : u, v: e.v * 0.9, inst: e.inst, part: e.part }); t += q; k++; }
        out.push({ t: t, d: e.t + e.d - t, m: e.m, v: e.v, inst: e.inst, part: e.part });
      } else if (e.orn === 'mordent' || e.orn === 'lowermordent' || e.orn === 'uppermordent' || e.orn === 'roll') {
        var o2 = e.orn === 'lowermordent' ? dn(e.m) : u;
        out.push({ t: t, d: q, m: e.m, v: e.v, inst: e.inst, part: e.part }, { t: t + q, d: q, m: o2, v: e.v * 0.9, inst: e.inst, part: e.part }, { t: t + 2 * q, d: Math.max(q, e.d - 2 * q), m: e.m, v: e.v, inst: e.inst, part: e.part });
      } else if (e.orn === 'turn') {
        [u, e.m, dn(e.m)].forEach(function (p, i) { out.push({ t: t + i * q, d: q, m: p, v: e.v * 0.9, inst: e.inst, part: e.part }); });
        out.push({ t: t + 3 * q, d: Math.max(q, e.d - 3 * q), m: e.m, v: e.v, inst: e.inst, part: e.part });
      } else out.push(e);
    });
    return out;
  }
  ML.parseNotes = parseNotes; ML.parseABC = parseABC; ML.isDrum = isDrum; ML.DRUMS = DRUMS;

  /* ------------------------------------------------------------------ music specs -> events */
  // A "music spec" is what any config uses to say what to play. Forms (see TEMPLATES.md, "Music specs"):
  //  "C4 E4 G4:2"              notes string            {abc: "X:1 ..."}           ABC (all voices, or voice: "2")
  //  {notes: "...", inst}       notes + options          {chords: "I IV V7 I", key: "C", dur: 2, style: "block"}
  //  {drums: {kick: "x...x...", snare: "....x..."}, step: 0.5}                     {scale: "dorian", tonic: "D4"}
  //  {degrees: "1 2 3 5 1'", key: "F", dur: 1}           {seq: [spec, ...]} one after another   [spec, ...] together
  //  {rest: 2}                  silence                  {midi: "url"} (played by MusicLabs.play only)
  // Common options on any object spec: inst, vel, transpose, oct, at (start beat), repeat, part, dur, artic, swing
  var STYLE_INST = { pad: 'strings', continuo: 'harpsichord', strum: 'guitar', chug: 'eguitar', offbeat: 'organ', reggae: 'organ', shuffle: 'piano', walking: 'piano', bossa: 'guitar', satb: 'choir', alberti: 'piano', stride: 'piano', block: 'piano', broken: 'piano', arp: 'harp', repeated: 'piano', waltz: 'piano', bass: 'bass', march: 'brass', tremolo: 'strings', pizz: 'pizz', montuno: 'piano', ska: 'eguitar', funk: 'eguitar', rock: 'eguitar' };
  function chordList(str, key, defDur) {
    var out = [], last = null;
    String(str).replace(/\|/g, ' ').trim().split(/\s+/).forEach(function (tok) {
      if (!tok) return;
      var m = /^(.*?)(?::(\d*\.?\d+))?$/.exec(tok), name = m[1], d = m[2] ? parseFloat(m[2]) : defDur;
      if (name === '%' || name === '-') { out.push({ ch: last, d: d, name: last ? last.label : '' }); return; }
      if (name === 'r' || name === 'N.C.' || name === 'NC' || name === '_') { out.push({ ch: null, d: d, name: '' }); return; }
      var ch = chordOf(name, key);
      if (!ch) throw new Error('Unknown chord "' + name + '"');
      ch.label = name; last = ch;
      out.push({ ch: ch, d: d, name: name });
    });
    return out;
  }
  function accompany(list, opts) {
    var ev = [], t = 0, prev = null, style = opts.style || 'block', meter = opts.meter || 4;
    var nV = style === 'satb' ? 3 : (opts.voices || 3);
    list.forEach(function (it) {
      var d = it.d;
      if (!it.ch) { t += d; return; }
      var vc = voiceChord(it.ch, prev, { voices: nV, lo: opts.lo || (style === 'satb' ? 55 : 57), hi: opts.hi || (style === 'satb' ? 79 : 79), bassLo: opts.bassLo || 40 });
      if (opts.voicing === 'spread') vc.upper = vc.upper.map(function (m, i) { return i === 0 ? m - 12 : m; }).sort(function (a, b) { return a - b; });
      prev = vc.upper;
      var up = vc.upper, b = vc.bass, U = function (tt, dd, ms, v, extra) { ms.forEach(function (m, i) { var e = { t: tt, d: dd, m: m, v: v || 0.55, chordName: it.name }; if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; }); ev.push(e); }); };
      var B = function (tt, dd, m, v) { if (opts.bass !== false) ev.push({ t: tt, d: dd, m: m, v: v || 0.7, part: 'bass', inst: opts.bassInst || undefined, chordName: it.name }); };
      var k, x;
      switch (style) {
        case 'broken': case 'arp':
          B(t, d, b);
          for (k = 0, x = 0; x < d - 1e-9; k++, x += 0.5) U(t + x, 0.5, [up[k % up.length] + (Math.floor(k / up.length) % 2 ? 12 : 0)], 0.5);
          break;
        case 'alberti':
          B(t, d, b, 0.5);
          var pat = [up[0], up[2] || up[1], up[1], up[2] || up[1]];
          for (k = 0, x = 0; x < d - 1e-9; k++, x += 0.5) U(t + x, 0.5, [pat[k % 4] - 12], 0.45);
          break;
        case 'repeated':
          B(t, d, b); for (x = 0; x < d - 1e-9; x += 0.5) U(t + x, 0.45, up, 0.42); break;
        case 'waltz':
          for (x = 0; x < d - 1e-9; x += 3) { B(t + x, 1, b); U(t + x + 1, 0.8, up, 0.45); U(t + x + 2, 0.8, up, 0.42); } break;
        case 'offbeat': case 'ska':
          for (x = 0; x < d - 1e-9; x += 1) { if (x % 2 === 0) B(t + x, 0.9, b); U(t + x + 0.5, 0.25, up, 0.5); } break;
        case 'reggae':
          for (x = 0; x < d - 1e-9; x += 2) { if (x === 0 || (x % 4 === 2)) B(t + x + (x % 4 === 2 ? 0 : 0), 1.4, b); U(t + x + 1, 0.3, up, 0.55); } break;
        case 'stride': case 'march':
          for (x = 0; x < d - 1e-9; x += 2) { B(t + x, 0.9, x % 4 === 2 ? b + 7 - (b + 7 > 55 ? 12 : 0) : b); U(t + x + 1, 0.7, up, 0.5); } break;
        case 'shuffle':
          var bl = [0, 7, 9, 7]; // boogie: root 5 6 5 in quavers (swung)
          for (k = 0, x = 0; x < d - 1e-9; k++, x += 0.5) B(t + x, 0.45, b + bl[Math.floor(k / 2) % 4] - (b > 47 ? 12 : 0), k % 2 ? 0.5 : 0.65);
          for (x = 1; x < d - 1e-9; x += 2) U(t + x, 0.6, up, 0.45);
          break;
        case 'walking':
          var tones = [b, b + (it.ch.q === 'm' || it.ch.q === 'm7' ? 3 : 4), b + 7, b + 9];
          for (k = 0, x = 0; x < d - 1e-9; k++, x += 1) B(t + x, 0.9, tones[k % 4] - (tones[k % 4] > 55 ? 12 : 0), 0.65);
          for (x = 0; x < d - 1e-9; x += 2) U(t + x + 1, 0.4, up, 0.4);
          break;
        case 'bossa':
          for (x = 0; x < d - 1e-9; x += 2) { B(t + x, 1.4, b); B(t + x + 1.5, 0.45, b + 7 - (b + 7 > 52 ? 12 : 0), 0.55); }
          [0, 1.5, 3].forEach(function (o) { if (o < d) U(t + o, 0.4, up, 0.42); });
          break;
        case 'strum': case 'rock': case 'funk':
          B(t, d, b - 12 >= 28 ? b : b);
          for (k = 0, x = 0; x < d - 1e-9; k++, x += 0.5) up.forEach(function (m, i) { var dir = k % 2 ? up.length - 1 - i : i; ev.push({ t: t + x + dir * 0.02, d: 0.45, m: m, v: k % 2 ? 0.4 : 0.55, chordName: it.name }); });
          break;
        case 'chug':
          for (x = 0; x < d - 1e-9; x += 0.5) { ev.push({ t: t + x, d: 0.22, m: b + 12, v: 0.6 }, { t: t + x, d: 0.22, m: b + 19, v: 0.6 }); } break;
        case 'continuo':
          B(t, d, b); for (x = 0; x < d - 1e-9; x += 1) U(t + x, 0.9, up, 0.45); break;
        case 'tremolo':
          B(t, d, b); for (x = 0; x < d - 1e-9; x += 0.125) U(t + x, 0.12, up, 0.35); break;
        case 'pizz':
          for (x = 0; x < d - 1e-9; x += 1) { B(t + x, 0.4, b); U(t + x, 0.3, up, 0.4); } break;
        case 'bass':
          B(t, d, b); break;
        case 'satb':
          // B + T A S; tag parts so M15/M13 can solo them
          ev.push({ t: t, d: d, m: b, v: 0.6, part: 'B' });
          ['T', 'A', 'S'].forEach(function (pn, i) { ev.push({ t: t, d: d, m: up[i], v: 0.6, part: pn }); });
          break;
        default: // block / pad
          B(t, d, b); U(t, d, up, style === 'pad' ? 0.4 : 0.5);
      }
      t += d;
    });
    return { ev: ev, len: t };
  }
  function drumEvents(sp, opts) {
    var ev = [], step = sp.step || 0.5, len = 0;
    Object.keys(sp.drums).forEach(function (name) {
      var pat = String(sp.drums[name]).replace(/[\s|]/g, ''), inst = name.replace(/\d+$/, '');
      for (var i = 0; i < pat.length; i++) {
        var c = pat[i];
        if (c === '.' || c === '-' || c === '0' || c === '_') continue;
        var acc = c === 'X' || c === 'A';
        var m = isDrum(inst) ? inst : (opts && opts.pitch ? midiOf(opts.pitch) : 60);
        ev.push({ t: i * step, d: step, m: m, v: acc ? 0.95 : c === 'o' || c === 'g' ? 0.35 : 0.7, acc: acc, part: name });
      }
      len = Math.max(len, pat.length * step);
    });
    return { ev: ev, len: len };
  }
  function degreeEvents(sp) {
    var key = parseKey(sp.key || 'C'), steps = scaleSteps(sp.scale || (key.mode === 'minor' ? 'natural minor' : key.mode)) || key.steps;
    var tonic = midiOf(sp.tonic || (spName(key.tonic) + (sp.oct || 4)));
    var ev = [], t = 0, dur = sp.dur || 1;
    String(sp.degrees).trim().split(/\s+/).forEach(function (tok) {
      if (tok === '|') return;
      var m = /^([#b]?)(-?\d+)([',]*)(?::(\d*\.?\d+))?$/.exec(tok);
      if (!m) { if (/^r/.test(tok)) { var rm = /:(\d*\.?\d+)/.exec(tok); t += rm ? parseFloat(rm[1]) : dur; } return; }
      if (m[4]) dur = parseFloat(m[4]);
      var dg = parseInt(m[2], 10) - 1, n = steps.length, oct = Math.floor(dg / n), idx = ((dg % n) + n) % n;
      var mm = tonic + steps[idx] + 12 * oct + (m[1] === '#' ? 1 : m[1] === 'b' ? -1 : 0);
      for (var q = 0; q < m[3].length; q++) mm += m[3][q] === "'" ? 12 : -12;
      ev.push({ t: t, d: dur, m: mm, v: 0.7 });
      t += dur;
    });
    return { ev: ev, len: t };
  }
  // the main builder: spec -> {ev, len, meta}
  function build(sp, ctx) {
    ctx = ctx || {};
    var r;
    if (sp === null || sp === undefined || sp === '') return { ev: [], len: 0, meta: {} };
    if (typeof sp === 'string') sp = /^\s*X:|\bK:/.test(sp) ? { abc: sp } : { notes: sp };
    if (Array.isArray(sp)) sp = { par: sp };
    var key = sp.key || ctx.key, meta = {};
    if (sp.par) {
      var ev = [], len = 0;
      sp.par.forEach(function (x) { var q = build(x, { key: key, inst: sp.inst || ctx.inst }); ev = ev.concat(q.ev); len = Math.max(len, q.len); if (q.meta) Object.keys(q.meta).forEach(function (k) { if (meta[k] === undefined) meta[k] = q.meta[k]; }); });
      r = { ev: ev, len: len };
    } else if (sp.seq) {
      var ev2 = [], t = 0;
      sp.seq.forEach(function (x) { var q = build(x, { key: key, inst: sp.inst || ctx.inst }); q.ev.forEach(function (e) { e.t += t; ev2.push(e); }); t += q.len; if (q.meta) Object.keys(q.meta).forEach(function (k) { if (meta[k] === undefined) meta[k] = q.meta[k]; }); });
      r = { ev: ev2, len: t };
    } else if (sp.rest !== undefined) r = { ev: [], len: sp.rest };
    else if (sp.notes !== undefined) { r = parseNotes(sp.notes, { dur: sp.dur, oct: sp.oct4 }); meta.bars = r.bars; }
    else if (sp.abc) {
      var a = parseABC(sp.abc), want = sp.voice !== undefined ? [].concat(sp.voice).map(String) : null, ev3 = [];
      a.voices.forEach(function (v, i) {
        if (want && want.indexOf(String(v.id)) < 0 && want.indexOf(String(i + 1)) < 0) return;
        var vo = (sp.voices && (sp.voices[v.id] || sp.voices[i + 1])) || {};
        if (vo.on === false) return;
        expandOrnaments(v.ev, a.key).forEach(function (e) { e.part = e.part || vo.part || ('v' + v.id); if (vo.inst) e.inst = vo.inst; if (vo.transpose && typeof e.m === 'number') e.m += vo.transpose; if (vo.vol !== undefined) e.v *= vo.vol; ev3.push(e); });
      });
      r = { ev: ev3, len: a.len };
      meta = { bars: a.bars, meter: a.meter, tempo: a.tempo, key: a.key, abc: a, beatsPerBar: a.beatsPerBar };
    } else if (sp.chords) {
      var k = parseKey(key || 'C');
      var list = chordList(sp.chords, k, sp.dur || 4);
      r = accompany(list, { style: sp.style, bass: sp.bass === false ? false : true, bassInst: typeof sp.bass === 'string' ? sp.bass : (sp.bassInst || undefined), voices: sp.voices, voicing: sp.voicing, lo: sp.lo, hi: sp.hi });
      if (!sp.inst && STYLE_INST[sp.style]) r.ev.forEach(function (e) { if (!e.inst) e.inst = STYLE_INST[sp.style]; });
      var tt = 0; meta.chords = list.map(function (it) { var o = { t: tt, d: it.d, name: it.name, ch: it.ch }; tt += it.d; return o; });
    } else if (sp.drums) r = drumEvents(sp, sp);
    else if (sp.degrees !== undefined) r = degreeEvents(sp);
    else if (sp.scale) {
      var steps = scaleSteps(sp.scale) || [0, 2, 4, 5, 7, 9, 11], ton = midiOf(sp.tonic || 'C4'), ms = steps.map(function (x) { return ton + x; }).concat([ton + 12]);
      if (sp.dir === 'down') ms.reverse(); else if (sp.dir !== 'up') ms = ms.concat(ms.slice(0, -1).reverse());
      var dd = sp.dur || 0.5; r = { ev: ms.map(function (m, i) { return { t: i * dd, d: dd * 0.95, m: m, v: 0.65 }; }), len: ms.length * dd };
    } else if (sp.midi) r = { ev: [], len: 0, midi: sp.midi };
    else if (sp.tone) r = { ev: [{ t: 0, d: sp.tone.dur || 2, m: midiOf(sp.tone.note || 'A4'), v: 0.7, tone: sp.tone }], len: sp.tone.dur || 2 };
    else r = { ev: [], len: 0 };
    // common options
    var evs = r.ev;
    if (sp.inst) evs.forEach(function (e) { if (!e.inst || sp.force) e.inst = sp.inst; });
    if (sp.part) evs.forEach(function (e) { if (!e.part || sp.forcePart !== false) e.part = sp.part; });
    if (ctx.inst) evs.forEach(function (e) { if (!e.inst) e.inst = ctx.inst; });
    if (sp.vel !== undefined) evs.forEach(function (e) { e.v *= sp.vel / 0.7; });
    if (sp.vol !== undefined) evs.forEach(function (e) { e.v *= sp.vol; });
    var tr = (sp.transpose || 0) + (sp.degrees !== undefined ? 0 : 12 * (sp.oct || 0));
    if (tr) evs.forEach(function (e) { if (typeof e.m === 'number') e.m += tr; });
    if (sp.artic) evs = articulate(evs, sp.artic);
    if (sp.swing) evs = swingEv(evs, sp.swing);
    if (sp.repeat && sp.repeat > 1) { var base = evs.slice(), L = r.len; for (var q = 1; q < sp.repeat; q++) base.forEach(function (e) { var c = {}; for (var kk in e) c[kk] = e[kk]; c.t += q * L; evs.push(c); }); r.len = L * sp.repeat; }
    var at = sp.at || sp.delay || 0;
    if (at) { evs.forEach(function (e) { e.t += at; }); r.len += at; }
    if (sp.len) r.len = sp.len;
    r.ev = evs; r.meta = meta;
    if (sp.tempo) r.meta.tempo = sp.tempo;
    return r;
  }
  function articulate(ev, a) {
    var f = { legato: 1.0, tenuto: 0.97, detached: 0.72, staccato: 0.42, staccatissimo: 0.25, marcato: 0.7, accents: 0.85, accent: 0.85, portato: 0.85 }[a];
    if (f === undefined) f = 1;
    return ev.map(function (e) { var c = {}; for (var k in e) c[k] = e[k]; c.d = e.d * f; if (a === 'accents' || a === 'accent' || a === 'marcato') c.v = Math.min(1, e.v * 1.25); if (a === 'legato') c.legato = true; return c; });
  }
  // swing: 0.5 = straight, 0.667 = triplet swing, 0.75 = dotted. Moves off-beat quavers later.
  function swingEv(ev, sw, unit) {
    unit = unit || 1;
    if (!sw || Math.abs(sw - 0.5) < 1e-6) return ev;
    return ev.map(function (e) {
      var c = {}; for (var k in e) c[k] = e[k];
      var pos = e.t / unit, beat = Math.floor(pos + 1e-9), fr = pos - beat;
      if (Math.abs(fr - 0.5) < 1e-6) { c.t = (beat + sw) * unit; c.d = Math.min(e.d, (1 - sw) * unit * 0.98) || e.d; }
      else if (Math.abs(fr) < 1e-6 && Math.abs(e.d - 0.5 * unit) < 1e-6) c.d = sw * unit * 0.98;
      return c;
    });
  }
  // dynamics shapes over the whole passage: flat, arch, rise (cresc), fall (dim)
  function dynShape(ev, shape, len) {
    if (!shape || shape === 'flat') return ev;
    return ev.map(function (e) {
      var x = len ? e.t / len : 0, f = 1;
      if (shape === 'arch') f = 0.55 + 0.75 * Math.sin(Math.PI * x);
      else if (shape === 'rise' || shape === 'cresc') f = 0.45 + 0.85 * x;
      else if (shape === 'fall' || shape === 'dim') f = 1.25 - 0.8 * x;
      var c = {}; for (var k in e) c[k] = e[k]; c.v = clamp(e.v * f, 0.05, 1); return c;
    });
  }
  ML.build = build; ML.chordList = chordList; ML.swing = swingEv; ML.articulate = articulate; ML.dynShape = dynShape; ML.expandOrnaments = expandOrnaments;

  /* ------------------------------------------------------------------ audio: context, timbres, effects */
  var A = { ctx: null, master: null, out: null, analyser: null, volume: 0.8, rev: null, stats: { ctxCreated: 0, notes: 0, players: 0, gestureOnly: true } };
  try { var sv = isBrowser && window.localStorage && localStorage.getItem('ml-volume'); if (sv !== null && sv !== undefined && sv !== '') A.volume = clamp(parseFloat(sv), 0, 1); } catch (e) { /* private mode */ }
  // Create (or resume) the AudioContext. Call only from a user gesture (click / key / touch handler).
  function ctx() {
    if (!A.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      A.ctx = new AC({ latencyHint: 'interactive' });
      A.stats.ctxCreated++;
      A.stats.ctxCreatedAt = Date.now();
      A.master = A.ctx.createGain(); A.master.gain.value = A.volume * A.volume;
      var lim = A.ctx.createDynamicsCompressor();
      lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.15;
      A.analyser = A.ctx.createAnalyser(); A.analyser.fftSize = 2048; A.analyser.smoothingTimeConstant = 0.6;
      A.master.connect(lim); lim.connect(A.analyser); A.analyser.connect(A.ctx.destination);
      A.out = A.master;
    }
    if (A.ctx.state === 'suspended' && A.ctx.resume) A.ctx.resume();
    return A.ctx;
  }
  function setVolume(v) {
    A.volume = clamp(v, 0, 1);
    try { localStorage.setItem('ml-volume', String(A.volume)); } catch (e) { /* ignore */ }
    if (A.master) A.master.gain.setTargetAtTime(A.volume * A.volume, A.ctx.currentTime, 0.02);
    if (isBrowser) document.querySelectorAll('.ml-vol input').forEach(function (i) { if (Math.abs(i.value - A.volume * 100) > 0.5) i.value = Math.round(A.volume * 100); });
  }
  // shared reverb send (generated impulse response)
  function impulse(ac, secs, decay) {
    var sr = ac.sampleRate, n = Math.max(1, Math.floor(sr * secs)), buf = ac.createBuffer(2, n, sr);
    for (var ch = 0; ch < 2; ch++) { var d = buf.getChannelData(ch), r = rng(7 + ch); for (var i = 0; i < n; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / n, decay || 3); }
    return buf;
  }
  function reverbSend(ac, dest) {
    var key = dest === A.out ? 'main' : null;
    if (key && A.rev && A.rev.ac === ac) return A.rev.in;
    var cv = ac.createConvolver(); cv.buffer = impulse(ac, 2.2, 3.2);
    var g = ac.createGain(); g.gain.value = 0.5; g.connect(cv); cv.connect(dest);
    if (key) A.rev = { ac: ac, in: g };
    return g;
  }
  function distCurve(amount) {
    var k = amount * 100 + 1, n = 1024, c = new Float32Array(n);
    for (var i = 0; i < n; i++) { var x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)) * (amount > 0 ? 0.7 : 1); }
    return c;
  }
  var NOISE = {};
  function noiseBuf(ac) {
    if (NOISE.ac === ac) return NOISE.buf;
    var n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), r = rng(3);
    for (var i = 0; i < n; i++) d[i] = r() * 2 - 1;
    NOISE = { ac: ac, buf: b };
    return b;
  }

  // ---- timbres. kind: pw (additive periodic wave), ks (plucked string), fm, formant (voice), osc (raw), drum
  var INST = {
    piano: { k: 'pw', h: [1, 0.55, 0.32, 0.22, 0.12, 0.1, 0.06, 0.05, 0.03], a: 0.003, tau: 1.3, r: 0.25, lp: [5200, 1600, 0.9], g: 0.5 },
    epiano: { k: 'fm', ratio: 1, idx: 1.4, idxTau: 0.4, a: 0.002, tau: 1.6, r: 0.3, g: 0.45 },
    harpsichord: { k: 'pw', h: [1, 0.9, 0.75, 0.6, 0.55, 0.45, 0.4, 0.35, 0.3, 0.25, 0.22, 0.2], a: 0.001, tau: 0.9, r: 0.12, hp: 180, g: 0.3 },
    organ: { k: 'pw', h: [1, 0.85, 0.5, 0.45, 0, 0.3, 0, 0.25, 0, 0, 0, 0.12], a: 0.025, s: 1, r: 0.08, g: 0.32 },
    harmonium: { k: 'pw', h: [1, 0.75, 0.62, 0.5, 0.42, 0.36, 0.3, 0.25, 0.2, 0.16], a: 0.06, s: 1, r: 0.12, det: 6, lp: [3200], g: 0.3 },
    accordion: { k: 'pw', h: [1, 0.7, 0.6, 0.5, 0.42, 0.36, 0.3, 0.25], a: 0.04, s: 1, r: 0.1, det: 10, g: 0.3 },
    strings: { k: 'osc', w: 'sawtooth', a: 0.09, s: 1, r: 0.3, lp: [2600], vib: [5.4, 11, 0.18], det: 7, g: 0.22 },
    violin: { k: 'osc', w: 'sawtooth', a: 0.06, s: 1, r: 0.22, lp: [3600], vib: [5.8, 16, 0.15], g: 0.24 },
    viola: { k: 'osc', w: 'sawtooth', a: 0.07, s: 1, r: 0.25, lp: [2600], vib: [5.4, 14, 0.15], g: 0.25 },
    cello: { k: 'osc', w: 'sawtooth', a: 0.08, s: 1, r: 0.3, lp: [1800], vib: [5.2, 13, 0.15], g: 0.3 },
    contrabass: { k: 'osc', w: 'sawtooth', a: 0.1, s: 1, r: 0.3, lp: [900], vib: [5, 9, 0.2], g: 0.38 },
    erhu: { k: 'osc', w: 'sawtooth', a: 0.07, s: 1, r: 0.2, lp: [2200], bp: [1500, 1.2], vib: [6.5, 28, 0.08], g: 0.3 },
    pizz: { k: 'ks', bright: 0.5, decay: 0.985, g: 0.6, r: 0.08 },
    flute: { k: 'pw', h: [1, 0.22, 0.09, 0.04], a: 0.06, s: 1, r: 0.12, vib: [5, 10, 0.2], breath: 0.05, g: 0.42 },
    piccolo: { k: 'pw', h: [1, 0.12, 0.04], a: 0.04, s: 1, r: 0.1, vib: [5.5, 10, 0.2], breath: 0.04, g: 0.32 },
    dizi: { k: 'pw', h: [1, 0.35, 0.25, 0.12, 0.08], a: 0.03, s: 1, r: 0.1, vib: [6, 18, 0.1], breath: 0.06, g: 0.36 },
    recorder: { k: 'pw', h: [1, 0.16, 0.1, 0.03, 0.02], a: 0.03, s: 1, r: 0.06, chiff: 0.09, g: 0.42 },
    panpipe: { k: 'pw', h: [1, 0.1, 0.06], a: 0.05, s: 1, r: 0.15, breath: 0.12, g: 0.4 },
    clarinet: { k: 'pw', h: [1, 0.02, 0.45, 0.02, 0.25, 0.02, 0.12, 0.01, 0.06], a: 0.04, s: 1, r: 0.08, lp: [3000], g: 0.38 },
    oboe: { k: 'pw', h: [0.55, 1, 0.85, 0.55, 0.42, 0.3, 0.2, 0.12, 0.08], a: 0.03, s: 1, r: 0.08, lp: [3800], vib: [5.5, 8, 0.25], g: 0.3 },
    coranglais: { k: 'pw', h: [0.7, 1, 0.7, 0.4, 0.25, 0.15, 0.08], a: 0.04, s: 1, r: 0.1, lp: [2600], vib: [5, 8, 0.25], g: 0.32 },
    bassoon: { k: 'pw', h: [0.6, 1, 0.8, 0.6, 0.4, 0.25, 0.15], a: 0.04, s: 1, r: 0.1, lp: [1800], g: 0.4 },
    sax: { k: 'pw', h: [1, 0.85, 0.65, 0.52, 0.42, 0.32, 0.25, 0.18, 0.12], a: 0.03, s: 1, r: 0.1, lp: [2600], vib: [5, 14, 0.3], g: 0.3 },
    brass: { k: 'osc', w: 'sawtooth', a: 0.04, s: 1, r: 0.15, lpEnv: [500, 3200, 0.07], vib: [5, 6, 0.3], g: 0.24 },
    trumpet: { k: 'osc', w: 'sawtooth', a: 0.03, s: 1, r: 0.12, lpEnv: [700, 4200, 0.05], vib: [5.5, 8, 0.3], g: 0.24 },
    horn: { k: 'osc', w: 'sawtooth', a: 0.06, s: 1, r: 0.2, lpEnv: [300, 1300, 0.12], g: 0.32 },
    stoppedhorn: { k: 'osc', w: 'sawtooth', a: 0.03, s: 1, r: 0.12, lp: [900], bp: [2400, 3], g: 0.26 },
    trombone: { k: 'osc', w: 'sawtooth', a: 0.05, s: 1, r: 0.15, lpEnv: [400, 2200, 0.09], g: 0.3 },
    tuba: { k: 'osc', w: 'sawtooth', a: 0.06, s: 1, r: 0.18, lpEnv: [200, 800, 0.1], g: 0.42 },
    guitar: { k: 'ks', bright: 0.55, decay: 0.996, g: 0.55, r: 0.15 },
    eguitar: { k: 'ks', bright: 0.7, decay: 0.997, g: 0.5, r: 0.1 },
    distguitar: { k: 'ks', bright: 0.8, decay: 0.998, g: 0.35, r: 0.1, drive: 0.6 },
    harp: { k: 'ks', bright: 0.4, decay: 0.997, g: 0.55, r: 0.4 },
    kora: { k: 'ks', bright: 0.6, decay: 0.995, g: 0.55, r: 0.25 },
    pipa: { k: 'ks', bright: 0.75, decay: 0.993, g: 0.5, r: 0.15 },
    banjo: { k: 'ks', bright: 0.85, decay: 0.99, g: 0.5, r: 0.1 },
    sitar: { k: 'ks', bright: 0.9, decay: 0.998, g: 0.45, r: 0.3, buzz: 1 },
    lute: { k: 'ks', bright: 0.45, decay: 0.994, g: 0.55, r: 0.2 },
    bass: { k: 'ks', bright: 0.3, decay: 0.997, g: 0.85, r: 0.1 },
    synthbass: { k: 'osc', w: 'sawtooth', a: 0.005, tau: 0.5, s: 0.4, r: 0.08, lp: [700], g: 0.35 },
    celesta: { k: 'fm', ratio: 4, idx: 0.8, idxTau: 0.3, a: 0.002, tau: 1.2, r: 0.4, g: 0.38 },
    glockenspiel: { k: 'fm', ratio: 3.5, idx: 1.2, idxTau: 0.2, a: 0.001, tau: 1.6, r: 0.5, g: 0.3 },
    bells: { k: 'fm', ratio: 1.4, idx: 3, idxTau: 1.2, a: 0.002, tau: 2.5, r: 1, g: 0.3 },
    musicbox: { k: 'fm', ratio: 5, idx: 0.6, idxTau: 0.2, a: 0.001, tau: 0.8, r: 0.3, g: 0.35 },
    vibraphone: { k: 'fm', ratio: 4, idx: 0.4, idxTau: 0.5, a: 0.002, tau: 2.2, r: 0.6, trem: [5, 0.3], g: 0.35 },
    marimba: { k: 'fm', ratio: 4, idx: 1.6, idxTau: 0.05, a: 0.001, tau: 0.35, r: 0.15, g: 0.55 },
    xylophone: { k: 'fm', ratio: 3, idx: 2, idxTau: 0.04, a: 0.001, tau: 0.25, r: 0.1, g: 0.45 },
    steelpan: { k: 'fm', ratio: 2, idx: 1.5, idxTau: 0.25, a: 0.003, tau: 0.9, r: 0.3, g: 0.38 },
    saron: { k: 'fm', ratio: 2.76, idx: 1.6, idxTau: 0.4, a: 0.001, tau: 1.4, r: 0.6, g: 0.38 },
    bonang: { k: 'fm', ratio: 2.1, idx: 1.2, idxTau: 0.3, a: 0.002, tau: 1.0, r: 0.5, g: 0.36 },
    choir: { k: 'formant', v: 'a', a: 0.12, s: 1, r: 0.35, vib: [5, 14, 0.2], n: 3, g: 0.26 },
    voice: { k: 'formant', v: 'a', a: 0.07, s: 1, r: 0.2, vib: [5.5, 30, 0.25], n: 1, g: 0.36 },
    voicestraight: { k: 'formant', v: 'a', a: 0.07, s: 1, r: 0.2, n: 1, g: 0.36 },
    voiceoo: { k: 'formant', v: 'u', a: 0.08, s: 1, r: 0.2, vib: [5.5, 20, 0.25], n: 1, g: 0.42 },
    falsetto: { k: 'formant', v: 'u', a: 0.06, s: 1, r: 0.2, vib: [5.5, 10, 0.25], n: 1, thin: 1, g: 0.4 },
    synth: { k: 'osc', w: 'sawtooth', a: 0.005, s: 0.8, tau: 0.4, r: 0.1, lp: [3500], g: 0.22 },
    square: { k: 'osc', w: 'square', a: 0.005, s: 1, r: 0.05, g: 0.18 },
    sine: { k: 'osc', w: 'sine', a: 0.01, s: 1, r: 0.05, g: 0.5 },
    triangle: { k: 'osc', w: 'triangle', a: 0.01, s: 1, r: 0.05, g: 0.45 },
    sawtooth: { k: 'osc', w: 'sawtooth', a: 0.005, s: 1, r: 0.05, g: 0.2 },
    pad: { k: 'osc', w: 'sawtooth', a: 0.6, s: 1, r: 1.2, lp: [1400], det: 12, g: 0.16 },
    chip: { k: 'pw', h: [1, 0.64, 0.21, 0, 0.13, 0.21, 0.09, 0, 0.07], a: 0.002, s: 1, r: 0.03, g: 0.22 },
    fm: { k: 'fm', ratio: 2, idx: 2.5, idxTau: 0.6, a: 0.005, tau: 1.2, s: 0.3, r: 0.25, g: 0.35 },
    timpani: { k: 'drum', d: 'timp' }
  };
  var INST_ALIAS = {
    'grand piano': 'piano', keys: 'epiano', 'electric piano': 'epiano', rhodes: 'epiano', 'string quartet': 'strings', 'string pad': 'strings', 'synth strings': 'strings', orchestra: 'strings', ripieno: 'strings',
    vn: 'violin', vn1: 'violin', vn2: 'violin', fiddle: 'violin', va: 'viola', vc: 'cello', db: 'contrabass', 'double bass': 'contrabass', 'bass viol': 'cello', viol: 'viola', 'pizzicato': 'pizz', 'pizz strings': 'pizz', pizzicato_strings: 'pizz',
    'alto sax': 'sax', 'tenor sax': 'sax', saxophone: 'sax', 'cor anglais': 'coranglais', 'english horn': 'coranglais', 'french horn': 'horn', 'muted brass': 'stoppedhorn', 'stopped horn': 'stoppedhorn', cornet: 'trumpet', flugelhorn: 'trumpet',
    'acoustic guitar': 'guitar', 'electric guitar': 'eguitar', 'distorted guitar': 'distguitar', 'overdriven guitar': 'distguitar', 'bass guitar': 'bass', 'electric bass': 'bass', 'synth bass': 'synthbass', ukulele: 'guitar', mandolin: 'banjo', guitarra: 'pipa', 'guitarra portuguesa': 'pipa', viola_caipira: 'guitar', yangqin: 'harp', guzheng: 'harp', koto: 'pipa', oud: 'lute', shamisen: 'banjo', santoor: 'harp', cimbalom: 'harp',
    celeste: 'celesta', glock: 'glockenspiel', bell: 'bells', 'tubular bells': 'bells', chimes: 'bells', vibes: 'vibraphone', 'steel pan': 'steelpan', 'steel drum': 'steelpan', gamelan: 'saron', peking: 'saron', gender: 'bonang', balafon: 'marimba', mbira: 'musicbox', kalimba: 'musicbox',
    'choir aah': 'choir', aah: 'choir', ooh: 'voiceoo', soprano: 'voice', alto: 'voice', tenor: 'voice', baritone: 'voice', 'bass voice': 'voice', singer: 'voice', 'synth voice': 'voice', 'synth lead': 'synth', lead: 'synth', 'sawtooth wave': 'sawtooth', saw: 'sawtooth', pulse: 'chip', '8-bit': 'chip',
    descant: 'recorder', treble: 'recorder', 'treble recorder': 'recorder', 'tenor recorder': 'recorder', 'bass recorder': 'recorder', sopranino: 'recorder', whistle: 'piccolo', 'tin whistle': 'piccolo', shakuhachi: 'flute', bansuri: 'flute', ney: 'flute', 'pipe': 'recorder',
    'church organ': 'organ', 'hammond': 'organ', 'reed organ': 'harmonium', 'continuo': 'harpsichord', clavichord: 'harpsichord', 'fm synth': 'fm', 'electric organ': 'organ', bagpipes: 'oboe', shawm: 'oboe', 'bass clarinet': 'clarinet', 'e♭ clarinet': 'clarinet', 'eb clarinet': 'clarinet', 'piano (synth)': 'piano', drums: 'kick'
  };
  function instDef(name) {
    if (!name) return INST.piano;
    var n = String(name).toLowerCase().trim();
    if (INST[n]) return INST[n];
    if (INST_ALIAS[n]) return INST[INST_ALIAS[n]] || INST.piano;
    var base = n.replace(/\s*\(.*\)$/, '').replace(/s$/, ''); if (INST[base]) return INST[base]; if (INST_ALIAS[base]) return INST[INST_ALIAS[base]];
    return INST.piano;
  }
  function instName(name) { var n = String(name || 'piano').toLowerCase(); return INST[n] ? n : INST_ALIAS[n] || 'piano'; }
  var PW = { ac: null, cache: {} };
  function periodic(ac, key, harm) {
    if (PW.ac !== ac) PW = { ac: ac, cache: {} };
    if (!PW.cache[key]) {
      var re = new Float32Array(harm.length + 1), im = new Float32Array(harm.length + 1);
      for (var i = 0; i < harm.length; i++) im[i + 1] = harm[i];
      PW.cache[key] = ac.createPeriodicWave(re, im);
    }
    return PW.cache[key];
  }
  function pulseHarm(duty) { var h = []; for (var n = 1; n <= 24; n++) h.push(Math.abs(Math.sin(Math.PI * n * duty)) / n * 2); return h; }
  var KS = { ac: null, cache: {} };
  function ksBuffer(ac, f, def, secs) {
    if (KS.ac !== ac) KS = { ac: ac, cache: {} };
    var key = def.bright + '_' + def.decay + '_' + Math.round(f * 10) + '_' + (def.buzz || 0);
    if (KS.cache[key]) return KS.cache[key];
    var sr = ac.sampleRate, n = Math.floor(sr * Math.min(secs, 4)), buf = ac.createBuffer(1, n, sr), d = buf.getChannelData(0);
    var p = Math.max(2, Math.round(sr / f)), line = new Float32Array(p), r = rng(Math.round(f));
    for (var i = 0; i < p; i++) line[i] = (r() * 2 - 1) * (0.5 + 0.5 * def.bright);
    // pre-filter the burst: darker strings start with less high energy
    for (var k = 1; k < p; k++) line[k] = line[k] * def.bright + line[k - 1] * (1 - def.bright);
    var idx = 0, dec = Math.pow(def.decay, 440 / Math.max(f, 30)), bl = 0.5 + def.bright * 0.45;
    for (var j = 0; j < n; j++) {
      var a = line[idx], b = line[(idx + 1) % p], v = (a * bl + b * (1 - bl)) * dec;
      if (def.buzz && v > 0.25) v = 0.25 + (v - 0.25) * 0.3;
      line[idx] = v; d[j] = a; idx = (idx + 1) % p;
    }
    KS.cache[key] = buf;
    return buf;
  }
  var VOWELS = { a: [[800, 1], [1150, 0.6], [2900, 0.25]], u: [[350, 1], [600, 0.3], [2700, 0.08]], o: [[450, 1], [800, 0.5], [2830, 0.1]], e: [[400, 1], [1700, 0.35], [2600, 0.2]], i: [[300, 1], [2200, 0.3], [3000, 0.2]] };
  // play one note. ev: {m (midi) or drum name, d (secs), v}. Returns the time the sound ends.
  function playNote(ac, dest, when, m, dur, vel, inst, o) {
    o = o || {};
    A.stats.notes++;
    if (typeof m === 'string') return playDrum(ac, dest, when, m, vel, dur, o);
    var def = typeof inst === 'object' && inst ? inst : instDef(inst);
    if (def.k === 'drum') return playDrum(ac, dest, when, def.d, vel, dur, { pitch: m });
    var f = hz(m + (o.cents || 0) / 100, o.a4), v = clamp(vel === undefined ? 0.7 : vel, 0, 1.2) * (def.g || 0.4) * (o.gain || 1);
    var a = o.attack !== undefined ? o.attack : (def.a || 0.002), r = o.release !== undefined ? o.release : def.r;
    var sus = o.sustain !== undefined ? o.sustain : def.s, tau = o.decay !== undefined ? o.decay : def.tau;
    var env = ac.createGain(), end;
    env.gain.setValueAtTime(0, when);
    var t1 = when + Math.max(0.001, a);
    env.gain.linearRampToValueAtTime(v, t1);
    var off = when + Math.max(dur || 0.05, a + 0.01);
    if (!isFinite(when) || !isFinite(off) || !isFinite(f) || !isFinite(v)) return when;
    if (sus === undefined || sus === null) { // percussive: exponential decay, pitch-dependent
      var tt = (tau || 1) * Math.pow(2, -(m - 60) / 30);
      env.gain.setTargetAtTime(0, t1, tt);
      end = Math.min(off + r, t1 + tt * 6);
      env.gain.setTargetAtTime(0, off, r / 4);
      end = Math.min(end, off + r * 1.5);
      if (o.ring) end = t1 + tt * 6;
    } else {
      if (tau) env.gain.setTargetAtTime(v * sus, t1, tau / 3); else env.gain.setValueAtTime(v * sus, t1);
      env.gain.setTargetAtTime(0, off, Math.max(0.005, r / 4));
      end = off + r * 1.6 + 0.02;
    }
    var chain = env, srcs = [];
    // filters
    var lpf = null;
    if (def.lp || def.lpEnv || o.cutoff) {
      lpf = ac.createBiquadFilter(); lpf.type = 'lowpass';
      if (o.cutoff) { lpf.frequency.value = o.cutoff; lpf.Q.value = o.res !== undefined ? o.res : 0.7; }
      else if (def.lpEnv) { lpf.frequency.setValueAtTime(def.lpEnv[0], when); lpf.frequency.linearRampToValueAtTime(def.lpEnv[1] * (0.6 + 0.6 * vel), when + def.lpEnv[2]); lpf.Q.value = 0.8; }
      else { lpf.frequency.setValueAtTime(def.lp[0], when); if (def.lp[1]) lpf.frequency.setTargetAtTime(def.lp[1], when + 0.01, def.lp[2] || 0.5); }
      lpf.connect(env);
    }
    var head = lpf || env;
    if (def.bp) { var bp = ac.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = def.bp[0]; bp.Q.value = def.bp[1]; bp.gain.value = 9; bp.connect(head); head = bp; }
    if (def.hp) { var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = def.hp; hp.connect(head); head = hp; }
    if (o.pan && ac.createStereoPanner) { var pn = ac.createStereoPanner(); pn.pan.value = clamp(o.pan, -1, 1); env.connect(pn); pn.connect(dest); } else env.connect(dest);
    if (o.send) { var sg = ac.createGain(); sg.gain.value = o.send; env.connect(sg); sg.connect(o.sendTo || reverbSend(ac, ac === A.ctx ? A.out : dest)); }
    function osc(type, freq, wave) { var x = ac.createOscillator(); if (wave) x.setPeriodicWave(wave); else x.type = type; x.frequency.value = freq; srcs.push(x); return x; }
    var vibDepth = o.vibrato !== undefined ? o.vibrato : def.vib ? def.vib[1] : 0;
    var lfo = null;
    if (vibDepth > 0 && dur > 0.18) {
      lfo = ac.createOscillator(); lfo.frequency.value = (def.vib ? def.vib[0] : 5.5) * (o.vibRate || 1);
      var lg = ac.createGain(); lg.gain.setValueAtTime(0, when); lg.gain.linearRampToValueAtTime(f * (Math.pow(2, vibDepth / 1200) - 1), when + (def.vib ? def.vib[2] : 0.2) + 0.15);
      lfo.connect(lg); srcs.push(lfo); lfo._lg = lg;
    }
    function addVib(x) { if (lfo) lfo._lg.connect(x.frequency); }
    if (def.k === 'pw') {
      var harm = def.h;
      if (o.harm) harm = o.harm;
      var w = periodic(ac, o.harm ? 'h' + o.harm.join(',') : instName(inst) + '_pw', harm);
      var x1 = osc(null, f, w); addVib(x1); x1.connect(head);
      if (def.det) { var x2 = osc(null, f, w); x2.detune.value = def.det; addVib(x2); x2.connect(head); }
      if (def.breath || def.chiff) {
        var nz = ac.createBufferSource(); nz.buffer = noiseBuf(ac); nz.loop = true;
        var nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = Math.min(9000, f * 2.5); nf.Q.value = 1.5;
        var ng = ac.createGain();
        if (def.chiff) { ng.gain.setValueAtTime(v * def.chiff * 6, when); ng.gain.setTargetAtTime(0, when + 0.01, 0.025); }
        else { ng.gain.setValueAtTime(0, when); ng.gain.linearRampToValueAtTime(v * def.breath * 3, when + a); ng.gain.setTargetAtTime(v * def.breath, when + a, 0.1); ng.gain.setTargetAtTime(0, off, 0.03); }
        nz.connect(nf); nf.connect(ng); ng.connect(lpf || env); srcs.push(nz);
      }
    } else if (def.k === 'osc') {
      var wtype = o.wave || def.w, wv = null;
      if (wtype === 'pulse') wv = periodic(ac, 'pulse' + (o.duty || 0.5), pulseHarm(o.duty || 0.5));
      if (wtype === 'noise') { var nb = ac.createBufferSource(); nb.buffer = noiseBuf(ac); nb.loop = true; nb.connect(head); srcs.push(nb); }
      else {
        var y1 = osc(wv ? null : wtype, f, wv); addVib(y1); y1.connect(head);
        if (def.det && !o.wave) { var y2 = osc(wtype, f, null); y2.detune.value = def.det; addVib(y2); y2.connect(head); }
      }
    } else if (def.k === 'fm') {
      var car = osc('sine', f), mod = osc('sine', f * def.ratio), mg = ac.createGain();
      mg.gain.setValueAtTime(f * def.idx * (0.5 + vel), when); mg.gain.setTargetAtTime(f * def.idx * 0.1, when, def.idxTau);
      mod.connect(mg); mg.connect(car.frequency); addVib(car);
      if (def.trem) { var tl = osc('sine', def.trem[0]), tg = ac.createGain(); tg.gain.value = def.trem[1] * v; tl.connect(tg); tg.connect(env.gain); }
      car.connect(head);
    } else if (def.k === 'formant') {
      var vw = VOWELS[o.vowel || def.v] || VOWELS.a, n = def.n || 1;
      var fsum = ac.createGain(); fsum.gain.value = def.thin ? 0.5 : 1;
      vw.forEach(function (fm) { var b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fm[0]; b.Q.value = 6; var bg = ac.createGain(); bg.gain.value = fm[1] * (def.thin && fm[0] > 1000 ? 0.3 : 1) * 3; fsum.connect(b); b.connect(bg); bg.connect(head); });
      for (var q = 0; q < n; q++) { var z = osc(def.thin ? 'triangle' : 'sawtooth', f); z.detune.value = (q - (n - 1) / 2) * 9; addVib(z); z.connect(fsum); }
    } else if (def.k === 'ks') {
      var bs = ac.createBufferSource(); bs.buffer = ksBuffer(ac, f, def, Math.min(4, dur + (def.r || 0.1) + 0.5)); srcs.push(bs);
      var g2 = ac.createGain(); g2.gain.value = 2.2;
      if (def.drive || o.drive) { var ws = ac.createWaveShaper(); ws.curve = distCurve(o.drive || def.drive); bs.connect(ws); ws.connect(g2); } else bs.connect(g2);
      g2.connect(head);
      env.gain.cancelScheduledValues(when); env.gain.setValueAtTime(v, when);
      env.gain.setTargetAtTime(0, off, Math.max(0.01, (def.r || 0.1) / 3));
      end = Math.min(when + 4, off + (def.r || 0.1) * 2 + 0.05);
    }
    srcs.forEach(function (x) { x.start(when); x.stop(end + 0.05); });
    track(srcs, end, dest);
    return end;
  }
  function playDrum(ac, dest, when, name, vel, dur, o) {
    name = String(name).toLowerCase(); o = o || {};
    var v = clamp(vel === undefined ? 0.7 : vel, 0, 1.2), srcs = [], end = when + 0.5;
    var out = ac.createGain(); out.gain.value = 1;
    if (o.pan && ac.createStereoPanner) { var pn = ac.createStereoPanner(); pn.pan.value = o.pan; out.connect(pn); pn.connect(dest); } else out.connect(dest);
    function env(peak, decay, attack) { var g = ac.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(peak * v, when + (attack || 0.002)); g.gain.setTargetAtTime(0, when + (attack || 0.002), decay); g.connect(out); end = Math.max(end, when + decay * 7); return g; }
    function tone(f0, f1, sweep, decay, peak, type) { var x = ac.createOscillator(); x.type = type || 'sine'; x.frequency.setValueAtTime(f0, when); if (f1) x.frequency.exponentialRampToValueAtTime(f1, when + sweep); x.connect(env(peak, decay)); srcs.push(x); return x; }
    function noise(type, f, q, decay, peak, attack) { var nz = ac.createBufferSource(); nz.buffer = noiseBuf(ac); var fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 1; nz.connect(fl); fl.connect(env(peak, decay, attack)); srcs.push(nz); return nz; }
    function metal(fs, decay, peak) { fs.forEach(function (fq) { var x = ac.createOscillator(); x.type = 'square'; x.frequency.value = fq; var hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000; x.connect(hp); hp.connect(env(peak / fs.length, decay)); srcs.push(x); }); }
    var P = o.pitch ? hz(o.pitch) : null;
    switch (name) {
      case 'kick': tone(150, 42, 0.12, 0.12, 1.1); break;
      case 'bassdrum': case 'drumlo': tone(90, 40, 0.2, 0.3, 1.1); noise('lowpass', 200, 1, 0.08, 0.3); break;
      case 'stamp': tone(110, 50, 0.08, 0.06, 0.9); noise('lowpass', 400, 1, 0.04, 0.5); break;
      case 'snare': noise('bandpass', 1800, 0.8, 0.07, 0.9); tone(190, 160, 0.05, 0.04, 0.5, 'triangle'); break;
      case 'brush': noise('bandpass', 3000, 0.6, 0.09, 0.4, 0.02); break;
      case 'hat': case 'hihat': noise('highpass', 7500, 1, 0.018, 0.5); break;
      case 'openhat': case 'ohat': noise('highpass', 7000, 1, 0.12, 0.45); break;
      case 'clap': [0, 0.012, 0.024].forEach(function (d0, i) { var nz = ac.createBufferSource(); nz.buffer = noiseBuf(ac); var fl = ac.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 1300; var g = ac.createGain(); g.gain.setValueAtTime(0, when + d0); g.gain.linearRampToValueAtTime(0.8 * v, when + d0 + 0.002); g.gain.setTargetAtTime(0, when + d0 + 0.002, i === 2 ? 0.05 : 0.008); nz.connect(fl); fl.connect(g); g.connect(out); srcs.push(nz); }); break;
      case 'snap': noise('bandpass', 2600, 2, 0.015, 0.8); break;
      case 'rim': tone(1700, 0, 0, 0.012, 0.5, 'triangle'); noise('bandpass', 3000, 2, 0.01, 0.4); break;
      case 'clave': tone(2500, 0, 0, 0.03, 0.6); break;
      case 'woodblock': tone(1100, 0, 0, 0.03, 0.6, 'triangle'); break;
      case 'click': tone(1000, 0, 0, 0.012, 0.5, 'square'); break;
      case 'clickhi': tone(1600, 0, 0, 0.012, 0.6, 'square'); break;
      case 'cowbell': [540, 800].forEach(function (fq) { var x = ac.createOscillator(); x.type = 'square'; x.frequency.value = fq; var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 800; x.connect(bp); bp.connect(env(0.25, 0.08)); srcs.push(x); }); break;
      case 'bell': case 'agogo': case 'bell12': tone(P || 1240, 0, 0, 0.18, 0.4); tone((P || 1240) * 2.76, 0, 0, 0.06, 0.12); break;
      case 'agogolo': tone(830, 0, 0, 0.18, 0.4); tone(830 * 2.76, 0, 0, 0.06, 0.12); break;
      case 'shaker': case 'rattle': noise('highpass', 5500, 1, 0.03, 0.4, 0.012); break;
      case 'tamb': case 'tambourine': noise('highpass', 6500, 1, 0.06, 0.4); metal([3400, 4700], 0.05, 0.2); break;
      case 'tom': case 'lotom': tone(P || 110, (P || 110) * 0.7, 0.2, 0.15, 0.9); break;
      case 'hitom': tone(P || 180, (P || 180) * 0.7, 0.2, 0.12, 0.9); break;
      case 'conga': case 'congahi': tone(330, 300, 0.05, 0.09, 0.8); break;
      case 'congalo': tone(220, 200, 0.05, 0.12, 0.8); break;
      case 'bongo': tone(420, 390, 0.04, 0.06, 0.7); break;
      case 'cajon': tone(90, 60, 0.08, 0.08, 0.9); noise('bandpass', 2000, 0.6, 0.03, 0.4); break;
      case 'ride': metal([310, 456, 620, 873], 0.5, 0.35); noise('highpass', 8000, 1, 0.15, 0.08); break;
      case 'crash': case 'cymbal': noise('highpass', 5000, 0.7, 0.6, 0.6); metal([330, 520, 790], 0.4, 0.25); break;
      case 'triangle': tone(4200, 0, 0, 0.6, 0.18); tone(4200 * 2.7, 0, 0, 0.3, 0.06); break;
      case 'timp': { var f0 = P || 98; tone(f0 * 1.04, f0, 0.05, 0.6, 0.9); tone(f0 * 1.5, 0, 0, 0.3, 0.25); noise('lowpass', 300, 1, 0.08, 0.3); break; }
      case 'gong': case 'gongageng': { var gf = P || 55; tone(gf, gf * 0.98, 2, 2.2, 0.9); tone(gf * 2.01, 0, 0, 1.2, 0.3); tone(gf * 2.97, 0, 0, 0.8, 0.15); break; }
      case 'tamtam': noise('bandpass', 400, 0.6, 1.6, 0.5, 0.15); tone(65, 0, 0, 1.5, 0.4); break;
      case 'kempul': tone(P || 110, 0, 0, 1.2, 0.8); tone((P || 110) * 2.02, 0, 0, 0.6, 0.2); break;
      case 'kenong': tone(P || 330, 0, 0, 0.9, 0.7); tone((P || 330) * 2.7, 0, 0, 0.3, 0.15); break;
      case 'ketuk': tone(P || 440, 0, 0, 0.07, 0.6); noise('bandpass', 800, 2, 0.03, 0.2); break;
      case 'kendang': tone(150, 120, 0.05, 0.08, 0.8); break;
      case 'drumhi': tone(260, 220, 0.06, 0.08, 0.8); break;
      // tabla bols: bayan (left, bass) and dayan (right, treble)
      case 'ge': case 'ghe': tone(85, 120, 0.25, 0.25, 0.9); break;
      case 'ke': case 'ka': case 'kat': noise('lowpass', 900, 1, 0.025, 0.7); tone(110, 90, 0.04, 0.03, 0.4); break;
      case 'na': case 'ta': tone(990, 0, 0, 0.16, 0.45); tone(1980, 0, 0, 0.05, 0.12); noise('bandpass', 2500, 2, 0.01, 0.2); break;
      case 'tin': tone(700, 0, 0, 0.3, 0.45); tone(1400, 0, 0, 0.1, 0.1); break;
      case 'tun': tone(520, 0, 0, 0.35, 0.5); break;
      case 'tit': case 'tete': tone(1300, 0, 0, 0.03, 0.4); noise('bandpass', 3000, 2, 0.01, 0.2); break;
      case 'dha': tone(85, 120, 0.25, 0.25, 0.85); tone(990, 0, 0, 0.16, 0.4); tone(1980, 0, 0, 0.05, 0.1); break;
      case 'dhin': tone(85, 120, 0.25, 0.25, 0.85); tone(700, 0, 0, 0.3, 0.42); break;
      case 'thunder': noise('lowpass', 180, 0.8, Math.max(0.6, dur / 3 || 1), 1.2, 0.2); break;
      case 'rain': { var nz2 = noise('highpass', 3000, 0.5, Math.max(0.3, (dur || 1) / 2), 0.25, 0.3); break; }
      case 'wind': { var nz3 = ac.createBufferSource(); nz3.buffer = noiseBuf(ac); nz3.loop = true; var bp3 = ac.createBiquadFilter(); bp3.type = 'bandpass'; bp3.Q.value = 3; bp3.frequency.setValueAtTime(400, when); bp3.frequency.linearRampToValueAtTime(1200, when + (dur || 2) / 2); bp3.frequency.linearRampToValueAtTime(500, when + (dur || 2)); var g3 = ac.createGain(); g3.gain.setValueAtTime(0, when); g3.gain.linearRampToValueAtTime(0.5 * v, when + 0.4); g3.gain.setTargetAtTime(0, when + (dur || 2), 0.3); nz3.connect(bp3); bp3.connect(g3); g3.connect(out); srcs.push(nz3); end = when + (dur || 2) + 1.5; break; }
      case 'noise': case 'pad': noise('lowpass', 8000, 0.5, Math.max(0.05, dur || 0.2), 0.4); break;
      default: tone(P || 200, 0, 0, 0.1, 0.5);
    }
    srcs.forEach(function (x) { x.start(when); x.stop(end + 0.05); });
    track(srcs, end, dest);
    return end;
  }
  // every scheduled source is tracked so stopAll() can silence it; tests read A.stats
  var LIVE = [];
  function track(srcs, end, dest) {
    if (A.collect) A.collect.push.apply(A.collect, srcs);
    srcs.forEach(function (x) { x._end = end; x._dest = dest; LIVE.push(x); x.onended = function () { var i = LIVE.indexOf(x); if (i >= 0) LIVE.splice(i, 1); }; });
    if (LIVE.length > 800) LIVE.splice(0, LIVE.length - 800);
  }
  function killSources(dest) {
    var now = A.ctx ? A.ctx.currentTime : 0;
    LIVE.slice().forEach(function (x) { if (!dest || x._dest === dest || isDescendant(x._dest, dest)) { try { x.stop(now + 0.03); } catch (e) { /* already stopped */ } } });
  }
  function isDescendant(node, root) { return node && node._root === root; }
  // a bus: one gain node per player/one-shot group, faded out on stop
  function bus(parent) { var ac = A.ctx, g = ac.createGain(); g.gain.value = 1; g.connect(parent || A.out); g._root = g; return g; }
  function fadeBus(g) {
    if (!g || !A.ctx) return;
    var now = A.ctx.currentTime;
    try { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + 0.04); } catch (e) { /* ignore */ }
    setTimeout(function () { try { g.disconnect(); } catch (e) { /* ignore */ } }, 120);
  }

  // ---- pitch detection (autocorrelation, as in McLeod / "ACF2+"): returns {f, clarity, rms}
  function detectPitch(buf, sr) {
    var n = buf.length, rms = 0, i;
    for (i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.008) return { f: -1, clarity: 0, rms: rms };
    var r1 = 0, r2 = n - 1, th = 0.2;
    for (i = 0; i < n / 2; i++) if (Math.abs(buf[i]) < th) { r1 = i; break; }
    for (i = 1; i < n / 2; i++) if (Math.abs(buf[n - i]) < th) { r2 = n - i; break; }
    var b = buf.subarray ? buf.subarray(r1, r2) : buf.slice(r1, r2), m = b.length;
    var maxLag = Math.min(m - 1, Math.floor(sr / 60)), minLag = Math.floor(sr / 2200);
    var c = new Float32Array(maxLag + 1);
    for (var lag = 0; lag <= maxLag; lag++) { var sum = 0; for (var j = 0; j < m - lag; j++) sum += b[j] * b[j + lag]; c[lag] = sum; }
    var d = minLag; while (d < maxLag && c[d] > c[d + 1]) d++;
    var maxv = -1, maxp = -1;
    for (i = d; i <= maxLag; i++) if (c[i] > maxv) { maxv = c[i]; maxp = i; }
    if (maxp <= 0 || maxp >= maxLag) return { f: -1, clarity: 0, rms: rms };
    // prefer the first peak within 90% of the best (avoids octave errors)
    for (i = d; i < maxp; i++) if (c[i] > c[i - 1] && c[i] >= c[i + 1] && c[i] > 0.9 * maxv) { maxp = i; maxv = c[i]; break; }
    var x1 = c[maxp - 1], x2 = c[maxp], x3 = c[maxp + 1], aa = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2, T0 = maxp;
    if (aa) T0 = maxp - bb / (2 * aa);
    return { f: sr / T0, clarity: c[0] ? maxv / c[0] : 0, rms: rms };
  }
  var MIC = { stream: null, src: null, an: null };
  function micStart() {
    var ac = ctx();
    if (!ac) return Promise.reject(new Error('No Web Audio'));
    if (MIC.an) return Promise.resolve(MIC.an);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('This browser cannot use a microphone here.'));
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (st) {
      MIC.stream = st; MIC.src = ac.createMediaStreamSource(st);
      MIC.an = ac.createAnalyser(); MIC.an.fftSize = 2048; MIC.an.smoothingTimeConstant = 0.3;
      MIC.src.connect(MIC.an); // never connected to the speakers, never recorded or uploaded
      return MIC.an;
    });
  }
  function micStop() { if (MIC.stream) MIC.stream.getTracks().forEach(function (t) { t.stop(); }); if (MIC.src) try { MIC.src.disconnect(); } catch (e) { /* ignore */ } MIC.stream = MIC.src = MIC.an = null; }
  ML.audio = A; ML.ctx = ctx; ML.playNote = playNote; ML.instDef = instDef; ML.INST = INST; ML.INST_ALIAS = INST_ALIAS; ML.detectPitch = detectPitch; ML.mic = { start: micStart, stop: micStop, state: MIC }; ML.setVolume = setVolume; ML.distCurve = distCurve; ML.impulse = impulse; ML.noiseBuf = noiseBuf; ML.periodic = periodic;

  /* ------------------------------------------------------------------ transport: a look-ahead scheduler */
  var PLAYERS = [];
  var LOOK = 0.16, TICK = 30;
  function Player(o) {
    this.o = o || {};
    this.tempo = this.o.tempo || 90;
    this.parts = {};
    this.playing = false;
  }
  Player.prototype.spb = function () { return 60 / this.tempo; };
  Player.prototype.timeOf = function (beat) { var w = this.o.warp ? this.o.warp(beat) : beat; return this.t0 + (w - this.b0) * this.spb(); };
  Player.prototype.beatAt = function (time) {
    var b = this.b0 + (time - this.t0) / this.spb();
    if (this.o.warp) { // invert a monotonic warp by bisection
      var lo = b - 4, hi = b + 4, w = this.o.warp; for (var i = 0; i < 30; i++) { var mid = (lo + hi) / 2; if (w(mid) < b) lo = mid; else hi = mid; } b = (lo + hi) / 2;
    }
    return b;
  };
  Player.prototype.partNode = function (name) {
    var key = name || '_';
    if (!this.parts[key]) {
      var g = A.ctx.createGain(), st = (this.o.partState && this.o.partState[key]) || {};
      g.gain.value = st.gain === undefined ? 1 : st.gain;
      var dest = this.o.route ? this.o.route(key, this.out) : null;
      var pan = null;
      if (!dest && st.pan !== undefined && A.ctx.createStereoPanner) { pan = A.ctx.createStereoPanner(); pan.pan.value = st.pan; pan.connect(this.out); }
      g.connect(dest || pan || this.out);
      this.parts[key] = { g: g, pan: pan };
    }
    return this.parts[key].g;
  };
  Player.prototype.setPart = function (name, gain, ramp) {
    var p = this.parts[name || '_'];
    if (!this.o.partState) this.o.partState = {};
    this.o.partState[name || '_'] = this.o.partState[name || '_'] || {};
    this.o.partState[name || '_'].gain = gain;
    if (p && A.ctx) p.g.gain.setTargetAtTime(gain, A.ctx.currentTime, ramp || 0.015);
  };
  // events: [{t, d, m, v, inst, part, o}] in beats. opts: {loop: true | [from, to], len, start, onBeat, onEnd, tail}
  Player.prototype.play = function (events, opts) {
    var ac = ctx(); if (!ac) return this;
    this.stop(true);
    exclusive(this);
    opts = opts || {};
    this.ev = (events || []).slice().sort(function (a, b) { return a.t - b.t; });
    this.len = opts.len !== undefined ? opts.len : this.ev.reduce(function (m, e) { return Math.max(m, e.t + e.d); }, 0);
    this.loop = opts.loop ? (Array.isArray(opts.loop) ? opts.loop : [0, this.len]) : null;
    this.onBeat = opts.onBeat || this.o.onBeat; this.onEnd = opts.onEnd || this.o.onEnd;
    if (opts.tempo) this.tempo = opts.tempo;
    this.out = bus(this.o.dest || A.out);
    this.parts = {};
    this.srcs = [];
    var start = opts.start || (this.loop ? this.loop[0] : 0);
    this.b0 = start; this.t0 = ac.currentTime + 0.06;
    this.sched = start; this.cycle = 0; this.cycleStart = 0;
    this.playing = true; this.endBeat = this.loop ? Infinity : this.len;
    A.stats.players++;
    var self = this;
    this.tick();
    this.timer = setInterval(function () { self.tick(); }, TICK);
    if (this.onBeat && typeof requestAnimationFrame !== 'undefined') {
      var raf = function () { if (!self.playing) return; self.onBeat(self.position()); self.raf = requestAnimationFrame(raf); };
      this.raf = requestAnimationFrame(raf);
    }
    return this;
  };
  // current position in beats (inside the loop region when looping)
  Player.prototype.position = function () {
    if (!this.playing || !A.ctx) return null;
    var b = this.beatAt(A.ctx.currentTime);
    if (this.loop) { var L = this.loop[1] - this.loop[0]; if (b >= this.loop[1]) b = this.loop[0] + ((b - this.loop[0]) % L + L) % L; }
    return b;
  };
  Player.prototype.tick = function () {
    if (!this.playing) return;
    var ac = A.ctx, horizon = this.beatAt(ac.currentTime + LOOK), self = this;
    A.collect = this.srcs;
    var iter = 0;
    try {
      while (this.sched < horizon - 1e-9) {
        if (++iter > 10000) { err('scheduler: too many loop cycles in one tick (loop length ' + (this.loop ? this.loop[1] - this.loop[0] : this.len) + ' beats); stopped'); this.sched = horizon; this.stop(); return; }
        var from = this.sched, to = horizon, base = 0;
        if (this.loop) {
          var L = this.loop[1] - this.loop[0];
          if (L <= 0) break;
          var k = Math.floor((from - this.loop[0]) / L + 1e-9); if (k < 0) k = 0;
          base = k * L; var cEnd = this.loop[0] + base + L;
          to = Math.min(horizon, cEnd);
          var lf = from - base, lt = to - base;
          this.ev.forEach(function (e) { if (e.t >= lf - 1e-9 && e.t < lt - 1e-9 && e.t >= self.loop[0] - 1e-9 && e.t < self.loop[1] - 1e-9) self.fire(e, base); });
        } else {
          this.ev.forEach(function (e) { if (e.t >= from - 1e-9 && e.t < to - 1e-9) self.fire(e, 0); });
        }
        this.sched = to;
        if (!this.loop && this.sched >= this.endBeat) break;
      }
    } finally { A.collect = null; }
    if (!this.loop && this.beatAt(ac.currentTime) > this.endBeat + (this.o.tail || 0.6)) { var cb = this.onEnd; this.stop(); if (cb) cb(); }
    if (this.srcs.length > 600) this.srcs.splice(0, this.srcs.length - 600);
  };
  Player.prototype.fire = function (e, base) {
    if (this.o.filter && !this.o.filter(e)) return;
    var when = this.timeOf(e.t + base), dur = Math.max(0.02, this.timeOf(e.t + base + e.d) - when);
    if (when < A.ctx.currentTime - 0.02) return;
    var dest = this.partNode(e.part);
    if (this.o.onFire) this.o.onFire(e, when, dur);
    if (e.fn) { A.stats.notes++; e.fn(A.ctx, dest, when, dur); return; }
    var no = this.o.noteOpts ? (typeof this.o.noteOpts === 'function' ? this.o.noteOpts(e) : this.o.noteOpts) : {};
    if (e.o) { var c = {}; Object.keys(no).forEach(function (k) { c[k] = no[k]; }); Object.keys(e.o).forEach(function (k) { c[k] = e.o[k]; }); no = c; }
    var inst = e.inst || this.o.inst;
    if (this.o.instFor) inst = this.o.instFor(e) || inst;
    playNote(A.ctx, dest, when, e.m, dur, e.v, inst, no);
  };
  Player.prototype.update = function (events, len) { // swap the events while playing (live edits)
    this.ev = (events || []).slice().sort(function (a, b) { return a.t - b.t; });
    if (len !== undefined) { this.len = len; if (this.loop && this.loopAll) this.loop = [0, len]; if (!this.loop) this.endBeat = len; }
  };
  Player.prototype.setLoop = function (lp) { this.loop = lp; if (!lp) this.endBeat = this.len; };
  Player.prototype.setTempo = function (bpm) {
    if (this.playing && A.ctx) { var now = A.ctx.currentTime + 0.01, b = this.beatAt(now); this.b0 = b; this.t0 = now; this.tempo = bpm; this.sched = Math.max(this.sched, b); }
    else this.tempo = bpm;
  };
  Player.prototype.stop = function (quiet) {
    var was = this.playing;
    this.playing = false;
    if (this.timer) clearInterval(this.timer); this.timer = null;
    if (this.raf && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(this.raf);
    if (this.out) { fadeBus(this.out); var now = A.ctx.currentTime; (this.srcs || []).forEach(function (x) { try { x.stop(now + 0.06); } catch (e) { /* done */ } }); }
    this.out = null; this.srcs = [];
    var i = PLAYERS.indexOf(this); if (i >= 0) PLAYERS.splice(i, 1);
    if (was && !quiet && this.o.onStop) this.o.onStop();
    return this;
  };
  // one sound at a time across the page: a lab or clip that starts stops the others
  function exclusive(p) {
    PLAYERS.slice().forEach(function (q) { if (q !== p) q.stop(); });
    stopShots();
    if (PLAYERS.indexOf(p) < 0) PLAYERS.push(p);
    if (isBrowser) document.dispatchEvent(new CustomEvent('ml:lab-start', { detail: { source: 'lab' } }));
  }
  // one-shot notes (keyboard taps, single chords) share a bus that stopAll() fades
  var SHOT = { bus: null };
  function shot(m, durBeats, opts) {
    var ac = ctx(); if (!ac) return 0;
    opts = opts || {};
    if (!SHOT.bus) SHOT.bus = bus(A.out);
    if (opts.exclusive !== false) { PLAYERS.slice().forEach(function (q) { if (!opts.keepPlayers) q.stop(); }); if (isBrowser) document.dispatchEvent(new CustomEvent('ml:lab-start', { detail: { source: 'lab' } })); }
    var when = ac.currentTime + 0.02 + (opts.at || 0), ms = [].concat(m);
    var end = 0;
    ms.forEach(function (x, i) { end = Math.max(end, playNote(ac, SHOT.bus, when + (opts.roll ? i * opts.roll : 0), typeof x === 'string' && !isDrum(x) ? midiOf(x) : x, durBeats || 0.8, opts.v === undefined ? 0.7 : opts.v, opts.inst, opts.o)); });
    return end;
  }
  function stopShots() { if (SHOT.bus) { fadeBus(SHOT.bus); SHOT.bus = null; } }
  function stopAll() {
    PLAYERS.slice().forEach(function (p) { p.stop(); });
    stopShots();
    if (A.ctx) killSources();
    if (isBrowser) document.dispatchEvent(new CustomEvent('ml:stopped'));
  }

  /* ------------------------------------------------------------------ MIDI files */
  var GM = ['piano', 'piano', 'piano', 'piano', 'epiano', 'epiano', 'harpsichord', 'harpsichord', 'celesta', 'glockenspiel', 'musicbox', 'vibraphone', 'marimba', 'xylophone', 'bells', 'harp',
    'organ', 'organ', 'organ', 'organ', 'harmonium', 'accordion', 'harmonium', 'accordion', 'guitar', 'guitar', 'eguitar', 'eguitar', 'eguitar', 'distguitar', 'distguitar', 'eguitar',
    'bass', 'bass', 'bass', 'bass', 'bass', 'bass', 'synthbass', 'synthbass', 'violin', 'viola', 'cello', 'contrabass', 'strings', 'pizz', 'harp', 'timpani',
    'strings', 'strings', 'strings', 'strings', 'choir', 'voiceoo', 'voice', 'brass', 'trumpet', 'trombone', 'tuba', 'stoppedhorn', 'horn', 'brass', 'brass', 'brass',
    'sax', 'sax', 'sax', 'sax', 'oboe', 'coranglais', 'bassoon', 'clarinet', 'piccolo', 'flute', 'recorder', 'panpipe', 'panpipe', 'flute', 'piccolo', 'recorder',
    'square', 'sawtooth', 'synth', 'synth', 'synth', 'voice', 'synth', 'synth', 'pad', 'pad', 'pad', 'choir', 'pad', 'pad', 'pad', 'pad',
    'fm', 'pad', 'bells', 'pad', 'pad', 'pad', 'pad', 'pad', 'sitar', 'banjo', 'banjo', 'pipa', 'kora', 'bagpipe', 'violin', 'oboe',
    'bells', 'agogo', 'steelpan', 'woodblock', 'timpani', 'tom', 'tom', 'tom', 'noise', 'noise', 'noise', 'noise', 'noise', 'noise', 'noise', 'noise'];
  var GMDRUM = { 35: 'kick', 36: 'kick', 37: 'rim', 38: 'snare', 39: 'clap', 40: 'snare', 41: 'lotom', 42: 'hat', 43: 'lotom', 44: 'hat', 45: 'tom', 46: 'openhat', 47: 'tom', 48: 'hitom', 49: 'crash', 50: 'hitom', 51: 'ride', 52: 'crash', 53: 'ride', 54: 'tamb', 55: 'crash', 56: 'cowbell', 57: 'crash', 59: 'ride', 60: 'bongo', 61: 'bongo', 62: 'congahi', 63: 'congahi', 64: 'congalo', 67: 'agogo', 68: 'agogolo', 69: 'shaker', 70: 'shaker', 75: 'clave', 76: 'woodblock', 77: 'woodblock', 80: 'triangle', 81: 'triangle' };
  function parseMidi(buf) {
    var d = new DataView(buf), p = 0;
    function u32() { var v = d.getUint32(p); p += 4; return v; } function u16() { var v = d.getUint16(p); p += 2; return v; } function u8() { return d.getUint8(p++); }
    function vlq() { var v = 0, b; do { b = u8(); v = (v << 7) | (b & 0x7f); } while (b & 0x80); return v; }
    function str4() { var s4 = ''; for (var i = 0; i < 4; i++) s4 += String.fromCharCode(u8()); return s4; }
    if (str4() !== 'MThd') throw new Error('Not a MIDI file');
    var hl = u32(), fmt = u16(), ntr = u16(), div = u16(); p += hl - 6;
    var raw = [], tempos = [{ tick: 0, uspq: 500000 }], names = {};
    for (var tr = 0; tr < ntr && p < d.byteLength; tr++) {
      if (str4() !== 'MTrk') break;
      var len = u32(), end = p + len, tick = 0, run = 0, prog = {}, on = {};
      while (p < end) {
        tick += vlq();
        var st = d.getUint8(p);
        if (st & 0x80) { p++; run = st; } else st = run;
        var type = st & 0xf0, ch = st & 0x0f;
        if (st === 0xff) { var mt = u8(), ml = vlq(); if (mt === 0x51) tempos.push({ tick: tick, uspq: (d.getUint8(p) << 16) | (d.getUint8(p + 1) << 8) | d.getUint8(p + 2) }); if (mt === 0x03) { var nm = ''; for (var q = 0; q < ml; q++) nm += String.fromCharCode(d.getUint8(p + q)); names[tr] = nm; } p += ml; continue; }
        if (st === 0xf0 || st === 0xf7) { p += vlq(); continue; }
        if (type === 0x90 || type === 0x80) {
          var note = u8(), vel = u8(), k = ch + '_' + note;
          if (type === 0x90 && vel > 0) on[k] = { tick: tick, vel: vel, ch: ch, prog: prog[ch] || 0, tr: tr };
          else if (on[k]) { raw.push({ s: on[k].tick, e: tick, m: note, v: on[k].vel / 127, ch: ch, prog: on[k].prog, tr: tr }); delete on[k]; }
        } else if (type === 0xc0) prog[ch] = u8();
        else if (type === 0xd0) u8();
        else { u8(); u8(); }
      }
      p = end;
    }
    tempos.sort(function (a, b) { return a.tick - b.tick; });
    function secs(tk) { var t = 0, last = 0, us = 500000; for (var i = 0; i < tempos.length && tempos[i].tick <= tk; i++) { t += (tempos[i].tick - last) * us / div / 1e6; last = tempos[i].tick; us = tempos[i].uspq; } return t + (tk - last) * us / div / 1e6; }
    var bpm = 60e6 / (tempos.length > 1 ? tempos[1].uspq : tempos[0].uspq);
    if (tempos.length > 1 && tempos[1].tick === 0) bpm = 60e6 / tempos[1].uspq;
    var ev = raw.map(function (r) {
      var t0 = secs(r.s), t1 = secs(r.e);
      return { t: t0 * bpm / 60, d: Math.max(0.05, (t1 - t0) * bpm / 60), m: r.ch === 9 ? (GMDRUM[r.m] || 'snare') : r.m, v: 0.25 + r.v * 0.65, inst: r.ch === 9 ? null : GM[r.prog] || 'piano', part: 't' + r.tr, ch: r.ch };
    });
    return { ev: ev, tempo: bpm, names: names, format: fmt };
  }
  var MIDICACHE = {};
  function loadMidi(url) {
    if (MIDICACHE[url]) return MIDICACHE[url];
    MIDICACHE[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(parseMidi);
    MIDICACHE[url].catch(function () { delete MIDICACHE[url]; });
    return MIDICACHE[url];
  }
  // MusicLabs.playMidi(url, {tempo, instrument, start, end, onEnd, onBeat}) -> Promise of a handle {stop(), player, length (secs)}
  function playMidi(url, opts) {
    opts = opts || {};
    ctx(); // must be inside the user's click
    return loadMidi(url).then(function (mf) {
      var tempo = opts.tempo || mf.tempo || 90;
      var inst = opts.instrument || opts.inst;
      var ev = mf.ev.map(function (e) { var c = {}; for (var k in e) c[k] = e[k]; if (inst && e.ch !== 9) c.inst = Array.isArray(inst) ? (inst[parseInt(String(e.part).slice(1), 10) - (mf.format === 1 ? 1 : 0)] || inst[0]) : inst; return c; });
      var p = new Player({ tempo: tempo, onEnd: opts.onEnd, onBeat: opts.onBeat, onStop: opts.onStop });
      var startBeat = opts.start ? opts.start * tempo / 60 : 0, endBeat = opts.end ? opts.end * tempo / 60 : undefined;
      if (endBeat !== undefined) ev = ev.filter(function (e) { return e.t < endBeat; });
      p.play(ev, { start: startBeat, len: endBeat });
      return { stop: function () { p.stop(); }, player: p, length: (endBeat || p.len) * 60 / tempo, tempo: tempo };
    });
  }
  // play any music spec (one-off); returns the Player
  function playSpec(spec, opts) {
    opts = opts || {};
    var r = build(spec, { inst: opts.inst, key: opts.key });
    if (r.midi) return playMidi(r.midi, opts);
    var p = new Player({ tempo: opts.tempo || (r.meta && r.meta.tempo) || 90, inst: opts.inst, onEnd: opts.onEnd, onBeat: opts.onBeat, noteOpts: opts.noteOpts });
    var ev = r.ev;
    if (opts.swing) ev = swingEv(ev, opts.swing);
    p.play(ev, { loop: opts.loop, len: r.len });
    return p;
  }
  // render a spec offline (tests, reverse/varispeed in M09). Returns Promise<AudioBuffer>.
  function renderOffline(spec, secs, opts) {
    opts = opts || {};
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var sr = opts.sampleRate || 22050, oac = new OAC(2, Math.ceil(sr * secs), sr);
    var r = Array.isArray(spec) && spec.length && spec[0].t !== undefined ? { ev: spec } : build(spec, { inst: opts.inst });
    var tempo = opts.tempo || (r.meta && r.meta.tempo) || 90, spb = 60 / tempo, g = oac.createGain(); g.gain.value = 0.9; g.connect(oac.destination);
    var ev = r.ev; if (opts.swing) ev = swingEv(ev, opts.swing);
    var saveCollect = A.collect; A.collect = null;
    ev.forEach(function (e) { if (e.t * spb < secs) { if (e.fn) e.fn(oac, g, e.t * spb, e.d * spb); else playNote(oac, g, e.t * spb, e.m, e.d * spb, e.v, e.inst || opts.inst, Object.assign({}, opts.noteOpts || {}, e.o || {})); } });
    A.collect = saveCollect;
    LIVE.length = 0;
    return oac.startRendering ? new Promise(function (res, rej) { var pr = oac.startRendering(); if (pr && pr.then) pr.then(res, rej); else oac.oncomplete = function (e) { res(e.renderedBuffer); }; }) : Promise.reject(new Error('no offline rendering'));
  }
  ML.Player = Player; ML.stopAll = stopAll; ML.shot = shot; ML.playMidi = playMidi; ML.parseMidi = parseMidi; ML.loadMidi = loadMidi; ML.playSpec = playSpec; ML.renderOffline = renderOffline; ML.PLAYERS = PLAYERS; ML.exclusive = exclusive;

  /* ------------------------------------------------------------------ widgets: stave, keyboard, piano roll, meters */
  // ---- stave. items: [{notes: ["C4", 64, {m:60, sp:"B#3"}], dur: "q"|"h"|"w"|"e"|"s"|"hd"|"qd", color, label, cls, stem}]
  var CLEF_PATH = {
    treble: 'M3.5 25 C-1 28 -6 23 -2.5 19.5 C0 17.5 3.5 19.5 2 23 M3.5 25 L5.5 -24 C7 -33 13.5 -30 10.5 -21 C7.5 -13 -8.5 -9 -8.5 3 C-8.5 13 8.5 13 8.5 3.5 C8.5 -4 -1.5 -5 -2 1.5',
    bass: 'M-7 -6 C-7 -14 8 -14 8 -3 C8 8 -1 15 -9 19 M-7 -6 m-1.5 0 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0',
    alto: 'M-8 -20 L-8 20 M-4 -20 L-4 20 M-4 0 L2 -6 C10 -14 10 -22 2 -20 M-4 0 L2 6 C10 14 10 22 2 20'
  };
  var CLEF_REF = { treble: 30, bass: 18, alto: 24, tenor: 22 }; // diatonic number of the bottom line (E4, G2, F3, D3)
  function dnum(n) { return n.o * 7 + n.l; }
  function spellFor(x, key) {
    if (x && typeof x === 'object' && x.sp) return parseSp(x.sp);
    var m = typeof x === 'object' && x !== null ? x.m : x;
    if (typeof m === 'string') { var p = parseSp(m); if (p && p.o !== undefined) return p; m = midiOf(m); }
    var pc = ((m % 12) + 12) % 12, s2 = key ? spellInKey(pc, key) : parseSp(SHARPN[pc].replace('♯', '#').replace('♭', 'b'));
    s2.o = Math.round((m - LPC[s2.l] - s2.a) / 12) - 1;
    return s2;
  }
  // stave({clef, key, items, width, labels, slots, onSlot, highlight, timeSig, title}) -> <svg>
  function stave(o) {
    o = o || {};
    var clefs = o.clef === 'grand' ? ['treble', 'bass'] : [o.clef || 'treble'];
    var key = o.key ? parseKey(o.key) : null, sig = key ? keySig(key) : 0;
    var items = o.items || [], n = Math.max(items.length, o.slots || 0, 1);
    var sigW = Math.abs(sig) * 9, x0 = 34 + sigW + (o.timeSig ? 18 : 0) + 8, step = o.step || Math.max(30, Math.min(56, ((o.width || 360) - x0 - 16) / n));
    if (o.fixedX) { step = 0; }
    var W = Math.max(o.width || 0, o.fixedX ? 0 : x0 + n * step + 14), sysH = 40, gap = o.clef === 'grand' ? 44 : 0, top = 34;
    var H = top + clefs.length * sysH + gap + 34 + (o.labels ? 16 : 0);
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ml-stave', role: 'img', 'aria-label': o.aria || 'Stave' });
    var staffY = {};
    clefs.forEach(function (cl, ci) {
      var yb = top + ci * (sysH + gap) + 40; staffY[cl] = yb;
      for (var i = 0; i < 5; i++) svg.appendChild(s('line', { x1: 6, x2: W - 6, y1: yb - i * 10, y2: yb - i * 10, class: 'ml-sl' }));
      var cy = cl === 'treble' ? yb - 10 : cl === 'bass' ? yb - 30 : yb - 20;
      svg.appendChild(s('path', { d: CLEF_PATH[cl === 'tenor' ? 'alto' : cl] || CLEF_PATH.treble, transform: 'translate(20 ' + cy + ')', class: 'ml-clef' }));
      // key signature
      var shOrder = [3, 0, 4, 1, 5, 2, 6], flOrder = [6, 2, 5, 1, 4, 0, 3];
      var ref = CLEF_REF[cl] || 30;
      for (var k = 0; k < Math.abs(sig); k++) {
        var l = sig > 0 ? shOrder[k] : flOrder[k];
        // place each accidental in the conventional octave for the clef
        var base = (cl === 'treble' ? (sig > 0 ? [5, 5, 5, 5, 4, 5, 4] : [4, 5, 4, 5, 4, 5, 4]) : cl === 'bass' ? (sig > 0 ? [3, 3, 3, 3, 2, 3, 2] : [2, 3, 2, 3, 2, 3, 2]) : (sig > 0 ? [4, 4, 4, 4, 3, 4, 3] : [3, 4, 3, 4, 3, 4, 3]));
        var dn = base[k] * 7 + l, y = yb - (dn - ref) * 5;
        svg.appendChild(s('text', { x: 34 + k * 9, y: y + 4, class: 'ml-acc', text: sig > 0 ? SH : FL }));
      }
      if (o.timeSig) { svg.appendChild(s('text', { x: 36 + sigW, y: yb - 22, class: 'ml-ts', text: o.timeSig[0] })); svg.appendChild(s('text', { x: 36 + sigW, y: yb - 2, class: 'ml-ts', text: o.timeSig[1] })); }
    });
    if (o.clef === 'grand') svg.appendChild(s('line', { x1: 6, x2: 6, y1: staffY.treble - 40, y2: staffY.bass, class: 'ml-sl' }));
    var keyAcc = {}; if (key) keyScale(key).forEach(function (d) { keyAcc[d.l] = d.a; });
    for (var si = 0; si < n; si++) {
      var it = items[si], cx = it && it.x !== undefined ? it.x : x0 + si * step + step / 2;
      if (o.onSlot) {
        var hit = s('rect', { x: cx - step / 2, y: 4, width: step, height: H - 8, class: 'ml-slot' + (o.active === si ? ' ml-slot-on' : ''), 'data-slot': si });
        svg.appendChild(hit);
      }
      if (o.barlines && o.barlines.indexOf(si) >= 0) clefs.forEach(function (cl) { svg.appendChild(s('line', { x1: cx - step / 2, x2: cx - step / 2, y1: staffY[cl] - 40, y2: staffY[cl], class: 'ml-sl' })); });
      if (!it) continue;
      var notes = (it.notes || []).map(function (x) { return { sp: spellFor(x, key), raw: x }; });
      var g = s('g', { class: 'ml-ni' + (it.cls ? ' ' + it.cls : ''), 'data-i': si });
      if (it.color) g.setAttribute('style', 'color:' + it.color);
      var dur = it.dur || 'q', hollow = /^[hw]/.test(dur), stemless = /^w/.test(dur);
      var ys = [];
      notes.forEach(function (nt, ni) {
        var cl = clefs.length > 1 ? (nt.raw && nt.raw.staff ? nt.raw.staff : (spMidi(nt.sp) >= 60 ? 'treble' : 'bass')) : clefs[0];
        var ref = CLEF_REF[cl === 'tenor' ? 'tenor' : cl] || 30, yb = staffY[cl], dn = dnum(nt.sp), y = yb - (dn - ref) * 5;
        ys.push({ y: y, cl: cl });
        // ledger lines
        var d0 = dn - ref;
        for (var q = -2; q >= d0; q -= 2) g.appendChild(s('line', { x1: cx - 9, x2: cx + 9, y1: yb - q * 5, y2: yb - q * 5, class: 'ml-sl' }));
        if (d0 >= 10) for (var q2 = 10; q2 <= d0; q2 += 2) g.appendChild(s('line', { x1: cx - 9, x2: cx + 9, y1: yb - q2 * 5, y2: yb - q2 * 5, class: 'ml-sl' }));
        var xoff = notes.length > 1 && ni > 0 && Math.abs(dnum(notes[ni - 1].sp) - dn) === 1 ? 10 : 0;
        var acc = nt.sp.a, show = (nt.raw && nt.raw.acc !== undefined) ? nt.raw.acc : (acc !== (keyAcc[nt.sp.l] || 0));
        if (show || (it.showAcc && acc)) g.appendChild(s('text', { x: cx - 18 - (notes.length > 1 ? (ni % 2) * 7 : 0), y: y + 4.5, class: 'ml-acc', text: acc === 0 ? NA : accStr(acc) }));
        g.appendChild(s('ellipse', { cx: cx + xoff, cy: y, rx: 5.6, ry: 4.1, transform: 'rotate(-20 ' + (cx + xoff) + ' ' + y + ')', class: hollow ? 'ml-nh ml-hollow' : 'ml-nh' }));
        if (/d$/.test(dur)) g.appendChild(s('circle', { cx: cx + xoff + 9, cy: y - ((dn - ref) % 2 === 0 ? 2.5 : 0), r: 1.6, class: 'ml-dot' }));
      });
      if (ys.length && !stemless && it.stem !== false) {
        var ymin = Math.min.apply(null, ys.map(function (q) { return q.y; })), ymax = Math.max.apply(null, ys.map(function (q) { return q.y; }));
        var mid = staffY[ys[0].cl] - 20, up = it.stem === 'up' ? true : it.stem === 'down' ? false : ((ymin + ymax) / 2 > mid);
        var sx = up ? cx + 5 : cx - 5, y1 = up ? ymax : ymin, y2 = up ? ymin - 32 : ymax + 32;
        g.appendChild(s('line', { x1: sx, x2: sx, y1: y1, y2: y2, class: 'ml-stem' }));
        if (/^[es]/.test(dur)) { var fl = up ? 'M' + sx + ' ' + y2 + ' c4 6 10 9 7 18' : 'M' + sx + ' ' + y2 + ' c4 -6 10 -9 7 -18'; g.appendChild(s('path', { d: fl, class: 'ml-flag' })); if (dur[0] === 's') g.appendChild(s('path', { d: up ? 'M' + sx + ' ' + (y2 + 7) + ' c4 6 10 9 7 18' : 'M' + sx + ' ' + (y2 - 7) + ' c4 -6 10 -9 7 -18', class: 'ml-flag' })); }
      }
      if (it.rest) g.appendChild(s('rect', { x: cx - 5, y: staffY[clefs[0]] - 24, width: 10, height: 4, class: 'ml-nh' }));
      if (it.label !== undefined && it.label !== null && it.label !== '') g.appendChild(s('text', { x: cx, y: H - 8, class: 'ml-nl', 'text-anchor': 'middle', text: it.label }));
      if (it.above) g.appendChild(s('text', { x: cx, y: 14, class: 'ml-nl', 'text-anchor': 'middle', text: it.above }));
      svg.appendChild(g);
    }
    (o.barX || []).forEach(function (bx) { clefs.forEach(function (cl) { svg.appendChild(s('line', { x1: bx, x2: bx, y1: staffY[cl] - 40, y2: staffY[cl], class: 'ml-sl' })); }); });
    if (o.end !== false && items.length) clefs.forEach(function (cl) { svg.appendChild(s('line', { x1: W - 6, x2: W - 6, y1: staffY[cl] - 40, y2: staffY[cl], class: 'ml-sl ml-end' })); });
    if (o.onSlot) svg.addEventListener('click', function (e) {
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
      var si = Math.floor((x - x0) / step); if (si < 0 || si >= n) return;
      // nearest staff step -> spelled natural note on that line/space
      var cl = clefs.length > 1 ? (y < (staffY.treble + staffY.bass - 40) / 2 ? 'treble' : 'bass') : clefs[0], ref = CLEF_REF[cl] || 30;
      var dn = Math.round((staffY[cl] - y) / 5) + ref, nt = sp(dn % 7, keyAcc[dn % 7] || 0, Math.floor(dn / 7));
      o.onSlot(si, spMidi(nt), nt);
    });
    svg._x = function (i) { return x0 + i * step + step / 2; }; svg._x0 = x0;
    svg._W = W; svg._H = H;
    return svg;
  }

  // ---- keyboard. new Keyboard(parent, {from:'C3', to:'C5', onPress(m), labels: 'c'|'all'|'none', small})
  function Keyboard(parent, o) {
    this.o = o = o || {};
    this.from = midiOf(o.from || 'C4'); this.to = midiOf(o.to || 'C5');
    this.lit = {}; this.marks = {};
    var whites = [], m;
    for (m = this.from; m <= this.to; m++) if ([1, 3, 6, 8, 10].indexOf(m % 12) < 0) whites.push(m);
    var ww = 24, wh = o.small ? 70 : 96, bw = 15, bh = wh * 0.62, W = whites.length * ww;
    var svg = s('svg', { viewBox: '0 0 ' + (W + 2) + ' ' + (wh + 2), class: 'ml-kb', role: 'group', 'aria-label': o.aria || 'Keyboard' });
    var self = this; this.keys = {}; this.order = [];
    var wx = {};
    whites.forEach(function (mm, i) { wx[mm] = 1 + i * ww; });
    function mk(mm, black) {
      var x = black ? wx[mm - 1] + ww - bw / 2 : wx[mm];
      var g = s('g', { class: 'ml-key ' + (black ? 'ml-bk' : 'ml-wk'), role: 'button', tabindex: '-1', 'data-m': mm, 'aria-label': midiName(mm, { flats: o.flats }) + (o.flats ? '' : (black ? ' (' + midiName(mm, { flats: true }) + ')' : '')) });
      g.appendChild(s('rect', { x: x, y: 1, width: black ? bw : ww, height: black ? bh : wh, rx: black ? 2 : 3 }));
      var lab = s('text', { x: x + (black ? bw : ww) / 2, y: black ? bh - 6 : wh - 8, 'text-anchor': 'middle', class: 'ml-kl' });
      g.appendChild(lab);
      g._lab = lab;
      self.keys[mm] = g;
      return g;
    }
    whites.forEach(function (mm) { svg.appendChild(mk(mm, false)); });
    for (m = this.from; m <= this.to; m++) if ([1, 3, 6, 8, 10].indexOf(m % 12) >= 0 && wx[m - 1] !== undefined) svg.appendChild(mk(m, true));
    for (m = this.from; m <= this.to; m++) if (this.keys[m]) this.order.push(m);
    this.focusM = this.order.indexOf(60) >= 0 ? 60 : this.order[0];
    this.keys[this.focusM].setAttribute('tabindex', '0');
    function press(mm, e) { if (self.disabled) return; if (e) e.preventDefault(); if (o.onPress) o.onPress(mm); self.flash(mm); }
    svg.addEventListener('pointerdown', function (e) { var g = e.target.closest && e.target.closest('.ml-key'); if (!g) return; var mm = parseInt(g.getAttribute('data-m'), 10); self.setFocus(mm, false); press(mm, e); });
    svg.addEventListener('keydown', function (e) {
      var i = self.order.indexOf(self.focusM);
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); self.setFocus(self.order[Math.min(self.order.length - 1, i + 1)], true); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); self.setFocus(self.order[Math.max(0, i - 1)], true); }
      else if (e.key === 'Enter' || e.key === ' ') press(self.focusM, e);
    });
    this.svg = svg;
    parent.appendChild(svg);
    this.labels(o.labels || 'c');
  }
  Keyboard.prototype.setFocus = function (m, focus) {
    if (this.keys[this.focusM]) this.keys[this.focusM].setAttribute('tabindex', '-1');
    this.focusM = m; this.keys[m].setAttribute('tabindex', '0'); if (focus) this.keys[m].focus();
  };
  Keyboard.prototype.labels = function (mode, names) {
    var self = this;
    Object.keys(this.keys).forEach(function (k) {
      var m = +k, g = self.keys[k], t = '';
      if (names && names[m] !== undefined) t = names[m];
      else if (mode === 'all') t = midiName(m, { noOct: true, flats: self.o.flats });
      else if (mode === 'c' && m % 12 === 0) t = 'C' + (Math.floor(m / 12) - 1);
      else if (mode === 'white' && [1, 3, 6, 8, 10].indexOf(m % 12) < 0) t = midiName(m, { noOct: true });
      if ([1, 3, 6, 8, 10].indexOf(m % 12) >= 0 && t.length > 2) t = '';
      g._lab.textContent = t;
    });
  };
  // lit: {midi: true | 'cls'}; classes: ml-on (lit), ml-in (in a set), ml-dim (not available)
  Keyboard.prototype.set = function (map) {
    var self = this; map = map || {};
    Object.keys(this.keys).forEach(function (k) {
      var g = self.keys[k], v = map[k];
      g.classList.remove('ml-on', 'ml-in', 'ml-dim', 'ml-good', 'ml-bad', 'ml-alt');
      if (v) (v === true ? 'ml-on' : v).split(' ').forEach(function (c) { g.classList.add(c); });
      g.setAttribute('aria-pressed', v === true || v === 'ml-on' ? 'true' : 'false');
    });
  };
  Keyboard.prototype.flash = function (m) { var g = this.keys[m]; if (!g) return; g.classList.add('ml-hit'); setTimeout(function () { g.classList.remove('ml-hit'); }, 180); };
  Keyboard.prototype.disable = function (d) { this.disabled = d; this.svg.classList.toggle('ml-off', !!d); };

  // ---- piano roll: lanes of parts with note bars and a moving cursor
  function Roll(parent, o) {
    this.o = o || {}; this.parent = parent;
    this.wrap = h('div', { class: 'ml-roll' });
    parent.appendChild(this.wrap);
  }
  Roll.prototype.draw = function (parts, len, bars, opts) {
    opts = opts || {};
    var W = Math.max(320, Math.min(900, (this.wrap.clientWidth || 600))), laneH = opts.laneH || (parts.length > 3 ? 30 : 40), lab = opts.labelW === undefined ? 86 : opts.labelW, H = parts.length * laneH + 18;
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ml-rollsvg', role: 'img', 'aria-label': opts.aria || 'Piano-roll view of the parts' });
    var x = function (b) { return lab + (W - lab - 6) * (len ? b / len : 0); };
    this.x = x; this.H = H; this.len = len;
    (bars || []).forEach(function (b, i) { if (b > len + 1e-6) return; svg.appendChild(s('line', { x1: x(b), x2: x(b), y1: 0, y2: H - 16, class: 'ml-bar' })); if (i < bars.length && b < len - 1e-6) svg.appendChild(s('text', { x: x(b) + 2, y: H - 4, class: 'ml-bn', text: String(i + 1 + (opts.barOffset || 0)) })); });
    if (opts.loop) svg.appendChild(s('rect', { x: x(opts.loop[0]), y: 0, width: x(opts.loop[1]) - x(opts.loop[0]), height: H - 16, class: 'ml-loopr' }));
    parts.forEach(function (p, i) {
      var y0 = i * laneH, ms = p.ev.filter(function (e) { return typeof e.m === 'number'; }).map(function (e) { return e.m; });
      var lo = ms.length ? Math.min.apply(null, ms) : 60, hi = ms.length ? Math.max.apply(null, ms) : 72; if (hi - lo < 6) { lo -= 3; hi += 3; }
      var g = s('g', { class: 'ml-lane' + (p.off ? ' ml-laneoff' : '') + (p.solo ? ' ml-lanesolo' : ''), style: '--c:' + (p.color || 'var(--ml-accent)') });
      g.appendChild(s('rect', { x: 0, y: y0 + 1, width: W, height: laneH - 2, class: 'ml-laneb' }));
      g.appendChild(s('text', { x: 6, y: y0 + laneH / 2 + 4, class: 'ml-lanel', text: p.name }));
      p.ev.forEach(function (e) {
        var yy = typeof e.m === 'number' ? y0 + 4 + (laneH - 12) * (1 - (e.m - lo) / (hi - lo)) : y0 + laneH / 2 - 2;
        g.appendChild(s('rect', { x: x(e.t), y: yy, width: Math.max(2, x(e.t + e.d) - x(e.t) - 1), height: 4.5, rx: 2, class: 'ml-nb' + (e.hl ? ' ml-nbhl' : '') + (e.bad ? ' ml-nbbad' : '') }));
      });
      svg.appendChild(g);
    });
    this.cur = s('line', { x1: x(0), x2: x(0), y1: 0, y2: H - 16, class: 'ml-cur', style: 'display:none' });
    svg.appendChild(this.cur);
    this.wrap.innerHTML = ''; this.wrap.appendChild(svg); this.svg = svg;
  };
  Roll.prototype.cursor = function (b) {
    if (!this.cur) return;
    if (b === null || b === undefined) { this.cur.style.display = 'none'; return; }
    var X = this.x(Math.min(b, this.len)); this.cur.style.display = ''; this.cur.setAttribute('x1', X); this.cur.setAttribute('x2', X);
  };
  // a horizontal meter: value 0-1, labels
  function meter(label, cls) {
    var el = h('div', { class: 'ml-meter ' + (cls || '') }, [h('span', { class: 'ml-ml', text: label }), h('span', { class: 'ml-mt' }, [h('i')]), h('span', { class: 'ml-mv' })]);
    el.set = function (v, text, state) { el.querySelector('i').style.width = Math.round(clamp(v, 0, 1) * 100) + '%'; el.querySelector('.ml-mv').textContent = text === undefined ? '' : text; el.className = 'ml-meter ' + (cls || '') + (state ? ' ml-' + state : ''); };
    return el;
  }
  ML.stave = stave; ML.Keyboard = Keyboard; ML.Roll = Roll; ML.meter = meter;

  /* ------------------------------------------------------------------ the lab shell: predict -> act -> verdict */
  var TEMPLATES = {};
  function register(id, t) { TEMPLATES[id] = t; t.id = id; }
  function Lab(root, cfg) {
    this.root = root; this.cfg = cfg; this.id = cfg.id || root.getAttribute('data-id') || 'lab';
    this.t = TEMPLATES[cfg.template];
    if (!this.t) throw new Error('Unknown template ' + cfg.template);
    this.idp = 'ml' + (++uid);
    this.v = {}; this.heard = {}; this.counts = { plays: 0, actions: 0 }; this.extra = {}; this.handlers = {};
    this.st = { predicted: false, revealed: false, solved: false, choice: null, wrong: 0 };
    var self = this;
    this.player = new Player({ onStop: function () { self.emit('stop'); self.setPlaying(false); }, onEnd: function () { self.emit('end'); self.setPlaying(false); } });
    (cfg.controls || []).forEach(function (c) { self.v[c.id] = startVal(c); });
    this.build();
    this.t.init(this);
    this.applyLock();
    this.refresh();
  }
  function startVal(c) {
    if (c.start !== undefined) return c.start;
    if (c.type === 'range') return c.min || 0;
    if (c.type === 'toggle') return false;
    if ((c.type === 'seg' || c.type === 'select') && c.options && c.options.length && !c.empty) return c.options[0].v;
    return null;
  }
  Lab.prototype.on = function (ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); };
  Lab.prototype.emit = function (ev, a) { var self = this; (this.handlers[ev] || []).forEach(function (f) { try { f.call(self, a); } catch (e) { err(self.id + ' ' + ev + ': ' + e.message); } }); };
  Lab.prototype.build = function () {
    var cfg = this.cfg, self = this, P = cfg.predict || {};
    var box = h('div', { class: 'ml-box', role: 'region', 'aria-label': 'Music lab: ' + (cfg.title || '') });
    box.appendChild(h('div', { class: 'ml-head' }, [h('span', { class: 'ml-badge', text: cfg.badge || 'Music lab' }), h('span', { class: 'ml-title', text: cfg.title || '' })]));
    // the always-visible sound bar: stop + master volume
    this.stopBtn = h('button', { type: 'button', class: 'ml-stop', 'aria-label': 'Stop all sound', title: 'Stop all sound', onclick: function () { stopAll(); self.setPlaying(false); self.emit('stop'); } }, [h('span', { class: 'ml-sq', 'aria-hidden': 'true' }), h('span', { text: 'Stop' })]);
    var vid = this.idp + '-vol';
    var vol = h('input', { type: 'range', id: vid, min: 0, max: 100, step: 1, value: Math.round(A.volume * 100), 'aria-label': 'Volume' });
    vol.addEventListener('input', function () { setVolume(vol.value / 100); });
    this.status = h('span', { class: 'ml-status', 'aria-live': 'polite' });
    box.appendChild(h('div', { class: 'ml-bar' }, [this.stopBtn, h('label', { class: 'ml-vol', for: vid }, [h('span', { class: 'ml-spk', 'aria-hidden': 'true' }), h('span', { class: 'ml-vh', text: 'Volume' }), vol]), this.status]));
    if (cfg.intro) box.appendChild(h('p', { class: 'ml-intro', html: md(cfg.intro) }));
    if (cfg.illustrative) box.appendChild(h('p', { class: 'ml-ill', text: cfg.illustrative === true ? 'Illustrative example' : cfg.illustrative }));
    // 1 prediction
    var pred = h('div', { class: 'ml-pred', role: 'group', 'aria-label': 'Your prediction' });
    pred.appendChild(h('p', { class: 'ml-q', html: '<span class="ml-step">1</span><span>' + md(P.q || 'Predict first.') + '</span>' }));
    var opts = h('div', { class: 'ml-opts' });
    this.optBtns = (P.options || []).map(function (o) {
      var b = h('button', { type: 'button', class: 'ml-opt', 'data-k': o.k, 'aria-pressed': 'false' }, [h('span', { class: 'ml-k', text: o.k }), h('span', { class: 'ml-ot', html: md(o.s) })]);
      b.addEventListener('click', function () { self.choose(o.k); });
      opts.appendChild(b);
      return b;
    });
    pred.appendChild(opts);
    box.appendChild(pred);
    // 2 the lab itself
    var wrap = h('div', { class: 'ml-act' });
    wrap.appendChild(h('p', { class: 'ml-q', html: '<span class="ml-step">2</span><span>' + md(cfg.task || 'Try it and listen.') + '</span>' }));
    this.lockNote = h('p', { class: 'ml-lock', text: P.lockText || 'Make your prediction to unlock the lab.' });
    wrap.appendChild(this.lockNote);
    this.ws = h('div', { class: 'ml-ws' });
    wrap.appendChild(this.ws);
    this.ctrlBox = h('div', { class: 'ml-ctrls' });
    wrap.appendChild(this.ctrlBox);
    this.ctrlEls = {};
    (cfg.controls || []).forEach(function (c) { if (!c.place) self.ctrlBox.appendChild(self.buildControl(c)); });
    box.appendChild(wrap);
    this.act = wrap;
    // 3 check
    this.checkBtn = h('button', { type: 'button', class: 'ml-btn ml-check', text: cfg.checkText || 'Check my prediction', disabled: true, onclick: function () { self.check(); } });
    this.resetBtn = h('button', { type: 'button', class: 'ml-btn ml-ghost ml-reset', text: 'Reset', onclick: function () { self.reset(); } });
    box.appendChild(h('div', { class: 'ml-actions' }, [h('span', { class: 'ml-step', text: '3' }), this.checkBtn, this.resetBtn]));
    this.fb = h('div', { class: 'ml-fb', 'aria-live': 'polite' });
    box.appendChild(this.fb);
    this.box = box;
  };
  // ---- common controls: range, seg, toggle, select, button
  Lab.prototype.buildControl = function (c) {
    var self = this, id = this.idp + '-' + c.id, row, label = c.label || c.id;
    if (c.type === 'range') {
      var out = h('output', { class: 'ml-val', id: id + '-v', for: id });
      var inp = h('input', { type: 'range', id: id, min: c.min, max: c.max, step: c.step || 1, value: this.v[c.id] });
      inp.addEventListener('input', function () { self.set(c.id, parseFloat(inp.value), true); });
      var marks = null;
      if (c.marks && c.marks.length) {
        marks = h('div', { class: 'ml-marks', 'aria-hidden': 'true' });
        c.marks.forEach(function (mk) { var pos = (mk.at - c.min) / (c.max - c.min) * 100; marks.appendChild(h('span', { class: 'ml-mark', style: 'left:calc(' + pos + '% + ' + (14 - pos * 0.28) + 'px)' }, [h('i'), mk.l ? h('em', { text: mk.l }) : null])); });
      }
      row = h('div', { class: 'ml-ctrl ml-range' }, [h('label', { for: id }, [h('span', { class: 'ml-cl', text: label }), out]), inp, marks]);
      this.ctrlEls[c.id] = { input: inp, out: out, c: c };
    } else if (c.type === 'seg' || c.type === 'toggle') {
      var choices = c.type === 'toggle' ? [{ v: false, l: c.off || 'Off' }, { v: true, l: c.on || 'On' }] : c.options;
      var grp = h('div', { class: 'ml-seg', role: 'radiogroup', 'aria-label': label });
      var btns = choices.map(function (o, i) {
        var b = h('button', { type: 'button', role: 'radio', 'aria-checked': 'false', text: o.l !== undefined ? o.l : String(o.v) });
        b.addEventListener('click', function () { self.set(c.id, o.v, true); });
        b.addEventListener('keydown', function (e) {
          var j = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = Math.min(choices.length - 1, i + 1);
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = Math.max(0, i - 1);
          if (j >= 0 && j !== i) { e.preventDefault(); self.set(c.id, choices[j].v, true); btns[j].focus(); }
        });
        grp.appendChild(b);
        return b;
      });
      row = h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', id: id + '-l', text: label }), grp]);
      this.ctrlEls[c.id] = { btns: btns, choices: choices, c: c };
    } else if (c.type === 'select') {
      var sel = h('select', { id: id, class: 'ml-select' });
      if (c.empty) sel.appendChild(h('option', { value: '', text: c.empty === true ? 'Choose…' : c.empty }));
      c.options.forEach(function (o, i) { sel.appendChild(h('option', { value: String(i), text: o.l !== undefined ? o.l : String(o.v) })); });
      sel.addEventListener('change', function () { var o = c.options[parseInt(sel.value, 10)]; self.set(c.id, o ? o.v : null, true); });
      row = h('div', { class: 'ml-ctrl' }, [h('label', { for: id, class: 'ml-cl', text: label }), sel]);
      this.ctrlEls[c.id] = { sel: sel, c: c };
    } else if (c.type === 'button') {
      var bt = h('button', { type: 'button', class: 'ml-btn ml-small' + (c.ghost ? ' ml-ghost' : ''), text: label });
      bt.addEventListener('click', function () { self.counts.actions++; self.bump(c.id); if (c.play) self.playSpec(c.play, { label: label }); if (c.action && self.t.actions && self.t.actions[c.action]) self.t.actions[c.action](self, c); if (c.mods) { merge(self.extra, c.mods); self.refresh(); } });
      row = h('div', { class: 'ml-ctrl ml-ctrlb' }, [bt]);
      this.ctrlEls[c.id] = { btn: bt, c: c };
    } else row = h('div');
    if (c.help) row.appendChild(h('p', { class: 'ml-help', text: c.help }));
    if (c.if) row.setAttribute('data-if', c.if);
    return row;
  };
  Lab.prototype.bump = function (k) { this.counts[k] = (this.counts[k] || 0) + 1; };
  Lab.prototype.set = function (id, v, user) {
    var c = this.ctrlById(id), old = this.v[id];
    this.v[id] = v;
    if (user) { this.counts.actions++; this.bump('changed_' + id); }
    this.refresh();
    if (c && old !== v) this.emit('change', { id: id, v: v, old: old, c: c, user: user });
  };
  Lab.prototype.ctrlById = function (id) { return (this.cfg.controls || []).filter(function (c) { return c.id === id; })[0]; };
  // the effective music state: cfg.music with every control's effect applied (bind / option mods / toggle mods / range map)
  Lab.prototype.music = function () {
    var m = clone(this.cfg.music || {}), self = this;
    (this.cfg.controls || []).forEach(function (c) {
      var v = self.v[c.id];
      if (c.bind) [].concat(c.bind).forEach(function (p) { setPath(m, p, typeof v === 'number' && c.scale ? v * c.scale : v); });
      if ((c.type === 'seg' || c.type === 'select') && c.options) { var o = c.options.filter(function (x) { return x.v === v; })[0]; if (o && o.mods) merge(m, o.mods); }
      if (c.type === 'toggle' && c.mods) { var tm = v ? c.mods.on : c.mods.off; if (tm) merge(m, tm); }
      if (c.type === 'range' && c.map) { var keys = Object.keys(c.map).map(Number).sort(function (a, b) { return a - b; }), pick = null; keys.forEach(function (k) { if (v >= k) pick = k; }); if (pick !== null) merge(m, c.map[pick]); }
    });
    merge(m, this.extra);
    if (m.swingPct !== undefined && m.swing === undefined) m.swing = 0.5 + clamp(m.swingPct, 0, 100) / 100 / 6;
    return m;
  };
  Lab.prototype.vars = function () {
    var self = this, v = {};
    Object.keys(this.v).forEach(function (k) { v[k] = self.v[k]; });
    Object.keys(this.counts).forEach(function (k) { v[k] = self.counts[k]; });
    v.predicted = this.st.predicted; v.choice = this.st.choice;
    if (this.t.vars) { var tv = this.t.vars(this); Object.keys(tv).forEach(function (k) { v[k] = tv[k]; }); }
    return v;
  };
  Lab.prototype.fns = function () {
    var self = this;
    return {
      tried: function (id) { return Object.keys(self.heard[id] || {}).length; },
      heard: function (id, val) { return !!(self.heard[id] && self.heard[id][String(val)]); },
      count: function (k) { return self.counts[k] || 0; }
    };
  };
  Lab.prototype.ev = function (src) { return evalExpr(src, this.vars(), this.fns()); };
  // called by templates whenever the student hears a result
  Lab.prototype.played = function (extra) {
    var self = this;
    this.counts.plays++;
    (this.cfg.controls || []).forEach(function (c) { var k = String(self.v[c.id]); (self.heard[c.id] = self.heard[c.id] || {})[k] = 1; });
    if (extra) Object.keys(extra).forEach(function (k) { (self.heard[k] = self.heard[k] || {})[String(extra[k])] = 1; });
    this.refreshTarget();
  };
  Lab.prototype.say = function (txt) { this.status.textContent = txt || ''; };
  Lab.prototype.setPlaying = function (on) { this.box.classList.toggle('ml-playing', !!on); if (!on) this.say(''); this.emit('playing', on); };
  // play a spec through the lab's player
  Lab.prototype.playSpec = function (spec, o) {
    o = o || {};
    var m = this.music(), r = build(spec, { inst: o.inst || m.inst, key: m.key });
    var tempo = o.tempo || m.tempo || (r.meta && r.meta.tempo) || 90, ev = r.ev;
    if (m.swing && !o.noSwing) ev = swingEv(ev, m.swing);
    var self = this;
    if (r.midi) { playMidi(r.midi, { tempo: o.tempo }).then(function () { self.setPlaying(true); }).catch(function (e) { self.say('Could not load the sound.'); warn(e.message); }); this.played(); return null; }
    this.player.tempo = tempo;
    this.player.o.noteOpts = o.noteOpts || m.noteOpts || null;
    this.player.o.onBeat = o.onBeat || null;
    this.player.o.onFire = o.onFire || null;
    this.player.o.partState = o.partState || null;
    this.player.o.route = o.route || null;
    this.player.o.warp = o.warp || null;
    this.player.play(ev, { loop: o.loop, len: o.len || r.len });
    this.setPlaying(true);
    if (o.label) this.say('Playing: ' + o.label);
    if (!o.silentCount) this.played(o.heard);
    return r;
  };
  Lab.prototype.stopSound = function () { this.player.stop(); this.setPlaying(false); };
  Lab.prototype.refresh = function () {
    var self = this, vars;
    try { vars = this.vars(); } catch (e) { vars = this.v; }
    Object.keys(this.ctrlEls).forEach(function (k) {
      var ce = self.ctrlEls[k], c = ce.c, v = self.v[k];
      if (ce.input) { if (parseFloat(ce.input.value) !== v) ce.input.value = v; var txt = c.fmt ? tpl(c.fmt, { v: v }) : fmtNum(v) + (c.unit ? ' ' + c.unit : ''); ce.out.textContent = txt; ce.input.setAttribute('aria-valuetext', txt); }
      if (ce.choices) ce.btns.forEach(function (b, i) { var on = ce.choices[i].v === v; b.setAttribute('aria-checked', String(on)); b.tabIndex = on || (v === null && i === 0) ? 0 : -1; });
      if (ce.sel) { var idx = c.options.map(function (o) { return o.v; }).indexOf(v); ce.sel.value = idx >= 0 ? String(idx) : ''; }
    });
    this.act.querySelectorAll('[data-if]').forEach(function (row) { try { row.hidden = !evalExpr(row.getAttribute('data-if'), vars, self.fns()); } catch (e) { row.hidden = false; } });
    if (this.t.update) { try { this.t.update(this); } catch (e) { err(this.id + ' update: ' + e.message); } }
    this.refreshTarget();
  };
  Lab.prototype.targetMet = function () {
    var tg = this.cfg.target;
    try {
      if (!tg || !tg.expr) return this.counts.plays > 0 || this.counts.actions > 0;
      return !!this.ev(tg.expr);
    } catch (e) { warn(this.id + ' target: ' + e.message); return false; }
  };
  Lab.prototype.refreshTarget = function () { if (this.st.predicted && !this.st.solved && this.checkBtn) this.checkBtn.classList.toggle('ml-ready', this.targetMet()); };
  Lab.prototype.applyLock = function () {
    var free = this.cfg.predict && this.cfg.predict.before, locked = !this.st.predicted && !free;
    this.act.classList.toggle('ml-locked', locked);
    this.lockNote.hidden = !locked;
    if (locked) this.ws.setAttribute('inert', ''); else this.ws.removeAttribute('inert');
    if (locked) this.ctrlBox.setAttribute('inert', ''); else this.ctrlBox.removeAttribute('inert');
    this.ws.setAttribute('aria-disabled', locked ? 'true' : 'false');
    this.checkBtn.disabled = !this.st.predicted || this.st.solved;
  };
  Lab.prototype.choose = function (k) {
    if (this.st.solved) return;
    this.st.choice = k; this.st.predicted = true;
    this.optBtns.forEach(function (b) { var on = b.getAttribute('data-k') === k; b.classList.toggle('ml-sel', on); b.setAttribute('aria-pressed', String(on)); b.classList.remove('ml-wrong'); });
    this.applyLock();
    var tg = this.cfg.target || {};
    this.fb.className = 'ml-fb ml-info';
    this.fb.innerHTML = '<p>' + md('Prediction locked in: **' + k + '**. ' + (tg.do || 'Now try it and listen.')) + '</p>';
    this.emit('predict', k);
    this.refresh();
  };
  Lab.prototype.check = function () {
    var cfg = this.cfg, P = cfg.predict || {};
    if (!this.st.predicted) return;
    if (!this.targetMet()) {
      this.fb.className = 'ml-fb ml-info';
      this.fb.innerHTML = '<p>' + md((cfg.target && cfg.target.hint) || ('First: ' + ((cfg.target && cfg.target.do) || 'play it and listen.'))) + '</p>';
      return;
    }
    var k = this.st.choice, right = k === P.correct, vars = this.vars();
    var opt = (P.options || []).filter(function (o) { return o.k === k; })[0] || {};
    var good = (P.options || []).filter(function (o) { return o.k === P.correct; })[0] || {};
    var html;
    if (right) {
      this.st.solved = true; this.st.revealed = true;
      html = '<p class="ml-verdict">' + md('Correct: ' + P.correct + '.') + '</p>' + (opt.fb ? '<p>' + md(tpl(opt.fb, vars)) + '</p>' : '') +
        (cfg.takeaway ? '<p class="ml-take">' + md(tpl(cfg.takeaway, vars)) + '</p>' : '') + (cfg.explore ? '<p class="ml-more">' + md(tpl(cfg.explore, vars)) + '</p>' : '');
      this.fb.className = 'ml-fb ml-ok';
      this.optBtns.forEach(function (b) { b.disabled = true; if (b.getAttribute('data-k') === k) b.classList.add('ml-right'); });
      this.checkBtn.disabled = true; this.checkBtn.classList.remove('ml-ready'); this.checkBtn.textContent = 'Checked';
    } else {
      this.st.wrong++;
      var reveal = this.st.wrong >= 2;
      html = '<p class="ml-verdict">' + md('Not quite: you chose ' + k + '.') + '</p><p>' + md(tpl(opt.fb || 'Listen again and compare.', vars)) + '</p>';
      if (reveal) { this.st.revealed = true; html += '<p class="ml-take">' + md('The answer is **' + P.correct + '**' + (good.s ? ': ' + good.s : '') + '. ' + tpl(cfg.takeaway || '', vars)) + '</p>'; }
      else html += '<p class="ml-more">' + md(P.retry || 'Listen again, then pick another prediction.') + '</p>';
      this.fb.className = 'ml-fb ml-no';
      this.optBtns.forEach(function (b) { if (b.getAttribute('data-k') === k) { b.classList.add('ml-wrong'); b.classList.remove('ml-sel'); } });
    }
    this.fb.innerHTML = html;
    this.emit('verdict', right);
    this.refresh();
    var evt = new CustomEvent('ml:checked', { bubbles: true, detail: { id: this.id, ok: right, choice: k, correct: P.correct, tries: this.st.wrong + (right ? 1 : 0), revealed: this.st.revealed } });
    this.root.dispatchEvent(evt);
  };
  Lab.prototype.reset = function () {
    var self = this;
    this.stopSound();
    (this.cfg.controls || []).forEach(function (c) { self.v[c.id] = startVal(c); });
    this.extra = {};
    this.emit('reset');
    this.refresh();
  };
  Lab.prototype.fail = function (e) { err(this.id + ': ' + e.message); };

  // ---- small UI helpers templates share
  function btn(label, fn, cls, attrs) { var b = h('button', merge({ type: 'button', class: 'ml-btn ml-small' + (cls ? ' ' + cls : ''), text: label }, attrs || {})); b.addEventListener('click', fn); return b; }
  function chip(label, fn, attrs) { var b = h('button', merge({ type: 'button', class: 'ml-chip', text: label }, attrs || {})); if (fn) b.addEventListener('click', fn); return b; }
  function row(kids, cls) { return h('div', { class: 'ml-row' + (cls ? ' ' + cls : '') }, kids); }
  function readout(pairs) { // [[label, value, cls]] -> element with set(pairs)
    var el = h('div', { class: 'ml-read', 'aria-live': 'polite' });
    el.set = function (ps) { el.innerHTML = ps.filter(Boolean).map(function (p) { return '<div class="ml-r' + (p[2] ? ' ' + p[2] : '') + '"><span class="ml-rl">' + md(p[0]) + '</span><span class="ml-rv">' + md(String(p[1])) + '</span></div>'; }).join(''); };
    if (pairs) el.set(pairs);
    return el;
  }
  // play/stop toggle button bound to the lab's player
  function playButton(lab, label, fn, o) {
    o = o || {};
    var b = h('button', { type: 'button', class: 'ml-btn ml-play' + (o.cls ? ' ' + o.cls : ''), 'aria-pressed': 'false' }, [h('span', { class: 'ml-tri', 'aria-hidden': 'true' }), h('span', { class: 'ml-pl', text: label })]);
    var mine = false;
    b.addEventListener('click', function () {
      if (mine && lab.player.playing && o.toggle !== false) { lab.stopSound(); return; }
      fn(); mine = true; b.setAttribute('aria-pressed', 'true'); b.classList.add('ml-on');
    });
    lab.on('playing', function (on) { if (!on) { mine = false; b.setAttribute('aria-pressed', 'false'); b.classList.remove('ml-on'); } });
    lab.on('stop', function () { mine = false; b.setAttribute('aria-pressed', 'false'); b.classList.remove('ml-on'); });
    return b;
  }
  function section(title, kids, cls) { return h('div', { class: 'ml-sec' + (cls ? ' ' + cls : '') }, [title ? h('div', { class: 'ml-sect', text: title }) : null].concat(kids || [])); }
  ML.Lab = Lab; ML.register = register; ML.TEMPLATES = TEMPLATES;

  /* ------------------------------------------------------------------ arrangements: parts -> events (M01, M13, M09, M19, M14 ...) */
  // m.parts: [{id, name, play (a music spec), voice (an ABC voice of m.abc), inst, on, solo, vol, pan, oct, transpose, delay, color, artic}]
  // m.abc: a shared multi-voice ABC; m.tempo, m.swing, m.artic, m.dyn, m.rubato (0-1), m.a4, m.vibrato, m.transpose, m.reverb, m.canon
  var PALETTE = ['#7c3aed', '#0ea5e9', '#f97316', '#16a34a', '#e11d48', '#ca8a04', '#0891b2', '#9333ea'];
  function arrange(m) {
    m = m || {};
    var parts = (m.parts || []).slice(), shared = m.abc ? parseABC(m.abc) : null, meta = { bars: shared ? shared.bars : null, meter: shared ? shared.meter : null, key: shared ? shared.key : (m.key ? parseKey(m.key) : null), tempo: shared ? shared.tempo : null };
    if (shared && !parts.length) parts = shared.voices.map(function (v, i) { return { id: 'v' + v.id, name: v.name, voice: v.id }; });
    // canon generator: copies of one line with a delay and an interval
    if (m.canon && m.canon.voices) {
      var cn = m.canon, src = cn.part ? parts.filter(function (p) { return p.id === cn.part; })[0] : null, base = src || { play: cn.play, voice: cn.voice, inst: cn.inst };
      parts = parts.filter(function (p) { return !src || p.id !== src.id; });
      for (var k = 0; k < cn.voices; k++) {
        var iv = Array.isArray(cn.interval) ? cn.interval[k] || 0 : (cn.interval || 0) * k;
        parts.push({ id: 'c' + (k + 1), name: (cn.names && cn.names[k]) || ('Voice ' + (k + 1)), play: base.play, voice: base.voice, inst: (cn.insts && cn.insts[k]) || base.inst, delay: (cn.delay || 0) * k, transpose: iv, color: PALETTE[k % PALETTE.length], on: true });
      }
    }
    var ev = [], len = 0, out = [];
    var anySolo = parts.some(function (p) { return p.solo; });
    parts.forEach(function (p, i) {
      var r;
      if (p.voice !== undefined && shared) r = build({ abc: m.abc, voice: String(p.voice) }, { key: m.key });
      else if (p.abc) r = build({ abc: p.abc }, { key: m.key });
      else r = build(p.play || '', { key: m.key, inst: p.inst || m.inst });
      if (!meta.bars && r.meta && r.meta.bars) meta.bars = r.meta.bars;
      if (!meta.tempo && r.meta && r.meta.tempo) meta.tempo = r.meta.tempo;
      if (!meta.meter && r.meta && r.meta.meter) meta.meter = r.meta.meter;
      var tr = (p.transpose || 0) + 12 * (p.oct || 0) + (m.transpose || 0), dl = p.delay || 0, pid = p.id || ('p' + i);
      var pev = r.ev.map(function (e) { var c = {}; for (var q in e) c[q] = e[q]; c.part = pid; if (p.inst) c.inst = p.inst; else if (!c.inst) c.inst = m.inst; if (tr && typeof c.m === 'number') c.m += tr; c.t += dl; if (p.vol !== undefined) c.v *= p.vol; return c; });
      if (p.artic || m.artic) pev = articulate(pev, p.artic || m.artic);
      if (p.swing || m.swing) pev = swingEv(pev, p.swing || m.swing);
      var plen = (p.len || r.len) + dl;
      len = Math.max(len, plen);
      var on = p.on !== false && (!anySolo || p.solo);
      out.push({ id: pid, name: p.name || pid, ev: pev, on: on, solo: !!p.solo, color: p.color || PALETTE[i % PALETTE.length], len: plen, pan: p.pan, def: p });
      ev = ev.concat(pev);
    });
    if (m.len) len = m.len;
    if (m.dyn && m.dyn !== 'flat') ev = dynShape(ev, m.dyn, len);
    if (!meta.bars || meta.bars.length < 2) { var bpb = m.beatsPerBar || (meta.meter ? meta.meter[0] * 4 / meta.meter[1] : 4); meta.bars = []; if (!(bpb > 0)) bpb = 4; var gB = guard('bar lines', 100000); for (var b = 0; b <= len + 1e-9; b += bpb) { gB(); meta.bars.push(b); } }
    else if (meta.bars[meta.bars.length - 1] < len - 1e-6) { var step = meta.bars.length > 1 ? meta.bars[1] - meta.bars[0] : 4, lb = meta.bars[meta.bars.length - 1], gB2 = guard('bar lines', 100000); if (!(step > 0)) step = 4; while (lb + step <= len + 1e-6) { gB2(); lb += step; meta.bars.push(lb); } }
    return { ev: ev, len: len, parts: out, meta: meta };
  }
  function partState(arr) { var st = {}; arr.parts.forEach(function (p) { st[p.id] = { gain: p.on ? 1 : 0, pan: p.pan }; }); return st; }
  function warpFor(m, bars) {
    if (!m.rubato) return null;
    var r = clamp(m.rubato, 0, 1), L = bars && bars.length > 1 ? bars[1] - bars[0] : 4;
    // push and pull inside each bar, with a little broadening at each phrase end (every 2 bars)
    return function (b) { var P = 2 * L, ph = Math.floor(b / P), x = b - ph * P, sl = r * 0.35; return b + r * 0.18 * L / Math.PI * Math.sin(Math.PI * b / L) + ph * 0.5 * L * sl + Math.max(0, x - 1.5 * L) * sl; };
  }
  function noteOptsFor(m) { var o = {}; if (m.a4) o.a4 = m.a4; if (m.vibrato !== undefined) o.vibrato = m.vibrato; if (m.reverb) o.send = m.reverb; return o; }
  // bar index (0-based) from beat
  function barAt(bars, b) { var i = 0; while (i + 1 < bars.length && bars[i + 1] <= b + 1e-9) i++; return i; }
  // a score view: one stave per part, notes placed by time, a cursor line in every stave
  function ScoreView(parent) { this.wrap = h('div', { class: 'ml-score' }); parent.appendChild(this.wrap); this.curs = []; }
  var DURS = [[4, 'w'], [3, 'hd'], [2, 'h'], [1.5, 'qd'], [1, 'q'], [0.75, 'ed'], [0.5, 'e'], [0.25, 's']];
  function durSym(d) { var best = 'q', bd = 9; DURS.forEach(function (x) { if (Math.abs(x[0] - d) < bd) { bd = Math.abs(x[0] - d); best = x[1]; } }); return best === 'ed' ? 'e' : best; }
  ScoreView.prototype.draw = function (arr, opts) {
    opts = opts || {};
    var self = this, len = arr.len || 4, key = arr.meta.key, W = opts.width || Math.max(360, Math.min(1400, 40 * len + 120));
    var sig = key ? Math.abs(keySig(key)) : 0, x0 = 34 + sig * 9 + 8 + (arr.meta.meter ? 18 : 0) + 4, pxb = (W - x0 - 16) / len;
    this.wrap.innerHTML = ''; this.curs = []; this.x = function (b) { return x0 + b * pxb; };
    arr.parts.forEach(function (p) {
      var byT = {};
      p.ev.forEach(function (e) { if (typeof e.m !== 'number' || e.grace) return; var k = e.t.toFixed(3); (byT[k] = byT[k] || { t: e.t, d: e.d, notes: [] }).notes.push(e.m); });
      if (!Object.keys(byT).length) { // unpitched part: a one-line rhythm stave
        var rs = s('svg', { viewBox: '0 0 ' + W + ' 40', class: 'ml-stave', role: 'img', 'aria-label': 'Rhythm: ' + p.name });
        rs.appendChild(s('line', { x1: 6, x2: W - 6, y1: 20, y2: 20, class: 'ml-sl' }));
        (arr.meta.bars || []).slice(1, -1).forEach(function (b) { rs.appendChild(s('line', { x1: x0 + b * pxb, x2: x0 + b * pxb, y1: 10, y2: 30, class: 'ml-sl' })); });
        p.ev.forEach(function (e) { var X = x0 + e.t * pxb + 6; rs.appendChild(s('path', { d: 'M' + (X - 4) + ' 16 l8 8 m0 -8 l-8 8', class: 'ml-stem' })); });
        var cur0 = s('line', { x1: x0, x2: x0, y1: 4, y2: 36, class: 'ml-cur', style: 'display:none' }); rs.appendChild(cur0); self.curs.push(cur0);
        self.wrap.appendChild(h('div', { class: 'ml-srow' + (p.on ? '' : ' ml-soff'), style: '--c:' + p.color }, [h('span', { class: 'ml-sname', text: p.name }), rs]));
        return;
      }
      var items = Object.keys(byT).map(function (k) { var g = byT[k]; return { x: x0 + g.t * pxb + 6, notes: g.notes.sort(function (a, b) { return a - b; }), dur: durSym(g.d) }; });
      var lo = p.ev.filter(function (e) { return typeof e.m === 'number'; }).reduce(function (a, e) { return a + (e.m < 57 ? 1 : 0); }, 0);
      var clef = p.def && p.def.clef ? p.def.clef : (lo > p.ev.length / 2 ? 'bass' : 'treble');
      var sv = stave({ clef: clef, key: key, items: items, fixedX: true, width: W, barX: (arr.meta.bars || []).slice(1, -1).map(function (b) { return x0 + b * pxb; }), timeSig: arr.meta.meter ? [arr.meta.meter[0], arr.meta.meter[1]] : null, aria: 'Score: ' + p.name });
      var row = h('div', { class: 'ml-srow' + (p.on ? '' : ' ml-soff'), style: '--c:' + p.color }, [h('span', { class: 'ml-sname', text: p.name })]);
      row.appendChild(sv);
      var cur = s('line', { x1: x0, x2: x0, y1: 20, y2: sv._H - 10, class: 'ml-cur', style: 'display:none' }); sv.appendChild(cur); self.curs.push(cur);
      self.wrap.appendChild(row);
    });
  };
  ScoreView.prototype.cursor = function (b) { var self = this; this.curs.forEach(function (c) { if (b === null || b === undefined) { c.style.display = 'none'; return; } var X = self.x(b); c.style.display = ''; c.setAttribute('x1', X); c.setAttribute('x2', X); }); };
  // which parts sound at beat b (for the texture meter) and the intervals between them (for the clash meter)
  function soundingAt(arr, b) { var out = []; arr.parts.forEach(function (p) { if (!p.on) return; p.ev.forEach(function (e) { if (typeof e.m === 'number' && e.t <= b + 1e-6 && e.t + e.d > b + 1e-6) out.push({ part: p.id, m: e.m }); }); }); return out; }
  function clashAt(arr, b) {
    var sn = soundingAt(arr, b), bad = [];
    for (var i = 0; i < sn.length; i++) for (var j = i + 1; j < sn.length; j++) { if (sn[i].part === sn[j].part) continue; var iv = Math.abs(sn[i].m - sn[j].m) % 12; if (iv === 1 || iv === 2 || iv === 10 || iv === 11 || iv === 6) bad.push([sn[i], sn[j], iv]); }
    return { n: sn.length, bad: bad, lines: Object.keys(sn.reduce(function (a, x) { a[x.part] = 1; return a; }, {})).length };
  }
  ML.arrange = arrange; ML.ScoreView = ScoreView; ML.clashAt = clashAt;

  /* ================================================================== M01 score player, M13 texture builder / canon delay */
  // Both play an arrangement (music.parts / music.abc). M01 adds a score view with a cursor, bar loops and part solo/mute;
  // M13 adds layer toggles, a canon generator (music.canon) and texture / clash meters.
  function ensembleTemplate(kind) {
    return {
      name: kind === 'M01' ? 'Score player' : 'Texture builder / canon delay',
      init: function (lab) {
        var cfg = lab.cfg, ui = cfg.ui || {}, self = {};
        lab.ens = self;
        self.ps = {}; // per-part {on, solo} chosen in the lab
        self.loop = null; self.loopKey = 'all';
        var m0 = lab.music(), a0 = arrange(m0);
        a0.parts.forEach(function (p) { self.ps[p.id] = { solo: false }; });
        self.tempo = m0.tempo || a0.meta.tempo || 90;
        var ws = lab.ws;
        // transport row
        var playB = playButton(lab, ui.playLabel || 'Play', function () { self.play(); });
        var tr = row([playB], 'ml-transport'); ws.appendChild(tr);
        self.loopToggle = null;
        if (ui.loopToggle !== false) { self.loopOn = !!(ui.loop || (m0.loop === true)); var lt = chip('Loop', function () { self.loopOn = !self.loopOn; lt.setAttribute('aria-pressed', String(self.loopOn)); if (lab.player.playing) self.play(); }, { 'aria-pressed': String(self.loopOn) }); tr.appendChild(lt); }
        self.barRead = h('span', { class: 'ml-note', 'aria-live': 'off' }); tr.appendChild(self.barRead);
        // tempo slider (built in when ui.tempo = [min, max])
        if (ui.tempo) {
          var tid = lab.idp + '-tempo', tout = h('output', { class: 'ml-val', for: tid });
          var tin = h('input', { type: 'range', class: 'ml-rng', id: tid, min: ui.tempo[0], max: ui.tempo[1], step: 1, value: self.tempo });
          tin.addEventListener('input', function () { self.tempo = +tin.value; tout.textContent = (ui.tempoLabel || '♩ =') + ' ' + tin.value; tin.setAttribute('aria-valuetext', tin.value + ' beats per minute'); lab.counts.tempoMoves = (lab.counts.tempoMoves || 0) + 1; if (lab.player.playing) lab.player.setTempo(self.tempo); lab.refresh(); });
          tout.textContent = (ui.tempoLabel || '♩ =') + ' ' + self.tempo;
          if (!ui.tempoLocked) ws.appendChild(h('div', { class: 'ml-ctrl ml-range' }, [h('label', { for: tid }, [h('span', { class: 'ml-cl', text: 'Tempo' }), tout]), tin]));
          self.tempoIn = tin;
        }
        // bar loops
        if (m0.loops && m0.loops.length) {
          var lr = h('div', { class: 'ml-seg', role: 'radiogroup', 'aria-label': 'Bar loop' });
          var opts = [{ l: ui.allLabel || 'Whole extract', k: 'all' }].concat(m0.loops.map(function (l, i) { return { l: l.l, k: 'L' + i, bars: l.bars }; }));
          self.loopBtns = opts.map(function (o) { var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(o.k === 'all'), text: o.l }); b.addEventListener('click', function () { self.loopKey = o.k; self.loop = o.bars || null; if (o.bars) self.loopOn = true; self.loopBtns.forEach(function (x, j) { x.setAttribute('aria-checked', String(opts[j].k === o.k)); }); lab.counts.loops = (lab.counts.loops || 0) + 1; if (lab.player.playing) self.play(); lab.refresh(); }); lr.appendChild(b); return b; });
          ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: 'Loop' }), lr]));
          if (ui.startLoop) { var so = opts[ui.startLoop + 1]; if (so) { self.loopKey = so.k; self.loop = so.bars; self.loopOn = true; self.loopBtns.forEach(function (x, j) { x.setAttribute('aria-checked', String(j === ui.startLoop + 1)); }); } }
          self.resetLoop = function () { var k0 = ui.startLoop ? ui.startLoop + 1 : 0; self.loopBtns[k0].click(); lab.counts.loops = 0; };
        }
        // part buttons
        self.partBox = h('div', { class: 'ml-parts' }); ws.appendChild(self.partBox);
        // view
        var view = ui.view || (kind === 'M01' ? 'score' : 'roll');
        if (view === 'score' && a0.ev.length > (ui.maxScoreNotes || 90)) view = 'roll';
        self.view = view === 'score' ? new ScoreView(ws) : view === 'roll' ? new Roll(ws) : null;
        // meters
        var meters = ui.meters || (kind === 'M13' ? ['texture'] : []);
        self.meters = {};
        if (meters.length) { var mb = h('div', { class: 'ml-meters' }); meters.forEach(function (k) { self.meters[k] = meter(k === 'texture' ? 'Lines sounding' : k === 'clash' ? 'Clash meter' : k === 'loud' ? 'Loudness' : k, 'ml-m-' + k); mb.appendChild(self.meters[k]); }); ws.appendChild(mb); }
        self.read = readout(); ws.appendChild(self.read);
        self.play = function () {
          var m = lab.music(), arr = self.arr = self.build(m);
          var lp = null;
          if (self.loop) { var bars = arr.meta.bars; lp = [bars[Math.max(0, self.loop[0] - 1)] || 0, bars[self.loop[1]] !== undefined ? bars[self.loop[1]] : arr.len]; }
          else if (self.loopOn) lp = [0, arr.len];
          lab.player.tempo = self.tempo;
          lab.player.o.partState = partState(arr);
          lab.player.o.noteOpts = noteOptsFor(m);
          lab.player.o.warp = warpFor(m, arr.meta.bars);
          lab.player.o.onBeat = function (b) { self.tick(b); };
          lab.player.o.onFire = null; lab.player.o.route = null;
          lab.player.play(arr.ev, { loop: lp, len: arr.len, start: lp ? lp[0] : 0, tempo: self.tempo });
          lab.setPlaying(true);
          lab.played({ loop: self.loopKey, parts: self.partKey() });
          lab.say('Playing' + (lp && self.loop ? ' bars ' + self.loop[0] + '–' + self.loop[1] : ''));
        };
        self.tick = function (b) {
          if (self.view) self.view.cursor(b);
          var arr = self.arr; if (!arr) return;
          var bi = barAt(arr.meta.bars, b) + 1;
          if (self.lastBar !== bi) { self.lastBar = bi; self.barRead.textContent = (ui.barLabel || 'Bar') + ' ' + bi + (ui.barCounter ? ' · ' + tpl(ui.barCounter, { bar: bi }) : ''); }
          if (self.meters.texture) { var c = clashAt(arr, b); self.meters.texture.set(c.lines / Math.max(1, arr.parts.length), c.lines + ' of ' + arr.parts.filter(function (p) { return p.on; }).length); }
          if (self.meters.clash && Math.abs(b - Math.round(b)) < 0.06 && ((ui.clashBeats || 'strong') !== 'strong' || [0, (arr.meta.bars[1] - arr.meta.bars[0]) / 2].indexOf(Math.round(b) % (arr.meta.bars[1] - arr.meta.bars[0] || 4)) >= 0)) { var cc = clashAt(arr, Math.round(b)); self.meters.clash.set(cc.bad.length ? 1 : 0.15, cc.bad.length ? 'clash' : 'fits', cc.bad.length ? 'bad' : 'good'); }
        };
        self.partKey = function () { return Object.keys(self.ps).filter(function (k) { var p = self.ps[k]; return p.eff !== false && (!self.anySolo() || p.solo); }).sort().join('+'); };
        self.anySolo = function () { return Object.keys(self.ps).some(function (k) { return self.ps[k].solo; }); };
        self.build = function (m) {
          if (m.abc && !(m.parts && m.parts.length)) m.parts = parseABC(m.abc).voices.map(function (v) { return { id: 'v' + v.id, name: v.name, voice: v.id }; });
          (m.parts || []).forEach(function (p) { var st = self.ps[p.id]; if (st) { if (st.on !== undefined) p.on = st.on; p.solo = st.solo; } });
          var arr = arrange(m);
          arr.parts.forEach(function (p) { if (!self.ps[p.id]) self.ps[p.id] = { solo: false }; self.ps[p.id].eff = p.def.on !== false; });
          return arr;
        };
        self.drawParts = function (arr) {
          var mode = ui.parts || (kind === 'M01' ? 'solomute' : 'toggle');
          self.partBox.innerHTML = '';
          if (mode === 'none') return;
          arr.parts.forEach(function (p) {
            if (p.def && p.def.fixed) return;
            var st = self.ps[p.id] || {}; var effOn = p.def.on !== false;
            var r = h('div', { class: 'ml-part', style: '--c:' + p.color }, [h('span', { class: 'ml-pdot', 'aria-hidden': 'true' }), h('span', { class: 'ml-pname', text: p.name })]);
            if (mode === 'toggle' || mode === 'both') r.appendChild(chip(effOn ? 'On' : 'Off', function () { st.on = !effOn; self.ps[p.id] = st; lab.counts.layers = (lab.counts.layers || 0) + 1; self.changed(); }, { 'aria-pressed': String(effOn), 'aria-label': p.name + ': ' + (effOn ? 'on' : 'off') }));
            if (mode === 'solomute' || mode === 'both') {
              if (mode === 'solomute') r.appendChild(chip('Mute', function () { st.on = !effOn; self.ps[p.id] = st; lab.counts.mutes = (lab.counts.mutes || 0) + 1; self.changed(); }, { 'aria-pressed': String(!effOn), 'aria-label': 'Mute ' + p.name }));
              r.appendChild(chip('Solo', function () { st.solo = !st.solo; self.ps[p.id] = st; lab.counts.solos = (lab.counts.solos || 0) + 1; self.changed(); }, { 'aria-pressed': String(!!st.solo), 'aria-label': 'Solo ' + p.name }));
            }
            self.partBox.appendChild(r);
          });
        };
        self.changed = function () { lab.refresh(); if (lab.player.playing) { var arr = self.arr = self.build(lab.music()); lab.player.update(arr.ev, arr.len); Object.keys(partState(arr)).forEach(function (k) { lab.player.setPart(k, partState(arr)[k].gain); }); lab.played({ parts: self.partKey() }); } };
        lab.on('change', function (c) {
          if (!lab.player.playing) return;
          var m = lab.music(), arr = self.arr = self.build(m);
          if (c.c && c.c.bind && /tempo/.test(String(c.c.bind))) { self.tempo = m.tempo; lab.player.setTempo(m.tempo); }
          lab.player.update(arr.ev, arr.len);
          if (!self.loop && self.loopOn) lab.player.setLoop([0, arr.len]);
          var st = partState(arr); Object.keys(st).forEach(function (k) { lab.player.setPart(k, st[k].gain); });
          lab.player.o.noteOpts = noteOptsFor(m); lab.player.o.warp = warpFor(m, arr.meta.bars);
          lab.played();
        });
        lab.on('stop', function () { if (self.view) self.view.cursor(null); });
        lab.on('end', function () { if (self.view) self.view.cursor(null); });
        lab.on('reset', function () { Object.keys(self.ps).forEach(function (k) { delete self.ps[k]; }); var a = arrange(lab.music()); a.parts.forEach(function (p) { self.ps[p.id] = { solo: false }; }); self.loop = null; self.loopKey = 'all'; if (self.resetLoop) self.resetLoop(); });
      },
      update: function (lab) {
        var self = lab.ens, m = lab.music();
        if (m.tempo && !self.tempoIn) self.tempo = m.tempo;
        var arr = self.arr = self.build(m);
        self.drawParts(arr);
        // static analysis: clashes on beats, most lines at once
        var ui = lab.cfg.ui || {}, clashes = [], maxLines = 0;
        var bpb = arr.meta.bars && arr.meta.bars.length > 1 ? arr.meta.bars[1] - arr.meta.bars[0] : 4, strongOnly = (ui.clashBeats || 'strong') === 'strong';
        for (var b = 0; b < arr.len; b += 1) { if (strongOnly && Math.abs(b % bpb) > 1e-6 && Math.abs((b % bpb) - bpb / 2) > 1e-6) { var c0 = clashAt(arr, b + 0.01); if (c0.lines > maxLines) maxLines = c0.lines; continue; } var c = clashAt(arr, b + 0.01); if (c.lines > maxLines) maxLines = c.lines; if (c.bad.length) clashes.push(b + 1); }
        self.clashes = clashes; self.maxLines = maxLines;
        if (self.view) {
          if (self.view instanceof Roll) self.view.draw(arr.parts.map(function (p) { return { name: p.name, ev: p.ev, color: p.color, off: !p.on }; }), arr.len, arr.meta.bars, { loop: self.loop ? [arr.meta.bars[self.loop[0] - 1] || 0, arr.meta.bars[self.loop[1]] || arr.len] : null });
          else self.view.draw(arr);
        }
        var rd = [];
        if (ui.readouts) ui.readouts.forEach(function (r) { if (!r.if || lab.ev(r.if)) rd.push([tpl(r.l, lab.vars(), lab.fns()), tpl(r.v, lab.vars(), lab.fns()), r.cls]); });
        else if (kind === 'M13') { rd.push(['Layers on', arr.parts.filter(function (p) { return p.on; }).length]); if (self.meters.clash || ui.showClashes) rd.push(['Clashing beats', clashes.length ? clashes.slice(0, 8).join(', ') : 'none', clashes.length ? 'ml-bad' : 'ml-good']); }
        self.read.set(rd);
        if (self.meters.clash && !lab.player.playing) self.meters.clash.set(clashes.length ? 1 : 0.15, clashes.length ? clashes.length + ' clash' + (clashes.length > 1 ? 'es' : '') : 'fits', clashes.length ? 'bad' : 'good');
        if (self.meters.texture && !lab.player.playing) self.meters.texture.set(maxLines / Math.max(1, arr.parts.length), 'up to ' + maxLines);
      },
      vars: function (lab) {
        var self = lab.ens, v = { tempo: self.tempo, loop: self.loopKey, layers: 0, clashes: self.clashes ? self.clashes.length : 0, lines: self.maxLines || 0 };
        Object.keys(self.ps).forEach(function (k) { v['on_' + k] = self.ps[k].eff !== false; v['solo_' + k] = !!self.ps[k].solo; if (self.ps[k].eff !== false) v.layers++; });
        v.parts = self.partKey();
        return v;
      },
      check: function (cfg, errs) {
        var m = cfg.music || {};
        if (!m.abc && !(m.parts && m.parts.length) && !m.canon) errs.push('music needs abc, parts or canon');
        (m.parts || []).forEach(function (p) { if (!p.id) errs.push('every music.parts[] needs an id'); if (p.voice === undefined && !p.play && !p.abc && !(m.canon && m.canon.part === p.id)) errs.push('part ' + p.id + ' needs play, abc or voice'); });
        (m.loops || []).forEach(function (l) { if (!Array.isArray(l.bars) || l.bars.length !== 2) errs.push('music.loops[] needs bars: [first, last]'); });
      }
    };
  }
  register('M01', ensembleTemplate('M01'));
  register('M13', ensembleTemplate('M13'));

  /* ================================================================== M02 ear trainer (intervals, chord qualities, cadences) */
  var IV_SHORT = { P1: 0, m2: 1, M2: 2, m3: 3, M3: 4, P4: 5, TT: 6, A4: 6, d5: 6, P5: 7, m6: 8, M6: 9, m7: 10, M7: 11, P8: 12 };
  var CHORD_Q = { major: '', minor: 'm', diminished: 'dim', augmented: 'aug', dom7: '7', 'dominant 7th': '7', maj7: 'maj7', 'major 7th': 'maj7', m7: 'm7', 'minor 7th': 'm7', dim7: 'dim7', 'diminished 7th': 'dim7', 'half-diminished': 'm7b5', sus4: 'sus4' };
  var CAD = { perfect: 'V I', authentic: 'V I', imperfect: 'I V', half: 'I V', plagal: 'IV I', interrupted: 'V vi', deceptive: 'V vi' };
  register('M02', {
    name: 'Ear trainer',
    init: function (lab) {
      var E = lab.ear = { quizRight: 0, quizTotal: 0, cur: null, flips: 0 }, m = lab.music(), ws = lab.ws, ui = lab.cfg.ui || {};
      var inst = function () { return lab.music().timbre || 'piano'; };
      E.mode = m.playMode || 'harmonic';
      if (m.playModes !== false && (m.slider || m.mode === 'interval')) {
        var seg = h('div', { class: 'ml-seg', role: 'radiogroup', 'aria-label': 'Play the notes' });
        E.modeBtns = ['harmonic', 'melodic'].map(function (k) { var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(E.mode === k), text: k === 'harmonic' ? 'Together' : 'One after the other' }); b.addEventListener('click', function () { E.mode = k; E.modeBtns.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); lab.refresh(); }); seg.appendChild(b); return b; });
        ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: 'Play the notes' }), seg]));
      }
      function playNotes(ms, label, heardKey) {
        var ev = [], harm = E.mode === 'harmonic' && !m.alwaysMelodic;
        if (m.broken === 'both') harm = false;
        ms.forEach(function (x, i) { ev.push({ t: harm ? 0 : i * 0.9, d: harm ? 2.2 : 0.85, m: x, v: 0.66 }); });
        lab.player.o.partState = null; lab.player.o.onBeat = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.onFire = null;
        lab.player.tempo = 60; lab.player.o.inst = inst();
        lab.player.play(ev.map(function (e) { e.inst = inst(); return e; }), {});
        lab.setPlaying(true); lab.say('Playing: ' + label);
        var hk = {}; if (heardKey) hk.item = heardKey; lab.played(hk);
      }
      E.playNotes = playNotes;
      // featured sounds (the prediction's examples)
      if (m.featured && m.featured.length) {
        E.feat = h('div', { class: 'ml-featured' });
        m.featured.forEach(function (f) {
          var lbl = h('span', { class: 'ml-flabel' });
          var b = playButton(lab, f.l, function () {
            if (f.play) { lab.playSpec(f.play, { label: f.l, inst: inst(), heard: { item: f.id } }); }
            else playNotes(f.notes.map(function (x) { return midiOf(x); }), f.l, f.id);
            lab.bump('item_' + f.id);
          });
          f._lbl = lbl;
          E.feat.appendChild(h('div', { class: 'ml-fitem' }, [b, lbl]));
        });
        ws.appendChild(E.feat);
      }
      // interval explorer: fixed lower note, top note slider in semitones
      if (m.slider) {
        var sl = m.slider, lo = midiOf(sl.lower || 'C4'), sid = lab.idp + '-top';
        E.lower = lo; E.top = midiOf(sl.start || 'D4');
        var out = h('output', { class: 'ml-val', for: sid });
        var inp = h('input', { type: 'range', class: 'ml-rng', id: sid, min: midiOf(sl.from || sl.lower || 'C4'), max: midiOf(sl.to || 'C5'), step: 1, value: E.top });
        inp.addEventListener('input', function () { E.top = +inp.value; lab.bump('slides'); lab.refresh(); });
        E.topIn = inp; E.topOut = out;
        ws.appendChild(h('div', { class: 'ml-ctrl ml-range' }, [h('label', { for: sid }, [h('span', { class: 'ml-cl', text: sl.label || 'Top note' }), out]), inp]));
        var r = row([playButton(lab, 'Play pair', function () { playNotes([E.lower, E.top], midiName(E.lower) + ' + ' + midiName(E.top), E.top - E.lower); lab.bump('pairs'); })]);
        if (m.flip) r.appendChild(btn('Flip (lower note up an octave)', function () { var a = E.lower, b = E.top; if (a + 12 > b) { E.lower = b; E.top = a + 12; } else { E.lower = a + 12; } E.flips++; lab.bump('flips'); if (E.top > +inp.max) inp.max = E.top; if (E.lower < +inp.min) inp.min = E.lower; inp.value = E.top; lab.refresh(); playNotes([E.lower, E.top], 'flipped', E.top - E.lower); }, 'ml-ghost'));
        ws.appendChild(r);
        if (m.keyboard) { E.kb = new Keyboard(ws, { from: m.keyboard.from || 'C4', to: m.keyboard.to || 'C5', onPress: function (mm) { if (mm > E.lower) { E.top = mm; inp.value = mm; lab.refresh(); playNotes([E.lower, E.top], midiName(E.lower) + ' + ' + midiName(E.top), E.top - E.lower); } else shot(mm, 0.6, { inst: inst() }); } }); }
        E.tension = m.tension ? meter('Tension') : null; if (E.tension) ws.appendChild(E.tension);
      }
      // chord / interval / cadence quiz
      if (m.quiz) {
        var q = m.quiz, items = (q.set || []).map(function (x) { return { k: x }; });
        E.qread = h('p', { class: 'ml-note', 'aria-live': 'polite' });
        var answers = h('div', { class: 'ml-seg', role: 'group', 'aria-label': 'Your answer' });
        items.forEach(function (it) { answers.appendChild(chip(it.k, function () { E.answer(it.k); })); });
        E.answers = answers;
        var newBtn = btn(q.newLabel || 'New sound', function () { E.newItem(); }, '');
        var again = btn('Hear it again', function () { if (E.cur) E.hear(E.cur); }, 'ml-ghost');
        ws.appendChild(section(q.title || 'Practice', [row([newBtn, again]), answers, E.qread]));
        var rnd = rng((Date.now() & 0xffff) + 1);
        E.newItem = function () {
          var k = items[Math.floor(rnd() * items.length)].k, roots = (q.roots || ['C4']).map(function (x) { return midiOf(x); });
          var root = q.random ? roots[0] + Math.floor(rnd() * 12) : roots[Math.floor(rnd() * roots.length)];
          E.cur = { k: k, root: root }; E.hear(E.cur); E.qread.textContent = 'Which is it?';
          Array.prototype.forEach.call(answers.children, function (c) { c.classList.remove('ml-good', 'ml-bad'); });
        };
        E.hear = function (c) {
          var mode = m.mode || 'interval';
          if (mode === 'interval') playNotes([c.root, c.root + (IV_SHORT[c.k] !== undefined ? IV_SHORT[c.k] : INAMES.indexOf(c.k))], 'mystery interval');
          else if (mode === 'chord') { var ch = chordOf(spName(spellInKey(c.root % 12, 'C')) + (CHORD_Q[c.k] !== undefined ? CHORD_Q[c.k] : c.k)); var vc = ch.tones.map(spPc), ms = [], cur = c.root - 1; vc.forEach(function (pc) { var x = cur + 1 + ((pc - cur - 1) % 12 + 12) % 12; ms.push(x); cur = x; }); playNotes(ms, 'mystery chord'); }
          else if (mode === 'cadence') { lab.playSpec({ chords: 'I IV ' + (CAD[c.k] || c.k), key: q.key || 'C', dur: 2, style: 'block', inst: inst() }, { tempo: 80, label: 'mystery cadence' }); }
        };
        E.answer = function (k) {
          if (!E.cur) { E.qread.textContent = 'Press "' + (q.newLabel || 'New sound') + '" first.'; return; }
          var ok = k === E.cur.k; E.quizTotal++; if (ok) E.quizRight++;
          Array.prototype.forEach.call(answers.children, function (c) { if (c.textContent === k) c.classList.add(ok ? 'ml-good' : 'ml-bad'); if (!ok && c.textContent === E.cur.k) c.classList.add('ml-good'); });
          E.qread.textContent = (ok ? 'Yes: ' : 'No, it was ' + E.cur.k + '. ') + E.quizRight + ' of ' + E.quizTotal + ' right.';
          E.cur = ok ? null : E.cur; lab.refresh();
        };
      }
      if (m.resolve) ws.appendChild(row([btn(m.resolve.l || 'Resolve', function () { lab.playSpec(m.resolve.play, { label: 'resolution', inst: inst() }); lab.bump('resolves'); }, 'ml-ghost')]));
      E.read = readout(); ws.appendChild(E.read);
    },
    update: function (lab) {
      var E = lab.ear, m = lab.music(), show = (m.labels || 'after') === 'always' || ((m.labels || 'after') === 'after' && lab.st.predicted);
      if (E.feat) (m.featured || []).forEach(function (f, i) { var lb = E.feat.children[i] && E.feat.children[i].querySelector('.ml-flabel'); if (lb) lb.textContent = show && f.name ? f.name : ''; });
      var rd = [];
      if (m.slider) {
        var semis = E.top - E.lower, nm = intervalName(semis), cons = CONSONANT[semis % 12];
        E.topOut.textContent = midiName(E.top);
        E.topIn.setAttribute('aria-valuetext', midiName(E.top));
        if (show) { rd.push(['Interval', nm]); rd.push([m.stepNames === 'us' ? 'Half steps' : 'Semitones', semis]); if (m.flip && E.flips) rd.push(['Rule of 9', 'numbers add to 9; major ↔ minor']); }
        else rd.push(['Interval', 'names appear after your prediction']);
        if (E.tension) { var t = semis % 12 === 0 ? 0.05 : cons === 1 ? 0.25 : cons === 0.5 ? 0.45 : semis % 12 === 6 ? 0.75 : 0.95; E.tension.set(t, show ? (t > 0.6 ? 'tense' : t > 0.4 ? 'mild' : 'calm') : '', t > 0.6 ? 'bad' : 'good'); }
        if (E.kb) { var mp = {}; mp[E.lower] = 'ml-alt'; mp[E.top] = true; E.kb.set(mp); }
      }
      if (m.quiz && E.quizTotal) rd.push(['Practice score', E.quizRight + ' / ' + E.quizTotal]);
      E.read.set(rd);
    },
    vars: function (lab) { var E = lab.ear; return { semis: E.top !== undefined ? E.top - E.lower : 0, top: E.top !== undefined ? midiName(E.top) : '', quizRight: E.quizRight, quizTotal: E.quizTotal, flips: E.flips }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.featured && !m.slider && !m.quiz) errs.push('music needs featured, slider or quiz'); (m.featured || []).forEach(function (f) { if (!f.id || !f.l) errs.push('featured items need id and l'); if (!f.play && !f.notes) errs.push('featured ' + f.id + ' needs notes or play'); }); }
  });

  /* ================================================================== M03 keyboard chord builder */
  register('M03', {
    name: 'Keyboard chord builder',
    init: function (lab) {
      var C = lab.cb = { notes: [], opsUsed: 0 }, m = lab.music(), ws = lab.ws;
      C.sig = null;
      C.load = function (mm) { C.notes = (mm.notes || []).map(function (x) { return midiOf(x); }).sort(function (a, b) { return a - b; }); C.sig = JSON.stringify(mm.notes || []) + JSON.stringify(mm.builder || {}); };
      C.load(m);
      if (m.builder) C.fromBuilder = true;
      C.kb = new Keyboard(ws, { from: (m.keyboard && m.keyboard.from) || 'C3', to: (m.keyboard && m.keyboard.to) || 'C5', labels: (m.keyboard && m.keyboard.labels) || 'c', onPress: function (mm) {
        var mus = lab.music();
        if (mus.editable === false) { shot(mm, 0.7, { inst: mus.timbre }); return; }
        var i = C.notes.indexOf(mm);
        if (i >= 0) C.notes.splice(i, 1); else { if (C.notes.length >= (mus.maxNotes || 6)) C.notes.shift(); C.notes.push(mm); }
        C.notes.sort(function (a, b) { return a - b; });
        lab.bump('edits'); shot(mm, 0.6, { inst: mus.timbre }); lab.refresh();
      } });
      C.stv = h('div', { class: 'ml-cstave' }); ws.appendChild(C.stv);
      var r = row([
        playButton(lab, 'Play chord', function () { C.play(false); }),
        btn('Broken', function () { C.play(true); }, 'ml-ghost')
      ]);
      if (m.then) r.appendChild(btn(m.then.l || 'Play then resolve', function () { C.play(false, true); lab.bump('resolves'); }, 'ml-ghost'));
      ws.appendChild(r);
      if (m.ops && m.ops.length) {
        var ob = h('div', { class: 'ml-seg', role: 'group', 'aria-label': 'Change the chord' });
        m.ops.forEach(function (op, i) { ob.appendChild(chip(op.l, function () { C.apply(op); C.opsUsed++; lab.bump('op' + (i + 1)); lab.refresh(); if (op.play !== false) C.play(false); })); });
        ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.opsLabel || 'Change the chord' }), ob]));
      }
      C.apply = function (op) {
        function M(x) { return midiOf(x); }
        if (op.set) C.notes = op.set.map(M);
        if (op.add) [].concat(op.add).forEach(function (x) { var q = M(x); if (C.notes.indexOf(q) < 0) C.notes.push(q); });
        if (op.remove) [].concat(op.remove).forEach(function (x) { var q = M(x), i = C.notes.indexOf(q); if (i >= 0) C.notes.splice(i, 1); });
        if (op.toggle) [].concat(op.toggle).forEach(function (x) { var q = M(x), i = C.notes.indexOf(q); if (i >= 0) C.notes.splice(i, 1); else C.notes.push(q); });
        if (op.move) { var a = M(op.move[0]), b = M(op.move[1]), i = C.notes.indexOf(a); if (i >= 0) C.notes[i] = b; }
        if (op.invert) { var lo = C.notes.shift(); C.notes.push(lo + 12); }
        C.notes.sort(function (a, b) { return a - b; });
      };
      C.play = function (broken, resolve) {
        var mus = lab.music(), ev = [];
        C.notes.forEach(function (x, i) { ev.push({ t: broken ? i * 0.5 : (mus.roll ? i * 0.04 : 0), d: broken ? 0.5 + (C.notes.length - i) * 0.5 : 2, m: x, v: 0.62 }); });
        var len = broken ? C.notes.length * 0.5 + 1.5 : 2.2;
        if (resolve && mus.then) { var rr = build(mus.then.play, { key: mus.key }); rr.ev.forEach(function (e) { e.t += len; ev.push(e); }); len += rr.len; }
        lab.player.o.partState = null; lab.player.o.onBeat = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.onFire = null;
        lab.player.tempo = mus.tempo || 80; lab.player.o.inst = mus.timbre || 'piano';
        lab.player.play(ev, { len: len });
        lab.setPlaying(true); lab.say('Playing ' + (C.id ? C.id.symbol : 'chord'));
        lab.played({ chord: C.id ? C.id.symbol : C.notes.join('-') });
      };
      C.read = readout(); ws.appendChild(C.read);
      lab.on('change', function () { var mm = lab.music(), sig = JSON.stringify(mm.notes || []) + JSON.stringify(mm.builder || {}); if (sig !== C.sig) { C.load(mm); if (mm.builder) C.build(mm); lab.refresh(); } });
      lab.on('reset', function () { C.load(lab.music()); C.opsUsed = 0; if (lab.music().builder) C.build(lab.music()); });
      C.build = function (mm) { // root + quality + seventh + inversion -> notes
        var b = mm.builder, root = midiOf((b.root || 'C') + (b.oct || 4)), q = { major: [0, 4, 7], minor: [0, 3, 7], diminished: [0, 3, 6], augmented: [0, 4, 8], sus4: [0, 5, 7], sus2: [0, 2, 7] }[b.quality || 'major'] || [0, 4, 7];
        var ns = q.map(function (x) { return root + x; });
        if (b.seventh === 'minor 7th' || b.seventh === 'm7') ns.push(root + 10); if (b.seventh === 'major 7th' || b.seventh === 'M7') ns.push(root + 11); if (b.seventh === 'diminished 7th') ns.push(root + 9);
        for (var i = 0; i < (b.inversion || 0); i++) { ns.push(ns.shift() + 12); }
        C.notes = ns;
      };
      if (m.builder) C.build(m);
    },
    update: function (lab) {
      var C = lab.cb, m = lab.music(), lb = m.labels || {}, show = lb.show === 'always' || ((lb.show || 'always') === 'after' && lab.st.predicted) || (lb.show === undefined);
      if (lb.show === 'after') show = lab.st.predicted; if (lb.show === 'never') show = false;
      var mp = {}; C.notes.forEach(function (x) { mp[x] = true; }); (m.highlight || []).forEach(function (x) { mp[midiOf(x)] = 'ml-alt'; }); C.kb.set(mp);
      var id = C.id = identify(C.notes, m.key);
      C.stv.innerHTML = ''; C.stv.appendChild(stave({ clef: m.clef || (C.notes.length && C.notes[0] < 55 ? 'grand' : 'treble'), key: m.showKeySig ? m.key : null, items: C.notes.length ? [{ notes: C.notes.map(function (x) { return x; }), dur: 'w' }] : [], width: 200, slots: 1, aria: 'Stave: the chord' }));
      var views = lb.views || ['symbol', 'name'], rd = [];
      if (!C.notes.length) rd.push(['Chord', 'tap keys to build a chord']);
      else if (!show) rd.push(['Chord name', 'appears after your prediction']);
      else if (id) views.forEach(function (v) {
        if (v === 'symbol') rd.push(['Chord symbol', id.symbol || '—']);
        if (v === 'name') rd.push(['Chord', id.name || '—']);
        if (v === 'roman' && id.roman) rd.push(['Roman numeral (' + (m.key ? parseKey(m.key).short : 'C') + ')', id.romanUK]);
        if (v === 'uk' && id.romanUK) rd.push(['UK label', id.romanUK]);
        if (v === 'ap' && id.romanAP) rd.push(['Roman numeral', id.romanAP]);
        if (v === 'figures') rd.push(['Figures', id.figures || '5/3']);
        if (v === 'inversion') rd.push(['Position', ['root position', '1st inversion', '2nd inversion', '3rd inversion'][id.inv] || '—']);
      });
      if (m.intervals && C.notes.length > 1) { var t = C.notes.length > 1 ? C.notes[1] - C.notes[0] : 0; rd.push(['Bottom to next note', t + (m.stepNames === 'us' ? ' half step' : ' semitone') + (t === 1 ? '' : 's') + (show ? ' (' + intervalName(t) + ')' : '')]); }
      if (m.roughness) { var rough = 0; for (var i = 0; i < C.notes.length; i++) for (var j = i + 1; j < C.notes.length; j++) { var d = (C.notes[j] - C.notes[i]) % 12; if (d === 1 || d === 11) rough += 2; else if (d === 2 || d === 10 || d === 6) rough += 1; } rd.push(['Roughness', rough === 0 ? 'smooth' : rough < 3 ? 'some rub' : 'rough', rough >= 3 ? 'ml-bad' : rough ? '' : 'ml-good']); }
      C.read.set(rd);
    },
    vars: function (lab) { var C = lab.cb, id = C.id || identify(C.notes, lab.music().key) || {}; return { chord: id.symbol || '', quality: id.quality || '', roman: id.roman || '', inv: id.inv || 0, notes: C.notes.map(function (x) { return midiName(x); }).join(','), n: C.notes.length, ops: C.opsUsed }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.notes && !m.builder && m.editable === false) errs.push('music needs notes, builder or editable keys'); }
  });

  /* ================================================================== M04 cadence lab, M05 progression sequencer */
  function progPlay(lab, list, m, o) {
    o = o || {};
    var key = parseKey(m.key || 'C'), style = m.style || 'block', ev = [], t = 0, prev = null, spans = [];
    var parts = [];
    list.forEach(function (tok, i) {
      var d = (tok && tok.d) || m.dur || 2, name = tok && (tok.name || tok);
      spans.push({ t: t, d: d, i: i });
      if (name && name !== '_') parts.push(String(name).replace(/\s+/g, '') + ':' + d); else parts.push('r:' + d);
      t += d;
    });
    var r = build({ chords: parts.join(' '), key: m.key || 'C', style: style, inst: m.inst, bass: m.bass === false ? false : (m.bassInst || true) }, {});
    ev = r.ev;
    if (m.melody) { var mel = build(m.melody, { key: m.key }); mel.ev.forEach(function (e) { e.part = 'melody'; if (!e.inst) e.inst = m.melodyInst || 'flute'; ev.push(e); }); t = Math.max(t, mel.len); }
    if (m.drums) { var dr = build({ drums: m.drums, step: m.drumStep || 0.5 }); var L = dr.len || 4; for (var k = 0; k * L < t - 1e-6; k++) dr.ev.forEach(function (e) { var c = {}; for (var q in e) c[q] = e[q]; c.t += k * L; c.part = 'drums'; ev.push(c); }); }
    if (m.swing) ev = swingEv(ev, m.swing);
    lab.player.o.partState = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.route = null; lab.player.o.onFire = null;
    lab.player.o.onBeat = function (b) { var cur = -1; spans.forEach(function (sp2) { if (b >= sp2.t && b < sp2.t + sp2.d) cur = sp2.i; }); if (o.onSlot) o.onSlot(cur); };
    lab.player.tempo = m.tempo || 80;
    lab.player.play(ev, { loop: o.loop ? [0, t] : null, len: t });
    lab.setPlaying(true);
    return { len: t, ev: ev };
  }
  function chordLabel(name, key, view) {
    if (!name) return '';
    var ch = chordOf(name, key);
    if (!ch) return name;
    if (view === 'symbols' && !/^[A-G]/.test(name)) return ch.name;
    if (view === 'numerals' && /^[A-G]/.test(name)) { var id = identify(ch.tones.map(function (x) { return spMidi(sp(x.l, x.a, 4)); }), key); return id && id.roman ? id.roman : name; }
    return name;
  }
  register('M04', {
    name: 'Cadence lab',
    init: function (lab) {
      var K = lab.cad = { tried: {} }, m = lab.music(), ws = lab.ws;
      K.phrase = h('div', { class: 'ml-prog', 'aria-label': 'The phrase' }); ws.appendChild(K.phrase);
      var cid = (m.choiceControl || 'ending');
      K.choiceId = cid;
      // the ending choice is a common control (lab.v[cid]) built from music.choices
      if (!lab.ctrlById(cid)) {
        var c = { id: cid, type: 'seg', label: m.choiceLabel || 'Ending', options: (m.choices || []).map(function (x) { return { v: x.v, l: x.l || x.v }; }), empty: true };
        lab.cfg.controls = (lab.cfg.controls || []).concat([c]); lab.v[cid] = null;
        var el = lab.buildControl(c); ws.appendChild(el);
      }
      ws.appendChild(row([playButton(lab, m.playLabel || 'Play phrase', function () { K.play(); }), btn('Loop', function () { K.play(true); }, 'ml-ghost')]));
      K.read = readout(); ws.appendChild(K.read);
      K.play = function (loop) {
        var mus = lab.music(), ch = (mus.choices || []).filter(function (x) { return x.v === lab.v[cid]; })[0];
        if (!ch) { lab.say('Choose an ending first.'); K.read.set([['Ending', 'choose one first', 'ml-bad']]); return; }
        var list = [].concat(tokens(mus.before), tokens(ch.chords), tokens(ch.after !== undefined ? ch.after : mus.after));
        var mm = merge(clone(mus), ch.mods || {});
        if (ch.melody) mm.melody = ch.melody;
        progPlay(lab, list, mm, { loop: loop, onSlot: function (i) { K.hl(i); } });
        K.tried[ch.v] = 1; lab.played(); lab.say('Playing: ' + (ch.l || ch.v)); lab.refresh();
      };
      function tokens(x) { if (!x) return []; if (Array.isArray(x)) return x; return String(x).trim().split(/\s+/).map(function (tk) { var mt = /^(.*?)(?::(\d*\.?\d+))?$/.exec(tk); return { name: mt[1], d: mt[2] ? parseFloat(mt[2]) : null }; }).filter(function (q) { return q.name && q.name !== '|'; }); }
      K.tokens = tokens;
      K.hl = function (i) { Array.prototype.forEach.call(K.phrase.children, function (c, j) { c.classList.toggle('ml-now', j === i); }); };
      lab.on('stop', function () { K.hl(-1); }); lab.on('end', function () { K.hl(-1); });
      lab.on('reset', function () { K.tried = {}; });
    },
    update: function (lab) {
      var K = lab.cad, m = lab.music(), key = m.key || 'C', ch = (m.choices || []).filter(function (x) { return x.v === lab.v[K.choiceId]; })[0];
      var before = K.tokens(m.before), slot = ch ? K.tokens(ch.chords) : K.tokens(m.blank || '? ?').map(function () { return { name: '?' }; }), after = K.tokens(ch && ch.after !== undefined ? ch.after : m.after);
      if (!ch) slot = []; for (var q = slot.length; q < (m.slots || 2) && !ch; q++) slot.push({ name: '?' });
      K.phrase.innerHTML = '';
      before.concat(slot.map(function (x) { x.slot = true; return x; })).concat(after).forEach(function (t) { K.phrase.appendChild(h('span', { class: 'ml-pchord' + (t.slot ? ' ml-pslot' : ''), text: t.name === '?' ? '?' : chordLabel(t.name, key, m.labels) })); });
      var rd = [], heard = ch && K.tried[ch.v];
      if (ch && m.showBass !== false) { var bs = slot.map(function (t) { var c2 = chordOf(t.name, key); return c2 ? spName(c2.bass) : '?'; }); rd.push(['Bass', bs.join(' → ')]); }
      if (ch && heard && ch.name && (m.reveal || 'heard') !== 'never') rd.push([m.nameLabel || 'Cadence', ch.name, ch.cls]);
      else if (ch && ch.name) rd.push([m.nameLabel || 'Cadence', 'play it to see the name']);
      if (m.meter && ch && heard && ch.feel) rd.push(['Sounds', ch.feel]);
      rd.push(['Endings tried', Object.keys(K.tried).length + ' of ' + (m.choices || []).length]);
      K.read.set(rd);
    },
    vars: function (lab) { var K = lab.cad; return { triedEndings: Object.keys(K.tried).length, ending: lab.v[K.choiceId] }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.choices || m.choices.length < 2) errs.push('music.choices needs 2+ endings [{v, l, chords, name}]'); (m.choices || []).forEach(function (c) { if (!c.v || !c.chords) errs.push('each choice needs v and chords'); try { chordList(c.chords, parseKey(m.key || 'C'), 1); } catch (e) { errs.push('choice ' + c.v + ': ' + e.message); } }); if (m.before) try { chordList(m.before, parseKey(m.key || 'C'), 1); } catch (e) { errs.push('music.before: ' + e.message); } }
  });
  register('M05', {
    name: 'Progression sequencer',
    init: function (lab) {
      var S = lab.seq = { sel: null }, ws = lab.ws, m = lab.music();
      S.load = function (mm) { S.slots = (mm.slots || []).map(function (x) { return x || null; }); S.fixed = mm.fixedSlots || []; S.sig = JSON.stringify(mm.slots); };
      S.load(m);
      if (m.palette && m.palette.length) {
        S.pal = h('div', { class: 'ml-seg ml-palette', role: 'group', 'aria-label': 'Chord tiles' });
        ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.paletteLabel || 'Tiles: tap one, then tap a box' }), S.pal]));
      }
      S.box = h('div', { class: 'ml-slots', role: 'group', 'aria-label': 'Chord boxes' }); ws.appendChild(S.box);
      if (m.presets) { var pr = h('div', { class: 'ml-seg' }); m.presets.forEach(function (p) { pr.appendChild(chip(p.l, function () { if (p.mods) merge(lab.extra, p.mods); var ns = p.slots || (p.mods && p.mods.slots); if (ns) { S.slots = ns.map(function (x) { return x || null; }); S.sig = JSON.stringify(ns); } /* a preset may only change style or instruments (G-ST05-I1) */ lab.bump('presets'); lab.refresh(); S.live(); })); }); ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.presetLabel || 'Presets' }), pr])); }
      ws.appendChild(row([playButton(lab, 'Play', function () { S.play(false); }), btn('Loop', function () { S.play(true); }, 'ml-ghost'), btn('Clear', function () { S.slots = S.slots.map(function (x, i) { return S.fixed.indexOf(i) >= 0 ? x : null; }); lab.refresh(); }, 'ml-ghost')]));
      S.read = readout(); ws.appendChild(S.read);
      S.play = function (loop) {
        var mus = lab.music();
        var list = S.slots.map(function (x) { return { name: x || '_', d: mus.dur || 4 }; });
        progPlay(lab, list, mus, { loop: loop || mus.loop, onSlot: function (i) { Array.prototype.forEach.call(S.box.children, function (c, j) { c.classList.toggle('ml-now', j === i); }); } });
        lab.played({ prog: S.slots.join(' ') }); lab.say('Playing ' + S.slots.map(function (x) { return x || '–'; }).join(' '));
        S.playing = true;
      };
      S.live = function () { if (lab.player.playing) S.play(!!lab.player.loop); };
      lab.on('stop', function () { Array.prototype.forEach.call(S.box.children, function (c) { c.classList.remove('ml-now'); }); });
      lab.on('change', function () { var mm = lab.music(); if (JSON.stringify(mm.slots) !== S.sig) S.load(mm); S.live(); });
      lab.on('reset', function () { S.load(lab.music()); S.sel = null; });
    },
    update: function (lab) {
      var S = lab.seq, m = lab.music(), key = m.key || 'C', view = m.labels || 'both';
      if (S.pal) {
        S.pal.innerHTML = '';
        (m.palette || []).forEach(function (p) { var b = chip(chordLabel(p, key, view === 'numerals' ? 'numerals' : 'symbols') + (view === 'both' && m.numerals && m.numerals[p] ? ' (' + m.numerals[p] + ')' : ''), function () { S.sel = S.sel === p ? null : p; lab.refresh(); var nb = S.pal.querySelector('[data-p="' + p + '"]'); if (nb) nb.focus(); }, { 'aria-pressed': String(S.sel === p), 'data-p': p }); S.pal.appendChild(b); });
      }
      S.box.innerHTML = '';
      S.box.style.setProperty('--n', Math.min(S.slots.length, 4));
      var ans = m.answer, wrong = 0, fn = { T: 'ml-fT', PD: 'ml-fPD', D: 'ml-fD' };
      S.slots.forEach(function (x, i) {
        var fixed = S.fixed.indexOf(i) >= 0, ch = x ? chordOf(x, key) : null;
        var bad = ans && x && ans[i] && [].concat(ans[i]).indexOf(x) < 0 && m.flagWrong !== false && lab.counts.plays > 0;
        if (bad) wrong++;
        var lbl = x ? chordLabel(x, key, view === 'numerals' ? 'numerals' : 'symbols') : '';
        var b = h('button', { type: 'button', class: 'ml-slotb' + (fixed ? ' ml-fixed' : '') + (bad ? ' ml-bad' : '') + (m.functions && ch && ch.fn ? ' ' + fn[ch.fn] : ''), 'aria-label': 'Box ' + (i + 1) + ': ' + (x || 'empty') + (fixed ? ' (fixed)' : '') }, [h('span', { class: 'ml-sn', text: String(i + 1) }), h('span', { class: 'ml-sc', text: lbl || '·' }), m.numerals && x && m.numerals[x] && view === 'both' ? h('span', { class: 'ml-sr2', text: m.numerals[x] }) : null]);
        b.addEventListener('click', function () {
          if (fixed) { lab.say('Box ' + (i + 1) + ' is fixed.'); return; }
          if (S.sel) S.slots[i] = S.sel; else if (m.cycle !== false && m.palette) { var pi = m.palette.indexOf(x); S.slots[i] = pi + 1 < m.palette.length ? m.palette[pi + 1] : null; } else S.slots[i] = null;
          lab.bump('placed'); lab.refresh(); S.live(); var nb = S.box.children[i]; if (nb) nb.focus();
        });
        S.box.appendChild(b);
      });
      S.wrong = wrong;
      var rd = [];
      var filled = S.slots.filter(Boolean).length;
      rd.push(['Boxes filled', filled + ' of ' + S.slots.length]);
      if (ans && lab.counts.plays > 0) rd.push(['Boxes that clash', wrong ? wrong : 'none', wrong ? 'ml-bad' : 'ml-good']);
      if (m.commonTones && S.slots.length >= 2) { var ct = []; for (var i = 1; i < S.slots.length; i++) { var a = S.slots[i - 1] && chordOf(S.slots[i - 1], key), b2 = S.slots[i] && chordOf(S.slots[i], key); if (a && b2) { var pa = a.tones.map(spPc), shared = b2.tones.filter(function (t) { return pa.indexOf(spPc(t)) >= 0; }).map(function (t) { return spName(t); }); ct.push(shared.length ? shared.join(' ') : '–'); } } rd.push(['Shared notes', ct.join(' | ') || '–']); }
      S.read.set(rd);
    },
    vars: function (lab) { var S = lab.seq, m = lab.music(), v = { slots: S.slots.map(function (x) { return x || '-'; }).join(','), filled: S.slots.filter(Boolean).length, wrong: S.wrong || 0 }; S.slots.forEach(function (x, i) { v['s' + (i + 1)] = x || ''; }); v.complete = v.filled === S.slots.length; if (m.answer) v.right = S.slots.every(function (x, i) { return !m.answer[i] || [].concat(m.answer[i]).indexOf(x) >= 0; }); return v; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.slots || !m.slots.length) errs.push('music.slots is missing'); [].concat(m.slots || [], m.palette || []).forEach(function (x) { if (x && !chordOf(x, m.key || 'C')) errs.push('unknown chord "' + x + '"'); }); }
  });

  /* ================================================================== M06 harmonic series and timbre lab */
  // A partial model -> additive synthesis + a spectrum. Modes: additive, series, beats, bowed, prepared, shepard, compare.
  var SPECTRA = {
    sine: [1], flute: [1, 0.25, 0.1, 0.05, 0.02], clarinet: [1, 0.02, 0.5, 0.02, 0.3, 0.02, 0.15, 0.01, 0.08], oboe: [0.5, 1, 0.8, 0.55, 0.4, 0.3, 0.2, 0.12],
    trumpet: [0.8, 1, 0.9, 0.75, 0.6, 0.45, 0.35, 0.25, 0.18, 0.12], violin: [1, 0.6, 0.45, 0.35, 0.3, 0.22, 0.18, 0.14, 0.1, 0.08], horn: [1, 0.7, 0.4, 0.2, 0.1, 0.05],
    stoppedhorn: [0.4, 0.5, 0.6, 0.7, 0.75, 0.7, 0.6, 0.5, 0.45, 0.4, 0.35, 0.3], square: [1, 0, 0.33, 0, 0.2, 0, 0.14, 0, 0.11], sawtooth: [1, 0.5, 0.33, 0.25, 0.2, 0.17, 0.14, 0.12, 0.11, 0.1], voice: [1, 0.7, 0.5, 0.3, 0.45, 0.2, 0.1, 0.08]
  };
  function partialsFor(m) {
    var mode = m.mode || 'additive', P = [], i, n;
    if (mode === 'additive' || mode === 'compare') {
      var sp2 = m.harmonics || SPECTRA[m.spectrum || 'sawtooth'] || SPECTRA.sawtooth;
      n = m.count || sp2.length;
      for (i = 0; i < n; i++) if (sp2[i]) P.push({ r: i + 1, a: sp2[i] });
    } else if (mode === 'series') {
      n = m.harmonic || 4; P.push({ r: n, a: 1 }, { r: n * 2, a: 0.25 }, { r: n * 3, a: 0.1 });
    } else if (mode === 'bowed') {
      var pos = clamp((m.bow === undefined ? 50 : m.bow) / 100, 0, 1), beta = 0.25 - 0.21 * pos, press = m.pressure || 'normal';
      for (i = 1; i <= 16; i++) { var a = Math.abs(Math.sin(Math.PI * i * beta)) / (i * (1.6 - pos)); P.push({ r: i, a: a * (press === 'light' ? Math.pow(0.7, i) * 1.6 : 1) }); }
    } else if (mode === 'prepared') {
      var obj = m.object || 'none';
      for (i = 1; i <= 10; i++) {
        var r = i, a2 = 1 / i;
        if (obj === 'bolt') r = i * (1 + 0.012 * i * i) + (i % 3 === 0 ? 0.37 : 0);
        if (obj === 'rubber') a2 = i > 2 ? 0.02 : 1 / i;
        P.push({ r: r, a: a2 });
      }
      if (obj === 'bolt') P.push({ r: 2.76, a: 0.4 }, { r: 5.4, a: 0.25 });
    } else if (mode === 'shepard') {
      n = m.partials || 8;
      for (i = 0; i < n; i++) P.push({ r: Math.pow(2, i), a: 1, oct: i });
    } else if (mode === 'beats') { P.push({ r: 1, a: 1 }); }
    var mx = Math.max.apply(null, P.map(function (p) { return p.a; }).concat([0.0001]));
    P.forEach(function (p) { p.a /= mx; });
    return P;
  }
  function additiveFn(f0, P, opts) {
    opts = opts || {};
    return function (ac, dest, when, dur) {
      var env = ac.createGain(), total = 0, srcs = [];
      P.forEach(function (p) { total += p.a; });
      var g0 = 0.35 / Math.max(1, Math.sqrt(total) * 1.4);
      env.gain.setValueAtTime(0, when); env.gain.linearRampToValueAtTime(g0, when + (opts.attack || 0.04));
      if (opts.decay) env.gain.setTargetAtTime(0, when + 0.05, opts.decay); else env.gain.setTargetAtTime(0, when + dur, 0.08);
      env.connect(dest);
      P.forEach(function (p) {
        var f = f0 * p.r; if (f > 12000) return;
        var o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        var g = ac.createGain(); g.gain.value = p.a;
        if (opts.glide && p.oct !== undefined) { // Shepard: every partial rises an octave over the cycle, faded by a bell curve
          var n = opts.n, steps = 24, T = opts.glide;
          for (var k = 0; k <= steps; k++) {
            var tt = when + T * k / steps, pos = ((p.oct + k / steps) % n) / n, fr = opts.base * Math.pow(2, (p.oct + k / steps) % n), amp = opts.curve ? Math.pow(Math.sin(Math.PI * pos), 2) : 1;
            o.frequency.setValueAtTime(fr, tt); g.gain.setValueAtTime(amp, tt);
          }
        }
        o.connect(g); g.connect(env); o.start(when); o.stop(when + dur + (opts.decay ? opts.decay * 6 : 0.6)); srcs.push(o);
      });
      if (opts.noise) { var nz = ac.createBufferSource(); nz.buffer = noiseBuf(ac); nz.loop = true; var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f0 * 4; bp.Q.value = 0.8; var ng = ac.createGain(); ng.gain.value = opts.noise; nz.connect(bp); bp.connect(ng); ng.connect(env); nz.start(when); nz.stop(when + dur + 0.5); srcs.push(nz); }
      if (A.collect) A.collect.push.apply(A.collect, srcs);
    };
  }
  register('M06', {
    name: 'Harmonic series and timbre lab',
    init: function (lab) {
      var H = lab.hs = { played: {} }, ws = lab.ws, m = lab.music();
      H.spec = h('div', { class: 'ml-spec' }); ws.appendChild(H.spec);
      H.stv = h('div', { class: 'ml-cstave' }); if (m.mode === 'series') ws.appendChild(H.stv);
      var r = row([playButton(lab, m.playLabel || (m.mode === 'shepard' ? 'Play one cycle' : 'Play'), function () { H.play(); })]);
      if (m.mode === 'beats') r.appendChild(btn('Play the reference alone', function () { lab.playSpec({ notes: (m.note || 'A4') + ':3', inst: 'sine' }, { tempo: 60, label: 'reference' }); }, 'ml-ghost'));
      (m.scales || []).forEach(function (sc) { r.appendChild(btn(sc.l, function () { H.playScale(sc); }, 'ml-ghost')); });
      (m.sounds || []).forEach(function (sd) { r.appendChild(btn(sd.l, function () { lab.playSpec(sd.play, { label: sd.l, heard: { sound: sd.l } }); lab.bump('sounds'); }, 'ml-ghost')); });
      ws.appendChild(r);
      H.read = readout(); ws.appendChild(H.read);
      H.f0 = function (mm) { return hz(midiOf(mm.note || (mm.mode === 'series' ? 'D2' : 'A3'))); };
      H.play = function () {
        var mm = lab.music(), P = partialsFor(mm), f0 = H.f0(mm), dur = mm.dur || (mm.mode === 'shepard' ? (mm.glide || 20) : 2.5), ev = [];
        var obj = mm.object || 'none';
        if (mm.mode === 'beats') { var det = mm.detune || 0; ev.push({ t: 0, d: 4, fn: additiveFn(f0, [{ r: 1, a: 1 }]) }, { t: 0, d: 4, fn: additiveFn(f0 * Math.pow(2, det / 1200), [{ r: 1, a: 1 }]) }); dur = 4; }
        else if (mm.mode === 'shepard') ev.push({ t: 0, d: dur, fn: additiveFn(hz(midiOf(mm.base || 'C2')), P, { glide: dur, n: P.length, base: hz(midiOf(mm.base || 'C2')), curve: mm.curve !== false }) });
        else if (mm.layers) mm.layers.forEach(function (L) { var sp2 = SPECTRA[L.spectrum] || L.harmonics || [1]; ev.push({ t: 0, d: dur, fn: additiveFn(hz(midiOf(L.note || mm.note || 'A3')), sp2.map(function (a, i) { return { r: i + 1, a: a * (L.vol || 1) }; }).filter(function (p) { return p.a; }), { attack: L.attack, decay: L.decay }) }); });
        else ev.push({ t: 0, d: dur, fn: additiveFn(f0, P, { decay: mm.mode === 'prepared' ? (obj === 'rubber' ? 0.12 : obj === 'bolt' ? 1.2 : 0.8) : mm.decay, noise: mm.pressure === 'heavy' ? 0.25 : (obj === 'plastic' ? 0.18 : 0), attack: mm.attack }) });
        lab.player.o.partState = null; lab.player.o.onBeat = null; lab.player.o.warp = null; lab.player.o.onFire = null;
        lab.player.tempo = 60; lab.player.play(ev, { len: dur, loop: mm.loop ? [0, dur] : null });
        lab.setPlaying(true); lab.played(); lab.say('Playing');
      };
      H.playScale = function (sc) { // play target notes, sounding only those in the harmonic series (within 50 cents)
        var mm = lab.music(), f0 = H.f0(mm), ev = [], t = 0, missing = [];
        sc.notes.forEach(function (n) {
          var f = hz(midiOf(n)), k = Math.round(f / f0), cents = 1200 * Math.log(f / (k * f0)) / Math.LN2;
          if (k >= 1 && Math.abs(cents) < 50) ev.push({ t: t, d: 0.9, m: hzToMidi(k * f0), inst: mm.inst || 'trumpet', v: 0.7 }); else { ev.push({ t: t, d: 0.1, m: 'click', v: 0.4 }); missing.push(n); }
          t += 1;
        });
        lab.player.o.partState = null; lab.player.o.onBeat = null; lab.player.o.onFire = null; lab.player.o.noteOpts = { cents: 0 };
        lab.player.tempo = mm.tempo || 100;
        // play exact harmonic frequencies, not tempered ones
        ev.forEach(function (e) { if (typeof e.m === 'number') { var mi = Math.round(e.m), c = (e.m - mi) * 100; e.m = mi; e.o = { cents: c }; } });
        lab.player.play(ev, { len: t }); lab.setPlaying(true);
        H.missing = missing; lab.played({ scale: sc.l }); lab.say(sc.l + (missing.length ? ': missing ' + missing.join(', ') : ''));
        lab.refresh();
      };
      lab.on('change', function () { if (lab.player.playing && lab.music().live !== false) H.play(); });
    },
    update: function (lab) {
      var H = lab.hs, m = lab.music(), P = partialsFor(m), f0 = H.f0(m);
      // spectrum bars
      var W = 320, Hh = 110, maxR = m.mode === 'shepard' ? P.length : Math.max(10, Math.ceil(Math.max.apply(null, P.map(function (p) { return p.r; }).concat([1]))));
      var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + (Hh + 18), class: 'ml-specsvg', role: 'img', 'aria-label': 'Spectrum: ' + P.length + ' partials' });
      svg.appendChild(s('line', { x1: 10, x2: W - 6, y1: Hh, y2: Hh, class: 'ml-axis' }));
      var layersP = m.layers ? m.layers.map(function (L, li) { var sp2 = SPECTRA[L.spectrum] || L.harmonics || [1]; return sp2.map(function (a, i) { return { r: i + 1, a: a * (L.vol || 1), li: li }; }); }) : [P];
      layersP.forEach(function (PP, li) {
        PP.forEach(function (p) {
          if (!p.a) return;
          var x = m.mode === 'shepard' ? 14 + (W - 30) * (p.r ? Math.log(p.r) / Math.log(Math.pow(2, P.length)) : 0) : 14 + (W - 30) * (p.r - 0.5) / maxR, hh = (Hh - 8) * clamp(p.a, 0, 1);
          svg.appendChild(s('rect', { x: x + li * 4, y: Hh - hh, width: Math.max(3, (W - 30) / maxR * 0.5), height: hh, rx: 2, class: 'ml-sbar' + (li ? ' ml-sbar2' : '') }));
        });
      });
      for (var k = 1; k <= Math.min(maxR, 16); k++) if (m.mode !== 'shepard' && (k <= 10 || k % 2 === 0)) svg.appendChild(s('text', { x: 14 + (W - 30) * (k - 0.5) / maxR + 2, y: Hh + 13, class: 'ml-bn', text: String(k) }));
      H.spec.innerHTML = ''; H.spec.appendChild(svg);
      var rd = [];
      if (m.mode === 'series') {
        var n = m.harmonic || 4, f = f0 * n, mm2 = hzToMidi(f), near = Math.round(mm2), cents = Math.round((mm2 - near) * 100);
        rd.push(['Harmonic', n]); rd.push(['Frequency', Math.round(f) + ' Hz']); rd.push(['Nearest note', midiName(near) + (Math.abs(cents) >= 5 ? ' (' + (cents > 0 ? '+' : '−') + Math.abs(cents) + ' cents)' : ''), Math.abs(cents) > 15 ? 'ml-bad' : '']);
        H.stv.innerHTML = ''; H.stv.appendChild(stave({ clef: near < 57 ? 'bass' : 'treble', items: [{ notes: [near], dur: 'w', label: n + (Math.abs(cents) > 15 ? ' ✱' : '') }], width: 180, slots: 1 }));
        if (H.missing) rd.push(['Notes missing in the scale', H.missing.length ? H.missing.join(', ') : 'none']);
      } else if (m.mode === 'beats') { var d = m.detune || 0, bf = Math.abs(f0 * (Math.pow(2, d / 1200) - 1)); rd.push(['Detune', d + ' cents']); rd.push(['Beats per second', bf.toFixed(1)]); }
      else if (m.mode === 'shepard') { rd.push(['Partials', P.length]); rd.push(['One cycle', (m.glide || 20) + ' s']); rd.push(['Loudness curve', m.curve === false ? 'off' : 'on']); }
      else { rd.push(['Pitch (fundamental)', midiName(Math.round(hzToMidi(f0))) + ' · ' + Math.round(f0) + ' Hz']); rd.push(['Partials sounding', P.length]); if (m.mode === 'prepared') rd.push(['Partials in whole-number ratios', (m.object === 'bolt' ? 'no' : 'yes')]); }
      H.read.set(rd);
    },
    vars: function (lab) { var m = lab.music(); return { harmonic: m.harmonic || 0, partials: partialsFor(m).length, missing: lab.hs.missing ? lab.hs.missing.length : -1 }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (['additive', 'series', 'beats', 'bowed', 'prepared', 'shepard', 'compare'].indexOf(m.mode || 'additive') < 0) errs.push('music.mode must be additive, series, beats, bowed, prepared, shepard or compare'); }
  });

  /* ================================================================== M08 synth lab */
  var SYNTH_PRESETS = {
    pluck: { wave: 'sawtooth', attack: 0.005, decay: 0.2, sustain: 0, release: 0.1, cutoff: 2500 },
    pad: { wave: 'sawtooth', attack: 1.2, decay: 0.5, sustain: 0.85, release: 2.0, cutoff: 1800 },
    organ: { wave: 'square', attack: 0.005, decay: 0.05, sustain: 1, release: 0.02, cutoff: 6000 },
    bass: { wave: 'sawtooth', attack: 0.005, decay: 0.3, sustain: 0.4, release: 0.1, cutoff: 600, res: 8 },
    lead: { wave: 'square', attack: 0.01, decay: 0.2, sustain: 0.7, release: 0.2, cutoff: 4000, lfoRate: 5.5, lfoDepth: 15 }
  };
  register('M08', {
    name: 'Synth lab',
    init: function (lab) {
      var Y = lab.syn = {}, ws = lab.ws, m = lab.music();
      Y.env = h('div', { class: 'ml-envv' }); ws.appendChild(Y.env);
      if (m.spectrum !== false) { Y.cv = h('canvas', { class: 'ml-canvas', width: 600, height: 110, 'aria-label': 'Live spectrum (shown while sound plays)', role: 'img' }); ws.appendChild(Y.cv); }
      Y.level = meter('Level'); ws.appendChild(Y.level);
      var r = row([playButton(lab, m.playLabel || 'Play', function () { Y.play(); })]);
      if (m.presets) m.presets.forEach(function (p) { r.appendChild(chip(p.l || p, function () { var pr = typeof p === 'string' ? SYNTH_PRESETS[p] : merge(clone(SYNTH_PRESETS[p.base] || {}), p.set || {}); Object.keys(pr).forEach(function (k) { var c = (lab.cfg.controls || []).filter(function (cc) { return cc.bind === 'synth.' + k; })[0]; if (c) lab.v[c.id] = pr[k]; else (lab.extra.synth = lab.extra.synth || {})[k] = pr[k]; }); lab.bump('presets'); lab.bump('preset_' + (p.l || p)); lab.refresh(); if (lab.player.playing) Y.play(); })); });
      ws.appendChild(r);
      if (m.keyboard) Y.kb = new Keyboard(ws, { from: m.keyboard.from || 'C3', to: m.keyboard.to || 'C5', onPress: function (mm) { Y.note(mm); } });
      Y.read = readout(); ws.appendChild(Y.read);
      Y.opts = function () { var sy = lab.music().synth || {}; return { wave: sy.wave || 'sawtooth', duty: sy.duty, attack: sy.attack === undefined ? 0.01 : sy.attack, decay: sy.decay === undefined ? 0.2 : sy.decay, sustain: sy.sustain === undefined ? 0.7 : sy.sustain, release: sy.release === undefined ? 0.3 : sy.release, cutoff: sy.cutoff || 8000, res: sy.res === undefined ? 1 : sy.res, vibrato: sy.lfoTarget === 'filter' ? 0 : (sy.lfoDepth || 0) * (sy.lfoRate ? 1 : 0), vibRate: (sy.lfoRate || 5) / 5.5 }; };
      Y.fnFor = function () { // a voice function with ADSR (decay as a time, sustain as a level) and an optional filter LFO
        var o = Y.opts(), sy = lab.music().synth || {};
        return function (ac, dest, when, dur, midi, vel) {
          var f = hz(midi), osc, srcs = [];
          if (o.wave === 'noise') { osc = ac.createBufferSource(); osc.buffer = noiseBuf(ac); osc.loop = true; }
          else { osc = ac.createOscillator(); if (o.wave === 'pulse') osc.setPeriodicWave(periodic(ac, 'pulse' + (o.duty || 0.5), pulseHarm(o.duty || 0.5))); else osc.type = o.wave; osc.frequency.value = f; }
          srcs.push(osc);
          var flt = ac.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = o.cutoff; flt.Q.value = 0.5 + o.res * 0.2;
          var env = ac.createGain(), peak = (vel || 0.7) * (o.wave === 'sine' || o.wave === 'triangle' ? 0.5 : 0.24), a = Math.max(0.002, o.attack), d = Math.max(0.005, o.decay);
          env.gain.setValueAtTime(0, when); env.gain.linearRampToValueAtTime(peak, when + a); env.gain.setTargetAtTime(peak * o.sustain, when + a, d / 3);
          var off = when + Math.max(dur, 0.02); env.gain.cancelScheduledValues(off); env.gain.setTargetAtTime(0, off, Math.max(0.005, o.release / 4));
          if (off < when + a) { env.gain.setValueAtTime(peak * 0.5, off); }
          if (sy.lfoRate && sy.lfoDepth) { var l = ac.createOscillator(); l.frequency.value = sy.lfoRate; var lg = ac.createGain(); if (sy.lfoTarget === 'filter') { lg.gain.value = o.cutoff * 0.5 * sy.lfoDepth / 100; l.connect(lg); lg.connect(flt.frequency); } else if (osc.frequency) { lg.gain.value = f * (Math.pow(2, sy.lfoDepth / 1200) - 1); l.connect(lg); lg.connect(osc.frequency); } l.start(when); l.stop(off + o.release * 1.6 + 0.1); srcs.push(l); }
          osc.connect(flt); flt.connect(env); env.connect(dest); osc.start(when); osc.stop(off + o.release * 1.6 + 0.1);
          if (A.collect) A.collect.push.apply(A.collect, srcs);
        };
      };
      Y.play = function () {
        var mm = lab.music(), pat = mm.pattern || { notes: (mm.note || 'A3') + ':2' }, r2 = build(pat, { key: mm.key }), fn = Y.fnFor();
        var ev = r2.ev.map(function (e) { return { t: e.t, d: e.d, m: e.m, v: e.v, fn: (function (mi, v) { return function (ac, dest, when, dur) { fn(ac, dest, when, dur, mi, v); }; })(e.m, e.v) }; });
        lab.player.o.partState = null; lab.player.o.onBeat = function () { Y.draw(); }; lab.player.o.onFire = null; lab.player.o.warp = null;
        lab.player.tempo = mm.tempo || 100;
        var len = r2.len + (mm.loop ? 0 : (Y.opts().release + 0.3) * (mm.tempo || 100) / 60);
        lab.player.play(ev, { len: len, loop: mm.loop ? [0, r2.len] : null });
        lab.setPlaying(true); lab.played(); lab.say('Playing');
      };
      Y.note = function (mi) { var ac = ctx(); if (!ac) return; var fn = Y.fnFor(); if (!Y.bus || Y.bus.ac !== ac) { Y.bus = { g: ac.createGain(), ac: ac }; Y.bus.g.connect(A.out); } fn(ac, Y.bus.g, ac.currentTime + 0.01, 0.6, mi, 0.7); lab.counts.notes = (lab.counts.notes || 0) + 1; lab.played(); };
      Y.buf = null;
      Y.draw = function () {
        if (!A.analyser) return;
        var an = A.analyser;
        if (!Y.buf) Y.buf = new Uint8Array(an.frequencyBinCount);
        an.getByteFrequencyData(Y.buf);
        if (Y.cv) {
          var c = Y.cv.getContext('2d'), W = Y.cv.width, H2 = Y.cv.height; c.clearRect(0, 0, W, H2);
          c.fillStyle = getComputedStyle(lab.box).getPropertyValue('--ml-accent') || '#7c3aed';
          var n = 120, maxBin = Math.floor(an.frequencyBinCount * 8000 / (A.ctx.sampleRate / 2));
          for (var i = 0; i < n; i++) { var b = Math.floor(Math.pow(i / n, 2) * maxBin), v = Y.buf[b] / 255; c.fillRect(i * W / n, H2 * (1 - v), W / n - 1, H2 * v); }
        }
        var td = new Float32Array(an.fftSize); an.getFloatTimeDomainData(td); var rms = 0; for (var k = 0; k < td.length; k += 4) rms += td[k] * td[k]; rms = Math.sqrt(rms / (td.length / 4));
        Y.level.set(Math.min(1, rms * 4), rms > 0.002 ? Math.round(20 * Math.log(rms) / Math.LN10) + ' dB' : '—');
      };
    },
    update: function (lab) {
      var Y = lab.syn, o = Y.opts(), m = lab.music(), sy = m.synth || {};
      // envelope sketch (A, D, S held for 1 s, R)
      var W = 320, H2 = 80, tot = o.attack + o.decay + 1 + o.release, x = function (t) { return 10 + (W - 20) * t / tot; }, y = function (v) { return H2 - 6 - (H2 - 16) * v; };
      var d = 'M' + x(0) + ' ' + y(0) + ' L' + x(o.attack) + ' ' + y(1) + ' L' + x(o.attack + o.decay) + ' ' + y(o.sustain) + ' L' + x(o.attack + o.decay + 1) + ' ' + y(o.sustain) + ' L' + x(tot) + ' ' + y(0);
      var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H2, class: 'ml-envsvg', role: 'img', 'aria-label': 'Envelope: attack ' + o.attack + ' s, decay ' + o.decay + ' s, sustain ' + Math.round(o.sustain * 100) + '%, release ' + o.release + ' s' }, [s('path', { d: d, class: 'ml-envp' })]);
      ['A', 'D', 'S', 'R'].forEach(function (L, i) { var tx = [o.attack / 2, o.attack + o.decay / 2, o.attack + o.decay + 0.5, o.attack + o.decay + 1 + o.release / 2][i]; svg.appendChild(s('text', { x: x(tx), y: H2 - 1, 'text-anchor': 'middle', class: 'ml-bn', text: L })); });
      Y.env.innerHTML = ''; Y.env.appendChild(svg);
      var rd = [['Waveform', o.wave + (o.wave === 'pulse' ? ' ' + Math.round((o.duty || 0.5) * 1000) / 10 + '%' : '')], ['Filter cutoff', o.cutoff >= 1000 ? (o.cutoff / 1000).toFixed(1) + ' kHz' : Math.round(o.cutoff) + ' Hz'], ['Pitch', m.note ? m.note : 'as played']];
      if (sy.lfoRate) rd.push(['LFO', sy.lfoRate + ' Hz → ' + (sy.lfoTarget || 'pitch')]);
      Y.read.set(rd);
    },
    vars: function (lab) { var o = lab.syn.opts(); return { attack: o.attack, decay: o.decay, sustain: o.sustain, release: o.release, cutoff: o.cutoff, wave: o.wave }; },
    check: function (cfg, errs) { (cfg.controls || []).forEach(function (c) { if (c.bind && /^synth\./.test(c.bind) && ['wave', 'duty', 'attack', 'decay', 'sustain', 'release', 'cutoff', 'res', 'lfoRate', 'lfoDepth', 'lfoTarget'].indexOf(c.bind.slice(6)) < 0) errs.push('control ' + c.id + ': unknown synth param ' + c.bind); }); }
  });

  /* ================================================================== M07 live spectrogram / oscilloscope (mic, with a no-mic mode) */
  register('M07', {
    name: 'Live spectrogram / oscilloscope',
    init: function (lab) {
      var O = lab.osc = { running: false, trace: [], src: 'none', mic: false }, ws = lab.ws, m = lab.music();
      var views = m.views || ['trace', 'spectrum', 'wave', 'spectrogram'];
      O.view = m.view || views[0];
      var vs = h('div', { class: 'ml-seg', role: 'radiogroup', 'aria-label': 'View' });
      var VL = { trace: 'Pitch trace', spectrum: 'Spectrum', wave: 'Waveform', spectrogram: 'Spectrogram' };
      O.vbtns = views.map(function (v) { var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === O.view), text: VL[v] || v }); b.addEventListener('click', function () { O.view = v; O.vbtns.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); O.trace = []; O.clear(); lab.bump('views'); lab.refresh(); }); vs.appendChild(b); return b; });
      if (views.length > 1) ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: 'View' }), vs]));
      O.cv = h('canvas', { class: 'ml-canvas', width: 640, height: 220, role: 'img', 'aria-label': 'Live display' }); ws.appendChild(O.cv);
      O.live = h('p', { class: 'ml-note', 'aria-live': 'polite' }); ws.appendChild(O.live);
      O.micBtn = btn('Use my microphone', function () { O.toggleMic(); }, '');
      O.freeze = chip('Freeze', function () { O.frozen = !O.frozen; O.freeze.setAttribute('aria-pressed', String(O.frozen)); }, { 'aria-pressed': 'false' });
      ws.appendChild(row([O.micBtn, O.freeze]));
      ws.appendChild(h('p', { class: 'ml-help', text: 'The microphone is used only here, while this is on. Nothing is recorded or sent anywhere. No microphone? Use the example sounds below.' }));
      if (m.refs && m.refs.length) {
        var rr = h('div', { class: 'ml-row' });
        m.refs.forEach(function (rf) { rr.appendChild(playButton(lab, rf.l, function () { O.playRef(rf); })); });
        ws.appendChild(section(m.refsLabel || 'Example sounds (no microphone needed)', [rr]));
      }
      if (m.target) { O.tgtBtn = playButton(lab, m.target.playLabel || 'Play the melody', function () { O.playRef({ l: 'melody', play: O.targetSpec(), inst: m.target.inst || 'piano' }); }); ws.appendChild(row([O.tgtBtn, btn('Play starting note', function () { var sp2 = build(O.targetSpec()); if (sp2.ev[0]) shot(sp2.ev[0].m, 1.2, { inst: 'piano' }); lab.bump('startNote'); }, 'ml-ghost')])); }
      O.read = readout(); ws.appendChild(O.read);
      O.targetSpec = function () { var mm = lab.music(), t = mm.target; return { notes: t.notes, abc: t.abc, transpose: (mm.shift || 0), dur: t.dur }; };
      O.playRef = function (rf) {
        // the reference plays through the main analyser, so every view works without a mic
        O.src = rf.l; O.trace = []; O.clear();
        lab.playSpec(rf.play, { label: rf.l, inst: rf.inst, tempo: rf.tempo || lab.music().tempo, noteOpts: rf.vibrato !== undefined ? { vibrato: rf.vibrato } : null, heard: { ref: rf.l } });
        lab.bump('refs'); O.start();
      };
      O.toggleMic = function () {
        if (O.mic) { ML.mic.stop(); O.mic = false; O.micBtn.textContent = 'Use my microphone'; O.live.textContent = 'Microphone off.'; return; }
        stopAll();
        O.live.textContent = 'Asking for the microphone…';
        ML.mic.start().then(function (an) { O.mic = true; O.micAn = an; O.micBtn.textContent = 'Turn the microphone off'; O.live.textContent = 'Microphone on: sing or play.'; O.trace = []; O.clear(); lab.counts.mic = 1; lab.played({ ref: 'mic' }); O.start(); })
          .catch(function (e) { O.live.textContent = 'No microphone (' + (e && e.name === 'NotAllowedError' ? 'permission refused' : 'not available') + '). Use the example sounds instead.'; });
      };
      O.start = function () { if (O.running) return; O.running = true; var loop = function () { if (!O.running) return; O.frame(); O.raf = requestAnimationFrame(loop); }; O.raf = requestAnimationFrame(loop); };
      O.stop = function () { O.running = false; if (O.raf) cancelAnimationFrame(O.raf); };
      lab.on('stop', function () { if (!O.mic) setTimeout(function () { if (!lab.player.playing && !O.mic) O.stop(); }, 400); });
      lab.on('end', function () { if (!O.mic) setTimeout(function () { if (!O.mic) O.stop(); }, 600); });
      O.clear = function () { var c = O.cv.getContext('2d'); c.clearRect(0, 0, O.cv.width, O.cv.height); O.sgx = 0; };
      O.lo = midiOf(m.low || 'C2'); O.hi = midiOf(m.high || 'C6');
      O.frame = function () {
        if (O.frozen) return;
        var an = O.mic ? O.micAn : A.analyser; if (!an) return;
        var c = O.cv.getContext('2d'), W = O.cv.width, H2 = O.cv.height, css = getComputedStyle(lab.box), ink = css.getPropertyValue('--ml-ink') || '#2c2840', acc = css.getPropertyValue('--ml-accent') || '#7c3aed';
        var td = new Float32Array(an.fftSize); an.getFloatTimeDomainData(td);
        var pr = detectPitch(td, A.ctx.sampleRate), mm = pr.f > 0 && pr.clarity > 0.85 ? hzToMidi(pr.f) : null;
        O.lastMidi = mm; O.lastRms = pr.rms;
        if (O.view === 'wave') {
          c.clearRect(0, 0, W, H2); c.strokeStyle = acc; c.lineWidth = 2; c.beginPath();
          var start = 0; for (var z = 1; z < td.length / 2; z++) if (td[z - 1] < 0 && td[z] >= 0) { start = z; break; }
          for (var i = 0; i < W; i++) { var v = td[start + i] || 0; i ? c.lineTo(i, H2 / 2 - v * H2 * 1.4) : c.moveTo(i, H2 / 2 - v * H2 * 1.4); }
          c.stroke();
        } else if (O.view === 'spectrum' || O.view === 'spectrogram') {
          var fd = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(fd);
          var maxBin = Math.floor(an.frequencyBinCount * 5000 / (A.ctx.sampleRate / 2));
          if (O.view === 'spectrum') { c.clearRect(0, 0, W, H2); c.fillStyle = acc; for (var b = 0; b < W; b += 3) { var bin = Math.floor(b / W * maxBin), vv = fd[bin] / 255; c.fillRect(b, H2 * (1 - vv), 2, H2 * vv); } }
          else { var x = O.sgx || 0; for (var yy = 0; yy < H2; yy += 2) { var bin2 = Math.floor((1 - yy / H2) * maxBin), a = fd[bin2] / 255; c.fillStyle = 'rgba(124,58,237,' + a.toFixed(2) + ')'; c.clearRect(x, yy, 2, 2); c.fillRect(x, yy, 2, 2); } O.sgx = (x + 2) % W; c.fillStyle = ink; c.fillRect(O.sgx, 0, 1, H2); }
        } else {
          // pitch trace on a note axis
          O.trace.push(mm); if (O.trace.length > W / 2) O.trace.shift();
          c.clearRect(0, 0, W, H2);
          var Y = function (q) { return H2 - 8 - (H2 - 16) * (q - O.lo) / (O.hi - O.lo); };
          c.fillStyle = css.getPropertyValue('--ml-soft') || '#6b6580'; c.font = '11px sans-serif';
          for (var nn = Math.ceil(O.lo / 12) * 12; nn <= O.hi; nn += 12) { c.fillRect(0, Y(nn), W, 1); c.fillText('C' + (nn / 12 - 1), 2, Y(nn) - 2); }
          var tg = lab.music().target;
          if (tg && lab.music().showTarget !== false) { var te = build(O.targetSpec()).ev, tl = te.length ? te[te.length - 1].t + te[te.length - 1].d : 1; c.strokeStyle = css.getPropertyValue('--ml-green') || '#34c777'; c.lineWidth = 6; c.globalAlpha = 0.35; te.forEach(function (e) { c.beginPath(); c.moveTo(W * e.t / tl, Y(e.m)); c.lineTo(W * (e.t + e.d) / tl, Y(e.m)); c.stroke(); }); c.globalAlpha = 1; }
          c.strokeStyle = acc; c.lineWidth = 2.5; c.beginPath(); var pen = false;
          O.trace.forEach(function (q, i2) { if (q === null) { pen = false; return; } var px = i2 * 2, py = Y(q); if (!pen) { c.moveTo(px, py); pen = true; } else c.lineTo(px, py); }); c.stroke();
        }
        if (mm !== null) { var near = Math.round(mm), ct = Math.round((mm - near) * 100); O.read.set([['Pitch', midiName(near) + ' ' + (ct >= 0 ? '+' : '−') + Math.abs(ct) + ' c'], ['Frequency', Math.round(pr.f) + ' Hz'], ['Source', O.mic ? 'microphone' : O.src]]); }
        // vibrato detection: wobble of the trace over the last ~0.6 s
        var last = O.trace.slice(-36).filter(function (q) { return q !== null; });
        if (last.length > 20) { var mean = last.reduce(function (a2, q) { return a2 + q; }, 0) / last.length, dev = Math.sqrt(last.reduce(function (a2, q) { return a2 + (q - mean) * (q - mean); }, 0) / last.length); O.wobble = dev; }
      };
    },
    update: function (lab) { var O = lab.osc; if (!O.running) O.read.set([['Source', O.mic ? 'microphone' : 'none yet: use the mic or an example'], ['View', O.view]]); },
    vars: function (lab) { var O = lab.osc; return { mic: O.mic, view: O.view, refs: lab.counts.refs || 0, wobble: O.wobble || 0 }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!(m.refs && m.refs.length) && !m.target) errs.push('M07 needs music.refs (example sounds) so the lab works without a microphone'); }
  });

  /* ================================================================== M09 production / effects lab */
  // Stems (music.parts) each run through: drive -> EQ (low/mid/high) -> low-pass -> compressor -> pan -> level, with sends
  // to a reverb and a delay. A bus chain (music.bus) treats the mix. Clip mode renders the mix offline for varispeed/reverse.
  register('M09', {
    name: 'Production / effects lab',
    init: function (lab) {
      var P = lab.prod = { nodes: {} }, ws = lab.ws, m = lab.music();
      P.strips = h('div', { class: 'ml-strips' }); ws.appendChild(P.strips);
      P.cv = h('canvas', { class: 'ml-canvas', width: 600, height: 90, role: 'img', 'aria-label': 'Waveform of the output' }); ws.appendChild(P.cv);
      P.level = meter('Output level'); ws.appendChild(P.level);
      var r = row([playButton(lab, m.playLabel || 'Play', function () { P.play(); })]);
      if (m.sweep) r.appendChild(btn(m.sweep.l || 'Sweep the filter', function () { P.sweep(); }, 'ml-ghost'));
      (m.buttons || []).forEach(function (b) { r.appendChild(btn(b.l, function () { merge(lab.extra, b.mods || {}); lab.bump('btn_' + (b.id || b.l)); lab.refresh(); P.apply(); if (b.restart) P.play(); }, 'ml-ghost')); });
      ws.appendChild(r);
      P.read = readout(); ws.appendChild(P.read);
      P.ps = {};
      P.chain = function (ac, out, cfgx) { // build one effect chain; returns {in, set(cfg)}
        var n = {}; n.in = ac.createGain();
        n.drive = ac.createWaveShaper(); n.low = ac.createBiquadFilter(); n.low.type = 'lowshelf'; n.low.frequency.value = 200;
        n.mid = ac.createBiquadFilter(); n.mid.type = 'peaking'; n.mid.frequency.value = 1000; n.mid.Q.value = 0.8;
        n.high = ac.createBiquadFilter(); n.high.type = 'highshelf'; n.high.frequency.value = 4000;
        n.lp = ac.createBiquadFilter(); n.lp.type = 'lowpass'; n.lp.frequency.value = 20000;
        n.comp = ac.createDynamicsCompressor(); n.comp.threshold.value = 0; n.comp.ratio.value = 1; n.comp.knee.value = 4;
        n.makeup = ac.createGain();
        n.pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
        n.level = ac.createGain();
        n.in.connect(n.drive); n.drive.connect(n.low); n.low.connect(n.mid); n.mid.connect(n.high); n.high.connect(n.lp); n.lp.connect(n.comp); n.comp.connect(n.makeup); n.makeup.connect(n.pan); n.pan.connect(n.level); n.level.connect(out);
        n.revSend = ac.createGain(); n.revSend.gain.value = 0; n.makeup.connect(n.revSend); n.revSend.connect(P.rev);
        n.dlySend = ac.createGain(); n.dlySend.gain.value = 0; n.makeup.connect(n.dlySend); n.dlySend.connect(P.dly);
        n.set = function (c) {
          var now = ac.currentTime, T = function (param, v) { param.setTargetAtTime(v, now, 0.03); };
          c = c || {};
          n.drive.curve = c.drive ? distCurve(c.drive / 100) : null;
          T(n.low.gain, c.low || 0); T(n.mid.gain, c.mid || 0); T(n.high.gain, c.high || 0);
          T(n.lp.frequency, c.cutoff || 20000); n.lp.Q.value = 0.7 + (c.res || 0) / 8;
          T(n.comp.threshold, c.threshold === undefined ? (c.ratio > 1 ? -24 : 0) : c.threshold); T(n.comp.ratio, c.ratio || 1); if (c.cattack) n.comp.attack.value = c.cattack / 1000; if (c.crelease) n.comp.release.value = c.crelease / 1000;
          T(n.makeup.gain, Math.pow(10, (c.makeup || c.gain || 0) / 20));
          if (n.pan.pan) T(n.pan.pan, clamp((c.pan || 0) / 100, -1, 1));
          T(n.level.gain, c.mute ? 0 : Math.pow(10, (c.level || 0) / 20));
          T(n.revSend.gain, (c.reverb || 0) / 100); T(n.dlySend.gain, (c.delay || 0) / 100);
        };
        n.set(cfgx);
        return n;
      };
      P.build = function () {
        var ac = A.ctx, mm = lab.music();
        P.out = bus(A.out);
        // shared reverb (size) and delay (time, feedback) on the bus
        P.rev = ac.createConvolver(); P.rev.buffer = impulse(ac, 0.4 + ((mm.bus && mm.bus.size) || 50) / 100 * 4, 3); var rg = ac.createGain(); rg.gain.value = 0.7; P.rev.connect(rg);
        P.dlyIn = ac.createGain(); P.dly = P.dlyIn; var dl = ac.createDelay(2); dl.delayTime.value = ((mm.bus && mm.bus.time) || 375) / 1000; var fb = ac.createGain(); fb.gain.value = ((mm.bus && mm.bus.feedback) || 0) / 100;
        P.dlyIn.connect(dl); dl.connect(fb); fb.connect(dl); P.dlyNode = dl; P.fb = fb;
        P.busChain = P.chain(ac, P.out, mm.bus || {});
        rg.connect(P.busChain.in); dl.connect(P.busChain.in);
        P.nodes = {};
        (mm.parts || []).forEach(function (p) { P.nodes[p.id] = P.chain(ac, P.busChain.in, p.fx || {}); });
        P.anal = ac.createAnalyser(); P.anal.fftSize = 2048; P.out.connect(P.anal);
      };
      P.apply = function () { // live parameter changes
        if (!P.busChain || !lab.player.playing) return;
        var mm = lab.music(), anySolo = (mm.parts || []).some(function (p) { return P.ps[p.id] && P.ps[p.id].solo; });
        (mm.parts || []).forEach(function (p) { var st = P.ps[p.id] || {}, fx = merge(clone(p.fx || {}), {}); var on = (st.on !== undefined ? st.on : p.on !== false) && (!anySolo || st.solo); fx.mute = !on; if (P.nodes[p.id]) P.nodes[p.id].set(fx); });
        P.busChain.set(mm.bus || {});
        if (P.dlyNode) { P.dlyNode.delayTime.setTargetAtTime(((mm.bus && mm.bus.time) || 375) / 1000, A.ctx.currentTime, 0.05); P.fb.gain.value = ((mm.bus && mm.bus.feedback) || 0) / 100; }
      };
      P.play = function () {
        var mm = lab.music(), ac = ctx();
        if (mm.clip) { P.playClip(); return; }
        var arr = arrange({ parts: (mm.parts || []).map(function (p) { var c = clone(p); c.on = true; return c; }), tempo: mm.tempo, key: mm.key, swing: mm.swing, len: mm.len });
        lab.player.stop(true);
        P.build();
        lab.player.o.dest = P.out; lab.player.o.route = function (part) { return P.nodes[part] ? P.nodes[part].in : null; };
        lab.player.o.partState = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.onFire = null;
        lab.player.o.onBeat = function () { P.draw(); };
        lab.player.tempo = mm.tempo || 100;
        lab.player.play(arr.ev, { loop: mm.loop === false ? null : [0, arr.len], len: arr.len });
        lab.player.o.dest = null;
        P.apply();
        P.sig = JSON.stringify((mm.parts || []).map(function (q) { return q.play; }));
        lab.setPlaying(true); lab.played(); lab.say('Playing the mix');
      };
      P.playClip = function () { // render offline, then varispeed / reverse the buffer
        var mm = lab.music(), clip = mm.clip, ac = ctx();
        var tempo = mm.tempo || 90, r2 = build(clip.play, {}), secs = r2.len * 60 / tempo + 1;
        lab.say('Preparing the clip…');
        renderOffline(clip.play, secs, { tempo: tempo, sampleRate: 44100 }).then(function (buf) {
          var b = buf;
          if (mm.reverse) { b = ac.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate); for (var ch = 0; ch < buf.numberOfChannels; ch++) { var src = buf.getChannelData(ch), dst = b.getChannelData(ch); for (var i = 0; i < src.length; i++) dst[i] = src[src.length - 1 - i]; } }
          lab.player.stop(true); ML.exclusive(lab.player);
          P.build();
          var sn = ac.createBufferSource(); sn.buffer = b; sn.playbackRate.value = mm.speed || 1; sn.loop = !!mm.loopClip;
          sn.connect(P.busChain.in); sn.start(); P.clipSrc = sn; P.clipLen = b.duration / (mm.speed || 1);
          lab.player.playing = true; lab.player.out = P.out; lab.player.srcs = [sn];
          sn.onended = function () { if (P.clipSrc === sn) { lab.player.playing = false; lab.setPlaying(false); } };
          P.apply(); P.drawBuf(b);
          lab.setPlaying(true); lab.played(); lab.say('Clip: ' + (P.clipLen).toFixed(1) + ' s' + (mm.reverse ? ', reversed' : ''));
          var tick = function () { if (!lab.player.playing) return; P.draw(true); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        }).catch(function (e) { lab.say('Could not prepare the clip.'); warn(e.message); });
      };
      P.sweep = function () {
        if (!lab.player.playing) P.play();
        var c = (lab.cfg.controls || []).filter(function (x) { return /cutoff/.test(String(x.bind)); })[0]; if (!c) return;
        var t0 = performance.now(), dur = (lab.music().sweep.secs || 8) * 1000, from = c.min, to = c.max;
        lab.bump('sweeps');
        var step = function () { var k = Math.min(1, (performance.now() - t0) / dur); lab.set(c.id, Math.round(from * Math.pow(to / from, k)), false); P.apply(); if (k < 1 && lab.player.playing) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      };
      P.drawBuf = function (b) { var c = P.cv.getContext('2d'), W = P.cv.width, H2 = P.cv.height, d = b.getChannelData(0), st = Math.floor(d.length / W); c.clearRect(0, 0, W, H2); c.fillStyle = getComputedStyle(lab.box).getPropertyValue('--ml-accent') || '#7c3aed'; for (var x = 0; x < W; x++) { var mx = 0; for (var i = 0; i < st; i += 8) mx = Math.max(mx, Math.abs(d[x * st + i])); c.fillRect(x, H2 / 2 - mx * H2 / 2, 1, mx * H2 || 1); } };
      P.peakHist = [];
      P.draw = function (keepWave) {
        if (!P.anal) return;
        var td = new Float32Array(P.anal.fftSize); P.anal.getFloatTimeDomainData(td);
        var rms = 0, pk = 0; for (var i = 0; i < td.length; i++) { rms += td[i] * td[i]; pk = Math.max(pk, Math.abs(td[i])); } rms = Math.sqrt(rms / td.length);
        P.level.set(Math.min(1, rms * 3.5), rms > 0.001 ? Math.round(20 * Math.log(rms) / Math.LN10) + ' dB' : '—', pk > 0.98 ? 'bad' : '');
        if (rms > 0.003) { P.peakHist.push(rms); if (P.peakHist.length > 240) P.peakHist.shift(); }
        if (!keepWave) { var c = P.cv.getContext('2d'), W = P.cv.width, H2 = P.cv.height; c.clearRect(0, 0, W, H2); c.strokeStyle = getComputedStyle(lab.box).getPropertyValue('--ml-accent') || '#7c3aed'; c.beginPath(); for (var x = 0; x < W; x++) { var v = td[Math.floor(x * td.length / W)]; x ? c.lineTo(x, H2 / 2 - v * H2 / 2) : c.moveTo(x, H2 / 2 - v * H2 / 2); } c.stroke(); }
      };
      lab.on('change', function (c) { var mm = lab.music(), sig = JSON.stringify((mm.parts || []).map(function (q) { return q.play; })); if (lab.player.playing && !mm.clip && P.sig && sig !== P.sig) { P.play(); return; } if (mm.clip && c && c.c && /speed|reverse/.test(String(c.c.bind))) { if (lab.player.playing) P.playClip(); } else P.apply(); });
      lab.on('stop', function () { if (P.clipSrc) { try { P.clipSrc.stop(); } catch (e) { /* done */ } P.clipSrc = null; } P.peakHist = []; });
      lab.on('reset', function () { P.ps = {}; });
    },
    update: function (lab) {
      var P = lab.prod, m = lab.music();
      P.strips.innerHTML = '';
      if (m.stemButtons !== false) (m.parts || []).forEach(function (p) {
        var st = P.ps[p.id] = P.ps[p.id] || {}, on = st.on !== undefined ? st.on : p.on !== false;
        P.strips.appendChild(h('div', { class: 'ml-part', style: '--c:' + (p.color || '#7c3aed') }, [h('span', { class: 'ml-pdot' }), h('span', { class: 'ml-pname', text: p.name || p.id }),
          chip(on ? 'On' : 'Off', function () { st.on = !on; lab.bump('stems'); lab.bump('stem_' + p.id); lab.refresh(); P.apply(); }, { 'aria-pressed': String(on), 'aria-label': (p.name || p.id) + ' ' + (on ? 'on' : 'off') }),
          chip('Solo', function () { st.solo = !st.solo; lab.bump('solos'); lab.refresh(); P.apply(); }, { 'aria-pressed': String(!!st.solo), 'aria-label': 'Solo ' + (p.name || p.id) })]));
      });
      var dr = P.peakHist.length > 20 ? (function () { var s2 = P.peakHist.slice().sort(function (a, b) { return a - b; }), lo = s2[Math.floor(s2.length * 0.1)], hi = s2[Math.floor(s2.length * 0.95)]; return Math.round(20 * Math.log(hi / Math.max(lo, 1e-5)) / Math.LN10); })() : null;
      var rd = [];
      if (m.readouts) m.readouts.forEach(function (r) { if (!r.if || lab.ev(r.if)) rd.push([tpl(r.l, lab.vars(), lab.fns()), tpl(r.v, lab.vars(), lab.fns()), r.cls]); });
      else { if (m.pitch) rd.push(['Pitch', m.pitch]); if (dr !== null) rd.push(['Dynamic range (loud vs quiet)', dr + ' dB']); if (m.clip) rd.push(['Clip speed', '×' + (m.speed || 1) + (m.reverse ? ', reversed' : '')]); }
      P.read.set(rd);
      P.dr = dr;
    },
    vars: function (lab) { var P = lab.prod, v = { range: P.dr === null || P.dr === undefined ? -1 : P.dr }; Object.keys(P.ps).forEach(function (k) { v['on_' + k] = P.ps[k].on !== false; }); return v; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.clip && !(m.parts && m.parts.length)) errs.push('music needs parts (stems) or clip'); (cfg.controls || []).forEach(function (c) { if (c.bind && /fx\.|bus\./.test(c.bind)) { var k = String(c.bind).split('.').pop(); if (['drive', 'low', 'mid', 'high', 'cutoff', 'res', 'threshold', 'ratio', 'cattack', 'crelease', 'makeup', 'gain', 'pan', 'level', 'reverb', 'delay', 'mute', 'size', 'time', 'feedback'].indexOf(k) < 0) errs.push('control ' + c.id + ': unknown effect "' + k + '"'); } }); }
  });

  /* ================================================================== M10 rhythm grid */
  // A step sequencer: rows of steps (drums or pitched), accents, swing, presets, polyrhythm layers (every n), phase shift,
  // a tap pad scored against a row, a coincidence highlight and an optional tala wheel.
  function rowPattern(r, steps) {
    var p = [], i;
    if (r.every) { for (i = 0; i < steps; i++) p.push(((i - (r.offset || 0)) % r.every + r.every) % r.every === 0 ? 1 : 0); return p; }
    var s2 = String(r.pattern || '').replace(/[\s|]/g, '');
    for (i = 0; i < steps; i++) { var c = s2[i % Math.max(1, s2.length)] || '.'; p.push(c === 'X' || c === 'A' ? 2 : (c === '.' || c === '-' || c === '_' || c === '0') ? 0 : c === 'o' ? 3 : 1); }
    return p;
  }
  register('M10', {
    name: 'Rhythm grid',
    init: function (lab) {
      var G = lab.grid = {}, ui = lab.cfg.ui || {};
      G.shift = 0; G.taps = []; G.tapHits = 0; G.tapMiss = 0; G.preset = '';
      G.load = function (m) {
        G.steps = m.steps || 16; G.stepBeats = m.stepBeats || 0.25; G.barSteps = m.barSteps || G.steps; G.beatSteps = m.beatSteps || Math.max(1, Math.round(1 / G.stepBeats));
        G.rows = (m.rows || []).map(function (r) { return { id: r.id, name: r.name || r.id, inst: r.inst || r.id, pitch: r.pitch, notes: r.notes, editable: r.editable !== false && !r.every, accents: r.accents !== false, p: rowPattern(r, G.steps), on: r.on !== false, vol: r.vol, every: r.every, offset: r.offset || 0, dur: r.dur, color: r.color, fixed: r.fixed }; });
        G.sig = JSON.stringify((m.rows || []).map(function (r) { return [r.pattern, r.every, r.offset, r.on]; }));
      };
      G.load(lab.music());
      var ws = lab.ws;
      var tr = row([playButton(lab, ui.playLabel || 'Play loop', function () { G.play(); })], 'ml-transport');
      ws.appendChild(tr);
      if (lab.cfg.music && lab.cfg.music.shift) tr.appendChild(btn('Shift +1', function () { G.shift = (G.shift + 1) % G.steps; lab.counts.shifts = (lab.counts.shifts || 0) + 1; G.changed(); }, 'ml-ghost'));
      G.beatLight = h('span', { class: 'ml-beatlight', 'aria-hidden': 'true' }); tr.appendChild(G.beatLight);
      // presets
      var m0 = lab.music();
      if (m0.presets && m0.presets.length) {
        var pr = h('div', { class: 'ml-seg', role: 'group', 'aria-label': 'Presets' });
        G.presetBtns = m0.presets.map(function (p) { var b = chip(p.l, function () { G.applyPreset(p); }); pr.appendChild(b); return b; });
        ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: ui.presetLabel || 'Presets' }), pr]));
      }
      G.applyPreset = function (p) {
        G.preset = p.l; lab.counts.presets = (lab.counts.presets || 0) + 1; lab.bump('preset_' + String(p.l).replace(/\W+/g, '_'));
        if (p.rows) Object.keys(p.rows).forEach(function (id) { var r = G.rows.filter(function (x) { return x.id === id; })[0]; if (!r) return; var pv = p.rows[id]; if (pv === false || pv === true) r.on = pv; else { r.p = rowPattern({ pattern: pv }, G.steps); r.on = true; } });
        if (p.mods) { merge(lab.extra, p.mods); }
        (G.presetBtns || []).forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === p.l)); });
        (lab.handlers.presetHook || []).forEach(function (f) { f(p); });
        lab.refresh(); G.changed();
      };
      G.gridEl = h('div', { class: 'ml-grid', role: 'grid', 'aria-label': 'Rhythm grid' });
      ws.appendChild(h('div', { class: 'ml-gridwrap' }, [G.gridEl]));
      if (m0.wheel) { G.wheel = h('div', { class: 'ml-wheel' }); ws.appendChild(G.wheel); }
      if (m0.tap) {
        G.tapBtn = h('button', { type: 'button', class: 'ml-tap', text: m0.tap.label || 'Tap' });
        var tapH = function (e) { if (e) e.preventDefault(); G.tap(); };
        G.tapBtn.addEventListener('pointerdown', tapH);
        G.tapBtn.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') tapH(e); });
        G.tapRead = h('span', { class: 'ml-note', 'aria-live': 'polite' });
        ws.appendChild(row([G.tapBtn, G.tapRead], 'ml-taprow'));
      }
      G.read = readout(); ws.appendChild(G.read);
      G.cycleLen = function () { return G.steps * G.stepBeats; };
      G.events = function () {
        var m = lab.music(), ev = [], L = G.cycleLen();
        var mel = m.melody ? build(m.melody, { key: m.key }) : null, total = Math.max(L, mel ? mel.len : 0), reps = Math.max(1, Math.round(total / L));
        if (m.cycleBars && m.cycleBars * L > total) reps = m.cycleBars;
        if (!(L > 0) || reps > 4096) throw new Error('M10: the cycle (steps x stepBeats = ' + L + ' beats) is empty or far too short for the melody');
        for (var rp = 0; rp < reps; rp++) G.rows.forEach(function (r) {
          if (!r.on) return;
          var notes = r.notes ? parseNotes(r.notes).ev.map(function (e) { return e.m; }) : null, k = 0;
          for (var i = 0; i < G.steps; i++) {
            var src = r.id === (m.shift && m.shift.row) ? (i - G.shift + G.steps) % G.steps : i, val = r.p[src];
            if (!val) continue;
            var mm = isDrum(r.inst) ? r.inst : (notes ? notes[k++ % notes.length] : midiOf(r.pitch || 'C4'));
            ev.push({ t: rp * L + i * G.stepBeats, d: (r.dur || 1) * G.stepBeats * 0.95, m: mm, v: (val === 2 ? 0.98 : val === 3 ? 0.35 : 0.66) * (r.vol || 1), inst: isDrum(r.inst) ? null : r.inst, part: r.id, step: i });
          }
        });
        var clickStep = G.beatSteps * G.stepBeats, gC = guard('beat click', 100000);
        if (m.click && clickStep > 0) for (var b = 0; b < reps * L; b += clickStep) gC(), ev.push({ t: b, d: 0.05, m: Math.abs(b % (G.barSteps * G.stepBeats)) < 1e-6 ? 'clickhi' : 'click', v: 0.5, part: 'click' });
        if (mel) mel.ev.forEach(function (e) { var c = {}; for (var q in e) c[q] = e[q]; c.part = c.part || 'melody'; ev.push(c); });
        if (m.swing && m.swing !== 0.5) ev = swingEv(ev, m.swing, G.stepBeats * 2);
        return { ev: ev, len: reps * L };
      };
      G.play = function () {
        var m = lab.music(), e = G.events();
        lab.player.o.partState = null; lab.player.o.route = null; lab.player.o.warp = null; lab.player.o.noteOpts = null;
        lab.player.o.onBeat = function (b) { G.tick(b); };
        lab.player.o.onFire = null;
        lab.player.tempo = m.tempo || 100;
        lab.player.play(e.ev, { loop: [0, e.len], len: e.len, tempo: m.tempo || 100 });
        G.playStart = A.ctx.currentTime;
        lab.setPlaying(true);
        lab.played({ grid: G.key() });
        lab.say('Looping at ' + (m.tempo || 100) + ' bpm');
      };
      G.key = function () { return G.rows.map(function (r) { return r.on ? r.p.join('') : '-'; }).join('|') + '@' + G.shift; };
      G.changed = function () {
        lab.refresh();
        if (lab.player.playing) { var e = G.events(); lab.player.update(e.ev, e.len); lab.player.setLoop([0, e.len]); var m = lab.music(); if (m.tempo && m.tempo !== lab.player.tempo) lab.player.setTempo(m.tempo); lab.played({ grid: G.key() }); }
      };
      G.lastStep = -1;
      G.tick = function (b) {
        var L = G.cycleLen(), st = Math.floor(((b % L) + L) % L / G.stepBeats + 1e-6);
        if (st === G.lastStep) return; G.lastStep = st;
        G.gridEl.querySelectorAll('.ml-cell.ml-now').forEach(function (c) { c.classList.remove('ml-now'); });
        G.gridEl.querySelectorAll('[data-step="' + st + '"]').forEach(function (c) { c.classList.add('ml-now'); });
        if (st % G.beatSteps === 0) { G.beatLight.classList.remove('ml-flash'); void G.beatLight.offsetWidth; G.beatLight.classList.add('ml-flash'); }
        if (G.wheelDots) G.wheelDots.forEach(function (d, i) { d.classList.toggle('ml-now', i === st); });
      };
      G.tap = function () {
        var ac = ctx(); if (!ac) return;
        shot('clap', 0.2, { exclusive: false, keepPlayers: true, v: 0.6 });
        if (!lab.player.playing) { G.tapRead.textContent = 'Press Play first, then tap along.'; return; }
        var m = lab.music(), target = G.rows.filter(function (r) { return r.id === m.tap.row; })[0];
        var b = lab.player.position(), L = G.cycleLen(), pos = ((b % L) + L) % L;
        // undo swing for scoring: compare with the step grid as played
        var hits = []; if (target) for (var i = 0; i < G.steps; i++) if (target.p[i]) hits.push(i * G.stepBeats);
        if (!target && m.tap.beats) hits = m.tap.beats.map(function (x) { return (x - 1) * G.stepBeats; });
        var near = hits.reduce(function (best, x) { var d = Math.min(Math.abs(x - pos), L - Math.abs(x - pos)); return d < best ? d : best; }, 9);
        var ok = near <= (m.tap.tolerance || 0.14) * (lab.player.tempo / 100 + 0.4);
        if (ok) G.tapHits++; else G.tapMiss++;
        G.taps.push(pos);
        G.tapRead.textContent = (ok ? 'Hit! ' : 'Miss. ') + G.tapHits + ' hit' + (G.tapHits === 1 ? '' : 's') + ', ' + G.tapMiss + ' miss' + (G.tapMiss === 1 ? '' : 'es');
        G.tapBtn.classList.toggle('ml-good', ok); G.tapBtn.classList.toggle('ml-bad', !ok);
        lab.counts.taps = G.taps.length; lab.refresh();
      };
      lab.on('change', function () {
        var m = lab.music(), sig = JSON.stringify((m.rows || []).map(function (r) { return [r.pattern, r.every, r.offset, r.on]; }));
        if (sig !== G.sig || (m.steps || 16) !== G.steps || (m.stepBeats || 0.25) !== G.stepBeats) { G.load(m); }
        G.changed();
      });
      lab.on('stop', function () { G.gridEl.querySelectorAll('.ml-now').forEach(function (c) { c.classList.remove('ml-now'); }); G.lastStep = -1; });
      lab.on('reset', function () { G.load(lab.music()); G.shift = 0; G.taps = []; G.tapHits = G.tapMiss = 0; G.preset = ''; if (G.tapRead) G.tapRead.textContent = ''; (G.presetBtns || []).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); G.draw(); });
      G.draw = function () {
        var m = lab.music(), steps = G.steps, el = G.gridEl, labels = m.count || 'numbers';
        el.innerHTML = '';
        el.style.setProperty('--steps', steps);
        // header: counts
        var head = h('div', { class: 'ml-grow ml-ghead', role: 'row' }, [h('span', { class: 'ml-gname', role: 'rowheader' })]);
        for (var i = 0; i < steps; i++) {
          var lbl = '';
          if (Array.isArray(labels)) lbl = labels[i] || '';
          else if (labels === '1e+a') lbl = (i % G.beatSteps === 0 ? String(Math.floor((i % G.barSteps) / G.beatSteps) + 1) : ['', 'e', '+', 'a'][i % G.beatSteps * (4 / G.beatSteps)] || '');
          else if (labels === '1+') lbl = i % G.beatSteps === 0 ? String(Math.floor((i % G.barSteps) / G.beatSteps) + 1) : '+';
          else if (labels === 'numbers') lbl = String(i + 1);
          else if (labels === 'beats') lbl = i % G.beatSteps === 0 ? String(Math.floor((i % G.barSteps) / G.beatSteps) + 1) : '';
          head.appendChild(h('span', { class: 'ml-gh' + (i % G.beatSteps === 0 ? ' ml-gbeat' : '') + (i % G.barSteps === 0 && i ? ' ml-gbar' : ''), role: 'columnheader', text: lbl }));
        }
        el.appendChild(head);
        // groups: [] (or only zero / non-numbers) means "no group row"; a group <= 0 would never advance pos (that hung
        // A-SW33-I2, G-SW22-I1 and G-ST30-I1), so only whole numbers >= 1 count, and the loop is capped anyway.
        var gs = (Array.isArray(m.groups) ? m.groups : m.groups ? [m.groups] : []).map(function (g) { return Math.floor(Number(g)); }).filter(function (g) { return g >= 1; });
        if (gs.length) {
          var gr = h('div', { class: 'ml-grow ml-ggroups', 'aria-hidden': 'true' }, [h('span', { class: 'ml-gname' })]), pos = 0, guard = 0;
          while (pos < steps && guard++ < 4096) gs.forEach(function (g) { if (pos >= steps) return; var sp2 = h('span', { class: 'ml-ggrp', style: 'grid-column:span ' + Math.min(g, steps - pos), text: String(g) }); gr.appendChild(sp2); pos += g; });
          el.appendChild(gr);
        }
        var coin = G.coincide();
        G.rows.forEach(function (r) {
          var rw = h('div', { class: 'ml-grow' + (r.on ? '' : ' ml-groff'), role: 'row', 'data-row': r.id, style: r.color ? '--c:' + r.color : null });
          var nameBtn = h('button', { type: 'button', class: 'ml-gname', role: 'rowheader', 'aria-pressed': String(r.on), title: r.fixed ? r.name : 'Turn ' + r.name + ' on or off', text: r.name });
          if (!r.fixed) nameBtn.addEventListener('click', function () { r.on = !r.on; lab.counts.layers = (lab.counts.layers || 0) + 1; lab.bump('layer_' + r.id); G.changed(); });
          else nameBtn.disabled = true;
          rw.appendChild(nameBtn);
          for (var i2 = 0; i2 < steps; i2++) {
            (function (i3) {
              var src = r.id === (m.shift && m.shift.row) ? (i3 - G.shift + steps) % steps : i3, v = r.p[src];
              var cls = 'ml-cell' + (v === 2 ? ' ml-acc2' : v === 3 ? ' ml-ghost2' : v ? ' ml-hit1' : '') + (i3 % G.beatSteps === 0 ? ' ml-cbeat' : '') + (i3 % G.barSteps === 0 && i3 ? ' ml-cbar' : '') + (m.coincide && coin.indexOf(i3 + 1) >= 0 && v ? ' ml-coin' : '');
              var c = h('button', { type: 'button', class: cls, role: 'gridcell', 'data-step': i3, 'aria-pressed': String(!!v), 'aria-label': r.name + ', step ' + (i3 + 1) + (v === 2 ? ', accent' : v ? ', on' : ', off') });
              if (r.editable && !(m.shift && m.shift.row === r.id)) c.addEventListener('click', function () { var cur = r.p[i3]; r.p[i3] = cur === 0 ? 1 : (cur === 1 && r.accents && m.accents !== false ? 2 : 0); lab.counts.edits = (lab.counts.edits || 0) + 1; G.changed(); var nc = G.gridEl.querySelector('[data-row="' + r.id + '"] [data-step="' + i3 + '"]'); if (nc) nc.focus(); });
              else c.setAttribute('aria-disabled', 'true');
              rw.appendChild(c);
            })(i2);
          }
          el.appendChild(rw);
        });
        if (G.wheel) G.drawWheel(m);
        var rd = [];
        if (ui.readouts) ui.readouts.forEach(function (r2) { if (!r2.if || lab.ev(r2.if)) rd.push([tpl(r2.l, lab.vars(), lab.fns()), tpl(r2.v, lab.vars(), lab.fns()), r2.cls]); });
        else { if (m.coincide) rd.push(['Together on steps', coin.length ? coin.join(', ') : 'none']); if (m.shift) rd.push(['Shift', G.shift + (G.shift === 0 ? ' (in step)' : ''), G.shift === 0 ? 'ml-good' : '']); if (!(lab.cfg.controls || []).some(function (c) { return c.bind === 'tempo'; })) rd.push(['Tempo', (m.tempo || 100) + ' bpm']); if (m.swing && m.swing !== 0.5) rd.push(['Swing', Math.round(m.swing * 100) + ' : ' + Math.round(100 - m.swing * 100)]); }
        G.read.set(rd);
      };
      G.coincide = function () { var out = []; for (var i = 0; i < G.steps; i++) { var n = 0; G.rows.forEach(function (r) { if (!r.on) return; var m = lab.music(), src = r.id === (m.shift && m.shift.row) ? (i - G.shift + G.steps) % G.steps : i; if (r.p[src]) n++; }); if (n >= 2) out.push(i + 1); } return out; };
      G.drawWheel = function (m) {
        var W = m.wheel, n = G.steps, R = 92, cx = 110, cy = 110, svg = s('svg', { viewBox: '0 0 220 220', class: 'ml-wheelsvg', role: 'img', 'aria-label': (W.name || 'Cycle') + ' wheel' });
        svg.appendChild(s('circle', { cx: cx, cy: cy, r: R, class: 'ml-wring' }));
        G.wheelDots = [];
        for (var i = 0; i < n; i++) {
          var ang = -Math.PI / 2 + 2 * Math.PI * i / n, x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang), mk = W.marks && W.marks[i];
          var d = s('circle', { cx: x, cy: y, r: mk ? 10 : 6.5, class: 'ml-wdot' + (mk === 'X' ? ' ml-wsam' : mk === '0' ? ' ml-wkhali' : mk ? ' ml-wtali' : '') });
          svg.appendChild(d); G.wheelDots.push(d);
          if (mk && W.showMarks !== false) svg.appendChild(s('text', { x: x, y: y + 4, 'text-anchor': 'middle', class: 'ml-wmk', text: mk }));
          if (W.bols && W.showBols !== false) { var bx = cx + (R - 26) * Math.cos(ang), by = cy + (R - 26) * Math.sin(ang); svg.appendChild(s('text', { x: bx, y: by + 3, 'text-anchor': 'middle', class: 'ml-wbol', text: W.bols[i] || '' })); }
        }
        svg.appendChild(s('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', class: 'ml-wname', text: W.name || '' }));
        G.wheel.innerHTML = ''; G.wheel.appendChild(svg);
      };
      G.draw();
    },
    update: function (lab) { var G = lab.grid; if (G && G.gridEl && !lab._m10busy) { lab._m10busy = true; try { G.draw(); } finally { lab._m10busy = false; } } },
    vars: function (lab) {
      var G = lab.grid, v = { shift: G.shift, taps: G.taps.length, tapHits: G.tapHits, tapMiss: G.tapMiss, preset: G.preset, coincide: G.coincide().join(',') };
      v.tapAcc = G.taps.length ? Math.round(100 * G.tapHits / G.taps.length) : 0;
      G.rows.forEach(function (r) { var on = []; r.p.forEach(function (x, i) { if (x) on.push(i + 1); }); v[r.id] = on.join(','); v['acc_' + r.id] = r.p.map(function (x, i) { return x === 2 ? i + 1 : 0; }).filter(Boolean).join(','); v['on_' + r.id] = r.on; v['n_' + r.id] = on.length; });
      return v;
    },
    check: function (cfg, errs) {
      var m = cfg.music || {};
      if (!m.rows || !m.rows.length) errs.push('music.rows is missing');
      (m.rows || []).forEach(function (r) { if (!r.id) errs.push('each row needs an id'); if (!r.pattern && !r.every) errs.push('row ' + r.id + ' needs pattern or every'); if (!isDrum(r.inst || r.id) && !r.pitch && !r.notes) errs.push('row ' + r.id + ': inst "' + (r.inst || r.id) + '" is not a drum, so give pitch or notes'); });
      if (m.tap && m.tap.row && !(m.rows || []).some(function (r) { return r.id === m.tap.row; })) errs.push('music.tap.row names no row');
    }
  });

  /* ================================================================== M11 scale and mode explorer */
  // spell a scale for the stave: 7 notes = one letter per degree; whole-tone = sharps up from the tonic (C D E F♯ G♯ A♯);
  // other collections by degree (1 ♭2 2 ♭3 3 4 ♯4 5 ♭6 6 ♭7 7: blues C E♭ F F♯ G B♭). Returns null when a note would need a triple accidental.
  var DEG = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
  function spellScale(tonicSp, t, pcs) {
    if (!tonicSp) return null;
    var whole = pcs.length === 6 && pcs.every(function (x, i) { return x === 2 * i; }), chrom = pcs.length === 12;
    var ms = pcs.map(function (x) { return t + x; }).concat([t + 12]);
    function byLetters(stepOf) {          // one letter per note, counted up from the tonic's letter
      var out = [], cost = 0;
      for (var i = 0; i < ms.length; i++) {
        var step = i === pcs.length ? 7 : stepOf(i, pcs[i]), l = (tonicSp.l + step) % 7, oUp = Math.floor((tonicSp.l + step) / 7);
        var a = ms[i] - (12 * (tonicSp.o + oUp + 1) + LPC[l]);
        if (a > 2 || a < -2) return null;
        cost += Math.abs(a) + (Math.abs(a) === 2 ? 3 : 0);
        out.push(LETTERS[l] + (a > 0 ? new Array(a + 1).join('#') : new Array(-a + 1).join('b')) + (tonicSp.o + oUp));
      }
      return { out: out, cost: cost };
    }
    function byTable(names) {             // a fixed sharp or flat name for every pitch class
      var out = [], cost = 0;
      ms.forEach(function (x) { var p0 = parseSp(names[((x % 12) + 12) % 12].replace('♯', '#').replace('♭', 'b')); var o = Math.round((x - LPC[p0.l] - p0.a) / 12) - 1; cost += Math.abs(p0.a); out.push(LETTERS[p0.l] + (p0.a > 0 ? '#' : p0.a < 0 ? 'b' : '') + o); });
      return { out: out, cost: cost };
    }
    if (pcs.length === 7) { var d7 = byLetters(function (i) { return i; }); return d7 && d7.out; }
    var first = byLetters(function (i, rel) { return whole ? i : chrom ? [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][rel] : DEG[rel][0]; });
    var best = first;
    [byTable(SHARPS), byTable(FLATN)].forEach(function (c) { if (!best || c.cost < best.cost) best = c; });
    return best && best.out;
  }

  register('M11', {
    name: 'Scale and mode explorer',
    init: function (lab) {
      var X = lab.sc = { built: [], found: {}, plays: 0 }, ws = lab.ws, m = lab.music();
      X.kb = new Keyboard(ws, { from: (m.keyboard && m.keyboard.from) || 'C4', to: (m.keyboard && m.keyboard.to) || 'C6', labels: (m.keyboard && m.keyboard.labels) || 'c', onPress: function (mm) { X.press(mm); } });
      X.steps = h('div', { class: 'ml-steps', 'aria-label': 'Steps between the notes' }); ws.appendChild(X.steps);
      X.stv = h('div', { class: 'ml-cstave' }); if (m.stave !== false) ws.appendChild(X.stv);
      var r = row([playButton(lab, 'Play up and down', function () { X.play('updown'); })]);
      if (m.tune) r.appendChild(playButton(lab, m.tune.l || 'Play the tune', function () { X.play('tune'); }));
      if (m.random) r.appendChild(btn('Random melody', function () { X.play('random'); }, 'ml-ghost'));
      if (m.compare) r.appendChild(btn(m.compare.l || 'Compare', function () { X.play('compare'); }, 'ml-ghost'));
      if (m.build) r.appendChild(btn('Clear', function () { X.built = []; lab.refresh(); }, 'ml-ghost'));
      ws.appendChild(r);
      if (m.drone !== undefined) { X.droneOn = !!m.drone; X.droneChip = chip('Drone', function () { X.droneOn = !X.droneOn; X.droneChip.setAttribute('aria-pressed', String(X.droneOn)); lab.bump('drone'); if (lab.player.playing) X.play(X.lastMode || 'updown'); }, { 'aria-pressed': String(X.droneOn) }); r.appendChild(X.droneChip); }
      X.read = readout(); ws.appendChild(X.read);
      X.pcs = function () { // the current collection (semitones above the tonic, sorted)
        var mm = lab.music(), steps;
        if (mm.build) return X.built.map(function (x) { return x - X.tonic(); }).filter(function (x) { return x >= 0 && x < 12; }).sort(function (a, b) { return a - b; }).filter(function (x, i, a2) { return a2.indexOf(x) === i; });
        steps = (scaleSteps(mm.scale || 'major') || [0, 2, 4, 5, 7, 9, 11]).slice();
        if (mm.degrees) Object.keys(mm.degrees).forEach(function (d) { var i = parseInt(d, 10) - 1, val = mm.degrees[d]; if (val === false || val === null) steps[i] = null; else if (typeof val === 'number') steps[i] = (steps[i] || 0) + val; });
        if (mm.add) mm.add.forEach(function (x) { var pc = (spPc(parseSp(x)) - X.tonic() % 12 + 12) % 12; if (steps.indexOf(pc) < 0) steps.push(pc); });
        if (mm.remove) mm.remove.forEach(function (x) { var pc = (spPc(parseSp(x)) - X.tonic() % 12 + 12) % 12, i = steps.indexOf(pc); if (i >= 0) steps[i] = null; });
        return steps.filter(function (x) { return x !== null && x !== undefined; }).map(function (x) { return (x % 12 + 12) % 12; }).sort(function (a, b) { return a - b; }).filter(function (x, i, a2) { return a2.indexOf(x) === i; });
      };
      X.tonic = function () { var mm = lab.music(); return midiOf(mm.tonic || 'C4') + (mm.transpose || 0); };
      X.press = function (mm) {
        var mus = lab.music(), rel = ((mm - X.tonic()) % 12 + 12) % 12;
        if (mus.build) { var i = X.built.indexOf(mm); if (i >= 0) X.built.splice(i, 1); else X.built.push(mm); X.built.sort(function (a, b) { return a - b; }); shot(mm, 0.6, { inst: mus.timbre }); lab.bump('built'); lab.refresh(); return; }
        if (mus.onlyScale && X.pcs().indexOf(rel) < 0) { lab.say(midiName(mm) + ' is not in this scale'); return; }
        shot(mm, 0.7, { inst: mus.timbre, exclusive: !lab.player.playing, keepPlayers: true });
        lab.counts.keys = (lab.counts.keys || 0) + 1; lab.refresh();
      };
      X.play = function (mode) {
        var mus = lab.music(), t = X.tonic(), pcs = X.pcs(), ev = [], d = mus.noteDur || 0.5, k;
        X.lastMode = mode;
        var ms = pcs.map(function (x) { return t + x; }).concat([t + 12]);
        if (mode === 'updown') { ms = ms.concat(ms.slice(0, -1).reverse()); ms.forEach(function (x, i) { ev.push({ t: i * d, d: d * 0.95, m: x, v: 0.66 }); }); }
        else if (mode === 'tune' || mode === 'compare') {
          var tn = mode === 'compare' ? mus.compare : mus.tune;
          if (tn.degrees) { // scale degrees mapped onto the current collection
            var tt = 0; String(tn.degrees).trim().split(/\s+/).forEach(function (tok) {
              var mt = /^(-?\d+)([',]*)(?::(\d*\.?\d+))?$/.exec(tok); if (!mt) return; var dur = mt[3] ? parseFloat(mt[3]) : (tn.dur || 1), dg = parseInt(mt[1], 10) - 1, n = pcs.length, oc = Math.floor(dg / n), ix = ((dg % n) + n) % n;
              var x = t + pcs[ix] + 12 * oc; for (var q = 0; q < mt[2].length; q++) x += mt[2][q] === "'" ? 12 : -12; ev.push({ t: tt, d: dur * 0.95, m: x, v: 0.66 }); tt += dur;
            });
          } else { var rr = build(tn.play || tn, { key: mus.key }); ev = rr.ev; }
        } else if (mode === 'random') { var rnd = rng(Date.now() & 0xffff); for (k = 0; k < (mus.random.n || 8); k++) ev.push({ t: k * 0.5, d: 0.48, m: t + pcs[Math.floor(rnd() * pcs.length)] + (rnd() < 0.3 ? 12 : 0), v: 0.62 }); }
        var len = ev.reduce(function (a2, e) { return Math.max(a2, e.t + e.d); }, 0);
        if (X.droneOn) { var dn = (mus.droneNotes || ['C3', 'G3']).map(function (x) { return midiOf(x) + (mus.transpose || 0); }); dn.forEach(function (x) { ev.push({ t: 0, d: len + 0.5, m: x, v: 0.3, inst: mus.droneInst || 'strings', part: 'drone' }); }); }
        ev.forEach(function (e) { if (!e.inst) e.inst = mus.timbre || 'piano'; });
        lab.player.o.partState = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.onFire = function (e) { if (e.part !== 'drone' && typeof e.m === 'number') setTimeout(function () { X.kb.flash(e.m); }, Math.max(0, (e.t * 60 / lab.player.tempo) * 0)); };
        lab.player.o.onBeat = null;
        lab.player.tempo = mus.tempo || 90;
        lab.player.play(ev, { len: len + 0.5 });
        lab.setPlaying(true); lab.played({ mode: mode }); lab.say('Playing ' + (X.name || 'the scale'));
        var key = pcs.map(function (x) { return (x + t) % 12; }).sort(function (a, b) { return a - b; }).join(',');
        X.found[key] = 1; lab.refresh();
      };
      lab.on('reset', function () { X.built = []; X.found = {}; });
    },
    update: function (lab) {
      var X = lab.sc, m = lab.music(), t = X.tonic(), pcs = X.pcs(), show = m.reveal === 'always' || m.reveal === undefined || (m.reveal === 'after' && lab.st.predicted);
      var mp = {};
      for (var k = X.kb.from; k <= X.kb.to; k++) { var rel = ((k - t) % 12 + 12) % 12; if (pcs.indexOf(rel) >= 0) mp[k] = 'ml-in'; else if (m.onlyScale) mp[k] = 'ml-dim'; }
      (m.highlightNotes || []).forEach(function (x) { var pc = spPc(parseSp(x)); for (var q = X.kb.from; q <= X.kb.to; q++) if (q % 12 === pc) mp[q] = 'ml-alt'; });
      if (m.build) X.built.forEach(function (x) { mp[x] = true; });
      X.kb.set(mp);
      // step pattern T / S
      var pat = pcs.length > 1 ? stepPattern(pcs) : [], want = m.expect ? m.expect.split(/\s+/) : null;
      X.steps.innerHTML = '';
      pat.forEach(function (p, i) { var good = want ? want[i] === p : null; X.steps.appendChild(h('span', { class: 'ml-stp' + (p === 'S' && m.semitones !== false ? ' ml-semi' : '') + (good === true ? ' ml-good' : good === false ? ' ml-bad' : '') + (p.length > 1 && p !== 'T+S' ? ' ml-wide' : ''), text: m.stepNames === 'us' ? p.replace(/T/g, 'W').replace(/S/g, 'H') : p })); });
      var name = nameScale(pcs, 0); X.name = name;
      var keyName = m.key || null;
      if (m.stave !== false) { X.stv.innerHTML = ''; var ms = pcs.map(function (x) { return t + x; }).concat(pcs.length ? [t + 12] : []);
        var tsp = !m.key && !m.spell && pcs.length && pcs[0] === 0 ? (function () { var p0 = parseSp(m.tonic || 'C4'); if (!p0 || m.transpose) { p0 = parseSp(SHARPN[t % 12].replace('♯', '#').replace('♭', 'b')); } if (p0) p0.o = Math.round((t - LPC[p0.l] - p0.a) / 12) - 1; return p0; })() : null;
        var spelled = tsp ? spellScale(tsp, t, pcs) : null; X.stv.appendChild(stave({ clef: t < 55 ? 'bass' : 'treble', key: m.showKeySig ? (m.key || (spName(spellInKey(t % 12, 'C')) + (name && /minor|aeolian|dorian/.test(name) ? 'm' : ''))) : null, items: ms.map(function (x, i) { return { notes: [m.spell ? { m: x } : spelled ? { sp: spelled[i] } : x], dur: 'q' }; }), width: 340, aria: 'Stave: the scale' })); }
      var rd = [['Tonic', midiName(t, { noOct: true })], ['Notes', pcs.length]];
      if (show) rd.push([m.nameLabel || 'Name', name ? name : 'not a named scale']);
      else rd.push([m.nameLabel || 'Name', 'shown after your prediction']);
      if (m.counter) rd.push(['Different collections found', Object.keys(X.found).length]);
      if (want) rd.push(['Step pattern', pat.join(' ') === want.join(' ') ? 'matches' : 'not yet', pat.join(' ') === want.join(' ') ? 'ml-good' : 'ml-bad']);
      if (m.clash) { var semi = 0; pcs.forEach(function (x) { if (pcs.indexOf((x + 1) % 12) >= 0) semi++; }); rd.push([m.stepNames === 'us' ? 'Half-step pairs' : 'Semitone pairs', semi]); }
      X.read.set(rd);
    },
    vars: function (lab) { var X = lab.sc, pcs = X.pcs(); return { scale: X.name || '', notes: pcs.length, pattern: stepPattern(pcs).join(' '), found: Object.keys(X.found).length, built: X.built.length }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (m.scale && !scaleSteps(m.scale)) errs.push('unknown scale "' + m.scale + '" (see TEMPLATES.md for names)'); if (m.tonic && midiOf(m.tonic) === null) errs.push('bad tonic'); }
  });

  /* ================================================================== M12 circle of fifths and modulation */
  register('M12', {
    name: 'Circle of fifths and modulation',
    init: function (lab) {
      var Z = lab.cof = { moves: 0 }, ws = lab.ws, m = lab.music();
      Z.home = m.home || 'C'; Z.sel = m.start || m.to || null;
      Z.wheel = h('div', { class: 'ml-cof' }); ws.appendChild(Z.wheel);
      var r = row([playButton(lab, m.playLabel || 'Play', function () { Z.play(); })]); ws.appendChild(r);
      if (m.homeChoice) r.appendChild(btn('Set as home key', function () { if (Z.sel) { Z.home = Z.sel; lab.refresh(); } }, 'ml-ghost'));
      Z.read = readout(); ws.appendChild(Z.read);
      Z.pick = function (k) { Z.sel = k; Z.moves++; lab.bump('picks'); lab.bump('pick_' + k.replace(/[^A-Za-z]/g, '') + (/m$/.test(k) ? '' : '')); lab.refresh(); };
      Z.play = function () {
        var mus = lab.music(), to = Z.sel || mus.to, from = mus.from || Z.home, spec;
        if (!to) { lab.say('Choose a key on the circle first.'); return; }
        var sub = function (x) { return JSON.parse(JSON.stringify(x).replace(/\$to/g, to).replace(/\$from/g, from).replace(/\$home/g, Z.home)); };
        if (mus.play) spec = sub(mus.play);
        else spec = { seq: [{ chords: mus.fromChords || 'I IV V7 I', key: from, dur: mus.dur || 1, style: mus.style || 'block' }, { chords: mus.toChords || 'I IV V7 I', key: to, dur: mus.dur || 1, style: mus.style || 'block' }] };
        if (mus.tune) { var tn = sub(mus.tune); var shift = (spPc(parseKey(to).tonic) - spPc(parseKey(mus.tuneKey || Z.home).tonic) + 18) % 12 - 6; spec = { par: [spec, merge(clone(tn), { transpose: (tn.transpose || 0) + shift })] }; }
        lab.playSpec(spec, { tempo: mus.tempo || 96, label: parseKey(from).name + ' → ' + parseKey(to).name, heard: { to: to } });
      };
    },
    update: function (lab) {
      var Z = lab.cof, m = lab.music(), W = 300, cx = 150, cy = 150, R1 = 128, R2 = 88, show = m.reveal === 'always' || m.reveal === undefined || lab.st.predicted;
      var svg = s('svg', { viewBox: '0 0 300 300', class: 'ml-cofsvg', role: 'group', 'aria-label': 'Circle of fifths' });
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: R1 + 18, class: 'ml-cofring' }));
      svg.appendChild(s('circle', { cx: cx, cy: cy, r: R2 - 18, class: 'ml-cofring' }));
      var home = parseKey(Z.home), sel = Z.sel ? parseKey(Z.sel) : null, from = parseKey(m.from || Z.home);
      var hp = circlePos(home), shared = {};
      function addKey(name, i, minor) {
        var R = minor ? R2 : R1, ang = -Math.PI / 2 + i * Math.PI / 6, x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
        var kname = minor ? name + 'm' : name, k = parseKey(name.replace('♯', '#').replace('♭', 'b') + (minor ? ' minor' : ''));
        var isHome = circlePos(k) === hp && (k.mode === 'minor') === (home.mode === 'minor'), isSel = sel && circlePos(k) === circlePos(sel) && (k.mode === 'minor') === (sel.mode === 'minor');
        var allowed = !m.keys || m.keys.indexOf(kname) >= 0 || m.keys.indexOf(name.replace('♯', '#').replace('♭', 'b') + (minor ? 'm' : '')) >= 0;
        var g = s('g', { class: 'ml-cofk' + (isHome ? ' ml-home' : '') + (isSel ? ' ml-sel' : '') + (allowed ? '' : ' ml-dis') + (minor ? ' ml-min' : ''), role: 'button', tabindex: allowed ? '0' : '-1', 'aria-label': k.name + (isHome ? ' (home key)' : '') + (isSel ? ' (chosen)' : ''), 'aria-pressed': String(!!isSel) });
        g.appendChild(s('circle', { cx: x, cy: y, r: minor ? 16 : 19 }));
        g.appendChild(s('text', { x: x, y: y + 4.5, 'text-anchor': 'middle', text: minor ? name + 'm' : name }));
        if (allowed) { var go = function (e) { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); Z.pick(name.replace('♯', '#').replace('♭', 'b') + (minor ? 'm' : '')); var again = Z.wheel.querySelector('[aria-label^="' + k.name + '"]'); if (again) again.focus(); }; g.addEventListener('click', go); g.addEventListener('keydown', go); }
        svg.appendChild(g);
      }
      CIRCLE_MAJ.forEach(function (n, i) { addKey(n, i, false); });
      if (m.minors !== false) CIRCLE_MIN.forEach(function (n, i) { addKey(n, i, true); });
      // route arrow from -> selected
      if (sel) { var a1 = -Math.PI / 2 + circlePos(from) * Math.PI / 6, a2 = -Math.PI / 2 + circlePos(sel) * Math.PI / 6; svg.appendChild(s('path', { d: 'M' + (cx + 52 * Math.cos(a1)) + ' ' + (cy + 52 * Math.sin(a1)) + ' L' + (cx + 52 * Math.cos(a2)) + ' ' + (cy + 52 * Math.sin(a2)), class: 'ml-cofarrow' })); }
      svg.appendChild(s('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', class: 'ml-cofc', text: home.short }));
      Z.wheel.innerHTML = ''; Z.wheel.appendChild(svg);
      var rd = [['From', from.name]];
      if (sel) {
        var d = circleDist(from, sel), sh = sharedNotes(from, sel);
        rd.push(['To', sel.name]);
        if (show) { rd.push(['Steps round the circle', d]); rd.push(['Shared notes', sh + ' of 7']); var sig = keySig(sel); rd.push(['Key signature', sig === 0 ? 'none' : Math.abs(sig) + ' ' + (sig > 0 ? 'sharp' : 'flat') + (Math.abs(sig) > 1 ? 's' : '')]); if (m.showCommon) { var pa = keyScale(from).map(function (q) { return spPc(q); }); rd.push(['Common notes', keyScale(sel).filter(function (q) { return pa.indexOf(spPc(q)) >= 0; }).map(function (q) { return spName(q); }).join(' ')]); } if (m.relation) rd.push(['Relationship', relation(from, sel)]); }
      } else rd.push(['To', 'tap a key on the circle']);
      Z.read.set(rd);
      function relation(a, b) {
        var d2 = circleDist(a, b), sameT = spPc(a.tonic) === spPc(b.tonic), am = a.mode === 'minor', bm = b.mode === 'minor';
        if (sameT && am !== bm) return am ? 'tonic major' : 'tonic minor';
        if (circlePos(a) === circlePos(b) && am !== bm) return bm ? 'relative minor' : 'relative major';
        var up = (circlePos(b) - circlePos(a) + 12) % 12;
        if (up === 1 && am === bm) return 'dominant (one step clockwise)';
        if (up === 11 && am === bm) return 'subdominant (one step anticlockwise)';
        return d2 <= 1 ? 'closely related' : 'remote (' + d2 + ' steps)';
      }
    },
    vars: function (lab) { var Z = lab.cof, m = lab.music(), from = parseKey(m.from || Z.home), sel = Z.sel ? parseKey(Z.sel) : null; return { to: Z.sel || '', dist: sel ? circleDist(from, sel) : -1, shared: sel ? sharedNotes(from, sel) : 0, picks: Z.moves }; },
    check: function (cfg, errs) { var m = cfg.music || {}; ['home', 'from', 'to', 'start'].forEach(function (k) { if (m[k] && !parseKey(m[k])) errs.push('bad key in music.' + k); }); }
  });

  /* ================================================================== M14 form timeline */
  // Blocks on a timeline, each linked to audio: a hosted clip (start/end in seconds), a rendered spec, or bars of a
  // shared arrangement. Click to jump; label blocks from a palette; reveal keys; arrange blocks into slots; drop markers.
  register('M14', {
    name: 'Form timeline',
    init: function (lab) {
      var F = lab.form = { labels: {}, visited: {}, order: [], marks: [], sel: null, tile: null }, ws = lab.ws, m = lab.music();
      F.bar = h('div', { class: 'ml-tl', role: 'list', 'aria-label': 'Timeline' }); ws.appendChild(F.bar);
      if (m.palette) { F.pal = h('div', { class: 'ml-seg', role: 'group', 'aria-label': 'Labels' }); ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.paletteLabel || 'Labels: tap one, then tap a block' }), F.pal])); }
      if (m.slots) { F.slotBox = h('div', { class: 'ml-slots' }); ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.slotsLabel || 'Your order: tap a block, then a box' }), F.slotBox])); F.order = new Array(m.slots).fill(null); }
      var r = row([playButton(lab, m.playLabel || (m.slots ? 'Play your order' : 'Play from the start'), function () { F.playAll(); })]);
      if (m.marker) r.appendChild(btn(m.marker.l || 'Mark here', function () { F.mark(); }, 'ml-ghost'));
      if (m.palette && m.answer) r.appendChild(btn('Check labels', function () { F.checked = true; lab.bump('labelChecks'); lab.refresh(); }, 'ml-ghost'));
      ws.appendChild(r);
      F.pos = h('p', { class: 'ml-note', 'aria-live': 'off' }); ws.appendChild(F.pos);
      F.media = h('div', { class: 'ml-tlmedia' }); ws.appendChild(F.media);
      F.read = readout(); ws.appendChild(F.read);
      F.src = function () { var mm = lab.music(); return mm.audio || null; }; // "hosted:<file>" | null (render)
      F.blocks = function () { return lab.music().blocks || []; };
      F.total = function () { var bl = F.blocks(); return bl.length ? Math.max.apply(null, bl.map(function (b) { return b.end !== undefined ? b.end : (b.start || 0) + (b.len || 4); })) : 1; };
      F.playBlock = function (b, i) {
        var mm = lab.music();
        F.visited[b.id || i] = 1; F.cur = i; lab.bump('blocks'); lab.bump('block_' + (b.id || i));
        if (b.play) { lab.playSpec(b.play, { tempo: b.tempo || mm.tempo, label: b.l, heard: { block: b.id || i }, onBeat: null }); }
        else if (mm.parts || mm.abc) { // bars of a shared arrangement
          var arr = arrange(mm), bars = arr.meta.bars, from = bars[(b.bars ? b.bars[0] : 1) - 1] || 0, to = b.bars ? (bars[b.bars[1]] !== undefined ? bars[b.bars[1]] : arr.len) : arr.len;
          var ev = arr.ev.filter(function (e) { return e.t >= from - 1e-6 && e.t < to - 1e-6; }).map(function (e) { var c = {}; for (var q in e) c[q] = e[q]; c.t -= from; return c; });
          lab.player.o.partState = partState(arr); lab.player.o.onBeat = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.onFire = null;
          lab.player.tempo = mm.tempo || arr.meta.tempo || 96; lab.player.play(ev, { len: to - from }); lab.setPlaying(true); lab.played({ block: b.id || i });
        } else if (F.src()) F.clip(b.start || 0, b.end);
        else lab.say('No sound for this block yet.');
        lab.refresh();
      };
      F.playAll = function () {
        var mm = lab.music();
        if (mm.slots) { // play the student's order
          var seq = F.order.map(function (id) { var b = F.blocks().filter(function (x) { return x.id === id; })[0]; return b && b.play ? b.play : { rest: 1 }; });
          lab.playSpec({ seq: seq }, { tempo: mm.tempo, label: 'your order', heard: { order: F.order.join(',') } }); return;
        }
        if (mm.parts || mm.abc) { var arr = arrange(mm); lab.player.o.partState = partState(arr); lab.player.o.onBeat = function (b2) { F.at(b2 * 60 / lab.player.tempo); }; lab.player.o.onFire = null; lab.player.tempo = mm.tempo || 96; lab.player.play(arr.ev, { len: arr.len }); lab.setPlaying(true); lab.played(); return; }
        if (F.src()) F.clip(0);
        else { var bl = F.blocks(); lab.playSpec({ seq: bl.map(function (b) { return b.play || { rest: 1 }; }) }, { tempo: mm.tempo, label: 'whole timeline' }); }
      };
      F.clip = function (start, end) { // hosted audio via an <audio> element (the site's music-audio files)
        var mm = lab.music(), file = String(mm.audio).replace(/^hosted:/, ''), base = (window.MUSIC_AUDIO_BASE && window.MUSIC_AUDIO_BASE.hosted) || ML.hostedBase || 'music-audio/';
        stopAll();
        if (!F.el) { F.el = new Audio(); F.el.preload = 'none'; F.el.addEventListener('timeupdate', function () { F.at(F.el.currentTime); if (F.stopAt && F.el.currentTime >= F.stopAt) { F.el.pause(); } }); F.el.addEventListener('error', function () { F.pending(true); }); document.addEventListener('ml:lab-start', function () { if (F.el && !F.el.paused) F.el.pause(); }); document.addEventListener('ml:stopped', function () { if (F.el) F.el.pause(); }); }
        var src = base + file + (/\.\w+$/.test(file) ? '' : '.mp3');
        if (F.el.getAttribute('src') !== src) F.el.src = src;
        F.stopAt = end || null;
        var go = function () { try { F.el.currentTime = start; } catch (e) { /* not loaded */ } var p = F.el.play(); if (p && p.catch) p.catch(function () { F.pending(true); }); };
        if (F.el.readyState >= 1) go(); else { F.el.addEventListener('loadedmetadata', go, { once: true }); F.el.load(); }
        document.dispatchEvent(new CustomEvent('ml:clip-start', { detail: { source: 'lab-clip' } }));
        lab.played(); lab.setPlaying(true);
      };
      F.pending = function (on) { F.media.innerHTML = on ? '<p class="ml-note">' + md(lab.music().pendingText || 'The recording for this timeline is coming soon. You can still label the blocks and use the times shown.') + '</p>' : ''; F.isPending = on; };
      lab.on('stop', function () { if (F.el) F.el.pause(); });
      F.at = function (secs) {
        var bl = F.blocks(), cur = -1;
        bl.forEach(function (b, i) { var st = b.start || 0, en = b.end !== undefined ? b.end : st + (b.len || 4); if (secs >= st && secs < en) cur = i; });
        F.now = secs;
        F.pos.textContent = fmtTime(secs) + (cur >= 0 ? ' · ' + (bl[cur].l || '') : '');
        Array.prototype.forEach.call(F.bar.children, function (c, j) { c.classList.toggle('ml-now', j === cur); });
      };
      F.mark = function () { var t = F.now || 0; F.marks.push(t); lab.bump('marks'); lab.refresh(); };
      function fmtTime(x) { x = Math.max(0, x || 0); var mm2 = Math.floor(x / 60), ss = x - mm2 * 60; return mm2 + ':' + (ss < 10 ? '0' : '') + ss.toFixed(1); }
      F.fmt = fmtTime;
      lab.on('reset', function () { F.labels = {}; F.visited = {}; F.marks = []; F.checked = false; if (lab.music().slots) F.order = new Array(lab.music().slots).fill(null); F.tile = null; });
      if (m.audio && !m.blocks.some(function (b) { return b.play; })) { F.pending(!m.timed || !!m.timingsPending || !!lab.cfg.timingsPending); } // timingsPending: the lead's block times are still to come
    },
    update: function (lab) {
      var F = lab.form, m = lab.music(), bl = F.blocks(), total = F.total(), revealed = m.reveal === 'always' || (m.reveal !== 'never' && lab.st.predicted);
      F.bar.innerHTML = '';
      bl.forEach(function (b, i) {
        var st = b.start || 0, en = b.end !== undefined ? b.end : st + (b.len || 4), w = m.equal ? 100 / bl.length : 100 * (en - st) / total;
        var lab2 = F.labels[b.id || i], ok = F.checked && m.answer ? m.answer[b.id || i] === lab2 : null;
        var hidden = b.hidden && !revealed;
        var name = hidden ? '?' : (lab2 || (b.l && (!m.palette || revealed && m.showNames) ? b.l : (m.palette ? (i + 1) : b.l)));
        var el = h('button', { type: 'button', role: 'listitem', class: 'ml-tlb' + (F.visited[b.id || i] ? ' ml-vis' : '') + (ok === true ? ' ml-good' : ok === false ? ' ml-bad' : '') + (F.sel === i ? ' ml-selb' : ''), style: 'flex-basis:' + w + '%;--c:' + (b.color || PALETTE[i % PALETTE.length]), 'aria-label': 'Block ' + (i + 1) + ': ' + (hidden ? 'hidden' : (lab2 || b.l || '')) + (b.key && revealed ? ', key ' + b.key : '') + '. Play it' + (m.palette ? ' or label it' : '') });
        el.appendChild(h('span', { class: 'ml-tln', text: String(name) }));
        if (b.key && (revealed && (m.keys !== 'after-play' || F.visited[b.id || i]))) el.appendChild(h('span', { class: 'ml-tlk', text: b.key }));
        if (b.sub) el.appendChild(h('span', { class: 'ml-tlk', text: b.sub }));
        if (b.start !== undefined && m.showTimes) el.appendChild(h('span', { class: 'ml-tlk', text: F.fmt(b.start) }));
        el.addEventListener('click', function () {
          if (m.slots) { F.sel = F.sel === i ? null : i; F.playBlock(b, i); return; }
          if (F.tile) { F.labels[b.id || i] = F.tile; lab.bump('labelled'); F.checked = false; lab.refresh(); var nb = F.bar.children[i]; if (nb) nb.focus(); return; }
          F.playBlock(b, i);
        });
        F.bar.appendChild(el);
      });
      if (F.pal) { F.pal.innerHTML = ''; m.palette.forEach(function (p) { F.pal.appendChild(chip(p, function () { F.tile = F.tile === p ? null : p; lab.refresh(); var nb = F.pal.querySelector('[data-p="' + p + '"]'); if (nb) nb.focus(); }, { 'aria-pressed': String(F.tile === p), 'data-p': p })); }); }
      if (F.slotBox) {
        F.slotBox.innerHTML = '';
        F.order.forEach(function (id, j) { var b = bl.filter(function (x) { return x.id === id; })[0]; var sb = h('button', { type: 'button', class: 'ml-slotb', 'aria-label': 'Box ' + (j + 1) + ': ' + (b ? b.l : 'empty') }, [h('span', { class: 'ml-sn', text: String(j + 1) }), h('span', { class: 'ml-sc', text: b ? b.l : '·' })]); sb.addEventListener('click', function () { if (F.sel !== null && F.sel !== undefined) { F.order[j] = bl[F.sel].id; lab.bump('placed'); } else F.order[j] = null; lab.refresh(); var nb = F.slotBox.children[j]; if (nb) nb.focus(); }); F.slotBox.appendChild(sb); });
      }
      var rd = [['Blocks heard', Object.keys(F.visited).length + ' of ' + bl.length]];
      if (m.palette) { var n = Object.keys(F.labels).length; rd.push(['Blocks labelled', n + ' of ' + bl.length]); if (F.checked && m.answer) { var right = bl.filter(function (b, i) { return m.answer[b.id || i] === F.labels[b.id || i]; }).length; rd.push(['Labels right', right + ' of ' + bl.length, right === bl.length ? 'ml-good' : 'ml-bad']); } }
      if (m.marker && F.marks.length) rd.push(['Your marks', F.marks.map(F.fmt).join(', ')]);
      if (m.slots) rd.push(['Your order', F.order.map(function (id) { return id || '–'; }).join(' ')]);
      F.read.set(rd);
    },
    vars: function (lab) {
      var F = lab.form, m = lab.music(), bl = F.blocks(), v = { visited: Object.keys(F.visited).length, labelled: Object.keys(F.labels).length, marks: F.marks.length, order: F.order.map(function (x) { return x || '-'; }).join(','), pending: !!F.isPending };
      v.labelsRight = m.answer ? bl.filter(function (b, i) { return m.answer[b.id || i] === F.labels[b.id || i]; }).length : 0;
      v.allRight = m.answer ? v.labelsRight === bl.length : false;
      if (F.marks.length && m.marker && m.marker.at !== undefined) v.markError = Math.min.apply(null, F.marks.map(function (t) { return Math.abs(t - m.marker.at); }));
      return v;
    },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.blocks || !m.blocks.length) errs.push('music.blocks is missing'); (m.blocks || []).forEach(function (b, i) { if (!b.l && !b.hidden) errs.push('block ' + (i + 1) + ' needs l (its label)'); if (!b.play && !m.audio && !m.parts && !m.abc) errs.push('block ' + (i + 1) + ': give it play, or give music.audio / music.parts'); }); if (m.answer && !m.palette) errs.push('music.answer needs music.palette'); }
  });

  /* ================================================================== M15 SATB voice-leading checker */
  var SATB_RANGE = { S: ['C4', 'G5'], A: ['G3', 'D5'], T: ['C3', 'G4'], B: ['E2', 'C4'] };
  function vlCheck(chords, key, opts) {
    // chords: [{S, A, T, B} midi]; returns [{type, at, voices, text}]
    opts = opts || {};
    var flags = [], V = opts.voices || ['S', 'A', 'T', 'B'], k = key ? parseKey(key) : null, lt = k ? (spPc(k.tonic) + 11) % 12 : null;
    for (var i = 0; i < chords.length; i++) {
      var c = chords[i]; if (!c) continue;
      // range and spacing
      if (opts.range !== false) V.forEach(function (v) { if (c[v] === undefined || c[v] === null) return; var r = SATB_RANGE[v]; if (r && (c[v] < midiOf(r[0]) || c[v] > midiOf(r[1]))) flags.push({ type: 'range', at: i, voices: [v], text: v + ' out of range (' + midiName(c[v]) + ') in chord ' + (i + 1) }); });
      if (opts.spacing !== false && V.length === 4) [['S', 'A'], ['A', 'T']].forEach(function (pr) { if (c[pr[0]] - c[pr[1]] > 12) flags.push({ type: 'spacing', at: i, voices: pr, text: 'more than an octave between ' + pr[0] + ' and ' + pr[1] + ' in chord ' + (i + 1) }); });
      if (opts.crossing !== false) for (var a = 0; a + 1 < V.length; a++) if (c[V[a]] < c[V[a + 1]]) flags.push({ type: 'crossing', at: i, voices: [V[a], V[a + 1]], text: V[a] + ' below ' + V[a + 1] + ' in chord ' + (i + 1) });
      if (opts.doubling !== false && lt !== null && V.length === 4) { var n = V.filter(function (v) { return c[v] !== undefined && c[v] !== null && c[v] % 12 === lt; }).length; if (n > 1) flags.push({ type: 'doubling', at: i, voices: V.filter(function (v) { return c[v] % 12 === lt; }), text: 'doubled leading note (' + midiName(lt + 60, { noOct: true, key: key }) + ') in chord ' + (i + 1) }); }
      if (i === 0) continue;
      var p = chords[i - 1]; if (!p) continue;
      for (var x = 0; x < V.length; x++) for (var y = x + 1; y < V.length; y++) {
        var u = V[x], l = V[y]; if ([p[u], p[l], c[u], c[l]].some(function (q) { return q === undefined || q === null; })) continue;
        var i1 = Math.abs(p[u] - p[l]) % 12, i2 = Math.abs(c[u] - c[l]) % 12, mu = c[u] - p[u], ml = c[l] - p[l];
        var moving = mu !== 0 || ml !== 0, similar = mu * ml > 0;
        if (moving && i1 === 7 && i2 === 7 && (mu !== 0 && ml !== 0)) flags.push({ type: 'parallels', at: i, voices: [u, l], text: 'consecutive 5ths, ' + u + '–' + l + ', chords ' + i + '–' + (i + 1) });
        if (moving && i1 === 0 && i2 === 0 && mu !== 0 && ml !== 0) flags.push({ type: 'parallels', at: i, voices: [u, l], text: 'consecutive octaves/unisons, ' + u + '–' + l + ', chords ' + i + '–' + (i + 1) });
        if (opts.hidden && similar && (i2 === 7 || i2 === 0) && i1 !== i2 && x === 0 && y === V.length - 1 && Math.abs(mu) > 2) flags.push({ type: 'hidden', at: i, voices: [u, l], text: 'hidden (direct) ' + (i2 === 7 ? '5th' : 'octave') + ', ' + u + '–' + l });
      }
      if (opts.crossRelation) for (var x2 = 0; x2 < V.length; x2++) for (var y2 = 0; y2 < V.length; y2++) { if (x2 === y2) continue; var a1 = p[V[x2]], b1 = c[V[y2]]; if (a1 === undefined || b1 === undefined) continue; if (Math.abs(a1 - b1) % 12 === 1 || Math.abs(a1 - b1) % 12 === 11) { var sa = spellFor(a1, key), sb = spellFor(b1, key); if (sa.l === sb.l && c[V[x2]] % 12 !== b1 % 12) flags.push({ type: 'cross', at: i, voices: [V[x2], V[y2]], text: 'cross relation, ' + V[x2] + ' to ' + V[y2] }); } }
      if (opts.leaps) V.forEach(function (v) { if (p[v] !== undefined && c[v] !== undefined && Math.abs(c[v] - p[v]) > 7 && v !== 'B') flags.push({ type: 'leap', at: i, voices: [v], text: 'big leap in ' + v + ' (' + intervalName(Math.abs(c[v] - p[v])) + ')' }); });
    }
    return flags;
  }
  register('M15', {
    name: 'SATB voice-leading checker',
    init: function (lab) {
      var Q = lab.vl = { checked: false, edits: 0 }, ws = lab.ws, m = lab.music();
      Q.load = function (mm) { Q.ch = (mm.chords || []).map(function (c) { var o = {}; Object.keys(c).forEach(function (v) { if (/^[SATB]$/.test(v)) o[v] = c[v] === null || c[v] === '' ? null : midiOf(c[v]); else o[v] = c[v]; }); return o; }); Q.sig = JSON.stringify(mm.chords); };
      Q.load(m);
      Q.stv = h('div', { class: 'ml-cstave' }); ws.appendChild(Q.stv);
      Q.edit = h('div', { class: 'ml-vledit' }); ws.appendChild(Q.edit);
      ws.appendChild(row([playButton(lab, 'Play', function () { Q.play(); }), btn(m.checkLabel || 'Check the voice-leading', function () { Q.checked = true; lab.bump('checks'); lab.refresh(); }, '')]));
      Q.lights = h('div', { class: 'ml-lights', 'aria-live': 'polite' }); ws.appendChild(Q.lights);
      Q.list = h('ul', { class: 'ml-flags' }); ws.appendChild(Q.list);
      Q.voices = function () { return lab.music().voices || ['S', 'A', 'T', 'B']; };
      Q.play = function () {
        var mm = lab.music(), ev = [], d = mm.dur || 2, V = Q.voices(), solo = mm.pair;
        Q.ch.forEach(function (c, i) { V.forEach(function (v) { if (c[v] === null || c[v] === undefined) return; if (solo && solo.indexOf(v) < 0) return; ev.push({ t: i * d + (c.offset || 0), d: (c.d || d) * 0.96, m: c[v], v: 0.6, part: v, host: i }); }); (c.extra || []).forEach(function (x) {
          // extra: {t, d, n, voice?}. With voice ('S','A','T','B') the note belongs to that part and the host note of the
          // same voice is cut short at x.t (a passing / suspension note replaces the rest of the chord's length).
          if (x.voice) { if (solo && solo.indexOf(x.voice) < 0) return; ev.forEach(function (e) { if (e.part === x.voice && e.host === i && x.t > 0) e.d = Math.min(e.d, x.t * 0.96); }); }
          ev.push({ t: i * d + x.t, d: x.d, m: midiOf(x.n), v: x.voice ? 0.6 : 0.55, part: x.voice || undefined });
        }); });
        lab.player.o.partState = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.onFire = null; lab.player.o.onBeat = null;
        lab.player.tempo = mm.tempo || 66; lab.player.o.inst = mm.timbre || 'choir';
        ev.forEach(function (e) { e.inst = mm.timbre || 'choir'; });
        lab.player.play(ev, { len: Q.ch.length * d }); lab.setPlaying(true); lab.played(); lab.say('Playing');
      };
      lab.on('change', function () { var mm = lab.music(); if (JSON.stringify(mm.chords) !== Q.sig) { Q.load(mm); Q.checked = !!mm.autoCheck && Q.checked; } });
      lab.on('reset', function () { Q.load(lab.music()); Q.checked = false; Q.edits = 0; });
    },
    update: function (lab) {
      var Q = lab.vl, m = lab.music(), V = Q.voices(), key = m.key;
      var flags = Q.flags = vlCheck(Q.ch, key, { voices: V, hidden: m.hidden, crossRelation: m.crossRelation, leaps: m.leaps, doubling: m.doubling, range: m.range, spacing: m.spacing });
      var bad = {}; if (Q.checked) flags.forEach(function (f) { (f.voices || []).forEach(function (v) { bad[f.at + v] = 1; bad[(f.at - 1) + v] = f.type === 'parallels' || f.type === 'cross' ? 1 : bad[(f.at - 1) + v]; }); });
      var items = Q.ch.map(function (c, i) { var notes = V.filter(function (v) { return c[v] !== null && c[v] !== undefined; }).map(function (v) { return { m: c[v], staff: v === 'S' || v === 'A' ? 'treble' : 'bass' }; }); var anyBad = V.some(function (v) { return bad[i + v]; }); return { notes: notes, dur: m.noteDur || 'h', label: c.label || '', cls: anyBad ? 'ml-bad' : '', stem: false }; });
      Q.stv.innerHTML = ''; Q.stv.appendChild(stave({ clef: V.length === 2 && V[1] === 'B' && m.clef !== 'grand' ? 'grand' : 'grand', key: key, items: items, width: Math.max(260, 90 * Q.ch.length + 90), aria: 'Score of the chords' }));
      // editors for the editable cells
      Q.edit.innerHTML = '';
      (m.editable || []).forEach(function (ed) {
        var c = Q.ch[ed.chord - 1]; if (!c) return;
        var opts = ed.options ? ed.options.map(function (x) { return { v: x.v !== undefined ? x.v : x, l: x.l || x }; }) : null;
        var lblTxt = (ed.label || (ed.voice + ', chord ' + ed.chord));
        if (opts) {
          var grp = h('div', { class: 'ml-seg', role: 'radiogroup', 'aria-label': lblTxt });
          opts.forEach(function (o) {
            var cur = ed.multi ? JSON.stringify(o.v) === JSON.stringify(ed.multi.map(function (q) { var cc = Q.ch[q[0] - 1]; return cc ? midiName(cc[q[1]]) : ''; })) : (c[ed.voice] === midiOf(o.v));
            var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(!!(c['_pick' + ed.voice] === o.l)), text: o.l });
            b.addEventListener('click', function () {
              if (Array.isArray(o.v)) o.v.forEach(function (n, k2) { var tgt = ed.cells ? ed.cells[k2] : [ed.chord + k2, ed.voice]; var cc = Q.ch[tgt[0] - 1]; if (cc) cc[tgt[1]] = n === null ? null : midiOf(n); });
              else c[ed.voice] = midiOf(o.v);
              c['_pick' + ed.voice] = o.l; Q.edits++; lab.bump('edits'); Q.checked = !!m.autoCheck; lab.refresh();
            });
            grp.appendChild(b);
            return cur;
          });
          Q.edit.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: lblTxt }), grp]));
        } else {
          var nm = h('output', { class: 'ml-val', text: c[ed.voice] !== null && c[ed.voice] !== undefined ? midiName(c[ed.voice], { key: key }) : '—' });
          var step = function (dir) { var sc = keyPcs(key || 'C'), x = c[ed.voice] || midiOf(ed.start || 'C4'); do { x += dir; } while (ed.chromatic ? false : sc.indexOf(((x % 12) + 12) % 12) < 0 && !(parseKey(key || 'C').mode === 'minor' && ((x - spPc(parseKey(key).tonic)) % 12 + 12) % 12 === 11)); if (ed.min && x < midiOf(ed.min)) return; if (ed.max && x > midiOf(ed.max)) return; c[ed.voice] = x; Q.edits++; lab.bump('edits'); Q.checked = !!m.autoCheck; lab.refresh(); shot(x, 0.6, { inst: m.timbre || 'choir' }); };
          Q.edit.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: lblTxt }), row([btn('▼ step down', function () { step(-1); }, 'ml-ghost', { 'aria-label': 'Move ' + lblTxt + ' down a step' }), nm, btn('▲ step up', function () { step(1); }, 'ml-ghost', { 'aria-label': 'Move ' + lblTxt + ' up a step' })])]));
        }
      });
      (m.resolve || []).forEach(function (rs) { /* resolve buttons: move a voice of the last chord */ });
      if (m.resolveButtons) { var rr = h('div', { class: 'ml-seg' }); m.resolveButtons.forEach(function (rb) { rr.appendChild(chip(rb.l, function () { var c2 = Q.ch[rb.chord - 1]; if (c2) c2[rb.voice] = midiOf(rb.to); Q.edits++; lab.bump('resolved'); lab.bump('res_' + rb.voice); lab.refresh(); }, { 'aria-pressed': String(Q.ch[rb.chord - 1] && Q.ch[rb.chord - 1][rb.voice] === midiOf(rb.to)) })); }); Q.edit.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.resolveLabel || 'Resolve each voice' }), rr])); }
      // lights
      var types = m.checks || (V.length === 2 ? ['parallels', 'leap'] : ['parallels', 'spacing', 'doubling', 'range']);
      var TL = { parallels: 'Parallels', spacing: 'Spacing', doubling: 'Doubling', range: 'Range', crossing: 'Crossing', cross: 'Cross relation', hidden: 'Hidden 5ths/8ves', leap: 'Leaps' };
      Q.lights.innerHTML = '';
      types.forEach(function (t) { var n = flags.filter(function (f) { return f.type === t; }).length, st = !Q.checked ? '' : n ? ' ml-bad' : ' ml-good'; Q.lights.appendChild(h('span', { class: 'ml-light' + st, text: TL[t] + (Q.checked ? (n ? ': ' + n : ': ok') : '') })); });
      Q.list.innerHTML = '';
      if (Q.checked) { var shown = flags.filter(function (f) { return types.indexOf(f.type) >= 0; }); if (!shown.length) Q.list.appendChild(h('li', { class: 'ml-okline', text: 'No problems found.' })); shown.forEach(function (f) { Q.list.appendChild(h('li', { text: f.text })); }); }
      else Q.list.appendChild(h('li', { class: 'ml-muted', text: 'Press "' + (m.checkLabel || 'Check the voice-leading') + '" to see the checker lights.' }));
    },
    vars: function (lab) { var Q = lab.vl, f = Q.flags || [], v = { checked: Q.checked, flags: f.length, edits: Q.edits }; ['parallels', 'spacing', 'doubling', 'range', 'crossing', 'cross', 'hidden', 'leap'].forEach(function (t) { v[t] = f.filter(function (x) { return x.type === t; }).length; }); Q.ch.forEach(function (c, i) { ['S', 'A', 'T', 'B'].forEach(function (vv) { if (c[vv] !== undefined && c[vv] !== null) v[vv + (i + 1)] = midiName(c[vv]); }); }); return v; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.chords || !m.chords.length) errs.push('music.chords is missing [{S, A, T, B}]'); (m.chords || []).forEach(function (c, i) { Object.keys(c).forEach(function (v) { if (/^[SATB]$/.test(v) && c[v] !== null && c[v] !== '' && midiOf(c[v]) === null) errs.push('chord ' + (i + 1) + ' ' + v + ': bad note'); }); (c.extra || []).forEach(function (x, j) { if (!x || midiOf(x.n) === null) errs.push('chord ' + (i + 1) + ' extra ' + (j + 1) + ': bad note n'); if (x && x.voice && !/^[SATB]$/.test(x.voice)) errs.push('chord ' + (i + 1) + ' extra ' + (j + 1) + ': voice must be S, A, T or B'); }); }); }
  });
  ML.vlCheck = vlCheck;

  /* ================================================================== M16 dictation trainer (melody, rhythm, bass/Roman numerals, pitch reading) */
  register('M16', {
    name: 'Dictation trainer',
    init: function (lab) {
      var D = lab.dict = { item: 0, hearings: 0, answers: [], compared: false, score: [] }, ws = lab.ws, m = lab.music();
      D.items = function () { return lab.music().items || []; };
      D.cur = function () { return D.items()[D.item] || {}; };
      D.head = h('p', { class: 'ml-note', 'aria-live': 'polite' }); ws.appendChild(D.head);
      D.stv = h('div', { class: 'ml-cstave ml-dstave' }); ws.appendChild(D.stv);
      D.input = h('div', { class: 'ml-dinput' }); ws.appendChild(D.input);
      var r = row([playButton(lab, 'Play', function () { D.hear(); })]);
      if (m.tonicButton !== false) r.appendChild(btn('Tonic chord', function () { var k = parseKey(lab.music().key || 'C'); lab.playSpec({ chords: 'I', key: k, dur: 2, style: 'block', bass: false }, { tempo: 60, label: 'tonic chord', silentCount: true }); lab.bump('tonic'); }, 'ml-ghost'));
      r.appendChild(btn(m.compareLabel || 'Compare', function () { D.compare(); }, ''));
      r.appendChild(btn('Next', function () { D.next(); }, 'ml-ghost'));
      ws.appendChild(r);
      D.read = readout(); ws.appendChild(D.read);
      D.reset = function () { var it = D.cur(), mode = lab.music().mode || 'melody'; D.hearings = 0; D.compared = false; D.answers = (it.given || []).map(function (x) { return midiOf(x); }); var n = D.len(); while (D.answers.length < n) D.answers.push(null); D.sel = (it.given || []).length; };
      D.len = function () { var it = D.cur(), mode = lab.music().mode || 'melody'; if (mode === 'bass' || mode === 'roman') return (it.chords ? String(it.chords).trim().split(/\s+/).length : 0); if (mode === 'rhythm') return (it.rhythm || []).length; return D.target().length; };
      D.target = function () { var it = D.cur(); if (it.answer) return it.answer.map(function (x) { return x === null ? null : (typeof x === 'string' && midiOf(x) !== null ? midiOf(x) : x); }); var r2 = build(it.play || it.notes || '', { key: lab.music().key }); return r2.ev.filter(function (e) { return !e.part || e.part !== 'acc'; }).map(function (e) { return e.m; }); };
      D.hear = function () {
        var mm = lab.music(), it = D.cur();
        if (mm.maxHearings && D.hearings >= mm.maxHearings) { lab.say('No more hearings for this one: compare your answer.'); return; }
        D.hearings++;
        var spec = it.play || it.notes || (it.chords ? { chords: it.chords, key: mm.key, dur: it.dur || 2, style: mm.style || 'satb' } : '');
        lab.playSpec(spec, { tempo: lab.v.tempo || mm.tempo || 80, label: 'item ' + (D.item + 1) + ', hearing ' + D.hearings, inst: mm.timbre || 'piano', loop: false, heard: { item: D.item } });
        lab.refresh();
      };
      D.compare = function () {
        D.compared = true; lab.bump('compares');
        var tg = D.target(), right = D.answers.filter(function (a, i) { return a !== null && String(a) === String(tg[i]); }).length;
        D.score[D.item] = right + '/' + tg.length;
        var mm = lab.music();
        if (mm.mode !== 'bass' && mm.mode !== 'roman' && mm.mode !== 'rhythm') { // play the answer then the original
          var mine = D.answers.map(function (a, i) { return (a === null ? 'r' : midiName(a).replace('♯', '#').replace('♭', 'b')) + ':' + (D.cur().dur || 1); }).join(' ');
          lab.playSpec({ seq: [{ notes: mine }, { rest: 1 }, D.cur().play || D.cur().notes] }, { tempo: mm.tempo || 80, label: 'your answer, then the original', silentCount: true });
        }
        lab.refresh();
      };
      D.next = function () { D.item = (D.item + 1) % Math.max(1, D.items().length); D.reset(); lab.bump('items'); lab.refresh(); };
      D.reset();
      lab.on('reset', function () { D.item = 0; D.score = []; D.reset(); });
    },
    update: function (lab) {
      var D = lab.dict, m = lab.music(), it = D.cur(), mode = m.mode || 'melody', tg = D.target(), key = m.key || 'C';
      D.head.textContent = (it.l ? it.l + ' · ' : '') + 'Item ' + (D.item + 1) + ' of ' + D.items().length + (m.maxHearings ? ' · hearings ' + D.hearings + ' of ' + m.maxHearings : ' · hearings ' + D.hearings);
      D.input.innerHTML = ''; D.stv.innerHTML = '';
      var n = D.len();
      if (mode === 'melody' || mode === 'pitch') {
        var items = [];
        for (var i = 0; i < n; i++) { var a = D.answers[i], ok = D.compared ? (a !== null && a === tg[i]) : null; items.push(a === null ? { notes: [], label: D.sel === i ? '▲' : '' } : { notes: [a], dur: it.durs ? it.durs[i] : 'q', cls: ok === true ? 'ml-good' : ok === false ? 'ml-bad' : (D.sel === i ? 'ml-cur' : ''), label: D.compared && m.showDegrees ? String(keyPcs(key).indexOf(((a % 12) + 12) % 12) + 1) : (D.sel === i ? '▲' : '') }); }
        var sv = stave({ clef: m.clef || 'treble', key: key, items: items, slots: n, width: Math.max(280, 60 * n + 90), active: D.sel, onSlot: function (si, midi) { if (it.given && si < it.given.length) return; D.sel = si; D.answers[si] = midi; lab.bump('entered'); D.compared = false; shot(midi, 0.6, { inst: m.timbre || 'piano' }); D.sel = Math.min(n - 1, si + 1); lab.refresh(); }, aria: 'Answer stave: tap a line or space in each slot, or use the note buttons' });
        D.stv.appendChild(sv);
        // accessible input: note buttons from the key (or a degree pad)
        var pad = h('div', { class: 'ml-seg', role: 'group', 'aria-label': 'Enter a note' }), sc = keyScale(key), tonic = midiOf(m.padFrom || (spName(parseKey(key).tonic) + '4'));
        var pcs = keyPcs(key), padNotes = []; for (var q = tonic - (m.padBelow || 0); q <= tonic + 12 + (m.padAbove || 0); q++) if (pcs.indexOf(((q % 12) + 12) % 12) >= 0) padNotes.push(q);
        padNotes.forEach(function (pn) { pad.appendChild(chip(m.degreePad ? String(pcs.indexOf(pn % 12) + 1) + (pn >= tonic + 12 ? "'" : '') : midiName(pn, { key: key }), function () { if (D.sel === null || D.sel === undefined) D.sel = 0; if (it.given && D.sel < it.given.length) D.sel = it.given.length; D.answers[D.sel] = pn; lab.bump('entered'); D.compared = false; shot(pn, 0.6, { inst: m.timbre || 'piano', exclusive: false }); D.sel = Math.min(n - 1, D.sel + 1); lab.refresh(); })); });
        D.input.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.degreePad ? 'Scale degrees' : 'Notes' }), pad]));
        D.input.appendChild(row([btn('◀ slot', function () { D.sel = Math.max(0, (D.sel || 0) - 1); lab.refresh(); }, 'ml-ghost'), btn('slot ▶', function () { D.sel = Math.min(n - 1, (D.sel || 0) + 1); lab.refresh(); }, 'ml-ghost'), btn('Clear', function () { D.reset(); lab.refresh(); }, 'ml-ghost')]));
      } else if (mode === 'bass' || mode === 'roman' || mode === 'rhythm') {
        var opts = mode === 'rhythm' ? (m.rhythmOptions || ['♩', '♪♪', '♩.', '𝅗𝅥', '♪♪♪']) : (m.options || ['I', 'ii', 'IV', 'V', 'vi']);
        for (var j = 0; j < n; j++) (function (j2) {
          var grp = h('div', { class: 'ml-seg', role: 'radiogroup', 'aria-label': (mode === 'rhythm' ? 'Beat ' : 'Chord ') + (j2 + 1) });
          opts.forEach(function (o) { var on = D.answers[j2] === o, ok = D.compared && on ? o === tg[j2] : null; var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(on), class: ok === true ? 'ml-good' : ok === false ? 'ml-bad' : '', text: o }); b.addEventListener('click', function () { D.answers[j2] = o; D.compared = false; lab.bump('entered'); lab.refresh(); }); grp.appendChild(b); });
          D.input.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: (mode === 'rhythm' ? 'Beat ' : 'Chord ') + (j2 + 1) + (D.compared && m.reveal !== false ? ' (answer: ' + tg[j2] + ')' : '') }), grp]));
        })(j);
      }
      var right = D.answers.filter(function (a, i) { return a !== null && String(a) === String(tg[i]); }).length;
      var rd = [['Entered', D.answers.filter(function (a) { return a !== null; }).length + ' of ' + n]];
      if (D.compared) rd.push(['Right', right + ' of ' + n, right === n ? 'ml-good' : 'ml-bad']);
      D.read.set(rd);
      D.right = right;
    },
    vars: function (lab) { var D = lab.dict; return { item: D.item + 1, hearings: D.hearings, compared: D.compared, right: D.right || 0, total: D.len(), allRight: D.compared && D.right === D.len(), entered: D.answers.filter(function (a) { return a !== null; }).length }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.items || !m.items.length) errs.push('music.items is missing'); (m.items || []).forEach(function (it, i) { if (!it.play && !it.notes && !it.chords) errs.push('item ' + (i + 1) + ' needs play, notes or chords'); if ((m.mode === 'bass' || m.mode === 'roman' || m.mode === 'rhythm') && !it.answer) errs.push('item ' + (i + 1) + ' needs answer (one per chord/beat)'); }); }
  });

  /* ================================================================== M17 transposing instruments lab */
  var TRANSPOSING = { 'concert pitch': 0, 'clarinet in B♭': -2, 'clarinet in A': -3, 'clarinet in E♭': 3, 'bass clarinet in B♭': -14, 'trumpet in B♭': -2, 'trumpet in C': 0, 'trumpet in D': 2, 'cornet in B♭': -2, 'horn in F': -7, 'cor anglais': -7, 'alto sax in E♭': -9, 'tenor sax in B♭': -14, 'baritone sax in E♭': -21, 'soprano sax in B♭': -2, piccolo: 12, 'double bass': -12, guitar: -12, glockenspiel: 24, 'descant recorder': 12, celesta: 12 };
  var TR_INST = { 'clarinet in B♭': 'clarinet', 'clarinet in A': 'clarinet', 'clarinet in E♭': 'clarinet', 'bass clarinet in B♭': 'clarinet', 'trumpet in B♭': 'trumpet', 'trumpet in C': 'trumpet', 'trumpet in D': 'trumpet', 'cornet in B♭': 'trumpet', 'horn in F': 'horn', 'cor anglais': 'coranglais', 'alto sax in E♭': 'sax', 'tenor sax in B♭': 'sax', 'baritone sax in E♭': 'sax', 'soprano sax in B♭': 'sax', piccolo: 'piccolo', 'double bass': 'contrabass', guitar: 'guitar', glockenspiel: 'glockenspiel', 'descant recorder': 'recorder', celesta: 'celesta' };
  function trKey(name) { var n = String(name).replace(/b(?=\b|$)/, '♭').replace('Bb', 'B♭').replace('Eb', 'E♭'); if (TRANSPOSING[n] !== undefined) return n; var f = Object.keys(TRANSPOSING).filter(function (k) { return k.toLowerCase() === n.toLowerCase(); })[0]; return f || n; }
  register('M17', {
    name: 'Transposing instruments lab',
    init: function (lab) {
      var T = lab.tr = { tried: {} }, ws = lab.ws, m = lab.music();
      T.written = midiOf(m.written || 'C5'); T.view = 'written';
      if (!lab.ctrlById('inst')) {
        var c = { id: 'inst', type: 'select', label: 'Instrument', options: (m.instruments || Object.keys(TRANSPOSING)).map(function (k) { k = trKey(k); return { v: k, l: k }; }), start: trKey(m.start || (m.instruments || ['clarinet in B♭'])[0]) };
        lab.cfg.controls = (lab.cfg.controls || []).concat([c]); lab.v.inst = c.start; ws.appendChild(lab.buildControl(c));
      }
      var vs = h('div', { class: 'ml-seg', role: 'radiogroup', 'aria-label': 'View' });
      T.vb = ['written', 'concert'].map(function (k) { var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === T.view), text: k === 'written' ? 'Written (what the player reads)' : 'Concert (what sounds)' }); b.addEventListener('click', function () { T.view = k; T.vb.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); lab.bump('views'); lab.bump('view_' + k); lab.refresh(); }); vs.appendChild(b); return b; });
      ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: 'View' }), vs]));
      T.stv = h('div', { class: 'ml-cstave' }); ws.appendChild(T.stv);
      ws.appendChild(row([btn('▼', function () { T.move(-1); }, 'ml-ghost', { 'aria-label': 'Written note down a step' }), btn('▲', function () { T.move(1); }, 'ml-ghost', { 'aria-label': 'Written note up a step' }), btn('♯/♭', function () { T.move(0, true); }, 'ml-ghost', { 'aria-label': 'Sharpen or flatten the written note' })]));
      ws.appendChild(row([
        playButton(lab, 'Written note (piano)', function () { lab.playSpec({ notes: midiName(T.written).replace('♯', '#').replace('♭', 'b') + ':2', inst: 'piano' }, { tempo: 60, label: 'written ' + midiName(T.written) }); lab.bump('writtenPlays'); }),
        playButton(lab, 'Sounding note', function () { var k = lab.v.inst, s2 = T.written + (TRANSPOSING[k] || 0); lab.playSpec({ notes: midiName(s2).replace('♯', '#').replace('♭', 'b') + ':2', inst: TR_INST[k] || 'piano' }, { tempo: 60, label: 'sounding ' + midiName(s2), heard: { sounding: k } }); T.tried[k] = 1; lab.bump('soundPlays'); }),
        btn('Both together', function () { var k = lab.v.inst, s2 = T.written + (TRANSPOSING[k] || 0); lab.playSpec([{ notes: midiName(T.written).replace('♯', '#').replace('♭', 'b') + ':2', inst: 'piano' }, { notes: midiName(s2).replace('♯', '#').replace('♭', 'b') + ':2', inst: TR_INST[k] || 'piano' }], { tempo: 60, label: 'both' }); T.tried[k] = 1; lab.bump('bothPlays'); }, 'ml-ghost')
      ]));
      T.read = readout(); ws.appendChild(T.read);
      T.move = function (dir, acc) { var sp2 = spellFor(T.written, 'C'); if (acc) { T.written += sp2.a > 0 ? -1 : 1; } else { var l = sp2.l + dir, o = sp2.o; if (l > 6) { l = 0; o++; } if (l < 0) { l = 6; o--; } T.written = spMidi(sp(l, 0, o)); } var lo = midiOf(m.from || 'C4'), hi = midiOf(m.to || 'C6'); T.written = clamp(T.written, lo, hi); lab.bump('moves'); lab.refresh(); };
      lab.on('reset', function () { T.written = midiOf(m.written || 'C5'); T.view = 'written'; T.tried = {}; T.vb.forEach(function (x, i) { x.setAttribute('aria-checked', String(i === 0)); }); });
    },
    update: function (lab) {
      var T = lab.tr, k = lab.v.inst, d = TRANSPOSING[k] || 0, snd = T.written + d, m = lab.music(), show = m.labels === 'always' || lab.st.predicted;
      var shown = T.view === 'written' ? T.written : snd;
      // spell the sounding note by interval from the written one (letters move with the interval)
      var wsp = spellFor(T.written, 'C'), steps = { 0: 0, '-2': -1, '-3': -2, 3: 2, '-14': -8, 2: 1, '-7': -4, '-9': -5, '-21': -12, 12: 7, '-12': -7, 24: 14 }[d];
      var ssp = steps === undefined ? spellFor(snd, 'C') : (function () { var dn = wsp.o * 7 + wsp.l + steps, l = ((dn % 7) + 7) % 7, o = Math.floor(dn / 7), base = 12 * (o + 1) + LPC[l]; return sp(l, snd - base, o); })();
      var nt = T.view === 'written' ? { m: T.written, sp: spName(wsp, true, true) } : { m: snd, sp: spName(ssp, true, true) };
      T.stv.innerHTML = ''; T.stv.appendChild(stave({ clef: shown < 55 ? 'bass' : 'treble', items: [{ notes: [nt], dur: 'w', label: T.view === 'written' ? 'written' : 'sounds' }], width: 200, slots: 1, aria: (T.view === 'written' ? 'Written: ' : 'Sounding: ') + spName(T.view === 'written' ? wsp : ssp, true) }));
      var rd = [['Written', spName(wsp, true)]];
      if (show || T.view === 'concert') rd.push(['Sounds', spName(ssp, true)]);
      if (show) rd.push(['Transposition', d === 0 ? 'none (concert pitch)' : intervalName(Math.abs(d), d < 0 ? ssp : wsp, d < 0 ? wsp : ssp) + ' ' + (d < 0 ? 'lower' : 'higher')]);
      T.read.set(rd);
    },
    vars: function (lab) { var T = lab.tr, d = TRANSPOSING[lab.v.inst] || 0; return { written: midiName(T.written), sounding: midiName(T.written + d), view: T.view, triedInst: Object.keys(T.tried).length }; },
    check: function (cfg, errs) { var m = cfg.music || {}; (m.instruments || []).forEach(function (k) { if (TRANSPOSING[trKey(k)] === undefined) errs.push('unknown transposing instrument "' + k + '" (see TEMPLATES.md)'); }); }
  });
  ML.TRANSPOSING = TRANSPOSING;

  /* ================================================================== M18 motif developer + tone-row matrix */
  function motifOps(notes, ops, key) {
    // notes: [{m, d}] ; ops: [{op, n}] applied in order
    var out = notes.map(function (x) { return { m: x.m, d: x.d }; }), k = key ? parseKey(key) : null, pcs = k ? keyPcs(k) : null;
    function dstep(m, n) { // move n scale steps in the key
      if (!pcs) return m + n * 2;
      var x = m, s2 = n > 0 ? 1 : -1, c = Math.abs(n);
      var gS = guard('scale steps', 100000); if (!pcs.length) return m + n * 2;
      while (c > 0) { gS(); x += s2; if (pcs.indexOf(((x % 12) + 12) % 12) >= 0) c--; }
      return x;
    }
    ops.forEach(function (o) {
      var a = out[0] ? out[0].m : 60, i;
      switch (o.op) {
        case 'invert': out.forEach(function (x) { x.m = 2 * a - x.m; }); if (o.tonal && pcs) out.forEach(function (x) { if (pcs.indexOf(((x.m % 12) + 12) % 12) < 0) x.m -= 1; }); break;
        case 'retrograde': var ds = out.map(function (x) { return x.d; }); out.reverse(); if (!o.keepRhythm) out.forEach(function (x, j) { x.d = ds[ds.length - 1 - j]; }); else out.forEach(function (x, j) { x.d = ds[j]; }); break;
        case 'transpose': out.forEach(function (x) { x.m += o.n || 0; }); break;
        case 'tonal': out.forEach(function (x) { x.m = dstep(x.m, o.n || 0); }); break; // sequence in the key
        case 'augment': out.forEach(function (x) { x.d *= o.n || 2; }); break;
        case 'diminish': out.forEach(function (x) { x.d /= o.n || 2; }); break;
        case 'fragment': out = out.slice(0, o.n || 2); break;
        case 'repeat': var base = out.slice(); for (i = 1; i < (o.n || 2); i++) out = out.concat(base.map(function (x) { return { m: x.m, d: x.d }; })); break;
        case 'sequence': var b2 = out.map(function (x) { return { m: x.m, d: x.d }; }), f0 = b2[0] ? b2[0].m : 60; for (i = 1; i <= (o.times || 1); i++) { var shift = dstep(f0, (o.n || 1) * i) - f0; out = out.concat(b2.map(function (x) { return { m: x.m === null ? null : (o.real ? x.m + shift : dstep(x.m, (o.n || 1) * i)), d: x.d }; })); } break;
        case 'step': var f1 = out[0] ? out[0].m : 60, sh1 = dstep(f1, o.n || 0) - f1; out.forEach(function (x) { if (x.m !== null) x.m = o.real ? x.m + sh1 : dstep(x.m, o.n || 0); }); break;
        case 'displace': out.unshift({ m: null, d: o.n || 0.5 }); break;
        case 'rhythm': var pat = o.pattern || [1]; out.forEach(function (x, j) { x.d = pat[j % pat.length]; }); break;
        case 'scramble': var r = rng(o.seed || 7), ms = out.map(function (x) { return x.m; }); for (i = ms.length - 1; i > 0; i--) { var j2 = Math.floor(r() * (i + 1)), t = ms[i]; ms[i] = ms[j2]; ms[j2] = t; } out.forEach(function (x, j) { x.m = ms[j]; }); break;
        case 'octave': out.forEach(function (x, j) { if (j % 2) x.m += 12 * (o.n || 1); }); break;
      }
    });
    return out;
  }
  function rowForms(row0) { // P0 as pitch classes -> {P: [12][12], I, R, RI}
    var p = row0.map(function (x) { return ((x % 12) + 12) % 12; }), inv = p.map(function (x) { return ((2 * p[0] - x) % 12 + 12) % 12; });
    return { P: function (n) { return p.map(function (x) { return (x - p[0] + n + 24) % 12; }); }, I: function (n) { return inv.map(function (x) { return (x - p[0] + n + 24) % 12; }); }, R: function (n) { return this.P(n).slice().reverse(); }, RI: function (n) { return this.I(n).slice().reverse(); }, inv: inv, p: p };
  }
  var CIPHER = { A: 'A', B: 'Bb', C: 'C', D: 'D', E: 'E', F: 'F', G: 'G', H: 'B', S: 'Eb' };
  register('M18', {
    name: 'Motif developer + tone-row matrix',
    init: function (lab) {
      var V = lab.mot = { ops: [], row: [], matrix: false, form: 'P', tr: 0 }, ws = lab.ws, m = lab.music();
      V.mode = m.mode || 'motif';
      if (V.mode === 'row') {
        V.row = (m.row || []).map(function (x) { return midiOf(x); });
        if (m.entry) { V.entry = h('div', { class: 'ml-seg ml-rowentry', role: 'group', 'aria-label': 'Choose the next pitch of the row' }); ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: 'Row: tap each pitch once' }), V.entry])); }
        var fr = h('div', { class: 'ml-seg', role: 'radiogroup', 'aria-label': 'Form' });
        V.fb = ['P', 'I', 'R', 'RI'].map(function (f) { var b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(f === V.form), text: { P: 'Prime', I: 'Inversion', R: 'Retrograde', RI: 'Retrograde inversion' }[f] }); b.addEventListener('click', function () { V.form = f; V.fb.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); lab.bump('forms'); lab.bump('form_' + f); lab.refresh(); }); fr.appendChild(b); return b; });
        ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: 'Form' }), fr]));
        V.mx = chip('Show the 12×12 matrix', function () { V.matrix = !V.matrix; V.mx.setAttribute('aria-pressed', String(V.matrix)); lab.bump('matrix'); lab.refresh(); }, { 'aria-pressed': 'false' });
      } else {
        var ob = h('div', { class: 'ml-seg', role: 'group', 'aria-label': 'Transform' });
        (m.buttons || ['invert', 'retrograde', 'augment', 'diminish']).forEach(function (b) {
          var o = typeof b === 'string' ? { op: b, l: { invert: 'Invert', retrograde: 'Retrograde', augment: 'Augment ×2', diminish: 'Diminish ×½', fragment: 'Fragment', repeat: 'Repeat', displace: 'Displace', scramble: 'Scramble pitches', sequence: 'Sequence' }[b] || b } : b;
          ob.appendChild(chip(o.l, function () { if (o.reset) V.ops = []; else V.ops.push(o); lab.bump('ops'); lab.bump('op_' + o.op); lab.refresh(); if (m.autoplay !== false) V.play(); }));
        });
        ob.appendChild(chip('Reset', function () { V.ops = []; lab.refresh(); }));
        if ((m.buttons || ['x']).length) ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.opsLabel || 'Transform the motif' }), ob]));
        if (m.versions) { var vb = h('div', { class: 'ml-seg' }); m.versions.forEach(function (vv) { vb.appendChild(chip(vv.l, function () { V.version = vv; lab.bump('versions'); lab.bump('ver_' + vv.l.replace(/\W+/g, '')); lab.refresh(); lab.playSpec(vv.play, { tempo: lab.music().tempo, label: vv.l, inst: lab.music().inst, heard: { version: vv.l } }); })); }); ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: m.versionsLabel || 'Versions' }), vb])); }
      }
      V.stv = h('div', { class: 'ml-cstave' }); ws.appendChild(V.stv);
      var r = row([playButton(lab, V.mode === 'row' ? 'Play row' : 'Play result', function () { V.play(); })]);
      if (V.mode !== 'row') r.appendChild(btn('Play original', function () { V.play(true); }, 'ml-ghost'));
      if (V.mx) r.appendChild(V.mx);
      if (V.mode === 'row' && m.entry) r.appendChild(btn('Undo', function () { V.row.pop(); lab.refresh(); }, 'ml-ghost'));
      ws.appendChild(r);
      V.matBox = h('div', { class: 'ml-matrix' }); ws.appendChild(V.matBox);
      V.read = readout(); ws.appendChild(V.read);
      V.source = function () { var mm = lab.music(); if (mm.cipher) { return String(mm.cipher).toUpperCase().split('').filter(function (c) { return CIPHER[c]; }).map(function (c, i) { return { m: midiOf(CIPHER[c] + '4'), d: 1 }; }); } var rr = build(mm.motif || '', { key: mm.key }); return rr.ev.map(function (e) { return { m: e.m, d: e.d }; }); };
      V.result = function () {
        var mm = lab.music();
        if (V.mode === 'row') { var f = rowForms(V.row.length === 12 ? V.row : V.row.concat(new Array(12 - V.row.length).fill(0))), tr = lab.v.transpose !== undefined ? lab.v.transpose : (mm.transpose || 0), pcs2 = (f[V.form] || f.P).call(f, (f.p[0] + tr) % 12), base = mm.octave ? midiOf(mm.octave) : 60; return pcs2.slice(0, Math.max(V.row.length, mm.entry ? V.row.length : 12)).slice(0, mm.first || 12).map(function (pc, i) { return { m: base + pc + (mm.scatter && i % 3 === 1 ? 12 : 0) - (mm.scatter && i % 3 === 2 ? 12 : 0), d: 1 }; }); }
        var ops = V.ops.slice(); if (mm.ops) ops = mm.ops.concat(ops);
        if (mm.sequence) { var sq = mm.sequence, real = sq.real === true || sq.real === 'real'; if ((sq.statements || 1) <= 1) { if (sq.step) ops = [{ op: 'step', n: sq.step, real: real }].concat(ops); } else ops = [{ op: 'sequence', n: sq.step || 1, times: (sq.statements || 2) - 1, real: real }].concat(ops); }
        return motifOps(V.source(), ops, mm.key);
      };
      V.play = function (orig) {
        var mm = lab.music(), notes = orig ? V.source() : V.result(), t = 0, ev = [];
        notes.forEach(function (x) { if (x.m !== null) ev.push({ t: t, d: x.d * 0.95, m: x.m, v: 0.68 }); t += x.d; });
        if (mm.chain && !orig) { /* the result already includes chained statements */ }
        lab.player.o.partState = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.onFire = null; lab.player.o.onBeat = null;
        lab.player.tempo = lab.v.tempo || mm.tempo || 80; ev.forEach(function (e) { e.inst = lab.v.inst || mm.inst || 'piano'; });
        if (mm.artic) ev = articulate(ev, mm.artic);
        lab.player.play(ev, { len: t }); lab.setPlaying(true); lab.played({ result: notes.map(function (x) { return x.m; }).join(',') }); lab.say(orig ? 'Original' : 'Result');
      };
      lab.on('reset', function () { V.ops = []; V.version = null; if (V.mode === 'row') V.row = (lab.music().row || []).map(function (x) { return midiOf(x); }); });
    },
    update: function (lab) {
      var V = lab.mot, m = lab.music(), key = m.key;
      if (V.entry) { V.entry.innerHTML = ''; for (var pc = 0; pc < 12; pc++) (function (pc2) { var used = V.row.some(function (x) { return x % 12 === pc2; }); var b = chip((m.flats ? FLATN : SHARPN)[pc2], function () { if (used || V.row.length >= 12) return; V.row.push(60 + pc2); lab.bump('entered'); shot(60 + pc2, 0.5, { inst: 'piano' }); lab.refresh(); }, { 'aria-pressed': String(used) }); b.disabled = used; V.entry.appendChild(b); })(pc); }
      var res = V.result(), src = V.mode === 'row' ? null : V.source();
      var items = [];
      V.stv.innerHTML = '';
      if (src && m.showOriginal !== false) { V.stv.appendChild(h('p', { class: 'ml-note', text: 'Original' })); V.stv.appendChild(stave({ clef: 'treble', key: key, items: src.map(function (x) { return { notes: x.m === null ? [] : [x.m], dur: durSym(x.d), cls: 'ml-old' }; }), width: Math.max(220, 40 * src.length + 90), step: 40, aria: 'Stave: the original motif' })); V.stv.appendChild(h('p', { class: 'ml-note', text: 'Result' })); }
      res.forEach(function (x, i) { var lbl = ''; if (m.intervals && i > 0 && res[i - 1].m !== null && x.m !== null) { var d = x.m - res[i - 1].m; lbl = (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d); } if (V.mode === 'row') lbl = String(i + 1); items.push({ notes: x.m === null ? [] : [x.m], dur: durSym(x.d), cls: 'ml-new', label: lbl }); });
      V.stv.appendChild(stave({ clef: 'treble', key: V.mode === 'row' ? null : key, items: items, width: Math.max(260, 40 * items.length + 90), step: 40, aria: 'Stave: ' + (src ? 'original then result' : 'the row') }));
      if (m.contour) { var ms = res.filter(function (x) { return x.m !== null; }).map(function (x) { return x.m; }); if (ms.length > 1) { var lo = Math.min.apply(null, ms), hi = Math.max.apply(null, ms) + 1, W = 300, H2 = 46, pts = ms.map(function (q, i) { return (10 + i * (W - 20) / (ms.length - 1)) + ',' + (H2 - 6 - (H2 - 12) * (q - lo) / (hi - lo)); }).join(' '); V.stv.appendChild(s('svg', { viewBox: '0 0 ' + W + ' ' + H2, class: 'ml-contour', role: 'img', 'aria-label': 'Contour line' }, [s('polyline', { points: pts, class: 'ml-contourl' })])); } }
      V.matBox.innerHTML = '';
      if (V.mode === 'row' && V.matrix && V.row.length === 12) {
        var f = rowForms(V.row), tb = h('table', { class: 'ml-mtx' }), hd = h('tr', {}, [h('th', { text: '' })]);
        for (var c = 0; c < 12; c++) hd.appendChild(h('th', { text: 'I' + ((f.inv[c] - f.p[0] + 12) % 12) }));
        tb.appendChild(hd);
        for (var r = 0; r < 12; r++) { var start = (f.inv[r] - f.p[0] + 12) % 12, tr = h('tr', {}, [h('th', { text: 'P' + start })]); f.P(start).forEach(function (pc3) { tr.appendChild(h('td', { text: (m.flats ? FLATN : SHARPN)[(pc3 + f.p[0]) % 12] })); }); tb.appendChild(tr); }
        V.matBox.appendChild(h('div', { class: 'ml-mtxwrap' }, [tb]));
      }
      var rd = [];
      if (V.mode === 'row') { rd.push(['Pitches entered', V.row.length + ' of 12']); rd.push(['Form', V.form + (lab.v.transpose !== undefined ? lab.v.transpose : '')]); rd.push(['Row', res.map(function (x) { return midiName(x.m, { noOct: true, flats: m.flats }); }).join(' ')]); }
      else { rd.push(['Steps applied', V.ops.length ? V.ops.map(function (o) { return o.l || o.op; }).join(' → ') : 'none']); var ints = function (a) { var out = []; for (var i = 1; i < a.length; i++) if (a[i].m !== null && a[i - 1].m !== null) out.push(a[i].m - a[i - 1].m); return out; }; if (m.fingerprints) { var a1 = ints(src), a2 = ints(res); var ds1 = src.map(function (x) { return x.d; }), ds2 = res.map(function (x) { return x.d; }), same = JSON.stringify(ds1) === JSON.stringify(ds2);
          // augmentation / diminution keep the proportions: every length scaled by the same factor
          var prop = !same && ds1.length === ds2.length && ds1.length > 0 && ds1[0] > 0 && ds2.every(function (x, j) { return ds1[j] > 0 && Math.abs(x / ds1[j] - ds2[0] / ds1[0]) < 1e-6; });
          var fac = prop ? ds2[0] / ds1[0] : 1;
          rd.push(['Rhythm kept', same ? 'yes' : prop ? 'yes, ' + (fac > 1 ? 'in longer notes (×' + +fac.toFixed(2) + ')' : 'in shorter notes (×' + +fac.toFixed(2) + ')') : 'no']); rd.push(['Contour kept', a1.map(Math.sign).join() === a2.map(Math.sign).join() ? 'yes' : 'no']); } }
      V.read.set(rd);
    },
    vars: function (lab) { var V = lab.mot, res = V.result(); return { ops: V.ops.length, opsList: V.ops.map(function (o) { return o.op; }).join(','), result: res.map(function (x) { return x.m === null ? 'r' : midiName(x.m); }).join(','), rowLen: V.row.length, form: V.form }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if ((m.mode || 'motif') === 'row') { if (!m.entry && (!m.row || m.row.length !== 12)) errs.push('row mode needs music.row with 12 notes (or entry: true)'); } else if (!m.motif && !m.cipher) errs.push('music.motif (a music spec) or music.cipher is missing'); }
  });

  /* ================================================================== M19 film-scoring lab */
  // A short SVG animation (scene: shapes with keyframes) plays in sync with a chosen underscore (a music spec).
  register('M19', {
    name: 'Film-scoring lab',
    init: function (lab) {
      var Fm = lab.film = { tried: {} }, ws = lab.ws, m = lab.music();
      Fm.stage = h('div', { class: 'ml-film' }); ws.appendChild(Fm.stage);
      Fm.time = h('div', { class: 'ml-filmt', 'aria-hidden': 'true' }, [h('i')]); ws.appendChild(Fm.time);
      Fm.cap = h('p', { class: 'ml-note', 'aria-live': 'polite' }); ws.appendChild(Fm.cap);
      if (!lab.ctrlById('score') && m.scores) {
        var c = { id: 'score', type: 'seg', label: m.scoresLabel || 'Underscore', options: [{ v: 'none', l: m.noneLabel || 'None' }].concat(m.scores.map(function (x) { return { v: x.id, l: x.l }; })), start: m.start || 'none' };
        lab.cfg.controls = [c].concat(lab.cfg.controls || []); lab.v.score = c.start; ws.appendChild(lab.buildControl(c));
      }
      ws.appendChild(row([playButton(lab, 'Play scene', function () { Fm.play(); })]));
      Fm.read = readout(); ws.appendChild(Fm.read);
      Fm.draw = function (t) { // t in seconds
        var sc = lab.music().scene || {}, W = 320, H2 = 180;
        if (!Fm.svg) {
          Fm.svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H2, class: 'ml-filmsvg', role: 'img', 'aria-label': sc.alt || 'Animation' });
          var bg = sc.bg || ['#1b2440', '#3b2f5c'], gid = lab.idp + '-g';
          Fm.svg.appendChild(s('defs', {}, [s('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, [s('stop', { offset: '0', 'stop-color': bg[0] }), s('stop', { offset: '1', 'stop-color': bg[1] || bg[0] })])]));
          Fm.svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H2, fill: 'url(#' + gid + ')' }));
          Fm.els = (sc.items || []).map(function (it) {
            var el;
            if (it.shape === 'circle') el = s('circle', { r: it.r || 10, fill: it.fill || '#fff' });
            else if (it.shape === 'ellipse') el = s('ellipse', { rx: it.rx || 12, ry: it.ry || 8, fill: it.fill || '#fff' });
            else if (it.shape === 'text') el = s('text', { 'text-anchor': 'middle', fill: it.fill || '#fff', 'font-size': it.size || 14, 'font-weight': 700, text: it.text || '' });
            else if (it.shape === 'path') el = s('path', { d: it.d, fill: it.fill || 'none', stroke: it.stroke || 'none', 'stroke-width': it.sw || 2 });
            else el = s('rect', { x: -(it.w || 20) / 2, y: -(it.h || 20) / 2, width: it.w || 20, height: it.h || 20, rx: it.rx || 2, fill: it.fill || '#fff' });
            var g = s('g', {}, [el]); Fm.svg.appendChild(g); return { g: g, it: it };
          });
          Fm.stage.innerHTML = ''; Fm.stage.appendChild(Fm.svg);
        }
        Fm.els.forEach(function (o) {
          var k = o.it.keys || [{ t: 0 }], a = k[0], b = k[k.length - 1];
          for (var i = 0; i + 1 < k.length; i++) if (t >= k[i].t && t <= k[i + 1].t) { a = k[i]; b = k[i + 1]; break; }
          if (t < k[0].t) { a = b = k[0]; } if (t > k[k.length - 1].t) a = b = k[k.length - 1];
          var u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0, L = function (p, d) { var x = a[p] !== undefined ? a[p] : d, y = b[p] !== undefined ? b[p] : x; return x + (y - x) * u; };
          var bob = o.it.bob ? Math.sin(t * (o.it.bob[1] || 6)) * o.it.bob[0] : 0;
          o.g.setAttribute('transform', 'translate(' + L('x', 0) + ' ' + (L('y', 0) + bob) + ') rotate(' + L('r', 0) + ') scale(' + L('s', 1) + ')');
          o.g.setAttribute('opacity', L('o', 1));
        });
        var dur = sc.dur || 10;
        Fm.time.firstChild.style.width = (100 * Math.min(1, t / dur)) + '%';
        var cap = (sc.captions || []).filter(function (c2) { return t >= c2.t; }).pop();
        Fm.cap.textContent = cap ? cap.text : '';
        if (m.hits) { Fm.time.querySelectorAll('.ml-hitm').forEach(function (x) { x.remove(); }); if (lab.music().markers !== false) m.hits.forEach(function (hh) { var mk = h('span', { class: 'ml-hitm', style: 'left:' + (100 * hh.t / dur) + '%', title: hh.l || 'hit point' }); Fm.time.appendChild(mk); }); }
      };
      Fm.play = function () {
        var mm = lab.music(), sc = mm.scene || {}, dur = sc.dur || 10, id = lab.v.score, und = (mm.scores || []).filter(function (x) { return x.id === id; })[0];
        var spec = und ? und.play : (mm.play && !mm.scores ? mm.play : { rest: dur * (mm.tempo || 60) / 60 });
        var tempo = (und && und.tempo) || mm.tempo || 60;
        lab.player.o.partState = null; lab.player.o.warp = null; lab.player.o.noteOpts = null; lab.player.o.onFire = null;
        var t0 = null;
        lab.player.o.onBeat = function (b) { var secs = b * 60 / lab.player.tempo; Fm.draw(secs); };
        var r = build(spec, { key: mm.key });
        var ev = r.ev; if (mm.sfx) ev = ev.concat(build(mm.sfx).ev.map(function (e) { e.t = e.t * tempo / 60; return e; }));
        lab.player.tempo = tempo; lab.player.play(ev, { len: dur * tempo / 60 });
        lab.setPlaying(true); Fm.tried[id] = 1; lab.played({ score: id }); lab.say(und ? 'Scene with ' + und.l : 'Scene with no music');
        lab.refresh();
      };
      lab.on('stop', function () { Fm.draw(0); }); lab.on('end', function () { });
      lab.on('reset', function () { Fm.tried = {}; });
      Fm.draw(0);
    },
    update: function (lab) {
      var Fm = lab.film, m = lab.music(), id = lab.v.score, und = (m.scores || []).filter(function (x) { return x.id === id; })[0], show = lab.st.predicted;
      var rd = [['Underscores tried', Object.keys(Fm.tried).filter(function (k) { return k !== 'none'; }).length + ' of ' + (m.scores || []).length]];
      if (und && show && Fm.tried[id] && und.note) rd.push(['What you heard', und.note]);
      Fm.read.set(rd);
    },
    vars: function (lab) { return { triedScores: Object.keys(lab.film.tried).filter(function (k) { return k !== 'none'; }).length, score: lab.v.score }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (!m.scene) errs.push('music.scene is missing'); if (!m.scores && !m.play) errs.push('music.scores (underscore choices) or music.play is missing'); (m.scores || []).forEach(function (x) { if (!x.id || !x.l || !x.play) errs.push('each score needs id, l and play'); }); }
  });

  /* ================================================================== M20 Recorder Coach */
  // Soprano (descant) recorder, Baroque fingering. Written notes; the recorder sounds an octave higher.
  // Holes: T (thumb, at the back), 1-3 left hand, 4-7 right hand; 6 and 7 are double holes. h = half thumb.
  var REC_FING = {
    C4: 'T1234567', 'C#4': 'T123456(7)', D4: 'T123456', 'D#4': 'T12345(6)', E4: 'T12345', F4: 'T1234-67', 'F#4': 'T123-56', G4: 'T123',
    'G#4': 'T12-456', A4: 'T12', 'A#4': 'T1-34', B4: 'T1', C5: 'T-2', 'C#5': '12', D5: '-2', 'D#5': '-23456', E5: 'h12345', F5: 'h1234-6', 'F#5': 'h123-5', G5: 'h123', 'G#5': 'h12-4', A5: 'h12', 'A#5': 'h12-345', B5: 'h1-23', C6: 'h1-2-45', D6: 'h1-2-4-6'
  };
  function recKey(m) { var n = midiName(m, { sharps: true }).replace('♯', '#'); return n; }
  function holes(f) { // -> {T: 0|0.5|1, 1..7: 0|0.5|1}
    var o = { T: 0 }; for (var i = 1; i <= 7; i++) o[i] = 0;
    if (!f) return o;
    if (f[0] === 'T') o.T = 1; else if (f[0] === 'h') o.T = 0.5;
    f.replace(/^[Th]/, '').replace(/\((\d)\)/g, function (a, d) { o[d] = 0.5; return ''; }).replace(/\d/g, function (d) { o[d] = 1; return d; });
    return o;
  }
  function fingerChart(f, opts) {
    opts = opts || {};
    var o = holes(f), W = 92, H2 = 250, svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H2, class: 'ml-rec', role: 'img', 'aria-label': opts.label || ('Fingering ' + f) });
    svg.appendChild(s('path', { d: 'M38 6 h20 l3 26 h-26 z', class: 'ml-recb' }));
    svg.appendChild(s('rect', { x: 35, y: 30, width: 26, height: 212, rx: 10, class: 'ml-recb' }));
    svg.appendChild(s('rect', { x: 40, y: 20, width: 16, height: 5, rx: 2, class: 'ml-recw' }));
    function hole(cx, cy, r, v, lab2, hl) {
      var g = s('g', { class: 'ml-hole' + (hl ? ' ml-hl' : '') });
      g.appendChild(s('circle', { cx: cx, cy: cy, r: r, class: 'ml-ho' }));
      if (v === 1) g.appendChild(s('circle', { cx: cx, cy: cy, r: r - 1.2, class: 'ml-hc' }));
      if (v === 0.5) g.appendChild(s('path', { d: 'M' + (cx - r + 1.2) + ' ' + cy + ' a' + (r - 1.2) + ' ' + (r - 1.2) + ' 0 0 0 ' + 2 * (r - 1.2) + ' 0 z', class: 'ml-hc' }));
      if (lab2) g.appendChild(s('text', { x: cx + r + 4, y: cy + 3.5, class: 'ml-hl2', text: lab2 }));
      svg.appendChild(g);
    }
    // thumb hole drawn beside the body (it is at the back)
    hole(18, 62, 7, o.T, '', opts.hl === 'T'); svg.appendChild(s('text', { x: 6, y: 80, class: 'ml-hl2', text: 'thumb' })); svg.appendChild(s('text', { x: 4, y: 90, class: 'ml-hl2', text: '(back)' }));
    var ys = [62, 84, 106, 140, 162, 186, 212];
    for (var i = 1; i <= 7; i++) {
      if (i >= 6) { // double holes
        hole(43, ys[i - 1], 4, o[i] >= 0.5 ? 1 : 0, '', opts.hl === String(i)); hole(54, ys[i - 1], 4, o[i] === 1 ? 1 : 0, String(i), opts.hl === String(i));
      } else hole(48, ys[i - 1], 6.5, o[i], String(i), opts.hl === String(i));
    }
    svg.appendChild(s('line', { x1: 30, x2: 66, y1: 123, y2: 123, class: 'ml-recsep' }));
    svg.appendChild(s('text', { x: 66, y: 40, class: 'ml-hl2', text: 'LH' })); svg.appendChild(s('text', { x: 66, y: 236, class: 'ml-hl2', text: 'RH' }));
    if (opts.name) svg.appendChild(s('text', { x: 48, y: H2 - 1, 'text-anchor': 'middle', class: 'ml-recn', text: opts.name }));
    return svg;
  }
  register('M20', {
    name: 'Recorder Coach',
    init: function (lab) {
      var R = lab.rec = { got: {}, mic: false, hist: [], swaps: 0 }, ws = lab.ws, m = lab.music();
      R.mode = m.mode || 'notes';
      R.notes = function () { var mm = lab.music(); return (mm.notes || (mm.mode === 'tune' || mm.mode === 'rhythm' ? [mm.target || 'A4'] : mm.backingNotes || ['B4', 'A4', 'G4'])).map(function (x) { return midiOf(x); }); };
      R.target = midiOf(m.target || (m.notes || ['G4'])[0]);
      // note buttons (written names) with fingering charts
      R.charts = h('div', { class: 'ml-recrow' }); ws.appendChild(R.charts);
      // meter
      R.needle = h('div', { class: 'ml-needle', role: 'meter', 'aria-valuemin': '-50', 'aria-valuemax': '50', 'aria-valuenow': '0', 'aria-label': 'Tuning: cents from the target note' }, [h('span', { class: 'ml-ngz' }), h('span', { class: 'ml-ngc' }), h('i'), h('em', { text: '♭ flat' }), h('b', { text: 'sharp ♯' })]);
      ws.appendChild(R.needle);
      R.live = h('p', { class: 'ml-reclive', 'aria-live': 'polite' }); ws.appendChild(R.live);
      R.micBtn = btn('Use my microphone', function () { R.toggleMic(); }, '');
      var r = row([R.micBtn]);
      if (R.mode !== 'tune') r.appendChild(playButton(lab, R.mode === 'playalong' ? 'Play along' : R.mode === 'improvise' ? 'Start the backing' : R.mode === 'trill' ? 'Hear the trill' : 'Play it for me', function () { R.demo(); }));
      (m.sims || []).forEach(function (sm) { r.appendChild(btn(sm.l, function () { R.sim(sm); }, 'ml-ghost')); });
      if (R.mode === 'tune') { r.appendChild(playButton(lab, 'Reference A + my A', function () { R.tune(); })); }
      ws.appendChild(r);
      ws.appendChild(h('p', { class: 'ml-help', text: 'The microphone is used only while it is on, to measure pitch here. Nothing is recorded or sent anywhere. No microphone? Tap a note or a button to hear it, and the meter reads the computer\'s own sound.' }));
      if (R.mode === 'playalong' || R.mode === 'rhythm' || R.mode === 'improvise') { R.lights = h('div', { class: 'ml-beats', 'aria-hidden': 'true' }); ws.appendChild(R.lights); }
      if (R.mode === 'improvise' && m.backingNotes) { R.pads = h('div', { class: 'ml-seg' }); ws.appendChild(h('div', { class: 'ml-ctrl' }, [h('span', { class: 'ml-cl', text: 'Tap a note over the backing' }), R.pads])); }
      if (R.mode === 'rhythm') {
        // hold pad: press and hold for the target length against the click (works without a mic)
        R.hold = h('button', { type: 'button', class: 'ml-tap', text: 'Hold to play ' + midiName(R.target, { noOct: true }) });
        R.lenBar = h('div', { class: 'ml-lenbar', 'aria-hidden': 'true' }, [h('i')]);
        var down = function (e) { if (e) e.preventDefault(); if (!lab.player.playing) { R.live.textContent = 'Start the click first (Play along), then hold from beat 1.'; return; } R.holdStart = lab.player.position(); R.holdNode = shot(R.target + 12, 8, { inst: 'recorder', exclusive: false, keepPlayers: true }); R.holdTimer = setInterval(function () { var b = lab.player.position() - R.holdStart; R.lenBar.firstChild.style.width = Math.min(100, 100 * b / ((lab.music().beatsPerBar || 4) + 1)) + '%'; }, 50); };
        var up = function (e) { if (R.holdStart === undefined || R.holdStart === null) return; clearInterval(R.holdTimer); var b = lab.player.position() - R.holdStart, want = lab.music().hold || 3, err2 = b - want; stopShots(); R.held = Math.round(b * 4) / 4; R.holdOk = Math.abs(err2) <= 0.35; R.live.textContent = 'You held ' + R.held + ' beats: ' + (R.holdOk ? 'just right!' : err2 < 0 ? 'too short' : 'too long'); R.holdStart = null; lab.bump('holds'); lab.refresh(); };
        R.hold.addEventListener('pointerdown', down); R.hold.addEventListener('pointerup', up); R.hold.addEventListener('pointerleave', up);
        R.hold.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) down(e); }); R.hold.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') up(e); });
        ws.appendChild(row([R.hold, R.lenBar], 'ml-taprow'));
      }
      R.read = readout(); ws.appendChild(R.read);
      R.sounding = function (wm) { return wm + 12; };
      R.feed = function (f, clarity, rms) { // pitch reading -> coach
        var mm = lab.music(), tgt = R.sounding(R.target), tol = mm.tolerance || 15;
        if (!(f > 0) || clarity < 0.85) { R.show(null); return; }
        var midi = hzToMidi(f, mm.a4), dev = (midi - tgt) * 100, near = Math.round(midi) - 12;
        var jump = dev > 900 && dev < 1500;
        R.hist.push(midi); if (R.hist.length > 30) R.hist.shift();
        var spread = 0; if (R.hist.length > 8) { var mean = R.hist.reduce(function (a, b) { return a + b; }, 0) / R.hist.length; spread = Math.sqrt(R.hist.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / R.hist.length) * 100; }
        var nearKey = recKey(near), inSet = R.notes().indexOf(near) >= 0;
        if (inSet && Math.abs((midi - 12 - near) * 100) < 35) { if (!R.got[nearKey]) { R.got[nearKey] = 1; lab.refresh(); } }
        if (Math.abs(dev) < 50) { R.lastDev = dev; R.inTune = Math.abs(dev) <= tol; }
        R.show({ dev: dev, near: near, jump: jump, wobbly: spread > 25, tol: tol, f: f });
      };
      R.show = function (x) {
        var nd = R.needle.querySelector('i');
        if (!x) { R.needle.classList.remove('ml-ok2', 'ml-off2'); return; }
        var d = clamp(x.dev, -50, 50);
        nd.style.left = (50 + d) + '%';
        R.needle.setAttribute('aria-valuenow', String(Math.round(d)));
        var ok = Math.abs(x.dev) <= x.tol;
        R.needle.classList.toggle('ml-ok2', ok); R.needle.classList.toggle('ml-off2', !ok);
        var txt = x.jump ? 'Squeal! That jumped up about an octave: use less air.' : Math.abs(x.dev) > 60 ? 'You are playing ' + midiName(x.near, { noOct: true }) + ' (written). Target: ' + midiName(R.target, { noOct: true }) + '.' : ok ? 'In tune: ' + midiName(R.target, { noOct: true }) : (x.dev > 0 ? 'Sharp by ' : 'Flat by ') + Math.abs(Math.round(x.dev)) + ' cents';
        if (x.wobbly && !x.jump) txt += ' · wobbly: check the holes are sealed';
        if (R.live.textContent !== txt) R.live.textContent = txt;
      };
      R.loop = function () {
        if (!R.running) return;
        var an = R.mic ? ML.mic.state.an : A.analyser;
        if (an) { var td = new Float32Array(an.fftSize); an.getFloatTimeDomainData(td); var pr = detectPitch(td, A.ctx.sampleRate); R.feed(pr.f, pr.clarity, pr.rms); }
        R.raf = requestAnimationFrame(R.loop);
      };
      R.start = function () { if (!R.running) { R.running = true; R.raf = requestAnimationFrame(R.loop); } };
      R.stopMeter = function () { R.running = false; if (R.raf) cancelAnimationFrame(R.raf); };
      lab.on('stop', function () { if (!R.mic) setTimeout(function () { if (!lab.player.playing && !R.mic) R.stopMeter(); }, 500); });
      lab.on('end', function () { if (!R.mic) setTimeout(function () { if (!R.mic) R.stopMeter(); }, 500); });
      R.toggleMic = function () {
        if (R.mic) { ML.mic.stop(); R.mic = false; R.micBtn.textContent = 'Use my microphone'; R.live.textContent = 'Microphone off.'; R.stopMeter(); return; }
        R.live.textContent = 'Asking for the microphone…';
        ML.mic.start().then(function () { R.mic = true; R.micBtn.textContent = 'Turn the microphone off'; R.live.textContent = 'Microphone on: play ' + midiName(R.target, { noOct: true }) + '.'; lab.counts.mic = 1; lab.played({ src: 'mic' }); R.start(); })
          .catch(function (e) { R.live.textContent = 'No microphone (' + (e && e.name === 'NotAllowedError' ? 'permission refused' : 'not available') + '). Tap the notes to hear them instead.'; });
      };
      R.playNote = function (wm, cents, secs) {
        var ac = ctx(); if (!ac) return;
        lab.player.o.partState = null; lab.player.o.onBeat = null; lab.player.o.onFire = null; lab.player.o.warp = null; lab.player.o.noteOpts = { cents: cents || 0, a4: lab.music().a4 };
        lab.player.tempo = 60; lab.player.play([{ t: 0, d: secs || 1.6, m: R.sounding(wm), v: 0.75, inst: 'recorder' }], { len: (secs || 1.6) });
        lab.setPlaying(true); R.start();
      };
      R.pick = function (wm) { R.target = wm; R.hist = []; lab.bump('picks'); R.playNote(wm); R.got[recKey(wm)] = 1; lab.played({ note: recKey(wm) }); lab.refresh(); };
      R.sim = function (sm) { lab.bump('sims'); R.target = sm.note ? midiOf(sm.note) : R.target; R.hist = []; if (sm.play) { lab.playSpec(sm.play, { label: sm.l, inst: 'recorder', heard: { sim: sm.l } }); R.start(); } else { R.playNote(R.target + (sm.octave ? 12 * sm.octave : 0), sm.cents || 0, sm.secs); lab.played({ sim: sm.l }); } lab.say(sm.l); lab.refresh(); };
      R.demo = function () {
        var mm = lab.music();
        if (R.mode === 'playalong' || R.mode === 'improvise' || R.mode === 'rhythm') {
          var tempo = lab.v.tempo || mm.tempo || 80, tune = mm.tune ? build(mm.tune, { key: mm.key }) : { ev: [], len: 0 }, ev = [];
          var coach = mm.mode === 'improvise' ? [] : tune.ev.map(function (e) { var c = {}; for (var k in e) c[k] = e[k]; c.inst = 'recorder'; if (typeof c.m === 'number') c.m += 12; c.part = 'coach'; return c; });
          if (mm.partner) { var pr = build(mm.partner, { key: mm.key }); pr.ev.forEach(function (e) { var c = {}; for (var k in e) c[k] = e[k]; c.inst = c.inst || 'recorder'; if (typeof c.m === 'number') c.m += 12; c.t += lab.v.gap !== undefined ? lab.v.gap : (mm.gap || 0); c.part = 'partner'; ev.push(c); }); }
          if (mm.backing) { var bk = build(mm.backing, { key: mm.key }); bk.ev.forEach(function (e) { e.part = 'backing'; ev.push(e); }); }
          var len = Math.max(tune.len + (mm.gap || 0), mm.backing ? build(mm.backing).len : 0, mm.partner ? build(mm.partner).len + (lab.v.gap || mm.gap || 0) : 0) || 8;
          var bpb = mm.beatsPerBar || 4;
          if (mm.click !== false) for (var b = 0; b < len; b += 1) ev.push({ t: b, d: 0.05, m: b % bpb === 0 ? 'clickhi' : 'click', v: 0.35, part: 'click' });
          ev = ev.concat(coach);
          lab.player.o.partState = { coach: { gain: mm.coachOn === false ? 0 : 1 } }; lab.player.o.noteOpts = null; lab.player.o.warp = null; lab.player.o.onFire = function (e) { if (e.part === 'coach' || (mm.mode === 'improvise' && e.part === 'backing' && false)) { R.target = e.m - 12; } };
          lab.player.o.onBeat = function (bb) { R.beat(bb, bpb); };
          lab.player.tempo = tempo; lab.player.play(ev, { len: len, loop: mm.loop ? [0, len] : null });
          lab.setPlaying(true); lab.played(); R.start(); lab.say('Playing along at ' + tempo);
        } else if (R.mode === 'trill') {
          var up = midiOf(mm.upper || 'B4'), lo = midiOf(mm.lower || 'A4'), sp2 = lab.v.speed || mm.speed || 6, ev2 = [], n = Math.round(sp2 * 2);
          for (var i = 0; i < n; i++) ev2.push({ t: i / sp2, d: 1 / sp2 * 0.95, m: (i % 2 ? lo : up) + 12, v: 0.7, inst: 'recorder' });
          ev2.push({ t: n / sp2, d: 0.6, m: lo + 12, v: 0.7, inst: 'recorder' });
          lab.player.o.onBeat = null; lab.player.o.onFire = function (e) { R.trillHl(e.m - 12 === up); }; lab.player.o.partState = null; lab.player.o.noteOpts = null;
          lab.player.tempo = 60; lab.player.play(ev2, { len: n / sp2 + 0.6 }); lab.setPlaying(true); lab.played({ speed: sp2 }); R.swaps = n;
        } else R.playNote(R.target);
      };
      R.beat = function (b, bpb) { if (!R.lights) return; var k = Math.floor(b) % bpb; if (R.lastK === k) return; R.lastK = k; R.lights.innerHTML = ''; for (var i = 0; i < bpb; i++) R.lights.appendChild(h('span', { class: 'ml-bl' + (i === k ? ' ml-on' : '') })); };
      R.trillHl = function (upper) { var mm = lab.music(); R.charts.innerHTML = ''; var lo = midiOf(mm.lower || 'A4'), up = midiOf(mm.upper || 'B4'); R.charts.appendChild(h('div', { class: 'ml-recc' }, [fingerChart(REC_FING[recKey(upper ? up : lo)], { name: midiName(upper ? up : lo, { noOct: true }), hl: mm.finger ? String(mm.finger) : null })])); };
      R.tune = function () { // reference A (sounding A5) + the student's simulated A, offset by the head joint
        var mm = lab.music(), off = (lab.v.headjoint !== undefined ? lab.v.headjoint : (mm.offset || 20));
        lab.player.o.partState = null; lab.player.o.onBeat = null; lab.player.o.onFire = null; lab.player.o.noteOpts = null; lab.player.o.warp = null;
        var ev = [{ t: 0, d: 4, m: 81, v: 0.55, inst: 'sine', o: { cents: 0 } }, { t: 0, d: 4, m: 81, v: 0.55, inst: 'recorder', o: { cents: off } }];
        if (mm.reference === false) ev.shift();
        lab.player.tempo = 60; lab.player.play(ev, { len: 4 }); lab.setPlaying(true); lab.played({ offset: off }); R.target = 69;
        R.show({ dev: off, near: 69, tol: mm.tolerance || 10 }); R.lastDev = off; R.inTune = Math.abs(off) <= (mm.tolerance || 10);
        lab.refresh();
      };
      lab.on('change', function (c) { if (R.mode === 'tune' && c.id === 'headjoint') { if (lab.player.playing) R.tune(); else { R.show({ dev: c.v, near: 69, tol: lab.music().tolerance || 10 }); R.lastDev = c.v; R.inTune = Math.abs(c.v) <= (lab.music().tolerance || 10); } } if (c.id === 'tempo' && lab.player.playing) lab.player.setTempo(c.v); });
      lab.on('reset', function () { R.got = {}; R.hist = []; R.target = midiOf(lab.music().target || (lab.music().notes || ['G4'])[0]); });
    },
    update: function (lab) {
      var R = lab.rec, m = lab.music();
      if (R.mode !== 'trill' || !lab.player.playing) {
        R.charts.innerHTML = '';
        var list = R.mode === 'trill' ? [midiOf(m.lower || 'A4'), midiOf(m.upper || 'B4')] : R.notes();
        list.forEach(function (wm) {
          var key = recKey(wm), f = REC_FING[key], name = midiName(wm, { noOct: true, flats: m.flats });
          var b = h('button', { type: 'button', class: 'ml-recc' + (R.target === wm ? ' ml-sel' : '') + (R.got[key] ? ' ml-got' : ''), 'aria-label': 'Note ' + name + ': fingering ' + (f || 'not in chart') + '. Play it', 'aria-pressed': String(R.target === wm) }, [fingerChart(f, { name: name, label: name + ' fingering' })]);
          b.addEventListener('click', function () { R.pick(wm); });
          R.charts.appendChild(b);
        });
      }
      if (R.pads && !R.pads.childNodes.length) (m.backingNotes || []).forEach(function (n) { R.pads.appendChild(chip(n, function () { var wm = midiOf(n); shot(wm + 12, 0.8, { inst: 'recorder', exclusive: false, keepPlayers: true }); R.target = wm; lab.bump('pads'); R.start(); lab.refresh(); })); });
      var rd = [['Target (written)', midiName(R.target, { noOct: true, flats: m.flats }) + ' · sounds ' + Math.round(hz(R.target + 12, m.a4)) + ' Hz']];
      if (R.mode === 'notes') rd.push(['Notes done', Object.keys(R.got).length + ' of ' + R.notes().length]);
      if (R.mode === 'tune' && R.lastDev !== undefined) rd.push(['Beats (wobbles) per second', (Math.abs(880 * (Math.pow(2, R.lastDev / 1200) - 1))).toFixed(1), R.inTune ? 'ml-good' : '']);
      if (R.mode === 'trill') rd.push(['Swaps per second', lab.v.speed || m.speed || 6]);
      rd.push(['Microphone', R.mic ? 'on' : 'off (tap notes to hear them)']);
      R.read.set(rd);
    },
    vars: function (lab) { var R = lab.rec; return { held: R.held || 0, holdOk: !!R.holdOk, notesDone: Object.keys(R.got).length, mic: R.mic, inTune: !!R.inTune, dev: R.lastDev === undefined ? 99 : Math.round(R.lastDev), target: midiName(R.target) }; },
    check: function (cfg, errs) { var m = cfg.music || {}; if (['notes', 'playalong', 'tune', 'trill', 'improvise', 'rhythm'].indexOf(m.mode || 'notes') < 0) errs.push('music.mode must be notes, playalong, tune, trill, improvise or rhythm'); (m.notes || []).forEach(function (n) { if (!REC_FING[recKey(midiOf(n) || 0)]) errs.push('no fingering for "' + n + '" (range C4-D6, written)'); }); }
  });
  ML.REC_FING = REC_FING; ML.fingerChart = fingerChart;

  /* ------------------------------------------------------------------ mounting and the public API */
  function findInline(el) {
    var sc = el.querySelector('script[type="application/json"]');
    return sc ? JSON.parse(sc.textContent) : null;
  }
  function start(el, cfg) {
    try {
      if (!cfg.template) cfg.template = el.getAttribute('data-template');
      if (!cfg.id) cfg.id = el.getAttribute('data-id') || '';
      var lab = new Lab(el, cfg);
      Array.prototype.forEach.call(el.querySelectorAll('.ml-fallback, .ml-pending'), function (x) { x.parentNode.removeChild(x); });
      el.appendChild(lab.box);
      el.classList.add('ml-live');
      el._mlLab = lab;
      return lab;
    } catch (e) {
      err((cfg && cfg.id) + ': ' + e.message);
      if (!el.querySelector('.ml-fallback')) el.appendChild(h('p', { class: 'ml-pending', text: 'This lab could not start here.' }));
      return null;
    }
  }
  function mount(el) {
    if (el._mlLab || el._mlPending) return el._mlLab;
    var cfg = null;
    try { cfg = findInline(el); } catch (e) { err('bad inline config: ' + e.message); }
    if (cfg) return start(el, cfg);
    var url = el.getAttribute('data-config');
    if (url && window.fetch) {
      el._mlPending = true;
      fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (c) { el._mlPending = false; start(el, c); })
        .catch(function (e) { el._mlPending = false; warn('could not load ' + url + ': ' + e.message); });
    }
    return null;
  }
  // lazy: a lab is built when it nears the viewport (cheap first paint on phones)
  function mountAll(root) {
    var els = Array.prototype.slice.call((root || document).querySelectorAll('.ml-lab'));
    if (!('IntersectionObserver' in window) || (root && root.nodeType === 1 && root.hasAttribute && root.hasAttribute('data-eager')) || document.documentElement.hasAttribute('data-ml-eager') || window.MusicLabsEager) { els.forEach(mount); return; }
    var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); mount(en.target); } }); }, { rootMargin: '600px 0px' });
    els.forEach(function (el) { if (!el._mlLab) io.observe(el); });
  }
  // structural check of a config against its template schema (also used by tools/check_config.js)
  function validate(cfg) {
    var errs = [], t = TEMPLATES[cfg && cfg.template];
    if (!cfg || typeof cfg !== 'object') return ['config is not an object'];
    if (!t) return ['unknown template: ' + (cfg && cfg.template)];
    var P = cfg.predict;
    if (!P || !P.q) errs.push('predict.q is missing');
    if (P && (!P.options || P.options.length < 2)) errs.push('predict.options needs 2-4 options');
    if (P && P.options && !P.options.some(function (o) { return o.k === P.correct; })) errs.push('predict.correct "' + (P && P.correct) + '" is not an option key');
    if (P && P.options) P.options.forEach(function (o) { if (!o.k || !o.s) errs.push('each option needs k and s'); if (o.k !== P.correct && !o.fb) errs.push('option ' + o.k + ' has no feedback (fb)'); });
    if (!cfg.task) errs.push('task is missing');
    if (!cfg.title) errs.push('title is missing');
    var ids = {};
    (cfg.controls || []).forEach(function (c) {
      if (!c.id) errs.push('a control has no id'); if (ids[c.id]) errs.push('duplicate control id ' + c.id); ids[c.id] = 1;
      if (['range', 'seg', 'toggle', 'select', 'button'].indexOf(c.type) < 0) errs.push('control ' + c.id + ': type must be range, seg, toggle, select or button');
      if (c.type === 'range' && (typeof c.min !== 'number' || typeof c.max !== 'number')) errs.push('control ' + c.id + ': range needs min and max');
      if ((c.type === 'seg' || c.type === 'select') && (!c.options || !c.options.length)) errs.push('control ' + c.id + ': needs options [{v, l}]');
      if (c.play) try { build(c.play, {}); } catch (e) { errs.push('control ' + c.id + ' play: ' + e.message); }
      if (c.if) try { compile(c.if); } catch (e) { errs.push('control ' + c.id + ' if: ' + e.message); }
    });
    if (cfg.target && cfg.target.expr) try { compile(cfg.target.expr); } catch (e) { errs.push('target.expr: ' + e.message); }
    if (cfg.target && !cfg.target.do) errs.push('target.do is missing (tell the student what to do)');
    if (t.check) t.check(cfg, errs);
    // every music spec must parse
    (function walk(o, path) {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { o.forEach(function (x, i) { walk(x, path + '[' + i + ']'); }); return; }
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if ((k === 'abc' || k === 'notes') && typeof v === 'string') { try { if (k === 'abc') parseABC(v); else parseNotes(v); } catch (e) { errs.push(path + '.' + k + ': ' + e.message); } }
        if (k === 'chords' && typeof v === 'string') { try { chordList(v, parseKey(o.key || (cfg.music && cfg.music.key) || 'C'), 1); } catch (e) { errs.push(path + '.chords: ' + e.message); } }
        if (k === 'play' && typeof v === 'string') { try { build(v); } catch (e) { errs.push(path + '.play: ' + e.message); } }
        walk(v, path + '.' + k);
      });
    })(cfg, 'cfg');
    return errs;
  }
  var API = {
    version: VERSION, mount: mount, mountAll: mountAll, stopAll: stopAll, playMidi: playMidi, play: playSpec, renderOffline: renderOffline,
    templates: TEMPLATES, register: register, validate: validate, theory: ML.theory, parseABC: parseABC, parseNotes: parseNotes, build: build, expr: ML.expr,
    setVolume: setVolume, get volume() { return A.volume; }, _stats: A.stats, _audio: A, _ml: ML
  };
  if (isBrowser) {
    window.MusicLabs = API;
    document.addEventListener('ml:clip-start', function () { PLAYERS.slice().forEach(function (p) { p.stop(); }); stopShots(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && PLAYERS.length) stopAll(); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mountAll(); });
    else mountAll();
  } else if (typeof module !== 'undefined') module.exports = API;
})();
