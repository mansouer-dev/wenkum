// «صادك»: رسم الطريق والرادار وتحكمها
import { TEAM, DEEP, TAU, clamp, lerp, out, back, ell, rr, poly, line, head, tag, shout, skin } from './art.js';
import { ROAD, T as K, carStep } from './core.js';
import { tool, bubble, crate, camel, melon, splat, glass, flame } from './tools.js';
const INK = '#120c1f';

function wheel(c, x, y, r, a) { ell(c, x, y, r, r); c.fillStyle = '#15131c'; c.fill(); ell(c, x, y, r * .56, r * .56); c.fillStyle = '#cfd3dc'; c.fill(); c.strokeStyle = '#6d7284'; c.lineWidth = r * .16; for (let i = 0; i < 3; i++) { const b = a + i * TAU / 6; c.beginPath(); c.moveTo(x - Math.cos(b) * r * .5, y - Math.sin(b) * r * .5); c.lineTo(x + Math.cos(b) * r * .5, y + Math.sin(b) * r * .5); c.stroke(); } }
// سيارة من الجنب، وجهها يسار، الأرض y=0، العرض تقريباً 110
export function car(c, k, look, mood, t, roll, o = {}) {
  const P = o.gray ? '#9a9aa2' : TEAM[look], D = o.gray ? '#6b6b73' : DEEP[look], glass = o.gray ? '#d8d8dd' : '#bfe9f7', w = '#f7f5ef'; c.lineJoin = 'round';
  const hd = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); head(c, look, mood, t); c.restore(); };
  const shape = (p, col) => { poly(c, p); c.fillStyle = col; c.fill(); }, lamp = (x, y, h = 7) => { c.fillStyle = '#fff6c9'; rr(c, x, y, 5, h, 2); c.fill(); }, tail = (x, y, h = 9) => { c.fillStyle = '#ff2d2d'; rr(c, x, y, 4.5, h, 2); c.fill(); };
  switch (k) {
    case 0: // شاص
      c.fillStyle = D; rr(c, 4, -40, 53, 25, 3); c.fill(); c.fillStyle = P; rr(c, 2, -37, 55, 20, 3); c.fill(); shape([[-54, -36], [-26, -38], [-18, -58], [4, -58], [4, -16], [-54, -16]], P); shape([[-21, -40], [-14, -54], [0, -54], [0, -40]], glass); hd(-7, -53, .5); shape([[-24, -39], [2, -39], [2, -16], [-24, -16]], P); c.fillStyle = w; c.fillRect(-54, -28, 111, 5); c.fillStyle = D; c.fillRect(-57, -19, 116, 6); lamp(-55, -35); tail(54, -34); line(c, [[2, -58], [8, -86 + Math.sin(t * 9) * 2]], 1.6, '#ddd'); shape([[8, -86], [25, -82 + Math.sin(t * 11) * 2], [9, -76]], '#12a85a'); wheel(c, -35, -9, 12.5, roll); wheel(c, 35, -9, 12.5, roll); break;
    case 1: // سيدان
      shape([[-30, -32], [-16, -50], [20, -50], [36, -32]], P); shape([[-24, -33], [-13, -46], [0, -46], [0, -33]], glass); shape([[4, -46], [18, -46], [29, -33], [4, -33]], glass); hd(-9, -45, .46); c.fillStyle = P; rr(c, -56, -34, 112, 22, 8); c.fill(); c.fillStyle = D; rr(c, -56, -17, 112, 6, 3); c.fill(); lamp(-55, -29, 6); tail(51, -30, 8); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-44, -30, 86, 2.5); wheel(c, -34, -9, 10.5, roll); wheel(c, 34, -9, 10.5, roll); break;
    case 2: // جمس
      shape([[-32, -36], [-22, -60], [52, -60], [55, -36]], P); shape([[-26, -38], [-18, -55], [-2, -55], [-2, -38]], glass); c.fillStyle = '#33303f'; c.fillRect(3, -55, 20, 17); c.fillRect(27, -55, 21, 17); hd(-9, -51, .5); c.fillStyle = P; rr(c, -57, -38, 114, 26, 6); c.fill(); c.fillStyle = D; rr(c, -57, -18, 114, 7, 3); c.fill(); c.fillStyle = '#d8dae2'; rr(c, -57, -34, 6, 14, 2); c.fill(); lamp(-54, -35); tail(53, -36, 13); wheel(c, -34, -10, 12, roll); wheel(c, 35, -10, 12, roll); break;
    case 3: // صغيرة
      c.beginPath(); c.moveTo(-46, -30); c.quadraticCurveTo(-30, -58, 6, -58); c.quadraticCurveTo(38, -58, 44, -30); c.closePath(); c.fillStyle = P; c.fill(); c.beginPath(); c.moveTo(-31, -33); c.quadraticCurveTo(-20, -52, 0, -53); c.lineTo(0, -33); c.closePath(); c.fillStyle = glass; c.fill(); c.beginPath(); c.moveTo(5, -53); c.quadraticCurveTo(28, -52, 34, -33); c.lineTo(5, -33); c.closePath(); c.fill(); hd(-9, -48, .5); c.fillStyle = P; rr(c, -48, -36, 96, 25, 11); c.fill(); c.fillStyle = D; rr(c, -46, -17, 92, 6, 3); c.fill(); lamp(-47, -30, 8); tail(43, -31, 9); wheel(c, -29, -9, 10.5, roll); wheel(c, 29, -9, 10.5, roll); break;
    case 4: // ددسن محمل بطيخ
      for (const [x, y, r] of [[16, -40, 9], [31, -41, 10], [46, -39, 8], [24, -51, 8.5], [38, -52, 8]]) { ell(c, x, y, r * 1.12, r); c.fillStyle = o.gray ? '#888' : '#2f9e44'; c.fill(); c.strokeStyle = o.gray ? '#555' : '#14532d'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(x, y, r * .5, r, 0, 0, TAU); c.stroke(); } c.fillStyle = P; rr(c, 4, -36, 54, 20, 3); c.fill(); c.strokeStyle = w; c.lineWidth = 2.6; c.beginPath(); for (const x of [8, 24, 40, 55]) { c.moveTo(x, -36); c.lineTo(x, -47); } c.moveTo(6, -46); c.lineTo(57, -46); c.stroke(); shape([[-55, -33], [-26, -35], [-17, -53], [4, -53], [4, -15], [-55, -15]], P); shape([[-21, -37], [-14, -49], [0, -49], [0, -37]], glass); hd(-7, -48, .48); shape([[-25, -36], [2, -36], [2, -15], [-25, -15]], P); c.fillStyle = D; c.fillRect(-57, -18, 116, 6); lamp(-56, -31, 6); tail(55, -31, 8); wheel(c, -35, -9, 10.5, roll); wheel(c, 35, -9, 10.5, roll); break;
    case 5: // كوبيه
      c.beginPath(); c.moveTo(-30, -27); c.quadraticCurveTo(-12, -46, 10, -46); c.quadraticCurveTo(32, -45, 48, -28); c.closePath(); c.fillStyle = P; c.fill(); c.beginPath(); c.moveTo(-21, -28); c.quadraticCurveTo(-8, -41, 6, -42); c.lineTo(6, -28); c.closePath(); c.fillStyle = glass; c.fill(); hd(-6, -41, .45); c.beginPath(); c.moveTo(-59, -15); c.quadraticCurveTo(-57, -28, -28, -29); c.lineTo(48, -30); c.quadraticCurveTo(59, -29, 58, -13); c.lineTo(-58, -12); c.closePath(); c.fillStyle = P; c.fill(); c.fillStyle = INK; rr(c, 40, -41, 21, 4, 2); c.fill(); c.fillRect(47, -39, 3, 9); c.fillStyle = w; shape([[-10, -29], [2, -29], [-6, -13], [-18, -13]], w); c.fillStyle = D; rr(c, -58, -15, 116, 5, 2); c.fill(); lamp(-56, -24, 5); tail(54, -26, 7); wheel(c, -36, -9, 11, roll); wheel(c, 36, -9, 11, roll); break;
    case 6: // باص
      c.fillStyle = P; rr(c, -55, -62, 112, 50, 9); c.fill(); c.fillStyle = glass; shape([[-50, -38], [-50, -52], [-45, -57], [-27, -57], [-27, -38]], glass); c.fillStyle = '#33303f'; for (const x of [-20, 1, 22]) { rr(c, x, -56, 17, 16, 3); c.fill(); } hd(-37, -46, .47); c.fillStyle = w; c.fillRect(-55, -33, 112, 6); c.fillStyle = D; rr(c, -56, -18, 114, 7, 3); c.fill(); lamp(-56, -28, 8); tail(53, -30, 12); wheel(c, -34, -9, 11, roll); wheel(c, 36, -9, 11, roll); break;
    default: // وايت موية
      c.fillStyle = D; rr(c, -20, -20, 80, 8, 3); c.fill(); c.fillStyle = w; rr(c, -16, -58, 74, 40, 19); c.fill(); c.fillStyle = P; c.fillRect(-14, -42, 70, 9); c.fillStyle = o.gray ? '#666' : '#1583c7'; c.font = '800 13px Zain'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ماء', 21, -50); c.fillStyle = P; rr(c, -57, -56, 38, 44, 7); c.fill(); shape([[-54, -36], [-52, -50], [-28, -50], [-28, -36]], glass); hd(-38, -46, .48); c.fillStyle = P; c.fillRect(-57, -36, 38, 10); c.fillStyle = D; rr(c, -59, -18, 40, 7, 3); c.fill(); lamp(-58, -30, 7); tail(56, -24, 9); wheel(c, -39, -9, 11.5, roll); wheel(c, 21, -9, 11.5, roll); wheel(c, 44, -9, 11.5, roll);
  }
}

