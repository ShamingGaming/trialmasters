// Alle Klänge werden live erzeugt: Motor, Geräusche und eine eigene kleine Bergmusik.
let ac = null, master, mus, sfx, eng = null, timer = 0, step = 0, next = 0, region = 0, playing = false, vols = { music: 0.5, sfx: 0.8 };
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
let noiseBuf;
export function unlock() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.connect(ac.destination);
    mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master); setVolumes(vols);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {}); if (playing && !timer) startTimer();
}
export function setVolumes(v) { vols = { ...vols, ...v }; if (ac) { mus.gain.value = vols.music * 0.85; sfx.gain.value = vols.sfx * 0.7; } }
export function suspend(on) { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); }
function tone(t, f, dur, type, vol, out, slide = 0, att = 0.005) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02); }
function noise(t, dur, freq, vol, out, type = 'bandpass', q = 0.8) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); }

export function play(n, v = 1) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime + 0.005;
  if (n === 'tap') tone(t, 520, 0.07, 'triangle', 0.18, sfx, 1.4);
  else if (n === 'cp') { tone(t, hz(76), 0.18, 'triangle', 0.3, sfx); tone(t + 0.09, hz(83), 0.35, 'triangle', 0.3, sfx); }
  else if (n === 'crystal') [88, 92, 95, 100].forEach((k, i) => tone(t + i * 0.05, hz(k), 0.6, 'sine', 0.17, sfx));
  else if (n === 'crash') { noise(t, 0.4, 500, 0.8, sfx, 'lowpass'); tone(t, 130, 0.32, 'square', 0.22, sfx, 0.3); for (let i = 0; i < 4; i++) noise(t + 0.1 + i * 0.1, 0.12, 1800 + i * 600, 0.22, sfx); }
  else if (n === 'hit') { noise(t, 0.14, 240, 0.5 * v, sfx, 'lowpass'); tone(t, 85, 0.13, 'sine', 0.45 * v, sfx, 0.5); }
  else if (n === 'crumble') noise(t, 0.35, 800, 0.35, sfx);
  else if (n === 'flip') [72, 76, 79, 84].forEach((k, i) => tone(t + i * 0.06, hz(k), 0.22, 'square', 0.09, sfx));
  else if (n === 'finish') [[67, 0], [72, 0.13], [76, 0.26], [79, 0.39], [84, 0.6], [76, 0.6], [79, 0.6]].forEach(([k, d]) => { tone(t + d, hz(k), 0.6, 'triangle', 0.26, sfx); tone(t + d, hz(k - 12), 0.5, 'sawtooth', 0.05, sfx); });
  else if (n === 'coin') [88, 95].forEach((k, i) => tone(t + i * 0.07, hz(k), 0.25, 'square', 0.08, sfx));
  else if (n === 'wrench') for (let i = 0; i < 5; i++) noise(t + i * 0.07, 0.04, 3200, 0.3, sfx, 'bandpass', 6);
}

// ---------- Motor: Einzylinder aus zwei Oszillatoren und Ansauggeräusch ----------
export function engine(on, rpm = 0, load = 0, bike = 'murmel') {
  if (!ac) return; const t = ac.currentTime;
  if (!on) { if (eng) { const e = eng; eng = null; e.g.gain.setTargetAtTime(0.0001, t, 0.06); [e.a, e.b, e.c, e.n].forEach(o => o.stop(t + 0.5)); } return; }
  if (!eng) {
    const a = ac.createOscillator(), b = ac.createOscillator(), c = ac.createOscillator(), n = ac.createBufferSource(), f = ac.createBiquadFilter(), nf = ac.createBiquadFilter(), ng = ac.createGain(), cg = ac.createGain(), g = ac.createGain(), sh = ac.createWaveShaper();
    a.type = 'sawtooth'; b.type = 'square'; c.type = 'sine'; n.buffer = noiseBuf; n.loop = true; f.type = 'lowpass'; f.Q.value = 2.2; nf.type = 'bandpass'; nf.frequency.value = 900; ng.gain.value = 0; cg.gain.value = 0.7; g.gain.value = 0.0001; const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 2.4); } sh.curve = cv;
    const bg = ac.createGain(); bg.gain.value = 0.4; a.connect(f); b.connect(bg).connect(f); c.connect(cg).connect(f); f.connect(sh).connect(g); n.connect(nf).connect(ng).connect(g); const out = ac.createGain(); out.gain.value = 0.42; g.connect(out).connect(sfx); [a, b, c, n].forEach(o => o.start()); eng = { a, b, c, n, f, ng, g };
  }
  const base = { murmel: 40, gams: 46, wuehler: 34, falke: 43 }[bike] || 40, hzz = base + rpm * base * 2.6; const s = (p, v, k = 0.04) => p.setTargetAtTime(v, t, k);
  s(eng.a.frequency, hzz); s(eng.b.frequency, hzz * 0.5); s(eng.c.frequency, hzz * 0.503); s(eng.f.frequency, 240 + rpm * 900 + load * 950); s(eng.ng.gain, 0.03 + load * 0.16); s(eng.g.gain, 0.085 + load * 0.12 + rpm * 0.03, 0.05);
}

