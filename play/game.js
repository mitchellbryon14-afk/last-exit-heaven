(() => {
const K = Art.K, C = G.col, cv = document.getElementById('c'), cx2d = cv.getContext('2d'), fv = document.createElement('canvas'), fine2d = fv.getContext('2d'), file = document.getElementById('file');
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const LB = 22, CAMH = 3.2, SPACE = 16, DETOUR = 32, SECRET = .2, NEED = 60, LEVELS = ['EASY', 'NORMAL', 'HARD'], WIN = [.05, .1, .15];
const HV = { pit: C('#16020c'), ember: C('#ff5a14'), night: C('#1a0828'), moonLo: C('#e4cba4'), star: C('#fff3dc'), glow: C('#ff8a1c'), shade: C('#1c0a2c'), candleOff: C('#96465a'), rampLo: C('#f08a1c'), signOff: C('#3c1030'), blue: C('#1c78ff'), blueOff: C('#28204c'), smokeH: C('#c4617a'), cloudLo: C('#c4dcff'), beam: C('#ffe07a'), green: C('#7dffb0'),
  sk1: C('#4fbcb8'), sk2: C('#a3d2a6'), sk3: C('#ffdc92'), sk4: C('#ffb262'), corona: C('#ffe49a'), streak: C('#fff0cc'), streak2: C('#ffb79a'), far: C('#d9825a'), farHi: C('#f0a470'), farLn: C('#c46c48'), mesaHi: C('#d4582a'), mesaLn: C('#7c2612'), dirt: C('#e39355'), sand: C('#da6e3a'), sandLo: C('#b54c21'), crack: C('#3a3342'), bush: C('#8b9a4a'), bushLo: C('#586a30'),
  rock: C('#96381a'), rockHi: C('#e8854c'), wood: C('#3c2018'), wire: C('#33201f'), cactus: C('#8fd062'), bloom: C('#ff6aa4'), turq: C('#12a9a2'), silver: C('#fbf0d8'), dust: C('#eab888'), weed: C('#8a5c2c'), weedHi: C('#c89650'), signG: C('#0d7f4c'), signGo: C('#16382c'), sea: C('#1f7ad8'), seaHi: C('#4aa4f4'), land: C('#4cae50'), land2: C('#dcae5c') };
const RANK = { hell: 0, earth: 1, heaven: 2 }, LOOKS = { hell: 0, heaven: 1, earth: Art.looks > 3 ? 3 : 1 }; // her outfit in each world; 2 is the secret road. An older idol.js has no earth outfit
let W, H, S, img, buf, cx, yb, hy, F, Z0, TX, view, TY, PR = 0, tall = false, duo = null, who = 0, stacked = false, edge = [0, 0, 0, 0]; const GAP = 4; // duo: the two-player race (see 'two players'), who: whose half was touched last
// a phone gets its own look (see 'the phone look'); the PC look is untouched. LAST: the final stretch in which a coin swings out to its button
const PHONE = !!(window.PHONE || window.Phone) || matchMedia('(hover: none) and (pointer: coarse)').matches, LAST = 1.2, SIDE = { '-1': C('#12c2e6'), '1': C('#ff3a8c') }, SIDEHI = { '-1': C('#a4f3ff'), '1': C('#ffb4d6') }, SIDELO = { '-1': C('#0a3448'), '1': C('#4c0f2e') };
function layout() {
  const d = window.devicePixelRatio || 1, E = edge = window.EDGES ? window.EDGES() : [0, 0, 0, 0], w0 = Math.max(200, (innerWidth - E[1] - E[3]) * d), h0 = Math.max(200, (innerHeight - E[0] - E[2]) * d); stacked = !!duo && h0 > w0; const w = duo && !stacked ? w0 / 2 : w0, h = stacked ? h0 / 2 : h0;
  tall = h > w && !(duo && PHONE); S = Math.max(1, !PHONE ? Math.min(Math.round(h / 390), Math.floor(w / (duo ? 210 : 236))) : tall ? Math.min(Math.round(h / 480), Math.floor(w / 236)) : Math.min(Math.round(h / 270), Math.floor(w / (duo ? 250 : 400)))); W = Math.ceil(w / S); H = Math.ceil(h / S); if (stacked) H = Math.floor((h0 / S - GAP) / 2); else if (duo) W = Math.floor((w0 / S - GAP) / 2); const FW = duo && !stacked ? W * 2 + GAP : W, FH = stacked ? H * 2 + GAP : H;
  cv.width = FW; cv.height = FH; cv.style.width = FW * S / d + 'px'; cv.style.height = FH * S / d + 'px'; cv.style.left = E[3] + 'px'; cv.style.top = E[0] + 'px'; fv.id = 'd'; { const n = Art.idolGrid(S === 3 && !PHONE ? 3 : 2); fv.width = FW * n; fv.height = FH * n; fv.style.cssText = 'pointer-events:none;image-rendering:' + (S % n ? 'auto' : 'pixelated') + ';width:' + cv.style.width + ';height:' + cv.style.height + ';left:' + cv.style.left + ';top:' + cv.style.top; } if (!fv.parentNode) cv.after(fv); if (duo) { cx2d.fillStyle = '#0c0414'; cx2d.fillRect(0, 0, FW, FH); }
  img = cx2d.createImageData(W, H); buf = new Uint32Array(img.data.buffer); G.target(buf, W, H);
  cx = W >> 1; yb = H - (!PHONE ? 130 : tall ? 170 : Math.round(clamp(H * .34, 78, 96))); hy = Math.round(yb * .6); F = 205 * Math.min(yb, 330) / 240; TX = W < 300 ? 66 : 74; TY = yb; if (PHONE) { PR = tall ? 30 : 32; TX = cx - PR - (tall ? 10 : duo ? 16 : 28); TY = tall ? H - 76 : yb - 2; } Z0 = F * CAMH / (yb + 2 - hy);
  view = []; const top = 18; for (let y = 0; y < H; y++) { if (y < top) { view.push(W); continue; } const k = (y - top) / (yb - top), r = 14, q = y - top; let i = 3 + 15 * (1 - k); if (q < r) i += r - Math.sqrt(r * r - (r - q - .5) ** 2); view.push(Math.round(i)); }
}
addEventListener('resize', layout); layout();

// ---------- state
let actx = null, first, songs = [Song.builtin, Song.second, ...(Song.more || [])].filter(s => s && s.name).map((s, i) => ({ ...s, id: 'b' + (i + 1) })), pick = 0, begun = false, land = 0, RM = null, level = 1, offMs = 0, best = {}, look = 2, herAt = null; const LANDS = ['heaven', 'fantasy', 'future', 'oldpc'], bestId = (s, lv) => s.name + '/' + lv + (land ? '/' + LANDS[land] : ''), HOW = ['SMOOTH', 'PIXEL', 'RETRO', 'CHUNKY']; // how she is painted, idol.js does the work. RETRO until you choose another one; saved by name (the numbers of the first version are not a choice)
first = songs[0]; const pc = window.chrome && window.chrome.webview; let wide = false; // set only in the app window (app/source/LastExitHeaven.cs); wide = it fills the screen
const keep = () => { if (pc) pc.postMessage('save ' + JSON.stringify({ lastExit: localStorage.lastExit, lastExitShop: localStorage.lastExitShop })); }; // the app keeps the save in a file of its own
if (pc) { pc.addEventListener('message', e => { if (/^full /.test(e.data)) wide = e.data === 'full on'; }); pc.postMessage('hello'); }
const stored = () => { try { return JSON.parse(localStorage.lastExit || '{}') || {}; } catch (e) { return {}; } };
{ const s = stored(); level = s.level ?? 1; land = Math.max(0, LANDS.indexOf(s.world)); offMs = s.offMs || 0; best = s.best || {}; look = HOW.includes(s.look) ? HOW.indexOf(s.look) : 2; Art.idolLook(look); }
const persist = (list, made) => { for (const [k, v] of Object.entries(stored().best || {})) best[k] = Math.max(best[k] || 0, v); try { localStorage.lastExit = JSON.stringify({ level, world: LANDS[land], offMs, look: HOW[look], best, list: list || stored().list, made: made || stored().made }); keep(); } catch (e) {} };

// ---------- score bank. It has its own save slot and is read again before every change, so two open tabs can't undo each other's purchases.
const KINDS = ['car', 'wheel', 'nun', 'hair', 'dance', 'charm', 'pals'], FACED = ['nun', 'hair'], num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','), big = n => n < 1e8 ? num(n) : (n / 1e6).toFixed(n < 1e9 ? 1 : 0) + 'M', skinOf = (k, id) => Art.skins[k].find(s => s.id === id) || Art.skins[k][0];
let bank = null, shop = null, hits = [], page = null, card = null, wait = 0, toast = 0; // page: the list of challenges, card: a prize being handed over
// need: how much of it, tip: how to do it, sum: things that each count once, key: shares its number with another challenge, of: worked out on the spot. Add new ones at the end or in the middle, but never change an id: it is what the save remembers. Fourteen of them fill a page
const FEATS = [
  { id: 'songs', text: 'FINISH 5 SONGS', tip: 'ANY SONG, ANY LEVEL', need: 5 },
  { id: 'tracks', text: 'FINISH ALL 6 BUILT-IN SONGS', tip: 'THE SONGS THE GAME CAME WITH', need: 6, sum: ['s1', 's2', 's3', 's4', 's5', 's6'] },
  { id: 'tour', text: 'FINISH A SONG IN 3 LEVELS', tip: 'PICK THE LEVEL IN THE MENU', need: 3, sum: ['l0', 'l1', 'l2', 'l3'] },
  { id: 'combo', text: 'REACH A 100 COMBO', tip: '100 HITS WITHOUT A MISS', need: 100 },
  { id: 'row', text: '30 PERFECTS IN A ROW', tip: 'TAP RIGHT ON THE BEAT', need: 30 },
  { id: 'perfect', text: '150 PERFECTS IN ONE SONG', tip: 'TAP RIGHT ON THE BEAT', need: 150 },
  { id: 'drifts', text: 'FINISH 300 LONG DRIFTS', tip: 'HOLD ON UNTIL THE END', need: 300 },
  { id: 'roads', text: 'TAKE ALL 3 SIDE ROADS', tip: 'GO LEFT AS YOU PASS THE SIGN', need: 3, sum: ['r1', 'r2', 'r3'] },
  { id: 'shut', text: 'GET LOCKED OUT AT THE GATE', tip: 'REACH HEAVEN WITH FEW POINTS', need: 1 },
  { id: 'own', text: 'DRIVE YOUR OWN SONG TO HEAVEN', tip: 'ADD ONE IN THE PLAYLIST', need: 1 },
  { id: 'races', text: 'FINISH 3 TWO PLAYER RACES', tip: 'PICK 2 PLAYERS IN THE MENU', need: 3 },
  { id: 'rival', text: 'WIN A RACE BY 100,000 POINTS', tip: 'BOTH PLAYERS HAVE TO DRIVE', need: 1 },
  { id: 'shopper', text: 'OWN 15 THINGS FROM THE SHOP', tip: 'PRIZES DO NOT COUNT', need: 15, of: () => KINDS.reduce((a, k) => a + Art.skins[k].filter(s => s.price && bank.own[k]?.includes(s.id)).length, 0) },
  { id: 'grade', text: 'GET AN S GRADE', tip: 'NORMAL OR HARD, 1 MINUTE UP', need: 95, unit: '%' },
  // these came later
  { id: 'lost', text: 'LOSE A DOUBLE OR NOTHING', tip: 'THE BROKEN ROAD IN HEAVEN', need: 1 },
  { id: 'double', text: 'WIN A DOUBLE OR NOTHING', tip: 'FINISH THE NEXT SONG TOO', need: 1 },
  { id: 'twice', text: 'WIN 2 DOUBLES IN A ROW', tip: 'TAKE THE BROKEN ROAD AGAIN', need: 1 },
  { id: 'hard', text: 'REACH HEAVEN ON HARD', tip: 'A SONG OF 1 MINUTE OR MORE', need: 1 },
  { id: 'clean', text: 'FINISH A SONG WITHOUT A MISS', tip: 'NORMAL OR HARD, 1 MINUTE UP', need: 1 },
  { id: 'ace', text: 'NOT ONE MISS ON HARD', tip: 'A SONG OF 1 MINUTE OR MORE', need: 1 },
  { id: 'combo2', key: 'combo', text: 'REACH A 250 COMBO', tip: 'HARD, OR KEEP IT IN A DOUBLE', need: 250 },
  { id: 'million', text: '1,000,000 POINTS IN ONE DRIVE', tip: 'DOUBLE OR NOTHING HELPS', need: 1e6 },
  { id: 'total', text: '5,000,000 POINTS IN ALL', tip: 'ALL YOUR DRIVES TOGETHER', need: 5e6 },
  { id: 'nine', text: 'TAKE 9 DIFFERENT SIDE ROADS', tip: 'THERE ARE 3 IN EVERY LEVEL', need: 9, sum: ['r1h', 'r2h', 'r3h', 'r1f', 'r2f', 'r3f', 'r1u', 'r2u', 'r3u', 'r1p', 'r2p', 'r3p'] },
  { id: 'king', text: 'REACH THE DRAGON KING', tip: 'FANTASY: USE THE SECRET ROADS', need: 1 },
  { id: 'robot', text: 'REACH THE GIANT ROBOT', tip: 'FUTURE: USE THE SECRET ROADS', need: 1 },
  { id: 'pc', text: 'REACH GRANDPA PC', tip: 'OLD PC: USE THE SECRET ROADS', need: 1 },
  { id: 'throne', text: "REACH GOD'S THRONE", tip: 'EARN MORE ON SECRET ROADS', need: 1 },
  { id: 'god', text: "DRIVE GOD'S CAR", tip: 'ALL 3 ROADS AND MAX SCORE', need: 1 },
  // and these ten each hide hair that is not in the shop
  { id: 'levels', text: 'FINISH A SONG IN ALL 4 LEVELS', tip: 'PICK THE LEVEL IN THE MENU', need: 4, sum: ['l0', 'l1', 'l2', 'l3'] },
  { id: 'modes', text: 'FINISH A SONG IN EVERY MODE', tip: 'EASY, NORMAL AND HARD', need: 3, sum: ['m0', 'm1', 'm2'] },
  { id: 'encore', key: 'songs', text: 'FINISH 25 SONGS', tip: 'ANY SONG, ANY LEVEL', need: 25 },
  { id: 'slides', key: 'drifts', text: 'FINISH 1,000 LONG DRIFTS', tip: 'HOLD ON UNTIL THE END', need: 1000 },
  { id: 'maker', text: 'DRIVE TO A SONG YOU MADE', tip: 'THE MUSIC MAKER IN THE MENU', need: 1 },
  { id: 'girls', text: 'DRIVE WITH 8 DIFFERENT GIRLS', tip: 'FINISH A SONG WITH EACH', need: 8, of: () => Object.keys(bank.feat).filter(k => k.startsWith('g:')).length },
  { id: 'spoton', text: '2,000 PERFECTS IN ALL', tip: 'ALL YOUR DRIVES TOGETHER', need: 2000 },
  { id: 'row2', key: 'row', text: '60 PERFECTS IN A ROW', tip: 'TAP RIGHT ON THE BEAT', need: 60 },
  { id: 'twelve', text: 'TAKE ALL 12 SIDE ROADS', tip: 'THERE ARE 3 IN EVERY LEVEL', need: 12, sum: ['r1h', 'r2h', 'r3h', 'r1f', 'r2f', 'r3f', 'r1u', 'r2u', 'r3u', 'r1p', 'r2p', 'r3p'] },
  { id: 'ends', text: 'SEE ALL 4 GREAT ENDINGS', tip: 'GOD, DRAGON, ROBOT, GRANDPA', need: 4, sum: ['throne', 'king', 'robot', 'pc'] }
], LEAF = 14, reach = f => Math.min(f.need, f.of ? f.of() : f.sum ? f.sum.reduce((a, k) => a + (bank.feat[k] ? 1 : 0), 0) : bank.feat[f.key || f.id] || 0), done = id => { const f = FEATS.find(f => f.id === id); return !!f && reach(f) >= f.need; };
const prizes = id => KINDS.map(k => [k, Art.skins[k].find(s => s.secret === id)]).filter(q => q[1]), prize = id => prizes(id).pop(), gift = id => prizes(id).length > 1 ? "GOD'S CAR + " + (prizes(id).length - 1) + ' MORE' : prize(id)[1].name, owned = (k, s) => s.secret ? done(s.secret) : !s.price || bank.own[k].includes(s.id);
function openBank() {
  let b = bank; try { b = JSON.parse(localStorage.lastExitShop || 'null'); } catch (e) {}
  if (!b) b = { cash: Object.values(best).reduce((a, v) => a + v, 0) }; // first time: your best scores so far are the starting money
  let m = {}; try { m = JSON.parse(localStorage.lastExitFeats || '{}') || {}; } catch (e) {} // a second copy: a tab that still runs an older version of the game would drop what it doesn't know
  let d = {}; try { d = { dance: JSON.parse(localStorage.lastExitPacks || '{}') || {} }; } catch (e) {} // and a third for the dance packs: the version before them rewrites both of the others
  bank = { cash: Math.max(0, Math.round(+b.cash) || 0), own: { ...m.own, ...b.own }, wear: { ...m.wear, ...b.wear }, feat: {}, news: [] }; // kinds from a newer version than this one are kept as they are
  for (const f of [b.feat, m.feat]) for (const [k, v] of Object.entries(f || {})) bank.feat[k] = Math.max(bank.feat[k] || 0, +v || 0);
  if (!b.feat && !m.feat) { bank.feat.songs = Object.keys(best).length; if (done('songs')) bank.news.push('songs'); } // the songs you finished before there were challenges count too
  for (const id of b.news || []) if (done(id) && prize(id) && !bank.news.includes(id)) bank.news.push(id);
  for (const k of KINDS) bank.own[k] = [...new Set([Art.skins[k][0].id, ...[b, m].map(o => o.own?.[k]).concat([d[k]?.own]).filter(Array.isArray).flat()])];
  if (!bank.feat.v2) lookBack(); if (!bank.feat.v3) { bank.feat.v3 = 1; if (done('pc') && !bank.news.includes('pc')) bank.news.push('pc'); } // his challenge came a little later than he did
  if (!bank.feat.v4) { bank.feat.v4 = 1; for (const f of FEATS.slice(-10)) if (done(f.id) && !bank.news.includes(f.id)) bank.news.push(f.id); } // the same for the ten with the hair
  for (const k of KINDS) { const w = skinOf(k, b.wear?.[k] ?? m.wear?.[k] ?? d[k]?.wear); bank.wear[k] = owned(k, w) ? w.id : Art.skins[k][0].id; }
  Art.idolPacks = bank.own.dance;
}
function lookBack() { // once: the second fourteen challenges came later, so whatever the save still knows of older drives counts for them
  const F = bank.feat, had = 'songs combo roads own races lost double perfect grade hard clean million throne god'.split(' '); F.v2 = 1; for (const i of [1, 2, 3]) if (F['r' + i]) F['r' + i + 'h'] = 1;
  for (const k of Object.keys(best)) { const s = songs.findIndex(s => !s.custom && k.startsWith(s.name + '/')); F['l' + Math.max(0, LANDS.findIndex(l => k.endsWith('/' + l)))] = 1; if (s >= 0) F['s' + (s + 1)] = 1; }
  F.total = Math.max(F.total || 0, bank.cash + KINDS.reduce((a, k) => a + Art.skins[k].reduce((b, s) => b + (s.price && bank.own[k].includes(s.id) ? s.price : 0), 0), 0)); // all you have and all you spent
  for (const f of FEATS) if (!had.includes(f.id) && done(f.id) && !bank.news.includes(f.id)) bank.news.push(f.id);
}
const saveBank = () => { try { localStorage.lastExitShop = JSON.stringify(bank); localStorage.lastExitFeats = JSON.stringify({ own: bank.own, wear: bank.wear, feat: bank.feat }); localStorage.lastExitPacks = JSON.stringify({ own: bank.own.dance, wear: bank.wear.dance }); keep(); } catch (e) {} };
const put = (k, s) => { Art.skin[k] = s; if (k === 'nun') Art.idolWear?.(s); if (k === 'hair') Art.idolHair?.(s); }, dressUp = () => { for (const k of KINDS) put(k, skinOf(k, bank.wear[k])); };
openBank(); saveBank(); dressUp();
let mode = 'menu', row = 0, busy = '', note = '', noteT = 0, g, src = null, est = 0, t0 = 0, lastT = performance.now(), clickRows = [], fx = null, amp = null, awake = document.hasFocus(), naps = 0, manual = false;
let held = { '-1': false, '1': false };
function newRun(song, lv, auto) {
  if (g && (g.long || g.fine) && !g.demo && !g.auto) feats({}, drifted()); // you left before the end: the long drifts you finished and your perfects still count
  weather(); hush(); Art.idolCrack?.(1);
  let notes = Song.chart(song, lv); const B = song.beats, short = B < 192, grid = short ? 8 : 16, exits = [];
  // three ways up, and two jumps to heaven: hell to earth, earth to heaven. The third is a second chance. A very short song only has room for one jump, straight to heaven.
  for (const f of B < 96 ? [.5] : short ? [.34, .66, .85] : [.4, .65, .85]) { const e = Math.round(B * f / grid) * grid; if (e >= 32 && e + SPACE + 16 <= B && (!exits.length || e >= exits[exits.length - 1] + SPACE + (short ? 16 : 24))) exits.push(e); }
  // a turn-off before each exit, while still in hell. A HELL / HEAVEN sign stands over it, but no message: steer left as the sign passes over you, in a short rest between the drifts.
  // It leads deeper into hell for double points and, if the song is long enough, puts the jump off.
  const turns = exits.map((e, i) => { const late = e + DETOUR, fits = late + SPACE + 32 <= B && !(exits[i + 1] - late < SPACE + 24), u = e - (fits || e < 64 ? 32 : 48), to = fits ? late : e; return { i, u, to, n: to - 16 - u, on: 0, st: 'hell', min: i ? exits[i - 1] + 8 : 12 }; }).filter(t => t.u >= t.min);
  for (const t of turns) { notes = notes.filter(o => o.u + o.hold < t.u - .6 || o.u > t.u + .6); for (const o of notes) if (o.u > t.u && o.u < t.u + 3.6) { o.cut = t; if (o.u < t.u + 2.4) o.dir = 1; } } // the main road bends right there, so the two roads split instead of crossing
  g = { all: notes, turns, fork: null, relFix: 0, hot: null, heat: 0, extra: 0, song, lv, auto, notes, spb: 60 / song.bpm, exits, jumps: [], worlds: exits.length > 1 ? ['hell', 'earth', 'heaven'] : ['hell', 'heaven'], asked: -1, u: 0, slip: 0, slipT: 0, slipHold: 0, wheel: 0, lat: 0, latV: 0, miss: 0, combo: 0, max: 0, score: 0, grace: 20, cnt: [0, 0, 0, 0], active: null, parts: [], pops: [], flash: 0, bell: 0, bellV: 0, first: 0, kph: 0, ban: '', banT: 0, tgt: { '-1': 0, '1': 0 }, love: 0, cheer: 0, pot: 0, pc: 0, side: 0, did: {}, small: !lv || B * 60 / song.bpm < 60, end: '', step: 0 };
  buildPath(); goals();
}
// the second bonus road: on earth a dirt road leaves to the left, into an old western town. Same rule as in hell: steer left as its sign passes over you
const townPlan = (ex, B, from) => { // from = the beat we land on earth, or miss an exit there
  const j = ex.findIndex(e => e > from + 4), u = from + 16; let to = 0, n = 0;
  if (j < 0) n = B - 4 - u; else for (const need of [64, 56, 48]) { const e = Math.max(ex[j], from + need); if (e + SPACE + 16 <= B) { to = e; n = e - 16 - u; break; } } // the jump to heaven waits if it has to
  return n < 16 ? null : { j, u, to, n: Math.min(48, n) };
};
function townTurn(from) {
  const p = townPlan(g.exits, g.song.beats, from); if (!p) return; const { j, u, to, n } = p, t = { i: j, u, to, n, on: 0, st: 'earth', k0: Math.floor(u * PS), k1: Math.floor((u + n) * PS) }, clear = o => o.state || o.u + o.hold < u - .6 || o.u > u + .6;
  g.all = g.all.filter(clear); g.notes = g.notes.filter(clear); for (const o of g.notes) if (o.u > u && o.u < u + 3.6) { o.cut = t; if (o.u < u + 2.4) o.dir = 1; } // a rest for the turn, then the main road bends right
  settle(t); g.turns.push(t); buildPath();
}
const SIGN = .25; // the HELL / HEAVEN sign stands this many beats past the turn's own beat, so it leaves the windscreen exactly on it
const PO = 160, PS = 8; // path table: 8 steps per beat, starting 20 beats early
let PX, PZ, TH, SL, objs;
function lay(flip) { // heading and position of the road; flip = that hidden turn laid out the other way
  const n = PO + (g.song.beats + 56) * PS, k = new Float64Array(n), PX = new Float64Array(n), PZ = new Float64Array(n), TH = new Float64Array(n), SL = new Float64Array(n);
  const takes = t => !!t.on !== (t === flip), list = g.all.filter(o => !(o.cut && takes(o.cut))); for (const t of g.turns) if (takes(t)) list.push({ u: t.u, dir: -1, hold: 2, turn: 1 }); list.sort((a, b) => a.u - b.u);
  list.forEach((o, i) => { const nx = list[i + 1], pv = list[i - 1], gap = Math.min(nx ? nx.u - o.u : 2, pv ? o.u - pv.u : 2, 2), A = (o.turn ? 1.5 : o.hold ? .5 + .28 * o.hold : .5 + .22 * gap) * o.dir, c = o.u + (o.turn ? 1.6 : o.hold / 2 + .28), w = o.turn ? .5 : .34 * Math.min(gap, 1.2) + o.hold * .3; let sum = 0; const a = Math.floor((c - w * 3) * PS), b = Math.ceil((c + w * 3) * PS), v = []; for (let j = a; j <= b; j++) { const x = (j / PS - c) / w, q = Math.exp(-.5 * x * x); v.push(q); sum += q; } v.forEach((q, j) => { const m = PO + a + j; if (m >= 0 && m < n) k[m] += A * q / sum; }); });
  for (let i = 1; i < n; i++) { TH[i] = TH[i - 1] + k[i]; PX[i] = PX[i - 1] + Math.sin(TH[i]) * LB / PS; PZ[i] = PZ[i - 1] + Math.cos(TH[i]) * LB / PS; }
  let s = 0; const R = 56; for (let i = -R; i < n; i++) { s += TH[Math.min(n - 1, i + R)] - TH[Math.max(0, i - R)]; if (i >= 0) SL[i] = s / (2 * R); }
  return [PX, PZ, TH, SL];
}
const onPath = (p, fn) => { const m = [PX, PZ, TH, SL]; [PX, PZ, TH, SL] = p; try { fn(); } finally { [PX, PZ, TH, SL] = m; } };
function buildPath() { // again when a hidden turn is found or passed; the sun glides to its new spot instead of jumping
  const rel = () => at(TH, g.u) - at(SL, g.u), old = TH && g.u > 0 ? rel() : null; [PX, PZ, TH, SL] = lay(); if (old !== null) g.relFix += old - rel();
  const t = g.turns.find(t => !t.dead && g.u < t.u + 8); g.fork = t ? { t, path: lay(t) } : null;
  objs = new Map(); const put = (u, o) => { const i = Math.floor(u * PS); if (!objs.has(i)) objs.set(i, []); objs.get(i).push({ ...o, u }); };
  g.notes.forEach(o => { put(o.u + 14 / LB, { k: 'post', n: o, side: o.dir }); if (o.hold) put(o.u + o.hold + 14 / LB, { k: 'post', n: o, side: o.dir, end: 1 }); });
  g.exits.forEach((e, i) => put(e - 5, { k: 'gantry', i })); g.turns.forEach(t => put(t.u + SIGN, { k: 'gantry', turn: t }));
}
function takeTurn(t) { // found it
  if (live()) { const r = { hell: 'r1', earth: 'r2', heaven: 'r3' }[t.st]; feats({ [r]: 1, [r + 'hfup'[land]]: 1 }); }
  const town = t.st === 'earth'; g.did[t.st] = t.on = 1; t.base = g.extra; t.from = g.u; g.hot = t; if (t.to) { g.exits[t.i] = t.to; if (town) g.exits.forEach((e, i) => { if (i > t.i && e < t.to + 24) g.exits[i] = 1e9; }); } for (const x of g.turns) if (!x.on && x.u < t.to + 8) x.dead = 1; g.notes = g.notes.filter(o => o.cut !== t || o.state); buildPath();
  g.slipT = -1; g.slipHold = 2.6; g.tgt[-1] = 1; smile('smug', 2); g.love = 0; earn(500 * mult()); g.pot += 500 * streak(g.pc) * (twice() ? 2 : 1); spark(cx - TX, TY, 16); if (t.st === 'heaven') return takeRuin(); g.flash = town ? .3 : .5; g.flashC = town ? RM ? RM.dust : HV.dust : Art.pal.deep.tree; banner(RM ? RM.say[town ? 'town' : 'deep'] : town ? 'DIRT ROAD! TOWN X2 POINTS' : 'SECRET TURN! HELL X2 POINTS'); if (town) { blip(2600, .42, .09, 'sine', 420); blip(190, .16, .2, 'square', 60); return; } blip(110, .7, .22, 'sawtooth', 38); blip(330, .5, .06, 'square', 990);
}
const secret = u => { const st = stage(g.u), t = g.turns.find(t => t.st === st && !t.on && !t.dead && Math.abs(u - t.u) * g.spb <= (t.st === 'heaven' ? .35 : SECRET)); if (t) takeTurn(t); return t; };
const at = (T, u) => { const x = clamp(u * PS + PO, 0, T.length - 1.001), i = x | 0; return T[i] + (T[i + 1] - T[i]) * (x - i); };
const jump = () => g.jumps[g.jumps.length - 1], exitU = () => g.jumps.length ? jump().u : 1e9; // the last jump taken, or about to be taken
const stage = u => { let st = 'hell'; for (const j of g.jumps) if (u >= j.u) st = u < j.u + SPACE ? 'space' : j.to; return st; };
const form = () => { let f = 0; for (const j of g.jumps) f = mix(f, RANK[j.to], ease((g.u - j.u - 4) / 5)); return ruin() ? mix(f, 0, ease((g.u - g.hot.cliff + 10) / 9)) : f; }; // the driver changes in mid-air: 0 demon, 1 human, 2 angel
const inTown = () => !!g.hot && g.hot.st === 'earth', ruin = () => !!g.hot && g.hot.st === 'heaven', twice = () => g.hot && g.hot.st !== 'heaven', hotName = () => inTown() ? called('town') + ' X2' : ruin() ? tall ? 'X2 OR 0' : 'DOUBLE OR NOTHING' : called('deep') + ' X2'; // in the ruins single points stay as they are: the whole score doubles at the end
const called = st => RM ? RM.names[st] : { deep: 'HELL' }[st] || st.toUpperCase(); // what a road is called in this level
const palOf = st => st === 'heaven' && g.hot ? Art.pal.fallen : st === 'hell' && g.hot ? Art.pal.deep : Art.pal[st];
const mult = () => (1 + Math.min(3, g.combo >> 4)) * (twice() ? 2 : 1), earn = n => { g.score += n; if (twice()) { g.extra += n / 2; g.side += n / 2; g.hot.got = (g.hot.got || 0) + n / 2; } };
const rampY = u => { const e = exitU(), q = clamp((u - e + 3.5) / 3.5); return u > e ? 0 : 13 * q * q; };

// ---------- sound
function audio() { if (!actx) { actx = new AudioContext({ latencyHint: 'interactive' }); const B = actx.createBuffer(1, actx.sampleRate, actx.sampleRate), d = B.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = actx.createBufferSource(), f = actx.createBiquadFilter(), v = actx.createGain(); s.buffer = B; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 5; v.gain.value = 0; s.connect(f).connect(v).connect(actx.destination); s.start(); fx = { v, f }; } if (actx.state !== 'running' && mode !== 'pause') actx.resume().catch(() => {}); }
const blip = (...a) => { if (mode === 'play') tone(...a); };
function tone(freq, dur, vol, type = 'triangle', to = freq, at = 0) { if (!actx || actx.state !== 'running') return; const t = actx.currentTime + at, o = actx.createOscillator(), v = actx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + dur); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(v).connect(actx.destination); o.start(t); o.stop(t + dur); }
const decode = (C, d) => window.Decode ? window.Decode(C, d) : C.decodeAudioData(d); // iphone.js has a reader of its own
const prepare = (s = songs[pick]) => s.job || (s.job = (async () => { let b; if (s.custom) { const d = await disk.sound(s.id).catch(() => null); if (d) b = await decode(new OfflineAudioContext(2, 1, 44100), d).catch(e => { if (!s.made) throw e; }); if (!b) { if (!s.made) throw Error('gone'); b = await Maker.render(s.made); const { job, buffer, ...m } = s; disk.put(m, Maker.wav(b)).catch(() => {}); } } else try { const r = await fetch(s.file); if (!r.ok) throw 0; b = await decode(new OfflineAudioContext(2, 1, 44100), await r.arrayBuffer()); } catch (e) { if (s.music === undefined) throw e; b = await Song.renderBuiltin(s.music); } s.buffer = b; spare(); return b; })());
const spare = more => { const need = [more, songs[pick], ...(g ? [g.song, nextSong(g.song)] : [])]; for (const s of songs) if (s.buffer && !need.includes(s) && (s.file || s.kept)) s.buffer = s.job = null; };
function nextLook() { tease(['tongue', 'happy', 'cat', 'wink'][look]); look = (look + 1) % HOW.length; Art.idolLook(look); persist(); say('HER LOOK: ' + HOW[look]); tone(520 + look * 90, .05, .05); }
function say(s) { note = s; noteT = 4; }
const bufOf = s => s.buffer, lag = () => actx.outputLatency || actx.baseLatency || 0;
function playSong(song, when, at, vol) { // from `at` seconds into the song; joining halfway fades in
  src = actx.createBufferSource(); src.buffer = bufOf(song); amp = actx.createGain(); amp.gain.value = at ? 0 : vol; if (at) amp.gain.setTargetAtTime(vol, when, .15);
  src.connect(amp).connect(actx.destination); src.start(when, at); t0 = when - at;
}
// menu music: the picked song plays while the game has focus, and the drive behind the menu keeps time with it
function tune() {
  const b = bufOf(g.song); if (src || busy || page && page.make || !awake || !b || !actx || actx.state !== 'running') return;
  if (est < .3) { est = -.05 - lag(); playSong(g.song, actx.currentTime + .05, 0, .6); } else if (est < b.duration - .5) playSong(g.song, actx.currentTime + .05, est + lag() + .05, .6);
}
async function drive() {
  if (busy) return; audio(); const song = songs[pick];
  if (!bufOf(song)) { busy = 'WARMING UP ENGINE'; try { await prepare(song); } catch (e) { song.job = null; busy = ''; say('SOUND ENGINE FAILED'); return; } busy = ''; }
  stopSrc(); if (!duo) dressUp(); both(() => newRun(song, level, false)); playSong(song, actx.currentTime + 1.2, 0, song.custom ? .8 : .85); mode = 'play'; est = -1.2; lastT = performance.now();
}
function stopSrc() { if (src) { const t = actx.currentTime; try { amp.gain.cancelScheduledValues(t); amp.gain.setTargetAtTime(0, t, .015); src.stop(t + .12); } catch (e) {} src = null; } if (fx) fx.v.gain.value = 0; }
// your own songs stay on this device: the file itself and the beat that was found in it. window.SONGDB: another drawer, for trying things out
const disk = (() => { let db = null; const open = () => db || (db = new Promise((ok, no) => { const q = indexedDB.open(window.SONGDB || 'lastExit', 1); q.onupgradeneeded = () => { for (const n of ['meta', 'sound']) q.result.createObjectStore(n, { keyPath: 'id' }); }; q.onsuccess = () => ok(q.result); q.onerror = () => { db = null; no(q.error); }; }));
  const run = async (how, names, fn) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(names, how), r = fn(n => t.objectStore(n)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); }, both = ['meta', 'sound'];
  return { all: () => run('readonly', ['meta'], o => o('meta').getAll()), sound: id => run('readonly', ['sound'], o => o('sound').get(id)).then(r => r && r.data), put: (m, data) => run('readwrite', both, o => { o('meta').put(m); o('sound').put({ id: m.id, data }); }), drop: id => run('readwrite', both, o => { for (const n of both) o(n).delete(id); }) }; })();
// the order is part of the save. A song that is not here at the moment (still loading) keeps its place
const listed = () => stored().list || {}, saveList = gone => { const was = listed().order || [], order = songs.map(s => s.id); was.forEach((id, i) => { if (id === gone || order.includes(id)) return; let j = i - 1; while (j >= 0 && !order.includes(was[j])) j--; order.splice(j < 0 ? 0 : order.indexOf(was[j]) + 1, 0, id); }); persist({ order, pick: songs[pick].id }); };
function arrange() { const { order = [], pick: id } = listed(), was = songs[pick], at = s => { const i = order.indexOf(s.id); return i < 0 ? 1e4 : i; }; songs = songs.map((s, i) => [at(s), i, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]); const i = songs.findIndex(s => s.id === id); pick = i >= 0 && mode === 'menu' ? i : songs.indexOf(was); }
const recall = () => disk.all().catch(() => []).then(L => { const was = songs[pick]; for (const [id, m] of Object.entries(stored().made || {})) if (!L.some(q => q.id === id)) L.push({ ...Maker.song(m.d, m.name), id }); // only the squares are left: the sound is mixed again when it is needed
  for (const m of L) if (!songs.some(s => s.id === m.id)) songs.push({ ...m, custom: true, kept: true }); arrange(); if (mode === 'menu' && songs[pick] !== was) menuRun(); }).catch(() => {});
async function addSongs(files) {
  files = [...files].filter(Boolean); if (!files.length || busy) return; audio(); awake = true; const all = files.length, got = []; let bad = '', loose = 0;
  for (let i = 0; i < all; i++) { const f = files[i]; busy = (all > 1 ? i + 1 + ' OF ' + all + ': ' : '') + 'FINDING THE BEAT';
    try { const raw = await f.arrayBuffer(), b = await decode(actx, raw.slice(0)); if (b.duration < 20) throw Error('NEEDS 20+ SECONDS'); const s = await Song.analyse(b, f.name), k = songs.findIndex(x => x.custom && x.name === s.name); s.id = k >= 0 ? songs[k].id : 'u' + Date.now().toString(36) + i; s.sec = b.duration;
      try { await disk.put({ ...s }, raw); s.kept = true; } catch (e) { loose++; } s.buffer = b; if (k >= 0) songs[k] = s; else songs.push(s); got.push(s); spare(got[0]); }
    catch (e) { bad = /20\+/.test(e.message) ? 'SONG TOO SHORT (20 SEC MIN)' : "CAN'T READ THAT FILE"; } }
  busy = ''; if (got.length) { pick = songs.indexOf(got[0]); row = 0; if (page && page.list) { page.row = pick; page.see = 1; page.btn = -1; } saveList(); try { navigator.storage?.persist?.(); } catch (e) {} }
  say(loose ? 'NO ROOM TO KEEP IT FOR NEXT TIME' : bad ? (all > 1 ? got.length + ' OF ' + all + ' ADDED' : bad) : all > 1 ? all + ' SONGS ADDED' : 'BEAT FOUND: ' + got[0].bpm.toFixed(got[0].bpm % 1 ? 1 : 0) + ' BPM'); if (got.length && mode === 'menu') menuRun();
}
const loadFile = f => addSongs([f]);
file.multiple = true; file.onchange = () => { const L = [...file.files]; file.value = ''; addSongs(L); };
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); if (mode === 'menu' && !duo) addSongs(e.dataTransfer.files); });
function menuRun() { if (duo) return lobbyRun(); stopSrc(); const s = songs[pick]; if (begun && !bufOf(s)) prepare(s).catch(() => { s.job = null; if (s.custom) say("CAN'T FIND THAT SONG ANY MORE"); }); newRun(s, 1, true); g.demo = true; est = 0; }
const MENU = ['drive', 'world', 'duo', 'shop', 'feats', 'song', 'list', 'make', 'level', 'timing', ...(pc ? ['full', 'quit'] : [])], trying = () => Art.skins[KINDS[shop.cat]][shop.sel[shop.cat]], LOOKT = 2.8;
const showing = () => page && page.make && !card ? 1.4 : card ? card.k === 'nun' && card.t > .3 ? card.t : -1 : shop ? KINDS[shop.cat] === 'nun' ? shop.t : -1 : page && page.k === 'nun' ? page.t : -1, peek = () => { if (page && page.make && !card) return [0, LOOKS.earth, 1][page.part]; const t = showing(); return t < 0 ? -1 : [0, 2, LOOKS.earth, 1][Math.floor(t / LOOKT) % 4]; }; // shows her four outfits in turn
// in the DANCE tab she shows the moves of a pack, one after the other
function demo() {
  const s = shop && mode === 'menu' && KINDS[shop.cat] === 'dance' && trying(); if (!s) return null; const id = s.id + (s.id === 'mix' ? bank.own.dance.length : ''); if (shop.demo?.id === id && shop.demo.run === g) return shop.demo;
  const m = s.id === 'mix' ? Art.skins.dance.filter(q => q.moves && owned('dance', q)).flatMap(q => q.moves) : s.moves || []; return shop.demo = { id, run: g, moves: m.length ? m : ['home'], spins: s.spins, from: Math.ceil(g.u) };
}
const packSay = s => s.id === 'mix' && bank.own.dance.length < 2 ? 'BUY A PACK FIRST' : s.say;
function openShop() { openBank(); dressUp(); shop = { cat: 0, row: 1, t: 0, say: '', sayT: 0, sel: KINDS.map(k => Art.skins[k].indexOf(skinOf(k, bank.wear[k]))) }; }
function shutShop() { shop = null; openBank(); dressUp(); row = MENU.indexOf('shop'); }
function tab(i) { const k = KINDS[shop.cat]; if (!owned(k, trying()) && trying().secret) { put(k, skinOf(k, bank.wear[k])); shop.sel[shop.cat] = Art.skins[k].indexOf(Art.skin[k]); } shop.cat = (i + KINDS.length) % KINDS.length; shop.t = shop.sayT = shop.per = 0; shop.demo = null; tone(420, .05, .05); }
function tryOn(i) { const k = KINDS[shop.cat], L = Art.skins[k], n = (i + L.length) % L.length, s = L[n]; shop.sel[shop.cat] = n; veil(k, s); shop.sayT = 0; tone(620, .05, .05); openBank(); if (owned(k, s)) { bank.wear[k] = s.id; saveBank(); } }
const browse = dx => tryOn(shop.sel[shop.cat] + dx);
function buy() {
  const k = KINDS[shop.cat], s = trying(); openBank(); if (owned(k, s)) return; if (s.secret) { shop.say = 'A CHALLENGE PRIZE'; shop.sayT = 2; tone(160, .22, .12, 'square', 70); return; }
  if (bank.cash < s.price) { shop.say = 'NEED ' + num(s.price - bank.cash) + ' MORE'; shop.sayT = 2; tone(160, .22, .12, 'square', 70); return; }
  const had = done('shopper'); bank.cash -= s.price; bank.own[k].push(s.id); bank.wear[k] = s.id; if (!had && done('shopper')) bank.news.push('shopper'); saveBank(); shop.say = 'IT\'S YOURS!'; shop.sayT = 2; g.cheer = 3; g.love = 3; for (const d of [-1, 1]) spark(cx + d * TX, TY, 16); [660, 880, 1320].forEach((f, i) => tone(f, .16, .1, 'triangle', f, i * .08));
}
function shopNav(c) { const q = shop; if (FACED.includes(KINDS[q.cat]) && q.row === 1 && q.per && (c === 'up' || c === 'down')) { const i = q.sel[q.cat], n = Art.skins[KINDS[q.cat]].length, j = i + (c === 'up' ? -q.per : q.per); if (j >= 0 && (i / q.per | 0) < ((n - 1) / q.per | 0) + (c === 'up' ? 1 : 0)) return tryOn(Math.min(j, n - 1)); }
  if (c === 'up') q.row = (q.row + 2) % 3; else if (c === 'down') q.row = (q.row + 1) % 3; else if (c === 'left' || c === 'right') { const d = c === 'left' ? -1 : 1; if (q.row) browse(d); else tab(q.cat + d); } else if (c === 'back' || q.row === 2) shutShop(); else if (q.row) buy(); else q.row = 1; }
function toMenu() { Maker.stop(); shop = page = card = null; if (duo) leaveDuo(); dressUp(); menuRun(); if (actx && actx.state !== 'running') actx.resume().catch(() => {}); mode = 'menu'; row = 0; }
function pause() { if (mode === 'play') { mode = 'pause'; row = 0; actx.suspend(); } else if (mode === 'pause') { mode = 'play'; actx.resume(); lastT = performance.now(); } }
// out of sight or clicked away: a drive pauses, the menu goes quiet
const doze = () => { awake = false; if (manual) return; if (mode === 'play') pause(); else if (mode === 'menu') { stopSrc(); Maker.stop(); } }, wake = () => { awake = true; };
addEventListener('blur', doze); addEventListener('focus', wake); document.addEventListener('visibilitychange', () => { if (document.hidden) doze(); else if (document.hasFocus()) wake(); });

// ---------- playing
const pop = (txt, x, col, k = 1) => { g.pops.push({ txt, x, y: PHONE ? k > 1 ? tall ? yb - 172 : 62 : TY - PR - 14 : k > 1 ? Math.max(96, yb - 172) : yb - 30, col, k, t: 0 }); if (g.pops.length > 4) g.pops.shift(); };
function banner(s) { g.ban = s; g.banT = 3; }
function hit(o, off) {
  ideal(o); g.flop = 0; if (g.sulk > .35) g.sulk = .35;
  const q = off <= WIN[0] ? 0 : off <= WIN[1] ? 1 : 2; o.state = 1; o.q = q; g.cnt[q]++; g.combo++; g.max = Math.max(g.max, g.combo); g.pure = q ? 0 : (g.pure || 0) + 1; if (!q) g.fine = (g.fine || 0) + 1; g.purest = Math.max(g.purest || 0, g.pure);
  earn([300, 200, 100][q] * mult()); g.grace = Math.min(100, g.grace + [2, 1.4, .8][q]);
  g.slipT = o.dir; g.slipHold = o.hold ? 1e9 : .7; g.tgt[o.dir] = 1; if (o.hold) g.active = o;
  pop(['PERFECT', 'GOOD', 'OK'][q], cx + o.dir * TX, q ? K.white : K.goldHi); spark(cx + o.dir * TX, TY, q ? 6 : 12);
  if (live() && (g.combo === 100 && !done('combo') || g.combo === 250 && !done('combo2') || !q && g.cnt[0] === 150 && !done('perfect') || g.pure === 30 && !done('row') || g.pure === 60 && !done('row2'))) feats({ combo: g.max, perfect: g.cnt[0], row: g.purest });
  if (g.combo % 25 === 0) { pop(g.combo + ' COMBO', cx, K.gold, 2); smile(CHEER[(g.combo / 25 - 1) % CHEER.length], 2); if (g.combo % 50 === 0) { g.love = 4; Art.idolTwirl?.(); } }
  if (!g.demo) blip({ heaven: 1180, earth: 1020 }[stage(g.u)] || 880, .09, q ? .05 : .09, 'triangle', q ? 700 : 1760);
}
function fail(o) { ideal(o); o.state = 2; g.cnt[3]++; g.pure = 0; g.flop = (g.flop || 0) + 1; g.sulk = 1.9; g.sad = g.combo >= 50 ? 'cry' : g.grace < 12 ? 'sad' : g.flop > 1 ? 'pout' : 'oops'; g.combo = 0; g.grace = Math.max(0, g.grace - 5); g.miss = 1; g.latV += -o.dir * 16; g.bellV += o.dir * 9; g.cheer = 0; pop('MISS', cx + o.dir * TX, K.pink); if (!g.demo) blip(130, .18, .25, 'square', 50); if (g.risk && g.risk.left > 0 && !--g.risk.left) g.doom = 1; }
function press(dir, auto, at = performance.now()) {
  if (held[dir] && !auto) return; if (!auto) held[dir] = true; if (!g || mode === 'pause' || mode === 'done') return; if (g.bells) return skip(); if (g.demo && !auto) return;
  const u = auto ? g.u : g.u + (manual ? 0 : (at - lastT) / 1000 / g.spb); let o = null, wrong = null;
  for (let i = g.first; i < g.notes.length; i++) { const n = g.notes[i], d = (n.u - u) * g.spb; if (d > WIN[2]) break; if (n.state || d < -WIN[2]) continue; if (n.dir === dir) { o = n; break; } if (!wrong && Math.abs(d) < WIN[1]) wrong = n; }
  if (o) { if (PHONE && !auto) { g.late = (g.late || 0) + (u - o.u) * g.spb * 1000; g.taps = (g.taps || 0) + 1; } hit(o, Math.abs(o.u - u) * g.spb); } else { if (wrong) fail(wrong); else if (dir < 0 && secret(u)) return; g.slipT = dir * .5; g.slipHold = .3; }
  g.tgt[dir] = Math.max(g.tgt[dir], .5);
}
function release(dir, auto) {
  if (!auto) held[dir] = false; if (!g || (g.demo && !auto) || mode === 'pause') return; const o = g.active; if (!o || o.dir !== dir) return;
  const left = (o.u + o.hold - g.u) * g.spb; g.active = null; g.slipHold = .3; if (left > .2) { g.combo = g.pure = 0; g.grace = Math.max(0, g.grace - 2); pop('LET GO', cx + dir * TX, K.pink); o.drop = 1; }
  else { o.done = 1; g.long = (g.long || 0) + 1; earn(300 * mult()); g.grace = Math.min(100, g.grace + 2); pop('DRIFT!', cx + dir * TX, K.goldHi); spark(cx + dir * TX, TY, 16); }
}
const spark = (x, y, n) => { for (let i = 0; i < n; i++) { const a = -Math.random() * 3.14, v = 50 + Math.random() * 110; g.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1 + Math.random(), t: .5, k: 0 }); } };
function tally() { const n = g.notes.length || 1, acc = (g.cnt[0] + g.cnt[1] * .7 + g.cnt[2] * .4) / n; g.acc = acc; g.grade = acc >= .95 ? 'S' : acc >= .86 ? 'A' : acc >= .72 ? 'B' : acc >= .55 ? 'C' : 'D'; }
function finish() {
  if (duo) { if (duo.i) duoEnd(); return; } if (ruin()) return goDown();
  if (PHONE && g.taps > 30) { const m = Math.round(g.late / g.taps / 5) * 5; if (Math.abs(m) >= 15) { g.tuned = -m; offMs = clamp(offMs - m, -300, 300); persist(); } }
  payOut(); stopSrc(); mode = 'done'; row = 0; tally();
}
// ---------- her face: the strongest feeling wins. Nothing special going on: she makes her own faces while she sings
const CHEER = ['wink', 'star', 'happy', 'heart', 'tongue', 'star', 'cat', 'heart']; let poke = 0, poked = '', touched = performance.now(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = performance.now(); }, true);
const smile = (f, s) => { g.smile = f; if (s) g.cheer = s; }, tease = f => { poke = 1.5; poked = f; };
function feel(u) {
  if (g.lost) return 'cry'; if (poke > 0) return poked; if (card) return card.t < 4 ? 'star' : 'happy'; const st = stage(u); if (g.bells && g.end !== 'open') return endFace();
  if (mode === 'done') { const t = ((g.after ?? g.u) - g.u) * g.spb; if (t % 10 > 6) return ''; if (duo) return duo.win === duo.i ? t < 3 ? 'star' : 'happy' : duo.win === undefined || duo.win < 0 ? 'cat' : 'pout'; return { S: t < 3 ? 'star' : 'heart', A: 'happy', B: 'cat', C: 'oops', D: 'pout' }[g.grade] || ''; }
  if (g.miss > .4) return g.over || g.drop === 2 && u < 0 ? 'dizzy' : 'shock'; if (g.sulk > 0) return g.sad; if (g.cheer > 0) return g.smile || 'wink';
  if (st === 'space') return u - exitU() < 5 ? 'wow' : jump().to === 'heaven' ? 'star' : 'happy'; if (g.drop && u < LAND) return 'scared'; if (g.drop && u < 2.5) return 'dizzy';
  if (ruin()) return g.risk && g.risk.left <= 4 || u > g.hot.cliff - 4 ? 'scared' : 'brave'; const e = g.exits[g.asked + 1]; if (g.worlds[g.jumps.length + 1] && e - u < 16 && e - u > 8) return 'brave';
  if (mode === 'menu') { const idle = (performance.now() - touched) / 1000; if (idle > 45 && idle % 24 < 6) return 'sleepy'; } return '';
}
function update(dt) {
  const G1 = g; g.u = (est - g.song.offset) / g.spb + (mode === 'play' || mode === 'menu' ? offMs / 1000 / g.spb : 0); const u = g.u; if (snowing && !RM && !g.wished && g.jumps.length && jump().to === 'earth' && u > jump().u + SPACE + 2) { g.wished = 1; banner('MERRY CHRISTMAS!'); }
  if (g.auto) for (let i = g.first; i < g.notes.length && g.notes[i].u <= u; i++) { const o = g.notes[i]; if (o.state) continue; if (g.demo && (u - o.u) * g.spb > WIN[2]) { o.state = o.done = 1; o.q = 0; } else press(o.dir, true); }
  if (g.auto && g.active && u >= g.active.u + g.active.hold) release(g.active.dir, true);
  while (g.first < g.notes.length) { const o = g.notes[g.first]; if (o.state) g.first++; else if ((u - o.u) * g.spb > WIN[2]) { fail(o); g.first++; } else break; }
  if (g.active && u > g.active.u + g.active.hold + .1) { release(g.active.dir, true); }
  if (g.active) earn(Math.round(dt * 400) * (twice() ? 2 : 1)); if (g.score >= 1e6 && !g.rich) { g.rich = 1; if (live() && !done('million')) feats({ million: g.score }); }
  if (shop) { shop.t += dt; shop.sayT -= dt; }
  { const pk = peek(), pt = Math.max(0, showing()) % LOOKT; let gaze = 0; for (let i = g.first; i < g.notes.length && g.notes[i].u < u + 1.4; i++) if (!g.notes[i].state) { gaze = g.notes[i].dir; break; }
    Art.idolShow = demo(); const q = u - exitU(), s0 = stage(u), was = s0 === 'space' ? jump().from : s0; Art.idolStep(dt, { beat: u, slip: g.slip, look: pk >= 0 ? pk : LOOKS[was] || (g.hot ? 2 : 0), tier: pk >= 0 ? [0, 4, 1, 2][pk] : (g.tier = Math.max(g.tier || 0, was === 'heaven' ? ruin() ? 5 : 4 : was === 'earth' ? inTown() ? 3 : 2 : g.hot ? 1 : 0)), up: pk === 3 || pk < 0 && was === 'earth' ? 1 : pk >= 0 ? pk && ease((pt - .1) / .8) * ease((LOOKT - pt) / .35) : s0 === 'hell' ? g.hot ? ease((u - g.hot.from - .4) / 1.6) * ease((g.hot.u + g.hot.n - u - .3) / 1.8) : 0 : s0 === 'space' ? jump().to === 'heaven' ? ease((q - 10) / 2) : 0 : ruin() ? 1 - ease((u - g.hot.cliff + 9) / 7) : 1, flare: clamp(g.tgt[1] - g.tgt[-1], -1, 1), gaze, rope: pk < 0 && !RM && inTown(), fly: (s0 === 'space' || !!g.swap) && pk < 0, mood: g.miss > .4 ? 2 : 0, joy: g.cheer > 0, face: feel(u) }); }
  // the hidden road runs out
  if (g.hot && u > g.hot.u + g.hot.n) { const town = g.hot.st === 'earth'; banner(called(town ? 'town' : 'deep') + ' BONUS +' + Math.round(g.extra - g.hot.base)); g.banT = 1.6; g.hot = null; if (!town) { g.flash = .5; g.flashC = Art.pal.deep.tree; } }
  if (g.fork && u > g.fork.t.u + 8) buildPath();
  { const t = g.turns[g.turns.length - 1]; if (t && t.st === 'heaven' && !t.on && !t.told && u > t.u - 13 && u < t.u) { t.told = 1; banner('LEFT AT THE SIGN: DOUBLE OR NOTHING'); g.banT = 12.5 * g.spb; } }
  if (ruin()) { const b = Math.floor(u / 8); if (b !== g.boom) { g.boom = b; if (u > g.hot.u + 4) blip(56, 1.2, .2, 'sawtooth', 24); } if (!g.over && u > g.hot.cliff) { g.over = 1; g.cheer = 0; g.miss = 1; blip(520, 1.5, .16, 'sawtooth', 46); } }
  if (g.drop === 1 && u > LAND) { g.drop = 2; g.flash = .35; g.flashC = K.cream; g.miss = .35; blip(70, .7, .4, 'sine', 28); blip(190, .3, .2, 'square', 50); for (let i = 0; i < 26; i++) g.parts.push({ x: cx + (Math.random() - .5) * W * .9, y: yb + 2, vx: (Math.random() - .5) * 110, vy: -20 - Math.random() * 80, r: 6 + Math.random() * 11, t: .5 + Math.random() * .5, k: 1 }); }
  if (g.drop === 2 && u > 4.4 && !g.named) { g.named = 1; banner('NOW PLAYING: ' + g.song.name.slice(0, 22)); }
  g.relFix *= Math.exp(-dt * 1.3);
  g.heat += ((g.hot && g.hot.st === 'hell' ? 1 : 0) - g.heat) * (1 - Math.exp(-dt * 5));
  // exits
  g.exits.forEach((e, i) => {
    const from = g.worlds[g.jumps.length], to = g.worlds[g.jumps.length + 1]; if (!to || i <= g.asked) return;
    if (u > e - 8) { g.asked = i; if (g.grace >= NEED) { g.jumps.push({ u: e, i, from, to }); for (const t of g.turns) if (!t.on) t.dead = 1; if (to === 'earth') townTurn(e + SPACE); else if (to === 'heaven') fallTurn(e + SPACE); banner('EXIT OPEN - HOLD ON!'); g.love = 3; blip(260, 1.2, .06, 'sine', 1560); } else { banner(`EXIT MISSED: ${g.grace | 0}/${NEED} GRACE`); if (from === 'earth') townTurn(e); } }
    else if (u > e - 16 && g.banT <= 0) banner(`${called(to)} EXIT AHEAD - ${NEED} GRACE`);
  });
  const st = stage(u); if (g.st && st !== g.st) { g.flash = st === 'space' ? 0 : 1; g.flashC = K.cream; if (st === 'space') { blip(1500, .9, .08, 'sine', 80); blip(110, .8, .1, 'triangle', 36); } if (st === 'heaven') { g.love = 3; smile('star', 4); arrive(); } if (st === 'earth') { smile('happy', 3); for (let i = 0; i < 22; i++) g.parts.push({ x: cx + (Math.random() - .5) * W * .9, y: yb + 2, vx: (Math.random() - .5) * 90, vy: -20 - Math.random() * 70, r: 6 + Math.random() * 10, t: .5 + Math.random() * .5, k: 1 }); } } g.st = st;
  if (st === 'space' && u > exitU() + 4 && u < exitU() + 9 && Math.random() < dt * 55) { const d = Math.random() < .5 ? -1 : 1; g.parts.push({ x: cx + d * (56 + (Math.random() - .5) * 34), y: H - 8 - Math.random() * 34, vx: d * 12, vy: -30 - Math.random() * 60, r: 1 + Math.random(), t: .5 + Math.random() * .3, k: 2 }); } // light comes off his hands while he changes
  // springs
  g.slipHold -= dt / g.spb; if (g.slipHold <= 0) g.slipT *= Math.exp(-dt * 6);
  g.slip += (g.slipT - g.slip) * (1 - Math.exp(-dt * 13)); g.wheel += (g.slipT * .58 - g.wheel) * (1 - Math.exp(-dt * 16));
  g.latV += (-g.lat * 60 - g.latV * 7) * dt; g.lat += g.latV * dt; g.miss *= Math.exp(-dt * 3); g.flash = Math.max(0, g.flash - dt * 2.4);
  g.bellV += (-(g.bell - Math.sin(u * Math.PI) * .38 + g.slip * .25) * 90 - g.bellV * 6) * dt; g.bell = clamp(g.bell + g.bellV * dt, -1.2, 1.2);
  g.banT -= dt; g.love -= dt; g.cheer -= dt; g.sulk -= dt; if (!duo || !duo.i) poke -= dt; for (const d of [-1, 1]) g.tgt[d] *= Math.exp(-dt * 7);
  const heavenSpd = g.combo >= 60 ? 1e9 : g.combo >= 30 ? 999 : g.combo >= 12 ? 888 : 777; g.kph = st === 'hell' ? Math.round(g.grace / 100 * 12) * 55.5 | 0 : (st === 'space' ? jump().to : st) === 'earth' ? g.combo >= 60 ? 766 : g.combo >= 30 ? 744 : g.combo >= 12 ? 711 : 677 : heavenSpd;
  if (Math.abs(g.slip) > .35 && st !== 'space' && Math.random() < dt * 70) { const s = -Math.sign(g.slip); g.parts.push({ x: cx + s * (W * .42 + Math.random() * 20), y: yb + 4, vx: s * 20 - g.slip * 60, vy: -30 - Math.random() * 50, r: 5 + Math.random() * 8, t: .55, k: 1 }); }
  if (inTown() && Math.random() < dt * 34) { const s = Math.random() < .5 ? -1 : 1; g.parts.push({ x: cx + s * W * (.26 + Math.random() * .22), y: yb + 5, vx: s * 28, vy: -12 - Math.random() * 26, r: 3 + Math.random() * 6, t: .45, k: 1 }); } // dust off the dirt road
  if (g.active && Math.random() < dt * 60) spark(cx + g.active.dir * TX, TY, 1);
  g.parts = g.parts.filter(p => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.k) p.vy += 260 * dt; else if (p.k === 1) p.r += dt * 14; return p.t > 0; }); g.pops = g.pops.filter(p => (p.t += dt) < .7);
  if (fx) { const a = mode === 'play' ? clamp(Math.max(Math.abs(g.slip), Math.abs(duo?.p[1 - duo.i].g?.slip || 0)) - .3) * .05 + inAir(g.u) * .09 : 0; fx.v.gain.value = a; fx.f.frequency.value = 1300 + Math.abs(g.slip) * 500; }
  if (g.doom && !g.lost) return loseAll(); tell();
  if (u > lastU() && home(g)) { if (!g.bells) { g.bells = 1; g.end = verdict(); if (mode === 'play' && !duo) payOut(); } scene(dt); } // the end of the road: see 'the four endings'
  if (g.demo && mode === 'menu' && u > endU()) { if (!duo || duo.i) menuRun(); } else if (mode === 'play' && u > endU()) finish();
}

// ---------- drawing
let cam, tilt; // tilt: how the road picture is shifted and turned this frame
function proj(u, off, h) { const th = at(TH, u), wx = at(PX, u) + Math.cos(th) * off - cam.x, wz = at(PZ, u) - Math.sin(th) * off - cam.z; return [wx * cam.c - wz * cam.s, wx * cam.s + wz * cam.c, rampY(u) + (h || 0) - cam.y]; }
const NEAR = 1.2;
function quad(ps, col) { const o = []; for (let i = 0; i < ps.length; i++) { const A = ps[i], B = ps[(i + 1) % ps.length], a = A[1] >= NEAR, b = B[1] >= NEAR; if (a) o.push(A[0] * F / A[1], -A[2] * F / A[1]); if (a !== b) { const t = (NEAR - A[1]) / (B[1] - A[1]); o.push((A[0] + (B[0] - A[0]) * t) * F / NEAR, -(A[2] + (B[2] - A[2]) * t) * F / NEAR); } } if (o.length > 5) G.poly(o, col); }
function strip(a, b, l, r, col, h = 0) { quad([proj(a, l, h), proj(b, l, h), proj(b, r, h), proj(a, r, h)], col); }
function post(o, st, pal, lit, town) {
  const p = proj(o.u, o.side * 8.6, 0); if (p[1] < 2.5 || p[1] > 190) return; const k = F / p[1]; G.save(); G.move(p[0] * k, -p[2] * k); G.scale(k, -k);
  const R = (x, y, w, h, c) => G.poly([x, y, x + w, y, x + w, y + h, x, y + h], c);
  if (RM) RM.post(town ? 'town' : RM.key.get(pal), lit, clamp((g.u - o.n?.u - (o.end ? o.n.hold : 0)) * 2 || 0, 0, 1), o); else if (town) lamp(o, lit); else if (st === 'earth') { // a tall cactus; it blooms when you hit the beat
    G.scale(o.side, 1); saguaro(pal); if (lit) { for (const [x, y] of [[0, 9.7], [-2.35, 7.7], [2.2, 8.6]]) { for (const [a, b] of [[-.45, 0], [.45, 0], [0, .45], [0, -.4]]) G.oval(x + a, y + b, .42, .42, HV.bloom, 8); G.oval(x, y, .3, .3, K.goldHi, 8); }
      const q = clamp((g.u - o.n.u - (o.end ? o.n.hold : 0)) * 2, 0, 1); if (q < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r0 = 1.6 + q * 2, r1 = r0 + 1.1 * (1 - q), s = Math.sin(a), c = Math.cos(a); G.poly([c * r0 - s * .12, 9.9 + s * r0 + c * .12, c * r1, 9.9 + s * r1, c * r0 + s * .12, 9.9 + s * r0 - c * .12], K.cream); } }
  } else if (st === 'heaven' && pal === Art.pal.fallen) { // a broken column; fire comes up out of it when you hit the beat
    const H = 5 + 4 * hash(o.u * 3.7); G.rot((hash(o.u * 1.9) - .5) * .2); R(-1.1, 0, 2.2, .6, pal.post2); R(-.6, .6, 1.2, H, pal.post); R(.1, .6, .5, H, pal.post2); G.poly([-.6, H + .6, -.6, H + 1.3, -.2, H + .8, .1, H + 1.9, .35, H + .9, .6, H + 1.4, .6, H + .6], pal.post);
    if (lit) { const w = Math.sin(g.u * 19) * .2; G.poly([-1, H + .9, -.7, H + 2.4, -.3, H + 1.9, w, H + 4.4, .4, H + 2.1, .8, H + 2.8, 1, H + .9], RU.holeHi); G.poly([-.5, H + .9, w * .5, H + 2.9, .5, H + .9], K.goldHi); const q = clamp((g.u - o.n.u - (o.end ? o.n.hold : 0)) * 2, 0, 1); if (q < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r0 = 1.9 + q * 2, r1 = r0 + 1.1 * (1 - q), s = Math.sin(a), c = Math.cos(a); G.poly([c * r0 - s * .12, H + 2.4 + s * r0 + c * .12, c * r1, H + 2.4 + s * r1, c * r0 + s * .12, H + 2.4 + s * r0 - c * .12], K.cream); } }
  } else if (st === 'heaven') {
    R(-1, 0, 2, .6, pal.post); R(-.55, .6, 1.1, 10, pal.post); R(.1, .6, .45, 10, pal.post2); R(-1, 10.4, 2, .7, pal.post);
    if (lit) { G.arc(0, 12.6, 2.5, .85, .5, 0, 6.2832, K.gold, 24); G.arc(0, 12.75, 2.2, .6, .22, 0, 6.2832, K.goldHi, 24); }
  } else {
    R(-1, 0, 2, .8, pal.post); R(-.45, .8, .9, 8.5, pal.post); R(-1, 5, 2, .5, pal.post); G.poly([-1.7, 9.8, 1.7, 9.8, .9, 8.6, -.9, 8.6], pal.post); R(-.75, 9.8, 1.5, 1.7, lit ? K.cream : HV.candleOff);
    if (lit) { const w = Math.sin(g.u * 21) * .15; G.poly([-.6, 11.7, 0, 11.4, .6, 11.7, .55, 12.4, w, 14, -.5, 12.5], K.amber); G.poly([-.3, 11.7, .3, 11.7, w * .5, 12.9], K.goldHi); const q = clamp((g.u - o.n.u - (o.end ? o.n.hold : 0)) * 2, 0, 1); if (q < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r0 = 1.9 + q * 2, r1 = r0 + 1.1 * (1 - q); const s = Math.sin(a), c = Math.cos(a); G.poly([c * r0 - s * .12, 12.2 + s * r0 + c * .12, c * r1, 12.2 + s * r1, c * r0 + s * .12, 12.2 + s * r0 - c * .12], K.goldHi); } }
  }
  G.restore();
}
function saguaro(pal) { // y up, about nine units tall
  const bar = (x, y, w, h, c) => { G.poly([x, y, x + w, y, x + w, y + h, x, y + h], c); G.oval(x + w / 2, y + h, w / 2, w / 2, c, 12); }, el = (x0, x1, y, w, h, c) => { G.poly([x0, y, x1, y, x1, y + w, x0, y + w], c); bar(x0 < 0 ? x0 : x1 - w, y + .2, w, h, c); };
  el(-2.95, -.3, 3.5, 1.2, 3.3, pal.post2); el(.3, 2.75, 4.7, 1.1, 3, pal.post2); bar(-.85, 0, 1.7, 8.7, pal.post2);
  el(-2.6, -.3, 3.7, .75, 3.1, pal.post); el(.3, 2.7, 4.9, .7, 2.8, pal.post); bar(-.35, 0, 1.15, 8.7, pal.post); bar(.3, .3, .22, 8.2, HV.cactus); bar(2.35, 5.3, .16, 2.2, HV.cactus); bar(-2.2, 4.2, .16, 2.4, HV.cactus);
  if (snowing) { for (const [x, y, r] of [[0, 9.1, .98], [-2.35, 7.3, .7], [2.2, 8.15, .66]]) { G.oval(x, y, r, r * .62, K.white, 14); G.oval(x - r * .5, y - r * .5, r * .34, r * .5, K.white, 8); G.oval(x + r * .4, y - r * .4, r * .3, r * .42, K.white, 8); } G.poly([-1.75, 4.6, -.85, 4.6, -.85, 4.95, -1.75, 4.85], K.white); G.poly([.85, 5.7, 1.65, 5.7, 1.65, 5.95, .85, 6.05], K.white); }
}
const SHIELD = [-1.35, -5.5, -.9, -5.85, 0, -5.6, .9, -5.85, 1.35, -5.5, 1.4, -4.4, 1, -3.4, 0, -2.85, -1, -3.4, -1.4, -4.4];
function roadside(k, pal, mouth) { // what stands along the desert road, on the ground even where the road itself climbs to a jump
  const u = k / PS, h = hash(k * 1.31), gnd = v => rampY(v), put = (off, fn, flip = -1, lift = 0) => { const p = proj(u, off, lift - gnd(u)); if (p[1] < 2.5 || p[1] > 190) return; const q = F / p[1]; G.save(); G.move(p[0] * q, -p[2] * q); G.scale(q, q * flip); fn(); G.restore(); };
  if (h > .42) { const d = hash(k + .4) > .5 ? 1 : -1, z = .6 + hash(k + .9) * .8; if (!mouth || d > 0) put(d * (11 + 58 * hash(k + .7) ** 1.6), () => { G.scale(z); if (h > .93) saguaro(pal); else if (h > .84) { G.poly([-1.7, 0, -1.4, 1.1, -.4, 1.9, .8, 1.5, 1.7, 0], HV.rock); G.poly([.1, 1.75, .8, 1.5, 1.7, 0, .5, 0], HV.rockHi); } else { G.oval(0, .5, 1.3, .8, HV.bushLo, 10); G.oval(-.5, .85, .75, .6, HV.bush, 10); G.oval(.55, .75, .6, .5, HV.bush, 10); } }); }
  if (k % 12 === 0) { // telegraph poles, wires sagging to the next one
    for (const o of [-1.7, 1.7]) { const q = [[0, 8.9], [.5, 8.1], [1, 8.1], [1.5, 8.9]].map(([a, b]) => proj(u + a, -13.5 + o, b - gnd(u + a))); for (let i = 0; i < 3; i++) { const a = q[i], b = q[i + 1]; if (a[1] > NEAR && b[1] > NEAR) G.limb(a[0] * F / a[1], -a[2] * F / a[1], b[0] * F / b[1], -b[2] * F / b[1], Math.max(.5, .04 * F / a[1]), .5, HV.wire); } }
    if (!mouth) put(-13.5, () => { const R = (x, y, w, h) => G.poly([x, y, x + w, y, x + w, y + h, x, y + h], HV.wood); R(-.22, 0, .44, 9.8); R(-2, 8.4, 4, .34); R(-1.85, 8.7, .3, .4); R(1.55, 8.7, .3, .4); if (snowing) G.poly([-2, 8.7, 2, 8.7, 1.9, 9, -1.9, 9], K.white); });
  }
  if (k % 128 === 56) put(9.8, () => { G.poly([-.12, 0, .12, 0, .12, -3.4, -.12, -3.4], HV.wood); G.poly(SHIELD.map((v, i) => i % 2 ? -4.35 + (v + 4.35) * 1.14 : v * 1.14), K.ink); G.poly(SHIELD, K.white); G.sign('66', .09, -5.05, .19, K.ink); }, 1); // one 6 fewer than hell
  if (k % 88 === 40) { const x = (g.u - u + 7.5) * 4.6 - 15, d = k % 176 === 40 ? 1 : -1, b = Math.abs(Math.sin(g.u * 3.7)) * 1.5; if (x > -30) put(x * d, () => { G.rot(-g.u * 5 * d); G.oval(0, 0, 1.15, 1.1, HV.weed, 14); for (let i = 0; i < 4; i++) G.arc(.25 * Math.cos(i * 2), .25 * Math.sin(i * 2), .9 - i * .14, .8 - i * .1, .14, i * 1.5, i * 1.5 + 3.6, i & 1 ? HV.wood : HV.weedHi, 10); }, -1, 1.1 + b); } // tumbleweed
}
// a table of red rock: flat top, steep walls, rubble around its foot; z = which side the sun is on
const butte = (x, w, h, z, c, hi, ln) => {
  const P = q => q.map((v, i) => i % 2 ? v * h : x + v * w * z); G.poly(P([-.98, .04, -.56, -.36, -.47, -.42, -.43, -.94, -.3, -1, .28, -1, .42, -.93, .46, -.42, .56, -.36, .98, .04]), c);
  G.poly(P([.12, -.97, .27, -.97, .4, -.91, .44, -.42, .24, -.42, .17, -.68]), hi); G.poly(P([.3, -.36, .54, -.34, .9, 0, .42, 0]), hi); for (const q of [.8, .6]) G.poly([x - w * .43, -h * q, x + w * .43, -h * q, x + w * .43, -h * q + 1.3, x - w * .43, -h * q + 1.3], ln);
  if (snowing) G.poly(P([-.45, -.88, -.44, -.96, -.3, -1.05, .28, -1.05, .43, -.95, .45, -.86, .36, -.9, .28, -.78, .16, -.9, .02, -.82, -.12, -.91, -.24, -.76, -.34, -.9]), K.white);
};
function desert(u, yaw, sx, D, bump, pal) { // Arizona, late in the day
  for (const [y, c] of [[-hy * .64, HV.sk1], [-hy * .43, HV.sk2], [-hy * .25, HV.sk3], [-hy * .11, HV.sk4]]) G.poly([-D, y, D, y, D, 4, -D, 4], c);
  G.oval(sx, -20, 49 + bump, 49 + bump, HV.corona, 48); G.oval(sx, -20, 39 + bump, 39 + bump, pal.sun, 48);
  { const n = Math.ceil(W / 130) + 2, w = n * 130; for (let i = 0; i < n; i++) { const x = ((i * 130 + hash(i) * 70 - yaw * F * .4 - u) % w + w) % w - w / 2, y = -hy * (.3 + .56 * hash(i + 9)), z = 26 + 34 * hash(i + 3), c = i & 1 ? HV.streak : HV.streak2; G.oval(x, y, z, 2, c, 18); G.oval(x + z * .3, y - 2.6, z * .55, 1.7, c, 14); } }
  for (let i = 0; i < 2; i++) { const a = u * .16 + i * 2.6, x = Math.sin(a) * W * .2 + (i ? 60 : -70), y = -hy * .55 + Math.cos(a * 1.4) * 12, f = Math.sin(u * 3.1 + i) * 1.6 * Math.max(0, Math.sin(u * .5 + i * 2)); for (const d of [-1, 1]) G.poly([x, y, x + d * 4, y - 2.4 - f, x + d * 9, y - 1 + f, x + d * 4, y - .9 - f], HV.wire); } // hawks
  for (const [par, s, w0, w1, h0, h1, c, hi, ln, q] of [[.5, 118, 26, 46, 9, 17, HV.far, HV.farHi, HV.farLn, 3], [.85, 176, 24, 66, 14, 34, pal.tree, HV.mesaHi, HV.mesaLn, 11]]) { const o = yaw * F * par, i0 = Math.floor((o - D * .55) / s), i1 = Math.ceil((o + D * .55) / s); for (let i = i0; i <= i1; i++) { const a = hash(i * 1.7 + q), spire = a > .8, x = i * s - o + (hash(i + q * 5) - .5) * s * .5; butte(x, spire ? w0 * .55 : w0 + w1 * a, (spire ? h1 * 1.15 : h0 + h1 * hash(i * 2.3 + q)), sx > x ? 1 : -1, c, hi, ln); if (spire && a > .9) butte(x + w0 * 1.1, w0 * .45, h1 * .9, sx > x ? 1 : -1, c, hi, ln); } }
}
// ---------- the western town: a bonus road on earth, all dirt and wooden fronts
const WT = { road: C('#c98c54'), road2: C('#d89f66'), rut: C('#a2683a'), rut2: C('#b67c48'), plank: C('#b07a42'), plank2: C('#9a6633'), under: C('#432417'), pole: C('#5e3722'), lit: C('#ffcf58'), glow: C('#ff9c2e'), glass: C('#33203a'), hat: C('#7a4a26'), hat2: C('#3a2018'), skin: C('#e0a878'), iron: C('#2c2230'), canvas: C('#f6ead0'), canvas2: C('#d8c298'), jeans: C('#3a4a78'), bone: C('#f3e6c8'), hay: C('#e6bd58'), sign: C('#ffeabc'), bulb: C('#ff9c2e'), bulbIn: C('#ffcf58'), bulb2: K.pink, bulbIn2: K.cream };
const FR = 12.4, WALK = 9.7, RIDER = [C('#b4452a'), C('#4a8f86'), C('#d9a441'), C('#6a4a7a'), C('#e8dcc0')], HORSE = [C('#7a4426'), C('#3a221c'), C('#d9b48a')], MANE = [C('#3a2018'), C('#1c1014'), C('#f6e6c0')]; // where the house fronts stand, and the edge of the boardwalk
// low, up: what is in each step of the wall (w window, d door, b swing doors, g barn door); top: how high the false front rises there
const house1 = (name, low, up, top, c, lo, trim, sign, ink, o) => ({ name, low, up, top, n: low.length, c: C(c), lo: C(lo), trim: C(trim), sign: C(sign), ink: C(ink), body: 6.8, dep: 9, porch: 1, ...o });
const SHOPS = {
  saloon: house1('SALOON', 'wwbbww', '.wwww.', [8.6, 10.6, 12, 12, 10.6, 8.6], '#b8452b', '#71261a', '#f3dcae', '#33160f', '#ffcf58'),
  bank: house1('BANK', 'wwdww', '', [9.2, 9.2, 10.6, 9.2, 9.2], '#d6ab6e', '#8a6238', '#fbeccb', '#fbeccb', '#7a2c1c'),
  hotel: house1('HOTEL', 'wwddww', 'wwwwww', [11, 11, 11.9, 11.9, 11, 11], '#4d958b', '#2a5858', '#f3dcae', '#f3dcae', '#1f4a4e'),
  sheriff: house1('SHERIFF', 'wwdww', '', [8.4, 8.4, 9.4, 8.4, 8.4], '#8a5534', '#50301f', '#e2b878', '#e2b878', '#40210f'),
  store: house1('STORE', 'wwdww', '', [8.8, 9.8, 9.8, 9.8, 8.8], '#d99a3a', '#8f5c24', '#fbeccb', '#8c2f1c', '#fbeccb'),
  barber: house1('BARBER', 'wdww', '', [8.4, 9.2, 9.2, 8.4], '#e9dcc0', '#a08a6c', '#3f7fa8', '#3f7fa8', '#fff6e0'),
  stable: house1('STABLE', 'gGGGg', '..h..', [7.6, 9.6, 11.4, 9.6, 7.6], '#9c3a26', '#5e2018', '#f3dcae', '#5e2018', '#f3dcae', { porch: 0, body: 7.6, dep: 11 }),
  church: house1('', 'wwdww', '', [7.4, 9, 10.6, 9, 7.4], '#f2e6cc', '#b09a80', '#8a5534', '#f2e6cc', '#8a5534', { porch: 0, body: 7.4, church: 1 }),
  tower: { n: 3, yard: 'tower' }, wagon: { n: 3, yard: 'wagon' }, graves: { n: 3, yard: 'graves' }, hay: { n: 2, yard: 'hay' },
};
const STREET = ['tower saloon bank hay hotel store wagon sheriff stable barber'.split(' '), 'hotel sheriff wagon store saloon barber hay stable bank tower'.split(' ')];
function settle(T) { // hand out the building plots on both sides; a graveyard and the church close the street
  const end = T.k1 - T.k0 - 6; T.lots = STREET.map((seq, s) => {
    const L = [], last = s ? end - 9 : end; let q = 29, j = 0, id = s * 40; const add = b => { id++; for (let i = 0; i < b.n; i++) L[q + i] = { b, i, id }; q += b.n + (b.yard ? 0 : 1); };
    for (;;) { const b = SHOPS[seq[j++ % seq.length]]; if (q + b.n > last) break; add(b); }
    if (s && last > 29) { q = Math.max(q, last); add(SHOPS.graves); add(SHOPS.church); } return L; });
}
const wall = (a, b, off, h0, h1, c) => quad([proj(a, off, h0), proj(b, off, h0), proj(b, off, h1), proj(a, off, h1)], c);
const stand = (u, off, h, fn, flip = 1) => { const p = proj(u, off, h); if (p[1] < 2.5 || p[1] > 190) return; const q = F / p[1]; G.save(); G.move(p[0] * q, -p[2] * q); G.scale(q * flip, -q); fn(q); G.restore(); }; // something flat that faces the car, y up
const box = (x, y, w, h, c) => G.poly([x, y, x + w, y, x + w, y + h, x, y + h], c);
function lettering(s, d, u0, u1, off, h, c) { // words painted on a wall beside the road, to be read from the car
  const cols = s.length * 6 - 1, w = Math.min((u1 - u0) * .84 / cols, .44 / LB), m = (u0 + u1) / 2, x = q => m + (q - cols / 2) * w * -d;
  for (let n = 0; n < s.length; n++) { const f = G.glyph(s[n]); for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (f[i] >> j & 1) { let q = j; while (f[i] >> (q + 1) & 1) q++; wall(x(n * 6 + i), x(n * 6 + i + 1.05), off, h - (q + 1) * .24, h - j * .24, c); j = q; } }
}
function front(k, d, { b, i, id }) { // one step of one house: end wall, false front, boardwalk and porch
  const a = k / PS, e = (k + 1) / PS, f = d * FR, r = d * (FR + b.dep), A = proj(a, f, 0), E = proj(e, f, 0), z = Math.min(A[1], E[1]); if (Math.max(A[1], E[1]) < NEAR || z > 200) return;
  const seen = (A[0] * E[1] - E[0] * A[1]) * d > 0, top = b.top[i], last = i === b.n - 1, pane = (l, q, h0, h1, c, o = .1) => wall(a + l / PS, a + q / PS, f - d * o, h0, h1, c);
  if (!seen) { wall(a, e, f, b.body - .4, top, b.lo); wall(a, e, r, 0, b.body, b.lo); if (i % 2) wall(a + .3 / PS, a + .8 / PS, r + d * .1, 2.2, 4.2, WT.glass); } // from behind
  for (const [on, u, s] of [[i === 0, a, -1], [last, e, 1]]) if (on) { const P = proj(u, f, 0), Q = proj(u, r, 0); if ((P[0] * Q[1] - Q[0] * P[1]) * d * s > 0) { const o = (x, y, h0, h1, c) => quad([proj(u, d * x, h0), proj(u, d * y, h0), proj(u, d * y, h1), proj(u, d * x, h1)], c); o(FR, FR + b.dep, 0, b.body, b.lo); if (z < 70) { o(FR + 3, FR + 5.4, 2, 4.4, b.trim); o(FR + 3.3, FR + 5.1, 2.3, 4.1, hash(id * 3.1) > .4 ? WT.glow : WT.glass); } } }
  if (!seen) return;
  wall(a, e, f, 0, top, b.c);
  if (z < 130) {
    if (z < 48) for (let h = 1.1; h < top - .7; h += 1.15) wall(a, e, f - d * .04, h, h + .08, b.lo);
    if (b.name) { if (b.porch || i && !last) wall(a, e, f - d * .08, 5.4, 7.7, b.sign); }
    wall(a, e, f - d * .25, top - .55, top, b.trim); if (snowing) wall(a, e, f - d * .3, top - .14, top + .45 + .25 * hash(k), K.white); if (i && b.top[i - 1] < top) pane(0, .16, b.top[i - 1] - .55, top, b.trim, .25); if (!last && b.top[i + 1] < top) pane(.84, 1, b.top[i + 1] - .55, top, b.trim, .25);
    const w = b.low[i], u = b.up[i], lit = hash(id * 7.3 + i) > .35 ? WT.lit : WT.glass;
    if (w === 'w') { pane(.12, .88, 1.5, 4.1, b.trim); pane(.22, .78, 1.75, 3.85, lit, .14); if (z < 60) pane(.46, .54, 1.75, 3.85, b.trim, .16); }
    else if (w === 'd') { pane(.1, .9, .5, 4.2, b.trim); pane(.2, .8, .5, 3.9, b.ink, .14); }
    else if (w === 'b') { pane(0, 1, .5, 4.4, WT.glow); pane(0, 1, 3.6, 4.4, WT.lit, .12); pane(.06, .94, 1.3, 3.1, WT.hat, .16); for (const h of [1.7, 2.2, 2.7]) pane(.12, .88, h, h + .14, b.trim, .18); }
    else if (w === 'G') { pane(0, 1, 0, 5.2, b.lo); pane(.44, .56, 0, 5.2, b.trim, .14); pane(0, 1, 4.9, 5.2, b.trim, .14); if (z < 70) pane(0, 1, 2.4, 2.7, b.trim, .14); }
    if (u === 'w') { pane(.16, .84, 8.1, 9.9, b.trim); pane(.26, .74, 8.35, 9.65, hash(id + i * 5.7) > .45 ? WT.lit : WT.glass, .14); } else if (u === 'h') pane(.2, .8, 8.4, 10.2, WT.under);
  }
  const g0 = d * WALK; quad([proj(a, f, .5), proj(e, f, .5), proj(e, g0, .5), proj(a, g0, .5)], k & 1 ? WT.plank : WT.plank2); wall(a, e, g0, 0, .5, WT.under);
  if (b.church && i === 2) stand(a, d * 15, 0, () => { box(-1.9, 8, 3.8, 7, b.c); box(.7, 8, 1.2, 7, b.lo); G.oval(0, 12.6, .95, 1.3, WT.under, 14); box(-.95, 11, 1.9, 1.6, WT.under); G.oval(0, 12.1 + .1 * Math.sin(g.u * 3.14), .6, .55, K.gold, 12); G.poly([-2.4, 15, 2.4, 15, 0, 20], snowing ? K.white : b.trim); G.poly([.5, 15, 2.4, 15, 0, 20], snowing ? HV.sand : WT.hat2); box(-.16, 20, .32, 2.4, WT.pole); box(-.75, 21.2, 1.5, .32, WT.pole); });
  if (z > 130) return;
  // who and what is out on the boardwalk
  const h = hash(id * 11.7 + d); if (b.low[i] === 'w' && i === (h > .5 ? 1 : b.n - 2)) h > .24 ? person(a, d, id) : cask(a, d, 2);
  if (i === b.n - 1 && b.porch && hash(id * 5.9 + d) > .45) horse(a, d, id); if (i === 0 && hash(id * 2.3 + d) > .5) cask(a, d, 1);
  if (b.porch) { quad([proj(a, f, 5.3), proj(e, f, 5.3), proj(e, g0, 4.6), proj(a, g0, 4.6)], WT.under); wall(a, e, g0, 4.4, 4.95, b.trim); if (snowing) wall(a, e, g0 - d * .05, 4.82, 5.3 + .2 * hash(k * 3), K.white); if (i % 2 === 0) stake(a, g0, .5, 4.5, .34, WT.pole); if (last) stake(e, g0, .5, 4.5, .34, WT.pole); }
  if (i === 0 && b.name && z < 80) lettering(b.name, d, a, a + b.n / PS, f - d * .2, 7.5, b.ink);
}
function stake(u, off, h0, h1, w, c) { const p = proj(u, off, h0); if (p[1] < NEAR) return; const q = F / p[1], x = p[0] * q, m = Math.max(.5, w * q / 2); G.poly([x - m, -p[2] * q, x + m, -p[2] * q, x + m, -(p[2] + h1 - h0) * q, x - m, -(p[2] + h1 - h0) * q], c); }
function person(u, d, v) { // townsfolk bob to the beat and lift their hats for a good streak
  const y = Math.abs(Math.sin((g.u + v * .13) * 3.1416)) * .16, tip = g.combo > 7 ? .55 * Math.abs(Math.sin((g.u + (v & 1) * .5) * 1.5708)) : 0, c = RIDER[v % 5], hat = v % 3 ? WT.hat2 : WT.hat;
  stand(u, d * 10.9, .5, () => { G.scale(.84); box(-.5, 0, .42, 1.6, WT.jeans); box(.08, 0, .42, 1.6, WT.jeans); box(-.62, 0, .54, .34, WT.hat2); box(.04, 0, .54, .34, WT.hat2); if (v % 2) G.poly([-1, 1.35 + y, 1, 1.35 + y, .5, 2.9 + y, -.5, 2.9 + y], c); else { box(-.62, 1.5 + y, 1.24, 1.4, c); box(-.62, 1.5 + y, 1.24, .22, WT.hat2); }
    if (tip) G.limb(.55, 2.6 + y, .95, 3.3 + y + tip * .5, .2, .17, c); G.oval(0, 3.25 + y, .38, .42, WT.skin, 10); if (v % 4 === 1) G.poly([-.36, 3.2 + y, .36, 3.2 + y, 0, 2.75 + y], K.pink); G.oval(0, 3.55 + y + tip, .95, .15, hat, 12); G.poly([-.46, 3.55 + y + tip, .46, 3.55 + y + tip, .34, 4.15 + y + tip, 0, 4.02 + y + tip, -.34, 4.15 + y + tip], hat); });
}
function horse(u, d, v) { // tied to a rail in front of the boardwalk
  const c = HORSE[v % 3], m = MANE[v % 3], n = Math.sin(g.u * 1.5708 + v) * .16, t = Math.sin(g.u * 3.1416 + v) * .25;
  stand(u, d * 7.7, 0, () => { for (const x of [-1.45, -1, .95, 1.4]) { box(x, 0, .3, 2.1, c); box(x - .03, 0, .36, .26, WT.iron); } G.poly([-1.6, 3.25, -2, 3.1, -2.25 - t, 2.2, -2.2 - t, 1, -2 - t, .8, -1.95 - t * .6, 1.9, -1.75, 2.6], m); G.oval(-1, 2.6, .92, .86, c, 14); G.oval(0, 2.5, 1.5, .74, c, 16); G.oval(1.05, 2.6, .8, .84, c, 14); G.poly([.8, 2.9, 1.5, 4.5 + n, 2.15, 4.25 + n, 1.75, 2.3], c); G.poly([1.45, 4.7 + n, 2.05, 4.75 + n, 3.05, 3.85 + n, 2.9, 3.45 + n, 1.75, 3.85 + n], c); G.poly([1.55, 4.65 + n, 1.62, 5.15 + n, 1.9, 4.72 + n], c); G.poly([.75, 3.2, 1.35, 4.65 + n, 1.6, 4.55 + n, 1.15, 3], m); G.poly([-.75, 3.1, .5, 3.1, .35, 2.2, -.55, 2.2], K.pink); G.poly([-.55, 3.05, -.6, 3.55, -.2, 3.3, .2, 3.3, .5, 3.65, .45, 3.05], WT.hat2); }, d);
  stand(u, d * 9.2, 0, () => { box(-.15, 0, .3, 2.3, WT.pole); });
}
function cask(u, d, n) { stand(u, d * 9.2, 0, () => { for (let i = 0; i < n; i++) { const x = i * 1.25 - .6; box(x - .52, 0, 1.04, 1.5, WT.hat); G.oval(x, .75, .66, .72, WT.hat, 12); box(x - .62, .35, 1.24, .16, WT.iron); box(x - .62, 1.02, 1.24, .16, WT.iron); G.oval(x, 1.5, .52, .14, WT.plank, 10); } if (n > 1) { box(-1.05, 1.62, 1, .9, WT.plank); G.poly([-1.05, 1.62, -.9, 1.62, -.05, 2.52, -.2, 2.52], WT.under); } }); }
const wheel = (x, y, r) => { G.arc(x, y, r, r, r * .2, 0, 6.2832, WT.pole, 20); for (let i = 0; i < 4; i++) { const a = i * .7854, c = Math.cos(a) * r * .9, s = Math.sin(a) * r * .9; G.limb(x - c, y - s, x + c, y + s, r * .06, r * .06, WT.pole); } G.oval(x, y, r * .2, r * .2, WT.pole, 8); };
function yard(k, d, { b, i, id }) { // an open plot between the houses
  const u = (k + .5) / PS; if (i !== 1) { if (b.yard === 'hay' && i === 0) stand(u, d * 13, 0, () => { for (const [x, y] of [[-2.1, 0], [.2, 0], [-1, 1.5]]) { box(x, y, 2.2, 1.5, WT.hay); box(x, y, 2.2, .3, WT.rut); box(x + .6, y, .14, 1.5, WT.rut); box(x + 1.5, y, .14, 1.5, WT.rut); } }); return; }
  if (b.yard === 'tower') stand(u, d * 16.5, 0, () => { for (const x of [-2.7, 2.35]) G.poly([x, 0, x + .4, 0, x * .86 + .36, 9.6, x * .86, 9.6], WT.pole); G.limb(-2.4, 1, 2.2, 8.6, .13, .13, WT.pole); G.limb(2.4, 1, -2.2, 8.6, .13, .13, WT.pole); box(-3.3, 9.4, 6.6, .4, WT.under); box(-2.9, 9.8, 5.8, 5.2, WT.plank2); box(-2.9, 9.8, 2, 5.2, WT.plank); for (const y of [10.7, 12.4, 14.1]) box(-2.98, y, 5.96, .22, WT.iron); G.poly([-3.4, 15, 3.4, 15, 0, 17.8], snowing ? K.white : WT.hat); G.poly([.5, 15, 3.4, 15, 0, 17.8], snowing ? HV.sand : WT.hat2); });
  else if (b.yard === 'wagon') stand(u, d * 14.5, 0, () => { box(-2.9, 1.5, 5.8, 1.1, WT.hat); box(-2.9, 2.4, 5.8, .24, WT.pole); G.poly([-2.8, 2.6, -3.3, 4.6, -2.9, 5.7, -1.5, 5.3, 0, 5.5, 1.5, 5.3, 2.9, 5.7, 3.3, 4.6, 2.8, 2.6], WT.canvas); for (const x of [-1.5, 0, 1.5]) box(x - .1, 2.6, .2, 2.75, WT.canvas2); G.oval(-2.75, 4, .5, 1.3, WT.under, 12); wheel(-1.8, 1.15, 1.15); wheel(1.9, 1.15, 1.15); }, d);
  else if (b.yard === 'graves') for (const [o, q, t] of [[20, .9, .1], [17.4, .2, -.08], [14.6, .7, .06], [16, -.7, .12]]) stand(u + q / PS, d * o, 0, () => { G.rot(t); box(-.2, 0, .4, 2.7, WT.pole); box(-.9, 1.55, 1.8, .4, WT.pole); });
}
function street(k, T) { // everything that stands in the town at this step of the road, the farther side first
  const q = k - T.k0, a = k / PS, L = [-1, 1].sort((x, y) => proj(a, y * 14, 0)[1] - proj(a, x * 14, 0)[1]);
  for (const d of L) { const p = T.lots[d < 0 ? 0 : 1][q]; if (p) p.b.yard ? yard(k, d, p) : front(k, d, p); else if (q < 27 && q > 9 && hash(k * 3.3 + d) > .72 && (d < 0 || q > 20)) stand(a, d * (11 + 5 * hash(k)), 0, () => { G.oval(0, .5, 1.3, .8, HV.bushLo, 10); G.oval(-.5, .85, .75, .6, HV.bush, 10); }); }
  if (q === 25) stand(a, 0, 0, () => { // the gate into town
    for (const x of [-9.6, 9]) { box(x, 0, .6, 12.6, WT.pole); box(x + .4, 0, .2, 12.6, WT.hat2); } box(-10.6, 11.9, 21.2, .7, WT.pole); if (snowing) box(-10.6, 12.45, 21.2, .5, K.white); box(-8.6, 8.5, .14, 3.4, WT.iron); box(8.5, 8.5, .14, 3.4, WT.iron); box(-9, 7.9, 18, 2.9, WT.hat2); box(-8.75, 8.15, 17.5, 2.4, WT.plank); box(-8.75, 9.3, 17.5, .1, WT.plank2); G.scale(1, -1); G.sign('LAST CHANCE', 0, -10.25, .235, WT.hat2); G.scale(1, -1);
    G.poly([-1, 13.2, -.75, 14.6, 0, 15, .75, 14.6, 1, 13.2, .4, 11.9, -.4, 11.9], WT.bone); for (const s of [-1, 1]) { G.poly([s * .7, 14.2, s * 2.4, 14.3, s * 3.3, 15.9, s * 2, 15, s * .6, 15], WT.bone); G.oval(s * .42, 13.7, .24, .3, WT.hat2, 8); } });
  if (k % 16 === 0 && q > 34 && k < T.k1 - 6) { // a string of lanterns over the street, on every second beat
    const P = []; for (let i = 0; i <= 8; i++) { const x = i / 4 - 1; P.push(proj(a, x * FR, 8.6 - 2.1 * (1 - x * x))); } const beat = Math.exp(-((g.u % 1 + 1) % 1) * 4);
    for (let i = 0; i < 8; i++) { const A = P[i], B = P[i + 1]; if (A[1] < NEAR || B[1] < NEAR) continue; const m = F / A[1]; G.limb(A[0] * m, -A[2] * m, B[0] * F / B[1], -B[2] * F / B[1], Math.max(.5, .05 * m), Math.max(.5, .05 * m), WT.iron); if (!i) continue; const x = A[0] * m, y = -(A[2] - .75) * m; G.oval(x, y, .5 * m, .62 * m, i & 1 ? WT.bulb : WT.bulb2, 12); G.oval(x, y, (.24 + .14 * beat) * m, (.34 + .16 * beat) * m, i & 1 ? WT.bulbIn : WT.bulbIn2, 10); }
  }
}
function lamp(o, lit) { // the town's beat posts: an oil lamp that lights when you hit
  box(-.75, 0, 1.5, .5, WT.under); box(-.24, .4, .48, 8.2, WT.pole); G.poly([-.24, 6.6, .24, 6.6, 1.1, 8.2, -1.1, 8.2], WT.pole); box(-1, 8.2, 2, .35, WT.iron); box(-.8, 8.5, 1.6, 2.1, lit ? WT.lit : WT.glass); G.poly([-1.1, 10.6, 1.1, 10.6, .3, 11.7, -.3, 11.7], WT.iron);
  if (lit) { G.poly([-.5, 8.6, .5, 8.6, .36, 9.5, .05, 10.3, -.4, 9.4], K.white); const q = clamp((g.u - o.n.u - (o.end ? o.n.hold : 0)) * 2, 0, 1); if (q < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r0 = 1.7 + q * 2, r1 = r0 + 1.1 * (1 - q), s = Math.sin(a), c = Math.cos(a); G.poly([c * r0 - s * .12, 9.6 + s * r0 + c * .12, c * r1, 9.6 + s * r1, c * r0 + s * .12, 9.6 + s * r0 - c * .12], K.goldHi); } }
}
function trail(k, T) { // the dirt road: ragged edges, wagon ruts, hoof marks, no paint
  const a = k / PS, b = (k + 1) / PS, w = k - T.k0 < 24 ? 7.6 : 10, h = hash(k * 1.3), m = hash(k * 2.7), z = .25 * Math.sin(k * .6);
  strip(a, b + .02, -w - h * 1.1, w + m * 1.1, WT.road); if (h > .45) strip(a, b, -7 + 12 * m, -5.6 + 12 * m + h * 2, WT.road2);
  for (const x of [-3.2, 2.4]) strip(a, b, x + z, x + .8 + z, WT.rut); strip(a, b, -.5, .4, WT.rut2);
  if (m > .35) for (let i = 0; i < 2; i++) { const x = -5.4 + 10.6 * hash(k * 1.9 + i * 7), y = a + .02 + .05 * hash(k + i); strip(y, y + .022, x, x + .42, WT.rut); }
}
function gantry(o, st) {
  const t = o.turn, p = proj(o.u, 0, 0); if (p[1] < 3 || p[1] > 150 || t && t.dead) return; const k = F / p[1], open = g.jumps.some(j => j.i === o.i), to = t ? 'heaven' : g.worlds[g.worlds.indexOf(st) + 1]; if (!to) return; G.save(); G.move(p[0] * k, -p[2] * k); G.scale(k, k);
  const R = (x, y, w, h, c) => G.poly([x, y, x + w, y, x + w, y + h, x, y + h], c), P = RM ? RM.signs.pole : st === 'earth' ? HV.wood : st === 'heaven' ? RU.stoneLo : Art.pal.hell.post, hell = st === 'hell';
  R(-10, -13.4, .7, 13.4, P); R(9.3, -13.4, .7, 13.4, P); R(-10, -13.4, 20, .6, P);
  const pan = (x, txt, bg, fg, dir) => { R(x - 4.3, -13.6, 8.6, 5.4, fg); R(x - 4, -13.3, 8, 4.8, bg); G.sign(txt, x, -12.7, txt.length > 6 ? .168 : .19, fg); G.save(); G.move(x, -9.9); G.rot(dir); G.poly([0, -1.2, 1, 0, .35, 0, .35, 1.1, -.35, 1.1, -.35, 0, -1, 0], fg); G.restore(); };
  if (RM) { const L = t ? { hell: 'deep', earth: 'town', heaven: 'fallen' }[t.st] : st, dim = !t && !open, sg = (x, k, dir, off) => { const [bg, fg] = RM.signs[k]; pan(x, RM.names[k], off ? RM.signs.off[0] : bg, off ? RM.signs.off[1] : fg, dir); }; RM.arch(t ? L : '', R); sg(-4.7, L, t ? -.78 : 0, 0); sg(4.7, t ? 'heaven' : to, .78, dim); if (L === 'fallen') { R(-9, -7.9, 8.6, 2.6, RM.signs.fallen[1]); R(-8.7, -7.6, 8, 2, K.ink); G.sign('X2 OR 0', -4.7, -7.35, .19, K.pink); } G.restore(); return; }
  if (t && t.st === 'heaven') { // left: the broken road, double or nothing. Right: heaven as it should be
    G.save(); G.move(-9.6, -13.4); G.rot(.1 + Math.sin(g.u * 1.6) * .025); G.move(9.6, 13.4); for (let i = 0; i < 4; i++) { const x = -7.9 + i * 2, a = g.u * 7 + i * 2.1, f = 1.5 + .55 * Math.sin(a), w = Math.sin(a * .7) * .3; for (const [q, c] of [[1, RU.holeHi], [.55, K.gold]]) G.poly([x - .85 * q, -13.5, x - .6 * q, -13.5 - f * .5 * q, x + w * q, -13.5 - f * q, x + .6 * q, -13.5 - f * .45 * q, x + .85 * q, -13.5], c); }
    pan(-4.7, 'FALLEN', RU.far, RU.bar, -.78); R(-9, -7.9, 8.6, 2.6, RU.bar); R(-8.7, -7.6, 8, 2, K.ink); G.sign('X2 OR 0', -4.7, -7.35, .19, K.pink); G.poly([-1.6, -13.3, -2.6, -11.6, -1.9, -10.9, -2.9, -8.5, -2.3, -10.8, -3, -11.6], K.ink); G.restore(); pan(4.7, 'HEAVEN', HV.blue, K.white, .78); G.restore(); return;
  }
  if (t && t.st === 'earth') { // the dirt road to the western town goes left, the highway goes on to heaven
    wheel(0, -15.2, 1.7); pan(-4.7, 'TOWN', WT.hat, WT.sign, -.78); for (const y of [-12, -10.3, -8.95]) R(-8.7, y, 8, .1, WT.hat2); G.sign('TOWN', -4.7, -12.7, .19, WT.sign); pan(4.7, 'HEAVEN', HV.blue, K.white, .78); G.restore(); return;
  }
  if (t) { // the fork: left is the burning road to deeper hell, right is the way on to heaven
    for (let i = 0; i < 6; i++) { const x = -8.3 + i * 1.44, a = g.u * 7 + i * 2.1, f = 1.5 + .55 * Math.sin(a) + (i % 2) * .5, w = Math.sin(a * .7) * .3; for (const [q, c] of [[1, Art.pal.deep.tree], [.55, K.gold]]) G.poly([x - .85 * q, -13.5, x - .6 * q, -13.5 - f * .5 * q, x + w * q, -13.5 - f * q, x + .6 * q, -13.5 - f * .45 * q, x + .85 * q, -13.5], c); }
    pan(-4.7, 'HELL', HV.pit, K.gold, -.78); pan(4.7, 'HEAVEN', HV.blue, K.white, .78); G.restore(); return;
  }
  pan(-4.7, st.toUpperCase(), hell ? HV.signOff : HV.signG, hell ? open ? HV.candleOff : K.amber : K.cream, 0); pan(4.7, to.toUpperCase(), to === 'earth' ? open ? HV.signG : HV.signGo : open ? HV.blue : HV.blueOff, open ? K.white : HV.candleOff, .78); G.restore();
}
function lane(un, dir) { // screen spot of a note, relative to the horizon centre
  const du = Math.max(0, un - g.u), z = Z0 + du * LB, big = (z / Z0) ** .45, lx = dir * (PHONE ? 104 : TX) * Z0 / F * big, w = 1 - ease(du / 1.5); let x = lx * F / z, y = CAMH * F / z;
  if (cam.st !== 'space') { const p = proj(g.u + z / LB, lx, .25); if (p[1] > 1) { x = mix(p[0] * F / p[1], x, w); y = mix(-p[2] * F / p[1], y, w); } } if (PHONE) { const q = clamp(1 - du / 2) ** 1.5; return [mix(x, dir * TX, q), mix(y, TY - hy, q), mix(F / z * big * 1.9, PR * 1.6, q)]; } return [x, y, F / z * big];
}
function cloud(x, y, k) { for (const [c, dy] of [[HV.cloudLo, 2 * k], [K.white, 0]]) { G.oval(x, y + dy, 17 * k, 5 * k, c, 16); G.oval(x - 5 * k, y - 4 * k + dy, 8 * k, 6 * k, c, 14); G.oval(x + 6 * k, y - 6 * k + dy, 9 * k, 7 * k, c, 14); } }
// ---------- the third bonus road: heaven in ruins. Double or nothing: at its end you fall back into hell, the next song starts and your whole score doubles. Too many misses on the way and it is all gone
const RU = { hi: C('#39426e'), b1: C('#2a3156'), b2: C('#48486e'), b3: C('#74607c'), b4: C('#b0706c'), b5: C('#f0a258'), far: C('#1b2042'), farHi: C('#5c5b84'), smoke: C('#0f1329'), hole: C('#c2162e'), holeLo: C('#3c0614'), holeHi: C('#ff6a1c'), slab: C('#77789a'), stone: C('#c3c6da'), stoneLo: C('#81859f'), stoneDk: C('#474a66'), feather: C('#eef0fa'), featherLo: C('#9aa0bf'), bar: C('#c79a3e'), bolt: C('#f4f2ff') };
const FALL = 2.4, LAND = -1.2, nextSong = s => songs[(songs.indexOf(s) + 1) % songs.length]; // seconds in the air, and the beat on which you land in hell
function fallTurn(from) { // from = the beat we land in heaven. The turn-off is late in the song, so the broken road ends with it
  const B = g.song.beats, u = Math.max(from + 8, Math.floor((B - 40) / 8) * 8); if (duo || B - u < 20) return; const t = { i: -1, u, to: 0, n: B + 4 - u, on: 0, st: 'heaven', cliff: B - 2 }, near = Math.max(.9, (.38 + WIN[2]) / g.spb), clear = o => o.state || o.u + o.hold < u - near || o.u > u + .9; // no note so close to the sign that hitting it a little late would take the turn by accident
  g.all = g.all.filter(clear); g.notes = g.notes.filter(clear); for (const o of g.notes) if (o.u > u && o.u < u + 3.6) { o.cut = t; if (o.u < u + 2.4) o.dir = 1; }
  g.turns.push(t); buildPath(); const s = nextSong(g.song); if (!g.demo && !bufOf(s)) prepare(s).catch(() => { s.job = null; }); // the next song has to be ready in time
}
function takeRuin() { // the bet is on
  const left = g.notes.filter(o => !o.state).length, s = bufOf(nextSong(g.song)) || mode !== 'play' ? nextSong(g.song) : g.song, all = Math.round(clamp((left + Song.chart(s, g.lv).length) * .07, 6, 40)); g.risk = { left: all, all }; // you may miss 7 in 100
  g.flash = .7; g.flashC = RU.bolt; g.cheer = 0; banner(RM ? RM.say.fallen : 'HEAVEN HAS FALLEN! DOUBLE OR NOTHING'); blip(64, 1.4, .26, 'sawtooth', 24); blip(880, .9, .07, 'triangle', 110);
}
function goDown() { // over the edge: down to hell, twice the score, the next song
  const o = g, own = o.score - (o.carry || 0), id = bestId(o.song, o.lv), live = mode === 'play', want = nextSong(o.song), s = !live || bufOf(want) ? want : songs.find(q => q !== o.song && bufOf(q)) || o.song; if (own > (best[id] || 0)) { best[id] = own; persist(); }
  if (live) { songOver(); stopSrc(); } newRun(s, o.lv, o.auto); Object.assign(g, { score: o.score * 2, carry: o.score * 2, trip: (o.trip || 1) + 1, risk: o.risk, late: o.late, taps: o.taps, combo: o.combo, max: o.max, drop: 1, flash: 1, flashC: RU.holeLo, pot: o.pot * 2, pc: o.pc, side: o.side + o.score, did: o.did, small: o.small || g.small }); goals(); g.openG = g.score >= need('gate'); g.openT = g.side >= need('throne'); est = -FALL; g.u = est / g.spb;
  if (live) { playSong(s, actx.currentTime + FALL, 0, s.custom ? .8 : .85); lastT = performance.now(); blip(900, FALL - .4, .12, 'sine', 90); }
}
function loseAll() { // too many misses: the song dies and the score is gone. What is already in the bank stays there
  if (live()) feats({ lost: 1, combo: g.max, perfect: g.cnt[0], row: g.purest || 0 }, drifted());
  g.lost = Math.max(1, Math.round(g.score)); g.score = 0; g.record = false; g.flash = 0; g.miss = .8; g.active = null;
  if (src) { const t = actx.currentTime, s = src; try { s.playbackRate.setValueAtTime(1, t); s.playbackRate.exponentialRampToValueAtTime(.15, t + 1.2); amp.gain.cancelScheduledValues(t); amp.gain.setTargetAtTime(0, t + .5, .28); s.stop(t + 1.8); } catch (e) {} src = null; if (fx) fx.v.gain.value = 0; }
  tone(150, 1.3, .24, 'sawtooth', 32); tone(392, .9, .1, 'triangle', 92, .1); openBank(); mode = 'done'; row = 0; tally(); g.grade = 'X';
}
const dropY = u => { // how far the horizon moves while you fall: up as you go over the edge, then up from below until you land
  if (ruin() && u > g.hot.cliff) return -(hy + 50) * clamp((u - g.hot.cliff) / 4) ** 2; if (!g.drop) return 0; const a = -FALL / g.spb, k = clamp((u - a) / (LAND - a)); return u < LAND ? (yb - hy + 60) * (1 - k * k) : u < LAND + 4 ? -26 * Math.exp((LAND - u) * 1.7) * Math.cos((u - LAND) * 5) : 0;
};
const inAir = u => ruin() && u > g.hot.cliff ? clamp(u - g.hot.cliff) : g.drop && u < LAND ? clamp((LAND - u) * 2) : 0;
function ruinSky(u, yaw, sx, bump) { // the sky is cracked, the halo has snapped, and hell glows through from underneath
  const D = W + H, band = (y, c) => G.poly([-D, -y, D, -y, D, 0, -D, 0], c), beat = Math.exp(-((u % 1 + 1) % 1) * 4), hx = sx * .9, hb = -hy * .52, R = clamp(hy * .3, 30, 54) + bump;
  band(hy * .66, RU.b1); band(hy * .4, RU.b2); band(hy * .23, RU.b3); band(hy * .11, RU.b4); band(hy * .045, RU.b5); G.oval(hx, hb, R - 3, R - 3, RU.hi, 40);
  for (let i = 0; i < 8; i++) { let a = i / 8 * 6.283 + hash(i + 3) * .7, x = hx + Math.cos(a) * R * .9, y = hb + Math.sin(a) * R * .9, w = 2.6; const P = [[x, y, w]]; for (let j = 0; j < 5; j++) { const l = (14 + 24 * hash(i * 7 + j)) * R / 50, b = a + (hash(i * 5 + j * 3) - .5) * 1.7; x += Math.cos(b) * l; y += Math.sin(b) * l; P.push([x, y, w *= .74]); } for (const [k, c] of [[1.5 + beat * .5, RU.holeHi], [.7, K.goldHi]]) for (let j = 0; j < 5; j++) G.limb(P[j][0], P[j][1], P[j + 1][0], P[j + 1][1], P[j][2] * k, P[j + 1][2] * k, c); }
  for (const [s, e, dx, dy] of [[.35, 2.2, 0, 0], [2.5, 3.55, -7, 5 + Math.sin(u * .5) * 2], [3.9, 5.75, 3, -3], [5.95, 6.5, 13, 10 + Math.sin(u * .7) * 3]]) for (const [r, w, c] of [[2.4, 12, K.goldDk], [1.8, 9, K.goldLo], [1, 5.5, RU.bar], [0, 2.2, K.goldHi]]) G.arc(hx + dx, hb + dy, R + r, R + r, w * R / 50, s, e, c, 40);
  const o = yaw * F, wrap = (x, w) => ((x - o) % w + w) % w - w / 2; // smoke, then what is left standing on the horizon
  { const n = Math.ceil(W / 190) + 2; for (let i = 0; i < n; i++) { const x = wrap(i * 190 + hash(i + 70) * 90, n * 190); for (let j = 7; j >= 0; j--) G.oval(x + j * j * .9 + Math.sin(u * .35 + j + i) * 4, -4 - j * 13, 7 + j * 3.4, 7 + j * 2.4, RU.smoke, 14); } }
  { const n = Math.ceil(W / 78) + 3; for (let i = 0; i < n; i++) { const x = wrap(i * 78 + hash(i + 20) * 40, n * 78), t = hash(i + 61), z = .7 + hash(i + 33) * .55, r = (a, b, c, d, q) => G.poly([a, b, a + c, b, a + c, b + d, a, b + d], q); G.save(); G.move(x, 1); G.scale(z);
    if (t < .5) { r(-27, -4, 54, 5, RU.far); for (let j = 0; j < 5; j++) { const h = [30, 30, 19, 26, 11][(j + i) % 5]; r(-24 + j * 11, -h, 5, h, RU.far); r(-24 + j * 11, -h, 1.4, h, RU.farHi); G.poly([-24 + j * 11, -h, -22 + j * 11, -h - 4, -19 + j * 11, -h], RU.far); } G.poly([-28, -34, -7, -37 + 4 * hash(i), -7, -31, -28, -29], RU.far); G.poly([-28, -34, -7, -37 + 4 * hash(i), -7, -35, -28, -32.6], RU.farHi); }
    else if (t < .76) { G.rot(-.12); G.poly([-9, 2, -7, -40, -3, -46, 1, -41, 4, -49, 8, -38, 11, 2], RU.far); G.poly([-9, 2, -7, -40, -5, -43, -6, 2], RU.farHi); for (const y of [-34, -22, -10]) r(0, y, 3, 6, hash(i + y) > .35 ? RU.holeHi : RU.farHi); }
    else { G.poly([-34, 2, -24, -9, -15, -6, -7, -16, 4, -10, 13, -19, 22, -7, 34, 2], RU.far); G.poly([-7, -16, 4, -10, 2, -8, -8, -13], RU.farHi); G.poly([13, -19, 22, -7, 19, -7, 12, -15], RU.farHi); } G.restore(); } }
  { const s = 9, i0 = Math.floor((o - D * .6) / s), i1 = Math.ceil((o + D * .6) / s); for (let i = i0; i < i1; i++) { const h = hash(i + 11); if (h < .62) continue; const t = 3 + 8 * h * (.7 + .3 * Math.sin(u * (6 + h * 4) + i)), x = i * s - o; G.poly([x - 3.4, 1, x - 1, -t * .5, x + .5, -t, x + 2, -t * .45, x + 4, 1], RU.holeHi); G.poly([x - 1.6, 1, x + .4, -t * .55, x + 2, 1], K.gold); } }
  const c = Math.floor(u / 8), q = u - c * 8; if (q < .45) { let x = (hash(c + 5) - .5) * W * .8, y = -hy; for (let j = 0; j < 7; j++) { const X = x + (hash(c * 9 + j) - .5) * 34, Y = y + hy / 7; for (const [w, k] of [[4.2, RU.b3], [1.8, RU.bolt]]) G.limb(x, y, X, Y, w, w * .9, k); if (j === 3) for (const [w, k] of [[2.6, RU.b3], [1.1, RU.bolt]]) G.limb(X, Y, X + 26, Y + 20, w, w * .5, k); x = X; y = Y; } } // lightning, now and then
}
function pit(k) { // the clouds have holes in them, and hell shines through
  const m = k >> 3, h = hash(m + 17); if (h < .34) return; const c = (h > .67 ? 1 : -1) * (15 + 26 * hash(m + 5)), q = Math.sin(((k & 7) + .5) / 8 * 3.1416) * (3 + 6 * hash(m + 8)), a = k / PS, b = (k + 1) / PS; strip(a, b, c - q - .8, c + q + .8, RU.holeHi); strip(a, b, c - q, c + q, RU.hole);
}
function rubble(k, left = true) { // broken columns, arches, a statue and bits of the golden gate beside the road
  const u = k / PS; if (k % 6 === 0) for (const d of [-1, 1]) {
    if (d > 0 && !left || hash(k * 1.3 + d * 7) < .22) continue; const off = d * (10.5 + 13 * hash(k + d * 3)), t = hash(k * 2.1 + d), h = hash(k + d * 11), lean = (h - .5) * .34;
    stand(u, off, 0, () => {
      if (t < .4) { const H = 3 + 7.5 * h; G.rot(lean); box(-1.2, 0, 2.4, .7, RU.stoneLo); box(-.8, .7, 1.6, H, RU.stone); box(.15, .7, .65, H, RU.stoneLo); box(-.35, .7, .18, H, RU.stoneLo); G.poly([-.8, H + .7, -.8, H + 1.3, -.3, H + .9, .05, H + 2, .4, H + 1.1, .8, H + 1.6, .8, H + .7], RU.stone); }
      else if (t < .58) { for (let i = 0; i < 3; i++) { const x = -3.4 + i * 2.5; box(x, 0, 2.1, 1.7, i & 1 ? RU.stoneLo : RU.stone); box(x, 0, 2.1, .5, RU.stoneDk); G.oval(x + 2.1, .85, .45, .85, RU.stoneDk, 12); } }
      else if (t < .75) { box(-3.9, 0, 1.2, 6.2, RU.stone); box(-3.1, 0, .4, 6.2, RU.stoneLo); box(2.7, 0, 1.2, 3.4, RU.stoneLo); G.poly([2.7, 3.4, 2.9, 4.4, 3.3, 3.7, 3.9, 4.1, 3.9, 3.4], RU.stoneLo); G.arc(0, 6, 3.3, 3.3, 1.2, 1.1, 3.14, RU.stone, 14); }
      else if (t < .88) { G.rot(lean * .5); box(-1.6, 0, 3.2, 1, RU.stoneDk); G.poly([-1.3, 1, 1.3, 1, .75, 5.4, -.75, 5.4], RU.stone); G.poly([.2, 1, 1.3, 1, .75, 5.4, .3, 5.4], RU.stoneLo); G.poly([.5, 5, 3.6, 8.4, 3.3, 5.2, 2, 3.6], RU.stone); G.poly([1.2, 4.6, 3.4, 5.6, 2, 3.6], RU.stoneLo); G.poly([-.5, 4.9, -1.5, 5.9, -1.3, 4.5], RU.stoneLo); if (h > .5) G.oval(0, 6.1, .62, .72, RU.stone, 12); else G.poly([-.4, 5.4, -.1, 5.9, .2, 5.5, .4, 5.7, .4, 5.4], RU.stoneLo); }
      else { G.rot(lean); for (let i = 0; i < 5; i++) { const H = 6.4 - Math.abs(i - 1.6) * .9 - (i > 3 ? 2 : 0); box(-2.2 + i * 1.05, 0, .26, H, RU.bar); G.oval(-2.07 + i * 1.05, H, .26, .4, K.goldHi, 8); } box(-2.4, 1.2, 4.7, .3, K.goldLo); box(-2.4, 4, 3.9, .3, K.goldLo); }
    }, d);
  }
  if (k % 9 === 4) { const d = hash(k + 2) > .5 ? 1 : -1, h = hash(k + 4); if (d < 0 || left) stand(u, d * (12 + 12 * h), 7 + 5 * h + Math.sin(g.u * 1.1 + k) * .7, () => { G.rot(Math.sin(g.u * .6 + k) * .2); const z = .7 + h; G.scale(z); G.poly([-1.7, .2, -.9, 1, 1, 1.1, 1.8, .3, .8, -.9, -.6, -1.2], RU.stoneLo); G.poly([-1.7, .2, -.9, 1, 1, 1.1, 1.8, .3], RU.stone); G.poly([.8, -.9, -.6, -1.2, -.9, -.8, .5, -.5], RU.holeHi); }); } // pieces of heaven hang in the air
  if (k % 8 === 0) for (const d of [-1, 1]) if (hash(k + 70 + d) > .62 && (d < 0 || left)) flame(u, d * (9.5 + 9 * hash(k * 3 + d)), .7 + .7 * hash(k + 40 + d), k + d);
}
function ruinAir(u) { // in front of the view: feathers coming down, sparks going up; and everything rushes past while you fall
  const a = inAir(u); if (RM && ruin() && a < 1) RM.air(u); else if (ruin() && a < 1) for (let i = 0; i < 40; i++) {
    const h = hash(i + 8), y = ((hash(i + 3) + u * (.02 + .03 * h)) % 1) * (yb + 16) - 8, x = ((hash(i) * W + Math.sin(u * .9 + i) * 12 - g.slip * u) % W + W) % W; if (i % 4 === 0) { const z = 1 + h, Y = yb - y; G.poly([x, Y - z, x + z, Y, x, Y + z, x - z, Y], h > .5 ? K.gold : RU.holeHi); continue; }
    const z = .8 + 1.2 * h; G.save(); G.move(x, y); G.rot(Math.sin(u * 1.2 + i * 2) * 1.1); G.scale(z); G.poly([-3.4, .2, -1.4, -1.3, 2.4, -.7, 3.8, 0, 2.4, .8, -1.4, 1.2], i & 1 ? RU.feather : RU.featherLo); G.poly([-4.6, .2, 2.6, -.1, 2.6, .2, -4.6, .5], RU.stoneDk); G.restore();
  }
  if (a > 0) for (let i = 0; i < 44; i++) { const h = hash(i + 7), x = hash(i) * W, l = (16 + 60 * h) * a, y = yb + 20 - (((hash(i + 40) + u * (.5 + .7 * h)) % 1 + 1) % 1) * (yb + 100); if (i % 6 === 0) { const z = 3 + 6 * h; G.save(); G.move(x, y); G.rot(u * (1 + h) + i); G.poly([-z, -.3 * z, -.2 * z, -z, z, -.4 * z, .7 * z, .8 * z, -.6 * z, .7 * z], RU.stoneLo); G.poly([-z, -.3 * z, -.2 * z, -z, z, -.4 * z, .1 * z, -.1 * z], RU.stone); G.restore(); } else G.poly([x, y, x + 1.8, y, x + 1.2, y + l, x + .6, y + l], i % 3 ? K.cream : RU.holeHi); }
}
function gamble(x, y) { // how many misses are left before it is all gone
  const r = g.risk; if (!r || g.demo || mode === 'done') return; const low = r.left <= 3, c = low ? K.pink : K.goldHi, w = r.all > 26 ? 3 : r.all > 16 ? 4 : 5; G.text(r.left + (r.left === 1 ? ' MISS LEFT' : ' MISSES LEFT'), x, y, low && (g.u % 1 + 1) % 1 > .6 ? K.white : c, 1, 0, K.ink);
  for (let i = 0; i < r.all; i++) G.rect(x + i * w - 1, y + 10, w + 1, 8, K.ink); for (let i = 0; i < r.all; i++) G.rect(x + i * w, y + 11, w - 1, 6, i < r.left ? c : RU.stoneDk);
}
function doubled() { // the number counts up to twice the score while you fall
  if (!g.drop || g.u > 4 || mode === 'done' || mode === 'pause') return; const a = -FALL / g.spb, n = Math.round(g.carry * (.5 + .5 * ease((g.u - a) / (LAND - a)))), x = titleX(), y = PHONE ? 84 : Math.min(56, yb - 170); G.text('SCORE X2', x, y, K.goldHi, 3, .5, K.ink); G.text(num(n), x, y + 27, K.white, 2, .5, K.ink); G.text(g.risk.left + ' MORE MISSES AND IT IS GONE', x, y + 48, K.cream, 1, .5, K.ink);
}
// ---------- the giant gate at the end of heaven. You see it coming from far away; after the last note the car rolls to a stop and its doors swing open
const GC = { lo: C('#e08c1a'), dk: C('#8c4a12'), pale: C('#ffe694'), wall: C('#f3f8ff'), sh: C('#c6d9fb'), sh2: C('#8fb2ee'), ray: C('#4a9cff'), ray2: C('#74b4ff'), lit: C('#fff4c4'), glow: C('#ffe88c'), sky: C('#2a8bff') };
const OPEN = 3.8, OW = 58, GY = 52, GR = 34; // seconds until the results; half the width of the doorway, where its arch begins, and how far the arch rises
const home = q => !!q && q.jumps.length > 0 && q.jumps[q.jumps.length - 1].to === 'heaven' && !(q.hot && q.hot.st === 'heaven'), lastU = () => g.song.beats - 2.5; // the last bar never has notes
const now = () => g.u > lastU() ? g.after ?? g.u : g.u, sceneT = () => (now() - lastU()) * g.spb, swing = () => g.end === 'shut' ? 0 : ease((sceneT() - .4) / 2.4);
const coast = u => { const a = lastU(), D = OPEN / g.spb, x = clamp(u - a, 0, D); if (u > a && thru()) { const T = THRU / g.spb, z = clamp(u - a, 0, T); return a + z + (gateU() - a - T) * (z / T) ** 2.5; } return u <= a ? u : a + x - x * x / (2 * D); }; // the car slows down evenly and stops when the results appear, or it speeds up and drives through the doors
const gateQ = () => Math.min((hy - 4) / 116, (cx - 4) / 84), swerve = () => { const q = gateQ(), x = Math.min(44 + 84 * q, cx - 58 * q - 4); return hy - yb + 132 > (x < 44 + 84 * q ? 29 : 12) * q && x > 20 ? Math.atan(x / F) : 0; }, // in a wide, low window she would stand in front of the doors: there the car drifts to a stop at an angle
  gateU = () => lastU() + OPEN / g.spb / 2 + F / gateQ() / LB / Math.cos(swerve()); // it stops where the gate just fills the windscreen
const endU = () => home(g) || duo && home(duo.p[1 - duo.i].g) ? lastU() + (!duo && SPAN[g.end] || OPEN) / g.spb : g.song.beats + 2;
const shine = t => swing() * (t.z - 5), broad = v => 6.5 + 44 * clamp((v - lastU() + 1) / (gateU() - lastU() + 1)) ** 1.6; // how far the light has come; half the width of the road, which fans out in front of the gate
function gateAt(u, sx) { // a landmark on the horizon at first, a real place on the road for the last stretch
  const w = ease((u - lastU() + 3) / 3), p = w > 0 ? proj(gateU(), 0, 0) : [0, 1], pz = Math.max(p[1], 20); return { z: mix((gateU() - u) * LB, pz, w), x: mix(sx, p[0] * F / pz, w) };
}
function gateRays(t) { // light in the sky behind it
  const q = F / t.z, o = swing(), v = g.after ?? g.u, y = (CAMH - 44) * q, R = 26 + 122 * q + 7 * Math.exp(-((v % 1 + 1) % 1) * 4) + o * (W + H) * .8;
  for (const [n, k, w, c, s] of [[14, 1, .1, GC.ray, .03], [11, .66, .075, GC.ray2, -.045]]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + v * s, r = R * k * (.82 + .3 * hash(i + n)), h = w + .03 * o; G.poly([t.x, y, t.x + Math.cos(a - h) * r, y + Math.sin(a - h) * r, t.x + Math.cos(a + h) * r, y + Math.sin(a + h) * r], c); }
}
function gate(t) {
  if (RM) return RM.gate(t);
  const q = F / t.z, o = swing(), v = g.after ?? g.u, s0 = sceneT(), fine = q > .33, arch = (r, h, n = 9) => { const a = []; for (let i = -n; i <= n; i++) { const f = i / n * 1.5708; a.push(Math.sin(f) * r, GY + Math.cos(f) * h); } return a; };
  const P = (x, y, d = 0) => { const k = F / (t.z + d); return [t.x + x * k, (CAMH - y) * k]; }, put = (L, c, d = 0) => { const a = []; for (let i = 0; i < L.length; i += 2) a.push(...P(L[i], L[i + 1], d)); G.poly(a, c); };
  const R = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1], pair = (L, c) => { for (const s of [-1, 1]) put(L.map((n, i) => i % 2 ? n : n * s), c); }, disc = (x, y, r, c, n = 14) => { for (const s of [-1, 1]) { const p = P(x * s, y); G.oval(p[0], p[1], r * q, r * q, c, n); } };
  const herald = () => { // a stone angel blowing a golden trumpet
    for (const s of [-1, 1]) { const p = P(s * 112.2, 44), st = step12(v, s); solid(p[0], p[1], q * 3.75, BOX.stroll, 'heaven', -s * .95, d => Angels.herald(d, st), { id: 'h' + s, step: st, stone: Angels.MARBLE }); }
    for (const s of [-1, 1]) { if (s0 > .9 && o > 0) for (let i = 0; i < 3; i++) { const f = ((s0 - .9) * 1.1 + i / 3) % 1, b = P(s * 93, 88.4), a = s > 0 ? -2.53 : -.61; if (s0 - .9 > i * .3) G.arc(b[0], b[1], (4 + 15 * f) * q, (4 + 15 * f) * q, 1.7 * (1 - f) * q, a - .5, a + .5, i & 1 ? K.white : K.goldHi, 8); } } // and the sound of it
  };
  // light falls out onto the ground
  if (o > 0) { const L = shine(t), a = OW * (1 - Math.cos(o * 1.36)) + 4, b = a + L * .34; G.poly([...P(-a, 0), ...P(a, 0), ...P(b, 0, -L), ...P(-b, 0, -L)], GC.glow); }
  // the long white wall on both sides
  pair(R(76, 0, 446, 30), GC.wall); pair(R(76, 0, 446, 8), GC.sh); pair(R(76, 30, 446, 33.5), K.white); pair(R(76, 25.4, 446, 27.6), K.gold);
  for (const x of [112, 164, 216, 268, 320, 372, 424]) { if (fine) for (const n of [x - 17, x + 17]) pair([n - 6.5, 3, n + 6.5, 3, n + 6.5, 15, n + 4, 19, n, 21, n - 4, 19, n - 6.5, 15], GC.sh2); pair(R(x - 5, 0, x + 5, 41), K.white); pair(R(x + 1, 0, x + 5, 41), GC.sh); pair(R(x - 7, 41, x + 7, 44), K.white); if (x === 112) { herald(); continue; } disc(x, 49, 4.8, GC.lo); disc(x, 49, 4, K.gold); if (fine) disc(x - 1.3, 50.4, 1.5, K.goldHi, 8); }
  // two towers with golden domes; a halo floats over each
  pair(R(57, 0, 81, 85), GC.wall); pair(R(71, 0, 81, 85), GC.sh); pair(R(77.5, 0, 81, 85), GC.sh2); pair(R(54.5, 0, 83.5, 5), K.white); pair(R(54.5, 0, 83.5, 1.8), GC.sh2);
  for (const y of [28, 60]) pair(R(56, y, 82, y + 2.8), K.gold);
  if (fine) for (const [y, h] of [[9, 12], [36, 16], [67, 10]]) { pair([62.5, y, 70, y, 70, y + h - 3, 66.25, y + h, 62.5, y + h - 3], GC.dk); pair([63.6, y + 1, 68.9, y + 1, 68.9, y + h - 3.5, 66.25, y + h - 1.4, 63.6, y + h - 3.5], K.goldHi); }
  pair(R(54, 84, 84, 88.5), K.white); pair(R(55, 82, 83, 84.4), K.gold);
  { const dome = (k, x = 69) => { const a = []; for (let i = 0; i <= 12; i++) { const f = i / 12 * 3.1416; a.push(x + Math.cos(f) * 13 * k, 88.5 + Math.sin(f) ** .8 * 16 * k); } return a; }; pair(dome(1), GC.lo); pair(dome(.86, 67.8), K.gold); if (fine) pair(dome(.42, 64.5), K.goldHi); pair(R(68, 103, 70, 109), K.gold); disc(69, 110, 2, K.goldHi, 10); }
  for (const s of [-1, 1]) { const p = P(s * 69, 116 + Math.sin(v * .8 + s)); G.arc(p[0], p[1], 10 * q, 3.2 * q, 2.2 * q, 0, 6.2832, K.gold, 22); G.arc(p[0], p[1] - .5 * q, 9.4 * q, 2.7 * q, .9 * q, 0, 6.2832, K.goldHi, 22); }
  // the arch between them, with a winged halo on top
  const crown = []; for (let i = 0; i <= 14; i++) { const x = 58 - i / 14 * 116; crown.push(x, 84 + 21 * Math.cos(x / 58 * 1.5708) ** .85); }
  put([...arch(OW, GR), 58, 84, ...crown, -58, 84], GC.wall); { const a = []; for (let i = 0; i < crown.length; i += 2) a.push(crown[i], crown[i + 1]); for (let i = crown.length - 2; i >= 0; i -= 2) a.push(crown[i] * .985, crown[i + 1] - 3.4); put(a, K.gold); }
  if (fine) { disc(45, 80, 5.4, K.gold); disc(45, 80, 4, GC.sh); }
  { const p = P(0, 114), up = Math.sin(v * .8) * .6; for (const s of [-1, 1]) for (const [x, y, w] of [[44, 122, 3.4], [40, 116, 3], [33, 111, 2.8], [25, 107, 2.4]]) { const X = s * x, a = [s * 7, 112, X * .5, (112 + y) / 2 + w + 1 + up, X * .88, y + w * .6 + up, X, y + up, X * .8, y - w + up, X * .45, (112 + y) / 2 - w * .8]; put(a, y > 118 ? K.white : y > 109 ? GC.wall : GC.sh); } G.arc(p[0], p[1], 12 * q, 12 * q, 5 * q, 0, 6.2832, GC.lo, 26); G.arc(p[0], p[1], 11.2 * q, 11.2 * q, 3.3 * q, 0, 6.2832, K.gold, 26); G.arc(p[0], p[1], 10.4 * q, 10.4 * q, 1.3 * q, 0, 6.2832, K.goldHi, 26); }
  // the doorway: a deep frame, and light
  const hole = [-OW, 0, ...arch(OW, GR), OW, 0]; put(hole, GC.sh2);
  if (o > 0) {
    put(hole, K.goldHi, 7); const reach = a => { const X = Math.cos(a), Y = Math.sin(a); let r = 10; while (r < 80) { const x = Math.abs(X * r), y = 36 + Y * r; if (x > OW || y < 0 || y > GY && ((x / OW) ** 2 + ((y - GY) / GR) ** 2 > 1)) break; r += 2; } return r; };
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + v * .06, L = [0, 36]; for (const b of [a - .1, a + .1]) { const r = reach(b); L.push(Math.cos(b) * r, 36 + Math.sin(b) * r); } put(L, K.cream, 7); }
    const inner = k => hole.map((n, i) => i % 2 ? 4 + n * k : n * k), beat = .03 * Math.sin(v * 1.6); put(inner(.72 + beat), K.cream, 7); put(inner(.5 + beat), K.white, 7);
    for (const [x, r, c] of [[-44, 9, GC.pale], [40, 10, GC.pale], [-24, 9, K.cream], [22, 8, K.cream], [-3, 9, K.white], [47, 6, K.white], [-50, 6, K.white]]) { const p = P(x, 2, 7), k = F / (t.z + 7); G.oval(p[0], p[1], r * 1.25 * k, r * .7 * k, c, 16); }
  }
  // two golden doors, each with a wing and half a halo. They swing away from you
  const th = o * 1.34, co = Math.cos(th), si = Math.sin(th), top = m => { const a = []; for (let i = 0; i <= 8; i++) { const f = i / 8 * 1.5708; a.push(Math.min(OW - m * .4, OW - (OW - m) * Math.sin(f)), GY + (GR - m) * Math.cos(f)); } return a; }, half = (r, y = 48) => { const a = []; for (let i = 0; i <= 10; i++) { const f = (i / 10 - .5) * 3.1416; a.push(OW - r * Math.cos(f), y + r * Math.sin(f)); } return a; };
  for (const s of [-1, 1]) {
    const D = (L, c) => { const a = []; for (let i = 0; i < L.length; i += 2) a.push(...P(s * (OW - L[i] * co), L[i + 1], 7 + L[i] * si)); G.poly(a, c); };
    D([0, 0, OW, 0, ...top(0)], GC.dk); D([1.8, 1.8, OW - .8, 1.8, ...top(2.2)], K.gold); if (!fine) { D(half(13), K.white); continue; }
    D([4, 29, OW - 2.4, 29, ...top(5.4)], GC.lo); D([5.4, 30.4, OW - 2.4, 30.4, ...top(6.8)], GC.pale);
    for (const [a, b] of [[5, 28], [32.5, 54.5]]) { D(R(a, 5, b, 22), GC.lo); D(R(a + 1.5, 6.5, b - 1.5, 20.5), GC.pale); D([(a + b) / 2, 8.4, b - 3.4, 13.5, (a + b) / 2, 18.6, a + 3.4, 13.5], K.gold); }
    D(R(1.8, 23.6, OW - .8, 27.2), GC.lo); D(R(1.8, 25.6, OW - .8, 27.2), K.goldHi);
    const wing = (g0, c) => { [[8, 62, 4.2], [9, 54.5, 3.8], [13, 47.5, 3.6], [19, 41.2, 3.4], [26.5, 36, 3]].forEach(([x, y, w], i) => { const bx = 47, by = 47, dx = x - bx, dy = y - by, l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, e = w + g0, f = 1 + g0 / l; D([bx, by, bx + dx * .45 + nx * e, by + dy * .45 + ny * e, bx + dx * .85 * f + nx * e * .8, by + dy * .85 * f + ny * e * .8, bx + dx * f, by + dy * f, bx + dx * .85 * f - nx * e * .5, by + dy * .85 * f - ny * e * .5, bx + dx * .45 - nx * e * .6, by + dy * .45 - ny * e * .6], c || (i < 2 ? K.white : i < 4 ? GC.wall : GC.sh)); }); };
    wing(1.3, GC.dk); wing(0);
    D(half(16.6), GC.dk); D(half(15.3), K.gold); D(half(13.6), K.goldHi); D(half(11.6), GC.dk); D(half(10.4), GC.sky); D([OW, 40.6, OW - 3.4, 40.6, OW - 1.9, 46.6, OW - 3, 48.6, OW - 2.7, 51.2, OW, 52.8], s0 > 0 ? K.white : GC.dk);
  }
  if (o < .03) { const w = (.3 + 1.1 * ease((now() - lastU() + 10) / 10)) * (g.end === 'shut' ? 1 - ease((s0 - .3) / .5) : 1); if (w > .05) put([-w, 1, w, 1, w, GY + GR - 1, -w, GY + GR - 1], K.white, 7); } // light already shines through the crack
  if (s0 > 0 && s0 < .8 && g.end !== 'shut') { const r = Math.sin(s0 / .8 * 3.1416) * 40 * q, p = P(0, 47, 7); for (const [k, c] of [[1, K.goldHi], [.62, K.white]]) for (const [a, b] of [[1, .13], [.13, 1]]) G.poly([p[0] - r * k * a, p[1], p[0], p[1] - r * k * b, p[0] + r * k * a, p[1], p[0], p[1] + r * k * b], c); } // the lock springs open
  { const a = arch(OW + 5, GR + 5), b = arch(OW, GR), L = [OW + 5, 0, OW, 0]; for (let i = b.length - 2; i >= 0; i -= 2) L.push(b[i], b[i + 1]); L.push(-OW, 0, -OW - 5, 0, ...a); put(L, K.gold); } // a golden band around the doorway
  if (fine) for (let i = -4; i <= 4; i++) { const f = i / 4.6 * 1.5708, p = P(Math.sin(f) * (OW + 2.5), GY + Math.cos(f) * (GR + 2.5)); G.oval(p[0], p[1], 1.5 * q, 1.5 * q, K.white, 8); }
  if (g.end === 'shut') lockUp(s0, P, q);
  for (const [x, k] of [[62, .95], [84, 1.25], [104, .9], [131, 1.4], [158, 1], [186, 1.35], [222, 1.1], [255, 1.4], [288, 1.2], [322, 1.35], [356, 1.1], [392, 1.5], [425, 1.7], [446, 2.5]]) for (const s of [-1, 1]) { const p = P(s * (x + Math.sin(v * .25 + x) * 1.5), 1); cloud(p[0], p[1] + 2 * q, k * q * .92); } // it stands on clouds
}
function plaza(k, lit, P) { // one step of the marble forecourt
  const [lit1, lit2, pale] = RM ? RM.court : [GC.lit, K.white, GC.pale];
  const a = k / PS, b = (k + 1) / PS, wa = broad(a), wb = broad(b), ea = .9 + (wa - 6.5) * .05, eb = .9 + (wb - 6.5) * .05, Q = (l0, l1, r1, r0, c) => quad([proj(a, l0, 0), proj(b, l1, 0), proj(b, r1, 0), proj(a, r0, 0)], c), c = (k >> 1) & 1 ? P.kerbA : P.kerbB;
  for (const s of [-1, 1]) Q(s * (wa - .1), s * (wb - .1), s * (wb + eb), s * (wa + ea), c); Q(-wa, -wb, wb, wa, lit ? lit1 : P.road);
  if (proj(a, 0, 0)[1] < 120) { const T = 5.5, r = k >> 1, n = Math.ceil(wb / T); for (let i = -n; i < n; i++) if ((r + i) & 1) { const l = i * T, m = l + T; if (l < wa && m > -wa) Q(clamp(l, -wa, wa), clamp(l, -wb, wb), clamp(m, -wb, wb), clamp(m, -wa, wa), lit ? lit2 : pale); } }
}
function gateAir(t) { // birds and golden sparks come out of the light
  if (RM) return RM.gateAir(t);
  const s0 = sceneT(), v = g.after ?? g.u; if (s0 < .9 || g.end === 'shut') return; const P = (x, y, d) => { const k = F / Math.max(t.z + d, 9); return [t.x + x * k, (CAMH - y) * k, k]; };
  for (let i = 0; i < 30; i++) { const s = (s0 - .9 - hash(i + 2) * 2.6) / 3; if (s < 0) continue; const f = s % 1, a = (hash(i) - .5) * 5.2, p = P(Math.sin(a) * (14 + 95 * f), 30 + Math.cos(a) * 40 * f + 14 * f - 34 * f * f, 6 - t.z * .7 * f), z = (1.1 - f) * (.5 + .35 * hash(i + 9)) * p[2] + .4; G.poly([p[0], p[1] - z, p[0] + z, p[1], p[0], p[1] + z, p[0] - z, p[1]], i % 3 ? K.goldHi : K.white); }
  const L = []; for (let i = 0; i < 12; i++) { const s = (s0 - 1.15 - i * .34) / 4.1; if (s >= 0) L.push([s % 1, i]); } L.sort((a, b) => a[0] - b[0]);
  for (const [f, i] of L) { // small white birds, each with a halo of its own
    const d = i & 1 ? 1 : -1, p = P(d * (5 + (34 + 58 * hash(i + 4)) * f), 26 + (34 + 34 * hash(i + 8)) * Math.sin(f * 2) - 8 * f, 8 - t.z * .8 * f), x = p[0], y = p[1], k = Math.max(1.3, 3.1 * p[2]), w = Math.sin(s0 * 13 + i * 2.1);
    for (const s of [-1, 1]) { G.poly([x + s * k * .2, y - k * .2, x + s * k * 1, y - k * (.35 + w * .5), x + s * k * 2.1, y - k * w * 1.05, x + s * k * 1.1, y + k * (.2 - w * .25), x + s * k * .25, y + k * .3], s * d > 0 ? K.white : GC.sh); }
    G.oval(x, y, k * .55, k * .46, K.white, 12); G.oval(x + d * k * .32, y - k * .42, k * .36, k * .34, K.white, 10); G.poly([x + d * k * .6, y - k * .5, x + d * k * 1, y - k * .34, x + d * k * .6, y - k * .2], K.amber); if (k > 4) { G.rect(x + d * k * .36, y - k * .52, Math.max(1, k * .12), Math.max(1, k * .16), K.ink); G.arc(x + d * k * .32, y - k * 1.02, k * .46, k * .16, Math.max(.8, k * .11), 0, 6.2832, K.gold, 14); }
  }
}
let swallow = false; const skip = () => { if (g.bells && !duo && mode === 'play' && sceneT() > ({ shut: 3, throne: THRU + 2, god: THRU + 2 }[g.end] || 1.6)) finish(); }; // a press once the doors are well open goes straight to the results
let rung = -9, choir = null;
function brass(f, d, vol, t, out = choir2()) { // one trumpet note: it opens up, then wavers a little
  const o = actx.createOscillator(), o2 = actx.createOscillator(), q = actx.createBiquadFilter(), v = actx.createGain(), w = actx.createOscillator(), wg = actx.createGain(); o.type = o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f; o2.detune.value = 9; q.type = 'lowpass'; q.Q.value = 1.2;
  q.frequency.setValueAtTime(f * 1.5, t); q.frequency.linearRampToValueAtTime(f * 5.5, t + .06); q.frequency.linearRampToValueAtTime(f * 3, t + d + .1); w.frequency.value = 5.4; wg.gain.setValueAtTime(0, t); wg.gain.linearRampToValueAtTime(f * .006, t + .5); w.connect(wg); wg.connect(o.frequency); wg.connect(o2.frequency);
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .03); v.gain.setValueAtTime(vol, t + d * .7); v.gain.linearRampToValueAtTime(0, t + d + .12); o.connect(q); o2.connect(q); q.connect(v).connect(out); for (const x of [o, o2, w]) { x.start(t); x.stop(t + d + .2); }
}
let horns = null; const choir2 = () => horns || (horns = actx.createGain(), horns.connect(actx.destination), horns);
function ring() { // the lock, the heavy doors, then a choir and bells, in the key the built-in songs end in. In a two-player race only once
  if (!actx || actx.state !== 'running' || mode !== 'play') return; const T = actx.currentTime; if (T - rung < 2) return; rung = T; const r = g.song.music === 1 ? 196 : 146.83;
  if (amp) amp.gain.setTargetAtTime(amp.gain.value * .45, T, .3); // your own song may still be ringing out
  tone(190, .1, .3, 'square', 70); tone(2400, .05, .07, 'square', 1300, .02); tone(88, .35, .36, 'sine', 48, .16); tone(44, 2.5, .2, 'sawtooth', 56, .4); tone(66, 2.3, .08, 'square', 52, .45); tone(62, .7, .4, 'sine', 34, 2.75);
  for (const [at, m, d] of [[.95, 2, .1], [1.1, 2, .1], [1.25, 2, .1], [1.4, 3, .5], [1.95, 2.52, .16], [2.15, 3, .16], [2.35, 4, 1.5]]) for (const [k, l] of [[1, .1], [m === 4 ? .75 : m === 3 ? 2.52 / 3 : m === 2 ? .75 : 2 / 2.52, .065]]) brass(r * m * k, d, l, T + at);
  const f = actx.createBiquadFilter(), v = choir = actx.createGain(); f.type = 'lowpass'; f.Q.value = .8; f.frequency.setValueAtTime(420, T); f.frequency.linearRampToValueAtTime(2200, T + 2.6); f.frequency.linearRampToValueAtTime(700, T + 6.4);
  v.gain.setValueAtTime(0, T); v.gain.linearRampToValueAtTime(.055, T + 1); v.gain.linearRampToValueAtTime(.11, T + 2.6); v.gain.linearRampToValueAtTime(.095, T + 4); v.gain.linearRampToValueAtTime(0, T + 6.6); f.connect(v).connect(actx.destination);
  for (const m of [1, 1.5, 2, 2.52, 3, 4]) for (const d of [-7, 6]) { const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = r * m; o.detune.value = d; o.connect(f); o.start(T); o.stop(T + 6.7); }
  [4, 5.04, 6, 8, 10.08, 12].forEach((m, i) => { tone(r * m, 1.6, .08, 'sine', r * m, 1.1 + i * .22); tone(r * m * 2, .8, .024, 'triangle', r * m * 2, 1.1 + i * .22); });
}
function hush() { for (const c of [choir, horns]) if (c) try { c.gain.cancelScheduledValues(actx.currentTime); c.gain.setTargetAtTime(0, actx.currentTime, .08); } catch (e) {} choir = horns = null; } // a new drive: quiet
// ---------- the four endings. What you earned decides, as the last bar begins, what waits at the gate.
// Too few points: it stays locked. Enough points from the secret roads: you roll through it, up to God's throne. All three roads and nearly everything there was to earn: you leave in God's own car
const GATE = .23, THRONE = .4, TOP = .8, THRU = 4.2, HALL = 6.4, SWAP = 12.6, SPAN = { shut: 5.6, open: OPEN, throne: 12.8, god: 21 }; // the three limits, as parts of a perfect drive. Then seconds after the last note: through the doors, the way up to the throne, the change of cars, the results
let fate = ''; // only for tests
const streak = c => 1 + Math.min(3, c >> 4), worth = (o, m) => (o.hold ? 600 : 300) * m + o.hold * g.spb * 400, ideal = o => { g.pot += worth(o, streak(++g.pc)) * (twice() ? 2 : 1); }; // pot: what a perfect driver would have by now on the same roads
const need = k => Math.round((k === 'gate' ? g.full * GATE : k === 'throne' ? g.sideMax * THRONE : g.pot * TOP) / 1000) * 1000, roads = () => ['hell', 'earth', 'heaven'].filter(s => g.did[s]).length, thru = () => g.end === 'throne' || g.end === 'god';
function goals() { // full: a perfect drive down the main road. sideMax: what the hell road and the dirt road could add to it
  let c = g.pc, all = 0, side = 0; const L = g.notes.map(o => { const w = worth(o, streak(++c)); all += w; return [o.u, w]; }), sum = (u, n) => 1000 + L.reduce((a, [v, w]) => a + (v > u && v <= u + n ? w : 0), 0), ex = [...g.exits], t = g.turns[0];
  if (t && !t.i) { side += sum(t.u, t.n); if (t.to) ex[0] = t.to; } if (g.worlds.length > 2 && ex.length) { const p = townPlan(ex, g.song.beats, ex[0] + SPACE); if (p) side += sum(p.u, p.n); } g.full = all; g.sideMax = side;
}
function verdict() { if (duo || g.demo) return 'open'; if (fate) return fate; if (g.score < need('gate')) return 'shut'; if (!RM && roads() > 2 && !g.small && g.score >= need('top')) return 'god'; return g.side > 0 && g.side >= need('throne') ? 'throne' : 'open'; }
function aim() { // the next thing to reach: its picture, its name, how far you are
  const a = need('gate'), b = need('throne'); if (g.score < a) return ['gate', 'GATE', short(g.score) + '/' + short(a)]; if (b && g.side < b) return ['throne', RM ? RM.king : 'THRONE', short(Math.round(g.side)) + '/' + short(b)];
  if (g.small || RM) return null; return roads() < 3 ? ['god', 'ROADS', roads() + '/3'] : ['god', 'MAX SCORE', Math.floor(g.score / (g.pot || 1) * 100) + '/' + Math.round(TOP * 100) + '%'];
}
const ICON = { gate: ['..###..', '.#...#.', '.#...#.', '#######', '###.###', '###.###', '#######'], throne: ['#..#..#', '##.#.##', '#######', '#######', '.......', '#######', '.......'], god: ['.......', '..###..', '.#...#.', '#######', '#######', '.#...#.', '.......'] };
const icon = (k, x, y, c) => ICON[k].forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '#') G.rect(x + i, y + j, 1, 1, c); });
function goal(x, y) { // under the score: what the gate, the throne or God's car still needs
  if (g.demo || duo || g.bells || mode === 'done') return; const a = aim(); if (!a) return; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) icon(a[0], x + i, y + j, K.ink); icon(a[0], x, y, K.goldHi); G.text(a[1] + ' ' + a[2], x + 11, y, a[0] === 'gate' ? K.cream : K.gold, 1, 0, K.ink);
}
function tell() { // a word when something is reached, and on the way to the gate
  if (g.demo || duo || g.bells || g.lost || g.banT > 0 || g.u < 4) return; const st = stage(g.u), a = need('gate'), b = need('throne'), up = st === 'heaven' && home(g), word = s => { banner(s); g.banT = 2.2; };
  if (!g.openG && g.score >= a) { g.openG = 1; if (!up) word('ENOUGH POINTS: THE GATE WILL OPEN'); } else if (!g.openT && b && g.side >= b) { g.openT = 1; word(RM ? RM.say.throne : "SECRET POINTS: GOD'S THRONE AWAITS"); }
  else if (up && !g.told) { g.told = 1; word(g.openT ? RM ? RM.say.throne2 : "GOD'S THRONE AWAITS YOU" : g.openG ? 'THE GATE WILL OPEN FOR YOU' : 'THE GATE NEEDS ' + num(a) + ' POINTS'); } else if (up && g.score < a && !g.warned && g.u > lastU() - 20) { g.warned = 1; word('THE GATE NEEDS ' + num(a - g.score) + ' MORE'); }
}
function payOut() { // the points are safe as soon as you reach the end of the road: closing the game during the last scene loses nothing
  if (g.paid) return; g.paid = 1; if (live()) songOver(1, g.score); openBank(); bank.cash += g.score; saveBank();
  const id = bestId(g.song, g.lv), own = g.score - (g.carry || 0); g.record = own > (best[id] || 0); if (g.record) { best[id] = own; persist(); } // a song's best counts only what you earned in that song
}
function scene(dt) { // what happens when. It runs on behind the results
  const s = sceneT(), on = (n, t) => g.step === n && s >= t && (g.step = n + 1); if (mode === 'done') { g.flash = Math.max(0, g.flash - dt * 2.4); g.miss *= Math.exp(-dt * 3); }
  if (on(0, -9)) { smile('wow', OPEN + 1); if (!thru() && swerve()) { g.slipT = -1; g.slipHold = 1.5 / g.spb; } if (g.end === 'shut') knell(); else { ring(); if (thru()) anthem(); } }
  if (g.end === 'shut') { if (on(1, 1.1) || on(2, 1.5)) g.miss = .3; if (on(3, 2.2)) { g.miss = .8; g.cheer = 0; } return; }
  if (on(1, 1.15)) { smile('star'); g.flash = .42; g.flashC = K.cream; }
  if (g.end === 'god') { if (!g.swap && s > THRU + .4) Art.coatSoon?.(prizes('god').find(q => q[0] === 'car')[1], buf, W, H, view, yb); if (on(2, SWAP)) { g.swap = 1; g.flash = 1; g.flashC = K.white; for (const [k, q] of prizes('god')) put(k, q); put('hair', Art.skins.hair[0]); Art.idolTwirl?.(1); } if (g.swap && !card) Art.idolCrack?.(ease((s - SWAP - .7) / 2.6)); }
}
function endFace() { // her face in the last scenes
  const s = sceneT(), t = s - SWAP; if (g.end === 'shut') return s < 1 ? 'wow' : s < 2.9 ? 'shock' : s < 4.2 ? 'sad' : ['cry', 'sad', 'pout', ''][Math.floor((s - 4.2) / 3) % 4];
  if (s < THRU) return s < 1.2 ? 'wow' : 'star'; if (g.end === 'god' && t > 0) return t < 1.6 ? 'wow' : ['heart', 'happy', 'star', 'wink', ''][Math.floor((t - 1.6) / 2.6) % 5];
  return s < THRU + 2.6 ? 'wow' : ['star', 'happy', 'heart', ''][Math.floor((s - THRU - 2.6) / 2.8) % 4];
}
const HC = { deep: C('#1a62e0'), sky: C('#3f97ff'), sky2: C('#66aeff'), sky3: C('#9ccbff'), sky4: C('#cfe5ff'), sea: C('#eaf2ff'), seaLo: C('#c8dbfa'), tile: C('#d6e3fa'), blue: C('#2450c4'), blueHi: C('#5486f4'), blueLo: C('#17388e'), robe: C('#f6f9ff'), robeLo: C('#d2dff8'), robeDk: C('#a9bfe9'), storm: C('#54628e'), storm2: C('#7584ae'), storm3: C('#9aa7ca'), iron: C('#232640'), iron2: C('#4a5280'), iron3: C('#8c98c6'), iron4: C('#c8d2f0'), glow: C('#ff3448'), glowHi: C('#ffd8b0') };
const fog = (q, c) => { if (q > 0) for (let y = 0; y < yb + 8; y++) for (let x = 0, i = y * W; x < W; x++, i++) if ((((x * 7 + y * 13) ^ (x * 3)) & 15) / 16 < q) buf[i] = c; };
// a camera of its own for the last scenes: x to the right, y up, d away from you
const lens = X => {
  const P = (x, y, d) => { const k = F / Math.max(d, 1.2); return [X + x * k, (CAMH - y) * k]; }, put = (L, c, d) => { const a = []; for (let i = 0; i < L.length; i += 2) a.push(...P(L[i], L[i + 1], d)); G.poly(a, c); }, blob = (L, c, d) => { const a = []; for (let i = 0; i < L.length; i += 2) a.push(...P(L[i], L[i + 1], d)); G.blob(a, c); };
  return { P, put, blob, two: (L, c, d) => { for (const s of [-1, 1]) put(L.map((n, i) => i % 2 ? n : n * s), c, d); }, ball: (x, y, r, c, d, ry = r) => { const p = P(x, y, d), k = F / d; G.oval(p[0], p[1], r * k, ry * k, c, 18); }, hoop: (x, y, rx, ry, w, c, d, a = 0, b = 6.2832) => { const p = P(x, y, d), k = F / d; G.arc(p[0], p[1], rx * k, ry * k, w * k, a, b, c, 34); },
    floor: (x0, x1, d0, d1, c, y = 0) => G.poly([...P(x0, y, d0), ...P(x1, y, d0), ...P(x1, y, d1), ...P(x0, y, d1)], c), arm: (x0, y0, x1, y1, w0, w1, c, d) => { const a = P(x0, y0, d), b = P(x1, y1, d), k = F / d; G.limb(a[0], a[1], b[0], b[1], w0 * k, w1 * k, c); }, feather: (x0, y0, x1, y1, w, c, d) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; put([x0 + nx * .3, y0 + ny * .3, x0 + dx * .5 + nx, y0 + dy * .5 + ny, x0 + dx * .86 + nx * .8, y0 + dy * .86 + ny * .8, x1, y1, x0 + dx * .8 - nx * .55, y0 + dy * .8 - ny * .55, x0 + dx * .4 - nx * .6, y0 + dy * .4 - ny * .6], c, d); } };
}, slab = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1];
// ----- locked out
function gloom() { // grey clouds roll in behind the walls
  if (RM && RM.gloom) return RM.gloom();
  const a = ease((sceneT() - .4) / 2.8), v = now() * g.spb; if (a <= 0) return;
  for (const [y, r, c, n, s] of [[-hy * .98, 40, HC.storm, 11, 1], [-hy * .74, 33, HC.storm2, 11, .86], [-hy * .5, 25, HC.storm3, 11, .7]]) for (let i = 0; i < n; i++) { const d = i & 1 ? 1 : -1, x = d * ((i >> 1) * 48 + 18 + 16 * hash(i + r)) + d * (1 - ease(a / s)) * (W * .6 + 60) + Math.sin(v * .3 + i) * 4, z = r * (.8 + .5 * hash(i * 3 + r)); G.oval(x, y + 14 * hash(i + 5), z * 1.5, z * .62, c, 18); G.oval(x + z * .4, y - z * .3, z * .8, z * .55, c, 16); }
}
function lockUp(s, P, q) { // two chains snap across the doors, then a heavy lock drops into place
  const v = Math.exp(-Math.max(0, s - 2.2) * 5) * (s > 2.2 ? Math.sin(s * 70) * 1.2 : 0), chain = (x0, y0, x1, y1, k) => { if (k <= 0) return; const n = 17, A = P(x0, y0, 5), B = P(x1, y1, 5), L = i => { const t = i / n; return [mix(A[0], B[0], t), mix(A[1], B[1], t) + Math.sin(t * 3.1416) * (5 + v) * q]; };
    for (let i = 0; i <= n * Math.min(1, k); i++) { const p = L(i), z = L(i + .5); G.save(); G.move(p[0], p[1]); G.rot(Math.atan2(z[1] - p[1], z[0] - p[0])); if (i & 1) { G.oval(0, 0, 4.9 * q, 1.9 * q, HC.iron, 14); G.oval(0, -.3 * q, 4 * q, 1.1 * q, HC.iron3, 12); } else { G.arc(0, 0, 4.9 * q, 3.7 * q, 2.7 * q, 0, 6.2832, HC.iron, 18); G.arc(0, 0, 4.3 * q, 3.1 * q, 1.5 * q, 0, 6.2832, HC.iron3, 18); G.arc(0, 0, 4.1 * q, 2.9 * q, .7 * q, 3.4, 5.6, HC.iron4, 10); } G.restore(); } };
  chain(-47, 72, 55, 36, (s - .85) / .25); chain(47, 72, -55, 36, (s - 1.25) / .25); if (s < 1.75) return;
  const t = s - 2.2, y = 60 + (t < 0 ? 80 * (1 - ((s - 1.75) / .45) ** 2) : 4 * Math.exp(-t * 5) * Math.abs(Math.sin(t * 13))), p = P(0, y, 3), pulse = .5 + .5 * Math.sin(s * 5); G.save(); G.move(p[0], p[1]); G.rot(t > 0 ? Math.sin(t * 7) * .13 * Math.exp(-t * 1.7) : 0); G.scale(q);
  G.arc(0, -9, 11, 13, 6.4, 3.1416, 6.2832, HC.iron, 24); G.poly([-11, -9.5, -4.6, -9.5, -4.6, -5, -11, -5], HC.iron); G.poly([4.6, -9.5, 11, -9.5, 11, -5, 4.6, -5], HC.iron); G.arc(0, -9, 9.8, 11.8, 3.9, 3.1416, 6.2832, HC.iron3, 24); G.arc(0, -9, 9.4, 11.4, 1.3, 3.4, 4.6, HC.iron4, 12);
  const body = (a, b, c) => [-a + c, -b, a - c, -b, a, -b + c, a, b - c, a - c, b, -a + c, b, -a, b - c, -a, -b + c]; G.save(); G.move(0, 6.5); G.poly(body(17, 14, 4), HC.iron); G.poly(body(15.8, 12.8, 3.6), K.gold); G.poly(body(14, 11, 3), GC.dk); G.poly(body(13.2, 10.2, 2.8), HC.iron2); G.poly([-10.4, -10.2, 10.4, -10.2, 13.2, -7.4, 13.2, -5.2, -13.2, -5.2, -13.2, -7.4], HC.iron3); for (const [x, z] of [[-10.4, -7.4], [10.4, -7.4], [-10.4, 7.4], [10.4, 7.4]]) G.oval(x, z, 1.5, 1.5, K.goldHi, 10);
  G.oval(0, -1.4, 5.6 + pulse, 5.6 + pulse, C('#7a1030'), 18); G.poly([-3, 0, 3, 0, 4.4, 8.4, -4.4, 8.4], C('#7a1030')); G.oval(0, -1.4, 3.7, 3.7, HC.glow, 16); G.poly([-1.7, 0, 1.7, 0, 3, 7.2, -3, 7.2], HC.glow); G.oval(0, -1.4, 1.7 + pulse * .6, 1.7 + pulse * .6, HC.glowHi, 12); G.restore();
  if (t > .35) { const k = Math.min(1, (t - .35) / .18), w = 25; for (const d of [-1, 1]) G.poly([d * 10 - .8, 20, d * 10 + .8, 20, d * 15 + .8, 20 + 7 * k, d * 15 - .8, 20 + 7 * k], HC.iron3); G.move(0, 20 + 7 * k); G.rot(Math.sin(t * 5) * .06 * Math.exp(-(t - .35))); G.poly([-w, 0, w, 0, w, 13, -w, 13], GC.dk); G.poly([-w + 1, 1, w - 1, 1, w - 1, 12, -w + 1, 12], K.gold); G.poly([-w + 1, 1, w - 1, 1, w - 1, 2.2, -w + 1, 2.2], K.goldHi); G.sign('NOT YET', 0, 3.2, 1.05, GC.dk); } G.restore();
}
// ----- God's throne
const hallQ = () => Math.min((hy + 14) / 112, (cx - 6) / 64), hallX = q => { const room = cx - 8 - 48 * q, side = 48 * q + 42; return room >= side ? side : room > 40 && hy + 26 - 30 * q > yb - 121 ? room : 0; }; // beside her where the picture is wide, above her head on an upright phone
const cherub = (x, y, k, i, v) => solid(x, y - 6.2 * k, k * 1.8, BOX.cherub, 'heaven', (i & 1 ? -.5 : .5) + Math.sin(v * .7 + i) * .3, (d, look) => Angels.cherub(d, i, v, look)); // a little angel, singing
function hall(h, D) {
  const q = hallQ(), X = hallX(q), z = F / q + 300 * (1 - clamp(h / HALL)) ** 2.2, k = F / z, v = now() * g.spb, { P, put, blob, two, ball, hoop, floor, arm, feather } = lens(X), c = P(0, 76, z), beat = Math.sin(v * 2.1), top = z - 34; G.move(0, 26); G.clear(HC.sky); g.sunX = X + W * .1; g.kph = Math.round(999 * (1 - clamp(h / HALL)) ** 1.3);
  // light: slow rays and rings around the throne
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832 + v * .05, w = i & 1 ? .085 : .05; G.poly([c[0], c[1], c[0] + Math.cos(a - w) * D, c[1] + Math.sin(a - w) * D, c[0] + Math.cos(a + w) * D, c[1] + Math.sin(a + w) * D], HC.sky2); }
  for (let i = 0; i < 8; i++) { const w = W + 140, x = ((i * w / 8 + hash(i) * 50 + v * 2.4) % w + w) % w - w / 2 - 0; cloud(x, -34 - hash(i + 3) * (hy + 10), .6 + hash(i + 6) * .7); }
  for (const [r, l] of [[104, HC.sky3], [82, HC.sky4], [60, GC.lit]]) G.oval(c[0], c[1], r * (k + .22 * q) + beat, r * (k + .22 * q) + beat, l, 48);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 - v * .07, r0 = 40 * k, r1 = (i & 1 ? 74 : 92) * k; G.poly([c[0] + Math.cos(a - .07) * r0, c[1] + Math.sin(a - .07) * r0, c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1, c[0] + Math.cos(a + .07) * r0, c[1] + Math.sin(a + .07) * r0], K.goldHi); }
  G.poly([-D, 0, D, 0, D, D, -D, D], HC.sea); for (let s = 0; s < z - 7; s += 8) for (const d of [-1, 1]) { const p = P(d * (62 + 120 * hash(s + d)), 0, z - s), e = F / (z - s); G.oval(p[0], p[1], 15 * e, 2.6 * e, HC.seaLo, 14); }
  // marble floor and a long blue carpet
  floor(-46, 46, top, 1.2, K.white); for (let r = 0; r * 12 < top - 1.2; r++) { const a = top - r * 12, b = Math.max(1.2, a - 12); for (let i = -4; i < 4; i++) if (i + r & 1) floor(i * 11.5, i * 11.5 + 11.5, a, b, HC.tile); } for (const [a, b, l] of [[-46, -43.2, K.gold], [43.2, 46, K.gold], [-11, 11, K.gold], [-9.4, 9.4, HC.blue], [-8.4, -7.6, K.goldHi], [7.6, 8.4, K.goldHi]]) floor(a, b, top, 1.2, l);
  for (let r = 0; r * 12 < top - 3; r++) { const a = top - r * 12, b = Math.max(1.2, a - 12), m = (a + b) / 2; G.poly([...P(0, 0, a), ...P(4.6, 0, m), ...P(0, 0, b), ...P(-4.6, 0, m)], HC.blueHi); }
  // sunburst, halo and wings behind the throne
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, r = i & 1 ? 39 : 47 + beat, w = .062; G.poly([c[0] + Math.cos(a - w) * 30 * k, c[1] + Math.sin(a - w) * 30 * k, c[0] + Math.cos(a) * r * k, c[1] + Math.sin(a) * r * k, c[0] + Math.cos(a + w) * 30 * k, c[1] + Math.sin(a + w) * 30 * k], i & 1 ? GC.lo : K.gold); }
  hoop(0, 76, 33, 33, 6.5, GC.lo, z); hoop(0, 76, 32, 32, 4.6, K.gold, z); hoop(0, 76, 31, 31, 2, K.goldHi, z); for (const s of [-1, 1]) { [[47, 101, 4.4], [54, 90, 4.4], [57, 77, 4.2], [55, 64, 4], [49, 52, 3.6], [40, 42, 3.2]].forEach(([x, y, w], i) => { const u = beat * (1.4 - i * .2); feather(s * 13, 54 + i, s * (x + .9), y + u - 1.3, w + .7, GC.sh2, z); feather(s * 13, 54 + i, s * x, y + u, w, i < 2 ? K.white : i < 4 ? GC.wall : GC.sh, z); }); [[34, 88, 3.4], [39, 77, 3.4], [39, 66, 3.2], [35, 56, 3]].forEach(([x, y, w], i) => { feather(s * 12, 56 + i, s * (x + .6), y + beat - 1, w + .6, GC.sh2, z); feather(s * 12, 56 + i, s * x, y + beat, w, i < 2 ? K.white : GC.wall, z); }); }
  for (let i = 5; i >= 0; i--) { const d = top + i * 5, w = 42 - 3.4 * i, y = i * 3; put(slab(-w, y, w, y + 3), K.white, d); put(slab(-w, y, w, y + 1), GC.sh, d); put(slab(-w, y + 2.4, w, y + 3), K.gold, d); put(slab(-10.6, y, 10.6, y + 3), K.gold, d); put(slab(-9.2, y, 9.2, y + 3), i & 1 ? HC.blue : HC.blueLo, d); put(slab(-9.2, y + 2.3, 9.2, y + 3), HC.blueHi, d); } // the steps
  // the throne
  { const back = m => [-19 + m, 30, 19 - m, 30, 19 - m, 78 - m, 16.5 - m, 87 - m, 10 - m * .6, 93 - m, 0, 96 - m, -10 + m * .6, 93 - m, -16.5 + m, 87 - m, -19 + m, 78 - m]; put(back(-1), GC.dk, z); put(back(0), K.gold, z); put(back(2.6), GC.lo, z); put(back(3.8), HC.blueLo, z); put(back(4.6), HC.blue, z); for (let j = 0; j < 7; j++) for (let i = -2; i <= 2; i++) { const x = i * 6 + (j & 1 ? 3 : 0), y = 44 + j * 6.6; if (Math.abs(x) < 13.5 && y < 88 - Math.abs(x) * .5) ball(x, y, .9, HC.blueHi, z); } }
  for (const s of [-1, 1]) { ball(s * 19, 81, 3.6, GC.dk, z); ball(s * 19, 81, 3, K.gold, z); ball(s * 18.2, 82, 1.1, K.white, z); } ball(0, 99.5, 4.4, GC.dk, z); ball(0, 99.5, 3.7, K.gold, z); ball(0, 99.5, 2, HC.blueHi, z); ball(-.6, 100.2, .8, K.white, z);
  put(slab(-22, 18, 22, 42), GC.dk, z); put(slab(-21, 18, 21, 41), K.gold, z); put(slab(-19, 20, 19, 38), GC.lo, z); put(slab(-18, 21, 18, 37), GC.pale, z); two([12, 22.5, 16.5, 29, 12, 35.5, 7.5, 29], K.gold, z); put(slab(-17, 40, 17, 45), HC.blueLo, z); put(slab(-17, 41.4, 17, 45), HC.blueHi, z);
  two(slab(15.5, 40, 23, 55), GC.dk, z); two(slab(16.4, 40, 22.2, 54.4), K.gold, z); two(slab(17.6, 42, 21, 52), GC.lo, z); two(slab(14.4, 54, 24, 57.6), GC.dk, z); two(slab(15, 54.6, 23.4, 57), K.goldHi, z); for (const s of [-1, 1]) { ball(s * 22.6, 55.8, 3.2, GC.dk, z); ball(s * 22.6, 55.8, 2.5, K.gold, z); ball(s * 22, 56.6, .9, K.white, z); }
  // the one on the throne: made of light, in a white robe
  const lift = ease((h - 5.4) / 1.5), wave = Math.sin(v * 2.4) * 1.3 * lift, glow = 1 + .05 * beat; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + v * .2, p = P(0, 80, z), r = (i & 1 ? 13 : 16) * glow * k; G.poly([p[0] + Math.cos(a - .1) * 7 * k, p[1] + Math.sin(a - .1) * 7 * k, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[0] + Math.cos(a + .1) * 7 * k, p[1] + Math.sin(a + .1) * 7 * k], K.goldHi); }
  blob([-9.4, 80, -8, 87.4, 0, 90.6, 8, 87.4, 9.4, 80, 10.6, 70, 6, 62, -6, 62, -10.6, 70], GC.lit, z);
  arm(-8.6, 66.5, -15.4, 57.6, 4.6, 4.2, HC.robeDk, z); arm(-15.4, 57.6, -19.4, 59.4, 4.4, 3, HC.robeDk, z); arm(-8.6, 67, -15, 58.4, 3.9, 3.5, HC.robe, z); arm(-15, 58.4, -19, 60, 3.6, 2.4, HC.robeLo, z); hoop(-19.6, 60, 2.6, 2.6, .9, K.gold, z); ball(-21, 60, 2, GC.lit, z); ball(-21, 60, 1.4, K.white, z);
  blob([-9.6, 68, -4, 71.6, 4, 71.6, 9.6, 68, 11, 58, 9.6, 50, 13.4, 46, 14.4, 38, 13, 28, 15.4, 18.4, 8, 16.6, 0, 17.8, -8, 16.6, -15.4, 18.4, -13, 28, -14.4, 38, -13.4, 46, -9.6, 50, -11, 58], HC.robeDk, z); blob([-9, 67.6, -4, 70.8, 4, 70.8, 9, 67.6, 10.2, 58, 8.8, 50, 12.6, 45.6, 13.5, 38, 12.2, 28, 14.4, 19.6, 8, 17.8, 0, 19, -8, 17.8, -14.4, 19.6, -12.2, 28, -13.5, 38, -12.6, 45.6, -8.8, 50, -10.2, 58], HC.robe, z);
  blob([3, 70, 8.8, 67.2, 10, 58, 8.6, 50, 12.4, 45.4, 13.3, 38, 12, 28, 14, 19.8, 9.6, 18.8, 8.6, 30, 9.4, 40, 6.6, 47, 5.6, 58], HC.robeLo, z); put([-2, 44.5, 2, 44.5, 3.2, 19, -3.2, 19], HC.robeLo, z); put([-.7, 45, .7, 45, 1.2, 19, -1.2, 19], HC.robeDk, z); for (const s of [-1, 1]) { ball(s * 6.8, 45.2, 5.2, K.white, z, 3); put([s * 5.2, 42, s * 6.2, 42, s * 7.4, 20, s * 5.4, 20], HC.robeLo, z); put([s * 9.6, 41, s * 10.4, 41, s * 11.8, 20.4, s * 10.2, 20], s > 0 ? HC.robeDk : HC.robeLo, z); }
  put([-10, 53.6, 10, 53.6, 9.6, 50.6, -9.6, 50.6], GC.lo, z); put([-9.9, 53.4, 9.9, 53.4, 9.6, 51.4, -9.6, 51.4], K.gold, z); for (const s of [-1, 1]) { put([s * 2.6, 70.8, s * 6.6, 69.6, s * 7.4, 46, s * 8.2, 29, s * 4.4, 29, s * 3.6, 46], GC.lo, z); put([s * 3.1, 70.6, s * 6.1, 69.6, s * 6.9, 46, s * 7.6, 30, s * 4.9, 30, s * 4.1, 46], K.gold, z); for (const y of [64, 58, 42, 36]) { const x = s * mix(5.9, 4.7, (y - 30) / 40); put([x - 1.1, y, x, y + 1.7, x + 1.1, y, x, y - 1.7], K.white, z); } put([s * 4.4, 29.4, s * 8.2, 29.4, s * 8.4, 27, s * 4.2, 27], K.goldHi, z); } blob([-14.6, 19.9, -8, 17.8, 0, 19, 8, 17.8, 14.6, 19.9, 15, 17.8, 8, 15.8, 0, 17, -8, 15.8, -15, 17.8], K.gold, z); put([-4, 71.4, 4, 71.4, 2, 68.4, 0, 67.6, -2, 68.4], K.gold, z);
  { const ex = mix(15.4, 15.8, lift), ey = mix(57.6, 60, lift), wx = mix(19.4, 20.4 + wave, lift), wy = mix(59.4, 75, lift); arm(8.6, 66.5, ex, ey, 4.6, 4.2, HC.robeDk, z); arm(ex, ey, wx, wy, 4.4, 3.2, HC.robeDk, z); arm(8.6, 67, ex, ey + .6, 3.9, 3.5, HC.robeLo, z); arm(ex, ey + .6, wx, wy, 3.6, 2.5, HC.robe, z); const hx = wx + mix(1.6, .3, lift), hy2 = wy + mix(.4, 3.4, lift); hoop(mix(wx, hx, .3), mix(wy, hy2, .3), 2.8, 2, .9, K.gold, z); if (lift > .4) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + v * .5, p = P(hx, hy2, z), r = (6 + 1.5 * Math.sin(v * 4 + i * 2)) * lift * k; G.poly([p[0] + Math.cos(a - .16) * 2 * k, p[1] + Math.sin(a - .16) * 2 * k, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[0] + Math.cos(a + .16) * 2 * k, p[1] + Math.sin(a + .16) * 2 * k], K.gold); } ball(hx, hy2, 2.4, GC.lit, z); if (lift > .5) for (const [a, l] of [[-1.3, 2.6], [-.5, 3.7], [.3, 3.9], [1.1, 3.4]]) arm(hx + a, hy2 + .6, hx + a * 1.25, hy2 + l, .75, .5, K.white, z); ball(hx, hy2, 1.8, K.white, z); }
  ball(0, 80, 8.2 * glow, K.goldHi, z); ball(0, 80, 7.2, GC.lit, z); ball(0, 80, 6, K.white, z, 6.6); hoop(0, 91.4 + beat * .4, 9, 2.8, 1.7, GC.lo, z); hoop(0, 91.8 + beat * .4, 8.6, 2.4, 1, K.goldHi, z);
  // columns with halos, clouds along the edge of the floor and singing angels, the farthest first
  for (let s = 12, n = 0; s < z - 8; s += 11, n++) { const d = z - s, e = F / d; for (const a of [-1, 1]) { const p = P(a * (53 + 5 * hash(n + a * 7)), 0, d); if (d > 11) cloud(p[0], p[1] + 2 * e, e * .55 * (1 + .4 * hash(n * 3 + a))); }
    if (n % 4 === 1) { two(slab(28.6, 0, 39.4, 3.4), GC.wall, d); two(slab(28.6, 3.4, 39.4, 4.6), K.gold, d); two(slab(30.2, 4.6, 37.8, 66), GC.sh2, d); two(slab(30.8, 4.6, 37.2, 66), K.white, d); two(slab(35, 4.6, 37.2, 66), GC.sh, d); if (e > .8) { two(slab(32, 6, 32.7, 64), GC.sh, d); two(slab(33.6, 6, 34.3, 64), GC.sh, d); } two([30, 64, 38, 64, 40.6, 69.4, 27.4, 69.4], K.gold, d); two(slab(27, 69.4, 41, 72), K.white, d); for (const a of [-1, 1]) { ball(a * 34, 76, 3.1, K.goldHi, d); ball(a * 34, 76, 1.9, K.white, d); hoop(a * 34, 76, 6.6, 2.2, 1.2, K.gold, d); } }
    if (n % 4 === 3 && d > 26) for (const a of [-1, 1]) { const p = P(a * 33, 56 + 6 * hash(n), d); cherub(p[0], p[1], e * 1.25, n + (a > 0 ? 1 : 0), v); } }
  for (let i = 0; i < 26; i++) { const f = (hash(i + 5) + v * (.05 + .07 * hash(i))) % 1, p = P((hash(i + 11) - .5) * 96 + Math.sin(v + i) * 2, f * 96, z - 34 - 70 * hash(i + 2)), e = (1.2 - f) * (.8 + hash(i + 7)) * q; G.poly([p[0], p[1] - e * 1.5, p[0] + e * .8, p[1], p[0], p[1] + e * 1.5, p[0] - e * .8, p[1]], i % 3 ? K.goldHi : K.white); }
  if (g.end === 'god') chariot(h, z, X, v); G.restore(); fog(1 - h / .8, K.white);
}
function chariot(h, z, X, v) { // God's car comes down on a beam of light and waits at the foot of the steps
  const t = clamp((h - 5.2) / 2.2); if (t <= 0) return; const e = 1 - (1 - t) ** 3, d = z - 58, { P, put, blob, two, ball, hoop, feather } = lens(X), s = X ? 0 : 27, x = s + (1 - e) * 34, y = 5 + (1 - e) * 92 + Math.sin(v * 2) * .8, k = F / d, w = Math.sin(v * 5) * (1.5 + 2.5 * (1 - e)), at = L => L.map((n, i) => i % 2 ? n + y : n + x), pair = (L, c) => { for (const f of [-1, 1]) put(at(L.map((n, i) => i % 2 ? n : n * f)), c, d); }, one = (L, c) => put(at(L), c, d);
  for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 38, f = (hash(i) + v * (.5 + hash(i + 4) * .5)) % 1, l = 14 + 22 * hash(i + 8); put([s + a - .35, 100 - f * 110, s + a + .35, 100 - f * 110, s + a + .35, 100 - f * 110 - l, s + a - .35, 100 - f * 110 - l], i % 3 ? K.goldHi : K.white, d); }
  for (const f of [-1, 1]) [[38, 27, 3], [42, 20, 3], [41, 12.6, 2.8], [35, 6.6, 2.4]].forEach(([a, b, c], i) => { feather(x + f * 15, y + 9 + i * .4, x + f * (a + .7), y + b + w * (1 - i * .2) - .9, c + .6, GC.sh2, d); feather(x + f * 15, y + 9 + i * .4, x + f * a, y + b + w * (1 - i * .2), c, i < 2 ? K.white : GC.wall, d); });
  for (const f of [-1, 1]) { hoop(x + f * 13.5, y - .6, 7.6, 2.6, 2.2, GC.lo, d); hoop(x + f * 13.5, y - .2, 7, 2.1, 1.2, K.goldHi, d); }
  one([-10.6, 14, 10.6, 14, 8.8, 22, -8.8, 22], K.gold); one([-9.4, 14, 9.4, 14, 7.8, 21, -7.8, 21], HC.sky3); one([-8.8, 14, -3, 14, -5.4, 21, -7.6, 21], K.white); pair([3.4, 14, 7.2, 14, 6.6, 18.4, 4, 18.4], HC.robeDk);
  one([-19.6, 2, 19.6, 2, 21, 8, 19, 13, 11, 15.6, -11, 15.6, -19, 13, -21, 8], GC.dk); one([-18.8, 2.8, 18.8, 2.8, 20, 8, 18.2, 12.2, 10.6, 14.6, -10.6, 14.6, -18.2, 12.2, -20, 8], K.white); one([-18.8, 2.8, 18.8, 2.8, 19.6, 6, -19.6, 6], GC.sh); one([-7, 14.6, 7, 14.6, 8.6, 10.8, -8.6, 10.8], GC.wall); one([-.6, 14.6, .6, 14.6, .9, 10.6, -.9, 10.6], K.gold);
  one([-8.4, 3.6, 8.4, 3.6, 7.4, 10, -7.4, 10], GC.dk); one([-7.6, 4.2, 7.6, 4.2, 6.8, 9.4, -6.8, 9.4], K.gold); for (let i = -3; i <= 3; i++) one([i * 2 - .4, 4.4, i * 2 + .4, 4.4, i * 1.8 + .4, 9.2, i * 1.8 - .4, 9.2], K.goldHi); one([-20.4, 1.4, 20.4, 1.4, 20.4, 3.4, -20.4, 3.4], K.gold); one([-20.4, 2.7, 20.4, 2.7, 20.4, 3.4, -20.4, 3.4], K.goldHi);
  for (const f of [-1, 1]) { ball(x + f * 14, y + 8.6, 3.9, GC.dk, d); ball(x + f * 14, y + 8.6, 3.2, K.goldHi, d); ball(x + f * 14, y + 8.6, 2.2, K.white, d); hoop(x + f * 14, y + 13.4, 4, 1.3, .8, K.gold, d); } for (const L of [[-12, 13.6, -13.6, 11.6, -11.4, 10.8, -12.4, 9.4], [12.4, 13.2, 11, 11.8, 13, 10.6, 11.2, 9.8]]) for (let i = 0; i + 3 < L.length; i += 2) { const [a, b, c, l] = L.slice(i, i + 4); one([a - .3, b, a + .3, b, c + .3, l, c - .3, l], K.gold); }
  feather(x, y + 14.6, x - 4.4, y + 19 + w * .4, 1.4, K.goldHi, d); feather(x, y + 14.6, x + 4.4, y + 19 + w * .4, 1.4, K.gold, d); ball(x, y + 15.4, 1.5, K.goldHi, d); if (t < 1 || h < 8.2) for (let i = 0; i < 9; i++) { const f = (hash(i + 3) + v * .8) % 1, a = hash(i + 6) * 6.28, p = P(x + Math.cos(a) * (14 + 20 * f), y + 8 + Math.sin(a) * (8 + 14 * f), d), r = 2.4 * (1 - f) * k; G.poly([p[0], p[1] - r, p[0] + r * .25, p[1] - r * .25, p[0] + r, p[1], p[0] + r * .25, p[1] + r * .25, p[0], p[1] + r, p[0] - r * .25, p[1] + r * .25, p[0] - r, p[1], p[0] - r * .25, p[1] - r * .25], i & 1 ? K.white : K.goldHi); }
}
function flight(f, D) { // away in God's car: through rings of light, high above the clouds
  const sway = Math.sin(f * .7) * W * .05, { P, two, ball, hoop, feather } = lens(sway), SP = 64, far = f * SP, c = [sway, -14]; g.sunX = sway; g.kph = 1e9; G.move(0, 12 + 9 * Math.sin(f * .9)); G.rot(Math.sin(f * .7 + .7) * .05); G.clear(HC.deep);
  for (const [a, l] of [[.78, HC.sky], [.52, HC.sky2], [.3, HC.sky3], [.13, HC.sky4]]) G.poly([-D, -hy * a, D, -hy * a, D, 4, -D, 4], l); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832 + f * .06, w = i & 1 ? .06 : .035; G.poly([c[0], c[1], c[0] + Math.cos(a - w) * D, c[1] + Math.sin(a - w) * D, c[0] + Math.cos(a + w) * D, c[1] + Math.sin(a + w) * D], i & 1 ? HC.sky4 : GC.lit); }
  for (const [r, l] of [[46, HC.sky4], [35, GC.lit], [25, K.goldHi], [18, K.white]]) G.oval(c[0], c[1], r + Math.sin(f * 2), r + Math.sin(f * 2), l, 40); for (let i = 0; i < 7; i++) { const w = W + 160, x = ((i * w / 7 + hash(i) * 60 + f * (i & 1 ? 5 : -5)) % w + w) % w - w / 2; cloud(x, -hy * (.3 + .6 * hash(i + 2)), .5 + .5 * hash(i + 6)); }
  G.poly([-D, 3, D, 3, D, D, -D, D], HC.sea); G.poly([-D, 3, D, 3, D, 7, -D, 7], HC.sky4); const L = []; for (let j = Math.floor(far / 12) + 1; j * 12 - far < 330; j++) { const d = j * 12 - far; if (d > 7) L.push([d, 0, j]); } for (let j = Math.floor(far / SP) + 1; j * SP - far < 520; j++) { const d = j * SP - far; if (d > 5) L.push([d, 1, j]); } L.sort((a, b) => b[0] - a[0]);
  for (const [d, kind, j] of L) { const k = F / d; if (!kind) { const p = P((hash(j) - .5) * 300, -15 - 9 * hash(j + 5), d); cloud(p[0], p[1], k * (.8 + .6 * hash(j + 9))); if (j % 4 === 0) { const s = P((j % 8 ? 1 : -1) * (52 + 30 * hash(j)), 4 + 22 * hash(j + 1), d); cloud(s[0], s[1], k * .9); } continue; }
    const x = Math.sin(j * .9) * 9, y = CAMH + 5 + Math.sin(j * 1.3) * 5, r = 25, p = P(x, y, d); if (j % 3 === 0) for (const s of [-1, 1]) [[24, 15, 3.4], [27, 7, 3.4], [25, -1, 3]].forEach(([a, b, w], i) => { const u = Math.sin(f * 5 + i) * 1.4; feather(x + s * (r - 1), y + 1 - i, x + s * (r + a + .7), y + b + u - 1, w + .7, GC.sh2, d); feather(x + s * (r - 1), y + 1 - i, x + s * (r + a), y + b + u, w, i ? GC.wall : K.white, d); });
    hoop(x, y, r + 1.6, r + 1.6, 5.4, GC.lo, d); hoop(x, y, r + 1, r + 1, 3.9, K.gold, d); hoop(x, y, r, r, 1.8, K.goldHi, d); hoop(x, y, r - .9, r - .9, .6, K.white, d); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + f * .4 + j, m = 2.7 * k, u = p[0] + Math.cos(a) * r * k, w = p[1] + Math.sin(a) * r * k; G.poly([u, w - m, u + m * .3, w - m * .3, u + m, w, u + m * .3, w + m * .3, u, w + m, u - m * .3, w + m * .3, u - m, w, u - m * .3, w - m * .3], K.white); } }
  for (let i = 0; i < 6; i++) { const s = i & 1 ? 1 : -1, n = 1 + (i >> 1), d = 74 + n * 10 + 6 * Math.sin(f * .8 + i), p = P(s * (20 + n * 9), 15 + n * 5 + 2 * Math.sin(f * 1.3 + i), d), k = 4.6 * F / d, w = Math.sin(f * 9 + i * 1.4); for (const t of [-1, 1]) G.poly([p[0] + t * k * .2, p[1] - k * .1, p[0] + t * k, p[1] - k * (.3 + w * .5), p[0] + t * k * 2.1, p[1] - k * w * 1.05, p[0] + t * k * 1.1, p[1] + k * (.25 - w * .25), p[0] + t * k * .2, p[1] + k * .3], t > 0 ? GC.sh : K.white); G.oval(p[0], p[1], k * .42, k * .5, K.white, 12); G.arc(p[0], p[1] - k * .9, k * .5, k * .18, Math.max(.8, k * .13), 0, 6.2832, K.gold, 14); }
  for (let i = 0; i < 16; i++) { const q = (hash(i) + f * .9) % 1, a = hash(i + 50) * 6.283, r0 = 60 + q * q * D * .6, r1 = r0 * 1.12, s = Math.sin(a), k = Math.cos(a); G.poly([k * r0, s * r0, k * r1 - s, s * r1 + k, k * r1 + s, s * r1 - k], i & 1 ? K.goldHi : K.white); } G.restore(); fog(1 - f / .9, K.white);
}
const beyond = D => g.end === 'god' && sceneT() >= SWAP ? flight(sceneT() - SWAP, D) : (RM ? RM.hall : hall)(sceneT() - THRU, D);
// ----- the sound of it. All of it is our own, played on one bus, so hush() can end it at any moment
let bus = null; const loud = () => { const h = choir2(); if (!bus || bus.h !== h) { const v = actx.createGain(), c = actx.createDynamicsCompressor(); v.gain.value = 1.8; c.threshold.value = -12; c.knee.value = 6; c.ratio.value = 12; c.attack.value = .003; c.release.value = .14; v.connect(c).connect(h); bus = { h, v }; } return bus.v; }; // the endings' music: as loud as a song, and it never crackles
let snow = null; const crash = (t, d, vol, f, q = .7, type = 'bandpass') => { if (!snow) { snow = actx.createBuffer(1, actx.sampleRate, actx.sampleRate); const b = snow.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } const s = actx.createBufferSource(), l = actx.createBiquadFilter(), v = actx.createGain(); s.buffer = snow; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(l).connect(v).connect(loud()); s.start(t); s.stop(t + d + .02); };
const strike = (type, f, t, d, vol, to = f) => { const o = actx.createOscillator(), v = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + d); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(v).connect(loud()); o.start(t); o.stop(t + d + .02); };
const pad3 = (fs, t, d, vol, cut = 1200, a = .35) => { const l = actx.createBiquadFilter(), v = actx.createGain(); l.type = 'lowpass'; l.Q.value = .6; l.frequency.setValueAtTime(cut * .5, t); l.frequency.linearRampToValueAtTime(cut, t + d * .5); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + a); v.gain.setValueAtTime(vol, t + d - .1); v.gain.linearRampToValueAtTime(0, t + d + .6); l.connect(v).connect(loud()); for (const f of fs) for (const c of [-6, 7]) { const o = actx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(l); o.start(t); o.stop(t + d + .65); } };
const keyNote = () => g.song.music === 1 ? 196 : 146.83, semi = n => 2 ** (n / 12);
function knell() { // the song dies, chains rattle, the lock falls shut, and the two stone trumpeters let you know
  if (!actx || actx.state !== 'running' || mode !== 'play') return; const T = actx.currentTime; if (amp) amp.gain.setTargetAtTime(0, T + .2, .22); mourn(T, keyNote());
}
function mourn(T, r) {
  choir2(); strike('sine', 820, T + .3, .7, .1, 90); for (const [a, p] of [[.85, 0], [1.25, 300]]) { for (let i = 0; i < 11; i++) strike('square', 1700 + p + 900 * hash(i + p), T + a + i * .024, .05, .045, 900 + p); strike('square', 420 + p * .3, T + a + .27, .16, .1, 150); crash(T + a, .32, .1, 3600, 1.2); }
  strike('sine', 78, T + 2.2, .75, .55, 29); strike('square', 260, T + 2.2, .1, .2, 70); crash(T + 2.2, .3, .34, 700); strike('square', 1500, T + 2.52, .03, .1, 900); strike('square', 900, T + 2.6, .04, .1, 500); pad3([r * .5, r * .5 * semi(3), r * .5 * semi(7)], T + .5, 4.6, .035, 700, 1);
  [[2.95, 7, .26], [3.3, 6, .26], [3.65, 5, .26], [4, 3, 1.3]].forEach(([a, n, d]) => { brass(r * 2 * semi(n), d, .085, T + a, loud()); brass(r * semi(n + 3), d, .05, T + a, loud()); });
}
function anthem() { if (!actx || actx.state !== 'running' || mode !== 'play') return; const T = actx.currentTime; if (amp) amp.gain.setTargetAtTime(0, T + 1.6, .8); praise(T + THRU, keyNote(), g.end === 'god'); }
function praise(T, r, god) { // T: the moment the car is through the doors
  choir2(); const chord = (t, d, bass, ns, v = .034, cut = 1300) => { pad3([bass, ...ns].map(n => r * semi(n)), T + t, d, v, cut); [...ns, ...ns.map(n => n + 12), ...ns.map(n => n + 24)].forEach((n, i) => strike('triangle', r * 2 * semi(n), T + t + i * .085, 1.1, .05)); };
  chord(0, 1.7, -12, [0, 4, 7]); chord(1.7, 1.7, -13, [-1, 2, 7]); chord(3.4, 1.5, -15, [-3, 0, 4]); chord(4.9, .8, -7, [-3, 0, 5]); chord(5.7, .8, -5, [-1, 2, 5, 7], .036, 1700); for (let i = 0; i < 9; i++) strike('sine', 88, T + 5.7 + i * .088, .24, .05 + i * .022, 60); crash(T + 5.6, 1.2, .02, 6000, .5, 'highpass');
  const tune = [[0, 7, .5], [.55, 9, .25], [.85, 7, .8], [1.7, 7, .5], [2.25, 11, .25], [2.55, 14, .8], [3.4, 12, .5], [3.95, 11, .25], [4.25, 9, .6], [4.9, 9, .36], [5.3, 12, .36], [5.7, 11, .36], [6.1, 14, .36]]; for (const [t, n, d] of tune) { strike('sine', r * 2 * semi(n), T + t, d + .7, .11); strike('triangle', r * 4 * semi(n), T + t, d + .4, .03); }
  chord(6.5, 1.8, -12, [0, 4, 7, 12], .044, 2200); strike('sine', 92, T + 6.5, .9, .42, 40); crash(T + 6.5, 1.8, .07, 5200, .4, 'highpass'); for (const [n, v] of [[12, .075], [7, .06], [4, .05], [16, .055]]) brass(r * semi(n + 0), 1.5, v, T + 6.5, loud()); [12, 16, 19, 24, 28, 31, 36].forEach((n, i) => strike('sine', r * 2 * semi(n), T + 6.55 + i * .11, 1.6, .05));
  if (!god) { chord(8.4, 1.9, -7, [0, 5, 9]); chord(10.3, 4.2, -12, [0, 4, 7, 12], .034, 1500); for (const [t, n, d] of [[8.4, 9, .5], [9, 12, .5], [9.6, 14, .4], [10.3, 12, 2.4]]) strike('sine', r * 2 * semi(n), T + t, d + 1, .1); return; }
  for (let i = 0; i < 24; i++) strike('triangle', r * 4 * semi([0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 8)), T + 5.6 + i * .078, .5, .026); for (let i = 0; i < 10; i++) strike('sine', 80, T + 7.6 + i * .08, .2, .04 + i * .024, 56); crash(T + 7.5, .95, .03, 5000, .5, 'highpass');
  const S = T + SWAP - THRU, k = r * semi(2), B = .5; strike('sine', 110, S, 1.2, .5, 32); crash(S, 2.2, .1, 4800, .4, 'highpass'); // a step higher, and off you go: sixteen seconds at 120 beats a minute
  const bars = [[-12, 0, 4, 7], [-5, -1, 2, 7], [-3, 0, 4, 9], [-7, 0, 5, 9], [-12, 0, 4, 7], [-5, -1, 2, 7], [-7, 0, 5, 9], [-5, -1, 2, 7]], song = [[[0, 7, 1], [1, 9, .5], [1.5, 7, .5], [2, 12, 1.5], [3.5, 7, .5]], [[0, 11, 1], [1, 14, .5], [1.5, 11, .5], [2, 7, 2]], [[0, 9, 1], [1, 12, .5], [1.5, 9, .5], [2, 16, 1.5], [3.5, 14, .5]], [[0, 12, 1.5], [1.5, 9, .5], [2, 5, 1], [3, 9, 1]], [[0, 7, 1], [1, 12, .5], [1.5, 14, .5], [2, 16, 1.5], [3.5, 12, .5]], [[0, 14, 1.5], [1.5, 16, .5], [2, 14, 1], [3, 11, 1]], [[0, 12, 1], [1, 9, .5], [1.5, 12, .5], [2, 17, 1], [3, 16, 1]], [[0, 14, 1], [1, 11, 1], [2, 14, 2]]];
  bars.forEach(([b, ...ns], j) => { const t = S + j * 4 * B; pad3([b, ...ns].map(n => k * semi(n)), t, 4 * B - .1, .03, 1900, .08); for (let i = 0; i < 4; i++) { strike('sine', 130, t + i * B, .26, .3, 42); if (i & 1) crash(t + i * B, .13, .1, 1900, .8); crash(t + (i + .5) * B, .05, .045, 8000, .6, 'highpass'); } for (let i = 0; i < 8; i++) strike('triangle', k * .5 * semi(b + (b < -8 ? 12 : 0) + (i & 1 ? 12 : 0)), t + i * B / 2, .22, .16); for (let i = 0; i < 16; i++) strike('triangle', k * 2 * semi(ns[[0, 1, 2, 1][i & 3]] + (i & 4 ? 12 : 0)), t + i * B / 4, .24, .03); for (const [a, n, d] of song[j]) { brass(k * 2 * semi(n), d * B - .04, .07, t + a * B, loud()); strike('sine', k * 4 * semi(n), t + a * B, d * B + .3, .035); } });
  { const t = S + 32 * B; pad3([-12, 0, 4, 7, 12].map(n => k * semi(n)), t, 3, .04, 2200, .05); strike('sine', 110, t, 1.4, .45, 32); crash(t, 2.4, .1, 4800, .4, 'highpass'); for (const n of [12, 7, 4]) brass(k * 2 * semi(n - 0), 2, .055, t, loud()); [12, 16, 19, 24, 28, 31, 36].forEach((n, i) => strike('sine', k * 2 * semi(n), t + .1 + i * .12, 1.8, .05)); }
}
function world() {
  const st = stage(g.u), u = st === 'heaven' && home(g) ? coast(now()) : g.u, pal = palOf(st), sp = st === 'space', e = exitU(), th = at(TH, u + .25), rel = th - at(SL, u) + g.relFix, yaw = th + g.slip * .17 - (st === 'heaven' && home(g) && !thru() ? swerve() * ease((sceneT() + .1) / 1.7) : 0);
  const off = g.lat - g.slip * .9; cam = { st, x: at(PX, u) + Math.cos(th) * off, z: at(PZ, u) - Math.sin(th) * off, y: rampY(u) + CAMH, s: Math.sin(yaw), c: Math.cos(yaw) };
  let roll = -g.slip * .06 + g.miss * Math.sin(u * 40) * .03;
  const D = W + H, bump = Math.exp(-((u % 1 + 1) % 1) * 6) * 1.2, up = u < e && !sp, down = u - e - SPACE, launch = up ? ease((u - e + 3) / 3) * 46 : st === 'earth' && down < 3 ? -24 * Math.exp(-down * 1.8) * Math.cos(down * 5) : 0, dirt0 = st === 'earth', sand = dirt0 && !RM, key = st === 'hell' && g.hot ? 'deep' : ruin() ? 'fallen' : st === 'earth' && inTown() ? 'town' : st, V = { u, yaw, D, bump, pal, key, st }, wob = g.miss * Math.sin(u * 55) * 4;
  tilt = [cx + wob, hy + bump + launch + dropY(u), roll]; G.clear(pal.sky); G.save(); G.move(tilt[0], tilt[1]); G.rot(roll);
  if (sp) return space(u - e, D, jump().to); if (thru() && home(g) && sceneT() >= THRU) return beyond(D);
  const sx = g.sunX = -(rel + g.slip * .17) * F * .5, gt = st === 'heaven' && home(g) ? gateAt(u, sx) : null; if (gt) { const o = swing(); if (o > 0 && o < 1) G.move(0, Math.sin(sceneT() * 63) * .9); g.sunX = gt.x; if (g.bells) g.kph = thru() ? Math.round(777 + 222 * clamp(sceneT() / THRU)) : Math.round(777 * (1 - clamp(sceneT() / OPEN))); }
  V.sx = sx; V.gt = gt; V.rel = rel; if (RM) { RM.sky(key, V); if (gt && !(g.end === 'shut' && sceneT() > 0)) RM.rays(gt); if (g.end === 'shut') gloom(); }
  else if (st === 'hell') { G.poly([-D, -hy * .95, D, -hy * .95, D, -D, -D, -D], pal.sky2); G.oval(sx, -22, 40 + bump, 40 + bump, pal.sun, 48); if (g.hot) { G.oval(sx, -22, 37 + bump, 37 + bump, K.goldHi, 48); G.oval(sx + 1.5, -21, 34.5, 34.5, pal.sky2, 48); } const z = Math.sin(u * .4) * 3; G.poly([sx - 44, -8 + z, sx + 44, -8 + z, sx + 44, -6 + z, sx - 44, -6 + z], pal.sky); }
  else if (ruin()) ruinSky(u, yaw, sx, bump);
  else if (sand) desert(u, yaw, sx, D, bump, pal);
  else { if (gt) gateRays(gt); if (g.end === 'shut') gloom(); const n = Math.ceil(W / 110) + 3, w = n * 110; for (let i = 0; i < n; i++) { const x = ((i * 110 + hash(i) * 60 - yaw * F * .6 - u * 2) % w + w) % w - w / 2; cloud(x, -44 - hash(i + 9) * (hy - 50), .7 + hash(i + 4) * .7); } if (g.fork && g.fork.t.st === 'heaven') { const q = ease((u - g.fork.t.u + 16) / 9), x = -W * .27 - rel * F * .4; for (let j = 6; j >= 0; j--) G.oval(x + j * j * 1.1 + Math.sin(u * .4 + j) * 4, -3 - j * 13 * q, (7 + j * 4) * q, (7 + j * 2.6) * q, j & 1 ? RU.b2 : RU.b3, 14); } }
  flock(st, u, yaw, sx); G.poly([-D, 0, D, 0, D, D, -D, D], ruin() && u > g.hot.cliff ? RM ? RM.hole[2] : RU.holeLo : pal.ground); if (RM) RM.far(key, V);
  if (st === 'hell' && !RM) { const s = 6, o = yaw * F, i0 = Math.floor((o - D * .6) / s), i1 = Math.ceil((o + D * .6) / s); for (let i = i0; i < i1; i++) { const h = hash(i), t = g.hot ? 6 + 9 * h + 5 * Math.sin(u * (5 + h * 4) + i * 1.7) : 4 + 4 * hash(i >> 2) + (h > .8 ? 11 * h : 3 * h), x = i * s - o; G.poly([x - 3, 1, x, -t, x + s, 1], pal.tree); G.poly([x - 1, 1, x - 1, -4 - 3 * hash(i >> 2), x + s, -4 - 3 * hash(i >> 2), x + s, 1], pal.tree); if (g.hot) G.poly([x - 1.6, 1, x + .4, -t * .55, x + s * .6, 1], K.gold); } }
  if (sand) G.poly([-D, 0, D, 0, D, 2.5, -D, 2.5], HV.sandLo); if (gt) gate(gt); if (up && e < 1e8) portal(u, e, jump().to, launch);
  // road, far to near
  const lip = ruin() ? Math.floor(g.hot.cliff * PS) : 1e9, k0 = Math.floor(u * PS), glad = gt ? gateU() - shine(gt) / LB : 1e9, court = gt ? lastU() - 1 : 1e9, end = Math.min(k0 + 84, lip, gt ? Math.floor(gateU() * PS) : 1e9, up ? Math.floor(Math.min(e, 1e8) * PS) : 1e9), gold = k => up && k / PS > e - 7;
  const FP = Art.pal.fallen, deep = st === 'heaven' ? FP : Art.pal.deep, hellP = st === 'heaven' ? Art.pal.heaven : Art.pal.hell, fk = g.fork && g.fork.t.st === st && u < g.fork.t.u + 7 ? Math.floor(g.fork.t.u * PS) : 1e9;
  const kerbs = (k, P) => { const a = k / PS, b = (k + 1) / PS; if (RM && RM.kerb(k, RM.key.get(P), P, a, b)) return; if (sand) { const h = hash(k * 1.7), o = 13 + 62 * hash(k + .3); if (h > .6) strip(a, b + .12, h > .8 ? o : -o - 10, h > .8 ? o + 10 : -o, hash(k + .7) > .5 ? HV.sand : HV.sandLo); strip(a, b, -9.4, -6.4, HV.dirt); strip(a, b, 6.4, 9.4, HV.dirt); return; } if (P === FP && !RM) { pit(k); if (hash(k * 1.7) > .76) return; } const c = (k >> 1) & 1 ? P.kerbA : P.kerbB; strip(a, b, -7.4, -6.4, c); strip(a, b, 6.4, 7.4, c); };
  const tar = (k, P) => { const a = k / PS, b = (k + 1) / PS; if (RM && RM.tar(k, RM.key.get(P), P, a, b)) return; strip(a, b, -6.5, 6.5, P.road); if (P === FP) { if ((k >> 2) & 1) strip(a, b, -6.5, 6.5, RU.slab); const e = hash((k >> 2) + 90); if (e > .7) { const w = 1 + 2.4 * hash(k + 4); strip(a, b, e > .85 ? 6.5 - w : -6.5, e > .85 ? 6.5 : -6.5 + w, RU.hole); } } if (sand) { const h = hash(k >> 1), l = -5 + 9 * hash((k >> 1) + 77); if (h > .62) strip(a, b, l, l + .22 + h * .3, HV.crack); strip(a, b, -6.1, -5.72, K.cream); strip(a, b, 5.72, 6.1, K.cream); } if ((k % 8 + 8) % 8 < 3) strip(a, b, -.22, .22, P.dash); if (P === deep) { const h = hash(k >> 1); if (h > .45) { const l = -6 + 11 * hash((k >> 1) + 77); strip(a, b, l, l + .3 + h * .7, h > .8 ? K.gold : deep.tree); } } };
  const townAt = k => dirt0 && g.turns.find(t => t.on && t.st === 'earth' && k >= t.k0 && k < t.k1);
  const things = (k, P, own, T) => { if ((k % 20 + 20) % 20 === 7) flyer(k, P, T); if (k < fk - 2 || k > fk + 44) walker(k, P, up ? e - 3 : 1e9, gt); if (gt && k % PS === 0 && k / PS > lastU() - .5 && k / PS < gateU() - 1) for (const d of [-1, 1]) post({ u: k / PS, side: d * (broad(k / PS) + 2.1) / 8.6 }, st, P, k / PS > glad); if (RM) RM.things(k, T ? 'town' : RM.key.get(P), { own, T, P, up: up && e < 1e8 && k / PS > e - 7, left: k < fk || k > fk + 12, right: k < fk || k > fk + 32, gt: gt && k / PS > lastU() - 2 }); else if (P === FP) rubble(k, k < fk || k > fk + 32); else if (P === deep && k % 4 === 0) for (const d of [-1, 1]) if (hash(k + d) > .3 && (k < fk || k > fk + (d < 0 ? 10 : 21))) flame(k / PS, d * (9 + 7 * hash(k * 3 + d)), .8 + hash(k + 40 + d) * .9, k + d); if (T) (RM ? RM.street : street)(k, T); else if (sand) roadside(k, P, k > fk - 3 && k < fk + 31); const L = objs.get(k); if (L) for (const o of L) if (o.k === 'post') post(o, st, P, g.hot && st === 'hell' || o.n.state === 1 && (!o.end || o.n.done), T); else if (own && (st !== 'heaven' || o.turn && o.turn.st === 'heaven')) gantry(o, st); };
  const each = (path, a, b, fn) => { const go = () => { for (let k = b - 1; k >= a; k--) fn(k); }; path ? onPath(path, go) : go(); };
  const near = fk < k0 + 84, a0 = Math.max(k0, fk), far = k0 + 84;
  if (lip < k0 + 84) for (let k = k0 + 83; k >= Math.max(k0, lip); k--) strip(k / PS, (k + 1) / PS, -170, 170, k < lip + 1 ? RM ? RM.hole[0] : RU.holeHi : k < lip + 4 ? RM ? RM.hole[1] : RU.hole : RM ? RM.hole[2] : RU.holeLo); // the road ends here
  if (near && dirt0) { // a dirt road leaves to the left, into the western town; the asphalt lies on top of it where they part
    const T = g.fork.t, on = T.on, side = g.fork.path, dirt = on ? null : side, tarmac = on ? side : null, ours = on ? a0 : far;
    each(null, k0, ours, k => kerbs(k, pal)); if (on) each(tarmac, a0, far, k => kerbs(k, pal)); each(dirt, a0, Math.min(far, T.k1), k => (RM ? RM.trail : trail)(k, T)); if (on) each(tarmac, a0, far, k => tar(k, pal)); each(null, k0, ours, k => tar(k, pal));
    for (let k = far - 1; k >= k0; k--) { if (k >= fk) onPath(side, () => { if (!on) (RM ? RM.street : street)(k, T); else if (k > fk + 30) RM ? RM.things(k, 'earth', { P: pal, left: 1, right: 1 }) : roadside(k, pal); }); things(k, pal, true, on && k >= fk ? T : null); }
  } else if (near && !g.fork.t.on && st === 'heaven') { // the broken road leaves to the left
    each(g.fork.path, a0, far, k => kerbs(k, FP)); each(null, k0, far, k => kerbs(k, pal)); each(g.fork.path, a0, far, k => tar(k, FP)); each(null, k0, far, k => tar(k, pal));
    onPath(g.fork.path, () => { for (let k = far - 1; k >= a0; k--) if (k > fk + 6) RM ? RM.things(k, 'fallen', { P: FP, left: 1, right: k > fk + 30 }) : rubble(k, k > fk + 30); }); for (let k = far - 1; k >= k0; k--) things(k, pal, true);
  } else if (near && !g.fork.t.on) { // the road to deeper hell splits off to the left, right behind its sign
    const glow = 1 + .25 * Math.sin(u * 6.283), edge = k => { const a = k / PS, b = (k + 1) / PS, c = (k >> 1) & 1 ? RM ? RM.edge[0] : K.gold : RM ? RM.edge[1] : HV.ember; strip(a, b, -8.6, -6.4, c); if (k > fk + 8) strip(a, b, 6.4, 8.6, c); };
    each(g.fork.path, a0, far, edge); each(null, k0, far, k => kerbs(k, pal)); each(g.fork.path, a0, far, k => { strip(k / PS, (k + 1) / PS, -6.5, 6.5, RM ? RM.edge[2] : HV.pit); if ((k % 8 + 8) % 8 < 3) strip(k / PS, (k + 1) / PS, -.3, .3, RM ? RM.edge[1] : HV.ember); }); each(null, k0, far, k => tar(k, pal));
    onPath(g.fork.path, () => { for (let k = far - 1; k >= a0; k--) if (k % 3 === 0) for (const d of [-1, 1]) if (k > fk + (d < 0 ? 8 : 24)) flame(k / PS, d * (10 + 2.5 * hash(k * 3 + d)), (1.1 + hash(k + 40 + d) * .8) * glow, k + d); });
    for (let k = far - 1; k >= k0; k--) things(k, pal, true);
  } else if (near) { // two roads: all kerbs first, then all tarmac, so the mouth stays open
    for (const f of [kerbs, tar]) { each(g.fork.path, a0, far, k => f(k, hellP)); each(null, k0, far, k => f(k, pal)); }
    for (let k = far - 1; k >= k0; k--) { if (k >= fk) onPath(g.fork.path, () => things(k, hellP, false)); things(k, k < fk ? pal : deep, true); }
  } else for (let k = end - 1; k >= k0; k--) {
    const T = townAt(k); if (gold(k)) {
      const a = k / PS, b = (k + 1) / PS, kc = (k >> 1) & 1 ? K.white : HV.rampLo; if (a > e - 3.6) { quad([proj(a, -7.4, 0), proj(b, -7.4, 0), proj(b, -7.4, -rampY(b)), proj(a, -7.4, -rampY(a))], HV.rampLo); quad([proj(a, 7.4, 0), proj(b, 7.4, 0), proj(b, 7.4, -rampY(b)), proj(a, 7.4, -rampY(a))], HV.rampLo); }
      strip(a, b, -6.5, 6.5, k & 2 ? K.gold : HV.beam); strip(a, b, -7.4, -6.4, kc); strip(a, b, 6.4, 7.4, kc); if ((k % 8 + 8) % 8 < 3) strip(a, b, -.22, .22, K.white);
    } else if (T) (RM ? RM.trail : trail)(k, T); else if (k / PS >= court) { plaza(k, k / PS > glad, pal); if ((k % 8 + 8) % 8 < 3) strip(k / PS, (k + 1) / PS, -.22, .22, pal.dash); } else { kerbs(k, pal); tar(k, pal); }
    things(k, pal, true, T);
  }
  if (g.combo >= 40) for (let i = 0; i < 14 * (gt ? clamp(1 - sceneT() / 1.3) : 1); i++) { const q = (hash(i) + u * .9) % 1, a = hash(i + 50) * 6.283, r0 = 60 + q * q * D * .6, r1 = r0 * 1.12, s = Math.sin(a), c = Math.cos(a); G.poly([c * r0, s * r0, c * r1 - s, s * r1 + c, c * r1 + s, s * r1 - c], st === 'hell' ? pal.sun : K.white); }
  if (g.heat > .02 && st === 'hell') for (let i = 0; i < 46; i++) { const q = (hash(i + 5) + u * (.05 + .09 * hash(i + 31))) % 1, x = (hash(i) - .5) * W * 1.1 + Math.sin(u * 1.3 + i) * 9, y = yb - hy - q * (yb + 30), z = (1 - q) * (1 + 1.6 * hash(i + 64)) * g.heat + .4; G.poly([x, y - z, x + z, y, x, y + z, x - z, y], hash(i + 8) > .5 ? K.gold : pal.tree); }
  if (RM) RM.over(key, V); notes(st); if (gt) gateAir(gt); G.restore(); if (thru()) fog((sceneT() - THRU + .7) / .65, K.white); if (ruin() || g.drop) ruinAir(u);
  if (g.lost) { const q = ease(((g.after ?? g.u) - g.u) / 4) * .62; for (let y = 0; y < yb + 8; y++) for (let x = 0, i = y * W; x < W; x++, i++) if ((((x * 7 + y * 13) ^ (x * 3)) & 15) / 16 < q) buf[i] = K.ink; } // the lights go out
}
// ---------- life in the air: demons over hell, balloons, geese and vultures over the desert, crows over the town and the ruins, doves and angels over heaven
const FLY = { vulture: ['#2c1810', '#4a2a1c', '#e8c890', '#d8604c'].map(h => C(h)), crow: ['#0c0414', '#4a4a72', '#b4b8d0'].map(h => C(h)), goose: ['#3a1a12', '#5c2b1b', '#ffb26a'].map(h => C(h)), dove: ['#ffffff', '#c6d9fb', '#ffab28'].map(h => C(h)), ufo: ['#8c9cc8', '#c4d0f0', '#7ce8ff'].map(h => C(h)), bal: [['#e8202c', '#fff3dc'], ['#7a42b0', '#ffc83c'], ['#2c8c6c', '#fff3dc']].map(p => p.map(h => C(h))), basket: C('#8a4a2a') };
const EDGE4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
// demons, beasts and angels are solid figures (demons.js, angels.js; the painter is solid.js): the sun of the scene lights them, and you see them from another side while you drive past
const BOX = { imp: [-7.4, -6.6, 7.4, 5.4], angel: [-7.6, -7.6, 7.6, 7.2], stroll: [-7.4, -11.8, 7.4, 1.6], cherub: [-6, -6.6, 6, 5], beast: [[-5.6, -6.8, 5.6, 1.4], [-5.2, -9.8, 5.2, 1.6], [-5.8, -7.4, 5.8, 1.6], [-7, -4.8, 7, 1.6]] };
const step12 = (v, i) => (Math.floor(v * 13 + i * .37) - i * .37) / 13, posed = new Map(); // far figures move in small steps, thirteen on a beat, and keep their picture in between
function solid(x, y, k, box, env, yaw, f, more) {
  const [a, b, s, r] = G.spot(x, y), [buf, w, h] = G.page(), va = Math.atan(x / F), vp = Math.atan(-y / F), far = F / k; let look = -(yaw + va) % 6.2832; if (look > 3.1416) look -= 6.2832; else if (look < -3.1416) look += 6.2832;
  const o = { x: a, y: b, k: k * s, roll: r, box, env, yaw, va, vp, far, lx: clamp((g.sunX - x) / (W * .3), -1, 1), haze: clamp((far - 70) / 420, 0, .3), ...more }, id = more && more.id;
  if (!(o.k > 0)) return; const huge = o.k * Math.max(box[2] - box[0], box[3] - box[1]) > 2 * Math.max(w, h); // bigger than the picture: only the part that shows is painted
  if (more && more.loop && !huge) { o.roll = 0; o.lx = Math.round(o.lx * 1.4) / 1.4; o.va = o.vp = 0; return Solid.show(buf, w, h, Solid.card(id + '/' + o.lx.toFixed(1) + '/' + o.k.toFixed(2), o, d => f(d, clamp(-yaw, -1.2, 1.2))), a, b); }
  if (id && !huge && (o.k < 5 || more.hold)) { const q = posed.get(id); if (q && q.step === more.step && q.env === env && Math.abs(q.k / o.k - 1) < .045 && Math.abs(q.yaw + q.va - yaw - va) < .12 && Math.abs(q.lx - o.lx) < .3 && Math.abs(q.roll - r) < .06) { return Solid.show(buf, w, h, q.card, a, b); } if (posed.size > 400) posed.clear(); Solid.cards.delete('held'); posed.set(id, { step: more.step, env, k: o.k, yaw, va, lx: o.lx, roll: r, card: Solid.card('held', o, d => f(d, look)) }); return Solid.show(buf, w, h, posed.get(id).card, a, b); }
  Solid.draw(buf, w, h, o, d => f(d, look));
}
const imp = (x, y, k, i, v, hot, dir, more) => solid(x, y, k, BOX.imp, hot ? 'deep' : 'hell', dir * 1.2, (d, look) => Demons.imp(d, i, more && more.step !== undefined ? more.step : v, hot, look), more), angel = (x, y, k, i, v, dir, more) => solid(x, y, k, BOX.angel, 'heaven', dir * 1.1, (d, look) => Angels.angel(d, i, more && more.step !== undefined ? more.step : v, look), more);
function bird(x, y, k, i, v, c, dir, glide) { // c: body and near wing, far wing, beak, head
  const w = glide ? .55 + Math.sin(v * 1.2 + i) * .25 : Math.sin(v * 6.2832 + i * 2.1), l = glide ? 1.5 : 1; G.save(); G.move(x, y); G.scale(k * dir, k);
  for (const s of [-1, 1]) G.poly([s * .2, -.2, s * l, -(.35 + w * .5), s * 2.1 * l, -w * 1.05, s * 1.1 * l, .2 - w * .25, s * .25, .3], s > 0 ? c[0] : c[1]);
  if (glide) G.poly([-.3, .1, -1.2, .5, -1, -.15], c[0]); G.oval(0, 0, .55, .46, c[0], 10); G.oval(.32, -.42, .36, .34, c[3] || c[0], 8); G.poly([.6, -.5, 1, -.34, .6, -.2], c[2]); G.restore();
}
function balloon(x, y, k, i) { // a hot-air balloon, far away
  const [a, b] = FLY.bal[i % 3]; G.save(); G.move(x, y); G.scale(k, k); G.poly([-3.4, 3.6, 3.4, 3.6, 1, 8.8, -1, 8.8], a); G.oval(0, 0, 6, 6.6, a, 20); G.oval(0, 0, 3.9, 6.6, b, 16); G.oval(0, 0, 1.7, 6.6, a, 12); G.poly([-1.4, 7, 1.4, 7, 1, 8.8, -1, 8.8], b);
  G.limb(-.9, 8.8, -.8, 10.6, .1, .1, K.ink); G.limb(.9, 8.8, .8, 10.6, .1, .1, K.ink); G.poly([-1.1, 10.4, 1.1, 10.4, .9, 12.3, -.9, 12.3], FLY.basket); G.restore();
}
const reel = (i, v, n, sp, kind) => { const q = ((Math.floor(v * 13 + i * 3.7) % (13 * n)) + 13 * n) % (13 * n); return { loop: 1, step: q / 13, id: 'f' + kind + i + (sp > 0 ? 'r' : 'l') + q }; }; // the flock flies in a loop of n beats
function flock(st, u, yaw, sx) { // far away in the sky
  if (g.end === 'shut') return; if (RM) return RM.flock(ruin() ? 'fallen' : st === 'hell' && g.hot ? 'deep' : st, u, yaw, sx); const v = g.after ?? g.u, Wd = W + 240, z0 = clamp(hy / 189, .62, 1.15), wrap = x => ((x % Wd) + Wd) % Wd - Wd / 2;
  if (st === 'hell') { const hot = !!g.hot; for (let i = 0; i < (hot ? 9 : 6); i++) { const z = hash(i + 11), sp = (5 + 9 * hash(i + 3)) * (i & 1 ? 1 : -1); imp(wrap(hash(i) * Wd + v * sp - yaw * F * (.3 + .3 * z)), -hy * (.3 + .56 * hash(i + 7)) + Math.sin(v * .8 + i * 2) * 5, (1.4 + 2.2 * z) * z0, i, v, hot, sp > 0 ? 1 : -1, reel(i, v, 2, sp, hot)); } }
  else if (ruin()) for (let i = 0; i < 9; i++) { const way = i & 1 ? 1 : -1, a = v * (.2 + .12 * hash(i + 5)) * way + i * 2.4, r = (1.25 + 1.3 * hash(i + 1)) * z0; bird(sx * .9 + Math.cos(a) * 62 * r, -hy * .36 + Math.sin(a) * 13 * r, (3 + 2 * hash(i + 9)) * z0 * (1 + .3 * Math.sin(a)), i, v, FLY.crow, Math.sin(a) * way > 0 ? -1 : 1); }
  else if (st === 'earth') {
    for (let i = 0; i < 2; i++) balloon(wrap(hash(i + 40) * Wd + i * Wd * .45 - v * (.5 + i * .3) - yaw * F * (.22 + i * .1)), -hy * (.52 + .17 * i) + Math.sin(v * .3 + i * 3) * 3, (1.15 + i * .55) * z0, i);
    const gx = wrap(v * 7 - yaw * F * .45 + 60), gy = -hy * .72 + Math.sin(v * .2) * 8; for (let j = -3; j <= 3; j++) bird(gx - Math.abs(j) * 9.5 * z0, gy + j * 4.4 * z0, 2.1 * z0, j + 9, v, FLY.goose, 1);
    for (let i = 0; i < 3; i++) { const a = v * .18 + i * 2.1; bird(wrap(hash(i + 70) * Wd - yaw * F * .5) + Math.cos(a) * 30 * z0, -hy * .6 + Math.sin(a) * 9 * z0, (3.3 + Math.sin(a)) * z0, i, v, FLY.vulture, Math.sin(a) > 0 ? -1 : 1, 1); }
  } else if (st === 'heaven') {
    for (let i = 0; i < 6; i++) { const sp = (9 + 8 * hash(i + 23)) * (i & 1 ? 1 : -1); bird(wrap(hash(i + 20) * Wd + v * sp - yaw * F * .5), -hy * (.25 + .6 * hash(i + 27)) + Math.sin(v * 1.1 + i) * 4, (2 + 1.2 * hash(i + 29)) * z0, i, v, FLY.dove, sp > 0 ? 1 : -1); }
    for (let i = 0; i < 4; i++) { const z = hash(i + 31), sp = (2.5 + 3 * hash(i + 33)) * (i & 1 ? 1 : -1); angel(wrap(hash(i + 30) * Wd + v * sp - yaw * F * (.3 + .25 * z)), -hy * (.36 + .44 * hash(i + 37)) + Math.sin(v * .5 + i * 2) * 4, (1.4 + 2 * z) * z0, i * 3 + 1, v, sp > 0 ? 1 : -1, reel(i, v, 4, sp, 2)); }
  }
}
function flyer(k, P, T) { // somebody in the air beside the road, or crossing above it; k: the road step it belongs to
  if (RM) { if (g.end !== 'shut' && hash(k * .37 + 5) >= .2) RM.flyer(k, T ? 'town' : RM.key.get(P)); return; }
  const kind = P === Art.pal.hell ? 0 : P === Art.pal.deep ? 1 : P === Art.pal.earth ? T ? 4 : 2 : P === Art.pal.heaven ? 3 : P === Art.pal.fallen ? 4 : -1; if (kind < 0 || g.end === 'shut' || hash(k * .37 + 5) < .2) return;
  const v = g.after ?? g.u, n = Math.floor(k / 20), fowl = kind === 2 || kind === 4, over = fowl || hash(k * 1.3 + 9) > .72, d = hash(k + 3) > .5 ? 1 : -1, a = v * (fowl ? .25 : .3) + k;
  const off = over ? Math.sin(a) * (fowl ? 15 : 8) : d * (10 + 8 * hash(k + 17)) + Math.sin(v * .5 + k) * 1.5, h = (over ? 12.5 : kind === 3 ? 7.5 : 6) + 5.5 * hash(k + 29) + Math.sin(v * .9 + k) * .7;
  const p = proj(k / PS, off, h); if (p[1] < 6 || p[1] > 210) return; const q = F / p[1], x = p[0] * q, y = -p[2] * q, dir = over ? Math.cos(a) > 0 ? 1 : -1 : -d, way = over ? clamp(Math.cos(a) * 2.2, -1, 1) : -d * (.45 + .3 * Math.sin(v * .4 + k)); if (Math.abs(x) > cx + 9 * q) return;
  if (kind < 2) imp(x, y, q * (kind ? .95 : .85), n, v, kind, way, { id: 'i' + k, step: q < 6 ? step12(v, n) : v }); else if (kind === 3) angel(x, y, q * .84, n, v, way, { id: 'a' + k, step: q < 6 ? step12(v, n) : v }); else bird(x, y, q * (kind === 2 ? 1 : .8), n, v, kind === 2 ? FLY.vulture : FLY.crow, dir, kind === 2);
}
function drift(q) { // out in space: a comet goes by, and somebody else is on the road too
  if (RM) return RM.drift(q);
  const t = clamp(q / SPACE), x = mix(W * .56, -W * .34, t), y = mix(-hy * .86, -hy * .36, t), on = Math.exp(-(((q % 1) + 1) % 1) * 4) > .4, k = clamp(hy / 189, .7, 1.1); G.poly([x, y - 2.4, x + 52, y - 17.5, x, y + 2.4], HV.cloudLo); G.poly([x, y - 1.3, x + 34, y - 11.4, x, y + 1.3], K.white); G.oval(x, y, 3.2, 3.2, K.white, 10);
  G.save(); G.move(Math.sin(q * .42 + 1) * W * .38, -hy * .16 + Math.cos(q * .7) * hy * .2); G.rot(Math.sin(q * 1.3) * .14); G.scale(k, k); G.oval(0, -3.4, 5.6, 5, FLY.ufo[2], 14); G.oval(-1.6, -5, 1.6, 1.3, K.white, 8); G.oval(0, 0, 13, 4.2, FLY.ufo[0], 20); G.oval(0, -1, 12, 3, FLY.ufo[1], 20);
  for (let j = -2; j <= 2; j++) G.oval(j * 4.6, .9, 1.1, 1.1, on === !(j & 1) ? K.goldHi : K.red, 6); G.restore();
}
// ---------- life on the ground: beasts in hell, angels on a walk in heaven
const DUST = [C('#a8345c'), C('#ff7a2c')], SHADE = [C('#33001a'), C('#0a0104'), C('#dc9a14')];
// a demon without wings: 0 a hound at a gallop, 1 a brute that beats the ground, 2 a tusker, 3 a crawler. x, y: the ground under it; hot: 0 hell, 1 deep hell, more: the coat of another level's animals; dir: which way it looks, -1 to 1
const along = (u, off, x) => { const p = proj(u - .05, off, 0), q = proj(u + .05, off, 0); return Math.atan2(q[0] - p[0], p[1] - q[1]) - .68 * Math.atan(x / F); }; // where the road goes at that spot. Whoever runs along with the car faces that way and shows you its back, also at the edge of the picture (x), where the wide view would show it from the side
function beast(x, y, k, kind, i, v, hot, dir, yaw = dir * [1.5, .55, 1.1, 1.5][kind], id = 0, runs = 0) {
  if (kind === 1) { const q = ((v + (i >> 1) * .5) % 1 + 1) % 1; if (q < .5 && k > 2) for (const d of [-1, 1]) for (let j = 0; j < 3; j++) { const r = (1 - q * 2) * (.62 - j * .13) * k; G.oval(x + d * (2.9 + q * (1.6 + j * 1.9)) * k, y - (.2 + q * j * 1.1) * k, r, r * .8, DUST[hot ? 1 : 0], 7); } }
  solid(x, y, k, BOX.beast[kind], hot > 1 ? 'day' : hot ? 'deep' : 'hell', yaw, (d, look) => Demons.beast(d, kind, i, k < 5 && id ? step12(v, i) : v, hot > 1 ? hot : hot ? 2 : 0, runs ? 0 : clamp(look, -1, 1)), id ? { id: 'b' + id, step: step12(v, i) } : hot > 1 ? { va: 0, vp: 0 } : 0);
}
// an angel on foot: 0 an old shepherd with his lamb, 1 one who scatters petals, 2 one who sings, 3 one who stops to wave at you, 4 a child that skips along with a paper windmill
const stroll = (x, y, k, kind, i, v, dir, id = 0) => solid(x, y, k, BOX.stroll, 'heaven', dir * (kind === 3 ? .4 : 1.35), (d, look) => Angels.stroll(d, kind, i, k < 5 && id ? step12(v, i) : v, look), id ? { id: 's' + id, step: step12(v, i) } : 0);
function walker(k, P, stop, gt) { // somebody on the ground beside the road: beasts in hell, angels on a walk in heaven. k: the road step they belong to; stop: nobody stands behind this beat (the ramp); gt: the gate is near
  if (RM) { if (k / PS <= stop && !(g.end === 'shut' && gt)) RM.walker(k, RM.key.get(P), gt); return; }
  const hell = P === Art.pal.hell, hot = P === Art.pal.deep; if (!hell && !hot && P !== Art.pal.heaven || g.end === 'shut' && gt) return;
  const v = g.after ?? g.u, here = k / PS, dark = SHADE[hell ? 0 : hot ? 1 : 2]; if (here > stop) return;
  const put = (u, off, wide, size, fn, sh = dark) => { const p = proj(u, off, 0); if (p[1] < 5 || p[1] > 205) return; const q = F / p[1], x = p[0] * q, y = -p[2] * q; if (Math.abs(x) > cx + wide * q) return; if (q > 2) G.oval(x, y, wide * .6 * q, wide * .6 * q * Math.min(.4, CAMH / p[1]), sh, 14); fn(x, y, q * size); };
  if (hell || hot) { // now and then a pack of hounds races along with the car, on both sides of it
    const c = Math.floor((v + 4) / 20), t = v + 4 - c * 20, side = hash(c + 61) > .5 ? 1 : -1, ahead = Math.max(.95, 12 * F / (cx * .7) / LB); // in a narrow picture they run further ahead, or you would not see them
    if (hash(c + 60) > (hot ? .12 : .4) && t < 16) for (let j = 0; j < (hot ? 3 : 2); j++) { const s = j === 1 ? -side : side, a = v + .1 + Math.sin(clamp((t - j * .8) / 13) * 3.1416) * (ahead - j * .17), off = s * (11.8 + (j > 1 ? 3 : 0) + Math.sin(v * .9 + j * 2) * .6); if (Math.floor(a * PS) === k) put(a, off, 3.4, 1, (x, y, q) => beast(x, y, q, 0, j + c, v + j * .3, hot, -s, along(a, off, x), 0, 1)); }
  }
  if (gt && here > lastU() - 1) { // the square in front of the gate: two wait close to where the car stops and wave, others stroll across it
    const halt = lastU() + OPEN / g.spb / 2; if (Math.round((halt + .85) * PS) === k) for (const d of [-1, 1]) put(here, d * 12.6, 3, .64, (x, y, q) => stroll(x, y, q, 3, d + 2, v + d * .1, -d), GC.pale); const j = Math.round((here - halt - 1.5) / .5); if (j < 0 || j > 9 || Math.round((halt + 1.5 + j * .5) * PS) !== k) return; const d = j & 1 ? 1 : -1, wave = j % 4 === 3, r = d * (9.8 + (j * 5 % 4) * 3.4), a = v * .3 + j * 1.7; if (Math.abs(r) + 3 > broad(here)) return;
    return put(here, r + (wave ? 0 : Math.sin(a) * 2.6), 3, .64, (x, y, q) => stroll(x, y, q, wave ? 3 : [1, 2, 4, 0][j & 3], j, v, wave ? -d : clamp(Math.cos(a) * 2.2, -1, 1), 'g' + j), GC.pale);
  }
  const step = hell || hot ? 8 : 6; if ((k % step + step) % step !== 4 || hash(k * .53 + 2) < .16) return;
  const n = Math.floor(k / step), h = hash(k * .7 + 8), d = hash(k * 1.9 + 3) > .5 ? 1 : -1, z = hash(k * .31 + 6);
  if (hell || hot) {
    if (z < .12) { const a = v * 1.5 + k; put(here, d * (16 + 17 * h * h) + Math.sin(a) * 5, 3.4, 1, (x, y, q) => beast(x, y, q, 0, n, v, hot, clamp(Math.cos(a) * 2.2, -1, 1), undefined, k)); }
    else if (z < .44) put(here, d * (13.2 + 13 * h * h), 4, 1.05, (x, y, q) => beast(x, y, q, 1, n, v, hot, -d, undefined, k));
    else if (z < .74) put(here, d * (13.4 + 14 * h * h), 4.2, 1.05, (x, y, q) => beast(x, y, q, 2, n, v, hot, -d, undefined, k));
    else { const a = v * .4 + k; put(here, d * (13.6 + 14 * h * h) + Math.sin(a) * 1.5, 4.6, 1, (x, y, q) => beast(x, y, q, 3, n, v, hot, clamp(Math.cos(a) * 2.2, -1, 1), undefined, k)); }
  } else {
    const kind = z < .2 ? 0 : z < .42 ? 1 : z < .62 ? 2 : z < .82 ? 3 : 4, r = kind === 3 ? 11.2 + 8 * h * h : 12 + 17 * h * h, way = r < 20 || hash(k + .5) > .5 ? -d : d, off = kind === 3 ? d * r : d * r + way * (v - here) * 1.3; if (Math.abs(off) < 10.8) return;
    if (kind && kind < 3 && hash(k * 2.3) > .45) put(here, off - way * 3.8, 2, .64, (x, y, q) => stroll(x, y, q, 4, n + 1, v, way, k + 'c')); put(here, off, kind ? 3 : 4.6, .64, (x, y, q) => stroll(x, y, q, kind, n, v, kind === 3 ? -d : way, k));
  }
}
function flame(u, off, s, i) { // a fire standing on the ground beside the road
  const p = proj(u, off, 0); if (p[1] < 3 || p[1] > 190) return; const q = F / p[1], x = p[0] * q, y = -p[2] * q, t = g.u * 7 + i * 2.3, a = Math.sin(t) * .4, h = 2.7 + .8 * Math.sin(t * 1.7 + i);
  for (const [k, c] of [[q * s, Art.pal.deep.tree], [q * s * .55, K.gold]]) G.poly([x - k * 1.1, y, x - k * 1.05, y - k * h * .5, x - k * .45, y - k * h * .38, x + a * k, y - k * h, x + k * .5, y - k * h * .42, x + k * (1 + a * .3), y - k * h * .62, x + k * 1.1, y], c);
}
function globe(to, gx, gy, R, q) { // the blue planet, or the moon on the way to heaven; small while it is seen through a portal
  if (RM) return RM.globe(to, gx, gy, R, q); const s = Math.min(1, R / 66);
  if (to === 'earth') {
    G.oval(gx, gy, R + 3 * s, R + 3 * s, HV.seaHi, 60); G.oval(gx, gy, R, R, HV.sea, 60); G.save(); G.move(gx, gy); G.scale(R / 66); G.rot(.25 + q * .012);
    G.blob([-52, -26, -36, -46, -14, -52, -4, -40, -14, -30, -10, -18, -26, -12, -30, 0, -40, -8, -54, -12], HV.land); G.blob([-34, 4, -18, 0, -8, 12, -14, 26, -22, 46, -30, 38, -32, 20], HV.land); G.blob([14, -46, 34, -46, 52, -28, 58, -8, 46, 2, 34, -8, 30, 10, 40, 22, 30, 42, 18, 36, 14, 14, 4, 2, 8, -14, 18, -24], HV.land); G.blob([-40, -22, -28, -30, -20, -22, -28, -12, -36, -12], HV.land2); G.blob([10, -6, 24, -12, 32, -2, 24, 8, 12, 6], HV.land2); G.blob([-14, -60, 4, -64, 18, -60, 8, -55, -8, -55], K.white);
    for (const [x, y, a] of [[-30, -8, 20], [22, 20, 24], [6, -30, 18], [-10, 40, 16], [40, -22, 13]]) { const w = x + Math.sin(q * .2 + x) * 3; G.oval(w, y, a, 2.6, K.white, 16); G.oval(w + a * .2, y - 3, a * .5, 2.2, K.white, 14); } G.restore();
  } else { G.oval(gx, gy, R, R, K.cream, 60); for (const [a, b, r] of [[-26, -24, 11], [30, -34, 8], [36, 12, 13], [-40, 22, 7], [-12, 44, 9], [4, -50, 5]]) G.oval(gx + a * s, gy + b * s, r * s, r * s, HV.moonLo, 18); }
}
function portal(u, e, to, launch) { // a ring of light on top of the ramp: a spark at first, then it opens while the car comes closer, and behind it lies space
  const p = clamp((u - e + 8) / 3.4), beat = Math.exp(-((u % 1 + 1) % 1) * 5), R = 12.4 * ease((p - .3) / .7), hc = 7.4, SP = Art.pal.space, hv = to !== 'earth', t = u * .8, RC = RM ? RM.ring[hv ? 1 : 0] : hv ? [K.gold, K.white, HV.cloudLo] : [HV.ember, K.gold, K.goldHi];
  const c = proj(e, 0, hc), ax = proj(e, 1, hc), a0 = ax[0] - c[0], a1 = ax[1] - c[1], P = (a, r) => proj(e, Math.cos(a) * r, hc + Math.sin(a) * r);
  const far = (x, y) => { const s = (c[1] * x / F - c[0]) / (a0 - a1 * x / F), d = c[1] + s * a1; return d > 0 ? Math.hypot(s, -d * y / F - c[2]) : 1e9; }; // how far from the middle of the ring a spot of the picture lies
  const disc = (r, col) => { const q = []; for (let i = 0; i < 32; i++) q.push(P(i * .19635, r)); quad(q, col); }, dot = (x, y, col) => G.poly([x, y, x + 1.2, y, x + 1.2, y + 1.2, x, y + 1.2], col);
  if (R > .05) {
    const rings = [[1.1 + .03 * beat, RC[0]], [1.04, RC[1]], [.97, RC[2]], [.9, SP.line], [.8, SP.body2], [.7, SP.sky]], X = W / 2 + 24, y0 = -hy - 64, y1 = yb - hy + 10;
    let from = 0; for (let i = rings.length - 1; i > 0 && !from; i--) if ([[-X, y0], [X, y0], [-X, y1], [X, y1]].every(([x, y]) => far(x, y) < R * rings[i][0])) from = i; // close up, the rings that lie outside the picture are left out
    if (!from) disc(R * rings[0][0] + .5, K.ink); for (let i = from; i < rings.length; i++) disc(R * rings[i][0], rings[i][1]);
    if (from < 5) for (const [rb, rt, sp, col] of [[.81, .7, 1, SP.line], [.71, .57, 1.7, SP.body2]]) for (let i = 0; i < 7; i++) { const a = t * sp + i * .8976, r = k => R * mix(rb, rt, k); quad([P(a, r(0)), P(a + .35, r(0)), P(a + .75, r(.45)), P(a + 1.2, r(1)), P(a + .8, r(.75)), P(a + .4, r(.4))], col); } // the swirl
    if (from < 3) for (let i = 0; i < 3; i++) { const a = -t * 1.6 + i * 2.0944; quad([P(a - .09, R * 1.03), P(a, R * 1.12), P(a + .09, R * 1.03), P(a, R * .95)], K.white); }
    // the stars of the flight stand where they will stand in space, so nothing jumps when the car goes through
    for (let i = 0; i < 70; i++) { const x = (hash(i) - .5) * W, y = (hash(i + 99) - .62) * yb - launch; if (far(x, y) < R * .68) dot(x, y, hash(i) > .2 ? HV.star : HV.moonLo); }
    for (let i = 0; i < 9; i++) { const q = P(hash(i + 40) * 6.2832, R * .62 * Math.sqrt(hash(i + 50))); if (q[1] > NEAR) dot(q[0] * F / q[1], -q[2] * F / q[1], i % 3 ? HV.star : HV.moonLo); }
    const k = F / Math.max(c[1], NEAR), px = c[0] * k, py = -c[2] * k, pr = R * .7 * k * Math.abs(a0) / Math.hypot(a0, a1), gr = Math.min(66 + 3 * Math.exp(-(((u - e) % 1 + 1) % 1) * 5), pr * .5), m = ease((pr - 50) / 170), lim = Math.max(0, pr * .9 - gr);
    let gx = mix(px, 0, m) - px, gy = mix(py, -hy * .55 - launch, m) - py; const dd = Math.hypot(gx, gy); if (dd > lim) { gx *= lim / dd; gy *= lim / dd; }
    if (gr > .6) globe(to, px + gx, py + gy, gr, u - e);
  }
  const sz = 4.6 * Math.pow(Math.sin(Math.PI * p), .7) * (1 + .3 * beat); if (sz > .1) for (const [k, col] of [[1.3, RC[0]], [1, K.white]]) quad([0, 1, 2, 3, 4, 5, 6, 7].map(i => P(i * .7854, i % 2 ? sz * k * .2 : sz * k)), col);
}
function space(q, D, to) {
  for (let i = 0; i < 70; i++) { const x = (hash(i) - .5) * W, y = (hash(i + 99) - .62) * yb; G.poly([x, y, x + 1.2, y, x + 1.2, y + 1.2, x, y + 1.2], hash(i + Math.floor(q * 2)) > .2 ? HV.star : HV.moonLo); }
  if (q < 1.8) { const f = 1 - q / 1.8, hv = to !== 'earth'; // the light of the portal streaks away behind us
    for (let i = 0; i < 18; i++) { const a = hash(i + 7) * 6.2832, r0 = (50 + 100 * hash(i + 3)) * (1 + 2.2 * q), r1 = r0 + (24 + 90 * hash(i + 60)) * f, w = (.5 + 1.6 * f) / r0; G.poly([Math.cos(a - w) * r0, Math.sin(a - w) * r0, Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a + w) * r0, Math.sin(a + w) * r0], i % 3 ? hv ? K.white : K.gold : hv ? K.gold : HV.ember); }
  }
  drift(q);
  const near = to === 'earth' ? ease((q - 12) / 4) : 0, my = mix(-hy * .55, 6, ease(q / 5)) + near * 60, R = 66 + Math.exp(-(q % 1) * 5) * 3 + near * 130, p = clamp(q / (SPACE - .5));
  globe(to, 0, my, R, q);
  G.arc(0, my, R + 10, R + 10, 7, -1.571, -1.571 + p * 6.2832, K.goldLo, 60); G.arc(0, my, R + 9, R + 9, 5, -1.571, -1.571 + p * 6.2832, K.gold, 60); G.arc(0, my, R + 8, R + 8, 2, -1.571, -1.571 + p * 6.2832, K.goldHi, 60);
  G.poly([-D, yb - hy - 16, D, yb - hy - 16, D, D, -D, D], Art.pal.space.ground); notes('space'); G.restore();
}
function coin(x, y, r, dir, st, hot) {
  const hv = st === 'heaven', ea = st === 'earth'; G.oval(x, y, r + 1.6, r + 1.6, K.ink); G.oval(x, y, r, r, hv ? K.white : ea ? HV.silver : K.goldHi); G.oval(x + r * .08, y + r * .08, r * .84, r * .84, PHONE ? SIDE[dir] : hv ? HV.blue : ea ? HV.turq : K.gold); const s = r * .56 * dir;
  G.poly([x + s, y, x - s * .3, y - r * .56, x - s * .3, y - r * .2, x - s * .9, y - r * .2, x - s * .9, y + r * .2, x - s * .3, y + r * .2, x - s * .3, y + r * .56], PHONE || hv || ea ? K.white : K.goldDk);
}
function notes(st) {
  rival(st);
  if (PHONE) return notesPhone(false);
  const list = []; for (let i = Math.max(0, g.first - 3); i < g.notes.length; i++) { const o = g.notes[i]; if (o.u > g.u + 6) break; list.push(o); }
  for (const o of list.reverse()) {
    if (o.hold && o.state !== 2 && !o.drop && !o.done && o.u + o.hold > g.u) { const a = Math.max(o.u, g.u), b = Math.min(o.u + o.hold, g.u + 6), n = Math.ceil((b - a) * 6) || 1; let p = lane(b, o.dir); for (let i = n - 1; i >= 0; i--) { const q = lane(a + (b - a) * i / n, o.dir), w = .3; G.poly([p[0] - p[2] * w, p[1], p[0] + p[2] * w, p[1], q[0] + q[2] * w, q[1], q[0] - q[2] * w, q[1]], o === g.active ? K.white : st === 'heaven' ? HV.blue : st === 'earth' ? HV.turq : K.amber); p = q; } const z = lane(b, o.dir); G.oval(z[0], z[1], z[2] * .34, z[2] * .3, K.white, 12); }
    if (!o.state && o.u - g.u >= .3) { const p = lane(o.u, o.dir); coin(p[0], p[1], p[2] * .5, o.dir, st); } // closer than that, notesNear draws it
  }
}
let formTest = -1; const driver = () => Art.driver(formTest >= 0 ? formTest : form());
let haze = null; // a see-through car: what the world looks like behind it. Under the dashboard the road simply runs on, stretched towards you
function ghost() {
  if (!haze || haze.length !== buf.length) haze = new Uint32Array(buf.length); haze.set(buf); const y0 = yb + 4, o = y0 * W; for (let y = y0 + 1; y < H; y++) { const k = (y0 - hy) / (y - hy); for (let x = 0; x < W; x++) haze[y * W + x] = haze[o + clamp(Math.round(cx + (x - cx) * k), 0, W - 1)]; }
  return haze;
}
const onShow = k => card ? card.t > .3 && card.all.some(p => p[0] === k) : shop ? KINDS[shop.cat] === k : !!page && page.k === k, charmed = () => onShow('charm'), charmAt = () => PHONE && !tall ? [cx + 62, 18] : [cx, 50]; // in the menus the charm only hangs there while you are shopping for one
function car() {
  const st = stage(g.u), pst = ruin() ? 'fallen' : st === 'hell' && g.hot ? 'deep' : st, p = Art.coatPal(pst), u = g.u, pulse = Math.exp(-((u % 1 + 1) % 1) * 5), hv = st === 'heaven', shake = Math.round(g.miss * Math.sin(u * 60) * 2);
  for (const q of g.parts) if (q.k === 1) { G.oval(q.x, q.y, q.r, q.r * .8, RM ? RM.smoke[pst] : hv ? ruin() ? RU.featherLo : K.white : st === 'earth' ? HV.dust : HV.smokeH, 14); }
  const behind = Art.ghostCar() ? ghost() : null;
  // frame around the windscreen
  for (let y = 0; y < yb + 8; y++) { const i = view[y]; if (i >= W) { G.rect(0, y, W, 1, p.body); continue; } G.rect(0, y, i, 1, p.body); G.rect(W - i, y, i, 1, p.body); G.rect(i - 3, y, 3, 1, K.ink); G.rect(W - i, y, 3, 1, K.ink); G.rect(i - 5, y, 2, 1, p.line2); G.rect(W - i + 3, y, 2, 1, p.line2); }
  G.rect(28, 15, W - 56, 2, p.line2); G.rect(30, 17, W - 60, 2, K.ink);
  Art.mirror(cx, 23, g.miss > .4 || g.end === 'shut' && sceneT() > 2.2 ? 'hurt' : g.love > 0 || st === 'space' ? 'love' : hv && (g.cheer > 0 || g.bells || (u % 32 + 32) % 32 < 14) ? 'happy' : 'calm', p, g.wheel * 1.6, u, driver()); if (inTown() && !RM) { G.rect(cx - 37, 26, 75, 5, WT.hat); G.rect(cx - 39, 29, 79, 2, WT.hat); G.rect(cx - 39, 31, 79, 1, WT.hat2); } if (mode !== 'menu' && !(PHONE && !tall)) Art.charm(cx, 50, g.bell, u); else if (charmed()) { const [a, b] = charmAt(); Art.charm(a, b, g.bell, u); }
  // dash top
  const y0 = yb + shake, arc = []; for (let i = 0; i <= 16; i++) { const x = i / 16 * W; arc.push(x, y0 + 5 * ((x - cx) / cx) ** 2); }
  G.poly([...arc, W, H, 0, H], K.ink); G.poly([...arc.map((v, i) => i % 2 ? v + 2 : v), W, H, 0, H], p.top); G.oval(cx - g.slip * 40, y0 + 25, W * .3, 13 + pulse * 3, p.topHi, 40); G.rect(0, y0 + 27, W, H, K.ink); G.rect(0, y0 + 28, W, 2, p.line); G.rect(0, y0 + 30, W, H, p.body); if (Art.skin.car.coat) Art.coat(buf, W, H, view, yb, pst, u, behind);
  // targets
  if (!PHONE) for (const d of [-1, 1]) { const x = cx + d * TX, y = y0 + 2, r = Z0 && F / Z0 * .5, t = g.tgt[d]; G.arc(x, y, r + 4 + t * 5, r + 4 + t * 5, 4, 0, 6.2832, K.ink, 32); G.arc(x, y, r + 3 + t * 5, r + 3 + t * 5, 2 + t * 2, 0, 6.2832, t > .3 ? K.white : pulse > .4 ? K.goldHi : hv ? K.white : st === 'earth' ? K.cream : K.gold, 32); }
  if (!PHONE) for (let i = g.first; i < g.notes.length; i++) { const o = g.notes[i], du = o.u - g.u; if (du > 1) break; if (o.state || du < 0) continue; const r = F / Z0 * .5 + 4 + du * 26, c = du < .25 ? K.white : K.goldHi; G.arc(cx + o.dir * TX, y0 + 2, r + 1, r + 1, 3, 0, 6.2832, K.ink, 36); G.arc(cx + o.dir * TX, y0 + 2, r, r, 1.5, 0, 6.2832, c, 36); }
  G.save(); G.move(cx, hy); cam && notesNear(st); G.restore();
  // passengers
  const from = PHONE ? 46 : TX + 32, room = Math.floor((PHONE ? (tall ? cx - 8 : TX - PR - 12) - from : cx - TX - 34) / 20) + 1, n = Math.min(Math.floor(g.combo / 6), Math.max(2, room * 2)); for (let i = 0; i < Math.max(n, onShow('pals') ? Math.min(6, room * 2) : 0); i++) { const d = i % 2 ? 1 : -1, x = cx + d * (from + (i >> 1) * 20) + Art.palX(i, u); if (Math.abs(x - cx) < cx - 5) Art.buddy(x, y0 + 21, Math.abs(Math.sin((u + (i % 3) * .08) * 3.1416)) * 7, ruin() ? 'fallen' : st === 'space' ? jump().from : st, i, u); const up = Art.hatUp(); if (snowing && !RM && st === 'earth') { if (Math.abs(x - cx) < cx - 5) santa(x, y0 + 21 - up - Math.abs(Math.sin((u + (i % 3) * .08) * 3.1416)) * 7); } else if (!RM && inTown() && Math.abs(x - cx) < cx - 5) { const y = y0 + 21 - up - Math.abs(Math.sin((u + (i % 3) * .08) * 3.1416)) * 7; G.rect(x - 8, y - 20, 15, 4, K.ink); G.rect(x - 5, y - 26, 9, 7, K.ink); G.rect(x - 7, y - 19, 13, 2, WT.hat); G.rect(x - 4, y - 25, 7, 6, WT.hat); G.rect(x - 4, y - 21, 7, 1, K.pink); } }
  // dancer
  if (!(page && page.make)) star(cx, y0, st, hv);
  if ((g.hot && st === 'hell' || Art.skin.nun.wide || Art.skin.hair.wide || wideDance()) && !PHONE) { // her hair whips wide on the secret road and in some dances, and some stars have wings: arrows pass in front of her for their last beat
    G.save(); G.move(tilt[0], tilt[1]); G.rot(tilt[2]);
    for (let i = Math.min(g.notes.length, g.first + 9) - 1; i >= g.first; i--) { const o = g.notes[i], du = o.u - g.u; if (!o.state && du >= .3 && du < 1) { const p = lane(o.u, o.dir); coin(p[0], p[1], p[2] * .5, o.dir, st); } }
    G.restore();
  }
  for (const s of g.parts) if (!s.k) G.rect(s.x, s.y, s.r + 1, s.r + 1, s.t > .25 ? K.goldHi : K.amber);
  if (PHONE && !tall) dashWide(p, st, pulse); else dash(p, st, pulse); if (PHONE) { pads(pulse); hud(pulse); }
}
const wideDance = () => { const d = Art.skin.dance; return d.wide || d.id === 'mix' && Art.skins.dance.some(p => p.wide && Art.idolPacks.includes(p.id)); };
// the last stretch of each coin sits on top of the dashboard edge, and loses the road's tilt as it lands in its ring
function notesNear(st) { if (PHONE) return; for (const o of g.notes.slice(Math.max(0, g.first - 1), g.first + 3)) { if (!o.state && Math.abs(o.u - g.u) < .3) { const p = lane(o.u, o.dir), k = clamp((o.u - g.u) / .3); G.save(); G.move((tilt[0] - cx) * k, (tilt[1] - hy) * k); G.rot(tilt[2] * k); coin(p[0], p[1] + Math.max(0, g.u - o.u) * 60, p[2] * .5, o.dir, st); G.restore(); } if (o === g.active) { const p = lane(g.u, o.dir); coin(p[0], p[1], p[2] * .5, o.dir, st); } } if (g.active && !g.notes.slice(Math.max(0, g.first - 1), g.first + 3).includes(g.active)) { const p = lane(g.u, g.active.dir); coin(p[0], p[1], p[2] * .5, g.active.dir, st); } }
function dash(p, st, pulse) {
  const y = yb + 34, u = g.u, lcd = (x, w, h, yy) => { G.panel(x, yy, w, h, 3, K.ink); G.panel(x + 1, yy + 1, w - 2, h - 2, 3, K.lcd); };
  const vent = (x, yy, w) => { G.panel(x, yy, w, 13, 3, K.ink); for (let i = 0; i < 3; i++) G.rect(x + 3, yy + 3 + i * 3, w - 6, 1, p.line); };
  for (let i = 0, x = cx + 72; x + 44 <= W - 2; x += 50, i++) { vent(x, y + 2, 42); vent(2 * cx - x - 42, y + 2, 42); }
  G.panel(cx - 67, y - 3, 134, 74, 14, K.ink); G.panel(cx - 65, y - 1, 130, 72, 13, p.line); G.panel(cx - 63, y + 1, 126, 72, 12, K.ink);
  Art.gauge(cx - 43, y + 30, 17, .3 + Math.abs(g.slip) * .5 + pulse * .2, p); Art.gauge(cx + 43, y + 30, 17, g.grace / 100, p); G.text('DRIFT', cx - 43, y + 5, p.label || p.line, 1, .5); G.text('GRACE', cx + 43, y + 5, g.grace >= NEED ? K.goldHi : p.label || p.line, 1, .5);
  G.panel(cx - 22, y + 7, 44, 39, 4, K.lcd); if (g.kph > 1e6) { G.arc(cx - 7, y + 19, 7, 6, 2.5, 0, 6.2832, K.amber); G.arc(cx + 7, y + 19, 7, 6, 2.5, 0, 6.2832, K.amber); } else G.text(g.kph, cx, y + 12, K.amber, 2, .5); G.text('KM/H', cx, y + 33, K.dim, 1, .5);
  // radio and clock
  if (!PHONE) { const wide = W > 330, pw = wide ? 86 : 48, lx = cx - 71 - pw, rx = cx + 71, chars = Math.floor((pw - 6) / 6); lcd(lx, pw, 25, y + 19); const nm = g.song.name + '  *  ', o = Math.floor(Math.max(0, u) * .75) % nm.length; G.text(g.song.name.length <= chars ? g.song.name : (nm + nm + nm).slice(o, o + chars), lx + 4, y + 23, K.amber);
  for (let i = 0; i < (pw - 8) / 3; i++) { const h = 1 + Math.round(pulse * 7 * hash(i + Math.floor(u) * 13) + 1.5 * hash(i + Math.floor(u * 8))); G.rect(lx + 4 + i * 3, y + 41 - h, 2, h, K.amber); }
  lcd(rx, pw, 25, y + 19); const left = clamp((g.song.beats - u) * g.spb, 0, 5999), mm = left / 60 | 0, ss = String(left % 60 | 0).padStart(2, '0'); G.text(mm + (pulse > .3 ? ':' : ' ') + ss, rx + pw / 2, y + 28, K.amber, 1, .5); }
  Art.wheel(cx, H + 48, 96, g.wheel, driver(), u, pulse)(); for (const s of g.parts) if (s.k === 2) G.rect(s.x, s.y, s.r + 1, s.r + 1, s.t > .3 ? K.white : K.goldHi);
  if (!g.demo && !PHONE) { goal(8, 15); gamble(8, g.bells || duo ? 16 : 28); G.text(String(g.score).padStart(6, '0'), 8, 4, K.gold, 1, 0, K.ink); G.text('x' + mult(), W - 8, 4, g.hot ? K.goldHi : K.gold, g.hot ? 2 : 1, 1, K.ink); if (g.hot) { const w = 40, q = clamp(1 - (u - g.hot.u) / g.hot.n); G.text(hotName(), W - 8, 22, pulse > .4 ? K.goldHi : K.amber, 1, 1, K.ink); G.rect(W - 8 - w, 32, w, 3, K.ink); G.rect(W - 8 - w * q, 32, Math.ceil(w * q), 3, K.amber); } }
}
const star = (x, y0, st, hv) => { herAt = [x, y0]; Art.coinBase(x, y0 + 7, peek() >= 0 ? ['HELL', 'HEAVEN', 'SECRET', 'EARTH'][peek()] : g.combo > 1 ? 'x' + g.combo : 'EXIT'); dancer(x, y0 + 8, st, hv); };
function dancer(x, y, st, hv) {
  const k = Art.idolJoints, pk = peek(); if (pk >= 0) { hv = pk === 1; st = ['hell', 'heaven', 'hell', 'earth'][pk]; }
  if (hv && pk < 0 && ruin() && !RM) { const a = x + k.nx * .3, b = y - 115; for (const [s, e, dx, dy] of [[.4, 2, 0, 0], [2.3, 3.6, -4, 3 + Math.sin(g.u * .8) * 1.5], [3.9, 5.9, 2, -2]]) for (const [r, w, c] of [[34, 8, K.goldDk], [33, 6, C('#7a3a14')], [32.2, 4.4, C('#b8621c')], [31.4, 2.6, RU.bar], [30.8, 1, K.gold]]) G.arc(a + dx, b + dy, r, r, w, s, e, c, 30); } // her halo has snapped too
  else if (hv && RM && pk < 0) RM.halo(x + k.nx * .3, y - 115); else if (hv) { const a = x + k.nx * .3, b = y - 115; for (const [r, w, c] of [[34, 9, K.goldDk], [33, 7, K.goldLo], [32.4, 5.6, K.amber], [31.6, 4, K.gold], [30.8, 2, K.goldHi], [30.2, .9, K.white]]) G.arc(a, b, r, r, w, 0, 6.2832, c, 64); }
  { const f = Art.idolFeet(); G.oval(x + (f[0] + f[1]) / 2, y + .6, Math.abs(f[0] - f[1]) / 2 + 11, 3.6, K.amber, 24); } for (const f of Art.idolFeet()) { G.oval(x + f, y, 8, 2.4, K.goldLo, 18); G.oval(x + f, y, 6, 1.5, K.goldDk, 18); }
  const veiled = dark(); Art.idol(buf, W, H, x, y, { shade: st === 'space' || veiled ? HV.shade : 0, show: veiled ? .06 : st === 'space' ? .14 + .5 * (1 - ease((g.u - exitU()) / 6)) : 0, rim: K.goldLo, ash: pk < 0 && ruin() ? ease((g.u - g.hot.from) / 2) : 0, heat: pk < 0 ? g.heat : +(pk === 2), sun: clamp((g.sunX || 0) / (W * .2), -1, 1), coin: 1 });
}
// ---------- the phone look: a big button on each side, every beat in the colour of the side you tap, and that edge lights up as the beat arrives
const titleX = () => PHONE && !tall && !duo ? Math.round((cx - 40) / 2) + 12 : cx; // held sideways: words go left of her, buttons right of her
let PAUSE = [0, 0, 0, 0];
function laneNear(un, dir) { // lane(), but the road's tilt fades out on the way to the button
  const p = lane(un, dir), k = clamp((un - g.u) / LAST), a = tilt[2] * k, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s + (tilt[0] - cx) * k, p[0] * s + p[1] * c + (tilt[1] - hy) * k, p[2]];
}
function notesPhone(near) { // far coins belong to the road; for their last beat they pass in front of everything
  const u = g.u, L = [], at = near ? laneNear : lane; for (let i = Math.max(0, g.first - 3); i < g.notes.length; i++) { const o = g.notes[i]; if (o.u > u + 6) break; L.push(o); } if (g.active && !L.includes(g.active)) L.unshift(g.active);
  for (const o of L.reverse()) {
    const end = o.u + o.hold, du = o.u - u, now = o === g.active;
    if (o.hold && o.state !== 2 && !o.drop && !o.done && end > u) {
      const a = Math.max(o.u, near ? u : u + LAST), b = Math.min(end, near ? u + LAST : u + 6), n = Math.ceil((b - a) * 8), w = .3;
      if (b > a) { let p = at(b, o.dir); for (let i = n - 1; i >= 0; i--) { const q = at(a + (b - a) * i / n, o.dir); G.poly([p[0] - p[2] * w, p[1], p[0] + p[2] * w, p[1], q[0] + q[2] * w, q[1], q[0] - q[2] * w, q[1]], now ? K.white : SIDE[o.dir]); p = q; } if (end <= b) { const z = at(end, o.dir); G.oval(z[0], z[1], z[2] * .34, z[2] * .3, K.white, 12); } }
    }
    if (now ? near : !o.state && du > -.3 && (du < LAST) === near) { const p = at(Math.max(o.u, u), o.dir); coin(p[0], p[1] + (now ? 0 : Math.max(0, -du) * 60), p[2] * .5, o.dir, stage(u)); }
  }
}
function pads(pulse) {
  if (mode === 'done' || shop || page || card) return; const start = mode === 'play' && g.u < 3 && !g.drop, gone = g.bells && !duo ? ease((sceneT() - .5) / .9) : 0; if (gone >= 1) return; // nothing left to tap: they slide out of the last scene
  if (mode !== 'menu') for (const d of [-1, 1]) {
    let du = 9; for (let i = g.first; i < g.notes.length; i++) { const o = g.notes[i]; if (o.u - g.u > LAST) break; if (o.dir === d && !o.state && o.u > g.u - .2) { du = Math.max(0, o.u - g.u); break; } }
    const now = g.active && g.active.dir === d, tap = g.tgt[d], a = Math.max(now ? .75 + .25 * pulse : du < LAST ? (1 - du / LAST) ** 2 : 0, tap, start && (Math.floor(g.u) & 1 ? 1 : -1) === d ? pulse * .8 : 0), x = cx + d * (TX + gone * 90), r = PR + tap * 3, full = now || du < .22 || tap > .3, s = r * .5 * d;
    const n = Math.round((tall ? 30 : 56) * a); for (let y = 18; y < H; y++) for (let i = 0, o = y * W + (d < 0 ? 0 : W - 1); i < n; i++, o -= d) if ((((i * 7 + y * 13) ^ (i * 3)) & 15) / 16 < (1 - i / n) * (.35 + a)) buf[o] = SIDE[d];
    G.oval(x, TY, r + 3, r + 3, K.ink, 40); G.oval(x, TY, r + 1, r + 1, full ? K.white : SIDE[d], 40); G.oval(x, TY, r - 2.5, r - 2.5, full ? SIDE[d] : SIDELO[d], 40);
    G.poly([x + s, TY, x - s * .3, TY - r * .5, x - s * .3, TY - r * .18, x - s * .9, TY - r * .18, x - s * .9, TY + r * .18, x - s * .3, TY + r * .18, x - s * .3, TY + r * .5], full ? K.white : SIDE[d]);
    if (now) { const q = clamp((g.u - g.active.u) / g.active.hold); G.arc(x, TY, r + 7, r + 7, 6, 0, 6.2832, K.ink, 40); G.arc(x, TY, r + 7, r + 7, 4, -1.571, -1.571 + 6.2832 * q, K.white, 40); G.text('HOLD', x, TY + r + 14, K.white, 1, .5, K.ink); }
    else if (du < LAST && du > 0) { const q = r + 2 + du * 34; G.arc(x, TY, q + .5, q + .5, 5, 0, 6.2832, K.ink, 40); G.arc(x, TY, q, q, 2.6, 0, 6.2832, du < .25 ? K.white : SIDEHI[d], 40); }
    if (start) G.text('TAP HERE', clamp(x, 30, W - 30), TY - r - 24, K.white, 1, .5, K.ink);
  }
  G.save(); G.move(cx, hy); notesPhone(true); G.restore();
}
function hud(pulse) { // score, grace and a pause button, big enough for a phone
  if (g.demo || mode === 'done') return; const ix = tall || duo ? 8 : 26, y = 22, on = g.grace >= NEED; goal(ix, y + 33); gamble(ix, y + (g.bells || duo ? 33 : 46));
  { const small = tall && g.score >= 1e7; G.text(String(g.score).padStart(6, '0'), ix, y + small * 5, K.goldHi, small ? 1 : 2, 0, K.ink); } G.text('GRACE', ix, y + 20, on ? K.goldHi : K.cream, 1, 0, K.ink); G.rect(ix + 33, y + 20, 52, 8, K.ink); G.rect(ix + 34, y + 21, Math.round(g.grace / 2), 6, on ? K.goldHi : K.amber); G.rect(ix + 34 + NEED / 2, y + 19, 1, 10, K.white);
  G.text('x' + mult(), W - ix - 34, y, g.hot ? K.goldHi : K.gold, 2, 1, K.ink); if (g.hot) { const w = 40, q = clamp(1 - (g.u - g.hot.u) / g.hot.n); G.text(hotName(), W - ix, y + 22, pulse > .4 ? K.goldHi : K.amber, 1, 1, K.ink); G.rect(W - ix - w, y + 32, w, 3, K.ink); G.rect(W - ix - w * q, y + 32, Math.ceil(w * q), 3, K.amber); }
  if (mode !== 'pause') { const x = W - ix - 26; PAUSE = [x - 8, 0, 60, 50]; G.panel(x, y - 4, 26, 22, 5, K.ink); G.panel(x + 1, y - 3, 24, 20, 4, K.lcd); for (const i of [8, 14]) G.rect(x + i, y + 1, 4, 12, K.cream); }
}
function dashWide(p, st, pulse) { // held sideways: a slim dashboard between the two buttons
  const y = yb + 33, u = g.u, R = TX - PR - 10, lcd = (x, w, h, yy) => { G.panel(x, yy, w, h, 3, K.ink); G.panel(x + 1, yy + 1, w - 2, h - 2, 3, K.lcd); };
  for (const d of [-1, 1]) for (let x = 46; x + 42 <= R; x += 48) { const l = d > 0 ? cx + x : cx - x - 42; G.panel(l, y + 1, 42, 11, 3, K.ink); for (const i of [4, 7]) G.rect(l + 3, y + i, 36, 1, p.line); }
  lcd(cx - 36, 72, 14, y); if (g.kph > 1e6) for (const d of [-5, 5]) G.arc(cx + d, y + 7, 5, 4, 2, 0, 6.2832, K.amber); else G.text(g.kph + ' KM/H', cx, y + 3, K.amber, 1, .5);
  const pw = Math.min(100, R - 78), chars = Math.floor((pw - 6) / 6); if (pw > 44) {
    const x = cx - 78 - pw, yy = y + 16, nm = g.song.name + '  *  ', o = Math.floor(Math.max(0, u) * .75) % nm.length; lcd(x, pw, 21, yy); G.text(g.song.name.length <= chars ? g.song.name : (nm + nm + nm).slice(o, o + chars), x + 4, yy + 3, K.amber);
    for (let i = 0; i < (pw - 8) / 3; i++) { const h = 1 + Math.round(pulse * 5 * hash(i + Math.floor(u) * 13) + 1.5 * hash(i + Math.floor(u * 8))); G.rect(x + 4 + i * 3, yy + 18 - h, 2, h, K.amber); }
    lcd(cx + 78, pw, 21, yy); const left = clamp((g.song.beats - u) * g.spb, 0, 5999); G.text((left / 60 | 0) + (pulse > .3 ? ':' : ' ') + String(left % 60 | 0).padStart(2, '0'), cx + 78 + pw / 2, yy + 7, K.amber, 1, .5);
  }
  Art.wheel(cx, H + 58, 96, g.wheel, driver(), u, pulse)(); for (const s of g.parts) if (s.k === 2) G.rect(s.x, s.y, s.r + 1, s.r + 1, s.t > .3 ? K.white : K.goldHi);
}
// ---------- challenges: things to do, each with a secret prize (the skin whose secret is that challenge's id)
const live = () => mode === 'play' && !g.demo && !g.auto, longOne = () => g.lv > 0 && g.song.beats * g.spb >= 60, chime = () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, .14, .09, 'triangle', f, i * .07));
function feats(o, more = {}) { // o: the best you did just now, more: things to add up. The save is read again first, just like in the shop
  openBank(); const open = FEATS.filter(f => !done(f.id)); for (const [k, v] of Object.entries(o)) bank.feat[k] = Math.max(bank.feat[k] || 0, Math.floor(v)); for (const [k, v] of Object.entries(more)) bank.feat[k] = (bank.feat[k] || 0) + v;
  const now = open.filter(f => done(f.id)); for (const f of now) bank.news.push(f.id); saveBank(); if (now.length && mode === 'play' && !g.bells) { toast = 4; chime(); }
}
const drifted = () => { const n = g.long || 0, p = g.fine || 0; g.long = g.fine = 0; return { ...(n && { drifts: n }), ...(p && { spoton: p }) }; }; // the long drifts and the perfects since the last time we counted
function songOver(songs = 1, pay = 0) { // a song has come to its end; pay: the points that go to the bank now. In a race both drivers come through here, but it is one song
  const n = g.notes.length || 1, acc = (g.cnt[0] + g.cnt[1] * .7 + g.cnt[2] * .4) / n, o = { combo: g.max, perfect: g.cnt[0], row: g.purest || 0, million: g.score, ['l' + land]: 1, ['m' + g.lv]: 1, ['g:' + Art.skin.nun.id]: 1 }, k = /^b(\d)$/.exec(g.song.id); if (k && !g.song.custom) o['s' + k[1]] = 1; if (g.song.made) o.maker = 1; if (longOne()) { o.grade = acc * 100 + 1e-9; if (!g.cnt[3]) { o.clean = 1; if (g.lv > 1) o.ace = 1; } } if (g.trip > 1) o.double = 1; if (g.trip > 2) o.twice = 1; if (thru()) o[['throne', 'king', 'robot', 'pc'][land]] = 1; if (g.end === 'god') o.god = 1; if (g.end === 'shut') o.shut = 1; feats(o, { ...(songs && { songs }), ...(pay && { total: pay }), ...drifted() });
}
function arrive() { if (!live() || RM) return; const o = {}; if (g.lv > 1 && longOne()) o.hard = 1; if (g.song.custom) o.own = 1; if (o.hard || o.own) feats(o); } // wheels down in heaven
// the challenges, fourteen to a page. The prizes hang there as shadows until they are yours
const veil = (k, s) => put(k, !s.secret || owned(k, s) || FACED.includes(k) ? s : Art.mystery[k]), dark = () => !!(shop || page) && FACED.some(k => Art.skin[k].secret && !owned(k, Art.skin[k])), short = n => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M' : n >= 1e4 ? Math.floor(n / 1e3) + 'K' : '' + n;
const far = f => f.need === 1 ? 'NOT YET' : short(reach(f)) + (f.unit || '') + ' OF ' + short(f.need) + (f.unit || ''), wrapped = (s, n) => { const o = ['']; for (const w of s.split(' ')) { const l = o[o.length - 1]; if (l && l.length + w.length + 1 > n) o.push(w); else o[o.length - 1] = l ? l + ' ' + w : w; } return o; };
function openFeats() { openBank(); page = { row: 0, t: 0, k: '', leaf: 0 }; see(0); }
function shutFeats() { page = null; openBank(); dressUp(); row = MENU.indexOf('feats'); }
const turn = i => { const n = Math.ceil(FEATS.length / LEAF); i = (i + n) % n; if (i === page.leaf) return; if (page.row < FEATS.length) see(i * LEAF + page.row % LEAF); page.leaf = i; tone(620, .05, .05); }; // to the other page
function see(i) { dressUp(); page.row = i; page.t = 0; page.k = ''; if (i < FEATS.length) page.leaf = i / LEAF | 0; if (i < FEATS.length) for (const [k, s] of prizes(FEATS[i].id)) { page.k = k; veil(k, s); } }
function featsNav(c) { const n = FEATS.length, r = page.row; if (c === 'back' || c === 'ok' && r === n) return shutFeats(); if (c === 'ok') return; if (r === n && (c === 'left' || c === 'right')) return turn(page.leaf + (c === 'left' ? -1 : 1)); const s = page.cols > 1 ? LEAF / 2 : LEAF; see(c === 'up' ? r === n ? Math.min(n, (page.leaf + 1) * LEAF) - 1 : (r + n) % (n + 1) : c === 'down' ? (r + 1) % (n + 1) : (r + (c === 'left' ? n - s : s)) % n); tone(520, .04, .05); }
const cell = (q, k, a, b, z) => { // one swatch; a secret stays dark until you have it
  G.rect(a - 1, b - 1, z + 2, z + 2, K.ink); if (q.secret && !owned(k, q)) { G.rect(a, b, z, z, HV.blueOff); G.text('?', a + (z >> 1) - 2, b + (z >> 1) - 3, K.cream); return; }
  const [c, d] = q.col || (q.col = q.dot.map(C)); G.rect(a, b, z, z, c); for (let j = 0; j < z; j++) G.rect(a + z - 1 - j, b + j, j + 1, 1, d);
}, frameBox = (x, y, w, h, r = 7) => { G.panel(x - 2, y - 2, w + 4, h + 4, r, K.ink); G.panel(x - 1, y - 1, w + 2, h + 2, r - 1, K.goldLo); G.panel(x + 1, y + 1, w - 2, h - 2, r - 2, K.lcd); };
// the girls and their hair get real little portraits (Art.idolFace) instead of squares: as many rows as fit, the rest scrolls with the arrows beside them, the mouse wheel or by walking through
const faceSize = k => k === 'hair' ? [Art.hairW, Art.hairH] : [Art.faceW, Art.faceH], faceGrid = (k, w, room) => { const n = Art.skins[k].length, [pw, ph] = faceSize(k).map(v => v + 2); let per = Math.max(3, Math.floor((w - 8) / pw)), all = Math.ceil(n / per); const vis = clamp(Math.floor(room / ph), 1, all); if (vis < all) { per = Math.max(3, Math.floor((w - 22) / pw)); all = Math.ceil(n / per); } return { per, all, vis, pw, ph, h: vis * ph }; };
const scrollFaces = d => { if (shop && shop.per && FACED.includes(KINDS[shop.cat])) shop.from = (shop.from || 0) + d; };
const DARK = ['#241a48', '#1c1438'].map(C), VEILED = ['#17102c', '#2b2156', '#41347c', '#5a4a9c'].map(C), dimly = v => { const n = .3 * (v & 255) + .59 * (v >> 8 & 255) + .11 * (v >> 16 & 255); return VEILED[n < 60 ? 0 : n < 125 ? 1 : n < 200 ? 2 : 3]; };
const faceOf = (k, s, make) => k === 'nun' ? Art.idolFace(s, make) : Art.idolFace(Art.skin.nun, make, s); // hair is shown on the girl who is dancing
function portrait(k, s, a, b, make) {
  const [w, h] = faceSize(k), lock = s.secret && !owned(k, s), p = faceOf(k, s, make), [c, d] = s.back || (s.back = (k === 'hair' ? ['#5c94a4', '#3c6c80'] : s.dot).map(q => C(Art.mixHex(q, '#140b1a', .3)))); G.rect(a - 1, b - 1, w + 2, h + 2, K.ink);
  { const [u, v] = lock ? DARK : [c, d]; G.rect(a, b, w, h, u); for (let j = 0; j < h; j++) { const n = Math.round(w * j / h); G.rect(a + w - n, b + j, n, 1, v); } }
  if (p) for (let j = 0, i = 0; j < h; j++) for (let q = 0, o = (b + j) * W + a; q < w; q++, i++, o++) if (p[i] && a + q >= 0 && a + q < W && b + j >= 0 && b + j < H) buf[o] = lock ? dimly(p[i]) : p[i];
  if (lock) G.text('?', a + w - 7, b + h - 10, K.goldHi, 1, 0, K.ink); else if (owned(k, s)) { G.rect(a, b + h - 3, w, 1, K.ink); G.rect(a, b + h - 2, w, 2, K.gold); }
}
function drawFaces(q, x, y, w, frame) {
  const k = KINDS[shop.cat], L = Art.skins[k], sel = shop.sel[shop.cat], row = sel / q.per | 0, more = q.all > q.vis, left = x + Math.round((w - (more ? 13 : 0) - q.per * q.pw) / 2) + 1; let make = true; if (shop.seen !== sel || shop.per !== q.per) { shop.seen = sel; shop.per = q.per; shop.from = clamp(shop.from || 0, row - q.vis + 1, row); } shop.from = clamp(shop.from || 0, 0, q.all - q.vis);
  const at = i => { const r = i / q.per | 0; return [left + Math.round((i % q.per + (q.per - Math.min(q.per, L.length - r * q.per)) / 2) * q.pw), y + (r - shop.from) * q.ph + 1]; }, seen = i => { const r = (i / q.per | 0) - shop.from; return r >= 0 && r < q.vis; };
  const show = i => { const s = L[i], had = faceOf(k, s, false); portrait(k, s, ...at(i), !had && make); if (!had) make = false; }; // at most one new portrait per picture, so the page never stutters
  if (seen(sel)) show(sel); L.forEach((s, i) => { if (!seen(i)) return; if (i !== sel) show(i); const [a, b] = at(i); hits.push([a - 1, b - 1, q.pw, q.ph, () => { shop.row = 1; tryOn(i); }]); });
  if (seen(sel)) { const [a, b] = at(sel); G.rect(a - 3, b - 3, q.pw + 4, q.ph + 4, K.ink); G.rect(a - 2, b - 2, q.pw + 2, q.ph + 2, frame); portrait(k, L[sel], a, b, false); }
  if (more) { const X = x + w - 13, up = shop.from > 0, dn = shop.from < q.all - q.vis, m = q.h - 28, th = Math.max(6, Math.round(m * q.vis / q.all)); G.rect(X + 3, y + 14, 2, m, K.dim); G.rect(X + 2, y + 14 + Math.round((m - th) * shop.from / (q.all - q.vis)), 4, th, K.goldLo); G.poly([X, y + 9, X + 8, y + 9, X + 4, y + 3], up ? K.goldHi : K.dim); G.poly([X, y + q.h - 9, X + 8, y + q.h - 9, X + 4, y + q.h - 3], dn ? K.goldHi : K.dim); hits.push([X - 4, y, 17, q.h / 2, () => scrollFaces(-1)], [X - 4, y + q.h / 2, 17, q.h / 2, () => scrollFaces(1)]); }
}
const meter = (f, x, y, w, h) => { G.panel(x, y, w, h, 3, K.dim); G.panel(x + 1, y + 1, w - 2, h - 2, 2, K.ink); const v = Math.round((w - 2) * clamp(reach(f) / f.need)); if (v > 0) G.panel(x + 1, y + 1, Math.max(3, v), h - 2, 2, K.goldLo); G.text(far(f), x + w / 2, y + (h >> 1) - 4, K.cream, 1, .5); };
function drawFeats() {
  const n = FEATS.length, two = cx - 62 >= 200, w = two ? Math.min(cx - 66, 212) : Math.min(W - 10, 260), per = two ? LEAF / 2 : LEAF, p0 = page.leaf * LEAF, leaves = Math.ceil(n / LEAF), top = PHONE ? 24 : 20, foot = two ? 27 : 15, rh = two ? Math.max(23, Math.min(30, ((PHONE ? H - 4 : yb) - top - 18 - foot) / per | 0)) : Math.max(Math.min(17, (H - (PHONE ? 40 : 30) - top - 18 - foot) / per | 0), Math.min(20, (yb - 148 - top - 18 - foot) / per | 0)), h = 18 + per * rh + foot; hits = [];
  const y0 = two ? Math.round(clamp(((PHONE ? H : yb) - h) / 2, top, 60)) : top, x0 = two ? Math.max(4, Math.round((cx - 60 - w) / 2)) : Math.round(cx - w / 2), at = i => two && i >= per ? [W - x0 - w, y0 + 18 + (i - per) * rh] : [x0, y0 + 18 + i * rh], sel = FEATS[page.row], got = FEATS.filter(f => done(f.id)).length; page.cols = two ? 2 : 1;
  frameBox(x0, y0, w, h); G.text('CHALLENGES', x0 + 8, y0 + 7, K.goldHi); G.text(got + ' OF ' + n, x0 + w - 8, y0 + 7, K.gold, 1, 1); if (two) { frameBox(W - x0 - w, y0, w, h); G.text('EACH ONE HIDES A PRIZE', W - x0 - w / 2, y0 + 7, K.gold, 1, .5); }
  FEATS.slice(p0, p0 + LEAF).forEach((f, j) => { const i = p0 + j, [x, y] = at(j), ok = done(f.id), [k, s] = prize(f.id), on = i === page.row, gap = rh > 22 ? 11 : 9, ty = y + (rh - gap - 7 >> 1), bx = x + 23; if (on) { G.panel(x + 3, y, w - 6, rh - 1, 4, K.amber); G.panel(x + 4, y + 1, w - 8, rh - 3, 3, K.dim); }
    cell(s, k, x + 7, y + (rh >> 1) - 6, 11); if (!two) { // one line each on a narrow screen: the row itself fills up
      const v = reach(f) / f.need, m = y + (rh >> 1) - 4, t = ok ? 'YOURS' : f.need > 1 ? short(reach(f)) + '/' + short(f.need) + (f.unit || '') : ''; if (!ok && v > 0) G.rect(bx - 2, m - 3, Math.round((w - 26) * v), 13, on ? K.goldLo : K.dim); G.text(f.text, bx, m, ok ? K.goldHi : K.cream); if (G.width(f.text) + G.width(t) + 32 < w) G.text(t, x + w - 6, m, ok ? HV.green : K.gold, 1, 1); } else G.text(f.text, bx, ty, ok ? K.goldHi : K.cream);
    if (ok && two) G.text('YOURS: ' + gift(f.id), bx, ty + gap, HV.green); else if (two) { const t = far(f), bw = w - 32 - G.width(t); G.rect(bx, ty + gap + 1, bw, 5, K.ink); G.rect(bx + 1, ty + gap + 2, Math.round((bw - 2) * clamp(reach(f) / f.need)), 3, K.amber); G.text(t, x + w - 6, ty + gap, K.gold, 1, 1); }
    hits.push([x, y, w, rh, () => { if (page.row !== i) { see(i); tone(520, .04, .05); } }, i]); });
  if (sel) G.text(done(sel.id) ? two ? 'PUT IT ON IN THE SHOP' : 'YOURS: ' + gift(sel.id) : sel.tip, x0 + w / 2, y0 + h - (two ? 17 : 12), K.pink, 1, .5);
  const on = page.row === n, bw = 64, pw = 118, all = pw + 8 + bw, bh = PHONE ? 26 : 16, px = Math.round((two ? W - x0 - w / 2 : cx) - all / 2), bx = px + pw + 8, by = two ? y0 + h - bh - (PHONE ? 1 : 5) : H - bh - 10; if (!two) G.panel(px - 2, by - 2, all + 4, bh + 4, 6, K.ink);
  G.panel(px, by, pw, bh, 5, K.dim); G.text('PAGE ' + (page.leaf + 1) + ' OF ' + leaves, px + pw / 2, by + (bh >> 1) - 4, K.goldHi, 1, .5); for (const d of [-1, 1]) { const X = px + pw / 2 + d * (pw / 2 - 9), Y = by + bh / 2, s = PHONE ? 5 : 4; G.poly([X - d * 2, Y - s, X + d * 4, Y, X - d * 2, Y + s], K.amber); hits.push([d < 0 ? px - 6 : px + pw / 2, by - 4, pw / 2 + 6, bh + 8, () => turn(page.leaf + d)]); }
  if (on) G.panel(bx - 1, by - 1, bw + 2, bh + 2, 5, K.white); G.panel(bx, by, bw, bh, 5, on ? K.amber : K.dim); G.text('BACK', bx + bw / 2, by + (bh >> 1) - 4, on ? K.lcd : K.amber, 1, .5); hits.push([bx - 6, by - 4, bw + 12, bh + 8, shutFeats, n]);
}
// ---------- the playlist: every song in the order you like, two panels beside her, or a list above and buttons under her
function openList() { page = { list: 1, t: 0, k: '', row: pick, top: 0, see: 1, btn: -1, sure: 0, wait: 0, per: 5, rh: 17 }; }
function shutList() { page = null; row = MENU.indexOf('list'); saveList(); }
function shift(d) { const i = page.row, j = i + d; if (busy || j < 0 || j >= songs.length) return; const cur = songs[pick]; [songs[i], songs[j]] = [songs[j], songs[i]]; pick = songs.indexOf(cur); page.row = j; page.see = 1; page.sure = 0; saveList(); tone(d < 0 ? 620 : 460, .05, .05); }
function removeSong() { const i = page.row, s = songs[i]; if (busy) return; if (!s.custom) return say("THE GAME'S OWN SONGS STAY"); if (page.sure !== s.id) { page.sure = s.id; page.wait = 4; return; } const cur = songs[pick]; songs.splice(i, 1); if (s.made) { const m = { ...stored().made }; delete m[s.id]; persist(null, m); } disk.drop(s.id).catch(() => {}); page.sure = 0; page.row = Math.min(i, songs.length - 1); page.see = 1; pick = s === cur ? page.row : songs.indexOf(cur); saveList(s.id); say('REMOVED FROM THE GAME'); if (s === cur) menuRun(); }
function hearSong(i, key) { page.row = i; page.btn = -1; page.sure = 0; if (busy) return; if (pick !== i) { pick = i; saveList(); menuRun(); tone(520, .04, .05); } else if (key) { page = null; drive(); } }
const LISTBTN = [['DRIVE', () => { const i = page.row; if (busy) return; pick = i; saveList(); page = null; drive(); }], ['ADD SONGS', () => { if (!busy) file.click(); }], ['MAKE A SONG', () => openMaker()], ['CHANGE IT', () => { const s = songs[page.row]; s.made ? openMaker(s) : say('ONLY SONGS YOU MADE HERE'); }], ['MOVE UP', () => shift(-1)], ['MOVE DOWN', () => shift(1)], ['REMOVE', () => removeSong()], ['BACK', () => shutList()]];
function listNav(c) { const p = page, n = songs.length, b = p.btn; if (c === 'back') return shutList(); if (c === 'ok') return b < 0 ? hearSong(p.row, 1) : LISTBTN[b][1]();
  if (b < 0) { if (c === 'up' || c === 'down') { p.row = (p.row + (c === 'up' ? n - 1 : 1)) % n; p.see = 1; p.sure = 0; } else p.btn = c === 'left' ? 1 : 0; } else p.btn = c === 'up' ? (b > 1 ? b - 2 : b) : c === 'down' ? (b < LISTBTN.length - 2 ? b + 2 : b) : c === 'left' ? (b & 1 ? b - 1 : -1) : b & 1 ? -1 : b + 1; tone(520, .04, .05); }
const clock = s => { const t = Math.round(s.sec || s.beats * 60 / s.bpm); return (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'); };
function drawList() {
  const p = page, n = songs.length, two = cx - 62 >= 200, w = two ? Math.min(cx - 66, 250) : Math.min(W - 10, 270), top = PHONE ? 24 : 20, rh = PHONE ? 25 : 17, end = two ? (PHONE ? H - 6 : yb - 4) : yb - 146, per = Math.max(3, Math.min(Math.max(n, 6), Math.floor((end - top - 36) / rh))), h = 22 + per * rh + 14, x = two ? Math.max(4, Math.round((cx - 60 - w) / 2)) : Math.round(cx - w / 2), y = top; hits = [];
  p.per = per; p.rh = rh; p.row = clamp(p.row, 0, n - 1); if (p.see) { p.top = clamp(p.top, p.row - per + 1, p.row); p.see = 0; } p.top = clamp(p.top, 0, Math.max(0, n - per)); const sel = songs[p.row], more = n > per;
  frameBox(x, y, w, h); G.text('PLAYLIST', x + 8, y + 7, K.goldHi); G.text(n + ' SONGS', x + w - 8, y + 7, K.gold, 1, 1);
  for (let i = p.top; i < Math.min(n, p.top + per); i++) { const s = songs[i], Y = y + 20 + (i - p.top) * rh, on = i === p.row, m = Y + (rh >> 1) - 4, t = clock(s), room = Math.floor((w - 40 - G.width(t) - (more ? 6 : 0)) / 6); if (on) { G.panel(x + 3, Y, w - 6 - (more ? 5 : 0), rh - 1, 4, p.btn < 0 ? K.amber : K.goldLo); G.panel(x + 4, Y + 1, w - 8 - (more ? 5 : 0), rh - 3, 3, K.dim); }
    if (i === pick) for (let k = 0; k < 3; k++) { const v = 2 + Math.round(5 * Math.abs(Math.sin(g.u * Math.PI * (.5 + k * .25) + k))); G.rect(x + 9 + k * 4, m + 7 - v, 3, v, K.goldHi); } else G.text(i + 1, x + 20, m, K.gold, 1, 1);
    G.text(s.name.slice(0, room), x + 26, m, i === pick ? K.goldHi : s.made ? MC.heaven : s.custom ? HV.green : K.cream); G.text(t, x + w - 8 - (more ? 6 : 0), m, K.gold, 1, 1); hits.push([x, Y, w, rh, () => hearSong(i), i]); }
  if (more) { const a = y + 20, l = per * rh - 1, z = Math.max(8, l * per / n); G.rect(x + w - 7, a, 3, l, K.dim); G.rect(x + w - 7, Math.round(a + (l - z) * p.top / (n - per)), 3, Math.round(z), K.gold); }
  const word = busy || (noteT > 0 ? note : ''); G.text(word || (PHONE ? 'TAP A SONG TO HEAR IT' : 'SHIFT + UP OR DOWN MOVES IT'), x + w / 2, y + h - 11, word ? K.pink : K.goldLo, 1, .5);
  const bw = Math.min(w, 250), X = two ? W - x - w : Math.round(cx - bw / 2), Yb = two ? y : yb + 6, bh = two ? (PHONE ? 30 : 20) : Math.min(38, Math.floor((H - yb - 20) / 4)), bestOf = Math.max(0, ...LEVELS.map((_, l) => best[bestId(sel, l)] || 0)), t0 = two ? 46 : 5; frameBox(X, Yb, two ? w : bw, t0 + bh * 4 + 5);
  if (two) { G.text(sel.name.slice(0, Math.floor((w - 14) / 6)), X + w / 2, Yb + 8, K.goldHi, 1, .5); G.text(Math.round(sel.bpm) + ' BPM  ' + clock(sel) + (sel.made ? '  MADE BY YOU' : sel.custom ? '  YOURS' : ''), X + w / 2, Yb + 20, K.gold, 1, .5); G.text(bestOf ? 'BEST ' + num(bestOf) : 'NOT FINISHED YET', X + w / 2, Yb + 32, bestOf ? K.cream : K.goldLo, 1, .5); }
  LISTBTN.forEach(([t, fn], i) => { const cw = ((two ? w : bw) - 10) / 2, a = Math.round(X + 5 + (i & 1) * cw), b = Yb + t0 + (i >> 1) * bh, on = p.btn === i, off = i === 6 && !sel.custom || i === 4 && !p.row || i === 5 && p.row === n - 1 || i === 3 && !sel.made; G.panel(a + 1, b + 1, Math.round(cw) - 2, bh - 2, 4, on ? K.amber : i ? K.dim : K.goldLo); if (!on && i) G.panel(a + 2, b + 2, Math.round(cw) - 4, bh - 4, 3, K.lcd); G.text(i === 6 && p.sure === sel.id ? 'SURE?' : t, a + cw / 2, b + (bh >> 1) - 4, on ? K.lcd : off ? K.goldLo : i === 6 && p.sure === sel.id ? K.pink : i ? K.amber : K.goldHi, 1, .5); hits.push([a, b, cw, bh, () => { p.btn = PHONE ? -1 : i; fn(); }, 1000 + i]); });
}
// ---------- the music maker (sounds and song building: maker.js). Tap squares and hear them; three small loops, one for each world, become a whole song for the playlist
const MC = { hell: C('#ff5a6e'), earth: C('#ffb347'), heaven: C('#8fd6ff'), bass: C('#b98aff'), drum: C('#7be08a'), a: C('#2e1c15'), b: C('#21130f'), bar: C('#6b4322'), play: C('#6a4630'), sky: [C('#a3122c'), C('#d2743a'), C('#3f8fe6')] }, PARTS = ['hell', 'earth', 'heaven'];
let draft = null, brush = null; const same = o => JSON.parse(JSON.stringify(o)), pen = document.createElement('input'); pen.maxLength = 21; pen.autocomplete = 'off'; pen.spellcheck = false; pen.enterKeyHint = 'done'; pen.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;border:0;padding:0;font-size:16px;pointer-events:none'; document.body.append(pen);
pen.oninput = () => { if (draft && page && page.make) { draft.name = pen.value.toUpperCase().replace(/[^\x20-\x5a]/g, '').slice(0, 21); keepDraft(); } };
const freeName = (id, n = 'MY SONG 1') => { const base = n.replace(/ \d+$/, ''); for (let i = 2; songs.some(s => s.id !== id && s.name === n); i++) n = (base.slice(0, 18) + ' ' + i); return n; };
const keepDraft = () => { page.dirty = 1; page.sure = 0; if (!draft.id) try { localStorage.lastExitDraft = JSON.stringify(draft); } catch (e) {} };
// the page INSTRUMENTS. Every player has a small picture, 16 by 16: colour, shape, numbers. r box, o oval, e ring, p corners, l line, s many lines
const PAINT = { W: K.white, C: K.cream, H: K.goldHi, G: K.gold, L: K.goldLo, D: K.goldDk, A: K.amber, R: K.red, S: K.redLo, I: K.ink, P: K.pink, B: MC.heaven, V: MC.bass, N: MC.drum, M: C('#cdd6e6'), T: C('#6f7894'), O: C('#a5562a'), Q: C('#5e2e16') };
const BADGE = { sound: 'R r 1 4 14 10;W r 1 9 14 5;I r 3 9 1 3;I r 5 9 1 3;I r 8 9 1 3;I r 10 9 1 3;I r 12 9 1 3;G r 2 6 2 2;G r 5 6 2 2;B r 9 5 5 3|L r 6 1 4 3;I r 7 2 2 2;G p 5 4 11 4 13 13 3 13;H p 5 4 7 4 6 13 3 13;D r 3 13 10 2|Q r 1 2 14 3;W r 1 5 14 9;I r 3 5 2 5;I r 6 5 2 5;I r 10 5 2 5;T r 4 10 1 4;T r 7 10 1 4;T r 11 10 1 4|O o 5 11 4.6 4.2;O o 8.4 7.6 3.2 3;A o 5 11 3.4 3;A o 8.2 7.8 2 1.9;I o 6.4 9.8 1.5 1.5;Q l 8.5 7.5 14 2 1.9;C r 13 1 2 2|M l 2 14 14 3 3;W l 2.4 13 13.4 2.6 1;I r 5 10 1 1;I r 7 8 1 1;I r 9 7 1 1;I r 11 5 1 1|G p 8 2 10.6 4 11.4 10 14 13 2 13 4.6 10 5.4 4;H p 7 3 8 3 6.6 12 4 12 5.6 9;L o 8 14.2 1.8 1.5;L r 7 1 2 2|O o 6.5 11.4 3.9 3.6;O o 6.5 6.8 3 2.7;I r 6 1 1 9;I r 4 11 1 2;I r 8 11 1 2;Q r 5 0 3 2;C l 13 1 11.6 15 1.1|L o 8 10 4.9 3.9;L o 8 5.6 3.6 2.9;Q r 7 0 2 9;C r 6 11 4 1;Q r 5 9 1 2;Q r 10 9 1 2;M r 7 14 2 3|G r 1 7 10 2;G p 10 7 15 4 15 12 10 9;H r 1 7 9 1;L r 4 9 6 3;I r 5 9 4 2;G r 5 4 1 3;G r 7 4 1 3;G r 9 4 1 3;C r 0 6 1 4|G l 3 2 7 2.6 1.7;G l 7 2.4 7.4 11 2.8;G o 9 12 3.3 3.1;I o 9.6 10.4 1.1 1.3;G p 10.4 12.6 12.8 12 14.8 5.6 10 5.6;H r 10 5 5 1;R r 7 5 1 1;R r 7 7 1 1;R r 7 9 1 1;C r 2 1 2 2|Q r 1 13 14 3;G r 1 7 2 6;G r 4 4 2 9;H r 7 1 2 12;G r 10 4 2 9;G r 13 7 2 6;I r 1 10 2 1;I r 4 9 2 1;I r 7 8 2 1;I r 10 9 2 1;I r 13 10 2 1|R r 1 3 4 11;W r 2 4 1 9;C r 5 4 1 9;S r 6 3 1 11;C r 7 4 1 9;S r 8 3 1 11;C r 9 4 1 9;S r 10 3 1 11;R r 11 3 4 11;G r 12 5 1 1;G r 12 8 1 1;G r 12 11 1 1|M r 1 4 14 9;W r 1 4 14 2;R r 1 8 14 3;I r 2 8 1 3;I r 4 8 1 3;I r 6 8 1 3;I r 8 8 1 3;I r 10 8 1 3;I r 12 8 1 3|H o 6 9.5 5.5 5.5;I r 4 7 1 2;I r 7 7 1 2;R o 6 12.2 1.7 1.7;I r 5 12 1 1;P r 13 2 1 6;P r 11 7 3 2;P r 13 2 3 1|C o 8 9.6 4.4 4.6;O o 8 6.6 4.4 2;G e 8 2.6 4.8 1.7 1.2;I r 6 9 1 1;I r 9 9 1 1;R o 8 12 1.4 1.5;W p 2 17 14 17 11 14 5 14|C r 5 4 1 8;C r 7 4 1 6;C r 9 5 1 3;G l 3 1 3 15 1.9;G l 3 2 13 4.4 1.9;G l 13 4 4 15 2.1;L r 1 14 7 2|O p 2 8 14 8 14 3 10 1 2 4;G p 3.4 7 13 7 13 4 10 2.4 3.4 5;Q r 1 8 14 6;I r 2 9 12 4;C r 3 9 1 2;C r 5 9 1 2;C r 8 9 1 2;C r 10 9 1 2;C r 12 9 1 2;L r 2 14 2 2;L r 12 14 2 2|P r 2 9 11 6;S r 2 9 11 1;S p 2 9 13 9 15 4 4 4;C p 3.6 8.4 12.4 8.4 13.8 4.8 4.8 4.8;G l 13 12.6 16 11 1.2;W r 9 0 1 5;W r 7 4 3 2;W r 9 0 3 1;G r 7 11 1 2|A r 1 2 2 12;G r 4 3 2 10;A r 7 4 2 8;G r 10 5 2 6;A r 13 6 2 4;D r 0 6 16 1;D r 0 9 16 1;C l 4 16 9 10 1.1;R o 9.6 9.4 1.8 1.8|T r 1 6 14 7;T o 8 13 7 2.6;M o 8 6 7 4.3;B o 8 6 5.7 3.1;M o 5.6 5.6 1.7 1.1;M o 10.4 5.6 1.7 1.1;M o 8 7.8 1.8 1|L o 5.6 10.4 5.1 5.1;C o 5.6 10.4 3.9 3.9;Q l 7 9 14 2 1.7;O r 13 1 2 2;I r 4 11 3 1|R p 8 6 2 14 5 15.4 8 12 11 15.4 14 14;R r 6 7 4 5;I r 7 1 2 9;W r 6 11 4 1;C p 6.4 0 9.6 0 9 3 7 3|M r 1 4 14 9;T r 1 12 14 1;I r 3 8 3 1;I r 4 7 1 3;I r 7 9 2 1;R r 10 9 2 2;R r 12 6 2 2|R o 8 1.6 1.5 1.5;T r 7 3 2 2;M r 3 4 10 10;B r 5 6 2 2;B r 9 6 2 2;I r 5 10 6 2;W r 6 10 1 2;W r 8 10 1 2;T r 1 7 2 3;T r 13 7 2 3', bass: 'T r 3 0 10 16;I r 4 1 8 14;V o 8 10 3.7 3.7;I o 8 10 1.6 1.6;V o 8 3.6 1.8 1.8|V s 2.2 0 8 2 4 4 3 6 5 8 9 10 13 12 14 14 12 16 8|B o 5 11.4 4.5 3.9;B o 8 8.4 2.7 2.5;I r 4 11 3 1;Q l 8 8.4 14 2 1.9;W r 13 0 3 1;W r 14 3 2 1;H l 1 2 3 5 1.1;H l 5 1 5.4 4 1.1|O o 8 11 5.5 4.3;O o 8 6.6 3.8 2.9;Q r 7 0 2 9;C r 6 12 4 1;I r 4 10 1 2;I r 11 10 1 2;M r 7 15 2 2|V s 2 0 13 1.6 5 4 5 5.4 13;P s 2 5.4 13 7 3 9.4 3 11 13;V s 2 11 13 12.4 5 14.6 5 16 13|G p 7 1 15 1 12.6 6 12 12 9 12 9 6;H r 7 0 8 2;G o 7 11 5.1 4.6;I o 7 10.8 2.7 2.3;G l 2.8 10 2.4 6 1.6;C r 1 4 3 2', kit: 'T r 7 0 2 3;M o 8 9 6.2 6.2;B r 4 6 2 2;P r 7 5 2 2;W r 10 6 2 2;P r 3 9 2 2;W r 6 8 2 2;B r 9 9 2 2;P r 12 9 1 2;W r 4 12 2 1;B r 7 12 2 2;P r 10 12 2 1|T r 1 3 14 11;I r 2 4 12 3;R r 2 9 2 3;A r 5 9 2 3;H r 8 9 2 3;W r 11 9 2 3;N r 3 5 1 1;N r 6 5 1 1;R r 10 5 1 1|M r 2 5 1 11;M r 13 5 1 11;R r 4 2 3 4;R r 9 2 3 4;W r 4 2 3 1;W r 9 2 3 1;S o 8 11 4.9 4.9;C o 8 11 3.6 3.6;G l 0 5.4 5 3.4 1.4;G l 11 3.4 16 5.4 1.4|O p 1 5 7 5 6.4 14 1.6 14;O p 8.6 6 15.4 6 14.6 15 9.4 15;G r 1 8 6 1;G r 9 9 6 1;C o 4 5 3.1 1.8;C o 12 6 3.4 1.8|N r 0 11 4 2;N r 3 4 2 9;N r 3 4 5 2;N r 7 4 2 9;N r 7 11 5 2;N r 11 4 2 9;N r 11 4 5 2|R r 2 7 12 7;C s 1.2 2 13 4.4 8 6.8 13 9.2 8 11.6 13 14 8;G r 2 6 12 2;G r 2 13 12 2;C o 8 6 6 1.5;W l 2 1 9 5 1.1;W l 14 1 8 5 1.1' };
for (const k in BADGE) BADGE[k] = BADGE[k].split('|').map(s => s.split(';').map(q => { const [c, op, ...n] = q.split(' '); return [PAINT[c], op, n.map(Number)]; }));
function badge(kind, v, X, Y, z) {
  const line = (x0, y0, x1, y1, w, c) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, a = (y1 - y0) / l * w / 2, b = (x1 - x0) / l * w / 2; G.poly([x0 + a, y0 - b, x1 + a, y1 - b, x1 - a, y1 + b, x0 - a, y0 + b], c); };
  G.save(); G.move(X, Y); G.scale(z); for (const [c, op, n] of BADGE[kind][v]) if (op === 'r') G.rect(X + n[0] * z, Y + n[1] * z, n[2] * z, n[3] * z, c); else if (op === 'o') G.oval(...n, c, 16); else if (op === 'e') G.arc(...n, 0, 6.2832, c, 20); else if (op === 'p') G.poly(n, c); else if (op === 'l') line(...n, c); else for (let i = 1; i + 3 < n.length; i += 2) line(n[i], n[i + 1], n[i + 2], n[i + 3], n[0], c); G.restore();
}
function openBand() { if (busy) return; const p = page; pen.blur(); p.band = { tab: 0 }; p.sure = 0; p.btn = 40 + Maker.BAND[0][3].indexOf(Maker.soundOf(draft.d, p.part)); tone(660, .05, .04); }
function shutBand() { page.band = null; page.btn = 3; tone(520, .05, .04); }
function drawBand(x, y, w, h, bh, up, side, key) { // who plays the tune, the bass and the drums of this world
  const p = page, b = p.band, D = draft.d, tones = [MC[PARTS[p.part]], MC.bass, MC.drum], [kind, , names, order] = Maker.BAND[b.tab], who = k => k === 'sound' ? Maker.soundOf(D, p.part) : Maker.voice(D, p.part, k), mine = who(kind), q = up ? 27 : side ? 22 : 18, ww = up ? 58 : side ? 64 : 52, few = order.length < 9, per = few ? up ? 2 : 3 : up ? 3 : w > 480 ? 6 : 4; p.geo = null;
  G.text('INSTRUMENTS', x + 8, y + 4 + (q >> 1) - 4, K.goldHi); PARTS.forEach((n, i) => key(10 + i, x + w - 5 - (3 - i) * ww, y + 4, ww, q, n.toUpperCase(), i === p.part, () => { p.part = i; }, MC[n]));
  Maker.BAND.forEach(([k, n, L], i) => { const z = (w - 10) / 3; key(30 + i, x + 5 + i * z, y + 4 + q, z, q, z > 112 ? n + ': ' + L[who(k)] : n, i === b.tab, () => { b.tab = i; }, tones[i]); });
  const y0 = y + 6 + 2 * q, by = y + h - bh - 3, tw = (w - 10) / per, rows = Math.ceil(order.length / per), room = by - 13 - y0, th = Math.min(few ? 150 : 90, Math.floor(room / rows)), y1 = y0 + (room - rows * th >> 1), z = Math.max(1, Math.min(few ? 5 : 3, Math.floor((th - 13) / 17))), c = tones[b.tab], P = 16 * z;
  order.forEach((v, i) => { const X = Math.round(x + 5 + i % per * tw), Y = y1 + (i / per | 0) * th, u = Math.round(x + 5 + (i % per + 1) * tw) - X - 2, lit = v === mine, on = p.btn === 40 + i && !PHONE, hop = lit && p.on && Maker.now >= 0 && Maker.now % 4 < 2 ? 1 : 0, px = X + 1 + (u - P >> 1), py = Y + 2 + Math.max(1, th - 14 - P >> 1);
    G.panel(X + 1, Y + 1, u, th - 2, 4, on ? K.white : lit ? c : K.dim); if (!lit) G.panel(X + 2, Y + 2, u - 2, th - 4, 3, K.lcd); else { if (on) G.panel(X + 2, Y + 2, u - 2, th - 4, 3, c); G.panel(px - 3, py - 1, P + 6, P + 2, 3, K.lcd); }
    badge(kind, v, px, py - hop, z); G.text(names[v], X + 1 + u / 2, Y + th - 11, lit ? K.lcd : on ? K.white : K.cream, 1, .5);
    hits.push([X, Y, u + 2, th, () => { if (v !== mine) change((D, w) => Maker.pick(D, w, kind, v)); if (!p.on) { audio(); Maker.taste(actx, draft.d, p.part, kind); } }, 40 + i]); });
  const own = D[kind] && D[kind][p.part] !== null && D[kind][p.part] !== undefined, hint = noteT > 0 ? note : p.part && !own ? 'SAME AS HELL UNTIL YOU PICK ONE' : b.tab === 1 ? 'PLAYS THE TWO PURPLE ROWS' : b.tab ? 'PLAY THE FOUR GREEN ROWS' : Maker.isLong(D, p.part) ? 'A LONG LINE IS A LONG NOTE' : 'EVERY SQUARE IS ONE NOTE';
  G.text(hint, x + w / 2, by - 11, noteT > 0 ? K.pink : K.gold, 1, .5); const s = Math.round((w - 10) * .4); key(0, x + 5, by, s, bh, p.on ? 'STOP' : 'PLAY', 1, () => loop(!p.on), K.gold); key(37, x + 5 + s, by, w - 10 - s, bh, 'DONE', 1, () => shutBand(), K.goldHi);
}
function openMaker(s) { // s: a song made here, to change it. Otherwise the one you were working on, or a new one
  if (busy) return; const from = page && page.list ? 1 : 0; let old = null; try { old = JSON.parse(localStorage.lastExitDraft || 'null'); } catch (e) {} audio(); awake = true; stopSrc();
  draft = s ? { id: s.id, name: s.name, d: same(s.made) } : old && old.d ? old : { id: '', name: freeName(), d: Maker.fresh() }; page = { make: 1, t: 0, k: '', row: 0, part: 0, from: 0, tab: 0, x: 0, y: 6, btn: -1, past: [], sure: 0, wait: 0, on: 0, dirty: 0, back: from }; loop(1);
}
function shutMaker() { if (busy) return; if (draft.id && page.dirty && !page.sure) { page.sure = 1; page.wait = 4; return say('NOT SAVED! ONCE MORE TO LEAVE'); } const { back } = page; pen.blur(); Maker.stop(); brush = null; page = null; if (back) openList(); else row = MENU.indexOf('make'); menuRun(); }
function loop(v) { if (busy) return; page.on = v ? 1 : 0; if (v) { audio(); Maker.play(actx); est = Math.ceil(est / g.spb) * g.spb; } else Maker.stop(); }
const own = () => { const L = draft.d.parts, p = page.part; return L[p] || (L[p] = L[0].slice()); }, change = fn => { if (busy) return; page.past.push(JSON.stringify(draft.d)); if (page.past.length > 40) page.past.shift(); if (fn) { fn(draft.d, page.part); keepDraft(); } }, turnTo = (n, i, d) => (i + d + n) % n;
function undoMade() { if (busy) return; if (!page.past.length) return say('NOTHING TO UNDO'); draft.d = JSON.parse(page.past.pop()); keepDraft(); }
function cellAt(x, y) { const q = page.geo; if (!q) return null; const c = Math.floor((x - q.x) / q.cw), r = Math.floor((y - q.y) / q.rh); return c >= 0 && c < q.cols && r >= 0 && r < q.rows.length ? [q.rows[r], page.from + c] : null; }
function paint(r, i, on) { const a = own(), v = (on ? a[r] | 1 << i : a[r] & ~(1 << i)) >>> 0; if (v === a[r]) return; a[r] = v; keepDraft(); if (on && !page.on) Maker.hit(actx, draft.d, page.part, r); }
function stroke(r, i, x = 0, y = 0) { change(); brush = { on: !(Maker.grid(draft.d, page.part)[r] >>> i & 1), x, y }; page.btn = -1; page.x = i; page.y = r; paint(r, i, brush.on); }
function sweep(e, h) { const p = page, [x, y] = spot(e), q = p.geo; if (!q) { if (h && !PHONE) p.btn = h[5]; return; } if (!brush) { const c = cellAt(x, y); if (c) { p.btn = -1; [p.y, p.x] = c; } else if (h && !PHONE) p.btn = h[5]; return; } const n = Math.ceil(Math.max(Math.abs(x - brush.x) / q.cw, Math.abs(y - brush.y) / q.rh) * 2) || 1; for (let k = 1; k <= n; k++) { const c = cellAt(brush.x + (x - brush.x) * k / n, brush.y + (y - brush.y) * k / n); if (c) paint(c[0], c[1], brush.on); } brush.x = x; brush.y = y; }
const MKB = [['', () => loop(!page.on)], ['SPEED', d => change(D => { const L = Maker.SPEEDS; D.bpm = L[turnTo(L.length, Math.max(0, L.indexOf(D.bpm)), d)]; })], ['MOOD', d => change(D => D.mood = turnTo(Maker.MOODS.length, D.mood, d))], ['INSTRUMENTS', () => openBand()], ['BEAT', d => change(() => { const a = own(), n = Maker.BEATS.length, i = Maker.beatOf(a); Maker.BEATS[i < 0 ? 0 : turnTo(n, i, d)].rows.forEach((v, k) => a[Maker.TUNE + k] = v); })], ['SURPRISE ME', () => change(D => Maker.dice(own(), D.mood))], ['CLEAR', () => change(() => own().fill(0))], ['UNDO', () => undoMade()], ['SAVE SONG', () => saveMade()], ['BACK', () => shutMaker()]];
async function saveMade() {
  if (busy) return; const D = draft; if (!D.d.parts.some(p => p && p.some(Boolean))) return say('TAP SOME SQUARES FIRST'); pen.blur(); loop(0); busy = 'MIXING YOUR SONG'; const name = freeName(D.id, D.name.trim() || 'MY SONG 1'), s = { ...Maker.song(D.d, name), id: D.id || 'm' + Date.now().toString(36) };
  try { const b = await Maker.render(D.d, q => busy = 'MIXING YOUR SONG ' + Math.round(q * 100) + '%'); try { await disk.put({ ...s }, Maker.wav(b)); } catch (e) { disk.drop(s.id).catch(() => {}); } s.kept = true; s.buffer = b; persist(null, { ...stored().made, [s.id]: { name, d: same(D.d) } }); } catch (e) { busy = ''; return say("COULDN'T MIX IT, TRY AGAIN"); }
  busy = ''; if (!D.id) try { delete localStorage.lastExitDraft; } catch (e) {} const k = songs.findIndex(x => x.id === s.id); if (k >= 0) songs[k] = s; else songs.push(s); pick = songs.indexOf(s); saveList(); draft = null; openList(); spare(); say('SAVED IN YOUR PLAYLIST'); if (mode === 'menu') menuRun();
}
function makeNav(c) {
  const p = page, q = p.geo; if (c === 'back') return p.band ? shutBand() : shutMaker(); if (busy || !q && !p.band) return; const Q = p.band ? [] : q.rows, j = Math.max(0, Q.indexOf(p.y)), at = hits.find(h => h[5] === p.btn) || p.band && hits.find(h => h[5] > 39);
  if (c === 'ok') { if (at) at[4](1); else { stroke(Q[j], p.x); brush = null; } return; } const dx = c === 'left' ? -1 : c === 'right' ? 1 : 0, dy = c === 'up' ? -1 : c === 'down' ? 1 : 0; let x0, y0;
  if (!at) { if (dx) { p.x = (p.x + dx + 32) % 32; p.from = Math.floor(p.x / q.cols) * q.cols; return; } if (Q[j + dy] !== undefined) { p.y = Q[j + dy]; return; } x0 = q.x + (p.x - p.from + .5) * q.cw; y0 = q.y + (j + .5) * q.rh; } else { x0 = at[0] + at[2] / 2; y0 = at[1] + at[3] / 2; }
  let best = null, far = 1e9; for (const h of hits) { if (h === at) continue; const X = h[0] + h[2] / 2 - x0, Y = h[1] + h[3] / 2 - y0, a = dx ? X * dx : Y * dy, k = a + Math.abs(dx ? Y : X) * (dx ? 8 : .6); if (a > 3 && k < far) { far = k; best = h; } }
  if (at && dy && q) { const b = best ? best[1] : dy * 1e4; if (dy > 0 && y0 < q.y && b > q.y) { p.btn = -1; p.y = Q[0]; return; } if (dy < 0 && y0 > q.y && b < q.y) { p.btn = -1; p.y = Q[Q.length - 1]; return; } } if (best) p.btn = best[5]; tone(520, .04, .03);
}
function drawMaker() {
  const p = page, D = draft.d, T = Maker.TUNE, a = Maker.grid(D, p.part), up = PHONE && tall, side = PHONE && !tall, x = up ? 3 : 5, y = up ? 4 : 3, w = W - 2 * x, h = H - 2 * y, lab = 34, lines = up || w < 330 ? 5 : 2, bh = up ? 29 : side ? 25 : 17, tops = up ? 80 : side ? 27 : 38, foot = lines * bh + (side ? 4 : 16), room = w - 12 - lab;
  const cols = !PHONE && room >= 32 * 10 ? 32 : room >= 16 * (PHONE ? 22 : 12) ? 16 : 8, her = room - cols * (PHONE ? 22 : 10) >= 108 && h - tops - foot > 140 ? 108 : 0, cw = Math.min(PHONE ? 42 : 18, Math.floor((room - her) / cols)), free = h - tops - foot - 4, all = free / 16 >= (PHONE ? Math.max(11, 25 * (window.devicePixelRatio || 1) / S) : 9), rows = [...Array(16).keys()].filter(r => all || (p.tab ? r >= T : r < T)), rh = Math.min(PHONE ? 34 : 22, Math.floor(free / rows.length));
  const gx = x + 6 + lab, gy = y + tops, col = MC[PARTS[p.part]], long = Maker.isLong(D, p.part), now = p.on ? Maker.now : -1; p.from = Math.floor(Math.min(p.from, 31) / cols) * cols; p.geo = { x: gx, y: gy, cw, rh, cols, rows }; hits = []; frameBox(x, y, w, h, 6);
  const key = (id, X, Y, w, h, t, lit, fn, c = K.amber, arrows) => { const on = p.btn === id && !PHONE; X = Math.round(X); w = Math.round(w); G.panel(X + 1, Y + 1, w - 2, h - 2, 3, on ? K.white : lit ? c : K.dim); if (!lit) G.panel(X + 2, Y + 2, w - 4, h - 4, 2, K.lcd); else if (on) G.panel(X + 2, Y + 2, w - 4, h - 4, 2, c); const ty = Y + (h >> 1) - 4, k = lit ? K.lcd : c; G.text(t, X + w / 2, ty, k, 1, .5); if (arrows) { G.text('<', X + 5, ty, k); G.text('>', X + w - 5, ty, k, 1, 1); } hits.push([X, Y, w, h, fn, id]); };
  if (p.band) return drawBand(x, y, w, h, bh, up, side, key);
  // which world, which bars, and the name
  const word = busy || (noteT > 0 ? note : ''), hint = word || (p.part && !D.parts[p.part] ? 'SAME AS HELL UNTIL YOU CHANGE IT' : p.t < 7 ? 'TAP THE SQUARES TO MAKE MUSIC' : p.t < 13 ? 'TAP INSTRUMENTS FOR MORE SOUNDS' : long ? 'A LONG LINE IS A LONG NOTE' : 'EACH WORLD CAN HAVE ITS OWN TUNE'), th = up ? 26 : side ? 22 : 16, ty = up ? y + 27 : side ? y + 4 : y + 20, tw = up ? (w - 10) / 3 : side ? 50 : Math.min(74, (w - 12) / 4), below = up || !side && (cols < 32 || w - 3 * tw - 15 < 200);
  PARTS.forEach((n, i) => key(10 + i, x + 5 + i * tw, ty, tw, th, n.toUpperCase(), i === p.part, () => { p.part = i; p.sure = 0; }, MC[n]));
  const view = (X, Y, w, h) => { const n = 32 / cols, z = w / n; for (let i = 0; i < n; i++) key(14 + i, X + i * z, Y, z, h, cols === 8 ? 'BAR ' + (i + 1) : `BAR ${i * 2 + 1}-${i * 2 + 2}`, p.from === i * cols, () => { p.from = i * cols; p.x = p.from + p.x % cols; }, now >= i * cols && now < (i + 1) * cols ? K.goldHi : K.gold); };
  const typing = document.activeElement === pen, name = (X, Y, w, h) => { key(13, X, Y, w, h, draft.name, typing, () => { if (busy) return; pen.value = draft.name; pen.focus(); pen.select(); }, K.goldHi); if (typing && p.t % 1 < .5) G.rect(Math.round(X + w / 2 + G.width(draft.name) / 2 + 2), Y + (h >> 1) - 5, 1, 9, K.lcd); };
  const flip = (X, Y, w, h) => key(20, X, Y, w, h, p.tab ? 'SHOW TUNE' : 'SHOW BEAT', 0, () => { p.tab ^= 1; p.y = p.tab ? T : 6; }, K.cream);
  if (up) { const z = all ? 0 : 66; name(x + 5, y + 4, w - 10, 22); view(x + 5, y + 53, w - 10 - z, 24); if (z) flip(x + w - 5 - z, y + 53, z, 24); } else if (side) { const X = x + 5 + 3 * tw; view(X + 4, ty, 104, th); if (!all) flip(X + 110, ty, 84, th); name(X + 196, ty, x + w - 5 - X - 196, th); }
  else { const X = x + 5 + 3 * tw + 4, r = x + w - 6; G.text('MUSIC MAKER', x + 8, y + 7, K.goldHi); G.text('NAME', x + w - 154, y + 7, K.gold, 1, 1); name(x + w - 150, y + 2, 144, 16); if (cols < 32) view(X, ty, Math.min(120, r - X), 16); else if (!below) G.text(hint, r - 2, ty + 5, word ? K.pink : K.gold, 1, 1); if (!all) flip(r - 70, ty, 70, 16); }
  // the squares
  rows.forEach((r, j) => { const Y = gy + j * rh, tune = r < T, c = tune ? col : r < T + 2 ? MC.bass : MC.drum, home = tune && Maker.isHome(D.mood, r); G.text(tune ? Maker.noteName(D.mood, r) : Maker.rowName(D, p.part, r), gx - 4, Y + (rh >> 1) - 3, home ? K.goldHi : tune ? K.goldLo : c, 1, 1);
    for (let k = 0; k < cols; k++) { const i = p.from + k, X = gx + k * cw, on = a[r] >>> i & 1, hot = i === now, tie = on && tune && long && i % 32 && k && a[r] >>> i - 1 & 1; G.rect(X + (tie ? 0 : 1), Y + 1, cw - (tie ? 0 : 1), rh - 1, on ? hot ? K.white : c : hot ? MC.play : i >> 1 & 1 ? MC.b : MC.a); if (!(i % 8) && k) G.rect(X, Y, 1, rh, MC.bar); } });
  { const f = rows.indexOf(T); if (f > 0) G.rect(gx - 30, gy + f * rh, cols * cw + 30, 1, MC.bar); }
  if (!PHONE && p.btn < 0) { const X = gx + (p.x - p.from) * cw, Y = gy + Math.max(0, rows.indexOf(p.y)) * rh; for (const r of [[X, Y, cw + 1, 1], [X, Y + rh, cw + 1, 1], [X, Y, 1, rh + 1], [X + cw, Y, 1, rh + 1]]) G.rect(...r, K.white); }
  if (her) { const X = gx + cols * cw + 6, z = x + w - 5 - X, F = rows.length * rh; G.panel(X, gy, z, F, 5, MC.sky[p.part]); G.panel(X, gy + F - 24, z, 24, 5, K.ink); star(Math.round(X + z / 2), gy + F - 22, 'hell', p.part === 2); if (side && (word || p.t < 7 || p.part && !D.parts[p.part])) { const L = wrapped(hint, Math.floor((z - 8) / 6)).slice(0, 3); G.panel(X + 2, gy + 2, z - 4, L.length * 10 + 5, 3, K.lcd); L.forEach((l, i) => G.text(l, X + z / 2, gy + 5 + i * 10, word ? K.pink : K.goldHi, 1, .5)); } }
  // the buttons
  const by = y + h - lines * bh - 3, per = 10 / lines, z = (w - 10) / per, slim = z < 101, val = [p.on ? 'STOP' : 'PLAY', slim ? D.bpm + ' BPM' : 'SPEED ' + D.bpm, (slim ? '' : 'MOOD ') + Maker.MOODS[D.mood].name, 'INSTRUMENTS', (slim ? '' : 'BEAT ') + (Maker.BEATS[Maker.beatOf(a)]?.name || (slim ? 'MY BEAT' : 'YOURS'))];
  if (below) G.text(hint, x + w / 2, by - 11, word ? K.pink : K.gold, 1, .5); MKB.forEach(([t, fn], i) => key(i, x + 5 + (i % per) * z, by + (i / per | 0) * bh, z, bh, i === 9 && p.sure ? 'SURE?' : i ? t && val[i] || t : val[0], i === 0 || i === 8, fn, i === 8 || i === 3 ? K.goldHi : i === 0 ? K.gold : K.amber, i > 0 && i < 5 && i !== 3)); if (z >= 112) badge('sound', Maker.soundOf(D, p.part), Math.round(x + 10 + 3 % per * z), Math.round(by + (3 / per | 0) * bh + (bh - 16) / 2), 1);
}
// the prize card: a moment after the results, or in the menu if you left early. You already see the prize behind it
function present(dt) {
  toast -= dt; if (page) { page.t += dt; if (page.sure && (page.wait -= dt) < 0) page.sure = 0; } if (card) { const was = card.t; card.t += dt; if (was < .3 && card.t >= .3) for (const q of card.all) put(...q); return; }
  if (busy || duo || shop || page || !bank.news.length || mode !== 'done' && mode !== 'menu' || mode === 'done' && g.end === 'god' && sceneT() < SWAP + 4.5) { wait = 0; return; } wait += dt; if (wait < (mode === 'menu' ? .8 : g.lost ? 2.6 : 1.3)) return;
  wait = 0; const id = ['god', 'throne'].find(i => bank.news.includes(i)) || bank.news[0], [k, s] = prize(id); card = { id, k, s, all: prizes(id), t: 0, row: 0 }; Art.idolTwirl?.(1); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i > 4 ? .5 : .16, .1, 'triangle', f, .1 + i * .085)); [262, 392, 523].forEach(f => tone(f, .9, .05, 'sawtooth', f, .52));
}
function answer(yes) { if (!card || card.t < .6) return; openBank(); bank.news = bank.news.filter(i => i !== card.id); if (yes) for (const [k, s] of card.all) { bank.wear[k] = s.id; if (k === 'nun') bank.wear.hair = 'own'; } // a new star comes with her own hair
  saveBank(); card = null; wait = .7; dressUp(); tone(yes ? 880 : 440, .1, .08); }
const cardNav = c => { if (c === 'back') answer(0); else if (c === 'ok') answer(!card.row); else card.row ^= 1; };
function drawCard() {
  const t = card.t, f = FEATS.find(f => f.id === card.id), big = PHONE, w = PHONE ? tall ? W - 16 : Math.min(cx - 74, 214) : cx - 62 >= 128 ? Math.min(cx - 68, 188) : Math.min(W - 8, 226), side = PHONE ? !tall : cx - 62 >= 128, lines = wrapped(f.text, (w - 14) / 6 | 0), set = card.all.length > 1, name = set ? "GOD'S CAR" : card.s.name, k = G.width(name, 2) <= w - 14 ? 2 : 1, bh = big ? 28 : 15, h = 62 + lines.length * 10 + bh + 7; hits = [];
  const x = Math.round(side ? Math.max(3, (cx - 58 - w) / 2) : cx - w / 2), y = Math.round(side ? clamp(((PHONE ? H : yb) - h) / 2, 24, 90) : clamp(yb - 156 - h, 4, 60)), from = { nun: [cx, yb - 70], hair: [cx, yb - 92], car: [cx, yb + 14], wheel: [cx, H - 46], charm: [charmAt()[0], charmAt()[1] + 26], pals: [cx, yb + 6] }[card.k];
  if (t < 1.1) { const q = t / 1.1, r = 16 + 150 * ease(q * 1.2); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + .1, s = Math.sin(a), c = Math.cos(a), z = (1 - q) * 26; G.poly([from[0] + c * r - s * 2, from[1] + s * r + c * 2, from[0] + c * (r + z), from[1] + s * (r + z), from[0] + c * r + s * 2, from[1] + s * r - c * 2], i & 1 ? K.goldHi : K.white); } }
  if (t < .3) return; const e = t - .3; if (e < 5) for (let i = 0; i < 70; i++) { const v = 40 + 60 * hash(i + 7), yy = -10 - 90 * hash(i + 3) + e * v, xx = hash(i) * W + Math.sin(e * 3 + i) * 7; if (yy < H) G.rect(xx, yy, Math.sin(e * 9 + i * 2) > 0 ? 3 : 1 + (i & 1), 3, [K.gold, K.goldHi, K.pink, HV.blue, HV.green, K.white][i % 6]); }
  frameBox(x, y, w, h); const m = x + w / 2; G.text('SECRET UNLOCKED!', m, y + 9, Math.sin(t * 9) > 0 ? K.goldHi : K.white, 1, .5); G.text(name, m, y + 23 + (k < 2 ? 4 : 0), K.white, k, .5); G.text(set ? 'WITH ITS WHEEL AND A STAR' : { car: 'A NEW CAR', wheel: 'A NEW STEERING WHEEL', nun: 'A NEW STAR', hair: 'NEW HAIR, NOT IN THE SHOP', charm: 'A NEW LUCKY CHARM', pals: 'NEW PASSENGERS' }[card.k], m, y + 43, K.amber, 1, .5); lines.forEach((l, i) => G.text(l, m, y + 57 + i * 10, K.cream, 1, .5));
  const bw = (w - 21) / 2; ['PUT IT ON', 'NOT NOW'].forEach((s, i) => { const a = Math.round(x + 7 + i * (bw + 7)), b = y + h - bh - 7, on = card.row === i; if (on) G.panel(a - 1, b - 1, Math.round(bw) + 2, bh + 2, 5, K.white); G.panel(a, b, Math.round(bw), bh, 4, on ? K.amber : K.dim); G.text(s, a + bw / 2, b + (bh >> 1) - 4, on ? K.lcd : K.amber, 1, .5); hits.push([a - 2, b - 4, bw + 4, bh + 8, () => answer(!i), i]); });
}
function drawToast() { // in the middle of a drive: only a line and a chime, the prize itself waits for the finish
  if (toast <= 0 || mode !== 'play') return; const s = 'CHALLENGE DONE! A SECRET IS YOURS', w = G.width(s) + 14, x = clamp(titleX(), w / 2 + 2, W - w / 2 - 2), y = PHONE ? duo ? H - 42 : tall ? Math.min(100, yb - 166) + 22 : 92 : Math.min(100, yb - 166) + 22, c = Math.sin(toast * 12) > 0 ? K.goldHi : K.white; G.panel(x - w / 2 - 1, y - 6, w + 2, 20, 5, K.ink); G.panel(x - w / 2, y - 5, w, 18, 5, c); G.panel(x - w / 2 + 1, y - 4, w - 2, 16, 4, K.lcd); G.text(s, x, y, c, 1, .5);
}
function menuPhone(rows, foot) { if (duo) return menuHalf(rows); // finger-sized rows: beside her when the phone is held sideways, under her when it is upright
  const n = rows.length, grid = tall && n === 10, lines = n === 10 ? 6 : n, f = foot ? 17 : 0, w = tall ? W - 12 : Math.min(W - 24 - (cx + 58), 230), rh = Math.min(38, Math.floor(((tall ? H - yb - (grid ? 14 : 28) : H - 52) - f) / lines)), h = lines * rh + f + 8, x = tall ? 6 : cx + 58, y = tall ? H - h - 6 : Math.max(38, Math.round((H - h) / 2 + 8));
  G.panel(x - 2, y - 2, w + 4, h + 4, 8, K.ink); G.panel(x - 1, y - 1, w + 2, h + 2, 7, K.goldLo); G.panel(x + 1, y + 1, w - 2, h - 2, 6, K.lcd);
  rows.forEach(([a, b], i) => { const [c, r, s] = n === 10 ? [[0, 0, 1], [0, 1, 2], [1, 0, 1], [0, 2, 1], [1, 2, 1], [0, 3, 2], [0, 4, 1], [1, 4, 1], [0, 5, 1], [1, 5, 1]][i] : [0, i, 2], cw = (w - 8) / 2, X = Math.round(x + 4 + c * cw), Y = y + 4 + r * rh, ww = Math.round(cw * s), on = i === row, ty = Y + (rh >> 1) - 4;
    clickRows.push([X, Y, ww, rh]); G.panel(X + 1, Y + 1, ww - 2, rh - 2, 5, on ? K.amber : K.dim); if (!on) G.panel(X + 2, Y + 2, ww - 4, rh - 4, 4, K.lcd); const mg = b && a !== 'SONG' && G.width(a) + G.width(b) > ww - 24 ? 5 : 9; G.text(a, X + mg, ty, on ? K.lcd : K.amber); if (b) G.text(/SONG$/.test(a) ? b.slice(0, Math.floor((ww - (a === 'SONG' ? 26 : 14) - G.width(a)) / 6)) : b, X + ww - mg, ty, on ? K.lcd : K.cream, 1, 1); });
  if (foot) G.text(foot, x + w / 2, y + h - 14, busy ? K.pink : K.gold, 1, .5);
}
function shopPhone() {
  const k = KINDS[shop.cat], L = Art.skins[k], s = trying(), can = bank.cash >= s.price, mine = owned(k, s), lock = s.secret && !mine && FEATS.find(f => f.id === s.secret), w = tall ? W - 16 : Math.min(cx - 74, 214), rows = tabWide(KINDS) + KINDS.length * 3 > w - 7 ? 2 : 1, down = rows > 1 ? 16 : 0, q = FACED.includes(k) && faceGrid(k, w - 4, (tall ? yb - 294 : H - 154) - down), more = (q ? q.h - 52 : 0) + down, h = 194 + more, x = tall ? 8 : Math.round((cx - 52 - w) / 2) + 6, top = tall && k === 'charm' ? Math.max(24, Math.min(112, yb - h - 8)) : tall ? clamp(yb - 152 - h, q ? 12 : 24, 60) : q ? Math.max(6, Math.min(26, (H - h) >> 1)) : 26; let y = top; hits = []; frameBox(x, y, w, h, 8);
  const btn = (a, b, c, d, t, bg, fg, fn) => { G.panel(a, b, c, d, 5, bg); G.text(t, a + c / 2, b + d / 2 - 4, fg, 1, .5); hits.push([a - 2, b - 2, c + 4, d + 4, fn]); };
  G.text('SHOP', x + 10, y + 9, K.goldHi); G.text(num(bank.cash), x + w - 10, y + 9, K.gold, 1, 1);
  { const tabs = tabRow(x + 4, w - 7, rows), th = rows > 1 ? 19 : 24; KINDS.forEach((q, i) => { const [a, z, r] = tabs[i]; btn(a, y + 23 + r * 21, z - 2, th, q.toUpperCase(), i === shop.cat ? K.amber : K.dim, i === shop.cat ? K.lcd : K.amber, () => { if (i !== shop.cat) tab(i); }); }); } y += down; // on a small phone the names take two lines
  if (q) drawFaces(q, x + 2, y + 49, w - 4, K.white); else {
  const two = L.length > 10, per = two ? Math.ceil(L.length / 2) : L.length, sw = Math.min(27, (w - 10) / per), z = Math.min(17, Math.floor(sw) - 4); L.forEach((q, i) => { const r = i / per | 0, m = r ? L.length - per : per, X = x + w / 2 - sw * m / 2 + (i - r * per) * sw, a = Math.round(X + (sw - z) / 2), Y = y + (two ? 50 + r * 26 : 63), b = Y + 3 + (17 - z >> 1); if (q === s) G.rect(a - 3, b - 3, z + 6, z + 6, K.white); cell(q, k, a, b, z); if (owned(k, q)) G.rect(a + (z >> 1) - 3, b + z + 3, 6, 2, K.gold); hits.push([X, Y, sw, 26, () => tryOn(i)]); }); }
  y += more - down;
  btn(x + 7, y + 106, 32, 26, '<', K.dim, K.goldHi, () => browse(-1)); btn(x + w - 39, y + 106, 32, 26, '>', K.dim, K.goldHi, () => browse(1)); G.text(shop.sayT > 0 ? shop.say : lock ? 'SECRET' : s.name, x + w / 2, y + 115, shop.sayT > 0 ? K.pink : K.white, 1, .5);
  { const note = lock ? lock.text : s.say ? packSay(s) : mine ? 'YOU ARE USING THIS ONE' : can ? 'YOU HAVE ENOUGH FOR THIS ONE' : num(s.price - bank.cash) + ' MORE TO GO', n = G.width(note) > w - 6 ? note.lastIndexOf(' ', (note.length >> 1) + 3) : 0, c = lock ? K.cream : K.goldLo; if (n > 0) { G.text(note.slice(0, n), x + w / 2, y + 135, c, 1, .5); G.text(note.slice(n + 1), x + w / 2, y + 145, c, 1, .5); } else G.text(note, x + w / 2, y + 140, c, 1, .5); } // a narrow page breaks it in two lines
  if (lock) meter(lock, x + 7, y + 158, w - 78, 27); else if (mine) G.text('YOURS', x + 7 + (w - 78) / 2, y + 168, HV.green, 1, .5); else btn(x + 7, y + 158, w - 78, 27, (can ? 'BUY ' : '') + num(s.price), can ? K.gold : K.dim, can ? K.lcd : K.pink, buy);
  btn(x + w - 65, y + 158, 58, 27, 'BACK', K.dim, K.amber, shutShop);
}
// Android's back button. Says 'leave' when there is nothing left to go back from
window.phoneBack = () => { if (mode === 'play') pause(); else if (card) answer(0); else if (page) page.make ? page.band ? shutBand() : shutMaker() : page.list ? shutList() : shutFeats(); else if (shop) shutShop(); else if (duo || mode !== 'menu') toMenu(); else return 'leave'; return 'stay'; };
// ---------- Christmas Day: it snows on earth. The date is checked at the start of every drive, so on the 26th the desert is back
const FROST = [
  [HV, { sk1: '#5f8ccc', sk2: '#a9bfe8', sk3: '#f4d3e2', sk4: '#ffe2c8', corona: '#ffeed2', streak: '#ffffff', streak2: '#e6ecfb', far: '#b3a4c6', farHi: '#dfd8ee', farLn: '#9a8bb2', mesaHi: '#c8664e', mesaLn: '#6e2c2e', dirt: '#f3f7fd', sand: '#cbd9ee', sandLo: '#a6badb', crack: '#7f84a4', bush: '#eef4fc', bushLo: '#66836f', rock: '#7a4846', rockHi: '#f1f5fc', dust: '#f6f9ff', weed: '#c2d1ea', weedHi: '#ffffff' }],
  [WT, { road: '#dde5f1', road2: '#f1f5fb', rut: '#a99a9c', rut2: '#c6c4cd', plank: '#e8eff8', plank2: '#d2deef', hay: '#f0ead2', bulb: '#ff3246', bulbIn: '#ffd0c4', bulb2: '#1fae5a', bulbIn2: '#d2ffd8' }],
  [Art.pal.earth, { sky: '#3d64ae', sun: '#fff6e6', ground: '#dce7f6', road: '#4b4a60', tree: '#8c3c36', kerbB: '#b6c7e3' }]
].map(([o, c]) => [o, Object.entries(c).map(([k, v]) => [k, o[k], C(v)])]), FLAKES = Array.from({ length: 1100 }, (_, i) => [hash(i * 1.37 + 2), hash(i * 2.11 + 7), hash(i * 3.73 + 3)]), SANTA = C('#e8263a');
let snowing = false;
function weather() { const d = new Date(), on = d.getMonth() === 11 && d.getDate() === 25; if (on !== snowing) { snowing = on; for (const [o, c] of FROST) for (const [k, dry, white] of c) o[k] = on ? white : dry; } }
function snowfall() { // flakes hang in the world, so they stream towards you and swing with the bends
  const u = g.after ?? g.u, t = u * g.spb, c = Math.cos(tilt[2]), s = Math.sin(tilt[2]), wrap = (v, n) => (v % n + n) % n;
  for (const [a, b, h] of FLAKES) {
    const dx = wrap(a * 60 - cam.x * .3 + Math.sin(t * 1.1 + h * 40) * 1.3, 60) - 30, dz = wrap(b * 60 - cam.z * .3, 60) - 30, z = dx * cam.s + dz * cam.c; if (z < 3.2) continue;
    const q = F / z, X = (dx * cam.c - dz * cam.s) * q, Y = -(wrap(h * 24 - t * (2.6 + a * 2), 24) - 4) * q, x = tilt[0] + X * c - Y * s, y = tilt[1] + X * s + Y * c, n = z < 7 ? 4 : z < 14 ? 3 : z < 27 ? 2 : 1;
    if (x > 2 && x < W - 6 && y > 18 && y < yb) { if (n > 1 && Y > -4) G.rect(x + 1, y + 1, n, n, HV.sandLo); G.rect(x, y, n, n, K.white); } // a little shade, or they vanish against the white ground
  }
}
const santa = (x, y) => { G.poly([x - 7, y - 17, x + 7, y - 17, x + 8, y - 27, x + 3, y - 29], K.ink); G.rect(x - 8, y - 20, 16, 5, K.ink); G.poly([x - 5, y - 18, x + 5, y - 18, x + 6, y - 26, x + 3, y - 27], SANTA); G.rect(x - 7, y - 19, 14, 3, K.white); G.rect(x + 4, y - 30, 5, 5, K.ink); G.rect(x + 5, y - 29, 3, 3, K.white); };
// ---------- two players: both drive the same song on one screen. They take turns on all the code above: seat(i) fetches player i's drive, car and dancer
const DK = { KeyA: [0, -1], KeyD: [0, 1], ArrowLeft: [1, -1], ArrowRight: [1, 1] }, DNAV = { KeyW: [0, 'up'], KeyS: [0, 'down'], ArrowUp: [1, 'up'], ArrowDown: [1, 'down'] }, TEAM = [SIDEHI[-1], SIDEHI[1]];
function seat(i) { if (!duo || duo.i === i) return; duo.p[duo.i].g = g; const p = duo.p[i]; duo.i = i; if (p.g) g = p.g; held = p.held; Art.idolTurn(i); for (const k of KINDS) Art.skin[k] = p[k]; }
function as(i, fn) { if (!duo) return fn(); const was = duo.i; seat(i); try { fn(); } finally { seat(was); } }
function both(fn) { if (!duo) return fn(); for (const i of [0, 1]) { seat(i); fn(); if (!duo) return; } seat(0); }
function lobbyRun() { stopSrc(); est = 0; both(() => { newRun(songs[pick], 1, true); g.demo = true; }); }
function openDuo() { // you keep what you wear; your guest starts in another car and may borrow anything you own; with two dance packs or more the dancers get one each. One red (or blue) car is always there to borrow
  audio(); openBank(); const mine = Object.fromEntries(KINDS.map(k => [k, skinOf(k, bank.wear[k])])), have = k => Art.skins[k].filter(s => owned(k, s)), rent = Art.skins.car.find(s => s.id === (mine.car.id === 'candy' ? 'electric' : 'candy')), nuns = have('nun'), packs = have('dance').filter(s => s.moves), P = o => ({ ...mine, ...o, held: { '-1': false, '1': false }, row: 2, ok: false, wins: 0, g: null });
  duo = { i: 0, win: -1, gap: [0, 0], nuns, cars: [...new Set([...have('car'), rent])], p: [P({}), P({ hair: Art.skins.hair[0], car: rent, nun: nuns[(nuns.indexOf(mine.nun) + 1) % nuns.length], dance: packs.length > 1 ? packs[(packs.indexOf(mine.dance) + 1) % packs.length] : mine.dance })] };
  layout(); both(() => { const p = duo.p[duo.i]; for (const k of KINDS) Art.skin[k] = p[k]; Art.idolWear(p.nun); Art.idolHair(p.hair); held = p.held; }); lobbyRun(); mode = 'menu';
}
function leaveDuo() { seat(0); duo = null; padPrev = null; held = { '-1': false, '1': false }; layout(); }
function raceOn() { for (const p of duo.p) p.ok = false; duo.gap = [0, 0]; drive(); }
function lobby(i, c) { // one player's key or tap before the race
  const p = duo.p[i]; if (busy) return; if (c === 'up') p.row = (p.row + 3) % 4; else if (c === 'down') p.row = (p.row + 1) % 4; else if (c === 'back' || p.row === 3) toMenu();
  else if (c === 'ok' || p.row === 2) { p.ok = !p.ok; tone(p.ok ? 880 : 440, .08, .08); if (duo.p.every(q => q.ok)) raceOn(); }
  else { const k = p.row ? 'car' : 'nun', L = p.row ? duo.cars : duo.nuns; p[k] = L[(L.indexOf(p[k]) + (c === 'left' ? -1 : 1) + L.length) % L.length]; p.ok = false; tone(620, .05, .05); as(i, () => { Art.skin[k] = p[k]; if (k === 'nun') Art.idolWear(p[k]); }); }
}
function duoKey(e) {
  const k = DK[e.code], n = DNAV[e.code]; if (mode === 'play') { if (!e.repeat) { if (k) as(k[0], () => press(k[1])); else if (e.code === 'Escape' || e.code === 'KeyP') pause(); } return true; }
  if (mode !== 'menu') return false; if (e.repeat) return true; if (k) lobby(k[0], k[1] < 0 ? 'left' : 'right'); else if (n) lobby(...n); else if (e.code === 'Escape') lobby(0, 'back'); else if (e.code === 'Space') lobby(0, 'ok'); else if (e.code === 'Enter' && !busy) raceOn(); return true;
}
function duoClick(e) { const i = rowAt(e), p = duo.p[who]; if (i < 0) return; if (mode !== 'menu') return choose(i); const r = clickRows[i], x = (spot(e)[0] - r[0]) / r[2]; p.row = i; lobby(who, i === 3 ? 'back' : i === 2 ? 'ok' : x > .38 && x < .68 ? 'left' : 'right'); }
function duoPads() { // two controllers: one each. A single one goes to player 2
  const P = [...(navigator.getGamepads?.() || [])].filter(Boolean).slice(0, 2); P.forEach((c, j) => {
    if (!duo) return; const i = P.length > 1 ? j : 1, p = duo.p[i], now = padNow(c), was = p.pad || now, dn = k => now[k] && !was[k]; p.pad = now;
    if (mode === 'play') { if (dn('l')) as(i, () => press(-1)); if (dn('r')) as(i, () => press(1)); if (dn('s')) return pause(); }
    else for (const [k, c] of [['l', 'left'], ['r', 'right'], ['u', 'up'], ['d', 'down'], ['a', 'ok'], ['b', 'back'], ...(mode === 'pause' ? [['s', 'back']] : [])]) if (dn(k)) { if (mode === 'menu') lobby(i, c); else nav(c); return; }
    if (!now.l && was.l) as(i, () => release(-1)); if (!now.r && was.r) as(i, () => release(1));
  });
}
function duoEnd() { // the song is over for both: the winner's score goes to the bank
  duo.p[duo.i].g = g; const [a, b] = duo.p.map(p => p.g); duo.win = a.score === b.score ? -1 : a.score > b.score ? 0 : 1; if (duo.win >= 0) duo.p[duo.win].wins++;
  if (mode === 'play') { for (const i of [0, 1]) as(i, () => songOver(i ? 0 : 1)); feats(duo.win >= 0 && Math.abs(a.score - b.score) >= 1e5 && Math.min(a.score, b.score) >= 1e4 ? { rival: 1 } : {}, { races: 1, total: Math.max(a.score, b.score) }); } openBank(); bank.cash += Math.max(a.score, b.score); saveBank(); stopSrc(); mode = 'done'; row = 0; for (const q of [a, b]) q.acc = (q.cnt[0] + q.cnt[1] * .7 + q.cnt[2] * .4) / (q.notes.length || 1);
  [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, .1, 'triangle', f, i * .11));
}
// the other car, seen from behind, whenever its driver has more points than you. The bigger their lead, the further ahead it is
function rival(st) {
  if (!duo || mode === 'menu' || mode === 'done') return; const me = duo.i, o = duo.p[1 - me], r = o.g; if (!r) return;
  const lead = r.score - g.score, near = st !== 'space' && r.st === st && !r.hot === !g.hot, k = duo.gap; k[me] += ((near && lead > 0 ? 1.25 + 2.6 * (1 - Math.exp(-lead / 30000)) : 0) - k[me]) * .04; if (!near || k[me] < .7) return;
  const p = proj((st === 'heaven' ? coast(g.u) : g.u) + k[me], (me ? -2.7 : 2.7) + r.slip * 1.3, 0); if (p[1] < 5) return; const q = F / p[1], mine = Art.skin.car; Art.skin.car = o.car; const c = Art.carPal(st); Art.skin.car = mine;
  const a = r.slip * .55, w = 1.95 * Math.cos(a), sd = Math.sin(a) * 4.6, s = Math.sign(sd) || 1, X = (v, k = 1) => v.map((n, i) => i % 2 ? n : n * k), R = (x, y, w, h, c) => G.poly([x, y, x + w, y, x + w, y + h, x, y + h], c);
  G.save(); G.move(p[0] * q, -p[2] * q); G.scale(q, -q); G.oval(sd * .5, .1, 2.7 + Math.abs(sd) * .5, .4, K.ink, 24);
  if (Math.abs(sd) > .15) { G.poly([s * w * .7, .3, s * w + sd + s * .15, .6, s * w + sd + s * .15, 1.75, s * w * .7, 2.05], K.ink); R(s * w + sd * .72 - .45, .1, .9, 1, K.ink); G.poly([s * w * .9, .5, s * w + sd, .75, s * w + sd, 1.6, s * w * .9, 1.85], c.top); G.poly([s * w * .7, 1.9, s * w * .7 + sd * .62, 1.8, s * w * .5 + sd * .5, 2.95, s * w * .5, 3.05], K.ink); }
  for (const d of [-1, 1]) R(d * w - .5 - d * .3, 0, 1, 1, K.ink);
  G.poly(X([-1.08, .35, 1.08, .35, 1.1, 1.4, 1, 2.05, -1, 2.05, -1.1, 1.4], w), K.ink); G.poly(X([-.88, 1.9, .88, 1.9, .66, 3.2, -.66, 3.2], w), K.ink); G.poly(X([-.8, 1.9, .8, 1.9, .6, 3.05, -.6, 3.05], w), c.body); G.poly(X([-.68, 2, .68, 2, .52, 2.85, -.52, 2.85], w), HV.blueOff); G.poly(X([-.5, 2, -.2, 2, -.1, 2.85, -.36, 2.85], w), c.line2);
  G.poly(X([-1.02, .5, 1.02, .5, 1.03, 1.35, .95, 1.9, -.95, 1.9, -1.03, 1.35], w), c.top); G.poly(X([-1.02, .5, 1.02, .5, 1, .85, -1, .85], w), c.body); G.poly(X([-.97, 1.68, .97, 1.68, .94, 1.9, -.94, 1.9], w), c.topHi);
  R(-w * 1.12, 2.2, w * 2.24, .42, K.ink); R(-w * 1.06, 2.28, w * 2.12, .24, c.topHi); const b = Math.abs(r.slip) > .3 ? K.white : K.redHi; for (const d of [-1, 1]) { G.oval(d * w * .72, 1.3, .5, .31, K.ink, 14); G.oval(d * w * .72, 1.3, .42, .24, K.red, 14); G.oval(d * w * .72, 1.3, .2, .12, b, 10); } R(-.72, .62, 1.44, .74, K.ink); R(-.64, .69, 1.28, .6, K.cream);
  G.scale(1, -1); G.sign('P' + (2 - me), .05, -1.24, .075, K.ink); for (const [x, y, c] of [[.12, .12, K.ink], [0, 0, TEAM[1 - me]]]) G.sign('P' + (2 - me), x, -5 + y, .19, c); G.restore();
}
function menuHalf(rows) { // finger-sized rows along the bottom of one player's half; of four rows the last two share a line
  const n = rows.length, L = n === 4 ? 3 : n, rh = 27, w = W - 10, h = L * rh + 8, x = 5, y = H - h - 3; G.panel(x - 2, y - 2, w + 4, h + 4, 8, K.ink); G.panel(x - 1, y - 1, w + 2, h + 2, 7, K.goldLo); G.panel(x + 1, y + 1, w - 2, h - 2, 6, K.lcd);
  rows.forEach(([a, b], i) => { const pair = n === 4 && i > 1, X = Math.round(x + 4 + (i === 3 ? (w - 8) * .68 : 0)), ww = Math.round((w - 8) * (pair ? i === 3 ? .32 : .68 : 1)), Y = y + 4 + Math.min(i, L - 1) * rh, on = i === row, ty = Y + 9; clickRows.push([X, Y, ww, rh]); G.panel(X + 1, Y + 1, ww - 2, rh - 2, 5, on ? K.amber : K.dim); if (!on) G.panel(X + 2, Y + 2, ww - 4, rh - 4, 4, K.lcd); G.text(a, X + 9, ty, on ? K.lcd : K.amber); if (b) G.text(b, X + ww - 9, ty, on ? K.lcd : K.cream, 1, 1); });
}
function duoOver() {
  const me = duo.i, p = duo.p[me], q = duo.p[1 - me], col = TEAM[me]; if (mode === 'menu') {
    if (PHONE) G.text('P' + (me + 1), 12, 24, col, 5, 0, K.ink); else G.text('PLAYER ' + (me + 1), cx, 56, col, 3, .5, K.ink); if (!PHONE) G.text(me ? 'DRIFT WITH THE ARROW KEYS' : 'DRIFT WITH A AND D', cx, 86, K.white, 1, .5, K.ink);
    row = p.row; menu([['STAR', '< ' + p.nun.name + ' >'], ['CAR', '< ' + p.car.name + ' >'], [busy ? 'STARTING...' : p.ok ? 'READY!' : 'READY?', p.ok && !q.ok ? 'WAITING FOR P' + (2 - me) : ''], ['BACK', '']], busy ? busy : noteT > 0 ? note : PHONE ? '' : me ? 'ARROWS TO CHOOSE' : 'W A S D TO CHOOSE, ENTER TO START', 16);
  } else if (mode === 'done') {
    const win = duo.win === me, tie = duo.win < 0, y = yb - 78, say = tie ? ['A', 'DRAW'] : win ? ['YOU', 'WIN!'] : ['YOU', 'LOSE'], big = tie ? K.white : win ? K.goldHi : K.pink, mid = (cx - 38) / 2;
    if (PHONE) for (const i of [0, 1]) G.text(say[i], i ? W - mid : mid, 44, big, W < 286 ? 3 : 4, .5, K.ink); else G.text(say.join(' '), cx, 92, big, 4, .5, K.ink);
    for (const [o, x, al, name, c] of [[g, 6, 0, 'YOU', col], [q.g, W - 6, 1, 'PLAYER ' + (2 - me), TEAM[1 - me]]]) { G.text(name, x, y, c, 1, al, K.ink); G.text(o.score, x, y + 12, K.white, 2, al, K.ink); G.text('HITS ' + Math.round(o.acc * 100) + '%', x, y + 33, K.cream, 1, al, K.ink); G.text('COMBO ' + o.max, x, y + 45, K.cream, 1, al, K.ink); G.text('WINS ' + (o === g ? p : q).wins, x, y + 57, K.goldHi, 1, al, K.ink); }
    menu([['RACE AGAIN', ''], ['CHANGE CARS', ''], ['BACK TO MENU', '']], PHONE || tie ? '' : num(Math.max(g.score, q.g.score)) + ' TO THE BANK', 15);
  } else if (mode !== 'pause' && q.g && !g.demo) { const d = g.score - q.g.score; G.text((d < 0 ? '-' : '+') + num(Math.abs(d)), 8, PHONE ? 54 : 16, d < 0 ? K.pink : HV.green, 2, 0, K.ink); }
}
const blit = () => { const q = S > 1 ? Art.idolFine(buf, W, H) : null, x = duo && !stacked && duo.i ? W + GAP : 0, y = duo && stacked && !duo.i ? H + GAP : 0, over = !!duo && duo.i && stacked && PHONE; if (over) buf.reverse(); cx2d.putImageData(img, x, y);
  const n = Art.idolGrid(); fine2d.clearRect(x * n, y * n, W * n, H * n); if (q) { let a = q.x, b = q.y; const w = q.pic.width, h = q.pic.height; if (over) { q.turn(); a = W * n - a - w; b = H * n - b - h; } const l = Math.max(0, -a), t = Math.max(0, -b); fine2d.putImageData(q.pic, x * n + a, y * n + b, l, t, Math.min(w, W * n - a) - l, Math.min(h, H * n - b) - t); } }; // upright: player 1 below, player 2 above and, on a phone, turned round to face them
function overlay() {
  for (const p of g.pops) if (!g.demo) G.text(p.txt, clamp(p.x, 26, W - 26), p.y - 22 * ease(p.t * 3), p.col, p.k, .5, K.ink);
  if (g.banT > 0 && !g.demo) { const s = g.ban, w = G.width(s) + 14, y = PHONE && duo ? H - 20 : PHONE && !tall ? 21 : Math.min(100, yb - 166); G.panel(cx - w / 2 - 1, y - 6, w + 2, 20, 5, K.ink); G.panel(cx - w / 2, y - 5, w, 18, 5, K.goldLo); G.panel(cx - w / 2 + 1, y - 4, w - 2, 16, 4, K.lcd); G.text(s, cx, y, K.goldHi, 1, .5); }
  if (g.flash > 0) { const n = g.flash; for (let i = 0; i < buf.length; i++) { const x = i % W, y = i / W | 0; if (y < yb && (((x * 7 + y * 13) ^ (x * 3)) & 15) / 16 < n * 1.6) buf[i] = g.flashC || K.cream; } }
  if (mode === 'play' && g.u < 3 && !PHONE && !g.drop) { const y = yb - 14; for (const d of [-1, 1]) G.text(duo ? ['A', 'D', '<', '>'][duo.i * 2 + (d > 0 ? 1 : 0)] : d < 0 ? 'LEFT KEY' : 'RIGHT KEY', cx + d * (TX + (W < 300 ? 0 : 4)), y - 14, K.white, 1, .5, K.ink); }
  doubled(); clickRows = [];
  drawToast(); if (duo && mode !== 'pause') duoOver(); else if (card) drawCard(); else if (mode === 'menu' && shop) drawShop(); else if (mode === 'menu' && page) page.make ? drawMaker() : page.list ? drawList() : drawFeats(); else if (mode === 'menu') {
    const b = Math.exp(-((g.u % 1 + 1) % 1) * 5), low = !PHONE && yb < 182, k = low ? 3 : W > (PHONE ? 560 : 330) ? 5 : 4; const ty = PHONE && !tall ? 62 : low ? 5 : Math.min(60, yb - 176); G.text('LAST EXIT', titleX(), ty, K.goldHi, low ? 1 : 2, .5, K.ink); G.text('HEAVEN', titleX(), ty + (low ? 11 : 20) - b * 2, K.white, k, .5, K.ink);
    const s = songs[pick], cut = (t, n) => t.length > n ? t.slice(0, n - 1) + '.' : t;
    menu([['DRIVE', ''], ['LEVEL', '< ' + (RM || HEAVEN).name + ' >'], ['2 PLAYERS', ''], ['SHOP', PHONE ? big(bank.cash) : num(bank.cash)], ['CHALLENGES', FEATS.filter(f => done(f.id)).length + (PHONE ? '/' : ' OF ') + FEATS.length], ['SONG', (songs.length > 1 ? '< ' : '') + cut(s.name, 21) + (songs.length > 1 ? ' >' : '')], ['PLAYLIST', songs.length + (PHONE ? '' : ' SONGS')], ['MAKE MUSIC', ''], ['MODE', '< ' + LEVELS[level] + ' >'], ['TIMING', `< ${offMs > 0 ? '+' : ''}${offMs} MS >`], ...(pc ? [['FULL SCREEN', `< ${wide ? 'ON' : 'OFF'} >`], ['QUIT', '']] : [])], busy ? busy + '.'.repeat(1 + (performance.now() / 300 | 0) % 3) : noteT > 0 ? note : !awake || !actx || actx.state !== 'running' ? PHONE ? 'TAP FOR MUSIC' : 'CLICK OR PRESS A KEY FOR MUSIC' : best[bestId(s, level)] ? 'BEST ' + best[bestId(s, level)] : 'TAP LEFT / RIGHT ON THE BEAT', pc ? 11 : 13);
  } else if (mode === 'pause') { G.text('PAUSED', titleX(), 90, K.white, 4, .5, K.ink); menu([['KEEP DRIVING', ''], ['RESTART', ''], ['QUIT TO MENU', '']], PHONE ? '' : 'ESC TO CONTINUE'); }
  else if (mode === 'done') {
    const end = g.worlds[g.jumps.length], hv = end === 'heaven', a0 = hv && !g.lost && !duo && g.end !== 'god' && aim(), title = g.lost ? 'YOU LOST IT ALL' : hv && (g.end === 'throne' && RM ? RM.titles.throne : { shut: 'LOCKED OUT', throne: "AT GOD'S THRONE", god: "GOD'S CAR IS YOURS" }[g.end]) || (RM ? RM.titles : { hell: 'STILL IN HELL', earth: 'BACK ON EARTH', heaven: 'WELCOME TO HEAVEN' })[end], foot = g.lost ? '-' + num(g.lost) : g.end === 'shut' ? 'GATE NEEDS ' + num(need('gate')) : g.trip > 1 ? 'DOUBLED ' + (['ONCE', 'TWICE'][g.trip - 2] || g.trip - 1 + ' TIMES') : g.record ? 'NEW RECORD!' : hv ? a0 && W < 404 ? a0[1] + ' ' + a0[2] : '' : `NEED ${NEED} GRACE`, rows = [['SCORE', g.score], ['HITS', (g.acc * 100).toFixed(1) + '%'], ['BEST COMBO', g.max], ['PERFECT', g.cnt[0]], ['GOOD', g.cnt[1] + g.cnt[2]], ['MISSED', g.cnt[3]]]; if (g.trip > 1) rows.splice(1, 0, ['SONGS', g.trip]); const won = st => Math.round(g.turns.reduce((a, t) => a + (t.st === st && t.got || 0), 0)), deep = won('hell'), west = won('earth'); if (west) rows.splice(1, 0, [RM ? RM.names.town : 'DIRT ROAD', '+' + west]); if (deep) rows.splice(1, 0, [RM ? RM.names.deep : 'SECRET HELL', '+' + deep]); if (a0 && g.end !== 'shut') rows.push([a0[1], a0[2]]); rows.push(['TO SPEND', big(bank.cash)]); if (g.tuned) rows.push(['TIMING SET', (g.tuned > 0 ? '+' : '') + g.tuned + ' MS']);
    const box = (x, y, w, h) => { G.panel(x, y, w, h, 6, K.ink); G.panel(x + 1, y + 1, w - 2, h - 2, 6, K.goldLo); G.panel(x + 3, y + 3, w - 6, h - 6, 5, K.lcd); };
    if (W >= 404) { const x = cx - 136, h = 98 + rows.length * 11, y = Math.max(22, Math.min(50, yb - h - 14)); box(x - 62, y, 124, h); G.text(title, x, y + 9, K.goldHi, 1, .5); G.text(g.grade, x, y + 23, K.white, 7, .5); rows.forEach(([a, v], i) => { G.text(a, x - 54, y + 80 + i * 11, K.amber); G.text(v, x + 54, y + 80 + i * 11, K.white, 1, 1); }); G.text(foot, x, y + h - 14, K.pink, 1, .5); }
    else if ((yb - 242) / rows.length >= 9) { const rh = Math.min(12, (yb - 242) / rows.length | 0), h = 46 + rows.length * rh; box(cx - 104, 40, 208, h); G.text(title, cx, 50, K.goldHi, 1, .5); G.text(g.grade, cx - 62, 72, K.white, 7, .5); rows.forEach(([a, v], i) => { G.text(a, cx - 24, 66 + i * rh, K.amber); G.text(v, cx + 92, 66 + i * rh, K.white, 1, 1); }); G.text(foot, cx, 40 + h - 13, K.pink, 1, .5); }
    else { // no room beside or above her: a small box over the dashboard
      const x = cx - 104, y = PHONE ? 44 : H - 129, two = [[['SCORE', g.score < 1e8 ? g.score : big(g.score)], ['HITS', (g.acc * 100).toFixed(1) + '%'], ['PERFECT', g.cnt[0]]], [g.extra ? [deep && west ? 'BONUS' : called(deep ? 'deep' : 'town'), '+' + Math.round(g.extra)] : ['GOOD', g.cnt[1] + g.cnt[2]], ['COMBO', g.max], ['MISSED', g.cnt[3]]]];
      box(x, y, 208, 49); G.text(title + (foot ? (title.length + foot.length > 28 ? ' ' : ' - ') + foot : ''), cx, y + 6, K.goldHi, 1, .5); G.text(g.grade, x + 23, y + 18, K.white, 3, .5);
      two.forEach((c, k) => c.forEach(([a, v], i) => { const l = x + 44 + k * 82; G.text(a, l, y + 17 + i * 10, K.amber); G.text(v, l + 74, y + 17 + i * 10, K.white, 1, 1); }));
    }
    menu([['NEXT SONG', nextSong(g.song).name.slice(0, 24)], ['DRIVE AGAIN', ''], ['SHOP', num(bank.cash)], ['BACK TO MENU', '']], '', 15);
  }
}
const tabWide = L => L.reduce((a, q) => a + G.width(q.toUpperCase()), 0), tabRow = (x, w, rows) => { // the names of the shelves: [where, how wide, which line]
  const n = Math.ceil(KINDS.length / rows), out = []; for (let r = 0; r < rows; r++) { const L = KINDS.slice(r * n, r * n + n), gap = (w - tabWide(L)) / L.length; let a = x; for (const q of L) { const z = G.width(q.toUpperCase()) + gap; out.push([Math.round(a), Math.round(a + z) - Math.round(a), r]); a += z; } } return out; };
function drawShop() { // beside her if there is room, else above her; in a small square window over the part that isn't being tried on
  if (PHONE) return shopPhone();
  const k = KINDS[shop.cat], L = Art.skins[k], s = trying(), mine = owned(k, s), lock = s.secret && !mine && FEATS.find(f => f.id === s.secret), room = cx - 62, above = yb - 152, side = room >= 128 && !(above >= 116 && W < H), w = side ? Math.min(room - 6, 226) : Math.min(W - 8, 226), hint = wrapped(lock ? lock.text : s.say ? packSay(s) : mine ? 'YOU ARE USING THIS ONE' : 'ENTER TO BUY, ESC TO LEAVE', (w - 12) / 6 | 0), rows = tabWide(KINDS) + KINDS.length * 5 > w - 12 ? 2 : 1, h0 = (w < 182 ? 134 : 124) + rows * 16 - 16, q = FACED.includes(k) && faceGrid(k, w, (side ? yb - 8 : above < h0 - 14 ? H - yb + 82 : above + 14) - h0 + 36), more = q ? q.h - 36 : 0, h = h0 + more; // in a narrow window the tabs take two lines
  const x = Math.round(side ? Math.max(3, (room - w) / 2) : cx - w / 2), Y = Math.round(side ? clamp((yb - h) / 2, 20, 90) : above < h - 14 && (FACED.includes(k) || k === 'dance' || k === 'charm') ? H - h - 4 : clamp(above - h, 2, 60)) + rows * 16 - 16, on = shop.row; let y = Y; hits = [];
  const top = y - rows * 16 + 16, tabs = tabRow(x + 6, w - 12, rows); frameBox(x, top, w, h); G.text('SHOP', x + 9, top + 8, K.goldHi); G.text(num(bank.cash), x + w - 9, top + 8, K.gold, 1, 1);
  KINDS.forEach((q, i) => { const [a, tw, r] = tabs[i], b = top + r * 16, z = tw - 2, me = i === shop.cat; if (me && !on) G.panel(a - 1, b + 20, z + 2, 15, 4, K.white); G.panel(a, b + 21, z, 13, 3, me ? K.amber : K.dim); G.text(q.toUpperCase(), a + z / 2 + .5, b + 24, me ? K.lcd : K.amber, 1, .5); hits.push([a, b + 19, tw, 17, () => { shop.row = 1; if (!me) tab(i); }]); });
  if (q) drawFaces(q, x + 4, y + 38, w - 8, on === 1 ? K.white : K.amber); else {
  const two = L.length > 10, per = two ? Math.ceil(L.length / 2) : L.length, sw = Math.min(18, (w - 12) / per), z = Math.min(11, Math.floor(sw) - 3); L.forEach((q, i) => { const r = i / per | 0, m = r ? L.length - per : per, X = x + w / 2 - sw * m / 2 + (i - r * per) * sw, a = Math.round(X + (sw - z) / 2), b = y + (two ? 39 + r * 19 : 48) + (11 - z >> 1); if (q === s) G.rect(a - 2, b - 2, z + 4, z + 4, on === 1 ? K.white : K.amber); cell(q, k, a, b, z); if (owned(k, q)) G.rect(a + (z >> 1) - 2, b + z + 2, 5, 2, K.gold); hits.push([X, b - 3, sw, 18, () => { shop.row = 1; tryOn(i); }]); }); }
  y += more; // everything below the faces
  const c = on === 1 ? K.goldHi : K.amber; G.text('<', x + 9, y + 80, c); G.text('>', x + w - 9, y + 80, c, 1, 1); G.text(shop.sayT > 0 ? shop.say : lock ? 'SECRET' : s.name, x + w / 2, y + 80, shop.sayT > 0 ? K.pink : K.white, 1, .5); hits.push([x, y + 76, w / 2, 15, () => { shop.row = 1; browse(-1); }], [x + w / 2, y + 76, w / 2, 15, () => { shop.row = 1; browse(1); }]);
  const bw = w - 60, can = bank.cash >= s.price; if (lock) meter(lock, x + 8, y + 93, bw, 14); else { if (!mine) { G.panel(x + 8, y + 93, bw, 14, 3, can ? K.gold : K.dim); hits.push([x + 6, y + 91, bw + 4, 18, () => { shop.row = 1; buy(); }]); } G.text(mine ? 'YOURS' : (can ? 'BUY ' : '') + num(s.price), x + 8 + bw / 2, y + 96, mine ? HV.green : can ? K.lcd : K.pink, 1, .5); }
  if (on === 2) G.panel(x + w - 47, y + 92, 40, 16, 4, K.white); G.panel(x + w - 46, y + 93, 38, 14, 3, on === 2 ? K.amber : K.dim); G.text('BACK', x + w - 27, y + 96, on === 2 ? K.lcd : K.amber, 1, .5); hits.push([x + w - 48, y + 91, 46, 18, shutShop]);
  hint.slice(0, 2).forEach((l, i) => G.text(l, x + w / 2, y + 112 + i * 10, lock ? K.cream : K.goldLo, 1, .5));
}
function menu(rows, foot, rh = 17) {
  if (PHONE) return menuPhone(rows, foot);
  const w = Math.min(W - 12, 250), h = rows.length * rh + (foot ? 24 : 11) - (rh < 17 ? 2 : 0), x = cx - w / 2, y = H - h - 6; G.panel(x - 2, y - 2, w + 4, h + 4, 7, K.ink); G.panel(x - 1, y - 1, w + 2, h + 2, 6, K.goldLo); G.panel(x + 1, y + 1, w - 2, h - 2, 5, K.lcd);
  rows.forEach(([a, b], i) => { const yy = y + 6 + i * rh, on = i === row, m = rh < 17 ? 1 : 2, ty = yy + (rh < 12 ? 0 : rh < 15 ? 1 : 2); clickRows.push([x, yy - m, w, rh]); if (on) G.panel(x + 5, yy - m, w - 10, rh - 2, 3, K.amber); G.text(a, x + 12, ty, on ? K.lcd : K.amber); if (b) G.text(b, x + w - 12, ty, on ? K.lcd : K.cream, 1, 1); });
  if (foot) G.text(foot, cx, y + h - 13, busy ? K.pink : K.gold, 1, .5);
}
// if something can't be drawn, that part is left out of this one picture and the game goes on. What went wrong is kept (lastExitSlips), so it can be found and mended
const slips = [], safely = (what, fn) => { try { fn(); } catch (e) { G.fresh(buf, W, H); const s = what + ': ' + e.message + ' | ' + String(e.stack || '').split('\n').slice(1, 4).map(q => q.trim().replace(/https?:[^ )]*\//g, '')).join(' < '); if (slips.length > 7 || slips.some(q => q[0] === s)) return; slips.push([s, WORLDS[land].name, g ? +g.u.toFixed(1) : 0, new Date().toISOString().slice(0, 16)]); try { localStorage.lastExitSlips = JSON.stringify(slips); } catch (q) {} (window.reportError || console.error)(e); } };
function draw() { G.fresh(buf, W, H); safely('world', world); if (snowing && !RM && cam.st === 'earth') safely('snow', snowfall); safely('car', car); safely('screen', overlay); blit(); if (pc) { const c = mode === 'play' ? 'none' : ''; if (cv.style.cursor !== c) cv.style.cursor = c; } } // no mouse pointer while driving in the app

// ---------- controls
function choose(i, dx = 0) {
  if (busy || card) return; row = i;
  if (mode === 'pause') { if (dx) return; if (i === 0) pause(); else if (i === 1) { mode = 'menu'; actx.resume(); drive(); } else toMenu(); return; }
  if (mode === 'done') { if (dx) return; if (duo) { if (i === 0) raceOn(); else if (i === 1) { mode = 'menu'; lobbyRun(); } else toMenu(); return; } if (i === 0) { pick = songs.indexOf(nextSong(g.song)); saveList(); drive(); } else if (i === 1) drive(); else { toMenu(); if (i === 2) openShop(); } return; }
  if (mode !== 'menu') return;
  const k = MENU[i], d = dx || 1;
  if (k === 'full') pc.postMessage('full'); else if (k === 'song') { const p = pick; pick = (pick + d + songs.length) % songs.length; if (pick !== p) { saveList(); menuRun(); } } else if (k === 'world') { setLand((land + d + WORLDS.length) % WORLDS.length); persist(); menuRun(); } else if (k === 'level') { level = (level + d + 3) % 3; persist(); } else if (k === 'timing') { offMs = clamp(offMs + d * 5, -300, 300); persist(); }
  else if (!dx) { if (k === 'drive') drive(); else if (k === 'duo') openDuo(); else if (k === 'shop') openShop(); else if (k === 'feats') openFeats(); else if (k === 'quit') pc.postMessage('quit'); else if (k === 'make') openMaker(); else openList(); }
}
const KEY = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
function nav(c) { if (card) return cardNav(c); if (page) return page.make ? makeNav(c) : page.list ? listNav(c) : featsNav(c); if (shop) return shopNav(c); const n = clickRows.length || 1; if (c === 'up') row = (row + n - 1) % n; else if (c === 'down') row = (row + 1) % n; else if (c === 'ok') choose(row); else if (c === 'left') choose(row, -1); else if (c === 'right') choose(row, 1); else if (c === 'back') { if (mode === 'pause') pause(); else if (mode === 'done') toMenu(); } }
addEventListener('keydown', e => {
  if (e.target === pen) { if (e.code === 'Enter' || e.code === 'Escape' || e.key === 'Enter') pen.blur(); return; }
  if (page && page.make && !card && mode === 'menu') { const undo = e.code === 'KeyZ' && (e.ctrlKey || e.metaKey); if (e.code === 'Space' || undo) { e.preventDefault(); if (undo) undoMade(); else if (!e.repeat) loop(!page.on); return; } if (e.ctrlKey || e.metaKey) return; }
  if (e.code === 'KeyL' && !e.repeat && !e.ctrlKey && !e.metaKey) { nextLook(); return; }
  const d = KEY[e.code]; if (/^Arrow|Space/.test(e.code)) e.preventDefault(); if (duo && duoKey(e)) return;
  if (page && page.list && !card && mode === 'menu') { if (e.shiftKey && /^(Arrow(Up|Down)|Key[WS])$/.test(e.code)) { e.preventDefault(); shift(/Up|W/.test(e.code) ? -1 : 1); return; } if (e.code === 'Delete' || e.code === 'Backspace') { if (!e.repeat) removeSong(); return; } }
  if (mode === 'play') { if (e.repeat) return; if (d) press(d); else if (e.code === 'Escape' || e.code === 'KeyP') pause(); else if (e.code === 'Enter' || e.code === 'Space') skip(); return; }
  const c = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Enter: 'ok', Space: 'ok', Escape: 'back' }[e.code] || (d && (d < 0 ? 'left' : 'right')); if (c && !(e.repeat && c === 'ok')) nav(c);
});
addEventListener('keyup', e => { if (duo) { const k = DK[e.code]; if (k) as(k[0], () => release(k[1])); return; } const d = KEY[e.code]; if (d) release(d); });
const spot = e => { let x = (e.clientX - edge[3]) * (devicePixelRatio || 1) / S, y = (e.clientY - edge[0]) * (devicePixelRatio || 1) / S; who = 0; if (duo && !stacked) { if (x > W + GAP / 2) { who = 1; x -= W + GAP; } } else if (duo) { if (y >= H + GAP / 2) y -= H + GAP; else { who = 1; if (PHONE) { x = W - x; y = H - y; } } } return [x, y]; }, rowAt = e => { const [x, y] = spot(e); return clickRows.findIndex(r => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]); }, touch = {};
let pull = null; addEventListener('wheel', e => { if (shop && mode === 'menu') scrollFaces(Math.sign(e.deltaY)); if (page && page.cols && !card && mode === 'menu' && e.deltaY) turn(clamp(page.leaf + Math.sign(e.deltaY), 0, Math.ceil(FEATS.length / LEAF) - 1)); if (page && page.list && mode === 'menu') page.top = clamp(page.top + Math.sign(e.deltaY), 0, Math.max(0, songs.length - page.per)); }, { passive: true });
cv.addEventListener('pointerdown', e => { swallow = false; if (document.activeElement === pen) pen.blur(); if (page && page.make && !card && !busy) { const [x, y] = spot(e), c = cellAt(x, y); if (c) stroke(c[0], c[1], x, y); } if (page && page.list && !card) pull = { y: spot(e)[1], top: page.top, rh: page.rh, on: 0 }; if (mode === 'play') { const [x, y] = spot(e), d = x < cx ? -1 : 1; if (PHONE && x > PAUSE[0] && y < PAUSE[3]) { pause(); return; } touch[e.pointerId] = [who, d]; as(who, () => press(d, false, PHONE ? e.timeStamp : undefined)); swallow = mode === 'done'; } });
const onHer = e => { const [x, y] = spot(e), r = clickRows[0]; return mode === 'menu' && !duo && !shop && !card && !busy && (!page || page.make && !page.band) && herAt && Math.abs(x - herAt[0]) < 34 && y < herAt[1] + 10 && y > herAt[1] - 132 && !(!page && r && x > r[0] - 6 && x < r[0] + r[2] + 6 && y > r[1] - 10); };
addEventListener('pointerup', e => { if (brush) { brush = null; swallow = true; } if (pull) { swallow = !!pull.on; pull = null; } const d = touch[e.pointerId]; if (d) { delete touch[e.pointerId]; as(d[0], () => release(d[1])); } }); addEventListener('pointercancel', e => { pull = brush = null; const d = touch[e.pointerId]; if (d) { delete touch[e.pointerId]; as(d[0], () => release(d[1])); } });
if (PHONE) addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('click', e => { if (swallow) { swallow = false; return; } if (mode === 'play' || PHONE && mode === 'done' && (g.after || 0) - g.u < 2) return; if (duo) return duoClick(e); if (shop || page || card) { const h = hitAt(e); if (h) page && page.make && !card ? h[4](spot(e)[0] < h[0] + h[2] / 2 ? -1 : 1) : h[4](); else if (onHer(e)) nextLook(); return; } const i = rowAt(e), k = mode === 'menu' && MENU[i], x = spot(e)[0]; if (i < 0 && onHer(e)) nextLook(); if (i >= 0) choose(i, k === 'song' ? 1 : k === 'level' || k === 'timing' ? (PHONE ? x > clickRows[i][0] + clickRows[i][2] * .4 && x < clickRows[i][0] + clickRows[i][2] * .72 : x > cx + 30 && x < cx + 70) ? -1 : 1 : 0); });
const hitAt = e => { const [x, y] = spot(e); return hits.find(h => x >= h[0] && x < h[0] + h[2] && y >= h[1] && y < h[1] + h[3]); };
cv.addEventListener('pointermove', e => { if (card || page) { const h = hitAt(e); if (h && card) card.row = h[5]; else if (page && page.make) sweep(e, h); else if (page && page.list) { if (pull) { const d = spot(e)[1] - pull.y; if (Math.abs(d) > 5) pull.on = 1; if (pull.on) page.top = clamp(Math.round(pull.top - d / pull.rh), 0, Math.max(0, songs.length - page.per)); } else page.btn = h && h[5] > 999 ? h[5] - 1000 : -1; } else if (h && h[5] !== undefined && page.row !== h[5]) see(h[5]); } else if (shop) { const h = hitAt(e); if (h) shop.row = h[4] === shutShop ? 2 : 1; } else if (mode !== 'play') { const i = rowAt(e); if (i >= 0) { if (duo && mode === 'menu') duo.p[who].row = i; else row = i; } } });
for (const k of ['click', 'keydown']) addEventListener(k, () => { wake(); audio(); }); // after the game's own listeners, so DRIVE starts the drive and not the menu music
let padPrev = {}, turned = false;
const padNow = p => { const b = i => p.buttons[i]?.pressed, x = p.axes[0] || 0, y = p.axes[1] || 0, now = { l: b(14) || b(4) || b(6) || x < -.5 || (mode === 'play' && b(2)), r: b(15) || b(5) || b(7) || x > .5 || (mode === 'play' && b(1)), u: b(12) || y < -.6, d: b(13) || y > .6, a: b(0), s: b(9), b: b(1) }; return now; };
function pad() { if (duo) return duoPads(); const p = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!p) return; const now = padNow(p); if (!padPrev) { padPrev = now; return; } // a button still held from the two-player screen
  const dn = k => now[k] && !padPrev[k]; if (mode === 'play') { if (dn('l')) press(-1); if (dn('r')) press(1); if (dn('s')) pause(); else if (dn('a')) skip(); } else { if (dn('l')) nav('left'); if (dn('r')) nav('right'); if (dn('u')) nav('up'); if (dn('d')) nav('down'); if (dn('a')) nav('ok'); if (dn('b') || (dn('s') && mode === 'pause')) nav('back'); } if (!now.l && padPrev.l) release(-1); if (!now.r && padPrev.r) release(1); padPrev = now; }
function frame() {
  requestAnimationFrame(frame); if (manual || PHONE && performance.now() - lastT < 9) return; const now = performance.now(), dt = Math.min(.05, (now - lastT) / 1000), real = (now - lastT) / 1000; pad(); noteT -= dt;
  if (mode === 'menu') { // a covered tab may get no blur event, but the browser slows it to about one frame a second
    if (real > .7 && !busy) { if (++naps > 2) doze(); } else { if (naps > 2 && document.hasFocus()) wake(); naps = 0; } tune();
  }
  if (src && (mode === 'play' || mode === 'menu')) { est += real; const raw = actx.currentTime - t0 - lag(), d = raw - est; est += Math.abs(d) > .06 ? d : d * .1; } else if (mode === 'menu') { if (page && page.make && page.on && awake) { if (!Maker.on) Maker.play(actx); est += Maker.tick(draft.d, page.part) * g.spb; } else est += dt; }
  present(dt); lastT = now; if (window.Phone) { const h = mode === 'play' || mode === 'pause'; if (h !== turned) { turned = h; window.Phone.hold(h); } } // the app keeps the screen from turning during a drive
  both(() => { safely('step', () => { if (mode === 'play' || mode === 'menu') update(dt); else if (mode === 'done') rest(dt); }); draw(); });
}
function rest(dt) { // the results are on the screen; the last scene goes on behind them
  g.after = (g.after ?? g.u) + dt / g.spb; const pk = peek(), pt = Math.max(0, showing()) % LOOKT, look = pk >= 0 ? pk : LOOKS[stage(g.u)] || 0; Art.idolStep(dt, { beat: g.after, slip: 0, look, tier: pk >= 0 ? [0, 4, 1, 2][pk] : g.tier || 0, up: pk === 3 ? 1 : pk >= 0 ? pk && ease((pt - .1) / .8) * ease((LOOKT - pt) / .35) : look && !g.lost ? 1 : 0, flare: 0, gaze: 0, mood: g.lost && g.after - g.u < 2 ? 2 : 0, joy: (duo ? duo.win === duo.i : g.bells && g.end !== 'shut') ? 1 : 0, fly: !!g.swap && pk < 0, face: feel(g.u) }); if (g.bells) scene(dt);
}
// ---------- the levels. The road from hell to heaven is everything above. The others live in fantasy.js and future.js: the same rules, three roads, three secret roads and a gate, but looks, creatures and words of their own
const HEAVEN = { name: 'HEAVEN' }, KIT = { K, C, G, HV, RU, LB, PS, CAMH, NEAR, SPACE, OPEN, OW, GY, GR, HALL, THRU, clamp, mix, ease, hash, proj, quad, strip, wall, stand, stake, box, lens, slab, lettering, beast, along, imp, solid, bird, flame, sceneT, swing, lastU, gateU, broad, shine, hallQ, hallX, lockUp, now, inAir, EDGE4, rampY, fog, cloud, thru,
  get g() { return g; }, get v() { return g.after ?? g.u; }, get W() { return W; }, get H() { return H; }, get F() { return F; }, get cx() { return cx; }, get hy() { return hy; }, get yb() { return yb; }, get cam() { return cam; }, get tilt() { return tilt; }, get buf() { return buf; } };
const WORLDS = [HEAVEN, ...(window.LANDS || []).map(f => { const w = f(KIT); w.key = new Map(Object.entries(w.pal).map(([k, v]) => [v, k])); return w; })];
function setLand(n) { land = WORLDS[n] ? n : 0; RM = land ? WORLDS[land] : null; Art.land(RM); }
setLand(land); arrange(); toMenu(); est = 10 * g.spb; requestAnimationFrame(frame); recall(); setTimeout(() => { begun = true; const s = songs[pick]; prepare(s).then(audio, () => { s.job = null; }); }, 300);
// test hooks
window.__exit = { slips, get land() { return land; }, set land(n) { setLand(n); }, WORLDS, get g() { return g; }, get hits() { return hits; }, set fate(v) { fate = v; }, set first(s) { first = s; }, tick(dt) { present(dt); both(() => rest(dt)); }, ride() { playSong(g.song, actx.currentTime + .05, est + lag() + .05, .85); manual = false; mode = 'play'; lastT = performance.now(); }, need, aim, roads, verdict, goals, prizes, payOut, scene, SPAN, THRU, SWAP, HALL, LIMITS: [GATE, THRONE, TOP], hallQ, hallX, async hear(fn, secs) { const was = actx, h0 = horns, c = new OfflineAudioContext(1, Math.ceil(secs * 44100), 44100); actx = c; horns = null; snow = null; Object.defineProperty(c, 'state', { value: 'running' }); const m0 = mode, r0 = rung; mode = 'play'; rung = -9; fn({ mourn, praise, keyNote, ring, knell, anthem }); mode = m0; rung = r0; const b = await c.startRendering(); actx = was; horns = h0; snow = null; return b.getChannelData(0); }, gateU, lastU, endU, coast, gateAt, swing, sceneT, get F() { return F; }, get tilt() { return tilt; }, goDown, loseAll, bufOf, nextSong, get best() { return best; },
  go(to, { lv = 1, miss = 0, find = false, each = null, keep = false, seed = 5 } = {}) { manual = true; mode = 'sim'; if (!keep) { newRun(first, lv, true); est = 0; } const r = Song.rng(seed), me = g; g.notes.forEach(n => { if (!n.state && n.u > g.u && r() < miss) n.skip = 1; }); while (mode === 'sim' && g === me && est < to * g.spb) { est += 1 / 120; const u = est / g.spb; for (const n of g.notes) if (n.skip && !n.state && n.u <= u + .02 && n.u > u - .1) fail(n); if (find) for (const t of g.turns) if ((find === true || find.includes(t.st)) && !t.tried && g.u >= t.u) { t.tried = 1; press(-1); release(-1); } update(1 / 120); if (each) each(g, u); } draw(); return [g.st, g.score, g.cnt.join('/'), mode, g.risk && g.risk.left + ' of ' + g.risk.all].join(' '); },
  set form(v) { formTest = v; }, get mode() { return mode; }, set mode(m) { mode = m; }, get songs() { return songs; }, get src() { return src; }, get actx() { return actx; }, get buf() { return buf; }, get dims() { return [W, H]; }, get bank() { return bank; }, get shop() { return shop; }, get hits() { return hits; }, get rows() { return clickRows; }, PHONE, get pick() { return pick; }, openMaker, shutMaker, makeNav, saveMade, loop, cellAt, undoMade, get draft() { return draft; }, nextLook, get look() { return look; }, get herAt() { return herAt; }, get est() { return est; }, disk, addSongs, openList, shutList, listNav, shift, removeSong, recall, choose, openShop, shutShop, tab, tryOn, buy, layout, draw, press, release, loadFile, finish, prepare, newRun, drive, openDuo, lobby, seat, as, both, raceOn, toMenu, get duo() { return duo; }, get stacked() { return stacked; },
  sim2(lv, to, miss = [0, 0], find = false, each = null) { manual = true; if (!duo) openDuo(); mode = 'sim'; duo.gap = [0, 0]; both(() => { newRun(first, lv, true); const r = Song.rng(5 + duo.i); g.notes.forEach(n => { if (r() < miss[duo.i]) n.skip = 1; }); }); est = 0; const e = to * g.spb; while (est < e) { est += 1 / 120; both(() => { const u = est / g.spb; for (const n of g.notes) if (n.skip && !n.state && n.u <= u + .02 && n.u > u - .1) fail(n); if (find === true || find === duo.i) for (const t of g.turns) if (!t.tried && g.u >= t.u) { t.tried = 1; press(-1); release(-1); } update(1 / 120); }); if (each) each(est / g.spb); } both(draw); return duo.p.map((p, i) => { const q = i === duo.i ? g : p.g; return [q.st, q.score, q.cnt.join('/')]; }); },
  robot(beats, { lv = 1, miss = 0, find = false, seed = 5, each = null, keep = false } = {}) { // drives for real (scores, challenges and the bank count), only faster than the music
    manual = true; audio(); if (!keep) { level = lv; newRun(songs[pick], lv, false); est = 0; } mode = 'play'; const r = Song.rng(seed); let left = beats; while (mode === 'play' && left > 0) { left -= 1 / 120 / g.spb; est += 1 / 120; for (const n of g.notes) { if (n.u > g.u) break; if (n.dice === undefined) n.dice = r(); if (!n.state && n.dice >= miss && g.u < n.u + .1) press(n.dir, true); } if (find) for (const t of g.turns) if ((find === true || find.includes(t.st)) && !t.tried && !t.dead && g.u >= t.u) { t.tried = 1; press(-1); release(-1); } update(1 / 120); if (each) each(g); } draw(); return [mode, g.st, 'beat ' + g.u.toFixed(1), g.score, g.cnt.join('/'), 'combo ' + g.max, 'cash ' + bank.cash, 'lost ' + (g.lost || 0), 'trip ' + (g.trip || 1), JSON.stringify(bank.feat), bank.news.join()].join(' | '); },
  manual(v) { manual = v; }, FEATS, feats, songOver, reach, done, prize, owned, openFeats, shutFeats, see, present, answer, get page() { return page; }, get card() { return card; }, get toast() { return toast; }, set toast(v) { toast = v; }, openBank, saveBank, browse, sim(lv, to, miss = 0, demo = false, find = false, each = null) { manual = true; mode = 'sim'; newRun(first, lv, true); g.demo = demo; const r = Song.rng(5); if (miss) g.notes.forEach(n => { if (r() < miss) n.skip = 1; }); est = 0; const e = to * g.spb; while (est < e) { est += 1 / 120; const u = est / g.spb; for (const n of g.notes) if (n.skip && !n.state && n.u <= u + .02 && n.u > u - .1) fail(n); if (each) each(g, u); if (find) for (const t of g.turns) if ((find === true || find === t.st) && !t.tried && g.u >= t.u) { t.tried = 1; press(-1); release(-1); } update(1 / 120); } draw(); return { st: g.st, combo: g.combo, score: g.score, grace: g.grace, cnt: g.cnt, exits: g.exits, taken: g.taken, extra: Math.round(g.extra), turn: g.turns.map(t => [t.u, t.on]) }; } };
})();
