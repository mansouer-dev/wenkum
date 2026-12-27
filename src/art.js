// رسم الشخصيات والأدوات المشتركة. كله رسم بالكود، بلا صور.
export const TEAM = ['#ff4b3e', '#2b7bff', '#12a85a', '#ff9417', '#8f5bff', '#ff5ca8', '#0db4bb', '#a9bf12'];
export const DEEP = ['#c42a22', '#1650bd', '#0a7a3f', '#c96800', '#6433cf', '#cc2f7c', '#07838a', '#7a8c06'];
const SKIN = ['#e9b98c', '#d89f70', '#c58a58', '#f0c8a2', '#b97b4a', '#e2ad7e', '#cf9766', '#a86d40'];
const INK = '#1d1420';
export const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
export function ell(c, x, y, a, b, r = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU); }
export function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function poly(c, p) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); }
export function line(c, p, w, col) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
export const skin = l => SKIN[l % 8];

function checks(c, red) { // نقشة الشماغ
  c.save(); c.clip(); c.strokeStyle = red; c.lineWidth = 1.5;
  for (let i = -60; i <= 60; i += 5) { c.beginPath(); c.moveTo(i - 40, -60); c.lineTo(i + 40, 60); c.moveTo(i + 40, -60); c.lineTo(i - 40, 60); c.stroke(); }
  c.restore();
}
function cloth(c, path, col, red) { path(); c.fillStyle = col; c.fill(); if (red) { path(); checks(c, red); } }
function eyes(c, mood, look, t) {
  const L = -9.5, R = 9.5, y = -3; c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 2.6;
  const brow = (dl, dr) => { c.lineWidth = 3.1; c.beginPath(); c.moveTo(L - 6, y - 10 + dl); c.lineTo(L + 5, y - 10 - dl); c.moveTo(R + 6, y - 10 + dr); c.lineTo(R - 5, y - 10 - dr); c.stroke(); };
  const ball = (x, a, b, px = 0, py = 0, pr = 3) => { c.fillStyle = '#fff'; ell(c, x, y, a, b); c.fill(); c.fillStyle = INK; ell(c, x + px, y + py, pr, pr); c.fill(); };
  if (look === 6 && mood !== 'scream' && mood !== 'wet') { // نظارات شمسية
    c.fillStyle = INK; rr(c, L - 8, y - 6, 15, 12, 5); c.fill(); rr(c, R - 7, y - 6, 15, 12, 5); c.fill(); c.fillRect(L + 5, y - 4, 6, 2.5); c.fillStyle = 'rgba(255,255,255,.5)'; poly(c, [[L - 5, y - 4], [L - 1, y - 4], [L - 4, y + 3], [L - 7, y + 3]]); c.fill(); poly(c, [[R - 4, y - 4], [R, y - 4], [R - 3, y + 3], [R - 6, y + 3]]); c.fill(); if (mood === 'grip') { c.strokeStyle = INK; brow(-2, -2); } return;
  }
  switch (mood) {
    case 'grip': c.lineWidth = 3; c.beginPath(); c.moveTo(L - 5, y - 4); c.lineTo(L + 4, y); c.lineTo(L - 5, y + 4); c.moveTo(R + 5, y - 4); c.lineTo(R - 4, y); c.lineTo(R + 5, y + 4); c.stroke(); brow(-3, -3); break;
    case 'yay': c.lineWidth = 3; c.beginPath(); c.arc(L, y + 2, 5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(R, y + 2, 5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); break;
    case 'scream': ball(L, 6.4, 7.6, 0, 0, 2.2); ball(R, 6.4, 7.6, 0, 0, 2.2); c.strokeStyle = INK; brow(3, 3); break;
    case 'smug': ball(L, 5.4, 5.6, 1.6, 1.5, 2.8); ball(R, 5.4, 5.6, 1.6, 1.5, 2.8); c.fillStyle = skin(look); c.fillRect(L - 6.5, y - 7, 13, 6); c.fillRect(R - 6.5, y - 7, 13, 6); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(L - 6, y - 1); c.lineTo(L + 6, y - 1); c.moveTo(R - 6, y - 1); c.lineTo(R + 6, y - 1); c.stroke(); brow(-2, 2); break;
    case 'wink': ball(L, 5.4, 6, 1, 0, 3); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(R - 5, y + 1); c.quadraticCurveTo(R, y - 3, R + 5, y + 1); c.stroke(); brow(1, -2); break;
    case 'wet': c.lineWidth = 2.8; for (const x of [L, R]) { c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y + 4); c.moveTo(x + 4, y - 4); c.lineTo(x - 4, y + 4); c.stroke(); } break;
    case 'nap': c.lineWidth = 3; for (const x of [L, R]) { c.beginPath(); c.arc(x, y - 3, 5.4, Math.PI * .1, Math.PI * .9); c.stroke(); } break;
    case 'sad': ball(L, 5, 5.6, 0, 1.5, 2.8); ball(R, 5, 5.6, 0, 1.5, 2.8); c.strokeStyle = INK; brow(3, 3); break;
    default: { const bl = Math.sin(t * 1.3 + look * 2.1) > .985; if (bl) { c.lineWidth = 2.6; c.beginPath(); c.moveTo(L - 4, y); c.lineTo(L + 4, y); c.moveTo(R - 4, y); c.lineTo(R + 4, y); c.stroke(); } else { ball(L, 5.2, 6, Math.sin(t * .7 + look) * 1.4, .4, 3); ball(R, 5.2, 6, Math.sin(t * .7 + look) * 1.4, .4, 3); } c.strokeStyle = INK; brow(0, 0); }
  }
}
function mouth(c, mood, t) {
  c.strokeStyle = INK; c.fillStyle = INK; c.lineCap = 'round'; c.lineWidth = 2.8; const y = 12.5;
  switch (mood) {
    case 'grip': rr(c, -9, y - 4, 18, 9, 3); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.2; c.stroke(); c.lineWidth = 1.5; c.beginPath(); for (const x of [-4.5, 0, 4.5]) { c.moveTo(x, y - 4); c.lineTo(x, y + 5); } c.moveTo(-9, y + .5); c.lineTo(9, y + .5); c.stroke(); break;
    case 'yay': c.beginPath(); c.moveTo(-9, y - 3); c.quadraticCurveTo(0, y + 14, 9, y - 3); c.closePath(); c.fill(); c.fillStyle = '#ff7b7b'; ell(c, 0, y + 4.4, 4, 2.4); c.fill(); break;
    case 'scream': { const o = 8 + Math.sin(t * 26) * 1.3; ell(c, 0, y + 2, 7.2, o); c.fill(); c.fillStyle = '#ff7b7b'; ell(c, 0, y + o * .62, 4.4, 2.8); c.fill(); break; }
    case 'smug': case 'wink': c.beginPath(); c.moveTo(-6, y + 1); c.quadraticCurveTo(3, y + 5, 9, y - 3); c.stroke(); break;
    case 'wet': c.beginPath(); c.moveTo(-8, y + 1); c.quadraticCurveTo(-4, y - 4, 0, y + 1); c.quadraticCurveTo(4, y + 6, 8, y + 1); c.stroke(); break;
    case 'nap': { const o = 3 + Math.sin(t * 2.4) * 1.6; ell(c, 0, y + 1, o, o * 1.1); c.fill(); c.fillStyle = 'rgba(150,215,255,.85)'; const b = 3 + (Math.sin(t * 2.4) + 1) * 2.6; ell(c, 7 + b * .5, y - 3, b, b); c.fill(); break; }
    case 'sad': c.beginPath(); c.moveTo(-6, y + 4); c.quadraticCurveTo(0, y - 2, 6, y + 4); c.stroke(); break;
    default: c.beginPath(); c.moveTo(-6, y); c.quadraticCurveTo(0, y + 5, 6, y); c.stroke();
  }
}
// الراس: المركز وسط الوجه، ونصف العرض 22 وحدة تقريباً
export function head(c, look, mood = 'idle', t = 0) {
  const s = skin(look), hair = '#2a1a16', sway = Math.sin(t * 5 + look) * 1.5; c.save(); c.lineJoin = 'round';
  const tails = (red, w = 34, h = 40) => cloth(c, () => { c.beginPath(); c.moveTo(-22, -20); c.quadraticCurveTo(-w, 4, -w + 4 + sway, h); c.lineTo(-13 + sway, h - 6); c.lineTo(-12, 8); c.lineTo(12, 8); c.lineTo(13 + sway, h - 6); c.lineTo(w - 4 + sway, h); c.quadraticCurveTo(w, 4, 22, -20); c.closePath(); }, '#fbf7f2', red);
  if (look === 0) tails('#d8242f'); else if (look === 4) tails('');
  if (look === 1) { c.fillStyle = hair; for (const [x, y, r] of [[-18, -14, 11], [18, -14, 11], [-20, -2, 7], [20, -2, 7], [-10, -25, 11], [10, -25, 11], [0, -28, 12]]) { ell(c, x, y, r, r); c.fill(); } }
  c.fillStyle = s; ell(c, -21, 0, 4.4, 5.6); c.fill(); ell(c, 21, 0, 4.4, 5.6); c.fill();
  c.beginPath(); c.moveTo(-20, -8); c.bezierCurveTo(-21, -28, 21, -28, 20, -8); c.bezierCurveTo(21, 12, 13, 26, 0, 26); c.bezierCurveTo(-13, 26, -21, 12, -20, -8); c.closePath(); c.fillStyle = s; c.fill();
  c.fillStyle = 'rgba(255,90,70,.22)'; ell(c, -14, 7, 4.6, 3.2); c.fill(); ell(c, 14, 7, 4.6, 3.2); c.fill();
  // اللحى والشنبات
  c.fillStyle = hair; if (look === 2 || look === 4) { c.beginPath(); c.moveTo(-20.5, -2); c.bezierCurveTo(-21, 14, -13, 29, 0, 29); c.bezierCurveTo(13, 29, 21, 14, 20.5, -2); c.lineTo(17, 4); c.bezierCurveTo(12, 7, 6, 5.5, 0, 6.5); c.bezierCurveTo(-6, 5.5, -12, 7, -17, 4); c.closePath(); c.fill(); c.fillStyle = s; ell(c, 0, 13.4, 8.4, mood === 'scream' ? 10 : 6); c.fill(); }
  if (look === 7) { c.beginPath(); c.moveTo(-7, 18); c.quadraticCurveTo(0, 15, 7, 18); c.lineTo(3, 31); c.lineTo(-3, 31); c.closePath(); c.fill(); }
  mouth(c, mood, t);
  c.fillStyle = hair; if (look === 5) { c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(6, 2, 13, 5, 18, 1); c.bezierCurveTo(16, 12, 6, 12, 0, 8.6); c.bezierCurveTo(-6, 12, -16, 12, -18, 1); c.bezierCurveTo(-13, 5, -6, 2, 0, 6); c.closePath(); c.fill(); }
  if (look === 0 || look === 3) { c.beginPath(); c.moveTo(-9, 8.2); c.quadraticCurveTo(0, 3, 9, 8.2); c.quadraticCurveTo(0, 6.2, -9, 8.2); c.closePath(); c.lineWidth = 1.6; c.strokeStyle = hair; c.fill(); c.stroke(); }
  c.fillStyle = 'rgba(60,20,10,.28)'; c.beginPath(); c.moveTo(-2, 1); c.quadraticCurveTo(4, 5, -2, 6); c.closePath(); c.fill();
  eyes(c, mood, look, t);
  // غطا الراس
  const dome = (red, col = '#fbf7f2') => cloth(c, () => { c.beginPath(); c.moveTo(-24, -9); c.bezierCurveTo(-26, -37, 26, -37, 24, -9); c.quadraticCurveTo(14, -20, 0, -20); c.quadraticCurveTo(-14, -20, -24, -9); c.closePath(); }, col, red);
  const agal = () => { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-23, -18); c.quadraticCurveTo(0, -27, 23, -18); c.stroke(); c.beginPath(); c.moveTo(-22, -23); c.quadraticCurveTo(0, -32, 22, -23); c.stroke(); };
  if (look === 0) { dome('#d8242f'); agal(); }
  if (look === 4) { dome(''); agal(); }
  if (look === 2) { c.beginPath(); c.moveTo(-20, -14); c.bezierCurveTo(-20, -34, 20, -34, 20, -14); c.quadraticCurveTo(0, -20, -20, -14); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#cfd6dd'; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(-18, -20); c.quadraticCurveTo(0, -26, 18, -20); c.stroke(); c.beginPath(); c.moveTo(-13, -25.5); c.quadraticCurveTo(0, -30, 13, -25.5); c.stroke(); c.setLineDash([]); }
  if (look === 3) { c.fillStyle = TEAM[3]; c.beginPath(); c.moveTo(-21, -12); c.bezierCurveTo(-22, -35, 22, -35, 21, -12); c.closePath(); c.fill(); c.fillStyle = DEEP[3]; c.beginPath(); c.moveTo(-23, -10); c.quadraticCurveTo(-4, -22, 23, -12); c.quadraticCurveTo(38, -8, 40, -2); c.quadraticCurveTo(10, -14, -23, -10); c.closePath(); c.fill(); ell(c, 0, -30, 2.6, 2); c.fill(); }
  if (look === 1) { c.fillStyle = hair; for (const [x, y, r] of [[-11, -18, 7], [0, -20, 7.5], [11, -18, 7]]) { ell(c, x, y, r, r); c.fill(); } }
  if (look === 5) { c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -7, -18, 6, 3, -.4); c.fill(); }
  if (look === 6) { c.fillStyle = hair; c.beginPath(); c.moveTo(-22, -4); c.bezierCurveTo(-27, -34, 24, -38, 23, -5); c.quadraticCurveTo(19, -14, 14, -17); c.quadraticCurveTo(2, -8, -13, -14); c.quadraticCurveTo(-19, -12, -22, -4); c.closePath(); c.fill(); }
  if (look === 7) { cloth(c, () => { c.beginPath(); c.moveTo(-23, -8); c.bezierCurveTo(-29, -36, 29, -36, 23, -8); c.quadraticCurveTo(0, -19, -23, -8); c.closePath(); }, '#fbf7f2', '#d8242f'); cloth(c, () => { c.beginPath(); c.moveTo(-24, -10); c.quadraticCurveTo(-6, -30, 24, -21); c.quadraticCurveTo(27, -15, 23, -9); c.quadraticCurveTo(2, -20, -24, -10); c.closePath(); }, '#fff', '#d8242f'); cloth(c, () => { c.beginPath(); c.moveTo(20, -20); c.quadraticCurveTo(33, -8, 30 + sway, 14); c.lineTo(23 + sway, 13); c.quadraticCurveTo(24, -4, 18, -11); c.closePath(); }, '#fff', '#d8242f'); }
  if (mood === 'grip') { c.fillStyle = '#7fd8ff'; const d = (t * 1.6 + look * .3) % 1; ell(c, 25 + d * 5, -14 + d * 22, 2.6 * (1 - d * .4), 4 * (1 - d * .4), -.3); c.fill(); }
  if (mood === 'wet') { c.fillStyle = '#7fd8ff'; for (let i = 0; i < 4; i++) { const d = (t * .9 + i * .25) % 1; ell(c, -16 + i * 10, -22 + d * 46, 1.8, 3.2); c.fill(); } }
  c.restore();
}
export function face(c, x, y, r, look, mood, t) { c.save(); c.translate(x, y); c.scale(r / 26, r / 26); head(c, look, mood, t); c.restore(); }

