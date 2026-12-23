// Streckenbaukasten und alle Strecken. Alles in Metern, y nach oben.
import { SCHANZEN } from './schanzen.js';
class Builder {
  constructor() {
    this.x = 0; this.y = 0; this.pts = []; this.ground = []; this.isIce = false;
    this.t = { solids: [], dyn: [], checkpoints: [], crystals: [], pits: [], deco: [], jumps: [], loops: [], bauten: [] }; this.halt = -3.5; this.schnell = -99; // schnell: Ende des letzten Loopings, dort kommt man mit viel Tempo heraus. halt: Ende des letzten Hindernisses, das zum Bremsen oder Anhalten zwingt
    this.p(-14, 7); this.p(-9, 6.5); this.p(-8.6, 0); this.p(0, 0); this.t.start = { x: -3.5, y: 0 };
  }
  p(x, y) { this.pts.push({ x, y }); this.x = x; this.y = y; return this; }
  curve(l, f, n) { const x0 = this.x, y0 = this.y; n = n || Math.max(3, Math.ceil(l / 0.55)); for (let i = 1; i <= n; i++) this.p(x0 + l * i / n, y0 + f(i / n)); return this; }
  flat(l) { return this.p(this.x + l, this.y); }
  slope(l, h) { return this.curve(l, t => h * t * t * (3 - 2 * t)); }
  hill(l, h) { return this.curve(l, t => h * (0.5 - 0.5 * Math.cos(t * 2 * Math.PI))); }
  ramp(l, h) { return this.p(this.x + l, this.y + h); }
  // Schanze: wird steiler. Nach einem Kontrollpunkt immer genug Anlauf aus dem Stand.
  kick(l, h) { const cp = this.t.checkpoints.at(-1), need = h >= 1.7 ? 20 : h >= 1.3 ? 15 : 10, run = this.x - (cp ? cp.x : -3.5); if (run < need) this.flat(need - run); this.t.jumps.push({ von: this.halt, x: this.x + l, h }); return this.curve(l, t => h * t * t); }
  land(l, h) { return this.curve(l, t => -h * (1 - (1 - t) * (1 - t))); } // Landung: läuft aus
  step(h) { return this.p(this.x + 0.06, this.y + h); }
  bumps(n, l, h) { for (let i = 0; i < n; i++) this.hill(l, h); return this; }
  stairs(n, w, h) { for (let i = 0; i < n; i++) { this.step(h); this.flat(w); } return this; }
  rock(w, h) { return this.curve(w, t => h * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), 8); }
  gap(w, o = {}) {
    const d = o.d ?? 5.6, x1 = this.x, y1 = this.y, y2 = y1 + (o.dy || 0), b = Math.min(y1, y2) - d;
    this.p(x1 + 0.25, y1 - 0.5); this.p(x1 + 0.55, b); this.p(x1 + w - 0.55, b); this.p(x1 + w - 0.25, y2 - 0.5); this.p(x1 + w, y2);
    this.t.pits.push({ x1: x1 + 0.3, x2: x1 + w - 0.3, y: b + 2.2, kind: o.kind || 'water', bottom: b });
    return this;
  }
  // Übergänge über Schluchten
  over(w, o, make) { const x1 = this.x, y1 = this.y; this.gap(w, o); make(x1, y1, this.x, this.y); return this; }
  bridge(w, o = {}) { return this.over(w, o, (x1, y1, x2, y2) => this.solid({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 0.11, w: Math.hypot(x2 - x1, y2 - y1) + 0.5, h: 0.22, a: Math.atan2(y2 - y1, x2 - x1), kind: 'deck' })); }
  rope(w, o = {}) { return this.over(w, o, (x1, y1, x2, y2) => this.t.dyn.push({ t: 'rope', x1, y1: y1 - 0.07, x2, y2: y2 - 0.07, n: Math.round(w / 0.8), sag: o.sag ?? w * 0.05, reisst: o.reisst || 0 })); }
  crumble(w, o = {}) { return this.over(w, o, (x1, y1, x2, y2) => { const n = Math.round(w / 1.5), dx = (x2 - x1) / n; for (let i = 0; i < n; i++) this.t.dyn.push({ t: 'crumble', i, x: x1 + dx * (i + 0.5), y: y1 + (y2 - y1) * (i + 0.5) / n - 0.1, w: dx, h: 0.2, a: Math.atan2(y2 - y1, x2 - x1), delay: o.delay ?? 0.6 }); }); }
  posts(w, n, o = {}) { return this.over(w, o, (x1, y1, x2) => { const pw = Math.max(o.pw ?? 1.6, (x2 - x1 - (n + 1) * (o.g ?? 0.58)) / n), g = (x2 - x1 - n * pw) / (n + 1); for (let i = 0; i < n; i++) { const px = x1 + g + pw / 2 + i * (pw + g), h = (o.hs || [0])[i % (o.hs || [0]).length]; this.solid({ x: px, y: y1 + h - 4, w: pw, h: 8, kind: 'post' }); } }); }
  // Gondel. Vom Kontrollpunkt aus kommt sie etwa dann an, wenn man selbst am Rand steht, damit niemand lange warten muss
  lift(w, lw, o) { const von = this.halt, cp = this.t.checkpoints.at(-1)?.x ?? -3.5, fahrt = (o.T || 6) * 0.295, halt = o.halt ?? 3.6, T = 2 * (fahrt + halt), ph = 1 - ((2.9 + (this.x - cp) / 5.5 + (von > cp ? 1 : 0) + (o.spaet || 0)) / T) % 1; return this.over(w, o, (x1, y1) => this.t.dyn.push({ t: 'lift', von, x: x1 + (o.ox ?? lw / 2 + 0.15), y: y1 - 0.12 + (o.oy || 0), w: lw, dx: o.dx || 0, dy: o.rise || 0, fahrt, halt, ph })); }
  // Steg an vier Seilen, schwingt beim Befahren
  pendel(w, o = {}) { return this.over(w, o, (x1, y1, x2) => this.t.dyn.push({ t: 'pendel', x: (x1 + x2) / 2, y: y1 - 0.09, w: w - 0.5, h: o.h || 3.6 })); }
  // Platz zum Reagieren vor allem, was plötzlich kommt. Gibt die Stelle zurück, an der es losgeht
  platz(weit = 23, bis = 0, min = 19) { this.von = Math.max(this.halt, this.schnell); const soll = Math.max(this.halt + min, this.schnell + weit), fehlt = soll - this.x - bis; if (fehlt > 0) this.flat(fehlt); return Math.max(this.x + bis - weit, this.halt + 0.5, this.schnell + 0.5); }
  // Zugbrücke: steht hochgeklappt und fällt dem Fahrer entgegen
  zug(w, o = {}) { const tr = this.platz(o.vor ?? 21); return this.over(w, o, (x1, y1, x2, y2) => { const L = Math.hypot(w + 0.25, y2 - y1); this.t.dyn.push({ t: 'klapp', kind: 'bruecke', von: this.von, x: x2, y: y2 - 0.09, w: L, dick: 0.18, a0: 1.32, a1: Math.asin((y1 - y2) / L), trig: tr, delay: o.delay ?? 0.3 }); }); }
  // Baum fällt dem Fahrer entgegen und bleibt als Stamm liegen
  baum(w = 5, o = {}) { this.flat(1.5); const tr = this.platz(o.vor ?? 21), x = this.x + w; this.t.dyn.push({ t: 'klapp', kind: 'baum', von: this.von, x, y: this.y + 0.13, w, dick: 0.26, a0: 1.45, a1: 0, trig: tr, delay: o.delay ?? 0.3 }); return this.flat(w + 1.2); }
  // Etwas stürzt von oben auf den Weg. kind: fels, eis, schnee, ballen (weich), kiste, stamm
  faellt(kind = 'fels', o = {}) { const tr = this.platz(o.vor ?? 23, 2.5), n = o.n || 1; this.flat(2.5); for (let i = 0; i < n; i++) this.t.dyn.push({ t: 'fall', kind, i, von: this.von, x: this.x + i * (o.ab ?? 2.2), y: this.y, h: 8 + i * 0.6, r: o.r ?? { fels: 0.62, eis: 0.5, schnee: 0.7, ballen: 0.55, kiste: 0.45, stamm: 0.27 }[kind], eck: kind === 'kiste', weich: kind === 'ballen' || kind === 'schnee', dichte: kind === 'ballen' || kind === 'schnee' ? 14 : 60, trig: tr + i * 0.4, delay: 0.3 + i * (o.takt ?? 0.4), life: o.life ?? (kind === 'stamm' ? 0 : 1.1), vx: o.vx || 0 }); return this.flat((n - 1) * (o.ab ?? 2.2) + 2.5); }
  // Sperre mit Sprengladung: vor der Linie halten, dann ist der Weg frei
  spreng(kind = 'fels', o = {}) { const tr = this.platz(o.vor ?? 27, 2, 25); this.flat(2); const w = o.w || 1.6, h = o.h || 2; this.t.dyn.push({ t: 'spreng', kind, von: this.von, x: this.x + w / 2, y: this.y, w, h, trig: tr, delay: o.delay ?? 3.2, tod: 3, weit: 8, p: 1, linie: this.x - 5.5 }); return this.flat(w + 2); }
  bumm(dx = 6, z = -7, p = 1, o = {}) { this.t.dyn.push({ t: 'bumm', x: this.x + dx, y: this.y + (o.dy || 0), z, p, trig: this.x, delay: o.delay || 0, wasser: o.wasser }); return this; }
  schub(vx = 3, vy = 1.2) { this.t.dyn.push({ t: 'schub', x: this.x, y: this.y, vx, vy, trig: this.x - 0.4 }); return this; }
  // ---------- Zweiter Teil ----------
  // Brücke, die vor dem Fahrer in die Luft fliegt. Für die Physik ist hier von Anfang an eine Lücke
  einsturz(w, o = {}) { return this.over(w, o, (x1, y1, x2, y2) => this.t.dyn.push({ t: 'einsturz', x: (x1 + x2) / 2, y: (y1 + y2) / 2, x1, y1, x2, y2, trig: x1 - (o.vor ?? 19), delay: 0.45 })); }
  // Blaue Funken am Boden: Wer darüberrollt, bekommt einen Schub. h: liegt am Hang
  funken(l = 3.6, vx = 2.4, h = 0) { this.t.dyn.push({ t: 'funken', x: this.x, y: this.y, w: l, vx, trig: this.x }); return h ? this.slope(l, h) : this.flat(l); }
  // Laternen am Weg ab hier. art: an (brennen), aus (gehen vor dem Fahrer aus), tot (dunkel), neu (gehen an, sobald er vorbeikommt)
  licht(art) { (this.t.licht ||= []).push({ x: this.x, art }); return this; }
  // Hier hält der Fremde an und schaut
  wartet() { (this.t.wartet ||= []).push(this.x); return this; }
  // Schanze aus dem zersägten Festtisch
  tisch(l, h) { this.kick(l, h); this.t.deco.push({ t: 'tisch', x: this.x - l, y: this.y - h, l, h }); return this; }
  // Riesenkugel, die hinter dem Fahrer herrollt; strecke: wie weit
  kugel(strecke = 40, o = {}) { this.t.dyn.push({ t: 'kugel', kind: o.kind || 'fels', x: this.x - 5.5, y: this.y + 7, r: o.r || 1.15, trig: this.x + 1.5, delay: 0.1, bis: this.x + strecke }); return this; }
  // Looping aus Holz. Braucht Schwung: immer genug Anlauf ab dem letzten Hindernis
  loop(r = 2.9) { const run = this.x - this.halt; if (run < 13) this.flat(13 - run); this.flat(r * 0.5); this.t.loops.push({ x: this.x + r, y: this.y, r, von: this.halt }); this.schnell = this.x + r * 2; return this.flat(r * 2.9); }
  // Großer Bau, über den der Weg führt (Dach, Schiff, Kuppel …). punkte: [Schritt nach rechts, Höhe über dem Anfang]. Für die Physik ist das ganz normaler Boden, gezeichnet wird statt Erde der Bau (bauten.js)
  bau(art, punkte) { const x1 = this.x, y1 = this.y, pts = [{ x: x1, y: y1 }]; for (const [dx, h] of punkte) { this.p(this.x + dx, y1 + h); pts.push({ x: this.x, y: this.y }); } this.t.bauten.push({ art, x1, y1, x2: this.x, y2: this.y, pts }); return this; }
  solid(s) { this.t.solids.push(s); return this; }
  // Hindernisse auf dem Boden
  log(r = 0.3) { this.flat(r); this.solid({ x: this.x, y: this.y + r * 0.72, r, kind: 'log' }); return this.flat(r); }
  logs(n, r, s) { for (let i = 0; i < n; i++) { this.log(r); this.flat(s); } return this; }
  pile(r = 0.34, keil = 0.6) { const k = r * keil, dx = Math.sqrt((r + k) ** 2 - (r - k) ** 2), x = this.x + r * 2 + dx; for (const [a, b] of [[-1, 0], [1, 0], [0, 1.6]]) this.solid({ x: x + a * r, y: this.y + r * 0.8 + b * r, r, kind: 'log' }); if (keil) for (const q of [-1, 1]) this.solid({ x: x + q * (r + dx), y: this.y + k * 0.8, r: k, kind: 'log' }); return this.flat(r * 4 + dx * 2); } // kleine Stämme davor und dahinter als Auffahrt
  box(w, h, kind = 'crate') { this.solid({ x: this.x + w / 2, y: this.y + h / 2, w, h, kind }); return this.flat(w); }
  boxes(hs, w = 1.6, kind = 'crate') { hs.forEach(h => this.box(w, h, kind)); return this; }
  plank(l, h, kind = 'deck') { this.solid({ x: this.x + l / 2, y: this.y + h / 2 - 0.05, w: Math.hypot(l, h), h: 0.14, a: Math.atan2(h, l), kind }); return this.flat(l); }
  // Rampe hoch, oben Fläche, danach Absprung: aufgeständerter Steg über dem Boden
  deck(l, h, up = 3) { this.plank(up, h); this.solid({ x: this.x + l / 2, y: this.y + h - 0.11, w: l, h: 0.2, kind: 'deck' }); this.t.deco.push({ t: 'legs', x: this.x, w: l, y: this.y, h: h - 0.2 }); return this.flat(l); }
  seesaw(w = 6, h = 0.75) { const x = this.x + w / 2; this.t.dyn.push({ t: 'seesaw', x, y: this.y + h, w, lim: Math.asin(Math.min(0.9, (h - 0.02) / (w / 2))), a0: Math.asin(Math.min(0.9, (h - 0.06) / (w / 2))), h, gy: this.y }); return this.flat(w); }
  barrels(n, r = 0.36) { for (let i = 0; i < n; i++) this.t.dyn.push({ t: 'barrel', r, x: this.x + r + i * r * 2.06, y: this.y + r + 0.01 }); return this.flat(n * r * 2.06); }
  crates(n, s = 0.7) { for (let i = 0; i < n; i++) this.t.dyn.push({ t: 'crate', w: s, h: s, x: this.x + s / 2 + 0.05, y: this.y + s / 2 + i * s + 0.01 }); return this.flat(s + 0.1); }
  ice(on = true) { if (on !== this.isIce) { this.cut(); this.isIce = on; } return this; }
  cut() { if (this.pts.length > 1) this.ground.push({ pts: this.pts, ice: this.isIce }); this.pts = [{ x: this.x, y: this.y }]; }
  cp() { this.flat(1.2); this.t.checkpoints.push({ x: this.x, y: this.y }); return this.flat(2.6); }
  c(dx = 0, dy = 1.2) { this.t.crystals.push({ x: this.x + dx, y: this.y + dy }); return this; }
  end() {
    this.flat(4); this.t.finish = { x: this.x, y: this.y }; this.flat(64); this.p(this.x + 0.4, this.y + 6.5); this.p(this.x + 6, this.y + 7); // die Wand am Ende steht so weit hinten, dass sie nie ins Bild kommt
    this.cut(); const t = this.t; t.ground = this.ground; t.length = t.finish.x - t.start.x;
    const all = t.ground.flatMap((g, i) => i ? g.pts.slice(1) : g.pts); t.all = all;
    const seg = x => { let a = 0, b = all.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (all[m].x <= x) a = m; else b = m; } return [all[a], all[b]]; };
    t.groundAt = x => { const [a, b] = seg(x); return a.y + (b.y - a.y) * Math.min(1, Math.max(0, (x - a.x) / ((b.x - a.x) || 1))); };
    const pit = x => t.pits.find(p => x > p.x1 - 0.3 && x < p.x2 + 0.3);
    // Höhe der Fahrlinie: Schluchten werden überbrückt
    t.rideAt = x => { const p = pit(x); if (!p) return t.groundAt(x); const a = t.groundAt(p.x1 - 0.32), b = t.groundAt(p.x2 + 0.32); return a + (b - a) * (x - p.x1) / (p.x2 - p.x1); };
    t.slopeAt = x => Math.atan2(t.rideAt(x + 0.7) - t.rideAt(x - 0.7), 1.4);
    t.killAt = x => { const p = pit(x); return p ? p.y : t.groundAt(x) - 5; };
    return t;
  }
}

