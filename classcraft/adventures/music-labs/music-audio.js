/*! music-audio.js: one audio player for aistudymethod.com music pages (CONTRACT §2).
 * <div class="mus-audio" data-src="hosted:<file> | youtube:<id> | render:<ID>/D<n>" data-label="…" data-start="s" data-end="s" data-id="A3"
 *      [data-query="…"]><p class="mus-without">Without audio: …</p></div>
 * One clip plays at a time across the page; a clip stops when a music lab starts (event ml:lab-start) and labs stop when a
 * clip starts (ml:clip-start). YouTube loads lazily (youtube-nocookie.com) only after a click. Never a broken embed:
 * a missing clip shows a pending state and the "Without audio" stem.
 * Paths: window.MUSIC_AUDIO_BASE = {hosted, render, labs} (defaults are relative to this script:
 * music-audio/<file stem>.mp3 (any source extension in hosted:<file> is replaced by .mp3), music-diagrams/<ID>/D<n>.mid, music-labs/music-labs.js).
 */
(function () {
  'use strict';
  if (window.MusicAudio) return;
  var SCRIPT = document.currentScript && document.currentScript.src || '';
  var DIR = SCRIPT ? SCRIPT.replace(/[^/]*$/, '') : '';
  function base(k) {
    var b = window.MUSIC_AUDIO_BASE || {};
    if (b[k]) return b[k];
    return DIR + { hosted: 'music-audio/', render: 'music-diagrams/', labs: 'music-labs/music-labs.js' }[k];
  }
  var all = [], uid = 0;
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v === null || v === undefined || v === false) return; if (k === 'text') el.textContent = v; else if (k === 'class') el.className = v; else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else el.setAttribute(k, v); });
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function fmt(t) { t = Math.max(0, t || 0); var m = Math.floor(t / 60), s = Math.floor(t - m * 60); return m + ':' + (s < 10 ? '0' : '') + s; }
  function num(x) { var v = parseFloat(x); return isFinite(v) ? v : null; }
  function stopOthers(me) { all.forEach(function (p) { if (p !== me) p.pause(); }); }
  document.addEventListener('ml:lab-start', function () { all.forEach(function (p) { p.pause(); }); });
  // ---- YouTube iframe API (lazy, once)
  var YTP = null;
  function loadYT() {
    if (YTP) return YTP;
    YTP = new Promise(function (res, rej) {
      if (window.YT && window.YT.Player) { res(window.YT); return; }
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) try { prev(); } catch (e) { /* ignore */ } res(window.YT); };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
      s.onerror = function () { YTP = null; rej(new Error('YouTube could not load')); };
      document.head.appendChild(s);
      setTimeout(function () { if (!(window.YT && window.YT.Player)) rej(new Error('YouTube timed out')); }, 15000);
    });
    return YTP;
  }
  // ---- the music-labs engine (for render: sources), loaded lazily
  var LABS = null;
  function loadLabs() {
    if (window.MusicLabs) return Promise.resolve(window.MusicLabs);
    if (LABS) return LABS;
    LABS = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = base('labs'); s.onload = function () { window.MusicLabs ? res(window.MusicLabs) : rej(new Error('engine missing')); }; s.onerror = function () { LABS = null; rej(new Error('engine could not load')); }; document.head.appendChild(s); });
    return LABS;
  }
  function Clip(el) {
    this.el = el; this.id = ++uid;
    var src = el.getAttribute('data-src') || '', m = /^(hosted|youtube|render):(.*)$/.exec(src);
    this.kind = m ? m[1] : 'none'; this.ref = m ? m[2].trim() : '';
    this.label = el.getAttribute('data-label') || el.getAttribute('data-query') || 'Listening clip';
    this.start = num(el.getAttribute('data-start')); this.end = num(el.getAttribute('data-end'));
    this.query = el.getAttribute('data-query') || '';
    this.state = 'idle';
    this.build();
    all.push(this);
  }
  Clip.prototype.build = function () {
    var self = this, el = this.el;
    this.without = el.querySelector('.mus-without');
    this.btn = h('button', { type: 'button', class: 'mus-btn', 'aria-pressed': 'false', 'aria-label': 'Play: ' + this.label }, [h('span', { class: 'mus-ico', 'aria-hidden': 'true' })]);
    this.btn.addEventListener('click', function () { self.toggle(); });
    this.title = h('span', { class: 'mus-label', text: this.label });
    this.time = h('span', { class: 'mus-time', 'aria-hidden': 'true' });
    this.bar = h('span', { class: 'mus-prog', role: 'progressbar', 'aria-label': 'Position in the clip', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, [h('i')]);
    this.status = h('span', { class: 'mus-status', 'aria-live': 'polite' });
    this.box = h('div', { class: 'mus-box' }, [this.btn, h('span', { class: 'mus-main' }, [this.title, h('span', { class: 'mus-row' }, [this.bar, this.time])]), this.status]);
    el.insertBefore(this.box, el.firstChild);
    this.media = h('div', { class: 'mus-media' }); el.appendChild(this.media);
    el.classList.add('mus-ready');
    // pending states that need no network check
    if (this.kind === 'youtube' && !/^[\w-]{6,}$/.test(this.ref)) this.pending(this.query ? 'Listening clip coming soon: ' + this.query : 'Listening clip coming soon.');
    else if (this.kind === 'none') this.pending('Listening clip coming soon.');
    else if (this.kind === 'hosted' && this.start === null) this.note('Clip timing to come: plays from the start.');
    if (this.without && this.state !== 'pending') this.without.hidden = true;
  };
  Clip.prototype.note = function (t) { this.status.textContent = t; };
  Clip.prototype.pending = function (t) {
    this.state = 'pending'; this.el.classList.add('mus-pending');
    this.btn.disabled = true; this.btn.setAttribute('aria-label', 'Not available yet: ' + this.label);
    this.status.textContent = t;
    if (this.without) this.without.hidden = false;
    this.el.dispatchEvent(new CustomEvent('mus:pending', { bubbles: true, detail: { id: this.el.getAttribute('data-id') } }));
  };
  Clip.prototype.fail = function (t) {
    this.setPlaying(false);
    this.pending(t || 'This clip could not play here.');
  };
  Clip.prototype.toggle = function () { if (this.state === 'playing' || this.state === 'loading') this.pause(); else this.play(); };
  Clip.prototype.setPlaying = function (on) {
    this.state = on ? 'playing' : (this.state === 'pending' ? 'pending' : 'idle');
    this.btn.setAttribute('aria-pressed', String(!!on)); this.btn.setAttribute('aria-label', (on ? 'Pause: ' : 'Play: ') + this.label);
    this.el.classList.toggle('mus-playing', !!on);
  };
  Clip.prototype.progress = function (t, total) {
    var st = this.start || 0, en = this.end || total || 0, len = Math.max(0.01, en - st), p = Math.max(0, Math.min(1, (t - st) / len));
    this.bar.firstChild.style.width = (p * 100) + '%'; this.bar.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    this.time.textContent = fmt(t - st) + (en ? ' / ' + fmt(len) : '');
  };
  Clip.prototype.play = function () {
    if (this.state === 'pending') return;
    stopOthers(this);
    if (window.MusicLabs && this.kind !== 'render') window.MusicLabs.stopAll();
    document.dispatchEvent(new CustomEvent('ml:clip-start', { detail: { id: this.el.getAttribute('data-id'), kind: this.kind } }));
    this[this.kind] ? this[this.kind]() : this.fail();
  };
  Clip.prototype.pause = function () {
    if (this.audio) this.audio.pause();
    if (this.yt && this.yt.pauseVideo) try { this.yt.pauseVideo(); } catch (e) { /* not ready */ }
    if (this.rh) { try { this.rh.stop(); } catch (e) { /* done */ } this.rh = null; }
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.state !== 'pending') this.setPlaying(false);
  };
  Clip.prototype.hosted = function () {
    var self = this;
    if (!this.audio) {
      var f = this.ref, url = /^https?:|\//.test(f) ? f : base('hosted') + f.replace(/\.(ogg|oga|opus|flac|wav|mp3|m4a|aac)$/i, '') + '.mp3';  // hosted:<file> -> music-audio/<stem>.mp3
      var a = this.audio = new Audio(); a.preload = 'none'; a.src = url;
      a.addEventListener('timeupdate', function () { self.progress(a.currentTime, a.duration); if (self.end !== null && a.currentTime >= self.end) { a.pause(); a.currentTime = self.start || 0; } });
      a.addEventListener('pause', function () { if (self.state !== 'pending') self.setPlaying(false); });
      a.addEventListener('playing', function () { self.setPlaying(true); self.note(''); });
      a.addEventListener('ended', function () { self.setPlaying(false); });
      a.addEventListener('error', function () { self.fail('Recording coming soon.'); });
    }
    var a2 = this.audio;
    this.state = 'loading'; this.note('Loading…');
    var go = function () { if (self.start !== null && (a2.currentTime < self.start || (self.end !== null && a2.currentTime >= self.end))) try { a2.currentTime = self.start; } catch (e) { /* later */ } var p = a2.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') { self.setPlaying(false); self.note('Press play again.'); } else self.fail('Recording coming soon.'); }); };
    if (a2.readyState >= 1) go(); else { a2.addEventListener('loadedmetadata', go, { once: true }); a2.load(); }
  };
  Clip.prototype.youtube = function () {
    var self = this;
    if (this.yt && this.yt.playVideo) { try { this.yt.seekTo(this.start || 0, true); this.yt.playVideo(); } catch (e) { /* ignore */ } return; }
    this.state = 'loading'; this.note('Loading the video…');
    var holder = h('div', { class: 'mus-yt' }, [h('div', { id: 'mus-yt-' + this.id })]); this.media.appendChild(holder);
    loadYT().then(function (YT) {
      self.yt = new YT.Player('mus-yt-' + self.id, {
        host: 'https://www.youtube-nocookie.com', videoId: self.ref, width: '100%', height: '100%',
        playerVars: { start: Math.floor(self.start || 0), end: self.end ? Math.ceil(self.end) : undefined, rel: 0, modestbranding: 1, playsinline: 1, autoplay: 1 },
        events: {
          onReady: function (e) { self.note(''); try { e.target.playVideo(); } catch (x) { /* ignore */ } },
          onStateChange: function (e) {
            if (e.data === 1) { stopOthers(self); document.dispatchEvent(new CustomEvent('ml:clip-start', { detail: { kind: 'youtube' } })); self.setPlaying(true); if (!self.timer) self.timer = setInterval(function () { try { self.progress(self.yt.getCurrentTime(), self.yt.getDuration()); } catch (x) { /* ignore */ } }, 400); }
            else if (e.data === 2 || e.data === 0) { self.setPlaying(false); if (self.timer) { clearInterval(self.timer); self.timer = null; } }
          },
          onError: function () { holder.remove(); self.fail('This video is not available: listening clip coming soon.'); }
        }
      });
    }).catch(function () { holder.remove(); self.fail('The video could not load here.'); });
  };
  Clip.prototype.render = function () {
    var self = this, m = /^([^/]+)\/([AD]\d+[a-z]?)$/.exec(this.ref);
    if (!m) { this.fail('Sound coming soon.'); return; }
    var dir = base('render') + m[1] + '/', mid = dir + m[2] + '.mid';
    this.state = 'loading'; this.note('Preparing the sound…');
    loadLabs().then(function (ML) {
      return fetch(dir + 'audio.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (aj) {
        var info = aj[m[2]] || {}, url = info.midi ? dir + info.midi : mid;
        if (self.state !== 'loading') return null;
        return ML.playMidi(url, { tempo: info.tempo, instrument: info.instruments, start: self.start || 0, end: self.end || undefined, onEnd: function () { self.rh = null; self.setPlaying(false); if (self.timer) clearInterval(self.timer); } });
      });
    }).then(function (hd) {
      if (!hd) return;
      self.rh = hd; self.setPlaying(true); self.note('');
      var t0 = Date.now();
      self.timer = setInterval(function () { self.progress((self.start || 0) + (Date.now() - t0) / 1000, (self.start || 0) + hd.length); }, 250);
    }).catch(function () { self.fail('Sound coming soon.'); });
  };
  document.addEventListener('ml:stopped', function () { all.forEach(function (p) { p.pause(); }); });
  function mountAll(root) { Array.prototype.forEach.call((root || document).querySelectorAll('.mus-audio:not(.mus-ready)'), function (el) { try { el._mus = new Clip(el); } catch (e) { if (window.console) console.error('[music-audio] ' + e.message); } }); }
  window.MusicAudio = { mountAll: mountAll, stopAll: function () { all.forEach(function (p) { p.pause(); }); }, clips: all };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mountAll(); }); else mountAll();
})();
