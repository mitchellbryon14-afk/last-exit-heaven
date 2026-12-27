// Tiny software pixel renderer: flat colours, hard edges, no blur.
const G = {};
(() => {
let buf, W = 0, H = 0;
let a = 1, b = 0, c = 0, d = 1, e = 0, f = 0; const stack = [];
G.col = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
G.target = (B, w, h) => { buf = B; W = w; H = h; };
G.save = () => stack.push([a, b, c, d, e, f]);
G.restore = () => { [a, b, c, d, e, f] = stack.pop(); };
G.spot = (x, y) => [a * x + c * y + e, b * x + d * y + f, Math.hypot(a, b), Math.atan2(b, a)]; G.page = () => [buf, W, H]; // where a spot of the drawing lands on the picture, how big and how turned; the picture itself
G.reset = () => { a = d = 1; b = c = e = f = 0; };
G.fresh = (B, w, h) => { stack.length = 0; G.reset(); G.target(B, w, h); }; // a new picture: nothing is left over from the one before
G.move = (x, y) => { e += a * x + c * y; f += b * x + d * y; };
G.rot = r => { const s = Math.sin(r), k = Math.cos(r), a0 = a, b0 = b; a = a0 * k + c * s; b = b0 * k + d * s; c = c * k - a0 * s; d = d * k - b0 * s; };
G.scale = (x, y = x) => { a *= x; b *= x; c *= y; d *= y; };
G.clear = col => buf.fill(col);
const X = new Float64Array(512), Y = new Float64Array(512), hit = new Float64Array(128);
// p = [x,y,x,y,...] any simple polygon
G.poly = (p, col) => {
  const n = p.length >> 1; let lo = 1e9, hi = -1e9;
  for (let i = 0; i < n; i++) {
    const x = p[i * 2], y = p[i * 2 + 1]; X[i] = a * x + c * y + e; const v = Y[i] = b * x + d * y + f;
    if (v < lo) lo = v; if (v > hi) hi = v;
  }
  const y0 = Math.max(0, Math.ceil(lo - .5)), y1 = Math.min(H - 1, Math.ceil(hi - .5) - 1);
  for (let y = y0; y <= y1; y++) {
    const yc = y + .5; let m = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const yi = Y[i], yj = Y[j];
      if ((yi <= yc) !== (yj <= yc) && m < 128) {
        const x = X[i] + (yc - yi) / (yj - yi) * (X[j] - X[i]); let k = m++;
        while (k > 0 && hit[k - 1] > x) { hit[k] = hit[k - 1]; k--; } hit[k] = x;
      }
    }
    const row = y * W;
    for (let k = 0; k + 1 < m; k += 2) {
      const s = Math.max(0, Math.ceil(hit[k] - .5)), t = Math.min(W, Math.ceil(hit[k + 1] - .5));
      if (t > s) buf.fill(col, row + s, row + t);
    }
  }
};
// smooth closed curve through the points
G.blob = (p, col, q = 4) => {
  const n = p.length >> 1, o = [];
  for (let i = 0; i < n; i++) {
    const g = k => ((i + k + n) % n) * 2, A = g(-1), B = g(0), C = g(1), D = g(2);
    for (let s = 0; s < q; s++) {
      const t = s / q, t2 = t * t, t3 = t2 * t;
      for (let z = 0; z < 2; z++) o.push(.5 * (2 * p[B + z] + (p[C + z] - p[A + z]) * t + (2 * p[A + z] - 5 * p[B + z] + 4 * p[C + z] - p[D + z]) * t2 + (3 * p[B + z] - p[A + z] - 3 * p[C + z] + p[D + z]) * t3));
    }
  }
  G.poly(o, col);
};
G.oval = (x, y, rx, ry, col, n = 24) => { const p = []; for (let i = 0; i < n; i++) { const t = i / n * 6.28319; p.push(x + Math.cos(t) * rx, y + Math.sin(t) * ry); } G.poly(p, col); };
// ring or part of one; angles in radians, 0 = right, clockwise
G.arc = (x, y, rx, ry, w, a0, a1, col, n = 32) => {
  const p = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; p.push(x + Math.cos(t) * rx, y + Math.sin(t) * ry); }
  for (let i = n; i >= 0; i--) { const t = a0 + (a1 - a0) * i / n; p.push(x + Math.cos(t) * (rx - w), y + Math.sin(t) * (ry - w)); } G.poly(p, col);
};
// limb: tapered line with round ends
G.limb = (x0, y0, x1, y1, w0, w1, col) => {
  const t = Math.atan2(y1 - y0, x1 - x0), p = [];
  for (let i = 0; i <= 6; i++) { const q = t + 1.5708 + i / 6 * 3.14159; p.push(x0 + Math.cos(q) * w0, y0 + Math.sin(q) * w0); }
  for (let i = 0; i <= 6; i++) { const q = t - 1.5708 + i / 6 * 3.14159; p.push(x1 + Math.cos(q) * w1, y1 + Math.sin(q) * w1); }
  G.poly(p, col);
};
G.rect = (x, y, w, h, col) => { // screen space
  const x0 = Math.max(0, Math.round(x)), x1 = Math.min(W, Math.round(x + w)), y0 = Math.max(0, Math.round(y)), y1 = Math.min(H, Math.round(y + h));
  if (x1 > x0) for (let j = y0; j < y1; j++) buf.fill(col, j * W + x0, j * W + x1);
};
G.panel = (x, y, w, h, r, col) => { x = Math.round(x); y = Math.round(y); for (let i = 0; i < h; i++) { const k = Math.min(i, h - 1 - i), s = k < r ? r - Math.round(Math.sqrt(r * r - (r - k - .5) ** 2)) : 0; G.rect(x + s, y + i, w - 2 * s, 1, col); } };
// stamp src (0 = see-through) with a 1px outline, and a rim light on one side
G.stamp = (s, w, h, ox, oy, out, rim, rimDir) => {
  for (let y = 0; y < h; y++) { const Yy = y + oy; if (Yy < 0 || Yy >= H) continue;
    for (let x = 0; x < w; x++) { const Xx = x + ox; if (Xx < 0 || Xx >= W) continue;
      const i = y * w + x, v = s[i];
      if (v) { const q = x + rimDir; buf[Yy * W + Xx] = rim && q >= 0 && q < w && !s[i + rimDir] ? rim : v; }
      else if (out && ((x > 0 && s[i - 1]) || (x < w - 1 && s[i + 1]) || (y > 0 && s[i - w]) || (y < h - 1 && s[i + w]))) buf[Yy * W + Xx] = out;
    } }
};
const F = '0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E4141413E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43'.split(' ').map(s => s.match(/../g).map(v => parseInt(v, 16)));
const glyph = ch => F[ch.toUpperCase().charCodeAt(0) - 32] || F[31]; G.glyph = glyph;
G.width = (s, k = 1) => (s.length * 6 - 1) * k;
G.raw = (s, x, y, k, col) => { x = Math.round(x); y = Math.round(y); for (const ch of s) { const g = glyph(ch); for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (g[i] >> j & 1) G.rect(x + i * k, y + j * k, k, k, col); x += 6 * k; } };
G.text = (s, x, y, col, k = 1, align = 0, out = 0) => { s = String(s); x -= align * G.width(s, k); if (out) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [0, 2]]) G.raw(s, x + i * Math.min(k, 2), y + j * Math.min(k, 2), k, out); G.raw(s, x, y, k, col); };
// lettering drawn with the current transform (road signs)
G.sign = (s, x, y, k, col) => { x -= G.width(s, k) / 2; for (const ch of s) { const g = glyph(ch); for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (g[i] >> j & 1) { const l = x + i * k, t = y + j * k; G.poly([l, t, l + k * 1.05, t, l + k * 1.05, t + k * 1.05, l, t + k * 1.05], col); } x += 6 * k; } };
})();
