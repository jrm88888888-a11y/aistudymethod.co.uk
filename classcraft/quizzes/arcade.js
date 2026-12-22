/* ==========================================================================
   ARCADE — shared engine for Velvet Study quiz games.
   Zero dependencies. Exposes a single global: window.Arcade

   API
   ---
   Arcade.escapeHtml(s)                  HTML-escape any value
   Arcade.shuffle(arr)                   Fisher-Yates, returns new array
   Arcade.fetchSpecJson(stem, dir)       spec fetch with colon-stem fallback
   Arcade.dayNumber()                    days since epoch (daily seeds)
   Arcade.seededShuffle(arr, seed)       deterministic shuffle (mulberry32)

   Arcade.figureHtml(item)               <figure class="ar-fig"> for item.figure
                                         {svg, alt}, or '' — SVG is trusted
                                         first-party content (scripts stripped)
   Arcade.statementHtml(item, spec)      muted "IB guide A.1.3 — text" line (or "<specLabel>: text") from
                                         item.specStatementText, or '' (spec is
                                         optional: resolves a bare code via
                                         spec.specStatements)
   Arcade.feedbackHtml(item, chosenIdx)  after-answer block for an MCQ item:
                                         wrong-option rationale, answer
                                         rationale (explain), working, statement
                                         line; '' when the item carries none.
                                         item.rationales must align with the
                                         option order the caller rendered.

   Arcade.sfx.correct(streak) .wrong() .click() .tick() .timeup() .coin()
             .riser() .fanfare() .swoosh() .heartbeat()
   Arcade.sfx.muted                      getter/setter, persisted
   Arcade.mountMuteButton()              floating 🔊/🔇 toggle

   Arcade.confettiBurst(opts)            one burst {x, y, count, colors}
   Arcade.confettiRain(ms)               celebratory rain for ms
   Arcade.shake()                        full-page shake
   Arcade.popText(text, x, y, color)     floating "+100" at viewport coords
   Arcade.popTextOver(el, text, color)   same, centred over an element
   Arcade.flashMsg(text, color)          big centre-screen word (NICE! / OOF)
   Arcade.streakCall(n)                  flashMsg for streak milestones
   Arcade.countUp(el, to, ms, suffix)    animated number
   Arcade.vibrate(pattern)               navigator.vibrate, safe no-op

   Arcade.timer(fillEl, ms, cb)          countdown bar; ms=Infinity → no clock
   Arcade.readMs(texts, minMs)           per-question clock sized to the words
                                         on screen (200 wpm + 2 s) × pace
   Arcade.feedbackMs(texts, minMs)       reading floor for auto-advancing feedback
   Arcade.readPace                       'standard' | 'extra' | 'untimed' (persisted)
   Arcade.mountPaceButton()              floating ⏱ toggle (auto-mounted by readMs)
   Arcade.readyThen(fn, {title, text})   "Ready? ▶ Start" card; fn runs on Start
   Arcade.readingSummary()/flushReading() per-run reading telemetry; one Plausible
                                         "Arcade reading" event per finished run

   Arcade.grade(pct) -> {letter, cls, line}
   Arcade.renderEndCard(container, opts) shareable results card; wires buttons
       opts: {gameName, gameEmoji, topic, meta, pct, statHtml(optional),
              big, bigLabel, rows:[{v,l}], emojiGrid, bestKey, bestValue,
              insight, shareLines:[...], onAgain, hot(bool),
              missed:[{q,a,why?,ask?}|{term,def}], missedListed(bool), onDrill(fn)}
   Arcade.drill(items, {gameName, onAgain})  self-check run over missed items
   Arcade.playMode(on) / Arcade.isPhone() phone header collapse during a run
   Arcade.makeMasker(items) -> mask(text, term)  hide a term inside its own clue
   Arcade.maskTerm(text, term)           one-off form of the above
   Arcade.defOptionMasker(concepts) -> f(optionText)  same, for definition options
   ========================================================================== */
