// Große Bauten, über die der Weg führt: Scheune, Sägehalle, Bagger, Raddampfer, Sternwarte.
// Die Oberkante folgt genau der Fahrlinie (b.pts), alles andere richtet sich danach. Nur Bild, die Physik kennt hier ganz normalen Boden.
import * as T from '../vendor/three.min.js';

// ---------- Gelände unter den Bauten ----------
// Dieselbe Strecke, nur läuft die Erde unter jedem Bau unten durch. Ohne Bauten kommt die Strecke selbst zurück
export function gelaende(track) {
  if (!track.bauten?.length) return track;
  const ground = track.ground.map(g => ({ ...g, pts: g.pts.map(p => ({ ...p })) }));
  for (const b of track.bauten) {
    // Folgt direkt eine Schlucht, bleibt die Erde bis zur Kante unten, sonst läuft sie auf die Höhe am Ende zu
    const hoch = b.y2 > b.y1 && track.pits.some(p => p.x1 > b.x2 - .1 && p.x1 < b.x2 + .6), tief = Math.min(b.y1, b.y2);
    const linie = x => hoch ? b.y1 : b.y1 + (b.y2 - b.y1) * (x - b.x1) / (b.x2 - b.x1);
    b.boden = x => Math.min(linie(x), x > b.x1 + .05 && x < b.x2 - .05 ? fahrt(b, x) - .06 : 1e9);
    const G = ground.find(g => g.pts[0].x <= b.x1 + .01 && g.pts.at(-1).x >= b.x2 - .01); if (!G) continue;
    const neu = [], n = Math.max(2, Math.ceil((b.x2 - b.x1) / .9)); for (let q = 1; q < n; q++) { const x = b.x1 + (b.x2 - b.x1) * q / n; neu.push({ x, y: b.boden(x) }); }
    const vor = G.pts.filter(p => p.x <= b.x1 + 1e-6), nach = G.pts.filter(p => p.x >= b.x2 - 1e-6 && !(hoch && p.x < b.x2 + 1e-6));
    if (hoch) { neu.push({ x: b.x2, y: tief }); for (const p of nach) if (p.x < b.x2 + .7 && p.y > tief - .05) p.y = tief - .05; }
    G.pts = [...vor, ...neu, ...nach];
  }
  const all = ground.flatMap((g, i) => i ? g.pts.slice(1) : g.pts), seg = x => { let a = 0, c = all.length - 1; while (c - a > 1) { const m = (a + c) >> 1; if (all[m].x <= x) a = m; else c = m; } return [all[a], all[c]]; };
  const groundAt = x => { const [a, c] = seg(x); return a.y + (c.y - a.y) * Math.min(1, Math.max(0, (x - a.x) / ((c.x - a.x) || 1))); };
  const rideAt = x => { const p = track.pits.find(q => x > q.x1 - .3 && x < q.x2 + .3); if (!p) return groundAt(x); const a = groundAt(p.x1 - .32), c = groundAt(p.x2 + .32); return a + (c - a) * (x - p.x1) / (p.x2 - p.x1); };
  return { ...track, ground, all, groundAt, rideAt };
}
export const amBau = (track, x, m = 0) => !!track.bauten?.some(b => x > b.x1 - m && x < b.x2 + m);
// Höhe der Fahrlinie über dem Bau
function fahrt(b, x) { const P = b.pts; if (x <= P[0].x) return P[0].y; for (let i = 1; i < P.length; i++) if (x <= P[i].x) { const a = P[i - 1], c = P[i], d = c.x - a.x; return d < 1e-6 ? c.y : a.y + (c.y - a.y) * (x - a.x) / d; } return P.at(-1).y; }

// ---------- Netz: sammelt Flächen je Werkstoff ----------
const farben = {}, rgb = f => farben[f] ||= (c => [c.r, c.g, c.b])(new T.Color(f));
export class Netz {
  constructor() { this.L = {}; }
  auf(name) { this.o = this.L[name] ||= { p: [], n: [], c: [] }; return this; }
  punkt(v, n, f, k) { const o = this.o, c = rgb(f); o.p.push(v[0], v[1], v[2]); o.n.push(n[0], n[1], n[2]); o.c.push(c[0] * k, c[1] * k, c[2] * k); }
  // Viereck gegen den Uhrzeigersinn. k: Helligkeit je Ecke, N: eigene Normalen je Ecke
  eck4(a, b, c, d, f, k = 1, N) { let n; if (!N) { const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], w = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]; n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = [n[0] / l, n[1] / l, n[2] / l]; } const V = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) this.punkt(V[i], N ? N[i] : n, f, Array.isArray(k) ? k[i] : k); return this; }
  eck3(a, b, c, f, k = 1) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const v of [a, b, c]) this.punkt(v, [n[0] / l, n[1] / l, n[2] / l], f, k); return this; }
  // Quader an den Achsen. ohne: weggelassene Seiten (v vorn, h hinten, l, r, o oben, u unten). Unten etwas dunkler
  quader(x0, x1, y0, y1, z0, z1, f, ohne = 'hu', k = 1) {
    const A = [x0, y0, z1], B = [x1, y0, z1], C = [x1, y1, z1], D = [x0, y1, z1], E = [x0, y0, z0], F = [x1, y0, z0], G = [x1, y1, z0], H = [x0, y1, z0], g = [k * .8, k * .8, k, k];
    if (!ohne.includes('v')) this.eck4(A, B, C, D, f, g); if (!ohne.includes('h')) this.eck4(F, E, H, G, f, g); if (!ohne.includes('l')) this.eck4(E, A, D, H, f, g); if (!ohne.includes('r')) this.eck4(B, F, G, C, f, g); if (!ohne.includes('o')) this.eck4(D, C, G, H, f, k); if (!ohne.includes('u')) this.eck4(E, F, B, A, f, k * .6); return this;
  }
  // Balken in der Bildebene von a nach b
  balken(ax, ay, bx, by, d, z0, z1, f, k = 1) { const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l * d / 2, ny = (bx - ax) / l * d / 2; const v = (x, y, s, z) => [x + nx * s, y + ny * s, z]; const A = v(ax, ay, -1, z1), B = v(bx, by, -1, z1), C = v(bx, by, 1, z1), D = v(ax, ay, 1, z1), E = v(ax, ay, -1, z0), F = v(bx, by, -1, z0), G = v(bx, by, 1, z0), H = v(ax, ay, 1, z0); this.eck4(A, B, C, D, f, k).eck4(D, C, G, H, f, k * 1.08).eck4(E, F, B, A, f, k * .62).eck4(B, F, G, C, f, k * .85).eck4(E, A, D, H, f, k * .85); return this; }
  // Rundes Rohr von a nach b, vorn und hinten verschieden dick
  rohr(a, b, ra, rb, n, f, deckel = 0, k = 1) {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new T.Vector3(0, 0, 1); if (Math.abs(d.z) > .9) u.set(0, 1, 0); const s = new T.Vector3().crossVectors(u, d).normalize(), t = new T.Vector3().crossVectors(d, s);
    const R = i => { const w = i / n * Math.PI * 2, c = Math.cos(w), q = Math.sin(w); return [s.x * c + t.x * q, s.y * c + t.y * q, s.z * c + t.z * q]; }, P = (m, r, v) => [m[0] + v[0] * r, m[1] + v[1] * r, m[2] + v[2] * r];
    for (let i = 0; i < n; i++) { const v = R(i), w = R(i + 1); this.eck4(P(a, ra, v), P(a, ra, w), P(b, rb, w), P(b, rb, v), f, k, [v, w, w, v]); if (deckel & 2) this.eck3(b, P(b, rb, v), P(b, rb, w), f, k * 1.05); if (deckel & 1) this.eck3(a, P(a, ra, w), P(a, ra, v), f, k * .95); } return this;
  }
  // Scheibe nach vorn, innen und außen verschieden hell
  scheibe(x, y, z, r, n, f, k0 = 1, k1 = 1, a0 = 0, a1 = Math.PI * 2) { const N = [0, 0, 1]; for (let i = 0; i < n; i++) { const v = a0 + (a1 - a0) * i / n, w = a0 + (a1 - a0) * (i + 1) / n; this.punkt([x, y, z], N, f, k0); this.punkt([x + Math.cos(v) * r, y + Math.sin(v) * r, z], N, f, k1); this.punkt([x + Math.cos(w) * r, y + Math.sin(w) * r, z], N, f, k1); } return this; }
  ring(x, y, z, r0, r1, n, f, k = 1, a0 = 0, a1 = Math.PI * 2, dick = 0) { for (let i = 0; i < n; i++) { const v = a0 + (a1 - a0) * i / n, w = a0 + (a1 - a0) * (i + 1) / n, p = (q, r, zz) => [x + Math.cos(q) * r, y + Math.sin(q) * r, zz]; this.eck4(p(v, r0, z), p(v, r1, z), p(w, r1, z), p(w, r0, z), f, k); if (dick) this.eck4(p(v, r1, z), p(v, r1, z - dick), p(w, r1, z - dick), p(w, r1, z), f, k * .9); } return this; }
  // Eiszapfen
  zapfen(x, y, z, r, l, f) { const p = i => [x + Math.cos(i * 2.094 + 1) * r, y, z + Math.sin(i * 2.094 + 1) * r]; for (let i = 0; i < 3; i++) this.eck3([x, y - l, z], p(i + 1), p(i), f, 1); return this; }
  fertig(g, werk) { for (const name in this.L) { const o = this.L[name]; if (!o.p.length) continue; const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); ge.computeBoundingSphere(); const m = new T.Mesh(ge, werk(name)); m.castShadow = m.receiveShadow = name !== 'glut'; g.add(m); } }
}

