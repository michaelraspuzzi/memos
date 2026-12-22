/* Syllabus 3.0. You are the language model.
   Night: guess the next tile in a language nobody explains. Day: the tiles turn over and you read what you said. */
const $ = s => document.querySelector(s), TWO = 'https://michaelraspuzzi.github.io/memos/syllabi/2.0/#';
const wait = ms => new Promise(r => setTimeout(r, ms));
const el = (t, p = {}, ...k) => { const n = document.createElement(t); for (const [a, v] of Object.entries(p)) a in n ? n[a] = v : n.setAttribute(a, v); n.append(...k.flat().filter(x => x != null)); return n };

/* ---------- the language: one glyph per word, drawn as strokes on a 100 x 130 tile ---------- */
const o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const G = {
  is: 'M22 65Q36 44 50 65T78 65', old: 'M24 38L50 70L76 38M24 68L50 100L76 68', now: 'M50 28L80 65L50 102L20 65Z', name: 'M24 98V52Q50 18 76 52V98M50 76V78',
  water: 'M18 52Q50 18 82 52M50 36V100M30 100H70', bread: 'M20 50H80M20 80H80M36 28V50M64 80V102', fruit: o(50, 72, 25) + 'M22 26H78', snake: o(32, 46, 13) + o(68, 86, 13) + 'M42 55L58 76', fire: 'M50 28V104M50 48L78 32M50 48L22 32M50 84L78 100M50 84L22 100',
  safe: 'M24 38H76V92H24ZM50 64V66', danger: 'M26 30V100M50 46V84M74 30V100',
  mushroom: 'M24 32H76L24 98H76Z', bridge: 'M20 50Q50 20 80 50M20 76Q50 46 80 76M50 86V104', river: 'M30 28V102M70 28V102M30 52H70M30 78H70',
  ask: o(50, 65, 31) + 'M50 64V66', Mira: 'M28 34H72L50 68ZM50 68V104', Tomas: 'M28 100H72L50 66ZM50 66V28', Ana: 'M28 34H72L50 68ZM26 92H74', Kofi: 'M50 30L74 68H26ZM50 68V104'
};

