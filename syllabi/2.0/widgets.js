// Small working models used by both Syllabus 2.0 (LLMs) and Syllabus 3.0.
// Put one in a page with <div class="demo" data-w="writer"></div>.
const W = {};
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props))
    k === 'class' ? n.className = v : k.startsWith('on') ? n.addEventListener(k.slice(2), v) : k in n && k !== 'list' ? n[k] = v : n.setAttribute(k, v);
  n.append(...kids.flat().filter(x => x != null)); return n;
};
let uid = 0;
const slider = (label, min, max, step, value, show, go) => {
  const id = 'sl' + ++uid, out = el('output', { for: id }), inp = el('input', { type: 'range', id, min, max, step }); inp.value = value;
  const up = () => { out.textContent = show(+inp.value); go(+inp.value) };
  inp.addEventListener('input', up);
  return { node: el('div', { class: 'slider' }, el('label', { htmlFor: id }, label + ' ', out), inp), init: up, get: () => +inp.value };
};
const bar = (label, pct, value, cls = '') => el('div', { class: 'row ' + cls }, el('span', {}, label), el('i', {}, el('b', { style: `width:${pct}%` })), el('strong', {}, value));
const money = x => x >= 10 ? '$' + x.toFixed(0) : x >= 1 ? '$' + x.toFixed(2) : x >= .01 ? (x * 100).toFixed(x < .1 ? 1 : 0) + '¢' : (x * 100).toFixed(2) + '¢';