const EIGENE = {}; // farbe: matt, lack: leicht glänzend, glut: leuchtet von selbst
export const eigen = n => EIGENE[n] ||= (m => { m.userData.keep = true; return m; })(n === 'glut' ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }) : n === 'lack' ? new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .25, side: T.DoubleSide }) : new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));

// ---------- Gemeinsames ----------
const VORN = 1.95; // Vorderseite der Bauten, davor bleibt ein Streifen Wiese
// Teilt die Fahrlinie in Stücke von höchstens ds Metern
function stuecke(b, ds) { const L = []; for (let i = 1; i < b.pts.length; i++) { const a = b.pts[i - 1], c = b.pts[i], n = Math.max(1, Math.round(Math.hypot(c.x - a.x, c.y - a.y) / ds)); for (let q = 0; q < n; q++) L.push([a.x + (c.x - a.x) * q / n, a.y + (c.y - a.y) * q / n, a.x + (c.x - a.x) * (q + 1) / n, a.y + (c.y - a.y) * (q + 1) / n]); } return L; }
// Dachfläche aus Schindeln oder Platten. Liegt überall höchstens 3 cm unter der Fahrlinie, nie darüber
function belag(N, r, b, o) { let reihe = 0; for (const [xa, ya, xb, yb] of stuecke(b, o.ds)) { reihe++; const ab = yb < ya - 1e-4, t = o.stufe ?? .03; let z = o.z0 - (reihe % 2 ? 0 : o.breit * .5); while (z < o.z1 - 1e-3) { const za = Math.max(o.z0, z), zb = Math.min(o.z1, z + o.breit * (.9 + r() * .2)), k = .8 + r() * .34, f = o.farben[Math.floor(r() * o.farben.length)]; z = zb; if (zb - za < .01) continue; const da = ab ? t : 0, db = ab ? 0 : t; { const u = k * (o.kante ?? .74), kk = ab ? [u, k, k, u] : [k, u, u, k]; N.eck4([xa, ya - da, zb], [xb, yb - db, zb], [xb, yb - db, za], [xa, ya - da, za], f, kk); } if (t && Math.abs(yb - ya) > .02) { const x = ab ? xb : xa, y = ab ? yb : ya, [p, q] = ab ? [zb, za] : [za, zb]; N.eck4([x, y - t, p], [x, y - t, q], [x, y, q], [x, y, p], f, k * .45); } } } }
// Leiste an der Kante: zeigt den Weg von vorn auf einen Blick
function leiste(N, b, d, z0, z1, f, k = 1) { for (const [xa, ya, xb, yb] of stuecke(b, 1.2)) N.eck4([xa, ya - d, z1], [xb, yb - d, z1], [xb, yb, z1], [xa, ya, z1], f, [k * .86, k * .86, k, k]).eck4([xa, ya, z1], [xb, yb, z1], [xb, yb, z0], [xa, ya, z0], f, k * 1.04).eck4([xa, ya - d, z0], [xb, yb - d, z0], [xb, yb - d, z1], [xa, ya - d, z1], f, k * .5); }
// Wand aus einzelnen Brettern von unten(x) bis oben(x), unten und unter dem Dach dunkler
function wand(N, r, x0, x1, unten, oben, z, w, farben, k = 1) { const n = Math.max(1, Math.round((x1 - x0) / w)); for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n - .012, ua = unten(xa), ub = unten(xb), oa = Math.max(ua, oben(xa)), ob = Math.max(ub, oben(xb)); if (oa <= ua + .02 && ob <= ub + .02) continue; const f = farben[Math.floor(r() * farben.length)], q = k * (.84 + r() * .26), v = z + r() * .03, ma = ua + (oa - ua) * .72, mb = ub + (ob - ub) * .72; N.eck4([xa, ua, v], [xb, ub, v], [xb, mb, v], [xa, ma, v], f, [q * .66, q * .66, q, q]).eck4([xa, ma, v], [xb, mb, v], [xb, ob, v], [xa, oa, v], f, [q, q, q * .6, q * .6]); } }
// Fenster mit warmem Licht, Rahmen und Kreuz
function fenster(N, x, y, z, w, h, rahmen, licht = '#ffcf7a', kreuz = 1) { N.auf('glut').eck4([x - w / 2, y - h / 2, z + .03], [x + w / 2, y - h / 2, z + .03], [x + w / 2, y + h / 2, z + .03], [x - w / 2, y + h / 2, z + .03], licht, [1, 1, .72, .72]); N.auf('farbe'); const t = .07; N.quader(x - w / 2 - t, x + w / 2 + t, y - h / 2 - t, y - h / 2, z, z + .11, rahmen).quader(x - w / 2 - t, x + w / 2 + t, y + h / 2, y + h / 2 + t, z, z + .09, rahmen).quader(x - w / 2 - t, x - w / 2, y - h / 2, y + h / 2, z, z + .08, rahmen).quader(x + w / 2, x + w / 2 + t, y - h / 2, y + h / 2, z, z + .08, rahmen); if (kreuz) N.quader(x - .025, x + .025, y - h / 2, y + h / 2, z, z + .07, rahmen).quader(x - w / 2, x + w / 2, y - .02, y + .03, z, z + .065, rahmen); }
// Schneefleck mit unregelmäßigem Rand. P(u, v) legt ihn auf die Fläche
function schnee(N, r, P, u, v, ru, rv, f) { const n = 11, R = Array.from({ length: n }, () => .72 + r() * .5), p = (i, k) => { const w = i / n * Math.PI * 2, q = R[i % n] * k; return P(u + Math.cos(w) * ru * q, v - Math.sin(w) * rv * q, k); }, m = P(u, v, 0); for (let i = 0; i < n; i++) N.eck3(m, p(i, .72), p(i + 1, .72), f, 1.06).eck4(p(i, .72), p(i, 1), p(i + 1, 1), p(i + 1, .72), f, [1.04, .9, .9, 1.04]); }
// Bereiche, in denen f(x) über m liegt
function bereiche(f, b, m) { const L = []; let von = null; for (let x = b.x1; x <= b.x2 + 1e-6; x += .1) { const an = f(Math.min(x, b.x2)) > m; if (an && von === null) von = x; if (!an && von !== null) { L.push([von, x]); von = null; } } if (von !== null) L.push([von, b.x2]); return L; }
const breiteste = L => L.reduce((a, q) => !a || q[1] - q[0] > a[1] - a[0] ? q : a, null);

