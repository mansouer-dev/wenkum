// منطق الغرفة والألعاب الثلاث. نفس الملف يشتغل على Cloudflare (أونلاين) وداخل الجوال (لعب فردي ضد الكمبيوتر).
export const MAX = 8, TICK = 50, LEAD = 3400;
export const AWAY = 90000; // بعد كم من غياب القائد يقدر الباقين يكملون بدونه
const KEEP = 300000, GRACE = 20000, QUIET = 13000; // مكان الغايب، ومهلة المنقطع بين الجولات، ومتى نعتبر الجوال نايم
export const GAMES = ['radar', 'sheep', 'grip']; // ترتيب الليلة: قبل المدفع، بعد الفطور، ثم وقت السحور
export const JUDGES = 7; // أحكام الخسران
// قوة الكمبيوتر: خفيف، وسط، قوي. هو يكمّل العدد بس: ما يعدي أقصى سرعة للناس، وبالخفيف والوسط أبطأ منهم دايم
const LV = {
  grip: [{ re: 300, rr: 190, bad: .17, gap: 1.75 }, { re: 245, rr: 160, bad: .1, gap: 1.25 }, { re: 205, rr: 140, bad: .05, gap: 1 }],
  radar: [{ top: 138, tr: 18, oops: .26, wait: 118, band: 220, look: 1.5 }, { top: 152, tr: 22, oops: .14, wait: 121, band: 520, look: 1.2 }, { top: 172, tr: 26, oops: .07, wait: 200, band: 1e9, look: 1 }],
  sheep: [{ sl: .7, sr: .09, re: 170, rr: 190, off: 1, men: 2, r: 18, kick: 3000 }, { sl: .75, sr: .06, re: 130, rr: 150, off: 1, men: 3, r: 20, kick: 3700 }, { sl: .8, sr: .08, re: 90, rr: 110, off: 0, men: 3, r: 21, kick: 4200 }]
};
const times = n => n === 1 ? 'مرة' : n === 2 ? 'مرتين' : `${n} ${n > 10 ? 'مرة' : 'مرات'}`;
const slowNet = (r, t, at) => { r.net += (cl(t - at, 0, 150) - r.net) * .25; }; // تأخير نت اللاعب: نعوّضه عنه وقت الحساب
// الأدوات: نفس الأرقام عند الخادم والجوال. nos ريحة الفطور، mir صينية، mel اتصال، gum لقيمات، soap سمن، ban تمرة، shk نعال، bar شطة، peel زيت، shoe قهوة
export const T = { nos: 1, mir: 2, mel: 3, two: 4, cam: 5, gum: 6, soap: 7, ban: 8, zig: 9, shk: 10, bar: 11, peel: 12, mask: 13, shoe: 14 };
export const KIT = { grip: [6, 7, 8, 9, 10], radar: [1, 2, 3, 4, 5], sheep: [11, 12, 13, 14] };
function pull(rnd, W) { let z = rnd() * W.reduce((a, w) => a + w[1], 0); for (const [k, w] of W) if ((z -= w) < 0) return k; return W[0][0]; }
const SUB = 25, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const isInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

// الاسم: 12 حرف، بلا رموز تحكم ولا أحرف تقلب الاتجاه ولا تراكم تشكيل
export function cleanName(s) {
  s = String(s ?? '').slice(0, 200).normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, 12).join('').trim() || 'لاعب';
}

