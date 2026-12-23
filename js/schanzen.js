// Rosas Schanzen: Zusatzstrecken abseits des Weges, Nummern ab 100. Jede führt über einen großen Bau und hat einen einzigen Riesensprung.
// Für die Geschichte sind sie nicht nötig. Danach die langen Touren, Nummern ab 105.

const RAD = Math.PI / 180;
// Weg aus Neigungen: Liste [Länge, Neigung in Grad am Ende]. Dazwischen ändert sich die Neigung gleichmäßig, dadurch gibt es keine Knicke
const neigung = (von, L, schritt = .6) => { const pts = []; let w = von; for (const [l, z] of L) { const n = Math.max(1, Math.round(l / schritt)); for (let i = 1; i <= n; i++) pts.push([l / n, l / n * Math.tan((w + (z - w) * (i - .5) / n) * RAD)]); w = z; } return pts; };
const weg = (b, L, von = 0) => { for (const [dx, dy] of neigung(von, L)) b.p(b.x + dx, b.y + dy); return b; };
// Dieselbe Liste als Punkte für einen Bau
const dach = (L, von = 0) => { let h = 0; return neigung(von, L).map(([dx, dy]) => [dx, h += dy]); };

// Kristall: h Meter über dem Weg, dx Meter vom jetzigen Ende aus
const kristall = (b, dx, h) => { const x = b.x + dx, a = [...b.ground.flatMap(g => g.pts), ...b.pts], i = Math.max(1, a.findIndex(p => p.x >= x)), p = a[i - 1], q = a[i], k = Math.min(1, Math.max(0, (x - p.x) / ((q.x - p.x) || 1))); return b.c(dx, p.y + (q.y - p.y) * k + h - b.y); };

// Riesenschanze wie beim Skispringen: Abfahrt, Absprung, dahinter ein Hang, der immer steiler wird und dann weit ausläuft.
// So landet man bei jedem Tempo auf einer Schräge, die zur Flugbahn passt. Wer zu langsam ist, rollt einfach weiter.
// luecke: stattdessen beginnt der Hang erst hinter einem Abgrund. Ein Kristall hängt früh in der Flugbahn, dort sind alle Motorräder noch fast gleich hoch
function schanze(b, { ab, auf, hang, stufe = 1.4, luecke = 0 }) {
  weg(b, ab); weg(b, auf, ab.at(-1)[1]); const x = b.x, y = b.y; b.t.jumps.push({ von: b.halt, x, h: 3 }); b.kante = { x, y, luecke };
  if (luecke) b.gap(luecke, { dy: -stufe, d: 14, kind: 'abyss' }); else b.p(x + .25, y - stufe);
  return weg(b, hang, luecke ? hang[0][1] : -4);
}
const oben = (b, h = 2.1) => { b.t.crystals.push({ x: b.kante.x + 6, y: b.kante.y + h }); return b; }; // Kristall früh in der Flugbahn
const riese = (b, o) => { schanze(b, o); b.t.riese = b.kante; return oben(b, 2.6); };

// ---------- Bausteine der langen Touren: Fluss statt Hindernisse ----------
const auf = (b, l, g) => weg(b, [[4, g], [l, g], [4, 0]]), ab = (b, l, g) => weg(b, [[4, -g], [l, -g], [5, 0]]);
// Weiter Satz mit weicher Landung am Hang, etwa anderthalb Sekunden in der Luft. m: Größe
const satz = (b, m = 1, luecke = 0) => schanze(b, { ab: [[5, -24], [6 * m, -24], [7, 0]], auf: [[7, 27], [1, 27]], hang: [luecke ? [3, -20] : [5, -14], [9, -28], [14 * m, -30], [15, 0]], stufe: luecke ? 2 : 1, luecke });
// Kleiner Hüpfer ohne Grube: Wer zu langsam ist, rollt einfach darüber
const hupf = (b, l = 1) => schanze(b, { ab: [[1.5, 0]], auf: [[6 * l, 22], [.8, 22]], hang: [[4, -13], [8 * l, -24], [11, 0]], stufe: .5 });

