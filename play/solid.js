// Solid: a small 3D painter for the demons, the beasts and the angels. Bodies are built from balls, limbs and bent sheets with real depth, turned to the eye while the car
// drives past, lit by one light that throws shadows, and filtered like the dancer in RETRO: few colours, a firm outline, pixels as big as the road's.
const Solid = (() => {
const { sqrt, sin, cos, abs, min, max, floor, ceil, hypot, round } = Math, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
// ---------- the sheet one figure is built on: depth, direction of the surface and material of every dot
let cap = 0, Z, NX, NY, MT, w = 0, h = 0, ox = 0, oy = 0, K = 1, far = 40, minR = .6, xl = 1e9, yl = 1e9, xr = -1, yr = -1; // xl..yr: the part something was drawn on
const grow = n => { if (n <= cap) return; cap = n + (n >> 1); Z = new Float32Array(cap); NX = new Float32Array(cap); NY = new Float32Array(cap); MT = new Uint16Array(cap); Z.fill(-1e9); }, mark = (a, b, c, d) => { if (a < xl) xl = a; if (b < yl) yl = b; if (c > xr) xr = c; if (d > yr) yr = d; };
// ---------- materials: colour, shine, how tight the shine is (steps of squaring), own light
const MR = new Float32Array(1024), MG = new Float32Array(1024), MB = new Float32Array(1024), MS = new Float32Array(1024), MP = new Uint8Array(1024), ME = new Float32Array(1024), known = new Map(), KEEP = new Uint8Array(1024); let mats = 0; const keep = (how, ...L) => { for (const m of L) KEEP[m] = how; }; // on a statue 1 stays as it is, 2 becomes the dark of the stone
const mat = (hex, shine = .12, tight = 3, glow = 0) => { const id = hex + shine + '/' + tight + '/' + glow; if (known.has(id)) return known.get(id); const n = parseInt(hex.slice(1), 16), i = ++mats; MR[i] = n >> 16; MG[i] = n >> 8 & 255; MB[i] = n & 255; MS[i] = shine; MP[i] = tight; ME[i] = glow; known.set(id, i); return i; };
// ---------- where things are: three axes and a place, x right, y down, z towards the eye
let X0, X1, X2, Y0, Y1, Y2, Q0, Q1, Q2, T0, T1, T2, SC; const st = new Float64Array(13 * 24); let sp = 0;
const start = () => { X0 = Y1 = Q2 = SC = 1; X1 = X2 = Y0 = Y2 = Q0 = Q1 = T0 = T1 = T2 = 0; sp = 0; };
const push = () => { st[sp] = X0; st[sp + 1] = X1; st[sp + 2] = X2; st[sp + 3] = Y0; st[sp + 4] = Y1; st[sp + 5] = Y2; st[sp + 6] = Q0; st[sp + 7] = Q1; st[sp + 8] = Q2; st[sp + 9] = T0; st[sp + 10] = T1; st[sp + 11] = T2; st[sp + 12] = SC; sp += 13; };
const pop = () => { sp -= 13; X0 = st[sp]; X1 = st[sp + 1]; X2 = st[sp + 2]; Y0 = st[sp + 3]; Y1 = st[sp + 4]; Y2 = st[sp + 5]; Q0 = st[sp + 6]; Q1 = st[sp + 7]; Q2 = st[sp + 8]; T0 = st[sp + 9]; T1 = st[sp + 10]; T2 = st[sp + 11]; SC = st[sp + 12]; };
const move = (x, y, z = 0) => { T0 += X0 * x + Y0 * y + Q0 * z; T1 += X1 * x + Y1 * y + Q1 * z; T2 += X2 * x + Y2 * y + Q2 * z; };
const turn = a => { const c = cos(a), s = sin(a), a0 = X0, a1 = X1, a2 = X2; X0 = a0 * c - Q0 * s; X1 = a1 * c - Q1 * s; X2 = a2 * c - Q2 * s; Q0 = a0 * s + Q0 * c; Q1 = a1 * s + Q1 * c; Q2 = a2 * s + Q2 * c; }; // round the upright axis: from facing you towards the right
const nod = a => { const c = cos(a), s = sin(a), a0 = Y0, a1 = Y1, a2 = Y2; Y0 = a0 * c + Q0 * s; Y1 = a1 * c + Q1 * s; Y2 = a2 * c + Q2 * s; Q0 = Q0 * c - a0 * s; Q1 = Q1 * c - a1 * s; Q2 = Q2 * c - a2 * s; }; // more than 0: looks up
const lean = a => { const c = cos(a), s = sin(a), a0 = X0, a1 = X1, a2 = X2; X0 = a0 * c + Y0 * s; X1 = a1 * c + Y1 * s; X2 = a2 * c + Y2 * s; Y0 = Y0 * c - a0 * s; Y1 = Y1 * c - a1 * s; Y2 = Y2 * c - a2 * s; }; // clockwise
const size = (a, b = a, c = a) => { X0 *= a; X1 *= a; X2 *= a; Y0 *= b; Y1 *= b; Y2 *= b; Q0 *= c; Q1 *= c; Q2 *= c; SC *= min(abs(a), abs(b), abs(c)); };
const aim = (x, y, z, a, b, c) => { // go to a spot and look along a, b, c
  move(x, y, z); const l = 1 / (hypot(a, b, c) || 1); a *= l; b *= l; c *= l; let ux = c, uy = 0, uz = -a, q = hypot(ux, uz); if (q < .05) { ux = 1; uz = 0; q = 1; } ux /= q; uz /= q; const vx = b * uz - c * uy, vy = c * ux - a * uz, vz = a * uy - b * ux, A0 = X0, A1 = X1, A2 = X2, B0 = Y0, B1 = Y1, B2 = Y2, C0 = Q0, C1 = Q1, C2 = Q2;
  X0 = A0 * ux + B0 * uy + C0 * uz; X1 = A1 * ux + B1 * uy + C1 * uz; X2 = A2 * ux + B2 * uy + C2 * uz; Y0 = A0 * vx + B0 * vy + C0 * vz; Y1 = A1 * vx + B1 * vy + C1 * vz; Y2 = A2 * vx + B2 * vy + C2 * vz; Q0 = A0 * a + B0 * b + C0 * c; Q1 = A1 * a + B1 * b + C1 * c; Q2 = A2 * a + B2 * b + C2 * c; };
const flip = () => { X0 = -X0; X1 = -X1; X2 = -X2; }; // the other side of a body
let bx = 0, by = 0, bz = 0, bf = 1; const at = (x, y, z) => { const a = X0 * x + Y0 * y + Q0 * z + T0, b = X1 * x + Y1 * y + Q1 * z + T1, c = X2 * x + Y2 * y + Q2 * z + T2; bf = far / max(far * .3, far - c) * K; bx = ox + a * bf; by = oy + b * bf; bz = c * K; };
// ---------- shapes
function disc(cx, cy, cz, r, m) {
  const xa = max(0, ceil(cx - r - .5)), xb = min(w - 1, floor(cx + r - .5)), ya = max(0, ceil(cy - r - .5)), yb = min(h - 1, floor(cy + r - .5)), rr = r * r, q = 1 / r; if (xa > xb || ya > yb) return; mark(xa, ya, xb, yb);
  for (let y = ya; y <= yb; y++) { const dy = y + .5 - cy, e = rr - dy * dy, ny = dy * q; for (let x = xa, p = y * w + xa; x <= xb; x++, p++) { const dx = x + .5 - cx, d = e - dx * dx; if (d <= 0) continue; const z = cz + sqrt(d); if (z > Z[p]) { Z[p] = z; NX[p] = dx * q; NY[p] = ny; MT[p] = m; } } }
}
function rod(ax, ay, az, ra, cx, cy, cz, rb, m) { // the part between two balls
  let ux = cx - ax, uy = cy - ay; const uz = cz - az, P = hypot(ux, uy); if (P < .25) return; const L = hypot(P, uz), g = P / L, v = uz / L, dr = (rb - ra) / L, k = 1 / sqrt(1 + dr * dr), q = 1 / g; ux /= P; uy /= P; if (g < .08) return;
  const xa = max(0, ceil(min(ax - ra, cx - rb) - .5)), xb = min(w - 1, floor(max(ax + ra, cx + rb) - .5)), ya = max(0, ceil(min(ay - ra, cy - rb) - .5)), yb = min(h - 1, floor(max(ay + ra, cy + rb) - .5)), rm = max(ra, rb);
  const wide = uy > .15 || uy < -.15, mid = wide ? ux / uy : 0, half = wide ? rm / abs(uy) : 0;
  for (let y = ya; y <= yb; y++) { const dy = y + .5 - ay, xs = wide ? max(xa, ceil(ax + dy * mid - half - .5)) : xa, xe = wide ? min(xb, floor(ax + dy * mid + half - .5)) : xb; for (let x = xs, p = y * w + xs; x <= xe; x++, p++) {
    const dx = x + .5 - ax, d = dy * ux - dx * uy; if (d > rm || d < -rm) continue; const u = dx * ux + dy * uy; let s = u * q, r = ra + dr * (s < 0 ? 0 : s > L ? L : s), e = r * r - d * d; if (e <= 0) continue; let Q = sqrt(e); s = (u + v * Q) * q; if (s < 0 || s > L) continue; r = ra + dr * s; e = r * r - d * d; if (e <= 0) continue; Q = sqrt(e);
    const z = az + (u * v + Q) * q; if (z > Z[p]) { const i = d / r, o = Q / r; Z[p] = z; NX[p] = (-uy * i - v * ux * o - g * ux * dr) * k; NY[p] = (ux * i - v * uy * o - g * uy * dr) * k; MT[p] = m; } } }
}
const ball = (x, y, z, r, m) => { at(x, y, z); disc(bx, by, bz, max(minR, r * SC * bf), m); };
const limb = (x, y, z, r, x1, y1, z1, r1, m) => { at(x, y, z); const a = bx, b = by, c = bz, d = max(minR, r * SC * bf); at(x1, y1, z1); const e = max(minR * .8, r1 * SC * bf); disc(a, b, c, d, m); rod(a, b, c, d, bx, by, bz, e, m); disc(bx, by, bz, e, m); };
const chain = (L, m, m2 = m) => { let a, b, c, d; for (let i = 0; i < L.length; i += 4) { at(L[i], L[i + 1], L[i + 2]); const r = max(minR * .8, L[i + 3] * SC * bf), o = i >> 2 & 1 ? m2 : m; if (i) rod(a, b, c, d, bx, by, bz, r, o); disc(bx, by, bz, r, o); a = bx; b = by; c = bz; d = r; } };
const hoop = (R, r, m, n = 12, k = 1) => { const L = []; for (let j = 0; j <= n; j++) { const a = j / n * 6.28319; L.push(sin(a) * R, cos(a) * R * k, 0, r); } chain(L, m); }; // a ring round the line of sight of aim()
function egg(x, y, z, rx, ry, rz, m, skin) { // a ball stretched along the three axes; skin(a, b, c): paint for a spot on it, 0 = its own
  at(x, y, z); const e = minR / bf / SC; rx = max(rx, e) * bf; ry = max(ry, e) * bf; rz = max(rz, e) * bf; const cx = bx, cy = by, cz = bz, Ux = X0 * rx, Uy = X1 * rx, Uz = X2 * rx, Vx = Y0 * ry, Vy = Y1 * ry, Vz = Y2 * ry, Wx = Q0 * rz, Wy = Q1 * rz, Wz = Q2 * rz;
  const hx = sqrt(Ux * Ux + Vx * Vx + Wx * Wx), hy = sqrt(Uy * Uy + Vy * Vy + Wy * Wy), xa = max(0, ceil(cx - hx - .5)), xb = min(w - 1, floor(cx + hx - .5)), ya = max(0, ceil(cy - hy - .5)), yb = min(h - 1, floor(cy + hy - .5)); if (xa > xb || ya > yb) return; mark(xa, ya, xb, yb);
  const u = 1 / (Ux * Ux + Uy * Uy + Uz * Uz), v = 1 / (Vx * Vx + Vy * Vy + Vz * Vz), o = 1 / (Wx * Wx + Wy * Wy + Wz * Wz), ux = Ux * u, uy = Uy * u, uz = Uz * u, vx = Vx * v, vy = Vy * v, vz = Vz * v, wx = Wx * o, wy = Wy * o, wz = Wz * o, A = uz * uz + vz * vz + wz * wz, q = 1 / A;
  for (let Y = ya; Y <= yb; Y++) { const dy = Y + .5 - cy; for (let X = xa, p = Y * w + xa; X <= xb; X++, p++) {
    const dx = X + .5 - cx, a = ux * dx + uy * dy, b = vx * dx + vy * dy, c = wx * dx + wy * dy, B = a * uz + b * vz + c * wz, D = B * B - A * (a * a + b * b + c * c - 1); if (D <= 0) continue; const t = (sqrt(D) - B) * q, z = cz + t; if (z <= Z[p]) continue;
    const i = a + uz * t, j = b + vz * t, k = c + wz * t, nx = i * ux + j * vx + k * wx, ny = i * uy + j * vy + k * wy, nz = i * uz + j * vz + k * wz, l = 1 / sqrt(nx * nx + ny * ny + nz * nz); Z[p] = z; NX[p] = nx * l; NY[p] = ny * l; MT[p] = skin ? skin(i, j, k) || m : m; } }
}
// bent sheets: wings, robes, sails. f(s, t, P) puts the spot for s, t (0 to 1) into P; m outside, back inside; round: the sides meet, as in a skirt
const VN = 1400, GX = new Float64Array(VN), GY = new Float64Array(VN), GZ = new Float64Array(VN), GA = new Float64Array(VN), GB = new Float64Array(VN), GC = new Float64Array(VN), P = [0, 0, 0];
function tri(a, b, c, m, back) {
  const xa = GX[a], ya = GY[a], xb = GX[b], yb = GY[b], xc = GX[c], yc = GY[c], S = (xb - xa) * (yc - ya) - (xc - xa) * (yb - ya); if (S < 1e-6 && S > -1e-6) return;
  const x0 = max(0, ceil(min(xa, xb, xc) - .5)), x1 = min(w - 1, floor(max(xa, xb, xc) - .5)), y0 = max(0, ceil(min(ya, yb, yc) - .5)), y1 = min(h - 1, floor(max(ya, yb, yc) - .5)); if (x0 > x1 || y0 > y1) return;
  const q = 1 / S, ix = (yc - ya) * q, iy = (xa - xc) * q, jx = (ya - yb) * q, jy = (xb - xa) * q, za = GZ[a], zb = GZ[b], zc = GZ[c];
  for (let y = y0; y <= y1; y++) { const py = y + .5 - ya, px = x0 + .5 - xa; let i = px * ix + py * iy, j = px * jx + py * jy; for (let x = x0, p = y * w + x0; x <= x1; x++, p++, i += ix, j += jx) { const l = 1 - i - j; if (i < -1e-6 || j < -1e-6 || l < -1e-6) continue; const z = l * za + i * zb + j * zc; if (z <= Z[p]) continue;
    const nx = l * GA[a] + i * GA[b] + j * GA[c], ny = l * GB[a] + i * GB[b] + j * GB[c], nz = l * GC[a] + i * GC[b] + j * GC[c]; Z[p] = z; if (nz < 0) { NX[p] = -nx; NY[p] = -ny; MT[p] = back; } else { NX[p] = nx; NY[p] = ny; MT[p] = m; } } }
}
function sheet(nu, nv, f, m, back = m, round = false) {
  const n = nv + 1; let k = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k++) { f(i / nu, j / nv, P); at(P[0], P[1], P[2]); GX[k] = bx; GY[k] = by; GZ[k] = bz; if (bx < x0) x0 = bx; if (bx > x1) x1 = bx; if (by < y0) y0 = by; if (by > y1) y1 = by; } if (x1 < 0 || y1 < 0 || x0 > w || y0 > h) return; mark(max(0, floor(x0)), max(0, floor(y0)), min(w - 1, ceil(x1)), min(h - 1, ceil(y1)));
  k = 0; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k++) { const a = i ? k - n : k, b = i < nu ? k + n : k, c = j ? k - 1 : round ? k + nv - 1 : k, d = j < nv ? k + 1 : round ? k - nv + 1 : k, ax = GX[b] - GX[a], ay = GY[b] - GY[a], az = GZ[b] - GZ[a], cx = GX[d] - GX[c], cy = GY[d] - GY[c], cz = GZ[d] - GZ[c], x = ay * cz - az * cy, y = az * cx - ax * cz, z = ax * cy - ay * cx, l = 1 / (sqrt(x * x + y * y + z * z) || 1); GA[k] = x * l; GB[k] = y * l; GC[k] = z * l; }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * n + j; tri(a, a + 1, a + n, m, typeof back === 'number' ? back : m); tri(a + 1, a + n + 1, a + n, m, typeof back === 'number' ? back : m); }
}
// ---------- light, then the pixel filter
let few = null; const FEW = () => { const T = new Uint32Array(32768); for (let i = 0; i < 32768; i++) { const r = (i & 31) * 8.2, g = (i >> 5 & 31) * 8.2, b = (i >> 10) * 8.2, y = .299 * r + .587 * g + .114 * b, q = round(sqrt(y / 255) * 8) / 8, Y = q * q * 255, u = round((r - y) * 1.12 / 22) * 22, v = round((b - y) * 1.12 / 22) * 22, f = t => max(0, min(255, round(t))), a = Y + u, d = Y + v; T[i] = (0xff000000 | f(d) << 16 | f((Y - .299 * a - .114 * d) / .587) << 8 | f(a)) >>> 0; } return T; };
// key: the light; sh: the colour of the shadows; rim: light from behind; low: glow from the ground; out: the outline; air: what far things fade into
const ENV = {
  hell: { key: [1.34, 1.02, .9], sh: [.42, .2, .46], rim: [255, 132, 40], back: .95, low: [255, 60, 60], up: .3, out: 0xff1c0412, air: [96, 16, 60] },
  deep: { key: [1.3, 1, .72], sh: [.46, .1, .14], rim: [255, 206, 70], back: 1, low: [255, 110, 20], up: .5, out: 0xff06020e, air: [90, 6, 10] },
  heaven: { key: [1.08, 1.04, .98], sh: [.52, .58, .9], rim: [255, 246, 214], back: .5, low: [255, 214, 190], up: .16, out: 0xff54281c, air: [150, 196, 255] },
  day: { key: [1.14, 1.06, .94], sh: [.5, .52, .74], rim: [255, 236, 190], back: .5, low: [255, 214, 150], up: .16, out: 0xff301418, air: [150, 180, 220] } };
