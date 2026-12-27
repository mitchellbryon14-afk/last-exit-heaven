// Built-in song, beat detection for the player's own songs, and turning beats into corners.
const Song = {};
(() => {
const SR = 44100;
Song.rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hz = m => 440 * 2 ** ((m - 69) / 12);
// how busy each of the 80 bars is (0 rest .. 3 full): hell to bar 32, flight, earth 36-52, flight, heaven from 56
const BARS = [0,0,1,1, 1,1,2,2,2,2,2,3, 2,2,2,3,2,2,3,3, 1,1,1,2, 3,2,3,2,3,2,3,2, 1,1,1,1, 2,2,2,3,2,2,2,3, 3,2,3,3,2,3,3,3, 1,1,2,2, 2,2,3,3,2,3,3,3, 1,1,2,2, 3,3,3,3,3,2,3,3,3,3,2,0];
Song.builtin = { name: 'SINNERS IN 4TH GEAR', bpm: 150, offset: 0.05, beats: 320, bars: BARS, seed: 666, file: 'song.ogg', music: 0 };
const BARS2 = [0,0,1,1, 1,2,1,2,2,3,2,3, 2,2,3,2,2,3,2,3, 1,1,2,1, 3,2,3,3,2,3,3,2, 1,1,1,1, 2,2,3,2,2,3,2,3, 3,3,2,3,3,2,3,3, 1,1,2,2, 2,3,2,3,3,2,3,3, 1,1,2,2, 3,3,2,3,3,3,2,3,3,3,2,0];
Song.second = { name: 'SAINTS IN REVERSE', bpm: 160, offset: 0.05, beats: 320, bars: BARS2, seed: 777, file: 'song2.ogg', music: 1 };
// four more, only as sound files (made by `song workshop/compose.js`); the bars are laid out like the first two
Song.more = [
  { name: 'COWBELL CONFESSION', bpm: 140, seed: 888, file: 'song3.ogg', bars: [0,0,1,1, 1,1,2,1,2,2,2,3, 3,2,3,2,3,2,3,3, 1,1,1,2, 3,3,2,3,3,2,3,3, 1,1,1,1, 2,3,2,3,2,2,3,2, 3,2,3,3,2,3,3,3, 1,1,2,2, 3,2,3,2,3,3,2,3, 1,1,2,2, 3,3,2,3,3,3,3,2,3,3,2,0] },
  { name: "HEAVEN CAN'T BRAKE", bpm: 155, seed: 999, file: 'song4.ogg', bars: [0,0,1,1, 2,2,2,1,2,2,2,3, 2,3,2,2,3,2,3,2, 1,1,2,2, 2,3,3,2,3,3,2,3, 1,1,1,1, 2,2,2,3,2,3,2,2, 3,2,3,2,3,3,2,3, 1,1,2,2, 2,3,2,3,3,2,3,3, 1,1,2,2, 3,2,3,3,3,2,3,3,3,3,2,0] },
  { name: 'MIDNIGHT MASS TRANSIT', bpm: 122, seed: 1212, file: 'song5.ogg', bars: [0,0,1,2, 2,2,2,2,2,3,2,3, 3,2,3,3,2,3,3,3, 1,1,2,2, 3,3,3,2,3,3,3,3, 1,1,1,2, 2,3,3,2,3,2,3,3, 3,3,3,2,3,3,3,3, 1,2,2,2, 3,3,2,3,3,3,3,3, 1,1,2,2, 3,3,3,3,3,3,3,3,3,3,2,0] },
  { name: '174 ANGELS PER HOUR', bpm: 174, seed: 1740, file: 'song6.ogg', bars: [0,0,1,1, 1,1,1,2,1,2,1,2, 2,1,2,2,2,2,1,2, 1,1,1,1, 2,2,2,3,2,2,2,3, 1,1,1,1, 2,1,2,2,2,2,1,2, 2,2,3,2,2,2,2,3, 1,1,1,2, 2,2,2,3,2,2,3,2, 1,1,1,2, 2,3,2,2,3,2,2,3,2,3,2,0] }].map(m => ({ offset: 0.05, beats: 320, ...m }));
// chords and tunes of the two songs: hell, earth and heaven. HR ER VR: bass note and chord of each bar, HL EL VL: the tune in half beats, WH: what is whistled
const TUNES = [{ spb: .4, low: 1, high: 1.4983, bass: [.25, .5, .75], bassE: [.5, .75], lead: { type: 'sawtooth', det: [-14, 0, 13], f0: 5200, f1: 1500, q: 2 },
  HR: [[38, 62, 65, 69], [34, 58, 62, 65], [31, 58, 62, 67], [33, 57, 61, 64]], ER: [[38, 62, 65, 69], [41, 60, 65, 69], [36, 60, 64, 67], [31, 59, 62, 67]], VR: [[38, 62, 66, 69], [33, 61, 64, 69], [35, 59, 62, 66], [31, 59, 62, 67]],
  HL: [74,0,74,77,76,0,74,73, 74,0,70,0,69,0,0,0, 74,0,74,77,81,0,79,77, 76,0,77,76,73,0,0,0], EL: [74,0,69,74,77,0,74,0, 72,0,69,72,77,0,76,74, 76,0,72,76,79,0,76,74, 74,0,71,74,72,71,69,67], WH: [[81, 86], [84, 81], [79, 84], [83, 79]], VL: [78,0,78,81,86,0,85,81, 81,0,76,0,73,0,76,0, 78,0,78,83,86,0,83,81, 79,0,81,83,79,0,78,76]
}, { spb: .375, low: 1.1225, high: 1.3348, bass: [.5, .75], bassE: [.25, .5, .75], lead: { type: 'square', det: [-9, 8], f0: 4600, f1: 1100, q: 3 },
  HR: [[40, 64, 67, 71], [38, 62, 66, 69], [36, 60, 64, 67], [35, 59, 63, 66]], ER: [[40, 64, 67, 71], [36, 60, 64, 67], [31, 59, 62, 67], [38, 62, 66, 69]], VR: [[36, 60, 64, 67], [38, 62, 66, 69], [35, 59, 62, 66], [40, 59, 64, 67]],
  HL: [76,0,79,76,83,0,81,79, 78,0,74,78,81,0,79,78, 76,0,72,76,79,0,78,76, 75,0,71,75,78,0,0,0], EL: [76,0,71,76,78,79,78,76, 72,0,76,79,76,0,74,72, 74,0,71,74,79,0,78,79, 78,0,74,69,74,76,78,0], WH: [[83, 88], [84, 79], [83, 86], [81, 78]], VL: [79,0,76,79,84,0,83,79, 81,0,78,81,86,0,84,81, 83,0,78,83,86,0,83,78, 79,0,83,88,86,0,83,79]
}];
// song.ogg and song2.ogg are this, rendered once. Built in 4-bar pieces side by side, then glued and mastered.
Song.renderBuiltin = async (which = 0) => { const M = TUNES[which];
  const parts = await Promise.all([...Array(20).keys()].map(k => piece(k, M))), len = Math.ceil(SR * (320 * M.spb + 3)), O = new OfflineAudioContext(2, len, SR), B = O.createBuffer(2, len, SR);
  parts.forEach((p, i) => { const o = Math.round(i * 16 * M.spb * SR); for (let c = 0; c < 2; c++) { const d = B.getChannelData(c), q = p.getChannelData(c), n = Math.min(q.length, len - o); for (let j = 0; j < n; j++) d[o + j] += q[j]; } });
  const s = O.createBufferSource(), master = O.createGain(); s.buffer = B; master.gain.value = .3;
  const shape = O.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) cv[i] = Math.tanh((i / 1024 - 1) * 1.7) / Math.tanh(1.7); shape.curve = cv;
  const comp = O.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .12;
  s.connect(master).connect(comp).connect(shape).connect(O.destination); s.start(); return O.startRendering();
};
const piece = (k, M) => {
  const spb = M.spb, O = new OfflineAudioContext(2, Math.round(SR * (16 * spb + 3.2)), SR), r = Song.rng(7), T = b => .05 + (b - k * 16) * spb;
  const make = (sec, fn) => { const B = O.createBuffer(1, SR * sec | 0, SR), d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = fn(i / SR, i); return B; };
  const master = O.createGain(); master.connect(O.destination);
  const ir = O.createBuffer(2, SR * 2.2, SR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (r() * 2 - 1) * Math.exp(-i / SR * 2.8); }
  const verb = O.createConvolver(); verb.buffer = ir; const vg = O.createGain(); vg.gain.value = .3; verb.connect(vg).connect(master);
  const echo = O.createDelay(1); echo.delayTime.value = spb * .75; const fb = O.createGain(); fb.gain.value = .35; echo.connect(fb).connect(echo); const eg = O.createGain(); eg.gain.value = .28; echo.connect(eg).connect(master);
  const duck = O.createGain(); duck.connect(master); const wet = O.createGain(); wet.gain.value = .5; duck.connect(wet).connect(verb);
  let ph = 0;
  const kick = make(.36, t => { ph += 6.28319 * (47 + 230 * Math.exp(-t * 38)) / SR; return Math.tanh(4.2 * Math.sin(ph) * Math.exp(-t * 5.5)) * Math.min(1, (.36 - t) * 25) * .95; });
  const noise = make(1, () => r() * 2 - 1);
  const bell = make(3, t => { let s = 0; [[.5, .5, 1], [1, .9, 1.6], [1.19, .7, 1.9], [1.5, .4, 2.3], [2, .7, 2.6], [2.51, .3, 4], [3.01, .25, 5], [4.1, .2, 7]].forEach(([m, g, k]) => s += g * Math.sin(6.28319 * 293.66 * m * t) * Math.exp(-t * k)); return s * .24; });
  const play = (B, t, g, out = master, rate = 1) => { const s = O.createBufferSource(), v = O.createGain(); s.buffer = B; s.playbackRate.value = rate; v.gain.value = g; s.connect(v).connect(out); s.start(t); };
  const hiss = (t, g, type, fr, dec, q = 1) => { const s = O.createBufferSource(), v = O.createGain(), f = O.createBiquadFilter(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = fr; f.Q.value = q; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + dec); s.connect(f).connect(v).connect(master); s.start(t, r() * .7); s.stop(t + dec); };
  const synth = (t, m, dur, g, o) => {
    const v = O.createGain(), f = O.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f0, t); f.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + (o.att || .004)); v.gain.setValueAtTime(g, t + Math.max(o.att || .004, dur * .7)); v.gain.linearRampToValueAtTime(0, t + dur);
    for (const det of o.det) { const s = O.createOscillator(); s.type = o.type; s.frequency.value = hz(m); s.detune.value = det; s.connect(f); s.start(t); s.stop(t + dur + .01); }
    f.connect(v); v.connect(o.out || master); if (o.echo) v.connect(echo);
  };
  const { HR, ER, VR, HL, EL, WH, VL } = M;
  // somebody whistling: slides up into the note, then wavers
  const whistle = (t, m, dur, g) => { const f = hz(m), o = O.createOscillator(), v = O.createGain(), l = O.createOscillator(), d = O.createGain(); o.frequency.setValueAtTime(f * .93, t); o.frequency.exponentialRampToValueAtTime(f, t + .08); l.frequency.value = 5.6; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(f * .013, t + .35); l.connect(d).connect(o.frequency); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .06); v.gain.setValueAtTime(g, t + dur * .75); v.gain.linearRampToValueAtTime(0, t + dur); o.connect(v); v.connect(master); v.connect(echo); v.connect(wet); for (const x of [o, l]) { x.start(t); x.stop(t + dur + .02); } };
  for (let bar = k * 4; bar < Math.min(79, k * 4 + 4); bar++) {
    const b0 = bar * 4, heaven = bar >= 54, earth = bar >= 34 && !heaven, ch = (heaven ? VR : earth ? ER : HR)[bar % 4], tune = heaven ? VL : earth ? EL : HL, brk = [20, 32, 52, 64].some(b => bar >= b && bar < b + 4), intro = bar < 4;
    const drums = !brk && bar >= 2, lead = (bar >= 12 && bar < 20) || (bar >= 24 && bar < 32) || (bar >= 36 && bar < 52) || (bar >= 56 && bar < 64) || bar >= 68;
    if (bar % 4 === 0 || intro) play(bell, T(b0), intro || brk ? 1.1 : .6, master, heaven ? M.high : M.low);
    for (const m of ch.slice(1)) synth(T(b0), m, spb * 4, brk || intro ? .13 : .045, { type: 'sawtooth', det: [-11, 9], f0: brk ? 900 : 1300, f1: brk ? 2600 : 1500, att: .08, out: duck });
    for (let q = 0; q < 4; q++) {
      const t = T(b0 + q);
      if (drums) { play(kick, t, .72); duck.gain.setValueAtTime(.25, t); duck.gain.linearRampToValueAtTime(1, t + spb * .75); hiss(t + spb / 2, .22, 'highpass', 7500, .09); if (bar >= 4 && q % 2) hiss(t, .5, 'bandpass', 1900, .16, .8); if (bar >= 8) { hiss(t + spb / 4, .08, 'highpass', 9000, .04); hiss(t + spb * .75, .08, 'highpass', 9000, .04); } }
      else if (!intro) hiss(t, .14, 'bandpass', 2600, .1, 2);
      if (drums && bar >= 4) for (const s of earth ? M.bassE : M.bass) synth(t + s * spb, ch[0] + (s === .75 && bar % 2 ? 12 : 0), spb * .22, .34, { type: 'sawtooth', det: [0, 7], f0: 900, f1: 180, q: 5 });
      if (bar >= 8 || brk) for (let s = 0; s < 4; s++) synth(t + s * spb / 4, ch[1 + (q * 4 + s) % 3] + (s % 2 ? 24 : 12), spb * .2, brk ? .08 : .045, { type: 'square', det: [0], f0: 3200, f1: 900, echo: s === 2 });
      if (lead && earth) { for (const s of [0, 1]) { const n = tune[(bar % 4) * 8 + q * 2 + s]; if (n) { synth(t + s * spb / 2, n, spb * .85, .25, { type: 'sawtooth', det: [-7, 7], f0: 7000, f1: 380, q: 5, att: .002, echo: 1 }); synth(t + s * spb / 2, n - 12, spb * .6, .1, { type: 'square', det: [0], f0: 3000, f1: 300, q: 2 }); } } if (bar >= 44 && q % 2 === 0) whistle(t, WH[bar % 4][q / 2], spb * 1.9, .13); if (bar % 4 === 3 && q === 3) hiss(t + spb / 2, .8, 'highpass', 4200, .07); } // twanging guitar, a whistle later on, a crack of the whip
      else if (lead || (intro && bar > 1)) for (const s of [0, 1]) { const n = tune[(bar % 4) * 8 + q * 2 + s]; if (n) synth(t + s * spb / 2, n, spb * .46, intro ? .12 : .16, { ...M.lead, echo: 1 }); }
      if (bar >= 68) { const n = tune[(bar % 4) * 8 + q * 2]; if (n) synth(t, n + 12, spb * .9, .05, { type: 'sawtooth', det: [-9, 9], f0: 6000, f1: 2400, echo: 1 }); }
      if (brk) { const n = tune[(bar % 4) * 8 + q * 2]; if (n) play(bell, t, .75, master, hz(n) / 587.33); }
      if ([3, 23, 35, 55, 67].includes(bar)) for (let s = 0; s < 4; s++) hiss(t + s * spb / 4, .1 + .09 * q, 'bandpass', 1500 + 500 * q, .08);
    }
    if ([4, 12, 24, 36, 44, 56, 68].includes(bar)) hiss(T(b0), .5, 'highpass', 3500, 1.6);
  }
  if (k === 19) { play(bell, T(316), 1, master, M.high); play(kick, T(316), 1); }
  return O.startRendering();
};
// find tempo and first beat of any song
Song.analyse = async (buf, name) => {
  const sr = buf.sampleRate, L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, hop = Math.round(sr / 200), fps = sr / hop, n = Math.floor(L.length / hop);
  const lo = new Float32Array(n), hi = new Float32Array(n), en = new Float32Array(n); let z = 0; const k = 1 - Math.exp(-6.283 * 160 / sr);
  for (let i = 0; i < n; i++) { let s = 0, h = 0; for (let j = i * hop, e = j + hop; j < e; j++) { const x = (L[j] + R[j]) * .5; z += k * (x - z); s += z * z; h += (x - z) * (x - z); } lo[i] = Math.log(1e-5 + s / hop); hi[i] = Math.log(1e-5 + h / hop); en[i] = (s + h) / hop; if (i % 20000 === 0) await new Promise(q => setTimeout(q)); }
  const on = new Float32Array(n); let m = 0; for (let i = 2; i < n; i++) m += on[i] = Math.max(0, lo[i] - lo[i - 2]) + .5 * Math.max(0, hi[i] - hi[i - 2]); m /= n;
  const maxN = Math.min(n, fps * 150 | 0), ac = lag => { const a = lag | 0, f = lag - a; let v = 0; for (let i = 0; i + a + 1 < maxN; i += 1) v += (on[i] - m) * ((on[i + a] - m) * (1 - f) + (on[i + a + 1] - m) * f); return v / (maxN - a); };
  let best = 120, bv = -1e9; for (let b = 85; b < 180; b += .5) { const l = 60 / b * fps, v = (ac(l) + .6 * ac(l * 2) + .5 * ac(l * 4)) * Math.exp(-.5 * (Math.log2(b / 135) / .7) ** 2); if (v > bv) { bv = v; best = b; } }
  await new Promise(q => setTimeout(q));
  const sm = on.map((v, i) => v + .6 * ((on[i - 1] || 0) + (on[i + 1] || 0)));
  let bpm = best, off = 0; bv = -1;
  for (let b = best - .8; b <= best + .8; b += .02) { const l = 60 / b * fps; for (let p = 0; p < l; p += 1) { let v = 0; for (let x = p; x < maxN; x += l) v += sm[x | 0]; v /= maxN / l; if (v > bv) { bv = v; bpm = b; off = p; } } }
  if (Math.abs(bpm - Math.round(bpm)) < .06) bpm = Math.round(bpm);
  const spb = 60 / bpm; let offset = off / fps; const beats = Math.floor((buf.duration - offset) / spb / 4) * 4;
  // busy-ness per bar, and per half beat
  const nb = beats / 4, e = [], half = new Float32Array(beats * 2);
  for (let i = 0; i < nb; i++) { let s = 0, a = (offset + i * 4 * spb) * fps | 0, z = (offset + (i + 1) * 4 * spb) * fps | 0; for (let j = a; j < z && j < n; j++) s += en[j]; e.push(Math.sqrt(s / (z - a))); }
  for (let i = 0; i < half.length; i++) { const c = Math.round((offset + i * spb / 2) * fps); for (let j = c - 4; j <= c + 6; j++) half[i] = Math.max(half[i], on[j] || 0); }
  const srt = [...e].sort((a, b) => a - b), q = f => srt[Math.floor(f * (srt.length - 1))] || 0;
  const bars = e.map((v, i) => i < 1 || i >= nb - 1 || v < q(.95) * .08 ? 0 : v < q(.22) ? 1 : v < q(.6) ? 2 : 3);
  const hs = [...half].sort((a, b) => a - b);
  let seed = 0; for (const c of name) seed = seed * 31 + c.charCodeAt(0) | 0;
  return { name: name.replace(/\.[^.]+$/, '').replace(/[^\x20-\x7e]/g, '').toUpperCase().trim() || 'YOUR SONG', bpm, offset, beats, bars, half, halfMid: hs[hs.length >> 1] || 0, seed, custom: true };
};
const PAT = [
  [[]],
  [[[0], [2]], [[0], [2]], [[0, 2]]],
  [[[0], [1], [2], [3]], [[0], [1], [2], [3]], [[0, 1.5], [2], [3]], [[0], [1], [2, 1.25]]],
  [[[0], [.5], [1], [2], [3]], [[0], [1], [2], [2.5], [3]], [[0], [1], [1.5], [2], [3], [3.5]], [[0], [1], [2, 1.25]], [[0], [.5], [1], [2], [2.5], [3]]]];
Song.chart = (song, diff) => { // diff 0 easy, 1 normal, 2 hard
  const r = Song.rng(song.seed + diff * 99), notes = []; let dir = -1;
  song.bars.forEach((lv, bar) => {
    lv = Math.min(lv, diff + 1); if (diff === 2 && lv === 2 && r() < .75) lv = 3; if (diff === 0 && bar % 4 === 3 && lv) lv = 1;
    const set = PAT[lv]; for (const [q, hold] of set[r() * set.length | 0]) {
      const u = bar * 4 + q; if (u < 4) continue;
      if (song.half && q % 1 && song.half[u * 2] < song.halfMid) continue;
      const last = notes[notes.length - 1], tight = last && u - last.u - last.hold < .9;
      if (tight || r() > .16) dir = -dir;
      notes.push({ u, dir, hold: hold || 0, state: 0 });
    }
  });
  return notes;
};
})();
