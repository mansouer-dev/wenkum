// أصوات ناعمة وقصيرة ومركّبة بالكود. مطفية من البداية، واللي يبيها يشغلها من زر السماعة.
// القاعدة: نغمات هادية فقط، ما فيه صراخ ولا محرك مستمر، وصوت واحد بالمرة.
let A = null, out = null, on = false, last = 0;
export function unlock() { if (!on) return; try { A ||= new (window.AudioContext || window.webkitAudioContext)(); if (!out) { out = A.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = 1700; out.Q.value = .4; const g = A.createGain(); g.gain.value = .55; out.connect(g); g.connect(A.destination); } if (A.state === 'suspended') A.resume(); } catch { A = null; } }
export function mute(v) { on = !v; if (v) { if (A) A.suspend(); } else unlock(); }
// نغمة: تطلع بهدوء وتذوب
function note(f, d = .22, v = .1, at = 0, to = f) { const t = A.currentTime + at, o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d * .8); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .018); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .03); }
const two = (a, b, v = .09) => () => { note(a, .2, v); note(b, .28, v, .1); };
const FX = {
  pop: () => note(440, .12, .06, 0, 560), use: two(349, 440, .07), join: two(392, 523, .07), count: () => note(392, .14, .06), go: two(523, 659, .08),
  drum: () => { note(150, .16, .13, 0, 96); note(210, .1, .07, .15, 150); note(150, .16, .11, .27, 96); }, boom: () => note(110, .6, .16, 0, 55), swell: () => note(196, .36, .08, 0, 262),
  slip: () => note(440, .26, .08, 0, 294), up: two(440, 587), scream: () => note(392, .34, .08, 0, 220), haha: two(349, 294, .07),
  beep: () => note(587, .16, .08), shutter: () => note(262, .09, .09, 0, 196), busted: two(330, 262), stamp: () => note(147, .14, .12, 0, 98),
  steal: two(392, 523), grab2: two(440, 659), kick: () => note(165, .18, .13, 0, 98),
  win: () => [392, 523, 659].forEach((f, i) => note(f, .3, .08, i * .13))
};
export function play(k) { if (!on || !A || A.state !== 'running' || !FX[k]) return; const t = A.currentTime; if (t - last < .14 && k !== 'win') return; last = t; try { FX[k](); } catch { /* الصوت مو أساسي */ } }
