// منطق الغرفة والألعاب الثلاث. نفس الملف يشتغل على Cloudflare (أونلاين) وداخل الجوال (لعب فردي ضد الكمبيوتر).
export const MAX = 8, TICK = 50, LEAD = 3400;
export const GAMES = ['grip', 'radar', 'sheep'];
const SUB = 25, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const isInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

// الاسم: 12 حرف، بلا رموز تحكم ولا أحرف تقلب الاتجاه ولا تراكم تشكيل
export function cleanName(s) {
  s = String(s ?? '').slice(0, 200).normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, 12).join('').trim() || 'لاعب';
}

/* ------------------------------------------------ تمسّك: موزة البحر ------------------------------------------------ */
// [الإنذار، مدة الرجّة، البنزين]
export const MOVES = { R: [700, 480, 22], L: [700, 480, 22], B: [560, 340, 30], W: [900, 700, 26] };
export const GRIP = { len: 40000, drain: 17, jerk: 20, rest: 33, hang: 13, fuel: 13 };
class Grip {
  constructor({ ids, sp, bots, rnd, lag }) {
    Object.assign(this, { rnd, lag, sp, bots: new Set(bots), te: -LEAD, last: -LEAD, ev: [], ms: [], fuel: 100, free: 600, falls: 0, auto: 13000, n: 0, fin: 0, done: false, bd: 1200 });
    this.R = ids.filter(i => i !== sp).map((id, seat) => ({ id, seat, g: 100, h: 0, st: 0, q: [], on: 0, by: 0, c: 0, x: 0, miss: 0, out: 0, slips: 0, saves: 0, kicks: 0, rt: 0, b: { n: 0, on: 0, off: 0, re: 210 + rnd() * 150, bad: .05 + rnd() * .1, tap: 0 } }));
  }
  who(id) { return this.R.find(r => r.id === id); }
  bot(id, on) { this.bots[on ? 'add' : 'delete'](id); const r = this.who(id); if (r) r.h = 0; }
  input(id, m, at, t) {
    if (id === this.sp) { if (typeof m.a === 'string' && 'RLBWF'.includes(m.a) && m.a.length === 1) this.move(m.a, t); return; }
    const r = this.who(id); if (!r || r.st === 2 || r.q.length > 40) return;
    if (m.h === 0 || m.h === 1) r.q.push([at, m.h]); else if (m.p === 1) r.q.push([at, 2]); else if (m.k === 1) r.q.push([at, 3]);
  }
  move(k, t, auto) {
    let f = 0; if (k === 'F') { f = 1; k = 'RLB'[this.rnd() * 3 | 0]; }
    const [tele, dur, cost] = MOVES[k], c = f ? 8 : cost, q = 1 - .16 * cl(t / GRIP.len, 0, 1);
    if (t < 0 || t > GRIP.len - 900 || t < this.free || (!auto && this.fuel < c)) return false;
    const hit = t + tele * q, m = { n: ++this.n, k, f, t, hit, end: hit + (f ? 260 : dur) };
    if (!auto) this.fuel -= c;
    this.free = m.end + 240; this.ms.push(m); this.ev.push(['m', m.n, k, f, Math.round(t), Math.round(hit), Math.round(m.end), auto ? 1 : 0]);
    return true;
  }
  drop(r) { const o = r.on > 0 && this.who(r.on); if (o && o.by === r.id) o.by = 0; r.on = 0; }
  fall(r, s, why, by) {
    if (r.st === 2) return;
    this.drop(r); r.st = 2; r.out = s; r.h = 0; this.falls++; this.ev.push(['f', r.id, why, by || 0]);
    const o = r.by && this.who(r.by); r.by = 0; if (o && o.st === 1) this.fall(o, s, 'c', r.id);
  }
  slip(r, s) {
    r.slips++; r.h = 0; r.miss = 0; r.q = r.q.filter(q => q[1] !== 1);
    const o = [this.R[r.seat - 1], this.R[r.seat + 1]].find(o => o && o.st === 0 && !o.by && r.by !== o.id);
    const hung = r.by && this.who(r.by); // اللي متعلق فيه يطيح معه
    if (hung) { r.by = 0; this.fall(hung, s, 'c', r.id); }
    if (!o && r.seat !== this.R.length - 1) return this.fall(r, s, 's');
    r.st = 1; r.c = 0; r.on = o ? o.id : -1; r.x = s + (o ? 2900 : 2300); if (o) o.by = r.id;
    this.ev.push(['h', r.id, r.on]);
  }
  step(t) {
    const dt = cl((t - this.last) / 1000, 0, 1); this.last = t; if (t > 0) this.fuel = Math.min(100, this.fuel + GRIP.fuel * (1 + .5 * t / GRIP.len) * dt);
    if (t > this.auto && t < GRIP.len - 2500) { if (this.move('W', t, 1)) this.auto = t + 9000 - 4500 * t / GRIP.len; }
    if (this.bots.has(this.sp)) this.drive(t);
    while (this.te + SUB <= t - this.lag) this.sub(this.te += SUB);
  }
  drive(t) { // السواق الكمبيوتر
    if (t < this.bd || t < this.free) return;
    const up = this.R.filter(r => r.st < 2), low = up.length ? up.reduce((a, r) => a + r.g, 0) / up.length : 100, z = this.rnd();
    const k = z < .17 ? 'F' : z < .42 ? 'R' : z < .67 ? 'L' : z < .86 ? 'B' : 'W';
    if (this.fuel > 34 || (this.fuel > 24 && low < 45)) this.move(k, t);
    this.bd = t + 120 + this.rnd() * (low < 45 ? 500 : 1250);
  }
  think(r, s, m) {
    const b = r.b;
    if (r.st === 1) { if (s > b.tap) { b.tap = s + 125 + this.rnd() * 95; r.q.push([s, 2]); } return; }
    if (m && m.n !== b.n) { b.n = m.n; const z = this.rnd(); b.on = m.t + b.re + this.rnd() * 110 + (z < b.bad ? 520 : 0); b.off = m.end + 40 + this.rnd() * 190; if (m.f && this.rnd() < .3) b.on = 1e9; }
    const h = s >= b.on && s < b.off ? 1 : 0; if (h !== r.h) r.q.push([s, h]);
    if (r.by && r.g < 34 && this.rnd() < .025) r.q.push([s, 3]);
  }
  sub(s) {
    if (this.fin) { if (s > this.fin + 1500) this.done = true; return; }
    if (s < 0) return;
    const dt = SUB / 1000; while (this.ms[0] && this.ms[0].end + 400 < s) this.ms.shift();
    const m = this.ms.find(m => s >= m.t && s < m.end), jerk = m && !m.f && s >= m.hit;
    for (const r of this.R) {
      if (r.st === 2) continue;
      if (this.bots.has(r.id)) this.think(r, s, m);
      r.q.sort((a, b) => a[0] - b[0]);
      while (r.q[0] && r.q[0][0] <= s) {
        const v = r.q.shift()[1], o = r.by && this.who(r.by);
        if (v < 2) { if (r.st === 0) { r.h = v; r.rt = s; } } else if (v === 2) { if (r.st === 1 && s - (r.lt || 0) > 55) { r.c += 8.5; r.lt = s; } } else if (o) { r.kicks++; this.fall(o, s, 'k', r.id); }
      }
      if (r.st === 0) {
        if (r.h) r.g -= (GRIP.drain + (jerk ? GRIP.jerk : 0) + (r.by ? GRIP.hang : 0)) * dt; else if (s - r.rt > 130 || !r.rt) r.g += GRIP.rest * (r.by ? .25 : 1) * dt;
        r.g = cl(r.g, 0, 100);
        if (jerk) { if (!r.h || r.g <= 0) { r.miss += SUB; if (r.miss > 90) this.slip(r, s); } else r.miss = 0; } else { r.miss = 0; if (r.g <= 0) r.h = 0; }
      } else {
        const o = r.on > 0 && this.who(r.on); if (o && o.h) r.c += 11 * dt;
        if (r.c >= 100) { this.drop(r); r.st = 0; r.g = Math.max(46, r.g); r.miss = 0; if (o) o.saves++; this.ev.push(['u', r.id, o ? o.id : 0]); } else if (s > r.x) this.fall(r, s, 't');
      }
    }
    if (s >= GRIP.len || this.R.every(r => r.st === 2)) this.fin = s;
  }
  snap() { return [Math.round(this.te), Math.round(this.fuel), this.R.map(r => [r.id, r.st, Math.round(r.g), r.h, r.on, Math.min(99, Math.round(r.c)), r.by])]; }
  result() {
    const pts = {}, tag = {}; for (const r of this.R) { pts[r.id] = (r.st === 2 ? Math.min(4, Math.floor(r.out / 8000)) : 5) + Math.min(2, r.saves); }
    pts[this.sp] = Math.min(9, this.falls * 2);
    const by = (k, min = 1) => [...this.R].sort((a, b) => b[k] - a[k]).find(r => r[k] >= min);
    const w = [...this.R].filter(r => r.st < 2).sort((a, b) => b.g - a.g)[0], first = [...this.R].filter(r => r.st === 2).sort((a, b) => a.out - b.out)[0];
    if (w) tag[w.id] = 'غرا'; const k = by('kicks'); if (k) tag[k.id] = 'أغدر واحد'; const v = by('saves'); if (v && !tag[v.id]) tag[v.id] = 'راعي فزعة'; if (first && !tag[first.id]) tag[first.id] = 'أول غرقان';
    tag[this.sp] = this.falls ? `طيّح ${this.falls}` : 'سواقته هادية';
    return { pts, tag };
  }
}