let PX = new Uint32Array(1), PD = new Float32Array(1); const S = new Int32Array(8), SH = new Float32Array(8), R = new Int32Array(8);
function finish(dst, W, H, L, T, ss, e, o) {
  if (!few) few = FEW(); const n = w / ss, r = h / ss; if (PX.length < n * r) { PX = new Uint32Array(n * r * 2); PD = new Float32Array(n * r * 2); }
  let lx = o.lx * .82 + .001, ly = -.6, lz = .6; { const l = hypot(lx, ly, lz); lx /= l; ly /= l; lz /= l; } const hl = hypot(lx, ly, lz + 1), Hx = lx / hl, Hy = ly / hl, Hz = (lz + 1) / hl, lh = hypot(lx, ly), sx = lx / lh, sy = ly / lh, slope = lz / lh, u = K, fine = u / ss > 2.4;
  const ns = fine ? 7 : 0, sq = ss * ss; if (fine) { for (let j = 0; j < 7; j++) { const d = u * (.13 + .1 * j + .055 * j * j); S[j] = round(sx * d) + round(sy * d) * w; SH[j] = d * slope + u * .05; } for (let j = 0; j < 8; j++) R[j] = (round(cos(j * .785 + .3) * u * .42) + round(sin(j * .785 + .3) * u * .42) * w); }
  const [k0, k1, k2] = e.key, [s0, s1, s2] = e.sh, [r0, r1, r2] = e.rim, [g0, g1, g2] = e.low, [a0, a1, a2] = e.air, hz = o.haze || 0, bs = e.back, rx = o.lx < 0 ? -.8 : .8, dim = o.dim || 1, wh = w * h, rock = o.stone, xa = max(0, (xl / ss | 0) - 1), xb = min(n - 1, (xr / ss | 0) + 1), ya = max(0, (yl / ss | 0) - 1), yb = min(r - 1, (yr / ss | 0) + 1), thin = 1 / (u * .16), wide = 1 / (u * .5); let any = false;
  for (let Y = ya; Y <= yb; Y++) for (let X = xa, q = Y * n + xa; X <= xb; X++, q++) {
    let c = 0, top = -1e9, tp = 0, x = 0, y = 0, z = 0, mr = 0, mg = 0, mb = 0, sp = 0, gl = 0, m = 0; for (let j = 0, p = Y * ss * w + X * ss; j < ss; j++, p += w) for (let i = p; i < p + ss; i++) { const d = Z[i]; if (d < -1e8) continue; const a = NX[i], b = NY[i], f = 1 - a * a - b * b; m = MT[i]; if (rock && KEEP[m] !== 1) m = rock[KEEP[m] >> 1]; c++; x += a; y += b; if (f > 0) z += sqrt(f); mr += MR[m]; mg += MG[m]; mb += MB[m]; sp += MS[m]; gl += ME[m]; if (d > top) { top = d; tp = i; } }
    if (c * 2 < sq || !c) { PX[q] = 0; PD[q] = -1e9; continue; } any = true; PD[q] = top; if (c > 1) { const l = 1 / (sqrt(x * x + y * y + z * z) || 1), n = 1 / c; x *= l; y *= l; z *= l; mr *= n; mg *= n; mb *= n; sp *= n; gl *= n; }
    let sh = 0, ao = 0; if (fine) { for (let i = 0; i < ns; i++) { const a = tp + S[i]; if (a < 0 || a >= wh) break; const v = (Z[a] - top - SH[i]) * thin; if (v > sh && v < 14) sh = v > 1 ? 1 : v; } for (let i = 0; i < 8; i++) { const a = tp + R[i]; if (a < 0 || a >= wh) continue; const v = (Z[a] - top) * wide; if (v > .1) ao += v > 1 ? v > 5 ? .3 : 1 : v; } ao = ao > 5 ? 1 : ao / 5; }
    const lit = 1 - sh * .86, open = 1 - ao * .5; let k = (x * lx + y * ly + z * lz + .12) / .92; k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k) * lit;
    const br = 1 - z, side = x * rx - y * .35 + .1, rim = side > 0 ? br * br * side * bs * open : 0, low = y > 0 ? y * e.up * open : 0, od = open * dim; let s = sp ? x * Hx + y * Hy + z * Hz : 0; if (s > 0) { for (let t = MP[m]; t > 0; t--) s *= s; s *= sp * lit * 255; } else s = 0;
    const v = 1 - gl; let a = (mr * (s0 + (k0 - s0) * k) * od + (r0 * rim + g0 * low) * (.35 + mr * .0026) + s) * v + mr * gl, b = (mg * (s1 + (k1 - s1) * k) * od + (r1 * rim + g1 * low) * (.35 + mg * .0026) + s) * v + mg * gl, d = (mb * (s2 + (k2 - s2) * k) * od + (r2 * rim + g2 * low) * (.35 + mb * .0026) + s) * v + mb * gl;
    if (hz) { a += (a0 - a) * hz; b += (a1 - b) * hz; d += (a2 - d) * hz; } a = a > 255 ? 255 : a < 0 ? 0 : a; b = b > 255 ? 255 : b < 0 ? 0 : b; d = d > 255 ? 255 : d < 0 ? 0 : d; PX[q] = a | b << 8 | d << 16 | 0xff000000;
  }
  for (let y = yl; y <= yr; y++) Z.fill(-1e9, y * w + xl, y * w + xr + 1); // clean again for the next one
  if (!any) return; const th = u * .34, line = o.line === undefined ? 1 : o.line, out = e.out, or = out & 255, og = out >> 8 & 255, ob = out >> 16 & 255;
  for (let Y = ya; Y <= yb; Y++) { const yy = (Y + T) * W + L; for (let X = xa, q = Y * n + xa; X <= xb; X++, q++) { const c = PX[q], l = X > xa ? q - 1 : -1, g = X < xb ? q + 1 : -1, t = Y > ya ? q - n : -1, d = Y < yb ? q + n : -1;
    if (c) { let v = c; if (fine) { const z = PD[q] + th; if (l >= 0 && PD[l] > z || g >= 0 && PD[g] > z || t >= 0 && PD[t] > z || d >= 0 && PD[d] > z) { v = 0xff000000 | (c >> 16 & 255) * .5 << 16 | (c >> 8 & 255) * .46 << 8 | (c & 255) * .5; } } dst[yy + X] = few[(v >> 19 & 31) << 10 | (v >> 11 & 31) << 5 | v >> 3 & 31]; }
    else if (line && (l >= 0 && PX[l] || g >= 0 && PX[g] || t >= 0 && PX[t] || d >= 0 && PX[d])) { if (line >= 1) dst[yy + X] = out; else { const b = dst[yy + X], f = (x, y) => x + (y - x) * line | 0; dst[yy + X] = (0xff000000 | f(b >> 16 & 255, ob) << 16 | f(b >> 8 & 255, og) << 8 | f(b & 255, or)) >>> 0; } } } }
}
// o: x, y the spot on the picture, k pixels per unit, box [left, top, right, bottom] in units, yaw where it faces (0 = you), va, vp from where you look at it, far how far away it is, roll, lx where the light comes from (-1 left, 1 right), env, haze, line
function draw(dst, W, H, o, f) {
  if (!(o.k > 0)) return false; const k = o.k, ss = k < 2.2 ? 3 : k < 6 ? 2 : 1, near = 1 + 4 / max(12, o.far || 60), [l, t, r, b] = o.box, L = max(0, floor(o.x + l * k * near) - 2), T = max(0, floor(o.y + t * k * near) - 2), R = min(W, ceil(o.x + r * k * near) + 2), B = min(H, ceil(o.y + b * k * near) + 2); if (R - L < 2 || B - T < 2) return false;
  w = (R - L) * ss; h = (B - T) * ss; grow(w * h); xl = yl = 1e9; xr = yr = -1; K = k * ss; ox = (o.x - L) * ss; oy = (o.y - T) * ss; far = max(10, o.far || 60); minR = ss > 1 ? .55 * ss : .62; start(); if (o.roll) lean(o.roll); nod(o.vp || 0); turn((o.yaw || 0) + (o.va || 0));
  f(k < 2.6 ? 0 : k < 6 ? 1 : 2); if (xr >= 0) finish(dst, W, H, L, T, ss, ENV[o.env] || ENV.day, o); return true;
}
// ---------- cards: far figures are painted a few times per beat and shown again in between; those in the flock run in a loop and are painted only once
const cards = new Map(), NONE = { a: new Uint32Array(0), w: 0, h: 0, x: 0, y: 0 }, MOST = 4e6; let blank = new Uint32Array(1); // MOST: dots on one card; more can only be a mistake, and would fill the memory
const card = (id, o, f) => { // the same as draw, but on a card of its own; id: what makes it look the way it does
  let c = cards.get(id); if (!c) { if (cards.size > 3000) cards.clear(); const near = 1 + 4 / max(12, o.far || 60), [l, t, r, b] = o.box, x = ceil(-l * o.k * near) + 3, y = ceil(-t * o.k * near) + 3, W = x + ceil(r * o.k * near) + 3, H = y + ceil(b * o.k * near) + 3; if (!(o.k > 0 && W * H < MOST)) return NONE; if (blank.length < W * H) blank = new Uint32Array(W * H * 2); else blank.fill(0, 0, W * H); draw(blank, W, H, { ...o, x, y }, f);
    let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let j = 0, p = 0; j < H; j++) for (let i = 0; i < W; i++, p++) if (blank[p]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; y1 = j; } const w = max(0, x1 - x0 + 1), h = max(0, y1 - y0 + 1), a = new Uint32Array(w * h); for (let j = 0; j < h; j++) a.set(blank.subarray((j + y0) * W + x0, (j + y0) * W + x0 + w), j * w); c = { a, w, h, x: x0 - x, y: y0 - y }; cards.set(id, c); }
  return c; };
const show = (dst, W, H, c, x, y) => { const X = round(x) + c.x, Y = round(y) + c.y, a = max(0, -X), b = min(c.w, W - X); if (a >= b) return false; for (let j = max(0, -Y), e = min(c.h, H - Y); j < e; j++) for (let i = a, p = j * c.w + a, q = (j + Y) * W + X + a; i < b; i++, p++, q++) if (c.a[p]) dst[q] = c.a[p]; return true; };
return { draw, card, show, cards, keep, mat, push, pop, move, turn, nod, lean, size, aim, hoop, flip, ball, limb, chain, egg, sheet, ENV, get mats() { return mats; } };
})();
