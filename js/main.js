// Spielablauf: Eingabe, Zeitschritt, Kontrollpunkte, Wertung
import { createSim, DT, GEO } from './physics.js';
import { getTrack } from './tracks.js';
import { createRenderer } from './render.js';
import { GHOSTS } from './ghosts.js';
import { save, loadSave, store, getGhost, setGhost } from './save.js';
import { MITFAHRER } from './mitfahrer.js';
import { createGegner, fahrplan, wer } from './gegner.js';
import { artVon, tiefe } from './action.js';
import { zeitBei } from './spur.js';
import { BONI, MAX_BONI, TIPPS } from './boni.js';
import * as O from './online.js';
import * as A from './audio.js';
import * as U from './ui.js';

// Offline-Speicher anmelden. Nur über https, damit beim Entwickeln auf localhost nie alte Dateien erscheinen.
// Beim Zurückkehren ins Spiel nach einer neuen Fassung sehen. Liegt sie vollständig bereit, erscheint auf der Karte ein Knopf zum Umschalten.
let dienst = null; const fassungBereit = () => !!(dienst?.waiting && navigator.serviceWorker.controller), nachsehen = () => dienst?.update().catch(() => {});
function umschalten() { if (!fassungBereit()) return; let weg = false; const neu = () => { if (!weg) { weg = true; location.reload(); } }; navigator.serviceWorker.addEventListener('controllerchange', neu, { once: true }); dienst.waiting.postMessage('umschalten'); setTimeout(neu, 5000); }
function angemeldet(r) { dienst = r; const melde = () => { try { U.frisch(); } catch {} }, folge = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') melde(); }); folge(r.installing); r.addEventListener('updatefound', () => folge(r.installing)); melde(); const los = () => { if (!document.hidden) { nachsehen(); setTimeout(nachsehen, 6000); } }; document.addEventListener('visibilitychange', los); addEventListener('online', los); }
if ('serviceWorker' in navigator && location.protocol === 'https:') { const an = () => { try { navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(angemeldet).catch(() => {}); } catch {} }; if (document.readyState === 'complete') an(); else addEventListener('load', an); }
try { navigator.storage?.persist?.().catch(() => {}); } catch {} // bittet das iPad, den Spielstand dauerhaft zu behalten

const $ = id => document.getElementById(id); loadSave(); A.setVolumes({ umwelt: save.set.umwelt, motor: save.set.motor });
const R = createRenderer($('c')); window.__R = R; R.aktion.ton = (n, x) => A.play(n, { x });
let mode = 'menu', sim = null, track = null, ti = 0, acc = 0, base = 0, faults = 0, crashT = 0, cpFails = 0, skipped = false, ghost = null, gBei = null, rec = [], recN = 0, tot = null, demoT = 0, demo = null, prev = null, resumeMode = 'run', finT = 0, spin = 0, gegner = [], prevG = [], renn = 0, lupe = 0, lupeStark = 1, tempo = 1, boni = [], engel = 0, magnet = false, frage = 0, wahlLupe = 0, platz = 0, naechst = [];
const inp = { gas: 0, brake: 0, lean: 0 }, keys = {}, ptr = new Map();

// ---------- Eingabe ----------
const pad = $('pad'), btns = [...pad.querySelectorAll('button')]; const down = {};
function hit(x, y) { let b = null, bd = 1e9; for (const e of btns) { const r = e.getBoundingClientRect(), m = 22; const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy); if (d < bd && d < m + 14) { bd = d; b = e; } } return b?.dataset.k; }
function sync() { for (const k in down) down[k] = false; for (const k of ptr.values()) if (k) down[k] = true; for (const b of btns) b.classList.toggle('an', !!down[b.dataset.k]); }
const press = () => { A.unlock(); if (mode === 'crash' && crashT > 0.4) respawn(); };
addEventListener('pointerdown', e => { if (pad.hidden || e.target.closest('#hud button,#ui *,#hint button,#boni')) return; e.preventDefault(); ptr.set(e.pointerId, hit(e.clientX, e.clientY)); sync(); press(); }, { passive: false });
addEventListener('pointermove', e => { if (ptr.has(e.pointerId)) { ptr.set(e.pointerId, hit(e.clientX, e.clientY)); sync(); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { A.unlock(); if (ptr.delete(e.pointerId)) sync(); });
for (const n of ['touchend', 'click']) addEventListener(n, () => A.unlock(), { passive: true });
addEventListener('touchmove', e => { if (!e.target.closest('.card,.panel,.map,textarea')) e.preventDefault(); }, { passive: false });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) addEventListener(n, e => { if (!e.target.closest?.('textarea,input')) e.preventDefault(); }, { passive: false });
const KM = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'back', KeyA: 'back', ArrowRight: 'fwd', KeyD: 'fwd' };
addEventListener('keydown', e => { if (e.target.closest?.('input,textarea')) return; if (KM[e.code] && !pad.hidden) { e.preventDefault(); if (!e.repeat) { keys[KM[e.code]] = 1; press(); } } if (e.repeat || pad.hidden) return; if (e.code === 'Escape' || e.code === 'KeyP') doPause(); if (/^Digit[1-4]$/.test(e.code)) bonus(Object.keys(BONI)[+e.code[5] - 1]); if (e.code === 'Space' || e.code === 'KeyR') { e.preventDefault(); reset(); } });
addEventListener('keyup', e => { if (KM[e.code]) keys[KM[e.code]] = 0; });
function readInput() {
  let g = down.gas || keys.gas ? 1 : 0, b = down.brake || keys.brake ? 1 : 0, l = (down.fwd || keys.fwd ? 1 : 0) - (down.back || keys.back ? 1 : 0);
  for (const p of navigator.getGamepads?.() || []) if (p) { g = Math.max(g, p.buttons[7]?.value || 0, p.buttons[0]?.value || 0); b = Math.max(b, p.buttons[6]?.value || 0, p.buttons[1]?.value || 0); if (Math.abs(p.axes[0]) > 0.15) l = p.axes[0]; }
  inp.gas = g; inp.brake = b; inp.lean = l;
}

