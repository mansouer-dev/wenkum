// «المسحراتي»: رسم الحارة والمرتبة المسحوبة وتحكمها
import { TEAM, DEEP, TAU, clamp, lerp, out, back, ell, rr, poly, line, head, face, tag, shout, skin, note, to } from './art.js';
import { MOVES, GRIP, T as K } from './core.js';
import { bubble, crate, nal } from './tools.js';
import { moon, lantern } from './food.js';
import { man } from './sheep.js';
const WORD = { R: 'يمييين!', L: 'يساااار!', B: 'بريييك!', W: 'مطب!' };
const INK = '#1d1420';

export function body(c, look, pose, mood, t) { // جالس على المرتبة ببيجامته: نقطة الجلوس (0,0)
  const s = skin(look), w = '#f7f1e4', sh = '#ddd3c2', col = TEAM[look], dk = DEEP[look], k = Math.sin(t * 9 + look), nap = mood === 'nap';
  for (const d of [-1, 1]) { const L = [[d * 11, -8], [d * 31, 2], [d * 34, 24]]; line(c, L, 16, d < 0 ? sh : w); line(c, L, 2.6, col); line(c, [[d * 34, 22], [d * 34.5, 33]], 9, s); ell(c, d * 37, 36, 8.5, 5); c.fillStyle = s; c.fill(); }
  c.beginPath(); c.moveTo(-18, -57); c.quadraticCurveTo(-25, -30, -20, 3); c.quadraticCurveTo(0, 9, 20, 3); c.quadraticCurveTo(25, -30, 18, -57); c.quadraticCurveTo(0, -46, -18, -57); c.closePath(); c.fillStyle = col; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.6; c.beginPath(); for (const x of [-16, -8, 8, 16]) { c.moveTo(x, -60); c.lineTo(x * 1.12, 8); } c.stroke(); c.restore(); c.fillStyle = dk; c.fillRect(-1.3, -50, 2.6, 54); c.fillStyle = '#fff'; for (const y of [-40, -26, -12]) { ell(c, 0, y, 2.6, 2.6); c.fill(); }
  const arm = (d, ex, ey, hx, hy) => { line(c, [[d * 18, -49], [d * ex, ey], [hx, hy]], 11.5, col); line(c, [[d * 18, -49], [d * ex, ey], [hx, hy]], 2.4, 'rgba(255,255,255,.5)'); ell(c, hx, hy, 6.8, 6.8); c.fillStyle = s; c.fill(); };
  const top = () => { c.save(); c.translate(nap ? 4 : 0, nap ? -76 : -80); if (nap) c.rotate(.24 + Math.sin(t * 2.4 + look) * .06); head(c, look, mood, t); c.restore(); };
  if (pose === 'grip') { top(); arm(-1, 32, -26, -8, 1); arm(1, 32, -26, 8, 1); }
  else if (pose === 'air') { arm(-1, 34, -72 + k * 3, -33 - k * 5, -104); arm(1, 34, -72 - k * 3, 33 - k * 5, -104); top(); }
  else if (pose === 'one') { top(); arm(-1, 32, -26, -7, 1); arm(1, 36, -66 - k * 3, 37 - k * 6, -98); }
  else { top(); arm(-1, 31, -28, -19, -5); arm(1, 31, -28, 19, -5); }
}
function truck(c, look, mood, t, arm, tilt, cat) { // ددسن من قدام: القطو يسوق، والمسحراتي واقف بالصندوق يطبّل
  const s = skin(look), P = '#1c9c8f', D = '#116a62', hit = q => Math.max(0, Math.sin(t * 13 + q)); c.save(); c.rotate(tilt); c.lineJoin = 'round';
  c.save(); c.translate(0, -44); c.beginPath(); c.moveTo(-25, 6); c.quadraticCurveTo(-27, -34, -17, -44); c.lineTo(17, -44); c.quadraticCurveTo(27, -34, 25, 6); c.closePath(); c.fillStyle = '#fdfbf6'; c.fill(); c.beginPath(); c.moveTo(-18, -45); c.quadraticCurveTo(-28, -20, -26, 6); c.lineTo(-11, 6); c.lineTo(-6, -40); c.closePath(); c.fillStyle = TEAM[look]; c.fill(); c.beginPath(); c.moveTo(18, -45); c.quadraticCurveTo(28, -20, 26, 6); c.lineTo(11, 6); c.lineTo(6, -40); c.closePath(); c.fill();
  c.save(); c.translate(0, -70); head(c, look, mood, t); c.restore();
  line(c, [[-15, -40], [-22, -22]], 3, '#5b3218'); line(c, [[15, -40], [22, -22]], 3, '#5b3218'); rr(c, -29, -22, 58, 27, 8); c.fillStyle = '#c4233a'; c.fill(); c.strokeStyle = '#ffe9a8'; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(-26 + i * 10, -17); c.lineTo(-21 + i * 10, 4); c.lineTo(-16 + i * 10, -17); } c.stroke(); ell(c, 0, -20, 30, 9.5); c.fillStyle = '#5b3218'; c.fill(); ell(c, 0, -21, 27, 7.8); c.fillStyle = '#fff3d6'; c.fill();
  const stick = (d, up, q) => { const y = up ? -62 - up * 30 : -30 - hit(q) * 16, x = up ? d * (34 + up * 8) : d * 24; line(c, [[d * 19, -37], [d * 33, up ? -44 : -26], [x, y]], 10.5, '#fdfbf6'); line(c, [[x, y], [x - d * (up ? -8 : 14), up ? y - 26 : y + 7]], 4, '#8a5a2b'); ell(c, x - d * (up ? -8 : 14), up ? y - 27 : y + 7, 4, 4); c.fillStyle = '#e8a91f'; c.fill(); ell(c, x, y, 6.4, 6.4); c.fillStyle = s; c.fill(); }; stick(-1, arm < 0 ? -arm : 0, 0); stick(1, arm > 0 ? arm : 0, Math.PI); c.restore();
  poly(c, [[-64, -4], [-52, -45], [52, -45], [64, -4]]); c.fillStyle = P; c.fill(); poly(c, [[-55, -6], [-45, -39], [45, -39], [55, -6]]); c.fillStyle = '#26365c'; c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; poly(c, [[-40, -39], [-22, -39], [-36, -6], [-52, -6]]); c.fill();
  c.save(); c.translate(17, -15); c.fillStyle = '#e8943a'; for (const d of [-1, 1]) { poly(c, [[d * 5, -11], [d * 14, -20], [d * 14.500, -5]]); c.fill(); } ell(c, 0, -2, 15.5, 12.5); c.fill(); c.strokeStyle = '#b8641c'; c.lineWidth = 2; c.beginPath(); for (const x of [-4, 0, 4]) { c.moveTo(x, -14); c.lineTo(x, -9.5); } c.stroke(); for (const d of [-1, 1]) { ell(c, d * 6, -3, 3.8, cat ? 4.4 : 3.2); c.fillStyle = '#eaffb0'; c.fill(); ell(c, d * 6, -3, 1.3, cat ? 2 : 3); c.fillStyle = INK; c.fill(); } c.fillStyle = '#ff8aa0'; ell(c, 0, 2, 2, 1.4); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.1; c.beginPath(); for (const d of [-1, 1]) for (const y of [2, 5]) { c.moveTo(d * 5, y); c.lineTo(d * 17, y + (y - 3) * 1.2); } c.stroke(); c.strokeStyle = '#15131c'; c.lineWidth = 4; c.beginPath(); c.arc(0, 18, 16, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); for (const d of [-1, 1]) { ell(c, d * 11, 6.5, 4.4, 3.6); c.fillStyle = '#fff3e0'; c.fill(); } c.restore();
  c.fillStyle = '#17141d'; for (const x of [-80, 56]) { rr(c, x, 24, 24, 36, 7); c.fill(); } c.fillStyle = D; rr(c, -84, -8, 168, 46, 13); c.fill(); c.fillStyle = P; rr(c, -84, -11, 168, 38, 13); c.fill(); c.fillStyle = '#15302e'; rr(c, -36, 0, 72, 21, 5); c.fill(); c.fillStyle = '#cfd6df'; for (const y of [3, 9, 15]) c.fillRect(-33, y, 66, 2.6);
  for (const d of [-1, 1]) { const g = c.createRadialGradient(d * 60, 9, 4, d * 60, 9, 42); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(d * 60 - 42, -33, 84, 84); ell(c, d * 60, 9, 13.5, 13.5); c.fillStyle = '#cfd6df'; c.fill(); ell(c, d * 60, 9, 10.5, 10.5); c.fillStyle = '#fff6c9'; c.fill(); }
  c.fillStyle = '#cfd6df'; rr(c, -90, 30, 180, 13, 6); c.fill(); c.fillStyle = '#fff'; rr(c, -25, 26, 50, 19, 4); c.fill(); c.fillStyle = INK; c.font = '800 13px Zain'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('سحور', 0, 36.500); c.restore();
}