// Nach diesen Hindernissen beginnt der Anlauf von vorn
for (const n of ['einsturz', 'lift', 'stairs', 'posts', 'box', 'pile', 'log', 'seesaw', 'crates', 'barrels', 'rope', 'crumble', 'pendel', 'zug', 'baum', 'faellt', 'spreng', 'cp']) { const f = Builder.prototype[n]; Builder.prototype[n] = function (...a) { const r = f.apply(this, a); this.halt = n === 'cp' ? this.t.checkpoints.at(-1).x : this.x; return r; }; }

export const REGIONS = [
  { id: 'tal', name: 'Talwiesen', sub: 'Sommer', gear: 'Rad der Talstation' },
  { id: 'saege', name: 'Sägewerk', sub: 'Herbst', gear: 'Rad der Waldstation' },
  { id: 'grube', name: 'Kupfergrube', sub: 'Abendlicht', gear: 'Rad der Grubenstation' },
  { id: 'eis', name: 'Eissee', sub: 'Winter', gear: 'Rad der Seestation' },
  { id: 'gipfel', name: 'Gipfelgrat', sub: 'Polarnacht', gear: 'Rad der Gipfelstation' },
  // Zweiter Teil. land: Landschaft und Klänge von dieser Region
  { id: 'talwaerts', name: 'Talwärts', sub: 'Dem roten Licht nach', gear: 'Die Lampe brennt wieder', land: 4, teil: 2 },
];