/* ------------------------------------------------ المسحراتي: تمسّك بالمرتبة ------------------------------------------------ */
// [الإنذار، مدة الرجّة، البنزين]
export const MOVES = { R: [800, 480, 21], L: [800, 480, 21], B: [680, 340, 28], W: [980, 700, 25] };
export const GRIP = { len: 40000, drain: 17, jerk: 20, rest: 33, hang: 13, fuel: 13, wait: 1000, gum: 3000, soap: 3200, bite: 1500, box: [6000, 14500, 23000, 31000], last: [1300, 900, 0], end: 5800 }; // last: آخر مطب، أكبرهم
class Grip {
  constructor({ ids, sp, bots, rnd, lag, tools, lv }) {
    const L = LV.grip[lv - 1]; Object.assign(this, { rnd, lag, sp, tools, lv, L, big: 0, bots: new Set(bots), te: -LEAD, last: -LEAD, ev: [], ms: [], fuel: 100, free: 600, falls: 0, auto: 13000, n: 0, fin: 0, done: false, bd: 1200, all: 0, bx: 0, tool: 0, next: tools ? 7000 : 1e9, then: null, shk: null, tb: 0 });
    this.R = ids.filter(i => i !== sp).map((id, seat) => ({ id, seat, g: 100, h: 0, st: 0, q: [], on: 0, by: 0, c: 0, x: 0, miss: 0, slips: 0, saves: 0, kicks: 0, rt: 0, lt: 0, ms: 0, falls: 0, back: 0, ok: 0, tool: 0, gum: -1e9, soap: -1e9, net: 0, b: { n: 0, on: 0, off: 0, re: L.re + rnd() * L.rr, bad: L.bad + rnd() * .08, tap: 0, tk: 0, tu: 0, sm: rnd() < .6 } }));
  }
  who(id) { return this.R.find(r => r.id === id); }
  has(id) { return id === this.sp || !!this.who(id); }
  bot(id, on) { this.bots[on ? 'add' : 'delete'](id); const r = this.who(id); if (r) r.h = 0; }
  input(id, m, at, t) {
    if (id === this.sp) { if (m.u === 1) return this.trick(t); if (typeof m.a === 'string' && 'RLBWF'.includes(m.a) && m.a.length === 1 && (this.big || t < GRIP.len - GRIP.end)) this.move(m.a, t); return; }
    const r = this.who(id); if (!r || r.q.length > 40) return; slowNet(r, t, at);
    if (m.h === 0 || m.h === 1) r.q.push([at, m.h]); else if (m.p === 1) r.q.push([at, 2]); else if (m.k === 1) r.q.push([at, 3]); else if (m.u === 1) r.q.push([at, 4]);
  }
  add(m) { m.n = ++this.n; this.ms.push(m); this.ev.push(['m', m.n, m.k, m.f, Math.round(m.t), Math.round(m.hit), Math.round(m.end), m.auto || 0]); }
  move(k, t, auto) { // auto: 1 مطب من الشارع، 2 آخر مطب
    let f = 0; if (k === 'F') { f = 1; k = 'RLB'[this.rnd() * 3 | 0]; }
    const [tele, dur, cost] = auto === 2 ? GRIP.last : MOVES[k], c = f ? 8 : cost, q = 1 - .16 * cl(t / GRIP.len, 0, 1);
    if (t < 0 || t > GRIP.len - 900 || t < this.free || (!auto && this.fuel < c)) return false;
    const hit = t + tele * q, end = hit + (f ? 260 : dur); if (!auto) this.fuel -= c; this.free = end + 240; this.add({ k, f, t, hit, end, auto }); return true;
  }
  trick(t) { // أداة السواق: لفتين ورا بعض، أو نعال الجار على أقوى واحد
    const k = this.tool; if (!k || this.fin || t < 0 || t > GRIP.len - 2800) return;
    if (k === T.zig) { if (t < this.free) return; const a = this.rnd() < .5 ? 'R' : 'L', hit = t + 640, end = hit + 440, t2 = end + 70; this.add({ k: a, f: 0, t, hit, end }); this.then = { k: a === 'R' ? 'L' : 'R', f: 0, t: t2, hit: t2 + 480, end: t2 + 920 }; this.free = t2 + 1160; }
    else { const o = this.R.filter(r => !r.st && r.gum < t).sort((a, b) => b.g - a.g)[0]; if (!o) return; this.shk = { id: o.id, T: t + GRIP.bite }; this.ev.push(['U', this.sp, k, o.id, Math.round(this.shk.T)]); }
    this.tool = 0; this.next = t + 9500; this.tb = 0;
  }
  use(r, s) { // أداة الراكب
    const k = r.tool; if (!k || r.st) return; let to = 0;
    if (k === T.gum) { r.gum = s + GRIP.gum; r.miss = 0; } else if (k === T.ban) r.g = Math.min(100, r.g + 50);
    else { const o = [this.R[r.seat - 1], this.R[r.seat + 1]].filter(o => o && !o.st && o.soap < s && (this.lv > 1 || !this.bots.has(r.id) || this.bots.has(o.id))).sort((a, b) => b.g - a.g)[0]; if (!o) { if (this.bots.has(r.id)) r.tool = 0; return; } o.soap = s + GRIP.soap; o.g = Math.max(5, o.g - 14); to = o.id; }
    r.tool = 0; this.ev.push(['U', r.id, k, to, Math.round(s)]);
  }
  got(r, k) { r.tool = k; this.ev.push(['T', r.id || this.sp, k]); }
  drop(r) { const o = r.on > 0 && this.who(r.on); if (o && o.by === r.id) o.by = 0; r.on = 0; }
  fall(r, s, why, by) {
    if (r.st === 2) return;
    this.drop(r); r.st = 2; r.c = 0; r.back = s + GRIP.wait; r.h = 0; r.falls++; r.gum = r.soap = -1e9; this.falls++; this.ev.push(['f', r.id, why, by || 0]);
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
    if (this.then && t >= this.then.t) { this.add(this.then); this.then = null; }
    if (t > this.next && !this.tool && t < GRIP.len - 4000) { this.next = 1e9; this.got(this, this.rnd() < .55 ? T.zig : T.shk); }
    if (t > this.auto && t < GRIP.len - GRIP.end - 1900) { if (this.move('W', t, 1)) this.auto = t + 9000 - 4500 * t / GRIP.len; }
    if (!this.big && t > GRIP.len - GRIP.end && t < GRIP.len - 2600 && this.move('W', t, 2)) this.big = 1;
    if (this.bots.has(this.sp)) this.drive(t);
    while (this.te + SUB <= t - this.lag) this.sub(this.te += SUB);
  }
  drive(t) { // السواق الكمبيوتر
    if (this.tool) { this.tb ||= t + 600 + this.rnd() * 2600; if (t > this.tb) this.trick(t); }
    if (t < this.bd || t < this.free || (!this.big && t > GRIP.len - GRIP.end)) return;
    const up = this.R.filter(r => r.st < 2), low = up.length ? up.reduce((a, r) => a + r.g, 0) / up.length : 100, z = this.rnd();
    const k = z < .17 ? 'F' : z < .42 ? 'R' : z < .67 ? 'L' : z < .86 ? 'B' : 'W';
    if (this.fuel > 34 || (this.fuel > 24 && low < 45)) this.move(k, t);
    this.bd = t + 120 + this.rnd() * (low < 45 ? 500 : 1250) * this.L.gap;
  }
  think(r, s, m) {
    const b = r.b;
    if (r.st) { if (s > b.tap) { b.tap = s + (r.st === 1 ? 125 : 165) + this.rnd() * 95; r.q.push([s, 2]); } return; }
    if (m && m.n !== b.n) { b.n = m.n; const z = this.rnd(); b.on = m.t + b.re + this.rnd() * 110 + (z < b.bad ? 520 : 0); b.off = m.end + 40 + this.rnd() * 190; if (m.f && this.rnd() < .3) b.on = 1e9; }
    let h = s >= b.on && s < b.off ? 1 : 0; if (h && b.sm && this.shk && this.shk.id === r.id && this.shk.T - s < 220 && !(m && s > m.hit - 80)) h = 0;
    if (h !== r.h) r.q.push([s, h]);
    if (r.by && r.g < 34 && (this.lv > 1 || this.bots.has(r.by)) && this.rnd() < .025) r.q.push([s, 3]);
    if (r.tool) { if (b.tk !== r.tool) { b.tk = r.tool; b.tu = s + 900 + this.rnd() * 3800; } if (r.tool === T.ban ? r.g < 46 : r.tool === T.gum ? m && r.g < 60 : s > b.tu) { r.q.push([s, 4]); b.tu = s + 1500; } }
  }
  sub(s) {
    if (this.fin) { if (s > this.fin + 1500) this.done = true; return; }
    if (s < 0) return;
    const dt = SUB / 1000; while (this.ms[0] && this.ms[0].end + 400 < s) this.ms.shift();
    const m = this.ms.find(m => s >= m.t && s < m.end), jerk = m && !m.f && s >= m.hit;
    if (this.tools && s >= GRIP.box[this.bx]) { this.bx++; for (const r of this.R) if (!r.st && !r.tool) this.got(r, pull(this.rnd, r.g < 45 ? [[T.ban, 5], [T.gum, 3], [T.soap, 2]] : [[T.soap, 4], [T.gum, 4], [T.ban, 2]])); }
    for (const r of this.R) {
      if (this.bots.has(r.id)) this.think(r, s, m);
      r.q.sort((a, b) => a[0] - b[0]);
      while (r.q[0] && r.q[0][0] <= s) {
        const v = r.q.shift()[1], o = r.by && this.who(r.by);
        if (v < 2) { if (r.st === 0) { r.h = v; r.rt = s; } }
        else if (v === 2) { if (r.st && s - r.lt > 55 && (r.st === 1 || s > r.back)) { r.c += r.st === 1 ? 8.5 : 6; r.lt = s; } }
        else if (v === 4) this.use(r, s);
        else if (o) { r.kicks++; this.fall(o, s, 'k', r.id); }
      }
      if (r.st === 2) { // يركض ويرجع لمكانه
        if (s > r.back) r.c += 7 * dt;
        if (r.c >= 100 && s < GRIP.len - 1200) { r.st = 0; r.c = 0; r.g = 65; r.h = 0; r.miss = 0; r.rt = 0; r.ok = s + 900; this.ev.push(['r', r.id]); }
        continue;
      }
      r.ms += SUB; const gum = s < r.gum;
      if (r.st === 0) {
        if (gum) { /* لازق: ما يتعب ولا يزلق */ } else if (r.h) r.g -= (GRIP.drain + (jerk ? GRIP.jerk : 0) + (r.by ? GRIP.hang : 0)) * (s < r.soap ? 1.7 : 1) * dt; else if (s - r.rt > 130 || !r.rt) r.g += GRIP.rest * (r.by ? .25 : 1) * dt;
        r.g = cl(r.g, 0, 100);
        if (jerk && s >= m.hit + r.net) { if (!gum && s > r.ok && (!r.h || r.g <= 0)) { r.miss += SUB; if (r.miss > 90) this.slip(r, s); } else r.miss = 0; } else { r.miss = 0; if (r.g <= 0) r.h = 0; }
      } else {
        const o = r.on > 0 && this.who(r.on); if (o && o.h) r.c += 11 * dt;
        if (r.c >= 100) { this.drop(r); r.st = 0; r.c = 0; r.g = Math.max(46, r.g); r.miss = 0; if (o) o.saves++; this.ev.push(['u', r.id, o ? o.id : 0]); } else if (s > r.x) this.fall(r, s, 't');
      }
    }
    if (this.shk && s >= this.shk.T) { const r = this.who(this.shk.id); this.shk = null; if (r && !r.st) { const hit = r.h && s >= r.gum; if (hit) r.g = Math.max(0, r.g - 38); this.ev.push(['V', r.id, this.sp, T.shk, hit ? 1 : 0]); } }
    const all = this.R.length > 1 && this.R.every(r => r.st === 2); if (all && !this.out) { this.all++; this.ev.push(['A']); } this.out = all; if (s >= GRIP.len) this.fin = s; // الكل صاحي: مكافأة للمسحراتي والجولة تكمل
  }
  snap() { return [Math.round(this.te), Math.round(this.fuel), this.R.map(r => [r.id, r.st, Math.round(r.g), r.h, r.on, Math.min(99, Math.round(r.c)), r.by, r.tool, (this.te < r.gum ? 1 : 0) + (this.te < r.soap ? 2 : 0)]), this.tool]; }
  result() {
    const pts = {}, tag = {}; for (const r of this.R) pts[r.id] = Math.min(6, Math.floor(r.ms / 6000)) + Math.min(2, r.saves);
    pts[this.sp] = Math.min(8, Math.round(this.falls * (.25 + 4 / this.R.length)) + Math.min(2, this.all)); // بحسب عددهم، عشان يكون دوره يسوى مثل دورهم
    const by = (k, min = 1) => [...this.R].sort((a, b) => b[k] - a[k]).find(r => r[k] >= min), put = (r, x) => { if (r && !tag[r.id]) tag[r.id] = x; };
    put([...this.R].filter(r => !r.falls).sort((a, b) => a.slips - b.slips || b.g - a.g)[0], 'نام الليل كله، ما طاح'); put(by('kicks'), 'باع اللي متعلق فيه'); put(by('saves'), 'راعي فزعة');
    const w = by('falls'); put(w, w && `صحى ${times(w.falls)} غصب`);
    tag[this.sp] = this.all ? 'صحّى الحارة كلها!' : this.falls ? `صحّاهم ${times(this.falls)}` : 'طبلته ما تصحّي أحد';
    return { pts, tag };
  }
}

