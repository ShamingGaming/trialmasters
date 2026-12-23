// Der Umschwung nach dem Lichterfest: Station für Station geht im Tal das Licht aus. Rund sieben Sekunden, ohne Text, antippbar.
import { play, stille, summen } from './audio.js';

const HAUS = '<svg viewBox="0 0 120 96" aria-hidden="true"><path d="M8 40 60 10l52 30v8H8z" fill="#1a2229"/><path d="M16 46h88v46H16z" fill="#26313a"/><g class="fe"><path d="M26 56h16v14H26zM52 56h16v14H52zM78 56h16v14H78z"/></g><path d="M50 76h20v16H50z" fill="#141a20"/><circle cx="60" cy="31" r="8" fill="none" stroke="#3b4954" stroke-width="4"/></svg>';
const GONDEL = '<svg viewBox="0 0 60 74" aria-hidden="true"><path d="M18 4h24v5H18zM28 8q6 10 2 20h-4q4-10-1-20z" fill="#22282d"/><rect x="3" y="27" width="54" height="44" rx="8" fill="#c9242b"/><path class="fe" d="M8 34h13v16H8zM23.500 34h13v16h-13zM39 34h13v16H39z"/><path d="M3 54h54v5H3zM1 25h58v5H1z" fill="#fbf4e2"/></svg>';
// Zeitpunkte in Sekunden: vier Stationen, dann die Lichterkette am Gipfel
const AUS = [1.75, 2.2, 2.65, 3.1, 4.0], ENDE = 7.4;

