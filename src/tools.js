// الأدوات المميزة: اسمها، وش تسوي، ورسمتها
import { TAU, ell, rr, poly, line, skin } from './art.js';
import { lantern, luq, dates, dallah, cup, samb } from './food.js';
const INK = '#1d1420';

export function camel(c, t, go) { // وجهه يمين، الأقدام عند y=0، الطول 74
  const w = '#d09a58', d = '#ab7638', k = go ? Math.sin(t * 9) : 0; c.save(); c.lineJoin = 'round';
  for (const [x, p, q] of [[-15, 1, d], [12, -1, d], [-10, -1, w], [17, 1, w]]) { line(c, [[x, -28], [x + p * k * 6 + 1, -14], [x + p * k * 9, -2]], 6, q); ell(c, x + p * k * 9 + 1.5, -1.5, 5, 2.4); c.fillStyle = '#7a5226'; c.fill(); }
  line(c, [[-24, -36], [-30, -26 + Math.sin(t * 5) * 2]], 3, d); ell(c, -31, -23 + Math.sin(t * 5) * 2, 2.6, 4); c.fillStyle = '#6b4a24'; c.fill();
  c.beginPath(); c.moveTo(-26, -34); c.quadraticCurveTo(-24, -45, -13, -45); c.quadraticCurveTo(-5, -68, 4, -46); c.quadraticCurveTo(16, -46, 23, -38); c.quadraticCurveTo(22, -24, 8, -24); c.lineTo(-14, -24); c.quadraticCurveTo(-26, -24, -26, -34); c.closePath(); c.fillStyle = w; c.fill();
  c.beginPath(); c.moveTo(-16, -46); c.quadraticCurveTo(-5, -70, 7, -46); c.lineTo(9, -32); c.quadraticCurveTo(-4, -28, -18, -32); c.closePath(); c.fillStyle = '#d8242f'; c.fill(); c.fillStyle = '#ffd400'; for (let i = 0; i < 5; i++) { poly(c, [[-17 + i * 5.2, -32], [-12 + i * 5.2, -32], [-14.5 + i * 5.2, -26]]); c.fill(); } c.fillStyle = '#fff'; c.fillRect(-13, -42, 18, 3);
  c.beginPath(); c.moveTo(14, -42); c.quadraticCurveTo(29, -30, 30, -60); c.lineTo(38, -58); c.quadraticCurveTo(39, -30, 20, -26); c.closePath(); c.fillStyle = w; c.fill();
  const y = go ? k * 1.5 : Math.sin(t * 2) * .8; ell(c, 39, -64 + y, 11, 7.4, .12); c.fill(); ell(c, 48, -61 + y, 6.4, 5.4); c.fill(); poly(c, [[31, -68 + y], [28, -76 + y], [35, -71 + y]]); c.fill();
  c.fillStyle = '#fff'; ell(c, 39, -66 + y, 3.6, 3.6); c.fill(); c.fillStyle = INK; ell(c, 40.4, -65.4 + y, 1.8, 1.8); c.fill(); c.fillStyle = d; c.fillRect(35, -70.4 + y, 8.4, 3.4); c.strokeStyle = '#6b4a24'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(44, -58.4 + y); c.quadraticCurveTo(49, -56 + y, 53, -59 + y); c.stroke(); ell(c, 51, -63 + y, 1, 1.3); c.fillStyle = '#6b4a24'; c.fill();
  c.save(); c.translate(29, -26 + Math.sin(t * 5)); c.scale(.42, .42); lantern(c, '#0e8a8a'); c.restore();
  c.restore();
}
export function phone(c, r, t = 0) { // جوال يرن
  c.save(); c.rotate(Math.sin(t * 34) * .1); rr(c, -r * .62, -r, r * 1.24, r * 2, r * .24); c.fillStyle = '#15131c'; c.fill(); rr(c, -r * .5, -r * .8, r, r * 1.6, r * .1); c.fillStyle = '#12a85a'; c.fill(); c.translate(0, -r * .02); c.rotate(-.7); c.strokeStyle = '#fff'; c.lineWidth = r * .26; c.lineCap = 'round'; c.beginPath(); c.arc(0, -r * .3, r * .42, .2 * Math.PI, .8 * Math.PI); c.stroke(); for (const d of [-1, 1]) { ell(c, d * r * .35, -r * .02, r * .17, r * .2); c.fillStyle = '#fff'; c.fill(); } c.restore();
  c.save(); c.strokeStyle = '#ffd400'; c.lineWidth = r * .16; c.lineCap = 'round'; for (const d of [-1, 1]) for (const q of [1, 1.36]) { c.beginPath(); c.arc(0, 0, r * q, d > 0 ? -.42 : Math.PI - .42, d > 0 ? .42 : Math.PI + .42); c.stroke(); } c.restore();
}
export function tray(c, r, t = 0) { // صينية تلمع
  c.save(); for (const d of [-1, 1]) { rr(c, d * r * 1.02 - r * .2, -r * .24, r * .4, r * .48, r * .16); c.strokeStyle = '#8d97a6'; c.lineWidth = r * .15; c.stroke(); } ell(c, 0, 0, r, r); c.fillStyle = '#aab4c2'; c.fill(); ell(c, 0, 0, r * .86, r * .86); c.fillStyle = '#dfe6ee'; c.fill(); c.save(); c.clip(); c.strokeStyle = '#fff'; const z = ((t * .8) % 1.6 - .8) * r * 1.6; for (const [o, w] of [[0, .28], [.5, .12]]) { c.lineWidth = r * w; c.beginPath(); c.moveTo(z - r + o * r, r); c.lineTo(z + r * .5 + o * r, -r); c.stroke(); } c.restore(); c.strokeStyle = '#aab4c2'; c.lineWidth = r * .06; ell(c, 0, 0, r * .55, r * .55); c.stroke(); c.restore();
}
export function nal(c, r) { // نعال نجدي، راسه فوق
  c.save(); c.scale(r / 22, r / 22); const sole = (g, col) => { c.beginPath(); c.moveTo(-9 - g, 13); c.bezierCurveTo(-11 - g, 26 + g, 10 + g, 26 + g, 9 + g, 13); c.bezierCurveTo(8 + g, 2, 13 + g, -4, 12 + g, -13); c.bezierCurveTo(10 + g, -25 - g, -10 - g, -25 - g, -12 - g, -13); c.bezierCurveTo(-13 - g, -4, -8 - g, 2, -9 - g, 13); c.closePath(); c.fillStyle = col; c.fill(); };
  c.save(); c.translate(1.5, 2.5); sole(1, '#3a1d0c'); c.restore(); sole(1, '#5b3218'); sole(-1.4, '#c98b4d'); c.strokeStyle = 'rgba(90,45,15,.45)'; c.lineWidth = 1; sole(-3.4, '#d79c5e'); c.lineCap = 'round';
  line(c, [[-13, -3], [0, -9.5], [13, -3]], 9, '#4a2512'); line(c, [[-11.5, -3.4], [0, -9.8], [11.5, -3.4]], 3, '#e3242b'); c.setLineDash([1.6, 2.6]); line(c, [[-12, -6.4], [0, -12.8], [12, -6.4]], 1, '#fff'); line(c, [[-12, -.4], [0, -6.6], [12, -.4]], 1, '#fff'); c.setLineDash([]); c.strokeStyle = '#4a2512'; c.lineWidth = 3.4; ell(c, -4, -16.4, 3.6, 4.2); c.stroke(); c.restore();
}
export function chili(c, t = 0) { // صحن شطة وفلفل
  c.save(); ell(c, 0, 9, 21, 11); c.fillStyle = '#b9c4d3'; c.fill(); ell(c, 0, 5, 21, 11); c.fillStyle = '#fff'; c.fill(); ell(c, 0, 5, 16.5, 8); c.fillStyle = '#d3161c'; c.fill(); ell(c, -5, 3, 5, 1.8, -.2); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.fillStyle = '#ffb340'; for (const [x, y] of [[4, 7], [9, 4], [-9, 7], [0, 9]]) { ell(c, x, y, 1.1, .8); c.fill(); }
  c.translate(6, -9 + Math.sin(t * 5) * 1); c.rotate(-.5); c.beginPath(); c.moveTo(-6, -8); c.quadraticCurveTo(7, -9, 8, 3); c.quadraticCurveTo(9, 13, 1, 17); c.quadraticCurveTo(4, 7, -2, 4); c.quadraticCurveTo(-9, 0, -6, -8); c.closePath(); c.fillStyle = '#ef2b2d'; c.fill(); ell(c, -.4, -3, 1.6, 4, -.5); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); line(c, [[-4, -8], [-7, -14]], 3, '#2f9e44'); c.restore();
}
export function oil(c) { // بقعة زيت على الأرض
  c.save(); c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-18, -8, -7, -6, -3, -8); c.bezierCurveTo(3, -11, 9, -7, 14, -5); c.bezierCurveTo(21, -2, 17, 5, 10, 5); c.bezierCurveTo(5, 5, 4, 9, -4, 8); c.bezierCurveTo(-9, 7, -16, 7, -17, 0); c.closePath(); c.fillStyle = '#d9a50f'; c.fill(); c.save(); c.scale(.86, .82); c.translate(0, -.8); c.fillStyle = '#ffcf2e'; c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,.85)'; ell(c, -6, -2.6, 4.4, 1.5, -.2); c.fill(); ell(c, 7, -1.4, 2, .9); c.fill(); for (const [x, y, q] of [[-21, 5, 2.2], [20, -7, 1.8]]) { ell(c, x, y, q, q * .7); c.fillStyle = '#ffcf2e'; c.fill(); } c.restore();
}
export function scent(c, x0, x1, y, h, t, a = 1) { // خيوط ريحة الأكل من x0 لين x1
  c.save(); c.lineCap = 'round'; for (const [d, col, w] of [[-.55, '#ffb23e', .3], [.5, '#ff8a3a', .26], [0, '#ffe08a', .34]]) { c.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14, X = x0 + (x1 - x0) * q, Y = y + (d + Math.sin(q * 9 + t * 9 + d * 3) * .42) * h * (.35 + q * .65); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.lineWidth = h * w; c.strokeStyle = col; c.globalAlpha = .8 * a; c.stroke(); } c.restore();
}
export function flame(c, l, t) { // نار الدعسة، طالعة يمين
  c.save(); for (const [k, col] of [[1, '#ff5230'], [.68, '#ffa61f'], [.38, '#fff0a8']]) { const L = l * k * (1 + Math.sin(t * 40 + k * 5) * .09), h = 9 * k + 2; c.beginPath(); c.moveTo(0, -h); c.quadraticCurveTo(L * .5, -h * 1.25, L, Math.sin(t * 31) * 2); c.quadraticCurveTo(L * .5, h * 1.25, 0, h); c.closePath(); c.fillStyle = col; c.fill(); } c.restore();
}
// فانوس فيه أداة: نرسمه مرة وحدة ونعيد استخدام الصورة، لأنه يتكرر كثير بالشاشة
let box = null, done = false;
export function crate(c, s, t = 0) {
  if (!done) { box = document.createElement('canvas'); box.width = box.height = 192; const x = box.getContext('2d'); x.scale(4, 4); x.translate(24, 25); x.direction = 'rtl'; const g = x.createRadialGradient(0, 0, 4, 0, 0, 23); g.addColorStop(0, 'rgba(255,226,120,.75)'); g.addColorStop(1, 'rgba(255,226,120,0)'); x.fillStyle = g; x.fillRect(-24, -25, 48, 48); lantern(x, '#e3242b', '؟'); done = document.fonts.check('700 17px Marhey', '؟'); }
  c.save(); c.scale(s * .92, s * .92); c.rotate(Math.sin(t * 3) * .09); c.drawImage(box, -24, -25, 48, 48); c.restore();
}
const bolt = (c, x, y, r) => { c.fillStyle = '#ffd400'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - .2, q = i % 2 ? r * .5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.fillStyle = '#fff'; ell(c, x, y, r * .38, r * .38); c.fill(); };