// ---------- Hilfen ----------
let tt; function toast(t) { const e = $('toast'); const im = pad.hidden; e.classList.remove('an'); e.classList.toggle('feld', im); void e.offsetWidth; e.textContent = t; e.classList.add('an'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('an'), im ? 2800 : 1600); }
let warnBis = 0; function hint(t, btn) { warnBis = 0; clearTimeout(hint.t); $('hint').innerHTML = t ? `<div>${t}</div>${btn ? `<br><button class="btn" id="b-skip">${btn}</button>` : ''}` : ''; if (btn) $('b-skip').onclick = skip; }
const TAKT = { 34: 1.15 }; // hier geben die Gondeln das Tempo vor
const limits = i => { const g = GHOSTS[i]?.time * (TAKT[i] || 1); return g ? { vera: Math.ceil(g * 1.6 + 5), gold: Math.ceil(g * 1.4 + 3), silver: Math.ceil(g * 2 + 8) } : { vera: 0, gold: 60, silver: 100 }; };
const opts = cp => ({ bike: save.bike, up: save.up[save.bike], assist: save.set.assist ? 1 : 0, cp, crystals: tot?.crystals });
const look = b => ({ bike: b || save.bike, ...save.look });
// Lage in einer Aufzeichnung zur Zeit t. Nach einem Sturz springt sie zum Kontrollpunkt zurück, dazwischen wird nichts gemischt
function ghostAt(g, t, halt) { if (!g) return null; let f = t * 12, n = g.rec.length / 4; if (f >= n - 1) { if (!halt) return null; f = n - 1.001; } const i = Math.floor(f), a = i * 4; let k = f - i; if (Math.abs(g.rec[a + 4] - g.rec[a]) > 300) k = 0; const L = (o, s) => (g.rec[a + o] + (g.rec[a + 4 + o] - g.rec[a + o]) * k) / s; const p = { x: L(0, 100), y: L(1, 100), a: L(2, 100), lean: L(3, 50) }; p.spin = -p.x / 0.34; return p; }
function hudOn(v) { $('sieg').hidden = true; $('hud').hidden = !v; pad.hidden = !v; $('boni').hidden = !v || !save.seen.helfer; if (!v) { ptr.clear(); sync(); hint(''); A.grollen(0); A.fahrt(0, null, 0, sim?.chassis.getPosition().x); A.summen(0); for (const k in keys) keys[k] = 0; A.engine(false); } }