/* ------------------------------------------------ صادك: الرادار ------------------------------------------------ */
export const ROAD = { len: 46000, D: 3750, lim: 120, min: 90, max: 200, tele: 470, load: 2700 };
export function carStep(v, h, dt) {
  if (h) return Math.min(ROAD.max, v + (v < 90 ? 130 : v < 150 ? 74 : 50) * dt);
  return v < ROAD.min ? Math.min(ROAD.min, v + 130 * dt) : Math.max(ROAD.min, v - 165 * dt);
}
export const fine = v => v > 180 ? 2000 : v > 160 ? 1200 : v > 140 ? 500 : 300;
class Radar {
  constructor({ ids, sp, bots, rnd, lag }) {
    Object.assign(this, { rnd, lag, sp, bots: new Set(bots), te: -LEAD, ev: [], sh: [], ready: 1500, lock: 0, n: 0, hits: 0, rank: 0, fin: 0, done: false, bd: 0, skin: rnd() * 6 | 0 });
    this.C = ids.filter(i => i !== sp).map(id => ({ id, d: 0, v: 0, h: 0, q: [], stop: 0, fin: 0, rk: 0, fines: 0, sum: 0, top: 0, b: { re: 230 + rnd() * 170, cool: 104 + rnd() * 18, wild: 150 + rnd() * 48, rel: 0, n: 0, late: 650, fresh: 1 } }));
  }
  who(id) { return this.C.find(r => r.id === id); }
  bot(id, on) { this.bots[on ? 'add' : 'delete'](id); const c = this.who(id); if (c) c.h = 0; }
  input(id, m, at, t) {
    if (id === this.sp) { if (m.a === 'S') this.shoot(t, 0); else if (m.a === 'F') this.shoot(t, 1); return; }
    const c = this.who(id); if (c && !c.fin && c.q.length < 40 && (m.h === 0 || m.h === 1)) c.q.push([at, m.h]);
  }
  shoot(t, f) {
    if (t < 1200 || t < this.lock || (!f && t < this.ready) || this.fin) return;
    this.old = this.ready; const T = t + ROAD.tele, s = { n: ++this.n, t, T, f, told: 0, got: 0 }; this.sh.push(s);
    if (f) { this.lock = T + 500; this.ready = Math.max(this.ready, T + 350); } else { this.lock = T + 300; this.ready = T + ROAD.load; }
    this.ev.push(['b', s.n, Math.round(t), Math.round(T)]);
  }
  step(t) {
    if (this.bots.has(this.sp)) this.watch(t);
    for (const s of this.sh) if (!s.told && t >= s.T) { s.told = 1; this.ev.push(['x', s.n, s.f ? 0 : 1, Math.round(this.ready)]); }
    while (this.te + SUB <= t - this.lag) this.sub(this.te += SUB);
  }
  watch(t) {
    if (t < this.ready || t < this.lock) { this.bd = 0; return; }
    if (!this.bd) this.bd = t + 150 + this.rnd() ** 1.6 * 2600;
    const hot = this.C.filter(c => !c.fin && c.v > 132).length;
    if (t < this.bd - hot * 260) return;
    if (this.rnd() < .22) { this.shoot(t, 1); this.bd = t + 900 + this.rnd() * 900; } else if (hot || this.rnd() < .08) this.shoot(t, 0);
  }
  think(c, s) {
    const b = c.b, live = this.sh.find(x => s >= x.t && s < x.T + 60); let h;
    if (live) { if (b.n !== live.n) { b.n = live.n; b.rel = live.t + b.re + this.rnd() * 90; } h = s < b.rel && c.v < b.cool ? 1 : 0; }
    else if (s < this.ready - b.late) { b.fresh = 1; h = c.v < b.wild ? 1 : c.v > b.wild + 6 ? 0 : c.h; }
    else { if (b.fresh) { b.fresh = 0; const z = this.rnd(); b.cool = z < .34 ? 128 + this.rnd() * 26 : 100 + this.rnd() * 19; b.late = z > .86 ? 120 : 650; } h = c.v < b.cool ? 1 : 0; }
    if (h !== c.h) c.q.push([s, h]);
  }
  sub(s) {
    if (this.fin) { if (s > this.fin + 1600) this.done = true; return; }
    if (s < 0) return;
    const dt = SUB / 1000;
    for (const c of this.C) {
      if (c.fin) { c.v = Math.max(0, c.v - 60 * dt); continue; }
      if (this.bots.has(c.id)) this.think(c, s);
      c.q.sort((a, b) => a[0] - b[0]); while (c.q[0] && c.q[0][0] <= s) c.h = c.q.shift()[1];
      if (s < c.stop) c.v = Math.max(0, c.v - 420 * dt); else c.v = carStep(c.v, c.h, dt);
      c.d += c.v * dt; c.top = Math.max(c.top, c.v);
      if (c.d >= ROAD.D) { c.fin = s; c.rk = ++this.rank; this.ev.push(['a', c.id, c.rk]); }
    }
    for (const x of this.sh) if (!x.got && s >= x.T) {
      x.got = 1; if (x.f) continue;
      for (const c of this.C) if (!c.fin && c.v > ROAD.lim + 2 && s >= c.stop) { const a = fine(c.v); c.fines++; c.sum += a; c.stop = s + 1300; this.hits++; this.ev.push(['c', c.id, Math.round(c.v), a, x.n]); }
    }
    this.sh = this.sh.filter(x => s < x.T + 800);
    const left = this.C.filter(c => !c.fin); if (s >= ROAD.len || !left.length || (left.every(c => this.bots.has(c.id)) && this.rank && this.C.some(c => !this.bots.has(c.id)) && s > Math.max(...this.C.map(c => c.fin)) + 1500)) this.fin = s;
  }
  // الشحن ما ينكشف إلا بعد الفلاش، عشان ما ينعرف هل هي وهمة
  snap() { return [Math.round(this.te), Math.round(this.sh.some(s => !s.told) ? this.old : this.ready), this.C.map(c => [c.id, Math.round(c.d), Math.round(c.v), this.te < c.stop ? 1 : 0, c.rk, c.fines])]; }
  result() {
    const pts = {}, tag = {}, R = [...this.C].sort((a, b) => (a.rk || 99) - (b.rk || 99) || b.d - a.d);
    R.forEach((c, i) => { pts[c.id] = [6, 4, 3][i] || (c.rk ? 2 : 1); }); pts[this.sp] = Math.min(7, this.hits);
    const mx = [...this.C].sort((a, b) => b.sum - a.sum)[0], fast = [...this.C].sort((a, b) => b.top - a.top)[0];
    if (R[0]) tag[R[0].id] = 'وصل أول'; if (mx && mx.sum && !tag[mx.id]) tag[mx.id] = `مخالفات ${mx.sum} ريال`; if (fast && !tag[fast.id]) tag[fast.id] = `وصل ${Math.round(fast.top)} كم/س`;
    tag[this.sp] = this.hits ? `صاد ${this.hits}` : 'ما صاد أحد';
    return { pts, tag };
  }
}