// اسم فوق الشخصية
export function tag(c, x, y, s, look, size, me) {
  c.save(); c.font = `800 ${size}px Zain`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width + size * .95, h = size * 1.42;
  rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = me ? '#fff' : 'rgba(20,12,24,.62)'; c.fill(); c.fillStyle = me ? DEEP[look] : '#fff'; c.fillText(s, x, y + size * .06);
  if (me) { poly(c, [[x - size * .36, y + h / 2 - 1], [x + size * .36, y + h / 2 - 1], [x, y + h / 2 + size * .42]]); c.fillStyle = '#fff'; c.fill(); } c.restore();
}
// كلمة تطلع وتختفي
export function shout(c, x, y, s, size, col, edge, rot = 0, k = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.font = `700 ${size}px Marhey`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .26; c.strokeStyle = edge; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
// المعلّق: سطر يضحّك مكان معلومات الساعة فوق. واحد كل ثلاث ثواني، والمهم (now) يقطع غيره
export function note(v, L, now) { const t = v.e.t(), o = v.nt; if (o && t - o.t < (now ? 700 : 3000)) return; v.nt = { s: typeof L === 'string' ? L : L[Math.random() * L.length | 0], t, now }; }
export const to = n => n.startsWith('ال') ? 'لل' + n.slice(2) : /^[\u0600-\u06ff]/.test(n) ? 'ل' + n : 'لـ ' + n; // فهد ← لفهد
