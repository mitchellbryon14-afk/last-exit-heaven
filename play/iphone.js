// Only in the version for browsers and iPhones: what they need and the apps don't. The game asks for EDGES and Decode if they are there
(() => {
const apple = navigator.standalone !== undefined; // an iPhone or iPad
// ---------- songs. Not every iPhone reads this kind of file (Ogg Vorbis), so the game brings its own reader: the same sound, to the sample, on all of them
const ilog = v => { let n = 0; while (v > 0) { n++; v = Math.floor(v / 2); } return n; };
class Bits { constructor(d) { this.d = d; this.p = 0; this.n = d.length * 8; }
  read(n) { let v = 0, s = 1; while (n > 0) { if (this.p >= this.n) { this.p = this.n + 1; return v; } const o = this.p & 7, t = Math.min(8 - o, n); v += (this.d[this.p >> 3] >> o & (1 << t) - 1) * s; s *= 1 << t; n -= t; this.p += t; } return v; }
  get out() { return this.p > this.n; } }
const FAST = 10;
class Book { // one table of codes: a tree of bits, and a shortcut for the short ones
  constructor(b) {
    if (b.read(24) !== 0x564342) throw Error('codebook'); const dim = this.dim = b.read(16), n = b.read(24), len = new Uint8Array(n);
    if (b.read(1)) { let i = 0, l = b.read(5) + 1; while (i < n) { const c = b.read(ilog(n - i)); if (i + c > n || l > 32) throw Error('codebook'); len.fill(l, i, i + c); i += c; l++; } }
    else { const sparse = b.read(1); for (let i = 0; i < n; i++) if (!sparse || b.read(1)) len[i] = b.read(5) + 1; }
    const kids = [0, 0], leaf = [-1], full = [0]; // node 0 is the root; a kid of 0 means: not there yet
    const add = (at, left, e) => { if (leaf[at] >= 0 || full[at]) return false; if (!left) { if (kids[at * 2] || kids[at * 2 + 1]) return false; leaf[at] = e; full[at] = 1; return true; }
      for (let s = 0; s < 2; s++) { let k = kids[at * 2 + s]; if (!k) { k = leaf.length; kids.push(0, 0); leaf.push(-1); full.push(0); kids[at * 2 + s] = k; } if (add(k, left - 1, e)) { if (kids[at * 2 + 1] && full[kids[at * 2]] && full[kids[at * 2 + 1]]) full[at] = 1; return true; } } return false; };
    let used = 0, only = -1; for (let i = 0; i < n; i++) if (len[i]) { used++; only = i; if (!add(0, len[i], i)) throw Error('codes'); }
    this.kids = Int32Array.from(kids); this.leaf = Int32Array.from(leaf); this.quick = new Int32Array(1 << FAST).fill(-1); this.long = new Uint8Array(1 << FAST);
    for (let w = 0; w < 1 << FAST; w++) { let at = 0, d = 0; while (d < FAST && leaf[at] < 0) { const k = kids[at * 2 + (w >> d & 1)]; if (!k) { at = -1; break; } at = k; d++; } if (at >= 0 && leaf[at] >= 0) { this.quick[w] = leaf[at]; this.long[w] = d; } }
    if (used === 1) { this.quick.fill(only); this.long.fill(len[only]); }
    const type = b.read(4); if (type > 2) throw Error('lookup'); if (type) {
      const real = x => { const m = x % 0x200000, e = Math.floor(x / 0x200000) % 1024; return (x >= 0x80000000 ? -m : m) * 2 ** (e - 788); }, low = real(b.read(32)), step = real(b.read(32)), bits = b.read(4) + 1, run = b.read(1);
      let q = n * dim; if (type === 1) { q = Math.floor(n ** (1 / dim)); while ((q + 1) ** dim <= n) q++; while (q ** dim > n) q--; }
      const m = new Float64Array(q); for (let i = 0; i < q; i++) m[i] = b.read(bits); const v = this.vec = new Float32Array(n * dim);
      for (let i = 0; i < n; i++) { let last = 0, div = 1; for (let j = 0; j < dim; j++) { const x = m[type === 1 ? Math.floor(i / div) % q : i * dim + j] * step + low + last; v[i * dim + j] = x; if (run) last = x; div *= q; } }
    }
  }
  next(b) { // the next entry, or -1 at the end of the packet
    const d = b.d, p = b.p, k = p >> 3, w = (d[k] | d[k + 1] << 8 | d[k + 2] << 16) >>> (p & 7) & (1 << FAST) - 1, e = this.quick[w]; if (e >= 0) { b.p = p + this.long[w]; return b.p > b.n ? -1 : e; }
    let at = 0; while (this.leaf[at] < 0) { if (b.p >= b.n) { b.p = b.n + 1; return -1; } const s = d[b.p >> 3] >> (b.p & 7) & 1; b.p++; at = this.kids[at * 2 + s]; if (!at) return -1; } return this.leaf[at];
  }
}
function back(n) { // frequencies back into sound: n / 2 of them become n samples
  const M = n / 2, h = M / 2, a = new Float64Array(h * 2), pc = new Float64Array(h), ps = new Float64Array(h), qc = new Float64Array(h), qs = new Float64Array(h), D = new Float64Array(M), rev = new Uint32Array(h), bits = Math.log2(h), tc = new Float64Array(h / 2 || 1), ts = new Float64Array(h / 2 || 1);
  for (let k = 0; k < h; k++) { const t = Math.PI * (4 * k + 1) / (4 * M), u = Math.PI * k / M; pc[k] = Math.cos(t); ps[k] = Math.sin(t); qc[k] = Math.cos(u); qs[k] = Math.sin(u); let r = 0; for (let i = 0; i < bits; i++) r |= (k >> i & 1) << bits - 1 - i; rev[k] = r; }
  for (let k = 0; k < h / 2; k++) { tc[k] = Math.cos(2 * Math.PI * k / h); ts[k] = Math.sin(2 * Math.PI * k / h); }
  return (X, y) => {
    for (let k = 0; k < h; k++) { const r = X[2 * k], i = X[M - 1 - 2 * k], j = rev[k] * 2; a[j] = r * pc[k] + i * ps[k]; a[j + 1] = i * pc[k] - r * ps[k]; }
    for (let s = 1; s < h; s *= 2) { const st = h / (2 * s); for (let g = 0; g < h; g += 2 * s) for (let k = 0; k < s; k++) { const c = tc[k * st], z = ts[k * st], p = (g + k) * 2, q = p + s * 2, r = a[q] * c + a[q + 1] * z, i = a[q + 1] * c - a[q] * z; a[q] = a[p] - r; a[q + 1] = a[p + 1] - i; a[p] += r; a[p + 1] += i; } }
    for (let k = 0; k < h; k++) { const r = a[2 * k], i = a[2 * k + 1]; D[2 * k] = r * qc[k] + i * qs[k]; D[M - 1 - 2 * k] = -(i * qc[k] - r * qs[k]); }
    for (let i = 0; i < h; i++) { y[i] = D[i + h]; y[n - h + i] = -D[i]; } for (let i = h; i < n - h; i++) y[i] = -D[M + h - 1 - i];
  };
}
const LOUD = Float32Array.from({ length: 256 }, (_, i) => 10 ** (7 * (i + 1) / 256 - 7));
function packets(d) { // the file is a row of pages; a packet may run over several of them
  const V = new DataView(d.buffer, d.byteOffset, d.length), out = []; let at = 0, part = [], id = null, end = 0;
  while (at + 27 <= d.length && V.getUint32(at) === 0x4f676753) { const n = d[at + 26], who = V.getUint32(at + 14, true), gran = V.getUint32(at + 6, true) + V.getInt32(at + 10, true) * 2 ** 32, table = at + 27; let p = table + n, from = p; if (id === null) id = who; const mine = who === id;
    for (let i = 0; i < n; i++) { p += d[table + i]; if (d[table + i] < 255 || i === n - 1) { if (mine) { part.push(d.subarray(from, p)); if (d[table + i] < 255) { if (part.length === 1) out.push(part[0]); else { const all = new Uint8Array(part.reduce((a, q) => a + q.length, 0)); let o = 0; for (const q of part) { all.set(q, o); o += q.length; } out.push(all); } part = []; } } from = p; } }
    if (mine && gran > 0) end = gran; at = p; }
  return [out, end];
}
const isOgg = d => d.length > 40 && d[0] === 79 && d[1] === 103 && d[2] === 103 && d[3] === 83 && String.fromCharCode(...d.subarray(29, 35)) === 'vorbis';
async function vorbis(raw, slice = 5) { // slice: works this many milliseconds at a time, so the picture never stops
  const [P, total] = packets(new Uint8Array(raw)), head = new Bits(P[0].subarray(7)); head.read(32); const ch = head.read(8), rate = head.read(32); head.read(32); head.read(32); head.read(32); const size = [1 << head.read(4), 0]; size[1] = 1 << head.read(4);
  const b = new Bits(P[2].subarray(7)), list = (bits, fn) => Array.from({ length: b.read(bits) + 1 }, fn), books = list(8, () => new Book(b)); list(6, () => b.read(16));
  const floors = list(6, () => { if (b.read(16) !== 1) throw Error('floor'); const parts = Array.from({ length: b.read(5) }, () => b.read(4)), cls = Array.from({ length: Math.max(-1, ...parts) + 1 }, () => { const dim = b.read(3) + 1, sub = b.read(2), main = sub ? b.read(8) : 0; return { dim, sub, main, books: Array.from({ length: 1 << sub }, () => b.read(8) - 1) }; }), mul = b.read(2) + 1, rb = b.read(4), X = [0, 1 << rb]; for (const c of parts) for (let j = 0; j < cls[c].dim; j++) X.push(b.read(rb));
    const lo = [], hi = []; for (let i = 2; i < X.length; i++) { let l = 0, h = 1; for (let j = 0; j < i; j++) { if (X[j] < X[i] && X[j] > X[l]) l = j; if (X[j] > X[i] && X[j] < X[h]) h = j; } lo[i] = l; hi[i] = h; } return { parts, cls, mul, X, lo, hi, order: X.map((_, i) => i).sort((p, q) => X[p] - X[q]), range: [256, 128, 86, 64][mul - 1], Y: new Int32Array(X.length), F: new Int32Array(X.length), on: new Uint8Array(X.length) }; });
  const rests = list(6, () => { const type = b.read(16), begin = b.read(24), end = b.read(24), part = b.read(24) + 1, kinds = b.read(6) + 1, main = b.read(8), casc = Array.from({ length: kinds }, () => { const l = b.read(3); return b.read(1) ? b.read(5) * 8 + l : l; }); if (type > 2) throw Error('residue'); return { type, begin, end, part, kinds, main, books: casc.map(c => Array.from({ length: 8 }, (_, j) => c >> j & 1 ? b.read(8) : -1)) }; });
  const maps = list(6, () => { if (b.read(16)) throw Error('mapping'); const subs = b.read(1) ? b.read(4) + 1 : 1, pairs = b.read(1) ? list(8, () => [b.read(ilog(ch - 1)), b.read(ilog(ch - 1))]) : []; b.read(2); const mux = Array.from({ length: ch }, () => subs > 1 ? b.read(4) : 0); return { pairs, mux, subs: Array.from({ length: subs }, () => { b.read(8); return [floors[b.read(8)], rests[b.read(8)]]; }) }; });
  const modes = list(6, () => { const big = b.read(1); b.read(32); return { big, map: maps[b.read(8)] }; });
  const slope = size.map(n => Float64Array.from({ length: n / 2 }, (_, i) => Math.sin(Math.PI / 2 * Math.sin((i + .5) / (n / 2) * Math.PI / 2) ** 2))), undo = size.map(back), half = size[1] / 2, spec = Array.from({ length: ch }, () => new Float32Array(half)), curve = Array.from({ length: ch }, () => new Float32Array(half)), mixd = new Float32Array(half * ch), cur = Array.from({ length: ch }, () => new Float64Array(size[1])), old = Array.from({ length: ch }, () => new Float64Array(size[1])), out = Array.from({ length: ch }, () => new Float32Array(total)), kinds = Array.from({ length: ch }, () => new Uint8Array(half * ch + 64));
  const floor = (f, c, h) => { // the outline of the sound in this packet; false: silence
    if (!b2.read(1)) return false; const { Y, F, on, X, range } = f, bits = ilog(range - 1); Y[0] = b2.read(bits); Y[1] = b2.read(bits); let o = 2;
    for (const p of f.parts) { const k = f.cls[p]; let v = k.sub ? books[k.main].next(b2) : 0; if (v < 0) return false; for (let j = 0; j < k.dim; j++) { const q = k.books[v & (1 << k.sub) - 1]; v >>= k.sub; const e = q >= 0 ? books[q].next(b2) : 0; if (e < 0) return false; Y[o++] = e; } } if (b2.out) return false;
    on.fill(0); on[0] = on[1] = 1; F[0] = Y[0]; F[1] = Y[1];
    for (let i = 2; i < X.length; i++) { const l = f.lo[i], h = f.hi[i], dy = F[h] - F[l], off = Math.floor(Math.abs(dy) * (X[i] - X[l]) / (X[h] - X[l])), g = dy < 0 ? F[l] - off : F[l] + off, v = Y[i], up = range - g; if (!v) { F[i] = g; continue; } on[l] = on[h] = on[i] = 1; F[i] = v >= 2 * Math.min(up, g) ? up > g ? v : g - v + up - 1 : v & 1 ? g - (v + 1 >> 1) : g + (v >> 1); }
    let x = 0, y = F[f.order[0]] * f.mul; for (let q = 1; q < X.length; q++) { const i = f.order[q]; if (!on[i]) continue; const x1 = X[i], y1 = F[i] * f.mul, dx = x1 - x, dy = y1 - y, base = Math.trunc(dy / dx), s = dy < 0 ? base - 1 : base + 1, ady = Math.abs(dy) - Math.abs(base) * dx; let e = 0, v = y; for (let t = x; t < x1; t++) { if (t < h) c[t] = LOUD[v & 255]; e += ady; if (e >= dx) { e -= dx; v += s; } else v += base; } x = x1; y = y1; }
    for (; x < h; x++) c[x] = LOUD[y & 255]; return true; };
  const rest = (r, V, len) => { // the fine detail on top of the outline, in up to eight rounds
    const a = Math.min(r.begin, len), n = Math.floor((Math.min(r.end, len) - a) / r.part), cb = books[r.main]; if (n <= 0 || !V.length) return;
    for (let pass = 0; pass < 8; pass++) for (let p = 0; p < n;) { if (!pass) for (let j = 0; j < V.length; j++) { let t = cb.next(b2); if (t < 0) return; for (let i = cb.dim - 1; i >= 0; i--) { kinds[j][p + i] = t % r.kinds; t = Math.floor(t / r.kinds); } }
      for (let i = 0; i < cb.dim && p < n; i++, p++) for (let j = 0; j < V.length; j++) { const q = r.books[kinds[j][p]][pass]; if (q < 0) continue; const k = books[q], v = V[j], vec = k.vec, dim = k.dim, o = a + p * r.part; if (r.type) for (let x = 0; x < r.part; x += dim) { const e = k.next(b2) * dim; if (e < 0) return; for (let y = 0; y < dim; y++) v[o + x + y] += vec[e + y]; } else { const st = r.part / dim; for (let x = 0; x < st; x++) { const e = k.next(b2) * dim; if (e < 0) return; for (let y = 0; y < dim; y++) v[o + x + y * st] += vec[e + y]; } } } } };
  let b2, prev = 0, at = 0, t = performance.now(); const door = new MessageChannel(); const loud = new Array(ch);
  for (let i = 3; i < P.length && at < total; i++) {
    if (performance.now() - t > slice) { await new Promise(r => { door.port1.onmessage = r; door.port2.postMessage(0); }); t = performance.now(); }
    b2 = new Bits(P[i]); if (!P[i].length || b2.read(1)) continue; const m = modes[b2.read(ilog(modes.length - 1))], n = size[m.big], h = n / 2, before = m.big ? b2.read(1) : 0, after = m.big ? b2.read(1) : 0;
    for (let c = 0; c < ch; c++) { loud[c] = floor(m.map.subs[m.map.mux[c]][0], curve[c], h); spec[c].fill(0, 0, h); } const need = loud.slice(); for (const [p, q] of m.map.pairs) if (need[p] || need[q]) need[p] = need[q] = true;
    m.map.subs.forEach(([, r], s) => { const cs = []; for (let c = 0; c < ch; c++) if (m.map.mux[c] === s) cs.push(c); if (r.type < 2) return rest(r, cs.filter(c => need[c]).map(c => spec[c]), h); if (!cs.some(c => need[c])) return; const k = cs.length; mixd.fill(0, 0, h * k); rest(r, [mixd], h * k); cs.forEach((c, j) => { const v = spec[c]; for (let x = 0, y = j; x < h; x++, y += k) v[x] = mixd[y]; }); });
    for (let q = m.map.pairs.length - 1; q >= 0; q--) { const A = spec[m.map.pairs[q][0]], B = spec[m.map.pairs[q][1]]; for (let x = 0; x < h; x++) { const u = A[x], v = B[x]; if (u > 0) { if (v > 0) B[x] = u - v; else { B[x] = u; A[x] = u + v; } } else if (v > 0) B[x] = u + v; else { B[x] = u; A[x] = u - v; } } }
    const w0 = size[0], l = m.big && !before ? [n / 4 - w0 / 4, w0 / 2, slope[0]] : [0, h, slope[m.big]], r = m.big && !after ? [n * 3 / 4 - w0 / 4, w0 / 2, slope[0]] : [h, h, slope[m.big]], len = prev ? prev / 4 + n / 4 : 0;
    for (let c = 0; c < ch; c++) { const y = cur[c], o = old[c], S = spec[c], C = curve[c], to = out[c]; if (loud[c]) { for (let x = 0; x < h; x++) S[x] *= C[x]; undo[m.big](S, y); y.fill(0, 0, l[0]); for (let x = 0; x < l[1]; x++) y[l[0] + x] *= l[2][x]; for (let x = 0; x < r[1]; x++) y[r[0] + x] *= r[2][r[1] - 1 - x]; y.fill(0, r[0] + r[1], n); } else y.fill(0, 0, n);
      const sh = n / 4 - prev / 4; for (let x = 0, e = Math.min(len, total - at); x < e; x++) { const p = x + prev / 2, q = x + sh; to[at + x] = (p < prev ? o[p] : 0) + (q >= 0 ? y[q] : 0); } cur[c] = o; old[c] = y; }
    at += len; prev = n;
  }
  const B = new AudioBuffer({ length: total, sampleRate: rate, numberOfChannels: ch }); out.forEach((o, c) => B.getChannelData(c).set(o)); door.port1.close(); return B;
}
window.Decode = async (C, raw) => { if (!isOgg(new Uint8Array(raw))) return C.decodeAudioData(raw); const own = () => vorbis(raw), theirs = () => C.decodeAudioData(raw.slice(0)), [a, b] = apple ? [own, theirs] : [theirs, own]; try { return await a(); } catch (e) { return b(); } };
Decode.vorbis = vorbis;

// ---------- the screen: the camera at the top, the round corners and the line at the bottom stay free
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.append(probe);
let edges = []; window.EDGES = () => { const s = getComputedStyle(probe), [t, r, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(s['padding' + k]) || 0); return edges = innerHeight > innerWidth ? [t, 0, b * .6, 0] : [0, r, b * .6, l]; };
let was = ''; const settle = () => { const now = [innerWidth, innerHeight, ...EDGES()].join(); if (now !== was && window.__exit) { was = now; __exit.layout(); scrollTo(0, 0); } }; // an iPhone tells the new size only a moment after it was turned
for (const k of ['resize', 'orientationchange', 'pageshow', 'load']) addEventListener(k, () => { for (const t of [0, 120, 400, 900]) setTimeout(settle, t); });
for (const k of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(k, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('#hint')) e.preventDefault(); }, { passive: false }); // no zooming, no dragging the page

document.addEventListener('pointerdown', e => { if (e.target !== document.body && e.target !== document.documentElement || !window.__exit || __exit.mode !== 'play') return; document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown', { clientX: e.clientX, clientY: e.clientY, pointerId: e.pointerId, pointerType: e.pointerType })); }); // a thumb on the free strip counts too
let tint = -1; const paint = () => { requestAnimationFrame(paint); const X = window.__exit, B = X && X.buf; if (!B || !edges.some(Boolean)) return; const [W, H] = X.dims; if (!B[W + 24]) return; const up = innerHeight > innerWidth, a = B[W + 24] & 0xffffff, z = up && X.duo ? a : B[(H - 1) * W + 24] & 0xffffff, now = a * 2 ** 24 + z + (up ? .5 : 0); if (now === tint) return; tint = now; // the free strips carry on in the colours of the car
  const col = c => 'rgb(' + [c & 255, c >> 8 & 255, c >> 16 & 255] + ')'; document.body.style.background = up ? 'linear-gradient(' + col(a) + ' 50%,' + col(z) + ' 50%)' : 'linear-gradient(transparent 82%,' + col(z) + ' 82%),' + col(a); }; requestAnimationFrame(paint);
// ---------- the sound: also with the mute switch on, like every music game
const session = navigator.audioSession; try { if (session) session.type = 'playback'; } catch (e) {}
if (apple && !session) { const n = 4000, w = new DataView(new ArrayBuffer(44 + n)), s = (o, t) => [...t].forEach((q, i) => w.setUint8(o + i, q.charCodeAt(0))); s(0, 'RIFF'); w.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, 8000, true); w.setUint32(28, 8000, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); s(36, 'data'); w.setUint32(40, n, true); for (let i = 0; i < n; i++) w.setUint8(44 + i, 128); // older iPhones: a silent sound next to the music does the same
  const a = new Audio(URL.createObjectURL(new Blob([w.buffer], { type: 'audio/wav' }))); a.loop = true; a.setAttribute('playsinline', ''); addEventListener('click', () => { if (a.paused) a.play().catch(() => {}); }); document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); }); }
