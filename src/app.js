// واجهة «وينكم؟»: الرئيسية، الغرفة، ساحة اللعب، والنتايج
import { Room, GAMES, TICK, cleanName, toDir } from './core.js';
import { Online, Local, newRoom, okRoom } from './net.js';
import { GripView, icon } from './grip.js';
import { RadarView } from './radar.js';
import { SheepView } from './sheep.js';
import { TEAM, DEEP, TAU, clamp, face, tag, shout, rr, ell, poly, back } from './art.js';
import * as snd from './snd.js';

let Q = 2, slow = 0; // الدقة تنزل لحالها إذا الجوال ثقيل
const $ = s => document.querySelector(s), VIEW = { grip: GripView, radar: RadarView, sheep: SheepView }, INK = '#1d1420';
const NAME = { grip: 'تمسّك', radar: 'صادك', sheep: 'الخروف الهارب' };
const LINE = { grip: 'واحد يسوق القارب، والباقين على الموزة يتمسكون', radar: 'كلكم مستعجلين، وواحد منكم هو الرادار', sheep: 'امسك الخروف واهرب فيه قبل يخطفونه' };
const ROLE = { grip: { sp: 'أنت السواق', me: 'أنت راكب' }, radar: { sp: 'أنت الرادار', me: 'أنت مستعجل' }, sheep: { me: 'امسكه!' } };
const NEXT = { grip: 'السواق الجاي', radar: 'الرادار الجاي' };
const SAY = ['😂', 'تكفى!', 'أفا!', 'يا ويلك', 'هههههه', 'خلّصني', 'أنا الأسطورة', 'وش ذا؟'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, dpr = () => Math.min(Q, window.devicePixelRatio || 1);
const store = { get(k) { try { return localStorage.getItem('wk.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('wk.' + k, v); } catch { /* وضع خاص */ } } };
const me = { n: cleanName(store.get('n') || ''), l: Number(store.get('l') || Math.random() * 8 | 0) % 8 || 0 }; if (!store.get('n')) me.n = '';
let link = null, S = null, view = null, go = null, rd = null, code = null, want = 'grip', scr = 'home', joining = false, muted = store.get('m') === '1', dead = '', shared = false;

/* ---------------- أدوات ---------------- */
function el(t, a = {}, ...k) { const e = document.createElement(t); for (const i in a) if (i === 'on') e.addEventListener('click', a[i]); else if (i === 'text') e.textContent = a[i]; else e.setAttribute(i, a[i]); e.append(...k); return e; }
function fit(c) { const r = c.getBoundingClientRect(), d = dpr(), w = Math.round(r.width * d), h = Math.round(r.height * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.direction = 'rtl'; return [x, r.width, r.height]; }
let tt = 0; function toast(s) { const t = $('#toast'); t.textContent = s; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 2600); }
function show(s) { scr = s; $('#toast').hidden = true; for (const k of ['home', 'who', 'room', 'play']) $('#' + k).hidden = k !== s; if (s !== 'play') { $('#res').hidden = true; snd.engine(0); } window.scrollTo(0, 0); document.querySelector('meta[name=theme-color]').content = s === 'home' ? '#ff5230' : s === 'play' ? INK : '#ffffff'; document.documentElement.style.background = s === 'home' ? '#ff5230' : s === 'play' ? INK : '#fff'; awake(s === 'play'); }
let wl = null; async function awake(on) { try { if (on && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } else if (!on && wl) { wl.release(); wl = null; } } catch { wl = null; } }
const url = () => `${location.origin}${location.pathname}#${code}`;
const who = id => { const p = S && S.P.find(p => p[0] === id); return p ? { n: p[1], l: p[2], bot: p[4] } : { n: '؟', l: 0 }; };
const iAmHost = () => S && S.h === S.me;

/* ---------------- مشاهد حية: الكمبيوتر يلعب ضد نفسه ---------------- */
const CROP = { grip: [430, 600, 126], radar: [430, 640, 88], sheep: [400, 640, 196] };
class Demo {
  constructor(c, g) { this.c = c; this.g = g; this.now = 1e6; this.tk = 0; this.start(); }
  start() {
    let P = []; this.v = null; const r = this.r = new Room({ solo: true, lag: 40, now: () => this.now, close() { }, timer() { }, send: (_, m) => { if (m.t === 'room') P = m.P; if (m.t === 'go') { const p = Object.fromEntries(P.map(p => [p[0], { n: p[1], l: p[2] }])); this.v = new VIEW[this.g]({ ids: m.ids, sp: m.sp, me: -1, go: m, who: i => p[i], t: () => this.now - r.t0, send() { }, snd: { play() { } }, btn() { }, buzz() { }, calm, solo: true, lag: () => 0 }); } if (this.v && m.t === 'e') m.e.forEach(e => this.v.event(e)); if (this.v && m.t === 's') this.v.snap(m.s); } });
    r.hello('d', { k: 'd'.repeat(20), n: 'سعد', l: { grip: 0, radar: 4, sheep: 1 }[this.g] }); r.message('d', { t: 'pick', g: this.g }); r.message('d', { t: 'start' }); r.sim.bots.add(1); this.now = r.t0 + 200;
  }
  draw(dt) {
    dt = Math.min(dt, .05); this.now += dt * 1000; if (this.now - this.tk >= TICK) { this.tk = this.now; this.r.tick(); if (this.r.sim) this.r.sim.bots.add(1); if (this.r.ph === 'end' || this.r.ph === 'gap') this.start(); }
    const [x, W, H] = fit(this.c); if (!W || !this.v) return; let [w, h, y] = CROP[this.g]; const k = Math.max(W / w, .8); w = W / k; x.save(); x.scale(k, k); x.beginPath(); x.rect(0, 0, w, H / k); x.clip(); x.translate(0, -y * (this.g === 'sheep' ? 1 : 1)); this.v.draw(x, w, h, dt); x.restore();
  }
}
let demos = {}, seen = new Set(); const eye = new IntersectionObserver(L => { for (const e of L) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }, { threshold: .15 });
function demo(c, g) { const o = demos[c.id]; if (o && o.g === g) return o; if (!o) eye.observe(c); return demos[c.id] = new Demo(c, g); }

/* ---------------- الرئيسية ---------------- */
for (const g of GAMES) $('#cards').append(el('button', { class: `card g-${g}`, on: () => { snd.unlock(); want = g; code = null; openWho(); } }, el('canvas', { id: 'd-' + g, 'aria-hidden': 'true' }), el('div', {}, el('span', {}, el('b', { text: NAME[g] }), LINE[g]), el('i', { text: 'العب' }))));
const CITY = [[.13, 46, 0, 'الرياض', -.2], [.87, 44, 1, 'جدة', .2], [.5, 36, 7, 'حايل', 0], [.11, -48, 5, 'أبها', .16], [.89, -46, 2, 'الدمام', -.14], [.37, -40, 3, 'تبوك', .08], [.64, -42, 6, 'القصيم', -.1]];
function hero(t) { const [c, W, H] = fit($('#heroc')); c.clearRect(0, 0, W, H); const r = clamp(W * .08, 27, 40); CITY.forEach(([x, y, l, s, a], i) => { const q = calm ? 1 : back(clamp((t - .15 - i * .1) * 2.6, 0, 1)), b = Math.sin(t * 1.7 + i * 1.3) * 3, X = x * W, Y = (y < 0 ? H + y : y) + (y < 0 ? 1 : -1) * (1 - q) * 130 + b; c.save(); c.translate(X, Y); c.rotate(a + Math.sin(t * 1.1 + i) * .05); face(c, 0, 0, r, l, ['idle', 'yay', 'smug', 'idle', 'yay', 'wink', 'idle'][(i + Math.floor(t / 2.7)) % 7], t); c.restore(); tag(c, clamp(X, 34, W - 34), Y + (y < 0 ? -r * 1.62 : r * 1.62), s, l, 14); }); }

/* ---------------- الاسم والشخصية ---------------- */
const looks = $('#looks'); for (let i = 0; i < 8; i++) looks.append(el('button', { type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': `شخصية ${i + 1}`, on: () => { me.l = i; mark(); snd.unlock(); snd.play('pop'); } }, el('canvas')));
function mark() { [...looks.children].forEach((b, i) => { b.setAttribute('aria-checked', i === me.l); const [c, w, h] = fit(b.firstChild); c.clearRect(0, 0, w, h); face(c, w / 2, h * .53, w * .29, i, i === me.l ? 'yay' : 'idle', 1); }); }
function openWho() { joining = !!code; show('who'); $('#whot').textContent = joining ? 'أخوياك ينتظرونك' : NAME[want]; $('#whop').textContent = joining ? 'اكتب اسمك وادخل الغرفة.' : LINE[want] + '.'; $('#whogo').textContent = joining ? 'ادخل الغرفة' : 'افتح غرفة'; $('#whosolo').hidden = joining; $('#whoc').hidden = joining; $('#nm').value = me.n; mark(); if (!joining) demo($('#whoc'), want); }
function saveMe() { const v = $('#nm').value.trim(); if (!v) { $('#nm').focus(); toast('اكتب اسمك عشان يعرفونك'); return false; } me.n = cleanName(v); store.set('n', me.n); store.set('l', me.l); return true; }
$('#whof').addEventListener('submit', e => { e.preventDefault(); snd.unlock(); if (!saveMe()) return; $('#nm').blur(); if (!joining) { code = newRoom(); history.replaceState(null, '', '#' + code); } enter(new Online(code, me, on)); });
$('#whosolo').addEventListener('click', () => { snd.unlock(); if (!$('#nm').value.trim()) $('#nm').value = me.n || 'أنت'; if (!saveMe()) return; $('#nm').blur(); code = null; enter(new Local(me, on)); setTimeout(() => { link.send({ t: 'pick', g: want }); link.send({ t: 'start' }); }, 30); });
function enter(l) { if (link) link.close(); S = null; view = null; go = null; rd = null; dead = ''; shared = false; link = l; if (!l.solo) { show('room'); drawRoom(); } }
function leave() { if (link) link.close(); link = null; S = null; view = null; go = null; rd = null; code = null; $('#down').hidden = true; $('#res').hidden = true; history.replaceState(null, '', location.pathname); show('home'); }

/* ---------------- الرسايل ---------------- */
function on(m) {
  switch (m.t) {
    case 'room': { const old = S; S = m; $('#down').hidden = true; if (link.pend) { link.send({ t: 'pick', g: link.pend }); link.pend = null; } else if (!old && !link.solo && !joining && m.h === m.me && m.g !== want && m.ph === 'lobby') link.send({ t: 'pick', g: want }); if (old && m.P.length > old.P.length && m.ph === 'lobby' && !link.solo) { snd.play('join'); const n = m.P.find(p => !old.P.some(o => o[0] === p[0])); if (n && n[0] !== m.me) toast(`${n[1]} دخل`); } if (m.ph === 'lobby') { view = null; go = null; rd = null; $('#res').hidden = true; if (link.solo) return; if (scr !== 'room') show('room'); } drawRoom(); if (link) link.play = m.ph !== 'lobby'; return; }
    case 'go': begin(m); return;
    case 'e': if (view) for (const e of m.e) view.event(e); return;
    case 's': if (view) view.snap(m.s); return;
    case 'rd': rd = m; setTimeout(() => { if (rd === m) result(m); }, m.last ? 500 : 250); return;
    case 'say': say(m.id, m.k); return;
    case 'need': toast('ناد واحد على الأقل، أو خل الكمبيوتر يكمّل'); return;
    case 'down': if (S || m.n > 2) { $('#down').hidden = false; $('#down span').textContent = m.n > 7 ? 'ما قدرنا نوصل. تأكد من النت' : 'نرجّعك للغرفة...'; } return;
    case 'full': dead = 'الغرفة مليانة، ثمانية بس'; break; case 'dup': dead = 'فتحت الغرفة من مكان ثاني'; break; case 'out': dead = 'طلّعك صاحب الغرفة'; break; default: return;
  }
  const s = dead; leave(); toast(s);
}

/* ---------------- الغرفة ---------------- */
for (const g of GAMES) $('#tabs').append(el('button', { class: `g-${g}`, role: 'radio', 'data-g': g, text: NAME[g], on: () => { if (iAmHost()) { snd.play('pop'); link.send({ t: 'pick', g }); } } }));
const X = '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>';
function drawRoom() {
  const g = S ? S.g : want, h = iAmHost(); $('#roomt').textContent = 'غرفتكم'; $('#roomg').textContent = NAME[g]; $('#roomp').textContent = LINE[g] + '.'; demo($('#roomc'), g);
  $('#tabs').hidden = !h; for (const b of $('#tabs').children) b.setAttribute('aria-checked', b.dataset.g === g); $('#fillw').hidden = !h; if (S) $('#fill').checked = !!S.f;
  const P = S ? S.P.filter(p => !p[4]) : [], ul = $('#folks'); ul.replaceChildren(); for (const p of P) { const li = el('li', { class: p[3] ? '' : 'off' }, el('canvas'), p[1]); if (p[0] === S.h) li.append(el('small', { text: 'صاحب الغرفة' })); else if (!p[3]) li.append(el('small', { text: 'نته قاطع' })); if (h && p[0] !== S.me) { const b = el('button', { 'aria-label': `طلّع ${p[1]}`, on: () => link.send({ t: 'kick', id: p[0] }) }); b.innerHTML = X; li.append(b); } ul.append(li); const [c, w] = fit(li.firstChild); face(c, w / 2, w * .54, w * .32, p[2], p[0] === S.me ? 'yay' : 'idle', 1); }
  for (let i = P.length; i < Math.max(4, Math.min(8, P.length + 1)); i++) { const li = el('li', { class: 'no' }, el('i', { text: '؟' }), 'وينه؟'); ul.append(li); }
  const n = P.filter(p => p[3]).length, ok = !!S && (n > 1 || S.f); $('#start').hidden = !!S && !h; $('#start').disabled = !ok; $('#start').textContent = !S ? 'نفتح الغرفة...' : n > 1 ? `ابدأوا (${n})` : 'ابدأ مع الكمبيوتر'; $('#wait').hidden = !S || h; if (S && !h) $('#wait').textContent = `ننتظر ${who(S.h).n} يبدأ`;
}
const text = () => `وينكم؟ فتحت غرفة «${NAME[S ? S.g : want]}» وأنتظركم`;
$('#call').addEventListener('click', async () => { snd.unlock(); shared = true; const d = { text: `${text()}\n${url()}` }; if (navigator.share) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } } window.open(`https://wa.me/?text=${encodeURIComponent(d.text)}`, '_blank', 'noopener'); });
$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(url()); toast('انسخ الرابط، الصقه بالقروب'); } catch { prompt('الرابط', url()); } });
$('#fill').addEventListener('change', e => link && link.send({ t: 'fill', f: e.target.checked ? 1 : 0 }));
$('#start').addEventListener('click', () => { snd.unlock(); if (link) link.send({ t: 'start' }); });
for (const b of document.querySelectorAll('[data-leave]')) b.addEventListener('click', leave); $('[data-back]').addEventListener('click', leave);
function paintMute() { for (const b of document.querySelectorAll('[data-snd]')) { b.classList.toggle('mut', muted); b.setAttribute('aria-pressed', !muted); } snd.mute(muted); }
for (const b of document.querySelectorAll('[data-snd]')) b.addEventListener('click', () => { muted = !muted; store.set('m', muted ? '1' : '0'); paintMute(); if (!muted) snd.unlock(); });

/* ---------------- ساحة اللعب ---------------- */
const cv = $('#cv'), stage = $('#stage'), btns = $('#btns'), press = new Set(); let t0 = 0, cd = -1, last = 0;
const ICON = { left: 'L', right: 'R', stop: 'B', wave: 'W' };
const SVG = { fake: '<svg viewBox="0 0 24 24"><path d="M3 9c3-3 6-3 9 0 3-3 6-3 9 0 0 5-2 8-5 8-2 0-3-1.500-4-3-1 1.500-2 3-4 3-3 0-5-3-5-8z"/></svg>', cam: '<svg viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.600"/></svg>', cut: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>' };
function btn(k, label, ic, fn, cls = '') { const b = el('button', { class: `${cls} ${ic}`, 'data-k': k }); if (SVG[ic]) b.innerHTML = SVG[ic]; else { const c = el('canvas', { width: 60, height: 60 }); c.className = 'bi'; b.append(c); const x = c.getContext('2d'); x.translate(30, 30); icon(x, ICON[ic], 19); x.globalCompositeOperation = 'source-in'; x.fillStyle = INK; x.fillRect(-30, -30, 60, 60); } b.append(el('span', { text: label })); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); snd.unlock(); if (!b.disabled) fn(); }); b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !b.disabled && !e.repeat) { e.preventDefault(); e.stopPropagation(); fn(); } }); btns.append(b); return b; }
function begin(m) {
  go = m; t0 = m.t0; cd = -1; rd = null; $('#res').hidden = true; btns.replaceChildren(); press.clear(); $('#says').replaceChildren(); $('#tray').hidden = true; stage.className = `g-${m.g}`; if (scr !== 'play') show('play');
  const t = () => link ? link.now() - t0 : 0; view = new VIEW[m.g]({ ids: m.ids, sp: m.sp, me: S.me, go: m, who, t, send: o => link && link.send({ t: 'i', at: Math.round(t()), ...o }), snd, btn, buzz: p => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* */ } }, calm, solo: link.solo, lag: () => link ? link.lag() : 0 });
  const sp = m.sp === S.me, part = m.ids.includes(S.me) || sp; $('#introt').textContent = part ? ROLE[m.g][sp ? 'sp' : 'me'] : 'تفرّج هالجولة'; $('#introp').textContent = part ? view.help() : 'وتدخل الجولة الجاية'; const [c, w] = fitAt($('#introc'), 150); c.clearRect(0, 0, w, w); face(c, w / 2, w * .54, w * .33, who(S.me).l, sp ? 'smug' : 'yay', 1); $('#intro').hidden = t() > -300; $('#talk').hidden = !!link.solo; cv.focus({ preventScroll: true });
}
function fitAt(c, w) { const d = dpr(); c.width = c.height = w * d; const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.direction = 'rtl'; return [x, w]; }
const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function down(e) { if (!view) return; e.preventDefault(); snd.unlock(); $('#tray').hidden = true; try { cv.setPointerCapture(e.pointerId); } catch { /* */ } press.add(e.pointerId); if (view.pointer) { if (press.size === 1) view.pointer('down', ...at(e)); } else view.press(1); }
function up(e) { if (!press.delete(e.pointerId) || !view) return; if (view.pointer) { if (!press.size) view.pointer('up'); } else if (!press.size) view.press(0); }
cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', e => { if (view && view.pointer && press.has(e.pointerId)) view.pointer('move', ...at(e)); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, up);
stage.addEventListener('contextmenu', e => e.preventDefault()); stage.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
const keys = new Set(), KD = { ArrowLeft: 'L', ArrowRight: 'R', ArrowDown: 'B', ArrowUp: 'W', f: 'F', s: 'S', k: 'K' };
addEventListener('keydown', e => { if (scr !== 'play' || !view || e.repeat || !$('#res').hidden) return; if (view.pointer && e.key.startsWith('Arrow')) { keys.add(e.key); steer(); return e.preventDefault(); } if (e.key === ' ' && !view.pointer && !view.btn) { view.press(1); return e.preventDefault(); } const k = e.key === ' ' ? 'S' : KD[e.key], b = k && btns.querySelector(`[data-k=${k}]`); if (b && !b.disabled && !b.hidden) { e.preventDefault(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); } });
addEventListener('keyup', e => { if (scr !== 'play' || !view) return; if (keys.delete(e.key)) steer(); if (e.key === ' ' && !view.pointer) view.press(0); });
function steer() { const x = keys.has('ArrowRight') - keys.has('ArrowLeft'), y = keys.has('ArrowDown') - keys.has('ArrowUp'); view.go(x || y ? toDir(x, y) : 0); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (view) { press.clear(); keys.clear(); view.pointer ? view.pointer('up') : view.press(0); } snd.engine(0); } else { if (scr === 'play') awake(true); if (link && !link.solo) link.again(); } });
addEventListener('online', () => link && link.again());

