// Xbox-Controller und Tastatur: Menüs, Karte, Pause und Power-Ups. Gas, Bremse und Gewicht liest main.js selbst (readInput)
// Belegung nach dem Standard der Browser: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 9 Menü, 12–15 Steuerkreuz
const $ui = document.getElementById('ui'), alt = {}, halt = { dx: 0, dy: 0, bis: 0 }; let G = null, cur = null, tonHinweis = false;
export let art = 'touch'; // womit wird gerade bedient: touch, maus, taste, pad
function setze(a) { if (a === art) return; art = a; document.body.dataset.ein = a; if (a !== 'pad' && a !== 'taste') zeig(null); G?.gewechselt(); }
// Wörter für die Hinweise, je nachdem, womit gespielt wird
export const wort = k => k === 'weiter' && art === 'maus' ? 'Klicken für weiter' : ({ gas: { pad: 'Rechter Trigger', taste: 'Pfeil nach oben' }, weiter: { pad: '<b>A</b> für weiter', taste: '<b>Eingabe</b> für weiter' }, sturz: { pad: '<b>A</b> zum Weiterfahren', taste: '<b>Pfeil nach oben</b> zum Weiterfahren' }, vor: { pad: 'Linken Stick nach <b>rechts</b>', taste: 'Pfeil nach <b>rechts</b>' }, luft: { pad: 'mit dem <b>linken Stick</b>', taste: 'mit den Pfeilen <b>links</b> und <b>rechts</b>' }, brems: { pad: 'Linker Trigger <b>bremst</b>', taste: 'Pfeil nach unten <b>bremst</b>' } })[k]?.[art === 'maus' ? 'taste' : art];

// ---------- Menüs ----------
const sichtbar = e => { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; };
function ebene() { const L = [...$ui.children].filter(sichtbar), o = L.at(-1); return o && (o.matches('.shade,.scene,.filmb') || (o.offsetWidth >= $ui.offsetWidth && !o.querySelector('[data-a]'))) ? o : $ui; }
const ziele = w => [...w.querySelectorAll('button:not([disabled]),input,textarea')].filter(e => { if (!sichtbar(e)) return false; const r = e.getBoundingClientRect(), x = r.left + r.width / 2; return x > 0 && x < innerWidth; });
const mitte = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function zeig(e) { if (cur && cur !== e) cur.classList.remove('fok'); cur = e; if (!e) return; e.classList.add('fok'); if (!e.matches('input,textarea')) e.focus({ preventScroll: true }); if (!e.closest('.map')) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
function pruefen() { // Gibt es die gewählte Taste noch, und liegt sie obenauf?
  const w = ebene(), L = ziele(w); if (cur && L.includes(cur)) return [w, L]; const e = L.find(q => q.matches('.node.neu')) || (w === $ui && w.querySelector('.map') ? L.filter(q => q.matches('.node:not(.zu)')).at(-1) : null) || L.find(q => q.matches('.sign')) || L.find(q => q.matches('.gw,.on')) || L.find(q => !q.matches('.x,.arr')) || L[0] || null; zeig(e); return [w, L];
}
function lauf(dx, dy) {
  const war = cur, [w, L] = pruefen(); if (!cur || cur !== war) return; const [x, y] = mitte(cur); let best = null, wert = 1e9;
  for (const e of L) { if (e === cur) continue; const r = e.getBoundingClientRect(), nx = Math.max(r.left, Math.min(x, r.right)), ny = Math.max(r.top, Math.min(y, r.bottom)), [mx, my] = mitte(e), vor = dx ? (mx - x) * dx : (my - y) * dy; if (vor < 6) continue; const quer = dx ? Math.abs(ny - y) : Math.abs(nx - x), k = vor + quer * 2.4 + (dx && quer > 90 ? 400 : 0); if (k < wert) { wert = k; best = e; } }
  if (dx && w === $ui && w.querySelector('.map') && (!best || wert > 400 || best.matches('.arr'))) { seite(dx); return; } if (best) zeig(best);
}
const klick = e => { if (!e) return false; e.click(); return true; };
function seite(d) { const w = ebene(), p = w === $ui && w.querySelector(d < 0 ? '.arr.l:not([hidden])' : '.arr.r:not([hidden])'); if (p) { klick(p); setTimeout(() => zeig(null), 500); return; } const s = [...w.querySelectorAll('.seg.regal button,.reiter button')], i = s.findIndex(q => q.classList.contains('on')); if (s.length) klick(s[(i + d + s.length) % s.length]); }
function ja() { const w = ebene(); if (!ziele(w).length) return klick(w === $ui ? null : w); pruefen(); if (cur?.matches('input,textarea')) return cur.focus(); klick(cur); }
function zurueck() { const w = ebene(); for (const s of ['[data-a="close"]', '[data-a="nein"]', '[data-a="res"]', '[data-a="fz"]', '[data-a="ohne"]', '.top [data-a="map"]']) if (klick([...w.querySelectorAll(s)].find(sichtbar))) return; if (w.matches('.scene')) klick(w); }

// ---------- Tastatur in den Menüs ----------
addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return; if (e.code === 'KeyF' && !e.target.closest?.('input,textarea')) return vollbild(); const feld = e.target.closest?.('input,textarea'); if (feld && !['Escape', 'ArrowUp', 'ArrowDown'].includes(e.code)) return; setze('taste'); if (!G || G.faehrt()) return; G.ton(); if (/^(Arrow|Enter|Space|Escape|Page)/.test(e.code)) e.stopImmediatePropagation(); // sonst pausiert Esc nach dem Weiterfahren gleich wieder
  const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (r) { e.preventDefault(); feld?.blur(); lauf(...r); } else if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); ja(); } else if (e.code === 'Escape' && !e.repeat) zurueck(); else if (e.code === 'PageUp') seite(-1); else if (e.code === 'PageDown') seite(1);
}, true);
addEventListener('pointerdown', e => setze(e.pointerType === 'mouse' ? 'maus' : 'touch'), true);
export const vollbildGeht = () => !!document.documentElement.requestFullscreen && matchMedia('(hover:hover) and (pointer:fine)').matches;
export function vollbild() { if (!vollbildGeht()) return; if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }

