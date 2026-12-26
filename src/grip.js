// «تمسّك»: رسم موزة البحر وتحكمها
import { TEAM, DEEP, TAU, clamp, lerp, out, ell, rr, poly, line, head, tag, shout, skin } from './art.js';
import { MOVES, GRIP } from './core.js';
const WORD = { R: 'يمييين!', L: 'يساااار!', B: 'بريييك!', W: 'موجة!' };
const INK = '#1d1420';

export function body(c, look, pose, mood, t) { // جالس على الموزة: نقطة الجلوس (0,0)
  const s = skin(look), w = '#fdfbf6', sh = '#dfe3e6', col = TEAM[look], dk = DEEP[look], k = Math.sin(t * 9 + look);
  // الرجول
  for (const d of [-1, 1]) { line(c, [[d * 11, -8], [d * 31, 2], [d * 34, 24]], 15, d < 0 ? sh : w); line(c, [[d * 34, 22], [d * 34.5, 33]], 9, s); ell(c, d * 37, 36, 8.5, 5); c.fillStyle = s; c.fill(); }
  // الجسم والسترة
  c.beginPath(); c.moveTo(-19, -54); c.quadraticCurveTo(-23, -20, -19, 3); c.quadraticCurveTo(0, 9, 19, 3); c.quadraticCurveTo(23, -20, 19, -54); c.closePath(); c.fillStyle = w; c.fill();
  c.beginPath(); c.moveTo(-18, -57); c.quadraticCurveTo(-25, -34, -21, -9); c.quadraticCurveTo(0, -4, 21, -9); c.quadraticCurveTo(25, -34, 18, -57); c.quadraticCurveTo(0, -46, -18, -57); c.closePath(); c.fillStyle = col; c.fill();
  c.fillStyle = dk; c.fillRect(-1.6, -51, 3.2, 45); c.fillStyle = '#fff'; rr(c, -21.5, -36, 43, 5.5, 2); c.fill(); rr(c, -20.5, -20, 41, 5.5, 2); c.fill(); c.fillStyle = INK; rr(c, -6, -37, 12, 7.5, 2.5); c.fill(); rr(c, -6, -21, 12, 7.5, 2.5); c.fill();
  // اليدين
  const arm = (d, ex, ey, hx, hy) => { line(c, [[d * 18, -49], [d * ex, ey], [hx, hy]], 11.5, w); ell(c, hx, hy, 6.8, 6.8); c.fillStyle = s; c.fill(); };
  const top = () => { c.save(); c.translate(0, -80); head(c, look, mood, t); c.restore(); };
  if (pose === 'grip') { top(); arm(-1, 32, -26, -8, 1); arm(1, 32, -26, 8, 1); }
  else if (pose === 'air') { arm(-1, 34, -72 + k * 3, -33 - k * 5, -104); arm(1, 34, -72 - k * 3, 33 - k * 5, -104); top(); }
  else if (pose === 'one') { top(); arm(-1, 32, -26, -7, 1); arm(1, 36, -66 - k * 3, 37 - k * 6, -98); }
  else { top(); arm(-1, 33, -30, -21, -6); arm(1, 33, -30, 21, -6); }
}
function boat(c, look, mood, t, arm, tilt) { // القارب من ورا، والسواق لاف علينا
  c.save(); c.rotate(tilt);
  c.fillStyle = '#d9402f'; c.beginPath(); c.moveTo(-86, -6); c.quadraticCurveTo(0, -22, 86, -6); c.lineTo(74, 44); c.quadraticCurveTo(0, 60, -74, 44); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-90, -20); c.quadraticCurveTo(0, -38, 90, -20); c.lineTo(85, 6); c.quadraticCurveTo(0, -9, -85, 6); c.closePath(); c.fill();
  c.save(); c.translate(-10, -34); // السواق
  const s = skin(look); c.beginPath(); c.moveTo(-23, 26); c.quadraticCurveTo(-26, -22, -17, -30); c.lineTo(17, -30); c.quadraticCurveTo(26, -22, 23, 26); c.closePath(); c.fillStyle = '#fdfbf6'; c.fill(); c.fillStyle = TEAM[look]; c.beginPath(); c.moveTo(-18, -31); c.quadraticCurveTo(-25, -10, -23, 14); c.quadraticCurveTo(0, 19, 23, 14); c.quadraticCurveTo(25, -10, 18, -31); c.quadraticCurveTo(0, -21, -18, -31); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-23, -8, 46, 5);
  const A = arm || 0; line(c, [[18, -22], [34, -34 - A * 10], [40 + A * 6, -54 - A * 14]], 11, '#fdfbf6'); ell(c, 41 + A * 6, -58 - A * 14, 7, 7); c.fillStyle = s; c.fill(); line(c, [[-18, -22], [-32, -4], [-26, 14]], 11, '#fdfbf6');
  c.translate(0, -56); head(c, look, mood, t); c.restore();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-90, -12); c.quadraticCurveTo(0, -30, 90, -12); c.lineTo(88, -4); c.quadraticCurveTo(0, -21, -88, -4); c.closePath(); c.fill();
  c.fillStyle = '#2b2f3a'; rr(c, 34, -40, 34, 40, 9); c.fill(); c.fillStyle = '#ffd21f'; c.fillRect(34, -26, 34, 6); c.fillStyle = '#2b2f3a'; rr(c, 43, -4, 16, 40, 4); c.fill();
  c.restore();
}