/* ---- 1. A real (tiny) language model: it counts which word came next. ---- */
const TINY = `the capital of france is paris . the capital of italy is rome . the capital of japan is tokyo . the capital of egypt is cairo . the cat sat on the mat . the dog sat on the rug . the cat chased the dog . the dog chased the ball .`;
const cut = t => t.toLowerCase().match(/[\p{L}\p{N}'’]+|[.!?]/gu) || [];
const train = text => {
  const w = cut(text), m = new Map();
  for (let n = 0; n <= 3; n++) for (let i = n; i < w.length; i++) {
    const k = w.slice(i - n, i).join(' '); if (!m.has(k)) m.set(k, new Map());
    const c = m.get(k); c.set(w[i], (c.get(w[i]) || 0) + 1);
  }
  return m;
};
const odds = (m, words, look) => {
  for (let n = Math.min(look, words.length); n >= 0; n--) {
    const c = m.get(words.slice(words.length - n).join(' '));
    if (c) { const t = [...c.values()].reduce((a, b) => a + b, 0); return { used: n, list: [...c].map(([w, k]) => [w, k / t]).sort((a, b) => b[1] - a[1]) } }
  }
  return { used: 0, list: [] };
};
const pick = list => { let r = Math.random(); for (const [w, p] of list) if ((r -= p) < 0) return w; return list[0][0] };

W.writer = (root, o) => {
  let text = o.text || TINY, m = train(text), start = o.start || 'the', words = cut(start), look = o.look || 1, timer;
  const line = el('p', { class: 'typed' }), chart = el('div', { class: 'bars' }), note = el('p', { class: 'note' }), tally = el('div', { class: 'bars' });
  const starts = o.starts || ['the', 'the cat', 'the capital of france is'];
  const next = () => { const { list } = odds(m, words, look); if (list.length) words.push(pick(list)); draw(true) };
  const draw = fresh => {
    line.replaceChildren(...words.map((w, i) => el('span', { class: i >= words.length - look ? 'seen' : '' }, w + ' ')), el('span', { class: 'cursor' }));
    if (fresh) line.children[words.length - 1].classList.add('new');
    const { list, used } = odds(m, words, look);
    chart.replaceChildren(...list.slice(0, 5).map(([w, p]) => bar(w, p * 100, Math.round(p * 100) + '%')));
    const want = Math.min(look, words.length);
    note.textContent = used < want ? `It has never read “${words.slice(-want).join(' ')}”. So it falls back to what usually follows ${used ? `“${words.slice(-used).join(' ')}”` : 'anything'}, and carries on just as confidently.` : `These are the odds for what comes after “${words.slice(-used).join(' ')}”.`;
  };
  const reset = s => { clearInterval(timer); start = s; words = cut(s); tally.replaceChildren(); draw() };
  const run = () => { clearInterval(timer); let n = 0; timer = setInterval(() => { next(); if (++n >= 8 || !root.isConnected) clearInterval(timer) }, 380) };
  const ask = () => { clearInterval(timer); words = cut(start); draw(); const { list } = odds(m, words, look), c = {}; for (let i = 0; i < 20; i++) { const w = pick(list); c[w] = (c[w] || 0) + 1 } tally.replaceChildren(el('p', { class: 'note' }, `Asked “${start}” 20 times, it said:`), ...Object.entries(c).sort((a, b) => b[1] - a[1]).map(([w, k]) => bar(w, k * 5, k + ' times'))) };
  const src = o.edit ? el('textarea', { rows: 5, id: 'tiny-src', 'aria-label': 'Text to train on' }) : el('p', { class: 'src' }, text);
  if (o.edit) src.value = text;
  const chips = el('div', { class: 'chips' });
  const first = el('input', { type: 'text', value: start, 'aria-label': 'Start with', onchange: () => reset(first.value || 'the') });
  const chipset = list => chips.replaceChildren('Start with: ', ...list.map(s => el('button', { type: 'button', onclick: () => reset(s) }, s)));
  o.edit ? chips.replaceChildren('Start with: ', first) : chipset(starts);
  const s = slider('It looks back at', 1, 3, 1, look, v => v + (v > 1 ? ' words' : ' word'), v => { look = v; draw() });
  root.append(...[
    el('p', { class: 'label' }, o.edit ? 'Everything it will ever read. Paste your own if you like:' : 'Everything it has ever read:'), src,
    o.edit ? el('button', { type: 'button', class: 'main', onclick: () => { text = src.value; const w = cut(text); if (w.length < 8) { note.textContent = 'Give it at least eight words to learn from.'; return } m = train(text); const c = w; reset(first.value || c[0]); note.textContent = `Trained on ${w.length} words. ` + note.textContent } }, 'Train it on this') : null,
    chips, line, chart, note,
    el('div', { class: 'btns' }, el('button', { type: 'button', class: 'main', onclick: next }, 'Write the next word'), el('button', { type: 'button', onclick: run }, 'Write 8 words'), o.ask ? el('button', { type: 'button', onclick: ask }, 'Ask it 20 times') : null, el('button', { type: 'button', onclick: () => reset(start) }, 'Start over')),
    s.node, tally].filter(Boolean));
  s.init();
};

/* ---- 2. Training: nudge one dial downhill. This is real gradient descent on (x-3)^2. ---- */
W.dial = root => {
  let x = -1.5, n = 0, rate = .15, timer; const f = v => (v - 3) ** 2, X = v => 30 + (v + 2) * 54, Y = v => 170 - f(v) * 6;
  const NS = 'http://www.w3.org/2000/svg', s = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e };
  const svg = s('svg', { viewBox: '0 0 560 200', role: 'img', 'aria-label': 'A valley. The ball is the dial setting and rolls toward the lowest miss.' });
  let d = ''; for (let v = -2; v <= 8; v += .1) d += (d ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(v).toFixed(1);
  const trail = s('g', { fill: '#2a78d6', opacity: .3 }), ball = s('circle', { r: 9, fill: '#2a78d6', stroke: '#fff', 'stroke-width': 2 });
  const T = (x, y, t, a = 'start') => { const e = s('text', { x, y, 'text-anchor': a, 'font-size': 14, fill: '#444' }); e.textContent = t; return e };
  svg.append(s('path', { d, fill: 'none', stroke: '#8a9199', 'stroke-width': 2 }), s('line', { x1: 30, x2: 540, y1: 178, y2: 178, stroke: '#dfe2e5' }), T(30, 195, 'dial turned left'), T(540, 195, 'dial turned right', 'end'), T(X(3), 150, 'smallest miss', 'middle'), trail, ball);
  const note = el('p', { class: 'note' });
  const draw = () => { const cx = Math.max(15, Math.min(545, X(x))), cy = Math.max(12, Y(x)); ball.setAttribute('cx', cx); ball.setAttribute('cy', cy - 9); trail.append(s('circle', { r: 4, cx, cy: cy - 9 })); note.textContent = `Nudge ${n}. It misses by ${f(x).toFixed(2)}.` + (f(x) < .01 ? ' It has learned this one.' : f(x) > 30 ? ' The nudges are too big, so it overshoots.' : '') };
  const step = () => { x -= rate * 2 * (x - 3); x = Math.max(-40, Math.min(46, x)); n++; draw() };
  const reset = () => { clearInterval(timer); x = -1.5; n = 0; trail.replaceChildren(); draw() };
  const sl = slider('Size of each nudge', .02, 1.05, .01, rate, v => v < .08 ? 'tiny' : v < .4 ? 'medium' : v < 1 ? 'big' : 'too big', v => rate = v);
  root.append(svg, note, el('div', { class: 'btns' }, el('button', { type: 'button', class: 'main', onclick: step }, 'Nudge once'), el('button', { type: 'button', onclick: () => { clearInterval(timer); let k = 0; timer = setInterval(() => { step(); if (++k > 14) clearInterval(timer) }, 220) } }, 'Nudge 15 times'), el('button', { type: 'button', onclick: reset }, 'Start over')), sl.node);
  sl.init(); draw();
};

/* ---- 3. The agent loop, step by step. ---- */
W.agent = root => {
  const S = [['you', 'You', 'Is flight 512 on time, and do I need an umbrella in Denver?'], ['model', 'Model asks for a tool', 'flight_status("512")'], ['tool', 'Tool answers', 'Delayed to 3:40 pm'], ['model', 'Model asks for a tool', 'weather("Denver")'], ['tool', 'Tool answers', 'Rain from 4 pm'], ['model', 'Model answers you', 'It’s delayed to 3:40, and yes, bring the umbrella.']];
  let i = 0, timer; const boxes = {}, flow = el('div', { class: 'flow' }), log = el('ol', { class: 'log' }), note = el('p', { class: 'note' });
  [['you', 'You'], ['model', 'Model'], ['tool', 'Tools']].forEach(([k, t], j) => { if (j) flow.append(el('span', { 'aria-hidden': 'true' }, '⇄')); flow.append(boxes[k] = el('div', {}, t)) });
  const draw = () => { log.replaceChildren(...S.slice(0, i + 1).map(([k, t, x], j) => el('li', { class: k + (j === i ? ' new' : '') }, el('b', {}, t), ' ', x))); for (const k in boxes) boxes[k].className = S[i][0] === k ? 'on' : ''; note.textContent = i === S.length - 1 ? 'Done. The model never touched the airline or the weather service. It only wrote text asking for them, and an ordinary program did the rest.' : 'The model rereads this whole list before every step. The list is its context window.' };
  const next = () => { i = i < S.length - 1 ? i + 1 : 0; draw() };
  root.append(flow, log, note, el('div', { class: 'btns' }, el('button', { type: 'button', class: 'main', onclick: next }, 'Next step'), el('button', { type: 'button', onclick: () => { clearInterval(timer); i = 0; draw(); timer = setInterval(() => { next(); if (i === S.length - 1) clearInterval(timer) }, 1300) } }, 'Play it all')));
  draw();
};

/* ---- 4. Context window: old messages fall out. ---- */
W.memory = root => {
  let size = 40, msgs = ['My dog is called Biscuit.', 'Can you suggest a name for a bakery?', 'Something short, please, and easy to spell on the phone.']; const filler = ['Now write a slogan for it, no more than six words.', 'Make it warmer, and drop the pun.', 'What should we sell on the first day besides bread?', 'Give me a list of ten things and a price for each one.'];
  let k = 0; const list = el('ul', { class: 'chat' }), note = el('p', { class: 'note' }), ans = el('p', { class: 'answer' });
  const count = t => t.split(/\s+/).length, kept = () => { let left = size; const r = msgs.map(() => false); for (let i = msgs.length - 1; i >= 0; i--) { if ((left -= count(msgs[i])) < 0) break; r[i] = true } return r };
  const draw = () => { const r = kept(); list.replaceChildren(...msgs.map((t, i) => el('li', { class: r[i] ? '' : 'gone' }, t))); note.textContent = `${msgs.reduce((a, t, i) => a + (r[i] ? count(t) : 0), 0)} of ${size} words in view.` + (r.includes(false) ? ' Crossed-out messages no longer fit, so the model can’t see them.' : ''); ans.textContent = '' };
  const s = slider('Room in the window', 15, 90, 5, size, v => v + ' words', v => { size = v; draw() });
  root.append(list, note, el('div', { class: 'btns' }, el('button', { type: 'button', class: 'main', onclick: () => { if (k < 8) { msgs.push(filler[k++ % 4]); draw() } } }, 'Keep chatting'), el('button', { type: 'button', onclick: () => { ans.textContent = kept()[0] ? '“Your dog is called Biscuit.”' : '“You haven’t told me your dog’s name.”' } }, 'Ask: what’s my dog’s name?'), el('button', { type: 'button', onclick: () => { msgs = msgs.slice(0, 3); k = 0; draw() } }, 'Start over')), ans, s.node);
  s.init();
};

/* ---- 5. Opus price over time. ---- */
const OPUS = [['2024-03-04', 75, 'Opus 3'], ['2025-05-22', 75, 'Opus 4'], ['2025-08-05', 75, 'Opus 4.1'], ['2025-11-24', 25, 'Opus 4.5'], ['2026-02-05', 25, 'Opus 4.6'], ['2026-04-16', 25, 'Opus 4.7'], ['2026-05-28', 25, 'Opus 4.8'], ['2026-07-24', 25, 'Opus 5'], ['2026-09-22', 20, 'Opus 5.5'], ['2026-12-21', 20, 'Opus 5.6']];
W.price = (root, o) => {
  const NS = 'http://www.w3.org/2000/svg', s = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x) e.textContent = x; return e }, D = t => +new Date(t + 'T12:00'), fmt = t => new Date(t + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  let zoom = o.zoom !== false; const box = el('div'), note = el('p', { class: 'note' }), b1 = el('button', { type: 'button', onclick: () => { zoom = true; draw() } }, 'June to November 2026'), b2 = el('button', { type: 'button', onclick: () => { zoom = false; draw() } }, 'Since 2024');
  const draw = () => {
    const w = box.clientWidth || 600, H = 250, L = 42, R = 14, T = 40, B = 30, t0 = D(zoom ? '2026-06-01' : '2024-03-04'), t1 = D(zoom ? '2026-11-30' : '2026-12-31'), top = zoom ? 30 : 80;
    const X = t => L + (Math.max(t0, Math.min(t1, t)) - t0) / (t1 - t0) * (w - L - R), Y = v => T + (1 - v / top) * (H - T - B), svg = s('svg', { width: w, height: H, role: 'img', 'aria-label': 'Step chart of the price of a million output tokens on Claude Opus' });
    for (const g of zoom ? [0, 10, 20, 30] : [0, 25, 50, 75]) svg.append(s('line', { x1: L, x2: w - R, y1: Y(g), y2: Y(g), stroke: '#e6e9ec' }), s('text', { x: L - 6, y: Y(g) + 5, 'text-anchor': 'end', 'font-size': 13, fill: '#555' }, '$' + g));
    for (const [t, x] of zoom ? [['2026-06-01', 'Jun'], ['2026-08-01', 'Aug'], ['2026-10-01', 'Oct']] : [['2024-03-04', '2024'], ['2025-01-01', '2025'], ['2026-01-01', '2026']]) svg.append(s('text', { x: X(D(t)), y: H - 8, 'font-size': 13, fill: '#555' }, x));
    let d = '', last = null; for (const [t, v] of OPUS) { if (D(t) > t1) break; if (last !== null && D(t) > t0 && !d.startsWith('M')) d = `M${X(t0)} ${Y(last)}`; if (D(t) >= t0) d += d ? `H${X(D(t))}V${Y(v)}` : `M${X(D(t))} ${Y(v)}`; last = v } d += `H${X(t1)}`;
    svg.append(s('path', { d, fill: 'none', stroke: '#2a78d6', 'stroke-width': 2.5 }));
    if (zoom) { const x = X(D('2026-11-19')); svg.append(s('line', { x1: x, x2: x, y1: T - 8, y2: H - B, stroke: '#c2540a', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }), s('text', { x: x + 6, y: T - 14, 'text-anchor': 'end', 'font-size': 13, fill: '#333' }, 'Nov 19: goes public')) }
    const lab = zoom ? { 'Opus 5': ['$25, Opus 5', 0, -12, 'middle'], 'Opus 5.5': ['$20, Opus 5.5', 4, 22, 'start'] } : { 'Opus 3': ['$75, Opus 3', 0, -12, 'start'], 'Opus 4.5': ['$25, Opus 4.5', 0, 22, w < 480 ? 'end' : 'start'], 'Opus 5.5': ['$20', 0, 22, 'middle'] };
    for (const [t, v, n] of OPUS) { if (D(t) < t0 || D(t) > t1) continue; const c = s('circle', { cx: X(D(t)), cy: Y(v), r: 5, fill: '#2a78d6', stroke: '#fff', 'stroke-width': 2 }), hit = s('circle', { cx: X(D(t)), cy: Y(v), r: 15, fill: 'transparent', tabindex: 0, 'aria-label': `${n}, ${fmt(t)}, $${v}` }), say = () => note.textContent = `${n}, ${fmt(t)}: $${v} per million output tokens.`; hit.addEventListener('pointerenter', say); hit.addEventListener('focus', say); svg.append(c, hit); if (lab[n]) svg.append(s('text', { x: X(D(t)) + lab[n][1], y: Y(v) + lab[n][2], 'text-anchor': lab[n][3], 'font-size': 14, 'font-weight': 400, fill: '#111' }, lab[n][0])) }
    box.replaceChildren(svg); b1.className = zoom ? 'main' : ''; b2.className = zoom ? '' : 'main';
    note.textContent = zoom ? 'What Anthropic charges for a million output tokens on Opus. Point at a dot for details.' : 'Three launches at $75, then five at $25, then $20.';
  };
  root.append(el('div', { class: 'btns' }, b1, b2), box, note); new ResizeObserver(draw).observe(box);
};

/* ---- 6. Watts to dollars. ---- */
W.power = root => {
  let tps = 780, cents = 9.5; const out = el('div', { class: 'bars' }), math = el('pre', { class: 'math' });
  const draw = () => { const j = 1400 / tps, kwh = j / 3.6, e = kwh * cents / 100, rent = 2 / 3600 / tps * 1e6; math.textContent = `1,400 watts ÷ ${tps.toLocaleString()} tokens a second = ${j < 10 ? j.toFixed(1) : j.toFixed(0)} joules a token\n× 1 million tokens = ${kwh < 1 ? kwh.toFixed(2) : kwh.toFixed(1)} kWh\n× ${cents.toFixed(1)}¢ per kWh = ${money(e)} of electricity`; out.replaceChildren(bar('Opus price', 100, '$20'), bar('Renting the chip', Math.min(100, rent * 5), money(rent)), bar('Electricity', Math.min(100, e * 5), money(e), 'hot')) };
  const a = slider('Tokens the chip makes each second, for everyone at once', 0, 100, 1, 66, v => { const t = 20 * 250 ** (v / 100); return Math.round(t >= 100 ? Math.round(t / 10) * 10 : t).toLocaleString() }, v => { const t = 20 * 250 ** (v / 100); tps = Math.round(t >= 100 ? Math.round(t / 10) * 10 : t); draw() });
  const b = slider('Price of electricity', 3, 40, .5, cents, v => v.toFixed(1) + '¢ per kWh', v => { cents = v; draw() });
  root.append(a.node, b.node, math, out, el('p', { class: 'note' }, 'Per million output tokens. One Nvidia H100 with its share of the server and cooling, rented at $2 an hour, which normally includes the power. Anthropic doesn’t publish the real speed or chips behind Opus, so this shows the shape of the cost and not its exact size.'));
  a.init(); b.init();
};

/* ---- 7. Demand against capacity. ---- */
W.race = root => {
  const box = el('div', { class: 'bars' }), note = el('p', { class: 'note' }), s = slider('Years from now', 0, 3, .5, 1, v => v, v => { const d = 10 ** v, c = 3.3 ** v, r = x => x < 10 ? x.toFixed(1).replace('.0', '') : Math.round(x).toLocaleString(); box.replaceChildren(bar('People want', 100, r(d) + '×', 'hot'), bar('Chips can serve', c / d * 100, r(c) + '×')); note.textContent = v ? `Only about ${Math.round(c / d * 100)}% of what people want could be served, so something gives: prices, limits or efficiency. This assumes both rates hold, which the authors doubt.` : 'Today, matched by definition.' });
  root.append(s.node, box, note); s.init();
};

/* ---- 8. Is it worth it? ---- */
W.worth = root => {
  const v = { own: 60, ask: 5, chk: 10, p: 70 }, res = el('p', { class: 'answer', 'aria-live': 'polite' }), box = el('div', { class: 'bars' });
  const draw = () => { const gain = v.p / 100 * v.own, s = Math.round(gain - v.ask - v.chk), top = Math.max(gain, v.ask + v.chk, 1); box.replaceChildren(bar('Time it saves', gain / top * 100, Math.round(gain) + ' min'), bar('Time it costs', (v.ask + v.chk) / top * 100, v.ask + v.chk + ' min', 'hot')); res.textContent = s > 0 ? `Worth it: you save ${s} minutes on average.` : s < 0 ? `Not worth it: you lose ${-s} minutes on average.` : 'It’s a wash.' };
  const all = [slider('Doing it yourself', 5, 240, 5, 60, x => x + ' min', x => { v.own = x; draw() }), slider('Explaining it to the LLM', 1, 60, 1, 5, x => x + ' min', x => { v.ask = x; draw() }), slider('Checking the answer', 0, 120, 5, 10, x => x + ' min', x => { v.chk = x; draw() }), slider('Chance the answer is good enough', 0, 100, 5, 70, x => x + '%', x => { v.p = x; draw() })];
  root.append(...all.map(x => x.node), box, res); all.forEach(x => x.init());
};
const mount = scope => scope.querySelectorAll('[data-w]:not([data-on])').forEach(n => { n.dataset.on = 1; W[n.dataset.w](n, JSON.parse(n.dataset.o || '{}')) });