// ---------- Controller ----------
const pads = () => [...(navigator.getGamepads?.() || [])].filter(p => p && p.connected !== false);
export const verbunden = () => pads().length > 0;
// Einmal je Bild, bevor sich das Spiel weiterbewegt
export function takt(jetzt) {
  let x = 0, y = 0, roll = 0; const an = {}; for (const p of pads()) { p.buttons.forEach((b, i) => { if ((b?.value ?? 0) > .5 || b?.pressed) an[i] = true; }); if (Math.abs(p.axes[0]) > .5) x = Math.sign(p.axes[0]); if (Math.abs(p.axes[1]) > .5) y = Math.sign(p.axes[1]); if (Math.abs(p.axes[3]) > .2) roll = p.axes[3]; }
  if (an[14]) x = -1; if (an[15]) x = 1; if (an[12]) y = -1; if (an[13]) y = 1; const neu = i => an[i] && !alt[i], N = {}; for (const i in an) N[i] = neu(i); for (const i in alt) if (!an[i]) delete alt[i]; for (const i in an) alt[i] = true; if (Object.keys(an).length || x || y) { setze('pad'); G.ton(); if (!tonHinweis && G.stumm()) { tonHinweis = true; G.toast('Für den Ton einmal mit der Maus ins Bild klicken'); } }
  if (G.faehrt()) { if (N[9]) G.pause(); else if (N[2]) G.zurueck(); else if (N[3]) klick(document.getElementById('b-skip')); else if (N[4]) G.bonus('boost'); else if (N[5]) G.bonus('lupe'); else if (N[12]) G.bonus('engel'); else if (N[13]) G.bonus('magnet'); halt.dx = halt.dy = 0; return; }
  if (art !== 'pad' && art !== 'taste') return; if (!G.menue()) return; if (art === 'pad') { if (N[0]) return ja(); if (N[1]) return zurueck(); if (N[9]) { const r = $ui.querySelector('[data-a="res"]'); if (r) return klick(r); } if (N[4]) return seite(-1); if (N[5]) return seite(1); if (N[2]) { const t = $ui.querySelector('.filmb [data-a="ft"]'); if (t) return klick(t); }
    if (roll) ebene().querySelector('.card,.panel')?.scrollBy(0, roll * 16); if (x || y) { const gleich = halt.dx === x && halt.dy === y; if (!gleich || jetzt > halt.bis) { halt.bis = jetzt + (gleich ? 150 : 400); halt.dx = x; halt.dy = y; if (y && !x) lauf(0, y); else lauf(x, 0); } } else halt.dx = halt.dy = 0; }
  if (takt.n = ((takt.n || 0) + 1) % 12) return; pruefen();
}
// Der Controller zittert bei harten Landungen, Stürzen und Explosionen
export function ruetteln(stark, ms = 160) { if (art === 'pad') for (const p of pads()) p.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, stark), weakMagnitude: Math.min(1, stark * .7) }).catch?.(() => {}); }
export function start(g) { G = g; document.body.dataset.ein = art; if (matchMedia('(hover:hover) and (pointer:fine)').matches) { art = 'maus'; document.body.dataset.ein = art; } }
export const belegung = [['Gas', 'Pfeil hoch oder W', 'RT'], ['Bremse, rückwärts', 'Pfeil runter oder S', 'LT oder B'], ['Gewicht zurück und vor', 'Pfeil links und rechts', 'Linker Stick'], ['Zum Kontrollpunkt', 'Leertaste', 'X'], ['Power-Ups', '1 bis 4', 'LB, RB, Kreuz hoch und runter'], ['Pause', 'Esc', 'Menü-Taste'], ['Im Menü wählen', 'Pfeile und Eingabe', 'Stick und A'], ['Im Menü zurück', 'Esc', 'B'], ['Region wechseln', 'Bild hoch und runter', 'LB und RB'], ['Vollbild', 'F', '']];