(function () {
  'use strict';
  const Arcade = {};

  /* ---------------- utils ------------------------------------------------ */
  Arcade.escapeHtml = function (s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  Arcade.shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function mulberry32(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  Arcade.seededShuffle = function (arr, seed) {
    const rnd = mulberry32(seed);
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  Arcade.dayNumber = function () { return Math.floor(Date.now() / 86400000); };

  /* ---------------- figures, spec statements, MCQ feedback ---------------
     Generated science content (IB Physics first) attaches to each item:
       figure            {svg, alt}   inline SVG using currentColor + --fig-* vars
       specStatementText / specStatement   the guide statement it assesses
       working           worked solution, plain text with Unicode notation
       rationales        per-option explanations, aligned with `options`
     Every helper returns '' when the item lacks the field, so non-science
     content renders exactly as before. */
  const E = Arcade.escapeHtml;

  Arcade.figureHtml = function (item) {
    const fig = item && item.figure;
    if (!fig || !fig.svg) return '';
    // First-party SVG, inserted unescaped; scripts stripped defensively.
    const svg = String(fig.svg).replace(/<script[\s\S]*?<\/script\s*>/gi, '').replace(/<script/gi, '');
    return '<figure class="ar-fig" role="img" aria-label="' + E(fig.alt || '') + '">' + svg + '</figure>';
  };

  Arcade.statementHtml = function (item, spec) {
    if (!item) return '';
    let code = item.specStatement || '';
    let text = item.specStatementText || '';
    if (!text && code && spec && Array.isArray(spec.specStatements)) {
      const s = spec.specStatements.find(x => x && x.code === code);
      if (s) text = s.text || '';
    }
    if (!text) return '';
    // KS3 items carry specLabel ("KS3 programme of study"); their statement codes
    // are internal, so they are not shown. IB items keep the default label + code.
    const label = item.specLabel || (spec && spec.specLabel) || '';
    if (label) return '<p class="ar-spec">' + E(label) + ': ' + E(text) + '</p>';
    return '<p class="ar-spec">IB guide ' + (code ? '<span class="ar-spec-code">' + E(code) + '</span> — ' : '')
      + E(text) + '</p>';
  };

  Arcade.feedbackHtml = function (item, chosenIdx) {
    if (!item) return '';
    const rats = Array.isArray(item.rationales) && item.rationales.length ? item.rationales : null;
    // Only items carrying the richer science fields get this block; a plain
    // MCQ with just `explain` keeps its game's own one-line feedback.
    if (!rats && !item.working && !item.specStatementText) return '';
    const correctIdx = Array.isArray(item.options)
      ? item.options.findIndex(o => Array.isArray(o) ? (String(o[1]) === '1' || o[1] === true) : !!(o && o.correct))
      : -1;
    const wrongPick = chosenIdx != null && chosenIdx >= 0 && chosenIdx !== correctIdx;
    let html = '';
    if (wrongPick && rats && rats[chosenIdx]) {
      html += '<p class="ar-fb-why"><strong>Why that’s wrong:</strong> ' + E(rats[chosenIdx]) + '</p>';
    }
    if (item.explain) html += '<p class="ar-fb-ans"><strong>Answer:</strong> ' + E(item.explain) + '</p>';
    if (item.working) {
      html += '<details class="ar-working" open><summary>Working</summary><pre>' + E(item.working) + '</pre></details>';
    }
    html += Arcade.statementHtml(item);
    return html ? '<div class="ar-fb">' + html + '</div>' : '';
  };

  /* Last-mission breadcrumb — the arcade lobby records the launched game here
     so it can offer a one-tap CONTINUE chip on the next visit. Best-effort:
     storage failures are swallowed, a launch must never be blocked. */
  /* ── Analytics ──────────────────────────────────────────────────────────
     Fire-and-forget. Never blocks a launch, never throws, never retries.
     `synthetic` is NOT sent from here — the server decides that from a header
     the browser does not have, so real and phantom traffic stay separable. */
  Arcade.ANALYTICS_URL = 'https://aism-analytics-bm8gz.bunny.run';

  Arcade.sessionId = function () {
    try {
      let id = sessionStorage.getItem('aism-session');
      if (!id) {
        id = (crypto.randomUUID ? crypto.randomUUID()
             : String(Date.now()) + '-' + Math.random().toString(16).slice(2));
        sessionStorage.setItem('aism-session', id);
      }
      return id;
    } catch (e) { return null; }
  };

  Arcade.deviceType = function () {
    try {
      const w = Math.min(screen.width, screen.height);
      if (/Mobi|Android|iPhone/i.test(navigator.userAgent) && w < 768) return 'mobile';
      if (/iPad|Tablet|Android/i.test(navigator.userAgent)) return 'tablet';
      return 'desktop';
    } catch (e) { return ''; }
  };

  /* Campaign attribution: read once per session from the first URL that had
     it, so a TikTok link is still credited after the student navigates on. */
  Arcade.campaign = function () {
    try {
      const saved = sessionStorage.getItem('aism-campaign');
      if (saved) return JSON.parse(saved);
      const q = new URLSearchParams(location.search);
      let host = '';
      try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
      if (host && host.indexOf('aistudymethod.') > -1) host = '';   // internal, not a source
      const c = { utm_source: q.get('utm_source') || '', utm_campaign: q.get('utm_campaign') || '', referrer_host: host };
      sessionStorage.setItem('aism-campaign', JSON.stringify(c));
      return c;
    } catch (e) { return { utm_source: '', utm_campaign: '', referrer_host: '' }; }
  };

  Arcade.track = function (event, data) {
    try {
      if (!Arcade.ANALYTICS_URL || Arcade.ANALYTICS_URL.indexOf('PLACEHOLDER') > -1) return;
      const c = Arcade.campaign();
      const body = JSON.stringify(Object.assign({
        event: event,
        session_id: Arcade.sessionId(),
        device_id: (Arcade.lb && Arcade.lb.device) ? Arcade.lb.device() : null,
        device_type: Arcade.deviceType(),
        content_version: Arcade.CONTENT_VERSION || '',
        utm_source: c.utm_source, utm_campaign: c.utm_campaign,
        referrer_host: c.referrer_host,
      }, data || {}));
      const url = Arcade.ANALYTICS_URL + '/collect';
      // sendBeacon survives the page unload that follows a game launch.
      /* text/plain, NOT application/json: text/plain is a CORS-safelisted
         content type, so the request goes straight out with no preflight.
         application/json forces a preflight, which sendBeacon cannot perform
         reliably — the beacon reports success and the data silently never
         arrives. The server parses the body as JSON regardless of the header. */
      if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }))) return;
      fetch(url, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) { /* analytics must never break the arcade */ }
  };

  /* Last-mission breadcrumb — the arcade lobby records the launched game here
     so it can offer a one-tap CONTINUE chip on the next visit. Best-effort:
     storage failures are swallowed, a launch must never be blocked. */
  Arcade.logMission = function (mission) {
    try { localStorage.setItem('aism-last-mission', JSON.stringify(mission)); } catch (e) { /* no-op */ }
    Arcade.track('game_launch', {
      game: mission && mission.game, subject: mission && mission.subject,
      level: mission && mission.level, board: mission && mission.board,
      topic: mission && mission.topic, topic_label: mission && mission.topicLabel,
    });
  };

  // Some on-disk stems contain a colon the URL param drops. Try the plain
  // stem first, then every possible colon-insertion before a dash.
  Arcade.stemCandidates = function (stem) {
    const cands = [stem];
    for (let i = 0; i < stem.length; i++) {
      if (stem[i] === '-') cands.push(stem.slice(0, i) + ':' + stem.slice(i));
    }
    return cands;
  };
  /* Spec-stem aliases: the subjects.html catalog builder emits stems with
     double-dashes collapsed (e.g. "banking-finance"); the spec files on disk
     keep the full form ("banking--finance", sometimes with a colon). Map the
     catalog stem to the real filename so quiz-game links resolve. Generated
     from _specs/ + resources.js var S — 467 entries. */
  Arcade.SPEC_ALIASES = {"art-design-a-level-critical-contextual-studies-adventure-1":"art-design-a-level-critical--contextual-studies-adventure-1","art-design-a-level-curating-exhibitions-adventure-1":"art-design-a-level-curating--exhibitions-adventure-1","art-design-a-level-drawing-painting-adventure-1":"art-design-a-level-drawing--painting-adventure-1","art-design-a-level-ethics-theory-adventure-1":"art-design-a-level-ethics--theory-adventure-1","art-design-a-level-mixed-media-installation-adventure-1":"art-design-a-level-mixed-media--installation-adventure-1","art-design-a-level-modernism-avant-garde-adventure-1":"art-design-a-level-modernism--avant-garde-adventure-1","art-design-a-level-postmodern-contemporary-adventure-1":"art-design-a-level-postmodern--contemporary-adventure-1","art-design-gcse-3d-mixed-media-adventure-1":"art-design-gcse-3d--mixed-media-adventure-1","art-design-gcse-annotation-analysis-adventure-1":"art-design-gcse-annotation--analysis-adventure-1","art-design-gcse-drawing-composition-adventure-1":"art-design-gcse-drawing--composition-adventure-1","art-design-gcse-photography-digital-adventure-1":"art-design-gcse-photography--digital-adventure-1","art-design-gcse-sculpture-3d-adventure-1":"art-design-gcse-sculpture--3d-adventure-1","art-design-ks3-colour-tone-adventure-1":"art-design-ks3-colour--tone-adventure-1","art-design-ks3-composition-pattern-adventure-1":"art-design-ks3-composition--pattern-adventure-1","art-design-ks3-line-shape-form-adventure-1":"art-design-ks3-line-shape--form-adventure-1","astronomy-a-level-black-holes-relativity-adventure-1":"astronomy-a-level-black-holes--relativity-adventure-1","astronomy-a-level-compact-objects-stellar-remnants-adventure-1":"astronomy-a-level-compact-objects--stellar-remnants-adventure-1","astronomy-a-level-cosmology-big-bang-adventure-1":"astronomy-a-level-cosmology--big-bang-adventure-1","astronomy-a-level-detectors-multi-wavelength-astronomy-adventure-1":"astronomy-a-level-detectors--multi-wavelength-astronomy-adventure-1","astronomy-a-level-exoplanets-astrobiology-adventure-1":"astronomy-a-level-exoplanets--astrobiology-adventure-1","astronomy-a-level-galaxies-active-galactic-nuclei-adventure-1":"astronomy-a-level-galaxies--active-galactic-nuclei-adventure-1","astronomy-a-level-stars-stellar-evolution-adventure-1":"astronomy-a-level-stars--stellar-evolution-adventure-1","astronomy-a-level-stellar-spectra-hr-diagram-adventure-1":"astronomy-a-level-stellar-spectra--hr-diagram-adventure-1","astronomy-gcse-black-holes-exotic-objects-adventure-1":"astronomy-gcse-black-holes--exotic-objects-adventure-1","astronomy-gcse-celestial-sphere-coordinates-adventure-1":"astronomy-gcse-celestial-sphere--coordinates-adventure-1","astronomy-gcse-galaxies-universe-adventure-1":"astronomy-gcse-galaxies--universe-adventure-1","astronomy-gcse-light-distance-measurement-adventure-1":"astronomy-gcse-light--distance-measurement-adventure-1","astronomy-gcse-lunar-solar-eclipses-adventure-1":"astronomy-gcse-lunar--solar-eclipses-adventure-1","astronomy-gcse-solar-system-missions-adventure-1":"astronomy-gcse-solar-system--missions-adventure-1","astronomy-gcse-spectra-stellar-classification-adventure-1":"astronomy-gcse-spectra--stellar-classification-adventure-1","astronomy-gcse-stars-stellar-life-adventure-1":"astronomy-gcse-stars--stellar-life-adventure-1","astronomy-ks3-day-night-seasons-adventure-1":"astronomy-ks3-day-night--seasons-adventure-1","astronomy-ks3-earth-moon-sun-adventure-1":"astronomy-ks3-earth-moon--sun-adventure-1","astronomy-ks3-gravity-orbits-adventure-1":"astronomy-ks3-gravity--orbits-adventure-1","astronomy-ks3-phases-tides-adventure-1":"astronomy-ks3-phases--tides-adventure-1","astronomy-ks3-planets-moons-adventure-1":"astronomy-ks3-planets--moons-adventure-1","astronomy-ks3-solar-lunar-eclipses-adventure-1":"astronomy-ks3-solar--lunar-eclipses-adventure-1","astronomy-ks3-stars-constellations-adventure-1":"astronomy-ks3-stars--constellations-adventure-1","astronomy-ks3-telescopes-observing-adventure-1":"astronomy-ks3-telescopes--observing-adventure-1","biology-a-level-cells-transport-adventure-1":"biology-a-level-cells--transport-adventure-1","biology-a-level-dna-replication-protein-synthesis-adventure-1":"biology-a-level-dna-replication--protein-synthesis-adventure-1","biology-a-level-ecology-populations-adventure-1":"biology-a-level-ecology--populations-adventure-1","biology-a-level-energy-respiration-adventure-1":"biology-a-level-energy--respiration-adventure-1","biology-a-level-genetics-gene-expression-adventure-1":"biology-a-level-genetics--gene-expression-adventure-1","biology-a-level-population-genetics-evolution-adventure-1":"biology-a-level-population-genetics--evolution-adventure-1","biology-ibdp-evolution-biodiversity-adventure-1":"biology-ibdp-evolution--biodiversity-adventure-1","biology-ks3-cells-organisation-adventure-1":"biology-ks3-cells--organisation-adventure-1","biology-ks3-diet-digestion-adventure-1":"biology-ks3-diet--digestion-adventure-1","biology-ks3-ecology-environment-adventure-1":"biology-ks3-ecology--environment-adventure-1","biology-ks3-microscopy-cell-specialisation-adventure-1":"biology-ks3-microscopy--cell-specialisation-adventure-1","biology-ks3-photosynthesis-respiration-adventure-1":"biology-ks3-photosynthesis--respiration-adventure-1","biology-ks3-reproduction-puberty-adventure-1":"biology-ks3-reproduction--puberty-adventure-1","biology-ks3-skeleton-muscles-adventure-1":"biology-ks3-skeleton--muscles-adventure-1","biology-ks3-variation-classification-adventure-1":"biology-ks3-variation--classification-adventure-1","business-studies-a-level-ansoff-porter-adventure-1":"business-studies-a-level-ansoff--porter-adventure-1","business-studies-a-level-bcg-product-portfolio-adventure-1":"business-studies-a-level-bcg--product-portfolio-adventure-1","business-studies-a-level-finance-accounting-adventure-1":"business-studies-a-level-finance--accounting-adventure-1","business-studies-a-level-swot-pestle-adventure-1":"business-studies-a-level-swot--pestle-adventure-1","business-studies-gcse-business-basics-startup-adventure-1":"business-studies-gcse-business-basics--startup-adventure-1","business-studies-gcse-ethics-sustainability-adventure-1":"business-studies-gcse-ethics--sustainability-adventure-1","business-studies-ibdp-business-organization-environment-adventure-1":"business-studies-ibdp-business-organization--environment-adventure-1","business-studies-ibdp-finance-accounts-adventure-1":"business-studies-ibdp-finance--accounts-adventure-1","business-studies-ibdp-globalization-business-ethics-adventure-1":"business-studies-ibdp-globalization--business-ethics-adventure-1","business-studies-ibdp-stakeholders-csr-adventure-1":"business-studies-ibdp-stakeholders--csr-adventure-1","business-studies-ibdp-strategy-decision-making-adventure-1":"business-studies-ibdp-strategy--decision-making-adventure-1","business-studies-ks3-customers-markets-adventure-1":"business-studies-ks3-customers--markets-adventure-1","business-studies-ks3-enterprise-startup-adventure-1":"business-studies-ks3-enterprise--startup-adventure-1","business-studies-ks3-finance-profit-adventure-1":"business-studies-ks3-finance--profit-adventure-1","business-studies-ks3-goods-services-adventure-1":"business-studies-ks3-goods--services-adventure-1","business-studies-ks3-marketing-customers-adventure-1":"business-studies-ks3-marketing--customers-adventure-1","business-studies-ks3-people-operations-adventure-1":"business-studies-ks3-people--operations-adventure-1","chemistry-a-level-acids-bases-buffers-adventure-1":"chemistry-a-level-acids-bases--buffers-adventure-1","chemistry-a-level-atomic-structure-bonding-adventure-1":"chemistry-a-level-atomic-structure--bonding-adventure-1","chemistry-a-level-energetics-entropy-adventure-1":"chemistry-a-level-energetics--entropy-adventure-1","chemistry-a-level-periodicity-period-3-adventure-1":"chemistry-a-level-periodicity--period-3-adventure-1","chemistry-a-level-redox-electrochemistry-adventure-1":"chemistry-a-level-redox--electrochemistry-adventure-1","chemistry-a-level-spectroscopy-analysis-adventure-1":"chemistry-a-level-spectroscopy--analysis-adventure-1","chemistry-a-level-thermodynamics-born-haber-adventure-1":"chemistry-a-level-thermodynamics--born-haber-adventure-1","chemistry-ibdp-acids-bases-adventure-1":"chemistry-ibdp-acids--bases-adventure-1","chemistry-ibdp-chemical-bonding-structure-adventure-1":"chemistry-ibdp-chemical-bonding--structure-adventure-1","chemistry-ibdp-energetics-thermochemistry-adventure-1":"chemistry-ibdp-energetics--thermochemistry-adventure-1","chemistry-ibdp-measurement-data-processing-adventure-1":"chemistry-ibdp-measurement--data-processing-adventure-1","chemistry-ks3-acids-alkalis-indicators-adventure-1":"chemistry-ks3-acids-alkalis--indicators-adventure-1","chemistry-ks3-atoms-molecules-adventure-1":"chemistry-ks3-atoms--molecules-adventure-1","chemistry-ks3-earth-atmosphere-adventure-1":"chemistry-ks3-earth--atmosphere-adventure-1","chemistry-ks3-elements-compounds-adventure-1":"chemistry-ks3-elements--compounds-adventure-1","chemistry-ks3-metals-materials-adventure-1":"chemistry-ks3-metals--materials-adventure-1","chemistry-ks3-rocks-the-rock-cycle-adventure-1":"chemistry-ks3-rocks--the-rock-cycle-adventure-1","computer-science-a-level-ai-machine-learning-adventure-1":"computer-science-a-level-ai--machine-learning-adventure-1","computer-science-a-level-algorithms-data-structures-adventure-1":"computer-science-a-level-algorithms--data-structures-adventure-1","computer-science-a-level-big-o-computational-complexity-adventure-1":"computer-science-a-level-big-o--computational-complexity-adventure-1","computer-science-a-level-databases-sql-adventure-1":"computer-science-a-level-databases--sql-adventure-1","computer-science-a-level-graphs-trees-adventure-1":"computer-science-a-level-graphs--trees-adventure-1","computer-science-a-level-programming-paradigms-adventure-1":"computer-science-a-level-programming--paradigms-adventure-1","computer-science-a-level-recursion-recursive-algorithms-adventure-1":"computer-science-a-level-recursion--recursive-algorithms-adventure-1","computer-science-gcse-boolean-logic-number-systems-adventure-1":"computer-science-gcse-boolean-logic--number-systems-adventure-1","computer-science-gcse-ethical-legal-environmental-issues-adventure-1":"computer-science-gcse-ethical-legal--environmental-issues-adventure-1","computer-science-gcse-networks-topologies-adventure-1":"computer-science-gcse-networks--topologies-adventure-1","computer-science-gcse-searching-sorting-algorithms-adventure-1":"computer-science-gcse-searching--sorting-algorithms-adventure-1","computer-science-gcse-sorting-searching-adventure-1":"computer-science-gcse-sorting--searching-adventure-1","computer-science-ibdp-modelling-simulation-hl-adventure-1":"computer-science-ibdp-modelling--simulation-hl-adventure-1","computer-science-ks3-algorithms-flowcharts-adventure-1":"computer-science-ks3-algorithms--flowcharts-adventure-1","computer-science-ks3-data-binary-adventure-1":"computer-science-ks3-data--binary-adventure-1","computer-science-ks3-digital-wellbeing-e-safety-adventure-1":"computer-science-ks3-digital-wellbeing--e-safety-adventure-1","computer-science-ks3-hardware-software-adventure-1":"computer-science-ks3-hardware--software-adventure-1","computer-science-ks3-internet-world-wide-web-adventure-1":"computer-science-ks3-internet--world-wide-web-adventure-1","computer-science-ks3-logic-gates-boolean-basics-adventure-1":"computer-science-ks3-logic-gates--boolean-basics-adventure-1","computer-science-ks3-networks-security-adventure-1":"computer-science-ks3-networks--security-adventure-1","computer-science-ks3-scratch-block-programming-adventure-1":"computer-science-ks3-scratch--block-programming-adventure-1","design-technology-a-level-design-movements-influential-designers-adventure-1":"design-technology-a-level-design-movements--influential-designers-adventure-1","design-technology-a-level-design-process-ethics-adventure-1":"design-technology-a-level-design-process--ethics-adventure-1","design-technology-a-level-manufacturing-systems-adventure-1":"design-technology-a-level-manufacturing--systems-adventure-1","design-technology-a-level-materials-composites-adventure-1":"design-technology-a-level-materials--composites-adventure-1","design-technology-a-level-modern-composites-technical-textiles-adventure-1":"design-technology-a-level-modern-composites--technical-textiles-adventure-1","design-technology-a-level-programmable-components-mechatronics-adventure-1":"design-technology-a-level-programmable-components--mechatronics-adventure-1","design-technology-a-level-smart-manufacturing-industry-40-adventure-1":"design-technology-a-level-smart-manufacturing--industry-40-adventure-1","design-technology-a-level-sustainable-design-lifecycle-analysis-adventure-1":"design-technology-a-level-sustainable-design--lifecycle-analysis-adventure-1","design-technology-gcse-materials-manufacturing-adventure-1":"design-technology-gcse-materials--manufacturing-adventure-1","design-technology-gcse-mechanical-electronic-systems-adventure-1":"design-technology-gcse-mechanical--electronic-systems-adventure-1","design-technology-gcse-polymers-plastics-adventure-1":"design-technology-gcse-polymers--plastics-adventure-1","design-technology-gcse-smart-modern-materials-adventure-1":"design-technology-gcse-smart--modern-materials-adventure-1","design-technology-gcse-sustainability-6-rs-adventure-1":"design-technology-gcse-sustainability--6-rs-adventure-1","design-technology-gcse-timbers-manufactured-boards-adventure-1":"design-technology-gcse-timbers--manufactured-boards-adventure-1","design-technology-ks3-designing-drawing-adventure-1":"design-technology-ks3-designing--drawing-adventure-1","design-technology-ks3-electronics-smart-materials-adventure-1":"design-technology-ks3-electronics--smart-materials-adventure-1","design-technology-ks3-food-preparation-nutrition-adventure-1":"design-technology-ks3-food-preparation--nutrition-adventure-1","design-technology-ks3-graphics-presentation-techniques-adventure-1":"design-technology-ks3-graphics--presentation-techniques-adventure-1","design-technology-ks3-hand-tools-workshop-safety-adventure-1":"design-technology-ks3-hand-tools--workshop-safety-adventure-1","design-technology-ks3-materials-properties-adventure-1":"design-technology-ks3-materials--properties-adventure-1","design-technology-ks3-mechanisms-forces-adventure-1":"design-technology-ks3-mechanisms--forces-adventure-1","design-technology-ks3-textiles-fibres-adventure-1":"design-technology-ks3-textiles--fibres-adventure-1","economics-a-level-exchange-rates-balance-adventure-1":"economics-a-level-exchange-rates--balance-adventure-1","economics-a-level-game-theory-oligopoly-adventure-1":"economics-a-level-game-theory--oligopoly-adventure-1","economics-a-level-international-trade-globalisation-adventure-1":"economics-a-level-international-trade--globalisation-adventure-1","economics-a-level-phillips-curve-inflation-adventure-1":"economics-a-level-phillips-curve--inflation-adventure-1","economics-gcse-banking-finance-adventure-1":"economics-gcse-banking--finance-adventure-1","economics-gcse-inflation-price-indices-adventure-1":"economics-gcse-inflation--price-indices-adventure-1","economics-gcse-production-productivity-adventure-1":"economics-gcse-production--productivity-adventure-1","economics-ibdp-monopoly-imperfect-competition-hl-adventure-1":"economics-ibdp-monopoly--imperfect-competition-hl-adventure-1","economics-ks3-choices-scarcity-adventure-1":"economics-ks3-choices--scarcity-adventure-1","economics-ks3-government-tax-adventure-1":"economics-ks3-government--tax-adventure-1","economics-ks3-jobs-earnings-adventure-1":"economics-ks3-jobs--earnings-adventure-1","economics-ks3-markets-trade-adventure-1":"economics-ks3-markets--trade-adventure-1","economics-ks3-money-banking-adventure-1":"economics-ks3-money--banking-adventure-1","economics-ks3-money-currency-adventure-1":"economics-ks3-money--currency-adventure-1","economics-ks3-supply-demand-basics-adventure-1":"economics-ks3-supply--demand-basics-adventure-1","english-language-a-level-gender-language-adventure-1":"english-language-a-level-gender--language-adventure-1","english-language-a-level-language-gender-adventure-1":"english-language-a-level-language--gender-adventure-1","english-language-a-level-language-occupation-adventure-1":"english-language-a-level-language--occupation-adventure-1","english-language-a-level-language-power-adventure-1":"english-language-a-level-language--power-adventure-1","english-language-gcse-language-power-adventure-1":"english-language-gcse-language--power-adventure-1","english-language-gcse-writing-descriptive-narrative-adventure-1":"english-language-gcse-writing---descriptive--narrative-adventure-1","english-language-gcse-writing-transactional-adventure-1":"english-language-gcse-writing---transactional-adventure-1","english-language-ks3-media-texts-adventure-1":"english-language-ks3-media--texts-adventure-1","english-language-ks3-reading-genre-adventure-1":"english-language-ks3-reading--genre-adventure-1","english-language-ks3-reading-skills-inference-adventure-1":"english-language-ks3-reading-skills--inference-adventure-1","english-language-ks3-writing-persuasion-adventure-1":"english-language-ks3-writing--persuasion-adventure-1","english-literature-a-level-aqa-atonement-modern-prose-adventure-1":"english-literature-a-level-aqa:-atonement-modern-prose-adventure-1","english-literature-a-level-aqa-othello-tragedy-adventure-1":"english-literature-a-level-aqa:-othello-tragedy-adventure-1","english-literature-a-level-aqa-post-2000-poetry-adventure-1":"english-literature-a-level-aqa:-post-2000-poetry-adventure-1","english-literature-a-level-aqa-tess-of-the-durbervilles-adventure-1":"english-literature-a-level-aqa:-tess-of-the-durbervilles-adventure-1","english-literature-a-level-drama-shakespeare-adventure-1":"english-literature-a-level-drama--shakespeare-adventure-1","english-literature-a-level-edexcel-dracula-gothic-adventure-1":"english-literature-a-level-edexcel:-dracula-gothic-adventure-1","english-literature-a-level-edexcel-frankenstein-gothic-adventure-1":"english-literature-a-level-edexcel:-frankenstein-gothic-adventure-1","english-literature-a-level-edexcel-hamlet-drama-adventure-1":"english-literature-a-level-edexcel:-hamlet-drama-adventure-1","english-literature-a-level-ocr-comparative-poetry-pairings-adventure-1":"english-literature-a-level-ocr:-comparative-poetry-pairings-adventure-1","english-literature-a-level-ocr-doctor-faustus-drama-adventure-1":"english-literature-a-level-ocr:-doctor-faustus-drama-adventure-1","english-literature-a-level-ocr-othello-ocr-drama-adventure-1":"english-literature-a-level-ocr:-othello-ocr-drama-adventure-1","english-literature-a-level-ocr-wuthering-heights-prose-adventure-1":"english-literature-a-level-ocr:-wuthering-heights-prose-adventure-1","english-literature-gcse-aqa-a-christmas-carol-adventure-1":"english-literature-gcse-aqa:-a-christmas-carol-adventure-1","english-literature-gcse-aqa-an-inspector-calls-adventure-1":"english-literature-gcse-aqa:-an-inspector-calls-adventure-1","english-literature-gcse-aqa-macbeth-key-quotes-adventure-1":"english-literature-gcse-aqa:-macbeth-key-quotes-adventure-1","english-literature-gcse-aqa-power-conflict-anthology-adventure-1":"english-literature-gcse-aqa:-power--conflict-anthology-adventure-1","english-literature-gcse-edexcel-a-christmas-carol-adventure-1":"english-literature-gcse-edexcel:-a-christmas-carol-adventure-1","english-literature-gcse-edexcel-an-inspector-calls-adventure-1":"english-literature-gcse-edexcel:-an-inspector-calls-adventure-1","english-literature-gcse-edexcel-romeo-and-juliet-adventure-1":"english-literature-gcse-edexcel:-romeo-and-juliet-adventure-1","english-literature-gcse-ocr-an-inspector-calls-adventure-1":"english-literature-gcse-ocr:-an-inspector-calls-adventure-1","english-literature-gcse-ocr-animal-farm-adventure-1":"english-literature-gcse-ocr:-animal-farm-adventure-1","english-literature-gcse-ocr-love-relationships-poetry-adventure-1":"english-literature-gcse-ocr:-love--relationships-poetry-adventure-1","english-literature-gcse-ocr-macbeth-themes-adventure-1":"english-literature-gcse-ocr:-macbeth-themes-adventure-1","english-literature-gcse-power-conflict-poetry-adventure-1":"english-literature-gcse-power--conflict-poetry-adventure-1","english-literature-ks3-character-narrator-adventure-1":"english-literature-ks3-character--narrator-adventure-1","english-literature-ks3-genre-archetype-adventure-1":"english-literature-ks3-genre--archetype-adventure-1","english-literature-ks3-language-metaphor-adventure-1":"english-literature-ks3-language--metaphor-adventure-1","english-literature-ks3-plot-structure-adventure-1":"english-literature-ks3-plot--structure-adventure-1","english-literature-ks3-romeo-juliet-basics-adventure-1":"english-literature-ks3-romeo--juliet-basics-adventure-1","english-literature-ks3-setting-atmosphere-adventure-1":"english-literature-ks3-setting--atmosphere-adventure-1","english-literature-ks3-theme-setting-adventure-1":"english-literature-ks3-theme--setting-adventure-1","environmental-science-a-level-atmospheric-chemistry-ozone-adventure-1":"environmental-science-a-level-atmospheric-chemistry--ozone-adventure-1","environmental-science-a-level-biodiversity-ecosystems-adventure-1":"environmental-science-a-level-biodiversity--ecosystems-adventure-1","environmental-science-a-level-climate-energy-adventure-1":"environmental-science-a-level-climate--energy-adventure-1","environmental-science-a-level-pollution-remediation-adventure-1":"environmental-science-a-level-pollution--remediation-adventure-1","environmental-science-a-level-population-resources-adventure-1":"environmental-science-a-level-population--resources-adventure-1","environmental-science-a-level-soil-science-land-degradation-adventure-1":"environmental-science-a-level-soil-science--land-degradation-adventure-1","environmental-science-gcse-biodiversity-ecosystems-adventure-1":"environmental-science-gcse-biodiversity--ecosystems-adventure-1","environmental-science-gcse-deforestation-land-use-adventure-1":"environmental-science-gcse-deforestation--land-use-adventure-1","environmental-science-gcse-energy-sustainability-adventure-1":"environmental-science-gcse-energy--sustainability-adventure-1","environmental-science-gcse-plastic-waste-microplastics-adventure-1":"environmental-science-gcse-plastic-waste--microplastics-adventure-1","environmental-science-ks3-biodiversity-wildlife-adventure-1":"environmental-science-ks3-biodiversity--wildlife-adventure-1","environmental-science-ks3-cycles-systems-adventure-1":"environmental-science-ks3-cycles--systems-adventure-1","environmental-science-ks3-food-chains-webs-adventure-1":"environmental-science-ks3-food-chains--webs-adventure-1","environmental-science-ks3-habitats-adaptations-adventure-1":"environmental-science-ks3-habitats--adaptations-adventure-1","environmental-science-ks3-pollution-acid-rain-adventure-1":"environmental-science-ks3-pollution--acid-rain-adventure-1","environmental-science-ks3-recycling-waste-adventure-1":"environmental-science-ks3-recycling--waste-adventure-1","environmental-science-ks3-soil-composting-adventure-1":"environmental-science-ks3-soil--composting-adventure-1","environmental-science-ks3-weather-climate-adventure-1":"environmental-science-ks3-weather--climate-adventure-1","food-technology-a-level-food-industry-manufacturing-adventure-1":"food-technology-a-level-food-industry--manufacturing-adventure-1","food-technology-a-level-macronutrients-energy-adventure-1":"food-technology-a-level-macronutrients--energy-adventure-1","food-technology-a-level-microbiology-spoilage-adventure-1":"food-technology-a-level-microbiology--spoilage-adventure-1","food-technology-a-level-special-diets-health-adventure-1":"food-technology-a-level-special-diets--health-adventure-1","food-technology-gcse-food-hygiene-haccp-adventure-1":"food-technology-gcse-food-hygiene--haccp-adventure-1","food-technology-gcse-food-provenance-sustainability-adventure-1":"food-technology-gcse-food-provenance--sustainability-adventure-1","food-technology-gcse-food-science-functions-adventure-1":"food-technology-gcse-food-science--functions-adventure-1","food-technology-gcse-sensory-analysis-evaluation-adventure-1":"food-technology-gcse-sensory-analysis--evaluation-adventure-1","food-technology-ks3-eatwell-guide-nutrients-adventure-1":"food-technology-ks3-eatwell-guide--nutrients-adventure-1","food-technology-ks3-kitchen-safety-hygiene-adventure-1":"food-technology-ks3-kitchen-safety--hygiene-adventure-1","food-technology-ks3-knife-skills-equipment-adventure-1":"food-technology-ks3-knife-skills--equipment-adventure-1","french-a-level-cinema-media-vocabulary-adventure-1":"french-a-level-cinema--media-vocabulary-adventure-1","french-a-level-politics-society-adventure-1":"french-a-level-politics--society-adventure-1","french-gcse-environment-issues-adventure-1":"french-gcse-environment--issues-adventure-1","french-gcse-holidays-travel-adventure-1":"french-gcse-holidays--travel-adventure-1","french-gcse-identity-relationships-adventure-1":"french-gcse-identity--relationships-adventure-1","french-ks3-colours-adjectives-adventure-1":"french-ks3-colours--adjectives-adventure-1","french-ks3-greetings-introductions-adventure-1":"french-ks3-greetings--introductions-adventure-1","french-ks3-numbers-days-adventure-1":"french-ks3-numbers--days-adventure-1","french-ks3-time-daily-routine-adventure-1":"french-ks3-time--daily-routine-adventure-1","geography-a-level-aqa-changing-places-adventure-1":"geography-a-level-aqa:-changing-places-adventure-1","geography-a-level-aqa-coastal-systems-adventure-1":"geography-a-level-aqa:-coastal-systems-adventure-1","geography-a-level-aqa-global-governance-adventure-1":"geography-a-level-aqa:-global-governance-adventure-1","geography-a-level-aqa-water-and-carbon-cycles-adventure-1":"geography-a-level-aqa:-water-and-carbon-cycles-adventure-1","geography-a-level-changing-places-development-adventure-1":"geography-a-level-changing-places--development-adventure-1","geography-a-level-edexcel-diverse-places-adventure-1":"geography-a-level-edexcel:-diverse-places-adventure-1","geography-a-level-edexcel-superpowers-adventure-1":"geography-a-level-edexcel:-superpowers-adventure-1","geography-a-level-edexcel-tectonic-processes-adventure-1":"geography-a-level-edexcel:-tectonic-processes-adventure-1","geography-a-level-edexcel-water-and-insecurity-adventure-1":"geography-a-level-edexcel:-water-and-insecurity-adventure-1","geography-a-level-global-systems-globalisation-adventure-1":"geography-a-level-global-systems--globalisation-adventure-1","geography-a-level-globalisation-tncs-adventure-1":"geography-a-level-globalisation--tncs-adventure-1","geography-a-level-hazard-risk-park-model-adventure-1":"geography-a-level-hazard-risk--park-model-adventure-1","geography-a-level-ocr-coastal-landscapes-adventure-1":"geography-a-level-ocr:-coastal-landscapes-adventure-1","geography-a-level-ocr-earth-life-support-systems-adventure-1":"geography-a-level-ocr:-earth-life-support-systems-adventure-1","geography-a-level-ocr-global-migration-adventure-1":"geography-a-level-ocr:-global-migration-adventure-1","geography-a-level-ocr-hazardous-earth-adventure-1":"geography-a-level-ocr:-hazardous-earth-adventure-1","geography-a-level-water-carbon-cycles-adventure-1":"geography-a-level-water--carbon-cycles-adventure-1","geography-gcse-aqa-changing-economic-world-adventure-1":"geography-gcse-aqa:-changing-economic-world-adventure-1","geography-gcse-aqa-resource-management-water-adventure-1":"geography-gcse-aqa:-resource-management-water-adventure-1","geography-gcse-aqa-tropical-rainforests-adventure-1":"geography-gcse-aqa:-tropical-rainforests-adventure-1","geography-gcse-aqa-uk-coastal-landscapes-adventure-1":"geography-gcse-aqa:-uk-coastal-landscapes-adventure-1","geography-gcse-edexcel-development-dynamics-india-adventure-1":"geography-gcse-edexcel:-development-dynamics-india-adventure-1","geography-gcse-edexcel-hazardous-earth-adventure-1":"geography-gcse-edexcel:-hazardous-earth-adventure-1","geography-gcse-edexcel-uk-evolving-landscape-adventure-1":"geography-gcse-edexcel:-uk-evolving-landscape-adventure-1","geography-gcse-edexcel-urbanising-world-mumbai-adventure-1":"geography-gcse-edexcel:-urbanising-world-mumbai-adventure-1","geography-gcse-global-cities-lagos-adventure-1":"geography-gcse-global-cities--lagos-adventure-1","geography-gcse-ocr-distinctive-landscapes-adventure-1":"geography-gcse-ocr:-distinctive-landscapes-adventure-1","geography-gcse-ocr-ecosystems-of-the-planet-adventure-1":"geography-gcse-ocr:-ecosystems-of-the-planet-adventure-1","geography-gcse-ocr-environmental-threats-adventure-1":"geography-gcse-ocr:-environmental-threats-adventure-1","geography-gcse-ocr-people-of-the-uk-adventure-1":"geography-gcse-ocr:-people-of-the-uk-adventure-1","geography-gcse-rivers-coasts-adventure-1":"geography-gcse-rivers--coasts-adventure-1","geography-gcse-urban-issues-megacities-adventure-1":"geography-gcse-urban-issues--megacities-adventure-1","geography-gcse-weather-climate-adventure-1":"geography-gcse-weather--climate-adventure-1","geography-ibdp-food-health-adventure-1":"geography-ibdp-food--health-adventure-1","geography-ibdp-oceans-coasts-adventure-1":"geography-ibdp-oceans--coasts-adventure-1","geography-ibdp-population-distribution-change-adventure-1":"geography-ibdp-population-distribution--change-adventure-1","geography-ibdp-power-place-networks-hl-adventure-1":"geography-ibdp-power-place--networks-hl-adventure-1","geography-ks3-ecosystems-environment-adventure-1":"geography-ks3-ecosystems--environment-adventure-1","geography-ks3-population-settlement-adventure-1":"geography-ks3-population--settlement-adventure-1","geography-ks3-rivers-coasts-adventure-1":"geography-ks3-rivers--coasts-adventure-1","geography-ks3-tectonics-hazards-adventure-1":"geography-ks3-tectonics--hazards-adventure-1","geography-ks3-volcanoes-eruptions-adventure-1":"geography-ks3-volcanoes--eruptions-adventure-1","geography-ks3-weather-climate-adventure-1":"geography-ks3-weather--climate-adventure-1","german-a-level-digital-society-media-adventure-1":"german-a-level-digital-society--media-adventure-1","german-a-level-immigration-integration-adventure-1":"german-a-level-immigration--integration-adventure-1","german-a-level-politics-democracy-adventure-1":"german-a-level-politics--democracy-adventure-1","german-a-level-reunification-ddr-adventure-1":"german-a-level-reunification--ddr-adventure-1","german-gcse-environment-global-issues-adventure-1":"german-gcse-environment--global-issues-adventure-1","german-gcse-future-plans-work-adventure-1":"german-gcse-future-plans--work-adventure-1","german-gcse-identity-relationships-adventure-1":"german-gcse-identity--relationships-adventure-1","german-gcse-local-area-town-adventure-1":"german-gcse-local-area--town-adventure-1","german-gcse-school-studies-adventure-1":"german-gcse-school--studies-adventure-1","german-ks3-colours-clothing-adventure-1":"german-ks3-colours--clothing-adventure-1","german-ks3-greetings-introductions-adventure-1":"german-ks3-greetings--introductions-adventure-1","german-ks3-hobbies-free-time-adventure-1":"german-ks3-hobbies--free-time-adventure-1","german-ks3-numbers-dates-adventure-1":"german-ks3-numbers--dates-adventure-1","history-a-level-ancient-medieval-adventure-1":"history-a-level-ancient--medieval-adventure-1","history-a-level-aqa-cold-war-1945-91-adventure-1":"history-a-level-aqa:-cold-war-1945-91-adventure-1","history-a-level-aqa-russia-1855-1964-adventure-1":"history-a-level-aqa:-russia-1855-1964-adventure-1","history-a-level-aqa-tudors-1485-1603-adventure-1":"history-a-level-aqa:-tudors-1485-1603-adventure-1","history-a-level-aqa-usa-1865-1975-adventure-1":"history-a-level-aqa:-usa-1865-1975-adventure-1","history-a-level-cold-war-20th-century-adventure-1":"history-a-level-cold-war--20th-century-adventure-1","history-a-level-early-modern-industrial-adventure-1":"history-a-level-early-modern--industrial-adventure-1","history-a-level-edexcel-britain-transformed-1918-97-adventure-1":"history-a-level-edexcel:-britain-transformed-1918-97-adventure-1","history-a-level-edexcel-civil-rights-race-in-usa-1850-2009-adventure-1":"history-a-level-edexcel:-civil-rights--race-in-usa-1850-2009-adventure-1","history-a-level-edexcel-maos-china-1949-76-adventure-1":"history-a-level-edexcel:-maos-china-1949-76-adventure-1","history-a-level-edexcel-russia-1894-1924-adventure-1":"history-a-level-edexcel:-russia-1894-1924-adventure-1","history-a-level-empire-decolonisation-adventure-1":"history-a-level-empire--decolonisation-adventure-1","history-a-level-ocr-russia-1894-1941-adventure-1":"history-a-level-ocr:-russia-1894-1941-adventure-1","history-a-level-ocr-stuart-britain-1603-1714-adventure-1":"history-a-level-ocr:-stuart-britain-1603-1714-adventure-1","history-a-level-ocr-tudors-1485-1603-adventure-1":"history-a-level-ocr:-tudors-1485-1603-adventure-1","history-a-level-ocr-witch-craze-1580-1750-adventure-1":"history-a-level-ocr:-witch-craze-1580-1750-adventure-1","history-a-level-russia-china-adventure-1":"history-a-level-russia--china-adventure-1","history-a-level-tudor-renaissance-adventure-1":"history-a-level-tudor--renaissance-adventure-1","history-a-level-usa-civil-rights-adventure-1":"history-a-level-usa--civil-rights-adventure-1","history-gcse-aqa-conflict-tension-1894-1918-adventure-1":"history-gcse-aqa:-conflict--tension-1894-1918-adventure-1","history-gcse-aqa-elizabethan-england-1568-1603-adventure-1":"history-gcse-aqa:-elizabethan-england-1568-1603-adventure-1","history-gcse-aqa-health-the-people-adventure-1":"history-gcse-aqa:-health--the-people-adventure-1","history-gcse-aqa-power-the-people-adventure-1":"history-gcse-aqa:-power--the-people-adventure-1","history-gcse-civil-rights-equality-adventure-1":"history-gcse-civil-rights--equality-adventure-1","history-gcse-cold-war-20th-century-adventure-1":"history-gcse-cold-war--20th-century-adventure-1","history-gcse-edexcel-early-elizabethan-england-1558-88-adventure-1":"history-gcse-edexcel:-early-elizabethan-england-1558-88-adventure-1","history-gcse-edexcel-medicine-through-time-adventure-1":"history-gcse-edexcel:-medicine-through-time-adventure-1","history-gcse-edexcel-superpower-relations-cold-war-adventure-1":"history-gcse-edexcel:-superpower-relations--cold-war-adventure-1","history-gcse-edexcel-weimar-nazi-germany-1918-39-adventure-1":"history-gcse-edexcel:-weimar--nazi-germany-1918-39-adventure-1","history-gcse-medieval-early-modern-adventure-1":"history-gcse-medieval--early-modern-adventure-1","history-gcse-ocr-living-under-nazi-rule-1933-45-adventure-1":"history-gcse-ocr:-living-under-nazi-rule-1933-45-adventure-1","history-gcse-ocr-migrants-to-britain-c.1250-present-adventure-1":"history-gcse-ocr:-migrants-to-britain-c.1250-present-adventure-1","history-gcse-ocr-power-monarchy-democracy-adventure-1":"history-gcse-ocr:-power:-monarchy--democracy-adventure-1","history-gcse-ocr-viet-nam-1955-75-adventure-1":"history-gcse-ocr:-viet-nam-1955-75-adventure-1","history-gcse-weimar-nazi-germany-adventure-1":"history-gcse-weimar--nazi-germany-adventure-1","history-ibdp-causes-effects-of-wars-adventure-1":"history-ibdp-causes--effects-of-wars-adventure-1","history-ibdp-rights-protest-adventure-1":"history-ibdp-rights--protest-adventure-1","history-ibdp-society-economy-750-1400-adventure-1":"history-ibdp-society--economy-750-1400-adventure-1","history-ks3-20th-century-war-adventure-1":"history-ks3-20th-century--war-adventure-1","history-ks3-empire-slavery-adventure-1":"history-ks3-empire--slavery-adventure-1","history-ks3-tudor-stuart-adventure-1":"history-ks3-tudor--stuart-adventure-1","maths-a-level-hypothesis-testing-distributions-adventure-1":"maths-a-level-hypothesis-testing--distributions-adventure-1","maths-a-level-mechanics-kinematics-adventure-1":"maths-a-level-mechanics---kinematics-adventure-1","maths-a-level-pure-algebra-proof-adventure-1":"maths-a-level-pure---algebra--proof-adventure-1","maths-a-level-pure-calculus-adventure-1":"maths-a-level-pure---calculus-adventure-1","maths-a-level-pure-sequences-series-adventure-1":"maths-a-level-pure---sequences--series-adventure-1","maths-a-level-pure-trigonometry-adventure-1":"maths-a-level-pure---trigonometry-adventure-1","maths-a-level-pure-vectors-adventure-1":"maths-a-level-pure---vectors-adventure-1","maths-ibdp-geometry-trigonometry-adventure-1":"maths-ibdp-geometry--trigonometry-adventure-1","maths-ibdp-number-algebra-adventure-1":"maths-ibdp-number--algebra-adventure-1","maths-ibdp-statistics-distributions-hl-adventure-1":"maths-ibdp-statistics--distributions-hl-adventure-1","maths-ibdp-statistics-probability-adventure-1":"maths-ibdp-statistics--probability-adventure-1","maths-ks3-angles-polygons-adventure-1":"maths-ks3-angles--polygons-adventure-1","maths-ks3-coordinates-linear-graphs-adventure-1":"maths-ks3-coordinates--linear-graphs-adventure-1","maths-ks3-data-handling-averages-adventure-1":"maths-ks3-data-handling--averages-adventure-1","maths-ks3-fractions-decimals-percentages-adventure-1":"maths-ks3-fractions-decimals--percentages-adventure-1","maths-ks3-geometry-measure-adventure-1":"maths-ks3-geometry--measure-adventure-1","maths-ks3-number-calculation-adventure-1":"maths-ks3-number--calculation-adventure-1","maths-ks3-ratio-probability-adventure-1":"maths-ks3-ratio--probability-adventure-1","maths-ks3-sequences-patterns-adventure-1":"maths-ks3-sequences--patterns-adventure-1","music-a-level-20th-century-modernism-adventure-1":"music-a-level-20th-century--modernism-adventure-1","music-a-level-analysis-aural-skills-adventure-1":"music-a-level-analysis--aural-skills-adventure-1","music-a-level-appraising-analysis-adventure-1":"music-a-level-appraising--analysis-adventure-1","music-a-level-jazz-styles-theory-adventure-1":"music-a-level-jazz-styles--theory-adventure-1","music-a-level-music-history-theory-adventure-1":"music-a-level-music-history--theory-adventure-1","music-a-level-notation-score-reading-adventure-1":"music-a-level-notation--score-reading-adventure-1","music-gcse-chords-harmony-adventure-1":"music-gcse-chords--harmony-adventure-1","music-gcse-film-game-music-adventure-1":"music-gcse-film--game-music-adventure-1","music-gcse-listening-appraising-adventure-1":"music-gcse-listening--appraising-adventure-1","music-ks3-genres-instruments-adventure-1":"music-ks3-genres--instruments-adventure-1","music-ks3-harmony-texture-adventure-1":"music-ks3-harmony--texture-adventure-1","music-ks3-notation-structure-adventure-1":"music-ks3-notation--structure-adventure-1","music-ks3-pitch-dynamics-adventure-1":"music-ks3-pitch--dynamics-adventure-1","music-ks3-rhythm-melody-adventure-1":"music-ks3-rhythm--melody-adventure-1","music-ks3-tempo-timing-adventure-1":"music-ks3-tempo--timing-adventure-1","music-ks3-voice-singing-adventure-1":"music-ks3-voice--singing-adventure-1","pe-a-level-anatomy-physiology-adventure-1":"pe-a-level-anatomy--physiology-adventure-1","pe-a-level-arousal-anxiety-adventure-1":"pe-a-level-arousal--anxiety-adventure-1","pe-a-level-levers-biomechanics-adventure-1":"pe-a-level-levers--biomechanics-adventure-1","pe-a-level-sport-society-adventure-1":"pe-a-level-sport--society-adventure-1","pe-a-level-vo2-max-aerobic-capacity-adventure-1":"pe-a-level-vo2-max--aerobic-capacity-adventure-1","pe-gcse-anatomy-physiology-adventure-1":"pe-gcse-anatomy--physiology-adventure-1","pe-gcse-health-fitness-adventure-1":"pe-gcse-health--fitness-adventure-1","pe-ks3-anatomy-movement-adventure-1":"pe-ks3-anatomy--movement-adventure-1","pe-ks3-fitness-training-adventure-1":"pe-ks3-fitness--training-adventure-1","pe-ks3-health-nutrition-adventure-1":"pe-ks3-health--nutrition-adventure-1","pe-ks3-healthy-eating-hydration-adventure-1":"pe-ks3-healthy-eating--hydration-adventure-1","pe-ks3-muscles-bones-adventure-1":"pe-ks3-muscles--bones-adventure-1","pe-ks3-outdoor-adventurous-activities-adventure-1":"pe-ks3-outdoor--adventurous-activities-adventure-1","pe-ks3-skill-tactics-adventure-1":"pe-ks3-skill--tactics-adventure-1","pe-ks3-team-sports-tactics-adventure-1":"pe-ks3-team-sports--tactics-adventure-1","pe-ks3-warm-up-cool-down-adventure-1":"pe-ks3-warm-up--cool-down-adventure-1","physics-a-level-capacitance-capacitors-adventure-1":"physics-a-level-capacitance--capacitors-adventure-1","physics-a-level-cosmology-hubbles-law-adventure-1":"physics-a-level-cosmology--hubbles-law-adventure-1","physics-a-level-further-mechanics-shm-adventure-1":"physics-a-level-further-mechanics--shm-adventure-1","physics-a-level-nuclear-particle-physics-adventure-1":"physics-a-level-nuclear--particle-physics-adventure-1","physics-a-level-particle-physics-quarks-adventure-1":"physics-a-level-particle-physics--quarks-adventure-1","physics-a-level-waves-optics-adventure-1":"physics-a-level-waves--optics-adventure-1","physics-ibdp-atomic-nuclear-particle-physics-adventure-1":"physics-ibdp-atomic-nuclear--particle-physics-adventure-1","physics-ibdp-circular-motion-gravitation-adventure-1":"physics-ibdp-circular-motion--gravitation-adventure-1","physics-ibdp-electricity-magnetism-adventure-1":"physics-ibdp-electricity--magnetism-adventure-1","physics-ibdp-measurements-uncertainties-adventure-1":"physics-ibdp-measurements--uncertainties-adventure-1","physics-ibdp-quantum-nuclear-physics-hl-adventure-1":"physics-ibdp-quantum--nuclear-physics-hl-adventure-1","physics-ks3-earth-space-adventure-1":"physics-ks3-earth--space-adventure-1","physics-ks3-electricity-magnetism-adventure-1":"physics-ks3-electricity--magnetism-adventure-1","physics-ks3-energy-stores-transfers-adventure-1":"physics-ks3-energy-stores--transfers-adventure-1","physics-ks3-forces-motion-adventure-1":"physics-ks3-forces--motion-adventure-1","physics-ks3-magnets-electromagnets-adventure-1":"physics-ks3-magnets--electromagnets-adventure-1","physics-ks3-pressure-density-adventure-1":"physics-ks3-pressure--density-adventure-1","physics-ks3-speed-distance-time-adventure-1":"physics-ks3-speed-distance--time-adventure-1","physics-ks3-waves-sound-adventure-1":"physics-ks3-waves--sound-adventure-1","psychology-a-level-issues-debates-adventure-1":"psychology-a-level-issues--debates-adventure-1","psychology-a-level-schizophrenia-depression-adventure-1":"psychology-a-level-schizophrenia--depression-adventure-1","psychology-a-level-statistics-methodology-adventure-1":"psychology-a-level-statistics--methodology-adventure-1","psychology-gcse-aggression-violence-adventure-1":"psychology-gcse-aggression--violence-adventure-1","psychology-gcse-brain-nervous-system-adventure-1":"psychology-gcse-brain--nervous-system-adventure-1","psychology-gcse-brain-neuropsychology-adventure-1":"psychology-gcse-brain--neuropsychology-adventure-1","psychology-gcse-conformity-obedience-adventure-1":"psychology-gcse-conformity--obedience-adventure-1","psychology-gcse-memory-perception-adventure-1":"psychology-gcse-memory--perception-adventure-1","psychology-gcse-mental-health-therapy-adventure-1":"psychology-gcse-mental-health--therapy-adventure-1","psychology-ks3-brain-behaviour-adventure-1":"psychology-ks3-brain--behaviour-adventure-1","psychology-ks3-development-attachment-adventure-1":"psychology-ks3-development--attachment-adventure-1","psychology-ks3-emotion-perception-adventure-1":"psychology-ks3-emotion--perception-adventure-1","psychology-ks3-emotions-feelings-adventure-1":"psychology-ks3-emotions--feelings-adventure-1","psychology-ks3-friendship-bullying-adventure-1":"psychology-ks3-friendship--bullying-adventure-1","psychology-ks3-learning-conditioning-adventure-1":"psychology-ks3-learning--conditioning-adventure-1","psychology-ks3-memory-learning-adventure-1":"psychology-ks3-memory--learning-adventure-1","psychology-ks3-senses-attention-adventure-1":"psychology-ks3-senses--attention-adventure-1","psychology-ks3-sleep-dreams-adventure-1":"psychology-ks3-sleep--dreams-adventure-1","religious-studies-a-level-aqa-christianity-study-of-religion-adventure-1":"religious-studies-a-level-aqa:-christianity:-study-of-religion-adventure-1","religious-studies-a-level-aqa-dialogues-religious-language-adventure-1":"religious-studies-a-level-aqa:-dialogues--religious-language-adventure-1","religious-studies-a-level-aqa-ethics-moral-theory-adventure-1":"religious-studies-a-level-aqa:-ethics--moral-theory-adventure-1","religious-studies-a-level-aqa-philosophy-of-religion-adventure-1":"religious-studies-a-level-aqa:-philosophy-of-religion-adventure-1","religious-studies-a-level-edexcel-new-testament-studies-adventure-1":"religious-studies-a-level-edexcel:-new-testament-studies-adventure-1","religious-studies-a-level-edexcel-philosophy-of-religion-adventure-1":"religious-studies-a-level-edexcel:-philosophy-of-religion-adventure-1","religious-studies-a-level-edexcel-religion-ethics-adventure-1":"religious-studies-a-level-edexcel:-religion--ethics-adventure-1","religious-studies-a-level-edexcel-study-of-religion-christianity-adventure-1":"religious-studies-a-level-edexcel:-study-of-religion:-christianity-adventure-1","religious-studies-a-level-ocr-developments-in-christian-thought-adventure-1":"religious-studies-a-level-ocr:-developments-in-christian-thought-adventure-1","religious-studies-a-level-ocr-philosophy-of-religion-adventure-1":"religious-studies-a-level-ocr:-philosophy-of-religion-adventure-1","religious-studies-a-level-ocr-religion-ethics-adventure-1":"religious-studies-a-level-ocr:-religion--ethics-adventure-1","religious-studies-a-level-ocr-religious-language-experience-adventure-1":"religious-studies-a-level-ocr:-religious-language--experience-adventure-1","religious-studies-gcse-aqa-existence-of-god-revelation-adventure-1":"religious-studies-gcse-aqa:-existence-of-god--revelation-adventure-1","religious-studies-gcse-aqa-islam-beliefs-practices-adventure-1":"religious-studies-gcse-aqa:-islam-beliefs--practices-adventure-1","religious-studies-gcse-aqa-religion-peace-conflict-adventure-1":"religious-studies-gcse-aqa:-religion-peace--conflict-adventure-1","religious-studies-gcse-crime-punishment-adventure-1":"religious-studies-gcse-crime--punishment-adventure-1","religious-studies-gcse-edexcel-christianity-beliefs-ethics-adventure-1":"religious-studies-gcse-edexcel:-christianity-beliefs--ethics-adventure-1","religious-studies-gcse-edexcel-crime-punishment-adventure-1":"religious-studies-gcse-edexcel:-crime--punishment-adventure-1","religious-studies-gcse-edexcel-human-rights-social-justice-adventure-1":"religious-studies-gcse-edexcel:-human-rights--social-justice-adventure-1","religious-studies-gcse-edexcel-peace-conflict-adventure-1":"religious-studies-gcse-edexcel:-peace--conflict-adventure-1","religious-studies-gcse-ethics-relationships-adventure-1":"religious-studies-gcse-ethics--relationships-adventure-1","religious-studies-gcse-ocr-islam-beliefs-practices-adventure-1":"religious-studies-gcse-ocr:-islam-beliefs--practices-adventure-1","religious-studies-gcse-ocr-religion-philosophy-ethics-adventure-1":"religious-studies-gcse-ocr:-religion-philosophy--ethics-adventure-1","religious-studies-gcse-peace-conflict-adventure-1":"religious-studies-gcse-peace--conflict-adventure-1","religious-studies-gcse-religion-society-adventure-1":"religious-studies-gcse-religion--society-adventure-1","religious-studies-ibdp-religion-human-nature-adventure-1":"religious-studies-ibdp-religion--human-nature-adventure-1","religious-studies-ibdp-religion-society-adventure-1":"religious-studies-ibdp-religion--society-adventure-1","religious-studies-ks3-ethics-morality-adventure-1":"religious-studies-ks3-ethics--morality-adventure-1","religious-studies-ks3-philosophy-big-questions-adventure-1":"religious-studies-ks3-philosophy--big-questions-adventure-1","religious-studies-ks3-sacred-texts-practices-adventure-1":"religious-studies-ks3-sacred-texts--practices-adventure-1","sociology-a-level-beliefs-secularisation-adventure-1":"sociology-a-level-beliefs--secularisation-adventure-1","sociology-a-level-crime-deviance-adventure-1":"sociology-a-level-crime--deviance-adventure-1","sociology-a-level-crime-subcultures-adventure-1":"sociology-a-level-crime--subcultures-adventure-1","sociology-a-level-education-class-adventure-1":"sociology-a-level-education--class-adventure-1","sociology-a-level-methods-methodology-adventure-1":"sociology-a-level-methods--methodology-adventure-1","sociology-a-level-stratification-differentiation-adventure-1":"sociology-a-level-stratification--differentiation-adventure-1","sociology-a-level-theory-methods-adventure-1":"sociology-a-level-theory--methods-adventure-1","sociology-gcse-crime-deviance-adventure-1":"sociology-gcse-crime--deviance-adventure-1","sociology-gcse-interactionism-labelling-theory-adventure-1":"sociology-gcse-interactionism--labelling-theory-adventure-1","sociology-gcse-power-politics-adventure-1":"sociology-gcse-power--politics-adventure-1","sociology-ks3-class-poverty-adventure-1":"sociology-ks3-class--poverty-adventure-1","sociology-ks3-crime-society-adventure-1":"sociology-ks3-crime--society-adventure-1","sociology-ks3-family-identity-adventure-1":"sociology-ks3-family--identity-adventure-1","sociology-ks3-globalisation-culture-adventure-1":"sociology-ks3-globalisation--culture-adventure-1","sociology-ks3-media-religion-adventure-1":"sociology-ks3-media--religion-adventure-1","sociology-ks3-norms-values-adventure-1":"sociology-ks3-norms--values-adventure-1","sociology-ks3-school-education-adventure-1":"sociology-ks3-school--education-adventure-1","sociology-ks3-youth-subcultures-adventure-1":"sociology-ks3-youth--subcultures-adventure-1","spanish-a-level-cinema-media-vocabulary-adventure-1":"spanish-a-level-cinema--media-vocabulary-adventure-1","spanish-a-level-politics-society-adventure-1":"spanish-a-level-politics--society-adventure-1","spanish-gcse-environment-issues-adventure-1":"spanish-gcse-environment--issues-adventure-1","spanish-gcse-identity-relationships-adventure-1":"spanish-gcse-identity--relationships-adventure-1","spanish-ks3-colours-adjectives-adventure-1":"spanish-ks3-colours--adjectives-adventure-1","spanish-ks3-greetings-introductions-adventure-1":"spanish-ks3-greetings--introductions-adventure-1","spanish-ks3-numbers-days-adventure-1":"spanish-ks3-numbers--days-adventure-1","spanish-ks3-sports-hobbies-adventure-1":"spanish-ks3-sports--hobbies-adventure-1"};
  Arcade.CONTENT_VERSION = '20260803'; // bump on any spec/vocab data change to bust browser cache
  // Widen a spec's concept pool with the topic's full vocab-pack term list (the
  // same, larger bank the vocab-hub games like Matching Pairs use). Spec files
  // only carry ~6 concepts, so games like Falling Words felt repetitive; the
  // vocab pack often has 12–18 terms for the same topic. Merge by term (spec
  // definitions win), only ever GROWING the pool. Fails safe to the spec as-is.
  Arcade.augmentConcepts = async function (spec, dir) {
    try {
      if (!spec || !spec.subject || !spec.level || !spec.topic_slug) return spec;
      const base = (dir || '../adventures/_specs').replace(/adventures\/_specs\/?$/, 'arcade/vocab');
      const r = await fetch(base + '/' + spec.subject + '-' + spec.level + '.json?v=' + Arcade.CONTENT_VERSION);
      if (!r.ok) return spec;
      const pack = await r.json();
      const t = pack.topics && pack.topics[spec.topic_slug];
      if (!t || !Array.isArray(t.terms)) return spec;
      const specC = (spec.concepts || []).filter(c => c && c.term && c.def);
      const seen = new Set(specC.map(c => String(c.term).toLowerCase()));
      const merged = specC.slice();
      for (const pair of t.terms) {
        if (Array.isArray(pair) && pair[0] && pair[1]) {
          const k = String(pair[0]).toLowerCase();
          if (!seen.has(k)) { seen.add(k); merged.push({ term: String(pair[0]), def: String(pair[1]) }); }
        }
      }
      if (merged.length > specC.length) spec.concepts = merged;
    } catch (e) { /* keep spec as-is */ }
    return spec;
  };

  Arcade.fetchSpecJson = async function (stem, dir) {
    if (Arcade.SPEC_ALIASES && Arcade.SPEC_ALIASES[stem]) stem = Arcade.SPEC_ALIASES[stem];
    for (const cand of Arcade.stemCandidates(stem)) {
      try {
        const r = await fetch(dir + '/' + encodeURIComponent(cand) + '.json?v=' + Arcade.CONTENT_VERSION);
        if (r.ok) { const j = await r.json(); await Arcade.augmentConcepts(j, dir); return j; }
      } catch (e) { /* try next */ }
    }
    return null;
  };

  Arcade.vibrate = function (pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
  };

  /* ---------------- sound: tiny WebAudio synth --------------------------- */
  const MUTE_KEY = 'aism-arcade-muted';
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) {}

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // Unlock audio on first gesture (iOS requirement).
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    document.addEventListener(ev, function unlock() {
      audio();
      document.removeEventListener(ev, unlock);
    }, { once: true, passive: true }));

  function tone(freq, opts) {
    if (muted) return;
    const ac = audio();
    if (!ac) return;
    const o = opts || {};
    const t0 = ac.currentTime + (o.delay || 0);
    const dur = o.dur || 0.12;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (o.glide) osc.frequency.exponentialRampToValueAtTime(o.glide, t0 + dur);
    const vol = o.vol || 0.16;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  function noise(opts) {
    if (muted) return;
    const ac = audio();
    if (!ac) return;
    const o = opts || {};
    const dur = o.dur || 0.18;
    const t0 = ac.currentTime + (o.delay || 0);
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filt = ac.createBiquadFilter();
    filt.type = o.filter || 'lowpass';
    filt.frequency.value = o.freq || 900;
    const gain = ac.createGain();
    gain.gain.value = o.vol || 0.12;
    src.connect(filt).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  // Pentatonic ladder so longer streaks literally sound higher.
  const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];

  Arcade.sfx = {
    get muted() { return muted; },
    set muted(v) {
      muted = !!v;
      try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
    },
    correct(streak) {
      const i = Math.min(Math.max((streak || 1) - 1, 0), LADDER.length - 3);
      tone(LADDER[i],     { type: 'triangle', dur: 0.09, vol: 0.18 });
      tone(LADDER[i + 2], { type: 'triangle', dur: 0.14, vol: 0.16, delay: 0.07 });
    },
    wrong() {
      tone(196, { type: 'sawtooth', dur: 0.22, vol: 0.1, glide: 110 });
      noise({ dur: 0.12, freq: 400, vol: 0.06 });
    },
    click()  { tone(880,  { type: 'sine', dur: 0.045, vol: 0.07 }); },
    tick()   { tone(1200, { type: 'sine', dur: 0.03,  vol: 0.05 }); },
    timeup() {
      tone(330, { type: 'square', dur: 0.16, vol: 0.09 });
      tone(247, { type: 'square', dur: 0.3,  vol: 0.09, delay: 0.14 });
    },
    coin() {
      tone(987.77, { type: 'square', dur: 0.06, vol: 0.08 });
      tone(1318.5, { type: 'square', dur: 0.18, vol: 0.08, delay: 0.055 });
    },
    swoosh() { noise({ dur: 0.22, freq: 2400, vol: 0.05, filter: 'bandpass' }); },
    heartbeat() {
      tone(80, { type: 'sine', dur: 0.09, vol: 0.22 });
      tone(70, { type: 'sine', dur: 0.12, vol: 0.18, delay: 0.18 });
    },
    riser() {
      for (let i = 0; i < 7; i++) tone(300 + i * 90, { type: 'sawtooth', dur: 0.07, vol: 0.045, delay: i * 0.05 });
    },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, { type: 'triangle', dur: i === 3 ? 0.5 : 0.13, vol: 0.16, delay: i * 0.11 }));
      noise({ dur: 0.4, freq: 3000, vol: 0.04, filter: 'highpass', delay: 0.33 });
    },
  };

  Arcade.mountMuteButton = function () {
    if (document.querySelector('.ar-mute')) return;
    const b = document.createElement('button');
    b.className = 'ar-mute';
    b.type = 'button';
    function sync() {
      b.textContent = muted ? '🔇' : '🔊';
      b.setAttribute('aria-label', muted ? 'Unmute sound effects' : 'Mute sound effects');
    }
    sync();
    b.addEventListener('click', () => {
      Arcade.sfx.muted = !muted;
      sync();
      if (!muted) Arcade.sfx.coin();
    });
    (document.querySelector('.ar-tools') || document.body).appendChild(b);
  };

  /* ---------------- confetti --------------------------------------------- */
  let confettiCanvas = null, confettiCtx2d = null, particles = [], confettiRAF = null;
  const COLORS = ['#00ffa3', '#00e5ff', '#ffd60a', '#ff2e88', '#8b5cf6', '#ffffff'];
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function confettiLayer() {
    if (!confettiCanvas) {
      confettiCanvas = document.createElement('canvas');
      confettiCanvas.id = 'ar-confetti';
      document.body.appendChild(confettiCanvas);
      confettiCtx2d = confettiCanvas.getContext('2d');
    }
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    return confettiCtx2d;
  }
  function confettiLoop() {
    const c = confettiCtx2d;
    c.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter(p => p.life > 0);
    if (!particles.length) { confettiRAF = null; return; }
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.vx *= 0.99;
      p.rot += p.vr; p.life -= 1;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.globalAlpha = Math.min(1, p.life / 30);
      c.fillStyle = p.color;
      c.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      c.restore();
    }
    confettiRAF = requestAnimationFrame(confettiLoop);
  }
  Arcade.confettiBurst = function (opts) {
    if (reducedMotion) return;
    const o = opts || {};
    confettiLayer();
    const x = o.x != null ? o.x : window.innerWidth / 2;
    const y = o.y != null ? o.y : window.innerHeight * 0.35;
    const n = o.count || 60;
    const colors = o.colors || COLORS;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const v = 3 + Math.random() * 8;
      particles.push({
        x, y,
        vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 4,
        s: 5 + Math.random() * 7, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 70 + Math.random() * 50,
      });
    }
    if (!confettiRAF) confettiRAF = requestAnimationFrame(confettiLoop);
  };
  Arcade.confettiRain = function (ms) {
    if (reducedMotion) return;
    confettiLayer();
    const end = Date.now() + (ms || 1600);
    (function drop() {
      for (let i = 0; i < 7; i++) {
        particles.push({
          x: Math.random() * window.innerWidth, y: -12,
          vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3,
          s: 5 + Math.random() * 7, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.25,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          life: 130,
        });
      }
      if (!confettiRAF) confettiRAF = requestAnimationFrame(confettiLoop);
      if (Date.now() < end) setTimeout(drop, 60);
    })();
  };

  /* ---------------- juice: shake, floats, flashes ------------------------- */
  Arcade.shake = function () {
    if (reducedMotion) return;
    document.body.classList.remove('ar-shake');
    void document.body.offsetWidth; // restart animation
    document.body.classList.add('ar-shake');
    setTimeout(() => document.body.classList.remove('ar-shake'), 400);
  };

  Arcade.popText = function (text, x, y, color) {
    const el = document.createElement('div');
    el.className = 'ar-float';
    el.textContent = text;
    el.style.left = (x - 20) + 'px';
    el.style.top = (y - 16) + 'px';
    el.style.color = color || '#00ffa3';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 950);
  };
  Arcade.popTextOver = function (el, text, color) {
    const r = el.getBoundingClientRect();
    Arcade.popText(text, r.left + r.width / 2, r.top, color);
  };

  Arcade.flashMsg = function (text, color) {
    const el = document.createElement('div');
    el.className = 'ar-flash-msg';
    el.textContent = text;
    el.style.color = color || '#00ffa3';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  };
  Arcade.streakCall = function (n) {
    const calls = { 3: ['ON FIRE 🔥', '#ffd60a'], 5: ['UNSTOPPABLE ⚡', '#00e5ff'], 7: ['GODLIKE 👑', '#ff2e88'], 10: ['LEGENDARY 💎', '#8b5cf6'] };
    if (calls[n]) {
      Arcade.flashMsg(calls[n][0], calls[n][1]);
      Arcade.sfx.riser();
      Arcade.vibrate([30, 40, 60]);
    }
  };

  Arcade.countUp = function (el, to, ms, suffix) {
    const dur = ms || 800;
    const start = performance.now();
    const from = 0;
    (function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * eased) + (suffix || '');
      if (t < 1) requestAnimationFrame(step);
    })(performance.now());
  };

  /* ---------------- grading + end card ------------------------------------ */
  Arcade.grade = function (pct) {
    if (pct >= 95) return { letter: 'S', cls: 's', line: 'Certified topic slayer.' };
    if (pct >= 80) return { letter: 'A', cls: 'a', line: 'Seriously sharp. One run from perfection.' };
    if (pct >= 60) return { letter: 'B', cls: 'b', line: 'Solid — the gaps are showing themselves.' };
    if (pct >= 40) return { letter: 'C', cls: 'c', line: 'Warmed up. Now go again and beat it.' };
    return { letter: 'D', cls: 'd', line: 'Brutal round. Revenge run?' };
  };

  // Shareable results card. Renders into `container` and wires buttons.
  /* ---------------------------------------------------------------------- *
   * Parent share — student sends their result + a link to the parent landing
   * page (for-parents.html). The student's message is informational only — it must
   * NOT ask the parent to buy (DMCC Act 2024 Sch 20: no direct exhortation to
   * children to buy or to persuade adults to buy). Any pitch lives on the parent page. Works in
   * every game: native share sheet on mobile, clipboard copy on desktop.
   * ---------------------------------------------------------------------- */
  Arcade.shareWithParents = async function (opts) {
    opts = opts || {};
    let url;
    try { url = new URL('../../for-parents.html', location.href); }
    catch (e) { url = new URL('https://aistudymethod.com/for-parents.html'); }
    const p = url.searchParams;
    if (opts.score != null) p.set('s', String(opts.score));
    if (opts.total != null) p.set('t', String(opts.total));
    if (opts.subject) p.set('subj', opts.subject);
    if (opts.level)   p.set('level', opts.level);
    if (opts.topic)   p.set('topic', opts.topic);
    p.set('utm_source', 'arcade');
    p.set('utm_medium', 'parent_share');
    p.set('utm_campaign', 'parent_invite');
    const link = url.toString();

    const scoreStr = opts.score != null
      ? (opts.total != null ? opts.score + '/' + opts.total : String(opts.score))
      : null;
    const topicBit = opts.topic ? (' ' + opts.topic) : '';
    const msg = '📚 I’ve been revising' + topicBit + ' on Velvet Study'
      + (scoreStr ? ' and just scored ' + scoreStr : '')
      + '. Here’s how it works:';

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Velvet Study', text: msg, url: link });
        return { ok: true, method: 'native-share' };
      } catch (err) {
        if (err && err.name === 'AbortError') return { ok: false, cancelled: true };
        // else fall through to clipboard
      }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(msg + '\n' + link);
        return { ok: true, method: 'clipboard' };
      }
    } catch (err) { /* swallow */ }
    try { window.open(link, '_blank'); return { ok: true, method: 'open' }; }
    catch (err) { return { ok: false }; }
  };

  /* ---------------- answer masking (X8) -----------------------------------
     A definition shown as a clue must not contain its own answer
     ("measured in amperes" for Ampere, "The mass of the material" for Mass).
     Arcade.makeMasker(items) learns which words are generic in this topic
     (they appear in many definitions or in other terms, so they don't give
     the answer away) and returns mask(text, term):
       - the whole term (and its plural/hyphen forms) → ____
       - each distinctive word of the term, matched by stem → ____
         (a one-word term is always distinctive)
       - the term's symbol ("Mass, m", "Current (I)") inside ( ) or [ ] → __
     Prompts only: the answer itself, end-card lists and feedback keep the
     full text. Arcade.maskTerm(text, term) is the one-off form. */
  const MASK = '____';
  const MASK_STOP = new Set(('a an the of and or in on to for by with at from as is are be its it this that ' +
    'into per than not no one two').split(' '));
  function mkStem(w) {
    w = w.toLowerCase().replace(/[’']s$/, '');
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(ss|x|z|ch|sh)es$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  // Crude derivational root: reduction/reduced → "reduc", oxidation/oxidised → "oxid".
  const ROOT_SUFFIX = ['isation', 'ization', 'ation', 'ition', 'tion', 'sion', 'ising', 'izing', 'ised', 'ized',
    'ises', 'izes', 'ise', 'ize', 'ing', 'ed', 'es', 's', 'ive', 'ity', 'al', 'er', 'or', 'y', 'e'];
  function mkRoot(w) {
    for (const suf of ROOT_SUFFIX) if (w.length - suf.length >= 4 && w.endsWith(suf)) return w.slice(0, -suf.length);
    return w;
  }
  function mkMatch(dw, tw) {             // dw: word in the text; tw: word of the term
    const a = dw.toLowerCase(), b = tw.toLowerCase();
    if (a === b || mkStem(a) === mkStem(b)) return true;
    if (b.length >= 5 && a.length >= 5) {
      const ra = mkRoot(a), rb = mkRoot(b);
      const [s, l] = ra.length <= rb.length ? [ra, rb] : [rb, ra];
      if (s.length >= 4 && l.indexOf(s) === 0 && l.length - s.length <= 2) return true;
    }
    if (b.length >= 5 && a.indexOf(b) === 0 && a.length - b.length <= 3) return true;  // ampere/amperes, react/reacts
    if (b.length >= 7 && a.length >= 7) {                                                // photosynthesis/-ise
      let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++;
      if (k >= b.length - 1) return true;
    }
    return false;
  }
  function mkSplit(term) {               // "Mass, m" → {main:"Mass", sym:"m"}; "Current (I)" → sym "I"
    const raw = String(term || '');
    let sym = '';
    const comma = raw.split(/\s*,\s*/);
    if (comma.length > 1 && comma[1].length && comma[1].length <= 4) sym = comma[1];
    const br = raw.match(/\(([^)]{1,4})\)/);
    if (!sym && br) sym = br[1].trim();
    const main = comma[0].replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    return { main, sym };
  }
  const WORD_RE = /[A-Za-zÀ-ɏ][A-Za-zÀ-ɏ'’]*/g;
  function mkWords(s) { return (String(s || '').match(WORD_RE) || []); }
  function mkEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // opts.strict: hide every content word of the term, generic or not — for the
  // letter games (Crossword, System Breach, TermGuess, Anagram), where any word
  // of the answer shown in the clue gives letters away.
  Arcade.makeMasker = function (items, opts) {
    const strict = !!(opts && opts.strict);
    const list = (items || []).map(it => ({ term: it && (it.term || it[0]) || '', def: it && (it.def || it.definition || it[1]) || '' }));
    const n = list.length;
    if (n >= 6) Arcade._maskCtx = list;     // the topic's list, reused by the drill
    // document frequency (by stem) over the definitions, and use in other terms
    const df = new Map(), tf = new Map();
    list.forEach(it => {
      new Set(mkWords(it.def).map(mkStem)).forEach(s => df.set(s, (df.get(s) || 0) + 1));
      new Set(mkWords(mkSplit(it.term).main).map(mkStem)).forEach(s => tf.set(s, (tf.get(s) || 0) + 1));
    });
    function generic(w) {
      const s = mkStem(w);
      if ((tf.get(s) || 0) >= 3) return true;                       // shared by 3+ terms (…cell, …energy)
      const d = df.get(s) || 0;
      return n >= 6 && d >= 3 && d / n >= 0.3;                      // runs through the topic's definitions
    }
    return function mask(text, term) {
      let out = String(text == null ? '' : text);
      const { main, sym } = mkSplit(term);
      const tws = mkWords(main).filter(w => !MASK_STOP.has(w.toLowerCase()));
      if (!tws.length) return out;
      // 1. the whole phrase, any spacing/hyphenation, optional plural
      if (tws.length > 1) {
        const ph = mkWords(main).map(mkEsc).join('[\\s\\-‐–]+');
        out = out.replace(new RegExp('\\b' + ph + '(?:e?s)?\\b', 'gi'), MASK);
      }
      // 2. distinctive words of the term
      let keep = tws.length === 1 ? tws : tws.filter(w => w.length >= (strict ? 3 : 4) && (strict || !generic(w)));
      if (!keep.length && tws.length > 1) {                            // all generic: hide the rarest
        keep = [tws.slice().sort((x, y) => (df.get(mkStem(x)) || 0) - (df.get(mkStem(y)) || 0))[0]];
      }
      if (keep.length) {
        out = out.replace(WORD_RE, w => keep.some(k => mkMatch(w, k)) ? MASK : w);
      }
      // 3. the symbol, only inside ( ) or [ ] (never the article "a" in prose)
      if (sym && /^[A-Za-zΑ-ωµΩ][A-Za-z0-9Α-ωµΩ₀-₉_]{0,3}$/.test(sym)) {
        const sRe = new RegExp('(^|[^A-Za-z0-9Α-ωµΩ])' + mkEsc(sym) + '(?![A-Za-z0-9Α-ωµΩ])', 'g');
        out = out.replace(/[([][^()[\]]{0,80}[)\]]/g, grp => grp.replace(sRe, '$1__'));
      }
      // 4. a unit or symbol right after the blank ("measured in ____, C" / "____ (A)"):
      //    the term's own symbol, or a capital/Greek symbol of up to 3 characters.
      out = out.replace(/(____)(,\s*|\s*\(\s*)([A-ZΑ-Ωµ][a-zA-Z]?\d?|[A-Za-z]{1,3})(?=\s*[),.;:]|\s*$)(?!,\s*[A-Z](?:\s*,|\s+and\b))/g,
        (m0, b, sep, x) => (x === sym || /^[A-ZΑ-Ωµ][a-z]?\d?$/.test(x) || /^[A-Z]{1,3}$/.test(x)) ? b + sep + '__' : m0);
      return out.replace(/(____)(?:[\s\-]*____)+/g, '____');
    };
  };
  // For "which definition is TERM?" options: a definition that belongs to a
  // concept is shown with that concept's own term hidden; other text unchanged.
  Arcade.defOptionMasker = function (concepts) {
    const m = Arcade.makeMasker(concepts), owner = new Map();
    (concepts || []).forEach(c => { if (c && c.def && !owner.has(c.def)) owner.set(c.def, c.term); });
    return t => owner.has(t) ? m(t, owner.get(t)) : t;
  };
  /* Subject display names (Oct 2026). Game pages used to title-case the
     slug, giving "Pe" and "Art Design"; these match the lobby's names. */
  const SUBJECT_NAMES = {
    'pe': 'PE', 'art-design': 'Art & Design',
    'food-technology': 'Food Preparation & Nutrition', 'anthropology': 'Social & Cultural Anthropology',
  };
  Arcade.subjectName = function (slug) {
    const s = String(slug || '').trim().toLowerCase();
    return SUBJECT_NAMES[s] || s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  Arcade.maskTerm = function (text, term) { return Arcade.makeMasker([{ term, def: text }])(text, term); };

  /* X9 (Oct 2026): misconceptions that can stand in as a WRONG DEFINITION.
     Misconception-bank items are wrong answers to their own questions
     ("Its cell wall is made from cellulose fibres.", "78 °C, because…"), so
     offered as a definition of some other term they are eliminated on sight.
     A bank answer is only a fair distractor for TERM when its question asks
     what TERM means ("What is meant by reduction?", "What does 'osmosis'
     mean?", "Which statement defines electric field strength?"). Returns a
     Map: lower-cased term → [{ text, why, item }] (misconception and
     random_wrong, definition-shaped only). Terms with none simply fall back
     to other concepts' definitions in the games. */
  const TM_PRONOUN = /^(it|its|they|their|this|these|he|she)\b/i;
  function tmDefShaped(s) {
    s = String(s == null ? '' : s).trim();
    return s.length >= 15 && /\s/.test(s) && !/^[\d\s.,%×x^+\-−]+$/i.test(s) && !TM_PRONOUN.test(s);
  }
  Arcade.termMisconceptions = function (items, concepts) {
    const out = new Map();
    const Q = '["\'‘’“”]?';
    const pats = (concepts || []).map(c => {
      const name = mkSplit(c && c.term).main;
      if (!name || name.length < 3) return null;
      const t = mkEsc(name);
      const art = '(?:an? |the )?';
      return { c, re: new RegExp('^\\s*(?:in [a-z ]{3,30}, )?(?:'
        + 'what (?:is|are) (?:meant by )?(?:the term )?' + art + Q + t + Q + '\\s*\\??\\s*$'
        + '|what does (?:the term )?' + Q + t + Q + ' mean\\b'
        + '|define (?:the term )?' + art + Q + t + Q + '\\b'
        + '|(?:which|what) (?:statement|option|definition|one of these|of these)(?: best)? (?:defines|describes|explains) (?:the term )?' + art + Q + t + Q + '\\s*[?.:]?\\s*$'
        + '|what is (?:the|a) definition of (?:the term )?' + art + Q + t + Q + '\\s*\\??\\s*$'
        + ')', 'i') };
    }).filter(Boolean);
    (items || []).forEach(it => {
      if (!it || typeof it.q !== 'string') return;
      const hit = pats.filter(p => p.re.test(it.q));
      if (hit.length !== 1) return;                       // ambiguous or not a definition question
      const c = hit[0].c, key = String(c.term).toLowerCase();
      [it.misconception, it.random_wrong].forEach(m => {
        if (!tmDefShaped(m)) return;
        const text = String(m).trim();
        if (text.toLowerCase() === String(c.def || '').trim().toLowerCase()) return;
        if (String(it.correct || '').trim().toLowerCase() === text.toLowerCase()) return;
        if (!out.has(key)) out.set(key, []);
        if (!out.get(key).some(x => x.text === text)) out.get(key).push({ text, why: it.why || '', item: it });
      });
    });
    return out;
  };

  /* ---------------- misses list + drill (X10) -----------------------------
     Games pass opts.missed to renderEndCard: [{q, a, why?}] (question → right
     answer) or [{term, def}] (definition → term). The end card lists them
     under "Look again" and offers "Drill these N": a self-check card run
     (prompt → think → show answer → Got it / Not yet; "Not yet" comes back
     at the end, up to 3 times). opts.missedListed: the game already shows the
     list itself, so the card shows only the drill button. */
  // Bank text can carry light markup (<strong>, &amp;); the list and drill show plain text.
  function plainText(t) {
    return String(t == null ? '' : t).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
  }
  Arcade.normMissed = function (raw) {
    const out = [], seen = new Set();
    (Array.isArray(raw) ? raw : []).forEach(m => {
      if (!m) return;
      let it;
      if (m.kind === 'term' || (m.term != null && m.q == null)) {
        if (m.kind === 'term') m = { term: m.term || m.a, def: m.q, why: m.why };
        it = { kind: 'term', q: String(m.def || '').trim(), a: String(m.term).trim(), term: String(m.term), why: m.why ? String(m.why) : '' };
      } else {
        it = { kind: 'q', q: String(m.q || '').trim(), a: String(m.a == null ? '' : m.a).trim(), why: m.why ? String(m.why) : '', figure: m.figure || null, ask: m.ask ? String(m.ask) : '' };
      }
      it.q = plainText(it.q); it.a = plainText(it.a); it.why = plainText(it.why);
      if (it.term) it.term = plainText(it.term);
      if (!it.q || !it.a) return;
      const key = (it.q + '|' + it.a).toLowerCase();
      if (seen.has(key)) return;
      seen.add(key); out.push(it);
    });
    return out;
  };

  function missedHtml(items, listed) {
    const e = Arcade.escapeHtml, n = items.length;
    if (!n) return '';
    const btn = `<button type="button" class="ar-btn ar-btn-drill" id="ar-drill">🎯 Drill ${n === 1 ? 'this one' : 'these ' + n}</button>`;
    if (listed) return `<div class="ar-missed listed">${btn}</div>`;
    const SHOW = 3;
    const li = items.map((m, i) => `<li${i >= SHOW ? ' class="more" hidden' : ''}>`
      + (m.kind === 'term'
        ? `<b>${e(m.a)}</b><span>${e(m.q)}</span>`
        : `<span class="ar-missed-q">${e(m.q)}${m.figure ? ' <i class="ar-missed-fig">(with a diagram — open the drill to see it)</i>' : ''}</span><b>✓ ${e(m.a)}</b>${m.why ? `<em>${e(m.why)}</em>` : ''}`)
      + '</li>').join('');
    return `<div class="ar-missed" id="ar-missed">
        <div class="ar-missed-cap">LOOK AGAIN · ${n} ${n === 1 ? 'MISS' : 'MISSES'}</div>
        <ol class="ar-missed-list">${li}</ol>
        ${n > SHOW ? `<button type="button" class="ar-missed-more" id="ar-missed-more">Show all ${n}</button>` : ''}
        ${btn}
      </div>`;
  }

  Arcade.drill = function (rawItems, o) {
    o = o || {};
    const items = Arcade.normMissed(rawItems);
    if (!items.length) return;
    const e = Arcade.escapeHtml;
    const own = items.filter(i => i.kind === 'term').map(i => ({ term: i.term, def: i.q }));
    const ctx = Arcade._maskCtx || [];
    const masker = Arcade.makeMasker(ctx.concat(own.filter(o => !ctx.some(c => c.term === o.term))));
    let queue = items.map((it, i) => ({ it, i, tries: 0 }));
    const firstTime = new Set(), shaky = new Set(), resolved = new Set();
    let cur = null, revealed = false;
    const prevFocus = document.activeElement;
    const ov = document.createElement('div');
    ov.className = 'ar-drill';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Drill your misses');
    ov.innerHTML = `<div class="ar-drill-box">
        <div class="ar-drill-top"><span class="ar-drill-count" aria-live="polite"></span>
          <button type="button" class="ar-drill-x" aria-label="Close drill">✕</button></div>
        <div class="ar-drill-body"></div>
        <div class="ar-drill-btns"></div>
      </div>`;
    document.body.appendChild(ov);
    document.body.classList.add('ar-drilling');
    const body = ov.querySelector('.ar-drill-body'), btns = ov.querySelector('.ar-drill-btns'),
          count = ov.querySelector('.ar-drill-count');
    function close() {
      document.removeEventListener('keydown', onKey, true);
      ov.remove();
      document.body.classList.remove('ar-drilling');
      try { (o.returnFocus || prevFocus) && (o.returnFocus || prevFocus).focus(); } catch (err) {}
      o.onClose && o.onClose({ total: items.length, firstTime: firstTime.size, shaky: shaky.size });
    }
    function show() {
      revealed = false;
      if (!queue.length) return done();
      cur = queue.shift();
      const it = cur.it, left = items.length - resolved.size;
      count.textContent = `${left} left` + (cur.tries ? ' · second look' : '');
      const prompt = it.kind === 'term' ? masker(it.q, it.term) : it.q;
      body.innerHTML = `${it.kind === 'term' ? '<div class="ar-drill-ask">Which term is this?</div>' : it.ask ? `<div class="ar-drill-ask">${e(it.ask)}</div>` : ''}
        <div class="ar-drill-q">${e(prompt)}</div>
        ${it.figure ? `<div class="ar-drill-fig">${Arcade.figureHtml({ figure: it.figure })}</div>` : ''}
        <div class="ar-drill-hint">Say it or write it down first — then check.</div>
        <div class="ar-drill-a" hidden><b>${e(it.a)}</b>${it.why ? `<span>${e(it.why)}</span>` : ''}</div>`;
      btns.innerHTML = '<button type="button" class="ar-btn" data-act="show">Show answer</button>';
      btns.querySelector('button').focus();
    }
    function reveal() {
      revealed = true;
      body.querySelector('.ar-drill-a').hidden = false;
      body.querySelector('.ar-drill-hint').hidden = true;
      btns.innerHTML = '<button type="button" class="ar-btn ghost" data-act="again">↺ Not yet</button>'
        + '<button type="button" class="ar-btn" data-act="got">✓ Got it</button>';
      btns.querySelector('[data-act="got"]').focus();
    }
    function mark(got) {
      Arcade.sfx && (got ? Arcade.sfx.correct && Arcade.sfx.correct() : Arcade.sfx.click && Arcade.sfx.click());
      if (got) { if (!cur.tries) firstTime.add(cur.i); resolved.add(cur.i); }
      else {
        cur.tries++;
        if (cur.tries >= 3) { shaky.add(cur.i); resolved.add(cur.i); }
        else queue.push(cur);
      }
      show();
    }
    function done() {
      cur = null;
      const n = items.length, f = firstTime.size, s = shaky.size;
      count.textContent = 'Done';
      body.innerHTML = `<div class="ar-drill-done">
          <div class="ar-drill-big">${f} / ${n}</div>
          <div class="ar-drill-ask">first time</div>
          <p>${s ? `${s} still shaky — they're worth a second look tomorrow. ` : ''}${f === n ? 'Every one recalled first time. ' : ''}Now play it again and see if they stick under the clock.</p>
        </div>`;
      btns.innerHTML = (o.onAgain ? '<button type="button" class="ar-btn" data-act="play">▶ Play again</button>' : '')
        + '<button type="button" class="ar-btn ghost" data-act="close">Back to results</button>';
      btns.querySelector('button').focus();
      try { if (typeof window.plausible === 'function') window.plausible('Arcade drill', { props: { game: o.gameName || '', n: String(n), first: String(f) } }); } catch (err) {}
    }
    ov.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (ev.target === ov) return close();
      if (!b) return;
      if (b.classList.contains('ar-drill-x')) return close();
      const a = b.dataset.act;
      if (a === 'show') reveal();
      else if (a === 'got') mark(true);
      else if (a === 'again') mark(false);
      else if (a === 'close') close();
      else if (a === 'play') { close(); o.onAgain && o.onAgain(); }
    });
    function onKey(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); return; }
      if (!cur) return;
      const k = ev.key.toLowerCase();
      if (!revealed && (k === ' ' || k === 'enter') && ev.target === document.body) { ev.preventDefault(); reveal(); }
      else if (revealed && (k === 'y' || k === 'arrowright')) { ev.preventDefault(); mark(true); }
      else if (revealed && (k === 'n' || k === 'arrowleft')) { ev.preventDefault(); mark(false); }
      ev.stopPropagation();
    }
    document.addEventListener('keydown', onKey, true);
    show();
  };

  /* L14 (Oct 2026): the end card had up to 7 actions in one row, which
     pushed the leaderboard and the misses below the fold. Two primaries
     stay in .ar-ctas — Play again and Challenge a mate (plus any solid
     button a game adds, e.g. Hangman's "Next 10") — and everything else
     (Back to arcade, a game's ghost extras such as Vocab hub / Change
     difficulty / Share your streak) moves to a small row under them. Games
     append extras right after renderEndCard returns, so the row is tidied
     now and again whenever .ar-ctas changes. */
  const SHARE_LABEL = '🔥 Challenge a mate';
  function tidyCtas(container) {
    try {
      const ctas = container.querySelector('.ar-ctas');
      const more = container.querySelector('#ar-ctas-more');
      if (!ctas || !more) return;
      const move = () => {
        [...ctas.children].forEach(el => {
          if (el.id === 'ar-again' || el.id === 'ar-share') return;
          if (el.matches('.ar-btn:not(.ghost)')) return;          // a game's own primary
          el.classList.add('ar-mini');
          more.insertBefore(el, more.querySelector('#ar-parents'));
        });
      };
      move();
      const mo = new MutationObserver(move);
      mo.observe(ctas, { childList: true });
    } catch (err) { /* the end card must never break */ }
  }

  Arcade.renderEndCard = function (container, opts) {
    const e = Arcade.escapeHtml;
    const g = Arcade.grade(opts.pct);
    const hot = opts.hot || g.cls === 'd';
    const missed = Arcade.normMissed(opts.missed);

    /* L15 (Oct 2026): a first run on a topic used to get "★ NEW PERSONAL
       BEST" and a confetti burst, even at Rank D. It is now "First run —
       your score to beat"; the badge and burst are kept for a real beat. */
    let best = null, newBest = false, firstRun = false;
    if (opts.bestKey != null && opts.bestValue != null) {
      try { best = parseInt(localStorage.getItem(opts.bestKey)); } catch (err) {}
      if (isNaN(best)) best = null;
      firstRun = best === null;
      newBest = !firstRun && opts.bestValue > best;
      if (firstRun || newBest) { try { localStorage.setItem(opts.bestKey, String(opts.bestValue)); } catch (err) {} }
    }

    /* Result log — a rolling history of runs (capped at 200, oldest dropped)
       that powers the arcade lobby REVENGE rail. Best-effort only: any
       storage or parse failure is swallowed, the end card must never break. */
    try {
      let hist = [];
      try { hist = JSON.parse(localStorage.getItem('aism-results') || '[]'); } catch (err2) { hist = []; }
      if (!Array.isArray(hist)) hist = [];
      hist.push({
        path: location.pathname,
        href: location.pathname + (location.search || ''),
        topic: opts.topic || null,
        pct: opts.pct,
        game: opts.gameName || null,
        ts: Date.now(),
      });
      if (hist.length > 200) hist = hist.slice(hist.length - 200);
      localStorage.setItem('aism-results', JSON.stringify(hist));
    } catch (err) { /* result log is best-effort */ }

    /* Near-miss line — when the run lands within 5 points below a rank
       threshold (Rank S 95 / Rank A 80 / Rank B 60), say exactly how close
       it was. Speaks "Rank" (gaming), never "grade" (school). */
    let nearMiss = '', nearGap = null, nearLetter = '';
    try {
      const pctNum = Number(opts.pct);
      if (isFinite(pctNum)) {
        const rungs = [[95, 'S'], [80, 'A'], [60, 'B']];
        for (let ri = 0; ri < rungs.length; ri++) {
          const gap = Math.round((rungs[ri][0] - pctNum) * 10) / 10;
          if (gap > 0 && gap <= 5) {
            nearGap = gap;
            nearLetter = rungs[ri][1];
            nearMiss = '<div class="ar-near-miss" style="font-size:12.5px;letter-spacing:.4px;color:var(--ar-gold,#ffd60a);margin:-8px 0 14px;">'
              + e(gap + '% from Rank ' + rungs[ri][1] + ' — one more run') + '</div>';
            break;
          }
        }
      }
    } catch (err) { nearMiss = ''; nearGap = null; nearLetter = ''; }

    /* Primary CTA — Play again carries the near-miss hook when one applies,
       so the card points the player at the replay, not just the share. */
    let againLabel = '▶ Play again';
    if (nearGap != null && nearLetter) {
      againLabel = '▶ Play again — ' + nearGap + '% from Rank ' + nearLetter;
    }

    container.innerHTML = `
      <div class="ar-end ${hot ? 'hot' : ''}">
        <div class="ar-end-inner">
          <h2>${e(opts.gameEmoji || '🎮')} ${e(opts.gameName)}</h2>
          <div class="ar-end-topic">${e(opts.topic)}${opts.meta ? ' · ' + e(opts.meta) : ''}</div>
          <div class="ar-rank-cap" style="font-family:var(--ar-mono,ui-monospace,Menlo,Consolas,monospace);font-size:10px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:var(--ar-muted,#8a8fa3);margin-top:6px;">RANK</div>
          <div class="ar-grade ${g.cls}">${g.letter}</div>
          <div class="ar-grade-line">${e(g.line)}</div>
          ${nearMiss}
          ${opts.big != null ? `<div class="ar-end-big" id="ar-big">0</div><div class="ar-end-lbl">${e(opts.bigLabel || '')}</div>` : ''}
          ${opts.rows && opts.rows.length ? `<div class="ar-end-rows">${opts.rows.map(r => `<div class="ar-end-row"><b>${e(r.v)}</b><span>${e(r.l)}</span></div>`).join('')}</div>` : ''}
          ${opts.emojiGrid ? `<div class="ar-emoji-grid">${e(opts.emojiGrid)}</div>` : ''}
          ${newBest ? `<div class="ar-best">★ NEW PERSONAL BEST <span class="ar-best-was">(was ${e(best)}${e(opts.bestSuffix || '%')})</span></div>`
            : firstRun ? `<div class="ar-best old first">First run — your score to beat: ${e(opts.bestValue)}${e(opts.bestSuffix || '%')}</div>`
            : best !== null ? `<div class="ar-best old">Personal best: ${e(best)}${e(opts.bestSuffix || '%')}</div>` : ''}
          ${opts.insight ? `<div class="ar-insight">${e(opts.insight)}</div>` : ''}
          <div class="ar-ctas">
            <button class="ar-btn" id="ar-again">${e(againLabel)}</button>
            <button class="ar-btn ar-btn-share" id="ar-share">${e(SHARE_LABEL)}</button>
            ${(function() {
              // When the player came in from arcade.html, send them back to it
              // with their subject/level/board/topic still selected. Falls back
              // to the subjects catalog if they reached the game any other way.
              let ret = '';
              try { ret = sessionStorage.getItem('aism-arcade-return'); } catch (e) {}
              if (ret !== null && ret !== undefined) {
                return '<a class="ar-btn ghost" href="../arcade.html' + ret + '">Back to arcade</a>';
              }
              return '<a class="ar-btn ghost" href="../arcade.html">More games</a>';
            })()}
          </div>
          <div class="ar-ctas-more" id="ar-ctas-more">
            <button type="button" id="ar-parents" class="ar-parents-link" style="background:none;border:none;box-shadow:none;display:inline-block;padding:4px 8px;font-family:var(--ar-mono,ui-monospace,Menlo,Consolas,monospace);font-size:11px;font-weight:600;letter-spacing:1px;color:var(--ar-muted,#8a8fa3);text-decoration:underline;text-underline-offset:3px;cursor:pointer;">📲 Show your parents</button>
          </div>
          ${missedHtml(missed, opts.missedListed)}
          <div class="ar-watermark">aistudymethod.com</div>
        </div>
      </div>
    `;

    const bigEl = container.querySelector('#ar-big');
    if (bigEl && typeof opts.big === 'number') {
      Arcade.countUp(bigEl, opts.big, 900, opts.bigSuffix || '');
    } else if (bigEl) {
      bigEl.textContent = opts.big;
    }

    if (opts.pct >= 80) { Arcade.confettiRain(1800); Arcade.sfx.fanfare(); }
    else if (opts.pct >= 60) { Arcade.confettiBurst({ count: 50 }); Arcade.sfx.coin(); }
    else { Arcade.sfx.timeup(); }
    if (newBest) setTimeout(() => Arcade.confettiBurst({ count: 80, y: window.innerHeight * 0.25 }), 500);
    tidyCtas(container);

    const moreBtn = container.querySelector('#ar-missed-more');
    if (moreBtn) moreBtn.addEventListener('click', () => {
      container.querySelectorAll('.ar-missed-list li.more').forEach(li => { li.hidden = false; });
      moreBtn.remove();
    });
    const drillBtn = container.querySelector('#ar-drill');
    if (drillBtn) drillBtn.addEventListener('click', () => {
      Arcade.sfx.click();
      if (typeof opts.onDrill === 'function') return opts.onDrill(missed);
      Arcade.drill(missed, { gameName: opts.gameName, onAgain: opts.onAgain, returnFocus: drillBtn });
    });

    container.querySelector('#ar-again').addEventListener('click', () => {
      Arcade.sfx.click();
      opts.onAgain && opts.onAgain();
    });

    const shareBtn = container.querySelector('#ar-share');
    shareBtn.addEventListener('click', async () => {
      Arcade.sfx.click();
      const SHARE_NOW = shareBtn.textContent;   // a game may have relabelled it (Ghost Race)
      // Modern path: build the PNG flex card via Arcade.shareScore. The opts
      // object already carries everything the card needs; games can pass an
      // `opts.share = { subject, level, total, statLine }` for extras the
      // base opts don't cover.
      if (Arcade.shareScore) {
        shareBtn.disabled = true;
        const orig = shareBtn.textContent;
        shareBtn.textContent = '… preparing';
        // Derive sensible defaults for any share field the consumer didn't pass.
        const sh = opts.share || {};
        // Fallback statLine: if rows[] exist, join the first two non-empty as a ribbon
        let defaultStat = null;
        if (Array.isArray(opts.rows) && opts.rows.length) {
          defaultStat = opts.rows
            .filter(r => r && r.v)
            .slice(0, 2)
            .map(r => r.v + (r.l ? ' ' + r.l : ''))
            .join('  ·  ');
        }
        // Fallback subject/level: split opts.meta on the centred-dot separator
        let defLevel = null, defSubject = null;
        if (opts.meta && typeof opts.meta === 'string') {
          const parts = opts.meta.split('·').map(p => p.trim()).filter(Boolean);
          if (parts.length >= 1) defLevel = parts[0];
          if (parts.length >= 2) defSubject = parts[1];
        }
        try {
          const r = await Arcade.shareScore({
            gameName: opts.gameName,
            subject: sh.subject != null ? sh.subject : defSubject,
            level:   sh.level   != null ? sh.level   : defLevel,
            topic:   opts.topic,
            score:   sh.score   != null ? sh.score   : opts.big,
            total:   sh.total   != null ? sh.total   : null,
            pct:     opts.pct,
            rank:    g.letter,
            rankLine: g.line,
            bigLabel: sh.bigLabel != null ? sh.bigLabel : opts.bigLabel,
            statLine: sh.statLine != null ? sh.statLine : defaultStat,
            shareText: sh.shareText || null,   // a game's own caption (e.g. the Daily's grid)
          });
          if (r && r.ok) shareBtn.textContent = '✅ Sent!';
          else shareBtn.textContent = orig;
        } catch (err) {
          console.warn('[shareScore] failed', err);
          shareBtn.textContent = orig;
        } finally {
          setTimeout(() => { shareBtn.disabled = false; shareBtn.textContent = SHARE_NOW; }, 1800);
        }
        return;
      }
      // Legacy fallback (used only if share-score.js failed to load): text share.
      const lines = (opts.shareLines && opts.shareLines.slice()) || [];
      lines.push('🎓 aistudymethod.com');
      const text = lines.join('\n');
      let ok = false;
      try {
        if (navigator.share) { await navigator.share({ text }); ok = true; }
        else if (navigator.clipboard) { await navigator.clipboard.writeText(text); ok = true; }
      } catch (err) {
        try { await navigator.clipboard.writeText(text); ok = true; } catch (err2) {}
      }
      if (ok) {
        shareBtn.textContent = '✅ Sent!';
        Arcade.sfx.coin();
        setTimeout(() => { shareBtn.textContent = SHARE_NOW; }, 1800);
      }
    });

    // Parent share — informational link to for-parents.html (no purchase ask)
    const parentsBtn = container.querySelector('#ar-parents');
    if (parentsBtn) {
      const PARENT_LABEL = parentsBtn.textContent;
      parentsBtn.addEventListener('click', async () => {
        Arcade.sfx.click();
        parentsBtn.disabled = true;
        parentsBtn.textContent = '… preparing';
        const sh = opts.share || {};
        let defLevel = null, defSubject = null;
        if (opts.meta && typeof opts.meta === 'string') {
          const parts = opts.meta.split('·').map(x => x.trim()).filter(Boolean);
          if (parts.length >= 1) defLevel = parts[0];
          if (parts.length >= 2) defSubject = parts[1];
        }
        try {
          const r = await Arcade.shareWithParents({
            subject: sh.subject != null ? sh.subject : defSubject,
            level:   sh.level   != null ? sh.level   : defLevel,
            topic:   opts.topic,
            score:   sh.score   != null ? sh.score   : opts.big,
            total:   sh.total   != null ? sh.total   : null,
          });
          if (r && r.ok && r.method === 'clipboard') parentsBtn.textContent = '✅ Link copied!';
          else if (r && r.ok) parentsBtn.textContent = '✅ Shared!';
          else parentsBtn.textContent = PARENT_LABEL;
        } catch (err) {
          parentsBtn.textContent = PARENT_LABEL;
        } finally {
          setTimeout(() => { parentsBtn.disabled = false; parentsBtn.textContent = PARENT_LABEL; }, 2400);
        }
      });
    }

    return { grade: g, newBest, firstRun };
  };

  /* ---------------- countdown timer controller ---------------------------- */
  // Drives an .ar-timer fill bar. Returns {stop, remaining, addTime}.
  // ms === Infinity (reading pace "No clock") → bar shown dimmed and full,
  // never ends, remaining = 0 so time-based bonuses are simply not paid.
  let playQs = 0;   // question clocks started since the run began (X3)
  Arcade.timer = function (fillEl, ms, callbacks) {
    const cb = callbacks || {};
    // X3: a running question clock means a run is under way — collapse the
    // page header (rules, meta, badge) on phones and short screens. Games
    // without a clock call Arcade.playMode(true) when their run starts; the
    // end card turns it off again.
    try {
      playQs++;
      if (!document.body.classList.contains('ar-play')) Arcade.playMode(true);
      // Short desktop screens keep the rules on screen for the first question
      // and drop them from the second (CSS: body.ar-play-2). Phones collapse
      // from the first question.
      if (playQs >= 2) document.body.classList.add('ar-play-2');
    } catch (e) {}
    // Reading telemetry: a clock that follows Arcade.readMs() adopts that
    // question's word count; its stop()/end records one answer (see below).
    const rec = readCur; readCur = null;
    if (rec) rec.t0 = performance.now();
    if (!isFinite(ms)) {
      if (fillEl) { fillEl.style.transform = 'scaleX(1)'; fillEl.classList.add('off'); }
      return { stop() { logRead(rec, false); }, get remaining() { return 0; }, addTime() {} };
    }
    if (fillEl) fillEl.classList.remove('off');
    let total = ms, left = ms, last = performance.now(), raf = null, dead = false;
    let lastWholeSec = Math.ceil(ms / 1000);
    function step(now) {
      if (dead) return;
      // Clamp each frame's step: rAF stops in a hidden tab, and without the
      // clamp the whole hidden interval was charged in one frame on return.
      left -= Math.min(now - last, 250);
      last = now;
      const frac = Math.max(0, left / total);
      fillEl.style.transform = 'scaleX(' + frac + ')';
      fillEl.classList.toggle('warn', frac <= 0.5 && frac > 0.22);
      fillEl.classList.toggle('danger', frac <= 0.22);
      const whole = Math.ceil(left / 1000);
      if (whole !== lastWholeSec) {
        lastWholeSec = whole;
        if (whole <= 3 && whole > 0) Arcade.sfx.tick();
        cb.onSecond && cb.onSecond(whole);
      }
      if (left <= 0) {
        dead = true;
        fillEl.style.transform = 'scaleX(0)';
        logRead(rec, true);
        cb.onEnd && cb.onEnd();
        return;
      }
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return {
      stop() { if (!dead) logRead(rec, false); dead = true; if (raf) cancelAnimationFrame(raf); },
      get remaining() { return Math.max(0, left); },
      addTime(extra) { left = Math.min(total, left + extra); },
    };
  };

  /* ---------------- reading time ----------------------------------------
     Per-question clocks are sized to the text actually on screen, so a
     question with four sentence-length options gets more time than one with
     four single-word options. Model: words ÷ 200 wpm + 2 s to decide and tap.
     200 wpm sits just under published silent-reading rates for Years 10–11
     (Taylor 1965, grades 9–10: 214–224 wpm, via Brysbaert 2019), allowing for
     technical vocabulary and for comparing options.
     The player's pace setting multiplies it: standard ×1, extra ×1.5,
     untimed → Infinity (Arcade.timer then never ends and pays no bonus). */
  Arcade.READ_WPM = 200;
  Arcade.READ_DECIDE_MS = 2000;
  const PACE_KEY = 'aism-read-pace';
  const PACES = ['standard', 'extra', 'untimed'];
  let pace = 'standard';
  try { const p = localStorage.getItem(PACE_KEY); if (PACES.indexOf(p) >= 0) pace = p; } catch (e) {}
  Arcade.wordCount = function () {
    let n = 0;
    (function walk(v) {
      if (v == null) return;
      if (Array.isArray(v)) { v.forEach(walk); return; }
      const m = String(v).match(/[A-Za-z0-9À-ɏͰ-Ͽ]+(?:['’\-][A-Za-z0-9À-ɏ]+)*/g);
      n += m ? m.length : 0;
    })(Array.prototype.slice.call(arguments));
    return n;
  };
  Object.defineProperty(Arcade, 'readPace', {
    get() { return pace; },
    set(v) {
      if (PACES.indexOf(v) < 0) return;
      pace = v;
      try { localStorage.setItem(PACE_KEY, v); } catch (e) {}
      document.querySelectorAll('.ar-pace').forEach(syncPaceBtn);
    },
  });
  // readMs(textsOnScreen, minMs) → ms for this question (Infinity if untimed).
  // Pass every string the player must read: stem + all options.
  Arcade.readMs = function (texts, minMs) {
    Arcade.mountPaceButton();
    const words = Arcade.wordCount(texts);
    let ms;
    if (pace === 'untimed') ms = Infinity;
    else {
      ms = Math.max(minMs || 0, Math.round(words / Arcade.READ_WPM * 60000 + Arcade.READ_DECIDE_MS));
      if (pace === 'extra') ms = Math.round(ms * 1.5);
      ms = Math.ceil(ms / 1000) * 1000;   // whole seconds read better on screen
    }
    readCur = { words: words, allowed: ms, t0: null };
    return ms;
  };

  /* Reading telemetry — tests the 200 wpm model against real players.
     Each timed answer records {words on screen, ms to answer, timed out}.
     ONE Plausible custom event per finished run ("Arcade reading"), sent from
     renderEndCard, with banded props only (no free text, no per-answer
     events, so it costs one event per run against the Plausible quota). */
  let readCur = null;
  const readLog = [];
  function logRead(rec, timedOut) {
    if (!rec || rec.done || rec.t0 == null) return;
    rec.done = true;
    readLog.push({ words: rec.words, ms: performance.now() - rec.t0, allowed: rec.allowed, timedOut: !!timedOut });
  }
  function median(a) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function band(v, edges, labels) { for (let i = 0; i < edges.length; i++) if (v < edges[i]) return labels[i]; return labels[labels.length - 1]; }
  Arcade.readingSummary = function () {
    const n = readLog.length;
    if (!n) return null;
    const answered = readLog.filter(r => !r.timedOut && r.ms > 300);
    const wpm = median(answered.map(r => r.words / (r.ms / 60000)));
    const used = median(readLog.filter(r => isFinite(r.allowed)).map(r => Math.min(1, r.ms / r.allowed)));
    const tos = readLog.filter(r => r.timedOut).length;
    return {
      pace: pace,
      questions: n,
      timeouts: tos === 0 ? '0' : tos === 1 ? '1' : tos <= 3 ? '2-3' : '4+',
      timeout_rate: band(tos / n, [0.001, 0.1, 0.25, 0.5], ['0%', '<10%', '10-24%', '25-49%', '50%+']),
      answer_wpm: wpm == null ? 'n/a' : band(wpm, [100, 150, 200, 250, 300], ['<100', '100-149', '150-199', '200-249', '250-299', '300+']),
      time_used: used == null ? 'no clock' : band(used, [0.25, 0.5, 0.75, 0.95], ['<25%', '25-49%', '50-74%', '75-94%', '95%+']),
      words_median: band(median(readLog.map(r => r.words)), [20, 40, 60, 80], ['<20', '20-39', '40-59', '60-79', '80+']),
    };
  };
  Arcade.flushReading = function (gameName) {
    const sum = Arcade.readingSummary();
    readLog.length = 0;
    if (!sum) return;
    try {
      if (typeof window.plausible === 'function') {
        window.plausible('Arcade reading', { props: {
          game: String(gameName || document.title || '').slice(0, 40),
          pace: sum.pace, timeout_rate: sum.timeout_rate, answer_wpm: sum.answer_wpm,
          time_used: sum.time_used, words: sum.words_median,
        } });
      }
    } catch (e) { /* telemetry never breaks a game */ }
  };
  // Reading floor for feedback that auto-advances (no pace multiplier needed
  // for "untimed": feedback that waits for a tap is handled by the caller).
  Arcade.feedbackMs = function (texts, minMs) {
    const words = Arcade.wordCount(texts);
    let ms = Math.max(minMs || 0, Math.round(words / Arcade.READ_WPM * 60000 + 600));
    if (pace !== 'standard') ms = Math.round(ms * 1.5);
    return ms;
  };
  const PACE_LABEL = { standard: '⏱ 1×', extra: '⏱ +50%', untimed: '⏱ OFF' };
  const PACE_SAY = { standard: 'standard', extra: 'fifty percent extra', untimed: 'no clock' };
  function syncPaceBtn(b) {
    b.textContent = PACE_LABEL[pace];
    b.setAttribute('aria-label', 'Reading time: ' + PACE_SAY[pace] + '. Tap to change. Applies from the next question.');
    b.title = 'Reading time: ' + { standard: 'standard', extra: '+50% extra time', untimed: 'no clock (no speed bonus)' }[pace];
  }
  /* Ready gate for games that used to start their clock on page load.
     Shows a small card over the page; fn() runs on Start / Enter / Space. */
  Arcade.readyThen = function (fn, opts) {
    const o = opts || {};
    if (document.documentElement.classList.contains('reel-mode')) { fn(); return; }
    const ov = document.createElement('div');
    ov.className = 'ar-ready';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'ar-ready-h');
    ov.innerHTML = '<div class="ar-ready-card">'
      + '<div class="ar-label">' + Arcade.escapeHtml(o.label || 'Ready?') + '</div>'
      + '<h2 id="ar-ready-h">' + Arcade.escapeHtml(o.title || (document.querySelector('h1') || {}).textContent || 'Ready?') + '</h2>'
      + (o.text ? '<p>' + Arcade.escapeHtml(o.text) + '</p>' : '')
      + '<button type="button" class="ar-btn big">▶ Start</button>'
      + '<div class="ar-kbd-hint">Enter or Space to start</div></div>';
    document.body.appendChild(ov);
    const btn = ov.querySelector('button');
    let gone = false;
    const go = () => {
      if (gone) return; gone = true;
      document.removeEventListener('keydown', onKey, true);
      ov.remove();
      fn();
    };
    const onKey = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } };
    btn.addEventListener('click', go);
    document.addEventListener('keydown', onKey, true);
    try { btn.focus({ preventScroll: true }); } catch (e) {}
  };

  Arcade.mountPaceButton = function () {
    if (document.querySelector('.ar-pace')) return;
    const b = document.createElement('button');
    b.className = 'ar-pace';
    b.type = 'button';
    syncPaceBtn(b);
    b.addEventListener('click', () => {
      Arcade.readPace = PACES[(PACES.indexOf(pace) + 1) % PACES.length];
      Arcade.flashMsg && Arcade.flashMsg({ standard: 'CLOCK 1×', extra: 'CLOCK +50%', untimed: 'NO CLOCK' }[pace], 'var(--ar-cyan)');
    });
    (document.querySelector('.ar-tools') || document.body).appendChild(b);
  };

  /* ---------------- leaderboards (Bunny Edge + Bunny Database) ----------
     Set Arcade.LB_URL to the deployed edge-script hostname to go live, e.g.
       Arcade.LB_URL = 'https://aism-leaderboard.b-cdn.net';
     While empty, every leaderboard feature is a silent no-op.            */
  Arcade.LB_URL = 'https://aism-leaderboard-2dc3b.bunny.run';

  function lbGameId() {
    const base = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
    return base.replace(/^game-/, '');
  }
  const LB_LABELS = {
    'two-truths': 'Two Truths One Lie', 'odd-one': 'Odd One Out', 'connections': 'Connections Grid',
    'sequence': 'Sort the Sequence', 'wager': 'Wager', 'higher-lower': 'Higher or Lower',
    'falling-words': 'Falling Words', 'conveyor': 'Conveyor Belt', 'word-web': 'Word Web',
    'reveal-race': 'Reveal Race', 'daily-drill': 'Daily Drill', 'quiz': 'Vocab Quiz',
    'ghost-race': 'Ghost Race', 'claw': 'The Claw', 'coin-pusher': 'The Pusher',
    'pairs': 'Matching Pairs', 'hangman': 'System Breach', 'termguess': 'Term Guess',
    'anagram': 'Anagram', 'crossword': 'Crossword', 'pacman': 'Pac-Man Vocab',
    'spaceinvaders': 'Space Invaders', 'boss-rush': 'Boss Rush',
  };

  /* Play token — fetched once at page load (= start of play) so the server
     can verify elapsed play time when the score is submitted. Best-effort:
     if the fetch fails (offline, old v1 worker without /token) we simply
     submit without it, exactly as before. */
  let lbToken = null;
  function lbFetchToken() {
    try {
      if (!Arcade.LB_URL || !LB_LABELS[lbGameId()]) return;
      const p = new URLSearchParams({ game: lbGameId(), device: Arcade.lb.device() });
      fetch(Arcade.LB_URL + '/token?' + p)
        .then(r => (r.ok ? r.json() : null))
        .then(t => { if (t && t.tok && t.ts) lbToken = t; })
        .catch(() => {});
    } catch (e) { /* tokens are best-effort; never block the game */ }
  }

  Arcade.lb = {
    labels: LB_LABELS,
    enabled() { return !!Arcade.LB_URL && !!LB_LABELS[lbGameId()]; },
    device() {
      let id = null;
      try { id = localStorage.getItem('aism-device'); } catch (e) {}
      if (!id) {
        id = (crypto.randomUUID ? crypto.randomUUID()
          : 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, c => {
              const r = Math.random() * 16 | 0;
              return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
            }));
        try { localStorage.setItem('aism-device', id); } catch (e) {}
      }
      return id;
    },
    // The player's saved initials, or '' if they've never submitted (it used
    // to default to 'AAA', so first-timers landed on the board as AAA).
    initials(v) {
      if (v !== undefined) { try { localStorage.setItem('aism-initials', v); } catch (e) {} }
      let s = '';
      try { s = localStorage.getItem('aism-initials') || ''; } catch (e) {}
      return String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
    },
    /* Crew code (class competition, v3 worker) — exactly 4 chars A-Z0-9 or
       empty. The server treats anything invalid as absent, so these are
       cosmetic guards, not security. */
    crewClean(v) {
      const s = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      return s.length === 4 ? s : '';
    },
    crew(v) {
      if (v !== undefined) {
        try {
          if (v) localStorage.setItem('aism-crew', v);
          else localStorage.removeItem('aism-crew');
        } catch (e) {}
      }
      let s = '';
      try { s = this.crewClean(localStorage.getItem('aism-crew') || ''); } catch (e) {}
      return s;
    },
    /* Which board the player last looked at: 'crew' (MY CLASS) or 'all'. */
    crewView(v) {
      if (v !== undefined) { try { localStorage.setItem('aism-crew-view', v); } catch (e) {} }
      let s = 'crew';
      try { s = localStorage.getItem('aism-crew-view') || 'crew'; } catch (e) {}
      return s === 'all' ? 'all' : 'crew';
    },
    async top(game, opts) {
      const o = opts || {};
      const p = new URLSearchParams({ game, week: o.week || 'current', n: String(o.n || 10), device: this.device() });
      if (o.crew) p.set('crew', o.crew);
      const r = await fetch(Arcade.LB_URL + '/top?' + p);
      if (!r.ok) throw new Error('leaderboard unavailable');
      return r.json();
    },
    async champion(week) {
      const p = new URLSearchParams({ week: week || 'current', device: this.device() });
      const r = await fetch(Arcade.LB_URL + '/champion?' + p);
      if (!r.ok) throw new Error('leaderboard unavailable');
      return r.json();
    },
    async submit(data) {
      const body = { ...data, device: this.device() };
      if (lbToken) { body.tok = lbToken.tok; body.ts = lbToken.ts; }
      const r = await fetch(Arcade.LB_URL + '/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(out.error || 'submit failed');
      return out;
    },
    boardHtml(rows, kind) {
      const e = Arcade.escapeHtml;
      if (!rows || !rows.length) {
        return '<div class="ar-lb-empty">No runs yet this week — be the first on the board.</div>';
      }
      return '<ol class="ar-lb-list">' + rows.map(r => `
        <li class="${r.you ? 'you' : ''}">
          <span class="ar-lb-rank">${r.rank === 1 ? '👑' : '#' + r.rank}</span>
          <span class="ar-lb-name">${e(r.initials)}</span>
          <span class="ar-lb-meta">${e(kind === 'champion' ? (r.games + ' games') : (r.topic || ''))}</span>
          <span class="ar-lb-score">${e(String(kind === 'champion' ? r.points + ' pts' : r.score))}</span>
        </li>`).join('') + '</ol>';
    },
    /* [MY CLASS] / [EVERYONE] toggle shown above the board when a crew is
       set. Reuses .ar-btn with small inline overrides for the retro look. */
    toggleHtml(active) {
      const on = 'font-size:10px;padding:6px 12px;letter-spacing:1.5px;';
      const off = on + 'opacity:0.5;background:transparent;border:2px solid var(--ar-border-hi);color:var(--ar-text);box-shadow:none;';
      return '<div class="ar-lb-toggle" style="display:flex;gap:6px;justify-content:center;margin:2px 0 10px;">' +
        '<button type="button" class="ar-btn ar-lb-view" data-view="crew" style="' + (active === 'crew' ? on : off) + '">MY CLASS</button>' +
        '<button type="button" class="ar-btn ar-lb-view" data-view="all" style="' + (active === 'all' ? on : off) + '">EVERYONE</button></div>';
    },
    /* Chase line under the board, from a v3 response with `around` (entries
       around the player, each {rank, initials, score, you}). A v2 response
       has no `around`, so this degrades to nothing. Only rendered after the
       player has submitted. */
    chaseHtml(res) {
      try {
        if (!res || !Array.isArray(res.around)) return '';
        const e = Arcade.escapeHtml;
        const meIdx = res.around.findIndex(r => r && r.you);
        if (meIdx < 0) return '';
        const me = res.around[meIdx];
        const rank = Number(me.rank);
        const line = (txt) =>
          '<div class="ar-lb-chase" style="font-family:var(--ar-mono);font-size:11px;font-weight:700;letter-spacing:1.5px;color:var(--ar-cyan);margin-top:10px;">' + txt + '</div>';
        if (rank === 1) return line('YOU ARE #1 — DEFEND IT');
        if (!isFinite(rank) || rank <= 3) return '';   // already shining on the board
        const above = res.around[meIdx - 1];           // entry directly above
        if (!above) return '';
        const gap = Number(above.score) - Number(me.score);
        if (!isFinite(gap)) return '';
        if (gap <= 0) return line('YOU #' + e(String(rank)) + ' — LEVEL WITH ' + e(String(above.initials || '')) + ', ONE POINT TAKES IT');
        return line('YOU #' + e(String(rank)) + ' — ' + e(String(gap)) + ' PTS BEHIND ' + e(String(above.initials || '')));
      } catch (err) { return ''; }
    },
    /* Initials picker + submit + board, mounted under the end card. */
    mount(container, run) {
      const e = Arcade.escapeHtml;
      const saved = this.initials();
      const savedCrew = this.crew();
      container.innerHTML = `
        <div class="ar-lb">
          <div class="ar-lb-title">🏆 WEEKLY LEADERBOARD</div>
          <div class="ar-lb-sub">${saved.length === 3 ? 'Best run this week counts — tap your initials to change them' : 'Type your initials (3 letters) — best run this week counts'}</div>
          <div class="ar-lb-picker" role="group" aria-label="Initials">
            <input type="text" id="ar-lb-init" class="ar-lb-init" maxlength="3" value="${e(saved)}" placeholder="ABC"
              autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go"
              aria-label="Your initials, three letters or numbers">
            <button type="button" class="ar-btn ar-lb-go" id="ar-lb-go"${saved.length === 3 ? '' : ' disabled'}>SUBMIT</button>
          </div>
          <div class="ar-lb-crew" id="ar-lb-crew-row" style="margin-top:10px;">
            <label for="ar-lb-crew" style="display:block;font-family:var(--ar-mono);font-size:10px;letter-spacing:1.2px;text-transform:uppercase;color:var(--ar-muted);margin-bottom:4px;">Crew code (optional) — your class</label>
            <input type="text" id="ar-lb-crew" maxlength="4" value="${e(savedCrew)}" placeholder="e.g. 9BIO"
              autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Crew code, four letters or numbers"
              style="width:96px;text-align:center;font-family:var(--ar-mono);font-size:16px;font-weight:700;letter-spacing:3px;color:var(--ar-cyan);background:var(--ar-card);border:2px solid rgba(0,229,255,0.45);border-radius:10px;padding:8px 6px;text-transform:uppercase;">
          </div>
          <div class="ar-lb-board" id="ar-lb-board"></div>
        </div>`;

      /* L13 (Oct 2026): tap-to-type. The ▲▼ picker had 37×21 px arrows and
         took up to 18 taps a letter. Letters and digits only, upper-cased as
         typed; SUBMIT arms at three; Enter submits. Keys typed here never
         reach the game's own shortcuts (answer keys, F, M). */
      const go = container.querySelector('#ar-lb-go');
      const initInput = container.querySelector('#ar-lb-init');
      const cleanInit = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
      initInput.addEventListener('input', () => {
        const v = cleanInit(initInput.value);
        if (initInput.value !== v) initInput.value = v;
        go.disabled = v.length !== 3;
      });
      initInput.addEventListener('keydown', ev => {
        ev.stopPropagation();
        if (ev.key === 'Enter') { ev.preventDefault(); if (!go.disabled) go.click(); }
      });
      initInput.addEventListener('focus', () => { try { initInput.select(); } catch (err) {} });

      const board = container.querySelector('#ar-lb-board');
      const crewInput = container.querySelector('#ar-lb-crew');
      // Auto-uppercase and strip anything that is not A-Z0-9 as they type.
      try {
        crewInput.addEventListener('input', () => {
          const v = String(crewInput.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
          if (crewInput.value !== v) crewInput.value = v;
        });
        crewInput.addEventListener('keydown', ev => ev.stopPropagation());
      } catch (err) { /* cosmetic only */ }

      /* Board rendering — crew-aware (v3 worker) but degrades silently
         against the v2 worker: the crew param is ignored there (global board
         comes back) and there is no `around`, so no chase line renders. */
      const lb = this;
      let submitted = false;   // chase line only appears once the player is on the board
      let lastRes = null;      // last /submit response, fallback if a refetch fails
      let fetchSeq = 0;        // ignore stale in-flight fetches

      function renderBoard(res, view) {
        try {
          let html = '';
          if (lb.crew()) html += lb.toggleHtml(view);
          html += lb.boardHtml(res && res.board);
          if (submitted) html += lb.chaseHtml(res);
          board.innerHTML = html;
          board.querySelectorAll('.ar-lb-view').forEach(b =>
            b.addEventListener('click', () => {
              try { Arcade.sfx.click(); } catch (err) {}
              lb.crewView(b.dataset.view === 'crew' ? 'crew' : 'all');
              refreshBoard();
            }));
        } catch (err) { /* the end card must never break */ }
      }

      function refreshBoard() {
        try {
          const crew = lb.crew();
          const useCrew = !!crew && lb.crewView() === 'crew';
          const id = ++fetchSeq;
          lb.top(run.game, useCrew ? { crew } : {}).then(res => {
            if (id === fetchSeq) renderBoard(res, useCrew ? 'crew' : 'all');
          }).catch(() => {
            if (id === fetchSeq && lastRes) renderBoard(lastRes, 'all');
          });
        } catch (err) { /* silent */ }
      }

      go.addEventListener('click', async () => {
        const initials = cleanInit(initInput.value);
        if (initials.length !== 3) { go.disabled = true; return; }
        go.disabled = true;
        go.textContent = '…';
        // Read + persist the optional crew code (empty clears it; anything
        // not exactly 4 chars A-Z0-9 is treated as absent).
        let crew = '';
        try {
          crew = this.crewClean(crewInput ? crewInput.value : '');
          this.crew(crew);
        } catch (err) { crew = ''; }
        try {
          const payload = { game: run.game, score: run.score, initials, topic: run.topic || '', stem: run.stem || '' };
          if (crew) payload.crew = crew;
          /* Analytics copy. The leaderboard payload has no subject/level/board,
             so recover them from the mission breadcrumb written at launch. */
          try {
            let m = {};
            try { m = JSON.parse(localStorage.getItem('aism-last-mission') || '{}') || {}; } catch (e) {}
            Arcade.track('score_submit', {
              game: run.game, score: run.score,
              subject: m.subject, level: m.level, board: m.board,
              topic: m.topic || run.topic || '', topic_label: m.topicLabel,
              max_score: run.max || null, correct: run.correct || null, total: run.total || null,
              duration_ms: run.durationMs || null, completed: 1,
            });
          } catch (e) {}
          const res = await this.submit(payload);
          this.initials(initials);
          submitted = true;
          lastRes = res;
          fetchSeq++;          // invalidate any in-flight initial board fetch
          Arcade.sfx.fanfare();
          if (res.rank && res.rank <= 3) Arcade.confettiBurst({ count: 70 });
          container.querySelector('.ar-lb-picker').innerHTML =
            `<div class="ar-lb-result">${res.rank === 1 ? '👑 #1 THIS WEEK!' : 'RANK #' + e(String(res.rank)) + ' THIS WEEK'}</div>`;
          try {
            const row = container.querySelector('#ar-lb-crew-row');
            if (row) row.style.display = 'none';
          } catch (err) { /* cosmetic only */ }
          if (crew && this.crewView() === 'crew') {
            refreshBoard();    // class view: refetch /top?crew=… (falls back to res)
          } else {
            renderBoard(res, 'all');
          }
        } catch (err) {
          go.disabled = cleanInit(initInput.value).length !== 3;
          go.textContent = 'SUBMIT';
          board.innerHTML = '<div class="ar-lb-empty">' + e(String(err.message || 'Could not reach the leaderboard.')) + '</div>';
        }
      });

      // show the current board straight away (class view by default when a
      // crew is remembered, with a MY CLASS / EVERYONE toggle)
      refreshBoard();
    },
  };

  // Grab a play token as soon as the library loads on a leaderboard game page,
  // stamping the start of play (the submit-time server check needs a believable
  // elapsed time between token issue and score submission).
  lbFetchToken();

  /* ---------------- keep the moment on screen (Oct 2026) ----------------
     On phones the verdict + explanation + Next, and later the end card, were
     rendered below the fold: players never saw why they were wrong, and the
     rank stamp / score count-up played off-screen.
     Arcade.bringIntoView(els, {align}) scrolls the page — never upward past
     the fixed nav, never inside a fixed overlay, instantly (so an animation
     that is just starting is actually seen). align 'top' puts the first
     element just under the nav; default only scrolls as far as needed to
     show the bottom of the group without pushing its top under the nav. */
  function inFixedLayer(el) {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const p = getComputedStyle(n).position;
      if (p === 'fixed' || p === 'sticky') return true;
    }
    return false;
  }
  function navBottom() {
    const nav = document.querySelector('nav');
    if (!nav) return 0;
    const r = nav.getBoundingClientRect();
    return r.height && getComputedStyle(nav).position === 'fixed' ? Math.max(0, r.bottom) : 0;
  }
  // Phone play mode: during a run, a phone shows only a one-line title above
  // the game (rules paragraph, meta line and badge hidden; CSS in arcade.css).
  // Only removes descriptive text: no heights, no overflow clamps.
  Arcade.playMode = function (on) {
    try {
      document.body.classList.toggle('ar-play', !!on);
      if (!on) { document.body.classList.remove('ar-play-2'); playQs = 0; }
    } catch (e) {}
  };
  Arcade.isPhone = function () {
    try { return window.matchMedia('(max-width: 760px)').matches; } catch (e) { return false; }
  };
  Arcade.bringIntoView = function (els, o) {
    try {
      const list = (Array.isArray(els) ? els : [els]).filter(el => el && el.isConnected && !inFixedLayer(el));
      const rects = list.map(el => el.getBoundingClientRect()).filter(r => r.height > 0 || r.width > 0);
      if (!rects.length) return;
      const top = Math.min.apply(null, rects.map(r => r.top));
      const bottom = Math.max.apply(null, rects.map(r => r.bottom));
      // clientHeight, not innerHeight: on phones innerHeight follows the
      // layout viewport, which balloons if anything overflows sideways.
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const ceil = navBottom() + 8, floor = vh - 12;
      let dy;
      if (o && o.align === 'top') dy = top - ceil;
      else {
        if (bottom <= floor) return;                    // already fully visible
        dy = Math.min(bottom - floor, top - ceil);      // never hide the top
      }
      if (dy > 2 || (o && o.align === 'top' && Math.abs(dy) > 2)) { jumpTo(window.scrollY + dy); return true; }
    } catch (e) { /* scrolling must never break a game */ }
    return false;
  };
  // Instant, even though the site sets html { scroll-behavior: smooth }:
  // the moment (verdict, rank stamp) must be on screen as it starts.
  function jumpTo(y) {
    y = Math.max(0, Math.round(y));
    try { window.scrollTo({ top: y, behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, y); }
  }

  // Every game marks its verdict with .ar-feedback (made fresh, or re-classed).
  // Watch for it and bring verdict + Next button into view together.
  (function watchFeedback() {
    if (typeof MutationObserver === 'undefined' || !document.documentElement) return;
    let pending = null;
    const nextBtnFor = fb => {
      const ids = ['next', 'next-btn', 'btn-next', 'lock-in'];
      for (const id of ids) { const b = document.getElementById(id); if (b && b.offsetParent) return b; }
      const wrap = document.getElementById('nextWrap');
      return wrap && wrap.querySelector('button') || null;
    };
    // When we scrolled down to a verdict, scroll back once that verdict is
    // cleared for the next round — otherwise the new question sits above the
    // screen. Skipped if the player scrolled meanwhile, or an end card is up.
    let back = null;   // { fb, from }
    const endUp = () => { const ec = document.querySelector('.ar-end-inner'); return !!(ec && ec.offsetParent); };
    const maybeRestore = () => {
      if (!back) return;
      const f = back.fb;
      if (f.isConnected && f.offsetParent && (f.textContent || '').trim()) return;   // still showing
      const b = back; back = null;
      if (endUp()) return;
      jumpTo(b.from);                 // where they were when they answered
    };
    const fire = fb => {
      pending = fb;
      requestAnimationFrame(() => setTimeout(() => {   // let the Next button land too
        const f = pending; pending = null;
        if (!f || !f.isConnected || endUp()) return;
        if (!(f.textContent || '').trim()) return;
        const from = window.scrollY;
        if (Arcade.bringIntoView([f, nextBtnFor(f)])) back = { fb: f, from: from };
      }, 30));
    };
    const isFb = n => n && n.nodeType === 1 && n.classList &&
      (n.classList.contains('ar-feedback') || n.classList.contains('oo-why'));
    const mo = new MutationObserver(muts => {
      maybeRestore();
      for (const m of muts) {
        if (m.type === 'attributes') { if (isFb(m.target)) { fire(m.target); return; } continue; }
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue;
          const f = isFb(n) ? n : (n.querySelector && n.querySelector('.ar-feedback, .oo-why'));
          if (f) { fire(f); return; }
        }
      }
    });
    const start = () => mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();

  // Hook: every end card with a numeric best value gets the leaderboard UI.
  const _renderEndCard = Arcade.renderEndCard;
  Arcade.renderEndCard = function (container, opts) {
    try { Arcade.playMode(false); } catch (e) {}   // X3: the run is over — header back
    const out = _renderEndCard(container, opts);
    // The rank stamp + count-up start now: show the card from its top.
    try {
      const card = container && (container.querySelector('.ar-end') || container);
      if (card) {
        Arcade.bringIntoView(card, { align: 'top' });
        // again once the game has hidden its play area (the card moves up)
        setTimeout(() => { if (window.scrollY > 0 || card.getBoundingClientRect().top > 60) Arcade.bringIntoView(card, { align: 'top' }); }, 120);
      }
    } catch (e) {}
    Arcade.flushReading(opts && opts.gameName);
    try { Arcade.nextCabinet(container); } catch (e) {}   // legacy template pages only
    try {
      if (Arcade.lb.enabled() && typeof opts.bestValue === 'number' && opts.bestValue > 0) {
        const inner = container.querySelector('.ar-end-inner');
        if (inner) {
          const mountEl = document.createElement('div');
          inner.insertBefore(mountEl, inner.querySelector('.ar-watermark'));
          Arcade.lb.mount(mountEl, {
            game: lbGameId(),
            score: Math.floor(opts.bestValue),
            topic: opts.topic || '',
            stem: (new URLSearchParams(location.search)).get('spec') || '',
          });
        }
      }
    } catch (e) { /* leaderboards must never break an end card */ }
    return out;
  };

  /* RUN EVENTS (Dec 2026) — three Plausible custom events so completion rate
     and replay rate can be compared across every engine (quiz cabinets, vocab
     games and the legacy templates all load this file):
       'Arcade run: start'   first answer of a run: the first sfx.correct /
                             sfx.wrong since page load or since the last end
                             card (drills excluded)
       'Arcade run: end'     the end card of a run that started
       'Arcade: play again'  the end card's (or the drill's) Play again
       'Arcade run: quit'    the page is left (pagehide) while a run is under
                             way: started, no end card yet. Props add answers
                             (how many sfx.correct/wrong calls in the run,
                             banded 1, 2, 3, 4-5, 6-10, 11-20, 21+), last
                             (right / wrong: the final answer before leaving)
                             and time in the run (<15s, 15-59s, 1-2m, 3m+).
                             Runs that vanish with no end and no quit were lost
                             to a closed or backgrounded tab (Dec 2026, added
                             21 Dec).
     Props: game (page slug; legacy template pages by type, e.g.
     legacy-mob-quiz), level, entry (lobby / quick-play / revise / lesson /
     vocab-hub / external / direct / other); on end also rank (S–D) and an
     accuracy band. Banded props only, no free text. Telemetry never breaks a
     game: every call is wrapped. */
  (function runEvents() {
    // Game pages only: the lobby loads this file too (its RESET button plays
    // the "wrong" sound, which must not count as a run).
    if (!/\/classcraft\/(quizzes\/|vocab-hub\/game-|games\/)/.test(location.pathname)) return;
    let started = false;
    let nAns = 0, lastRes = 'n/a', t0 = 0, quitSent = false;
    function send(name, props) {
      try { if (typeof window.plausible === 'function') window.plausible(name, { props: props }); } catch (e) {}
    }
    const GAME = (function () {
      try {
        const base = (location.pathname.split('/').pop() || '').replace(/\.html$/, '').replace(/^game-/, '');
        if (/\/classcraft\/games\//.test(location.pathname)) {
          const m = base.match(/(mob-quiz|verify|memory|sort|timeline|diagram|quiz\d?)$/);
          return 'legacy-' + (m ? m[1] : 'other');
        }
        return base || 'unknown';
      } catch (e) { return 'unknown'; }
    })();
    const LEVEL = (function () {
      try {
        const q = new URLSearchParams(location.search);
        let vm = '';   // vocab games: the level is in the seeded meta ("Biology GCSE")
        try { vm = (JSON.parse(sessionStorage.getItem('vocabMeta') || '{}') || {}).subject || ''; } catch (e) {}
        const s = ((q.get('spec') || '') + ' ' + (q.get('level') || '') + ' ' + location.pathname + ' ' + vm).toLowerCase();
        const m = s.match(/(?:^|[-_\/ ])(ks3|igcse|gcse|a-level|alevel|ibdp|ib|ap)(?=[-_.\/ ]|$)/);
        if (!m) return 'unknown';
        return { alevel: 'a-level', ib: 'ibdp', igcse: 'gcse' }[m[1]] || m[1];
      } catch (e) { return 'unknown'; }
    })();
    const ENTRY = (function () {
      try {
        // Quick Play marks its own launch (arcade.html) — the referrer alone
        // can't tell it from a hand-picked cabinet.
        const qp = sessionStorage.getItem('aism-qp');
        if (qp) { sessionStorage.removeItem('aism-qp'); if (qp === GAME) return 'quick-play'; }
      } catch (e) {}
      try {
        if (!document.referrer) return 'direct';
        const r = new URL(document.referrer);
        if (r.host !== location.host) return 'external';
        const p = r.pathname;
        if (/\/classcraft\/arcade\.html$/.test(p)) return 'lobby';
        if (/^\/revise\//.test(p) || /-revision-games\.html$/.test(p)) return 'revise';
        if (/\/classcraft\/adventures\//.test(p) || /^\/lessons/.test(p)) return 'lesson';
        if (/\/vocab-hub\//.test(p)) return 'vocab-hub';
        return 'other';
      } catch (e) { return 'other'; }
    })();
    function props(extra) { return Object.assign({ game: GAME, level: LEVEL, entry: ENTRY }, extra || {}); }
    function accBand(pct) {
      if (typeof pct !== 'number' || !isFinite(pct)) return 'n/a';
      return pct < 40 ? '<40%' : pct < 60 ? '40-59%' : pct < 80 ? '60-79%' : pct < 95 ? '80-94%' : '95%+';
    }
    // Arcade.sfxFx: the same sounds without counting as an answer, for game
    // moments that are not answers (a missed claw grab, a Pac-Man death).
    // Pages call (Arcade.sfxFx || Arcade.sfx).wrong() so an old cached copy
    // of this file still plays the sound.
    Arcade.sfxFx = { correct: Arcade.sfx && Arcade.sfx.correct, wrong: Arcade.sfx && Arcade.sfx.wrong };
    ['correct', 'wrong'].forEach(function (k) {
      const f = Arcade.sfx && Arcade.sfx[k];
      if (typeof f !== 'function') return;
      Arcade.sfx[k] = function () {
        try {
          if (!started && !document.body.classList.contains('ar-drilling')) {
            started = true; nAns = 0; t0 = Date.now(); quitSent = false;
            send('Arcade run: start', props());
          }
          if (started) { nAns++; lastRes = (k === 'correct') ? 'right' : 'wrong'; }
        } catch (e) {}
        return f.apply(this, arguments);
      };
    });
    function ansBand(n) {
      return n <= 3 ? String(n) : n <= 5 ? '4-5' : n <= 10 ? '6-10' : n <= 20 ? '11-20' : '21+';
    }
    function timeBand(ms) {
      const s = ms / 1000;
      return s < 15 ? '<15s' : s < 60 ? '15-59s' : s < 180 ? '1-2m' : '3m+';
    }
    // Leaving mid-run. fetch keepalive in the Plausible script lets this
    // survive the unload. Once per run; a bfcache restore that carries on
    // playing and then finishes will also log an end (rare, accepted).
    window.addEventListener('pagehide', function () {
      try {
        if (!started || quitSent) return;
        quitSent = true;
        send('Arcade run: quit', props({ answers: ansBand(nAns), last: lastRes, time: timeBand(Date.now() - t0) }));
      } catch (e) {}
    });
    const _rec = Arcade.renderEndCard;
    Arcade.renderEndCard = function (container, opts) {
      try {
        opts = opts || {};
        if (started) {
          started = false;
          let rank = 'n/a';
          try { if (typeof opts.pct === 'number') rank = Arcade.grade(opts.pct).letter; } catch (e) {}
          send('Arcade run: end', props({ rank: rank, accuracy: accBand(opts.pct) }));
        }
        if (typeof opts.onAgain === 'function' && !opts.onAgain._runEv) {
          const again = opts.onAgain;
          const w = function () { send('Arcade: play again', props()); return again.apply(this, arguments); };
          w._runEv = true;
          opts = Object.assign({}, opts, { onAgain: w });
        }
      } catch (e) {}
      return _rec.call(this, container, opts);
    };
  })();

  /* NEXT CABINET (Oct 2026) — on the six legacy template pages
     (/classcraft/games/*.html), whose only exit used to be "More games" to
     the whole catalogue, the end card offers two sibling games from the same
     subject and level: the same topic in a different game first, then other
     games. Data: arcade/legacy/_pages.json (page → list) + that list, both
     written by arcade/build-index.py. Any failure just leaves the card out. */
  const NEXT_KIND = {
    'MOB QUIZ': '🏃 Mob Quiz', 'MEMORY MATCH': '🃏 Memory Match', 'SORT': '📦 Sorting Rush',
    'QUIZ': '⚡ Quiz Gauntlet', 'TIMELINE': '🕰️ Timeline', 'DIAGRAM': '🏷️ Label It',
  };
  Arcade.nextCabinet = function (container) {
    const m = location.pathname.match(/\/classcraft\/games\/([^\/]+)\.html$/);
    if (!m || !container || container.querySelector('.ar-next-cab')) return;
    const self = m[1];
    const inner = container.querySelector('.ar-end-inner');
    if (!inner) return;
    const slot = document.createElement('div');
    slot.className = 'ar-next-cab';
    slot.hidden = true;
    const after = inner.querySelector('#ar-ctas-more') || inner.querySelector('.ar-ctas');
    if (after && after.nextSibling) inner.insertBefore(slot, after.nextSibling); else inner.appendChild(slot);
    const base = '../arcade/legacy/';
    fetch(base + '_pages.json').then(r => r.ok ? r.json() : null).then(ix => {
      if (!ix || !ix.p || ix.p[self] == null) return null;
      return fetch(base + ix.k[ix.p[self]] + '.json').then(r => r.ok ? r.json() : null);
    }).then(list => {
      if (!Array.isArray(list)) return;
      const me = list.find(g => g.f === 'games/' + self + '.html');
      const others = Arcade.shuffle(list.filter(g => g.f !== 'games/' + self + '.html' && g.f && g.t));
      const picks = [];
      const add = g => { if (g && picks.length < 2 && !picks.includes(g)) picks.push(g); };
      if (me) others.filter(g => g.t === me.t && g.k !== me.k).forEach(add);     // same topic, other game
      others.filter(g => !me || g.k !== me.k).forEach(add);                        // other games
      others.forEach(add);
      if (!picks.length) return;
      const e = Arcade.escapeHtml;
      slot.innerHTML = '<div class="ar-label" style="margin:14px 0 8px;text-align:center;">Next cabinet</div>'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">'
        + picks.map(g => '<a class="ar-btn ghost" style="flex:1 1 180px;min-width:0;text-decoration:none;display:flex;flex-direction:column;gap:2px;align-items:center;padding:10px 12px;" href="../' + e(g.f) + '">'
          + '<span style="font-weight:700;">' + e(NEXT_KIND[g.k] || g.k) + '</span>'
          + '<span style="font-size:12px;font-weight:500;opacity:0.8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;">' + e(g.t) + '</span></a>').join('')
        + '</div>';
      slot.hidden = false;
    }).catch(() => {});
  };

  window.Arcade = Arcade;

  // Any game "← Back to subjects" link becomes "← Back to arcade", returning the
  // player to the arcade picker with their subject/level/board/topic restored
  // (the arcade saves its URL state to sessionStorage on launch and restores it).
  (function () {
    function arcadeHref() {
      var ret = '';
      try { ret = sessionStorage.getItem('aism-arcade-return') || ''; } catch (e) {}
      return '../arcade.html' + ret;
    }
    function rewire() {
      var as = document.getElementsByTagName('a');
      for (var i = 0; i < as.length; i++) {
        var a = as[i], t = (a.textContent || '').trim();
        if (/back to subjects$/i.test(t)) {
          a.setAttribute('href', arcadeHref());
          a.textContent = t.replace(/subjects/i, 'arcade');
        }
      }
    }
    function init() {
      rewire();
      try {
        var mo = new MutationObserver(function () { rewire(); });
        mo.observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  })();
})();

/* ── in-game tools rail: back-to-arcade + fullscreen ───────────────────────
   Self-initialising: every game page (quizzes/ and vocab-hub/) already loads
   arcade.js, so no per-game edit is needed.

   Back-to-arcade: before launching, arcade.html stores its own query string in
   sessionStorage['aism-arcade-return'], so returning restores the player's
   subject / level / board / topic rather than dumping them at the top. Only
   daily-drill used that, and only on its end screen - so a player who opened
   the wrong game had no way back mid-play. 14 of 15 quizzes games had no back
   affordance at all, and the vocab-hub games returned to vocab-hub.html, a
   different hub, without the presets.

   Fullscreen reclaims the site nav plus the browser's own chrome (on a phone,
   the URL bar) - the largest block of vertical space available without
   touching any game's layout.                                                */
(function () {
  if (typeof document === 'undefined') return;

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    if (document.querySelector('.ar-tools')) return;          // already mounted
    /* One HUD rail (Oct 2026). The ⏱ / 🔊 buttons used to float bottom-right
       and the login/coin chip top-right; between them they covered Hangman's
       keys, the Space Invaders FIRE button, the Claw ▶ button, answer tiles,
       Pause/Quit and the rail's own ← Arcade. Everything now lives in ONE rail
       that sits in the site nav's own flex row (or the lobby's top bar), so the
       browser lays it out and it can never sit on top of a game's controls. */
    var navInner = document.querySelector('nav .nav-inner');
    var lobbyBar = !navInner && /\/arcade\.html$/.test(location.pathname) && document.querySelector('.topbar');
    var gamePage = document.body.classList.contains('arcade') || document.querySelector('.ar-wrap') || document.querySelector('.app');
    if (!lobbyBar && !gamePage) return;

    var rail = document.createElement('div');
    rail.className = 'ar-tools';

    if (lobbyBar) {                       // lobby: sound + account only
      rail.classList.add('in-topbar');
      lobbyBar.appendChild(rail);
      adopt(rail);
      return;
    }

    /* ── back to the arcade, with the player's selection intact ── */
    var ret = '';
    try { ret = sessionStorage.getItem('aism-arcade-return') || ''; } catch (e) {}
    if (ret && ret.charAt(0) !== '?') ret = '?' + ret;
    var back = document.createElement('a');
    back.className = 'ar-tool ar-back-btn';
    back.href = '../arcade.html' + ret;
    back.textContent = '← Arcade';
    back.title = ret ? 'Back to the arcade, with your subject and topic still selected'
                     : 'Back to the arcade';
    back.setAttribute('aria-label', back.title);
    rail.appendChild(back);

    /* ── fullscreen ── */
    var el = document.documentElement;
    var canFs = !!(el.requestFullscreen || el.webkitRequestFullscreen);
    var btn = null;
    if (canFs) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ar-tool ar-fs-btn';
      rail.appendChild(btn);

      var isFs = function () {
        return !!(document.fullscreenElement || document.webkitFullscreenElement);
      };
      var paint = function () {
        var on = isFs();
        btn.textContent = on ? '✕' : '⛶';
        btn.title = on ? 'Exit fullscreen (Esc)' : 'Play fullscreen';
        btn.setAttribute('aria-label', btn.title);
      };
      paint();

      btn.addEventListener('click', function () {
        try {
          if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
          else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
        } catch (e) { /* a refused request must never break the game */ }
      });
      ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
        document.addEventListener(ev, paint);
      });
    }

    if (navInner) {
      rail.classList.add('in-nav');
      document.body.classList.add('ar-has-rail');
      navInner.insertBefore(rail, navInner.querySelector('.nav-right') || navInner.querySelector('.nav-toggle'));
    } else {
      document.body.appendChild(rail);    // no site nav: old floating position
    }
    adopt(rail);

    // F toggles fullscreen, unless the player is typing into the game.
    document.addEventListener('keydown', function (e) {
      if (!btn) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      // Letter games take F as a guess (it used to toggle fullscreen mid-word).
      if (e.defaultPrevented || LETTER_GAME) return;
      if (e.key === 'f' || e.key === 'F') btn.click();
    });
  });

  var LETTER_GAME = /\/game-(hangman|termguess|anagram|crossword)\.html$/.test(location.pathname);

  // Pull in whichever rail items were mounted before the rail existed
  // (⏱ / 🔊 can mount early; auth.js mounts the chip whenever it loads).
  function adopt(rail) {
    ['.ar-pace', '.ar-mute', '#aism-auth-corner'].forEach(function (sel) {
      var n = document.querySelector(sel);
      if (n && n.parentNode !== rail) rail.appendChild(n);
    });
    var c = document.getElementById('aism-auth-corner');
    if (c) { c.classList.add('in-rail'); c.style.left = c.style.top = c.style.right = c.style.bottom = ''; }
  }
})();

/* ── accounts + coin front-end loader ──────────────────────────────────────
   Every game page and the lobby already load this file (quizzes/arcade.js), so
   injecting auth.js here gives all of them the login corner widget AND the
   end-of-game award hook with ZERO per-page edits. auth.js self-installs its
   award wrapper on Arcade.renderEndCard and auto-mounts the corner. Path is
   resolved from THIS file's own URL: quizzes/arcade.js -> ../arcade/auth.js.
   Best-effort: a load failure leaves games fully playable, just without coins. */
(function () {
  if (typeof document === 'undefined') return;
  try {
    if (window.Arcade && window.Arcade.auth) return; // already present
    var base = (document.currentScript && document.currentScript.src) || '';
    if (!base) {
      var ss = document.getElementsByTagName('script');
      for (var i = ss.length - 1; i >= 0; i--) {
        if (ss[i].src && /quizzes\/arcade\.js(\?|#|$)/.test(ss[i].src)) { base = ss[i].src; break; }
      }
    }
    // auth.js inherits arcade.js's ?v= so the two always ship as a pair.
    var url = base ? base.replace(/quizzes\/arcade\.js(\?[^#]*)?(#.*)?$/, function (m, q) { return 'arcade/auth.js' + (q || ''); })
                   : '../arcade/auth.js';
    var s = document.createElement('script');
    s.src = url; s.async = false;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) { /* auth load is best-effort */ }
})();
