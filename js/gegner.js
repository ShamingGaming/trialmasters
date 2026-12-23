// Gegner mit eigener Physik: Sie fahren in einer eigenen Welt derselben Strecke, stoßen also nie mit dem Spieler zusammen.
// Als Fahrplan dient eine aufgezeichnete Fahrt. Kräfte halten sie in der Nähe, Federung, Räder, Brücken und Stürze sind echt.
import { createSim, DT } from './physics.js';
import { GEMACH, FLOTT } from './mitfahrer.js';

export const FAHRER = {
  hedi: { name: 'Hedi', look: { bike: 'murmel', paint: 'gelb', suit: 'gelb', helmet: 'weiss' }, tempo: .8, patzer: 0 },
  vera: { name: 'Vera', look: { bike: 'falke', paint: 'gelb', suit: 'violett', helmet: 'rot' }, tempo: 1, patzer: .35 },
  toni: { name: 'Toni', look: { bike: 'gams', paint: 'gruen', suit: 'gruen', helmet: 'gelb' }, tempo: .88, patzer: .8 },
  resi: { name: 'Resi', look: { bike: 'murmel', paint: 'orange', suit: 'rot', helmet: 'orange' }, tempo: .92, patzer: .6 },
  xaver: { name: 'Xaver', look: { bike: 'wuehler', paint: 'blau', suit: 'tuerkis', helmet: 'blau' }, tempo: .84, patzer: 1.1 },
  // Der Fremde aus dem zweiten Teil: meist ein Stück voraus, stürzt nie und wartet, wenn der Spieler liegt. Seinen Namen kennt noch niemand
  gast: { name: 'Der Gast', look: { bike: 'falke', paint: 'schwarz', suit: 'schwarz', helmet: 'schwarz', gast: true }, tempo: 1, patzer: 0, gast: true },
  leni: { name: 'Leni', look: { bike: 'gams', paint: 'violett', suit: 'weiss', helmet: 'tuerkis' }, tempo: .95, patzer: .6 },
};
// Wer fährt wo mit? Vera an den Stellen, an denen sie in der Geschichte dabei ist
const PLAN = { 0: ['hedi'], 1: ['toni'], 2: ['toni', 'resi'], 5: ['vera', 'toni'], 11: ['vera', 'xaver'], 17: ['vera', 'leni'], 23: ['vera', 'resi'], 29: ['vera', 'hedi'] };
const REIHUM = ['toni', 'resi', 'xaver', 'leni'];
export const wer = i => i >= 30 ? ['gast'] : PLAN[i] || (i % 3 === 1 ? ['vera', REIHUM[i % 4]] : [REIHUM[i % 4], REIHUM[(i + 1 + i % 3) % 4]]);

const norm = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Aufgezeichnete Fahrt als weiche Kurve: Lage und Geschwindigkeit zur Zeit t
export function fahrplan(rec) {
  const n = rec.length / 4, g = (i, o) => rec[Math.max(0, Math.min(n - 1, i)) * 4 + o]; const kurve = (o, t, s) => { const f = t * 12, i = Math.floor(f), k = f - i, a = g(i - 1, o), b = g(i, o), c = g(i + 1, o), d = g(i + 2, o); const m1 = (c - a) / 2, m2 = (d - b) / 2, k2 = k * k, k3 = k2 * k; return [((2 * k3 - 3 * k2 + 1) * b + (k3 - 2 * k2 + k) * m1 + (-2 * k3 + 3 * k2) * c + (k3 - k2) * m2) / s, ((6 * k2 - 6 * k) * b + (3 * k2 - 4 * k + 1) * m1 + (-6 * k2 + 6 * k) * c + (3 * k2 - 2 * k) * m2) / s * 12]; };
  return { dauer: (n - 1) / 12, n, x: i => g(i, 0) / 100, y: i => g(i, 1) / 100, an(t) { const [x, vx] = kurve(0, t, 100), [y, vy] = kurve(1, t, 100), [a, w] = kurve(2, t, 100); return { x, y, a, vx, vy, w, lean: kurve(3, t, 50)[0] }; } };
}