/* ------------------------------------------------ الخروف الهارب ------------------------------------------------ */
export const YARD = { w: 360, h: 540, len: 60000, win: 18000, r: 10, run: 120, carry: 119, burst: 52, imm: 2000 };
// [النوع، x، y، العرض، الطول] من الوسط. النخلة والبرميل دايرة نصف قطرها العرض
export const MAPS = [
  [['suv', 92, 128, 44, 80], ['tank', 268, 112, 52, 52], ['palm', 180, 214, 9, 9], ['truck', 292, 262, 46, 92], ['bin', 58, 272, 13, 13], ['sedan', 176, 336, 78, 40], ['palm', 72, 402, 9, 9], ['bin', 300, 398, 13, 13], ['shop', 214, 470, 96, 30]],
  [['sedan', 180, 92, 78, 40], ['palm', 60, 150, 9, 9], ['palm', 300, 150, 9, 9], ['truck', 110, 246, 46, 92], ['truck', 250, 246, 46, 92], ['tank', 180, 372, 52, 52], ['bin', 66, 366, 13, 13], ['bin', 294, 366, 13, 13], ['suv', 82, 462, 80, 42], ['suv', 278, 462, 80, 42]],
  [['shop', 84, 96, 100, 34], ['palm', 236, 84, 9, 9], ['suv', 288, 176, 44, 80], ['bin', 160, 186, 13, 13], ['truck', 86, 270, 46, 92], ['palm', 196, 288, 9, 9], ['sedan', 270, 330, 78, 40], ['tank', 150, 430, 52, 52], ['palm', 296, 452, 9, 9], ['bin', 52, 470, 13, 13]]
];
const ROUND = new Set(['palm', 'bin']);
export const DIR = Array.from({ length: 17 }, (_, i) => i ? [Math.cos((i - 1) * Math.PI / 8), Math.sin((i - 1) * Math.PI / 8)] : [0, 0]);
export const toDir = (x, y) => (Math.round(Math.atan2(y, x) / (Math.PI / 8)) + 16) % 16 + 1;
export function walk(p, dx, dy, d, r, map) {
  p.x += dx * d; p.y += dy * d;
  for (const [k, x, y, w, h] of map) {
    if (ROUND.has(k)) { const a = p.x - x, b = p.y - y, q = Math.hypot(a, b), m = w + r; if (q < m) { const z = q || 1; p.x = x + a / z * m; p.y = y + b / z * m; } continue; }
    const nx = cl(p.x, x - w / 2, x + w / 2), ny = cl(p.y, y - h / 2, y + h / 2), a = p.x - nx, b = p.y - ny, q = Math.hypot(a, b);
    if (q >= r) continue;
    if (q > .001) { p.x = nx + a / q * r; p.y = ny + b / q * r; }
    else { const L = p.x - (x - w / 2), R = x + w / 2 - p.x, T = p.y - (y - h / 2), B = y + h / 2 - p.y, m = Math.min(L, R, T, B); if (m === L) p.x = x - w / 2 - r; else if (m === R) p.x = x + w / 2 + r; else if (m === T) p.y = y - h / 2 - r; else p.y = y + h / 2 + r; }
  }
  p.x = cl(p.x, r, YARD.w - r); p.y = cl(p.y, r + 14, YARD.h - r); return p;
}
// سرعة اللاعب: اللي توه ماسك الخروف ينطلق ثم يثقل
export const pace = (has, ms) => has ? YARD.carry + YARD.burst * cl(1 - ms / YARD.imm, 0, 1) - cl((ms - YARD.imm) / 200, 0, 22) : YARD.run;
class Sheep {
  constructor({ ids, bots, rnd, round }) {
    Object.assign(this, { rnd, bots: new Set(bots), te: 0, ev: [], fin: 0, done: false, mi: round % MAPS.length, map: MAPS[round % MAPS.length], win: 0 });
    const n = ids.length; this.P = ids.map((id, i) => { const a = i / n * Math.PI * 2 + .4, p = { id, x: 180 + Math.cos(a) * 150, y: 280 + Math.sin(a) * 215, d: 0, s: 0, stun: 0, imm: 0, tot: 0, got: 0, best: 0, at: 0, b: { d: 0, t: 0, lx: 0, ly: 0, slow: .78 + rnd() * .12 } }; walk(p, 0, 0, 0, YARD.r, this.map); return p; });
    const h = { x: 180, y: 262 }; walk(h, 0, 0, 0, 9, this.map); this.S = { ...h, by: 0, d: 1, st: 100, tired: 0, imm: 900, kick: 0, turn: 0, hop: 0 };
  }
  who(id) { return this.P.find(r => r.id === id); }
  bot(id, on) { this.bots[on ? 'add' : 'delete'](id); const p = this.who(id); if (p) p.d = 0; }
  input(id, m) { const p = this.who(id); if (p && isInt(m.d, 0, 16) && isInt(m.s, 0, 1e7)) { p.d = m.d; p.s = m.s; } }
  step(t) {
    if (this.fin) { if (t > this.fin + 1800) this.done = true; this.te = t; return; }
    if (t <= 0) { this.te = 0; return; }
    let n = 0; while (this.te + SUB <= t && n++ < 40) this.sub(this.te += SUB); if (n >= 40) this.te = t;
  }
  think(p, s) {
    const b = p.b, S = this.S; if (s < b.t) return p.d; b.t = s + 90 + this.rnd() * 110;
    const stuck = Math.hypot(p.x - b.lx, p.y - b.ly) < 3 && p.d; b.lx = p.x; b.ly = p.y;
    if (stuck) { b.t = s + 260 + this.rnd() * 260; return b.d = 1 + ((p.d - 1 + (this.rnd() < .5 ? 4 : 12)) % 16); }
    if (S.by === p.id) { // هارب فيه: أبعد اتجاه عن الكل
      let best = 0, v = -1e9;
      for (let i = 1; i <= 16; i += 1) { const q = walk({ x: p.x, y: p.y }, DIR[i][0], DIR[i][1], 34, YARD.r, this.map); let m = 1e9; for (const o of this.P) if (o !== p) m = Math.min(m, Math.hypot(o.x - q.x, o.y - q.y)); m = Math.min(m, 130) + Math.min(q.x, YARD.w - q.x, 50) * .5 + Math.min(q.y, YARD.h - q.y, 50) * .5 + (i === p.d ? 9 : 0) + this.rnd() * 6; if (m > v) { v = m; best = i; } }
      return best;
    }
    const ld = 9 * this.rnd(), tx = S.x + (S.by ? DIR[this.who(S.by).d][0] : DIR[S.d][0]) * ld, ty = S.y + (S.by ? DIR[this.who(S.by).d][1] : DIR[S.d][1]) * ld;
    return toDir(tx - p.x, ty - p.y);
  }
  give(p, s, from) { const S = this.S; S.by = p.id; S.hop = 0; S.kick = s + 4200 + this.rnd() * 2600; p.imm = s + YARD.imm; p.at = s; p.got++; p.run = 0; if (from) { from.stun = s + 1100; from.imm = s + 2600; } this.ev.push(['g', p.id, from ? from.id : 0]); }
  // انفلت: رفس صاحبه، أو تصادموا عليه وهرب
  loose(o, s, c) { const S = this.S; o.stun = s + 900; o.imm = s + 900; if (c) c.stun = s + 420; S.by = 0; S.imm = s + 650; S.st = 100; S.tired = 0; S.d = 1 + (this.rnd() * 16 | 0); S.hop = s + 420; this.ev.push(['k', o.id, c ? c.id : 0]); }
  sub(s) {
    const dt = SUB / 1000, S = this.S, M = this.map;
    for (const p of this.P) {
      const bot = this.bots.has(p.id); if (bot) p.d = this.think(p, s);
      if (s < p.stun || !p.d) continue; const [x, y] = DIR[p.d];
      walk(p, x, y, pace(S.by === p.id, s - p.at) * (bot ? p.b.slow : 1) * dt, YARD.r, M);
    }
    if (S.by) {
      const o = this.who(S.by); S.x = o.x; S.y = o.y; S.d = o.d || S.d; o.tot += SUB; o.run += SUB; o.best = Math.max(o.best, o.run);
      if (o.tot >= YARD.win) { this.win = o.id; this.fin = s; this.ev.push(['w', o.id]); return; }
      if (s > S.kick) this.loose(o, s);
      else if (s > o.imm) { const c = this.P.filter(p => p !== o && s > p.stun && s > p.imm && Math.hypot(p.x - o.x, p.y - o.y) < 21).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0]; if (c) { if (this.rnd() < .42) this.loose(o, s, c); else this.give(c, s, o); } }
    } else {
      let fx = 0, fy = 0, near = 1e9; for (const p of this.P) { const a = S.x - p.x, b = S.y - p.y, q = Math.hypot(a, b) || 1; near = Math.min(near, q); if (q < 120) { const w = (120 - q) / 120; fx += a / q * w * w; fy += b / q * w * w; } }
      const scared = near < 92 && s > S.tired;
      if (scared) {
        S.st -= 58 * dt; if (S.st <= 0) { S.tired = s + 1500; S.st = 70; this.ev.push(['t']); }
        fx += (S.x < 46 ? 1 : S.x > YARD.w - 46 ? -1 : 0) * .55; fy += (S.y < 60 ? 1 : S.y > YARD.h - 46 ? -1 : 0) * .55;
        if (s > S.turn) { S.turn = s + 110; let best = S.d, v = -1e9; const a = Math.atan2(fy, fx); for (let i = 1; i <= 16; i++) { const q = walk({ x: S.x, y: S.y }, DIR[i][0], DIR[i][1], 26, 9, M), go = Math.hypot(q.x - S.x, q.y - S.y), z = Math.cos((i - 1) * Math.PI / 8 - a) * 20 + go * 1.1 + (i === S.d ? 4 : 0) + this.rnd() * 9; if (z > v) { v = z; best = i; } } S.d = best; }
      } else { S.st = Math.min(100, S.st + 26 * dt); if (s > S.turn) { S.turn = s + 500 + this.rnd() * 900; S.d = 1 + (this.rnd() * 16 | 0); } }
      const v = s < S.hop ? 175 : scared ? 138 : s < S.tired ? 34 : 42, [x, y] = DIR[S.d]; walk(S, x, y, v * dt, 9, M);
      if (s > S.imm) { const c = this.P.filter(p => s > p.stun && Math.hypot(p.x - S.x, p.y - S.y) < 20).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0]; if (c) this.give(c, s); }
    }
    if (s >= YARD.len) this.fin = s;
  }
  snap() { const S = this.S; return [Math.round(this.te), [Math.round(S.x * 4), Math.round(S.y * 4), S.by, S.d, this.te < S.tired ? 1 : 0, this.te < S.hop ? 1 : 0], this.P.map(p => [p.id, Math.round(p.x * 4), Math.round(p.y * 4), p.d, this.te < p.stun ? 1 : 0, Math.round(p.tot / 100), p.s])]; }
  result() {
    const pts = {}, tag = {}, R = [...this.P].sort((a, b) => b.tot - a.tot); R.forEach((p, i) => { pts[p.id] = [6, 4, 3][i] || (p.tot ? 2 : 1); if (!p.tot) pts[p.id] = 0; });
    if (R[0]) tag[R[0].id] = `${(R[0].tot / 1000).toFixed(0)} ثانية معه`; const g = [...this.P].sort((a, b) => b.got - a.got)[0]; if (g && g.got && !tag[g.id]) tag[g.id] = `خطفه ${g.got} مرات`; const z = R[R.length - 1]; if (z && !z.tot) tag[z.id] = 'ما شمّ ريحته';
    return { pts, tag };
  }
}
const SIM = { grip: Grip, radar: Radar, sheep: Sheep };

