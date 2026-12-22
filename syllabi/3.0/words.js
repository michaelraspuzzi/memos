/* A real, tiny word model. It starts with every word at a random spot in 3D and learns from made-up sentences.
   Same idea as word2vec: move each word so its spot predicts the words that turn up beside it. */
const Words = (() => {
  const groups = { food: ['bread', 'apple', 'mushroom', 'soup'], water: ['river', 'lake', 'sea', 'rain'], money: ['loan', 'cash', 'coin', 'debt'], people: ['girl', 'boy', 'farmer', 'cook'] };
  const near = { food: ['ate', 'cooked', 'tasty', 'plate'], water: ['wet', 'swam', 'deep', 'boat'], money: ['paid', 'owed', 'spent', 'saved'], people: ['said', 'laughed', 'walked', 'slept'] };
  const words = [...Object.values(groups).flat(), 'bank'], beside = Object.values(near).flat(), kind = w => Object.keys(groups).find(g => groups[g].includes(w)) || 'bank';
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, any = a => a[Math.floor(rnd() * a.length)];
  // the reading: about a thousand pairs like "river ... wet"; one in twenty is noise, and "bank" turns up with both water and money
  const seen = words.map(() => beside.map(() => 0)); const SENTENCES = 1020;
  for (let i = 0; i < SENTENCES; i++) { const w = i % words.length, k = kind(words[w]), g = rnd() < .05 ? any(Object.keys(near)) : k === 'bank' ? (Math.floor(i / words.length) % 2 ? 'water' : 'money') : k; seen[w][beside.indexOf(any(near[g]))]++ }
  const at = words.map(() => [0, 1, 2].map(() => (rnd() - .5) * 2.6)), out = beside.map(() => [0, 1, 2].map(() => (rnd() - .5) * .4)), shots = [at.map(v => [...v])];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (let s = 1; s <= 600; s++) {
    const gi = at.map(() => [0, 0, 0]), go = out.map(() => [0, 0, 0]);
    words.forEach((_, i) => { const e = out.map(v => Math.exp(dot(at[i], v))), z = e.reduce((a, b) => a + b), n = seen[i].reduce((a, b) => a + b); out.forEach((v, j) => { const g = seen[i][j] / n - e[j] / z; for (let d = 0; d < 3; d++) { gi[i][d] += g * v[d]; go[j][d] += g * at[i][d] } }) });
    at.forEach((v, i) => { for (let d = 0; d < 3; d++) v[d] += .12 * gi[i][d] - .0012 * v[d] }); out.forEach((v, j) => { for (let d = 0; d < 3; d++) v[d] += .12 * go[j][d] - .0012 * v[d] });
    if (s % 6 === 0) shots.push(at.map(v => [...v]));
  }
  const size = Math.max(...shots.flat().map(v => Math.hypot(...v)));
  const place = (i, t) => { const x = Math.min(Math.max(t, 0), 1) * (shots.length - 1), a = Math.floor(x), b = Math.min(a + 1, shots.length - 1), k = x - a; return [0, 1, 2].map(d => (shots[a][i][d] * (1 - k) + shots[b][i][d] * k) / size) };
  const end = Object.fromEntries(words.map((w, i) => [w, place(i, 1)]));
  // attention: how much one word looks at each other word, from how well their spots line up. It only looks back, never ahead,
  // the way GPT-style models do (they also look at themselves; we leave that out to keep the picture simple)
  const look = (list, i) => { const zero = [0, 0, 0], q = end[list[i]] || zero, cos = v => { const n = Math.hypot(...q) * Math.hypot(...v); return n ? dot(q, v) / n : 0 }, s = list.map((w, j) => j >= i ? 0 : Math.exp(4 * cos(end[w] || zero))), z = s.reduce((a, b) => a + b); return s.map((x, j) => z ? x / z : +(j === i)) };
  const blend = (list, i) => { const w = look(list, i), me = end[list[i]] || [0, 0, 0]; return [0, 1, 2].map(d => me[d] * .3 + list.reduce((a, x, j) => a + w[j] * (end[x] || [0, 0, 0])[d], 0)) };
  return { words, kind, place, end, look, blend, SENTENCES, dot };
})();
if (typeof module !== 'undefined') module.exports = Words;