const BAUTEN = {
  // ---------- Scheune ----------
  scheune(N, r, b, U, H, h) {
    const d = .3, rot = ['#a4432c', '#b04c31', '#993c28', '#b85a38'], holz = '#5b3a22', creme = '#f3e3c0', unten = x => U(x) - .35, oben = x => H(x) - d * .6;
    N.auf('farbe'); belag(N, r, b, { ds: .34, breit: .46, z0: -6.4, z1: VORN + .28, farben: ['#8a5540', '#965f46', '#7b4a39', '#a2694c', '#8d5b4a'], kante: .62 }); leiste(N, b, d, VORN + .24, VORN + .36, creme);
    const Z = bereiche(h, b, 1.15), haupt = breiteste(Z);
    // Rampen: Heuballen unter der Schräge
    for (let x = b.x1 + .1; x < b.x2 - .5; x += .98) { if (haupt && x + .5 > haupt[0] && x + .5 < haupt[1]) continue; const t = Math.min(H(x), H(x + .94)) - d - .02; for (let y = U(x) - .1; y < t; y += .52) { const y1 = Math.min(y + .5, t); if (y1 - y < .1) break; N.quader(x, x + .94, y, y1, 0, VORN + (r() - .5) * .16, ['#e3b954', '#d9ab45', '#ecc768'][Math.floor(r() * 3)], 'hulr', .9 + r() * .2); for (const q of [.22, .66]) N.quader(x + q, x + q + .05, y, y1, 1, VORN + .1, '#b98a30', 'hulro'); } }
    if (!haupt) return; const [xa, xe] = haupt, w = xe - xa;
    N.auf('rinde'); wand(N, r, xa, xe, unten, oben, VORN - .12, .3, rot, 1.25);
    // Steinsockel
    N.auf('block'); for (let x = xa - .05; x < xe - .2; ) { const e = Math.min(xe + .05, x + .6 + r() * .55); N.quader(x, e - .03, U(x) - .4, U((x + e) / 2) + .42 + r() * .08, 0, VORN + .02 + r() * .06, '#c9bda6', 'hu', .85 + r() * .2); x = e; }
    // Seitenwände, falls der Bau nicht bis auf den Boden läuft
    N.auf('rinde'); if (h(xa + .02) > 1.4) N.eck4([xa, unten(xa), -6], [xa, unten(xa), VORN - .12], [xa, oben(xa), VORN - .12], [xa, oben(xa), -6], rot[0], .8); if (h(xe - .02) > 1.4) N.eck4([xe, unten(xe), VORN - .12], [xe, unten(xe), -6], [xe, oben(xe), -6], [xe, oben(xe), VORN - .12], rot[0], .8);
    // Höchste Stelle, Tor darunter
    let xs = xa; for (let x = xa; x < xe; x += .1) if (h(x) > h(xs) + .01) xs = x; { let e = xs; while (e < xe && h(e) > h(xs) - .03) e += .1; xs = (xs + e) / 2; }
    const hs = h(xs), tw = Math.min(2.7, w * .26), th = Math.min(2.5, hs - 1.3), xt = Math.max(xa + tw + .4, Math.min(xe - tw - .4, xs)), y0 = U(xt) - .02, z = VORN - .1;
    // Fachwerk
    N.auf('balken'); const bal = (ax, ay, bx, by, t = .2) => N.balken(ax, ay, bx, by, t, z, z + .13, holz, 1.15), riegel = [2.05, 4.1, 6.1].filter(q => q < hs - .5);
    const frei = (x, m) => Math.abs(x - xt) > tw / 2 + m; const pf = []; for (let x = xa + .15; x < xe - .4; x += w / Math.max(3, Math.round(w / 2.2))) if (frei(x, .3)) pf.push(x); pf.push(xt - tw / 2 - .12, xt + tw / 2 + .12, xe - .15); pf.sort((p, q) => p - q);
    for (const x of pf) if (h(x) > 1) N.quader(x - .1, x + .1, U(x) + .3, oben(x), z, z + .12, holz, 'hu', 1.1);
    for (const q of riegel) { let v = null; for (let x = xa; x <= xe + .01; x += .1) { const an = h(x) - d > q && !(q < th + .2 && !frei(x, 0)); if (an && v === null) v = x; if ((!an || x + .1 > xe) && v !== null) { if (x - v > .5) bal(v, U(v) + q, x, U(x) + q); v = null; } } }
    for (let i = 1; i < pf.length; i++) { const p = pf[i - 1] + .1, q = pf[i] - .1; if (q - p < .8 || (p < xt && q > xt)) continue; const u = i % 2 ? [p, q] : [q, p]; if (Math.min(h(p), h(q)) > 2.6) bal(u[0], U(u[0]) + .45, u[1], U(u[1]) + 1.95, .13); }
    // Tor: offen, innen warmes Licht und Heu
    N.auf('glut').eck4([xt - tw / 2, y0, z + .02], [xt, y0, z + .02], [xt, y0 + th, z + .02], [xt - tw / 2, y0 + th, z + .02], '#ffb552', [.42, 1.05, .5, .16]).eck4([xt, y0, z + .02], [xt + tw / 2, y0, z + .02], [xt + tw / 2, y0 + th, z + .02], [xt, y0 + th, z + .02], '#ffb552', [1.05, .42, .16, .5]);
    N.auf('farbe'); for (const [x, y, s] of [[-.95, 0, 1], [-.05, 0, 1.05], [.72, 0, .8], [-.5, .56, .95]]) if (Math.abs(x) < tw / 2 - .2 && y + .5 < th) N.quader(xt + x - .42 * s, xt + x + .42 * s, y0 + y, y0 + y + .55 * s, z, z + .16 + .08 * s, '#eec463', 'hu', .95); N.quader(xt - tw / 2 - .1, xt + tw / 2 + .1, y0 + th, y0 + th + .16, z, z + .2, creme);
    for (const s of [-1, 1]) { const a = xt + s * (tw / 2 + .06), e = a + s * tw * .46, l = Math.min(a, e), q = Math.max(a, e); if (l < xa + .1 || q > xe - .1 || Math.min(h(l), h(q)) < th + .5) continue; N.auf('farbe').quader(l, q, y0 + .06, y0 + th, z + .1, z + .19, '#7f3322', 'hu'); N.auf('balken'); for (const [p, o] of [[y0 + .12, y0 + th - .06], [y0 + th - .06, y0 + .12]]) N.balken(l + .05, p, q - .05, o, .09, z + .19, z + .23, creme, 1.3); N.quader(l, q, y0 + .06, y0 + .17, z + .19, z + .24, creme).quader(l, q, y0 + th - .12, y0 + th, z + .19, z + .24, creme).quader(l, l + .1, y0 + .06, y0 + th, z + .19, z + .24, creme).quader(q - .1, q, y0 + .06, y0 + th, z + .19, z + .24, creme); }
    // Fenster mit Blumenkästen und Heuluke unter dem First
    for (const x of [xa + w * .13, xa + w * .25, xe - w * .25, xe - w * .13]) if (frei(x, 1.7) && h(x) > 2.9) { fenster(N, x, U(x) + 1.38, z, .62, .7, creme); N.quader(x - .5, x + .5, U(x) + .82, U(x) + .96, z, z + .26, '#6d4226').quader(x - .44, x + .44, U(x) + .94, U(x) + 1.08, z + .04, z + .24, '#5f8f3a', 'hu').quader(x - .3, x - .12, U(x) + 1.06, U(x) + 1.16, z + .08, z + .22, '#e2443a').quader(x + .06, x + .24, U(x) + 1.06, U(x) + 1.15, z + .08, z + .22, '#f6d04a'); }
    if (hs > th + 1.9) { const y = y0 + th + Math.min(1.15, (hs - th) * .5); fenster(N, xt, y, z, .85, .85, creme, '#ffc266', 1); if (hs > th + 2.6) { const o = Math.min(oben(xt) - .3, y + .95); N.auf('balken').quader(xt - .07, xt + .07, o, o + .15, z, VORN + .75, holz, 'h'); N.auf('farbe').rohr([xt, o, VORN + .62], [xt, o - .55, VORN + .62], .015, .015, 4, '#d8c08a').quader(xt - .26, xt + .26, o - .9, o - .55, VORN + .42, VORN + .82, '#e8bd58', ''); } }
    // Dachreiter mit Wetterhahn hinter dem Weg
    { const x = xs + Math.min(1.2, w * .1), y = H(x) - .5, zz = -4.6; N.auf('rinde').quader(x - .6, x + .6, y, y + 1.35, zz - .6, zz + .6, '#b04c31', 'u', 1.2); fenster(N, x, y + .92, zz + .6, .5, .42, creme, '#ffc66e', 0); N.auf('farbe'); const s = [x, y + 2.15, zz]; for (const [p, q] of [[[-.8, .8], [.8, .8]], [[.8, .8], [.8, -.8]], [[.8, -.8], [-.8, -.8]], [[-.8, -.8], [-.8, .8]]]) N.eck3([x + p[0], y + 1.33, zz + p[1]], [x + q[0], y + 1.33, zz + q[1]], s, '#8a5a44', 1.05); N.rohr([x, y + 2.1, zz], [x, y + 2.95, zz], .03, .02, 5, '#3a3f46'); const g = '#e6b13a'; N.eck4([x - .5, y + 2.62, zz], [x + .42, y + 2.62, zz], [x + .42, y + 2.68, zz], [x - .5, y + 2.68, zz], g).eck3([x + .4, y + 2.54, zz], [x + .62, y + 2.65, zz], [x + .4, y + 2.76, zz], g).eck4([x - .3, y + 2.95, zz + .01], [x + .1, y + 2.88, zz + .01], [x + .24, y + 3.2, zz + .01], [x - .34, y + 3.3, zz + .01], g).eck3([x + .1, y + 3.05, zz + .01], [x + .42, y + 3.25, zz + .01], [x + .16, y + 3.32, zz + .01], '#d3452c'); }
  },

  // ---------- Sägehalle ----------
  saegehalle(N, r, b, U, H, h) {
    const d = .26, holz = '#6b4a2c', bret = ['#a87f52', '#b58b5a', '#98724a', '#c09a66'], creme = '#f1e2c2', oben = x => H(x) - d * .6, unten = x => U(x) - .35, z = VORN - .12;
    N.auf('farbe'); belag(N, r, b, { ds: .8, breit: 1.05, z0: -6.4, z1: VORN + .26, farben: ['#4f7f83', '#5a8b8c', '#477478', '#6a9791'], stufe: .02 }); leiste(N, b, d, VORN + .22, VORN + .34, creme);
    const Z = bereiche(h, b, 1.3), haupt = breiteste(Z);
    // Rampen: Stapel aus Stämmen, die Schnittflächen nach vorn
    { const R = .27; let q = 0; for (let y = -.1; y < 1.6; y += R * 1.74, q++) for (let x = b.x1 + .3 + (q % 2) * R; x < b.x2 - .2; x += R * 2.03) { if (haupt && x > haupt[0] - .1 && x < haupt[1] + .1) continue; const yy = U(x) + y + R; if (yy + R > Math.min(H(x - R), H(x + R)) - d + .04) continue; const zz = VORN + (r() - .5) * .22, k = .9 + r() * .2; N.rohr([x, yy, .4], [x, yy, zz], R, R, 9, '#6e4a2e', 0, k).scheibe(x, yy, zz, R * .86, 9, '#e6bd7e', k * .82, k).ring(x, yy, zz + .004, R * .42, R * .5, 9, '#c39355', k).ring(x, yy, zz + .002, R * .84, R, 9, '#5c3c24', k); } }
    for (const [xa, xe] of Z) {
      N.auf('rinde'); wand(N, r, xa, xe, unten, x => Math.min(oben(x), U(x) + 1.12), z, .27, bret, 1.05);
      // Oben Bretter, dazwischen offen: innen Licht, Sägeblatt und Stamm
      const auf = x => h(x) > 3.1, band = x => Math.max(U(x) + 1.12, auf(x) ? Math.max(U(x) + 2.75, oben(x) - .95) : 0); wand(N, r, xa, xe, band, oben, z, .27, bret, 1.05);
      const O = bereiche(x => x >= xa && x <= xe && auf(x) ? 1 : 0, b, .5).filter(q => q[1] - q[0] > 1);
      for (const [oa, oe] of O) {
        N.auf('glut'); const n = Math.max(1, Math.round((oe - oa) / 1.4)); for (let i = 0; i < n; i++) { const p = oa + (oe - oa) * i / n, q = oa + (oe - oa) * (i + 1) / n, l = i % 2 ? [.34, .8] : [.8, .34]; N.eck4([p, U(p) + 1, z - 1.5], [q, U(q) + 1, z - 1.5], [q, oben(q), z - 1.5], [p, oben(p), z - 1.5], '#c97b35', [l[0] * .8, l[1] * .8, l[1] * .3, l[0] * .3]); }
        N.auf('farbe').quader(oa, oe, U(oa) + .9, U(oa) + 1.1, z - 1.5, z + .06, holz, 'hlr', .9);
        // Stamm auf dem Schlitten und große Kreissäge
        for (let x = oa + 1.6; x < oe - 1; x += 5.6) { const yy = U(x) + 1.55; N.auf('farbe').rohr([x - 1.35, yy, z - .55], [x + .9, yy, z - .55], .34, .32, 10, '#80573a', 3, 1.05); const X = Math.min(oe - .9, x + 1.75), Y = U(X) + 1.75, R = Math.min(.92, (band(X) - Y) * .95 + .12); N.auf('lack').scheibe(X, Y, z - .5, R * .9, 22, '#d5dce2', .82, 1.08).ring(X, Y, z - .49, R * .3, R * .36, 16, '#8d99a4').scheibe(X, Y, z - .48, R * .16, 10, '#c0392b'); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, c = a + .24; N.eck3([X + Math.cos(a) * R * .88, Y + Math.sin(a) * R * .88, z - .5], [X + Math.cos(c) * R * .88, Y + Math.sin(c) * R * .88, z - .5], [X + Math.cos(c) * R * 1.02, Y + Math.sin(c) * R * 1.02, z - .5], '#c3ccd4'); } }
        // Pfosten mit Kopfbändern
        N.auf('balken'); const np = Math.max(1, Math.round((oe - oa) / 2.5)); for (let i = 0; i <= np; i++) { const x = oa + (oe - oa) * i / np; N.quader(x - .11, x + .11, U(x) + .3, band(x) + .15, z, z + .14, holz, 'hu', 1.2); for (const s of [-1, 1]) if (x + s * .7 > oa && x + s * .7 < oe) N.balken(x, band(x) - .62, x + s * .6, band(x + s * .6) + .02, .1, z + .02, z + .11, holz, 1.15); } for (let x = oa; x < oe - .05; x += .5) { const q = Math.min(oe, x + .5); if (Math.abs(band(q) - band(x)) < .4) N.balken(x, band(x) + .06, q, band(q) + .06, .17, z, z + .13, holz, 1.2); }
      }
      // Sockel und Seitenwände
      N.auf('block'); for (let x = xa; x < xe - .2; ) { const e = Math.min(xe, x + .7 + r() * .6); N.quader(x, e - .03, U(x) - .4, U((x + e) / 2) + .3 + r() * .07, 0, VORN + .02 + r() * .05, '#b7a48c', 'hu', .85 + r() * .2); x = e; }
      N.auf('rinde'); if (h(xa + .02) > 1.6) N.eck4([xa, unten(xa), -6], [xa, unten(xa), z], [xa, oben(xa), z], [xa, oben(xa), -6], bret[0], .75); if (h(xe - .02) > 1.6) N.eck4([xe, unten(xe), z], [xe, unten(xe), -6], [xe, oben(xe), -6], [xe, oben(xe), z], bret[0], .8);
    }
    if (!haupt) return; const [xa, xe] = haupt;
    // Gestapelte Bretter davor
    N.auf('balken'); { const x = xa + (xe - xa) * .18, y = U(x); for (let j = 0; j < 4; j++) N.quader(x - .95 + j * .03, x + .85 - j * .04, y + j * .15, y + .12 + j * .15, VORN - .1, VORN + .3 - j * .03, '#e2b777', 'hu', 1.1 + r() * .2); }
    // Schornstein und Stammrutsche hinter dem Weg
    { const x = xa + (xe - xa) * .72, y = H(x) - .5, zz = -4.4; N.auf('lack').rohr([x, y, zz], [x, y + 2.7, zz], .3, .27, 10, '#8a4a34').rohr([x, y + 2.95, zz], [x, y + 3.3, zz], .5, .05, 10, '#5f3527', 1).rohr([x, y + 2.6, zz], [x, y + 2.75, zz], .34, .34, 10, '#c9b18c', 2); for (const q of [-.18, .18]) N.rohr([x + q, y + 2.7, zz], [x + q, y + 3, zz], .03, .03, 4, '#5f3527'); }
    { let hx = xa; for (let x = xa; x < xe; x += .2) if (H(x) > H(hx)) hx = x; const ax = hx + .5, ay = H(hx) + 1.15, ex = xe + 3.5, ey = Math.max(U(xe) + .5, H(Math.min(b.x2, xe)) - 1.2) + .4, zz = -5.2, L = Math.hypot(ex - ax, ey - ay), q = t => [ax + (ex - ax) * t, ay + (ey - ay) * t]; N.auf('balken').balken(ax, ay, ex, ey, .12, zz - .5, zz + .5, '#8a6540', 1.1); for (const s of [-.5, .5]) N.balken(ax, ay + .22, ex, ey + .22, .34, zz + s - .05, zz + s + .05, '#a87f52', 1.15); for (let t = .04; t < 1; t += 2 / L) { const [x, y] = q(t), f = x < b.x2 ? H(x) - .4 : U(b.x2) - 1; if (y - f > .3) N.quader(x - .08, x + .08, f, y, zz + .4, zz + .56, holz, 'hu', 1.1); } N.auf('farbe'); for (const t of [.12, .42, .66]) { const [x, y] = q(t), [x2, y2] = q(Math.min(.98, t + 1.7 / L)); N.rohr([x, y + .3, zz], [x2, y2 + .3, zz], .22, .22, 8, '#7a5335', 3, 1.05); } }
  },

  // ---------- Bagger ----------
  bagger(N, r, b, U, H, h, aus) {
    const gelb = '#e8a21e', dunkel = '#3b3f45', rost = '#9a4a26', Zv = 1.35, Zh = -2.0, L = b.x2 - b.x1;
    // Laufsteg auf dem Ausleger: Stahlplatten, Kante gelb und schwarz
    N.auf('lack'); belag(N, r, b, { ds: .62, breit: 3.4, z0: Zh, z1: Zv, farben: ['#77787a', '#848586', '#6c6d70'], stufe: .012 }); let nr = 0; for (const [xa, ya, xb, yb] of stuecke(b, .62)) { const f = nr++ % 2 ? '#f0b429' : '#2a2c30'; for (const [z0, z1] of [[Zv, Zv + .1], [Zh - .1, Zh]]) N.eck4([xa, ya - .2, z1], [xb, yb - .2, z1], [xb, yb, z1], [xa, ya, z1], f).eck4([xa, ya, z1], [xb, yb, z1], [xb, yb, z0], [xa, ya, z0], f, 1.05); N.eck4([xa, ya - .2, Zh], [xb, yb - .2, Zh], [xb, yb - .2, Zv], [xa, ya - .2, Zv], dunkel, .5); }
    // Gitterträger darunter: in der Mitte am höchsten, zu den Enden schlank
    const tief = x => { const t = (x - b.x1) / L, q = .45 + 1.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** .7; return Math.max(U(x) + .12, H(x) - .2 - q); };
    const n = Math.max(4, Math.round(L / 1.35)), X = i => b.x1 + L * i / n; for (const [z, k] of [[Zv - .16, 1], [Zh + .1, .62]]) for (let i = 0; i < n; i++) { const xa = X(i), xb = X(i + 1), ta = tief(xa), tb = tief(xb), oa = H(xa) - .28, ob = H(xb) - .28; if (oa - ta < .25 && ob - tb < .25) continue; N.balken(xa, ta, xb, tb, .17, z - .1, z + .1, gelb, k); N.balken(xa, oa, xb, ob, .14, z - .1, z + .1, gelb, k * .92); if (i % 2) N.balken(xa, oa, xb, tb, .1, z - .06, z + .06, gelb, k * .9); else N.balken(xa, ta, xb, ob, .1, z - .06, z + .06, gelb, k * .9); if (ob - tb > .3) N.balken(xb, tb, xb, ob, .1, z - .07, z + .07, gelb, k); if (k === 1 && oa - ta > .5) N.auf('farbe').scheibe(xa, ta, z + .11, .1, 6, rost, 1.3, 1.1).auf('lack'); }
    // Niedriger Anfang: Auffahrt aus Erzblöcken
    N.auf('block'); for (let x = b.x1; x < b.x2 - .3; x += .62) { const t = Math.min(H(x), H(x + .6)) - .22; if (t - U(x) > 1.05 || t - U(x) < .12) continue; N.quader(x, x + .6, U(x) - .3, t, -1.8, Zv - .02 + r() * .1, '#b06a48', 'hu', .8 + r() * .25); }
    // Fahrwerk: dort, wo genug Platz unter dem Ausleger ist
    let bx = null; for (let x = b.x1 + 2; x < b.x2 - 3; x += .2) if (h(x - 1.4) > 1.9) { bx = x + 1.6; break; } if (bx === null) bx = b.x1 + L * .5; const y0 = U(bx) - .05, kh = Math.min(1.35, Math.max(.7, h(bx - 1.6) - .75)), kl = 2.5;
    for (const [z0, z1, k] of [[.75, VORN - .05, 1], [-5.6, -4.4, .7]]) { const R = kh / 2, my = y0 + R, K = [], M = 9; for (let i = 0; i <= M; i++) { const a = Math.PI / 2 + Math.PI * i / M; K.push([bx - kl + R + Math.cos(a) * R, my + Math.sin(a) * R]); } for (let i = 0; i <= M; i++) { const a = -Math.PI / 2 + Math.PI * i / M; K.push([bx + kl - R + Math.cos(a) * R, my + Math.sin(a) * R]); } K.push(K[0]);
      const innen = ([x, y]) => { const c = Math.max(bx - kl + R, Math.min(bx + kl - R, x)); return [c + (x - c) * .8, my + (y - my) * .8]; };
      N.auf('farbe'); for (let i = 1; i < K.length; i++) { const [ax, ay] = K[i - 1], [ex, ey] = K[i], m = Math.max(1, Math.round(Math.hypot(ex - ax, ey - ay) / .34)); for (let q = 0; q < m; q++) { const p = t => [ax + (ex - ax) * t, ay + (ey - ay) * t], A = p(q / m), B = p((q + .86) / m), C = innen(A), D = innen(B); N.eck4([A[0], A[1], z1], [A[0], A[1], z0], [B[0], B[1], z0], [B[0], B[1], z1], '#4a4c50', k * (.85 + r() * .3)).eck4([C[0], C[1], z1], [A[0], A[1], z1], [B[0], B[1], z1], [D[0], D[1], z1], '#5d5f63', k); } }
      N.quader(bx - kl + R, bx + kl - R, y0 + R * .25, y0 + kh - R * .25, z0, z1 - .14, '#2c2e33', 'hu', k); N.auf('lack'); for (const [x, rr] of [[bx - kl + R, R * .74], [bx + kl - R, R * .74], [bx - .85, R * .46], [bx, R * .46], [bx + .85, R * .46]]) { const y = my - (rr < R * .6 ? R * .3 : 0); N.scheibe(x, y, z1 - .03, rr, 14, gelb, k * .8, k).ring(x, y, z1 - .02, rr * .3, rr * .45, 12, dunkel, k).ring(x, y, z1 - .02, rr * .86, rr, 14, '#b87a14', k); } N.quader(bx - .95, bx + .95, y0 + kh * .42, y0 + kh * .62, z0, z1 - .06, gelb, 'hu', k * .95); }
    // Drehkranz, Aufbau mit Führerhaus und Gegengewicht hinter dem Weg
    const yk = y0 + kh, zv = -2.35, zh = -6.4, xa = bx - 4.3, xe = bx + 2.1, yt = Math.max(yk + 3.3, H(bx) + 1.25); N.rohr([bx - .4, yk - .1, -2.6], [bx - .4, yk + .5, -2.6], 1.9, 1.7, 18, dunkel, 2, .9);
    N.quader(xa + 1.5, xe - 1.9, yk + .45, yt, zh, zv, gelb, 'u').quader(xa + 1.4, xe - 1.8, yt, yt + .16, zh, zv + .12, '#b87a14', 'u'); N.quader(xa, xa + 1.55, yk + .2, yt - .7, zh - .1, zv + .15, dunkel, 'u', 1.1); for (let i = 0; i < 5; i++) { const x = xa + i * .31, g = q => Math.min(xa + 1.55, q); N.eck4([x, yk + .3, zv + .16], [x + .16, yk + .3, zv + .16], [g(x + .47), yk + .85, zv + .16], [g(x + .31), yk + .85, zv + .16], '#f0b429'); }
    N.auf('farbe'); for (let i = 0; i < 6; i++) N.quader(xa + 1.75 + i * .42, xa + 2.02 + i * .42, yt - 1.5, yt - .5, zv, zv + .05, '#a76f12', 'hu'); for (const [x, y, w, k] of [[xa + 2.3, yk + 1.1, .7, .9], [xe - 2.6, yt - .9, .5, 1], [xa + 3.4, yk + .75, .9, .8]]) N.eck4([x, y, zv + .012], [x + w, y - .1, zv + .012], [x + w * .85, y + .32, zv + .012], [x + .08, y + .26, zv + .012], rost, k);
    N.auf('lack').quader(xe - 1.9, xe, yk + .45, yt + .35, zh + 1.6, zv + .35, '#d9921a', 'u').quader(xe - 2, xe + .15, yt + .35, yt + .5, zh + 1.5, zv + .5, dunkel, ''); { const x = xe - .95, y = yt - .42; fenster(N, x, y, zv + .35, 1.45, 1.05, dunkel, '#ffd28a', 1); N.auf('glut').eck4([xe + .01, y - .5, zv + .15], [xe + .01, y - .5, zh + 1.9], [xe + .01, y + .5, zh + 1.9], [xe + .01, y + .5, zv + .15], '#ffd28a', .8); }
    // Mast und Seile hinter dem Weg
    const mx = bx - 1.9, my = Math.max(yt + 2.4, H(Math.min(b.x2, bx + 4)) + 2.2), mz = -2.9; N.auf('lack').balken(bx - .2, yt, mx, my, .2, mz - .1, mz + .1, gelb).balken(mx - 1.7, yt, mx, my, .16, mz - .08, mz + .08, gelb, .9).balken(mx - .95, yt + (my - yt) * .45, bx - .95, yt + (my - yt) * .45, .1, mz - .05, mz + .05, gelb, .9).rohr([mx, my, mz - .25], [mx, my, mz + .25], .3, .3, 12, dunkel, 3); let hx = b.x1; for (let x = b.x1; x <= b.x2; x += .2) if (H(x) >= H(hx)) hx = x; const sx = Math.min(b.x2, Math.max(hx, bx + 4)) - .4;
    for (const [x, q] of [[sx, .035], [bx + (sx - bx) * .55, .03]]) N.rohr([mx, my + .1, mz], [x, H(x) - .1, Zh - .05], q, q, 4, '#23262b'); N.rohr([mx, my + .1, mz], [xa + .7, yt - .7, mz], .035, .035, 4, '#23262b');
    // Schaufelrad: dreht sich langsam hinter der Spitze
    { const R = Math.min(2.3, Math.max(1.3, h(sx) * .62)), wx = sx, wy = H(wx) - R * .55, W = new Netz(), k = 8; W.auf('lack').ring(0, 0, .28, R * .66, R * .8, 24, gelb, 1, 0, 6.2832, .56).ring(0, 0, -.28, R * .66, R * .8, 24, gelb, .7).rohr([0, 0, -.45], [0, 0, .45], R * .2, R * .2, 12, dunkel, 3); for (let i = 0; i < k; i++) { const a = i / k * 6.2832, c = Math.cos(a), s = Math.sin(a), p = (u, v, z) => [c * u - s * v, s * u + c * v, z]; W.balken(c * R * .18, s * R * .18, c * R * .7, s * R * .7, .13, .1, .24, '#c98a18'); W.auf('farbe').eck4(p(R * .78, -.05, .34), p(R * 1.08, .1, .34), p(R * 1.02, .52, .34), p(R * .78, .48, .34), '#8c4a2a').eck4(p(R * 1.08, .1, .34), p(R * 1.08, .1, -.34), p(R * 1.02, .52, -.34), p(R * 1.02, .52, .34), '#a0572f', .8).eck4(p(R * .78, -.05, -.34), p(R * .78, -.05, .34), p(R * 1.08, .1, .34), p(R * 1.08, .1, -.34), '#5b2f1c', .8).auf('lack').eck3(p(R * 1.06, .1, .34), p(R * 1.2, .02, .2), p(R * 1.06, .1, .06), '#d4dae0').eck3(p(R * 1.06, .1, -.06), p(R * 1.2, .02, -.2), p(R * 1.06, .1, -.34), '#d4dae0'); } aus.rad = { W, x: wx, y: wy, z: -3.5 }; N.balken(bx + 1, Math.min(yt, H(bx + 1)) - .5, wx, wy, .3, -3.1, -2.8, '#c98a18', .85).balken(wx, wy, wx - .5, H(wx) - .3, .2, -2.9, -2.6, '#c98a18', .85); }
  },

  // ---------- Raddampfer ----------
  schiff(N, r, b, U, H, h) {
    const creme = '#f4ead2', rumpf = '#22415c', rot = '#a63a2a', teak = ['#b07a48', '#bd8855', '#a26e40', '#c4935f'], hd = Math.min(2.8, Math.max(...b.pts.map(p => p.y - U(p.x))) * .72), [xl, xr] = breiteste(bereiche(h, b, hd * .72)) || [b.x1 + 1, b.x2 - 1], d = .22, deck = x => Math.min(H(x), U(x) + hd);
    N.auf('farbe'); belag(N, r, b, { ds: .27, breit: 2.6, z0: -3.9, z1: VORN + .14, farben: teak, stufe: 0, kante: .93 }); leiste(N, b, d, VORN + .1, VORN + .24, creme);
    // Auffahrten: Laufsteg auf Eisblöcken
    N.auf('block'); for (let x = b.x1; x < b.x2 - .3; x += .9) { const m = x + .45; if (m > xl - .1 && m < xr + .1) continue; const t = Math.min(H(x), H(x + .88)) - d; for (let y = U(x) - .3; y < t - .08; y += .62) N.quader(x + r() * .05, x + .87, y, Math.min(t, y + .6), -3, VORN - .05 + r() * .12, '#9fd0ea', 'hu', .95 + r() * .25); }
    // Rumpf: unten eingezogen, Bug mit Schwung nach vorn
    const xi = (t, s) => s < 0 ? xl - .1 + (1 - t) ** 1.6 * 1.35 : xr + .1 - (1 - t) ** 1.6 * 1.35 * (b.x2 - xr < .6 ? 1.7 : 1), n = Math.max(6, Math.round((xr - xl) / 1.1)), lagen = [[0, .16, rot], [.16, .24, creme], [.24, .5, rumpf], [.5, .78, rumpf], [.78, .9, rumpf], [.9, 1, creme]], bauch = t => VORN - .1 - (1 - t) ** 2.2 * .35, yy = (x, t) => U(x) - .25 + (deck(Math.max(b.x1, Math.min(b.x2, x))) - d * .5 - U(x) + .25) * t;
    N.auf('lack'); for (const [t0, t1, f] of lagen) for (let i = 0; i < n; i++) { const P = (t, q) => { const x = xi(t, -1) + (xi(t, 1) - xi(t, -1)) * q / n; return [x, yy(x, t), bauch(t)]; }, k = .93 + r() * .12; N.eck4(P(t0, i), P(t0, i + 1), P(t1, i + 1), P(t1, i), f, [k * .85, k * .85, k, k]); }
    for (const s of [-1, 1]) for (const [t0, t1, f] of lagen) { const P = (t, z) => { const x = xi(t, s); return [x, yy(x, t), z]; }, A = P(t0, bauch(t0)), B = P(t0, -3.6), C = P(t1, -3.6), D = P(t1, bauch(t1)); if (s > 0) N.eck4(A, B, C, D, f, .85); else N.eck4(B, A, D, C, f, .85); }
    // Bullaugen
    const mitte = xl + (xr - xl) * .46, rr = Math.min(1.75, hd * .62); for (let x = xl + 1.5; x < xr - 1.2; x += 1.55) { if (Math.abs(x - mitte) < rr + .5) continue; const y = U(x) + (deck(x) - U(x)) * .6; N.auf('lack').ring(x, y, VORN - .02, .19, .32, 14, '#8a6230', 1.05, 0, 6.2832, .06); N.auf('glut').scheibe(x, y, VORN - .03, .21, 12, '#fff0bd', 1.1, .82); }
    // Radkasten: Fächer über dem Schaufelrad
    { const y = U(mitte) + .62, z0 = VORN - .15, z1 = VORN + .3, m = 9; N.auf('farbe'); for (let i = 0; i < m; i++) N.scheibe(mitte, y, z1, rr, 2, i % 2 ? '#c8452f' : creme, .94, 1, Math.PI * i / m, Math.PI * (i + 1) / m); N.ring(mitte, y, z1 + .02, rr * .92, rr + .06, 20, creme, 1.05, 0, Math.PI, z1 - z0 + .05).ring(mitte, y, z1 + .03, rr * .2, rr * .3, 14, '#d9a441', 1.05, 0, Math.PI).scheibe(mitte, y, z1 + .025, rr * .2, 10, rumpf, 1, 1, 0, Math.PI); N.quader(mitte - rr - .1, mitte + rr + .1, y - .1, y, z0, z1 + .06, creme, 'h'); for (let i = 0; i < 6; i++) { const a = -Math.PI * (i + .6) / 6.2, l = rr * .86, c = Math.cos(a), s = Math.sin(a); N.balken(mitte + c * .2, y - .1 + s * .1, mitte + c * l, y - .1 + s * l * .62, .08, z0, z1 - .12, '#8a5a38', .95).balken(mitte + c * l * .72, y - .1 + s * l * .46, mitte + c * l, y - .1 + s * l * .62, .24, z0, z1 - .06, '#a8714a', 1); } }
    // Aufbauten überall, wo der Weg über das Deck steigt
    for (const [xa, xe] of bereiche(x => H(x) - deck(x), b, .12)) { const u = x => U(x) + hd - .06, o = x => H(x) - d * .7; N.auf('farbe'); wand(N, r, xa, xe, u, o, VORN - .34, .5, ['#f2ead8', '#ece2cc', '#f7f0e0']); for (const [x, s] of [[xa, -1], [xe, 1]]) if (o(x) - u(x) > .4) { const V = [[x, u(x), VORN - .34], [x, u(x), -3.4], [x, o(x), -3.4], [x, o(x), VORN - .34]]; if (s > 0) N.eck4(...V, '#ddd2ba', .9); else N.eck4(V[1], V[0], V[3], V[2], '#ddd2ba', .9); } N.quader(xa, xe, u(xa), u(xa) + .12, 0, VORN - .22, rot, 'hu'); for (let x = xa + .75; x < xe - .5; x += 1.15) if (H(x) - deck(x) > 1.25) fenster(N, x, u(x) + Math.min(.85, (o(x) - u(x)) * .55), VORN - .33, .56, Math.min(.62, (o(x) - u(x)) * .45), '#8a5a38', '#ffd48c', 0); }
    // Reling hinten, Eiszapfen vorn, Schnee auf den Planken
    N.auf('farbe'); let alt = null; for (let x = xl + .3; x < xr; x += 1.05) { const y = H(x); N.quader(x - .03, x + .03, y - .05, y + .82, -3.72, -3.66, '#f4f1e6', 'hu'); if (alt && Math.abs(alt[1] - y) < .8) for (const q of [.45, .8]) N.balken(alt[0], alt[1] + q, x, y + q, .05, -3.72, -3.67, '#f4f1e6'); alt = [x, y]; }
    for (let x = b.x1 + .4; x < b.x2 - .1; x += .16 + r() * .3) { const l = (.12 + r() * r() * .55) * Math.min(1, h(x)); if (l > .08) N.zapfen(x, H(x) - d, VORN + .17, .035 + r() * .03, l, '#d8f1ff'); } for (let x = b.x1 + 1.2; x < b.x2 - 1.2; x += 1.2 + r() * 1.8) schnee(N, r, (u, v, k) => [u, H(u) + .035 * (1 - k) + .012, Math.max(-3.88, v)], x, -3.5 + r() * .5, .5 + r() * .55, .4 + r() * .35, '#f4faff');
    // Steuerhaus, Schornstein, Mast mit Wimpeln hinter dem Weg
    { const x = xl + (xr - xl) * .3, y = H(x) - .3, z = -4.3; N.quader(x - 1.05, x + 1.05, y, y + 1.95, z - 1.1, z + .5, '#f2ead8', 'u').quader(x - 1.25, x + 1.25, y + 1.95, y + 2.08, z - 1.3, z + .75, rot, '').quader(x - 1.2, x + 1.2, y + 2.08, y + 2.2, z - 1.25, z + .7, '#f7fbff', 'u', 1.05); for (const q of [-.62, 0, .62]) fenster(N, x + q, y + 1.38, z + .5, .46, .6, '#8a5a38', '#ffd48c', 0); }
    { const x = xl + (xr - xl) * .58, y = H(x) - .4, z = -4.5, t = 3.9; N.auf('lack').rohr([x, y, z], [x - .22, y + t, z], .58, .5, 14, '#2a2d33').rohr([x - .125, y + t * .56, z], [x - .16, y + t * .74, z], .56, .54, 14, '#d0412c').rohr([x - .115, y + t * .52, z], [x - .125, y + t * .56, z], .57, .565, 14, creme).rohr([x - .16, y + t * .74, z], [x - .17, y + t * .78, z], .55, .545, 14, creme).rohr([x - .215, y + t - .16, z], [x - .22, y + t, z], .6, .6, 14, '#1d1f24', 2); N.auf('farbe').rohr([x - .22, y + t, z], [x - .22, y + t + .12, z], .56, .3, 12, '#f7fbff', 2); }
    { const mx = xr - (xr - xl) * .16, y = H(mx) - .3, z = -3.9, t = 4.3, vx = xl + (xr - xl) * .3, vy = H(vx) + 1.9, F = ['#d3452c', '#f2b632', '#3f86c4', '#f4ead2', '#4d9a57']; N.rohr([mx, y, z], [mx, y + t, z], .08, .05, 6, '#8a5a38'); const S = t0 => [vx + (mx - vx) * t0, vy + (y + t - vy) * t0 - Math.sin(Math.PI * t0) * .55]; for (let i = 0; i < 12; i++) { const [ax, ay] = S(i / 12), [ex, ey] = S((i + 1) / 12); N.rohr([ax, ay, z], [ex, ey, z], .014, .014, 3, '#4a3a2a'); N.eck3([ax + .08, ay, z], [ax + (ex - ax) * .8, ay + (ey - ay) * .8, z], [(ax + ex) / 2 + .04, (ay + ey) / 2 - .42, z + .04], F[i % 5], 1.05); } }
    // Schollen am Rumpf
    N.auf('block'); for (let x = xl - .8; x < xr + .8; x += .55 + r() * .6) { const s = .2 + r() * .38, y = U(x); N.balken(x - s, y - .08 + (r() - .5) * .09, x + s, y - .08 + r() * .24, .24 + r() * .22, VORN - .35, VORN + .1 + r() * .22, '#a9d8f0', 1.05 + r() * .2); }
  },

  // ---------- Sternwarte ----------
  kuppel(N, r, b, U, H, h) {
    const hoch = Math.max(...b.pts.map(p => p.y - U(p.x))), hd = Math.max(1.1, Math.min(2.7, hoch * .4)), stein = '#a9b2cc', creme = '#e9dfc6', kupfer = ['#3f8f86', '#479a8e', '#38837c'], [xl, xr] = breiteste(bereiche(h, b, hd)) || [b.x1 + 1, b.x2 - 1], zv = VORN + .12, m = (xl + xr) / 2;
    // Aufgänge aus Mauerwerk
    N.auf('block'); for (let x = b.x1; x < b.x2 - .2; x += .78) { const c = x + .39; if (c > xl && c < xr) continue; const t = Math.min(H(x), H(x + .76)) - .16; for (let y = U(x) - .3; y < t - .05; y += .46) N.quader(x, x + .76, y, Math.min(t, y + .45), -3.2, VORN - .08 + r() * .08, stein, 'hulr', .85 + r() * .25); }
    // Unterbau: Rundmauer mit warmen Bogenfenstern, dazu ein Gesims
    const tz = x => Math.max(.12, Math.sqrt(Math.max(0, 1 - Math.abs((x - m) / ((xr - xl) / 2)) ** 3))), n = Math.max(10, Math.round((xr - xl) / .55)); for (let i = 0; i < n; i++) { const xa = xl + (xr - xl) * i / n, xb = xl + (xr - xl) * (i + 1) / n, za = zv * tz(xa) * .94, zb = zv * tz(xb) * .94; for (let q = 0; q < 5; q++) { const f = t => t * (hd + .3) / 5 - .3, k = (.82 + r() * .3) * (.72 + .08 * q); N.eck4([xa, U(xa) + f(q), za], [xb, U(xb) + f(q), zb], [xb, U(xb) + f(q + 1), zb], [xa, U(xa) + f(q + 1), za], stein, k); } }
    N.auf('farbe'); for (let i = 0; i < n; i++) { const xa = xl - .12 + (xr - xl + .24) * i / n, xb = xl - .12 + (xr - xl + .24) * (i + 1) / n, za = zv * tz(xa) + .1, zb = zv * tz(xb) + .1, y = x => Math.min(H(x) - .02, U(x) + hd); N.eck4([xa, y(xa) - .24, za], [xb, y(xb) - .24, zb], [xb, y(xb), zb], [xa, y(xa), za], creme, [.8, .8, 1, 1]).eck4([xa, y(xa), za], [xb, y(xb), zb], [xb, y(xb), 0], [xa, y(xa), 0], '#f1f5ff', 1).eck4([xa, y(xa) - .24, 0], [xb, y(xb) - .24, 0], [xb, y(xb) - .24, zb], [xa, y(xa) - .24, za], creme, .45); }
    // Kuppel: rund um die Längsachse, oben genau die Fahrlinie
    const W = 9, P = (x, i, auf = 0) => { const a = Math.PI * i / W, y0 = U(x) + hd, R = Math.max(0, H(x) - .05 - y0), c = Math.cos(a); return [x, y0 + (R + auf) * Math.sin(a), c * (Math.max(.05, Math.min(R, c > 0 ? zv * tz(x) : 4.6)) + auf)]; };
    let nr = 0; for (const [xa, , xb] of stuecke(b, .5)) { if (xa < xl - .3 || xb > xr + .3) continue; const f = kupfer[nr++ % 3]; N.auf('lack'); for (let i = 0; i < W; i++) N.eck4(P(xa, i), P(xb, i), P(xb, i + 1), P(xa, i + 1), f, .84 + r() * .2); if (nr % 3 === 0) for (let i = 0; i < W; i++) { const e = xa + .13; N.eck4(P(xa, i, .06), P(e, i, .06), P(e, i + 1, .06), P(xa, i + 1, .06), '#d7b45c', 1); } }
    // Steg über den Scheitel
    N.auf('farbe'); for (const [xa, ya, xb, yb] of stuecke(b, .4)) { const oben = xa >= xl - .5 && xb <= xr + .5, z0 = oben ? -.95 : -3.2, z1 = oben ? .85 : VORN + .06, k = .86 + r() * .22; for (let q = 0, m = oben ? 1 : 4; q < m; q++) { const a = z0 + (z1 - z0) * q / m, e = z0 + (z1 - z0) * (q + 1) / m, u = k * (oben ? 1 : .8 + r() * .22); N.eck4([xa, ya, e], [xb, yb, e], [xb, yb, a], [xa, ya, a], oben ? '#a77c55' : '#b4bdd6', [u * .9, u, u, u * .9]); } N.eck4([xa, ya - .15, z1], [xb, yb - .15, z1], [xb, yb, z1], [xa, ya, z1], oben ? creme : '#e4eaf8', .95); if (oben) N.eck4([xa, ya - .15, z0], [xb, yb - .15, z0], [xb, yb - .15, z1], [xa, ya - .15, z1], '#4a3a30', .6); }
    // Fenster und Tür im Unterbau
    const bogen = (x, w, hh, y, tuer) => { const z = zv * tz(x) * .94 + .03; N.auf('glut').eck4([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + hh, z], [x - w / 2, y + hh, z], tuer ? '#c9762e' : '#ffc870', tuer ? [.6, .6, .85, .85] : [1.05, 1.05, .8, .8]).scheibe(x, y + hh, z, w / 2, 8, '#ffc870', .95, .75, 0, Math.PI); N.auf('farbe').ring(x, y + hh, z + .05, w / 2, w / 2 + .11, 9, creme, 1, 0, Math.PI, .1).quader(x - w / 2 - .11, x - w / 2, y, y + hh, z - .1, z + .05, creme).quader(x + w / 2, x + w / 2 + .11, y, y + hh, z - .1, z + .05, creme).quader(x - w / 2 - .16, x + w / 2 + .16, y - .1, y, z - .1, z + .12, creme); if (!tuer) N.quader(x - .02, x + .02, y, y + hh + w * .45, z, z + .03, '#5b4a3a'); };
    for (let x = xl + 1.1; x < xr - .8; x += 1.45) if (Math.abs(x - m) > .95 && tz(x) > .5) bogen(x, .5, Math.min(.75, hd * .36), U(x) + hd * .34, 0); if (hd > 1.5) bogen(m, .85, hd * .46, U(m) + .02, 1);
    // Spalt mit Licht und Fernrohr hinter dem Weg
    { const x = m + (xr - xl) * .06, w = .62, a = [x - .75, H(x) - .9, -2.5], q = t => [a[0] + 2.9 * t, a[1] + 4.1 * t, a[2] - .5 * t]; N.auf('glut'); for (let i = 1; i < W; i++) N.eck4(P(x - w, i, .09), P(x + w, i, .09), P(x + w, i + 1, .09), P(x - w, i + 1, .09), '#ffbe62', i < 4 ? [[.12, .3, .55, .8, 1][i - 1], [.12, .3, .55, .8, 1][i - 1], [.12, .3, .55, .8, 1][i], [.12, .3, .55, .8, 1][i]] : 1); N.auf('lack'); for (const s of [-1, 1]) for (let i = 1; i < W; i++) N.eck4(P(x + s * w - .07, i, .16), P(x + s * w + .07, i, .16), P(x + s * w + .07, i + 1, .16), P(x + s * w - .07, i + 1, .16), '#d7b45c');
      N.rohr(q(0), q(.42), .3, .32, 12, '#c79a45', 1).rohr(q(.4), q(.45), .4, .4, 12, '#f0cf7e', 3).rohr(q(.45), q(.92), .4, .46, 14, '#32507e').rohr(q(.9), q(1), .53, .53, 14, '#f0cf7e', 0).rohr([a[0] + .5, a[1] + 1.35, a[2] + .3], [a[0] + 1.65, a[1] + 2.95, a[2] + .1], .06, .06, 6, '#f0cf7e', 3); N.auf('glut').rohr(q(.965), q(.97), .5, .5, 14, '#bfe2ff', 3, .8); }
    // Schneehauben auf der Kuppel und Zapfen am Gesims
    N.auf('farbe'); for (let x = xl + 1.2; x < xr - 1.2; x += 1.1 + r() * 1.5) if (H(x) - U(x) - hd > .9 && Math.abs(x - m - (xr - xl) * .06) > 1.7) schnee(N, r, (u, v, k) => P(u, Math.max(.2, Math.min(4.2, v)), .08 - .05 * k), x, 2.5 + r() * .9, .45 + r() * .4, .5 + r() * .5, '#e8f0ff'); for (let x = xl + .2; x < xr; x += .2 + r() * .4) N.zapfen(x, U(x) + hd - .23, zv * tz(x) + .05, .03 + r() * .03, .1 + r() * r() * .4, '#cfe4ff');
  },
};

// Baut alle Bauten der Strecke. matFor: Werkstoffe des Spiels. Gibt Räder zurück, die sich drehen sollen
export function bautenBauen(track, g, matFor, saat = 1) {
  const raeder = []; if (!track.bauten?.length) return raeder; const werk = n => n === 'farbe' || n === 'lack' || n === 'glut' ? eigen(n) : matFor(n);
  track.bauten.forEach((b, i) => { let s = saat + i * 71; const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const N = new Netz(), U = b.boden || (x => b.y1 + (b.y2 - b.y1) * (x - b.x1) / (b.x2 - b.x1)), H = x => fahrt(b, x), aus = {}, k = new T.Group(); k.name = 'bau'; (BAUTEN[b.art] || BAUTEN.scheune)(N, r, b, U, H, x => H(x) - U(x), aus); N.fertig(k, werk); g.add(k);
    if (aus.rad) { const q = new T.Group(); q.name = 'bau'; aus.rad.W.fertig(q, werk); q.position.set(aus.rad.x, aus.rad.y, aus.rad.z); g.add(q); raeder.push(q); } });
  return raeder;
}