export const SCHANZEN = [
  // Über die Heurampe auf zwei Scheunendächer, dann die lange Wiese hinunter
  { name: 'Scheunendach', region: 0, build: b => { b.flat(6).hill(9, 1).hill(8, .8).flat(3)
    .bau('scheune', dach([[2, 20], [9, 23], [1.6, -22], [6, -22], [1.6, 21], [4.5, 21], [1.6, -22], [6, -23], [3, 0]])); kristall(b, -23.2, 1.7); kristall(b, -9, 1.8); b.flat(2).slope(8, 1.6).cp();
    return riese(b, { ab: [[6, -30], [10, -30], [9, 0]], auf: [[9, 32], [1.2, 32]], hang: [[8, -16], [16, -34], [26, -38], [24, 0]] }).flat(3); } },
  // Bretter hinauf, über die Zacken des Sägedachs, die Holzrutsche hinunter
  { name: 'Sägedach', region: 1, build: b => { b.flat(7).hill(9, 1.1).flat(3); kristall(b, -7.5, 1.3);
    b.bau('saegehalle', [...dach([[2, 18], [7, 20], [2, 9]]), ...[0, 1, 2].flatMap(k => { const h = 3.55 + k * .15; return [[5, h + .9], [.15, h], [.6, h + .06]]; }), [2.4, 3.95], [1.4, 3.7], [1.8, 2.9], [2.4, 1.6], [2, .7], [1.8, .15], [1.6, 0]]); kristall(b, -19, 1.7); b.hill(9, 1).cp();
    return riese(b, { ab: [[6, -28], [4, -28], [4, -8], [4, -29], [5, -29], [9, 0]], auf: [[9, 31], [1.2, 31]], hang: [[8, -16], [16, -34], [26, -38], [24, 0]] }).flat(3); } },
  // Den Arm des großen Baggers hinauf und auf der anderen Seite wieder hinunter
  { name: 'Baggerarm', region: 2, build: b => { b.flat(8).hill(10, 1.2).flat(4); kristall(b, -9, 1.3);
    b.bau('bagger', dach([[3, 30], [9, 30], [4, 6], [3, 6], [4, -29], [6, -29], [4, 0]])); kristall(b, -15.5, 1.4); b.hill(9, -1.2).slope(8, 1.4).cp();
    return riese(b, { ab: [[5, -36], [9, -36], [9, 0]], auf: [[9, 35], [1.2, 35]], hang: [[7, -16], [15, -35], [28, -40], [25, 0]] }).flat(3); } },
  // Über das Deck des Dampfers, den der See festhält, und am Bug wieder hinunter
  { name: 'Dampfer im Eis', region: 3, build: b => { b.flat(7).ice().hill(10, .9).ice(false).flat(4)
    .bau('schiff', [...dach([[2, 18], [6, 19], [2, 0]]), [5, 2.5], [2.2, 3.5], [5, 3.5], [2, 2.5], [5, 2.6], [4, 3.1], [2, 3.2], [2, 2.6], [3, 1.5], [3, .45], [2, 0]]); kristall(b, -25.5, 1.3); kristall(b, -10.5, 1.6); b.flat(2).slope(8, 1.6).cp().ice();
    return riese(b, { ab: [[6, -31], [11, -31], [9, 0]], auf: [[9, 32], [1.2, 32]], hang: [[8, -16], [16, -34], [27, -38], [25, 0]] }).ice(false).flat(3); } },
  // Über die runde Kuppel, dann der größte Sprung von allen
  { name: 'Sternwarte', region: 4, build: b => { b.flat(7).rock(2.2, .45).flat(3).hill(9, 1.1).flat(3); kristall(b, -7.5, 1.3);
    b.bau('kuppel', dach([[2, 38], [3, 36], [12, -36], [3, -36], [2.4, 0]])); kristall(b, -11.4, 1.3); b.flat(2).slope(9, 2).cp();
    return riese(b, { ab: [[6, -33], [15, -33], [10, 0]], auf: [[10, 34], [1.4, 34]], hang: [[4, -26], [12, -36], [32, -40], [28, 0]], luecke: 12, stufe: 4 }).flat(3); } },
  // ---------- Lange Touren: über eine Minute reine Fahrt, dazwischen wenige Hindernisse. Alle paar Hügel ein Kontrollpunkt ----------
  { name: 'Große Talrunde', region: 0, tour: true, build: b => {
    b.flat(8).hill(10, 1.2).bumps(2, 9, .9); auf(b, 8, 13); ab(b, 7, 17).hill(11, 1.4).cp();
    b.bumps(2, 10, 1.2); kristall(b, -5, 1.4); b.slope(9, 2); hupf(b).hill(12, 1.6).slope(9, 1.8).cp();
    b.flat(4); satz(b).hill(11, 1.3); auf(b, 6, 14).cp();
    b.hill(9, 1).flat(4).rope(10).flat(4).hill(12, 1.7).flat(2).bau('scheune', dach([[2, 20], [9, 23], [1.6, -22], [6, -23], [3, 0]])); kristall(b, -8.5, 1.6); b.hill(10, 1.3).cp();
    ab(b, 7, 18).hill(9, 1.1).slope(9, 2).flat(4).loop(3).hill(10, 1.2).slope(9, -1.6).flat(2).faellt('ballen', { n: 2 }).hill(9, 1.1).cp();
    auf(b, 11, 15).bumps(2, 9, 1.1).pendel(6).flat(4).hill(12, 1.8).cp();
    b.flat(3); satz(b, 1.25); oben(b); b.hill(12, 1.6).flat(4); } },
  { name: 'Holzfällertour', region: 1, tour: true, build: b => {
    b.flat(8).bumps(3, 10, 1.1).slope(9, 2.2).flat(3).logs(2, .24, 4).hill(11, 1.5); ab(b, 6, 16).cp();
    b.hill(9, 1); auf(b, 7, 15); hupf(b, 1.1); oben(b, 1.7); b.hill(11, 1.4).seesaw(6, .7).flat(4).slope(9, -2).cp();
    b.flat(4); satz(b, 1.1).hill(11, 1.5); auf(b, 6, 15).cp();
    b.hill(9, 1).flat(3).bau('saegehalle', [...dach([[2, 18], [7, 20], [2, 9]]), ...[0, 1].flatMap(k => { const h = 3.55 + k * .15; return [[5, h + .9], [.15, h], [.6, h + .06]]; }), [2.4, 3.8], [1.4, 3.6], [1.8, 2.9], [2.4, 1.6], [2, .7], [1.8, .15], [1.6, 0]]); kristall(b, -19.5, 1.6); b.hill(11, 1.5); ab(b, 6, 16).cp();
    b.flat(10).baum(5).hill(10, 1.3).slope(9, -1.8).loop(3).hill(9, 1).cp();
    auf(b, 9, 15); satz(b, 1.2); oben(b); b.hill(11, 1.5).bumps(1, 9, .9).flat(4); } },
  { name: 'Kupferroute', region: 2, tour: true, build: b => {
    b.flat(9).hill(10, 1.3); auf(b, 9, 15).bumps(2, 9, 1); ab(b, 7, 18).hill(11, 1.6); kristall(b, -5.5, 1.4); b.cp();
    b.hill(10, 1.2).bumm(8, -9, 1.2).slope(9, 2.4).flat(2).kick(5, 1.4).gap(6, { dy: -1.2 }).land(8, 1.8).bumps(2, 9, 1).flat(4).crumble(7.5).flat(5).hill(11, 1.5).cp();
    b.flat(4); satz(b, 1.2).bumm(4, -9, 1.3).hill(12, 1.6).slope(9, 2.2).cp();
    auf(b, 7, 14).hill(10, 1.3).slope(10, -2.6).loop(3).loop(3).hill(11, 1.5).cp();
    b.hill(9, 1).flat(3).bau('bagger', dach([[3, 28], [6, 28], [4, 5], [3, 5], [4, -28], [4, -28], [4, 0]])); kristall(b, -13.5, 1.4); b.hill(11, 1.5).rock(1.8, .37).flat(4).rock(2, .45).hill(10, 1.2).cp();
    auf(b, 9, 15).bumps(2, 8, 1).flat(6).faellt('fels', { n: 2, ab: 3.6, takt: .7 }).hill(10, 1.2).slope(9, -2).hill(11, 1.6).cp();
    b.flat(4); satz(b, 1.3); oben(b); b.bumps(2, 10, 1.2).hill(12, 1.7).flat(4); } },
  { name: 'Rund um den See', region: 3, tour: true, build: b => {
    b.flat(8).hill(10, 1.2).bumps(2, 9, 1); ab(b, 7, 16).ice().hill(11, .9).slope(9, -1.2).ice(false).hill(10, 1.4); kristall(b, -5, 1.4); b.cp();
    auf(b, 10, 15).bumps(2, 9, 1.1).hill(12, 1.7); ab(b, 7, 17).cp();
    b.flat(4).rope(12, { kind: 'ice', reisst: 1 }).hill(11, 1.5).slope(9, 2.2); hupf(b, 1.15).bumps(2, 9, .9).cp();
    b.flat(4); satz(b, 1.15).ice().hill(12, .9).ice(false).slope(9, 2.4).cp();
    b.bumps(3, 9, 1.1).slope(9, -2.2).hill(12, 1.8).pendel(7, { kind: 'ice' }).flat(4).hill(10, 1.2).cp();
    b.hill(9, 1).flat(3).bau('schiff', [...dach([[2, 18], [6, 19], [2, 0]]), [5, 2.5], [2.2, 3.5], [5, 3.5], [2, 2.5], [4, 2.7], [3, 3], [2, 2.6], [3, 1.5], [3, .45], [2, 0]]); kristall(b, -21, 1.3); b.hill(11, 1.5).slope(9, 2).cp();
    ab(b, 8, 18).hill(10, 1.3).flat(4).loop(3.1).hill(11, 1.5); auf(b, 7, 14).cp();
    b.flat(5).bridge(9, { dy: .5, kind: 'ice' }).flat(4).hill(9, 1.1).hill(11, 1.5).slope(10, -2.6).bumps(2, 9, 1); auf(b, 8, 15).cp();
    b.flat(4); satz(b, 1.35); oben(b); b.hill(12, 1.6).bumps(2, 10, 1.1).flat(4); } },
  { name: 'Der lange Grat', region: 4, tour: true, build: b => {
    const t = { d: 14, kind: 'abyss' };
    b.flat(9).hill(10, 1.3).rock(2.2, .45).hill(9, 1.1); auf(b, 9, 16).bumps(2, 9, 1.1); ab(b, 7, 17).cp();
    b.hill(11, 1.5).slope(9, 2.2).flat(3).kick(5, 1.3).gap(4.6, { dy: -1.4, ...t }).land(9, 2.4).hill(12, 1.7); kristall(b, -6, 1.4); b.bumps(2, 9, 1).cp();
    auf(b, 12, 17).hill(10, 1.2).pendel(7, t).flat(4).hill(11, 1.5); ab(b, 8, 18).cp();
    b.flat(4); satz(b, 1.2).hill(12, 1.7).slope(9, 2.2).cp();
    auf(b, 9, 15).flat(4).stairs(3, 2.6, .18).hill(11, 1.4).hill(12, 1.8).slope(10, -3).flat(3).loop(3.2).cp();
    b.bumps(2, 9, 1.1).slope(9, 2.4).rope(13, { ...t, reisst: 1 }).flat(4).hill(12, 1.7); ab(b, 7, 17).cp();
    b.hill(9, 1).flat(3).bau('kuppel', dach([[2, 38], [3, 36], [12, -36], [3, -36], [2.4, 0]])); kristall(b, -11.4, 1.3); b.hill(11, 1.5); auf(b, 8, 15).hill(10, 1.2).cp();
    b.flat(5).crumble(7.5, { ...t }).flat(4).hill(12, 1.7).slope(10, -2.8).ice().hill(11, .9).ice(false).hill(12, 1.7).cp();
    auf(b, 12, 14).bumps(3, 9, 1.1); ab(b, 8, 18).kick(5, 1.4).gap(5.6, { dy: -1.4, ...t }).land(8, 2.2).cp();
    b.hill(10, 1.3).rock(2.2, .45).hill(12, 1.8); auf(b, 8, 16).bumps(2, 9, 1); ab(b, 7, 17).hill(10, 1.2).cp();
    b.flat(4); satz(b, 1.4, 5); oben(b); b.hill(12, 1.7).bumps(2, 10, 1.2).flat(4); } },
];
