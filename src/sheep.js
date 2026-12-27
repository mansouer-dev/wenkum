// «آخر سمبوسة»: رسم المجلس والمطاردة وتحكمها
import { TEAM, DEEP, TAU, clamp, lerp, out, back, ell, rr, poly, line, head, tag, shout, skin, face, note } from './art.js';
import { YARD, DIR, toDir, walk, pace, MAPS, T as K } from './core.js';
import { bubble, crate, oil, chili } from './tools.js';
import { samb, lantern, dish, dallah, cup, steam } from './food.js';
const INK = '#1d1420';

export function man(c, look, t, run, mood, carry, flip) { // الأقدام عند (0,0)
  const k = run ? Math.sin(t * 17 + look) : 0, w = TEAM[look], d = DEEP[look], s = skin(look); c.save(); if (flip) c.scale(-1, 1);
  for (const q of [-1, 1]) { const o = q * k * 7; line(c, [[q * 4, -12], [q * 4 + o, -3 - Math.max(0, q * k) * 5]], 6, d); ell(c, q * 4 + o + 1.5, -1.5 - Math.max(0, q * k) * 5, 4.6, 2.6); c.fillStyle = '#4a2f1d'; c.fill(); }
  c.beginPath(); c.moveTo(-9, -32); c.quadraticCurveTo(-12, -16, -11 - k * 1.5, -8); c.quadraticCurveTo(0, -4, 11 - k * 1.5, -8); c.quadraticCurveTo(12, -16, 9, -32); c.closePath(); c.fillStyle = w; c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-.8, -31, 1.6, 10);
  if (carry) { line(c, [[-8, -29], [-16, -40], [-11, -52]], 5.5, w); line(c, [[8, -29], [16, -40], [11, -52]], 5.5, w); ell(c, -11, -53, 3.2, 3.2); c.fillStyle = s; c.fill(); ell(c, 11, -53, 3.2, 3.2); c.fill(); }
  else if (run) { line(c, [[-8, -29], [-13 + k * 4, -21], [-7 + k * 8, -17]], 5.5, w); line(c, [[8, -29], [14, -25], [20 + k * 3, -30]], 5.5, w); ell(c, 21 + k * 3, -30.5, 3.2, 3.2); c.fillStyle = s; c.fill(); ell(c, -7 + k * 8, -16.5, 3.2, 3.2); c.fill(); }
  else { line(c, [[-8, -29], [-13, -19]], 5.5, w); line(c, [[8, -29], [13, -19]], 5.5, w); }
  c.translate(0, -43); c.scale(flip ? -.5 : .5, .5); head(c, look, mood, t); c.restore();
}
const sadu = (c, x, y, w, n, a, b) => { for (let i = 0; i < n; i++) { const q = w / n, X = x + (i + .5) * q; c.fillStyle = i % 2 ? a : b; poly(c, [[X - q * .46, y], [X, y - q * .46], [X + q * .46, y], [X, y + q * .46]]); c.fill(); } }; // معينات السدو
function thing(c, [k, x, y, w, h]) { // أغراض المجلس، مركزها (0,0)
  const sh = (a, b, f) => { c.fillStyle = 'rgba(30,5,15,.32)'; f ? ell(c, 4, 6, a, b) : rr(c, -a + 4, -b + 7, a * 2, b * 2, 9); c.fill(); };
  if (k === 'sofa') { // جلسة عربية، ظهرها للجدار الأقرب
    const v = h > w, L = v ? h : w, B = v ? w : h; sh(w / 2, h / 2); c.fillStyle = '#083f3b'; rr(c, -w / 2, -h / 2 + 3, w, h, 9); c.fill(); c.fillStyle = '#128074'; rr(c, -w / 2, -h / 2 - 4, w, h, 9); c.fill();
    c.save(); c.translate(0, -4); if (v) c.rotate(x < YARD.w / 2 ? -Math.PI / 2 : Math.PI / 2); else if (y > YARD.h / 2) c.rotate(Math.PI); c.fillStyle = '#0b5e55'; rr(c, -L / 2, -B / 2, L, B * .38, 8); c.fill(); sadu(c, -L / 2 + 5, -B / 2 + B * .19, L - 10, Math.round(L / 9), '#e8a91f', '#fff3d6'); const n = Math.round(L / 28); for (let i = 0; i < n; i++) { const X = -L / 2 + (i + .5) * L / n; rr(c, X - 9, B * -.06, 18, 15, 5); c.fillStyle = i % 2 ? '#e8a91f' : '#d8394c'; c.fill(); ell(c, X, B * -.06 + 7.5, 4, 3.4); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); } c.restore();
  } else if (k === 'suf') { // سفرة ممدودة
    sh(w / 2, h / 2); c.fillStyle = '#c9b48c'; rr(c, -w / 2, -h / 2 + 2, w, h, 4); c.fill(); c.fillStyle = '#fff7e6'; rr(c, -w / 2, -h / 2 - 2, w, h, 4); c.fill(); c.strokeStyle = '#2f7fc4'; c.lineWidth = 2; rr(c, -w / 2 + 3.5, -h / 2 + 1.5, w - 7, h - 7, 3); c.stroke(); c.fillStyle = '#e06a5a'; for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { ell(c, d * (w / 2 - 3.500), -h / 2 + 8 + i * (h - 16) / 5, 1.8, 1.8); c.fill(); }
    const D = (x < YARD.w / 2 ? [1, 3, 0] : [2, 1, 4]); D.forEach((d, i) => { c.save(); c.translate(i % 2 ? -4 : 4, (i - 1) * 29 - 3); dish(c, d, 14.5, i); c.restore(); }); for (const [a, b, d] of [[-14, -17, 5], [14, 15, 6]]) { c.save(); c.translate(a, b - 5); dish(c, d, 9, 0); c.restore(); }
  } else if (k === 'tbl') { sh(w / 2, h / 2, 1); ell(c, 0, 4, w / 2, h / 2 - 2); c.fillStyle = '#4a2512'; c.fill(); ell(c, 0, -3, w / 2, h / 2 - 2); c.fillStyle = '#9a5c2c'; c.fill(); ell(c, 0, -3, w * .41, h * .37); c.fillStyle = '#b87338'; c.fill(); c.save(); c.translate(-5, -21); dallah(c, .92); c.restore(); cup(c, 11, -2, .9); cup(c, 4, 6, .9); cup(c, -12, 5, .9); }
  else if (k === 'lamp') { const g = c.createRadialGradient(0, -6, 4, 0, -6, 40); g.addColorStop(0, 'rgba(255,214,110,.6)'); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.fillRect(-42, -46, 84, 84); ell(c, 3, 3, 16, 7); c.fillStyle = 'rgba(30,5,15,.35)'; c.fill(); c.save(); c.translate(0, -22); c.scale(1.42, 1.42); lantern(c, x < 150 ? '#d8394c' : x > 220 ? '#0e8a8a' : '#2f7fc4'); c.restore(); }
  else if (k === 'pot') { sh(w + 1, w * .8, 1); c.fillStyle = '#7c8798'; rr(c, -w - 5, -w + 1, w * 2 + 10, 6, 3); c.fill(); c.beginPath(); c.moveTo(-w, -w - 3); c.lineTo(w, -w - 3); c.lineTo(w - 1, w - 5); c.quadraticCurveTo(0, w + 4, -w + 1, w - 5); c.closePath(); c.fillStyle = '#aab4c2'; c.fill(); c.fillStyle = '#d5dce6'; rr(c, -w + 3, -w + 1, 5, w * 1.5, 2.5); c.fill(); ell(c, 0, -w - 3, w, 5.4); c.fillStyle = '#7c8798'; c.fill(); ell(c, 0, -w - 3, w - 2.4, 3.8); c.fillStyle = '#e2892b'; c.fill(); }
  else if (k === 'tv') { sh(w / 2, h / 2); c.fillStyle = '#5b3218'; rr(c, -w / 2, -h / 2 + 4, w, h - 2, 4); c.fill(); c.fillStyle = '#7d4a25'; rr(c, -w / 2, -h / 2, w, h - 8, 4); c.fill(); c.fillStyle = '#15131c'; rr(c, -40, -h / 2 - 32, 80, 44, 5); c.fill(); c.fillStyle = '#2f7fc4'; rr(c, -37, -h / 2 - 29, 74, 36, 3); c.fill(); face(c, -20, -h / 2 - 9, 10, 5, 'scream', 1); face(c, 21, -h / 2 - 9, 10, 0, 'smug', 1); c.fillStyle = '#fff'; c.font = '800 10px Zain'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('يتبع...', 0, -h / 2 - 21); c.fillStyle = '#4a2512'; for (const q of [-1, 1]) c.fillRect(q * w * .25 - 10, h / 2 - 9, 20, 3); }
}