export class RadarView {
  constructor(e) {
    this.e = e; this.C = new Map(e.ids.map((id, i) => [id, { id, i, d: 0, v: 0, fl: 0, rk: 0, fn: 0, roll: 0, got: null, spl: -9e9, jolt: -9e9 }])); this.ready = 1500; this.lock = 0; this.bl = null; this.fl = -9e9; this.fake = -9e9; this.shots = []; this.hold = 0; this.v = 0; this.d = 0; this.words = []; this.hits = 0; this.fly = []; this.cam = null; this.nos = -1e9; this.safe = -1e9; this.goo = -9e9; this.blind = -9e9;
    this.role = e.me === e.sp ? 'cam' : this.C.has(e.me) ? 'car' : 'see';
    if (this.role === 'cam') { this.btn = { S: e.btn('S', 'صوّر!', 'cam', () => { e.send({ a: 'S' }); }, 'big'), F: e.btn('F', 'وهمة', 'fake', () => { e.send({ a: 'F' }); }, 'alt') }; e.slot(); }
  }
  help() { return this.role === 'cam' ? 'صوّرهم وهم مسرعين. الوهمة تخوّفهم' : 'اضغط تسرع، وفك أول ما يلمع الأحمر'; }
  press(d) { if (this.role !== 'car' || d === this.hold) return; const r = this.C.get(this.e.me); if (r.rk) return; this.hold = d; this.e.send({ h: d }); }
  used(k) { if (k === K.nos) this.nos = this.e.t() + ROAD.nos; }
  say(id, s, c = '#fff', b = INK) { this.words.push({ id, s, c, b, t: this.e.t() }); if (this.words.length > 6) this.words.shift(); }
  event(e) {
    const t = this.e.t(), k = e[0], me = this.e.me, r = this.C.get(e[1]);
    if (k === 'b') { this.bl = { t: e[2], T: e[3], n: e[1] }; this.e.snd.play('beep'); }
    if (k === 'x') { this.ready = e[3]; if (e[2]) { this.fl = t; this.e.snd.play('shutter'); this.lock = t + 300; } else { this.fake = t; this.lock = t + 500; this.e.snd.play('haha'); } }
    if (k === 'c' && r) { this.hits++; r.jolt = t; this.shots.push({ id: e[1], v: e[2], a: e[3], t }); if (e[1] === me) { this.v = Math.min(this.v, ROAD.cut); this.nos = -1e9; this.safe = t + ROAD.safe - 250; this.e.buzz([60, 40, 60]); this.e.snd.play('busted'); } else this.e.snd.play('stamp'); }
    if (k === 'a' && r) { r.rk = e[2]; if (e[1] === me) { this.hold = 0; this.e.snd.play('win'); } this.say(e[1], ['وصل أول!', 'الثاني', 'الثالث'][e[2] - 1] || 'وصل', '#8dffa8'); }
    if (k === 'T' && r) { r.got = { k: e[2], t }; if (e[1] === me) this.e.snd.play('pop'); }
    if (k === 'U') { if (e[2] === K.mel) { this.fly.push({ a: e[1], b: e[3], t }); this.e.snd.play('use'); } else if (e[2] === K.cam) { this.cam = { id: e[3], t, T: e[4] }; this.e.snd.play('swell'); if (e[3] === me) this.e.buzz(80); } else if (r) { this.say(e[1], e[2] === K.nos ? 'دعسة!' : 'مراية!', '#ffd400'); this.e.snd.play('use'); } }
    if (k === 'V' && r) {
      if (e[3] === K.mel) { r.spl = t; r.jolt = t; if (e[1] === me) { this.v = Math.min(this.v, 85); this.nos = -1e9; this.goo = t; this.e.buzz(50); } this.say(e[1], e[1] === me ? 'بطيخة من ' + this.e.who(e[2]).n : 'بطيخة!', '#fff', '#c4233a'); this.e.snd.play('stamp'); }
      if (e[3] === K.cam) { if (this.cam) this.cam.end = t; if (e[4]) { this.hits++; r.jolt = t; if (this.cam) this.cam.hit = 1; if (e[1] === me) { this.v = Math.min(this.v, 45); this.nos = -1e9; this.e.buzz([80, 40, 80]); } this.say(e[1], 'صدم الجمل!', '#ffd400', '#a81515'); this.e.snd.play('busted'); } else this.say(e[1], 'سلم منه!', '#8dffa8'); }
      if (e[3] === K.mir) { this.blind = t; this.say(e[1], 'ردّها عليه!', '#8dffa8'); this.e.snd.play('up'); }
    }
  }
  snap(s) { const t = this.e.t(); this.ready = s[1]; for (const [id, d, v, fl, rk, fn, k] of s[2]) { const r = this.C.get(id); if (!r) continue; r.d = d + v * Math.max(0, t - s[0]) / 1000; r.v = v; r.fl = fl; r.rk = rk; r.fn = fn; if (id === this.e.me) this.e.tool(rk ? 0 : k); } if (this.role === 'cam') this.e.tool(s[3]); }
  hud() { const r = this.C.get(this.e.me); return { left: Math.max(0, ROAD.len - this.e.t()), txt: this.role === 'cam' ? `صدت ${this.hits}` : r && r.fn ? `مخالفاتك ${r.fn}` : 'الحد 120' }; }

