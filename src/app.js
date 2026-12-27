// واجهة «وينكم؟»: الرئيسية، الغرفة، ساحة اللعب، والنتايج
import { Room, GAMES, TICK, AWAY, KIT, cleanName, toDir } from './core.js';
import { Online, Local, newRoom, okRoom, own } from './net.js';
import { TOOL, tool, crate } from './tools.js';
import { samb, lantern, moon, dish } from './food.js';
import { JUDGE, JLINE, verdict } from './verdict.js';
import { GripView, icon } from './grip.js';
import { RadarView } from './radar.js';
import { SheepView } from './sheep.js';
import { TEAM, DEEP, TAU, clamp, face, tag, shout, rr, ell, poly, back, to } from './art.js';
import * as snd from './snd.js';

let Q = 2, slow = 0; // الدقة تنزل لحالها إذا الجوال ثقيل
const $ = s => document.querySelector(s), VIEW = { grip: GripView, radar: RadarView, sheep: SheepView }, INK = '#1d1420';
const NAME = { radar: 'الحق الفطور', sheep: 'آخر سمبوسة', grip: 'المسحراتي' };
const LINE = { radar: 'قبل المدفع بدقيقة: كلكم مستعجلين، وواحد منكم رادار', sheep: 'شردت من السفرة! امسكها واهرب فيها قبل يخطفونها', grip: 'تمسّك بالمرتبة وكمّل نومك، والمسحراتي ساحبك' };
const ROLE = { grip: { sp: 'أنت المسحراتي', me: 'أنت نايم' }, radar: { sp: 'أنت الرادار', me: 'الحق الفطور!' }, sheep: { me: 'امسكها!' } };
const JOB = { grip: 'المسحراتي', radar: 'الرادار' }; // السمبوسة كلهم سوا، ما فيه دور
const PC = ['بدون', 'خفيف', 'وسط', 'قوي'];
const SAY = ['😂', 'تكفى!', 'الفطور ما يطير', 'حارّة حارّة!', 'أبي أنام!', 'عليك المواعين', 'أنا الأسطورة', 'وش ذا؟'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, dpr = () => Math.min(Q, window.devicePixelRatio || 1);
const store = { get(k) { try { return localStorage.getItem('wk.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('wk.' + k, v); } catch { /* وضع خاص */ } } };
const me = { n: cleanName(store.get('n') || ''), l: Number(store.get('l') || Math.random() * 8 | 0) % 8 || 0 }; if (!store.get('n')) me.n = '';
let link = null, S = null, view = null, go = null, rd = null, code = null, want = 'radar', scr = 'home', joining = false, muted = store.get('s') !== '1', dead = '', shared = false;

/* ---------------- أدوات ---------------- */
function el(t, a = {}, ...k) { const e = document.createElement(t); for (const i in a) if (i === 'on') e.addEventListener('click', a[i]); else if (i === 'text') e.textContent = a[i]; else e.setAttribute(i, a[i]); e.append(...k); return e; }
function fit(c) { const r = c.getBoundingClientRect(), d = dpr(), w = Math.round(r.width * d), h = Math.round(r.height * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.direction = 'rtl'; return [x, r.width, r.height]; }
let tt = 0; function toast(s) { const t = $('#toast'); t.textContent = s; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 2600); }
function show(s) { scr = s; $('#toast').hidden = true; for (const k of ['home', 'who', 'room', 'play']) $('#' + k).hidden = k !== s; if (s !== 'play') $('#res').hidden = true; $('#sheet').hidden = true; window.scrollTo(0, 0); document.querySelector('meta[name=theme-color]').content = s === 'home' ? '#d63a2a' : s === 'play' ? INK : '#ffffff'; document.documentElement.style.background = s === 'home' ? '#d63a2a' : s === 'play' ? INK : '#fff'; awake(s === 'play' || s === 'room'); }
let wl = null; async function awake(on) { try { if (on && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } else if (!on && wl) { wl.release(); wl = null; } } catch { wl = null; } }
const url = () => `${location.origin}${location.pathname}#${code}`;
const who = id => { const p = S && S.P.find(p => p[0] === id); return p ? { n: p[1], l: p[2], bot: p[4] } : { n: '؟', l: 0 }; };
const iAmHost = () => S && S.h === S.me;

/* ---------------- مشاهد حية: الكمبيوتر يلعب ضد نفسه ---------------- */
const CROP = { grip: [430, 600, 214], radar: [430, 640, 58], sheep: [400, 640, 190] };
class Demo {
  constructor(c, g) { this.c = c; this.g = g; this.now = 1e6; this.tk = 0; this.start(); }
  start() {
    let P = []; this.v = null; const r = this.r = new Room({ solo: true, lag: 40, now: () => this.now, close() { }, timer() { }, send: (_, m) => { if (m.t === 'room') P = m.P; if (m.t === 'go') { const p = Object.fromEntries(P.map(p => [p[0], { n: p[1], l: p[2] }])); this.v = new VIEW[this.g]({ ids: m.ids, sp: m.sp, me: -1, go: m, who: i => p[i], t: () => this.now - r.t0, send() { }, snd: { play() { } }, btn() { }, slot() { }, tool() { }, lock() { }, has: () => 0, buzz() { }, calm, solo: true, lag: () => 0 }); } if (this.v && m.t === 'e') m.e.forEach(e => this.v.event(e)); if (this.v && m.t === 's') this.v.snap(m.s); } });
    r.hello('d', { k: 'd'.repeat(20), n: 'سعد', l: { grip: 0, radar: 4, sheep: 1 }[this.g] }); r.message('d', { t: 'pick', g: this.g }); r.message('d', { t: 'start' }); r.sim.bots.add(1); this.now = r.t0 + 200;
  }
  draw(dt) {
    dt = Math.min(dt, .05); this.now += dt * 1000; if (this.now - this.tk >= TICK) { this.tk = this.now; this.r.tick(); if (this.r.sim) this.r.sim.bots.add(1); if (this.r.ph === 'end' || this.r.ph === 'gap') this.start(); }
    const [x, W, H] = fit(this.c); if (!W || !this.v) return; let [w, h, y] = CROP[this.g]; const k = Math.max(W / w, .8) * (H < 190 ? .76 : 1); w = W / k; x.save(); x.scale(k, k); x.beginPath(); x.rect(0, 0, w, H / k); x.clip(); x.translate(0, -y * (this.g === 'sheep' ? 1 : 1)); this.v.draw(x, w, h, dt); x.restore();
  }
}
let demos = {}, seen = new Set(); const eye = new IntersectionObserver(L => { for (const e of L) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }, { threshold: .15 });
function demo(c, g) { const o = demos[c.id]; if (o && o.g === g) return o; if (!o) eye.observe(c); return demos[c.id] = new Demo(c, g); }

/* ---------------- الرئيسية ---------------- */
for (const g of GAMES) $('#cards').append(el('button', { class: `card g-${g}`, on: () => { snd.unlock(); want = g; code = null; openWho(); } }, el('canvas', { id: 'd-' + g, 'aria-hidden': 'true' }), el('div', {}, el('span', {}, el('b', { text: NAME[g] }), LINE[g]), el('i', { text: 'العب' }))));
// سفرة وحدة وكل واحد بمدينة، والمكان الفاضي لك. والسمبوسة تهرب من قدامهم
const CITY = [[0, 'الرياض'], [1, 'جدة'], [5, 'أبها'], [2, 'الدمام'], [3, 'تبوك'], [6, 'القصيم']];
function hero(t) {
  const [c, W, H] = fit($('#heroc')); c.clearRect(0, 0, W, H); const n = W < 560 ? 5 : 7, gap = Math.min((W - 12) / n, 132), r = Math.min(gap * .39, 40), Y = H - 128, mid = n >> 1, T = calm ? 1.2 : t, run = (T * 92) % (W + 620) - 60;
  c.fillStyle = 'rgba(255,226,130,.45)'; ell(c, W / 2, Y + 18, 118, 118); c.fill(); c.fillStyle = '#ffe07a'; ell(c, W / 2, Y + 18, 84, 84); c.fill(); moon(c, W * .5 + Math.min(W * .36, 300), 44, 17, '#fff0c4');
  for (const [x, y, s, col, p] of [[.09, 74, 1.5, '#0e8a8a', 0], [.23, 34, 1, '#d8394c', 1.4], [.93, 104, 1.25, '#2f7fc4', 2.2]]) { const X = W < 820 ? x * W : W / 2 + (x - .5) * 760; c.save(); c.translate(X, 0); c.rotate(Math.sin(T * 1.3 + p) * .05); c.strokeStyle = 'rgba(60,15,10,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, y - 20 * s); c.stroke(); c.translate(0, y); c.scale(s, s); lantern(c, col); c.restore(); }
  for (let i = 0; i < n; i++) {
    const x = W / 2 + (mid - i) * gap, q = calm ? 1 : back(clamp((t - .15 - i * .1) * 2.6, 0, 1)), y = Y + (1 - q) * 120;
    if (i === mid) { const b = 1 + Math.sin(T * 3) * .04; c.setLineDash([7, 7]); c.strokeStyle = INK; c.lineWidth = 3.4; ell(c, x, y - 2, r * 1.02 * b, r * 1.02 * b); c.stroke(); c.setLineDash([]); shout(c, x, y, '؟', r * 1.25, '#fff', INK, 0, b); tag(c, x, y - r * 1.75, 'مكانك', 0, 14, 1); continue; }
    const [l, s] = CITY[i > mid ? i - 1 : i], near = Math.abs(run - x) < gap * .62, mood = near ? 'scream' : ['idle', 'smug', 'yay', 'sad'][(i + Math.floor(T / 2.9)) % 4]; c.fillStyle = l === 4 ? '#fff' : TEAM[l]; rr(c, x - r * .82, y + r * .72, r * 1.64, 70, 20); c.fill(); face(c, x, y - 2 + Math.sin(T * 2 + i) * 1.4 - (near ? 5 : 0), r, l, mood, T); tag(c, x, y - r * 1.75, s, l, 13);
  }
  const by = H - 76; c.fillStyle = '#fff7e6'; c.beginPath(); c.moveTo(-20, by); c.quadraticCurveTo(W / 2, by - 14, W + 20, by); c.lineTo(W + 20, H); c.lineTo(-20, H); c.fill(); c.fillStyle = '#c4233a'; c.fillRect(0, H - 24, W, 24); for (let x = 9, i = 0; x < W + 12; x += 19, i++) { c.fillStyle = i % 2 ? '#ffd400' : '#fff7e6'; poly(c, [[x - 9, H - 12], [x, H - 21], [x + 9, H - 12], [x, H - 3]]); c.fill(); }
  const D = Math.max(5, Math.round(W / 84)); for (let i = 0; i < D; i++) { c.save(); c.translate((i + .5) * W / D, by + 18 + (i % 2) * 5); dish(c, [1, 5, 0, 6, 3, 2, 4][i % 7], i % 7 === 1 || i % 7 === 3 ? 21 : 31, T + i); c.restore(); }
  if (!calm && t > 1.6) { c.save(); c.translate(run, by + 7); c.scale(1.05, 1.05); samb(c, T, 'run'); c.restore(); }
}

/* ---------------- الاسم والشخصية ---------------- */
const looks = $('#looks'); for (let i = 0; i < 8; i++) looks.append(el('button', { type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': `شخصية ${i + 1}`, on: () => { me.l = i; mark(); snd.unlock(); snd.play('pop'); } }, el('canvas')));
function mark() { [...looks.children].forEach((b, i) => { b.setAttribute('aria-checked', i === me.l); const [c, w, h] = fit(b.firstChild); c.clearRect(0, 0, w, h); face(c, w / 2, h * .53, w * .29, i, i === me.l ? 'yay' : 'idle', 1); }); }
function openWho() { joining = !!code; show('who'); $('#whot').textContent = joining ? 'أخوياك ينتظرونك' : NAME[want]; $('#whop').textContent = joining ? 'اكتب اسمك وادخل الغرفة.' : LINE[want] + '.'; $('#whogo').textContent = joining ? 'ادخل الغرفة' : 'افتح غرفة'; $('#whosolo').hidden = joining; $('#whoc').hidden = joining; $('#nm').value = me.n; mark(); if (!joining) demo($('#whoc'), want); }
function saveMe() { const v = $('#nm').value.trim(); if (!v) { $('#nm').focus(); toast('اكتب اسمك عشان يعرفونك'); return false; } me.n = cleanName(v); store.set('n', me.n); store.set('l', me.l); return true; }
$('#whof').addEventListener('submit', e => { e.preventDefault(); snd.unlock(); if (!saveMe()) return; $('#nm').blur(); if (!joining) { code = newRoom(); own(code); history.replaceState(null, '', '#' + code); } enter(new Online(code, me, on)); });
$('#whosolo').addEventListener('click', () => { snd.unlock(); if (!$('#nm').value.trim()) $('#nm').value = me.n || 'أنت'; if (!saveMe()) return; $('#nm').blur(); code = null; enter(new Local(me, on)); setTimeout(() => { link.send({ t: 'pick', g: want }); link.send({ t: 'fill', f: Number(store.get('f')) || 1 }); link.send({ t: 'start' }); }, 30); });
function enter(l) { if (link) link.close(); S = null; view = null; go = null; rd = null; dead = ''; shared = false; link = l; if (!l.solo) { show('room'); drawRoom(); } }
function leave() { if (link) link.close(); link = null; S = null; view = null; go = null; rd = null; code = null; $('#down').hidden = true; $('#res').hidden = true; history.replaceState(null, '', location.pathname); show('home'); }

/* ---------------- الرسايل ---------------- */
function on(m) {
  switch (m.t) {
    case 'room': {
      const old = S; S = m; S.at = performance.now(); linked(); if (!document.hidden && m.P.some(p => p[0] === m.me && !p[3])) link.send({ t: 'back' }); // الغرفة تحسبني طالع وأنا هنا
      if (link.solo) { if (m.ph === 'lobby') { view = null; go = null; rd = null; } if (m.ph === 'end') resFoot(); return; }
      if (link.pend) { link.send({ t: 'pick', g: link.pend }); link.pend = null; } else if (!old && !joining && m.h === m.me && m.g !== want && m.ph === 'lobby') link.send({ t: 'pick', g: want });
      if (old && old.h !== m.h) toast(m.h === m.me ? 'القيادة صارت عندك' : `القائد الحين ${who(m.h).n}`);
      else if (old && m.ph === 'lobby') { const n = m.P.find(p => p[0] !== m.me && !p[4] && p[3] && !old.P.some(o => o[0] === p[0] && o[3])); if (n) { snd.play('join'); toast(`${n[1]} ${old.P.some(o => o[0] === n[0]) ? 'رجع' : 'دخل'}`); } }
      if (m.ph === 'lobby') { view = null; go = null; rd = null; $('#res').hidden = true; if (scr !== 'room') show('room'); } drawRoom(); if (m.ph === 'end') resFoot(); link.busy(m.ph === 'play' || m.ph === 'gap'); return;
    }
    case 'go': begin(m); return;
    case 'e': if (view) for (const e of m.e) view.event(e); return;
    case 's': if (view) view.snap(m.s); return;
    case 'rd': rd = m; setTimeout(() => { if (rd === m) result(m); }, m.last ? 500 : 250); return;
    case 'say': say(m.id, m.k); return;
    case 'need': toast('ناد واحد على الأقل، أو خل الكمبيوتر يكمّل'); return;
    case 'here': toast(`${who(S.h).n} موجود، بيبدأ الحين`); return;
    case 'down': downN = m.n; if ((S || m.n > 2) && !downT) downT = setTimeout(downShow, scr === 'play' ? 900 : 1600); else if (!$('#down').hidden) downShow(); return;
    case 'full': dead = 'الغرفة مليانة، ثمانية بس'; break; case 'dup': dead = 'فتحت الغرفة من مكان ثاني'; break; case 'out': dead = 'طلّعك قائد الغرفة'; break; default: return;
  }
  const s = dead; leave(); toast(s);
}

/* ---------------- الغرفة ---------------- */
for (const g of GAMES) $('#tabs').append(el('button', { class: `g-${g}`, role: 'radio', 'data-g': g, text: NAME[g], on: () => { if (iAmHost()) { snd.play('pop'); link.send({ t: 'pick', g }); } } }));
const DOTS = '<svg viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>', CUP = '<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 01-10 0zM7 5H4c0 4 1 5 3.300 5M17 5h3c0 4-1 5-3.300 5M12 14v4M8.500 20h7"/></svg>';
function cup(n) { if (!n) return ''; const m = el('i', { class: 'cup', 'aria-label': `كؤوس ${n}` }); m.innerHTML = CUP; m.append(String(n)); return m; }
let downT = 0, downN = 0; function linked() { clearTimeout(downT); downT = 0; $('#down').hidden = true; } // رجع الاتصال
function downShow() { downT = 0; const d = $('#down'); d.classList.toggle('mini', scr !== 'play'); d.hidden = false; $('#down span').textContent = downN > 7 ? 'ما قدرنا نوصل. تأكد من النت' : 'نرجّعك للغرفة...'; }
function chip(on, label, look, fn) { const b = el('button', { type: 'button', role: 'radio', 'aria-checked': on, on: fn }); if (look >= 0) { const c = el('canvas', { 'aria-hidden': 'true' }), [x, w] = fitAt(c, 34); face(x, w / 2, w * .56, w * .36, look, on ? 'smug' : 'idle', 1); b.className = 'fc'; b.append(c); } b.append(el('span', { text: label })); return b; }
function roles(box) { // القائد يختار مين الرادار أو السواق
  const had = box.contains(document.activeElement), set = id => { snd.play('pop'); link.send({ t: 'role', id }); }; box.replaceChildren(chip(!S.w, 'بالدور', -1, () => set(0)));
  for (const p of S.P) if (!p[4] && p[3]) box.append(chip(S.w === p[0], p[0] === S.me ? 'أنا' : p[1], p[2], () => set(p[0]))); box.append(chip(S.w === -1, 'الكمبيوتر', -1, () => set(-1))); if (had) box.querySelector('[aria-checked=true]')?.focus({ preventScroll: true });
}
function levels(box, from) { // قوة الكمبيوتر
  const had = box.contains(document.activeElement); box.replaceChildren(...PC.slice(from).map((n, i) => chip(S.f === i + from, n, -1, () => { snd.play('pop'); store.set('f', i + from); link.send({ t: 'fill', f: i + from }); }))); if (had) box.querySelector('[aria-checked=true]')?.focus({ preventScroll: true });
}
for (const [v, n] of [[-1, 'مفاجأة'], ...JUDGE.map((n, i) => [i, n]).slice(1), [0, JUDGE[0]]]) $('#judge').append(el('option', { value: v, text: n }));
$('#judge').addEventListener('change', e => link && link.send({ t: 'judge', v: Number(e.target.value) }));
function kit(box, g) { if (box.dataset.g === g) return; box.dataset.g = g; box.replaceChildren(...KIT[g].map(k => { const c = el('canvas', { 'aria-hidden': 'true' }), [x, w] = fitAt(c, 46); tool(x, k, w / 2, w / 2, .88); return el('button', { type: 'button', on: () => toast(`${TOOL[k].n}: ${TOOL[k].h}`) }, c, el('span', { text: TOOL[k].n })); })); }
function drawRoom() {
  const g = S ? S.g : want, h = iAmHost(), P = S ? S.P.filter(p => !p[4]) : [], n = P.filter(p => p[3]).length, job = JOB[g]; $('#roomt').textContent = 'غرفتكم'; $('#roomg').textContent = NAME[g]; $('#roomg').hidden = h; $('#roomp').textContent = LINE[g] + '.'; demo($('#roomc'), g);
  $('#tabs').hidden = !h; for (const b of $('#tabs').children) b.setAttribute('aria-checked', b.dataset.g === g);
  const ul = $('#folks'); ul.replaceChildren(); for (const p of P) {
    const boss = p[0] === S.h, li = el('li', { class: p[3] ? '' : 'off' }, el('canvas'), p[1]); if (p[6]) li.append(cup(p[6]));
    li.append(el('small', { text: boss ? p[3] ? 'القائد' : 'القائد، طلع شوي' : p[3] ? '' : 'طلع شوي' })); if (h && p[0] !== S.me) { const b = el('button', { 'aria-label': `خيارات ${p[1]}` }); b.innerHTML = DOTS; li.append(b); li.addEventListener('click', () => player(p[0])); li.classList.add('tap'); }
    ul.append(li); const [c, w] = fit(li.firstChild); face(c, w / 2, w * .57, w * .31, p[2], p[0] === S.me ? 'yay' : 'idle', 1); if (boss) crown(c, w / 2, w * .13, w * .12);
  }
  for (let i = P.length; i < Math.max(4, Math.min(8, P.length + 1)); i++) ul.append(el('li', { class: 'no' }, el('i', { text: '؟' }), 'وينه؟'));
  // الإعدادات: القائد يغيّر، والباقين يشوفون
  $('#set').hidden = !S; if (S) { $('#set').classList.toggle('ro', !h); $('#rolew').hidden = !job; if (job) { $('#rolet').textContent = h ? `مين ${job}؟` : `${job}: ${S.w > 0 ? (S.w === S.me ? 'أنت' : who(S.w).n) : S.w ? 'الكمبيوتر' : 'بالدور'}`; $('#roles').hidden = !h; if (h) roles($('#roles')); } $('#tools').checked = !!S.x; $('#toolw').hidden = $('#fillw').hidden = $('#judgew').hidden = !h; if (h) { levels($('#fills'), 0); $('#judge').value = S.j; } $('#setp').hidden = h; $('#setp').textContent = `حكم الخسران: ${S.j < 0 ? 'مفاجأة' : JUDGE[S.j]}.${S.f ? ` والكمبيوتر يكمّل العدد (${PC[S.f]}).` : ''}`; $('#kit').hidden = $('#kith').hidden = !S.x; kit($('#kit'), g); }
  const ok = !!S && (n > 1 || S.f || S.w === -1); $('#start').hidden = !!S && !h; $('#start').disabled = !ok; $('#start').textContent = !S ? joining ? 'ندخل الغرفة...' : 'نفتح الغرفة...' : n > 1 ? `ابدأوا (${n})` : 'ابدأ مع الكمبيوتر'; waiting();
}
// الضيف ينتظر القائد. القيادة ما تنتقل لحالها، بس إذا طوّل يقدرون يكملون بدونه، وترجع له أول ما يرجع
let sat = 0; function waiting() {
  if (!S || (link && link.solo)) return; const h = iAmHost(), b = who(S.h).n, now = performance.now(), gone = S.a >= 0 ? S.a + now - S.at : -1, idle = S.ph !== 'play' && S.ph !== 'gap'; if (h || !idle) sat = now; else sat ||= now;
  const txt = gone >= 0 ? `${b} طلع شوي وهو القائد. ننتظره يرجع` : `ننتظر ${b} يبدأ`, late = !h && idle && (gone >= 0 ? gone > AWAY : now - sat > AWAY); $('#wait').hidden = h; if (!h) $('#wait').textContent = txt;
  for (const k of ['#take', '#take2']) { $(k).hidden = !late; if (late) $(k).textContent = `${b} طوّل؟ كمّلوا بدونه`; } if (rd && rd.last && !h) $('#resn').textContent = txt;
}
setInterval(() => { if (S && link && (scr === 'room' || !$('#res').hidden)) waiting(); }, 1000);
for (const k of ['#take', '#take2']) $(k).addEventListener('click', () => { sat = performance.now() - AWAY + 6000; link && link.send({ t: 'take' }); });
$('#tools').addEventListener('change', e => link && link.send({ t: 'tools', f: e.target.checked ? 1 : 0 }));

/* ---------------- ورقة الخيارات ---------------- */
let prev = null; function sheet(t, p, look, acts) { $('#shh').textContent = t; $('#shp').textContent = p; $('#shp').hidden = !p; const c = $('#shc'); c.hidden = look < 0; if (look >= 0) { const [x, w] = fitAt(c, 96); face(x, w / 2, w * .54, w * .33, look, 'smug', 1); } $('#sha').replaceChildren(...acts.map(([s, fn, cls]) => el('button', { class: cls || 'sec', text: s, on: () => { shut(); fn && fn(); } }))); prev = document.activeElement; $('#sheet').hidden = false; $('#sheet .box').focus({ preventScroll: true }); }
function shut() { $('#sheet').hidden = true; if (prev && prev.isConnected) prev.focus({ preventScroll: true }); prev = null; }
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') shut(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) shut(); });
function player(id) { // خيارات القائد على لاعب
  const p = S.P.find(p => p[0] === id); if (!p || !iAmHost()) return; const A = []; if (p[3]) { if (JOB[S.g] && S.w !== id) A.push([`خله ${JOB[S.g]}`, () => link.send({ t: 'role', id })]); A.push(['سلّمه القيادة', () => sheet(`تسلّم القيادة ${to(p[1])}؟`, 'يصير هو اللي يبدأ ويختار، وما ترجع لك إلا إذا سلّمك إياها.', p[2], [['سلّمه', () => link.send({ t: 'lead', id }), 'pri'], ['خلها عندي']])]); }
  const boss = id === S.o; if (!boss) A.push(['طلّعه من الغرفة', () => link.send({ t: 'kick', id })]); A.push(['رجوع']); sheet(p[1], boss ? 'هو اللي فتح الغرفة. القيادة ترجع له أول ما يدخل.' : p[3] ? '' : 'طلع شوي، ومكانه محفوظ.', p[2], A);
}
function askLeave() {
  const h = iAmHost(), play = scr === 'play', more = S && S.P.some(p => p[0] !== S.me && !p[4]); if (!link || link.solo || !S || !more) return leave();
  sheet(play ? 'تطلع من اللعبة؟' : 'تطلع من الغرفة؟', h ? 'القيادة تروح لغيرك، وترجع لك إذا رجعت بنفس الرابط.' : 'تقدر ترجع بنفس الرابط.', -1, [['خلني', null, 'pri'], ...(h && play ? [['رجّع الكل للغرفة', () => link.send({ t: 'lobby' })]] : []), ['اطلع', leave]]);
}
const text = () => `وينكم؟ فتحت غرفة «${NAME[S ? S.g : want]}» وأنتظركم${S && S.j > 0 ? `. والخسران ${JUDGE[S.j]}` : ''}`;
$('#call').addEventListener('click', async () => { snd.unlock(); shared = true; const d = { text: `${text()}\n${url()}` }; if (navigator.share) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } } window.open(`https://wa.me/?text=${encodeURIComponent(d.text)}`, '_blank', 'noopener'); });
$('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(url()); toast('الرابط منسوخ، الصقه بالقروب'); } catch { prompt('الرابط', url()); } });
$('#start').addEventListener('click', () => { snd.unlock(); if (link) link.send({ t: 'start' }); });
for (const b of document.querySelectorAll('[data-leave]')) b.addEventListener('click', askLeave); $('[data-back]').addEventListener('click', leave);
function paintMute() { for (const b of document.querySelectorAll('[data-snd]')) { b.classList.toggle('mut', muted); b.setAttribute('aria-pressed', !muted); } snd.mute(muted); }
for (const b of document.querySelectorAll('[data-snd]')) b.addEventListener('click', () => { muted = !muted; store.set('s', muted ? '0' : '1'); paintMute(); if (!muted) { snd.unlock(); setTimeout(() => snd.play('join'), 120); } });

/* ---------------- ساحة اللعب ---------------- */
const cv = $('#cv'), stage = $('#stage'), btns = $('#btns'), press = new Set(); let t0 = 0, cd = -1, last = 0;
const ICON = { left: 'L', right: 'R', stop: 'B', wave: 'W' };
const SVG = { fake: '<svg viewBox="0 0 24 24"><path d="M3 9c3-3 6-3 9 0 3-3 6-3 9 0 0 5-2 8-5 8-2 0-3-1.500-4-3-1 1.500-2 3-4 3-3 0-5-3-5-8z"/></svg>', cam: '<svg viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.600"/></svg>', cut: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>' };
function btn(k, label, ic, fn, cls = '') { const b = el('button', { class: `${cls} ${ic}`, 'data-k': k }); if (SVG[ic]) b.innerHTML = SVG[ic]; else { const c = el('canvas', { width: 60, height: 60 }); c.className = 'bi'; b.append(c); const x = c.getContext('2d'); x.translate(30, 30); icon(x, ICON[ic], 19); x.globalCompositeOperation = 'source-in'; x.fillStyle = INK; x.fillRect(-30, -30, 60, 60); } b.append(el('span', { text: label })); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); snd.unlock(); if (!b.disabled) fn(); }); b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !b.disabled && !e.repeat) { e.preventDefault(); e.stopPropagation(); fn(); } }); btns.append(b); return b; }
// زر الأداة: عايم للّاعبين، وداخل لوحة الأزرار للسواق والرادار
const TB = $('#tool'), HINT = $('#hint'); let tk = 0, tw = 0, slotB = null, lockB = false, ht = 0;
function paintTool(b) { const c = b.querySelector('canvas'), [x, w] = fitAt(c, 56); x.clearRect(0, 0, w, w); if (tk) tool(x, tk, w / 2, w / 2, 1.1); else { x.translate(w / 2, w / 2); x.globalAlpha = .55; crate(x, 1.2, 0); } b.querySelector('b').textContent = tk ? TOOL[tk].n : 'أداة بالطريق'; }
function lockTool(v) { v = !!v || !tk; if (slotB && slotB.disabled !== v) slotB.disabled = v; lockB = v; }
function setTool(k) { k ||= 0; if (k === tk || (k && performance.now() < tw)) return; tk = k; const b = slotB || TB; if (slotB) lockTool(lockB && !k); else TB.hidden = !k; if (k || slotB) paintTool(b); clearTimeout(ht); HINT.hidden = !k; if (k) { HINT.textContent = TOOL[k].h; b.classList.remove('new'); void b.offsetWidth; b.classList.add('new'); ht = setTimeout(() => { HINT.hidden = true; }, 2600); } }
function useTool() { if (!tk || !link || !view || (slotB && slotB.disabled)) return; const k = tk; link.send({ t: 'i', at: Math.round(link.now() - t0), u: 1 }); view.used && view.used(k); snd.play('tick'); setTool(0); tw = performance.now() + 900; }
function onTool(b) { b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); snd.unlock(); useTool(); }); b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); e.stopPropagation(); useTool(); } }); }
onTool(TB); function slot() { slotB = el('button', { class: 'tl', 'data-k': 'T' }, el('canvas'), el('b')); slotB.disabled = true; onTool(slotB); btns.append(slotB); btns.classList.add('wt'); paintTool(slotB); }
function begin(m) {
  tk = 0; tw = 0; slotB = null; lockB = false; TB.hidden = HINT.hidden = true; $('#sheet').hidden = true;
  go = m; btns.classList.remove('wt'); t0 = m.t0; cd = -1; rd = null; $('#res').hidden = true; btns.replaceChildren(); press.clear(); $('#says').replaceChildren(); $('#tray').hidden = true; stage.className = `g-${m.g}`; if (scr !== 'play') show('play');
  const t = () => link ? link.now() - t0 : 0; view = new VIEW[m.g]({ ids: m.ids, sp: m.sp, me: S.me, go: m, who, t, send: o => link && link.send({ t: 'i', at: Math.round(t()), ...o }), snd, btn, slot: () => { if (m.x) slot(); }, tool: setTool, lock: lockTool, has: () => tk, buzz: p => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* */ } }, calm, solo: link.solo, lag: () => link ? link.lag() : 0 });
  const sp = m.sp === S.me, part = m.ids.includes(S.me) || sp; $('#introt').textContent = part ? ROLE[m.g][sp ? 'sp' : 'me'] : 'تفرّج هالجولة'; $('#introp').textContent = part ? view.help() : 'وتدخل الجولة الجاية'; const [c, w] = fitAt($('#introc'), 150); c.clearRect(0, 0, w, w); face(c, w / 2, w * .54, w * .33, who(S.me).l, sp ? 'smug' : 'yay', 1); $('#intro').hidden = t() > -300; $('#talk').hidden = !!link.solo; cv.focus({ preventScroll: true });
}
function fitAt(c, w) { const d = dpr(); c.width = c.height = w * d; const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.direction = 'rtl'; return [x, w]; }
const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function down(e) { if (!view) return; e.preventDefault(); snd.unlock(); $('#tray').hidden = true; try { cv.setPointerCapture(e.pointerId); } catch { /* */ } press.add(e.pointerId); if (view.pointer) { if (press.size === 1) view.pointer('down', ...at(e)); } else view.press(1); }
function up(e) { if (!press.delete(e.pointerId) || !view) return; if (view.pointer) { if (!press.size) view.pointer('up'); } else if (!press.size) view.press(0); }
cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', e => { if (view && view.pointer && press.has(e.pointerId)) view.pointer('move', ...at(e)); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(k, up);
stage.addEventListener('contextmenu', e => e.preventDefault()); stage.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
const keys = new Set(), KD = { ArrowLeft: 'L', ArrowRight: 'R', ArrowDown: 'B', ArrowUp: 'W', f: 'F', s: 'S', k: 'K', e: 'T', t: 'T' };
addEventListener('keydown', e => { if (scr !== 'play' || !view || e.repeat || !$('#res').hidden || !$('#sheet').hidden) return; if (KD[e.key] === 'T') { useTool(); return e.preventDefault(); } if (view.pointer && e.key.startsWith('Arrow')) { keys.add(e.key); steer(); return e.preventDefault(); } if (e.key === ' ' && !view.pointer && !view.btn) { view.press(1); return e.preventDefault(); } const k = e.key === ' ' ? 'S' : KD[e.key], b = k && btns.querySelector(`[data-k=${k}]`); if (b && !b.disabled && !b.hidden) { e.preventDefault(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); } });
addEventListener('keyup', e => { if (scr !== 'play' || !view) return; if (keys.delete(e.key)) steer(); if (e.key === ' ' && !view.pointer) view.press(0); });
function steer() { const x = keys.has('ArrowRight') - keys.has('ArrowLeft'), y = keys.has('ArrowDown') - keys.has('ArrowUp'); view.go(x || y ? toDir(x, y) : 0); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (view) { press.clear(); keys.clear(); view.pointer ? view.pointer('up') : view.press(0); } if (link) link.away(); } else { if (scr === 'play') awake(true); if (link && !link.solo) link.again(); } });
addEventListener('online', () => link && link.again()); addEventListener('pageshow', e => { if (e.persisted && link) link.again(); });