// Wie stark fahren die Gegner? 0 = Strecke noch nie geschafft, 1 = geschafft, 2 = Gold. sieg: Aussicht, dass einer im Finale vorn sein will; von/bis: langsamste und
// schnellste Fahrt im Verhältnis zum Fahrplan; frust: so oft wirft ihn höchstens ein Fehler zurück, wenn er länger als geduld Sekunden zu weit vorn liegt; nach: so weit wechselt er vor und hinter den Spieler; rest: Rückstand im Ziel in Metern
const STUFEN = [{ plan: [GEMACH, FLOTT], sieg: .1, von: .36, bis: 1.4, frust: 4, geduld: 1.2, nach: 6, rest: 5 }, { plan: [GEMACH, FLOTT], sieg: .3, von: .5, bis: 1.5, frust: 2, geduld: 2, nach: 7, rest: 3.5 }, { plan: [FLOTT, FLOTT], sieg: .45, von: .72, bis: 1.2, frust: 1, geduld: 3, nach: 9, rest: 3 }];

// abstand: so weit voraus in Metern; am Ende lässt er den Spieler etwas näher heran
const GAST = { plan: [FLOTT, FLOTT], sieg: 1, von: 0, bis: 1.4, frust: 0, geduld: 99, nach: 0, rest: 0, abstand: 11 };