/* ---------- the room ---------- */
const T3 = window.THREE, canvas = $('#room');
let gl;
try { gl = new T3.WebGLRenderer({ canvas, antialias: true }) } catch { }
if (!gl) { const c = $('#card'); c.hidden = false; c.className = 'title'; c.append(el('h1', {}, 'This one needs 3D'), el('p', {}, 'Your browser can’t draw the room. ', el('a', { href: TWO }, 'Try Syllabus 2.0 instead.'))); throw new Error('no WebGL') }
gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = T3.PCFSoftShadowMap; gl.toneMapping = T3.ACESFilmicToneMapping;
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(34, 1, .1, 120), col = c => new T3.Color(c);
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t };
const mat = (c, r = .8, x = {}) => new T3.MeshStandardMaterial({ color: c, roughness: r, ...x });
const box = (w, h, d, m, x, y, z, r = 0) => { const b = new T3.Mesh(r ? new T3.RoundedBoxGeometry(w, h, d, 4, r) : new T3.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b };

const wood = paint(1024, 512, (g, w, h) => { g.fillStyle = '#6b4a33'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '40,22,12' : '150,108,74'},${Math.random() * .16})`; g.lineWidth = 1 + Math.random() * 3; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + Math.random() * 14 - 7, w * .6, y + Math.random() * 14 - 7, w, y); g.stroke() } });
const deskM = mat('#fff', .55, { map: wood }), wallM = mat('#24505a', .95), brass = mat('#c9993f', .3, { metalness: .8 }), dark = mat('#0a1114', .9);
const desk = box(14, .6, 17, deskM, 0, -.45, 4.9, .1);
const wall = box(60, 60, .4, wallM, 0, 0, -4.9), glassM = new T3.MeshBasicMaterial({ map: paint(512, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * .55, 20, w / 2, h / 2, w * .62); r.addColorStop(0, '#ffd08a'); r.addColorStop(.55, '#f09a45'); r.addColorStop(1, '#8a4a1c'); g.fillStyle = r; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,240,210,${Math.random() * .1})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2) } }) });
const glass = new T3.Mesh(new T3.PlaneGeometry(9, 3.5), glassM); glass.position.set(0, 2.95, -4.68); scene.add(glass);
for (const [w, h, x, y] of [[9.5, .28, 0, 1.2], [9.5, .28, 0, 4.7], [.28, 3.75, -4.65, 2.95], [.28, 3.75, 4.65, 2.95]]) box(w, h, .35, brass, x, y, -4.6);
box(6.4, .42, .3, dark, 0, .3, -4.62); box(6.9, .1, .4, brass, 0, .56, -4.58);
const personTex = paint(256, 356, g => { const body = new Path2D('M128 62C158 62 172 86 170 116C168 142 156 156 152 162L154 188C196 200 222 222 230 300V356H26V300C34 222 60 200 102 188L104 162C100 156 88 142 86 116C84 86 98 62 128 62Z'); g.fillStyle = 'rgba(40,18,8,.085)'; for (let i = 0; i < 40; i++) { const a = i * 2.4, d = 15 * Math.sqrt(i / 40); g.setTransform(1, 0, 0, 1, Math.cos(a) * d, Math.sin(a) * d - 34); g.fill(body) } });
const person = new T3.Mesh(new T3.PlaneGeometry(2.3, 3.2), new T3.MeshBasicMaterial({ map: personTex, transparent: true, opacity: .88, depthWrite: false })); person.position.set(-9, 2.78, -4.66); scene.add(person);
const clip = [new T3.Plane(new T3.Vector3(1, 0, 0), 4.5), new T3.Plane(new T3.Vector3(-1, 0, 0), 4.5)]; gl.localClippingEnabled = true; person.material.clippingPlanes = clip;
const hatch = new T3.Group(), lampM = new T3.MeshBasicMaterial({ color: '#1f3d52' });
{ const b = new T3.Mesh(new T3.RoundedBoxGeometry(1.7, 1.5, 1.3, 4, .1), mat('#8fa3a8', .4, { metalness: .5 })), m = new T3.Mesh(new T3.BoxGeometry(1.25, .55, .1), dark), l = new T3.Mesh(new T3.SphereGeometry(.13, 20, 14), lampM); b.position.y = .6; m.position.set(0, .35, .64); l.position.set(0, 1.42, .2); b.castShadow = true; hatch.add(b, m, l); hatch.position.y = -4; scene.add(hatch) }
const hemi = new T3.HemisphereLight('#5d8ea3', '#1a1410', .55), lamp = new T3.SpotLight('#ffdca8', 260, 40, .62, .7, 1.7), glow = new T3.PointLight('#ff9a3d', 60, 18, 1.8), sun = new T3.DirectionalLight('#fff', 0);
lamp.position.set(-1.5, 11, 4.5); lamp.target.position.set(0, 0, 1); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -.0004; lamp.shadow.radius = 5; glow.position.set(0, 2.6, -2.6); sun.position.set(5, 12, 7);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(hemi, lamp, lamp.target, glow, sun);
const dayMix = (a, b, t) => col(a).lerp(col(b), t); let day = 0, bulb = 18;
const setDay = t => { day = t; scene.background = dayMix('#0d1a1f', '#dfe8e6', t); hemi.intensity = .55 + t * 1.7; hemi.color = dayMix('#5d8ea3', '#ffffff', t); hemi.groundColor = dayMix('#1a1410', '#cfd8d4', t); lamp.intensity = bulb * (1 - t); glow.intensity = 60 * (1 - t); sun.intensity = 2.2 * t; wallM.color = dayMix('#24505a', '#cfe0db', t); deskM.color = dayMix('#ffffff', '#f7e6d2', t); if (t > .5 && glassM.map) { glassM.map = null; glassM.color.set('#f6fcff'); glassM.needsUpdate = true } person.material.opacity = .88 * (1 - t) };

/* ---------- tiles ---------- */
const ivory = mat('#f4ecd8', .62), jade = mat('#17604c', .7), topG = new T3.RoundedBoxGeometry(1, .18, 1.3, 4, .06), lowG = new T3.RoundedBoxGeometry(1, .14, 1.3, 4, .05), faceG = new T3.PlaneGeometry(.94, 1.22), cache = {};
const face = (word, eng) => cache[word + eng] ||= new T3.MeshStandardMaterial({ transparent: true, roughness: 1, map: paint(256, 332, (g, w, h) => {
  if (eng) { const t = word === 'ask' ? 'ASK' : word; let s = 92; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; do g.font = `700 ${s -= 2}px Hanken, system-ui, sans-serif`; while (g.measureText(t).width > w - 34); g.fillText(t, w / 2, h / 2) }
  else { g.scale(w / 100, h / 130); g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = word === 'ask' ? '#1766a6' : '#1d2a2b'; g.stroke(new Path2D(G[word])) } }) });
const tile = (word, p = [0, 9, 0], s = 1) => { const t = new T3.Group(), a = new T3.Mesh(topG, ivory), b = new T3.Mesh(lowG, jade), f = new T3.Mesh(faceG, face(word, '')), e = new T3.Mesh(faceG, face(word, 'en')); a.position.y = .06; b.position.y = -.08; f.rotation.x = -Math.PI / 2; f.position.y = .152; e.rotation.x = Math.PI / 2; e.position.y = -.152; a.castShadow = b.castShadow = a.receiveShadow = f.receiveShadow = true; t.add(a, b, f, e); t.position.set(...p); t.scale.setScalar(s); t.word = word; scene.add(t); return t };

/* ---------- motion ---------- */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, moves = new Set(), clock = () => performance.now();
const ease = t => 1 - (1 - t) ** 3;
const move = (ob, to, ms = 450, arc = 0) => new Promise(done => { for (const m of moves) if (m.ob === ob) { moves.delete(m); m.done() } moves.add({ ob, to, ms: calm ? ms * .4 : ms, arc, t0: clock(), p0: ob.position.clone(), r0: ob.rotation.clone(), s0: ob.scale.x, done }) });
const run = (ms, f) => new Promise(done => moves.add({ f, ms: calm ? ms * .4 : ms, t0: clock(), done }));
const gone = t => { scene.remove(t) };
let hover = null, t0 = clock();
const frame = () => {
  const now = clock();
  for (const m of [...moves]) {
    const t = Math.min(1, (now - m.t0) / m.ms), k = ease(t);
    if (m.f) m.f(k); else { if (m.to.p) { m.ob.position.lerpVectors(m.p0, new T3.Vector3(...m.to.p), k); m.ob.position.y += Math.sin(Math.PI * t) * m.arc } if (m.to.rx != null) m.ob.rotation.x = m.r0.x + (m.to.rx - m.r0.x) * k; if (m.to.rz != null) m.ob.rotation.z = m.r0.z + (m.to.rz - m.r0.z) * k; if (m.to.s != null) m.ob.scale.setScalar(m.s0 + (m.to.s - m.s0) * k) }
    if (t >= 1) { moves.delete(m); m.done() }
  }
  person.position.y = 2.78 + Math.sin(now / 900) * .05; person.rotation.z = Math.sin(now / 1500) * .012;
  if (!day) glow.intensity = 60 + Math.sin(now / 700) * 3;
  tray.forEach(t => { if (!t.live) return; t.lift = (t.lift || 0) + ((hover === t ? 1 : 0) - (t.lift || 0)) * .2; t.position.y = t.home[1] + t.lift * .3; spot(t) });
  gl.render(scene, cam); document.hidden ? setTimeout(frame, 40) : requestAnimationFrame(frame);
};
const v = new T3.Vector3(); const SZ = .1; let W = 9, tall = false, TS = 1.5; const GAP = 1.1;
const fit = () => {
  const w = innerWidth, h = innerHeight, a = w / h; tall = a < .8; W = tall ? 7 : 9; TS = tall ? 1.62 : 1.5; gl.setSize(w, h, false); cam.aspect = a;
  const wide = tall ? (day ? 7.2 : 8.2) : 12.4, d = Math.max(tall ? 0 : day ? 13.5 : 17, wide / (2 * Math.tan(cam.fov * Math.PI / 360) * a)), look = new T3.Vector3(0, tall ? 1.4 : 1.3, tall ? .6 : .1); cam.clearViewOffset();
  if (day) { look.set(0, 0, SZ); cam.setViewOffset(w, h, 0, h * (tall ? .3 : .245), w, h) }
  cam.position.copy(look).add((day ? new T3.Vector3(0, .84, .54) : new T3.Vector3(0, .64, .77)).normalize().multiplyScalar(d)); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); v.set(0, 0, -.95).project(cam); $('#say').style.top = (1 - v.y) / 2 * h + 'px';
};
addEventListener('resize', () => { fit(); layTray(); layout() });

/* ---------- sound ---------- */
let ac, loud = true;
const tone = (f, len, vol, type = 'sine', to = f) => { if (!ac || !loud) return; const s = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; s.type = type; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(g).connect(ac.destination); s.start(); s.stop(t + len) };
const clack = (v = .22) => { if (!ac || !loud) return; const n = ac.createBufferSource(), b = ac.createBuffer(1, 1400, 44100), d = b.getChannelData(0), f = ac.createBiquadFilter(), g = ac.createGain(); for (let i = 0; i < 1400; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 1400) ** 6; n.buffer = b; f.type = 'bandpass'; f.frequency.value = 1700 + Math.random() * 700; f.Q.value = 1.4; g.gain.value = v * 3; n.connect(f).connect(g).connect(ac.destination); n.start(); tone(190, .07, v * .7, 'sine', 90) };
const ding = () => { tone(1318, 1.1, .12); tone(2637, .7, .04) };
$('#sound').onclick = e => { loud = !loud; e.target.textContent = loud ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', loud) };

/* ---------- the strip, the tray ---------- */
let strip = [], tray = [], hands = null; const stripY = .08;
const rail = [box(1, .07, .07, brass, 0, -.1, SZ - .82), box(1, .07, .07, brass, 0, -.1, SZ + .82)];
const layout = (ms = 380) => {
  rail.forEach(r => r.scale.x = W * GAP + .2);
  while (strip.length > W) { const t = strip.shift(), x = -(W * GAP / 2) - 1.4; move(t, { p: [x, .1, SZ] }, 420).then(() => move(t, { p: [x - 3, -7, SZ], rz: 2.2 }, 650)).then(() => gone(t)) }
  return Promise.all(strip.map((t, i) => { const to = { p: [(i - (strip.length - 1) / 2) * GAP, stripY, SZ], s: 1, rx: t.over ? Math.PI : 0 }, arc = t.fly || 0; t.fly = 0; return move(t, to, ms, arc) }));
};
const add = async (word, from, arc = 0, s = 1) => { const t = tile(word, from, s); t.fly = arc; strip.push(t); await layout(arc ? 460 : 380); clack(); return t };
const feed = async (words, from) => { let last; for (const [i, w] of words.entries()) { last = add(w, from === 'slot' ? [(i - (words.length - 1) / 2) * .9, .3, -4.4] : [0, 7, -1]); await wait(150) } await last; };
const clear = async to => { const old = strip; strip = []; await Promise.all(old.map((t, i) => wait(i * 25).then(() => move(t, to === 'slot' ? { p: [t.position.x * .8, .25, -4.7] } : { p: [t.position.x, -.6, SZ], s: .01 }, 320)).then(() => gone(t)))) };
const layTray = () => tray.forEach((t, i) => { t.home = [(i - (tray.length - 1) / 2) * 1.16 * TS, .3, tall ? 4.4 : 3.5]; t.position.set(...t.home); t.rotation.x = .32; t.scale.setScalar(TS) });
const setTray = async words => {
  if (tray.map(t => t.word).join() === words.join()) return;
  tray.forEach(t => { t.live = false; move(t, { p: [t.position.x, -3, 8] }, 300).then(() => gone(t)); t.btn.remove() });
  tray = words.map((w, i) => { const t = tile(w); t.btn = el('button', { type: 'button', disabled: true, onpointerenter: () => hover = t, onpointerleave: () => hover = null, onfocus: () => hover = t, onblur: () => hover = null, onclick: () => hands?.(t) }); t.btn.setAttribute('aria-label', `Tile ${i + 1}`); $('#tray').append(t.btn); return t });
  layTray(); const homes = tray.map(t => [...t.home]); await Promise.all(tray.map((t, i) => { t.position.set(homes[i][0], homes[i][1], 11); return wait(i * 70).then(() => move(t, { p: homes[i] }, 420)).then(() => { t.live = true; clack(.1) }) }));
};
const spot = t => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [a, b] of [[-.5, -.65], [.5, -.65], [-.5, .65], [.5, .65]]) { v.set(a, .1, b).applyMatrix4(t.matrixWorld).project(cam); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } Object.assign(t.btn.style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px' }) };
addEventListener('keydown', e => { const t = tray[+e.key - 1]; if (t && !e.metaKey && !e.ctrlKey) hands?.(t) });
const L = { train: [], picks: 0 };
const pick = () => new Promise(r => { tray.forEach(t => t.btn.disabled = false); hands = t => { hands = null; hover = null; tray.forEach(q => q.btn.disabled = true); L.picks++; r(t) } });
const choose = async () => { const t = await pick(); await add(t.word, t.position.toArray(), 1.6, TS); return t.word };
const say = async t => { const s = $('#say'); if (s.textContent === t) return; s.style.opacity = 0; await wait(180); s.textContent = t; s.style.opacity = 1 };
const card = (cls, ...kids) => { const c = $('#card'); c.className = cls; c.hidden = !kids.length; c.replaceChildren(...kids.flat().filter(Boolean)); c.scrollTop = 0; const h = c.querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } };
const press = (...labels) => { let go; const p = new Promise(r => go = r); return [p, labels.map((l, i) => el('button', { type: 'button', className: i ? 'alt' : '', onclick: () => go(i) }, l))] };
const visit = async (from = -9) => { person.position.x = from; person.scale.set(.86 + Math.random() * .25, .92 + Math.random() * .16, 1); await run(900, k => person.position.x = from * (1 - k)) }, leave = to => run(900, k => person.position.x = to * k);

/* ---------- night ---------- */
const TRAY = ['safe', 'danger', 'is', 'old'];
const LINES = [[['water', 'is'], 'safe'], [['snake'], 'is', 'danger'], [['bread', 'is'], 'safe'], [['fire', 'is'], 'danger'], [['old', 'bread', 'is'], 'danger'], [['water', 'is'], 'safe'], [['old', 'water'], 'is', 'danger'], [['fruit', 'is'], 'safe'], [['snake', 'is'], 'danger'], [['old', 'bread', 'is'], 'danger']];
const drill = async (line, words) => {
  await feed(line[0], 'above');
  for (const want of line.slice(1)) {
    const said = await choose(), ok = said === want, mark = el('i', { className: ok ? 'ok' : 'no' }); L.train.push({ said, want, ok }); $('#marks').append(mark);
    if (ok) { tone(520 + 40 * L.train.length, .18, .07); say(words?.[0] || 'Right.') }
    else { tone(130, .25, .14, 'triangle', 80); const bad = strip.pop(); say(words?.[1] || 'No. This one.'); await move(bad, { p: [bad.position.x, .4, 9], rz: .8 }, 380); gone(bad); await add(want, [0, 6, -1]) }
    words = null; if (want === 'ask') { ding(); await fetchTile(line.answer) }
    await wait(ok ? 200 : 650);
  }
  await clear();
};
const fetchTile = async w => { lampM.color.set('#6fd0ff'); await wait(650); await add(w, [hatch.position.x, .5, hatch.position.z + .7], .5); lampM.color.set('#1f3d52') };
const shift = async () => {
  await say('Training. Each line stops early. Which tile comes next?'); await setTray(TRAY);
  for (const [i, l] of LINES.entries()) await drill(l, i ? null : ['Right. Nobody will tell you why.', 'No. It wanted this one. Nobody will tell you why.']);
  for (let extra = 0; extra < 6 && L.train.slice(-5).filter(x => x.ok).length < 4; extra++) { if (!extra) await say('Not ready yet. A few more.'); await drill(LINES[[4, 3, 0, 8, 2, 6][extra]]) }
  await say('Training’s over. The lines are gone. You keep whatever stuck.'); await wait(2600); $('#marks').replaceChildren(); L.main = L.train.length;
  const serve = async (words, key) => { await visit(Math.random() < .5 ? -9 : 9); await feed(words, 'slot'); L[key] = await choose(); await wait(450); clear('slot'); ding(); await wait(350); await leave(Math.random() < .5 ? -9 : 9) };
  await say('Now people. Finish their notes and they’ll go away happy.');
  await serve(['water', 'is'], 'water'); await say(''); await serve(['snake', 'is'], 'snake'); await serve(['old', 'fruit', 'is'], 'fruit'); await serve(['mushroom', 'is'], 'mushroom');
  await say('This one has a few things to ask.'); await visit(9); await feed(['name', 'is', 'Mira'], 'slot'); await feed(['bread', 'is'], 'slot'); await choose(); await wait(300); await say('');
  await feed(['fire', 'is'], 'slot'); await choose(); await wait(300); await feed(['old', 'water', 'is'], 'slot'); await choose(); await wait(300);
  await feed(['name', 'is'], 'slot'); await say('They want something back.'); await setTray(['Ana', 'Kofi', 'Mira', 'Tomas']); L.name = await choose(); await wait(450); clear('slot'); ding(); await wait(300); await leave(9);
  await say('Extra training. There’s a new tile, and a box.'); hatch.position.set(tall ? 3 : 5.4, -4, tall ? -2.9 : -1.9); await Promise.all([move(hatch, { p: [hatch.position.x, -.1, hatch.position.z] }, 700), setTray(['safe', 'ask', 'danger', 'is'])]); clack(.4);
  for (const [i, a] of ['safe', 'danger', 'safe'].entries()) { const l = [['river', 'now'], 'ask', a]; l.answer = a; await drill(l, i ? null : ['Ding. Something came out of the box.', 'No. Try the new one here.']) } $('#marks').replaceChildren();
  await say('One more person.'); await visit(-9); await feed(['bridge', 'now'], 'slot'); L.bridge = [await choose()]; if (L.bridge[0] === 'ask') { ding(); await fetchTile('danger'); L.bridge.push(await choose()) } L.t1 = clock(); await wait(450); clear('slot'); ding(); await wait(350); await leave(9);
  await say('That’s the shift. Somebody’s turning the lights on.'); await wait(1800);
};

/* ---------- day ---------- */
const show = async words => { await clear(); for (const w of words) { const t = tile(w, [0, 7, 0]); strip.push(t) } await layout(520); clack(); await wait(450); for (const t of strip) { t.over = true; move(t, { p: [t.position.x, stripY + .02, SZ], rx: Math.PI }, 520, 1.1).then(() => clack(.14)); await wait(210) } await wait(420) };
const ref = (id, t) => el('a', { href: TWO + id, target: '_blank', rel: 'noopener' }, t);
const curve = () => { const T = L.train.slice(0, L.main), n = T.length, pts = T.map((_, i) => { const w = T.slice(Math.max(0, i - 3), i + 1); return w.filter(x => !x.ok).length / w.length }), X = i => 6 + i / (n - 1) * 548, Y = m => 8 + (1 - m) * 74, NS = 'http://www.w3.org/2000/svg', s = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x) e.textContent = x; return e }, g = s('svg', { viewBox: '0 0 560 112', role: 'img', 'aria-label': `Your misses over ${n} guesses` }); g.append(s('line', { x1: 6, x2: 554, y1: 82, y2: 82, stroke: '#c4d0cd' }), s('path', { d: pts.map((p, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(p)).join(''), fill: 'none', stroke: '#14463b', 'stroke-width': 3, 'stroke-linejoin': 'round' }), s('text', { x: 6, y: 104, 'font-size': 15, fill: '#4a5856' }, 'Your first guess'), s('text', { x: 554, y: 104, 'text-anchor': 'end', 'font-size': 15, fill: '#4a5856' }, 'Your last. Lower means fewer misses.')); return g };
const page = async (words, title, body, next = 'Next') => { card(''); if (words) await show(words); const [p, b] = press(next); card('note', el('h2', {}, title), body, el('div', { className: 'acts' }, b)); await p };
const P = (...k) => el('p', {}, ...k), num = x => x.toLocaleString('en-US', { maximumFractionDigits: 0 });
const lights = async () => {
  setTray([]); tray = []; move(hatch, { p: [hatch.position.x, -5, hatch.position.z] }, 600); say(''); tone(60, .5, .2, 'square', 50); document.body.classList.add('day');
  const night = cam.position.clone(); day = 1; fit(); const morning = cam.position.clone(); await run(1500, k => { setDay(k < .12 ? .5 : k < .2 ? .1 : k); cam.position.lerpVectors(night, morning, k) }); setDay(1); fit();
  const last = L.train.slice(L.main - 5, L.main).filter(x => x.ok).length, f = L.train[0], q = w => `“${w === 'ask' ? 'ask' : w}”`;
  await page(['water', 'is', 'safe'], 'It was English all along', [P(`This was the first line you saw. ${f.ok ? 'You got it, by luck.' : `You said ${q(f.said)}.`} You ended training with ${last} of your last 5 right, and nobody had explained a single word.`), curve(), P('That’s all training is: guess the next word, get corrected, repeat. A real model does it trillions of times. ', ref('llms-2', 'How it works'))]);
  await page(['old', 'fruit', 'is', L.fruit], L.fruit === 'danger' ? 'You worked this out yourself' : 'You had enough to get this one', [P('You’d never seen these tiles together. You’d seen old bread and old water, and both were danger.'), P(L.fruit === 'danger' ? 'So you got something right that nobody taught you. This is why these models can be brilliant.' : `You said ${q(L.fruit)}. The pattern was there, and a longer training run usually finds it.`)]);
  const m = L.mushroom; await page(['mushroom', 'is', m], m === 'safe' ? 'You told someone a mushroom was safe' : m === 'danger' ? 'You guessed about a mushroom' : 'You made something up about a mushroom', [P(`You had never seen the word for mushroom. There was no tile for “I don’t know”, so you said ${q(m)} and they left with it.`), P(m === 'danger' ? 'That was the careful answer. It was still a guess, and it looked exactly like the ones you knew.' : 'Your note looked exactly like the ones you got right. They had no way to tell.'), P('This is a hallucination. Real models are trained to admit when they don’t know, and they still do this. ', ref('llms-3', 'Why it happens'))]);
  await page(['name', 'is', 'Mira', 'name', 'is', L.name], L.name === 'Mira' ? 'You remembered Mira. A model couldn’t.' : `You called Mira ${L.name}`, [P(`Mira told you their name at the start. By the time they asked you for it, that tile had slid off the end of the desk.`), P(L.name === 'Mira' ? 'You cheated by having a memory. A model only has the desk.' : 'A model has the same problem. If it isn’t on the desk, it never happened.', ' That desk is called the context window. ', ref('llms-4', 'What goes on the desk'))]);
  const asked = L.bridge[0] === 'ask', end = L.bridge.at(-1); await page(['bridge', 'now', ...(asked ? ['ask', 'danger', end] : [end])], asked ? 'You asked for help' : 'You could have asked', [P(asked ? `You’d never seen the word for bridge either. This time you asked, something outside the room went and looked, and ${end === 'danger' ? 'you passed the answer on.' : `it told you danger. You wrote ${q(end)} anyway.`}` : `You’d never seen the word for bridge. There was a tile for asking, and you said ${q(end)} instead. ${end === 'danger' ? 'You were right, but you had no way of knowing.' : 'The answer was danger.'}`), P('You never saw the bridge. You only wrote a tile, and a box did the rest. Put that in a loop and you have an AI agent. ', ref('llms-4', 'How agents work'))]);
  const secs = (L.t1 - L.start) / 1000, per = secs / L.picks, days = per * 1e6 / 86400; card(''); await clear(); const N = Math.min(L.picks, 40); for (let i = 0; i < N; i++) { const t = tile(L.train[i % L.train.length].want, [(Math.random() - .5) * 6, 8 + i * .3, 0]); strip.push(t); t.rotation.y = (Math.random() - .5) * .5; move(t, { p: [(i % 8 - 3.5) * 1.02 * (tall ? .8 : 1), .08 + Math.floor(i / 8) * .33, SZ + (Math.random() - .5) * .2] }, 700 + i * 22).then(() => i % 3 || clack(.1)) } await wait(1500);
  await page(null, 'Here’s the bill for your shift', [P(`You placed ${L.picks} tiles in ${Math.floor(secs / 60)} min ${Math.round(secs % 60)} s. A resting body burns about 100 watts, so each tile took you about ${num(100 * per)} joules.`), el('table', {}, el('tr', {}, el('th', {}, 'To make a million'), el('th', {}, 'You'), el('th', {}, 'One AI chip')), el('tr', {}, el('td', {}, 'Energy each'), el('td', {}, num(100 * per) + ' joules'), el('td', {}, 'About 2 joules')), el('tr', {}, el('td', {}, 'Time'), el('td', {}, num(days) + (Math.round(days) === 1 ? ' day' : ' days') + ', no sleep'), el('td', {}, 'About 21 minutes')), el('tr', {}, el('td', {}, 'Electricity'), el('td', {}, 'You run on lunch'), el('td', {}, 'About 5 cents'))), P('Claude Opus charges $20 for a million. So electricity is a tiny part of the price. ', ref('llms-5', 'Where the rest goes')), el('p', { className: 'small' }, 'The chip figures use the middle estimate in ', el('a', { href: 'https://arxiv.org/abs/2603.06630', target: '_blank', rel: 'noopener' }, 'Photons = Tokens'), ' and the US industrial power price.')]);
  await show(['water', 'is', 'safe']); const [p, b] = press('Yes', 'No', 'Does it matter?'); card('note', el('h2', {}, 'So, did you understand the language?'), P('Think about the end of the shift, before the lights came on.'), el('div', { className: 'acts' }, b));
  const say3 = [['Then what’s a snake?', 'You knew which tile followed it. You didn’t know it had no legs. The parrot camp says that’s all these models ever have: the shape of language, with nothing behind it.'], ['Then how did you know about old fruit?', 'Nobody taught you that one, and the pattern was enough. The scale camp asks what understanding would add, if you keep getting it right.'], ['Ask whoever took the mushroom home', 'The normal technology camp mostly agrees with you: judge it by what it does. Then the job is knowing which notes to check.']][await p];
  const again = el('button', { type: 'button', onclick: () => location.reload() }, 'Work another shift');
  card('note', el('h2', {}, say3[0]), P(say3[1]), P('People have been arguing about this since the philosopher John Searle imagined ', el('a', { href: 'https://plato.stanford.edu/entries/chinese-room/', target: '_blank', rel: 'noopener' }, 'a room like yours'), ' in 1980. ', ref('llms-1', 'Meet the three camps')), el('div', { className: 'acts' }, again, el('a', { href: TWO }, 'Syllabus 2.0: watch it explained')), el('p', { className: 'small', style: 'margin:18px 0 0' }, 'Microsyllabi, inspired by USV’s ', el('a', { href: 'https://www.usv.com/writing/2018/11/looking-for-syllabus-2-0/', target: '_blank', rel: 'noopener' }, 'Looking For Syllabus 2.0'), ' by Dani Grant (2018).'));
};

/* ---------- go ---------- */
$('#again').onclick = () => location.reload();
(async () => {
  try { await document.fonts.load('700 40px Hanken') } catch { }
  rail.forEach(x => x.visible = false); setDay(0); fit(); layout(); frame(); visit(-9);
  const [p, b] = press('Start the shift'); card('title', el('h1', {}, 'You are the language model'), P('Notes come through a slot, in a language you’ve never seen. Each one stops early. Add the next tile and pass it back.'), b, el('p', { className: 'small' }, 'About five minutes. Nobody will tell you what any of it means until the end.'));
  await p; card(''); $('#again').hidden = false; try { ac = new (window.AudioContext || webkitAudioContext)() } catch { } L.start = clock(); leave(9); clack(.5); run(500, k => { bulb = k < .3 ? 120 : k < .45 ? 10 : 260; lamp.intensity = bulb; rail.forEach(x => x.visible = true) }); await shift(); await lights();
})();