export class GripView {
  constructor(e) {
    this.e = e; this.ms = []; this.R = new Map(e.ids.map((id, i) => [id, { id, i, st: 0, g: 100, h: 0, on: 0, c: 0, by: 0, fly: null, ht: 0 }])); this.fuel = 100; this.free = 0; this.sp = []; this.drops = []; this.words = []; this.hold = 0; this.g = 100; this.lt = 0; this.shake = 0; this.dash = Array.from({ length: 46 }, (_, i) => [((i * 73) % 97) / 97 * 2 - 1, ((i * 41) % 89) / 89]); this.tap = 0; this.fool = -9e9; this.role = e.me === e.sp ? 'drive' : this.R.has(e.me) ? 'ride' : 'see';
    if (this.role === 'drive') { const b = (k, t, s, cls) => e.btn(k, t, s, () => { e.send({ a: k }); e.snd.play('tick'); }, cls); this.btn = { R: b('R', 'يمين', 'right'), W: b('W', 'موجة', 'wave'), L: b('L', 'يسار', 'left'), F: b('F', 'وهمة', 'fake', 'alt'), B: b('B', 'بريك', 'stop') }; }
    if (this.role === 'ride') this.cut = e.btn('K', 'افلته!', 'cut', () => { e.send({ k: 1 }); e.snd.play('tick'); }, 'cut');
    if (this.cut) this.cut.hidden = true;
  }
  help() { return this.role === 'drive' ? 'طيّحهم بالبحر! والوهمة تخليهم يتعبون' : 'اضغط مطوّل تتمسك، وفك ترتاح'; }
  press(d) {
    const r = this.R.get(this.e.me); if (this.role !== 'ride' || !r || r.st === 2) return;
    if (r.st === 1) { if (d) { this.e.send({ p: 1 }); this.tap = 1; this.e.snd.play('tap'); } return; }
    if (d === this.hold) return; this.hold = d; this.ht = this.e.t(); this.e.send({ h: d }); if (d) this.e.snd.play('grab');
  }
  event(e) {
    const t = this.e.t(), who = id => this.e.who(id), k = e[0];
    if (k === 'm') { const m = { n: e[1], k: e[2], f: e[3], t: e[4], hit: e[5], end: e[6], auto: e[7] }; this.ms.push(m); if (this.ms.length > 4) this.ms.shift(); this.free = m.end + 240; this.e.snd.play(m.k === 'W' ? 'swell' : m.k === 'B' ? 'horn2' : 'horn'); }
    if (k === 'h') { const r = this.R.get(e[1]); if (!r) return; r.st = 1; r.on = e[2]; r.ht = t; if (e[1] === this.e.me) { this.hold = 0; this.e.buzz(60); } this.word(e[1], e[2] > 0 ? 'امسكنيي!' : 'الذيل!', '#fff', '#0b5c86'); this.e.snd.play('slip'); }
    if (k === 'u') { const r = this.R.get(e[1]); if (!r) return; r.st = 0; r.on = 0; this.word(e[1], 'رجع!', '#c9ff5c', '#14532d'); this.e.snd.play('up'); }
    if (k === 'f') { const r = this.R.get(e[1]); if (!r) return; const p = this.pos?.get(e[1]) || { x: this.W / 2, y: this.H / 2, s: 1 }; r.st = 2; r.on = 0; r.fly = { t, x: p.x, y: p.y, s: p.s, d: (this.lastDir || 1), r: Math.random() * 2 - 1 }; if (e[1] === this.e.me) { this.hold = 0; this.e.buzz([80, 60, 120]); } this.shake = 1; this.word(e[1], e[2] === 'k' ? `${who(e[3]).n} فلته!` : e[2] === 'c' ? 'سحبه معه!' : 'طاااح!', '#ffd400', '#a81515'); this.e.snd.play('scream'); setTimeout(() => this.e.snd.play('splash'), 520); }
  }
  snap(s) { for (const [id, st, g, h, on, c, by] of s[2]) { const r = this.R.get(id); if (!r) continue; if (r.st !== 2) r.st = st; r.g = g; r.h = h; r.on = on; r.c = c; r.by = by; } this.fuel = s[1]; }
  word(id, s, col, edge) { this.words.push({ id, s, col, edge, t: this.e.t() }); if (this.words.length > 5) this.words.shift(); }
  hud() { const up = [...this.R.values()].filter(r => r.st < 2).length; return { left: Math.max(0, GRIP.len - this.e.t()), txt: `على الموزة ${up} من ${this.R.size}` }; }

