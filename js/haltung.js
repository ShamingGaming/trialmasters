// Haltung des Fahrers, gemeinsam für Bild und Sturzerkennung: Was man sieht, ist auch das, was den Boden berührt.
// Der Körper in der Physik ist nur ein starres Gewicht; damit die Hände am Lenker bleiben,
// beugt er sich beim Zurücklehnen in der Hüfte nach vorn, so wie es Trialfahrer tun.
// Punkte am Rahmen (lokal zum Rahmenkörper), werden auch von der Grafik benutzt
export const GEO = {
  rear: { x: -0.66, y: -0.36 }, front: { x: 0.68, y: -0.36 },
  peg: { x: -0.04, y: -0.16 }, grip: { x: 0.38, y: 0.56 },
  riderY: 0.66,                                   // Schwerpunkt Fahrer über Fußraste
  hip: { x: -0.24, y: -0.02 }, shoulder: { x: 0.10, y: 0.40 }, head: { x: 0.18, y: 0.66 },
};
export const ARM = [.31, .30], BEIN = [.44, .43], GRIFF = { x: .381, y: .559 };
const REICH = ARM[0] + ARM[1] - .015, RUMPF = Math.hypot(GEO.shoulder.x - GEO.hip.x, GEO.shoulder.y - GEO.hip.y);
export const L2 = (b, p) => { const c = Math.cos(b.a), s = Math.sin(b.a); return { x: b.x + p.x * c - p.y * s, y: b.y + p.x * s + p.y * c }; };
// Hält Glieder zusammen: setzt b im Abstand l von a, Richtung bleibt
const kette = (a, b, l) => { const x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || 1e-3; b.x = a.x + x / d * l; b.y = a.y + y / d * l; };
export function zusammenhalten(p) { const h = { x: p.hd.x - p.sh.x, y: p.hd.y - p.sh.y }; kette(p.hip, p.sh, RUMPF); p.hd.x = p.sh.x + h.x; p.hd.y = p.sh.y + h.y; kette(p.sh, p.hd, .234); kette(p.sh, p.elb, ARM[0]); kette(p.elb, p.hand, ARM[1]); kette(p.hip, p.knee, BEIN[0]); kette(p.knee, p.foot, BEIN[1]); }
const norm = a => Math.atan2(Math.sin(a), Math.cos(a));
export function haltung(c, rd) {
  const hip = L2(rd, GEO.hip), sh = L2(rd, GEO.shoulder), hand = L2(c, GRIFF), foot = L2(c, { x: GEO.peg.x + .01, y: GEO.peg.y + .035 });
  // Weit hinten hebt sich das Gesäß über das Heck
  const up = .15 * Math.max(0, Math.min(1, norm(rd.a - c.a) / .72)), ux = -Math.sin(c.a) * up, uy = Math.cos(c.a) * up; hip.x += ux; hip.y += uy; sh.x += ux; sh.y += uy;
  let beuge = 0;
  if (Math.hypot(sh.x - hand.x, sh.y - hand.y) > REICH) {
    let ex = hand.x - hip.x, ey = hand.y - hip.y, E = Math.hypot(ex, ey); const zu = E - (RUMPF + REICH) + .004; if (zu > 0) { hip.x += ex / E * zu; hip.y += ey / E * zu; ex = hand.x - hip.x; ey = hand.y - hip.y; E -= zu; }
    const w = Math.atan2(ey, ex) + Math.acos(Math.max(-1, Math.min(1, (RUMPF * RUMPF + E * E - REICH * REICH) / (2 * RUMPF * E)))); beuge = norm(w - Math.atan2(sh.y - hip.y, sh.x - hip.x)); sh.x = hip.x + Math.cos(w) * RUMPF; sh.y = hip.y + Math.sin(w) * RUMPF;
  }
  const hd = L2({ x: sh.x, y: sh.y, a: rd.a + beuge * .85 }, { x: (GEO.head.x - GEO.shoulder.x) * .86, y: (GEO.head.y - GEO.shoulder.y) * .86 }); // Helm sitzt am Kragen auf
  return { hip, sh, hd, hand, foot, ha: rd.a * .55 + c.a * .45 - .04 + beuge * .4 };
}

// ---------- Berührung ----------
// Kreise am sichtbaren Körper, einen Hauch kleiner als gezeichnet (geprüft mit tests/umriss.mjs): Ein Sturz ohne sichtbare Berührung
// ist damit ausgeschlossen, und nichts taucht sichtbar ein. o: 0 am Kopf, 1 am Rumpf; Lage im jeweiligen Körperteil; t: Teil im Modell
const KREISE = [
  { o: 0, x: -.012, y: .012, r: .163, n: 'Kopf', t: 'Helm' }, { o: 0, x: .105, y: -.068, r: .082, n: 'Kopf', t: 'Helm' }, { o: 0, x: .19, y: .125, r: .012, n: 'Kopf', t: 'Schirm' },
  { o: 1, x: .02, y: .49, r: .10, n: 'Körper', t: 'Rumpf' }, { o: 1, x: .02, y: .27, r: .105, n: 'Körper', t: 'Rumpf' }, { o: 1, x: -.006, y: -.006, r: .131, n: 'Körper', t: 'Becken' },
  { o: 1, x: -.235, y: .385, r: .087, n: 'Körper', t: 'Rucksack' }, { o: 1, x: -.235, y: .25, r: .086, n: 'Körper', t: 'Rucksack' },
];
export function koerper(h, assist) {
  const ta = Math.atan2(h.sh.y - h.hip.y, h.sh.x - h.hip.x) - Math.PI / 2, k = assist ? .02 : 0, c0 = Math.cos(h.ha), s0 = Math.sin(h.ha), c1 = Math.cos(ta), s1 = Math.sin(ta);
  return KREISE.map(q => { const c = q.o ? c1 : c0, s = q.o ? s1 : s0, p = q.o ? h.hip : h.hd; return { x: p.x + q.x * c - q.y * s, y: p.y + q.x * s + q.y * c, r: Math.max(.01, q.r - k), n: q.n, t: q.t }; });
}
// Abstand Punkt zu Strecke
const strecke = (px, py, a, b) => { const x = b.x - a.x, y = b.y - a.y, t = Math.max(0, Math.min(1, ((px - a.x) * x + (py - a.y) * y) / (x * x + y * y || 1))); return Math.hypot(px - a.x - x * t, py - a.y - y * t); };
// Abstand eines Punkts zu einer Form im Weltkoordinatensystem; innen negativ. Ab 'nah' wird nicht genauer gerechnet.
export function abstand(fx, px, py, nah = 1) {
  const s = fx.getShape(), p = fx.getBody().getLocalPoint({ x: px, y: py }), t = s.getType();
  if (t === 'circle') { const c = s.getCenter(); return Math.hypot(p.x - c.x, p.y - c.y) - s.getRadius(); }
  const v = s.m_vertices, n = t === 'chain' ? v.length - 1 : v.length; let d = nah, innen = t === 'polygon';
  for (let i = 0; i < n; i++) { const a = v[i], b = v[(i + 1) % v.length];
    if (innen && (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) < 0) innen = false;
    if ((a.x < p.x - d && b.x < p.x - d) || (a.x > p.x + d && b.x > p.x + d) || (a.y < p.y - d && b.y < p.y - d) || (a.y > p.y + d && b.y > p.y + d)) continue; d = Math.min(d, strecke(p.x, p.y, a, b)); }
  return innen ? -d : d;
}
