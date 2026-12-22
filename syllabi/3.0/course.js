/* Syllabus 3.0. Six little stages on one long table. Each scene is a list of beats: a line to say, where the camera goes,
   what the numbers should become, and what you can touch. Going back is just heading for an earlier beat's numbers. */
const $ = s => document.querySelector(s), T = window.THREE, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, p = {}, ...k) => { const n = document.createElement(t); for (const [a, v] of Object.entries(p)) a in n ? n[a] = v : n.setAttribute(a, v); n.append(...k.flat().filter(x => x != null)); return n };
const link = (href, t) => el('a', { href, target: '_blank', rel: 'noopener' }, t), clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, money = x => x >= 1 ? '$' + x.toFixed(x % 1 ? 2 : 0) : Math.round(x * 100) + '¢';

let gl; try { gl = new T.WebGLRenderer({ canvas: $('#world'), antialias: true }) } catch { }
if (!gl) { $('#title').replaceChildren(el('h1', {}, 'This one needs 3D'), el('p', {}, 'Your browser can’t draw it. ', el('a', { href: '../2.0/' }, 'Try Syllabus 2.0 instead.'))); throw new Error('no WebGL') }
gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.3;
const world = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 600), V = (...a) => new T.Vector3(...a), AMBER = '#ffb554', IVORY = '#f4ecd8', JADE = '#17604c';
world.background = new T.Color('#0d1a1f'); world.fog = new T.Fog('#0d1a1f', 60, 400);
const hemi = new T.HemisphereLight('#a9c3cc', '#33251a', 1.15), sun = new T.DirectionalLight('#ffe6c2', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); world.add(hemi, sun, sun.target);
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
const mat = (c, r = .7, x = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...x });
const put = (g, m, x = 0, y = 0, z = 0, cast = true) => { m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m };
const wood = paint(1024, 512, (g, w, h) => { g.fillStyle = '#6b4a33'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '40,22,12' : '150,108,74'},${Math.random() * .16})`; g.lineWidth = 1 + Math.random() * 3; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + Math.random() * 14 - 7, w * .6, y + Math.random() * 14 - 7, w, y); g.stroke() } });
const woodM = mat('#ffffff', .6, { map: wood }), ivoryM = mat(IVORY, .62), jadeM = mat(JADE, .7), amberM = mat(AMBER, .45, { emissive: '#7a4306', emissiveIntensity: .5 });

/* word tiles: the same ivory pieces you'll use on the night shift */
const topG = new T.RoundedBoxGeometry(1.3, .16, .84, 3, .06), lowG = new T.RoundedBoxGeometry(1.3, .12, .84, 3, .05), faceG = new T.PlaneGeometry(1.24, .78);
const tile = (g, text, body = ivoryM) => { const t = new T.Group(), f = new T.Mesh(faceG, mat('#fff', 1, { transparent: true, map: paint(372, 234, (c, w, h) => { let s = 104; c.fillStyle = '#1d2a2b'; c.textAlign = 'center'; c.textBaseline = 'middle'; do c.font = `600 ${s -= 3}px Hanken, system-ui, sans-serif`; while (c.measureText(text).width > w - 26); c.fillText(text, w / 2, h / 2 + 4) }) })); f.rotation.x = -Math.PI / 2; f.position.y = .143; f.receiveShadow = true; put(t, new T.Mesh(topG, body), 0, .06); put(t, new T.Mesh(lowG, jadeM), 0, -.07); t.add(f); g.add(t); return t };
const rod = (g, m) => { const r = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 10), m); g.add(r); r.join = (a, b, w) => { const d = b.clone().sub(a), l = d.length(); r.visible = w > .001 && l > .001; if (!r.visible) return; r.position.copy(a).addScaledVector(d, .5); r.scale.set(w, l, w); r.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()) }; return r };

/* labels are real text laid over the 3D, so they stay sharp */
const tags = []; const P3 = V();
const tag = (scene, text, cls = '', p = [0, 0, 0]) => { const e = el('span', { className: cls }, text); e.style.visibility = 'hidden'; $('#tags').append(e); const t = { e, scene, p: V(...p), on: true, fade: 1, txt: text, set(x) { if (x !== t.txt) e.textContent = t.txt = x } }; tags.push(t); return t };

/* sound, quietly */
let ac; const tone = (f, len = .15, vol = .05, type = 'sine', to = f) => { if (!ac) return; const s = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; s.type = type; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(g).connect(ac.destination); s.start(); s.stop(t + len) }, tick = () => tone(190, .07, .07, 'sine', 90);

/* small controls */
const press = (t, f, cls = '') => el('button', { type: 'button', className: cls, onclick: f }, t);
const slide = (label, lo, hi, step, val, show, f) => { const out = el('output', {}, show(val)), i = el('input', { type: 'range', min: lo, max: hi, step, value: val, oninput: () => { out.textContent = show(+i.value); f(+i.value) } }); i.value = val; const l = el('label', {}, el('span', {}, label), out, i); l.input = i; l.go = v => { i.value = v; out.textContent = show(v); f(v) }; return l };
const keepS = {}, store = (k, v) => { try { if (v !== undefined) localStorage[k] = JSON.stringify(v); return JSON.parse(localStorage[k] ?? 'null') } catch { if (v !== undefined) keepS[k] = v; return keepS[k] ?? null } };
const flights = new Set(), fly = (ms, f) => new Promise(done => flights.add({ t0: performance.now(), ms: calm ? ms * .35 : ms, f, done }));

/* ================= the scenes ================= */
const SPOT = i => V(i % 2 ? 11.5 : -11.5, 0, 33 - i * 13.2), stage = i => { const g = new T.Group(); g.position.copy(SPOT(i)); put(g, new T.Mesh(new T.RoundedBoxGeometry(15.5, .7, 11, 4, .14), woodM), 0, -.36, 0); world.add(g); return g };
const LINE = ['I', 'found', 'a', 'mushroom', 'by', 'the', 'river', 'bank.', 'Is', 'it', 'safe', 'to'];

/* 1 */ const guess = i => {
  const g = stage(i), C = [['eat', .62], ['touch', .14], ['pick', .1], ['cook', .08], ['keep', .04], ['pet', .02]], home = k => V((k % 7 - 3) * 1.42, .15, 2.7 + Math.floor(k / 7) * 1.02);
  const row = LINE.map(w => tile(g, w)), extra = [tile(g, 'eat', amberM), tile(g, '?', amberM)], ghostM = new T.MeshStandardMaterial({ color: IVORY, transparent: true, opacity: .4, roughness: .6, depthWrite: false });
  const T1 = C.map(([w], k) => { const x = (k - 2.5) * 1.95, t = tile(g, w); t.position.set(x, .15, .5); const a = put(g, new T.Mesh(new T.BoxGeometry(1.25, 1, 1.25), ghostM), x, 0, -1.4, false), b = put(g, new T.Mesh(new T.BoxGeometry(1.0, 1, 1.0), amberM), x, 0, -1.4); return { x, t, a, b, h: 0, n: 0, pc: tag(i, '', '', [x, 0, -1.4]) } });
  let bold = 1, mine = null, total = 0; const odds = () => { const p = C.map(c => c[1] ** (1 / bold)), z = p.reduce((a, b) => a + b); return p.map(x => x / z) };
  const reset = () => { total = 0; T1.forEach(t => t.n = 0) }, draw1 = () => { let r = Math.random(); const o = odds(); for (let k = 0; k < 6; k++) if ((r -= o[k]) < 0) return k; return 0 };
  const roll = () => { const k = draw1(), b = put(g, new T.Mesh(new T.SphereGeometry(.26, 20, 14), amberM), T1[k].x, 9, -1.4), top = Math.max(odds()[k] * 9, T1[k].h); fly(420, e => b.position.y = mix(9, top + .26, e * e)).then(() => { T1[k].n++; total++; if (total < 6 || total % 6 === 0) tone(330 + 60 * k, .12, .03); g.remove(b) }) };
  const pick = k => { mine = k; go(at.s, 2) };
  return {
    g, p: { words: 0, cand: 0, bars: 0, add: 0 }, hits: T1.map((t, k) => [t.t, () => at.b === 1 && pick(k)]),
    draw(p) {
      row.forEach((t, k) => { const e = ease(clamp(p.words * 2.2 - k * .1)); t.position.copy(home(k)); t.position.y += (1 - e) * 9; t.rotation.x = .28; t.visible = e > .01 });
      extra.forEach((t, k) => { const e = ease(clamp(p.add - k)), a = V(T1[0].x, .3, .5), b = home(12 + k); t.position.lerpVectors(a, b, e); t.position.y += Math.sin(Math.PI * e) * 2.4; t.visible = e > .01 });
      const o = odds(); T1.forEach((t, k) => { const c = ease(clamp(p.cand * 1.8 - k * .15)); t.t.visible = c > .01; t.t.scale.setScalar(Math.max(c, .01)); t.t.rotation.x = .28; const h = o[k] * 9 * p.bars; t.a.scale.y = Math.max(h, .001); t.a.position.y = h / 2; t.a.visible = h > .01; t.h += ((total ? t.n / total * 9 : 0) - t.h) * .18; t.b.scale.y = Math.max(t.h, .001); t.b.position.y = t.h / 2; t.b.visible = t.h > .01 && p.bars > .5; t.pc.on = p.bars > .4; t.pc.set(Math.round(o[k] * 100) + '%'); t.pc.p.y = Math.max(h, t.h) + .55 });
    },
    beats: [
      { say: 'The question arrives as a row of words. Imagine it stops just before the end.', to: { words: 1 }, cam: { l: [0, .6, 2.4], d: [0, .75, 1], w: 11.6, h: 6 }, in: reset },
      { say: 'What comes next? Pick the word you’d bet on.', to: { words: 1, cand: 1 }, cam: { l: [0, .8, 1.6], d: [0, .8, 1], w: 12.4, h: 7 }, in: reset, ui: () => C.map(([w], k) => press(w, () => pick(k))), hold: true },
      { say: () => (mine === 0 || mine == null ? 'You and the model agree. ' : `You said “${C[mine][0]}”. The model leans toward “eat”. `) + 'It scores every word it knows by how likely it is to come next. That’s the only thing it was built to do.', small: 'We made up the odds here, but this is the usual shape: one favorite and a long tail.', to: { words: 1, cand: 1, bars: 1 }, cam: { l: [0, 2.7, 0], d: [0, .42, 1], w: 12.8, h: 9 }, in: reset },
      { say: 'It doesn’t always take the favorite. It rolls dice weighted by those odds, so the same question can get different answers. Roll it, then turn up the risk and roll again.', small: 'Engineers call that setting temperature.', to: { words: 1, cand: 1, bars: 1 }, cam: { l: [0, 2.9, 0], d: [.35, .4, 1], w: 13, h: 9.6 }, in: reset, ui: () => [press('Roll once', roll, 'go'), press('Roll 50 times', () => { for (let n = 0; n < 50; n++) setTimeout(roll, n * 28) }), slide('Risk', .25, 2.5, .05, bold, v => v < .6 ? 'Plays it safe' : v < 1.4 ? 'Normal' : v < 2 ? 'Bold' : 'Wild', v => { bold = v; reset() })] },
      { say: 'Whatever it lands on gets added to the row, and it guesses again. A whole answer is written this way, one word at a time.', small: 'So how does it know that “eat” belongs here? First it has to turn words into something it can do math on.', to: { words: 1, cand: 1, add: 2 }, slow: 2600, cam: { l: [0, 1.6, 1.4], d: [0, .62, 1], w: 12.6, h: 8 }, in: () => { reset(); bold = 1 } }
    ]
  };
};

/* 2 */ const COLOR = { food: '#ff9472', water: '#69b4ff', money: '#86dca6', people: '#d9b8ff', bank: AMBER };
const place = i => {
  const g = stage(i), sky = new T.Group(); sky.position.y = 4.7; g.add(sky); const grey = new T.Color('#e9e3d3');
  const dots = Words.words.map((w, k) => { const m = put(sky, new T.Mesh(new T.SphereGeometry(.26, 28, 20), mat('#fff', .5)), 0, 0, 0, false), drop = rod(sky, new T.MeshBasicMaterial({ color: '#f4ecd8', transparent: true, opacity: .16 })), sh = new T.Mesh(new T.CircleGeometry(.24, 20), new T.MeshBasicMaterial({ color: '#160c06', transparent: true, opacity: .4, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sky.add(sh); return { w, k, m, drop, sh, c: new T.Color(COLOR[Words.kind(w)]), t: tag(i, w, 'plain') } });
  const ties = [0, 1, 2].map(() => rod(sky, new T.MeshBasicMaterial({ color: AMBER }))); let sel = null, spin = 0; const w3 = V();
  const near = k => { const a = Words.end[Words.words[k]], n = v => Math.hypot(...v); return dots.map((d, j) => [j, Math.hypot(...a.map((x, q) => x - Words.end[d.w][q]))]).filter(x => x[0] !== k).sort((x, y) => x[1] - y[1]).slice(0, 3).map(x => x[0]) };
  return {
    g, p: { t: 0, show: 0, col: 0, bank: 0 }, hits: dots.map((d, k) => [d.m, () => { if (at.b < 2) return; sel = k; tick(); hint(`Closest to “${d.w}”: ${near(k).map(j => dots[j].w).join(', ')}.`) }]),
    draw(p, dt, now) {
      spin = Math.sin(now / 5200) * .32; sky.rotation.y = spin;
      dots.forEach((d, k) => { const v = Words.place(k, p.t), s = ease(clamp(p.show * 2 - k * .06)), isB = d.w === 'bank'; d.m.position.set(v[0] * 7.6, v[1] * 4.9, v[2] * 5); d.m.scale.setScalar(Math.max(s, .01) * (isB ? 1 + p.bank * .7 : 1)); d.m.material.color.copy(grey).lerp(d.c, isB ? Math.max(p.col * .0, p.bank) : p.col); d.m.visible = s > .01; d.drop.join(d.m.position, w3.set(d.m.position.x, -4.68, d.m.position.z), s * .012); d.sh.position.set(d.m.position.x, -4.67, d.m.position.z); d.sh.visible = s > .5; d.t.on = s > .8; d.t.p.copy(d.m.position); d.t.p.y += .5 + (isB ? p.bank * .2 : 0); d.t.p.applyEuler(sky.rotation); d.t.p.y += 4.7; d.t.fade = p.bank > .5 && !['bank'].includes(d.w) && !['water', 'money'].includes(Words.kind(d.w)) ? .35 : 1 });
      const n = sel == null ? [] : near(sel); ties.forEach((r, j) => n[j] == null || p.t < .97 ? r.visible = false : r.join(dots[sel].m.position, dots[n[j]].m.position, .035));
    },
    beats: [
      { say: 'A computer can’t do math on “mushroom”, so each word gets a spot in space. At the start the spots are random, and mean nothing.', to: { show: 1 }, cam: { l: [0, 4.2, 0], d: [0, .22, 1], w: 13, h: 9.4 }, in: () => sel = null },
      { say: 'Now let it read. Words that turn up beside the same neighbors get nudged toward each other. Drag to read more, and drag back to undo it.', small: `This one is really happening. A tiny model just trained in your browser, on ${Words.SENTENCES.toLocaleString()} made-up snippets like “ate the soup” and “the river was deep”.`, to: { show: 1 }, keep: ['t'], cam: { l: [0, 4.4, 0], d: [.25, .3, 1], w: 13, h: 9.4 }, in: () => sel = null, ui: s => { const l = slide('Snippets read', 0, 1, .005, s.p.t, v => Math.round(v * Words.SENTENCES).toLocaleString(), v => s.p.t = v); const b = press('Read them all', () => { const a = s.p.t > .98 ? 0 : s.p.t; fly(3800 * (1 - a), e => at.b === 1 && l.go(mix(a, 1, e))) }, 'go'); return [b, l] } },
      { say: 'Words used alike have ended up together. Nobody told it which ones were food. Tap any ball to see its closest neighbors.', to: { show: 1, t: 1, col: 1 }, cam: { l: [0, 4.4, 0], d: [-.3, .3, 1], w: 13, h: 9.4 }, ui: () => [el('span', { id: 'hint' }, 'Tap a ball.')] },
      { say: 'But look at “bank”. It’s used with rivers and with money, so it got stranded between them. One spot can’t hold two meanings.', small: 'Our question says “river bank”. The model needs a way to notice that.', to: { show: 1, t: 1, col: 1, bank: 1 }, cam: { l: [-2.6, 4.2, 0], d: [-.45, .16, 1], w: 8, h: 8.4 }, in: () => sel = Words.words.indexOf('bank') }
    ]
  };
};
const hint = t => { const h = $('#hint'); if (h) h.textContent = t };

/* 3 */ const attend = i => {
  const g = stage(i), A = ['I', 'found', 'a', 'mushroom', 'by', 'the', 'river', 'bank'], B = ['the', 'farmer', 'asked', 'the', 'bank', 'for', 'a', 'loan'], low = l => l.map(w => w.toLowerCase());
  const X = k => (k - 3.5) * 1.42, Z = 3, rows = [A, B].map(l => l.map((w, k) => { const t = tile(g, w); t.position.set(X(k), .2, Z); t.rotation.x = .28; return t }));
  let which = 0, foc = 7, W = Words.look(low(A), 7), key = ''; const arcs = A.map(() => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: AMBER })); g.add(m); return m }), pct = A.map(() => tag(i, '', 'amber'));
  const ring = put(g, new T.Mesh(new T.RoundedBoxGeometry(1.46, .1, 1, 3, .05), amberM), 0, .05, Z), sky = new T.Group(), R = [5.4, 2.7, 2.7]; sky.position.set(0, 4.6, -2.2); g.add(sky);
  Words.words.forEach(w => { if (w !== 'bank') put(sky, new T.Mesh(new T.SphereGeometry(.13, 18, 12), mat(COLOR[Words.kind(w)], .5)), ...Words.end[w].map((x, q) => x * R[q])) });
  const heads = Object.entries({ food: 'food', water: 'water', money: 'money', people: 'people' }).map(([k, n]) => { const l = Words.words.filter(w => Words.kind(w) === k), c = [0, 1, 2].map(d => l.reduce((a, w) => a + Words.end[w][d], 0) / l.length * R[d]); return tag(i, n + ' words', 'plain', [c[0], c[1] + 4.6 + (c[1] > 0 ? .75 : -.75), c[2] - 2.2]) });
  const orb = put(sky, new T.Mesh(new T.SphereGeometry(.27, 28, 20), amberM)), was = put(sky, new T.Mesh(new T.SphereGeometry(.2, 20, 14), new T.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: .35 })), 0, 0, 0, false), path = rod(sky, new T.MeshBasicMaterial({ color: AMBER })), name = tag(i, 'bank', 'amber'), live = V();
  const tower = new T.Group(); g.add(tower); const N = 12, plates = [], pulses = []; let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < N; k++) { const y = .95 + k * .62, pl = put(tower, new T.Mesh(new T.RoundedBoxGeometry(12, .09, 1.1, 2, .04), new T.MeshStandardMaterial({ color: IVORY, transparent: true, opacity: .55, roughness: .7 })), 0, y, Z); plates.push(pl); for (let q = 0; q < 5; q++) { const a = Math.floor(rnd() * 8), b = (a + 1 + Math.floor(rnd() * 7)) % 8, c = new T.QuadraticBezierCurve3(V(X(a), .05, .56), V((X(a) + X(b)) / 2, .55, .75), V(X(b), .05, .56)); pl.add(new T.Mesh(new T.TubeGeometry(c, 18, .02 + rnd() * .03, 5), new T.MeshBasicMaterial({ color: AMBER }))) } }
  for (let k = 0; k < 8; k++) { pulses.push(put(tower, new T.Mesh(new T.SphereGeometry(.11, 14, 10), amberM), X(k), 1, Z + .6, false)) }
  const choose = (n, k = n ? 4 : 7) => { which = n; foc = k; W = Words.look(low(n ? B : A), k); $('#tools').querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n)); tick(); say3() };
  const say3 = () => { const l = which ? B : A, best = W.indexOf(Math.max(...W)); hint(Words.end[low(l)[foc]] ? `“${l[foc]}” looks hardest at “${l[best]}”.` : `“${l[foc]}” isn’t in our tiny vocabulary, so it looks everywhere equally.`) };
  return {
    g, p: { arc: 0, move: 0, stack: 0, sky: 0 }, hits: rows.flatMap((r, n) => r.map((t, k) => [t, () => { if (at.b >= 3 && at.b < 4 && n === which) choose(n, k) }])),
    draw(p, dt, now) {
      rows.forEach((r, n) => r.forEach((t, k) => { const to = n === which ? .24 : -1.6; t.position.y += (to - t.position.y) * .2; t.visible = t.position.y > -.3 }));
      ring.position.x += (X(foc) - ring.position.x) * .25; const l = low(which ? B : A), k2 = [which, foc, p.arc.toFixed(3), p.stack.toFixed(2)].join();
      if (k2 !== key) { key = k2; arcs.forEach((m, k) => { const w = W[k] * (1 - p.stack); m.visible = k !== foc && w * p.arc > .01; pct[k].on = m.visible && w > .1 && p.arc > .9; if (!m.visible) return; const a = X(foc), b = mix(a, X(k), p.arc), hi = 1 + Math.abs(a - X(k)) * .34; m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CubicBezierCurve3(V(a, .35, Z - .1), V(a, hi * 1.25, Z - .3), V(b, hi * 1.25, Z - .3), V(b, .35, Z - .1)), 36, .02 + w * .15, 8); pct[k].set(Math.round(W[k] * 100) + '%'); pct[k].p.set((a + X(k)) / 2, hi + .1, Z - .3) }) }
      const has = Words.end[l[foc]], big = p.sky; sky.visible = big > .02; sky.scale.setScalar(Math.max(big, .01)); heads.forEach(h => h.on = big > .9); name.on = !!has && big > .9; orb.visible = was.visible = path.visible = !!has;
      if (has) { const a = V(...has).multiply(V(...R)), b = a.clone().lerp(V(...Words.blend(l, foc)).multiply(V(...R)), p.move); live.lerp(b, .12); orb.position.copy(live); was.position.copy(a); was.visible = p.move > .1; path.join(a, live, p.move > .1 ? .03 : 0); name.set(l[foc]); name.p.copy(live).add(sky.position); name.p.y += .62 }
      tower.visible = p.stack > .01; plates.forEach((pl, k) => { const e = ease(clamp(p.stack * 1.8 - k * .065)); pl.position.y = .95 + k * .62 - (1 - e) * .6; pl.visible = e > .01; pl.material.opacity = e * .55 }); pulses.forEach((s, k) => { s.position.y = .5 + (now / 2600 + k * .021) % 1 * N * .62; s.visible = p.stack > .8 });
    },
    beats: [
      { say: 'Here’s “bank” in our question, and above it, the map of meanings. It’s still sitting between water and money.', to: { sky: 1 }, cam: { l: [0, 3.4, 0], d: [0, .3, 1], w: 12.4, h: 9 }, in: () => { which = 0; foc = 7; W = Words.look(low(A), 7) } },
      { say: 'So let every word look at the others, and decide which ones matter to it. “bank” looks hardest at “river”.', small: 'Thicker means more attention. That’s the real name for it, too.', to: { arc: 1 }, slow: 1500, cam: { l: [0, 1.9, 2], d: [0, .34, 1], w: 12.2, h: 5.6 }, in: () => { which = 0; foc = 7; W = Words.look(low(A), 7) } },
      { say: 'Then it borrows a little meaning from each word it looked at, and moves. Now it’s a river bank.', to: { arc: 1, move: 1, sky: 1 }, slow: 1800, cam: { l: [0, 3.4, 0], d: [-.12, .24, 1], w: 12.4, h: 9 }, in: () => { which = 0; foc = 7; W = Words.look(low(A), 7) } },
      { say: 'Change the sentence and the same word goes somewhere else. Tap any tile to see where it looks.', to: { arc: 1, move: 1, sky: 1 }, cam: { l: [0, 3.4, 0], d: [.12, .24, 1], w: 12.4, h: 9 }, ui: () => { const b = ['By the river bank', 'Asked the bank for a loan'].map((t, n) => { const x = press(t, () => choose(n)); x.dataset.n = n; x.setAttribute('aria-pressed', n === which); return x }); return [...b, el('span', { id: 'hint' }, '')] }, after: () => say3() },
      { say: 'A real model does this again and again, each layer reading the last one’s work. GPT-3 had 96 layers, and each word looked around in 96 different ways per layer.', small: ['The sums here are real but tiny: 3 numbers for each word. GPT-3 used 12,288. ', link('https://arxiv.org/abs/2005.14165', 'GPT-3 paper')], to: { arc: 1, move: 1, stack: 1 }, slow: 2200, cam: { l: [0, 4.1, 2], d: [.5, .2, 1], w: 13.4, h: 9.4 }, in: () => { which = 0; foc = 7; W = Words.look(low(A), 7) } }
    ]
  };
};

/* 4 */ const learn = i => {
  const g = stage(i), SX = 13, SZ = 9.4, bowls = [[-3.6, 1.6, 2.5, 3.4], [2.7, -1.4, 3.5, 4.2], [.2, 3, .9, 1.4], [4.8, 2.7, 1.3, 1.6], [-1.6, -2.7, 1.2, 2]];
  const raw = (x, z) => 3.9 + .1 * x * .2 + .018 * (x * x + z * z) + .16 * Math.sin(x * 1.3 + 1) * Math.cos(z * 1.5) - bowls.reduce((s, [a, b, d, w]) => s + d * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / w), 0);
  let lo = 9; for (let x = -6.5; x < 6.5; x += .1) for (let z = -4.7; z < 4.7; z += .1) lo = Math.min(lo, raw(x, z)); const f = (x, z) => (raw(x, z) - lo) * .92 + .15, slope = (x, z) => [(f(x + .01, z) - f(x - .01, z)) / .02, (f(x, z + .01) - f(x, z - .01)) / .02];
  const geo = new T.PlaneGeometry(SX, SZ, 130, 94); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, base = []; for (let k = 0; k < pos.count; k++) base.push(f(pos.getX(k), pos.getZ(k)));
  const map = paint(1040, 752, (c, w, h) => { const im = c.createImageData(w, h), a = new T.Color('#1b7a60').convertLinearToSRGB(), b = new T.Color(IVORY).convertLinearToSRGB(); const H = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H.push(f((x / w - .5) * SX, (y / h - .5) * SZ)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, v = H[k], t = clamp(v / 4.2) ** .8, q = .26, line = Math.floor(v / q) !== Math.floor((H[k + 1] ?? v) / q) || Math.floor(v / q) !== Math.floor((H[k + w] ?? v) / q), s = line ? .62 : 1; im.data.set([mix(a.r, b.r, t) * 255 * s, mix(a.g, b.g, t) * 255 * s, mix(a.b, b.b, t) * 255 * s, 255], k * 4) } c.putImageData(im, 0, 0) });
  const land = put(g, new T.Mesh(geo, mat('#fff', .8, { map, side: T.DoubleSide })), 0, .02, 0); let grown = -1; const ballG = new T.SphereGeometry(.24, 26, 18), err = tag(i, '', 'amber');
  const crumbs = new T.InstancedMesh(new T.SphereGeometry(.07, 10, 8), new T.MeshBasicMaterial({ color: '#3a1d08' }), 400); crumbs.count = 0; crumbs.frustumCulled = false; g.add(crumbs); const M = new T.Matrix4();
  let balls = [], rate = .5, trail = true; const wipe = () => { balls.forEach(b => g.remove(b.m)); balls = []; crumbs.count = 0 };
  const drop = (x = (Math.random() - .5) * 11, z = (Math.random() - .5) * 7.6, solo = true) => { if (solo) wipe(); const b = { m: put(g, new T.Mesh(ballG, amberM)), x, z, fx: x, fz: z, y0: 9, t: 0, n: -1, rest: false }; if (!solo) b.m.scale.setScalar(.62); balls.push(b); hint('Rolling…') };
  const step = b => { const [a, c] = slope(b.x, b.z), big = Math.hypot(a, c); b.fx = b.x; b.fz = b.z; b.y0 = null; b.t = 0; b.n++; if (balls.length === 1 && crumbs.count < 400) { M.setPosition(b.x, f(b.x, b.z) + .04, b.z); crumbs.setMatrixAt(crumbs.count++, M); crumbs.instanceMatrix.needsUpdate = true } if (big < .06 || b.n > 120) { b.rest = true; if (balls.length === 1) { hint(b.n > 120 ? 'After 120 steps it’s still jumping about. The steps are too big to land.' : `It stopped after ${b.n} steps, with an error of ${f(b.x, b.z).toFixed(1)}. ${f(b.x, b.z) < .5 ? 'That’s the lowest valley here.' : 'There’s a lower valley, but it can’t see it from here.'}`); tone(520, .25, .05) } return } let nx = b.x - a * rate, nz = b.z - c * rate; if (Math.abs(nx) > 6.3) nx = Math.sign(nx) * (12.6 - Math.min(Math.abs(nx), 12)); if (Math.abs(nz) > 4.5) nz = Math.sign(nz) * (9 - Math.min(Math.abs(nz), 8.6)); b.x = nx; b.z = nz };
  return {
    g, p: { up: 0 }, land, ground: q => { if (at.b >= 1 && at.b < 3) drop(clamp(q.x, -6.3, 6.3), clamp(q.z, -4.5, 4.5)) },
    draw(p, dt) {
      if (Math.abs(p.up - grown) > .001) { grown = p.up; for (let k = 0; k < pos.count; k++) pos.setY(k, base[k] * p.up); pos.needsUpdate = true; geo.computeVertexNormals() }
      balls.forEach(b => { if (b.rest) return; const falling = b.n < 0, dur = falling ? .55 : balls.length > 1 ? .13 : Math.max(.05, .16 - b.n * .004), far = Math.hypot(b.x - b.fx, b.z - b.fz); b.t += dt / dur; const t = Math.min(b.t, 1), x = mix(b.fx, b.x, t), z = mix(b.fz, b.z, t), ground = f(x, z) + .22; b.m.position.set(x, falling ? mix(9, ground, t * t) : ground + (far > 1.2 ? Math.sin(Math.PI * t) * far * .3 : 0), z); if (b.t >= 1) { if (falling) tick(); step(b) } });
      const b = balls.length === 1 && balls[0]; err.on = !!b && b.n >= 0; if (b) { err.p.copy(b.m.position); err.p.y += .75; err.set('error ' + f(b.x, b.z).toFixed(1)) }
    },
    beats: [
      { say: 'Where did all those good spots and odds come from? At first every guess was bad. Picture all the ways the model could be set up as a landscape, where height is how wrong it is.', to: { up: 1 }, slow: 2000, cam: { l: [0, 1.4, 0], d: [.35, .62, 1], w: 14.8, h: 10 }, in: wipe },
      { say: 'Tap the hills to drop a ball. It can’t see the valley, only feel which way is down under it. So it takes a step that way, and feels again.', to: { up: 1 }, cam: { l: [0, 1.4, 0], d: [0, .75, 1], w: 14, h: 9 }, in: () => { wipe(); rate = .5 }, ui: () => [press('Drop it somewhere', () => drop(), 'go'), el('span', { id: 'hint' }, '')] },
      { say: 'How big should each step be? Too small takes forever. Too big and it jumps right over the valley. Try both.', to: { up: 1 }, cam: { l: [0, 1.4, 0], d: [-.35, .62, 1], w: 14.8, h: 10 }, in: () => { wipe(); rate = .3 }, ui: () => [press('Drop it here', () => drop(-1, -4.1), 'go'), slide('Step size', -3.2, 1.5, .05, Math.log(.3), v => v < -2.2 ? 'Tiny' : v < -.6 ? 'Medium' : v < .5 ? 'Big' : 'Huge', v => rate = Math.exp(v)), el('span', { id: 'hint' }, '')] },
      { say: 'That’s training: guess, measure how wrong, take a small step downhill, repeat. This landscape has two directions to move in. GPT-3 had 175 billion.', small: 'Nobody can picture that many, but the rule for each step is the same.', to: { up: 1 }, cam: { l: [0, 1.2, 0], d: [.6, .7, 1], w: 14.8, h: 10.2 }, in: () => { wipe(); rate = .16; for (let n = 0; n < 60; n++) setTimeout(() => at.s === i && at.b === 3 && drop(undefined, undefined, false), n * 45) }, ui: () => [press('Drop 60 more', () => { wipe(); for (let n = 0; n < 60; n++) setTimeout(() => at.s === i && at.b === 3 && drop(undefined, undefined, false), n * 30) })] }
    ]
  };
};

/* 5 */ const night = i => {
  const g = stage(i), wallM = mat('#24505a', .95), brass = mat('#c9993f', .3, { metalness: .8 }); put(g, new T.Mesh(new T.RoundedBoxGeometry(12, 8, .5, 3, .1), wallM), 0, 3.9, -4.4);
  const glass = new T.Mesh(new T.PlaneGeometry(7.4, 3.6), new T.MeshBasicMaterial({ map: paint(512, 256, (c, w, h) => { const r = c.createRadialGradient(w / 2, h * .55, 20, w / 2, h / 2, w * .62); r.addColorStop(0, '#ffd08a'); r.addColorStop(.55, '#f09a45'); r.addColorStop(1, '#8a4a1c'); c.fillStyle = r; c.fillRect(0, 0, w, h) }) })); glass.position.set(0, 4.9, -4.13); g.add(glass);
  for (const [w, h, x, y] of [[7.9, .26, 0, 3], [7.9, .26, 0, 6.8], [.26, 4, -3.85, 4.9], [.26, 4, 3.85, 4.9]]) put(g, new T.Mesh(new T.BoxGeometry(w, h, .3), brass), x, y, -4.05);
  put(g, new T.Mesh(new T.BoxGeometry(5, .5, .2), mat('#0a1114', .9)), 0, 1.7, -4.1); const who = new T.Mesh(new T.PlaneGeometry(2.3, 3.2), new T.MeshBasicMaterial({ transparent: true, opacity: .88, map: paint(256, 356, c => { c.fillStyle = 'rgba(40,18,8,.085)'; const b = new Path2D('M128 62C158 62 172 86 170 116C168 142 156 156 152 162L154 188C196 200 222 222 230 300V356H26V300C34 222 60 200 102 188L104 162C100 156 88 142 86 116C84 86 98 62 128 62Z'); for (let k = 0; k < 40; k++) { const a = k * 2.4, d = 15 * Math.sqrt(k / 40); c.setTransform(1, 0, 0, 1, Math.cos(a) * d, Math.sin(a) * d - 34); c.fill(b) } }) })); g.add(who);
  const lampL = new T.PointLight('#ff9a3d', 0, 14, 1.6); lampL.position.set(0, 4, -2.4); g.add(lampL);
  const glyphs = ['M18 52Q50 18 82 52M50 36V100M30 100H70', 'M22 65Q36 44 50 65T78 65', 'M24 38H76V92H24ZM50 64V66', 'M26 30V100M50 46V84M74 30V100', 'M24 38L50 70L76 38M24 68L50 100L76 68', 'M24 32H76L24 98H76Z'], big = new T.RoundedBoxGeometry(1.5, .26, 1.95, 3, .08);
  glyphs.forEach((d, k) => { const t = new T.Group(), f = new T.Mesh(new T.PlaneGeometry(1.4, 1.82), mat('#fff', 1, { transparent: true, map: paint(256, 332, (c, w, h) => { c.scale(w / 100, h / 130); c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#1d2a2b'; c.stroke(new Path2D(d)) }) })); f.rotation.x = -Math.PI / 2; f.position.y = .135; put(t, new T.Mesh(big, ivoryM)); t.add(f); const up = k < 2; t.position.set(up ? (k - 1) * 1.75 : (k - 3.5) * 2.1, .15, up ? -.6 : 2.6); if (up) t.scale.setScalar(.9); g.add(t) });
  const card = () => { const s = store('syllabus3shift'); return s ? [press('Work it again', enter), el('span', {}, 'Done. On to the bill.')] : [press('Start the night shift', enter, 'go'), el('span', {}, 'About five minutes. Press Scene 6 to skip it.')] };
  return {
    g, p: { on: 0 }, hits: [], draw(p, dt, now) { lampL.intensity = 60 * p.on; who.position.set(Math.sin(now / 4000) * .35 + .4, 4.55 + Math.sin(now / 900) * .04, -4.1) },
    beats: [
      { say: 'You’ve seen the parts: guessing, meaning, attention, training. Now be the model.', small: 'You already speak English, which would be cheating. So the words here are in a language nobody has taught you. That’s where every model starts.', to: { on: 1 }, cam: { l: [0, 3, -1], d: [0, .32, 1], w: 13, h: 9 } },
      { say: 'You’ll work in this small room. Notes come through the slot with the last word missing, and you add a tile. First you train on examples. Then real people come to the window.', small: 'Watch for what you get right, and for what you say when you don’t know.', to: { on: 1 }, cam: { l: [0, 3.2, -1.6], d: [0, .2, 1], w: 11, h: 8 }, ui: card }
    ]
  };
};
const enter = () => { if (!ac) try { ac = new AudioContext() } catch { } const f = el('iframe', { id: 'frame', src: 'shift/?in', title: 'The night shift' }); document.body.append(f); f.onload = () => { f.className = 'in'; setTimeout(() => paused = true, 600); f.focus() } };
const leave = d => { const f = $('#frame'); if (!f) return; paused = false; f.className = ''; setTimeout(() => f.remove(), 500); if (d) store('syllabus3shift', d) };
addEventListener('message', e => { if (!e.data || e.data.shift == null || e.source !== $('#frame')?.contentWindow) return; leave(e.data.shift); e.data.shift ? go(5, 0) : go(4, 1) });

/* 6 */ const bill = i => {
  const g = stage(i), U = .064, cell = paint(64, 64, (c, w) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, w, w); c.strokeStyle = '#8d8064'; c.lineWidth = 5; c.strokeRect(0, 0, w, w) }); cell.wrapS = cell.wrapT = T.RepeatWrapping;
  const geo = new T.BoxGeometry(1, 1, 1), uv = geo.attributes.uv, uv0 = uv.array.slice(), cube = put(g, new T.Mesh(geo, mat('#fff', .75, { map: cell }))), count = tag(i, '1 token'), D = [1, 1, 1];
  const size = n => n <= 100 ? [Math.max(1, n), 1, 1] : n <= 1e4 ? [100, 1, n / 100] : [100, n / 1e4, 100];
  const like = n => n < 5 ? 'about ¾ of a word' : n < 40 ? 'a short sentence' : n < 400 ? 'a paragraph' : n < 3000 ? 'a page or two' : n < 3e4 ? 'a long magazine article' : n < 3e5 ? 'a novel' : 'about ten novels';
  const K = .085, prices = [['Opus 3', 'early 2024', 75], ['Opus 4.5', 'Nov 2025', 25], ['Opus 5.5', 'Sept 2026', 20]], bars = prices.map(([n, d, v], k) => { const x = (k - 1) * 3.4 + 1.2, b = put(g, new T.Mesh(new T.BoxGeometry(1.8, 1, 1.8), ivoryM), x, 0, 0); return { b, x, v, t: tag(i, '$' + v), n: tag(i, n + '\n' + d, 'plain', [x, .12, 2]) } }), last = bars[2];
  const wedge = put(g, new T.Mesh(new T.BoxGeometry(1.84, 1, 1.84), amberM), last.x, 0, 0), wt = tag(i, '', 'amber'); let gs = 5, cents = 9.5, elec = () => 1.8 * 1e6 / 3.6e6 * cents / 100;
  return {
    g, p: { n: 0, bars: 0, guess: 0, zoom: 0 }, hits: [],
    draw(p) {
      const n = Math.round(10 ** p.n), d = size(n); D.splice(0, 3, ...d); const k = 1 - p.bars * .62; cube.scale.set(d[0] * U * k, d[1] * U * k, d[2] * U * k); cube.position.set(-p.bars * 4.9, d[1] * U * k / 2, 0);
      for (let q = 0; q < 24; q++) { const f = Math.floor(q / 4), [a, b] = f < 2 ? [d[2], d[1]] : f < 4 ? [d[0], d[2]] : [d[0], d[1]]; uv.array[q * 2] = uv0[q * 2] * a; uv.array[q * 2 + 1] = uv0[q * 2 + 1] * b } uv.needsUpdate = true;
      count.set(p.bars > .5 ? 'A million\ntokens' : n.toLocaleString() + (n === 1 ? ' token' : ' tokens')); count.on = p.zoom < .1; count.p.set(cube.position.x, d[1] * U * k + (p.bars > .5 ? .85 : S[i].span * .22), 0);
      bars.forEach((b, q) => { const e = ease(clamp(p.bars * 1.9 - q * .4)), h = b.v * K * e; b.b.scale.y = Math.max(h, .001); b.b.position.y = h / 2; b.b.visible = e > .01; b.t.on = e > .9 && p.zoom < .3; b.n.on = e > .9 && p.zoom < .3; b.t.p.set(b.x, h + .62, 0) });
      const cost = p.zoom > .02 ? mix(gs, elec(), ease(clamp(p.zoom * 1.6))) : gs, h = cost * K; wedge.visible = p.guess > .5; wedge.scale.y = h; wedge.position.y = h / 2 + .0005; wt.on = p.guess > .5; wt.set(p.zoom > .9 ? money(elec()) + ' of electricity' : 'Your guess: ' + money(gs)); wt.p.set(last.x + (p.zoom > .5 ? 0 : 1.9), p.zoom > .5 ? h + mix(1, .055, p.zoom) : h, p.zoom > .5 ? .92 : 0);
    },
    get span() { return Math.max(...D.map(x => x * U)) },
    beats: [
      { say: 'Every guess costs something. This cube is one token, the chunk of text a model writes at a time.', small: 'It’s about ¾ of a word.', to: { n: 0 }, cam: { l: [0, .03, 0], d: [.5, .5, 1], w: .5, h: .3 } },
      { say: 'Drag to make more.', to: { n: 0 }, keep: ['n'], cam: s => { const d = D.map(x => x * U), m = s.span; return { l: [0, d[1] / 2, 0], d: [.5, .55, 1], w: Math.max(.5, d[0] * 1.75), h: Math.max(.3, d[1] * 1.62, m * .85) } }, ui: s => { const h = el('span', { id: 'hint' }, like(10 ** s.p.n)), l = slide('Tokens', 0, 6, .01, s.p.n, v => Math.round(10 ** v).toLocaleString(), v => { s.p.n = v; h.textContent = like(10 ** v) }); return [press('Show me a million', () => { const a = s.p.n > 5.9 ? 0 : s.p.n; fly(6000 * (1 - a / 6) + 300, e => at.b === 1 && l.go(mix(a, 6, e))) }, 'go'), l, h] } },
      { say: 'A million tokens is how they’re priced. From Claude Opus, a million cost $75 in early 2024. By September 2026 it was $20.', small: 'Both are Anthropic’s list prices for the text the model writes.', to: { n: 6, bars: 1 }, slow: 2200, cam: { l: [-.6, 3, 0], d: [.12, .3, 1], w: 14.6, h: 8.6 } },
      { say: 'How much of that $20 is electricity? Slide the amber part to your guess.', to: { n: 6, bars: 1, guess: 1 }, cam: { l: [last.x, 1, 0], d: [.12, .35, 1], w: 7, h: 3.6 }, ui: () => [slide('Electricity', .1, 20, .1, gs, money, v => gs = v)] },
      { say: () => `About ${money(elec())}. That’s all of it, the thin amber line at the bottom. ${gs > 1 ? `You guessed ${money(gs)}.` : 'You were close.'} Raise the price of power and see how little it moves.`, small: ['Uses 1.8 joules a token, the middle estimate in ', link('https://arxiv.org/abs/2603.06630', 'Photons = Tokens'), ', and starts at the average US industrial price.'], to: { n: 6, bars: 1, guess: 1, zoom: 1 }, slow: 2800, cam: { l: [last.x, .03, .92], d: [.1, .16, 1], w: .62, h: .26 }, ui: () => [slide('Power price', 3, 60, .5, cents, v => v.toFixed(1) + '¢ per kWh', v => cents = v)] },
      { say: 'The rest pays for chips, buildings and people, for training the next model, and for profit. Prices fall mostly because each chip learns to make more tokens per second.', small: () => { const s = store('syllabus3shift'); return s ? `On your night shift you placed ${s.picks} tiles in ${Math.round(s.secs / 6) / 10} minutes. A resting body burns about 100 watts, so that’s roughly ${Math.round(100 * s.secs / s.picks)} joules a tile. The chip uses about 2.` : null }, to: { n: 6, bars: 1 }, cam: { l: [-.6, 3, 0], d: [-.25, .34, 1], w: 14.8, h: 8.6 }, last: true }
    ]
  };
};

/* ================= the course ================= */
const UNITS = [
  ['Guess', 'Guess the next word', 'What is a model actually doing when it answers?', 'Bet on a word, roll the dice, change the risk.', ['https://www.youtube.com/watch?v=LPZh9BOjkQs', 'Large Language Models explained briefly, by 3Blue1Brown'], guess],
  ['Meaning', 'Meaning is a place', 'How do you do math on a word?', 'Train a tiny model and watch words find their neighbors.', ['https://arxiv.org/abs/1301.3781', 'The 2013 word2vec paper'], place],
  ['Attention', 'Words look at each other', 'How does it know which “bank” you mean?', 'Swap the sentence and see where the word goes.', ['https://arxiv.org/abs/1706.03762', 'Attention Is All You Need'], attend],
  ['Training', 'Learning rolls downhill', 'Where did all that knowledge come from?', 'Drop a ball on the error landscape and set its step size.', ['https://www.youtube.com/watch?v=IHZwWFHWa-w', 'Gradient descent, by 3Blue1Brown'], learn],
  ['Night shift', 'Be the model', 'Why is it brilliant, then confidently wrong?', 'Work a shift in a language you can’t read, then find out what you said.', ['https://arxiv.org/abs/2509.04664', 'Why Language Models Hallucinate'], night],
  ['Cost', 'The bill for a million tokens', 'What are you paying for?', 'Build a million tokens and guess what the power costs.', ['https://arxiv.org/abs/2603.06630', 'Photons = Tokens'], bill]
];
const S = [], at = { s: -1, b: 0 }, seen = new Set(store('syllabus3') || []); let paused = false;

/* camera: aim at a spot, fit a box of the world into the part of the screen the panel leaves free */
const view = { l: V(), d: V(0, .8, 1).normalize(), w: 150, h: 60, top: 113, bot: 0, ox: 0, lift: 0 }; let from = null, turn = { a: 0, b: 0 };
const mapView = () => { const tall = innerWidth < 760; return tall ? { l: V(0, 0, 2), d: V(0, 1.1, 1).normalize(), w: 40, h: 30 } : { l: V(0, 0, 4), d: V(-.16, 1.02, 1).normalize(), w: 74, h: 76 } };
const want = () => { if (at.s < 0) return mapView(); const s = S[at.s], c = s.beats[at.b].cam, q = typeof c === 'function' ? c(s) : c; return { l: V(...q.l).add(s.g.position), d: V(...q.d).normalize(), w: q.w, h: q.h } };
const aim = (now, dt) => { const soft = 1 - Math.exp(-dt * 9);
  const w = want(); let k = 1, up = 0; if (from) { k = clamp((now - from.t0) / from.ms); up = Math.sin(Math.PI * k) * from.up; const e = ease(k); view.l.lerpVectors(from.l, w.l, e); view.d.lerpVectors(from.d, w.d, e).normalize(); view.w = Math.exp(mix(Math.log(from.w), Math.log(w.w), e)); view.h = Math.exp(mix(Math.log(from.h), Math.log(w.h), e)); if (k >= 1) from = null } else { view.l.copy(w.l); view.d.copy(w.d); view.w = w.w; view.h = w.h }
  const W = innerWidth, H = innerHeight, tall = W < 760, card = at.s < 0 ? (tall ? $('#title').offsetHeight + 14 : 0) : $('#panel').offsetHeight + 22; view.bot += (card - view.bot) * soft; view.ox += ((at.s < 0 && !tall ? -W * .2 : 0) - view.ox) * soft;
  const t = Math.tan(cam.fov * Math.PI / 360), free = Math.max(H - view.top - view.bot, 120) / H, dist = Math.max(view.w / (2 * t * W / H), view.h / (2 * t * free)) * (1 + up);
  const sph = new T.Spherical().setFromVector3(view.d); sph.theta += turn.a; sph.phi = clamp(sph.phi + turn.b, .15, 1.5); cam.aspect = W / H; cam.near = Math.max(dist * .04, .002); cam.far = dist * 12 + 200; cam.setViewOffset(W, H, view.ox, (view.bot - view.top) / 2, W, H); cam.position.setFromSpherical(sph).multiplyScalar(dist).add(view.l); cam.lookAt(view.l); cam.updateMatrixWorld();
  world.fog.near = Math.max(dist * 1.35, 8); world.fog.far = Math.max(dist * (at.s < 0 ? 5 : 2.6), 30); sun.target.position.copy(view.l); sun.position.copy(view.l).add(V(-7, 16, 9)); const r = at.s < 0 ? 80 : 11; if (sun.shadow.camera.right !== r) { Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, far: at.s < 0 ? 200 : 60, near: at.s < 0 ? -80 : 1 }); sun.shadow.camera.updateProjectionMatrix() } if (at.s >= 0) { sun.target.position.copy(S[at.s].g.position); sun.position.copy(S[at.s].g.position).add(V(-7, 16, 9)) }
};

const go = (s, b = 0) => {
  const far = s !== at.s; if (at.s >= 0 && far && s > at.s) { seen.add(at.s); store('syllabus3', [...seen]) }
  from = { l: view.l.clone(), d: view.d.clone(), w: view.w, h: view.h, t0: performance.now(), far, ms: calm ? 300 : far ? 1900 : 1200, up: far && !calm ? .5 : 0 }; turn = { a: 0, b: 0 }; at.s = s; at.b = b; flights.clear();
  $('#title').hidden = s >= 0; $('#panel').hidden = s < 0; history.replaceState(null, '', s < 0 ? location.pathname + location.search : '#' + (s + 1));
  $('#units').querySelectorAll('button').forEach((x, k) => { k - 1 === s ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); x.classList.toggle('seen', seen.has(k - 1)); if (k - 1 === s) x.scrollIntoView({ block: 'nearest', inline: 'center' }) });
  if (s < 0) return; const sc = S[s], q = sc.beats[b], val = x => typeof x === 'function' ? x() : x; sc.start = { ...sc.p }; sc.goal = { ...Object.fromEntries(Object.keys(sc.p).map(k => [k, 0])), ...q.to }; for (const k of q.keep || []) sc.goal[k] = sc.p[k]; if (far) { sc.start = Object.fromEntries(Object.keys(sc.p).map(k => [k, 0])); if (b) sc.start = { ...sc.start, ...sc.beats[b - 1].to } } sc.t0 = performance.now() + (far ? 700 : 0); sc.ms = calm ? 250 : q.slow || 1200; q.in?.();
  const small = val(q.small); $('#say').replaceChildren(val(q.say), ...(small ? [el('small', {}, ...[small].flat())] : []), ...(b === sc.beats.length - 1 && s !== 4 ? [el('small', {}, 'Go deeper: ', link(...UNITS[s][4]))] : [])); $('#tools').replaceChildren(...(q.ui ? q.ui(sc) : [])); q.after?.();
  $('#dots').replaceChildren(...sc.beats.map((_, k) => el('i', { className: k === b ? 'on' : '' }))); const end = b === sc.beats.length - 1; $('#next').textContent = !end ? 'Next' : s === 5 ? 'Finish' : `Scene ${s + 2}`; $('#next').hidden = !!q.hold; $('#back').textContent = b ? 'Back' : s ? `Scene ${s}` : 'Map';
};
const next = () => { if (at.s < 0) return go(0); const s = S[at.s]; if (s.beats[at.b].hold) return; at.b < s.beats.length - 1 ? go(at.s, at.b + 1) : at.s < 5 ? go(at.s + 1) : finish() };
const back = () => at.s < 0 ? 0 : at.b ? go(at.s, at.b - 1) : at.s ? go(at.s - 1, S[at.s - 1].beats.length - 1) : go(-1);
const finish = () => { seen.add(5); store('syllabus3', [...seen]); go(-1); $('#title').replaceChildren(el('h1', {}, 'So, is it safe to eat?'), el('p', {}, 'The model will give you an answer. It will come one word at a time, from patterns in things people wrote. It has never seen your mushroom, and it sounds the same when it’s wrong.'), el('p', {}, 'Ask someone who can hold it in their hand.'), el('p', { className: 'small' }, 'To make this stick, explain one scene to a friend today.'), el('div', { className: 'acts' }, press('Go again', () => location.reload(), 'go'), el('button', { type: 'button', onclick: sheet }, 'What to read next'))) };
const sheet = () => { const s = $('#sheet'), close = () => { s.hidden = true; $('#units button').focus() }; s.replaceChildren(el('div', {}, press('Close', close), el('h2', {}, 'Syllabus 3.0'), el('p', {}, 'One question, followed through a language model in six scenes. No math needed. Each scene ends with one thing to read or watch if you want more.'), el('ol', {}, UNITS.map(([, t, q, d, [h, n]], k) => el('li', {}, el('h3', {}, `${k + 1}. ${t}`), el('p', {}, q), el('p', { className: 'small' }, `You’ll do: ${d}`), el('p', { className: 'small' }, 'Go deeper: ', link(h, n)), el('button', { type: 'button', onclick: () => { s.hidden = true; go(k) } }, seen.has(k) ? 'Open again' : 'Open')))), el('p', { className: 'small' }, 'Microsyllabi, inspired by USV’s ', link('https://www.usv.com/writing/2018/11/looking-for-syllabus-2-0/', 'Looking For Syllabus 2.0'), ' by Dani Grant (2018).'))); s.hidden = false; s.scrollTop = 0; s.querySelector('button').focus(); s.onkeydown = e => { if (e.key === 'Escape') close() } };

/* pointer: drag to look around, tap to touch */
const cv = $('#world'), ray = new T.Raycaster(), ptr = new T.Vector2(); let held = null;
const under = e => { ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ptr, cam); const s = S[at.s] || { hits: S.map((q, k) => [q.g, () => go(k)]) }; let best = null; for (const [o, f] of s.hits || []) { if (!o.visible) continue; const h = ray.intersectObject(o, true)[0]; if (h && (!best || h.distance < best.d)) best = { d: h.distance, f } } if (!best && s.land) { const h = ray.intersectObject(s.land)[0]; if (h) best = { f: () => s.ground(s.g.worldToLocal(h.point.clone())) } } return best };
cv.onpointerdown = e => { held = { x: e.clientX, y: e.clientY, a: turn.a, b: turn.b, far: 0 }; cv.setPointerCapture(e.pointerId) };
cv.onpointermove = e => { if (!held) { cv.classList.toggle('hot', e.pointerType === 'mouse' && !!under(e)); return } const dx = e.clientX - held.x, dy = e.clientY - held.y; held.far = Math.max(held.far, Math.hypot(dx, dy)); if (held.far > 6) turn = { a: clamp(held.a - dx * .006, -1.5, 1.5), b: clamp(held.b - dy * .005, -.9, .7) } };
cv.onpointerup = e => { if (held && held.far <= 6) under(e)?.f(); held = null }; cv.onpointercancel = () => held = null;
addEventListener('keydown', e => { if (!$('#sheet').hidden || $('#frame') || /INPUT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') back() });
addEventListener('pointerdown', () => { if (!ac) try { ac = new AudioContext() } catch { } }, { once: true });

let prev = performance.now();
const frame = () => {
  const now = performance.now(), dt = Math.min((now - prev) / 1000, .12); prev = now; document.hidden ? setTimeout(frame, 60) : requestAnimationFrame(frame); if (paused) return;
  for (const m of [...flights]) { const t = Math.min(1, (now - m.t0) / m.ms); m.f(t); if (t >= 1) { flights.delete(m); m.done() } }
  S.forEach((s, k) => { if (at.s >= 0 && k !== at.s && !from?.far) { s.g.visible = false; return } s.g.visible = true; if (k === at.s && s.goal) { const t = clamp((now - s.t0) / s.ms); if (t < 1 || !s.done) { for (const q in s.p) if (!(S[k].beats[at.b].keep || []).includes(q)) s.p[q] = mix(s.start[q], s.goal[q], ease(t)) } } else if (at.s < 0) Object.assign(s.p, s.beats.at(-1).to, s.show || {}); s.draw(s.p, dt, now) });
  aim(now, dt); S.road.visible = at.s < 0 || !!from?.far; gl.render(world, cam);
  const kept = [];
  for (const t of tags) { const on = t.scene === at.s && t.on || t.scene === 'map' && at.s < 0 && innerWidth >= 760 && $('#sheet').hidden; if (on) { P3.copy(t.p); if (t.scene !== 'map') P3.add(S[t.scene].g.position); P3.project(cam); let x = (P3.x + 1) / 2 * innerWidth, y = (1 - P3.y) / 2 * innerHeight; if (t.e.className === 'plain') { t.w ||= t.e.offsetWidth; const w = t.w, hit = (yy) => kept.find(k => Math.abs(k.x - x) < (k.w + w) / 2 + 2 && Math.abs(k.y - yy) < 17); let up = y, n = 0, k; while ((k = hit(up)) && n++ < 6) up = k.y - 17.5; t.dy = t.dy == null ? up - y : t.dy + (up - y - t.dy) * .15; kept.push({ x, y: up, w }); y += t.dy } t.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; t.e.style.opacity = t.fade } t.e.style.visibility = on ? 'visible' : 'hidden' }
};
const size = () => { gl.setSize(innerWidth, innerHeight, false) }; addEventListener('resize', size); size();

(async () => {
  try { await document.fonts.load('600 40px Hanken') } catch { }
  UNITS.forEach((u, k) => { S.push(u[5](k)); const b = el('button', { className: 'place', type: 'button', onclick: () => go(k) }, `${k + 1}. ${u[1]}`); $('#tags').append(b); tags.push({ e: b, scene: 'map', p: SPOT(k).add(V(0, -.4, 6.6)), on: true, fade: 1 }) });
  const curve = new T.CatmullRomCurve3(UNITS.map((_, k) => SPOT(k).setY(-.5))), road = new T.Mesh(new T.TubeGeometry(curve, 160, .22, 8), amberM); road.receiveShadow = true; world.add(road); S.road = road;
  $('#units').append(press('Map', () => go(-1)), ...UNITS.map((u, k) => press('', () => go(k)))); $('#units').querySelectorAll('button').forEach((b, k) => k && b.append(`${k} `, el('span', {}, UNITS[k - 1][0])));
  $('#start').onclick = () => go(0); $('#open').onclick = sheet; $('#next').onclick = next; $('#back').onclick = back;
  const h = +location.hash.slice(1); if (h >= 1 && h <= 6) { go(h - 1); from = null } else { go(-1); from = null } addEventListener('hashchange', () => { const n = +location.hash.slice(1); if (n >= 1 && n <= 6 && n - 1 !== at.s) go(n - 1) });
  frame();
})();
