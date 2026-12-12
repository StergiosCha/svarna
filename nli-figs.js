/* SVARNA NLI page: theme-aware interactive figures (Dec 2026).
 * ragged  : RAGged events pipeline (page text, "Reasoning with RAGged events", in preparation)
 * reverse : Blanck, Noble & Chatzikyriakidis, "Reverse-engineering NLI" (arXiv:2601.05170): readings,
 *           two meta-inferences and the agreement scores reported there (99.6%, 79.5%).
 * fracoq  : Bernardy & Chatzikyriakidis (IWCS 2021), Table 1: 0.83/174 (2017), 0.89/259 (2019), 0.81/329 of 337 (2021). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in (a || {})) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, cls, extra) { var a = { x: x, y: y, 'class': cls || '' }; for (var k in (extra || {})) a[k] = extra[k]; var t = el('text', a, p); t.textContent = s; return t; }
  function btn(g, fn) { g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.addEventListener('click', fn); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); }
  function mark(p, x, y, ok) {
    el('circle', { cx: x, cy: y, r: 11, 'class': ok ? 'nf-okc' : 'nf-noc' }, p);
    el('path', { d: ok ? 'M' + (x - 5) + ',' + y + ' l3.5,4 l6.5,-8' : 'M' + (x - 4.5) + ',' + (y - 4.5) + ' l9,9 M' + (x + 4.5) + ',' + (y - 4.5) + ' l-9,9', 'class': ok ? 'nf-ok' : 'nf-no' }, p);
  }

  /* ---------------- RAGged events ---------------- */
  var RAG = [
    { k: 'neu', t: 'Source texts', d: 'Historical and narrative passages to build the knowledge base from.' },
    { k: 'emb', t: 'Retrieval', d: 'Passages relevant to each event query are retrieved as context.' },
    { k: 'emb', t: 'LLM extraction', d: 'An LLM proposes events, participants, places and times.' },
    { k: 'sym', t: 'Proof assistant', d: 'The event ontology is encoded as types and axioms, then checked.' },
    { k: 'sym', t: 'Verified knowledge base', d: 'Only what type-checks is kept; answers come with their proofs.' }
  ];
  function ragged(root) {
    var W = 560, H = 476, cur = 3;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'RAGged events: retrieval and LLM extraction feed a proof assistant that checks an event knowledge base' }, root);
    txt(svg, W / 2, 40, 'RAGged events', 'nf-title', { 'text-anchor': 'middle' });
    txt(svg, W / 2, 62, 'retrieval-augmented extraction, checked by a proof assistant', 'nf-sub', { 'text-anchor': 'middle' });
    // neural / symbolic brackets
    el('path', { d: 'M40,158 v114', 'class': 'nf-brk emb' }, svg); txt(svg, 30, 215, 'NEURAL', 'nf-vlab emb', { transform: 'rotate(-90 30 215)', 'text-anchor': 'middle' });
    el('path', { d: 'M40,294 v114', 'class': 'nf-brk sym' }, svg); txt(svg, 30, 351, 'SYMBOLIC', 'nf-vlab sym', { transform: 'rotate(-90 30 351)', 'text-anchor': 'middle' });
    el('path', { d: 'M84,113 V385', 'class': 'nf-flow' }, svg);
    var pulse = el('circle', { cx: 84, cy: 113, r: 4.5, 'class': 'nf-pulse' }, svg);
    el('animate', { attributeName: 'cy', values: '113;385;113', dur: '6s', repeatCount: 'indefinite' }, pulse);
    var rows = [];
    RAG.forEach(function (s, i) {
      var y = 86 + i * 68, g = el('g', { 'class': 'nf-step ' + s.k }, svg);
      el('rect', { x: 60, y: y, width: 470, height: 54, rx: 14, 'class': 'nf-steprect' }, g);
      el('circle', { cx: 84, cy: y + 27, r: 13, 'class': 'nf-dot ' + s.k }, g);
      txt(g, 84, y + 32, String(i + 1), 'nf-dotn', { 'text-anchor': 'middle' });
      txt(g, 108, y + 23, s.t, 'nf-steph');
      txt(g, 108, y + 41, s.d, 'nf-stepd');
      btn(g, function () { cur = i; upd(); });
      g.addEventListener('mouseenter', function () { cur = i; upd(); });
      rows.push(g);
    });
    var foot = txt(svg, W / 2, 440, '', 'nf-foot', { 'text-anchor': 'middle' });
    function upd() {
      rows.forEach(function (g, i) { g.classList.toggle('on', i === cur); });
      foot.textContent = cur < 3 ? 'neural: scalable reading of the sources' : 'symbolic: every stored fact has a proof';
    }
    upd();
    txt(svg, W / 2, 462, 'Chatzikyriakidis, Reasoning with RAGged events (in preparation)', 'nf-cite', { 'text-anchor': 'middle' });
  }

  /* ---------------- Reverse-engineering NLI ---------------- */
  var READ = [
    { id: 'MC', name: 'Material conditional', E: 'a → b', C: 'a → ¬b', gloss: 'labels as material conditionals: a neutral pair can never hold' },
    { id: 'SC', name: 'Strict conditional', E: '□(a → b)', C: '□(a → ¬b)', gloss: 'entailment must hold in every possible situation' },
    { id: 'EI', name: 'Existential import', E: '◇a ∧ □(a → b)', C: '◇a ∧ □(a → ¬b)', gloss: 'as strict, but the premise must be possible, as SNLI captions are' }
  ];
  var META = [
    { f: 'C(a,b) → ¬E(b,a)', v: [false, false, true], score: 99.6, who: 'EI' },
    { f: 'C(a,b) → C(b,a)', v: [true, true, false], score: 79.5, who: 'SC' }
  ];
  function reverse(root) {
    var W = 560, H = 548, cur = 2;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Three logical readings of NLI labels, two meta-inferences, and how well a trained model agrees with each' }, root);
    txt(svg, W / 2, 40, 'Reverse-engineering NLI', 'nf-title', { 'text-anchor': 'middle' });
    txt(svg, W / 2, 62, 'which logic do the labels E (entail) and C (contradict) follow?', 'nf-sub', { 'text-anchor': 'middle' });
    var cols = [], colX = [20, 200, 380];
    READ.forEach(function (r, i) {
      var x = colX[i], g = el('g', { 'class': 'nf-read' }, svg);
      el('rect', { x: x, y: 82, width: 160, height: 116, rx: 14, 'class': 'nf-readrect' }, g);
      txt(g, x + 80, 108, r.id, 'nf-readid', { 'text-anchor': 'middle' });
      txt(g, x + 80, 126, r.name, 'nf-readn', { 'text-anchor': 'middle' });
      txt(g, x + 14, 154, 'E', 'nf-cap'); txt(g, x + 30, 154, r.E, 'nf-formula');
      txt(g, x + 14, 178, 'C', 'nf-cap'); txt(g, x + 30, 178, r.C, 'nf-formula');
      btn(g, function () { cur = i; upd(); });
      cols.push(g);
    });
    var gloss = txt(svg, W / 2, 222, '', 'nf-gloss', { 'text-anchor': 'middle' });
    txt(svg, 20, 258, 'META-INFERENCE', 'nf-cap');
    txt(svg, 330, 258, 'VALID UNDER', 'nf-cap', { 'text-anchor': 'middle' });
    txt(svg, 540, 258, 'MODEL AGREES', 'nf-cap', { 'text-anchor': 'end' });
    var markG = el('g', {}, svg);
    META.forEach(function (m, j) {
      var y = 276 + j * 82;
      el('rect', { x: 20, y: y, width: 520, height: 68, rx: 14, 'class': 'nf-row' }, svg);
      txt(svg, 36, y + 30, m.f, 'nf-meta');
      txt(svg, 36, y + 50, m.who === 'EI' ? 'no reverse entailment' : 'contradiction is symmetric', 'nf-stepd');
      READ.forEach(function (r, i) { txt(svg, 292 + i * 38, y + 18, r.id, 'nf-mini', { 'text-anchor': 'middle' }); });
      var bx = 410, bw = 116;
      el('rect', { x: bx, y: y + 26, width: bw, height: 10, rx: 5, 'class': 'nf-track' }, svg);
      el('rect', { x: bx, y: y + 26, width: bw * m.score / 100, height: 10, rx: 5, 'class': 'nf-bar ' + (m.score > 95 ? 'hi' : 'lo') }, svg);
      txt(svg, bx + bw, y + 56, m.score.toFixed(1) + '%', 'nf-score', { 'text-anchor': 'end' });
    });
    function drawMarks() {
      markG.innerHTML = '';
      META.forEach(function (m, j) {
        var y = 276 + j * 82;
        m.v.forEach(function (ok, i) {
          var g = el('g', { opacity: i === cur ? 1 : 0.38 }, markG);
          mark(g, 292 + i * 38, y + 42, ok);
        });
      });
    }
    el('rect', { x: 90, y: 450, width: 380, height: 40, rx: 20, 'class': 'nf-pillhi' }, svg);
    txt(svg, W / 2, 475, 'model behaviour fits existential import best', 'nf-pilltxt', { 'text-anchor': 'middle' });
    txt(svg, W / 2, 514, 'SNLI + LLM-generated data · self-explaining RoBERTa, ≈ 91 macro-F1', 'nf-foot', { 'text-anchor': 'middle' });
    txt(svg, W / 2, 534, 'Blanck, Noble & Chatzikyriakidis · arXiv:2601.05170', 'nf-cite', { 'text-anchor': 'middle' });
    function upd() {
      cols.forEach(function (g, i) { g.classList.toggle('on', i === cur); });
      gloss.textContent = READ[cur].name + ': ' + READ[cur].gloss;
      drawMarks();
    }
    upd();
  }

  /* ---------------- FraCoq ---------------- */
  // Bernardy & Chatzikyriakidis, IWCS 2021, Table 1 (accuracy on attempted problems; the suite has 337).
  var VERS = [
    { y: '2017', n: 'FraCoq · IWCS', k: 174, a: 0.83, note: 'five sections: quantifiers, plurals, adjectives, comparatives, attitudes' },
    { y: '2019', n: 'FraCoq · wide coverage', k: 259, a: 0.89, note: 'wider coverage of the suite' },
    { y: '2021', n: 'FraCoq · complete run', k: 329, a: 0.81, note: 'all nine sections, temporal reference included (73% there)' }
  ];
  function fracoq(root) {
    var W = 560, H = 520, cur = 2, TOTAL = 337;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'FraCoq: Grammatical Framework parses, Modern Type Theory semantics and Coq proofs answer FraCaS problems; three versions and their coverage' }, root);
    txt(svg, W / 2, 40, 'FraCoq', 'nf-title', { 'text-anchor': 'middle' });
    txt(svg, W / 2, 62, 'Grammatical Framework meets Coq on the FraCaS test suite', 'nf-sub', { 'text-anchor': 'middle' });
    var P = [['GF', 'parse'], ['MTT', 'semantics'], ['Coq', 'proof'], ['yes·no·unknown', 'answer']];
    P.forEach(function (p, i) {
      var x = 20 + i * 134, w = i === 3 ? 118 : 110;
      el('rect', { x: x, y: 84, width: w, height: 58, rx: 14, 'class': 'nf-pipe ' + ['neu', 'emb', 'sym', 'ok'][i] }, svg);
      txt(svg, x + w / 2, 109, p[0], i === 3 ? 'nf-pipet sm' : 'nf-pipet', { 'text-anchor': 'middle' });
      txt(svg, x + w / 2, 128, p[1], 'nf-stepd', { 'text-anchor': 'middle' });
      if (i < 3) el('path', { d: 'M' + (x + w + 4) + ',113 h16 m-6,-5 l6,5 -6,5', 'class': 'nf-arrow' }, svg);
    });
    var tiles = [['81%', 'complete run'], ['329', 'of 337 problems'], ['9 / 9', 'sections'], ['73%', 'temporal reference']];
    tiles.forEach(function (t, i) {
      var x = 20 + i * 132;
      el('rect', { x: x, y: 160, width: 122, height: 70, rx: 14, 'class': 'nf-tile' }, svg);
      txt(svg, x + 61, 196, t[0], 'nf-num', { 'text-anchor': 'middle' });
      txt(svg, x + 61, 216, t[1], 'nf-stepd', { 'text-anchor': 'middle' });
    });
    txt(svg, 20, 264, 'THREE VERSIONS · COVERAGE OF THE 337 PROBLEMS AND ACCURACY', 'nf-cap');
    var rows = [], x0 = 196, x1 = 470;
    VERS.forEach(function (v, i) {
      var y = 280 + i * 50, g = el('g', { 'class': 'nf-sect' }, svg);
      el('rect', { x: 14, y: y - 6, width: 532, height: 44, rx: 12, 'class': 'nf-secthl' }, g);
      txt(g, 26, y + 13, v.y, 'nf-score');
      txt(g, 26, y + 30, v.n, 'nf-mini');
      el('rect', { x: x0, y: y + 8, width: x1 - x0, height: 12, rx: 6, 'class': 'nf-track' }, g);
      el('rect', { x: x0, y: y + 8, width: (x1 - x0) * v.k / TOTAL, height: 12, rx: 6, 'class': 'nf-bar ' + (i === 2 ? 'hi' : 'mid') }, g);
      txt(g, x0, y + 34, v.k + ' attempted', 'nf-mini');
      txt(g, 534, y + 19, Math.round(v.a * 100) + '%', 'nf-num sm', { 'text-anchor': 'end' });
      btn(g, function () { cur = i; upd(); });
      g.addEventListener('mouseenter', function () { cur = i; upd(); });
      rows.push(g);
    });
    var note = txt(svg, W / 2, 452, '', 'nf-gloss', { 'text-anchor': 'middle' });
    txt(svg, W / 2, 480, 'the 2021 run is the first logical system to attempt the whole suite', 'nf-foot', { 'text-anchor': 'middle' });
    txt(svg, W / 2, 504, 'Bernardy & Chatzikyriakidis · IWCS 2017, 2021', 'nf-cite', { 'text-anchor': 'middle' });
    function upd() {
      rows.forEach(function (g, i) { g.classList.toggle('on', i === cur); });
      var v = VERS[cur]; note.textContent = v.y + ': ' + v.note;
    }
    upd();
  }

  var RENDER = { ragged: ragged, reverse: reverse, fracoq: fracoq };
  document.querySelectorAll('.svf[data-fig]').forEach(function (n) {
    var f = RENDER[n.getAttribute('data-fig')];
    if (f) { n.innerHTML = ''; f(n); }
  });
})();
