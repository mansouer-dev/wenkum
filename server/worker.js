// خادم الغرف على Cloudflare: كل غرفة كائن مستقل (Durable Object) بذاكرتها.
// ما نخزن إلا أسماء اللاعبين داخل الغرفة، عشان يرجع كل واحد لمكانه، وتنمسح لحالها بعد ساعتين من آخر واحد طلع.
import { DurableObject } from 'cloudflare:workers';
import { Room, TICK } from '../src/core.js';
const PAGE = 'https://mansouer-dev.github.io/wenkum/';
const SITES = new Set(['https://mansouer-dev.github.io']);
const MAXMSG = 260, MAXSOCK = 12, KEEP = 7200000;

export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = /^\/r\/([a-hjkmnp-z2-9]{8})$/.exec(u.pathname);
    if (!m) return req.method === 'GET' && u.pathname === '/' ? Response.redirect(PAGE, 302) : new Response('Not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
    const o = req.headers.get('Origin'); if (!SITES.has(o) && !(env.DEV_ORIGIN && o === env.DEV_ORIGIN)) return new Response('Forbidden', { status: 403 });
    if (env.LIMIT) { const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'x' }); if (!success) return new Response('Too many', { status: 429 }); }
    return env.ROOMS.get(env.ROOMS.idFromName(m[1]), { locationHint: 'me' }).fetch(req);
  }
};

export class GameRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.iv = null; this.n = 0;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // نبضة ما تصحّي الغرفة
    this.room = new Room({ lag: 190, send: (c, m) => this.out(c, m), close: c => { const w = this.sock(c); if (w) try { w.close(1000, 'bye'); } catch { /* مقفل */ } }, timer: v => this.timer(v), save: () => this.save(), last: c => this.last(c) });
    ctx.blockConcurrencyWhile(async () => { // رجوع من النوم: نرجّع الغرفة بلاعبيها وقائدها، واللي مو متصل يبقى مكانه محفوظ
      const s = await ctx.storage.get('s'); if (!s || !Array.isArray(s.P)) return; const r = this.room, live = new Set(ctx.getWebSockets().map(w => w.deserializeAttachment()?.c)), end = s.ph === 'end', now = Date.now();
      Object.assign(r, { g: s.g, fill: s.fill, jd: s.jd ?? -1, tools: s.tools ?? 1, role: s.role || 0, nid: s.nid, host: s.host, own: s.own || null, ph: end ? 'end' : 'lobby', rd: end ? s.rd : null });
      r.P = s.P.filter(p => end || !p.bot).map(p => ({ ...p, seen: 0, cid: !p.bot && live.has(p.cid) ? p.cid : null, gone: live.has(p.cid) ? 0 : p.gone || now })); r.woke = s.ph === 'play' || s.ph === 'gap';
    });
  }
  last(c) { const w = this.sock(c); return w ? Math.max(this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime() || 0, w.deserializeAttachment()?.at || 0) : 0; } // آخر نبضة من الجوال، حتى والغرفة نايمة
  sock(c) { return this.ctx.getWebSockets(c)[0]; }
  out(c, m) { const w = this.sock(c); if (!w) return; if (m !== this.lm) { this.lm = m; this.ls = JSON.stringify(m); } try { w.send(this.ls); } catch { /* راح */ } }
  timer(v) { if (v && !this.iv) this.iv = setInterval(() => { try { this.room.tick(); } catch (e) { console.error(e); this.room.toLobby(); } }, TICK); else if (!v && this.iv) { clearInterval(this.iv); this.iv = null; } }
  save() { if (!this.sv) this.sv = setTimeout(() => { this.sv = null; this.write(); }, 900); } // نجمع التغييرات بكتابة وحدة
  async write() {
    const r = this.room; if (!r.P.length) { this.wrote = ''; await this.ctx.storage.deleteAlarm(); return this.ctx.storage.deleteAll(); }
    if (!r.live().length) await this.ctx.storage.setAlarm(Date.now() + KEEP); // ما بقى أحد: نمسحها بعد ساعتين
    const s = { g: r.g, fill: r.fill, jd: r.jd, tools: r.tools, role: r.role, nid: r.nid, host: r.host, own: r.own, ph: r.ph, rd: r.rd || null, P: r.P.map(({ id, k, n, l, cid, bot, pts, cup, gone, nap, far }) => ({ id, k, n, l, cid: cid || null, bot: bot || 0, pts, cup: cup || 0, gone: gone || 0, nap: nap || 0, far: far || 0 })) }, j = JSON.stringify(s); if (j !== this.wrote) { this.wrote = j; await this.ctx.storage.put('s', s); }
  }
  async alarm() { if (this.ctx.getWebSockets().length && this.room.live().length) return; this.room.stop(); this.room.clear(); clearTimeout(this.sv); this.sv = null; this.wrote = ''; await this.ctx.storage.deleteAll(); }
  async fetch() {
    const now = Date.now(), all = this.ctx.getWebSockets(); for (const w of all) { const a = w.deserializeAttachment(); if (a && !this.room.by(a.c) && now - a.at > 15000) try { w.close(1008, 'idle'); } catch { /* */ } }
    if (all.length >= MAXSOCK) return new Response('Full', { status: 503 });
    const [client, server] = Object.values(new WebSocketPair()), c = crypto.randomUUID(); this.ctx.acceptWebSocket(server, [c]); server.serializeAttachment({ c, at: now }); return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(w, s) {
    const a = w.deserializeAttachment(); if (!a) return; if (typeof s !== 'string' || s.length > MAXMSG) return w.close(1009, 'big');
    const now = Date.now(), q = this.q ||= new Map(), b = q.get(a.c) || { n: 70, t: now }; b.n = Math.min(70, b.n + (now - b.t) * .035) - 1; b.t = now; q.set(a.c, b); if (b.n < -150) return w.close(1008, 'flood'); if (b.n < 0) return; // 35 رسالة بالثانية كحد أقصى
    let m; try { m = JSON.parse(s); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'p') { this.room.pulse(a.c); if (Number.isFinite(m.c)) try { w.send(`{"t":"po","c":${m.c},"n":${now}}`); } catch { /* */ } return; }
    if (this.room.woke) { this.room.woke = false; this.room.sync(); }
    this.room.message(a.c, m);
  }
  webSocketClose(w) { const a = w.deserializeAttachment(); if (!a) return; this.q?.delete(a.c); this.room.leave(a.c); }
  webSocketError(w) { this.webSocketClose(w); }
}
