// Spielablauf: Eingabe, Zeitschritt, Kontrollpunkte, Wertung
import { createSim, DT, GEO } from './physics.js';
import { getTrack } from './tracks.js';
import { createRenderer } from './render.js';
import { GHOSTS } from './ghosts.js';
import { save, loadSave, store, getGhost, setGhost } from './save.js';
import * as A from './audio.js';
import * as U from './ui.js';

// Offline-Speicher anmelden. Nur über https, damit beim Entwickeln auf localhost nie alte Dateien erscheinen.
if ('serviceWorker' in navigator && location.protocol === 'https:') { const an = () => { try { navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {}); } catch {} }; if (document.readyState === 'complete') an(); else addEventListener('load', an); }
try { navigator.storage?.persist?.().catch(() => {}); } catch {} // bittet das iPad, den Spielstand dauerhaft zu behalten

const $ = id => document.getElementById(id); loadSave(); A.setVolumes({ music: save.set.music, sfx: save.set.sfx });
const R = createRenderer($('c')); window.__R = R;
let mode = 'menu', sim = null, track = null, ti = 0, acc = 0, base = 0, faults = 0, crashT = 0, cpFails = 0, skipped = false, ghost = null, rec = [], recN = 0, tot = null, demoT = 0, demo = null, prev = null, resumeMode = 'run', finT = 0, spin = 0;
const inp = { gas: 0, brake: 0, lean: 0 }, keys = {}, ptr = new Map();

// ---------- Eingabe ----------
const pad = $('pad'), btns = [...pad.querySelectorAll('button')]; const down = {};
function hit(x, y) { let b = null, bd = 1e9; for (const e of btns) { const r = e.getBoundingClientRect(), m = 22; const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), d = Math.hypot(dx, dy); if (d < bd && d < m + 14) { bd = d; b = e; } } return b?.dataset.k; }
function sync() { for (const k in down) down[k] = false; for (const k of ptr.values()) if (k) down[k] = true; for (const b of btns) b.classList.toggle('an', !!down[b.dataset.k]); }
const press = () => { A.unlock(); if (mode === 'crash' && crashT > 0.4) respawn(); };
addEventListener('pointerdown', e => { if (pad.hidden || e.target.closest('#hud button,#ui *,#hint button')) return; e.preventDefault(); ptr.set(e.pointerId, hit(e.clientX, e.clientY)); sync(); press(); }, { passive: false });
addEventListener('pointermove', e => { if (ptr.has(e.pointerId)) { ptr.set(e.pointerId, hit(e.clientX, e.clientY)); sync(); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { A.unlock(); if (ptr.delete(e.pointerId)) sync(); });
for (const n of ['touchend', 'click']) addEventListener(n, () => A.unlock(), { passive: true });
addEventListener('touchmove', e => { if (!e.target.closest('.card,.panel,.map,textarea')) e.preventDefault(); }, { passive: false });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) addEventListener(n, e => { if (!e.target.closest?.('textarea,input')) e.preventDefault(); }, { passive: false });
const KM = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'back', KeyA: 'back', ArrowRight: 'fwd', KeyD: 'fwd' };
addEventListener('keydown', e => { if (e.target.closest?.('input,textarea')) return; if (KM[e.code] && !pad.hidden) { e.preventDefault(); if (!e.repeat) { keys[KM[e.code]] = 1; press(); } } if (e.repeat || pad.hidden) return; if (e.code === 'Escape' || e.code === 'KeyP') doPause(); if (e.code === 'Space' || e.code === 'KeyR') { e.preventDefault(); reset(); } });
addEventListener('keyup', e => { if (KM[e.code]) keys[KM[e.code]] = 0; });
function readInput() {
  let g = down.gas || keys.gas ? 1 : 0, b = down.brake || keys.brake ? 1 : 0, l = (down.fwd || keys.fwd ? 1 : 0) - (down.back || keys.back ? 1 : 0);
  for (const p of navigator.getGamepads?.() || []) if (p) { g = Math.max(g, p.buttons[7]?.value || 0, p.buttons[0]?.value || 0); b = Math.max(b, p.buttons[6]?.value || 0, p.buttons[1]?.value || 0); if (Math.abs(p.axes[0]) > 0.15) l = p.axes[0]; }
  inp.gas = g; inp.brake = b; inp.lean = l;
}