export class GripView {
  constructor(e) {
    this.e = e; this.ms = []; this.R = new Map(e.ids.map((id, i) => [id, { id, i, st: 0, g: 100, h: 0, on: 0, c: 0, by: 0, fly: null, ht: 0, fl: 0, got: null, z: 0, eat: -9e9 }])); this.fuel = 100; this.free = 0; this.sp = []; this.drops = []; this.words = []; this.hold = 0; this.g = 100; this.lt = 0; this.shake = 0; this.tap = 0; this.fool = -9e9; this.shk = null; this.wipe = -9e9; const used = new Set([...e.ids, e.sp].map(i => e.who(i).l)); this.nb = [5, 2, 7, 1, 4, 6, 3, 0].find(l => !used.has(l)) ?? 5; this.role = e.me === e.sp ? 'drive' : this.R.has(e.me) ? 'ride' : 'see';
    if (this.role === 'drive') { const b = (k, t, s, cls) => e.btn(k, t, s, () => { e.send({ a: k }); e.snd.play('tick'); }, cls); this.btn = { R: b('R', 'يمين', 'right'), W: b('W', 'مطب', 'wave'), L: b('L', 'يسار', 'left'), F: b('F', 'وهمة', 'fake', 'alt'), B: b('B', 'بريك', 'stop') }; e.slot(); }
    if (this.role === 'ride') this.cut = e.btn('K', 'افلته!', 'cut', () => { e.send({ k: 1 }); e.snd.play('tick'); }, 'cut');
    if (this.cut) this.cut.hidden = true;
  }
  help() { return this.role === 'drive' ? 'صحّهم للسحور! طيّحهم من المرتبة، والوهمة تخليهم يتعبون' : 'تبي تكمل نوم؟ اضغط مطوّل تتمسك، وفك ترتاح. وإذا طحت اركض وارجع'; }
  press(d) {
    const r = this.R.get(this.e.me); if (this.role !== 'ride' || !r) return;
    if (r.st) { if (d) { this.e.send({ p: 1 }); this.tap = 1; this.e.snd.play('tap'); } return; }
    if (d === this.hold) return; this.hold = d; this.ht = this.e.t(); this.e.send({ h: d }); if (d) this.e.snd.play('grab');
  }
  event(e) {
    const t = this.e.t(), who = id => this.e.who(id), k = e[0];
    if (k === 'm') { const m = { n: e[1], k: e[2], f: e[3], t: e[4], hit: e[5], end: e[6], auto: e[7] }; this.ms.push(m); if (this.ms.length > 4) this.ms.shift(); this.free = m.end + 240; if (m.auto === 2) note(this, 'آخر مطب بالحارة، وهو أكبرهم!', 1); this.e.snd.play(m.k === 'W' ? 'swell' : 'drum'); }
    if (k === 'h') { const r = this.R.get(e[1]); if (!r) return; r.st = 1; r.on = e[2]; r.ht = t; if (e[1] === this.e.me) { this.hold = 0; this.e.buzz(60); } this.word(e[1], e[2] > 0 ? 'امسكنيي!' : 'بالطرف!', '#fff', '#3b2f7a'); this.e.snd.play('slip'); }
    if (k === 'u') { const r = this.R.get(e[1]); if (!r) return; r.st = 0; r.on = 0; if (e[2]) note(this, [`${who(e[2]).n} فزع ${to(who(e[1]).n)}`, `${who(e[1]).n} مدين ${to(who(e[2]).n)} بسمبوسة`]); this.word(e[1], 'رجع!', '#c9ff5c', '#14532d'); this.e.snd.play('up'); }
    if (k === 'r') { const r = this.R.get(e[1]); if (!r) return; r.st = 0; r.fly = null; r.c = 0; if (e[1] === this.e.me) { this.g = 65; this.hold = 0; } note(this, [`${who(e[1]).n} رجع ينام ولا كأن شي صار`, `${who(e[1]).n} لحق المرتبة`]); this.word(e[1], 'رجع ينام!', '#c9ff5c', '#14532d'); this.e.snd.play('up'); }
    if (k === 'A') { this.wipe = t; this.shake = 1; note(this, 'المسحراتي صحّى الحارة كلها!', 1); this.e.snd.play('haha'); }
    if (k === 'T') { const r = this.R.get(e[1]); if (r) { r.got = { k: e[2], t }; if (e[1] === this.e.me) this.e.snd.play('pop'); } }
    if (k === 'U') {
      const r = this.R.get(e[1]); if (e[2] === K.shk) { this.shk = { id: e[3], t, T: e[4] }; this.e.snd.play('swell'); if (e[3] === this.e.me) this.e.buzz(80); return; } if (!r) return; this.e.snd.play('use');
      if (e[2] === K.gum) this.word(e[1], 'لزّق بالشيرة!', '#fff', '#8a4b12'); if (e[2] === K.ban) { r.eat = t; this.word(e[1], 'همممم!', '#ffd400', '#7a4a00'); if (e[1] === this.e.me) this.g = Math.min(100, this.g + 50); } if (e[2] === K.soap) { this.word(e[3], e[3] === this.e.me ? `سمن من ${who(e[1]).n}!` : 'يده سمن!', '#ffe27a', '#7a4a00'); note(this, `${who(e[1]).n} دهن يد ${who(e[3]).n} سمن`); if (e[3] === this.e.me) this.e.buzz(50); }
    }
    if (k === 'V') { if (this.shk) { this.shk.end = t; this.shk.hit = e[4]; } if (e[4]) { this.word(e[1], 'طااخ!', '#fff', '#a81530'); note(this, [`نعال مقاس 45 على ${who(e[1]).n}`, `الجار ما يخطي، صح يا ${who(e[1]).n}؟`]); this.shake = .8; if (e[1] === this.e.me) this.e.buzz([80, 40, 80]); this.e.snd.play('slip'); } else { this.word(e[1], 'سلم منها!', '#c9ff5c', '#14532d'); note(this, `${who(e[1]).n} متعود على النعال`); } }
    if (k === 'f') { const r = this.R.get(e[1]); if (!r) return; const p = this.pos?.get(e[1]) || { x: this.W / 2, y: this.H / 2, s: 1 }; r.st = 2; r.on = 0; r.fly = { t, x: p.x, y: p.y, s: p.s, d: (this.lastDir || 1), r: Math.random() * 2 - 1 }; if (e[1] === this.e.me) { this.hold = 0; this.e.buzz([80, 60, 120]); } this.shake = 1; note(this, e[2] === 'k' ? [`${who(e[3]).n} باع ${who(e[1]).n} برخيص`, `${who(e[1]).n} ما ينسى لك يا ${who(e[3]).n}`] : [`${who(e[1]).n} صحى غصب`, `${who(e[1]).n} طلع من الحلم`, `صباح الخير يا ${who(e[1]).n}!`, `${who(e[1]).n} بيتسحّر بالشارع`]); this.word(e[1], e[2] === 'k' ? `${who(e[3]).n} فلته!` : e[2] === 'c' ? 'سحبه معه!' : 'طاااح!', '#ffd400', '#a81515'); this.e.snd.play('scream'); }
  }
  snap(s) { for (const [id, st, g, h, on, c, by, k, fl] of s[2]) { const r = this.R.get(id); if (!r) continue; if (st === 2 && r.st !== 2) r.fly ||= { t: this.e.t() - 900, x: this.W * .7, y: this.H * .5, s: .8, d: 1, r: 0, sp: 1 }; if (st !== 2) r.fly = null; r.st = st; r.g = g; r.h = h; r.on = on; r.c = c; r.by = by; r.fl = fl; if (id === this.e.me) this.e.tool(st ? 0 : k); } this.fuel = s[1]; if (this.role === 'drive') this.e.tool(s[3]); }
  word(id, s, col, edge) { this.words.push({ id, s, col, edge, t: this.e.t() }); if (this.words.length > 5) this.words.shift(); }
  hud() { const up = [...this.R.values()].filter(r => r.st < 2).length; return { left: Math.max(0, GRIP.len - this.e.t()), txt: `نايمين ${up} من ${this.R.size}` }; }