export function createGegner(track, id, plan, saat, nr = 0, stufe = 0) {
  const F = FAHRER[id], C = F.gast ? GAST : STUFEN[stufe] || STUFEN[0], r = rng(saat * 131 + nr * 17 + 7), vorn = r() < C.sieg * (F.patzer ? 1 : .6), auf = C.plan[+vorn][track.id], wege = auf ? fahrplan(auf) : plan; const e = { id, name: F.name, look: F.look, spur: nr ? -1.55 : -.82, sim: null, t: 0, k: 0, fertig: false, zeit: 0, stuerze: 0, x: track.start.x, sturz: 0, wackel: 0 };
  // Wo in der Aufzeichnung darf gebummelt werden? Nur am Boden und mit Abstand zu Sprüngen, Schluchten und Loopings. mind: so schnell muss er dort im Verhältnis zum Plan mindestens sein
  const frei = new Uint8Array(wege.n), mind = new Float32Array(wege.n); for (let i = 0; i < wege.n; i++) { const x = wege.x(i), y = wege.y(i); frei[i] = y - track.rideAt(x) < .95 && !track.pits.some(p => x > p.x1 - 5 && x < p.x2 + 2) && !(track.loops || []).some(l => x > l.x - l.r - 7 && x < l.x + l.r + 3) && !track.dyn.some(d => d.t === 'seesaw' && Math.abs(d.x - x) < 6) ? 1 : 0; }
  const faellt = i => (wege.y(i + 1) - 2 * wege.y(i) + wege.y(i - 1)) * 144 < -5; for (let i = 1; i < wege.n - 1; i++) if (frei[i] && faellt(i) && (faellt(i + 1) || faellt(i - 1))) mind[i] = .8;
  for (let i = 0; i < wege.n; i++) if (!frei[i]) { mind[i] = 1; for (let k = Math.max(0, i - 3); k < i; k++) mind[k] = 1; }
  // Vor solchen Stellen rechtzeitig und sanft schneller werden
  for (let i = wege.n - 2; i >= 0; i--) { const dx = Math.max(0, wege.x(i + 1) - wege.x(i)), v1 = mind[i + 1] * Math.max(0, wege.x(Math.min(wege.n - 1, i + 2)) - wege.x(i + 1)) * 12, v0 = dx * 12; if (v0 > .5 && v1 > 0) mind[i] = Math.max(mind[i], Math.min(1, Math.sqrt(Math.max(0, v1 * v1 - 2 * 6 * dx)) / v0)); }
  // Patzer: Stellen, an denen dieser Fahrer stürzen kann, immer nur auf freier Strecke
  const patzer = []; track.checkpoints.forEach((c, k) => { if (r() < F.patzer * .34 && patzer.length < 2) { const bis = track.checkpoints[k + 1]?.x ?? track.finish.x - 12; const kand = []; for (let i = 0; i < wege.n; i++) if (frei[i] && wege.x(i) > c.x + 7 && wege.x(i) < bis - 6) kand.push(i); if (kand.length) patzer.push(kand[Math.floor(r() * kand.length)] / 12); } });
  const cpZeit = c => { for (let i = 0; i < wege.n; i++) if (wege.x(i) >= c.x) return i / 12; return 0; };
  // Drehbuch: Unterwegs wechselt die Führung, im letzten Drittel entscheidet sich, ob er vorn sein will oder sich einholen lässt
  const lang = track.finish.x - track.start.x, takt = 15 + r() * 9, phase = r() * 6.283 + nr * 2.6, halte = (F.gast && track.wartet || []).map(x => ({ x, t: 0 })), ende = vorn ? 4 + r() * 5 : -C.rest - r() * 5; let vs = 4, lp = track.start.x, weitVorn = 0, frust = C.frust, nachschub = 5, ruhe = 0, pech = 0, pechX = -99; // pech: zum zweiten Mal an derselben Stelle gestürzt, dann hilft ihm das Glück
 
  // Nach einem Sturz rollt er im Schwung des Plans durch den Kontrollpunkt
  let k = 1; function setzen(cp) { e.sim = createSim(track, { bike: F.look.bike, cp, assist: 1, statist: true }); if (F.gast) e.sim.heil = true; e.t = cp < 0 ? 0 : cpZeit(track.checkpoints[cp]); e.sturz = 0; k = 1; ruhe = 4; if (cp >= 0) versetzen(wege.an(e.t)); } setzen(-1); ruhe = 5;
  e.patzer = patzer; e.dauer = wege.dauer; e.mind = () => mind[Math.min(wege.n - 1, Math.floor(e.t * 12))];
  // px: Ort des Spielers. Danach richtet sich, wie eilig es der Gegner hat
  e.schritt = function (px, spielt) {
    e.sim.uhr = e.t; // seine Gondeln laufen nach der Zeit des Fahrplans, sonst wären sie beim Einsteigen woanders
    const S = e.sim, rf = wege.an(Math.min(e.t, wege.dauer)); const p = S.chassis.getPosition(); e.x = p.x; if (e.t > wege.dauer) { rf.x += (e.t - wege.dauer) * 5; rf.vx = 5; } const dp = px - lp; lp = px; if (dp < -3 && frust < C.frust && nachschub > 0) { frust++; nachschub--; } // stürzt der Spieler, darf auch der Gegner öfter patzen
    if (Math.abs(dp) < .3) vs += (Math.max(0, dp) / DT - vs) * DT * .5;
    if (S.crashed) { e.sturz += DT; S.step({}); S.events.length = 0; if (e.sturz > 1.9) { const x = p.x; pech = Math.abs(x - pechX) < 8 ? pech + 1 : 0; pechX = x; setzen(S.cp); if (pech > 0) e.sim.heil = true; e.neu = true; } return; }
    if (S.finished) { if (!e.fertig) { e.fertig = true; e.zeit = spielt; } S.step({}); S.events.length = 0; return; }
    const i = Math.min(wege.n - 1, Math.floor(e.t * 12)), vor = p.x - px, weit = (px - track.start.x) / lang, u = clamp((weit - .66) / .2, 0, 1); let s = 1; ruhe -= DT;
    if (F.gast) s = folgen(px, vor, rf, spielt); else if (weit < .995) {
      const wunsch = C.nach * Math.sin(spielt / takt * 6.283 + phase) * (1 - u) + ende * u, v = vs + (wunsch - vor) * .5, plan = Math.max(1.2, rf.vx), fern = vor > 25, sicht = fern ? .5 : 2.4;
      s = clamp(Math.max(v, sicht) / plan, fern ? C.von * .4 : C.von, C.bis * (.5 + .5 * F.tempo));
    }
    s = mind[i] >= 1 ? 1 : Math.max(s, mind[i]); let brems = 1.6;
    // Was gerade fällt, kippt oder gleich gesprengt wird, wartet er ab wie ein Mensch
    for (const o of S.objects) if (!o.vorbei && (o.t === 'fall' || o.t === 'spreng' || o.t === 'klapp') && !(o.t === 'fall' && !o.life && o.boden > 1)) { const rest = (o.t === 'klapp' ? o.x - o.w : o.x) - (o.t === 'spreng' ? 5.5 : 3) - p.x; if (rest > -1.5 && rest < 14) { const m = Math.sqrt(Math.max(0, rest) * 6) / Math.max(1.2, rf.vx); if (m < s) { s = m; brems = 9; } } }
    k += (s - k) * DT * (brems > 2 ? brems : mind[i] >= 1 ? 7 : s > k ? 2.4 : 1.6); e.k = k; e.t += DT * k;
    // Fehler: die eigenen, und der Übermut, wenn er dem Spieler davonfährt
    if (frei[i] && ruhe < 0) { weitVorn = vor > (weit > .75 ? 5 : 14) ? weitVorn + DT : 0; if (patzer.length && e.t > patzer[0] && Math.abs(vor) < 26) { patzer.shift(); e.wackel = .75; S.heil = false; } else if (frust > 0 && !vorn && weitVorn > C.geduld) { frust--; weitVorn = 0; e.wackel = .75; S.heil = false; } }
    const q = { gas: rf.vx > .6 && !(F.gast && k < .15) && rf.vx * k > (S.speed || 0) - 1 ? .75 : 0, brake: 0, lean: clamp(rf.lean, -1, 1) };
    if (e.wackel > 0) { // verreißt es: Vollgas und Gewicht nach hinten, bis er liegt
      e.wackel -= DT; const w = S.chassis.getAngularVelocity(), m = 34; S.chassis.applyTorque((5.2 - w) * m * 8, true); q.gas = 1; q.lean = -1; S.step(q); S.events.length = 0; if (e.wackel <= 0 && !S.crashed) e.wackel = .2; if (S.crashed) { e.stuerze++; e.wackel = 0; } return;
    }
    const v = S.chassis.getLinearVelocity(), dx = rf.x - p.x, dy = rf.y - p.y, d = Math.hypot(dx, dy); e.ab = d;
    if (d > 2.4) { e.weg = (e.weg || 0) + DT; if (e.weg > .5) { versetzen(rf); e.weg = 0; } } else e.weg = 0;
    const ax = clamp(dx * 46 + (rf.vx * k - v.x) * 11, -34, 34), ay = clamp(dy * 34 + (rf.vy * k - v.y) * 8, -26, 30); for (const b of [S.chassis, S.rear, S.front, S.rider]) if (b) b.applyForceToCenter({ x: ax * b.getMass(), y: ay * b.getMass() }, true);
    S.chassis.applyTorque(clamp(norm(rf.a - S.chassis.getAngle()) * 95 + (rf.w * k - S.chassis.getAngularVelocity()) * 17, -160, 160) * 26, true);
    S.step(q); S.events.length = 0; if (S.crashed) e.stuerze++;
  };
  // Der Fremde: hält Abstand, bleibt stehen, wenn der Spieler zurückfällt, und schaut an einer Stelle eine Weile hinunter
  function folgen(px, vor, rf, spielt) {
    const h = halte[0]; if (h && e.x > h.x - 2.2) { h.t += DT; e.schaut = true; if ((px > h.x - 5 && h.t > 1.5) || h.t > 14 || px > h.x) { halte.shift(); e.schaut = false; } else return 0; }
    const wunsch = C.abstand + 2.5 * Math.sin(spielt / 7), v = vs + (wunsch - vor) * .55; return clamp((vor > wunsch + 9 ? 0 : Math.max(0, v)) / Math.max(1.2, rf.vx), 0, vor < 4 ? C.bis + .15 : C.bis);
  }
  function versetzen(rf) { const S = e.sim, p = S.chassis.getPosition(), x0 = p.x, y0 = p.y, da = norm(rf.a - S.chassis.getAngle()), c = Math.cos(da), n = Math.sin(da); for (const b of [S.chassis, S.rear, S.front, S.rider]) if (b) { const q = b.getPosition(), dx = q.x - x0, dy = q.y - y0; b.setTransform({ x: rf.x + dx * c - dy * n, y: rf.y + dx * n + dy * c }, b.getAngle() + da); b.setLinearVelocity({ x: rf.vx, y: rf.vy }); b.setAngularVelocity(0); } }
  return e;
}
