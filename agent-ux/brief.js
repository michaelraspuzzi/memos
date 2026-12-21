/* The briefing card: options drawn as the thing itself, with the knock-on effect of each. */
window.Brief = (function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function times(n, f) { var o = ''; for (var i = 0; i < n; i++) o += f(i); return o; }
  function svg(bg, body) { return '<svg viewBox="0 0 200 132" aria-hidden="true"><rect width="200" height="132" fill="' + bg + '"/>' + body + '</svg>'; }

  /* A room with one dot per person. 104 people is the average of the last three meetups. */
  function room(cap, kind, stop) {
    var n = 104, cols = 15, x0 = 30, y0 = 63, sx = 10, sy = 6.6, o = '';
    if (kind === 'foundry') {
      o += '<path d="M18 52V34l27-15v15l27-15v15l27-15v15l27-15v15l27-15v15l29-15v33z" fill="#c8401a"/>' + times(6, function (i) { return '<path d="M' + (45 + i * 27) + ' 24v10l-14 8V32z" fill="#ffd9a0"/>'; });
      o += '<rect x="18" y="50" width="164" height="68" fill="#fff4ea"/><rect x="78" y="53" width="44" height="5" rx="1" fill="#10262e"/>';
    } else {
      o += '<rect y="112" width="200" height="20" fill="#1d7484"/>' + times(9, function (i) { return '<rect x="' + (20 + i * 19) + '" y="112" width="4" height="13" fill="#5a4636"/>'; });
      o += '<path d="M34 52q0-26 26-26h80q26 0 26 26z" fill="#2c6bd9"/><path d="M89 26V11l11-7 11 7v15z" fill="#f7faf9"/><circle cx="100" cy="16" r="5" fill="#10262e"/><path d="M100 13v3l2 1" stroke="#fff" stroke-width="1" fill="none"/>';
      o += '<rect x="34" y="50" width="132" height="64" fill="#eef5ff"/><rect x="78" y="53" width="44" height="5" rx="1" fill="#10262e"/>'; cols = 12; x0 = 45;
    }
    o += times(cap, function (i) { var x = x0 + (i % cols) * sx, y = y0 + Math.floor(i / cols) * sy; return '<circle cx="' + x + '" cy="' + y + '" r="2.5" ' + (i < n ? 'fill="#10262e"' : 'fill="none" stroke="#b9a899" stroke-width="1"') + '/>'; });
    if (cap < n) o += times(n - cap, function (i) { return '<circle cx="' + (175 + (i % 2) * 9) + '" cy="' + (52 + Math.floor(i / 2) * 9) + '" r="2.9" fill="#d3341a"/>'; });
    if (stop) o += '<circle cx="168" cy="30" r="21" fill="#fff"/><circle cx="168" cy="30" r="17" fill="none" stroke="#10262e" stroke-width="3"/><path d="M168 19v11h-9" stroke="#10262e" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    return svg(kind === 'foundry' ? (stop ? '#f6a55f' : '#f3bf94') : '#a9d8e6', o);
  }
  /* The cohort as people: green at the bench, plum at a screen. */
  function person(x, y, c, ghost) { return '<g transform="translate(' + x + ' ' + y + ')"' + (ghost ? ' opacity=".42"' : '') + '><circle r="7" cy="-13" fill="#f3c9a4"/><path d="M-10 10q0-15 10-15t10 15z" fill="' + c + '"/></g>'; }
  function cohort(kind) {
    var code = 9, wet = 2, list = times(code + wet, function (i) { return person(24 + (i % 6) * 30, 36 + Math.floor(i / 6) * 34, i < code ? '#5b6fb8' : '#2f8a4b'); }), o = list;
    var nx = 24 + 5 * 30, ny = 70;
    if (kind === 0) o += '<circle cx="' + nx + '" cy="' + (ny - 5) + '" r="20" fill="#fff"/>' + person(nx, ny, '#2f8a4b');
    if (kind === 1) o += '<circle cx="' + nx + '" cy="' + (ny - 5) + '" r="20" fill="#fff"/>' + person(nx, ny, '#2f8a4b') + '<circle cx="24" cy="99" r="20" fill="#fff"/>' + person(24, 104, '#5b6fb8') + times(3, function (i) { return '<ellipse cx="' + (152 + i * 5) + '" cy="' + (114 - i * 6) + '" rx="15" ry="6" fill="' + (i < 2 ? '#e0a92e' : 'none') + '" stroke="#8a641a" ' + (i < 2 ? '' : 'stroke-dasharray="3 2"') + '/>'; });
    if (kind === 2) o += person(nx, ny, '#7a8b86', 1) + '<rect x="62" y="88" width="76" height="34" rx="6" fill="#fff"/><rect x="62" y="88" width="76" height="9" rx="4" fill="#d3341a"/>' + times(5, function (i) { return '<rect x="' + (68 + i * 13.5) + '" y="103" width="10" height="13" rx="2" fill="' + (i < 3 ? '#cdd8d5' : i === 4 ? '#10262e' : '#eef3f2') + '"/>'; });
    return svg('#bfe0b8', o);
  }
  /* The week as a bench: racks arriving against the Thursday run. */
  function racks(kind) {
    var days = ['M', 'T', 'W', 'T', 'F', 'M'], o = '<rect y="98" width="200" height="34" fill="#214f9f"/>';
    days.forEach(function (d, i) { o += '<text x="' + (22 + i * 31) + '" y="120" text-anchor="middle" font-family="Hanken,sans-serif" font-size="13" font-weight="700" fill="#fff" opacity="' + (i < 1 ? .5 : 1) + '">' + d + '</text>'; });
    function rack(x, y, c, g) { return '<g transform="translate(' + x + ' ' + y + ')"><rect width="22" height="9" rx="2" fill="' + (g ? 'none' : c) + '" stroke="' + (g ? '#fff' : 'none') + '" stroke-dasharray="3 2"/>' + (g ? '' : times(4, function (i) { return '<path d="M' + (3 + i * 5) + ' 0l1.2-5h1.2l1.2 5z" fill="#fff"/>'; })) + '</g>'; }
    function truck(x) { return '<g transform="translate(' + x + ' 72)"><rect width="21" height="16" rx="2" fill="#fff"/><path d="M21 5h7l5 6v5H21z" fill="#ee5a2c"/><circle cx="7" cy="18" r="4" fill="#10262e"/><circle cx="26" cy="18" r="4" fill="#10262e"/></g>'; }
    function flex(x) { return '<g transform="translate(' + x + ' 50)"><rect width="30" height="46" rx="4" fill="#10262e"/><rect x="4" y="5" width="22" height="25" rx="2" fill="#cfe4ff"/><path d="M4 11h22" stroke="#10262e" stroke-width="2"/><rect x="13" y="9" width="5" height="10" fill="#2c6bd9"/><rect x="6" y="25" width="7" height="3" fill="#ee5a2c"/><rect x="16" y="25" width="7" height="3" fill="#ee5a2c"/></g>'; }
    o += times(5, function (i) { return rack(8, 86 - i * 15, '#2c6bd9'); });
    if (kind === 0) o += truck(66) + flex(100);
    if (kind === 1) o += flex(100) + truck(134) + '<g transform="translate(115 26)"><circle r="15" fill="#fff"/><path d="M-7-3h12l-4-4M7 4H-5l4 4" stroke="#10262e" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
    if (kind === 2) o += '<rect x="100" y="50" width="30" height="46" rx="4" fill="none" stroke="#10262e" stroke-width="2" stroke-dasharray="4 3" opacity=".6"/>' + truck(130) + flex(163) + '<path d="M115 40q32-26 62 2" fill="none" stroke="#10262e" stroke-width="2.5"/><path d="M170 34l8 9 3-12z" fill="#10262e"/>';
    return svg('#a9c8f5', o);
  }
  var COPY = {
    venue: { q: 'Foundry went up to $4,200. Which room?', o: [['$4,200', 'Foundry, everyone fits', room(120, 'foundry')], ['$3,700', 'Counter, out by 9pm', room(120, 'foundry', 1)], ['$3,900', 'Pier Loft, 14 left outside', room(90, 'pier')]], go: ['Sign Foundry', 'Send the counter', 'Take Pier Loft'], watch: ['e2', 'c1'] },
    shortlist: { q: 'One seat left in the cohort. Who gets it?', o: [['Ana', 'A third pair of hands at the bench', cohort(0)], ['Ana and Jun', '$2,500 from the reserve', cohort(1)], ['Ask Friday', 'All 12 letters wait 3 days', cohort(2)]], go: ['Admit Ana', 'Admit both', 'Interview both'], watch: ['f1', 'f2'] },
    tips: { q: 'Four tip racks short for Thursday. What now?', o: [['$310', 'Rush, lands Wednesday', racks(0)], ['$225', 'Standard, plus a tip swap', racks(1)], ['Monday', 'Maya loses 4 days', racks(2)]], go: ['Order rush', 'Order and swap', 'Move the run'], watch: ['l1', 'l2'] }
  };
  var NAMES = { e2: 'Meetup invite goes out', c1: 'Newsletter is queued', f1: 'Decision letters sent', f2: 'Welcome kit sent', l1: 'Tips sorted', l2: 'Thursday run is ready' };
  function key(b) { for (var k in Day.BRIEFS) if (Day.BRIEFS[k] === b) return k; return null; }
  function question(th) { var b = th.stages[th.si].brief, k = b && key(b); return k ? COPY[k].q : th.stages[th.si].n + '?'; }

  /* host: element. opts: day(), th, wide, onPick(opt), onHover(opt|null), onClose */
  function mount(host, opts) {
    var th = opts.th, st = th.stages[th.si], b = st.brief, k = key(b), c = k && COPY[k], sel = b.rec, ag = Day.AG[th.agent], area = Day.AREAS[th.area], talk = false, cache = {};
    host.classList.add('brief'); host.classList.toggle('wide', !!opts.wide); host.style.setProperty('--c', 'var(--' + th.area + ')');
    function effect(i) {
      if (!c) return '';
      if (!cache[i]) { var f = Day.forecast(opts.day(), { k: 'pick', id: th.id, si: th.si, opt: i }); cache[i] = c.watch.map(function (id) { return [NAMES[id], f.by[id].closedAt, k === 'tips' && i === 2 && id === 'l2' ? 'Monday' : null]; }); }
      return '<ul class="then">' + cache[i].map(function (r) { return '<li' + (r[1] == null || r[2] ? ' class="late"' : '') + '>' + r[0] + '<b>' + (r[2] || (r[1] == null ? 'not today' : Day.fmt(r[1]))) + '</b></li>'; }).join('') + '</ul>';
    }
    function why(i) { return i === 'alt' ? b.alt.label + '.' : i === b.rec ? b.why : b.options[i].detail; }
    function frac() { var a = st.askedAt, d = b.deadline; return Math.max(0, Math.min(1, (d - opts.day().t) / Math.max(1, d - a))); }
    function draw() {
      host.innerHTML = '<div class="from"><span class="face">' + ag.name[0] + '</span><span><b>' + ag.name + '</b> in ' + area + '</span>' + (opts.onClose ? '<button class="x" aria-label="Close briefing">&times;</button>' : '') + '</div>' +
        '<h2>' + esc(question(th)) + '</h2>' +
        (c ? '<div class="choices" role="radiogroup" aria-label="Options">' + c.o.map(function (o, i) { return '<button class="choice' + (i === b.rec ? ' rec' : '') + '" role="radio" aria-checked="' + (sel === i) + '" data-i="' + i + '">' + o[2] + '<span><b>' + o[0] + '</b>' + o[1] + '</span></button>'; }).join('') + '</div>' : '') +
        (talk ? '<div class="talk">' + b.talk.map(function (l) { return '<p class="' + (l[0] === 'you' ? 'me' : '') + '">' + esc(l[1]) + '</p>'; }).join('') + '</div>' : '') +
        '<p class="why">' + esc(why(sel)) + '</p>' + effect(sel) +
        '<div class="acts"><button class="btn go">' + (sel === 'alt' ? 'Do that' : c ? c.go[sel] : 'Go ahead') + ' <kbd>Enter</kbd></button>' + (c ? (talk ? '' : '<button class="btn tk">' + (opts.hold || 'Talk it through') + '</button>') : '<button class="btn sk">Skip</button>') + '</div>' +
        '<p class="def"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="#d9e3e2" stroke-width="4"/><circle class="arc" cx="10" cy="10" r="8" fill="none" stroke="#10262e" stroke-width="4" stroke-dasharray="50.3" stroke-dashoffset="' + (50.3 * (1 - frac())) + '" transform="rotate(-90 10 10)"/></svg><span>No answer by ' + Day.fmt(b.deadline) + ' and ' + ag.name + ' takes the suggestion.</span></p>' +
        '<details><summary>' + b.since.length + (b.since.length === 1 ? ' thing' : ' things') + ' changed since you looked</summary><ul>' + b.since.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></details>';
      host.querySelectorAll('.choice').forEach(function (el) {
        el.onclick = function () { choose(+el.dataset.i); };
        el.onmouseenter = function () { opts.onHover && opts.onHover(+el.dataset.i); }; el.onmouseleave = function () { opts.onHover && opts.onHover(sel); };
      });
      host.querySelector('.go').onclick = accept;
      var x = host.querySelector('.x'), tk = host.querySelector('.tk'), sk = host.querySelector('.sk');
      if (x) x.onclick = opts.onClose; if (sk) sk.onclick = function () { sel = 1; accept(); };
      if (tk) tk.onclick = function () { talk = true; sel = 'alt'; draw(); opts.onHover && opts.onHover(sel); host.querySelector('.go').focus({ preventScroll: true }); };
    }
    function choose(i) { if (!b.options[i] || !c) return; sel = i; draw(); opts.onHover && opts.onHover(sel); var e = host.querySelector('[data-i="' + i + '"]'); if (e) e.focus({ preventScroll: true }); }
    function accept() { opts.onPick(sel); }
    draw(); if (opts.onHover) opts.onHover(sel);
    return { choose: choose, accept: accept, move: function (d) { choose(((sel === 'alt' ? b.rec : sel) + d + b.options.length) % b.options.length); }, tick: function () { var a = host.querySelector('.arc'); if (a) a.setAttribute('stroke-dashoffset', 50.3 * (1 - frac())); }, th: th };
  }
  return { mount: mount, question: question, esc: esc, copy: COPY, key: key };
})();