// ---------- Musik ----------
// Akkordfolgen und Melodien entstehen aus Regeln je Region, kein vorhandenes Stück.
const MOOD = [
  { bpm: 104, root: 55, ch: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], sc: [0, 2, 4, 7, 9], seed: 11, swing: 0.1 },
  { bpm: 96, root: 52, ch: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], sc: [0, 3, 5, 7, 10], seed: 23, swing: 0.14 },
  { bpm: 112, root: 50, ch: [[0, 3, 7], [0, 3, 7], [5, 8, 12], [10, 14, 17]], sc: [0, 3, 5, 7, 10], seed: 37, swing: 0 },
  { bpm: 88, root: 57, ch: [[0, 4, 7], [4, 7, 11], [9, 12, 16], [5, 9, 12]], sc: [0, 2, 4, 7, 11], seed: 51, swing: 0 },
  { bpm: 100, root: 49, ch: [[0, 3, 7], [5, 8, 12], [8, 12, 15], [7, 10, 14]], sc: [0, 2, 3, 7, 10], seed: 71, swing: 0 },
];
const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
function pluck(t, n, v, dur = 0.9) { tone(t, hz(n), dur, 'triangle', v, mus, 0, 0.003); tone(t, hz(n + 12), dur * 0.4, 'sine', v * 0.35, mus, 0, 0.002); }
function schedule() {
  const m = MOOD[region], len = 60 / m.bpm / 2; if (next < ac.currentTime) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.3) {
    const s = step % 8, bar = Math.floor(step / 8), ch = m.ch[bar % 4], t = next + (step % 2 ? len * m.swing : 0), part = Math.floor(bar / 4) % 4;
    if (s === 0 || s === 5) tone(t, hz(m.root - 12 + ch[0] % 12), 0.5, 'triangle', 0.36, mus, 0, 0.01);
    if (s % 2 === 0) pluck(t, m.root + ch[(s / 2) % 3], 0.11); if (s === 2 || s === 6) noise(t, 0.05, 5200, 0.07, mus, 'highpass'); if (part > 0 && (s === 0 || s === 4)) tone(t, 95, 0.14, 'sine', 0.32, mus, 0.5);
    if (s === 0) ch.forEach(k => tone(t, hz(m.root + k), len * 8, 'sine', 0.035, mus, 0, 0.4));
    const phrase = (bar % 2) + (part === 2 ? 2 : 0); if (part !== 3 && rnd(m.seed + phrase, s) < (s % 2 ? 0.34 : 0.68)) { let i = Math.floor(rnd(m.seed * 3 + phrase, s + 40) * m.sc.length); let n = m.root + 12 + m.sc[i]; if (s === 0) n = m.root + 12 + ch[Math.floor(rnd(m.seed, bar) * 3)]; pluck(t, n, 0.17, 1.2); }
    step++; next += len;
  }
}
function startTimer() { timer = setInterval(() => { if (ac.state === 'running' && vols.music > 0) schedule(); }, 90); }
export function music(r) { if (r !== region) { region = r; step = 0; } playing = true; if (ac && !timer) startTimer(); }
