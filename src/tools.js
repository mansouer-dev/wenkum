// الأدوات المميزة: اسمها، وش تسوي، ورسمتها
import { TAU, ell, rr, poly, line, head } from './art.js';
const INK = '#1d1420';

export function melon(c, r) { // بطيخة كاملة
  c.save(); ell(c, 0, 0, r * 1.14, r); c.fillStyle = '#37a34a'; c.fill(); c.clip(); c.strokeStyle = '#14532d'; c.lineWidth = r * .17; c.lineJoin = 'round';
  for (const x of [-.85, -.42, 0, .42, .85]) { c.beginPath(); for (let i = -4; i <= 4; i++) c.lineTo((x * (1 - Math.abs(i) * .05) + (i % 2 ? .07 : -.07)) * r, i / 4 * r); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, -r * .4, -r * .48, r * .3, r * .14, -.5); c.fill(); c.restore(); line(c, [[0, -r * .95], [r * .16, -r * 1.25]], r * .16, '#7a5a2e');
}
export function camel(c, t, go) { // وجهه يمين، الأقدام عند y=0، الطول 74
  const w = '#d09a58', d = '#ab7638', k = go ? Math.sin(t * 9) : 0; c.save(); c.lineJoin = 'round';
  for (const [x, p, q] of [[-15, 1, d], [12, -1, d], [-10, -1, w], [17, 1, w]]) { line(c, [[x, -28], [x + p * k * 6 + 1, -14], [x + p * k * 9, -2]], 6, q); ell(c, x + p * k * 9 + 1.5, -1.5, 5, 2.4); c.fillStyle = '#7a5226'; c.fill(); }
  line(c, [[-24, -36], [-30, -26 + Math.sin(t * 5) * 2]], 3, d); ell(c, -31, -23 + Math.sin(t * 5) * 2, 2.6, 4); c.fillStyle = '#6b4a24'; c.fill();
  c.beginPath(); c.moveTo(-26, -34); c.quadraticCurveTo(-24, -45, -13, -45); c.quadraticCurveTo(-5, -68, 4, -46); c.quadraticCurveTo(16, -46, 23, -38); c.quadraticCurveTo(22, -24, 8, -24); c.lineTo(-14, -24); c.quadraticCurveTo(-26, -24, -26, -34); c.closePath(); c.fillStyle = w; c.fill();
  c.beginPath(); c.moveTo(-16, -46); c.quadraticCurveTo(-5, -70, 7, -46); c.lineTo(9, -32); c.quadraticCurveTo(-4, -28, -18, -32); c.closePath(); c.fillStyle = '#d8242f'; c.fill(); c.fillStyle = '#ffd400'; for (let i = 0; i < 5; i++) { poly(c, [[-17 + i * 5.2, -32], [-12 + i * 5.2, -32], [-14.5 + i * 5.2, -26]]); c.fill(); } c.fillStyle = '#fff'; c.fillRect(-13, -42, 18, 3);
  c.beginPath(); c.moveTo(14, -42); c.quadraticCurveTo(29, -30, 30, -60); c.lineTo(38, -58); c.quadraticCurveTo(39, -30, 20, -26); c.closePath(); c.fillStyle = w; c.fill();
  const y = go ? k * 1.5 : Math.sin(t * 2) * .8; ell(c, 39, -64 + y, 11, 7.4, .12); c.fill(); ell(c, 48, -61 + y, 6.4, 5.4); c.fill(); poly(c, [[31, -68 + y], [28, -76 + y], [35, -71 + y]]); c.fill();
  c.fillStyle = '#fff'; ell(c, 39, -66 + y, 3.6, 3.6); c.fill(); c.fillStyle = INK; ell(c, 40.4, -65.4 + y, 1.8, 1.8); c.fill(); c.fillStyle = d; c.fillRect(35, -70.4 + y, 8.4, 3.4); c.strokeStyle = '#6b4a24'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(44, -58.4 + y); c.quadraticCurveTo(49, -56 + y, 53, -59 + y); c.stroke(); ell(c, 51, -63 + y, 1, 1.3); c.fillStyle = '#6b4a24'; c.fill();
  c.restore();
}
export function shark(c, t, open = .5) { // راس قرش طالع من الموية، وجهه يسار، سطح الموية y=0
  const o = open * 13; c.save(); c.lineJoin = 'round'; c.fillStyle = '#56788f'; poly(c, [[14, -24], [32, -50], [34, -20]]); c.fill();
  c.beginPath(); c.moveTo(-34, -14 - o); c.quadraticCurveTo(-14, -40 - o * .4, 18, -30); c.quadraticCurveTo(44, -22, 52, 6); c.lineTo(-10, 6); c.lineTo(-4, -8); c.closePath(); c.fillStyle = '#6b90a8'; c.fill();
  c.beginPath(); c.moveTo(-4, -8); c.lineTo(-29, 2 + o * .4); c.quadraticCurveTo(-24, 12, 8, 12); c.lineTo(24, 4); c.closePath(); c.fillStyle = '#eef4f7'; c.fill();
  c.beginPath(); c.moveTo(-31, -12 - o); c.lineTo(0, -8); c.lineTo(-26, 2 + o * .4); c.quadraticCurveTo(-12, -4, -31, -12 - o); c.closePath(); c.fillStyle = '#a81530'; c.fill();
  c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const q = i / 5, x = -30 + q * 26, y = -12 - o + q * (o + 5); poly(c, [[x, y], [x + 5.4, y + 1.6], [x + 1.8, y + 6]]); c.fill(); const x2 = -26 + q * 22, y2 = 2 + o * .4 - q * (o * .4 + 8); poly(c, [[x2, y2], [x2 + 4.6, y2 - 1], [x2 + 1.6, y2 - 5.5]]); c.fill(); }
  ell(c, -6, -21 - o * .3, 4.4, 4.4); c.fill(); c.fillStyle = INK; ell(c, -7, -20.4 - o * .3, 2.2, 2.2); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-13, -26 - o * .3); c.lineTo(0, -24.5 - o * .3); c.stroke(); c.strokeStyle = '#4b6b80'; c.lineWidth = 2; for (const x of [16, 22, 28]) { c.beginPath(); c.moveTo(x, -18); c.quadraticCurveTo(x + 3, -11, x, -4); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 7; i++) { const z = Math.sin(t * 15 + i * 2); ell(c, -22 + i * 12 + z * 2, 9 + z * 2, 10 + z * 2, 5); c.fill(); } c.restore();
}
// كرتون فيه أداة: نرسمه مرة وحدة ونعيد استخدام الصورة، لأنه يتكرر كثير بالشاشة
let box = null, done = false;
function crateArt(c) {
  c.lineJoin = 'round'; c.fillStyle = '#9a6a30'; rr(c, -14, -13, 28, 28, 5); c.fill(); c.fillStyle = '#d79a50'; rr(c, -14, -15, 28, 26, 5); c.fill(); c.fillStyle = '#f0c47f'; c.fillRect(-14, -9.5, 28, 4.4);
  c.font = '700 21px Marhey'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = '#6b4215'; c.strokeText('؟', 0, 1); c.fillStyle = '#fff'; c.fillText('؟', 0, 1);
}
export function crate(c, s, t = 0) {
  if (!done) { box = document.createElement('canvas'); box.width = box.height = 144; const x = box.getContext('2d'); x.scale(4, 4); x.translate(18, 18); x.direction = 'rtl'; crateArt(x); done = document.fonts.check('700 21px Marhey', '؟'); }
  c.save(); c.scale(s, s); c.rotate(Math.sin(t * 3) * .06); c.drawImage(box, -18, -18, 36, 36); c.restore();
}
export function peel(c) { // قشرة موز على الأرض
  c.save(); c.lineJoin = 'round'; for (const [a, l] of [[2.7, 15], [.45, 15], [1.57, 9]]) { const x = Math.cos(a) * l, y = Math.sin(a) * l * .62; c.beginPath(); c.moveTo(-3.4, -5); c.quadraticCurveTo(x * .5 - 3, y * .4 - 4, x, y); c.quadraticCurveTo(x * .5 + 3, y * .5 + 3, 3.4, -4); c.closePath(); c.fillStyle = '#ffd21f'; c.fill(); c.strokeStyle = '#d99400'; c.lineWidth = 1.3; c.stroke(); } c.fillStyle = '#ffe873'; ell(c, 0, -5, 4, 4.6); c.fill(); c.fillStyle = '#5b431a'; ell(c, 0, -9.5, 1.9, 2); c.fill(); c.restore();
}
export function clover(c, t = 0) { // ربطة برسيم
  c.save(); c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .27 + Math.sin(t * 3 + i) * .03, l = 25 - Math.abs(i - 3) * 1.6, x = Math.cos(a) * l, y = 10 + Math.sin(a) * l; line(c, [[(i - 3) * .9, 16], [x, y]], 2.6, i % 2 ? '#2b8a3e' : '#1f7a35'); c.fillStyle = i % 2 ? '#4fc262' : '#37a34a'; for (const [p, q] of [[-4, 0], [4, 0], [0, -5]]) { ell(c, x + p, y + q, 4.4, 4.4); c.fill(); } } c.fillStyle = '#e3242b'; rr(c, -6.5, 7, 13, 5, 2); c.fill(); c.restore();
}
export function splat(c, r, n = 3) { // بقعة بطيخ: لب أحمر وبذور وقطعة قشر
  const N = 16, R = i => { const z = Math.sin((i % N) * 12.9898 + n * 78.233) * 43758.5453; return z - Math.floor(z); }, P = Array.from({ length: N }, (_, i) => { const a = i / N * TAU, q = r * (i % 2 ? .66 + R(i) * .16 : .92 + R(i) * .5); return [Math.cos(a) * q, Math.sin(a) * q * .86]; }), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  c.save(); c.beginPath(); c.moveTo(...mid(P[N - 1], P[0])); P.forEach((p, i) => c.quadraticCurveTo(...p, ...mid(p, P[(i + 1) % N]))); c.closePath(); c.fillStyle = '#ff3f4f'; c.fill(); for (let i = 0; i < 5; i++) { const a = R(i + 3) * TAU, l = r * (1.28 + R(i + 9) * .35), q = r * (.05 + R(i + 5) * .07); ell(c, Math.cos(a) * l, Math.sin(a) * l * .86, q, q); c.fill(); }
  c.save(); c.rotate(n); c.beginPath(); c.arc(r * .16, r * .1, r * .5, .2, 1.5); c.lineWidth = r * .17; c.strokeStyle = '#eaffd9'; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.arc(r * .16, r * .1, r * .6, .2, 1.5); c.lineWidth = r * .12; c.strokeStyle = '#1f8a3b'; c.stroke(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.3)'; ell(c, -r * .28, -r * .34, r * .24, r * .1, -.4); c.fill(); c.fillStyle = INK; for (let i = 0; i < 7; i++) { const a = i * 2.4 + n, l = r * (.14 + (i % 3) * .2); ell(c, Math.cos(a) * l, Math.sin(a) * l * .8, r * .045, r * .085, a); c.fill(); } c.restore();
}
export function glass(c, r, t = 0) { // مراية يد
  c.save(); line(c, [[0, r * .8], [0, r * 1.9]], r * .42, '#c9508f'); ell(c, 0, 0, r * 1.16, r * 1.24); c.fillStyle = '#ff7dbb'; c.fill(); ell(c, 0, 0, r * .9, r * .98); c.fillStyle = '#bfe9f7'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = r * .22; const z = ((t * .8) % 1.6 - .8) * r * 1.6; c.beginPath(); c.moveTo(z - r, r); c.lineTo(z + r * .4, -r); c.stroke(); c.lineWidth = r * .1; c.beginPath(); c.moveTo(z - r * .55, r); c.lineTo(z + r * .85, -r); c.stroke(); c.restore(); c.restore();
}
export function flame(c, l, t) { // نار الدعسة، طالعة يمين
  c.save(); for (const [k, col] of [[1, '#ff5230'], [.68, '#ffa61f'], [.38, '#fff0a8']]) { const L = l * k * (1 + Math.sin(t * 40 + k * 5) * .09), h = 9 * k + 2; c.beginPath(); c.moveTo(0, -h); c.quadraticCurveTo(L * .5, -h * 1.25, L, Math.sin(t * 31) * 2); c.quadraticCurveTo(L * .5, h * 1.25, 0, h); c.closePath(); c.fillStyle = col; c.fill(); } c.restore();
}
const wool = c => { c.fillStyle = '#fffdf8'; for (const [x, y, r] of [[-12, -10, 9], [0, -15, 10], [12, -10, 9], [-15, 2, 8], [15, 2, 8]]) { ell(c, x, y, r, r); c.fill(); } };
export function lambface(c) { wool(c); c.fillStyle = '#4a3734'; ell(c, -17, 3, 8, 3.6, .5); c.fill(); ell(c, 17, 3, 8, 3.6, -.5); c.fill(); ell(c, 0, 5, 11, 14.5); c.fill(); c.fillStyle = '#fffdf8'; ell(c, 0, -7, 9, 6); c.fill(); for (const x of [-5, 5]) { c.fillStyle = '#fff'; ell(c, x, 2, 4, 4.4); c.fill(); c.fillStyle = INK; ell(c, x + .6, 2.6, 2, 2.2); c.fill(); } c.strokeStyle = '#fffdf8'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3.4, 13); c.quadraticCurveTo(0, 16, 3.4, 13); c.stroke(); }
const bolt = (c, x, y, r) => { c.fillStyle = '#ffd400'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - .2, q = i % 2 ? r * .5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.fillStyle = '#fff'; ell(c, x, y, r * .38, r * .38); c.fill(); };