export { Builder };
const L = (name, build) => ({ name, build });
export const TRACKS = [
  // ---------- 1 Talwiesen ----------
  L('Erste Post', b => b.flat(10).hill(10, 0.9).c(2).flat(6).bumps(2, 7, 0.6).flat(4).cp().slope(9, 1.8).flat(5).rope(8).c(-4, 0.7).flat(5).slope(9, -1.8).flat(5).kick(5, 0.9).land(7, 0.9).flat(10)
    .cp().hill(8, 1.2).flat(4).slope(8, 2.2).flat(9).faellt('ballen', { n: 2 }).flat(5).cp().slope(9, -2.2).flat(6).loop(2.7).c(-5.1, 4.3).flat(9).kick(5, 0.9).land(8, 0.9).flat(8)),
  L('Kuhweide', b => b.flat(8).bumps(3, 6, 0.75).flat(5).log(0.22).c(0, 1.5).flat(7).cp().slope(10, 2.6).flat(3).kick(4, 0.8).c(3.5, 1.6).land(9, 2.4).flat(7).cp().logs(3, 0.24, 4).slope(8, -1.5).flat(4).pendel(6).c(-3, 1.1).flat(6).hill(9, 1.6).flat(8)
    .cp().deck(5, 0.9, 4).flat(8).hill(8, 1.2).flat(12).baum(4.5).flat(6).cp().slope(9, 2).logs(2, 0.26, 4).flat(4).kick(5, 0.9).land(9, 2.4).flat(8)),
  L('Bachsprung', b => b.flat(11).kick(5, 1.1).c(2.2, 1.6).gap(4, { dy: -0.7 }).flat(10).cp().rope(10, { reisst: 1 }).c(-5, 0.7).flat(6).hill(8, 1.2).flat(9).kick(5, 1.2).gap(5, { dy: -0.9 }).c(-2.5, 3).land(4, 0.35).flat(9)
    .cp().hill(9, 1.5).flat(6).kick(5, 1.1).gap(4.5, { dy: -0.6 }).flat(8).cp().bridge(7, { dy: 0.7 }).flat(5).logs(2, 0.26, 4).flat(10).zug(6).flat(6).slope(8, -1.4).flat(8)),
  L('Heuwagen', b => b.flat(9).deck(6, 1.1, 4).c(-3, 2.2).flat(8).cp().boxes([0.4, 0.8], 2, 'hay').flat(8).c(-3, 1.1).hill(8, 1.3).flat(5).cp().deck(5, 1.3, 4.5).flat(1.6).deck(4, 0.6, 2).c(-7, 3).flat(9)
    .cp().flat(7).kugel(36, { kind: 'ballen' }).hill(8, 1).flat(4).bumps(3, 5, 0.6).flat(9).cp().slope(8, 1.8).boxes([0.45], 3, 'hay').flat(8).faellt('ballen', { n: 3 }).flat(6).kick(5, 1.2).land(10, 2.6).flat(8)),
  L('Mühlenhang', b => b.flat(8).slope(8, 3).flat(3).c(0).slope(8, 3).flat(3).cp().hill(6, -1).c(-3, 0.4).hill(6, -1.2).flat(6).kick(4, 0.8).gap(5, { dy: -1.4 }).flat(8).cp().land(12, 4.5).flat(3).loop(3).c(-5.7, 4.9).hill(9, 1.4).flat(8)
    .cp().slope(9, 3.4).flat(4).stairs(2, 3, 0.25).flat(9).faellt('fels').flat(4).hill(8, -1.4).flat(5).cp().logs(2, 0.28, 4).kick(5, 1.1).gap(5, { dy: -1 }).land(9, 2.2).flat(8)),
  L('Talstation', b => b.flat(9).logs(2, 0.28, 3.5).flat(3).deck(5, 1.4, 4).flat(8).cp().kick(5, 1.4).c(3, 2).gap(6, { dy: -0.6 }).flat(9).cp().stairs(3, 2.2, 0.26).c(-2, 1.4).flat(4).hill(7, 1.2).flat(8).cp().rope(10, { dy: 1, reisst: 1 }).flat(5).kick(4, 1).c(3, 1.8).land(9, 2.6).flat(8)
    .cp().seesaw(6, 0.6).flat(20).spreng('fels').flat(4).slope(8, 2).flat(5).cp().flat(4).loop(2.9).flat(4).deck(6, 1.5, 4.5).flat(8).kick(5, 1.4).gap(6, { dy: -0.8 }).land(8, 1.8).flat(9)),
  // ---------- 2 Sägewerk ----------
  L('Holzweg', b => b.flat(9).logs(4, 0.3, 2.6).c(-3, 1.5).flat(6).cp().slope(8, 1.6).pile(0.25).flat(8).c(-3).cp().plank(4, 1.2).flat(7).kick(4, 0.9).c(3, 1.8).land(8, 1.6).flat(12).baum(5).flat(8)
    .cp().slope(8, 2.2).logs(3, 0.3, 3).flat(9).faellt('stamm', { n: 3 }).flat(7).cp().boxes([0.4, 0.8], 2, 'boards').flat(8).kick(5, 1.2).gap(5, { dy: -0.8 }).land(8, 2).flat(8)),
  L('Wippensteg', b => b.flat(10).seesaw(6, 0.7).c(-3, 1.9).flat(8).cp().hill(7, 1).flat(6).seesaw(7, 0.9).flat(8).c(-5, 1.2).cp().slope(7, 2).flat(5).seesaw(6, 0.8).kick(5, 1).c(2, 1.8).land(8, 2.4).flat(9)
    .cp().pendel(7).flat(6).pendel(7).flat(7).seesaw(7, 1).flat(7).cp().rope(10, { reisst: 1 }).flat(6).seesaw(6, 0.8).flat(6).land(9, 2).flat(8)),
  L('Fassparade', b => b.flat(10).barrels(2, 0.34).flat(7).c(-2).slope(8, -1.6).flat(3).barrels(3, 0.34).flat(8).cp().deck(5, 1.3, 4).c(-2.5, 2.5).flat(3).barrels(2, 0.36).flat(8).cp().kick(5, 1.3).c(2.5, 1.8).gap(5.5, { dy: -0.4 }).flat(11)
    .cp().slope(9, 2.6).flat(18).spreng('faesser').flat(6).logs(2, 0.32, 3).flat(6).cp().land(8, 2).flat(4).loop(3.1).flat(4).barrels(2, 0.36).flat(6).kick(5, 1.2).land(9, 2.4).flat(8)),
  L('Bretterstapel', b => b.flat(9).boxes([0.36, 0.72, 1.08], 2.2, 'boards').c(-1, 2.6).flat(9).cp().boxes([0.4, 0.8, 0.4], 1.8, 'boards').flat(5).c(-2).crates(2).flat(8).cp().boxes([0.36, 0.72, 1.08], 2.3, 'boards').flat(0.4).boxes([1.05, 0.5], 2.4, 'boards').c(-5, 3).flat(9)
    .cp().seesaw(6, 0.8).flat(9).faellt('kiste', { n: 3, life: 1.4 }).flat(8).cp().slope(8, 2).flat(13).zug(6.5).flat(6).deck(6, 1.6, 4.4).flat(9).land(8, 2).flat(8)),
  L('Flößerbach', b => b.flat(10).rope(10).c(-5, 0.7).flat(8).cp().posts(10, 3, { pw: 2, hs: [0] }).c(-5, 1.4).flat(7).cp().slope(6, 1.4).rope(13, { reisst: 1 }).flat(6).kick(4, 1).c(2.5, 1.7).gap(5, { dy: -0.8 }).flat(10)
    .cp().posts(8, 2, { pw: 2.4 }).flat(15).baum(5).flat(7).cp().rope(11, { dy: 0.8 }).flat(6).kick(5, 1.3).gap(6, { dy: -1 }).land(7, 1.6).flat(9)),
  L('Waldstation', b => b.flat(9).logs(3, 0.28, 3).flat(4).seesaw(6, 0.85).c(-1, 2).flat(6).cp().slope(9, 3.5).flat(3).kick(4, 1).c(3, 1.9).gap(6.5, { dy: -1.2 }).flat(8).cp().pile(0.27).flat(6).boxes([0.4, 0.8], 2, 'boards').flat(7).cp().rope(11, { dy: 1, reisst: 1 }).c(-5.5, 1.2).flat(4).land(9, 3).flat(9)
    .cp().flat(12).baum(5).flat(9).posts(9, 3, { pw: 1.9, hs: [0, 0.15] }).flat(7).cp().stairs(3, 2, 0.26).flat(5).loop(3.1).flat(8).kick(5, 1.5).gap(7, { dy: -1 }).land(8, 2.2).flat(9)),
  // ---------- 3 Kupfergrube ----------
  L('Lorenweg', b => b.flat(9).bumm(9, -9, 1).deck(7, 1.2, 4).c(-3, 2.3).flat(6).hill(6, 1.1).cp().slope(9, 4).flat(4).crumble(7.5).c(-4, 1.1).flat(8).cp().kick(5, 1.3).c(3, 1.9).gap(6, { dy: -1.2 }).land(6, 1.4).flat(9)
    .cp().flat(16).spreng('erz').flat(5).crumble(7.5).flat(7).stairs(3, 2, 0.26).flat(5).cp().seesaw(6, 0.85).flat(6).bumm(10, -8, 1.2).kick(5, 1.4).gap(6.5, { dy: -1.2 }).bumm(7, -10, 1.4).land(8, 2).flat(8)),
  L('Bröckelsteg', b => b.flat(10).crumble(9).c(-4, 1).flat(7).cp().stairs(3, 2, 0.26).flat(4).crumble(9, { dy: 1.2 }).flat(6).c(-2, 1.1).cp().kick(4, 1.1).gap(5.5, { dy: -0.6 }).c(-3, 2.8).flat(5).crumble(7.5, { delay: 0.45 }).flat(9)
    .cp().boxes([0.4, 0.8], 2.1, 'ore').flat(10).faellt('fels', { n: 2, ab: 4, takt: 0.8 }).flat(6).crumble(10.5).flat(7).cp().slope(8, 2.6).rock(2, 0.5).flat(5).bumm(4, -6, 1).crumble(7.5, { dy: 1 }).bumm(-6, -6, 1.2).flat(5).land(9, 3.4).flat(8)),
  L('Förderband', b => b.flat(8).plank(6, 2.4).flat(9).c(-6, 1.4).cp().slope(8, 3.6).flat(3).hill(5, -1).flat(4).posts(12, 4, { pw: 1.9, hs: [0, 0.18] }).c(-6, 1.8).flat(8).cp().deck(5, 1.6, 4).flat(7).c(-8.5, 3).kick(4, 1).land(9, 3).flat(9)
    .cp().posts(9, 3, { pw: 1.8, hs: [0.1, 0.25] }).flat(18).spreng('erz').flat(8).cp().flat(3).loop(2.9).loop(2.9).flat(5).deck(6, 1.8, 4.6).flat(9).kick(5, 1.5).gap(7, { dy: -1 }).flat(9)),
  L('Schachtsprung', b => b.flat(12).kick(6, 1.8).c(3.5, 2.2).gap(8, { dy: -1 }).flat(10).cp().slope(7, -2).flat(4).kick(5, 1.5).gap(7, { dy: 0 }).c(-3.5, 2.9).flat(11).cp().land(9, 3.5).kick(6, 1.7).c(3, 2).gap(8.5, { dy: -1.4 }).land(5, 0.8).flat(9)
    .cp().hill(8, 1.4).flat(8).kick(5, 1.4).schub(3.2, 1.4).gap(11, { dy: -1.2 }).flat(12).cp().stairs(3, 2, 0.26).flat(8).bumm(8, -8, 1.3).kick(6, 1.8).gap(8.5, { dy: -1.6 }).land(8, 2).flat(9)),
  L('Geröllhalde', b => b.flat(8).rock(1.6, 0.35).flat(1.8).rock(2, 0.5).flat(2.2).c(-1).rock(1.8, 0.37).flat(5).cp().slope(9, 3.4).rock(1.8, 0.37).flat(2.5).rock(2.2, 0.6).flat(6).c(-3).cp().land(10, 4).rock(2.4, 0.6).flat(3).kick(4, 1.1).gap(5.5, { dy: -0.5 }).c(-2.7, 2.7).flat(4).rock(2, 0.5).flat(9)
    .cp().flat(7).kugel(46).hill(7, 0.9).flat(5).rock(1.8, 0.35).flat(5).bumps(2, 6, 0.7).flat(6).kick(4, 1).gap(5, { dy: -1 }).flat(9).cp().slope(9, 3.6).flat(10).faellt('fels', { n: 3, ab: 3.4, takt: 0.7 }).flat(7).land(10, 3.6).flat(8)),
  L('Grubenstation', b => b.flat(9).lift(8, 4.4, { dx: 3.3, T: 7.9 }).c(-4, 1.2).flat(8).cp().boxes([0.4, 0.8], 2.1, 'ore').flat(7).crumble(9, { dy: 0.8 }).c(-4, 1.1).flat(8).cp().slope(8, 3).flat(16).spreng('erz').flat(6).cp().kick(6, 1.8).c(4, 2.2).gap(8, { dy: -1.4 }).flat(4).land(7, 2).flat(9)
    .cp().rock(2.2, 0.55).flat(5).lift(9, 4.4, { dx: 4.3, T: 8.9, spaet: 1.4 }).flat(7).cp().stairs(4, 2, 0.26).flat(5).bumm(8, -8, 1.2).posts(9, 3, { pw: 1.8, hs: [0, 0.2] }).flat(6).land(9, 3.4).loop(3.3).bumm(3, -8, 1.5).flat(9)),
  // ---------- 4 Eissee ----------
  L('Glatteis', b => b.flat(8).ice().flat(10).c(-3).hill(9, 0.8).flat(4).ice(false).flat(5).cp().ice().slope(9, -2.4).flat(5).ice(false).flat(3).kick(4, 0.9).c(3, 1.7).land(7, 1.2).flat(6).cp().ice().bumps(3, 6, 0.55).c(-3, 0.9).ice(false).flat(10)
    .cp().ice().hill(8, 0.9).flat(4).ice(false).flat(9).faellt('eis', { n: 3, ab: 2.6, takt: 0.5 }).flat(6).cp().ice().slope(9, 1.6).flat(3).ice(false).kick(5, 1.3).gap(6, { dy: -0.8, kind: 'ice' }).ice().slope(9, -2).ice(false).flat(9)),
  L('Schneeschanze', b => b.flat(11).kick(6, 1.7).c(4, 2.3).gap(7.5, { dy: -1, kind: 'ice' }).land(5, 0.9).flat(8).cp().slope(8, 2.8).ice().flat(4).ice(false).flat(3).kick(5, 1.4).c(3, 2).gap(7, { dy: -1, kind: 'ice' }).flat(9).cp().hill(8, 1.7).c(-4, 3).flat(9)
    .cp().flat(7).kugel(40, { kind: 'schnee', r: 1.3 }).hill(8, -1.2).flat(9).kick(6, 1.8).gap(8, { dy: -1.4, kind: 'ice' }).flat(16).cp().stairs(3, 2, 0.26).flat(9).kick(5, 1.4).schub(3, 1.4).gap(11, { dy: -1.6, kind: 'ice' }).flat(5).land(10, 3.4).flat(9)),
  L('Hängebrücke', b => b.flat(9).rope(14, { kind: 'ice', sag: 0.85 }).c(-7, 0.4).flat(7).cp().ice().slope(7, -1.6).ice(false).flat(5).rope(12, { dy: 1.4, kind: 'ice', reisst: 1 }).flat(6).c(-2).cp().logs(2, 0.32, 3).pendel(7, { kind: 'ice' }).flat(4).kick(4, 1).c(2.6, 1.8).gap(5.5, { dy: -0.8, kind: 'ice' }).flat(10)
    .cp().rope(13, { dy: -1, kind: 'ice', reisst: 2 }).flat(6).rock(2, 0.5).flat(5).cp().ice().hill(8, 1).ice(false).flat(4).rope(16, { dy: 1.2, kind: 'ice', sag: 1, reisst: 1 }).flat(6).land(9, 3).flat(9)),
  L('Staumauer', b => b.flat(9).stairs(4, 2.2, 0.24).c(-1, 1.4).flat(4).stairs(3, 1.8, 0.24).flat(5).cp().posts(14, 4, { pw: 2, hs: [0, 0.2, 0.05], kind: 'ice' }).c(-7, 2).flat(7).cp().deck(6, 1.7, 4.4).flat(2).boxes([1, 0.5], 2, 'ore').flat(6).c(-2).land(10, 4).flat(9)
    .cp().boxes([0.36, 0.72, 1.08], 2.2, 'ore').flat(14).zug(7, { kind: 'ice' }).flat(4).bumm(6, -7, 1.3, { wasser: 1 }).flat(7).cp().stairs(4, 2, 0.26).flat(8).bumm(9, -7, 1.4, { wasser: 1 }).kick(5, 1.5).gap(7.5, { dy: -1, kind: 'ice' }).land(8, 2.4).flat(9)),
  L('Eisgang', b => b.flat(9).lift(9, 4.4, { dx: 4.3, T: 8.9, kind: 'ice' }).c(-4, 1.3).flat(7).cp().ice().hill(8, 1).ice(false).flat(5).crumble(9, { kind: 'ice' }).c(-4, 1.1).flat(7).cp().lift(9, 4.4, { dx: 4.3, T: 8.9, kind: 'ice' }).flat(6).kick(5, 1.4).c(3, 2).gap(7, { dy: -1, kind: 'ice' }).flat(10)
    .cp().ice().flat(5).ice(false).flat(12).loop(3.1).flat(5).faellt('eis', { n: 2, ab: 3 }).flat(7).cp().crumble(10.5, { kind: 'ice' }).flat(6).pile(0.28).flat(6).land(9, 3).flat(9)),
  L('Seestation', b => b.flat(9).pile(0.28).flat(5).rope(12, { kind: 'ice', reisst: 1 }).c(-6, 0.8).flat(6).cp().stairs(4, 2, 0.26).flat(5).ice().slope(8, -2).ice(false).flat(5).kick(5, 1.5).c(3.5, 2).gap(7.5, { dy: -0.6, kind: 'ice' }).flat(8).cp().seesaw(7, 1).flat(5).pendel(7, { kind: 'ice' }).flat(4).pendel(7, { kind: 'ice' }).flat(6).cp().land(12, 5).c(-4, 1).kick(5, 1.4).gap(7, { dy: -0.8, kind: 'ice' }).flat(10)
    .cp().crumble(9, { kind: 'ice' }).flat(11).lift(9, 4.4, { dx: 4.3, T: 8.9, kind: 'ice' }).flat(7).cp().flat(3).loop(3.2).flat(8).kick(6, 1.8).gap(8.5, { dy: -1.4, kind: 'ice' }).land(7, 1.6).flat(9)),
  // ---------- 5 Gipfelgrat ----------
  L('Gratweg', b => b.flat(9).rock(2, 0.45).flat(3).posts(9, 3, { pw: 1.8, hs: [0.05, 0.25], d: 14, kind: 'abyss' }).c(-4.5, 1.8).flat(7).cp().flat(7).slope(9, 4.4).flat(6).kick(4, 1.2).c(3, 1.9).gap(7, { dy: -1.2, d: 14, kind: 'abyss' }).flat(9).cp().rock(2.2, 0.45).flat(3).rock(2.4, 0.5).flat(5).land(8, 3).c(-2).flat(9)
    .cp().flat(10).faellt('fels', { n: 2, ab: 3.6, takt: 0.7 }).flat(6).crumble(9, { d: 14, kind: 'abyss' }).flat(6).stairs(4, 2, 0.28).flat(5).cp().flat(10).zug(8, { d: 14, kind: 'abyss' }).flat(9).kick(5, 1.6).gap(7.5, { dy: -1, d: 14, kind: 'abyss' }).land(8, 2.6).flat(9)),
  L('Gondelfahrt', b => b.flat(9).lift(10, 4.4, { dx: 5.3, T: 9.9, d: 14, kind: 'abyss' }).c(-5, 1.4).flat(8).cp().pendel(7, { d: 14, kind: 'abyss' }).flat(4).pendel(7.5, { d: 14, kind: 'abyss' }).flat(7).c(-2).cp().boxes([0.4, 0.8, 0.4], 2, 'ore').flat(7).lift(10, 4.4, { dx: 5.3, T: 9.9, d: 14, kind: 'abyss' }).c(-5, 1.4).flat(10)
    .cp().rock(2.2, 0.55).flat(5).lift(10, 4.4, { dx: 5.3, T: 9.9, spaet: 1, d: 14, kind: 'abyss' }).flat(8).cp().rope(12, { dy: 1, d: 14, kind: 'abyss', reisst: 1 }).flat(15).kick(6, 1.8).gap(8.5, { dy: -1.4, d: 14, kind: 'abyss' }).flat(9)),
  L('Wolkenleiter', b => b.flat(8).stairs(5, 2, 0.28).c(-1, 1.5).flat(5).cp().plank(4.5, 1.9).flat(6).boxes([0.38, 0.76, 1.14], 2.2, 'ore').flat(8).c(-9, 3.2).cp().stairs(3, 1.7, 0.28).flat(4).crumble(9, { dy: 1.4, d: 14, kind: 'abyss' }).c(-4.5, 1.2).flat(5).land(9, 4).flat(9)
    .cp().boxes([0.36, 0.72, 1.08], 2.3, 'ore').flat(9).stairs(5, 1.9, 0.28).flat(5).cp().flat(4).loop(3.6).flat(6).pendel(8, { d: 14, kind: 'abyss' }).flat(6).land(11, 5).flat(9)),
  L('Sturmkante', b => b.flat(12).kick(6, 2).c(4, 2.5).gap(9, { dy: -1.4, d: 14, kind: 'abyss' }).flat(9).cp().rope(14, { d: 14, kind: 'abyss' }).flat(9).kick(5, 1.6).c(4, 2).gap(6.8, { dy: -0.6, d: 14, kind: 'abyss' }).flat(10).cp().logs(2, 0.3, 3).flat(6).kick(6, 2).gap(9, { dy: -2, d: 14, kind: 'abyss' }).c(-4, 4.2).land(5, 0.8).flat(9)
    .cp().flat(7).kugel(34, { r: 1.3 }).hill(8, 1.2).flat(9).kick(6, 1.9).gap(9, { dy: -1, d: 14, kind: 'abyss' }).flat(12).cp().crumble(9, { d: 14, kind: 'abyss' }).flat(17).kick(6, 1.9).schub(3.4, 1.6).gap(14, { dy: -2, d: 14, kind: 'abyss' }).flat(6).land(8, 2).flat(9)),
  L('Polarlicht', b => b.flat(9).ice().hill(8, 1.2).slope(7, -2).ice(false).flat(4).posts(12, 4, { pw: 1.7, hs: [0, 0.24, 0.1], d: 14, kind: 'abyss' }).c(-6, 1.9).flat(8).cp().seesaw(7, 1.1).flat(6).crumble(10.5, { delay: 0.45, d: 14, kind: 'abyss' }).c(-5, 1.1).flat(8).cp().flat(7).slope(9, 4.6).flat(4).rock(2.4, 0.6).flat(15).kick(5, 1.5).c(3, 2).gap(7.4, { dy: -1.2, d: 14, kind: 'abyss' }).flat(10)
    .cp().ice().flat(5).ice(false).flat(16).spreng('schnee').flat(6).rope(13, { d: 14, kind: 'abyss', reisst: 1 }).flat(6).cp().stairs(4, 1.9, 0.28).flat(5).loop(3.2).loop(3.2).flat(6).land(11, 4.6).flat(9)),
  L('Gipfelstation', b => b.flat(10).stairs(4, 2.1, 0.25).flat(4).pile(0.27).flat(6).cp().lift(10, 4.4, { dx: 5.3, T: 9.9, d: 14, kind: 'abyss' }).c(-5, 1.4).flat(8).cp().rope(13, { dy: 1.6, d: 14, kind: 'abyss', reisst: 1 }).flat(5).boxes([0.4, 0.8], 2, 'ore').flat(7).cp().kick(6, 1.9).c(4, 2.4).gap(8, { dy: -1, d: 14, kind: 'abyss' }).flat(10).loop(3.3).flat(6).cp().posts(12, 4, { pw: 1.7, hs: [0.05, 0.28, 0.12], d: 14, kind: 'abyss' }).flat(6).land(10, 4.5).c(-2).kick(5, 1.4).gap(7.5, { dy: -0.6, d: 14, kind: 'abyss' }).flat(10)
    .cp().flat(10).faellt('fels', { n: 2, ab: 3.6, takt: 0.7 }).flat(6).crumble(10.5, { dy: 1, d: 14, kind: 'abyss' }).flat(7).cp().flat(12).zug(8, { d: 14, kind: 'abyss' }).flat(8).stairs(3, 1.9, 0.28).flat(18).bumm(8, -9, 1.5).kick(6, 2).schub(3, 1.5).gap(13, { dy: -1.6, d: 14, kind: 'abyss' }).flat(5).land(9, 2.6).flat(9)),
  // ---------- Zweiter Teil, 1 Talwärts: die Wege vom Gipfelgrat, bergab und nicht mehr so, wie sie waren ----------
  // aus „Gipfelstation“. Beginnt wie das Fest, kippt nach dem ersten Drittel
  L('Das rote Licht', b => b.licht('an').flat(12).hill(10, 1).c(2).flat(5).bumps(2, 7, 0.6).flat(5).slope(10, -2).flat(6).cp()
    .licht('aus').flat(9).slope(9, -1.6).flat(8).kick(5, 1.2).c(3, 1.9).einsturz(6, { dy: -1.4, d: 14, kind: 'abyss' }).land(6, 1).flat(9).cp()
    .licht('tot').flat(4).funken().flat(9).hill(8, 1.1).flat(4).slope(9, -2.6).flat(6).stairs(3, 2.2, -0.25).flat(8).cp()
    .flat(5).funken().flat(6).kick(5, 1.4).c(3, 2).einsturz(7, { dy: -1.4, d: 14, kind: 'abyss' }).flat(9).rope(11, { d: 14, kind: 'abyss' }).flat(6).slope(9, -2.6).flat(5).cp()
    .flat(14).spreng('fels').flat(5).loop(3).flat(6).funken().flat(5).kick(6, 1.7).gap(8, { dy: -1.4, d: 14, kind: 'abyss' }).land(8, 2.2).licht('neu').flat(9)),
  // aus „Sturmkante“: Bröckelsteg zuerst, dann eine Kante nach der anderen. Am Ende steht er und schaut
  L('Kantenlauf', b => b.licht('tot').flat(10).crumble(9, { dy: -0.6, d: 14, kind: 'abyss' }).c(-4.5, 1.1).flat(6).slope(9, -2.8).flat(5).cp()
    .flat(6).kick(5, 1.4).c(3, 2).einsturz(7, { dy: -1.6, d: 14, kind: 'abyss' }).flat(9).hill(8, 1.2).flat(7).kick(5, 1.3).gap(6.5, { dy: -1.6, d: 14, kind: 'abyss' }).flat(9).cp()
    .flat(4).funken().flat(5).kick(6, 1.8).c(3.6, 2.4).gap(8.5, { dy: -2, d: 14, kind: 'abyss' }).land(5, 1).flat(10).cp()
    .flat(7).kugel(36, { r: 1.25 }).hill(8, 1).flat(5).slope(9, -2.4).flat(6).bumps(2, 6, 0.6).flat(9).cp()
    .rope(12, { dy: -1, d: 14, kind: 'abyss', reisst: 1 }).flat(6).wartet().flat(10).funken().flat(4).kick(6, 1.9).schub(3, 1.4).gap(12.5, { dy: -2.4, d: 14, kind: 'abyss' }).flat(6).land(9, 3).flat(9)),
  // aus „Wolkenleiter“: Was eine Treppe war, ist jetzt eine Rutsche. Die letzte Schanze war gestern noch der Festtisch
  L('Wolkenrutsche', b => b.licht('tot').flat(9).slope(11, -4.4).c(-3, 0.8).flat(5).ice().slope(9, -2.6).ice(false).flat(7).cp()
    .stairs(4, 2, -0.28).flat(7).loop(3.2).c(-6, 5.2).flat(6).crumble(9, { dy: -1.4, d: 14, kind: 'abyss' }).flat(7).cp()
    .funken(4, 2.2).flat(3).slope(11, -4.6).flat(5).kick(4, 1).gap(6, { dy: -1.4, d: 14, kind: 'abyss' }).flat(8).stairs(4, 1.8, -0.28).flat(6).cp()
    .ice().slope(10, -3.4).ice(false).flat(6).boxes([0.38, 0.76, 0.38], 2.2, 'ore').flat(8).pendel(7, { d: 14, kind: 'abyss' }).flat(6).cp()
    .flat(6).ice().slope(9, -2.6).ice(false).funken(3.6, 2.2).flat(6).tisch(6, 1.8).c(4, 2.4).gap(9, { dy: -2, d: 14, kind: 'abyss' }).land(9, 3).flat(9)),
  // aus „Polarlicht“: Die Laternen am Weg gehen an, sobald man vorbeikommt
  L('Laternenweg', b => b.licht('neu').flat(9).slope(10, -3.6).flat(6).loop(3).c(-5.7, 5).loop(3).flat(7).cp()
    .stairs(4, 1.9, -0.28).flat(6).rope(13, { dy: -0.8, d: 14, kind: 'abyss', reisst: 1 }).c(-6.5, 0.9).flat(6).funken().flat(9).cp()
    .flat(8).kick(5, 1.5).c(3, 2).einsturz(7.4, { dy: -1.4, d: 14, kind: 'abyss' }).flat(8).rock(2.2, 0.5).flat(5).slope(9, -4).flat(7).cp()
    .crumble(9, { delay: 0.5, d: 14, kind: 'abyss' }).flat(7).seesaw(7, 1).flat(8).cp()
    .posts(12, 4, { pw: 1.8, hs: [0, 0.2, 0.08], d: 14, kind: 'abyss' }).flat(6).ice().slope(8, -2.2).hill(8, 1).ice(false).flat(8).funken().flat(5).kick(6, 1.8).gap(8.5, { dy: -1.6, d: 14, kind: 'abyss' }).land(7, 1.8).flat(9)),
  // aus „Gondelfahrt“: Stämme und Ballen kommen einem entgegen
  L('Gegenverkehr', b => b.licht('tot').flat(12).faellt('ballen', { n: 2, ab: 5, takt: 0.5, vx: -3.4 }).c(1, 1.3).flat(8).slope(8, -2).flat(6).cp()
    .flat(9).lift(10, 4.4, { dx: 5.3, T: 9.9, d: 14, kind: 'abyss' }).c(-5, 1.4).flat(8).faellt('stamm', { n: 2, ab: 6, takt: 0.6, vx: -3.2, life: 3 }).flat(8).cp()
    .flat(5).funken().flat(6).kick(6, 1.7).c(3.5, 2.2).einsturz(8, { dy: -1.4, d: 14, kind: 'abyss' }).flat(7).pendel(7.5, { d: 14, kind: 'abyss' }).flat(4).pendel(7, { d: 14, kind: 'abyss' }).flat(8).cp()
    .slope(9, -3.4).flat(6).rope(12, { dy: -1, d: 14, kind: 'abyss', reisst: 2 }).flat(8).faellt('ballen', { n: 3, ab: 5, takt: 0.5, vx: -3.6 }).flat(8).cp()
    .flat(9).lift(10, 4.4, { dx: 5.3, T: 9.9, d: 14, kind: 'abyss' }).flat(8).funken().flat(4).kick(6, 1.8).gap(8.5, { dy: -1.8, d: 14, kind: 'abyss' }).land(8, 2.4).flat(9)),
  // aus „Gratweg“: Der Grat fällt hinter ihm zusammen. Unten hängt die alte Stationslampe
  L('Gratbruch', b => b.licht('tot').flat(12).kick(5, 1.5).c(3, 2).einsturz(7.5, { dy: -1.4, d: 14, kind: 'abyss' }).flat(9).crumble(9, { delay: 0.5, d: 14, kind: 'abyss' }).flat(8).cp()
    .slope(9, -3.8).flat(6).funken().flat(4).kick(5, 1.4).einsturz(7.5, { dy: -1.8, d: 14, kind: 'abyss' }).flat(8).rock(2.2, 0.45).flat(3).rock(2.4, 0.5).flat(8).cp()
    .flat(8).faellt('fels', { n: 2, ab: 3.6, takt: 0.7 }).flat(6).posts(9, 3, { pw: 1.8, hs: [0.05, 0.22], d: 14, kind: 'abyss' }).c(-4.5, 1.8).flat(7).slope(9, -3.6).flat(6).cp()
    .flat(3).loop(3.3).flat(6).zug(7.5, { d: 14, kind: 'abyss' }).flat(8).stairs(3, 1.9, -0.28).flat(8).cp()
    .flat(6).kugel(30, { r: 1.25 }).hill(8, 1).flat(6).slope(9, -2.8).flat(8).cp()
    .flat(9).bumm(9, -9, 1.5).funken(4, 2.6).flat(4).kick(6, 2).c(4.4, 2.8).schub(3, 1.5).einsturz(13, { dy: -2.4, d: 14, kind: 'abyss', vor: 22 }).flat(6).land(9, 2.8).licht('neu').flat(9)),
];
// Zusatzstrecken (schanzen.js) haben die Nummern ab 100 und zählen nicht zur Geschichte
export const EXTRA_AB = 100, streckenName = i => (i >= EXTRA_AB ? SCHANZEN[i - EXTRA_AB] : TRACKS[i])?.name || '', NUMMERN = [...TRACKS.keys(), ...SCHANZEN.map((_, k) => k + EXTRA_AB)];
const cache = [];
export function getTrack(i) {
  if (!cache[i] && i >= EXTRA_AB) { const q = SCHANZEN[i - EXTRA_AB], b = new Builder(); q.build(b); const t = b.end(); t.id = i; t.name = q.name; t.region = q.region; t.land = REGIONS[q.region].land ?? q.region; t.extra = true; if (q.tour) t.tour = true; cache[i] = t; }
  if (!cache[i]) { const t = TRACKS[i].build(new Builder()).end(); t.id = i; t.name = TRACKS[i].name; t.region = Math.floor(i / 6); t.land = REGIONS[t.region].land ?? t.region; cache[i] = t; }
  return cache[i];
}