export class SheepView {
  constructor(e) {
    this.e = e; this.role = e.ids.includes(e.me) ? 'run' : 'see'; this.map = MAPS[e.go.mi] || MAPS[0]; this.buf = []; this.words = []; this.dust = []; this.seq = 0; this.d = 0; this.hist = []; this.me = null; this.at = 0; this.by = 0; this.stun = -9e9; this.tot = {}; this.flash = 0; this.joy = null; this.sent = 0; this.fl = {}; this.got = new Map(); this.fast = -1e9; this.call = null; this.O = []; this.seen = new Map(); this.d0 = 1e9; this.d1 = 0; this.pic = []; this.ate = null; this.near = 0; this.hurt = -9e9;
  }
  help() { return 'اسحب إصبعك عشان تركض. امسك السمبوسة واهرب فيها، وخذ الفوانيس'; }
  used(k) { if (k === K.shoe) this.fast = this.e.t() + YARD.fast; }
  pointer(k, x, y) {
    if (this.role !== 'run') return; if (k === 'down') this.joy = { x0: x, y0: y, x, y }; if (k === 'move' && this.joy) { this.joy.x = x; this.joy.y = y; const a = x - this.joy.x0, b = y - this.joy.y0, q = Math.hypot(a, b); if (q > 52) { this.joy.x0 = x - a / q * 52; this.joy.y0 = y - b / q * 52; } } if (k === 'up') this.joy = null;
    const j = this.joy; this.go(j && Math.hypot(j.x - j.x0, j.y - j.y0) > 9 ? toDir(j.x - j.x0, j.y - j.y0) : 0);
  }
  go(d) { const t = this.e.t(); if (d === this.d) return; if (d && this.d && t - this.sent < 60) { this.want = d; return; } this.want = null; this.d = d; this.sent = t; this.e.send({ d, s: ++this.seq }); }
  event(e) {
    const t = this.e.t(), k = e[0], n = id => this.e.who(id).n;
    if (k === 'g') { this.by = e[1]; if (e[1] === this.e.me) { this.at = t; this.e.buzz(50); } if (e[2] === this.e.me) this.stun = t + YARD.rob; note(this, e[2] ? [`${n(e[1])} خطف اللقمة من ${n(e[2])}`, `${n(e[2])} فتح فمه وخطفوها منه`] : [`${n(e[1])} معه آخر سمبوسة`, `${n(e[1])} يقول: هذي نصيبي`]); this.words.push({ id: e[1], s: e[2] ? `خطفها من ${n(e[2])}!` : 'مسكها!', c: '#fff', b: DEEP[this.e.who(e[1]).l], t }); this.e.snd.play(e[2] ? 'steal' : 'grab2'); }
    if (k === 'k') { this.by = 0; if (e[1] === this.e.me) this.stun = t + (e[3] === 2 ? 350 : YARD.ouch); if (!e[2] && !e[3]) note(this, [`حارّة! نفّخ يا ${n(e[1])}`, `${n(e[1])} حرقته السمبوسة`, 'توها طالعة من القلاية!']); if (e[2] === this.e.me) this.stun = t + 420; if (e[3] !== 1) this.words.push({ id: e[1], s: e[3] === 2 ? 'شمّت الشطة!' : e[2] ? 'انفلتت منهم!' : 'حارّة حارّة!', c: '#ffd400', b: '#a81515', t }); this.e.snd.play('kick'); }
    if (k === 'T') { this.got.set(e[1], { k: e[2], t }); if (e[1] === this.e.me) this.e.snd.play('up'); }
    if (k === 'U') { const w = { [K.bar]: ['شطة!', '#fff', '#a81515'], [K.shoe]: ['قهوة!', '#ffe9a8', '#5b3218'], [K.peel]: ['كب زيت!', '#ffd400', '#7a4a00'] }[e[2]]; if (w && !(e[2] === K.bar && this.words.some(x => x.s === 'شمّت الشطة!' && t - x.t < 120))) this.words.push({ id: e[1], s: w[0], c: w[1], b: w[2], t }); if (e[2] === K.bar) this.call = { id: e[1], t }; if (e[1] === this.e.me && e[2] === K.mask) this.words.push({ id: e[1], s: 'صرت سمبوسة!', c: '#fff', b: '#a65a10', t }); this.e.snd.play('use'); }
    if (k === 'V') { if (e[1] === this.e.me) { this.stun = t + 1000; this.fast = 0; this.e.buzz([60, 40, 60]); } note(this, [`${n(e[1])} تزحلق بزيت القلاية`, `${n(e[2])} كب الزيت وسوّى نفسه ما يدري`]); this.words.push({ id: e[1], s: e[1] === this.e.me ? `زيت من ${n(e[2])}!` : 'زلق!', c: '#ffd400', b: '#7a4a00', t }); this.e.snd.play('slip'); }
    if (k === 't') this.words.push({ id: 0, s: 'تعبت!', c: '#c9ff5c', b: '#14532d', t }); if (k === 'w') { this.ate = { id: e[1], t }; note(this, `${n(e[1])} أكل آخر سمبوسة!`, 1); this.e.snd.play('win'); }
    if (k === 'L') { this.d0 = e[1]; this.d1 = e[2]; note(this, ['من طفّى اللمبات؟', 'طفت الكهرباء! دوروا عيونها'], 1); this.e.snd.play('swell'); }
    if (this.words.length > 5) this.words.shift();
  }
  snap(s) {
    this.buf.push(s); if (this.buf.length > 12) this.buf.shift(); this.by = s[1][2]; const r = s[2].find(p => p[0] === this.e.me); for (const p of s[2]) this.tot[p[0]] = p[5]; this.O = s[3] || []; if (r) this.e.tool(r[7]); if (this.by && !this.near && (this.tot[this.by] || 0) > 135) { this.near = 1; note(this, `${this.e.who(this.by).n} باقي له لقمة وحدة!`, 1); }
    if (!r) return; const x = r[1] / 4, y = r[2] / 4; if (!this.me) { this.me = { x, y }; return; }
    const T = s[0] - this.e.lag(); let h = null; for (let i = this.hist.length - 1; i >= 0; i--) if (this.hist[i][0] <= T) { h = this.hist[i]; break; } h ||= this.hist[0]; if (!h) return;
    const dx = x - h[1], dy = y - h[2], q = Math.hypot(dx, dy); if (q > 70 || r[4]) { this.me.x += (x - this.me.x) * (q > 70 ? 1 : .3); this.me.y += (y - this.me.y) * (q > 70 ? 1 : .3); this.hist = []; } else if (q > 1.5) { const f = .16; this.me.x += dx * f; this.me.y += dy * f; for (const p of this.hist) { p[1] += dx * f; p[2] += dy * f; } }
  }
  hud() { const t = this.e.t(); return { left: Math.max(0, YARD.len - t), txt: t > YARD.dbl ? 'الثانية بثنتين!' : `الهدف ${YARD.win / 1000} ثانية` }; }
  sample(t) { const b = this.buf; if (!b.length) return null; let i = b.length - 1; while (i > 0 && b[i][0] > t) i--; const a = b[i], z = b[Math.min(i + 1, b.length - 1)], f = a === z ? 0 : clamp((t - a[0]) / (z[0] - a[0] || 1), 0, 1), mix = (p, q) => Math.abs(p - q) > 240 ? q : lerp(p, q, f); return { S: [mix(a[1][0], z[1][0]) / 4, mix(a[1][1], z[1][1]) / 4, z[1][2], z[1][3], z[1][4], z[1][5], z[1][6]], P: z[2].map((p, j) => { const o = a[2][j]; return [p[0], mix(o[1], p[1]) / 4, mix(o[2], p[2]) / 4, p[3], p[4], p[8]]; }) }; }