// كل رسمة داخل مربع 48×48 ومركزها (0,0)
export const TOOL = {
  1: { n: 'دعسة', h: 'تطير فيك السيارة ثانيتين', d(c) { c.fillStyle = '#6d7284'; rr(c, -25, -10, 12, 24, 4); c.fill(); c.fillStyle = '#b9bcc9'; rr(c, -25, -10, 12, 8, 4); c.fill(); c.save(); c.translate(-14, 2); c.scale(1.1, 1.2); flame(c, 34, .3); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; for (const [y, a, b] of [[-15, -4, 12], [18, -2, 16]]) { c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); } } },
  2: { n: 'مراية', h: 'اضغطها وقت اللمعة وتعمي الرادار', d(c) { c.save(); c.rotate(.32); c.translate(0, -6); glass(c, 13.5, .55); c.restore(); bolt(c, 14, -14, 8); } },
  3: { n: 'بطيخة', h: 'ترميها على اللي قدامك', d(c) { c.save(); c.rotate(-.24); c.translate(0, -8); for (const [r, f] of [[22, '#1f8a3b'], [18.5, '#eaffd9'], [16, '#ff3f4f']]) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.closePath(); c.fillStyle = f; c.fill(); } c.fillStyle = INK; for (const [x, y] of [[-9, 4], [-3, 9], [4, 4], [9, 6], [-2, 3]]) { ell(c, x, y, 1.4, 2.3); c.fill(); } c.restore(); } },
  4: { n: 'فلاشين', h: 'صورتين ورا بعض', d(c) { c.fillStyle = '#2b2f3a'; rr(c, -19, -5, 33, 23, 6); c.fill(); c.fillStyle = '#e9ebf1'; ell(c, -3, 7, 9, 9); c.fill(); c.fillStyle = '#e3242b'; ell(c, -3, 7, 5.4, 5.4); c.fill(); bolt(c, -9, -13, 9.5); bolt(c, 13, -12, 9.5); } },
  5: { n: 'جمل', h: 'يوقف قدام اللي بالمقدمة', d(c) { c.save(); c.translate(-5, 23); c.scale(.6, .6); camel(c, 1, 0); c.restore(); } },
  6: { n: 'علك', h: 'يدك تلزق 3 ثواني', d(c) { c.fillStyle = '#ff8cc6'; ell(c, 2, -3, 18, 17); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; ell(c, -5, -10, 5, 3, -.6); c.fill(); c.fillStyle = '#e0559b'; ell(c, -3, 15, 7, 4.4); c.fill(); c.save(); c.translate(-11, 17); c.rotate(-.35); c.fillStyle = '#12a85a'; rr(c, -11, -5, 20, 9, 2.4); c.fill(); c.fillStyle = '#fff'; c.fillRect(-3, -5, 4, 9); c.restore(); } },
  7: { n: 'صابون', h: 'يزلّق يد اللي جنبك', d(c) { c.save(); c.rotate(-.18); c.fillStyle = '#5f8f3a'; rr(c, -18, -2, 36, 19, 6); c.fill(); c.fillStyle = '#86bb57'; rr(c, -18, -5, 36, 17, 6); c.fill(); c.strokeStyle = '#5f8f3a'; c.lineWidth = 2; rr(c, -11, -.5, 22, 8, 3); c.stroke(); c.restore(); c.strokeStyle = '#7fd8ff'; c.lineWidth = 2; for (const [x, y, r] of [[-12, -13, 6], [1, -17, 5], [12, -12, 7], [17, 1, 3.4]]) { ell(c, x, y, r, r); c.fillStyle = 'rgba(214,244,255,.85)'; c.fill(); c.stroke(); } } },
  8: { n: 'موزة', h: 'تاكلها وترجع قوتك', d(c) { c.save(); c.rotate(-.15); c.beginPath(); c.moveTo(-19, -12); c.quadraticCurveTo(-15, 19, 17, 10); c.quadraticCurveTo(21, 8, 19, 4); c.quadraticCurveTo(-3, 8, -12, -15); c.quadraticCurveTo(-17, -18, -19, -12); c.closePath(); c.fillStyle = '#ffd21f'; c.fill(); c.strokeStyle = '#d99400'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(-14, -9); c.quadraticCurveTo(-8, 11, 14, 8); c.stroke(); c.fillStyle = '#5b431a'; ell(c, -15.500, -15, 3.4, 4); c.fill(); ell(c, 19, 7, 2.6, 3.2); c.fill(); c.restore(); } },
  9: { n: 'لفتين', h: 'يمين ويسار ورا بعض', d(c) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [s, y, col] of [[1, -9, '#ff5230'], [-1, 9, '#2b7bff']]) { c.save(); c.translate(0, y); c.scale(s, 1); line(c, [[-17, 4], [-14, -2], [-6, -3], [9, -3]], 6.4, col); poly(c, [[7, -11], [19, -3], [7, 5]]); c.fillStyle = col; c.fill(); c.restore(); } } },
  10: { n: 'قرش', h: 'يعض أقوى واحد على الموزة', d(c) { c.save(); c.translate(-6, 12); c.scale(.58, .58); shark(c, 1, .7); c.restore(); } },
  11: { n: 'برسيم', h: 'الخروف يجيك ركض', d(c) { c.save(); c.translate(0, 3); clover(c); c.restore(); } },
  12: { n: 'قشرة', h: 'ترميها، واللي يدوسها يطيح', d(c) { c.save(); c.translate(0, 0); c.scale(1.45, 1.45); peel(c); c.restore(); } },
  13: { n: 'تنكّر', h: 'يشوفونك خروف', d(c) { c.save(); c.scale(.98, .98); c.translate(0, 3); lambface(c); c.restore(); } },
  14: { n: 'جزمة', h: 'تركض أسرع', d(c) { c.save(); c.rotate(-.12); c.beginPath(); c.moveTo(-17, -12); c.lineTo(-5, -12); c.quadraticCurveTo(-2, -3, 8, -1); c.quadraticCurveTo(20, 1, 20, 9); c.lineTo(-18, 9); c.closePath(); c.fillStyle = '#ff5230'; c.fill(); c.fillStyle = '#fff'; rr(c, -19, 8, 40, 6, 3); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineCap = 'round'; for (const x of [-3, 2, 7]) { c.beginPath(); c.moveTo(x, -5 + x * .35); c.lineTo(x + 4, -9 + x * .35); c.stroke(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 2.8; c.lineCap = 'round'; for (const [y, a] of [[-15, -23], [-6, -26], [3, -24]]) { c.beginPath(); c.moveTo(a, y + 4); c.lineTo(a + 5, y + 4); c.stroke(); } } }
};
export function tool(c, k, x, y, s = 1) { if (!TOOL[k]) return; c.save(); c.translate(x, y); c.scale(s, s); TOOL[k].d(c); c.restore(); }
// فقاعة بيضا فيها الأداة، تطلع فوق صاحبها
export function bubble(c, k, x, y, s, a) { const q = a < .12 ? a / .12 : a > 1.1 ? Math.max(0, 1 - (a - 1.1) / .2) : 1; if (q <= 0) return; c.save(); c.translate(x, y - Math.min(a, .4) * 14 * s); c.scale(s * q, s * q); ell(c, 0, 0, 27, 27); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffd400'; c.stroke(); tool(c, k, 0, 0, .8); c.restore(); }