// كل رسمة داخل مربع 48×48 ومركزها (0,0)
export const TOOL = {
  1: { n: 'ريحة', h: 'تشم الفطور وتطير لك ثانيتين', d(c) { scent(c, -25, 6, 5, 13, .6); c.beginPath(); c.moveTo(12, -20); c.bezierCurveTo(9, -8, -5, -1, -3, 9); c.bezierCurveTo(-2, 18, 10, 18, 14, 14); c.bezierCurveTo(18, 18, 24, 15, 23, 6); c.lineTo(22, -20); c.closePath(); c.fillStyle = skin(1); c.fill(); c.fillStyle = 'rgba(90,40,20,.75)'; ell(c, 3, 13, 3.6, 2, .2); c.fill(); c.strokeStyle = 'rgba(90,40,20,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(16, 9, 5.6, 2.2, 4.4); c.stroke(); } },
  2: { n: 'صينية', h: 'ارفعها وقت اللمعة وتعمي الرادار', d(c) { c.save(); c.translate(-3, 3); tray(c, 17, .55); c.restore(); bolt(c, 14, -14, 8); } },
  3: { n: 'اتصال', h: 'البيت يتصل على اللي قدامك ويرجّعه', d(c) { c.save(); c.rotate(-.12); phone(c, 18, 0); c.restore(); } },
  4: { n: 'فلاشين', h: 'صورتين ورا بعض', d(c) { c.fillStyle = '#2b2f3a'; rr(c, -19, -5, 33, 23, 6); c.fill(); c.fillStyle = '#e9ebf1'; ell(c, -3, 7, 9, 9); c.fill(); c.fillStyle = '#e3242b'; ell(c, -3, 7, 5.4, 5.4); c.fill(); bolt(c, -9, -13, 9.5); bolt(c, 13, -12, 9.5); } },
  5: { n: 'جمل', h: 'يوقف قدام اللي بالمقدمة', d(c) { c.save(); c.translate(-5, 23); c.scale(.6, .6); camel(c, 1, 0); c.restore(); } },
  6: { n: 'لقيمات', h: 'الشيرة تلزق يدك 3 ثواني', d(c) { c.save(); c.translate(0, 1); luq(c, 21); c.restore(); } },
  7: { n: 'سمن', h: 'يزلّق يد اللي جنبك', d(c) { c.save(); c.rotate(-.08); rr(c, -15, -14, 30, 34, 4); c.fillStyle = '#d99a12'; c.fill(); rr(c, -15, -14, 26, 34, 4); c.fillStyle = '#ffc933'; c.fill(); ell(c, 0, -14, 15, 5.4); c.fillStyle = '#b9c4d3'; c.fill(); ell(c, 0, -14.6, 11.6, 3.8); c.fillStyle = '#ffe27a'; c.fill(); c.fillStyle = '#c4123f'; rr(c, -15, -4, 30, 15, 0); c.fill(); c.fillStyle = '#fff'; c.font = '800 12px Zain'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('سمن', 0, 4); c.beginPath(); c.moveTo(9, -13); c.quadraticCurveTo(15, -12, 14, -2); c.quadraticCurveTo(11, 3, 9, -3); c.closePath(); c.fillStyle = '#ffe27a'; c.fill(); c.restore(); } },
  8: { n: 'تمرة', h: 'تاكلها وترجع قوتك', d(c) { dates(c, -4, -7, 16); dates(c, 5, 7, 18); } },
  9: { n: 'لفتين', h: 'يمين ويسار ورا بعض', d(c) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [s, y, col] of [[1, -9, '#ff5230'], [-1, 9, '#2b7bff']]) { c.save(); c.translate(0, y); c.scale(s, 1); line(c, [[-17, 4], [-14, -2], [-6, -3], [9, -3]], 6.4, col); poly(c, [[7, -11], [19, -3], [7, 5]]); c.fillStyle = col; c.fill(); c.restore(); } } },
  10: { n: 'نعال', h: 'الجار يرميها على أقوى واحد', d(c) { c.save(); c.rotate(.5); nal(c, 21); c.restore(); } },
  11: { n: 'شطة', h: 'السمبوسة تجيك ركض', d(c) { chili(c); } },
  12: { n: 'زيت', h: 'تكبّه، واللي يدوسه يطيح', d(c) { c.save(); c.translate(1, 13); oil(c); c.restore(); c.save(); c.translate(-2, -7); c.rotate(.35); rr(c, -7, -8, 14, 22, 4); c.fillStyle = '#ffcf2e'; c.fill(); c.fillStyle = '#d9a50f'; rr(c, 2, -8, 5, 22, 3); c.fill(); rr(c, -3.6, -15, 7.2, 8, 2); c.fillStyle = '#ffe27a'; c.fill(); rr(c, -4.4, -17.6, 8.8, 4.6, 2); c.fillStyle = '#2f9e44'; c.fill(); c.fillStyle = '#fff'; c.fillRect(-7, 0, 14, 7); c.restore(); } },
  13: { n: 'تنكّر', h: 'يشوفونك سمبوسة', d(c) { c.save(); c.translate(0, 23); c.scale(1.12, 1.12); samb(c, .1, 'walk', 0, 1); c.restore(); } },
  14: { n: 'قهوة', h: 'تركض أسرع', d(c) { c.save(); c.translate(-3, 0); dallah(c, .96); c.restore(); cup(c, 16, 14, 1.05); } }
};
export function tool(c, k, x, y, s = 1) { if (!TOOL[k]) return; c.save(); c.translate(x, y); c.scale(s, s); TOOL[k].d(c); c.restore(); }
// فقاعة بيضا فيها الأداة، تطلع فوق صاحبها
export function bubble(c, k, x, y, s, a) { const q = a < .12 ? a / .12 : a > 1.1 ? Math.max(0, 1 - (a - 1.1) / .2) : 1; if (q <= 0) return; c.save(); c.translate(x, y - Math.min(a, .4) * 14 * s); c.scale(s * q, s * q); ell(c, 0, 0, 27, 27); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffd400'; c.stroke(); tool(c, k, 0, 0, .8); c.restore(); }