/* ------------------------------------------------ الحق الفطور: سباق للبيت وخويك رادار ------------------------------------------------ */
// الإنذار أطول من (ردة فعل عادية + تأخير النت + الفرامل)، فاللي منتبه يسلم. وكل ما أسرعت ضاق وقتك.
export const ROAD = { len: 46000, D: 3750, lim: 120, min: 90, max: 200, top: 245, tele: 760, load: 2500, cut: 60, safe: 3000, nos: 1800, mir: 2500, camel: 1150, gust: 2600, calm: 7000, box: [600, 1400, 2200, 2950] };
export function carStep(v, h, dt, nos) {
  if (h && nos) return Math.min(ROAD.top, v + 340 * dt);
  if (h) return v > ROAD.max ? Math.max(ROAD.max, v - 120 * dt) : Math.min(ROAD.max, v + (v < 90 ? 150 : v < 150 ? 74 : 50) * dt);
  return v < ROAD.min ? Math.min(ROAD.min, v + 150 * dt) : Math.max(ROAD.min, v - 280 * dt);
}
export const fine = v => v > 180 ? 2000 : v > 160 ? 1200 : v > 140 ? 500 : 300;
class Radar {
  constructor({ ids, sp, bots, rnd, lag, tools, lv }) {
    const L = LV.radar[lv - 1]; Object.assign(this, { rnd, lag, sp, tools, lv, L, w: tools ? 14000 + rnd() * 9000 : 1e9, w0: 1e9, w1: 0, bots: new Set(bots), te: -LEAD, ev: [], sh: [], fly: [], ready: 1500, lock: 0, n: 0, hits: 0, rank: 0, fin: 0, done: false, bd: 0, tool: 0, next: tools ? 5000 : 1e9, cam: null, tb: 0, blind: 0 });
    this.C = ids.filter(i => i !== sp).map(id => ({ id, d: 0, v: 0, h: 0, q: [], fin: 0, rk: 0, fines: 0, sum: 0, top: 0, tool: 0, bx: 0, nos: -1e9, mir: -1e9, safe: -1e9, hit: -1e9, net: 0, b: { re: 230 + rnd() * 170, cool: 102 + rnd() * 16, wild: L.top + rnd() * L.tr, rel: 0, n: 0, late: 650, fresh: 1, tk: 0, tu: 0, mr: 0 } }));
  }
  who(id) { return this.C.find(r => r.id === id); }
  has(id) { return id === this.sp || !!this.who(id); }
  bot(id, on) { this.bots[on ? 'add' : 'delete'](id); const c = this.who(id); if (c) c.h = 0; }
  input(id, m, at, t) {
    if (id === this.sp) { if (m.u === 1) this.trick(t); else if (m.a === 'S') this.shoot(t, 0); else if (m.a === 'F') this.shoot(t, 1); return; }
    const c = this.who(id); if (!c || c.fin || c.q.length > 40) return; slowNet(c, t, at); if (m.h === 0 || m.h === 1) c.q.push([at, m.h]); else if (m.u === 1) c.q.push([at, 2]);
  }
  flash(t, T0, f, two) { const s = { n: ++this.n, t, T: T0, f, two, told: 0, seen: new Set() }; this.sh.push(s); this.ev.push(['b', s.n, Math.round(t), Math.round(T0)]); }
  shoot(t, f, two) {
    if (t < 1200 || t < this.lock || (!f && t < this.ready) || this.fin) return false;
    this.old = this.ready; const e = t + ROAD.tele; this.flash(t, e, f, two);
    if (f) { this.lock = e + 500; this.ready = Math.max(this.ready, e + 350); } else { this.lock = e + (two ? 1100 : 300); this.ready = e + ROAD.load + (two ? 800 : 0); }
    return true;
  }
  trick(t) { // أداة الرادار: فلاشين ورا بعض، أو جمل قدام الأول
    const k = this.tool; if (!k || this.fin) return;
    if (k === T.two) { if (!this.shoot(t, 0, 1)) return; }
    else { const o = t > 1200 && this.C.filter(c => !c.fin).sort((a, b) => b.d - a.d)[0]; if (!o) return; this.cam = { id: o.id, T: t + ROAD.camel }; this.ev.push(['U', this.sp, k, o.id, Math.round(this.cam.T)]); }
    this.tool = 0; this.next = t + 8500; this.tb = 0;
  }
  use(c, s) { // أداة السواق
    const k = c.tool; if (!k || c.fin) return; let to = 0;
    if (k === T.nos) c.nos = s + ROAD.nos; else if (k === T.mir) c.mir = s + ROAD.mir;
    else { // اتصال من البيت على أقرب واحد قدامي. اللي توه انصاد أو توه جاه اتصال نتركه، والكمبيوتر الخفيف ما يزعج إلا كمبيوتر
      const bot = this.bots.has(c.id), P = this.C.filter(o => o !== c && !o.fin && s > o.hit && s > o.safe && (this.lv > 1 || !bot || this.bots.has(o.id))), o = P.filter(o => o.d >= c.d).sort((a, b) => a.d - b.d)[0] || P.sort((a, b) => b.d - a.d)[0]; if (!o) { if (bot) c.tool = 0; return; }
      o.hit = s + (this.bots.has(o.id) ? 3400 : ROAD.calm); to = o.id; this.fly.push({ at: s + 650, id: to, by: c.id });
    }
    c.tool = 0; this.ev.push(['U', c.id, k, to, Math.round(s)]);
  }
  step(t) {
    if (t > this.next && !this.tool && !this.fin) { this.next = 1e9; this.tool = this.rnd() < .5 ? T.two : T.cam; this.ev.push(['T', this.sp, this.tool]); }
    if (this.bots.has(this.sp)) this.watch(t);
    for (const s of this.sh) if (!s.told && t >= s.T) { s.told = 1; this.ev.push(['x', s.n, s.f ? 0 : 1, Math.round(this.ready)]); if (s.two) this.flash(s.T + 60, s.T + 800, 0, 0); }
    while (this.te + SUB <= t - this.lag) this.sub(this.te += SUB);
  }
  watch(t) { // الرادار الكمبيوتر
    if (this.tool === T.cam) { this.tb ||= t + 500 + this.rnd() * 2400; if (t > this.tb) this.trick(t); }
    if (t < this.ready || t < this.lock) { this.bd = 0; return; }
    if (!this.bd) this.bd = t + 150 + this.rnd() ** 1.6 * 2600 * this.L.look;
    const hot = this.C.filter(c => !c.fin && c.v > 132).length;
    if (t < this.bd - hot * 260) return;
    if (this.tool === T.two && hot) return this.trick(t);
    if (this.rnd() < .22) { this.shoot(t, 1); this.bd = t + 900 + this.rnd() * 900; } else if (hot || this.rnd() < .08) this.shoot(t, 0);
  }
  think(c, s) {
    const b = c.b, L = this.L, live = this.sh.find(x => s >= x.t && s < x.T + 60), me = this.cam && this.cam.id === c.id, run = this.C.filter(o => !this.bots.has(o.id) && !o.fin), far = run.length ? Math.max(...run.map(o => o.d)) : 1e9; let h;
    if (live || me) { const n = live ? live.n : -1; if (b.n !== n) { b.n = n; b.rel = s + b.re + this.rnd() * 110 + (this.rnd() < L.oops ? 620 : 0); b.mr = this.rnd(); } h = s < b.rel && c.v < b.cool ? 1 : 0; if (h === 0 && s < b.rel) h = c.h; }
    else if (c.d > far + L.band) h = c.v < L.wait ? 1 : 0; // سبق الناس: يهدّي لين يلحقونه
    else if (s < this.ready - b.late) { b.fresh = 1; b.n = 0; h = c.v < b.wild ? 1 : c.v > b.wild + 6 ? 0 : c.h; }
    else { b.n = 0; if (b.fresh) { b.fresh = 0; const z = this.rnd(); b.cool = z < .4 ? 132 + this.rnd() * 34 : 100 + this.rnd() * 19; b.late = z > .86 ? 120 : 650; } h = c.v < b.cool ? 1 : 0; }
    if (h !== c.h) c.q.push([s, h]);
    if (c.tool) { if (b.tk !== c.tool) { b.tk = c.tool; b.tu = s + 700 + this.rnd() * 2600; } const late = s > b.tu + 5500; if (c.tool === T.mir ? late || (live && s > b.rel && c.v > 124 && b.mr < .55) : c.tool === T.nos ? late || (s > b.tu && !live && s < this.ready - 2000) : s > b.tu) { c.q.push([s, 2]); b.tu = s + 1500; } }
  }
  sub(s) {
    if (this.fin) { if (s > this.fin + 2300) this.done = true; return; }
    if (s < 0) return;
    const dt = SUB / 1000; if (s >= this.w && this.C.some(c => !c.fin && c.d < ROAD.D * .75)) { this.w = 1e9; this.w0 = s + 1300; this.w1 = this.w0 + ROAD.gust; this.ev.push(['W', Math.round(this.w0), Math.round(this.w1)]); } // ريحة الفطور تهب على الكل
    const gust = s >= this.w0 && s < this.w1;
    for (const c of this.C) {
      if (c.fin) { c.v = Math.max(0, c.v - 60 * dt); continue; }
      const bot = this.bots.has(c.id); if (bot) this.think(c, s);
      c.q.sort((a, b) => a[0] - b[0]); while (c.q[0] && c.q[0][0] <= s) { const k = c.q.shift()[1]; if (k < 2) c.h = k; else this.use(c, s); }
      c.v = carStep(c.v, c.h, dt, gust || s < c.nos); if (bot) c.v = Math.min(c.v, gust || s < c.nos ? ROAD.max : c.b.wild + 8); c.d += c.v * dt; c.top = Math.max(c.top, c.v);
      if (this.tools && c.d >= ROAD.box[c.bx]) { c.bx++; if (!c.tool) { const up = this.C.filter(o => o.d > c.d).length, lead = up === 0, tail = up >= this.C.length - 1; c.tool = pull(this.rnd, bot && this.lv < 3 ? [[T.mir, 5], [T.mel, 4]] : lead ? [[T.mir, 6], [T.mel, 3], [T.nos, 1]] : tail ? [[T.nos, 6], [T.mel, 3], [T.mir, 1]] : [[T.mel, 4], [T.nos, 3], [T.mir, 3]]); this.ev.push(['T', c.id, c.tool]); } }
      if (c.d >= ROAD.D) { c.fin = s; c.rk = ++this.rank; this.ev.push(['a', c.id, c.rk]); }
    }
    for (const f of this.fly) if (s >= f.at) { f.done = 1; const c = this.who(f.id); if (c && !c.fin) { c.v = Math.min(c.v, 85); c.nos = -1e9; this.ev.push(['V', c.id, f.by, T.mel, 1]); } }
    this.fly = this.fly.filter(f => !f.done);
    if (this.cam && s >= this.cam.T) { const c = this.who(this.cam.id); this.cam = null; if (c && !c.fin) { const hit = c.v > ROAD.lim + 2; if (hit) { c.v = 45; c.nos = -1e9; this.hits++; } this.ev.push(['V', c.id, this.sp, T.cam, hit ? 1 : 0]); } }
    for (const x of this.sh) if (!x.f && s >= x.T) for (const c of this.C) {
      if (s < x.T + c.net || x.seen.has(c)) continue; x.seen.add(c); if (c.fin || c.v <= ROAD.lim + 2) continue; // نته بطيء؟ نعطيه نفس التأخير زيادة
      if (s < c.mir) { c.mir = -1e9; this.ready = Math.max(this.ready, s + ROAD.load + 2400); this.blind++; this.ev.push(['V', c.id, this.sp, T.mir, 1]); continue; } // الصينية ردت الفلاش
      if (s < c.safe) continue; // توه دافع
      const a = fine(c.v), v = Math.round(c.v); c.fines++; c.sum += a; c.v = ROAD.cut; c.nos = -1e9; c.safe = s + ROAD.safe; this.hits++; this.ev.push(['c', c.id, v, a, x.n]);
    }
    this.sh = this.sh.filter(x => s < x.T + 800);
    const left = this.C.filter(c => !c.fin); if (s >= ROAD.len || !left.length || (this.bots.has(this.sp) && left.every(c => this.bots.has(c.id)) && this.rank && this.C.some(c => !this.bots.has(c.id)) && s > Math.max(...this.C.map(c => c.fin)) + 1500)) { this.fin = s; this.ev.push(['M']); } // المدفع
  }
  // الشحن ما ينكشف إلا بعد الفلاش، عشان ما ينعرف هل هي وهمة
  snap() { return [Math.round(this.te), Math.round(this.sh.some(s => !s.told) ? this.old : this.ready), this.C.map(c => [c.id, Math.round(c.d), Math.round(c.v), (this.te < c.safe ? 1 : 0) + (this.te < c.nos ? 2 : 0) + (this.te < c.mir ? 4 : 0), c.rk, c.fines, c.tool]), this.tool]; }
  result() { // الوصول بالترتيب، وكل مخالفة تنقص نقطة
    const pts = {}, tag = {}, R = [...this.C].sort((a, b) => (a.rk || 99) - (b.rk || 99) || b.d - a.d), M = n => n === 1 ? 'مخالفة' : n === 2 ? 'مخالفتين' : `${n} مخالفات`;
    R.forEach((c, i) => { pts[c.id] = Math.max(0, ([7, 5, 4, 3][i] || 2) - (c.rk ? 0 : 1) - c.fines); }); pts[this.sp] = Math.min(8, Math.round(this.hits * (1 + 4.5 / this.C.length)));
    const E = ['أول واحد على السفرة', 'لحق السمبوسة وهي حارّة', 'لحق الشوربة', 'لحق السلطة بس', 'لحق اللقيمات', 'لحق الشاي'], n = R.filter(c => c.rk).length;
    R.forEach((c, i) => { tag[c.id] = `${!c.rk ? 'أفطر بالطريق على تمرة' : i > 1 && i === n - 1 ? 'لقى الصحون فاضية' : E[i] || 'لقى الصحون فاضية'}${c.fines ? `، ${M(c.fines)}` : ''}`; });
    tag[this.sp] = this.hits ? `صوّرهم ${times(this.hits)}` : this.blind ? 'صوّر نفسه بالصينية' : 'رجع بكاميرا فاضية';
    return { pts, tag };
  }
}