// ---------- Hilfen ----------
let tt; function toast(t) { const e = $('toast'); e.classList.remove('an'); void e.offsetWidth; e.textContent = t; e.classList.add('an'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('an'), 1600); }
function hint(t, btn) { $('hint').innerHTML = t ? `<div>${t}</div>${btn ? `<br><button class="btn" id="b-skip">${btn}</button>` : ''}` : ''; if (btn) $('b-skip').onclick = skip; }
const limits = i => { const g = GHOSTS[i]?.time; return g ? { vera: g, gold: Math.ceil(g * 1.4 + 3), silver: Math.ceil(g * 2 + 8) } : { vera: 0, gold: 60, silver: 100 }; };
const opts = cp => ({ bike: save.bike, up: save.up[save.bike], assist: save.set.assist ? 1 : 0, cp, crystals: tot?.crystals });
const look = b => ({ bike: b || save.bike, ...save.look });
function ghostAt(g, t) { if (!g) return null; const f = t * 12, i = Math.floor(f), n = g.rec.length / 4; if (i >= n - 1) return null; const k = f - i, a = i * 4, L = (o, s) => (g.rec[a + o] + (g.rec[a + 4 + o] - g.rec[a + o]) * k) / s; const p = { x: L(0, 100), y: L(1, 100), a: L(2, 100), lean: L(3, 50) }; p.spin = -p.x / 0.34; return p; }
function hudOn(v) { $('hud').hidden = !v; pad.hidden = !v; if (!v) { ptr.clear(); sync(); hint(''); for (const k in keys) keys[k] = 0; A.engine(false); } }

// ---------- Ablauf ----------
function start(i) {
  U.clear(); ti = i; track = getTrack(i); tot = { crystals: new Set(), flips: 0, wheelie: 0, air: 0 }; base = 0; faults = 0; cpFails = 0; skipped = false; rec = []; recN = 0; demo = null;
  R.setLook(look()); sim = createSim(track, opts(-1)); R.load(track, sim); prev = null; const own = getGhost(i), v = GHOSTS[i]; ghost = !save.set.ghost ? null : own && (!v || own.time < v.time) ? own : v || own; R.setGhost(!!ghost);
  mode = 'ready'; acc = 0; hudOn(true); A.music(track.region); hudInfo(true); toast(track.name); hint(i === 0 && !U.doneTrack(0) ? 'Rechts unten auf <b>Gas</b> drücken und los.' : 'Gas geben, dann läuft die Zeit');
}
function respawn() { cpFails = sim.cp === respawn.last ? cpFails : 0; respawn.last = sim.cp; const cp = sim.cp; sim = createSim(track, opts(cp)); R.bindSim(sim); prev = null; acc = 0; mode = 'run'; hint(''); hudInfo(true); }
function endAttempt() { base += sim.time; tot.crystals = new Set(sim.crystals); tot.flips += sim.flipsB + sim.flipsF; tot.wheelie = Math.max(tot.wheelie, sim.wheelieBest); tot.air = Math.max(tot.air, sim.airBest); }
function reset() { if (mode === 'run') { faults++; cpFails++; endAttempt(); respawn(); } else if (mode === 'crash') respawn(); }
function skip() { if (mode !== 'crash') return; const n = sim.cp + 1; if (n >= track.checkpoints.length) return; skipped = true; sim.cp = n; cpFails = 0; respawn(); toast('Kontrollpunkt übersprungen'); }
function onCrash() { faults++; cpFails = sim.cp === onCrash.cp ? cpFails + 1 : 1; onCrash.cp = sim.cp; endAttempt(); mode = 'crash'; crashT = 0; hudInfo(true); A.play('crash'); A.engine(false); }
function onFinish() { mode = 'done'; finT = 0; A.play('finish'); endAttempt(); }
function finish() {
  hudOn(false); const l = limits(ti), t = save.tracks[ti] || (save.tracks[ti] = { medal: 0, time: 0, crystals: [] }), first = !t.medal, time = Math.round(base * 100) / 100;
  let m = skipped ? 1 : time <= l.gold && faults === 0 ? 3 : time <= l.silver && faults <= 3 ? 2 : 1; const up = m > t.medal, best = !skipped && (!t.time || time < t.time); const newC = [...tot.crystals].filter(c => !t.crystals.includes(c));
  let coins = 40 + newC.length * 15 + tot.flips * 10; for (let k = t.medal + 1; k <= m; k++) coins += [0, 60, 80, 120][k]; t.medal = Math.max(t.medal, m); if (best) { t.time = time; setGhost(ti, { time, rec }); } t.crystals.push(...newC); save.coins += coins; save.stats.flips += tot.flips; save.stats.runs++; save.stats.faults += faults;
  const r = { track: ti, time, faults, medal: m, best: best && !first, flips: tot.flips, wheelie: tot.wheelie, air: tot.air, beatVera: !skipped && l.vera > 0 && time < l.vera, coins, skipped, chest: up, quests: [], newBike: null }; const had = { ...save.owned };
  for (const q of (U.questList())) if (U.questOpen(q) && U.questState(q, r).ok) { save.quests[q.id] = 1; U.grant(q.reward); r.quests.push(q); } for (const b in save.owned) if (!had[b]) r.newBike = b; store(); mode = 'menu'; U.result(r); if (r.quests.length) A.play('coin');
}
function doPause() { if (mode !== 'run' && mode !== 'ready' && mode !== 'crash') return; resumeMode = mode; mode = 'pause'; hudOn(false); U.pause(ti, () => { mode = resumeMode; hudOn(true); hudInfo(true); }); }
$('b-pause').onclick = doPause; $('b-back').onclick = reset;
document.addEventListener('visibilitychange', () => { if (document.hidden) { doPause(); A.suspend(true); } else A.suspend(false); });

