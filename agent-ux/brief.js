/* The briefing card: options drawn as the thing itself, with the knock-on effect of each. */
window.Brief = (function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function times(n, f) { var o = ''; for (var i = 0; i < n; i++) o += f(i); return o; }
  var INK = '#17191c', GR = '#b4b8bd', FNT = 'font-family="Hanken,sans-serif" font-weight="550"';
  function svg(body) { return '<svg viewBox="0 0 240 150" aria-hidden="true">' + body + '</svg>'; }
  function text(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" ' + FNT + ' font-size="' + (o.s || 10.5) + '" fill="' + (o.f || '#666b73') + '" text-anchor="' + (o.a || 'middle') + '">' + t + '</text>'; }

  /* A floor plan with a dot per person. 104 people is the average of the last three meetups. */
  function room(cap, kind, stop) {
    var n = 104, cols = 15, sx = 10.4, sy = 8.6, x0 = 47.2, y0 = 49, rows = Math.ceil(cap / cols), h = rows * sy + 25, o = '';
    if (kind === 'pier') o += times(5, function (i) { return '<path d="M' + (12 + (i % 2) * 9) + ' ' + (118 + i * 6.5) + 'q9-3.4 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0" fill="none" stroke="#d3dbe0" stroke-width="1"/>'; });
    o += '<path d="M106 ' + (y0 - 21 + h) + 'H36V' + (y0 - 21) + 'H204V' + (y0 - 21 + h) + 'H134" fill="#fff" stroke="' + INK + '" stroke-width="1.8"/><path d="M106 ' + (y0 - 21 + h) + 'a14 14 0 0 1 14 14M134 ' + (y0 - 21 + h) + 'a14 14 0 0 0-14 14" fill="none" stroke="' + GR + '"/>';
    o += '<rect x="86" y="' + (y0 - 16) + '" width="68" height="6" rx="1" fill="#dcdedf"/>';
    o += times(cap, function (i) { var x = x0 + (i % cols) * sx, y = y0 + Math.floor(i / cols) * sy; return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.5" ' + (i < n ? 'fill="' + INK + '"' : 'fill="none" stroke="' + GR + '"') + '/>'; });
    if (cap < n) o += times(n - cap, function (i) { return '<circle cx="' + (214 + (i % 2) * 9) + '" cy="' + (y0 + Math.floor(i / 2) * 9) + '" r="2.7" fill="#c2391b"/>'; });
    if (stop) o += '<g fill="none" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"><circle cx="191" cy="15" r="6.5"/><path d="M191 11v4h-3.4"/></g>' + text(201, 18.6, '9pm', { a: 'start', f: INK });
    return svg(o);
  }
  /* The cohort: filled circles work at the bench, open ones write code. */
  function cohort(kind) {
    function p(i, bench, nm, dash) { var x = 45 + (i % 6) * 30, y = 40 + Math.floor(i / 6) * 34; return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + (bench ? INK : '#fff') + '" stroke="' + (dash ? '#8b9097' : bench ? INK : GR) + '" stroke-width="1.5"' + (dash ? ' stroke-dasharray="3 3"' : '') + '/>' + (nm ? text(x, y + 25, nm, { f: INK }) : ''); }
    var o = times(11, function (i) { return p(i, i > 8); });
    o += kind === 2 ? p(11, 0, 'Friday', 1) : '<circle cx="195" cy="74" r="15" fill="none" stroke="#ffc53d" stroke-width="3"/>' + p(11, 1, 'Ana');
    if (kind === 1) o += '<circle cx="45" cy="108" r="15" fill="none" stroke="#ffc53d" stroke-width="3"/>' + p(12, 0, 'Jun');
    o += kind === 1 ? '' : '<circle cx="42" cy="124" r="4" fill="' + INK + '"/>' + text(51, 127.6, 'Bench', { a: 'start' }) + '<circle cx="96" cy="124" r="4" fill="#fff" stroke="' + GR + '" stroke-width="1.3"/>' + text(105, 127.6, 'Code', { a: 'start' });
    return svg(o);
  }
  /* Tip racks on the shelf each day. Blue ones are used by Maya's run. */
  function racks(kind) {
    var S = [[5, 5, 11, 11, 5, 5], [5, 5, 5, 5, 7, 7], [5, 5, 5, 5, 11, 11]][kind], run = [3, 3, 5][kind], use = [6, 4, 6][kind], inn = [2, 4, 4][kind], o = '<path d="M22 124H218" stroke="' + GR + '"/>';
    ['M', 'T', 'W', 'T', 'F', 'M'].forEach(function (d, i) { var x = 38 + i * 33; o += text(x, 139, d, i === run ? { f: INK } : 0);
      o += times(S[i], function (k) { var u = i === run && k >= S[i] - use, w = i === inn && k >= 5 - (kind === 1 ? 4 : 0); return '<rect x="' + (x - 11) + '" y="' + (115 - k * 8) + '" width="22" height="6" rx="1.5" fill="' + (u ? '#2f66cf' : w ? '#8b9097' : '#d5d7d9') + '"/>'; });
      if (i === run) o += text(x, 115 - S[i] * 8 - 1, 'run', { f: '#2f66cf' }); else if (i === inn) o += text(x, 115 - S[i] * 8 - 1, '+6'); });
    return svg(o);
  }
  var COPY = {
    venue: { q: 'Foundry went up to $4,200. Which room?', o: [['$4,200', 'Foundry, everyone fits', room(120)], ['$3,700', 'Counter, out by 9pm', room(120, '', 1)], ['$3,900', 'Pier Loft, 14 left outside', room(90, 'pier')]], go: ['Sign Foundry', 'Send the counter', 'Take Pier Loft'], watch: ['e2', 'c1'] },
    shortlist: { q: 'One seat left in the cohort. Who gets it?', o: [['Ana', 'A third pair of hands at the bench', cohort(0)], ['Ana and Jun', '$2,500 from the reserve', cohort(1)], ['Ask Friday', 'All 12 letters wait 3 days', cohort(2)]], go: ['Admit Ana', 'Admit both', 'Interview both'], watch: ['f1', 'f2'] },
    tips: { q: 'Four tip racks short for Thursday. What now?', o: [['$310', 'Rush, lands Wednesday', racks(0)], ['$225', 'Standard, plus a tip swap', racks(1)], ['Monday', 'Maya loses 4 days', racks(2)]], go: ['Order rush', 'Order and swap', 'Move the run'], watch: ['l1', 'l2'] }
  };
  var SHORT = { e2: 'Invite out', c1: 'Newsletter', f1: 'Letters sent', f2: 'Welcome kit sent', l1: 'Tips sorted', l2: 'Run ready' };
  function key(b) { for (var k in Day.BRIEFS) if (Day.BRIEFS[k] === b) return k; return null; }
  function question(th) { var b = th.stages[th.si].brief, k = b && key(b); return k ? COPY[k].q : th.stages[th.si].n + '?'; }

  /* host: element. opts: day(), th, wide, onPick(opt), onHover(opt|null), onClose */
  function mount(host, opts) {
    var th = opts.th, st = th.stages[th.si], b = st.brief, k = key(b), c = k && COPY[k], sel = b.rec, ag = Day.AG[th.agent], area = Day.AREAS[th.area], talk = false, cache = {};
    host.classList.add('brief'); host.style.setProperty('--c', 'var(--' + th.area + ')');
    function effect(i) {
      if (!c) return '';
      if (!cache[i]) { var f = Day.forecast(opts.day(), { k: 'pick', id: th.id, si: th.si, opt: i }); cache[i] = c.watch.map(function (id) { return [SHORT[id], f.by[id].closedAt, k === 'tips' && i === 2 && id === 'l2' ? 'Monday' : null]; }); }
      return '<span class="fx">' + cache[i].map(function (r) { return '<span' + (r[1] == null || r[2] ? ' class="late"' : '') + '>' + r[0] + '<b>' + (r[2] || (r[1] == null ? 'not today' : Day.fmt(r[1]))) + '</b></span>'; }).join('') + '</span>';
    }
    function base() { return sel === 'alt' ? (k === 'shortlist' ? 0 : 1) : sel; }
    function why(i) { return i === 'alt' ? b.alt.label + '.' : i === b.rec ? b.why : b.options[i].detail; }
    function frac() { var a = st.askedAt, d = b.deadline; return Math.max(0, Math.min(1, (d - opts.day().t) / Math.max(1, d - a))); }
    function draw() {
      host.innerHTML = '<div class="from"><span class="face">' + ag.name[0] + '</span><span><b>' + ag.name + '</b> in ' + area + ', ' + Day.fmt(st.askedAt) + '</span>' + (opts.onClose ? '<button class="x" aria-label="Close briefing">&times;</button>' : '') + '</div>' +
        '<h2>' + esc(question(th)) + '</h2><p class="why">' + esc(why(sel)) + '</p>' +
        (c ? '<div class="choices" role="radiogroup" aria-label="Options">' + c.o.map(function (o, i) { return '<button class="choice" role="radio" aria-checked="' + (base() === i) + '" data-i="' + i + '"><span class="pic">' + o[2] + '</span><span class="tx"><b>' + o[0] + (i === b.rec ? '<em>Suggested</em>' : '') + '</b>' + o[1] + '</span>' + effect(i) + '</button>'; }).join('') + '</div>' : '') +
        (talk ? '<div class="talk">' + b.talk.map(function (l) { return '<p class="' + (l[0] === 'you' ? 'me' : '') + '">' + esc(l[1]) + '</p>'; }).join('') + '</div>' : '') +
        '<p class="def"><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="#e7e7e4" stroke-width="3.5"/><circle class="arc" cx="10" cy="10" r="8" fill="none" stroke="#17191c" stroke-width="3.5" stroke-dasharray="50.3" stroke-dashoffset="' + (50.3 * (1 - frac())) + '" transform="rotate(-90 10 10)"/></svg><span>' + ag.name + ' goes with the suggestion at ' + Day.fmt(b.deadline) + ' if you say nothing.</span></p>' +
        '<details><summary>' + b.since.length + (b.since.length === 1 ? ' thing' : ' things') + ' changed since you looked</summary><ul>' + b.since.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></details>' +
        '<div class="acts"><button class="btn go">' + (sel === 'alt' ? 'Do that' : c ? c.go[sel] : 'Go ahead') + ' <kbd>Enter</kbd></button>' + (c ? (talk ? '' : '<button class="btn tk">' + (opts.hold || 'Talk it through') + '</button>') : '<button class="btn sk">Skip</button>') + '</div>';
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
  return { mount: mount, question: question, esc: esc, copy: COPY, key: key, room: room, SHORT: SHORT };
})();