/* ------------------------------------------------ آخر سمبوسة ------------------------------------------------ */
export const YARD = { w: 360, h: 540, len: 60000, win: 18000, r: 10, run: 120, carry: 119, burst: 52, imm: 2000, fast: 2300, dash: 1.42, mask: 4500, call: 3200, dbl: 45000, ouch: 800, rob: 900, dark: 5200 }; // dbl: من هنا الثانية بثنتين
// أغراض المجلس: [النوع، x، y، العرض، الطول] من الوسط. الفانوس والقدر دايرة نصف قطرها العرض
export const MAPS = [
  [['sofa', 92, 128, 44, 80], ['tbl', 268, 112, 52, 52], ['lamp', 180, 214, 9, 9], ['suf', 292, 262, 46, 92], ['pot', 58, 272, 13, 13], ['sofa', 176, 336, 78, 40], ['lamp', 72, 402, 9, 9], ['pot', 300, 398, 13, 13], ['tv', 214, 470, 96, 30]],
  [['sofa', 180, 92, 78, 40], ['lamp', 60, 150, 9, 9], ['lamp', 300, 150, 9, 9], ['suf', 110, 246, 46, 92], ['suf', 250, 246, 46, 92], ['tbl', 180, 372, 52, 52], ['pot', 66, 366, 13, 13], ['pot', 294, 366, 13, 13], ['sofa', 82, 462, 80, 42], ['sofa', 278, 462, 80, 42]],
  [['tv', 84, 96, 100, 34], ['lamp', 236, 84, 9, 9], ['sofa', 288, 176, 44, 80], ['pot', 160, 186, 13, 13], ['suf', 86, 270, 46, 92], ['lamp', 196, 288, 9, 9], ['sofa', 270, 330, 78, 40], ['tbl', 150, 430, 52, 52], ['lamp', 296, 452, 9, 9], ['pot', 52, 470, 13, 13]]
];
const ROUND = new Set(['lamp', 'pot']);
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
// سرعة اللاعب: اللي توه ماسك السمبوسة ينطلق ثم يثقل
export const pace = (has, ms) => has ? YARD.carry + YARD.burst * cl(1 - ms / YARD.imm, 0, 1) - cl((ms - YARD.imm) / 200, 0, 22) : YARD.run;
class Sheep {
  constructor({ ids, bots, rnd, round, tools, lv }) {
    const L = LV.sheep[lv - 1]; Object.assign(this, { rnd, tools, lv, L, dk: tools ? 19000 + rnd() * 13000 : 1e9, d0: 1e9, d1: 0, bots: new Set(bots), te: 0, ev: [], fin: 0, done: false, mi: round % MAPS.length, map: MAPS[round % MAPS.length], win: 0, O: [], nb: tools ? 3500 : 1e9 });
    const n = ids.length; this.P = ids.map((id, i) => { const a = i / n * Math.PI * 2 + .4, p = { id, x: 180 + Math.cos(a) * 150, y: 280 + Math.sin(a) * 215, d: 0, s: 0, stun: 0, imm: 0, tot: 0, got: 0, best: 0, at: 0, tool: 0, fast: 0, mask: 0, b: { d: 0, t: 0, lx: 0, ly: 0, slow: L.sl + rnd() * L.sr, rt: 0, rd: 0, tk: 0, tu: 0, mk: 0, fl: 0, gb: rnd() < .7 } }; walk(p, 0, 0, 0, YARD.r, this.map); return p; });
    const h = { x: 180, y: 262 }; walk(h, 0, 0, 0, 9, this.map); this.S = { ...h, by: 0, d: 1, st: 100, tired: 0, imm: 900, kick: 0, turn: 0, hop: 0, call: 0, till: 0 };
  }
  who(id) { return this.P.find(r => r.id === id); }
  has(id) { return !!this.who(id); }
  bot(id, on) { this.bots[on ? 'add' : 'delete'](id); const p = this.who(id); if (p) p.d = 0; }
  input(id, m) { const p = this.who(id); if (!p) return; if (m.u === 1) this.use(p, this.te); else if (isInt(m.d, 0, 16) && isInt(m.s, 0, 1e7)) { p.d = m.d; p.s = m.s; } }
  step(t) {
    if (this.fin) { if (t > this.fin + 1800) this.done = true; this.te = t; return; }
    if (t <= 0) { this.te = 0; return; }
    let n = 0; while (this.te + SUB <= t && n++ < 40) this.sub(this.te += SUB); if (n >= 40) this.te = t;
  }
  spot() { // مكان فاضي للفانوس: مو داخل شي، ولا لاصق بلاعب
    for (let i = 0; i < 14; i++) {
      const x = 26 + this.rnd() * (YARD.w - 52), y = 44 + this.rnd() * (YARD.h - 74), p = walk({ x, y }, 0, 0, 0, 17, this.map), far = (o, a, b, d) => Math.hypot(a - p.x, b - p.y) > d;
      if (Math.hypot(p.x - x, p.y - y) < .5 && this.P.every(o => far(o, o.x, o.y, 60)) && this.O.every(o => far(o, o.x, o.y, 70)) && this.map.every(o => o[0] !== 'lamp' || far(o, o[1], o[2] - 34, 34))) return p;
    } return null;
  }
  use(p, s) {
    const k = p.tool, S = this.S; if (!k || s <= 0 || s < p.stun || this.fin) return;
    if (k === T.shoe) p.fast = s + YARD.fast; else if (k === T.mask) p.mask = s + YARD.mask; else if (k === T.peel) this.O.push({ k: 2, x: p.x, y: p.y, by: p.id, till: s + 14000 });
    else if (S.by === p.id) S.kick += 5000; // تغطس بالشطة وتهدى معك
    else { const o = S.by && this.who(S.by); if (o) this.loose(o, s, null, 2); S.call = p.id; S.till = s + YARD.call; S.tired = S.turn = 0; S.st = 100; S.d = toDir(p.x - S.x, p.y - S.y); }
    p.tool = 0; this.ev.push(['U', p.id, k, 0, Math.round(s)]);
  }
  trick(p, s) { // أدوات الكمبيوتر
    const b = p.b, S = this.S, mine = S.by === p.id; if (b.tk !== p.tool) { b.tk = p.tool; b.tu = s + 800 + this.rnd() * 3000; } if (s < b.tu) return;
    const near = Math.min(...this.P.filter(o => o !== p).map(o => Math.hypot(o.x - p.x, o.y - p.y))), q = Math.hypot(S.x - p.x, S.y - p.y), late = s > b.tu + 6000;
    if (late || (p.tool === T.bar ? S.by && !mine : p.tool === T.shoe ? (mine ? near < 95 : q < 150 && q > 36) : p.tool === T.peel ? near < (mine ? 100 : 60) : true)) { this.use(p, s); b.tu = s + 1500; }
  }
  think(p, s) {
    const b = p.b, S = this.S; if (p.tool) this.trick(p, s); if (s < b.t) return p.d; const L = this.L; b.t = s + L.re + this.rnd() * L.rr;
    const stuck = Math.hypot(p.x - b.lx, p.y - b.ly) < 3 && p.d; b.lx = p.x; b.ly = p.y;
    if (stuck) { b.t = s + 260 + this.rnd() * 260; return b.d = 1 + ((p.d - 1 + (this.rnd() < .5 ? 4 : 12)) % 16); }
    if (S.by === p.id) { // هارب فيه: أبعد اتجاه عن الكل
      let best = 0, v = -1e9;
      for (let i = 1; i <= 16; i += 1) { const q = walk({ x: p.x, y: p.y }, DIR[i][0], DIR[i][1], 34, YARD.r, this.map); let m = 1e9; for (const o of this.P) if (o !== p) m = Math.min(m, Math.hypot(o.x - q.x, o.y - q.y)); m = Math.min(m, 130) + Math.min(q.x, YARD.w - q.x, 50) * .5 + Math.min(q.y, YARD.h - q.y, 50) * .5 + (i === p.d ? 9 : 0) + this.rnd() * 6; if (m > v) { v = m; best = i; } }
      return best;
    }
    const D = o => Math.hypot(o.x - p.x, o.y - p.y), man = S.by && !this.bots.has(S.by); if (s >= this.d0 && s < this.d1 && D(S) > 105) return this.roam(b, s); // اللمبات طافية: ما يشوف البعيد
    if (man && this.P.filter(o => o !== p && this.bots.has(o.id) && Math.hypot(o.x - S.x, o.y - S.y) < D(S)).length >= L.men) return this.roam(b, s); // ما يتكالبون على إنسان واحد
    const box = !p.tool && b.gb && this.O.filter(o => o.k === 1).sort((x, y) => D(x) - D(y))[0]; if (box && D(box) < 95 && D(S) > 70) return toDir(box.x - p.x, box.y - p.y);
    const mk = this.P.filter(o => o !== p && s < o.mask && S.by !== o.id).sort((x, y) => D(x) - D(y))[0]; if (mk) { if (b.mk !== mk.mask) { b.mk = mk.mask; b.fl = this.rnd() < .6; } if (b.fl && D(mk) < D(S) + 60) return toDir(mk.x - p.x, mk.y - p.y); } // ينخدع بالمتنكر
    const ld = 9 * this.rnd(), tx = S.x + (S.by ? DIR[this.who(S.by).d][0] : DIR[S.d][0]) * ld, ty = S.y + (S.by ? DIR[this.who(S.by).d][1] : DIR[S.d][1]) * ld;
    const d = toDir(tx - p.x, ty - p.y); return L.off && this.rnd() < .45 ? (d - 1 + (this.rnd() < .5 ? 1 : 15) * L.off) % 16 + 1 : d;
  }
  roam(b, s) { if (s > b.rt) { b.rt = s + 600 + this.rnd() * 900; b.rd = this.rnd() < .3 ? 0 : 1 + (this.rnd() * 16 | 0); } return b.rd; }
  give(p, s, from) { const S = this.S, bot = this.bots.has(p.id); S.by = p.id; S.hop = 0; S.till = 0; S.kick = s + (bot ? this.L.kick : 5200) + this.rnd() * 2600; p.imm = s + YARD.imm + (bot ? 0 : 600); p.at = s; p.got++; p.run = 0; if (from) { from.stun = s + YARD.rob; from.imm = s + 2600; } this.ev.push(['g', p.id, from ? from.id : 0]); }
  // انفلتت: حرقت يده، أو تصادموا عليها، أو زلق (1)، أو شمت شطة غيره (2)
  loose(o, s, c, why) { const S = this.S; o.stun = s + (why === 2 ? 350 : YARD.ouch); o.imm = s + 900; if (c) c.stun = s + 420; S.by = 0; S.imm = s + 650; S.st = 100; S.tired = 0; S.d = 1 + (this.rnd() * 16 | 0); S.hop = s + 420; this.ev.push(['k', o.id, c ? c.id : 0, why || 0]); }
  steer(s, a, w) { const S = this.S; S.turn = s + w; let best = S.d, v = -1e9; for (let i = 1; i <= 16; i++) { const q = walk({ x: S.x, y: S.y }, DIR[i][0], DIR[i][1], 26, 9, this.map), go = Math.hypot(q.x - S.x, q.y - S.y), z = Math.cos((i - 1) * Math.PI / 8 - a) * 20 + go * 1.1 + (i === S.d ? 4 : 0) + this.rnd() * 9; if (z > v) { v = z; best = i; } } S.d = best; }
  sub(s) {
    const dt = SUB / 1000, S = this.S, M = this.map, arm = p => this.bots.has(p.id) ? this.L.r : 23; // يد الإنسان أطول من يد الكمبيوتر
    if (s > this.dk) { this.dk = 1e9; this.d0 = s + 400; this.d1 = this.d0 + YARD.dark; this.ev.push(['L', Math.round(this.d0), Math.round(this.d1)]); } // انطفت اللمبات
    if (s > this.nb) { this.nb = s + 3600 + this.rnd() * 2400; if (this.O.filter(o => o.k === 1).length < 2) { const p = this.spot(); if (p) this.O.push({ k: 1, x: p.x, y: p.y }); } }
    for (const p of this.P) {
      const bot = this.bots.has(p.id); if (bot) p.d = this.think(p, s);
      if (s >= p.stun && p.d) { const [x, y] = DIR[p.d]; walk(p, x, y, pace(S.by === p.id, s - p.at) * (s < p.fast ? YARD.dash : 1) * (bot ? p.b.slow : 1) * dt, YARD.r, M); }
      for (const o of this.O) {
        const q = Math.hypot(p.x - o.x, p.y - o.y);
        if (o.k === 1 && q < 21 && !p.tool) { o.k = 0; p.tool = pull(this.rnd, S.by === p.id ? [[T.peel, 4], [T.shoe, 3], [T.mask, 3]] : [[T.bar, 4], [T.shoe, 3], [T.peel, 2], [T.mask, 2]]); this.ev.push(['T', p.id, p.tool]); }
        else if (o.k === 2 && q < 15 && o.by !== p.id && s > p.stun + 700) { o.k = 0; if (S.by === p.id) this.loose(p, s, null, 1); p.stun = s + 1000; p.fast = 0; this.ev.push(['V', p.id, o.by, T.peel, 1]); }
      }
    }
    this.O = this.O.filter(o => o.k === 1 || (o.k === 2 && s < o.till));
    if (S.by) {
      const o = this.who(S.by); S.x = o.x; S.y = o.y; S.d = o.d || S.d; o.tot += SUB * (s >= YARD.dbl ? 2 : 1); o.run += SUB; o.best = Math.max(o.best, o.run);
      if (o.tot >= YARD.win) { this.win = o.id; this.fin = s; this.ev.push(['w', o.id]); return; }
      if (s > S.kick) this.loose(o, s);
      else if (s > o.imm) { const c = this.P.filter(p => p !== o && s > p.stun && s > p.imm && Math.hypot(p.x - o.x, p.y - o.y) < arm(p)).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0]; if (c) { if (this.rnd() < .42) this.loose(o, s, c); else this.give(c, s, o); } }
    } else {
      let fx = 0, fy = 0, near = 1e9; for (const p of this.P) { const a = S.x - p.x, b = S.y - p.y, q = Math.hypot(a, b) || 1; near = Math.min(near, q); if (q < 120) { const w = (120 - q) / 120; fx += a / q * w * w; fy += b / q * w * w; } }
      const cp = s < S.till && this.who(S.call), scared = !cp && near < 92 && s > S.tired;
      if (cp) { if (s > S.turn) this.steer(s, Math.atan2(cp.y - S.y, cp.x - S.x), 90); } // تركض لصاحب الشطة
      else if (scared) {
        S.st -= 58 * dt; if (S.st <= 0) { S.tired = s + 1500; S.st = 70; this.ev.push(['t']); }
        fx += (S.x < 46 ? 1 : S.x > YARD.w - 46 ? -1 : 0) * .55; fy += (S.y < 60 ? 1 : S.y > YARD.h - 46 ? -1 : 0) * .55;
        if (s > S.turn) this.steer(s, Math.atan2(fy, fx), 110);
      } else { S.st = Math.min(100, S.st + 26 * dt); if (s > S.turn) { S.turn = s + 500 + this.rnd() * 900; S.d = 1 + (this.rnd() * 16 | 0); } }
      const v = cp ? 158 : s < S.hop ? 175 : scared ? 138 : s < S.tired ? 34 : 42, [x, y] = DIR[S.d]; walk(S, x, y, v * dt, 9, M);
      if (s > S.imm) { const c = this.P.filter(p => s > p.stun && Math.hypot(p.x - S.x, p.y - S.y) < arm(p)).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0]; if (c) this.give(c, s); }
    }
    if (s >= YARD.len) this.fin = s;
  }
  snap() { const S = this.S; return [Math.round(this.te), [Math.round(S.x * 4), Math.round(S.y * 4), S.by, S.d, this.te < S.tired ? 1 : 0, this.te < S.hop ? 1 : 0, !S.by && this.te < S.till ? 1 : 0], this.P.map(p => [p.id, Math.round(p.x * 4), Math.round(p.y * 4), p.d, this.te < p.stun ? 1 : 0, Math.round(p.tot / 100), p.s, p.tool, (this.te < p.fast ? 1 : 0) + (this.te < p.mask ? 2 : 0)]), this.O.map(o => [o.k, Math.round(o.x), Math.round(o.y)])]; }
  result() {
    const pts = {}, tag = {}, R = [...this.P].sort((a, b) => b.tot - a.tot); R.forEach((p, i) => { pts[p.id] = [6, 4, 3][i] || (p.tot ? 2 : 1); if (!p.tot) pts[p.id] = 0; });
    if (R[0]) tag[R[0].id] = this.win === R[0].id ? 'أكل آخر سمبوسة' : `السمبوسة معه ${(R[0].tot / 1000).toFixed(0)} ثانية`; const g = [...this.P].sort((a, b) => b.got - a.got)[0]; if (g && g.got && !tag[g.id]) tag[g.id] = `مسكها ${times(g.got)}`; const z = R[R.length - 1]; if (z && !z.tot) tag[z.id] = 'شم ريحتها بس';
    return { pts, tag };
  }
}
const SIM = { grip: Grip, radar: Radar, sheep: Sheep };