// ---------- Ablauf ----------
// geist: eine aufgezeichnete Fahrt { name, eigen, zeit, rad, rec }, nur auf Wunsch nach dem Ziel. Dann fährt niemand sonst mit
function start(i, geist = null) {
  U.clear(); $('toast').classList.remove('an'); ti = i; track = getTrack(i); renn = 0; lupe = wahlLupe = 0; tempo = 1; boni = []; engel = 0; magnet = false; frage = 0; platz = 0; tot = { crystals: new Set(), flips: 0, wheelie: 0, air: 0 }; base = 0; faults = 0; cpFails = 0; skipped = false; rec = []; recN = 0; demo = null;
  R.setLook(look()); sim = createSim(track, opts(-1)); R.load(track, sim); prev = null; const v = GHOSTS[i], mit = geist ? [] : wer(i).slice(0, i >= 30 ? 1 : save.set.gegner), md = save.tracks[i]?.medal || 0; ghost = geist; gBei = geist && zeitBei(geist.rec); R.setGhost(geist && { rad: geist.rad, name: geist.eigen ? 'Deine Fahrt' : geist.name });
  gegner = mit.map((id, nr) => createGegner(track, id, fahrplan((nr ? MITFAHRER[i] : v?.rec) || v.rec), Math.floor(Math.random() * 1e6), nr, md === 3 ? 2 : md ? 1 : 0)); prevG = []; R.setGegner(gegner); O.vorladen(i);
  naechst = [...track.loops.map(l => ({ x: l.x - l.r - 12, bis: l.x - l.r * .4, a: 'loop' })), ...track.dyn.map(d => ({ x: d.t === 'spreng' ? d.trig - 3 : d.t === 'schub' ? d.x - 15 : d.t === 'einsturz' ? d.x1 - 19 : d.t === 'funken' ? d.x - 9 : d.t === 'rope' ? d.x1 - 9 : d.t === 'pendel' ? d.x - d.w / 2 - 9 : (d.trig ?? 0) - 3, a: artVon(d) })).filter(q => q.a).map(q => ({ bis: q.x + 14, ...q }))].sort((a, b) => a.x - b.x);
  mode = 'ready'; acc = 0; hudOn(true); A.umwelt(track.region, track); hudInfo(true); boniZeigen(); vorstellen(i);
}
// Was ist neu auf dieser Strecke? Steht vor dem Start im Bild, höchstens zwei Dinge auf einmal
function vorstellen(i) {
  const neu = [...new Set(naechst.map(q => q.a))].filter(a => TIPPS[a] && !save.seen['tipp-' + a]).slice(0, 2), kopf = `<span class="sn">${U.esc(track.name)}</span>${ghost ? `<span class="neu">${ghost.eigen ? 'Gegen deine beste Fahrt' : 'Gegen ' + U.esc(ghost.name)}: ${U.fmt(ghost.zeit)}</span>` : ''}`; $('boni').classList.remove('zeig'); vorstellen.helfer = false; if (i === 0 && !U.doneTrack(0)) { hint(kopf + 'Rechts unten auf <b>Gas</b> drücken und los.'); return; }
  if (!save.seen.helfer && (neu.length < 2 || i > 1)) { vorstellen.helfer = true; $('boni').hidden = false; $('boni').classList.add('zeig'); hint(kopf + '<span class="neu">Neu: deine Power-Ups, links oben</span><span class="h4">' + Object.values(BONI).map(b => `<span>${b.bild}<b>${b.name}</b>${b.kurz}</span>`).join('') + `</span><small>Jedes wirkt einmal. Neue gibt es für deine Taler im Shop.<br>Höchstens ${MAX_BONI} je Fahrt, sonst ist der Highscore gesperrt. Gas geben, dann geht es los.</small>`); return; }
  hint(kopf + (gegner[0]?.id === 'gast' && !save.seen.gast ? '<span class="neu">Der Fremde fährt voraus</span><span>Bleib an seinem roten Licht dran. Stürzt du, wartet er auf dich.</span>' : '') + (neu.length ? '<span class="neu">Neu auf dieser Strecke</span>' + neu.map(a => `<span class="tipp">${U.warnBild(a)}<span><b>${TIPPS[a].name}</b>${TIPPS[a].text}</span></span>`).join('') + '<small>Gas geben, dann geht es los</small>' : 'Gas geben, dann läuft die Zeit'));
}
// ---------- Power-Ups ----------
function boniZeigen() { const e = $('boni'); e.innerHTML = Object.entries(BONI).map(([k, b]) => `<button data-b="${k}" class="${save.items[k] ? '' : 'leer'} ${(k === 'engel' && engel) || (k === 'magnet' && magnet) || (k === 'boost' && sim?.boost > 0) || (k === 'lupe' && wahlLupe > 0) ? 'aktiv' : ''}" aria-label="${b.name}, ${save.items[k] || 0} vorrätig">${b.bild}<i>${save.items[k] || 0}</i></button>`).join('') + `<span class="bz ${boni.length > MAX_BONI ? 'raus' : ''}">${boni.length > MAX_BONI ? 'Highscore für diese Fahrt gesperrt' : boni.length ? `${boni.length} von ${MAX_BONI} Power-Ups benutzt` : ''}</span>`; }
$('boni').addEventListener('pointerdown', e => { const b = e.target.closest('[data-b]'); if (b) { e.preventDefault(); A.unlock(); bonus(b.dataset.b); } });
function bonus(k) {
  if (mode !== 'run' && mode !== 'ready') return; const b = BONI[k]; if (!save.items[k]) { toast(`${b.name} ist aufgebraucht. Neu im Shop für ${b.preis} Taler`); return; }
  if ((k === 'engel' && engel) || (k === 'magnet' && magnet)) { toast(b.name + ' ist schon aktiv'); return; }
  if (mode === 'ready' && (k === 'boost' || k === 'lupe')) { toast('Erst losfahren, dann einsetzen'); return; }
  if (boni.length === MAX_BONI && !frage && !skipped) { anhalten(weiter => U.vierter(b, weiter), ja => { if (ja) { frage = 1; bonus(k); } }); return; } // hält das Spiel an und fragt, bevor die Fahrt aus der Wertung fällt
  save.items[k]--; boni.push(k); store(); A.play('bonus'); if (k === 'boost') { sim.boost = 1.5; A.play('boost'); } if (k === 'lupe') wahlLupe = 5; if (k === 'engel') engel = 1; if (k === 'magnet') { magnet = true; sim.magnet = 1; } toast(b.name + '!'); boniZeigen(); setTimeout(boniZeigen, 1600); setTimeout(boniZeigen, 9000);
}
function respawn() { cpFails = sim.cp === respawn.last ? cpFails : 0; respawn.last = sim.cp; const cp = sim.cp; sim = createSim(track, opts(cp)); if (magnet) sim.magnet = 1; R.bindSim(sim); prev = null; acc = 0; mode = 'run'; hint(''); hudInfo(true); }
function endAttempt() { base += sim.time; tot.crystals = new Set(sim.crystals); tot.flips += sim.flipsB + sim.flipsF; tot.wheelie = Math.max(tot.wheelie, sim.wheelieBest); tot.air = Math.max(tot.air, sim.airBest); tot.loops = (tot.loops || 0) + sim.loops; }
function reset() { if (mode === 'run') { faults++; cpFails++; endAttempt(); respawn(); } else if (mode === 'crash') respawn(); }
function skip() { if (mode !== 'crash') return; const n = sim.cp + 1; if (n >= track.checkpoints.length) return; skipped = true; sim.cp = n; cpFails = 0; respawn(); toast('Kontrollpunkt übersprungen'); }
function onCrash() { if (engel) { engel = 0; endAttempt(); respawn(); A.play('engel'); toast('Schutzengel! Der Sturz zählt nicht'); boniZeigen(); return; } faults++; cpFails = sim.cp === onCrash.cp ? cpFails + 1 : 1; onCrash.cp = sim.cp; endAttempt(); mode = 'crash'; crashT = 0; hudInfo(true); A.play('crash'); A.engine(false); lupe = .5; lupeStark = .4; }
const fremder = () => gegner[0]?.id === 'gast';
// Im Ziel wird gefeiert: Feuerwerk, Konfetti, Jubel und ein großes Wort im Bild
function onFinish() {
  mode = 'done'; finT = 0; platz = 1 + gegner.filter(g => g.fertig).length; endAttempt(); hint(''); $('toast').classList.remove('an'); if (fremder()) { save.seen.gast = 1; $('h-platz').hidden = true; }
  const l = limits(ti), t = save.tracks[ti], gold = !skipped && !faults && base <= l.gold, erst = gegner.length && platz === 1, best = !skipped && t?.time && base < t.time - .005, stolz = ti % 6 === 5 && !t?.medal, gross = gold || erst || stolz || (ghost && base < ghost.zeit);
  const wort = ghost ? (base < ghost.zeit ? 'Geist geschlagen!' : 'Im Ziel!') : erst ? (fremder() ? 'Vor ihm im Ziel!' : 'Sieg!') : gold ? 'Gold!' : 'Geschafft!', unter = [gegner.length && !fremder() ? platz + '. Platz' : '', best ? 'Neue Bestzeit' : '', !faults ? 'Ohne Sturz' : '', U.fmt(base)].filter(Boolean).slice(0, 3).join(' · ');
  $('sieg').innerHTML = `<b class="${gross ? 'gross' : ''}">${[...wort].map((c, i) => c === ' ' ? ' ' : `<i style="animation-delay:${i * 45}ms">${c}</i>`).join('')}</b><span>${unter}</span>`; $('sieg').hidden = false; pad.hidden = true; $('boni').hidden = true; ptr.clear(); sync(); for (const k in keys) keys[k] = 0;
  R.aktion.feier(track.finish, gross); A.play('finish'); A.play('fanfare'); for (const [ms, n] of [[250, 'juhu'], [500, 'jubel'], [1500, 'jubel'], [1900, 'juhu'], [2700, 'jubel']].concat(gross ? [[3300, 'juhu'], [3500, 'jubel']] : [])) setTimeout(() => { if (mode === 'done' || mode === 'menu') A.play(n); }, ms);
}
addEventListener('pointerdown', () => { if (mode === 'done' && finT > 2) finT = 9; });
function finish() {
  $('sieg').hidden = true; hudOn(false); const l = limits(ti), t = save.tracks[ti] || (save.tracks[ti] = { medal: 0, time: 0, crystals: [] }), first = !t.medal, time = Math.round(base * 100) / 100;
  let m = skipped ? 1 : time <= l.gold && faults === 0 ? 3 : time <= l.silver && faults <= 3 ? 2 : 1; const up = m > t.medal, best = !skipped && (!t.time || time < t.time); const newC = [...tot.crystals].filter(c => !t.crystals.includes(c));
  // Lohn, Posten für Posten. Stärkere Gegner (nach einer Medaille, nach Gold) bringen mehr, damit sich auch geschaffte Strecken lohnen
  const kraft = t.medal === 3 ? 2 : t.medal ? 1.5 : 1, lohn = [['Fahrt', 50]], plus = (n, w) => { if (w > 0) lohn.push([n, w]); }; plus('Kristalle', newC.length * 15); plus('Saltos', tot.flips * 10); let med = 0; for (let k = t.medal + 1; k <= m; k++) med += [0, 60, 80, 120][k]; plus(['', 'Bronze', 'Silber', 'Gold'][m], med); if (!skipped && !faults) plus('Ohne Sturz', 25); if (best && !first) plus('Neue Bestzeit', 40); const duell = ghost && { name: ghost.name, eigen: ghost.eigen, zeit: ghost.zeit, sieg: !skipped && time < ghost.zeit, geist: ghost }, prei = duell ? (duell.sieg ? 80 : 0) : fremder() ? (platz === 1 ? 100 : faults ? faults <= 3 ? 30 : 10 : 60) : gegner.length ? ([0, 60, 30, 10][platz] || 0) * kraft : 0; plus(duell ? 'Geist geschlagen' : fremder() ? (platz === 1 ? 'Vor ihm im Ziel' : 'Drangeblieben') : platz + '. Platz', prei); plus('Loopings', (tot.loops || 0) * 5); const coins = lohn.reduce((a, q) => a + q[1], 0); t.medal = Math.max(t.medal, m); if (best) { t.time = time; setGhost(ti, { time, n: save.fahrer || save.name, r: save.bike, rec }); } t.crystals.push(...newC); save.coins += coins; save.stats.flips += tot.flips; save.stats.runs++; save.stats.zeit += Math.round(time); save.stats.faults += faults;
  const r = { track: ti, time, faults, medal: m, best: best && !first, flips: tot.flips, wheelie: tot.wheelie, air: tot.air, beatVera: !skipped && l.vera > 0 && time < l.vera, coins, lohn, skipped, chest: +up + +(save.stats.runs % 5 === 0), stempel: save.stats.runs % 5 || 5, leer: [...new Set(boni)].filter(k => !save.items[k]), quests: [], newBike: null, gast: fremder(), jubel: $('sieg').querySelector('b')?.textContent || 'Geschafft!', platz: gegner.length ? platz : 0, von: gegner.length + 1, preis: prei, duell, boni: boni.length, loops: tot.loops || 0, gegner: gegner.map(g => ({ name: g.name, zeit: g.fertig ? g.zeit : 0, stuerze: g.stuerze })) }; const had = { ...save.owned };
  for (const q of (U.questList())) if (U.questOpen(q) && U.questState(q, r).ok) { save.quests[q.id] = 1; U.grant(q.reward); r.quests.push(q); } for (const b in save.owned) if (!had[b]) r.newBike = b; store(); mode = 'menu'; if (!skipped && boni.length <= MAX_BONI) r.eintrag = O.melden(ti, { name: save.fahrer || save.name, zeit: time, stuerze: faults, medaille: m, rad: save.bike, boni: boni.length, kristalle: t.crystals.length, saltos: tot.flips, rec }); U.result(r); if (r.quests.length) A.play('coin');
}
function anhalten(zeig, dann) { if (mode !== 'run' && mode !== 'ready' && mode !== 'crash') return; resumeMode = mode; mode = 'pause'; hudOn(false); $('toast').classList.remove('an'); zeig(w => { mode = resumeMode; hudOn(true); hudInfo(true); if (mode === 'ready') vorstellen(ti); if (mode === 'crash') crashT = 0; if (mode === 'run') { lupe = 1.1; lupeStark = tempo = .3; } dann?.(w); }); } // sanfter Wiedereinstieg: kurz langsam, bis die Finger wieder liegen
function doPause() { anhalten(weiter => U.pause(ti, weiter)); }
$('b-pause').onclick = doPause; $('b-back').onclick = reset;
document.addEventListener('visibilitychange', () => { if (document.hidden) { doPause(); A.suspend(true); } else A.suspend(false); });