// Titelkarte des zweiten Kapitels: Nebel, ein rotes Licht zieht hinter dem Namen vorbei
export function kapitelkarte(ui, fertig) {
  const o = document.createElement('div'); o.className = 'kapitel'; o.innerHTML = `<div class="rauch"><i></i><i></i><i></i></div><em></em><div class="kn"><small>Kapitel 2</small><h1><img src="./img/logo-2.webp" alt="Trialmasters: Der Gast" width="1520" height="775" draggable="false"></h1></div><span>Tippen für weiter</span>`; ui.append(o);
  play('mystik'); const t0 = performance.now(); let aus = false; const ende = () => { if (aus) return; aus = true; o.classList.add('weg'); setTimeout(fertig, 650); }; o.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - t0 > 1200) ende(); }); setTimeout(ende, 9000);
}
export function umschwung(ui, fertig) {
  new Image().src = './img/logo-2.webp'; // gleich gebraucht: Titelkarte von Kapitel 2
  const o = document.createElement('div'); o.className = 'umschwung';
  o.innerHTML = [0, 1, 2, 3, 4].map(i => `<div class="us u${i}"><i style="background-image:url(img/karte-${i}.jpg)"></i><div class="uh">${HAUS}</div></div>`).join('') + `<div class="useil"></div><div class="ukette">${'<b></b>'.repeat(15)}</div><div class="ug">${GONDEL}</div><canvas></canvas>`; ui.append(o);
  const S = [...o.querySelectorAll('.us')], G = o.querySelector('.ug'), K = o.querySelector('.ukette'), cv = o.querySelector('canvas'), x = cv.getContext('2d'); const d = Math.min(2, devicePixelRatio || 1); let W, H; const mass = () => { W = o.clientWidth; H = o.clientHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }; mass(); addEventListener('resize', mass);
  let t0 = 0, letzt = 0, stufe = 0, raf = 0, aus = false, P = [], ton = {}; const einmal = (k, f) => { if (!ton[k]) { ton[k] = 1; f(); } };
  // Das dunkle Tal bleibt stehen, bis die nächste Szene vorbei ist. Nur Konrads Lampe brennt noch
  const lampe = () => { x.clearRect(0, 0, W, H); const e = Math.max(W, H) / 1000; punkt(W * .86, H * .7, 150 * e, '#ffb055', 'aa'); punkt(W * .86, H * .7, 26 * e, '#fff0c8', 'ff'); };
  const schluss = () => { if (aus) return; aus = true; cancelAnimationFrame(raf); summen(0); S.forEach(s => s.classList.add('aus')); K.classList.remove('zuck'); K.classList.add('aus'); G.classList.add('halt'); G.style.left = '66%'; removeEventListener('resize', mass); addEventListener('resize', () => { if (o.isConnected) { mass(); lampe(); } }); lampe(); o.classList.add('an', 'ruht'); fertig(); };
  o.addEventListener('click', e => { e.stopPropagation(); if (t0 && performance.now() - t0 > 700) schluss(); });
  const punkt = (px, py, r, f, a) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, f + a); g.addColorStop(.25, f + '88'); g.addColorStop(1, f + '00'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
  function bild(now) {
    raf = requestAnimationFrame(bild); if (!t0) { t0 = letzt = now; requestAnimationFrame(() => o.classList.add('an')); } const t = (now - t0) / 1000, dt = Math.min(.05, (now - letzt) / 1000); letzt = now; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; const e = Math.max(W, H) / 1000;
    // Die letzte Rakete steigt und platzt nicht
    if (t > .35 && t < 1.6) { einmal('r', () => play('steigt')); const k = (t - .35) / 1.1, px = W * (.8 - .05 * k), py = H * (.8 - .62 * (1 - (1 - Math.min(1, k)) ** 1.9)); if (k < 1) for (let i = 0; i < 3; i++) P.push({ x: px, y: py, vx: (Math.random() - .5) * 14, vy: 30 + Math.random() * 30, l: .7, m: .7, r: 9 * e, f: '#ffcf80' }); punkt(px, py, 22 * e * Math.max(0, 1 - Math.max(0, k - .85) * 5), '#ffe9b8', 'ff'); }
    if (t > 1.5) einmal('s', () => stille(true)); // die Grillen hören auf
    if (t > 3.35 && t < 4) K.classList.toggle('zuck', Math.sin(t * 47) + Math.sin(t * 31) > .2);
    while (stufe < 5 && t > AUS[stufe]) { S[stufe].classList.add('aus'); play('klack', { x: (stufe - 2) * 5 }); if (stufe === 4) { K.classList.remove('zuck'); K.classList.add('aus'); G.classList.add('halt'); play('riss', { v: .35 }); } stufe++; }
    G.style.left = 14 + 52 * Math.min(t, AUS[4]) / AUS[4] + '%';
    // Es bleiben die Grubenlampe und ein rotes Rücklicht, das davonzieht
    if (t > 4.3) { const an = Math.min(1, (t - 4.3) / .7), fl = .9 + .1 * Math.sin(t * 11) * Math.sin(t * 7); punkt(W * .86, H * .7, 150 * e * fl * an, '#ffb055', 'aa'); punkt(W * .86, H * .7, 26 * e * an, '#fff0c8', 'ff');
      const k = Math.max(0, (t - 4.6) / (ENDE - 4.7)), px = W * (.74 - .72 * k ** 1.25), py = H * (.74 + .1 * k + .015 * Math.sin(k * 16)), g = 1 - .55 * k; if (t > 4.6) { punkt(px, py, 70 * e * g, '#ff2414', 'cc'); punkt(px, py, 13 * e * g, '#ffd0c4', 'ff'); if (Math.random() < .85) P.push({ x: px + 8 * e, y: py + 9 * e, vx: 30 + Math.random() * 50, vy: -20 - Math.random() * 40, l: .6, m: .6, r: 7 * e * g, f: '#4aa6ff' }); summen(Math.max(.05, 1 - k) * .95, 4 + 7 * k, 6 - 18 * k); } }
    for (const p of P) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l > 0) punkt(p.x, p.y, p.r * p.l / p.m, p.f, 'ff'); } P = P.filter(p => p.l > 0);
    if (t > ENDE) schluss();
  }
  // erst anfangen, wenn die Bilder da sind, höchstens anderthalb Sekunden warten
  const los = () => { if (!raf && !aus) raf = requestAnimationFrame(bild); }; Promise.all([0, 1, 2, 3, 4].map(i => new Promise(ok => { const b = new Image(); b.onload = b.onerror = ok; b.src = `img/karte-${i}.jpg`; }))).then(los); setTimeout(los, 1500);
}