/* ------------------------------------------------ الغرفة ------------------------------------------------ */
const BOTS = ['دحيم', 'حمّود', 'عزّوز', 'شويّش', 'فهيدان', 'سعيدان', 'مشيعل', 'زويّد'];
export class Room {
  // o: send(cid,obj) close(cid) timer(bool) now() rnd() lag save() last(cid): وقت آخر نبضة من الجوال
  constructor(o) { this.o = o; this.now = o.now || Date.now; this.rnd = o.rnd || Math.random; this.solo = !!o.solo; this.clear(); }
  // fill: قوة الكمبيوتر اللي يكمّل العدد (0 بدون). jd: حكم الخسران (0 بدون، -1 مفاجأة). own: مفتاح صاحب الغرفة. host: رقم القائد الحين. role: مين الرادار أو السواق (0 بالدور، -1 الكمبيوتر، أو رقم لاعب)
  clear() { Object.assign(this, { P: [], ph: 'lobby', g: 'radar', fill: 1, tools: 1, jd: -1, role: 0, nid: 1, r: 0, order: [], sim: null, go: null, rd: null, next: 0, host: 0, own: null, mi: 0 }); }
  by(cid) { return cid && this.P.find(p => p.cid === cid); }
  live() { return this.P.filter(p => !p.bot && p.cid); }
  all(m, but) { for (const p of this.live()) if (p !== but) this.o.send(p.cid, m); }
  // الغايب: انقطع اتصاله (gone)، أو طلع من الصفحة وجواله نايم والاتصال معلّق (nap). ترجع كم له غايب، أو -1 إذا موجود
  away(p) { return !p || p.bot ? -1 : !p.cid ? Math.max(0, this.now() - p.gone) : p.nap ? Math.max(0, this.now() - p.nap) : -1; }
  wake(p) { if (!p.nap) return; p.nap = p.far = 0; if (this.sim) this.sim.bot(p.id, false); this.lead(); this.sync(); }
  nod(p, at, far) { p.nap = at; p.far = far ? 1 : 0; if (this.sim) this.sim.bot(p.id, true); } // الكمبيوتر يلعب عنه لين يرجع
  doze() { if (!this.solo) for (const p of this.live()) { const at = Math.max(p.seen || 0, this.o.last?.(p.cid) || 0); const old = this.now() - at > QUIET; if (!p.nap && old) this.nod(p, at || this.now()); else if (p.nap && !p.far && !old) { p.nap = 0; if (this.sim) this.sim.bot(p.id, false); } } }
  state() { const h = this.P.find(p => p.id === this.host); return { t: 'room', ph: this.ph, g: this.g, f: this.fill, j: this.jd, x: this.tools, w: this.role, h: this.host, o: (this.own && this.P.find(p => p.k === this.own)?.id) || 0, a: this.away(h), P: this.P.map(p => [p.id, p.n, p.l, p.bot || (p.cid && !p.nap) ? 1 : 0, p.bot ? 1 : 0, p.pts, p.cup || 0]) }; }
  sync() { const s = this.state(); for (const p of this.live()) this.o.send(p.cid, { ...s, me: p.id }); this.o.save?.(); }
  look(want) { const used = new Set(this.P.map(p => p.l)); if (isInt(want, 0, 7) && !used.has(want)) return want; for (let i = 0; i < 8; i++) if (!used.has(i)) return i; return 0; }
  name(n, me) { n = cleanName(n); const has = x => this.P.some(p => p !== me && p.n === x); if (!has(n)) return n; for (let i = 2; i < 10; i++) { const x = `${[...n].slice(0, 10).join('')} ${i}`; if (!has(x)) return x; } return n; }
  // القيادة ما تنتقل لحالها: صاحب الغرفة إذا موجود فهي له، وإذا طلع شوي أو انقطع ننتظره
  lead() {
    const o = this.own && this.P.find(p => p.k === this.own && !p.bot); if (o && o.cid && !o.nap) { this.host = o.id; return; }
    if (this.P.some(p => p.id === this.host && !p.bot)) return;
    const n = this.live()[0]; if (n) this.host = n.id;
  }
  sweep() { const t = this.now(); this.P = this.P.filter(p => !p.bot && (p.cid || p.k === this.own || p.id === this.host || t - p.gone < KEEP)); if (this.role > 0 && !this.P.some(p => p.id === this.role)) this.role = 0; }
  pulse(cid) { const p = this.by(cid); if (!p) return; p.seen = this.now(); if (p.nap && !p.far) this.wake(p); }
  hello(cid, m) {
    if (typeof m.k !== 'string' || !/^[a-z0-9]{16,40}$/.test(m.k)) return this.o.close(cid);
    if (m.o === 1 && !this.own) this.own = m.k; // اللي فتح الغرفة
    let p = this.P.find(p => p.k === m.k); const busy = this.ph === 'play' || this.ph === 'gap';
    if (p) { if (p.cid && p.cid !== cid) { const old = p.cid; p.cid = null; this.o.send(old, { t: 'dup' }); this.o.close(old); } p.cid = cid; p.bot = 0; if (this.sim) this.sim.bot(p.id, false); }
    else {
      if (this.P.length >= MAX) { // نفضي مكان: أطول واحد غايب، ثم الكمبيوتر إذا ما بدت اللعبة
        const off = this.P.filter(p => !p.bot && !p.cid && p.k !== this.own && p.id !== this.host && !(this.sim && this.sim.has(p.id))).sort((a, b) => a.gone - b.gone)[0] || (busy ? null : this.P.find(p => p.bot));
        if (!off) { this.o.send(cid, { t: 'full' }); return this.o.close(cid); } this.P.splice(this.P.indexOf(off), 1);
      }
      p = { id: this.nid++, k: m.k, n: '', l: this.look(m.l), cid, pts: 0, cup: 0 }; p.n = this.name(m.n, p); this.P.push(p);
    }
    p.gone = p.nap = p.far = 0; p.seen = this.now(); this.doze(); this.lead(); this.sync();
    if (this.go) this.o.send(cid, { ...this.go, n: this.now() }); if ((this.ph === 'gap' || this.ph === 'end') && this.rd) this.o.send(cid, this.rd);
  }
  leave(cid, bye) { // bye: طلع بيده. غير كذا: انقطع أو راح يرسل الرابط، ومكانه محفوظ
    const p = this.by(cid); if (!p) return; p.cid = null; p.gone = p.nap || this.now(); p.nap = p.far = 0; if (this.sim) this.sim.bot(p.id, true);
    if (bye) { if (this.ph === 'play' || this.ph === 'gap') p.bot = 2; else this.P.splice(this.P.indexOf(p), 1); }
    if (!this.live().length) return this.stop();
    this.lead(); this.sync();
  }
  stop() { this.sim = null; this.go = null; this.rd = null; this.ph = 'lobby'; this.next = 0; this.P = this.P.filter(p => !p.bot); this.o.timer(false); this.o.save?.(); }
  message(cid, m) {
    if (!m || typeof m !== 'object' || Array.isArray(m)) return;
    if (m.t === 'hi') return this.by(cid) ? undefined : this.hello(cid, m);
    const p = this.by(cid); if (!p) return; const now = this.now(), host = p.id === this.host, idle = this.ph === 'lobby' || this.ph === 'end'; p.seen = now; if (m.t === 'away') { if (!p.nap) { this.nod(p, now, 1); this.sync(); } return; } this.wake(p);
    if (['pick', 'fill', 'judge', 'tools', 'role', 'lead', 'take', 'me', 'lobby'].includes(m.t)) { p.tk = Math.min(9, (p.tk ?? 9) + (now - (p.tm || now)) * .006); p.tm = now; if (p.tk < 1) return; p.tk--; } // نقبل كم أمر ورا بعض، بس مو سيل
    switch (m.t) {
      case 'i': { if (!this.sim || this.ph !== 'play') return; const t = now - this.t0, at = Number.isFinite(m.at) ? cl(m.at, t - 420, t) : t; return this.sim.input(p.id, m, at, t); }
      case 'say': if (isInt(m.k, 0, 7) && now - (p.sy || 0) > 600) { p.sy = now; this.all({ t: 'say', id: p.id, k: m.k }); } return;
      case 'pick': if (host && idle && GAMES.includes(m.g)) { if (m.g !== this.g) this.role = 0; this.g = m.g; if (this.ph === 'end') this.toLobby(); else this.sync(); } return;
      case 'fill': if (host && idle) { this.fill = isInt(m.f, 0, 3) ? m.f : 1; this.sync(); } return;
      case 'judge': if (host && idle && isInt(m.v, -1, JUDGES)) { this.jd = m.v; this.sync(); } return;
      case 'tools': if (host && idle) { this.tools = m.f ? 1 : 0; this.sync(); } return;
      case 'role': if (host && idle && (m.id === 0 || m.id === -1 || this.P.some(o => !o.bot && o.id === m.id))) { this.role = m.id; this.sync(); } return;
      case 'lead': if (host) { const o = this.live().find(o => o.id === m.id && o !== p); if (o) { if (!this.own || p.k === this.own) this.own = o.k; this.host = o.id; this.sync(); } } return; // صاحب الغرفة يسلّمها بيده. والنايب ما يسلّم إلا نيابته
      case 'back': return this.o.send(cid, { ...this.state(), me: p.id });
      case 'take': { // القائد غاب وطوّل
        if (host || !idle) return; this.doze(); const h = this.P.find(o => o.id === this.host), w = this.away(h);
        if (!h || h.bot || w >= AWAY - 1500) { this.host = p.id; this.sync(); } else if (w < 0) this.o.send(cid, { t: 'here' }); else this.sync(); return;
      }
      case 'start': if (host && idle) this.start(); return;
      case 'lobby': if (host && this.ph !== 'lobby') this.toLobby(); return;
      case 'me': if (this.ph === 'lobby') { if (typeof m.n === 'string') p.n = this.name(m.n, p); if (isInt(m.l, 0, 7) && !this.P.some(o => o !== p && o.l === m.l)) p.l = m.l; this.sync(); } return;
      case 'kick': if (host && idle) { const o = this.P.find(o => o.id === m.id && o !== p && !o.bot && o.k !== this.own); if (o) { if (o.cid) { this.o.send(o.cid, { t: 'out' }); this.o.close(o.cid); } this.P = this.P.filter(x => x !== o); if (this.role === o.id) this.role = 0; this.sync(); } } return;
      case 'bye': return this.leave(cid, true);
    }
  }
  toLobby() { this.sim = null; this.go = null; this.rd = null; this.ph = 'lobby'; this.next = 0; this.sweep(); this.lead(); this.o.timer(false); this.sync(); }
  start() {
    this.sweep(); this.doze(); const hs = this.live(); if (!hs.length) return; const pc = this.role === -1 && this.g !== 'sheep';
    if (hs.length < 2 && !this.fill && !this.solo && !pc) return this.o.send(hs[0].cid, { t: 'need' });
    let n = hs.length; const want = Math.min(MAX, Math.max(this.fill || this.solo ? 5 : 2, pc ? n + 1 : 0));
    while (n < want) { // الكمبيوتر يكمّل العدد
      if (this.P.length >= MAX) { const i = this.P.findIndex(p => !p.bot && !p.cid && p.k !== this.own && p.id !== this.host); if (i < 0) break; this.P.splice(i, 1); }
      this.P.push({ id: this.nid++, n: BOTS.find(b => !this.P.some(p => p.n === b)) || 'كمبيوتر', l: this.look(-1), bot: 1, pts: 0 }); n++;
    }
    for (const p of this.P) p.pts = 0;
    const up = hs.filter(p => !p.nap), ids = (up.length ? up : hs).map(p => p.id), pick = this.role > 0 ? ids.find(i => i === this.role) : pc ? this.P.find(p => p.bot)?.id : 0; for (let i = ids.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; }
    this.order = this.g === 'sheep' ? [0, 0] : pick ? [pick] : ids.length > 1 ? ids : [this.P.find(p => p.bot)?.id || ids[0], ids[0]];
    this.mi = this.rnd() * MAPS.length | 0; this.r = 0; this.begin();
  }
  begin() {
    const now = this.now(), IN = this.P.filter(p => p.bot || p.cid || now - p.gone < GRACE); let sp = this.order[this.r]; if (sp && !IN.some(p => p.id === sp)) sp = (this.live()[0] || IN[0]).id;
    const ids = IN.map(p => p.id); for (let i = ids.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; }
    this.t0 = now + LEAD; this.ph = 'play'; this.rd = null; for (const p of this.live()) if (!p.nap) p.seen = now;
    this.sim = new SIM[this.g]({ ids, sp, bots: IN.filter(p => p.bot || !p.cid || p.nap).map(p => p.id), rnd: this.rnd, lag: this.o.lag ?? 190, round: this.mi + this.r, tools: this.tools, lv: this.fill || 1 });
    this.sync(); this.go = { t: 'go', g: this.g, r: this.r, R: this.order.length, sp, ids: (this.sim.R || this.sim.C || this.sim.P).map(x => x.id), t0: this.t0, mi: this.sim.mi || 0, x: this.tools };
    this.all({ ...this.go, n: now }); this.o.timer(true);
  }
  tick() {
    const now = this.now();
    if (this.ph === 'gap') { if (now >= this.next) { this.r++; this.begin(); } return; }
    if (this.ph !== 'play' || !this.sim) return this.o.timer(false);
    if (!this.solo) for (const p of this.live()) if (!p.nap && now - p.seen > QUIET) this.nod(p, p.seen); // جواله نام وسط اللعب
    const s = this.sim; s.step(now - this.t0); if (s.ev.length) { this.all({ t: 'e', e: s.ev }); s.ev = []; }
    this.all({ t: 's', s: s.snap() }); if (!s.done) return;
    const { pts, tag } = s.result(); for (const p of this.P) p.pts += pts[p.id] || 0;
    const last = this.r >= this.order.length - 1; this.sim = null; this.go = null;
    this.ph = last ? 'end' : 'gap'; this.next = now + 5200;
    const win = this.P.filter(p => p.id in pts).sort((a, b) => b.pts - a.pts || (pts[b.id] || 0) - (pts[a.id] || 0))[0]; if (last && win && !win.bot) win.cup = (win.cup || 0) + 1; // كأس يبقى معه لين تتسكر الغرفة
    let lose = 0, jd = 0; if (last && this.jd && win) { // الخسران عليه حكم: من الناس إذا كانوا أكثر من واحد، والتعادل ينحسم بآخر جولة
      const men = this.live().filter(p => p.id in pts), z = (men.length > 1 ? men : this.P.filter(p => p.id in pts)).filter(p => p !== win).sort((a, b) => a.pts - b.pts || (pts[a.id] || 0) - (pts[b.id] || 0) || (b.bot ? 1 : 0) - (a.bot ? 1 : 0))[0]; if (z) { lose = z.id; jd = this.jd > 0 ? this.jd : 1 + (this.rnd() * JUDGES | 0); }
    }
    const nx = !last && this.order[this.r + 1]; this.rd = { t: 'rd', last: last ? 1 : 0, r: this.r, R: this.order.length, pts, tag, tot: Object.fromEntries(this.P.filter(p => p.id in pts || p.pts).map(p => [p.id, p.pts])), win: win ? win.id : 0, nx: nx || 0, l: lose, j: jd };
    this.sync(); this.all(this.rd); if (last) this.o.timer(false);
  }
}