  draw(c, W, H, dt) {
    const e = this.e, t = e.t(), T = t / 1000, u = Math.min(W / 390, H / 720), top = 98 * u, k = Math.min(W / YARD.w, (H - top - 18 * u) / YARD.h), ox = (W - YARD.w * k) / 2, oy = top + Math.max(0, (H - top - 18 * u - YARD.h * k) / 2); this.k = k;
    if (this.want && t - this.sent >= 60) this.go(this.want);
    let el = clamp((t - (this.mt ?? t)) / 1000, 0, .6); this.mt = t; // بالوقت الفعلي، مو بعدد الإطارات
    if (this.me && this.role === 'run') { if (t > this.stun && this.d && t > 0) { const [x, y] = DIR[this.d]; while (el > 0) { const q = Math.min(el, .03); walk(this.me, x, y, pace(this.by === e.me, t - this.at) * (t < this.fast ? YARD.dash : 1) * q, YARD.r, this.map); el -= q; } } this.hist.push([t, this.me.x, this.me.y]); if (this.hist.length > 80) this.hist.shift(); }
    if (t > YARD.dbl && !this.dbl) { this.dbl = t; note(this, 'الثانية الحين بثنتين!', 1); e.snd.play('up'); }
    c.fillStyle = '#4a1523'; c.fillRect(0, 0, W, H); const s = this.sample(t - (e.solo ? 60 : 110)); c.save(); c.translate(ox, oy); c.scale(k, k);
    const z0 = c.getTransform().a; if (this.zs !== z0) { this.zs = z0; this.pic = []; } this.art(c, 'g', 0, 0, YARD.w, YARD.h, x => this.ground(x)); if (!s) { c.restore(); return; }
    const L = []; this.map.forEach((o, i) => { const R = o[0] === 'lamp' || o[0] === 'pot', w = R ? 46 : o[3] / 2 + 16, h = R ? 46 : o[4] / 2 + 16; L.push([R ? o[2] : o[2] + o[4] / 2 - (o[0] === 'tbl' ? 10 : 6), () => { c.save(); c.translate(o[1], o[2]); this.art(c, i, -w, -h - 34, w * 2, h * 2 + 34, x => thing(x, o)); c.restore(); if (o[0] === 'pot') steam(c, o[1], o[2] - 20, 1.1, T + i); }]); });
    for (const [k2, x, y] of this.O) { const id = `${k2},${x},${y}`; if (!this.seen.has(id)) this.seen.set(id, t); const q = back(clamp((t - this.seen.get(id)) / 260, 0, 1)); L.push([y - (k2 === 2 ? 40 : 0), () => { if (k2 === 1) { c.fillStyle = 'rgba(30,5,15,.35)'; ell(c, x + 2, y + 2, 14, 6); c.fill(); } c.save(); c.translate(x, y - (k2 === 1 ? 11 + Math.abs(Math.sin(T * 3 + x)) * 4 : 1)); c.scale(q, q); k2 === 1 ? crate(c, .95, T + x) : oil(c); c.restore(); }]); }
    const pos = new Map();
    for (const [id, x0, y0, d0, st, fl] of s.P) {
      const sham = fl & 2, mine = id === e.me && this.me && this.role === 'run', x = mine ? this.me.x : x0, y = mine ? this.me.y : y0, d = mine ? this.d : d0, stun = mine ? t < this.stun : st, w = e.who(id), carry = s.S[2] === id && this.by === id, run = !!d && !stun && t > 0; if (d) { const fx = DIR[d][0]; if (Math.abs(fx) > .2) this.fl[id] = fx < 0; } pos.set(id, [x, y, carry, sham]); const quick = mine ? t < this.fast : fl & 1;
      if (run && Math.random() < dt * (quick ? 34 : 9)) this.dust.push({ x: x + (Math.random() - .5) * 6, y: y + 2, a: 0 });
      if (sham && !stun) { // متنكر: يشوفونه سمبوسة، بس شنبه يفضحه للي ينتبه
        L.push([y, () => { c.fillStyle = 'rgba(30,5,15,.36)'; ell(c, x, y + 1, 15, 6); c.fill(); if (id === e.me) { c.strokeStyle = '#fff'; c.lineWidth = 2.6; ell(c, x, y + 1, 18 + Math.sin(T * 6), 8); c.stroke(); } c.save(); c.translate(x, y); samb(c, T, run ? 'run' : 'walk', this.fl[id], 1); c.restore(); }]); continue;
      }
      L.push([y, () => {
        c.fillStyle = 'rgba(30,5,15,.36)'; ell(c, x, y + 1, 13, 5.5); c.fill(); if (quick && run) { const [a, b] = DIR[d]; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const o of [-9, 0, 9]) { const q = 16 + (Math.sin(T * 30 + o) + 1) * 5; c.beginPath(); c.moveTo(x - a * 13 - b * o, y - 18 - b * 13 + a * o); c.lineTo(x - a * (13 + q) - b * o, y - 18 - b * (13 + q) + a * o); c.stroke(); } } if (id === e.me) { c.strokeStyle = '#fff'; c.lineWidth = 2.6; ell(c, x, y + 1, 17 + Math.sin(T * 6), 7.6); c.stroke(); }
        c.save(); c.translate(x, y); if (stun) { c.translate(0, -4); c.rotate(this.fl[id] ? 1.2 : -1.2); c.translate(0, 8); } man(c, w.l, T, run, stun ? 'wet' : carry ? 'yay' : this.by && this.by !== id ? 'grip' : 'idle', carry, this.fl[id]); c.restore();
        if (carry) { const j = Math.abs(Math.sin(T * 9)); c.save(); c.translate(x + Math.sin(T * 9) * 5, y - 50 - j * 9); c.scale(.92, .92); samb(c, T, 'kick', !this.fl[id]); c.restore(); steam(c, x, y - 92 - j * 9, 1, T); } // تحرق يده وينططها
        if (stun) for (let i = 0; i < 3; i++) { const a = T * 6 + i * TAU / 3; c.fillStyle = '#ffd400'; star(c, x + Math.cos(a) * 15, y - 26 + Math.sin(a) * 5, 4.4); }
      }]);
    }
    if (!this.by || s.S[2] === 0) { const [x, y, , d, tired, hop] = s.S, fx = DIR[d] ? DIR[d][0] : 0; if (Math.abs(fx) > .2) this.sf = fx < 0; if (hop && !this.hp) this.hp = t; if (!hop) this.hp = 0; const z = this.hp ? Math.sin(clamp((t - this.hp) / 420, 0, 1) * Math.PI) * 30 : 0, moving = this.lx === undefined ? 0 : Math.hypot(x - this.lx, y - this.ly) / Math.max(dt, .001); this.lx = x; this.ly = y; L.push([y, () => { c.fillStyle = 'rgba(30,5,15,.36)'; ell(c, x, y + 1, 15, 6); c.fill(); c.save(); c.translate(x, y - z); samb(c, T, tired ? 'walk' : moving > 75 || hop ? 'run' : 'walk', this.sf); c.restore(); if (!tired) steam(c, x, y - z - 46, .8, T); if (tired) { c.fillStyle = '#7fd8ff'; for (let i = 0; i < 3; i++) { const q = (T * 1.7 + i / 3) % 1; ell(c, x + (this.sf ? -22 : 22) + i * 3 - 3, y - 34 + q * 16, 1.7, 2.8); c.fill(); } } }]); }
    for (const p of this.dust) { p.a += dt * 2.4; c.fillStyle = `rgba(255,240,210,${.55 * (1 - p.a)})`; ell(c, p.x, p.y - p.a * 5, 3 + p.a * 6, 2 + p.a * 4); c.fill(); } this.dust = this.dust.filter(p => p.a < 1);
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); const dark = this.night(c, t, T, s, pos);
    if (this.call && t - this.call.t < YARD.call && s.S[6]) { const p = pos.get(this.call.id); if (p) { c.save(); c.translate(p[0], p[1] - 84 + Math.sin(T * 8) * 3); c.scale(.9, .9); chili(c, T); c.restore(); } }
    for (const [id, [x, y, cr, sham]] of pos) { if ((sham || dark) && id !== e.me) continue; const w = e.who(id); tag(c, clamp(x, 28, YARD.w - 28), y - (cr ? 92 : 62), w.n, w.l, id === e.me ? 12.5 : 11, id === e.me); }
    if (this.role === 'run' || !e.solo) for (const [id, g] of this.got) { const p = pos.get(id); if (p && !(p[3] && id !== e.me)) bubble(c, g.k, p[0] + 20, p[1] - (p[2] ? 96 : 70), .62, (t - g.t) / 1000); }
    if (t > 0 && !dark) for (const [id, [x, y, , sham]] of pos) if (sham && id !== e.me) this.arrow(c, x, y, T + 1); // السهم يخدعهم بعد
    if (!this.by && t > 0 && !dark) { const [x, y] = s.S; this.arrow(c, x, y, T); }
    for (const w of this.words) { const a = (t - w.t) / 1000, p = w.id ? pos.get(w.id) : [s.S[0], s.S[1]]; if (a < 1.2 && p) shout(c, clamp(p[0], 70, YARD.w - 70), Math.max(26, p[1] - 96 - a * 18), w.s, 18, w.c, w.b, -.05, back(clamp(a * 5, 0, 1)) * (a > 1 ? 1 - (a - 1) * 5 : 1)); }
    c.restore(); this.bars(c, W, u, T); if (this.dbl && t - this.dbl < 1500) shout(c, W / 2, H * .46, 'الثانية بثنتين!', 38 * u, '#ffd400', '#a81515', -.05, back(clamp((t - this.dbl) / 250, 0, 1))); if (this.ate) shout(c, W / 2, H * .44, `${e.who(this.ate.id).n} أكلها!`, 44 * u, '#ffd400', '#a81515', -.05, back(clamp((t - this.ate.t) / 250, 0, 1)));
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
  art(c, k, x, y, w, h, f) { // الأشياء الثابتة نرسمها مرة وحدة بصورة، عشان الجوال الضعيف
    let p = this.pic.find(p => p.k === k); if (!p) { const q = document.createElement('canvas'), z = Math.min(this.zs, 4); q.width = Math.ceil(w * z); q.height = Math.ceil(h * z); const g = q.getContext('2d'); g.scale(z, z); g.translate(-x, -y); g.direction = 'rtl'; f(g); p = { k, q }; this.pic.push(p); } c.drawImage(p.q, x, y, w, h);
  }
  night(c, t, T, s, pos) { // طفت اللمبات: ما تشوف إلا حولك، وعيونهم تلمع
    const a = Math.min(clamp((t - this.d0) / 220, 0, 1), clamp((this.d1 - t) / 320, 0, 1)); if (a <= 0) return 0; const m = this.role === 'run' && this.me ? this.me : { x: s.S[0], y: s.S[1] }, g = c.createRadialGradient(m.x, m.y - 14, 34, m.x, m.y - 14, 112); g.addColorStop(0, 'rgba(12,6,30,0)'); g.addColorStop(1, `rgba(12,6,30,${.95 * a})`); c.fillStyle = g; c.fillRect(-60, -4, YARD.w + 120, YARD.h + 60);
    const eye = (x, y, d, r) => { const b = Math.sin(T * 2.3 + x * .05) > .96 ? .15 : 1; for (const q of [-1, 1]) { ell(c, x + q * d, y, r, r * 1.12 * b); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); ell(c, x + q * d + .8, y + .3, r * .45, r * .5 * b); c.fillStyle = INK; c.fill(); } };
    for (const [id, [x, y, cr, sham]] of pos) if (id !== this.e.me) eye(x, y - (sham ? 23 : 45), sham ? 5.2 : 4.6, sham ? 4.4 : 2.9); const o = this.by ? pos.get(this.by) : [s.S[0], s.S[1]]; if (o) eye(o[0], o[1] - (this.by ? 76 : 23), 5.2, 4.6); return a > .5;
  }
  ground(c) { // سجادة المجلس، والمساند على الجدار
    c.fillStyle = '#7d1d30'; c.fillRect(0, 0, YARD.w, YARD.h); c.strokeStyle = '#91283e'; c.lineWidth = 3; for (let y = 60; y < 520; y += 56) for (let x = 34 + (y / 56 % 2) * 28; x < 350; x += 56) { poly(c, [[x, y - 17], [x + 17, y], [x, y + 17], [x - 17, y]]); c.stroke(); c.fillStyle = '#8b2439'; ell(c, x, y, 5, 5); c.fill(); }
    c.fillStyle = '#2a0c18'; c.fillRect(0, 14, YARD.w, 17); c.fillRect(0, 523, YARD.w, 17); for (const x of [0, 347]) c.fillRect(x, 14, 13, 526); sadu(c, 0, 22.5, YARD.w, 24, '#fff3d6', '#e8a91f'); sadu(c, 0, 531.5, YARD.w, 24, '#fff3d6', '#e8a91f'); for (const x of [6.5, 353.5]) for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? '#d8394c' : '#fff3d6'; poly(c, [[x - 4.6, 39 + i * 15.6], [x, 33 + i * 15.6], [x + 4.6, 39 + i * 15.6], [x, 45 + i * 15.6]]); c.fill(); }
    c.fillStyle = '#0b5e55'; c.fillRect(0, -4, YARD.w, 18); for (let i = 0; i < 9; i++) { rr(c, i * 40.4 + 2, -7, 35, 18, 5); c.fillStyle = i % 2 ? '#e8a91f' : '#128074'; c.fill(); }
  }
}
function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