/* ------------------------------------------------ الغرفة ------------------------------------------------ */
const BOTS = ['دحيم', 'حمّود', 'عزّوز', 'شويّش', 'فهيدان', 'سعيدان', 'مشيعل', 'زويّد'];
export class Room {
  // o: send(cid,obj) close(cid) timer(bool) now() rnd() lag
  constructor(o) { this.o = o; this.now = o.now || Date.now; this.rnd = o.rnd || Math.random; this.P = []; this.ph = 'lobby'; this.g = 'grip'; this.fill = 1; this.nid = 1; this.r = 0; this.order = []; this.sim = null; this.next = 0; this.host = 0; this.solo = !!o.solo; }
  by(cid) { return cid && this.P.find(p => p.cid === cid); }
  humans() { return this.P.filter(p => !p.bot); }
  live() { return this.P.filter(p => !p.bot && p.cid); }
  all(m, but) { for (const p of this.live()) if (p !== but) this.o.send(p.cid, m); }
  state() { return { t: 'room', ph: this.ph, g: this.g, f: this.fill, h: this.host, P: this.P.map(p => [p.id, p.n, p.l, p.bot || p.cid ? 1 : 0, p.bot ? 1 : 0, p.pts]) }; }
  sync() { const s = this.state(); for (const p of this.live()) this.o.send(p.cid, { ...s, me: p.id }); this.o.save?.(); }
  look(want) { const used = new Set(this.P.map(p => p.l)); if (isInt(want, 0, 7) && !used.has(want)) return want; for (let i = 0; i < 8; i++) if (!used.has(i)) return i; return 0; }
  name(n, me) { n = cleanName(n); const has = x => this.P.some(p => p !== me && p.n === x); if (!has(n)) return n; for (let i = 2; i < 10; i++) { const x = `${[...n].slice(0, 10).join('')} ${i}`; if (!has(x)) return x; } return n; }
  pickHost() { const h = this.P.find(p => p.id === this.host); if (!h || !h.cid) { const n = this.live()[0]; if (n) this.host = n.id; } }
  hello(cid, m) {
    if (typeof m.k !== 'string' || !/^[a-z0-9]{16,40}$/.test(m.k)) return this.o.close(cid);
    let p = this.P.find(p => p.k === m.k);
    if (p) { if (p.cid && p.cid !== cid) { const old = p.cid; p.cid = null; this.o.send(old, { t: 'dup' }); this.o.close(old); } p.cid = cid; if (this.sim) this.sim.bot(p.id, false); }
    else {
      if (this.humans().length >= MAX) { const off = this.humans().find(p => !p.cid); if (!off || this.ph === 'play') { this.o.send(cid, { t: 'full' }); return this.o.close(cid); } this.P.splice(this.P.indexOf(off), 1); }
      if (this.P.length >= MAX && this.ph !== 'play') { const b = this.P.findIndex(p => p.bot); if (b >= 0) this.P.splice(b, 1); }
      if (this.P.length >= MAX) { this.o.send(cid, { t: 'full' }); return this.o.close(cid); }
      p = { id: this.nid++, k: m.k, n: '', l: this.look(m.l), cid, pts: 0 }; p.n = this.name(m.n, p); this.P.push(p);
    }
    this.pickHost(); this.sync();
    if (this.go) this.o.send(cid, { ...this.go, n: this.now() }); if (this.ph === 'gap' || this.ph === 'end') if (this.rd) this.o.send(cid, this.rd);
  }
  leave(cid, forever) {
    const p = this.by(cid); if (!p) return; p.cid = null;
    if (this.sim) this.sim.bot(p.id, true);
    if (this.ph === 'lobby' || forever) this.P.splice(this.P.indexOf(p), 1);
    if (!this.live().length) return this.stop();
    this.pickHost(); this.sync();
  }
  stop() { this.sim = null; this.go = null; this.rd = null; this.ph = 'lobby'; this.next = 0; this.P = this.P.filter(p => p.cid); this.o.timer(false); this.o.save?.(); }
  message(cid, m) {
    if (!m || typeof m !== 'object' || Array.isArray(m)) return;
    if (m.t === 'hi') return this.by(cid) ? undefined : this.hello(cid, m);
    const p = this.by(cid); if (!p) return; const now = this.now(), host = p.id === this.host;
    if (m.t === 'pick' || m.t === 'fill' || m.t === 'me' || m.t === 'start' || m.t === 'lobby') { if (now - (p.tm || 0) < 120 && m.t !== 'start') return; p.tm = now; } // ما نقبل سيل أوامر
    switch (m.t) {
      case 'i': { if (!this.sim || this.ph !== 'play') return; const t = now - this.t0, at = Number.isFinite(m.at) ? cl(m.at, t - 420, t) : t; return this.sim.input(p.id, m, at, t); }
      case 'say': if (isInt(m.k, 0, 7) && now - (p.sy || 0) > 600) { p.sy = now; this.all({ t: 'say', id: p.id, k: m.k }); } return;
      case 'pick': if (host && this.ph !== 'play' && this.ph !== 'gap' && GAMES.includes(m.g)) { this.g = m.g; if (this.ph === 'end') this.toLobby(); else this.sync(); } return;
      case 'fill': if (host && this.ph === 'lobby') { this.fill = m.f ? 1 : 0; this.sync(); } return;
      case 'start': if (host && (this.ph === 'lobby' || this.ph === 'end')) this.start(); return;
      case 'lobby': if (host && this.ph !== 'lobby') this.toLobby(); return;
      case 'me': if (this.ph === 'lobby') { if (typeof m.n === 'string') p.n = this.name(m.n, p); if (isInt(m.l, 0, 7) && !this.P.some(o => o !== p && o.l === m.l)) p.l = m.l; this.sync(); } return;
      case 'kick': if (host && this.ph === 'lobby') { const o = this.P.find(o => o.id === m.id && o !== p); if (o) { if (o.cid) { this.o.send(o.cid, { t: 'out' }); this.o.close(o.cid); } this.P = this.P.filter(x => x !== o); this.sync(); } } return;
      case 'bye': return this.leave(cid, true);
    }
  }
  toLobby() { this.sim = null; this.go = null; this.rd = null; this.ph = 'lobby'; this.next = 0; this.P = this.P.filter(p => p.cid); this.o.timer(false); this.sync(); }
  start() {
    this.P = this.P.filter(p => p.cid); const hs = this.humans(); if (!hs.length) return;
    const want = this.fill || this.solo ? 5 : this.g === 'sheep' ? 2 : 2; if (hs.length < 2 && !this.fill && !this.solo) return this.o.send(hs[0].cid, { t: 'need' });
    while (this.P.length < Math.min(MAX, want)) { const l = this.look(-1), n = BOTS.find(b => !this.P.some(p => p.n === b)) || 'كمبيوتر'; this.P.push({ id: this.nid++, n, l, bot: 1, pts: 0 }); }
    for (const p of this.P) p.pts = 0;
    const ids = hs.map(p => p.id); for (let i = ids.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; }
    this.order = this.g === 'sheep' ? [0, 0] : ids.length > 1 ? ids : [this.P.find(p => p.bot)?.id || ids[0], ids[0]];
    this.r = 0; this.begin();
  }
  begin() {
    const now = this.now(); let sp = this.order[this.r]; if (sp && !this.P.some(p => p.id === sp && (p.bot || p.cid))) sp = (this.live()[0] || this.P[0]).id;
    const ids = this.P.map(p => p.id); for (let i = ids.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; }
    this.t0 = now + LEAD; this.ph = 'play'; this.rd = null; this.playing = this.g;
    this.sim = new SIM[this.g]({ ids, sp, bots: this.P.filter(p => p.bot || !p.cid).map(p => p.id), rnd: this.rnd, lag: this.o.lag ?? 190, round: this.r });
    this.sync(); this.go = { t: 'go', g: this.g, r: this.r, R: this.order.length, sp, ids: (this.sim.R || this.sim.C || this.sim.P).map(x => x.id), t0: this.t0, mi: this.sim.mi || 0, skin: this.sim.skin || 0 };
    this.all({ ...this.go, n: now }); this.o.timer(true);
  }
  tick() {
    const now = this.now();
    if (this.ph === 'gap') { if (now >= this.next) { this.r++; this.begin(); } return; }
    if (this.ph !== 'play' || !this.sim) return this.o.timer(false);
    const s = this.sim; s.step(now - this.t0); if (s.ev.length) { this.all({ t: 'e', e: s.ev }); s.ev = []; }
    this.all({ t: 's', s: s.snap() }); if (!s.done) return;
    const { pts, tag } = s.result(); for (const p of this.P) p.pts += pts[p.id] || 0;
    const last = this.r >= this.order.length - 1; this.sim = null; this.go = null;
    this.ph = last ? 'end' : 'gap'; this.next = now + 5200;
    const nx = !last && this.order[this.r + 1]; this.rd = { t: 'rd', last: last ? 1 : 0, r: this.r, R: this.order.length, pts, tag, tot: Object.fromEntries(this.P.map(p => [p.id, p.pts])), nx: nx || 0 };
    this.sync(); this.all(this.rd); if (last) this.o.timer(false);
  }
}