let hc = ''; function hudInfo(force) {
  const t = base + (mode === 'run' ? sim.time : 0), p = Math.min(1, Math.max(0, (sim.chassis.getPosition().x - track.start.x) / track.length)); $('h-time').textContent = U.fmt(t); $('h-fill').style.width = p * 100 + '%';
  const g = ghostAt(ghost, t); $('h-ghost').hidden = !g; if (g) $('h-ghost').style.left = Math.min(1, Math.max(0, (g.x - track.start.x) / track.length)) * 100 + '%'; const k = sim.crystals.size + '|' + faults; if (force || k !== hc) { hc = k; $('h-crys').innerHTML = U.ICON.crys + sim.crystals.size; $('h-fault').innerHTML = U.ICON.fall + faults; }
}
const TIPS = [[0, 'Vorderrad steigt? Links auf <b>vor</b> drücken.', s => s.rearOn && !s.frontOn && s.speed > 1.5], [0, 'In der Luft mit <b>zurück</b> und <b>vor</b> gerade halten.', s => s.airTime > 0.25], [1, 'Zu schnell? <b>Bremse</b>. Im Stand rollst du damit rückwärts und holst Anlauf.', s => s.time > 3]]; const tipped = {};
function snap() { const f = b => { const p = b.getPosition(); return { x: p.x, y: p.y, a: b.getAngle() }; }; return { c: f(sim.chassis), r: f(sim.rear), f: f(sim.front), rd: sim.rider ? f(sim.rider) : { x: 0, y: 0, a: 0 } }; }
const mixP = (a, b, k) => { const o = {}; for (const n in b) o[n] = { x: a[n].x + (b[n].x - a[n].x) * k, y: a[n].y + (b[n].y - a[n].y) * k, a: a[n].a + (b[n].a - a[n].a) * k }; return o; };
function events() {
  for (const e of sim.events) { R.event(e);
    if (e.t === 'cp') { A.play('cp'); toast('Kontrollpunkt'); cpFails = 0; } else if (e.t === 'crystal') A.play('crystal'); else if (e.t === 'hit') A.play('hit', Math.min(1, e.v / 420)); else if (e.t === 'crumble') A.play('crumble');
    else if (e.t === 'flip') { A.play('flip'); toast((e.n > 1 ? e.n + ' × ' : '') + (e.back ? 'Salto rückwärts!' : 'Salto vorwärts!')); } else if (e.t === 'wheelie') toast(`Hinterrad: ${e.m.toFixed(0)} Meter`); else if (e.t === 'air') toast(`${e.s.toFixed(1).replace('.', ',')} Sekunden in der Luft`); else if (e.t === 'crash') onCrash(); else if (e.t === 'finish') onFinish(); }
  sim.events.length = 0;
}
// ---------- Schleife ----------
let last = 0, slow = 0, fr = 0, autoQ = 'hoch';
function loop(now) {
  requestAnimationFrame(loop); let dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  // Automatische Grafikstufe
  if (save.set.quality === 'auto' && mode === 'run') { fr++; if (dt > 0.024) slow++; if (fr > 180) { if (slow > 90 && autoQ !== 'niedrig') { autoQ = autoQ === 'hoch' ? 'mittel' : 'niedrig'; R.setQuality(autoQ); } fr = slow = 0; } }
  if (mode === 'garage') { demoT += dt; const s = snap(); R.frame(dt, s, null, { x: s.c.x + (innerWidth > innerHeight ? 1.5 : 0), y: s.c.y - (innerWidth > innerHeight ? 0.6 : 2.9), d: innerWidth > innerHeight ? 6.4 : 8.5 }); return; }
  if (demo) { demoT += dt; const g = ghostAt(demo, demoT); if (!g) { demoT = 0; return; } spin = g.spin; const q = (p, a) => ({ x: g.x + p.x * Math.cos(g.a) - p.y * Math.sin(g.a), y: g.y + p.x * Math.sin(g.a) + p.y * Math.cos(g.a), a }), ra = g.a - g.lean * 0.6, pg = q(GEO.peg, 0); R.frame(dt, { c: g, r: q({ x: GEO.rear.x, y: GEO.rear.y + 0.08 }, spin), f: q({ x: GEO.front.x, y: GEO.front.y + 0.08 }, spin), rd: { x: pg.x - Math.sin(ra) * GEO.riderY, y: pg.y + Math.cos(ra) * GEO.riderY, a: ra } }, null, { x: g.x - (innerWidth > innerHeight ? 2.2 : 0.2), y: g.y + 0.4 }); return; }
  if (!sim || mode === 'menu' && !R.world) return;
  if (mode === 'ready') { readInput(); if (inp.gas > 0.1) { mode = 'run'; hint(''); } }
  const moving = mode === 'run' || mode === 'crash' || mode === 'done';
  if (moving) {
    readInput(); acc += dt; while (acc >= DT) { acc -= DT; prev = snap(); if (mode === 'run' && recN++ % 10 === 0) { const p = sim.chassis.getPosition(); rec.push(Math.round(p.x * 100), Math.round(p.y * 100), Math.round(sim.chassis.getAngle() * 100), Math.round(sim.lean * 50)); } window.__G.auto?.(inp, sim); sim.step(inp); if (sim.events.length) events(); }
    if (mode === 'run') { hudInfo(); const v = Math.abs(sim.speed || 0); A.engine(true, Math.min(1.2, (v + sim.slip * 0.6) / 13), sim.throttle, save.bike); for (const [n, t, f] of TIPS) if (n === ti && !U.doneTrack(n) && !tipped[t] && f(sim)) { tipped[t] = 1; hint(t); clearTimeout(hint.t); hint.t = setTimeout(() => { if (mode === 'run') hint(''); }, 3800); break; } }
    if (mode === 'crash') { const b = crashT; crashT += dt; if (b <= 0.4 && crashT > 0.4) hint(`${sim.crashReason === 'Absturz' ? 'Abgestürzt!' : 'Autsch!'} Tippen zum Weiterfahren`, cpFails >= 5 && sim.cp + 1 < track.checkpoints.length ? 'Zum nächsten Kontrollpunkt' : ''); }
    if (mode === 'done') { finT += dt; if (finT > 1.7) finish(); }
  }
  const cur = snap(); const p = prev && moving ? mixP(prev, cur, acc / DT) : cur; const run = mode !== 'done' && mode !== 'menu'; R.frame(mode === 'pause' ? 0 : dt, p, ghost && run ? ghostAt(ghost, base + (mode === 'run' ? sim.time : 0)) : null, null);
}
// ---------- Schnittstelle für die Menüs ----------
const game = {
  toast, limits, start,
  demo() { hudOn(false); mode = 'menu'; if (!demo) { const i = 5; track = getTrack(i); demo = GHOSTS[i]; demoT = 2; R.setLook(look()); sim = createSim(track, opts(-1)); R.load(track, sim); R.setGhost(false); } A.music(0); },
  menu() { hudOn(false); mode = 'menu'; ghost = null; }, region(r) { A.music(r); },
  garage(b) { hudOn(false); demo = null; if (mode !== 'garage') { track = getTrack(0); R.setLook(look(b)); sim = createSim(track, {}); R.load(track, sim); R.setGhost(false); R.camS.d = 6; mode = 'garage'; } else R.setLook(look(b)); },
  applySettings() { const s = save.set; document.documentElement.style.setProperty('--ks', s.size); pad.classList.toggle('swap', s.swap); R.setQuality(s.quality === 'auto' ? autoQ : s.quality); A.setVolumes({ music: s.music, sfx: s.sfx }); },
};
for (const b of btns) down[b.dataset.k] = false;
U.init(game); game.applySettings(); window.__G = { get mode() { return mode; }, get sim() { return sim; }, inp, game, save, U };
document.fonts?.ready.finally?.(() => {}); R.ready.then(() => { U.title(); requestAnimationFrame(loop); }).catch(e => { console.error(e); $('load-t').textContent = 'Die Spieldateien konnten nicht geladen werden. Bitte die Seite neu laden.'; });