/* ---------------- كلام سريع ---------------- */
SAY.forEach((s, k) => $('#tray').append(el('button', { text: s, on: () => { link && link.send({ t: 'say', k }); $('#tray').hidden = true; } })));
$('#talk').addEventListener('click', () => { $('#tray').hidden = !$('#tray').hidden; });
function say(id, k) { if (!SAY[k] || scr !== 'play') return; const p = who(id), d = el('div', {}, el('b', { text: p.n }), SAY[k]); d.firstChild.style.color = DEEP[p.l]; $('#says').append(d); snd.play('pop'); while ($('#says').children.length > 4) $('#says').firstChild.remove(); setTimeout(() => d.remove(), 2600); }

/* ---------------- النتايج ---------------- */
function result(m) {
  if (!S || scr !== 'play') return; const L = S.P.filter(p => m.tot[p[0]] !== undefined).sort((a, b) => (m.last ? m.tot[b[0]] - m.tot[a[0]] : (m.pts[b[0]] || 0) - (m.pts[a[0]] || 0)) || m.tot[b[0]] - m.tot[a[0]]), ol = $('#resl'); ol.replaceChildren(); $('#rest').textContent = m.last ? `${L[0][1]} كسب!` : `الجولة ${m.r + 1} من ${m.R}`; const cs = [];
  L.forEach((p, i) => { const c = el('canvas'), li = el('li', { class: p[0] === S.me ? 'me' : '' }, c, el('span', {}, p[1], el('small', { text: m.tag[p[0]] || '' })), el('em', { dir: 'ltr', text: m.pts[p[0]] ? `+${m.pts[p[0]]}` : '' }), el('u', { text: m.tot[p[0]] })); ol.append(li); cs.push([c, p, i]); });
  $('#resa').hidden = !m.last; $('#resn').textContent = m.last ? '' : m.nx && NEXT[S.g] ? `${NEXT[S.g]}: ${who(m.nx).n}` : 'الجولة الجاية بعد لحظات'; const h = iAmHost(); $('#again').hidden = !h; $('#other').hidden = !h; if (m.last && !h) $('#resn').textContent = `ننتظر ${who(S.h).n}`; $('#res').hidden = false; for (const [c, p, i] of cs) { const [x, w] = fitAt(c, 52); face(x, w / 2, w * .55, w * .34, p[2], i === 0 ? 'yay' : i === L.length - 1 ? 'sad' : 'idle', 1); if (m.last && i === 0) crown(x, w / 2, w * .13, 9); } snd.engine(0); snd.play(L[0][0] === S.me ? 'win' : 'pop'); if (m.last && h) $('#again').focus({ preventScroll: true });
}
function crown(c, x, y, r) { poly(c, [[x - r, y + r * .6], [x - r * 1.15, y - r * .5], [x - r * .45, y], [x, y - r * .9], [x + r * .45, y], [x + r * 1.15, y - r * .5], [x + r, y + r * .6]]); c.fillStyle = '#ffd400'; c.strokeStyle = INK; c.lineWidth = r * .22; c.lineJoin = 'round'; c.fill(); c.stroke(); }
$('#again').addEventListener('click', () => link && link.send({ t: 'start' }));
$('#other').addEventListener('click', () => { if (!link) return; if (link.solo) leave(); else link.send({ t: 'lobby' }); });
$('#pic').addEventListener('click', async () => {
  if (!rd || !S) return; const c = el('canvas', { width: 1080, height: 1350 }), x = c.getContext('2d'); x.direction = 'rtl'; const L = S.P.filter(p => rd.tot[p[0]] !== undefined).sort((a, b) => rd.tot[b[0]] - rd.tot[a[0]]), bg = { grip: '#0a78ad', radar: '#2c1b4d', sheep: '#c98a3f' }[S.g];
  x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 104px Marhey'; x.fillText(NAME[S.g], 540, 120); face(x, 540, 385, 150, L[0][2], 'yay', 1); crown(x, 540, 200, 46); x.font = '700 82px Marhey'; x.fillText(`${L[0][1]} كسب`, 540, 625);
  L.slice(0, 6).forEach((p, i) => { const y = 735 + i * 82; rr(x, 90, y - 35, 900, 70, 35); x.fillStyle = i ? 'rgba(255,255,255,.16)' : '#ffd400'; x.fill(); x.fillStyle = i ? '#fff' : INK; face(x, 930, y - 2, 27, p[2], i ? 'idle' : 'yay', 1); x.font = '800 40px Zain'; x.textAlign = 'right'; x.fillText(p[1], 870, y + 3); x.font = '400 32px Zain'; x.textAlign = 'center'; x.fillText(rd.tag[p[0]] || '', 440, y + 3); x.font = '800 44px Zain'; x.textAlign = 'left'; x.fillText(String(rd.tot[p[0]]), 140, y + 3); });
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '700 58px Marhey'; x.fillText('وينكم؟', 540, 1246); x.font = '800 32px Zain'; x.direction = 'ltr'; x.fillText('mansouer-dev.github.io/wenkum', 540, 1306);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), f = new File([b], 'wenkum.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = el('a', { href: URL.createObjectURL(b), download: 'wenkum.jpg' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

/* ---------------- الحلقة ---------------- */
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (ms - last) / 1000 || 0); last = ms; if (document.hidden) return;
  if (scr === 'play' && view && link) {
    slow = clamp(slow + (dt > .024 ? 1 : -1), 0, 90); if (slow >= 90 && Q > 1) { Q = Math.max(1, Q - .35); slow = 0; }
    const [c, W, H] = fit(cv), t = link.now() - t0; view.draw(c, W, H, dt); const h = view.hud(), s = Math.ceil(h.left / 1000), k = $('#clk'); if (k.textContent !== String(s)) { k.textContent = s; k.parentNode.classList.toggle('hot', s <= 8); } if ($('#info').textContent !== h.txt) $('#info').textContent = h.txt;
    if (t < 0) { const n = Math.ceil(-t / 1000); if (n !== cd) { cd = n; $('#cnt').textContent = n > 3 ? '' : n; if (n <= 3) snd.play('count'); } } else if (cd !== 0) { cd = 0; $('#intro').hidden = true; snd.play('go'); }
    if (rd || t < 0) snd.engine(0); else if (go.g === 'grip') snd.engine(1, 'boat'); else if (go.g === 'radar' && view.role === 'car') snd.engine(view.v / 200, 'car');
    return;
  }
  if (!$('#res').hidden) return; demoClock = (demoClock + 1) % 2; if (demoClock) { demoDt += dt; return; } const d = demoDt + dt; demoDt = 0; if (scr === 'home') hero(ms / 1000 - heroT);
  for (const k in demos) { const o = demos[k]; if (seen.has(o.c) && o.c.offsetParent) o.draw(calm ? d * .5 : d); }
}
let demoClock = 0, demoDt = 0, heroT = performance.now() / 1000;

/* ---------------- البداية ---------------- */
function route() { const h = location.hash.slice(1).toLowerCase(); if (okRoom(h)) { if (link && !link.solo && code === h) return; code = h; joining = true; if (me.n) enter(new Online(code, me, on)); else openWho(); } else if (!link) show('home'); }
addEventListener('hashchange', route); paintMute(); for (const g of GAMES) demo($('#d-' + g), g);
Promise.race([Promise.all(['700 30px Marhey', '800 20px Zain', '400 20px Zain'].map(f => document.fonts.load(f, 'وينكم؟ 12'))), new Promise(r => setTimeout(r, 2500))]).finally(() => { heroT = performance.now() / 1000; route(); for (const k in demos) demos[k].draw(.02); requestAnimationFrame(frame); });