let hc = ''; function hudInfo(force) {
  const t = base + (mode === 'run' ? sim.time : 0), p = Math.min(1, Math.max(0, (sim.chassis.getPosition().x - track.start.x) / track.length)); $('h-time').textContent = U.fmt(t); $('h-fill').style.width = p * 100 + '%';
  const g = ghostAt(ghost, t, true); $('h-ghost').hidden = !g; if (g) $('h-ghost').style.left = Math.min(1, Math.max(0, (g.x - track.start.x) / track.length)) * 100 + '%'; const k = sim.crystals.size + '|' + faults; if (force || k !== hc) { hc = k; $('h-crys').innerHTML = U.ICON.crys + sim.crystals.size; $('h-fault').innerHTML = U.ICON.fall + faults; }
  if (fremder()) { const d = gegner[0].x - sim.chassis.getPosition().x, e = $('h-platz'); if (mode !== 'done' && (force || !(hudInfo.f = (hudInfo.f || 0) + 1 & 15))) { e.innerHTML = d > -.5 ? `<b>${Math.max(0, Math.round(d))} m</b><small>hinter ihm</small>` : '<b>Vorn!</b>'; e.className = d > -.5 ? '' : 'erst'; } const m = $('h-g0'); m.hidden = false; m.classList.add('rot'); m.style.left = Math.min(1, Math.max(0, (gegner[0].x - track.start.x) / track.length)) * 100 + '%'; }
  else if (gegner.length) { $('h-g0').classList.remove('rot'); const x = sim.chassis.getPosition().x, pl = 1 + gegner.filter(e => e.fertig || e.x > x + .2).length, e = $('h-platz'); if (mode !== 'done' && (pl !== hudInfo.pl || force)) { hudInfo.pl = pl; e.innerHTML = `<small>Platz</small><b>${pl}</b><small>von ${gegner.length + 1}</small>`; e.className = pl === 1 ? 'erst' : ''; } gegner.forEach((q, i) => { const m = $('h-g' + i); m.hidden = false; m.style.left = Math.min(1, Math.max(0, (q.x - track.start.x) / track.length)) * 100 + '%'; }); } if (ghost && mode === 'run' && (force || !(hudInfo.n = (hudInfo.n || 0) + 1 & 15))) { const d = gBei(sim.chassis.getPosition().x) - t, e = $('h-platz'); e.innerHTML = `<b>${Math.abs(d).toFixed(1).replace('.', ',')}</b><small>${d >= 0 ? 'Sekunden vorn' : 'Sekunden zurück'}</small>`; e.className = d >= 0 ? 'erst' : ''; } $('h-platz').hidden = !gegner.length && !(ghost && mode !== 'ready'); for (let i = gegner.length; i < 2; i++) $('h-g' + i).hidden = true;
}
const TIPS = [[0, 'Vorderrad steigt? Links auf <b>vor</b> drücken.', s => s.rearOn && !s.frontOn && s.speed > 1.5], [0, 'In der Luft mit <b>zurück</b> und <b>vor</b> gerade halten.', s => s.airTime > 0.25], [1, 'Zu schnell? <b>Bremse</b>. Im Stand rollst du damit rückwärts und holst Anlauf.', s => s.time > 3]]; const tipped = {};
function snap(s = sim) { const f = b => { const p = b.getPosition(); return { x: p.x, y: p.y, a: b.getAngle() }; }; return { c: f(s.chassis), r: f(s.rear), f: f(s.front), rd: s.rider ? f(s.rider) : { x: 0, y: 0, a: 0 } }; }
// Kurzer Hinweis direkt vor dem Hindernis, bei den ersten beiden Malen
function vorwarnen(x) { if (warnBis && x > warnBis) hint(''); while (naechst.length && naechst[0].x < x - 6) naechst.shift(); const q = naechst[0]; if (!q || x < q.x) return; naechst.shift(); const k = 'tipp-' + q.a, n = save.seen[k] || 0; if (!TIPPS[q.a] || n >= 2 || vorwarnen.l === q.a + ti) return; vorwarnen.l = q.a + ti; save.seen[k] = n + 1; store(); hint(`<span class="tipp">${U.warnBild(q.a)}<span><b>${TIPPS[q.a].name}</b>${TIPPS[q.a].kurz}</span></span>`); warnBis = q.bis; hint.t = setTimeout(() => { if (mode === 'run') hint(''); }, 3000); }
const mixP = (a, b, k) => { const o = {}; for (const n in b) o[n] = { x: a[n].x + (b[n].x - a[n].x) * k, y: a[n].y + (b[n].y - a[n].y) * k, a: a[n].a + (b[n].a - a[n].a) * k }; return o; };
function events() {
  const nah = x => { const d = Math.abs(x - sim.chassis.getPosition().x); return Math.max(0, 1 - d / 26); };
  for (const e of sim.events.splice(0)) { R.event(e);
    if (e.t === 'boom') { A.play('boom', { v: (e.p || 1) * (e.fern ? .7 : 1), x: e.x - sim.chassis.getPosition().x }); continue; } if (e.t === 'warnung') { A.play('warn-' + e.art, { v: nah(e.x), dauer: e.dauer, kind: e.kind }); continue; } if (e.t === 'aufprall') { A.play('aufprall', { v: Math.min(1, e.v / 9) * nah(e.x), kind: e.kind, x: e.x - sim.chassis.getPosition().x }); continue; } if (e.t === 'bruch') { A.play('bruch', { v: nah(e.x), kind: e.kind }); continue; } if (e.t === 'riss') { A.play('riss', { v: nah(e.x) }); continue; } if (e.t === 'loop') { A.play('jubel'); toast('Looping!'); continue; }
    if (e.t === 'cp') { A.play('cp'); toast('Kontrollpunkt'); cpFails = 0; } else if (e.t === 'crystal') A.play('crystal'); else if (e.t === 'hit') A.play('hit', { v: Math.min(1, e.v / 420), boden: untergrund(sim) }); else if (e.t === 'crumble') A.play('crumble'); else if (e.t === 'funken') { A.play('funken'); toast('Schub!'); }
    else if (e.t === 'flip') { A.play('flip'); toast((e.n > 1 ? e.n + ' × ' : '') + (e.back ? 'Salto rückwärts!' : 'Salto vorwärts!')); } else if (e.t === 'wheelie') toast(`Hinterrad: ${e.m.toFixed(0)} Meter`); else if (e.t === 'air') toast(`${e.s.toFixed(1).replace('.', ',')} Sekunden in der Luft`); else if (e.t === 'crash') { onCrash(); return; } else if (e.t === 'finish') onFinish(); }
}
// Worauf rollt das Hinterrad gerade? Bestimmt das Rollgeräusch
function untergrund(S) { if (S.loop) return 'holz'; const r = S.rear.getPosition(); for (let c = S.rear.getContactList(); c; c = c.next) if (c.contact.isTouching()) { const o = c.other; if (o.getType() !== 'static') return 'holz'; } const p = track.pits.find(q => r.x > q.x1 - .4 && r.x < q.x2 + .4); if (p) return 'holz'; for (const s of track.solids) if (Math.abs(s.x - r.x) < s.w / 2 && r.y > s.y && r.y - s.y < s.h / 2 + .6 + Math.abs(Math.sin(s.a || 0)) * s.w) return 'holz'; const g = track.ground.find(q => r.x >= q.pts[0].x && r.x <= q.pts[q.pts.length - 1].x); return g?.ice ? 'eis' : ['gras', 'laub', 'kies', 'schnee', 'schnee'][track.land]; }
// ---------- Schleife ----------
let last = 0, slow = 0, fr = 0, autoQ = 'hoch';
function loop(now) {
  requestAnimationFrame(loop); let dt = Math.min(1 / 12, (now - last) / 1000 || 0.016); last = now;
  // Automatische Grafikstufe
  if (save.set.quality === 'auto' && mode === 'run') { fr++; if (dt > 0.024) slow++; if (fr > 180) { if (slow > 90 && autoQ !== 'niedrig') { autoQ = autoQ === 'hoch' ? 'mittel' : 'niedrig'; R.setQuality(autoQ); } fr = slow = 0; } }
  if (mode === 'garage') { demoT += dt; const s = snap(); R.frame(dt, s, null, { x: s.c.x + (innerWidth > innerHeight ? 1.5 : 0), y: s.c.y - (innerWidth > innerHeight ? 0.6 : 2.9), d: innerWidth > innerHeight ? 6.4 : 8.5 }); return; }
  // Während der Fahrt läuft alles in echter Geschwindigkeit. Langsamer nur mit dem Power-Up Zeitlupe, nach einem Sturz und kurz beim Weiterfahren nach einer Pause
  if (lupe > 0) lupe -= dt; if (wahlLupe > 0 && mode === 'run') wahlLupe -= dt; { const z = lupe > 0 ? lupeStark : wahlLupe > 0 ? .5 : 1; tempo += (z - tempo) * (1 - Math.exp(-dt * (z < tempo ? 16 : 5))); } const echt = dt; if (mode === 'run' || mode === 'crash' || mode === 'done') dt *= tempo;
  if (demo) { demoT += dt; const g = ghostAt(demo, demoT); if (!g) { demoT = 0; return; } spin = g.spin; const q = (p, a) => ({ x: g.x + p.x * Math.cos(g.a) - p.y * Math.sin(g.a), y: g.y + p.x * Math.sin(g.a) + p.y * Math.cos(g.a), a }), ra = g.a - g.lean * 0.6, pg = q(GEO.peg, 0); R.frame(dt, { c: g, r: q({ x: GEO.rear.x, y: GEO.rear.y + 0.08 }, spin), f: q({ x: GEO.front.x, y: GEO.front.y + 0.08 }, spin), rd: { x: pg.x - Math.sin(ra) * GEO.riderY, y: pg.y + Math.cos(ra) * GEO.riderY, a: ra } }, null, { x: g.x - (innerWidth > innerHeight ? 2.2 : 0.2), y: g.y + 0.4 }); return; }
  if (!sim || mode === 'menu' && !R.world) return;
  if (mode === 'ready') { readInput(); if (inp.gas > 0.1) { mode = 'run'; hint(''); if (vorstellen.helfer) { vorstellen.helfer = false; save.seen.helfer = 1; store(); } } }
  const moving = mode === 'run' || mode === 'crash' || mode === 'done';
  if (moving) {
    readInput(); acc += dt; while (acc >= DT) { acc -= DT; prev = snap(); if (gegner.length) { if (mode !== 'done') renn += DT; else renn += DT; const px = sim.chassis.getPosition().x; gegner.forEach((g, i) => { prevG[i] = g.neu ? null : snap(g.sim); g.neu = false; g.schritt(px, renn); }); } if (mode === 'run' && recN++ % 10 === 0) { const p = sim.chassis.getPosition(); rec.push(Math.round(p.x * 100), Math.round(p.y * 100), Math.round(sim.chassis.getAngle() * 100), Math.round(sim.lean * 50)); } window.__G.auto?.(inp, sim); sim.step(inp); if (sim.events.length) events(); }
    if (mode === 'run') { hudInfo(); vorwarnen(sim.chassis.getPosition().x); const v = Math.abs(sim.speed || 0); A.engine(true, Math.min(1.2, (v + sim.slip * 0.6) / 13), sim.throttle, save.bike, !sim.rearOn && !sim.frontOn); A.fahrt(v, sim.rearOn || sim.frontOn ? untergrund(sim) : null, sim.slip, sim.chassis.getPosition().x, tempo); for (const [n, t, f] of TIPS) if (n === ti && !U.doneTrack(n) && !tipped[t] && f(sim)) { tipped[t] = 1; hint(t); hint.t = setTimeout(() => { if (mode === 'run') hint(''); }, 3800); break; } }
    if (mode === 'crash') { A.fahrt(0, null, 0, sim.chassis.getPosition().x, tempo); const b = crashT; crashT += echt; if (b <= 0.4 && crashT > 0.4) hint(`${sim.crashReason === 'Absturz' ? 'Abgestürzt!' : sim.crashReason === 'Überrollt' ? 'Überrollt!' : 'Autsch!'} Tippen zum Weiterfahren`, cpFails >= 5 && sim.cp + 1 < track.checkpoints.length ? 'Zum nächsten Kontrollpunkt' : ''); }
    if (mode === 'done') { finT += dt; A.fahrt(Math.abs(sim.speed || 0), 'gras', 0, sim.chassis.getPosition().x, 1); if (finT > 4.4) finish(); }
  }
  if (moving && fremder()) { const g = gegner[0], d = g.x - sim.chassis.getPosition().x; A.summen(g.fertig && mode === 'done' ? 0 : Math.max(0, 1 - Math.abs(d) / 38), Math.abs(g.sim.speed || 0) * tempo, d); }
  if (moving && track.dyn.some(d => d.t === 'kugel')) { let k = 0; const x = sim.chassis.getPosition().x; for (const o of sim.objects) if (o.t === 'kugel' && o.da && !o.vorbei) k = Math.max(k, 1 - Math.abs(o.body.getPosition().x - x) / 16); A.grollen(k); }
  const cur = snap(); const p = prev && moving ? mixP(prev, cur, acc / DT) : cur; const uhr = base + (mode === 'run' || (mode === 'pause' && resumeMode === 'run') ? sim.time : mode === 'done' ? finT : 0); R.frame(mode === 'pause' ? 0 : dt, p, ghost && mode !== 'menu' ? ghostAt(ghost, uhr, true) : null, mode === 'done' || (mode === 'menu' && sim.finished && !demo) ? { x: Math.min(cur.c.x, track.finish.x + 5) + .6, y: track.finish.y + 1.5, d: 15.5 } : null, gegner.map((g, i) => { const c = snap(g.sim); return prevG[i] && moving ? mixP(prevG[i], c, acc / DT) : c; }), mode === 'run' ? Math.max(0, (Math.abs(sim.speed || 0) - 8) / 9) + (sim.boost > 0 ? .7 : 0) : 0);
}
// ---------- Schnittstelle für die Menüs ----------
const game = {
  toast, limits, fassungBereit, umschalten, start, nochmal: () => start(ti, ghost),
  demo() { hudOn(false); mode = 'menu'; const i = save.seen.vorspiel ? 33 : 5; if (demo !== GHOSTS[i]) { track = getTrack(i); demo = GHOSTS[i]; demoT = 2; R.setLook(look()); sim = createSim(track, opts(-1)); R.load(track, sim); } ghost = null; R.setGhost(null); gegner = []; A.umwelt(track.region); },
  menu() { hudOn(false); mode = 'menu'; ghost = null; gegner = []; }, region(r) { A.umwelt(r); },
  garage(b) { hudOn(false); demo = ghost = null; gegner = []; if (mode !== 'garage') { track = getTrack(0); R.setLook(look(b)); sim = createSim(track, {}); R.load(track, sim); R.camS.d = 6; mode = 'garage'; } else R.setLook(look(b)); },
  applySettings() { const s = save.set; document.documentElement.style.setProperty('--ks', s.size); pad.classList.toggle('swap', s.swap); R.setQuality(s.quality === 'auto' ? autoQ : s.quality); A.setVolumes({ umwelt: s.umwelt, motor: s.motor }); },
};
for (const b of btns) down[b.dataset.k] = false;
U.init(game); game.applySettings(); window.__G = { get mode() { return mode; }, get sim() { return sim; }, get gegner() { return gegner; }, bonus, inp, game, save, U };
document.fonts?.ready.finally?.(() => {}); R.ready.then(() => { U.title(); requestAnimationFrame(loop); }).catch(e => { console.error(e); $('load-t').textContent = 'Die Spieldateien konnten nicht geladen werden. Bitte die Seite neu laden.'; });