  draw(c, W, H, dt) {
    const e = this.e, t = e.t(), T = t / 1000, u = Math.min(W / 390, H / 720), n = this.R.size; this.W = W; this.H = H;
    // حركة الموزة الحين
    const m = [...this.ms].reverse().find(m => t >= m.t && t < m.end + 700); let sw = Math.sin(T * 1.7) * .05, bump = 0, brk = 0, tele = null, ant = 0;
    if (m) {
      const p = (t - m.hit) / (m.end - m.hit), q = clamp((t - m.t) / (m.hit - m.t), 0, 1), d = m.k === 'R' ? 1 : -1; if (t < m.hit) tele = { m, q };
      const amp = p <= 0 ? 0 : m.f ? 0 : p < 1 ? Math.sin(p * Math.PI * .8) : .59 * Math.exp(-(p - 1) * 3.2) * Math.cos((p - 1) * 5);
      if (m.k === 'R' || m.k === 'L') { sw += amp * d * .62; ant = p <= 0 ? -q * d * .07 : 0; if (p > 0) this.lastDir = d; } else if (m.k === 'B') brk = amp; else bump = p > 0 && p < 1.25 ? Math.sin(clamp(p, 0, 1.25) / 1.25 * Math.PI) : 0;
      if (p > 0 && p < .12 && !m.f && !m.sh) { m.sh = 1; this.shake = .7; e.snd.play('whoosh'); if (m.f) this.fool = t; }
      if (m.f && p > 0 && !m.fo) { m.fo = 1; this.fool = t; this.e.snd.play('haha'); }
    }
    sw += ant; this.shake = Math.max(0, this.shake - dt * 2.6); const sk = e.calm ? 0 : this.shake * this.shake * 9;
    c.save(); c.translate(Math.sin(t * .09) * sk, Math.cos(t * .11) * sk);
    const hy = H * .2, vx = W * (.8 - sw * .42), roll = sw * .07;
    // السما والأفق
    c.save(); c.translate(W / 2, hy); c.rotate(roll); c.translate(-W / 2, -hy);
    let g = c.createLinearGradient(0, -40, 0, hy); g.addColorStop(0, '#41b9f2'); g.addColorStop(1, '#c9f1ff'); c.fillStyle = g; c.fillRect(-60, -80, W + 120, hy + 90);
    c.fillStyle = '#fff3b0'; ell(c, W * .2 - sw * 40, hy * .5, 25 * u, 25 * u); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, s] of [[.52, .42, 1], [.9, .66, .7], [.05, .8, .55]]) { const X = ((x * W - T * 3 * s - sw * 60) % (W + 120) + W + 120) % (W + 120) - 60; ell(c, X, hy * y, 30 * s * u, 9 * s * u); c.fill(); ell(c, X + 13 * s * u, hy * y - 6 * s * u, 15 * s * u, 9 * s * u); c.fill(); }
    c.fillStyle = '#8fc9dd'; const ox = -sw * 120; for (let i = 0; i < 17; i++) { const bw = (13 + (i * 7) % 11) * u, bh = (12 + (i * 29) % 31) * u, x = (i / 16) * (W + 80) - 40 + ox * .5; c.fillRect(x, hy - bh, bw, bh + 3); } // عمارات الكورنيش
    const fx = W * .36 + ox * .5; g = c.createLinearGradient(0, hy - 84 * u, 0, hy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.25, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); c.fillStyle = g; c.beginPath(); c.moveTo(fx - 3 * u, hy); c.quadraticCurveTo(fx - 2 * u, hy - 60 * u, fx + 3 * u, hy - 86 * u); c.quadraticCurveTo(fx + 15 * u, hy - 70 * u, fx + 13 * u, hy); c.closePath(); c.fill(); // نافورة جدة
    // البحر
    g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#54d6d9'); g.addColorStop(.28, '#17b2cd'); g.addColorStop(1, '#0a78ad'); c.fillStyle = g; c.fillRect(-60, hy, W + 120, H - hy + 60);
    c.lineCap = 'round'; const spd = brk ? .25 : 1; this.sea = (this.sea || 0) + dt * .34 * spd; // زبد يبعد عنا للأفق
    for (const [a, z0] of this.dash) { const z = ((z0 + this.sea) % 1), y = hy + (H - hy) * (1 - z) ** 2.1, k = (y - hy) / (H - hy), x = vx + (a * W * 1.7 - W * .55) * k; c.strokeStyle = `rgba(255,255,255,${.55 * Math.min(1, k * 5)})`; c.lineWidth = 1 + 3.4 * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x - vx) * .1 + 26 * k, y + (y - hy) * .035 + 1); c.stroke(); }
    for (let i = 0; i < 15; i++) { const z = (i / 15 + this.sea * .8) % 1, k = (1 - z) ** 2, y = hy + (H - hy) * k, x = vx + (((i * 53) % 31) / 31 * 2.4 - 1.5) * W * k; c.fillStyle = `rgba(255,255,255,${.1 * Math.min(1, k * 6)})`; ell(c, x, y, 92 * k + 6, 9 * k + 1); c.fill(); }
    c.restore();
    const by = H - 232 * u, bx = 74 * u; // القارب
    // أثر القارب
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 26; i++) { const z = (i / 26 + this.sea * 1.3) % 1, k = (1 - z) ** 1.8, y = lerp(hy, by + 34 * u, k), x = lerp(vx, bx + 34 * u, k), r = (4 + 21 * k) * u; ell(c, x + Math.sin(i * 7.1) * 24 * k * u, y, r, r * .45); c.fill(); }
    // منحنى الموزة من الخشم للذيل
    const N = 30, pts = [], Lt = (n > 4 ? 1.02 : .5 + .125 * n) * Math.min(W, 460 * u), y0 = H - 258 * u, x0 = 126 * u; let x = x0 + brk * -10 * u, y = y0 + brk * 14 * u, s = 1;
    for (let k = 0; k <= N; k++) { const f = k / N, lagT = sw * (.35 + .95 * f) + Math.sin(T * 2.2 - f * 2.4) * .035, a = -.76 - lagT * 1.02; s = lerp(1, .74, f); pts.push({ x, y: y - Math.sin(f * 5 - T * 4.4) * 3.2 * u - bump * Math.sin(clamp(f * 1.1 + .12, 0, 1) * Math.PI) * 62 * u, s, a }); const st = Lt / N * s * (1 - brk * .13); x += Math.cos(a) * st; y += Math.sin(a) * st; }
    const mx = Math.max(...pts.map(p => p.x)), lim = W - 34 * u; if (mx > lim) { const q = (lim - x0) / (mx - x0); for (const p of pts) p.x = x0 + (p.x - x0) * q; } pts.forEach((p, i) => { p.y += Math.sin(i / N * Math.PI) * 15 * u; });
    const at = f => { const q = clamp(f, 0, 1) * N, i = Math.min(N - 1, Math.floor(q)), z = q - i, a = pts[i], b = pts[i + 1]; return { x: lerp(a.x, b.x, z), y: lerp(a.y, b.y, z), s: lerp(a.s, b.s, z), a: a.a }; };
    // الحبل
    c.strokeStyle = '#f6f1e4'; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(bx + 34 * u, by + 4 * u); c.quadraticCurveTo((bx + x0) / 2 + 24 * u, by + 26 * u - brk * -20 * u, pts[0].x, pts[0].y + 4 * u); c.stroke();
    // ظل ورغوة تحت الموزة
    c.strokeStyle = 'rgba(4,60,100,.2)'; c.lineWidth = 44 * u; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x + 6 * u, p.y + (24 + bump * 26) * u * p.s) : c.moveTo(p.x + 6 * u, p.y + 24 * u)); c.stroke();
    if (bump < .4) { c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i <= 13; i++) { const p = at(i / 13), z = Math.sin(T * 13 + i * 2.4); ell(c, p.x - 18 * u * p.s + z * 3, p.y + 20 * u * p.s, (9 + z * 3) * u * p.s, 5 * u * p.s); c.fill(); ell(c, p.x + 20 * u * p.s - z * 3, p.y + 21 * u * p.s, (9 - z * 3) * u * p.s, 5 * u * p.s); c.fill(); } }
    // الموزة
    const prof = f => 31 * u * (f < .1 ? .42 + f * 5.8 : f > .9 ? .38 + (1 - f) * 6.2 : 1), side = (d, w) => pts.map((p, i) => { const f = i / N, v = prof(f) * p.s * w; return [p.x - Math.sin(p.a) * -v * d * .5 + 0, p.y + Math.cos(p.a) * v * d]; });
    const hull = (w, col) => { const a = side(1, w), b = side(-1, w).reverse(); c.beginPath(); [...a, ...b].forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.closePath(); c.fillStyle = col; c.fill(); };
    c.save(); c.translate(0, 4 * u); hull(1.06, '#d99400'); c.restore(); hull(1, '#ffd21f'); c.save(); c.translate(-2 * u, -8 * u); hull(.42, '#ffe873'); c.restore();
    for (const f of [0, 1]) { const p = at(f); c.fillStyle = '#3a2a12'; ell(c, p.x, p.y, 10 * u * p.s, 11 * u * p.s); c.fill(); }
    // الركاب من ورا لقدام
    const list = [...this.R.values()], S = (n <= 3 ? 1.02 : n <= 5 ? .94 : .76) * u; this.pos = new Map();
    const seat = r => { const p = at((r.i + .85) / (n + .55)); return { x: p.x, y: p.y - 6 * u * p.s, s: p.s * S }; };
    const jerk = m && !m.f && t >= m.hit && t < m.end + 120, lean = sw * 1.1;
    for (const r of [...list].reverse()) {
      const p = seat(r), me = r.id === e.me, w = e.who(r.id), hold = me && r.st === 0 ? this.hold : r.h; this.pos.set(r.id, { x: p.x, y: p.y - 50 * p.s, s: p.s });
      if (r.st === 2) continue;
      if (r.st === 0) {
        c.strokeStyle = '#20242c'; c.lineWidth = 6 * p.s; c.beginPath(); c.arc(p.x - 1, p.y + 5 * p.s, 13 * p.s, Math.PI, TAU); c.stroke();
        const pose = hold ? 'grip' : jerk ? 'air' : r.g < 25 ? 'rest' : (r.i + Math.floor(T / 2)) % 3 ? 'one' : 'air', mood = hold ? (r.g < 30 ? 'scream' : 'grip') : jerk ? 'scream' : r.by ? 'scream' : r.g < 25 ? 'sad' : (r.i + Math.floor(T / 3)) % 4 ? 'yay' : 'idle';
        c.save(); c.translate(p.x, p.y + Math.sin(T * 7 + r.i) * 1.4); c.rotate(-lean * (hold ? .5 : .95) + brk * -.16); c.scale(p.s, p.s); if (hold && r.g < 30) c.translate(Math.sin(t * .06) * 1.6, 0); body(c, w.l, pose, mood, T); c.restore();
      } else { // متعلق
        const o = r.on > 0 && this.R.get(r.on), q = o ? seat(o) : { ...at(1), s: at(1).s * S }, d = o ? 1 : 1, sx = q.x + 58 * q.s * d, sy = q.y + 46 * q.s; this.pos.set(r.id, { x: sx + 30 * q.s, y: sy, s: q.s });
        c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 7; i++) { const z = Math.sin(T * 17 + i * 1.9); ell(c, sx + (18 + i * 13) * q.s, sy + (24 + z * 6) * q.s, (12 + z * 4) * q.s, 7 * q.s); c.fill(); }
        c.save(); c.translate(sx, sy); c.scale(q.s, q.s); c.rotate(.62 + Math.sin(T * 14) * .08); const wl = w.l; line(c, [[0, 0], [-32, -8], [-52, -16]], 12, '#fdfbf6'); ell(c, -55, -17, 7, 7); c.fillStyle = skin(wl); c.fill(); c.save(); c.translate(26, 6); c.rotate(-1.2); c.fillStyle = TEAM[wl]; rr(c, -20, -8, 40, 52, 12); c.fill(); c.fillStyle = '#fff'; c.fillRect(-20, 10, 40, 5); c.fillRect(-20, 25, 40, 5); c.restore(); c.rotate(-.62); c.translate(4, -8); head(c, wl, 'scream', T); c.restore();
      }
    }
    // القارب قدامنا
    const d = e.who(e.sp), spin = tele ? tele.q : 0, fooled = t - this.fool < 700; c.save(); c.translate(bx, by + Math.sin(T * 5) * 2.5); c.scale(.8 * u, .8 * u);
    c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 9; i++) { const z = Math.sin(T * 19 + i * 2.3); ell(c, 20 + i * 11 + z * 5, 46 + z * 6, 17 + z * 5, 11); c.fill(); }
    boat(c, d.l, fooled ? 'yay' : tele ? (tele.m.f && tele.q > .5 ? 'wink' : 'yay') : m && t > m.hit && t < m.end ? 'yay' : 'smug', T, spin, (tele ? (tele.m.k === 'R' ? 1 : tele.m.k === 'L' ? -1 : 0) * tele.q * .11 : 0) - sw * .16 + brk * .12); c.restore();
    tag(c, bx - 8 * u, by - 111 * u, d.n, d.l, 13 * u, e.me === e.sp);
    // الأسماء والمسكة
    for (const r of list) {
      if (r.st === 2) continue; const p = this.pos.get(r.id), w = e.who(r.id), me = r.id === e.me, hy2 = r.st ? p.y - 34 * p.s : p.y - 74 * p.s, sz = (me ? 14 : 11.5) * u; tag(c, p.x, hy2, w.n, w.l, sz, me);
      if (!r.st && !me) { const bw = 30 * u, y2 = hy2 + sz * .92; c.fillStyle = 'rgba(20,12,24,.5)'; rr(c, p.x - bw / 2, y2, bw, 4.5 * u, 3); c.fill(); c.fillStyle = r.g > 55 ? '#7dff6a' : r.g > 28 ? '#ffd400' : '#ff4b3e'; rr(c, p.x - bw / 2, y2, Math.max(3, bw * r.g / 100), 4.5 * u, 3); c.fill(); }
    }
    // اللي طاحوا
    for (const r of list) if (r.fly) {
      const f = r.fly, a = (t - f.t) / 1000, w = e.who(r.id), X0 = clamp(f.x + 96 * u * f.d, 40, W - 34), Y0 = f.y + 84 * u;
      if (a < .55) { const q = a / .55; c.save(); c.translate(lerp(f.x, X0, q), lerp(f.y, Y0, q) - Math.sin(q * Math.PI) * 96 * u); c.rotate(f.d * q * 7 + f.r); c.scale(f.s, f.s); c.translate(0, 44); body(c, w.l, 'air', 'scream', T); c.restore(); }
      else {
        if (!f.sp) { f.sp = 1; for (let i = 0; i < 26; i++) this.drops.push({ x: X0, y: Y0, vx: (Math.random() - .5) * 270 * u, vy: -(140 + Math.random() * 270) * u, r: (3 + Math.random() * 6) * u, a: 0 }); }
        const q = 1 - Math.exp(-(a - .55) * .3), X = lerp(X0, vx, q * .95), Y = lerp(Y0, hy + 9 * u, q), k = lerp(f.s, .12 * u, q);
        if (a < 9) { c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, X, Y + 16 * k, 46 * k * (1 + Math.sin(T * 5) * .08), 13 * k); c.fill(); c.save(); c.translate(X, Y + Math.sin(T * 4) * 3 * k); c.scale(k, k); line(c, [[20, 6], [38, -18], [36 + Math.sin(T * 10) * 9, -46]], 11, '#fdfbf6'); head(c, w.l, a < 1.8 ? 'wet' : 'sad', T); c.fillStyle = '#17b2cd'; ell(c, 0, 34, 38, 14); c.fill(); c.restore(); if (r.id === e.me || a < 3) tag(c, X, Y - 52 * k, w.n, w.l, 11 * u, r.id === e.me); }
      }
    }
    for (const p of this.drops) { p.a += dt; p.vy += 760 * u * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.fillStyle = `rgba(255,255,255,${clamp(1.1 - p.a, 0, 1)})`; ell(c, p.x, p.y, p.r, p.r); c.fill(); } this.drops = this.drops.filter(p => p.a < 1.1);
    // إنذار السواق
    if (tele) {
      const X = 50 * u, Y = by - 196 * u, k = out(clamp(tele.q * 4, 0, 1)); c.save(); c.translate(X, Y); c.scale(k, k); c.fillStyle = INK; ell(c, 0, 0, 34 * u, 34 * u); c.fill(); c.strokeStyle = tele.m.k === 'B' ? '#ff4b3e' : '#ffd400'; c.lineWidth = 7 * u; c.beginPath(); c.arc(0, 0, 34 * u, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - tele.q)); c.stroke(); icon(c, tele.m.k, 17 * u); c.restore();
      if (!tele.m.auto) shout(c, 50 * u, by - 138 * u, WORD[tele.m.k], 23 * u, '#fff', INK, -.07, k); else shout(c, W * .5, hy + 60 * u, 'موجة كبيرة!', 27 * u, '#fff', '#0b5c86', 0, k);
      if (tele.m.k === 'W') { const f = 1 - tele.q; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 11 * u; c.beginPath(); for (let i = 0; i <= 12; i++) { const X2 = i / 12 * W, Y2 = H - 215 * u + f * 130 * u + Math.sin(i * 1.1 + T * 3) * 7 * u - Math.sin(i / 12 * Math.PI) * 34 * u; i ? c.lineTo(X2, Y2) : c.moveTo(X2, Y2); } c.stroke(); }
    }
    if (fooled) shout(c, 84 * u, by - 142 * u, 'ضحكت عليكم!', 22 * u, '#ffd400', INK, -.07);
    for (const w of this.words) { const a = (t - w.t) / 1000, p = this.pos.get(w.id); if (a < 1.3 && p) shout(c, clamp(p.x, 70 * u, W - 70 * u), clamp(p.y - 58 * u - a * 26 * u, hy * .6, H), w.s, 21 * u, w.col, w.edge, .05, out(clamp(a * 6, 0, 1)) * (a > 1 ? 1 - (a - 1) / .3 : 1)); }
    c.restore();
    if (this.role === 'ride') this.pad(c, W, H, u, t, dt, jerk);
    if (this.role === 'drive') this.panel(c, W, H, u, t);
    if (this.cut) { const r = this.R.get(e.me), show = !!(r && r.st === 0 && r.by); if (this.cut.hidden === show) { this.cut.hidden = !show; if (show) this.cut.querySelector('span').textContent = `افلت ${e.who(r.by).n}!`; } }
  }
  pad(c, W, H, u, t, dt, jerk) { // زر المسكة
    const r = this.R.get(this.e.me), X = W / 2, Y = H - 92 * u, R = 62 * u; if (!r) return; this.tap = Math.max(0, this.tap - dt * 6);
    if (r.st === 0) { const q = this.hold ? -(GRIP.drain + (jerk ? GRIP.jerk : 0) + (r.by ? GRIP.hang : 0)) : t > 0 ? GRIP.rest * (r.by ? .25 : 1) : 0; this.g = clamp(this.g + q * dt, 0, 100); this.g += (r.g - this.g) * Math.min(1, dt * 3); if (this.g <= 1 && this.hold) this.hold = 0; } else this.g = r.g;
    const g = this.g, col = g > 55 ? '#4fe06b' : g > 28 ? '#ffd400' : '#ff4b3e'; c.save(); c.translate(X + (this.hold && g < 28 ? Math.sin(t * .07) * 3 : 0), Y);
    if (r.st === 2) { c.fillStyle = 'rgba(20,12,24,.55)'; rr(c, -128 * u, -26 * u, 256 * u, 52 * u, 26 * u); c.fill(); c.fillStyle = '#fff'; c.font = `800 ${19 * u}px Zain`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('غرقت! شجّع اللي باقي', 0, 1); c.restore(); return; }
    const hang = r.st === 1, k = hang ? 1 + this.tap * .12 + Math.sin(t * .02) * .03 : this.hold ? .93 : 1; c.scale(k, k);
    c.fillStyle = hang ? '#d92b20' : this.hold ? '#1d1420' : '#fff'; ell(c, 0, 0, R, R); c.fill(); c.lineWidth = 13 * u; c.strokeStyle = 'rgba(20,12,24,.45)'; c.beginPath(); c.arc(0, 0, R + 8 * u, 0, TAU); c.stroke(); c.strokeStyle = hang ? '#fff' : col; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R + 8 * u, -Math.PI / 2, -Math.PI / 2 - TAU * Math.max(.004, (hang ? r.c : g) / 100), true); c.stroke();
    c.fillStyle = hang || this.hold ? '#fff' : '#1d1420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${(hang ? 23 : 25) * u}px Marhey`; c.fillText(hang ? 'اضغط' : this.hold ? 'ماسك' : 'تمسّك', 0, -9 * u); c.font = `800 ${15 * u}px Zain`; c.fillText(hang ? 'بسرعة بسرعة!' : this.hold ? 'فك إذا هدى' : 'اضغط مطوّل', 0, 17 * u); c.restore();
  }
  panel(c, W, H, u, t) { // بنزين السواق
    const w = W - 48 * u, X = 24 * u, Y = H - 186 * u; c.fillStyle = 'rgba(20,12,24,.5)'; rr(c, X, Y, w, 13 * u, 7 * u); c.fill(); c.fillStyle = this.fuel > 30 ? '#ffd400' : '#ff4b3e'; rr(c, X + w - Math.max(8, w * this.fuel / 100), Y, Math.max(8, w * this.fuel / 100), 13 * u, 7 * u); c.fill();
    c.font = `800 ${13 * u}px Zain`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.lineWidth = 3; c.strokeStyle = 'rgba(20,12,24,.6)'; c.strokeText('البنزين', W - 26 * u, Y - 11 * u); c.fillText('البنزين', W - 26 * u, Y - 11 * u);
    for (const k in this.btn) { const off = t < 0 || t < this.free || this.fuel < (k === 'F' ? 8 : MOVES[k][2]) || t > GRIP.len - 900; if (this.btn[k].disabled !== off) this.btn[k].disabled = off; }
  }
}
export function icon(c, k, r) {
  c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = r * .32; c.lineCap = 'round'; c.lineJoin = 'round'; c.save(); if (k === 'L') c.scale(-1, 1);
  if (k === 'R' || k === 'L') { c.beginPath(); c.moveTo(-r * .55, r * .7); c.quadraticCurveTo(-r * .6, -r * .3, r * .5, -r * .3); c.stroke(); poly(c, [[r * .35, -r * .85], [r, -r * .3], [r * .35, r * .25]]); c.fill(); }
  if (k === 'B') { c.fillRect(-r * .62, -r * .7, r * .44, r * 1.4); c.fillRect(r * .18, -r * .7, r * .44, r * 1.4); }
  if (k === 'W') { for (const y of [-.35, .3]) { c.beginPath(); c.moveTo(-r * .85, r * y); c.quadraticCurveTo(-r * .42, r * (y - .62), 0, r * y); c.quadraticCurveTo(r * .42, r * (y + .62), r * .85, r * y); c.stroke(); } }
  c.restore();
}