  draw(c, W, H, dt) {
    const e = this.e, t = e.t(), T = t / 1000, u = Math.min(W / 390, H / 720), n = this.C.size, me = this.C.get(e.me), blink = this.bl && t >= this.bl.t && t < this.bl.T, awake = t >= this.ready - 100 && t > 0, since = t - this.fl, spot = new Map();
    let g = c.createLinearGradient(0, 0, 0, H * .32); g.addColorStop(0, '#140d33'); g.addColorStop(.6, '#5b2a6e'); g.addColorStop(1, '#ff8a4a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${.35 + .3 * Math.sin(T * 2 + i * 3)})`; const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6; ell(c, (a - Math.floor(a)) * W, (b - Math.floor(b)) * H * .17, 1.2, 1.2); c.fill(); }
    const y0 = H * .315, y1 = H - 196 * u, rh = Math.min(86 * u, (y1 - y0) / n), top = y0 + Math.max(0, (y1 - y0 - rh * n) * .35); this.mid = H - 184 * u;
    c.fillStyle = '#7a3a52'; c.beginPath(); c.moveTo(0, top - 40 * u); c.quadraticCurveTo(W * .25, top - 92 * u, W * .5, top - 44 * u); c.quadraticCurveTo(W * .78, top - 84 * u, W, top - 34 * u); c.lineTo(W, top); c.lineTo(0, top); c.fill(); c.fillStyle = '#4d2440'; c.beginPath(); c.moveTo(0, top - 14 * u); c.quadraticCurveTo(W * .4, top - 52 * u, W, top - 9 * u); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    // لوحة المطار
    c.fillStyle = '#c9ccd6'; c.fillRect(38 * u, top - 84 * u, 4 * u, 80 * u); c.fillRect(82 * u, top - 84 * u, 4 * u, 80 * u); c.fillStyle = '#0d7a45'; rr(c, 14 * u, top - 122 * u, 96 * u, 44 * u, 6 * u); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2 * u; rr(c, 18 * u, top - 118 * u, 88 * u, 36 * u, 4 * u); c.stroke(); c.fillStyle = '#fff'; c.font = `800 ${18 * u}px Zain`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('المطار', 70 * u, top - 99 * u); c.save(); c.translate(34 * u, top - 100 * u); poly(c, [[-9 * u, 0], [0, -7 * u], [0, -3 * u], [9 * u, -3 * u], [9 * u, 3 * u], [0, 3 * u], [0, 7 * u]]); c.fill(); c.restore();
    c.save(); c.translate(W * .1, top - 126 * u); c.fillStyle = '#c9ccd6'; rr(c, -14 * u, -17 * u, 28 * u, 28 * u, 14 * u); c.fill(); c.fillStyle = '#fff'; ell(c, 0, -3 * u, 13 * u, 13 * u); c.fill(); c.lineWidth = 3.4 * u; c.strokeStyle = '#e3242b'; ell(c, 0, -3 * u, 11 * u, 11 * u); c.stroke(); c.fillStyle = INK; c.font = `800 ${11 * u}px Zain`; c.fillText('120', 0, -2.4 * u); c.restore();
    this.watcher(c, W * .62, top - 4 * u, u, t, T, awake, blink, since);
    // المسارات
    const xs = W - 58 * u, xe = 66 * u, X = d => lerp(xs, xe, clamp(d / ROAD.D, 0, 1)); if (me && this.role === 'car') this.mine(dt, me, t);
    for (const r of this.C.values()) {
      const y = top + r.i * rh, k = rh / 84, mineR = r === me, v = mineR && this.role === 'car' ? this.v : r.v, dd = mineR && this.role === 'car' ? this.d : r.d; r.sd = r.sd === undefined ? dd : r.sd + (dd - r.sd) * Math.min(1, dt * 9); r.sv = r.sv === undefined ? v : r.sv + (v - r.sv) * Math.min(1, dt * 12); r.roll -= r.sv * dt * .16; r.off = ((r.off || 0) + r.sv * dt * 2.1 * u) % (46 * u);
      c.fillStyle = mineR ? '#3d3550' : r.i % 2 ? '#2c2540' : '#332b49'; c.fillRect(0, y, W, rh); c.fillStyle = 'rgba(255,255,255,.62)'; for (let x = -46 * u + r.off; x < W; x += 46 * u) c.fillRect(x, y + rh - 2.4 * u, 24 * u, 2.6 * u);
      if (mineR) { c.fillStyle = '#ffd400'; c.fillRect(W - 4 * u, y, 4 * u, rh); }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#15101f'; c.fillRect(22 * u + j * 6 * u, y + i * rh / 4, 6 * u, rh / 4); }
      const x = X(r.sd), gy = y + rh - 9 * u * k, S = .74 * u * k, safe = r.fl & 1, nos = r.fl & 2, mir = r.fl & 4, hot = r.sv > ROAD.lim + 2, w = e.who(r.id), jolt = t - r.jolt; spot.set(r.id, [x, gy, k]);
      if (e.go.x) for (const b of ROAD.box) if (r.sd < b && !r.rk) { c.save(); c.translate(X(b), gy - 13 * u * k - Math.abs(Math.sin(T * 3 + b)) * 3 * u); crate(c, .72 * u * k, T + b); c.restore(); } // كراتين الأدوات
      c.save(); c.translate(x - 40 * u * k, gy - 20 * u * k); const L = c.createLinearGradient(0, 0, -96 * u, 0); L.addColorStop(0, 'rgba(255,240,170,.42)'); L.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = L; poly(c, [[0, -3], [-96 * u, -17 * u * k], [-96 * u, 24 * u * k], [0, 5]]); c.fill(); c.restore();
      if (r.sv > 142) { c.strokeStyle = `rgba(255,255,255,${(r.sv - 142) / 90})`; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const q = ((T * 6 + i * .27) % 1), Y = gy - (10 + i * 10) * u * k; c.beginPath(); c.moveTo(x + (48 + q * 40) * u * k, Y); c.lineTo(x + (72 + q * 62) * u * k, Y); c.stroke(); } c.save(); c.translate(x + 42 * u * k, gy - 11 * u * k); c.scale(u * k, u * k * (nos ? .95 : .5)); flame(c, nos ? 78 : (r.sv - 130) * .34, T); c.restore(); }
      c.save(); c.translate(x + (hot ? Math.sin(t * .05 + r.i) * .9 : 0) + (jolt < 420 ? Math.sin(jolt * .07) * 4 * (1 - jolt / 420) * u : 0), gy + Math.sin(T * 17 + r.i) * (r.sv > 60 ? .8 : 0)); c.scale(S, S); if (jolt < 420) c.rotate(-.06 * (1 - jolt / 420)); car(c, w.l, w.l, jolt < 1100 ? 'sad' : r.rk ? 'yay' : blink && hot ? 'scream' : hot ? 'yay' : 'idle', T, r.roll); if (mir) { c.save(); c.translate(-20, -84 + Math.sin(T * 6) * 2); glass(c, 13, T); c.restore(); } if (t - r.spl < 1700) { c.globalAlpha = clamp((1700 - (t - r.spl)) / 500, 0, 1); c.translate(-14, -40); splat(c, 21, r.i); } c.restore();
      const nx = clamp(x, 44 * u, W - 44 * u), ny = y + 10 * u * k + 1; if (rh > 40) tag(c, nx, ny, w.n, w.l, (mineR ? 13 : 11.5) * u * Math.max(.8, k), mineR);
      const side = (nx > W * .5 ? -1 : 1) * (25 + [...w.n].length * 3.3) * u; if (!r.rk && t > 0 && !(mineR && this.role === 'car')) { c.font = `800 ${17 * u * Math.max(.8, k)}px Zain`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = hot ? '#ff6b5e' : '#8dffa8'; c.fillText(Math.round(r.sv), nx + side, ny + 1.5 * u); }
      if (safe && !r.rk) { const X2 = nx + side * (mineR && this.role === 'car' ? 1.25 : 2.35), fs = 11.5 * u * Math.max(.8, k); c.fillStyle = '#12a85a'; rr(c, X2 - fs * 2.2, ny - fs * .7, fs * 4.4, fs * 1.4, fs); c.fill(); c.fillStyle = '#fff'; c.font = `800 ${fs}px Zain`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('مدفوعة', X2, ny + 1 * u); }
      if (r.got) bubble(c, r.got.k, clamp(x + 4 * u, 30 * u, W - 30 * u), gy - 46 * u * k, .72 * u * k, (t - r.got.t) / 1000);
      if (r.fn) { for (let i = 0; i < Math.min(6, r.fn); i++) { c.save(); c.translate(W - 14 * u - i * 11 * u, y + 13 * u * k); c.rotate(-.12 + i * .05); c.fillStyle = '#fff'; c.fillRect(-5 * u, -6 * u, 10 * u, 13 * u); c.fillStyle = '#e3242b'; c.fillRect(-3.4 * u, -4 * u, 6.8 * u, 2.4 * u); c.fillStyle = '#999'; c.fillRect(-3.4 * u, 0, 6.8 * u, 1.2 * u); c.fillRect(-3.4 * u, 2.6 * u, 5 * u, 1.2 * u); c.restore(); } }
    }
    for (const f of this.fly) { const q = (t - f.t) / 700, A = spot.get(f.a), B = spot.get(f.b); if (q >= 1 || !A || !B) { f.off = 1; continue; } c.save(); c.translate(lerp(A[0] - 20 * u, B[0] - 8 * u, q), lerp(A[1] - 40 * u, B[1] - 34 * u, q) - Math.sin(q * Math.PI) * 74 * u); c.rotate(q * 9); melon(c, 14 * u); c.restore(); } this.fly = this.fly.filter(f => !f.off);
    if (this.cam) this.beast(c, W, u, t, T, spot);
    for (const w of this.words) { const a = (t - w.t) / 1000, p = spot.get(w.id); if (a < 1.4 && p) shout(c, clamp(p[0], 76 * u, W - 76 * u), p[1] - 34 * u * p[2] - a * 8 * u, w.s, 19 * u, w.c, w.b, -.05, back(clamp(a * 4, 0, 1)) * (a > 1.15 ? 1 - (a - 1.15) * 4 : 1)); }
    if (blink && this.role === 'car' && t > this.safe && !me.rk) { c.strokeStyle = '#ff2a2a'; c.lineWidth = 15 * u; c.strokeRect(0, 0, W, H); } // إطار أحمر ثابت: الإنذار يبان وين ما كانت عينك
    // الفلاش والصور
    if (since < 420) { c.fillStyle = `rgba(255,255,255,${(e.calm ? .35 : .62) * (1 - since / 420) ** 1.5})`; c.fillRect(0, 0, W, H); }
    this.shots = this.shots.filter(s => t - s.t < 1700); const big = this.shots.find(s => s.id === e.me), oth = this.shots.filter(s => s !== big);
    oth.forEach((s, i) => this.photo(c, s, W - (64 + (i % 3) * 14) * u, top + (this.C.get(s.id).i + .5) * rh, .56 * u, t, .08 - (i % 2) * .16)); if (big) this.photo(c, big, W * .33, top - 116 * u, 1.06 * u, t, -.07); // فوق، عشان ما تغطي سيارتك وأنت تكمّل
    if (this.role === 'car') { this.dash(c, W, H, u, t, blink, me); this.mess(c, W, H, u, t); } if (this.role === 'cam') this.panel(W, H, u, t);
    if (t - this.fake < 800) shout(c, W * .62, top - 108 * u, 'ضحكت عليكم!', 20 * u, '#ffd400', INK, -.05); else if (t - this.blind < 1600) shout(c, W * .62, top - 150 * u, 'انعمى!', 24 * u, '#fff', '#e3242b', -.05);
  }
  mine(dt, r, t) { // سيارتي تتحرك عندي فوراً، ثم تتعدل على حساب الخادم. نحسب بالوقت الفعلي عشان الجوال البطيء ما يفرق
    let el = clamp((t - (this.mt ?? t)) / 1000, 0, 1); this.mt = t; if (t < 0) return; if (r.rk) { this.v = Math.max(0, this.v - 60 * dt); this.d = Math.max(this.d, ROAD.D); return; } while (el > 0) { const q = Math.min(el, .025); this.v = carStep(this.v, this.hold, q, t < this.nos); this.d += this.v * q; el -= q; } const lag = r.d - this.d; this.d += lag * Math.min(1, dt * (Math.abs(lag) > 160 ? 8 : 1.6));
  }
  beast(c, W, u, t, T, spot) { // الجمل قدام الأول
    const b = this.cam, p = spot.get(b.id), q = clamp((t - b.t) / Math.max(200, b.T - b.t), 0, 1), a = b.end ? (t - b.end) / 1000 : 0; if (!p || a > 1.3 || t > b.T + 2500) { this.cam = null; return; } const [x, gy, k] = p; b.x = b.x === undefined || !b.end ? Math.max(30 * u, x - 96 * u * k) : b.x;
    c.save(); c.globalAlpha = clamp(Math.min(q * 5, a > .8 ? (1.3 - a) * 2 : 1), 0, 1); c.translate(b.x, gy - (1 - out(clamp(q * 1.6, 0, 1))) * 46 * u + (b.hit && a < .5 ? -Math.sin(a * TAU) * 22 * u : 0)); c.scale(.92 * u * k, .92 * u * k); if (b.hit && a < .6) c.rotate(Math.sin(a * 30) * .12); camel(c, T, q < .7 || (b.end && !b.hit)); c.restore();
    if (!b.end && b.id === this.e.me) { const z = 1 + Math.sin(t * .02) * .06; shout(c, W / 2, this.mid || gy, 'جمل قدامك! فك!', 34 * u, '#ffd400', '#a81515', -.03, z); }
  }
  mess(c, W, H, u, t) { // البطيخ على قزازي
    const a = (t - this.goo) / 1000; if (a > 1.7) return; c.save(); c.globalAlpha = clamp((1.7 - a) * 1.6, 0, .92); for (const [x, y, r, n] of [[.07, .42, 64, 1], [.95, .6, 72, 4], [.62, .3, 40, 7], [.14, .84, 46, 2]]) { c.save(); c.translate(W * x, H * y + a * a * 26 * u); const q = back(clamp(a * 7 - n * .05, 0, 1)); c.scale(q, q * (1 + a * .12)); splat(c, r * u, n); c.restore(); } c.restore();
  }
  photo(c, s, x, y, k, t, rot) { // صورة الرادار
    const a = (t - s.t) / 1000, q = back(clamp(a * 5, 0, 1)), f = a > 1.35 ? 1 - (a - 1.35) / .35 : 1, w = this.e.who(s.id); c.save(); c.globalAlpha = clamp(f, 0, 1); c.translate(x, y); c.rotate(rot); c.scale(k * q, k * q);
    c.fillStyle = '#fff'; rr(c, -72, -56, 144, 116, 5); c.fill(); c.save(); rr(c, -65, -49, 130, 76, 2); c.clip(); c.fillStyle = '#2a2a30'; c.fillRect(-65, -49, 130, 76); c.fillStyle = '#55555d'; c.fillRect(-65, 11, 130, 20); const g = c.createRadialGradient(-10, -8, 6, -10, -8, 78); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-65, -49, 130, 76); c.save(); c.translate(2, 21); c.scale(.98, .98); car(c, w.l, w.l, 'scream', 1.1, 0, { gray: 1 }); c.restore(); c.fillStyle = '#fff'; c.font = '800 12px Zain'; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText(`${s.v} كم/س`, 60, -45); c.restore();
    c.fillStyle = INK; c.font = '800 15px Zain'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`مخالفة ${s.a} ريال`, 0, 44); if (s.id === this.e.me) shout(c, 46, 62, 'ناقص نقطة', 15, '#ffd400', INK, .06); shout(c, -30, -34, 'صادك!', 25, '#fff', '#e3242b', -.16, back(clamp(a * 4 - .6, 0, 1))); c.restore();
  }
  watcher(c, x, y, u, t, T, awake, blink, since) { // خويك الرادار على كرسي بلاستيك
    const w = this.e.who(this.e.sp), s = skin(w.l), zz = !awake && !blink && t > 0; c.save(); c.translate(x, y); c.scale(u, u);
    c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 34, 0, 62, 7); c.fill();
    c.strokeStyle = '#f2f2f2'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(54, -58); c.lineTo(58, 0); c.moveTo(24, -24); c.lineTo(20, 0); c.stroke(); c.fillStyle = '#f2f2f2'; rr(c, 18, -30, 44, 8, 4); c.fill(); rr(c, 48, -64, 10, 38, 4); c.fill();
    line(c, [[40, -34], [16, -32], [12, -2]], 13, '#dfe3e6'); line(c, [[42, -34], [22, -30], [20, -1]], 13, '#fdfbf6'); ell(c, 8, 0, 9, 4); c.fillStyle = '#5b3a22'; c.fill(); ell(c, 16, 1, 9, 4); c.fill();
    c.beginPath(); c.moveTo(28, -28); c.quadraticCurveTo(24, -66, 34, -74); c.lineTo(52, -74); c.quadraticCurveTo(60, -60, 56, -28); c.closePath(); c.fillStyle = '#fdfbf6'; c.fill(); c.fillStyle = TEAM[w.l]; c.beginPath(); c.moveTo(30, -73); c.quadraticCurveTo(24, -54, 27, -40); c.quadraticCurveTo(42, -36, 57, -40); c.quadraticCurveTo(60, -58, 54, -73); c.quadraticCurveTo(42, -66, 30, -73); c.closePath(); c.fill(); c.fillStyle = '#ffef5a'; c.fillRect(26, -56, 32, 4);
    if (zz) { line(c, [[34, -66], [20, -58], [14, -74 + Math.sin(T * 3) * 3]], 9, '#fdfbf6'); c.save(); c.translate(12, -80 + Math.sin(T * 3) * 3); c.fillStyle = '#fff'; poly(c, [[-5, -8], [5, -8], [3.4, 3], [-3.4, 3]]); c.fill(); c.fillStyle = '#c4581a'; c.fillRect(-4, -6, 8, 5); c.restore(); } else { line(c, [[34, -64], [14, -56], [-6, -62]], 9, '#fdfbf6'); ell(c, -8, -62, 5, 5); c.fillStyle = s; c.fill(); }
    c.save(); c.translate(43, -98); c.scale(.8, .8); head(c, w.l, since < 700 ? 'yay' : blink ? 'smug' : zz ? 'idle' : 'smug', T); c.restore();
    // الكاميرا
    line(c, [[-24, -52], [-40, 0]], 4.5, '#8f93a3'); line(c, [[-24, -52], [-10, 0]], 4.5, '#8f93a3'); line(c, [[-24, -52], [-25, 2]], 4.5, '#b9bcc9'); c.fillStyle = '#e9ebf1'; rr(c, -56, -92, 58, 42, 9); c.fill(); c.fillStyle = '#b9bcc9'; rr(c, -56, -60, 58, 10, 5); c.fill(); c.fillStyle = '#2b2f3a'; rr(c, -18, -99, 16, 9, 3); c.fill();
    ell(c, -34, -73, 17, 17); c.fillStyle = '#1b1e29'; c.fill(); if (zz) { c.fillStyle = '#8f93a3'; ell(c, -34, -73, 14, 14); c.fill(); c.strokeStyle = '#1b1e29'; c.lineWidth = 2.6; c.beginPath(); c.arc(-34, -76, 9, .25 * Math.PI, .75 * Math.PI); c.stroke(); const z = (this.ready - t) / ROAD.load; c.fillStyle = 'rgba(20,12,30,.6)'; rr(c, -58, -112, 62, 8, 4); c.fill(); c.fillStyle = '#ffd400'; rr(c, -58, -112, Math.max(6, 62 * (1 - clamp(z, 0, 1))), 8, 4); c.fill(); }
    else { ell(c, -34, -73, 13, 13); c.fillStyle = '#fff'; c.fill(); ell(c, -36 + Math.sin(T * 1.9) * 4, -71, 6.6, 6.6); c.fillStyle = blink ? '#ff1f1f' : '#2b7bff'; c.fill(); ell(c, -36 + Math.sin(T * 1.9) * 4, -71, 3, 3); c.fillStyle = '#120c1f'; c.fill(); }
    ell(c, -8, -84, 4.4, 4.4); c.fillStyle = blink ? '#ff1f1f' : '#5a1f2a'; c.fill(); if (blink) { const q = (t - this.bl.t) / (this.bl.T - this.bl.t); c.strokeStyle = `rgba(255,40,40,${1 - q * .5})`; c.lineWidth = 5; ell(c, -30, -73, 32 + q * 30, 32 + q * 30); c.stroke(); }
    c.restore(); tag(c, x + 44 * u, y - 134 * u, w.n, w.l, 13 * u, this.e.me === this.e.sp);
  }
  dash(c, W, H, u, t, blink, me) { // عداد السرعة
    const X = W / 2, Y = H - 52 * u, R = 98 * u, a0 = Math.PI * 1.04, a1 = Math.PI * 1.96, A = v => lerp(a0, a1, clamp(v / 200, 0, 1.06)), v = this.v, hot = v > ROAD.lim + 2; c.save(); if (hot && !this.e.calm) c.translate(Math.sin(t * .06) * 1.6, 0);
    c.beginPath(); c.arc(X, Y, R + 15 * u, Math.PI * .97, Math.PI * 2.03); c.closePath(); c.fillStyle = t < this.safe ? '#0b4a2a' : blink ? '#b3122a' : '#160f26'; c.fill(); c.lineWidth = 15 * u; c.beginPath(); c.arc(X, Y, R - 4 * u, a0, A(120)); c.strokeStyle = '#2fd66b'; c.stroke(); c.beginPath(); c.arc(X, Y, R - 4 * u, A(120), a1); c.strokeStyle = '#ff3b30'; c.stroke();
    c.fillStyle = '#fff'; c.font = `800 ${12 * u}px Zain`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const k of [0, 40, 80, 120, 160, 200]) c.fillText(k, X + Math.cos(A(k)) * (R - 24 * u), Y + Math.sin(A(k)) * (R - 24 * u));
    const a = A(v); c.save(); c.translate(X, Y); c.rotate(a); poly(c, [[-10 * u, -4.5 * u], [R - 12 * u, -1.6 * u], [R - 12 * u, 1.6 * u], [-10 * u, 4.5 * u]]); c.fillStyle = '#ffd400'; c.fill(); c.restore(); ell(c, X, Y, 11 * u, 11 * u); c.fillStyle = '#ffd400'; c.fill();
    c.font = `800 ${40 * u}px Zain`; c.fillStyle = hot ? '#ff6257' : '#fff'; c.fillText(Math.round(v), X, Y - 37 * u); c.restore();
    c.font = `800 ${17 * u}px Zain`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(me.rk ? 'وصلت! ارتاح' : this.cam && !this.cam.end && this.cam.id === this.e.me ? 'جمل! فك!' : blink && t > this.safe ? 'فك فك فك!' : t < this.safe ? 'دفعتها! امش براحتك' : this.hold ? 'مسرع...' : 'اضغط مطوّل تسرع', X, H - 22 * u);
  }
  panel(W, H, u, t) { const rdy = t >= this.ready && t >= this.lock && t > 1200, bl = this.bl && t < this.bl.T; this.btn.S.disabled = !rdy || !!bl; this.btn.F.disabled = t < this.lock || !!bl || t < 1200; this.e.lock(t < 1200 || (this.e.has() === K.two && (!rdy || !!bl))); const s = this.btn.S.querySelector('span'), x = rdy || bl ? 'صوّر!' : 'يشحن...'; if (s && s.textContent !== x) s.textContent = x; }
}