/* ---------------- كلام سريع ---------------- */
SAY.forEach((s, k) => $('#tray').append(el('button', { text: s, on: () => { link && link.send({ t: 'say', k }); $('#tray').hidden = true; } })));
$('#talk').addEventListener('click', () => { $('#tray').hidden = !$('#tray').hidden; });
function say(id, k) { if (!SAY[k] || scr !== 'play') return; const p = who(id), d = el('div', {}, el('b', { text: p.n }), SAY[k]); d.firstChild.style.color = DEEP[p.l]; $('#says').append(d); snd.play('pop'); while ($('#says').children.length > 4) $('#says').firstChild.remove(); setTimeout(() => d.remove(), 2600); }

/* ---------------- النتايج ---------------- */
function result(m) {
  if (!S || scr !== 'play') return; const L = S.P.filter(p => m.tot[p[0]] !== undefined).sort((a, b) => (m.last ? m.tot[b[0]] - m.tot[a[0]] : (m.pts[b[0]] || 0) - (m.pts[a[0]] || 0)) || m.tot[b[0]] - m.tot[a[0]] || (b[0] === m.win) - (a[0] === m.win)), ol = $('#resl'); ol.replaceChildren(); const W = m.win || L[0][0]; $('#rest').textContent = m.last ? `${who(W).n} كسب!` : `الجولة ${m.r + 1} من ${m.R}`; TB.hidden = HINT.hidden = true; const cs = [];
  L.forEach((p, i) => { const c = el('canvas'), li = el('li', { class: p[0] === S.me ? 'me' : '' }, c, el('span', {}, p[1], cup(p[6]), el('small', { text: m.tag[p[0]] || '' })), el('em', { dir: 'ltr', text: m.R > 1 && m.pts[p[0]] ? `+${m.pts[p[0]]}` : '' }), el('u', { text: m.tot[p[0]] })); ol.append(li); cs.push([c, p, i]); });
  $('#resa').hidden = !m.last; const V = m.last && m.l && m.j ? who(m.l) : null; $('#verd').hidden = !V; if (V) { $('#verdt').textContent = `${m.l === S.me ? 'أنت' : V.n}: ${JUDGE[m.j]}`; $('#verdp').textContent = JLINE[m.j]; } resFoot(); $('#res').hidden = false; for (const [c, p, i] of cs) { const [x, w] = fitAt(c, 52); face(x, w / 2, w * .55, w * .34, p[2], i === 0 ? 'yay' : i === L.length - 1 ? 'sad' : 'idle', 1); if (m.last && p[0] === W) crown(x, w / 2, w * .13, 9); } if (V) drawV(performance.now() / 1000); snd.play(W === S.me ? 'win' : 'pop'); if (m.last && iAmHost()) $('#again').focus({ preventScroll: true });
}
function drawV(t) { const v = $('#verdc'), W = v.clientWidth, H = v.clientHeight, d = Math.min(3, window.devicePixelRatio || 1) * (window.devicePixelRatio > 1 ? 1 : 2), w = Math.round(W * d); if (!w) return; if (v.width !== w) { v.width = w; v.height = Math.round(H * d); } const c = v.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.direction = 'rtl'; c.clearRect(0, 0, W, H); c.translate(W / 2, H * .5); const k = Math.min(W / 224, H / 152); c.scale(k, k); verdict(c, rd.j, who(rd.l).l, calm ? 1 : t); }
function resFoot() { // تحت النتيجة: القائد يختار الجاي، والباقين ينتظرونه
  const m = rd; if (!m || !S) return; const h = iAmHost(), job = JOB[S.g], pick = !!(m.last && h && (job || link.solo)); $('#again').hidden = $('#other').hidden = !h; $('#resr').hidden = !pick; if (pick) { const b = $('#resr .chips'); $('#resrt').textContent = link.solo ? 'قوة الكمبيوتر' : `${job} الجاي`; link.solo ? levels(b, 1) : roles(b); }
  $('#resn').textContent = m.last ? '' : m.nx && job ? `${job} الجاي: ${m.nx === S.me ? 'أنت' : who(m.nx).n}` : 'الجولة الجاية بعد لحظات'; $('#take2').hidden = true; if (m.last) waiting();
}
function crown(c, x, y, r) { poly(c, [[x - r, y + r * .6], [x - r * 1.15, y - r * .5], [x - r * .45, y], [x, y - r * .9], [x + r * .45, y], [x + r * 1.15, y - r * .5], [x + r, y + r * .6]]); c.fillStyle = '#ffd400'; c.strokeStyle = INK; c.lineWidth = r * .22; c.lineJoin = 'round'; c.fill(); c.stroke(); }
$('#again').addEventListener('click', () => link && link.send({ t: 'start' }));
$('#other').addEventListener('click', () => { if (!link) return; if (link.solo) leave(); else link.send({ t: 'lobby' }); });
$('#pic').addEventListener('click', async () => { // صورة للقروب: الفايز، والترتيب، وحكم الخسران
  if (!rd || !S) return; const c = el('canvas', { width: 1080, height: 1350 }), x = c.getContext('2d'); x.direction = 'rtl'; const V = rd.l && rd.j ? who(rd.l) : null, L = S.P.filter(p => rd.tot[p[0]] !== undefined).sort((a, b) => rd.tot[b[0]] - rd.tot[a[0]] || (b[0] === rd.win) - (a[0] === rd.win)), g = x.createLinearGradient(0, 0, 0, 1350); ({ radar: ['#4a58a8', '#ff8a3c'], sheep: ['#4a1523', '#a5263a'], grip: ['#0a0f2e', '#4a4680'] })[S.g].forEach((k, i) => g.addColorStop(i, k));
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1350); moon(x, 930, 108, 46); for (const [X, s, k] of [[96, 3, '#d8394c'], [206, 2, '#0e8a8a']]) { x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 4; x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 60); x.stroke(); x.save(); x.translate(X, 60 + 20 * s); x.scale(s, s); lantern(x, k); x.restore(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 84px Marhey'; x.fillText(NAME[S.g], 560, 104); face(x, 540, 318, 100, L[0][2], 'yay', 1); crown(x, 540, 196, 32); x.fillStyle = '#ffd400'; x.font = '700 78px Marhey'; x.fillText(`${L[0][1]} كسب`, 540, 540);
  const N = V ? 5 : 6; L.slice(0, N).forEach((p, i) => { const y = 632 + i * 72; rr(x, 80, y - 32, 920, 64, 32); x.fillStyle = i ? 'rgba(255,255,255,.18)' : '#ffd400'; x.fill(); x.fillStyle = i ? '#fff' : INK; face(x, 950, y - 2, 24, p[2], i ? 'idle' : 'yay', 1); x.font = '800 37px Zain'; x.textAlign = 'right'; x.fillText(p[1], 895, y + 3); x.font = '400 29px Zain'; x.textAlign = 'center'; x.fillText(rd.tag[p[0]] || '', 440, y + 3, 520); x.font = '800 41px Zain'; x.textAlign = 'left'; x.fillText(String(rd.tot[p[0]]), 125, y + 3); });
  if (V) { x.fillStyle = '#fff3b8'; rr(x, 60, 985, 960, 262, 44); x.fill(); x.save(); rr(x, 60, 985, 960, 262, 44); x.clip(); x.translate(262, 1122); x.scale(1.62, 1.62); verdict(x, rd.j, V.l, 1.3); x.restore(); x.fillStyle = INK; x.textAlign = 'right'; x.font = '800 38px Zain'; x.fillText(`حكم ${V.n}`, 965, 1040); let f = 58; do { x.font = `700 ${f -= 3}px Marhey`; } while (x.measureText(JUDGE[rd.j]).width > 510 && f > 34); x.fillText(JUDGE[rd.j], 965, 1118); x.font = '400 35px Zain'; x.fillText(JLINE[rd.j], 965, 1190, 510); }
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 34px Zain'; x.direction = 'ltr'; x.fillText('mansouer-dev.github.io/wenkum', 540, 1302);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), f = new File([b], 'wenkum.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = el('a', { href: URL.createObjectURL(b), download: 'wenkum.jpg' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

/* ---------------- الحلقة ---------------- */
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (ms - last) / 1000 || 0); last = ms; if (document.hidden) return;
  if (!$('#res').hidden && rd && rd.last) { if (rd.l && S && !calm && !$('#verd').hidden) drawV(ms / 1000); return; } // خلصت اللعبة: نرسم الحكم بس، والساحة ترتاح
  if (scr === 'play' && view && link) {
    slow = clamp(slow + (dt > .024 ? 1 : -1), 0, 90); if (slow >= 90 && Q > 1) { Q = Math.max(1, Q - .35); slow = 0; }
    const [c, W, H] = fit(cv), t = link.now() - t0, unit = `${Math.min(W / 390, H / 720).toFixed(3)}px`; if (unit !== uu) stage.style.setProperty('--u', uu = unit); view.draw(c, W, H, dt); const h = view.hud(), s = Math.ceil(h.left / 1000), k = $('#clk'); if (k.textContent !== String(s)) { k.textContent = s; k.parentNode.classList.toggle('hot', s <= 8); } const nt = view.nt && t - view.nt.t < 2700 && t > view.nt.t - 50 ? view.nt.s : '', tx = nt || h.txt; if ($('#info').textContent !== tx) { $('#info').textContent = tx; k.parentNode.classList.toggle('nt', !!nt); }
    if (t < 0) { const n = Math.ceil(-t / 1000); if (n !== cd) { cd = n; $('#cnt').textContent = n > 3 ? '' : n; if (n <= 3) snd.play('count'); } } else if (cd !== 0) { cd = 0; $('#intro').hidden = true; snd.play('go'); }
    return;
  }
  if (!$('#res').hidden) return; demoClock = (demoClock + 1) % 2; if (demoClock) { demoDt += dt; return; } const d = demoDt + dt; demoDt = 0; if (scr === 'home') hero(ms / 1000 - heroT);
  for (const k in demos) { const o = demos[k]; if (seen.has(o.c) && o.c.offsetParent) o.draw(calm ? d * .5 : d); }
}
let uu = '', demoClock = 0, demoDt = 0, heroT = performance.now() / 1000;

/* ---------------- البداية ---------------- */
function route() { const h = location.hash.slice(1).toLowerCase(); if (okRoom(h)) { if (link && !link.solo && code === h) return; code = h; joining = true; if (me.n) enter(new Online(code, me, on)); else openWho(); } else if (!link) show('home'); }
addEventListener('hashchange', route); paintMute(); for (const g of GAMES) demo($('#d-' + g), g);
Promise.race([Promise.all(['700 30px Marhey', '800 20px Zain', '400 20px Zain'].map(f => document.fonts.load(f, 'وينكم؟ 12'))), new Promise(r => setTimeout(r, 2500))]).finally(() => { heroT = performance.now() / 1000; route(); for (const k in demos) demos[k].draw(.02); requestAnimationFrame(frame); });
