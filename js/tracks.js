// Streckenbaukasten und alle 30 Strecken. Alles in Metern, y nach oben.
class Builder {
  constructor() {
    this.x = 0; this.y = 0; this.pts = []; this.ground = []; this.isIce = false;
    this.t = { solids: [], dyn: [], checkpoints: [], crystals: [], pits: [], deco: [], jumps: [] }; this.halt = -3.5; // halt: Ende des letzten Hindernisses, das zum Bremsen oder Anhalten zwingt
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
  rope(w, o = {}) { return this.over(w, o, (x1, y1, x2, y2) => this.t.dyn.push({ t: 'rope', x1, y1: y1 - 0.07, x2, y2: y2 - 0.07, n: Math.round(w / 0.95) })); }
  crumble(w, o = {}) { return this.over(w, o, (x1, y1, x2, y2) => { const n = Math.round(w / 1.5), dx = (x2 - x1) / n; for (let i = 0; i < n; i++) this.t.dyn.push({ t: 'crumble', i, x: x1 + dx * (i + 0.5), y: y1 + (y2 - y1) * (i + 0.5) / n - 0.1, w: dx, h: 0.2, a: Math.atan2(y2 - y1, x2 - x1), delay: o.delay ?? 0.45 }); }); }
  posts(w, n, o = {}) { return this.over(w, o, (x1, y1, x2) => { const pw = o.pw ?? 1.6, g = (x2 - x1 - n * pw) / (n + 1); for (let i = 0; i < n; i++) { const px = x1 + g + pw / 2 + i * (pw + g), h = (o.hs || [0])[i % (o.hs || [0]).length]; this.solid({ x: px, y: y1 + h - 4, w: pw, h: 8, kind: 'post' }); } }); }
  lift(w, lw, o) { return this.over(w, o, (x1, y1) => this.t.dyn.push({ t: 'lift', x: x1 + (o.ox ?? lw / 2 + 0.15), y: y1 - 0.12 + (o.oy || 0), w: lw, dx: o.dx || 0, dy: o.rise || 0, T: o.T || 6, ph: o.ph || 0 })); }
  solid(s) { this.t.solids.push(s); return this; }
  // Hindernisse auf dem Boden
  log(r = 0.3) { this.flat(r); this.solid({ x: this.x, y: this.y + r * 0.72, r, kind: 'log' }); return this.flat(r); }
  logs(n, r, s) { for (let i = 0; i < n; i++) { this.log(r); this.flat(s); } return this; }
  pile(r = 0.34) { const x = this.x + r * 2; for (const [a, b] of [[-1, 0], [1, 0], [0, 1.6]]) this.solid({ x: x + a * r, y: this.y + r * 0.8 + b * r, r, kind: 'log' }); return this.flat(r * 4); }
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
    this.flat(4); this.t.finish = { x: this.x, y: this.y }; this.flat(16); this.p(this.x + 0.4, this.y + 6.5); this.p(this.x + 6, this.y + 7);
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
for (const n of ['lift', 'stairs', 'posts', 'box', 'pile', 'log', 'seesaw', 'crates', 'barrels', 'rope', 'crumble', 'cp']) { const f = Builder.prototype[n]; Builder.prototype[n] = function (...a) { const r = f.apply(this, a); this.halt = n === 'cp' ? this.t.checkpoints.at(-1).x : this.x; return r; }; }

export const REGIONS = [
  { id: 'tal', name: 'Talwiesen', sub: 'Sommer', gear: 'Rad der Talstation' },
  { id: 'saege', name: 'Sägewerk', sub: 'Herbst', gear: 'Rad der Waldstation' },
  { id: 'grube', name: 'Kupfergrube', sub: 'Abendlicht', gear: 'Rad der Grubenstation' },
  { id: 'eis', name: 'Eissee', sub: 'Winter', gear: 'Rad der Seestation' },
  { id: 'gipfel', name: 'Gipfelgrat', sub: 'Polarnacht', gear: 'Rad der Gipfelstation' },
];

const L = (name, build) => ({ name, build });
export const TRACKS = [
  // ---------- 1 Talwiesen ----------
  L('Erste Post', b => b.flat(10).hill(10, 0.9).c(2).flat(6).bumps(2, 7, 0.6).flat(4).cp().slope(9, 1.8).flat(5).c(0).slope(9, -1.8).flat(5).kick(5, 0.9).c(2, 1.8).land(7, 0.9).flat(12)
    .cp().hill(8, 1.2).flat(4).slope(8, 2.2).flat(6).bumps(3, 6, 0.6).cp().slope(9, -2.2).flat(6).log(0.2).flat(8).kick(5, 0.9).land(8, 0.9).flat(8)),
  L('Kuhweide', b => b.flat(8).bumps(3, 6, 0.75).flat(5).log(0.22).c(0, 1.5).flat(7).cp().slope(10, 2.6).flat(3).kick(4, 0.8).c(3.5, 1.6).land(9, 2.4).flat(7).cp().logs(3, 0.24, 4).slope(8, -1.5).flat(4).hill(9, 1.6).c(-4.5, 2.9).flat(8)
    .cp().deck(5, 0.9, 4).flat(8).hill(8, 1.2).hill(8, 1.5).flat(6).cp().slope(9, 2).logs(2, 0.26, 4).flat(4).kick(5, 0.9).land(9, 2.4).flat(8)),
  L('Bachsprung', b => b.flat(11).kick(5, 1.1).c(2.2, 1.6).gap(4, { dy: -0.7 }).flat(10).cp().bridge(8).c(-4, 1.2).flat(6).hill(8, 1.2).flat(9).kick(5, 1.2).gap(5, { dy: -0.9 }).c(-2.5, 3).land(4, 0.35).flat(9)
    .cp().hill(9, 1.5).flat(6).kick(5, 1.1).gap(4.5, { dy: -0.6 }).flat(8).cp().bridge(7, { dy: 0.7 }).flat(5).logs(2, 0.26, 4).bridge(6).flat(6).slope(8, -1.4).flat(8)),
  L('Heuwagen', b => b.flat(9).deck(6, 1.1, 4).c(-3, 2.2).flat(8).cp().boxes([0.5, 1.0], 2, 'hay').flat(8).c(-3, 1.1).hill(8, 1.3).flat(5).cp().deck(5, 1.3, 4.5).flat(1.6).deck(4, 0.6, 2).c(-7, 3).flat(9)
    .cp().boxes([0.5, 1.0, 0.5], 2.2, 'hay').flat(7).bumps(3, 5, 0.7).flat(5).cp().slope(8, 1.8).boxes([0.6], 3, 'hay').flat(6).kick(5, 1.2).land(10, 2.6).flat(8)),
  L('Mühlenhang', b => b.flat(8).slope(8, 3).flat(3).c(0).slope(8, 3).flat(3).cp().hill(6, -1).c(-3, 0.4).hill(6, -1.2).flat(6).kick(4, 0.8).gap(5, { dy: -1.4 }).flat(8).cp().land(12, 4.5).c(-2, 1).hill(9, 1.4).flat(8)
    .cp().slope(9, 3.4).flat(4).stairs(2, 3, 0.25).flat(6).hill(8, -1.4).flat(5).cp().logs(2, 0.28, 4).kick(5, 1.1).gap(5, { dy: -1 }).land(9, 2.2).flat(8)),
  L('Talstation', b => b.flat(9).logs(2, 0.28, 3.5).flat(3).deck(5, 1.4, 4).flat(8).cp().kick(5, 1.4).c(3, 2).gap(6, { dy: -0.6 }).flat(9).cp().stairs(3, 2.2, 0.28).c(-2, 1.4).flat(4).hill(7, 1.2).flat(8).cp().bridge(9, { dy: 1 }).flat(5).kick(4, 1).c(3, 1.8).land(9, 2.6).flat(8)
    .cp().seesaw(6, 0.6).flat(8).slope(8, 2).logs(2, 0.28, 3.5).flat(5).cp().deck(6, 1.5, 4.5).flat(8).kick(5, 1.4).gap(6, { dy: -0.8 }).land(8, 1.8).flat(9)),
  // ---------- 2 Sägewerk ----------
  L('Holzweg', b => b.flat(9).logs(4, 0.3, 2.6).c(-3, 1.5).flat(6).cp().slope(8, 1.6).pile(0.28).flat(8).c(-3).cp().plank(4, 1.2).flat(7).kick(4, 0.9).c(3, 1.8).land(8, 1.6).logs(2, 0.32, 3).flat(8)
    .cp().slope(8, 2.2).logs(3, 0.3, 3).flat(5).pile(0.3).flat(7).cp().boxes([0.5, 1], 2, 'boards').flat(8).kick(5, 1.2).gap(5, { dy: -0.8 }).land(8, 2).flat(8)),
  L('Wippensteg', b => b.flat(10).seesaw(6, 0.7).c(-3, 1.9).flat(8).cp().hill(7, 1).flat(6).seesaw(7, 0.9).flat(8).c(-5, 1.2).cp().slope(7, 2).flat(5).seesaw(6, 0.8).kick(5, 1).c(2, 1.8).land(8, 2.4).flat(9)
    .cp().barrels(2, 0.34).flat(7).seesaw(7, 1).flat(7).logs(2, 0.3, 3).cp().rope(9).flat(6).seesaw(6, 0.8).flat(6).land(9, 2).flat(8)),
  L('Fassparade', b => b.flat(10).barrels(2, 0.34).flat(7).c(-2).slope(8, -1.6).flat(3).barrels(3, 0.34).flat(8).cp().deck(5, 1.3, 4).c(-2.5, 2.5).flat(3).barrels(2, 0.36).flat(8).cp().kick(5, 1.3).c(2.5, 1.8).gap(5.5, { dy: -0.4 }).flat(11)
    .cp().slope(9, 2.6).barrels(3, 0.34).flat(8).logs(2, 0.32, 3).flat(6).cp().plank(5, 1.8).flat(7).barrels(2, 0.36).flat(6).kick(5, 1.2).land(9, 2.4).flat(8)),
  L('Bretterstapel', b => b.flat(9).boxes([0.45, 0.9, 1.35], 2.2, 'boards').c(-1, 2.6).flat(9).cp().boxes([0.5, 1, 0.5], 1.8, 'boards').flat(5).c(-2).crates(2).flat(8).cp().boxes([0.5, 1.0, 1.5], 2.3, 'boards').flat(1.6).boxes([1.1, 0.5], 2.4, 'boards').c(-5, 3).flat(9)
    .cp().seesaw(6, 0.8).flat(7).boxes([0.55, 1.1, 0.55], 2, 'boards').flat(7).cp().slope(8, 2).crates(2).flat(6).deck(6, 1.6, 4.4).flat(9).land(8, 2).flat(8)),
  L('Flößerbach', b => b.flat(10).rope(9).c(-4.5, 0.9).flat(8).cp().posts(10, 3, { pw: 2, hs: [0] }).c(-5, 1.4).flat(7).cp().slope(6, 1.4).rope(12).flat(6).kick(4, 1).c(2.5, 1.7).gap(5, { dy: -0.8 }).flat(10)
    .cp().posts(8, 2, { pw: 2.4 }).flat(7).logs(2, 0.32, 3).flat(5).cp().rope(11, { dy: 0.8 }).flat(6).kick(5, 1.3).gap(6, { dy: -1 }).land(7, 1.6).flat(9)),
  L('Waldstation', b => b.flat(9).logs(3, 0.33, 2.8).flat(4).seesaw(6, 0.85).c(-1, 2).flat(6).cp().slope(9, 3.5).flat(3).kick(4, 1).c(3, 1.9).gap(6.5, { dy: -1.2 }).flat(8).cp().pile(0.3).flat(6).boxes([0.55, 1.1], 2, 'boards').flat(7).cp().rope(10, { dy: 1 }).c(-5, 1.4).flat(4).land(9, 3).flat(9)
    .cp().barrels(2, 0.36).flat(6).posts(9, 3, { pw: 1.9, hs: [0, 0.25] }).flat(7).cp().stairs(3, 2, 0.35).flat(5).pile(0.32).flat(7).kick(5, 1.5).gap(7, { dy: -1 }).land(8, 2.2).flat(9)),
  // ---------- 3 Kupfergrube ----------
  L('Lorenweg', b => b.flat(9).deck(7, 1.2, 4).c(-3, 2.3).flat(6).hill(6, 1.1).cp().slope(9, 4).flat(4).crumble(7.5).c(-4, 1.1).flat(8).cp().kick(5, 1.3).c(3, 1.9).gap(6, { dy: -1.2 }).land(6, 1.4).flat(9)
    .cp().rock(1.8, 0.35).flat(4).crumble(7.5).flat(7).stairs(3, 2, 0.34).flat(5).cp().seesaw(6, 0.85).flat(6).kick(5, 1.4).gap(6.5, { dy: -1.2 }).land(8, 2).flat(8)),
  L('Bröckelsteg', b => b.flat(10).crumble(9).c(-4, 1).flat(7).cp().stairs(3, 2, 0.34).flat(4).crumble(9, { dy: 1.2 }).flat(6).c(-2, 1.1).cp().kick(4, 1.1).gap(5.5, { dy: -0.6 }).c(-3, 2.8).flat(5).crumble(7.5, { delay: 0.35 }).flat(9)
    .cp().boxes([0.55, 1.1], 2.1, 'ore').flat(7).crumble(10.5).flat(7).cp().slope(8, 2.6).rock(2, 0.5).flat(5).crumble(7.5, { dy: 1 }).flat(5).land(9, 3.4).flat(8)),
  L('Förderband', b => b.flat(8).plank(6, 2.4).flat(9).c(-6, 1.4).cp().slope(8, 3.6).flat(3).hill(5, -1).flat(4).posts(12, 4, { pw: 1.9, hs: [0, 0.3] }).c(-6, 1.8).flat(8).cp().deck(5, 1.6, 4).flat(7).c(-8.5, 3).kick(4, 1).land(9, 3).flat(9)
    .cp().posts(9, 3, { pw: 1.8, hs: [0.2, 0.4] }).flat(7).plank(5, 2).flat(8).cp().logs(3, 0.32, 2.8).flat(5).deck(6, 1.8, 4.6).flat(9).kick(5, 1.5).gap(7, { dy: -1 }).flat(9)),
  L('Schachtsprung', b => b.flat(12).kick(6, 1.8).c(3.5, 2.2).gap(8, { dy: -1 }).flat(10).cp().slope(7, -2).flat(4).kick(5, 1.5).gap(7, { dy: 0 }).c(-3.5, 2.9).flat(11).cp().land(9, 3.5).kick(6, 1.7).c(3, 2).gap(8.5, { dy: -1.4 }).land(5, 0.8).flat(9)
    .cp().hill(8, 1.4).flat(6).kick(5, 1.5).gap(7, { dy: -0.6 }).flat(10).cp().stairs(3, 2, 0.36).flat(8).kick(6, 1.8).gap(8.5, { dy: -1.6 }).land(8, 2).flat(9)),
  L('Geröllhalde', b => b.flat(8).rock(1.6, 0.35).flat(1.8).rock(2, 0.5).flat(2.2).c(-1).rock(1.8, 0.37).flat(5).cp().slope(9, 3.4).rock(1.8, 0.37).flat(2.5).rock(2.2, 0.6).flat(6).c(-3).cp().land(10, 4).rock(2.4, 0.6).flat(3).kick(4, 1.1).gap(5.5, { dy: -0.5 }).c(-2.7, 2.7).flat(4).rock(2, 0.5).flat(9)
    .cp().rock(2, 0.5).flat(2.5).rock(2.2, 0.6).flat(5).crumble(7.5).flat(7).cp().slope(9, 3.6).rock(2, 0.55).flat(4).boxes([0.6, 1.1], 2, 'ore').flat(7).land(10, 3.6).flat(8)),
  L('Grubenstation', b => b.flat(9).lift(8, 4.4, { dx: 3.3, T: 7.9 }).c(-4, 1.2).flat(8).cp().boxes([0.55, 1.1], 2.1, 'ore').flat(7).crumble(9, { dy: 0.8 }).c(-4, 1.1).flat(8).cp().slope(8, 3).seesaw(7, 0.95).flat(6).cp().kick(6, 1.8).c(4, 2.2).gap(8, { dy: -1.4 }).flat(4).land(7, 2).flat(9)
    .cp().rock(2.2, 0.6).flat(5).lift(9, 4.4, { dx: 4.3, T: 8.9 }).flat(7).cp().stairs(4, 2, 0.34).flat(5).posts(9, 3, { pw: 1.8, hs: [0, 0.35] }).flat(6).land(9, 3.4).flat(9)),
  // ---------- 4 Eissee ----------
  L('Glatteis', b => b.flat(8).ice().flat(10).c(-3).hill(9, 0.8).flat(4).ice(false).flat(5).cp().ice().slope(9, -2.4).flat(5).ice(false).flat(3).kick(4, 0.9).c(3, 1.7).land(7, 1.2).flat(6).cp().ice().bumps(3, 6, 0.55).c(-3, 0.9).ice(false).flat(10)
    .cp().ice().hill(8, 0.9).flat(4).ice(false).logs(2, 0.3, 3).flat(5).cp().ice().slope(9, 1.6).flat(3).ice(false).kick(5, 1.3).gap(6, { dy: -0.8, kind: 'ice' }).ice().slope(9, -2).ice(false).flat(9)),
  L('Schneeschanze', b => b.flat(11).kick(6, 1.7).c(4, 2.3).gap(7.5, { dy: -1, kind: 'ice' }).land(5, 0.9).flat(8).cp().slope(8, 2.8).ice().flat(4).ice(false).flat(3).kick(5, 1.4).c(3, 2).gap(7, { dy: -1, kind: 'ice' }).flat(9).cp().hill(8, 1.7).c(-4, 3).flat(9)
    .cp().ice().flat(6).ice(false).flat(5).kick(6, 1.8).gap(8, { dy: -1.4, kind: 'ice' }).flat(9).cp().stairs(3, 2, 0.36).ice().flat(5).ice(false).flat(3).kick(5, 1.4).land(10, 3.4).flat(9)),
  L('Hängebrücke', b => b.flat(9).rope(13, { kind: 'ice' }).c(-6.5, 0.9).flat(7).cp().ice().slope(7, -1.6).ice(false).flat(5).rope(11, { dy: 1.4, kind: 'ice' }).flat(6).c(-2).cp().logs(2, 0.32, 3).rope(9, { kind: 'ice' }).flat(4).kick(4, 1).c(2.6, 1.8).gap(5.5, { dy: -0.8, kind: 'ice' }).flat(10)
    .cp().rope(12, { dy: -1, kind: 'ice' }).flat(6).rock(2, 0.5).flat(5).cp().ice().hill(8, 1).ice(false).flat(4).rope(13, { dy: 1.2, kind: 'ice' }).flat(6).land(9, 3).flat(9)),
  L('Staumauer', b => b.flat(8).stairs(4, 2.2, 0.36).c(-1, 1.4).flat(4).stairs(3, 1.8, 0.35).flat(5).cp().posts(14, 4, { pw: 2, hs: [0, 0.35, 0.1], kind: 'ice' }).c(-7, 2).flat(7).cp().deck(6, 1.7, 4.4).flat(2).boxes([1, 0.5], 2, 'ore').flat(6).c(-2).land(10, 4).flat(9)
    .cp().boxes([0.5, 1.0, 1.45], 2.2, 'ore').flat(9).posts(9, 3, { pw: 1.8, hs: [0.2, 0.45], kind: 'ice' }).flat(7).cp().stairs(4, 2, 0.35).flat(8).kick(5, 1.5).gap(7.5, { dy: -1, kind: 'ice' }).land(8, 2.4).flat(9)),
  L('Eisgang', b => b.flat(9).lift(9, 4.4, { dx: 4.3, T: 8.9, kind: 'ice' }).c(-4, 1.3).flat(7).cp().ice().hill(8, 1).ice(false).flat(5).crumble(9, { kind: 'ice' }).c(-4, 1.1).flat(7).cp().lift(9, 4.4, { dx: 4.3, T: 8.9, ph: 0.5, kind: 'ice' }).flat(6).kick(5, 1.4).c(3, 2).gap(7, { dy: -1, kind: 'ice' }).flat(10)
    .cp().ice().flat(5).ice(false).posts(9, 3, { pw: 1.9, hs: [0.1, 0.3], kind: 'ice' }).flat(7).cp().crumble(10.5, { kind: 'ice' }).flat(6).pile(0.32).flat(6).land(9, 3).flat(9)),
  L('Seestation', b => b.flat(9).pile(0.32).flat(5).rope(11, { kind: 'ice' }).c(-5, 1).flat(6).cp().stairs(4, 2, 0.35).flat(5).ice().slope(8, -2).ice(false).flat(5).kick(5, 1.5).c(3.5, 2).gap(7.5, { dy: -0.6, kind: 'ice' }).flat(8).cp().seesaw(7, 1).flat(5).posts(9, 3, { pw: 1.7, hs: [0.1, 0.4], kind: 'ice' }).flat(6).cp().land(12, 5).c(-4, 1).kick(5, 1.4).gap(7, { dy: -0.8, kind: 'ice' }).flat(10)
    .cp().crumble(9, { kind: 'ice' }).flat(11).lift(9, 4.4, { dx: 4.3, T: 8.9, kind: 'ice' }).flat(7).cp().boxes([0.55, 1.1], 2, 'ore').flat(8).kick(6, 1.8).gap(8.5, { dy: -1.4, kind: 'ice' }).land(7, 1.6).flat(9)),
  // ---------- 5 Gipfelgrat ----------
  L('Gratweg', b => b.flat(9).rock(2, 0.55).flat(3).posts(9, 3, { pw: 1.8, hs: [0.1, 0.35], d: 14, kind: 'abyss' }).c(-4.5, 1.8).flat(7).cp().flat(7).slope(9, 4.4).flat(6).kick(4, 1.2).c(3, 1.9).gap(7, { dy: -1.2, d: 14, kind: 'abyss' }).flat(9).cp().rock(2.2, 0.65).flat(3).rock(2.4, 0.7).flat(5).land(8, 3).c(-2).flat(9)
    .cp().crumble(9, { d: 14, kind: 'abyss' }).flat(6).stairs(4, 2, 0.35).flat(5).cp().posts(12, 4, { pw: 1.8, hs: [0.1, 0.4], d: 14, kind: 'abyss' }).flat(8).kick(5, 1.6).gap(7.5, { dy: -1, d: 14, kind: 'abyss' }).land(8, 2.6).flat(9)),
  L('Gondelfahrt', b => b.flat(9).lift(10, 4.4, { dx: 5.3, T: 9.9, d: 14, kind: 'abyss' }).c(-5, 1.4).flat(8).cp().lift(10, 4.4, { dx: 5.3, T: 9.9, ph: 0.5, d: 14, kind: 'abyss' }).flat(7).c(-2).cp().boxes([0.55, 1.1, 0.6], 2, 'ore').flat(7).lift(10, 4.4, { dx: 5.3, T: 9.9, d: 14, kind: 'abyss' }).c(-5, 1.4).flat(10)
    .cp().rock(2.2, 0.65).flat(5).lift(10, 4.4, { dx: 5.3, T: 9.9, ph: 0.36, d: 14, kind: 'abyss' }).flat(8).cp().rope(11, { dy: 1, d: 14, kind: 'abyss' }).flat(15).kick(6, 1.8).gap(8.5, { dy: -1.4, d: 14, kind: 'abyss' }).flat(9)),
  L('Wolkenleiter', b => b.flat(8).stairs(5, 2, 0.36).c(-1, 1.5).flat(5).cp().plank(4.5, 1.9).flat(6).boxes([0.5, 1.0, 1.5], 2.2, 'ore').flat(8).c(-9, 3.2).cp().stairs(3, 1.7, 0.37).flat(4).crumble(9, { dy: 1.4, d: 14, kind: 'abyss' }).c(-4.5, 1.2).flat(5).land(9, 4).flat(9)
    .cp().boxes([0.52, 1.04, 1.56], 2.2, 'ore').flat(9).stairs(5, 1.9, 0.36).flat(5).cp().plank(5, 2.2).flat(7).posts(9, 3, { pw: 1.8, hs: [0.25, 0.5], d: 14, kind: 'abyss' }).flat(6).land(11, 5).flat(9)),
  L('Sturmkante', b => b.flat(12).kick(6, 2).c(4, 2.5).gap(9, { dy: -1.4, d: 14, kind: 'abyss' }).flat(9).cp().rope(13, { d: 14, kind: 'abyss' }).flat(9).kick(5, 1.6).c(4, 2).gap(6.8, { dy: -0.6, d: 14, kind: 'abyss' }).flat(10).cp().logs(2, 0.36, 2.6).flat(6).kick(6, 2).gap(9, { dy: -2, d: 14, kind: 'abyss' }).c(-4, 4.2).land(5, 0.8).flat(9)
    .cp().hill(8, 1.6).flat(6).kick(6, 1.9).gap(9, { dy: -1, d: 14, kind: 'abyss' }).flat(10).cp().crumble(9, { d: 14, kind: 'abyss' }).flat(17).kick(6, 2).gap(9.5, { dy: -2, d: 14, kind: 'abyss' }).land(8, 2).flat(9)),
  L('Polarlicht', b => b.flat(9).ice().hill(8, 1.2).slope(7, -2).ice(false).flat(4).posts(12, 4, { pw: 1.7, hs: [0, 0.4, 0.15], d: 14, kind: 'abyss' }).c(-6, 1.9).flat(8).cp().seesaw(7, 1.1).flat(6).crumble(10.5, { delay: 0.35, d: 14, kind: 'abyss' }).c(-5, 1.1).flat(8).cp().flat(7).slope(9, 4.6).flat(4).rock(2.4, 0.6).flat(15).kick(5, 1.5).c(3, 2).gap(7.4, { dy: -1.2, d: 14, kind: 'abyss' }).flat(10)
    .cp().ice().flat(5).ice(false).boxes([0.55, 1.1], 2, 'ore').flat(7).rope(12, { d: 14, kind: 'abyss' }).flat(6).cp().stairs(4, 1.9, 0.36).flat(5).seesaw(7, 1).flat(6).land(11, 4.6).flat(9)),
  L('Gipfelstation', b => b.flat(9).stairs(4, 2, 0.36).flat(4).pile(0.3).flat(6).cp().lift(10, 4.4, { dx: 5.3, T: 9.9, ph: 0.74, d: 14, kind: 'abyss' }).c(-5, 1.4).flat(8).cp().rope(12, { dy: 1.6, d: 14, kind: 'abyss' }).flat(5).boxes([0.55, 1.1], 2, 'ore').flat(7).cp().kick(6, 1.9).c(4, 2.4).gap(8, { dy: -1, d: 14, kind: 'abyss' }).flat(9).seesaw(7, 1.1).flat(6).cp().posts(12, 4, { pw: 1.7, hs: [0.1, 0.45, 0.2], d: 14, kind: 'abyss' }).flat(6).land(10, 4.5).c(-2).kick(5, 1.4).gap(7.5, { dy: -0.6, d: 14, kind: 'abyss' }).flat(10)
    .cp().pile(0.3).flat(6).crumble(10.5, { dy: 1, d: 14, kind: 'abyss' }).flat(7).cp().lift(10, 4.4, { dx: 5.3, T: 9.9, ph: 0.74, d: 14, kind: 'abyss' }).flat(8).stairs(3, 1.9, 0.37).flat(18).kick(6, 2).gap(9.2, { dy: -1.6, d: 14, kind: 'abyss' }).land(9, 2.6).flat(9)),
];
const cache = [];
export function getTrack(i) {
  if (!cache[i]) { const t = TRACKS[i].build(new Builder()).end(); t.id = i; t.name = TRACKS[i].name; t.region = Math.floor(i / 6); cache[i] = t; }
  return cache[i];
}