  draw(c, W, H, dt) {
    const e = this.e, t = e.t(), T = t / 1000, u = Math.min(W / 390, H / 720), n = this.R.size; this.W = W; this.H = H;
    // حركة المرتبة الحين
    const m = [...this.ms].reverse().find(m => t >= m.t && t < m.end + 700); let sw = Math.sin(T * 1.7) * .05, bump = 0, brk = 0, tele = null, ant = 0;
    if (m) {
      const p = (t - m.hit) / (m.end - m.hit), q = clamp((t - m.t) / (m.hit - m.t), 0, 1), d = m.k === 'R' ? 1 : -1; if (t < m.hit) tele = { m, q };
      const amp = p <= 0 ? 0 : m.f ? 0 : p < 1 ? Math.sin(p * Math.PI * .8) : .59 * Math.exp(-(p - 1) * 3.2) * Math.cos((p - 1) * 5);
      if (m.k === 'R' || m.k === 'L') { sw += amp * d * .62; ant = p <= 0 ? -q * d * .07 : 0; if (p > 0) this.lastDir = d; } else if (m.k === 'B') brk = amp; else bump = (p > 0 && p < 1.25 ? Math.sin(clamp(p, 0, 1.25) / 1.25 * Math.PI) : 0) * (m.auto === 2 ? 1.5 : 1);
      if (p > 0 && p < .12 && !m.f && !m.sh) { m.sh = 1; this.shake = .7; e.snd.play('whoosh'); if (m.f) this.fool = t; }
      if (m.f && p > 0 && !m.fo) { m.fo = 1; this.fool = t; this.e.snd.play('haha'); }
    }
    sw += ant; this.shake = Math.max(0, this.shake - dt * 2.6); const sk = e.calm ? 0 : this.shake * this.shake * 9;
    c.save(); c.translate(Math.sin(t * .09) * sk, Math.cos(t * .11) * sk);
    const hy = H * .2, vx = W * (.8 - sw * .42), roll = sw * .07;
    // السما والأفق
    c.save(); c.translate(W / 2, hy); c.rotate(roll); c.translate(-W / 2, -hy);
    let g = c.createLinearGradient(0, -40, 0, hy); g.addColorStop(0, '#0a0f2e'); g.addColorStop(1, '#3a3d86'); c.fillStyle = g; c.fillRect(-60, -80, W + 120, hy + 90);
    for (let i = 0; i < 20; i++) { const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6; c.fillStyle = `rgba(255,255,255,${.5 + .3 * Math.sin(T * 2 + i * 3)})`; ell(c, (a - Math.floor(a)) * W, (b - Math.floor(b)) * hy * .7, 1.2, 1.2); c.fill(); } moon(c, W * .41 - sw * 40, hy * .5, 21 * u);
    const ox = -sw * 60; let hx = -50 * u + ox; for (let i = 0; hx < W + 60; i++) { const bw = (50 + (i * 17) % 24) * u, bh = (i === 2 ? 74 : 34 + (i * 29) % 36) * u; c.fillStyle = ['#2c2a5c', '#393270', '#232450'][i % 3]; c.fillRect(hx, hy - bh, bw - 2 * u, bh + 3); c.fillRect(hx - 2 * u, hy - bh - 4 * u, bw + 2 * u, 5 * u); c.fillStyle = '#ffd97a'; for (let j = 0; j < 2; j++) if ((i * 3 + j) % 4) { rr(c, hx + (9 + j * 20) * u, hy - bh + 11 * u, 11 * u, 13 * u, 5 * u); c.fill(); } if (i === 2) { this.nx = hx + bw * .5; this.ny = hy - bh - 13 * u; } hx += bw; } // بيوت الحارة
    face(c, this.nx, this.ny + (this.shk ? 0 : 5 * u), 13 * u, this.nb, this.shk ? 'grip' : 'sad', T); c.fillStyle = '#393270'; c.fillRect(this.nx - 28 * u, this.ny + 9 * u, 56 * u, 6 * u); // الجار على السطح
    c.strokeStyle = 'rgba(20,12,40,.8)'; c.lineWidth = 1.6 * u; for (const [a, b, y] of [[W * .5, W + 26 * u, .14]]) { c.beginPath(); c.moveTo(a, hy * y); c.quadraticCurveTo((a + b) / 2, hy * (y + .62), b, hy * y); c.stroke(); for (let i = 1; i < 6; i++) { const q = i / 6, X = a + (b - a) * q, Y = hy * (y + 1.24 * q * (1 - q)); if (i % 2) { c.save(); c.translate(X, Y + 11 * u); c.rotate(Math.sin(T * 1.6 + i + a) * .1 - sw * .2); c.scale(.52 * u, .52 * u); lantern(c, ['#d8394c', '#0e8a8a', '#e8a91f'][(i >> 1) % 3]); c.restore(); } else { ell(c, X, Y + 4 * u, 3 * u, 4 * u); c.fillStyle = '#fff0a0'; c.fill(); } } }
    // الشارع يبعد عنا للأفق
    g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#4a4680'); g.addColorStop(.3, '#3a3868'); g.addColorStop(1, '#2a294f'); c.fillStyle = g; c.fillRect(-60, hy, W + 120, H - hy + 60); const spd = brk ? .25 : 1; this.sea = (this.sea || 0) + dt * .34 * spd; const RD = (a, k) => vx + (a * W * 1.7 - W * .55) * k;
    for (const [a, w] of [[-1.02, .5], [1.35, .5]]) { c.fillStyle = '#6d679c'; poly(c, [[vx, hy], [RD(a, 1), H + 60], [RD(a + Math.sign(a) * w, 1), H + 60]]); c.fill(); for (let i = 0; i < 12; i++) { const z = (i / 12 + this.sea * .5) % 1, z2 = z + .042, k = (1 - z) ** 2.1, k2 = (1 - z2) ** 2.1; if (z2 > 1) continue; const y = hy + (H + 60 - hy) * k, y2 = hy + (H + 60 - hy) * k2, q = .075 * Math.sign(a); c.fillStyle = i % 2 ? '#ffd400' : '#17141d'; poly(c, [[RD(a, k), y], [RD(a + q, k), y], [RD(a + q, k2), y2], [RD(a, k2), y2]]); c.fill(); } } // الرصيف
    c.fillStyle = 'rgba(255,255,255,.8)'; for (const a of [-.32, .42]) for (let i = 0; i < 8; i++) { const z = (i / 8 + this.sea) % 1, k = (1 - z) ** 2.1, k2 = Math.max(0, 1 - z - .055) ** 2.1, y = hy + (H - hy) * k, y2 = hy + (H - hy) * k2; poly(c, [[RD(a - .012, k), y], [RD(a + .012, k), y], [RD(a + .012, k2), y2], [RD(a - .012, k2), y2]]); c.fill(); }
    for (let i = 0; i < 6; i++) { const z = (i / 6 + this.sea * .7) % 1, k = (1 - z) ** 2, y = hy + (H - hy) * k; c.fillStyle = `rgba(255,217,122,${.13 * Math.min(1, k * 6)})`; ell(c, RD(i % 2 ? -.78 : 1.02, k), y, 130 * k * u + 8, 26 * k * u + 2); c.fill(); } // نور الأعمدة
    c.restore();
    const by = H - 232 * u, bx = 78 * u; // الددسن
    c.fillStyle = 'rgba(205,196,232,.13)'; for (let i = 0; i < 14; i++) { const z = (i / 14 + this.sea * 1.3) % 1, k = (1 - z) ** 1.8, y = lerp(hy, by + 34 * u, k), x = lerp(vx, bx + 34 * u, k), r = (4 + 21 * k) * u; ell(c, x + Math.sin(i * 7.1) * 24 * k * u, y, r, r * .45); c.fill(); }
    // منحنى المرتبة من أولها لآخرها
    const N = 30, pts = [], Lt = (n > 4 ? 1.02 : .5 + .125 * n) * Math.min(W, 460 * u), y0 = H - 258 * u, x0 = 126 * u; let x = x0 + brk * -10 * u, y = y0 + brk * 14 * u, s = 1;
    for (let k = 0; k <= N; k++) { const f = k / N, lagT = sw * (.35 + .95 * f) + Math.sin(T * 2.2 - f * 2.4) * .035, a = -.76 - lagT * 1.02; s = lerp(1, .74, f); pts.push({ x, y: y - Math.sin(f * 5 - T * 4.4) * 3.2 * u - bump * Math.sin(clamp(f * 1.1 + .12, 0, 1) * Math.PI) * 62 * u, s, a }); const st = Lt / N * s * (1 - brk * .13); x += Math.cos(a) * st; y += Math.sin(a) * st; }
    const mx = Math.max(...pts.map(p => p.x)), lim = W - 34 * u; if (mx > lim) { const q = (lim - x0) / (mx - x0); for (const p of pts) p.x = x0 + (p.x - x0) * q; } pts.forEach((p, i) => { p.y += Math.sin(i / N * Math.PI) * 15 * u; });
    const at = f => { const q = clamp(f, 0, 1) * N, i = Math.min(N - 1, Math.floor(q)), z = q - i, a = pts[i], b = pts[i + 1]; return { x: lerp(a.x, b.x, z), y: lerp(a.y, b.y, z), s: lerp(a.s, b.s, z), a: a.a }; };
    // الحبل
    c.strokeStyle = '#d9b27a'; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(bx + 34 * u, by + 4 * u); c.quadraticCurveTo((bx + x0) / 2 + 24 * u, by + 26 * u - brk * -20 * u, pts[0].x, pts[0].y + 4 * u); c.stroke();
    // ظل وغبار تحت المرتبة
    c.strokeStyle = 'rgba(10,6,30,.38)'; c.lineWidth = 80 * u; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x + 10 * u, p.y + (26 + bump * 40) * u * p.s) : c.moveTo(p.x + 10 * u, p.y + 26 * u)); c.stroke();
    if (bump < .4) { c.fillStyle = 'rgba(214,204,238,.34)'; for (let i = 0; i <= 11; i++) { const p = at(i / 11), z = Math.sin(T * 13 + i * 2.4); ell(c, p.x - 40 * u * p.s + z * 3, p.y + 10 * u * p.s, (10 + z * 4) * u * p.s, 5.5 * u * p.s); c.fill(); ell(c, p.x + 44 * u * p.s - z * 3, p.y + 38 * u * p.s, (10 - z * 4) * u * p.s, 5.5 * u * p.s); c.fill(); } }
    if (e.go.x) for (const b of GRIP.box) { const q = (t - b + 2600) / 2700; if (q > 0 && q < 1) { const X = lerp(W + 20 * u, at(.45).x + 30 * u, q), Y = lerp(H * .7, at(.45).y + 36 * u, q); c.fillStyle = 'rgba(10,6,30,.35)'; ell(c, X, Y + 17 * u, 17 * u, 6 * u); c.fill(); c.save(); c.translate(X, Y + Math.sin(T * 5) * 3 * u); crate(c, 1.05 * u, T); c.restore(); } }
    // المرتبة: سماكة، ووجه أبيض مخطط، وخياطة
    const prof = f => 47 * u * (f < .04 ? .86 + f * 3.5 : f > .96 ? .86 + (1 - f) * 3.5 : 1), side = (d, w) => pts.map((p, i) => { const v = prof(i / N) * p.s * w * d, z = p.a + .76, C = Math.cos(z), Z = Math.sin(z); return [p.x + v * (.84 * C - .36 * Z), p.y + v * (.36 * C + .84 * Z)]; });
    const hull = (w, col) => { const a = side(1, w), b = side(-1, w).reverse(); c.beginPath(); [...a, ...b].forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.closePath(); c.fillStyle = col; c.fill(); };
    c.lineJoin = 'round'; for (const [dy, col] of [[17, '#53659a'], [12, '#8fa2d6'], [6, '#c4cfec']]) { c.save(); c.translate(1 * u, dy * u); hull(1, col); c.restore(); } hull(1, '#fbf6ea');
    for (const [w, lw, col] of [[.8, 5, '#6f93e0'], [.8, 1.6, '#d8394c'], [.4, 3, '#a9bff0']]) for (const d of [-1, 1]) { c.strokeStyle = col; c.lineWidth = lw * u; c.beginPath(); side(d, w).forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.stroke(); } const s1 = side(1, .98), s2 = side(-1, .98); c.strokeStyle = 'rgba(120,130,170,.4)'; c.lineWidth = 1.6 * u; for (let i = 3; i < N; i += 4) { c.beginPath(); c.moveTo(...s1[i]); c.lineTo(...s2[i]); c.stroke(); }
    // الركاب من ورا لقدام
    const list = [...this.R.values()], S = (n <= 3 ? 1.02 : n <= 5 ? .94 : .76) * u; this.pos = new Map();
    const seat = r => { const p = at((r.i + .85) / (n + .55)); return { x: p.x, y: p.y - 4 * u * p.s, s: p.s * S }; };
    const jerk = m && !m.f && t >= m.hit && t < m.end + 120, lean = sw * 1.1;
    for (const r of [...list].reverse()) {
      const p = seat(r), me = r.id === e.me, w = e.who(r.id), hold = me && r.st === 0 ? this.hold : r.h; this.pos.set(r.id, { x: p.x, y: p.y - 50 * p.s, s: p.s });
      if (r.st === 2) continue;
      if (r.st === 0) {
        c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s); c.rotate(-.3); rr(c, -40, -17, 80, 32, 14); c.fillStyle = '#cfd8f0'; c.fill(); rr(c, -40, -20, 80, 31, 14); c.fillStyle = '#fff'; c.fill(); c.restore();
        const up = tele && !hold, pose = hold ? 'grip' : jerk ? 'air' : up ? 'one' : 'rest', mood = hold ? (r.g < 30 ? 'scream' : 'grip') : jerk || r.by ? 'scream' : up ? 'idle' : 'nap'; // نايم لين يحس بالطبلة
        c.save(); c.translate(p.x, p.y + Math.sin(T * 7 + r.i) * 1.4); c.rotate(-lean * (hold ? .5 : .95) + brk * -.16); c.scale(p.s, p.s); if (hold && r.g < 30) c.translate(Math.sin(t * .06) * 1.6, 0); body(c, w.l, r.fl & 1 ? 'grip' : pose, r.fl & 1 ? 'smug' : mood, T); if (r.fl & 1) { c.fillStyle = '#9a5a16'; ell(c, 0, 5, 27, 10); c.fill(); for (const [x, y, q] of [[-15, 4, 9], [0, 8, 10], [15, 4, 9], [-7, -4, 8], [8, -4, 8]]) { ell(c, x, y, q, q * .92); c.fillStyle = '#c9781c'; c.fill(); ell(c, x - 1, y - 1.6, q * .8, q * .7); c.fillStyle = '#eda63a'; c.fill(); ell(c, x - q * .3, y - q * .4, q * .24, q * .16); c.fillStyle = '#fff'; c.fill(); } } if (r.fl & 2) { c.fillStyle = '#ffd75a'; for (const d of [-1, 1]) { ell(c, d * 8, 1, 9, 8); c.fill(); } for (let i = 0; i < 7; i++) { const z = (T * 1.1 + i / 7) % 1; ell(c, Math.sin(i * 2.4) * 17, 4 + z * 34, 2.6 + (i % 3), (4 + (i % 3) * 1.6) * (1 - z * .4)); c.fillStyle = `rgba(255,215,90,${1 - z * z})`; c.fill(); } c.fillStyle = 'rgba(255,255,255,.8)'; ell(c, -10, -2, 3, 1.8, -.4); c.fill(); } c.restore();
        if (mood === 'nap' && !(r.fl & 1)) { c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 3; i++) { const z = (T * .45 + i / 3 + r.i * .21) % 1; c.font = `700 ${(9 + z * 12) * p.s * 1.1}px Marhey`; c.fillStyle = `rgba(255,255,255,${.95 * Math.sin(z * Math.PI)})`; c.fillText('ز', p.x + (30 + z * 22) * p.s, p.y - (104 + z * 44) * p.s); } }
      } else { // متعلق
        const o = r.on > 0 && this.R.get(r.on), q = o ? seat(o) : { ...at(1), s: at(1).s * S }, d = o ? 1 : 1, sx = q.x + 58 * q.s * d, sy = q.y + 46 * q.s; this.pos.set(r.id, { x: sx + 30 * q.s, y: sy, s: q.s });
        c.fillStyle = 'rgba(214,204,238,.6)'; for (let i = 0; i < 7; i++) { const z = Math.sin(T * 17 + i * 1.9); ell(c, sx + (18 + i * 13) * q.s, sy + (24 + z * 6) * q.s, (12 + z * 4) * q.s, 7 * q.s); c.fill(); }
        c.save(); c.translate(sx, sy); c.scale(q.s, q.s); c.rotate(.62 + Math.sin(T * 14) * .08); const wl = w.l; line(c, [[0, 0], [-32, -8], [-52, -16]], 12, TEAM[wl]); ell(c, -55, -17, 7, 7); c.fillStyle = skin(wl); c.fill(); c.save(); c.translate(26, 6); c.rotate(-1.2); c.fillStyle = TEAM[wl]; rr(c, -20, -8, 40, 52, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; for (const x of [-13, -4, 5]) c.fillRect(x, -6, 3, 48); line(c, [[-8, 42], [-11 + Math.sin(T * 22) * 6, 66]], 13, '#f7f1e4'); line(c, [[9, 42], [12 - Math.sin(T * 22) * 6, 66]], 13, '#f7f1e4'); c.restore(); c.rotate(-.62); c.translate(4, -8); head(c, wl, 'scream', T); c.restore();
      }
    }
    if (this.shk) { // نعال الجار
      const b = this.shk, p = this.pos.get(b.id), a = b.end ? (t - b.end) / 1000 : 0, q = clamp((t - b.t) / Math.max(200, b.T - b.t), 0, 1); if (!p || a > .8 || t > b.T + 2500) this.shk = null;
      else {
        const X = p.x, Y = p.y - 26 * p.s, x = b.end ? X + a * (b.hit ? 110 : 260) * u : lerp(this.nx, X, q), y = b.end ? Y + (b.hit ? -Math.sin(Math.min(1, a * 1.7) * Math.PI) * 56 + a * a * 190 : a * 60) * u : lerp(this.ny, Y, q) - Math.sin(q * Math.PI) * 60 * u;
        if (!b.end) { c.strokeStyle = b.id === e.me ? '#ff3b30' : 'rgba(255,90,70,.85)'; c.lineWidth = 5 * u; c.setLineDash([9 * u, 7 * u]); ell(c, X, Y, (74 - 38 * q) * p.s, (74 - 38 * q) * p.s, T * 3); c.stroke(); c.setLineDash([]); } else if (b.hit && a < .3) { c.fillStyle = '#ffd400'; c.beginPath(); for (let i = 0; i < 16; i++) { const z = i * Math.PI / 8, d = (i % 2 ? 24 : 50) * p.s * (1 + a); c.lineTo(X + Math.cos(z) * d, Y + Math.sin(z) * d); } c.closePath(); c.fill(); }
        c.save(); c.globalAlpha = clamp((.8 - a) * 5, 0, 1); c.translate(x, y); c.rotate(T * 13); nal(c, (b.end ? 20 : 11 + 11 * q) * u); c.restore(); if (!b.end && q < .5) shout(c, clamp(this.nx, 60 * u, W), this.ny + 34 * u, 'أبي أنام!', 17 * u, '#fff', '#a81530', -.05);
      }
    }
    // الددسن قدامنا
    const d = e.who(e.sp), spin = tele ? tele.q : 0, fooled = t - this.fool < 700, bob = Math.sin(T * 11) * 1.4 - (m && m.k === 'W' && t > m.hit - 260 && t < m.hit + 160 ? Math.sin((t - m.hit + 260) / 420 * Math.PI) * 26 * u : 0); c.save(); c.translate(bx, by + bob); c.fillStyle = 'rgba(10,6,30,.4)'; ell(c, 0, 48 * u - bob, 78 * u, 11 * u); c.fill(); c.scale(.8 * u, .8 * u);
    truck(c, d.l, fooled ? 'yay' : tele ? (tele.m.f && tele.q > .5 ? 'wink' : 'yay') : m && t > m.hit && t < m.end ? 'yay' : 'smug', T, tele ? (tele.m.k === 'L' ? -spin : spin) : 0, (tele ? (tele.m.k === 'R' ? 1 : tele.m.k === 'L' ? -1 : 0) * tele.q * .09 : 0) - sw * .12 + brk * .06, !!tele || jerk); c.restore();
    tag(c, bx, by - 122 * u, d.n, d.l, 13 * u, e.me === e.sp);
    // الأسماء والمسكة
    for (const r of list) {
      if (r.st === 2) continue; const p = this.pos.get(r.id), w = e.who(r.id), me = r.id === e.me, hy2 = r.st ? p.y - 34 * p.s : p.y - 74 * p.s, sz = (me ? 14 : 11.5) * u; tag(c, p.x, hy2, w.n, w.l, sz, me);
      if (!r.st && !me) { const bw = 30 * u, y2 = hy2 + sz * .92; c.fillStyle = 'rgba(20,12,24,.5)'; rr(c, p.x - bw / 2, y2, bw, 4.5 * u, 3); c.fill(); c.fillStyle = r.g > 55 ? '#7dff6a' : r.g > 28 ? '#ffd400' : '#ff4b3e'; rr(c, p.x - bw / 2, y2, Math.max(3, bw * r.g / 100), 4.5 * u, 3); c.fill(); }
    }
    for (const r of list) if (r.got && r.st < 2) { const p = this.pos.get(r.id); bubble(c, r.got.k, p.x + 30 * u, p.y - 66 * p.s, .62 * u, (t - r.got.t) / 1000); }
    // اللي طاحوا: يتدحرجون، ثم يركضون ورا المرتبة
    const tail = at(1); for (const r of list) if (r.fly && r.st === 2) {
      const f = r.fly, a = (t - f.t) / 1000, w = e.who(r.id), X0 = clamp(f.x + 96 * u * f.d, 40, W - 34), Y0 = f.y + 84 * u;
      if (a < .55) { const q = a / .55; c.save(); c.translate(lerp(f.x, X0, q), lerp(f.y, Y0, q) - Math.sin(q * Math.PI) * 96 * u); c.rotate(f.d * q * 7 + f.r); c.scale(f.s, f.s); c.translate(0, 44); body(c, w.l, 'air', 'scream', T); c.restore(); }
      else {
        if (!f.sp) { f.sp = 1; for (let i = 0; i < 24; i++) this.drops.push({ x: X0, y: Y0, vx: (Math.random() - .5) * 250 * u, vy: -(60 + Math.random() * 230) * u, r: (3 + Math.random() * 5) * u, a: 0, f: i % 2, z: Math.random() * 6 }); }
        r.z += ((r.c || 0) / 100 - r.z) * Math.min(1, dt * 5); if (a < .7) r.z = 0; // يبعد أول شي، ثم يركض لين يوصل طرف المرتبة
        const f1 = clamp((a - .55) / 1.1, 0, 1), off = (r.i % 3) * 26 * u, TX = tail.x - 66 * u - off, TY = tail.y - 6 * u + off * .35, FX = lerp(X0, lerp(TX, vx, .5), out(f1)), FY = lerp(Y0, lerp(TY, hy + 9 * u, .55), out(f1)), z = r.z ** 1.2, X = lerp(FX, TX, z), Y = lerp(FY, TY, z), k = lerp(lerp(f.s, .42 * u, out(f1)), tail.s * S * .86, z), lie = a < 1.25;
        this.pos.set(r.id, { x: X, y: Y - 40 * k, s: k }); c.fillStyle = 'rgba(10,6,30,.4)'; ell(c, X, Y + 2, 26 * k, 9 * k); c.fill(); c.save(); c.translate(X, Y); c.scale(k * 1.7, k * 1.7); if (lie) { c.translate(0, -6); c.rotate(-1.35); c.translate(0, 14); } man(c, w.l, T, !lie, lie ? 'wet' : r.c > 40 ? 'grip' : 'scream', 0, TX < X - 4); c.restore(); if (lie) for (let i = 0; i < 3; i++) { const q = T * 6 + i * TAU / 3; ell(c, X - 48 * k + Math.cos(q) * 24 * k, Y - 34 * k + Math.sin(q) * 8 * k, 4 * k, 4 * k); c.fillStyle = '#ffd400'; c.fill(); } tag(c, X, Y - 112 * k, w.n, w.l, (r.id === e.me ? 13 : 10.5) * u, r.id === e.me);
      }
    }
    for (const p of this.drops) { p.a += dt; if (p.f) { p.vy += (70 * u - p.vy) * dt * 3; p.vx *= 1 - dt * 2; } else p.vy += 620 * u * dt; p.x += p.vx * dt + (p.f ? Math.sin(p.a * 7 + p.z) * 40 * u * dt : 0); p.y += p.vy * dt; const q = clamp((p.f ? 1.9 : .9) - p.a, 0, 1); c.fillStyle = p.f ? `rgba(255,255,255,${q})` : `rgba(206,194,232,${q * .8})`; p.f ? ell(c, p.x, p.y, p.r * 1.5, p.r * .55, Math.sin(p.a * 5 + p.z)) : ell(c, p.x, p.y, p.r, p.r); c.fill(); } this.drops = this.drops.filter(p => p.a < 1.9); // غبار وريش
    // إنذار السواق
    if (tele) {
      const X = 50 * u, Y = by - 206 * u, k = out(clamp(tele.q * 4, 0, 1)); c.save(); c.translate(X, Y); c.scale(k, k); c.fillStyle = INK; ell(c, 0, 0, 34 * u, 34 * u); c.fill(); c.strokeStyle = tele.m.k === 'B' ? '#ff4b3e' : '#ffd400'; c.lineWidth = 7 * u; c.beginPath(); c.arc(0, 0, 34 * u, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - tele.q)); c.stroke(); icon(c, tele.m.k, 17 * u); c.restore();
      if (!tele.m.auto) shout(c, 56 * u, by - 152 * u, WORD[tele.m.k], 23 * u, '#fff', INK, -.07, k); else shout(c, W * .5, hy + 58 * u, tele.m.auto === 2 ? 'آخر مطب، وهو أكبرهم!' : 'مطب قدام!', 27 * u, '#ffd400', INK, 0, k);
      if (tele.m.k === 'W') { const f = 1 - tele.q, w = (tele.m.auto === 2 ? 27 : 17) * u, Y1 = H - 196 * u + f * 150 * u, L = [[-30, Y1 + 26 * u], [W * .5, Y1 - 8 * u], [W + 30, Y1 + 4 * u]]; c.lineCap = 'butt'; for (const [lw, col, da, dy] of [[w + 6 * u, 'rgba(10,6,30,.5)', [], 6 * u], [w, INK, [], 0], [w, '#ffd400', [24 * u, 24 * u], 0]]) { c.setLineDash(da); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(L[0][0], L[0][1] + dy); c.quadraticCurveTo(L[1][0], L[1][1] + dy, L[2][0], L[2][1] + dy); c.stroke(); } c.setLineDash([]); }
    }
    if (this.shk && !this.shk.end && this.shk.id === e.me) shout(c, W * .56, H - 214 * u, 'نعال! فك يدك!', 33 * u, '#fff', '#a81530', -.03, 1 + Math.sin(t * .02) * .06);
    if (t - this.wipe < 1500) shout(c, W / 2, H * .42, 'الكل صحى!', 42 * u, '#ffd400', '#a81515', -.05, back(clamp((t - this.wipe) / 250, 0, 1)));
    if (fooled) shout(c, 88 * u, by - 152 * u, 'ضحكت عليكم!', 22 * u, '#ffd400', INK, -.07);
    for (const w of this.words) { const a = (t - w.t) / 1000, p = this.pos.get(w.id); if (a < 1.3 && p) shout(c, clamp(p.x, 70 * u, W - 70 * u), clamp(p.y - 58 * u - a * 26 * u, hy * .6, H), w.s, 21 * u, w.col, w.edge, .05, out(clamp(a * 6, 0, 1)) * (a > 1 ? 1 - (a - 1) / .3 : 1)); }
    c.restore();
    if (this.role === 'ride') this.pad(c, W, H, u, t, dt, jerk);
    if (this.role === 'drive') this.panel(c, W, H, u, t);
    if (this.cut) { const r = this.R.get(e.me), show = !!(r && r.st === 0 && r.by); if (this.cut.hidden === show) { this.cut.hidden = !show; if (show) this.cut.querySelector('span').textContent = `افلت ${e.who(r.by).n}!`; } }
  }
  pad(c, W, H, u, t, dt, jerk) { // زر المسكة
    const r = this.R.get(this.e.me), X = W / 2, Y = H - 92 * u, R = 62 * u; if (!r) return; this.tap = Math.max(0, this.tap - dt * 6);
    if (r.st === 0) { const q = r.fl & 1 ? 0 : this.hold ? -(GRIP.drain + (jerk ? GRIP.jerk : 0) + (r.by ? GRIP.hang : 0)) * (r.fl & 2 ? 1.7 : 1) : t > 0 ? GRIP.rest * (r.by ? .25 : 1) : 0; this.g = clamp(this.g + q * dt, 0, 100); this.g += (r.g - this.g) * Math.min(1, dt * 3); if (this.g <= 1 && this.hold) this.hold = 0; } else this.g = r.g;
    const swim = r.st === 2, g = this.g, col = g > 55 ? '#4fe06b' : g > 28 ? '#ffd400' : '#ff4b3e'; c.save(); c.translate(X + (this.hold && g < 28 ? Math.sin(t * .07) * 3 : 0), Y);
    const hang = r.st > 0, k = hang ? 1 + this.tap * .12 + Math.sin(t * .02) * .03 : this.hold ? .93 : 1; c.scale(k, k);
    c.fillStyle = swim ? '#0a6fae' : hang ? '#d92b20' : this.hold ? '#1d1420' : '#fff'; ell(c, 0, 0, R, R); c.fill(); c.lineWidth = 13 * u; c.strokeStyle = 'rgba(20,12,24,.45)'; c.beginPath(); c.arc(0, 0, R + 8 * u, 0, TAU); c.stroke(); c.strokeStyle = hang ? '#fff' : col; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R + 8 * u, -Math.PI / 2, -Math.PI / 2 - TAU * Math.max(.004, (hang ? r.c : g) / 100), true); c.stroke();
    c.fillStyle = hang || this.hold ? '#fff' : '#1d1420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${(hang ? 23 : 25) * u}px Marhey`; c.fillText(swim ? 'اركض!' : hang ? 'اضغط' : this.hold ? 'ماسك' : 'تمسّك', 0, -9 * u); c.font = `800 ${15 * u}px Zain`; c.fillText(swim ? 'اضغط بسرعة' : hang ? 'بسرعة بسرعة!' : this.hold ? 'فك إذا هدى' : 'اضغط مطوّل', 0, 17 * u); c.restore();
  }
  panel(c, W, H, u, t) { // بنزين السواق
    const w = W - 48 * u, X = 24 * u, Y = H - 186 * u; c.fillStyle = 'rgba(20,12,24,.5)'; rr(c, X, Y, w, 13 * u, 7 * u); c.fill(); c.fillStyle = this.fuel > 30 ? '#ffd400' : '#ff4b3e'; rr(c, X + w - Math.max(8, w * this.fuel / 100), Y, Math.max(8, w * this.fuel / 100), 13 * u, 7 * u); c.fill();
    c.font = `800 ${13 * u}px Zain`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.lineWidth = 3; c.strokeStyle = 'rgba(20,12,24,.6)'; c.strokeText('البنزين', W - 26 * u, Y - 11 * u); c.fillText('البنزين', W - 26 * u, Y - 11 * u);
    for (const k in this.btn) { const off = t < 0 || t < this.free || this.fuel < (k === 'F' ? 8 : MOVES[k][2]) || t > GRIP.len - 900; if (this.btn[k].disabled !== off) this.btn[k].disabled = off; } this.e.lock(t < 0 || t > GRIP.len - 2800 || (this.e.has() === K.zig && t < this.free));
  }
}
export function icon(c, k, r) {
  c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = r * .32; c.lineCap = 'round'; c.lineJoin = 'round'; c.save(); if (k === 'L') c.scale(-1, 1);
  if (k === 'R' || k === 'L') { c.beginPath(); c.moveTo(-r * .55, r * .7); c.quadraticCurveTo(-r * .6, -r * .3, r * .5, -r * .3); c.stroke(); poly(c, [[r * .35, -r * .85], [r, -r * .3], [r * .35, r * .25]]); c.fill(); }
  if (k === 'B') { c.fillRect(-r * .62, -r * .7, r * .44, r * 1.4); c.fillRect(r * .18, -r * .7, r * .44, r * 1.4); }
  if (k === 'W') { c.beginPath(); c.moveTo(-r, r * .5); c.lineTo(-r * .62, r * .5); c.bezierCurveTo(-r * .3, r * .5, -r * .34, -r * .5, 0, -r * .5); c.bezierCurveTo(r * .34, -r * .5, r * .3, r * .5, r * .62, r * .5); c.lineTo(r, r * .5); c.stroke(); }
  c.restore();
}
