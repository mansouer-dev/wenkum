// الاتصال: غرفة أونلاين على Cloudflare، أو غرفة داخل الجوال للعب الفردي. الاثنين بنفس الواجهة.
import { Room, TICK } from './core.js';
export const HOST = '__HOST__';
export const okRoom = s => /^[a-hjkmnp-z2-9]{8}$/.test(s);
export function newRoom() { const A = 'abcdefghjkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint32Array(8)); return [...b].map(x => A[x % A.length]).join(''); }
// مفتاح الجوال: ثابت بنفس المتصفح، فلو فتحت رابطك من واتساب بصفحة ثانية تبقى أنت أنت (وقائد غرفتك)
let K = null; const good = k => typeof k === 'string' && /^[a-z0-9]{16,40}$/.test(k);
export function myKey() { if (K) return K; try { K = localStorage.getItem('wk.k'); } catch { /* */ } if (!good(K)) { K = [...crypto.getRandomValues(new Uint8Array(20))].map(x => (x % 36).toString(36)).join(''); try { localStorage.setItem('wk.k', K); } catch { /* */ } } return K; }
let O = []; try { O = JSON.parse(localStorage.getItem('wk.o') || '[]'); } catch { /* */ } if (!Array.isArray(O)) O = []; // الغرف اللي فتحتها أنا
export function own(room) { O = [room, ...O.filter(x => okRoom(x) && x !== room)].slice(0, 8); try { localStorage.setItem('wk.o', JSON.stringify(O)); } catch { /* */ } }

export class Online {
  constructor(room, me, on) { this.room = room; this.me = me; this.on = on; this.off = 0; this.rtt = 9999; this.tries = 0; this.dead = false; this.solo = false; this.last = performance.now(); this.open(); this.iv = setInterval(() => this.beat(), 4000); }
  open() {
    if (this.dead) return; clearTimeout(this.rt); clearTimeout(this.ck); const old = this.ws; if (old) { old.onopen = old.onmessage = old.onclose = null; try { old.close(); } catch { /* */ } }
    let w; try { w = this.ws = new WebSocket(`${HOST}/r/${this.room}`); } catch { return this.retry(); } this.last = performance.now();
    const lim = setTimeout(() => { if (w.readyState === 0) w.close(); }, 9000);
    w.onopen = () => { clearTimeout(lim); this.send({ t: 'hi', k: myKey(), n: this.me.n, l: this.me.l, o: O.includes(this.room) ? 1 : 0 }); this.rtt = 9999; for (let i = 0; i < 5; i++) setTimeout(() => this.ping(), i * 180); };
    w.onmessage = e => { if (w !== this.ws) return; this.last = performance.now(); if (typeof e.data !== 'string' || e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'po') return this.sync(m); if (m.t === 'full' || m.t === 'dup' || m.t === 'out') this.dead = true; if (m.t === 'room') this.tries = 0; this.on(m); };
    w.onclose = () => { clearTimeout(lim); if (w === this.ws && !this.dead) this.retry(); };
  }
  retry() { this.tries++; this.on({ t: 'down', n: this.tries }); clearTimeout(this.rt); this.rt = setTimeout(() => this.open(), Math.min(6000, 350 * 1.7 ** Math.min(this.tries, 6)) + Math.random() * 300); }
  again() { // رجعنا للصفحة: نتأكد إن الاتصال حي فعلاً، وإلا نفتح غيره
    if (this.dead) return; this.tries = 0; const w = this.ws; if (!w || w.readyState > 1) return this.open(); if (w.readyState === 0) return;
    const at = this.last; this.send({ t: 'back' }); try { w.send('ping'); } catch { /* */ } clearTimeout(this.ck); this.ck = setTimeout(() => { if (w === this.ws && this.last === at) this.open(); }, 2000);
  }
  busy(v) { if (v && !this.play) for (let i = 0; i < 4; i++) setTimeout(() => this.ping(), i * 160); this.play = v; } // وقت اللعب نضبط الساعة، وغيره نخلي الغرفة تنام
  away() { this.send({ t: 'away' }); } // طلع من الصفحة (واتساب مثلاً): الغرفة تعرف وتحفظ مكانه
  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  ping() { this.send({ t: 'p', c: Math.round(performance.now()) }); }
  beat() { if (this.ws && this.ws.readyState === 1 && performance.now() - this.last > 13000) return this.again(); if (this.play) this.ping(); else if (this.ws && this.ws.readyState === 1) this.ws.send('ping'); }
  sync(m) { const n = performance.now(), r = n - m.c; if (!Number.isFinite(m.n) || r < 0 || r > 8000) return; const o = m.n - (m.c + r / 2); if (r < this.rtt + 12 || Math.abs(o - this.off) > 400) { this.off = this.rtt > 9000 ? o : this.off + (o - this.off) * (r <= this.rtt ? 1 : .35); } this.rtt = Math.min(this.rtt * 1.06, r); }
  now() { return performance.now() + this.off; }
  lag() { return Math.min(250, this.rtt / 2); }
  close() { // طلعة بيده: نبلّغ الغرفة أول، ثم نقفل
    const w = this.ws; this.send({ t: 'bye' }); this.dead = true; clearInterval(this.iv); clearTimeout(this.rt); clearTimeout(this.ck); if (!w) return; w.onmessage = w.onclose = null; setTimeout(() => { try { w.close(); } catch { /* */ } }, 150);
  }
}
export class Local {
  constructor(me, on) { this.solo = true; this.on = on; this.r = new Room({ solo: true, lag: 40, now: () => performance.now(), send: (c, m) => { if (!this.dead) this.on(JSON.parse(JSON.stringify(m))); }, close() { }, timer: v => { clearInterval(this.iv); if (v) this.iv = setInterval(() => this.r.tick(), TICK); } }); queueMicrotask(() => this.r.hello('me', { k: myKey(), n: me.n, l: me.l })); }
  send(m) { this.r.message('me', m); } now() { return performance.now(); } lag() { return 0; } again() { } away() { } busy() { } close() { this.dead = true; clearInterval(this.iv); this.r.timer = null; }
}
