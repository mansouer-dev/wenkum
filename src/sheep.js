// «الخروف الهارب»: رسم الحارة والمطاردة وتحكمها
import { TEAM, DEEP, TAU, clamp, lerp, out, back, ell, rr, poly, line, head, tag, shout, skin, face } from './art.js';
import { YARD, DIR, toDir, walk, pace, MAPS, T as K } from './core.js';
import { bubble, crate, peel, clover } from './tools.js';
const INK = '#1d1420';

export function lamb(c, t, mode, flip) { // الأقدام عند (0,0)، العرض تقريباً 40
  const run = mode === 'run' ? Math.sin(t * 26) : mode === 'kick' ? Math.sin(t * 34) : Math.sin(t * 5) * .25; c.save(); if (flip) c.scale(-1, 1); c.lineCap = 'round';
  for (const [x, p] of [[-10, 1], [-5, -1], [7, -1], [12, 1]]) line(c, [[x, -10], [x + run * p * 5, -1 - Math.max(0, run * p) * 3]], 4, '#3b2b2a');
  c.fillStyle = '#e4ddd2'; for (const [x, y, r] of [[-12, -15, 8], [0, -14, 10], [10, -15, 8]]) { ell(c, x, y, r, r); c.fill(); }
  c.fillStyle = '#fffdf8'; for (const [x, y, r] of [[-14, -20, 7], [-7, -25, 8], [2, -27, 8.5], [10, -23, 7.5], [-2, -19, 10], [8, -18, 7]]) { ell(c, x, y, r, r); c.fill(); } ell(c, -20, -20 + Math.sin(t * 20) * 1.4, 3.6, 3.2); c.fill();
  c.save(); c.translate(17, -27); c.rotate(Math.sin(t * 9) * .08); c.fillStyle = '#4a3734'; ell(c, -7, -3, 7, 3, .5); c.fill(); ell(c, 9, -6, 6, 2.8, -.5); c.fill(); ell(c, 2, 1, 8, 10, -.25); c.fill(); c.fillStyle = '#fffdf8'; ell(c, -1, -8, 6.4, 4.4); c.fill();
  const w = mode === 'walk' ? 2.6 : 3.7; c.fillStyle = '#fff'; ell(c, -1, -2, w, w); c.fill(); ell(c, 6.4, -2, w, w); c.fill(); c.fillStyle = INK; ell(c, 0, -1.6, 1.4, 1.4); c.fill(); ell(c, 7, -1.6, 1.4, 1.4); c.fill(); c.fillStyle = '#ff7b8d'; if (mode !== 'walk') { ell(c, 7, 9, 2.2, 3.8, -.5); c.fill(); } c.restore();
  c.fillStyle = '#e3242b'; rr(c, 7, -23, 9, 4, 2); c.fill(); c.fillStyle = '#ffd400'; ell(c, 13, -17.5, 2.6, 2.6); c.fill(); c.restore();
}
function man(c, look, t, run, mood, carry, flip) { // الأقدام عند (0,0)
  const k = run ? Math.sin(t * 17 + look) : 0, w = TEAM[look], d = DEEP[look], s = skin(look); c.save(); if (flip) c.scale(-1, 1);
  for (const q of [-1, 1]) { const o = q * k * 7; line(c, [[q * 4, -12], [q * 4 + o, -3 - Math.max(0, q * k) * 5]], 6, d); ell(c, q * 4 + o + 1.5, -1.5 - Math.max(0, q * k) * 5, 4.6, 2.6); c.fillStyle = '#4a2f1d'; c.fill(); }
  c.beginPath(); c.moveTo(-9, -32); c.quadraticCurveTo(-12, -16, -11 - k * 1.5, -8); c.quadraticCurveTo(0, -4, 11 - k * 1.5, -8); c.quadraticCurveTo(12, -16, 9, -32); c.closePath(); c.fillStyle = w; c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-.8, -31, 1.6, 10);
  if (carry) { line(c, [[-8, -29], [-16, -40], [-11, -52]], 5.5, w); line(c, [[8, -29], [16, -40], [11, -52]], 5.5, w); ell(c, -11, -53, 3.2, 3.2); c.fillStyle = s; c.fill(); ell(c, 11, -53, 3.2, 3.2); c.fill(); }
  else if (run) { line(c, [[-8, -29], [-13 + k * 4, -21], [-7 + k * 8, -17]], 5.5, w); line(c, [[8, -29], [14, -25], [20 + k * 3, -30]], 5.5, w); ell(c, 21 + k * 3, -30.5, 3.2, 3.2); c.fillStyle = s; c.fill(); ell(c, -7 + k * 8, -16.5, 3.2, 3.2); c.fill(); }
  else { line(c, [[-8, -29], [-13, -19]], 5.5, w); line(c, [[8, -29], [13, -19]], 5.5, w); }
  c.translate(0, -43); c.scale(flip ? -.5 : .5, .5); head(c, look, mood, t); c.restore();
}
function thing(c, [k, x, y, w, h], t) {
  c.save(); c.translate(x, y); const sh = (a, b, f) => { c.fillStyle = 'rgba(70,35,10,.22)'; f ? ell(c, 5, 5, a, b) : rr(c, -a + 5, -b + 6, a * 2, b * 2, 9); c.fill(); };
  if (k === 'sedan' || k === 'suv' || k === 'truck') {
    const v = h > w, L = v ? h : w, B = v ? w : h, col = { sedan: '#f4f4f6', suv: '#2f6fd0', truck: '#e85d2a' }[k], dk = { sedan: '#c3c7d1', suv: '#1f4f9c', truck: '#b6431a' }[k]; if (v) c.rotate(Math.PI / 2); sh(L / 2, B / 2);
    c.fillStyle = '#17141d'; for (const a of [-.3, .3]) for (const b of [-1, 1]) { rr(c, a * L - 7, b * B / 2 - 4, 14, 8, 3); c.fill(); } c.fillStyle = dk; rr(c, -L / 2, -B / 2, L, B, 10); c.fill(); c.fillStyle = col; rr(c, -L / 2 + 1, -B / 2 - 2, L - 2, B - 1, 10); c.fill();
    if (k === 'truck') { c.fillStyle = dk; rr(c, 0, -B / 2 + 3, L / 2 - 5, B - 11, 4); c.fill(); for (const [a, b] of [[10, -9], [24, -8], [36, -10], [12, 6], [26, 7], [37, 5]]) { ell(c, a, b, 7.5, 7); c.fillStyle = '#2f9e44'; c.fill(); c.strokeStyle = '#14532d'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(a, b, 3.4, 7, 0, 0, TAU); c.stroke(); } c.fillStyle = '#26314a'; rr(c, -L * .3, -B / 2 + 3, 10, B - 11, 3); c.fill(); } else { c.fillStyle = '#26314a'; rr(c, -L * .24, -B / 2 + 2, L * .52, B - 9, 7); c.fill(); c.fillStyle = col; rr(c, -L * .13, -B / 2 + 1, L * .3, B - 7, 5); c.fill(); }
    c.fillStyle = '#fff3b0'; c.fillRect(-L / 2 + 1, -B / 2 + 2, 4, 8); c.fillRect(-L / 2 + 1, B / 2 - 13, 4, 8); c.fillStyle = '#e3242b'; c.fillRect(L / 2 - 4, -B / 2 + 2, 3, 8); c.fillRect(L / 2 - 4, B / 2 - 13, 3, 8);
  } else if (k === 'tank') { sh(w / 2, h / 2, 1); ell(c, 0, 2, w / 2, h / 2); c.fillStyle = '#c9ced8'; c.fill(); ell(c, 0, -5, w / 2, h / 2); c.fillStyle = '#fdfdfd'; c.fill(); c.strokeStyle = '#d5d9e2'; c.lineWidth = 2.5; ell(c, 0, -5, w * .37, h * .37); c.stroke(); ell(c, 0, -5, 9, 9); c.fillStyle = '#2b7bff'; c.fill(); ell(c, 0, -7, 9, 9); c.fillStyle = '#5b9bff'; c.fill(); }
  else if (k === 'bin') { sh(w, w, 1); c.fillStyle = '#0e6b3a'; rr(c, -w, -w - 6, w * 2, w * 2 + 6, 5); c.fill(); c.fillStyle = '#17a35a'; rr(c, -w, -w - 9, w * 2, w * 1.35, 5); c.fill(); c.fillStyle = '#0e6b3a'; c.fillRect(-w + 5, -w - 3, w * 2 - 10, 3); }
  else if (k === 'shop') { sh(w / 2, h / 2); c.fillStyle = '#b98a5a'; rr(c, -w / 2, -h / 2 - 16, w, h + 16, 5); c.fill(); c.fillStyle = '#f7ead2'; rr(c, -w / 2 + 3, -h / 2 - 13, w - 6, h - 2, 4); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#e3242b'; c.fillRect(-w / 2 + i * w / 6, h / 2 - 15, w / 6, 11); } c.fillStyle = '#12a85a'; rr(c, -32, -h / 2 - 11, 64, 17, 4); c.fill(); c.fillStyle = '#fff'; c.font = '800 13px Zain'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('بقالة الحارة', 0, -h / 2 - 2); }
  c.restore();
}
function palm(c, x, y, t) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(70,35,10,.2)'; ell(c, 20, 10, 30, 13, .3); c.fill(); line(c, [[0, 2], [2, -18], [-1, -42]], 9, '#8a5a32'); c.strokeStyle = '#6b4322'; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-4, -4 - i * 7); c.lineTo(5, -6 - i * 7); c.stroke(); } c.translate(-1, -45); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + Math.sin(t * 1.2 + i) * .04; c.save(); c.rotate(a); c.fillStyle = i % 2 ? '#2b8a3e' : '#37a34a'; c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(18, -11, 33, 4); c.quadraticCurveTo(16, 3, 0, 4); c.closePath(); c.fill(); c.restore(); } c.fillStyle = '#d9791e'; for (const [a, b] of [[-6, 5], [5, 6], [0, 9]]) { ell(c, a, b, 4, 5); c.fill(); } c.restore(); }

export class SheepView {
  constructor(e) {
    this.e = e; this.role = e.ids.includes(e.me) ? 'run' : 'see'; this.map = MAPS[e.go.mi] || MAPS[0]; this.buf = []; this.words = []; this.dust = []; this.seq = 0; this.d = 0; this.hist = []; this.me = null; this.at = 0; this.by = 0; this.stun = -9e9; this.tot = {}; this.flash = 0; this.joy = null; this.sent = 0; this.fl = {}; this.got = new Map(); this.fast = -1e9; this.call = null; this.O = []; this.seen = new Map();
  }
  help() { return 'اسحب إصبعك عشان تركض. امسك الخروف واهرب فيه، وخذ الكراتين'; }
  used(k) { if (k === K.shoe) this.fast = this.e.t() + YARD.fast; }
  pointer(k, x, y) {
    if (this.role !== 'run') return; if (k === 'down') this.joy = { x0: x, y0: y, x, y }; if (k === 'move' && this.joy) { this.joy.x = x; this.joy.y = y; const a = x - this.joy.x0, b = y - this.joy.y0, q = Math.hypot(a, b); if (q > 52) { this.joy.x0 = x - a / q * 52; this.joy.y0 = y - b / q * 52; } } if (k === 'up') this.joy = null;
    const j = this.joy; this.go(j && Math.hypot(j.x - j.x0, j.y - j.y0) > 9 ? toDir(j.x - j.x0, j.y - j.y0) : 0);
  }
  go(d) { const t = this.e.t(); if (d === this.d) return; if (d && this.d && t - this.sent < 60) { this.want = d; return; } this.want = null; this.d = d; this.sent = t; this.e.send({ d, s: ++this.seq }); }
  event(e) {
    const t = this.e.t(), k = e[0], n = id => this.e.who(id).n;
    if (k === 'g') { this.by = e[1]; if (e[1] === this.e.me) { this.at = t; this.e.buzz(50); } if (e[2] === this.e.me) this.stun = t + 1100; this.words.push({ id: e[1], s: e[2] ? `خطفه من ${n(e[2])}!` : 'مسكه!', c: '#fff', b: DEEP[this.e.who(e[1]).l], t }); this.e.snd.play(e[2] ? 'steal' : 'grab2'); this.e.snd.play('baa'); }
    if (k === 'k') { this.by = 0; if (e[1] === this.e.me) this.stun = t + (e[3] === 2 ? 350 : 900); if (e[2] === this.e.me) this.stun = t + 420; if (e[3] !== 1) this.words.push({ id: e[1], s: e[3] === 2 ? 'شم البرسيم!' : e[2] ? 'انفلت منهم!' : 'رفسه!', c: '#ffd400', b: '#a81515', t }); this.e.snd.play('kick'); this.e.snd.play('baa2'); }
    if (k === 'T') { this.got.set(e[1], { k: e[2], t }); if (e[1] === this.e.me) this.e.snd.play('up'); }
    if (k === 'U') { const w = { [K.bar]: ['برسيم!', '#c9ff5c', '#14532d'], [K.shoe]: ['طااار!', '#fff', '#c2410c'], [K.peel]: ['رمى قشرة!', '#ffd400', '#7a4a00'] }[e[2]]; if (w && !(e[2] === K.bar && this.words.some(x => x.s === 'شم البرسيم!' && t - x.t < 120))) this.words.push({ id: e[1], s: w[0], c: w[1], b: w[2], t }); if (e[2] === K.bar) this.call = { id: e[1], t }; if (e[1] === this.e.me && e[2] === K.mask) this.words.push({ id: e[1], s: 'صرت خروف!', c: '#fff', b: '#3b2b2a', t }); this.e.snd.play('use'); }
    if (k === 'V') { if (e[1] === this.e.me) { this.stun = t + 1000; this.fast = 0; this.e.buzz([60, 40, 60]); } this.words.push({ id: e[1], s: e[1] === this.e.me ? `قشرة ${n(e[2])}!` : 'زلق!', c: '#ffd400', b: '#7a4a00', t }); this.e.snd.play('slip'); }
    if (k === 't') this.words.push({ id: 0, s: 'تعب!', c: '#c9ff5c', b: '#14532d', t }); if (k === 'w') { this.e.snd.play('win'); }
    if (this.words.length > 5) this.words.shift();
  }
  snap(s) {
    this.buf.push(s); if (this.buf.length > 12) this.buf.shift(); this.by = s[1][2]; const r = s[2].find(p => p[0] === this.e.me); for (const p of s[2]) this.tot[p[0]] = p[5]; this.O = s[3] || []; if (r) this.e.tool(r[7]);
    if (!r) return; const x = r[1] / 4, y = r[2] / 4; if (!this.me) { this.me = { x, y }; return; }
    const T = s[0] - this.e.lag(); let h = null; for (let i = this.hist.length - 1; i >= 0; i--) if (this.hist[i][0] <= T) { h = this.hist[i]; break; } h ||= this.hist[0]; if (!h) return;
    const dx = x - h[1], dy = y - h[2], q = Math.hypot(dx, dy); if (q > 70 || r[4]) { this.me.x += (x - this.me.x) * (q > 70 ? 1 : .3); this.me.y += (y - this.me.y) * (q > 70 ? 1 : .3); this.hist = []; } else if (q > 1.5) { const f = .16; this.me.x += dx * f; this.me.y += dy * f; for (const p of this.hist) { p[1] += dx * f; p[2] += dy * f; } }
  }
  hud() { return { left: Math.max(0, YARD.len - this.e.t()), txt: `الهدف ${YARD.win / 1000} ثانية` }; }
  sample(t) { const b = this.buf; if (!b.length) return null; let i = b.length - 1; while (i > 0 && b[i][0] > t) i--; const a = b[i], z = b[Math.min(i + 1, b.length - 1)], f = a === z ? 0 : clamp((t - a[0]) / (z[0] - a[0] || 1), 0, 1), mix = (p, q) => Math.abs(p - q) > 240 ? q : lerp(p, q, f); return { S: [mix(a[1][0], z[1][0]) / 4, mix(a[1][1], z[1][1]) / 4, z[1][2], z[1][3], z[1][4], z[1][5], z[1][6]], P: z[2].map((p, j) => { const o = a[2][j]; return [p[0], mix(o[1], p[1]) / 4, mix(o[2], p[2]) / 4, p[3], p[4], p[8]]; }) }; }

  draw(c, W, H, dt) {
    const e = this.e, t = e.t(), T = t / 1000, u = Math.min(W / 390, H / 720), top = 98 * u, k = Math.min(W / YARD.w, (H - top - 18 * u) / YARD.h), ox = (W - YARD.w * k) / 2, oy = top + Math.max(0, (H - top - 18 * u - YARD.h * k) / 2); this.k = k;
    if (this.want && t - this.sent >= 60) this.go(this.want);
    let el = clamp((t - (this.mt ?? t)) / 1000, 0, .6); this.mt = t; // بالوقت الفعلي، مو بعدد الإطارات
    if (this.me && this.role === 'run') { if (t > this.stun && this.d && t > 0) { const [x, y] = DIR[this.d]; while (el > 0) { const q = Math.min(el, .03); walk(this.me, x, y, pace(this.by === e.me, t - this.at) * (t < this.fast ? YARD.dash : 1) * q, YARD.r, this.map); el -= q; } } this.hist.push([t, this.me.x, this.me.y]); if (this.hist.length > 80) this.hist.shift(); }
    c.fillStyle = '#d9ae72'; c.fillRect(0, 0, W, H); const s = this.sample(t - (e.solo ? 60 : 110)); c.save(); c.translate(ox, oy); c.scale(k, k);
    this.ground(c, T); if (!s) { c.restore(); return; }
    const L = []; for (const o of this.map) L.push([o[0] === 'palm' ? o[2] : o[2] + o[4] / 2 - (o[0] === 'tank' ? 10 : 6), () => o[0] === 'palm' ? palm(c, o[1], o[2], T) : thing(c, o, T)]);
    for (const [k2, x, y] of this.O) { const id = `${k2},${x},${y}`; if (!this.seen.has(id)) this.seen.set(id, t); const q = back(clamp((t - this.seen.get(id)) / 260, 0, 1)); L.push([y - (k2 === 2 ? 40 : 0), () => { c.fillStyle = 'rgba(70,35,10,.25)'; ell(c, x + 2, y + 2, k2 === 1 ? 15 : 13, k2 === 1 ? 6 : 5); c.fill(); c.save(); c.translate(x, y - (k2 === 1 ? 11 + Math.abs(Math.sin(T * 3 + x)) * 4 : 1)); c.scale(q, q); k2 === 1 ? crate(c, .95, T + x) : peel(c); c.restore(); }]); }
    const pos = new Map();
    for (const [id, x0, y0, d0, st, fl] of s.P) {
      const sham = fl & 2, mine = id === e.me && this.me && this.role === 'run', x = mine ? this.me.x : x0, y = mine ? this.me.y : y0, d = mine ? this.d : d0, stun = mine ? t < this.stun : st, w = e.who(id), carry = s.S[2] === id && this.by === id, run = !!d && !stun && t > 0; if (d) { const fx = DIR[d][0]; if (Math.abs(fx) > .2) this.fl[id] = fx < 0; } pos.set(id, [x, y, carry, sham]); const quick = mine ? t < this.fast : fl & 1;
      if (run && Math.random() < dt * (quick ? 34 : 9)) this.dust.push({ x: x + (Math.random() - .5) * 6, y: y + 2, a: 0 });
      if (sham && !stun) { // متنكر: الكل يشوفه خروف، وهو يشوف حلقته واسمه
        L.push([y, () => { c.fillStyle = 'rgba(70,35,10,.28)'; ell(c, x, y + 1, 15, 6); c.fill(); if (id === e.me) { c.strokeStyle = '#fff'; c.lineWidth = 2.6; ell(c, x, y + 1, 18 + Math.sin(T * 6), 8); c.stroke(); } c.save(); c.translate(x, y); lamb(c, T, run ? 'run' : 'walk', this.fl[id]); c.restore(); }]); continue;
      }
      L.push([y, () => {
        c.fillStyle = 'rgba(70,35,10,.28)'; ell(c, x, y + 1, 13, 5.5); c.fill(); if (quick && run) { const [a, b] = DIR[d]; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const o of [-9, 0, 9]) { const q = 16 + (Math.sin(T * 30 + o) + 1) * 5; c.beginPath(); c.moveTo(x - a * 13 - b * o, y - 18 - b * 13 + a * o); c.lineTo(x - a * (13 + q) - b * o, y - 18 - b * (13 + q) + a * o); c.stroke(); } } if (id === e.me) { c.strokeStyle = '#fff'; c.lineWidth = 2.6; ell(c, x, y + 1, 17 + Math.sin(T * 6), 7.6); c.stroke(); }
        c.save(); c.translate(x, y); if (stun) { c.translate(0, -4); c.rotate(this.fl[id] ? 1.2 : -1.2); c.translate(0, 8); } man(c, w.l, T, run, stun ? 'wet' : carry ? 'yay' : this.by && this.by !== id ? 'grip' : 'idle', carry, this.fl[id]); c.restore();
        if (carry) { c.save(); c.translate(x, y - 52 + Math.sin(T * 17) * 1.5); c.scale(.92, .92); lamb(c, T, 'kick', !this.fl[id]); c.restore(); }
        if (stun) for (let i = 0; i < 3; i++) { const a = T * 6 + i * TAU / 3; c.fillStyle = '#ffd400'; star(c, x + Math.cos(a) * 15, y - 26 + Math.sin(a) * 5, 4.4); }
      }]);
    }
    if (!this.by || s.S[2] === 0) { const [x, y, , d, tired, hop] = s.S, fx = DIR[d] ? DIR[d][0] : 0; if (Math.abs(fx) > .2) this.sf = fx < 0; if (hop && !this.hp) this.hp = t; if (!hop) this.hp = 0; const z = this.hp ? Math.sin(clamp((t - this.hp) / 420, 0, 1) * Math.PI) * 30 : 0, moving = this.lx === undefined ? 0 : Math.hypot(x - this.lx, y - this.ly) / Math.max(dt, .001); this.lx = x; this.ly = y; L.push([y, () => { c.fillStyle = 'rgba(70,35,10,.28)'; ell(c, x, y + 1, 15, 6); c.fill(); c.save(); c.translate(x, y - z); lamb(c, T, tired ? 'walk' : moving > 75 || hop ? 'run' : 'walk', this.sf); c.restore(); if (tired) { c.fillStyle = '#7fd8ff'; for (let i = 0; i < 3; i++) { const q = (T * 1.7 + i / 3) % 1; ell(c, x + (this.sf ? -22 : 22) + i * 3 - 3, y - 34 + q * 16, 1.7, 2.8); c.fill(); } } }]); }
    for (const p of this.dust) { p.a += dt * 2.4; c.fillStyle = `rgba(255,240,210,${.55 * (1 - p.a)})`; ell(c, p.x, p.y - p.a * 5, 3 + p.a * 6, 2 + p.a * 4); c.fill(); } this.dust = this.dust.filter(p => p.a < 1);
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (this.call && t - this.call.t < YARD.call && s.S[6]) { const p = pos.get(this.call.id); if (p) { c.save(); c.translate(p[0], p[1] - 84 + Math.sin(T * 8) * 3); c.scale(.9, .9); clover(c, T); c.restore(); } }
    for (const [id, [x, y, cr, sham]] of pos) { if (sham && id !== e.me) continue; const w = e.who(id); tag(c, clamp(x, 28, YARD.w - 28), y - (cr ? 92 : 62), w.n, w.l, id === e.me ? 12.5 : 11, id === e.me); }
    if (this.role === 'run' || !e.solo) for (const [id, g] of this.got) { const p = pos.get(id); if (p && !(p[3] && id !== e.me)) bubble(c, g.k, p[0] + 20, p[1] - (p[2] ? 96 : 70), .62, (t - g.t) / 1000); }
    if (t > 0) for (const [id, [x, y, , sham]] of pos) if (sham && id !== e.me) this.arrow(c, x, y, T + 1); // السهم يخدعهم بعد
    if (!this.by && t > 0) { const [x, y] = s.S; this.arrow(c, x, y, T); }
    for (const w of this.words) { const a = (t - w.t) / 1000, p = w.id ? pos.get(w.id) : [s.S[0], s.S[1]]; if (a < 1.2 && p) shout(c, clamp(p[0], 70, YARD.w - 70), Math.max(26, p[1] - 96 - a * 18), w.s, 18, w.c, w.b, -.05, back(clamp(a * 5, 0, 1)) * (a > 1 ? 1 - (a - 1) * 5 : 1)); }
    c.restore(); this.bars(c, W, u, T);
    if (this.joy) { const j = this.joy; c.fillStyle = 'rgba(29,20,32,.22)'; ell(c, j.x0, j.y0, 52, 52); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.stroke(); const a = j.x - j.x0, b = j.y - j.y0, q = Math.hypot(a, b) || 1, m = Math.min(q, 40); ell(c, j.x0 + a / q * m, j.y0 + b / q * m, 24, 24); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); }
    else if (this.role === 'run' && t < 5000) { const q = (T * .8) % 1, X = W / 2, Y = H - 74 * u; c.fillStyle = 'rgba(29,20,32,.3)'; ell(c, X, Y, 44 * u, 44 * u); c.fill(); ell(c, X + Math.sin(q * TAU) * 22 * u, Y, 20 * u, 20 * u); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
  }
  arrow(c, x, y, T) { c.save(); c.translate(x, y - 50 + Math.sin(T * 7) * 4); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2.4; poly(c, [[-9, -8], [9, -8], [0, 5]]); c.fill(); c.stroke(); c.restore(); }
  bars(c, W, u, T) { // كم ثانية مع كل واحد
    const L = [...this.e.ids].sort((a, b) => (this.tot[b] || 0) - (this.tot[a] || 0)), n = L.length, gap = 6 * u, w = Math.min(92 * u, (W - 20 * u - gap * (n - 1)) / n), x0 = (W + (w * n + gap * (n - 1))) / 2, y = 64 * u;
    L.forEach((id, i) => {
      const p = this.e.who(id), v = (this.tot[id] || 0) / 10, x = x0 - (i + 1) * w - i * gap, on = this.by === id, me = id === this.e.me, h = 30 * u; c.fillStyle = me ? '#fff' : 'rgba(29,20,32,.78)'; rr(c, x, y, w, h, 15 * u); c.fill();
      const f = clamp(v / (YARD.win / 1000), 0, 1); if (f > .01) { c.save(); rr(c, x, y, w, h, 15 * u); c.clip(); c.fillStyle = TEAM[p.l]; c.globalAlpha = me ? .5 : .8; c.fillRect(x + w * (1 - f), y, w * f, h); c.restore(); }
      const wide = w > 58 * u; c.font = `800 ${(wide ? 17 : 12) * u}px Zain`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = me ? INK : '#fff'; c.fillText(Math.floor(v), x + (wide ? (w - 26 * u) / 2 : w / 2), wide ? y + h * .54 : y + h + 8 * u); face(c, wide ? x + w - 16 * u : x + w / 2, y + 13 * u + (on ? Math.sin(T * 14) * 2 : 0), 15 * u, p.l, on ? 'yay' : 'idle', T);
    });
  }
  ground(c, T) {
    c.fillStyle = '#e8c48b'; c.fillRect(0, 0, YARD.w, YARD.h); c.fillStyle = '#dcb375'; for (let i = 0; i < 34; i++) { const x = (i * 137.5) % 360, y = (i * 91.7) % 540; ell(c, x, y, 10 + (i * 7) % 17, 4 + (i * 3) % 6); c.fill(); }
    c.fillStyle = '#8d8794'; c.fillRect(0, 226, YARD.w, 78); c.fillStyle = '#a39dab'; c.fillRect(0, 226, YARD.w, 5); c.fillRect(0, 299, YARD.w, 5); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ffd400' : '#2b2433'; c.fillRect(i * 30, 221, 30, 5); c.fillRect(i * 30, 304, 30, 5); } c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 7; i++) c.fillRect(12 + i * 54, 263, 28, 4);
    c.fillStyle = '#c99b5e'; c.fillRect(0, 0, YARD.w, 15); c.fillStyle = '#f2dcb4'; for (let i = 0; i < 9; i++) { rr(c, i * 41 + 3, -4, 35, 14, 3); c.fill(); }
  }
}
function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