const plate = document.createElement('div'); plate.id = 'word'; plate.hidden = true; plate.onclick = () => { plate.hidden = true; }; document.body.append(plate);
let quiet = 0, lock = null; setInterval(() => { const X = window.__exit, A = X && X.actx; if (!A || document.hidden) { quiet = 0; return; }
  const drive = X.mode === 'play', stuck = A.state !== 'running' && drive; quiet = stuck ? quiet + 1 : 0; if (stuck && A.state === 'interrupted') { dispatchEvent(new Event('blur')); quiet = 0; } // a call or an alarm took the sound away: the drive waits
  if (quiet === 6) { plate.textContent = apple ? 'Your iPhone is holding back the sound. Close the game completely (swipe it away) and open it again. If it keeps happening, update your iPhone in Settings.' : 'The sound is stuck. Close the game and open it again.'; plate.hidden = false; } else if (A.state === 'running') plate.hidden = true;
  if (drive && !lock && navigator.wakeLock) { lock = 'asked'; navigator.wakeLock.request('screen').then(l => { lock = l; l.addEventListener('release', () => { lock = null; }); }, () => { lock = 'no'; }); } else if (!drive && lock && lock.release) { lock.release().catch(() => {}); lock = null; } }, 500); // the screen stays on while driving
if (apple) file.accept = 'audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,video/mp4,video/quicktime';

// ---------- the icon on the home screen
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); // keeps the whole game on the phone, so it also starts without internet
const hint = document.getElementById('hint'); if (hint) { if (navigator.standalone === false) { hint.hidden = false; if (!window.isSecureContext) hint.querySelector('small').append(' The PC has to be on while you play.'); hint.querySelector('button').onclick = () => { hint.hidden = true; }; } else hint.remove(); }
})();
