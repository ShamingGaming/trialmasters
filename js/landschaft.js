// Landschaft: gemalter Stein, Vorderkante aus Platten, überhängender Bewuchs und große Kulissen in der Tiefe.
// Modelle: werkzeug/landschaft.py und werkzeug/felsen.py, Steinbild: werkzeug/steinbild.py
import * as T from '../vendor/three.min.js';

// Je Region: Farbe der Vorderkante, Farbe der Felsen dahinter, Auflage (Gras, Moos, Sonne, Schnee), Pflanzen am Rand und Kulissen
// Kulisse: [Modell, Tiefe von, bis, Größe von, bis, Platzbedarf, höchste Drehung]
export const LAND = [
  { vorn: '#b7a78f', fern: '#c6bfae', auflage: '#7a9a42', dicke: .95, erde: '#6b4a2e', rand: ['farn', 'bergblume', 'farn', 'blume_0', 'bergblume'], zipfel: .34,
    kul: [['muehle', -11, -13, 1.15, 1.25, 6, .25], ['klippe_b', -21, -25, 1, 1.25, 6, .4], ['altbaum', -9.5, -11.5, .95, 1.15, 4, 3], ['klippe_c', -21, -25, 1, 1.3, 10, .2], ['wasserturm', -11, -13, .95, 1.05, 3, .5], ['altbaum', -12, -15, 1.05, 1.25, 4, 3], ['holzkran', -13, -16, .95, 1.05, 4, .2], ['klippe_a', -26, -31, 1, 1.3, 9, .3]], fernab: 30, busch: 'busch_0' },
  { vorn: '#8d7a66', fern: '#b5a592', auflage: '#87833a', dicke: .85, erde: '#4b2f1e', rand: ['farn_rot', 'gras_1', 'farn_rot', 'gras_1', 'pilze'], zipfel: .4,
    kul: [['geruest', -9.5, -11.5, .95, 1.05, 3, .4], ['herbstbaum', -9.5, -12, 1, 1.2, 4, 3], ['bogen', -16, -19, 1.05, 1.3, 9, .3], ['holzkran', -11, -14, 1, 1.1, 4, .2], ['herbstbaum', -12, -15, 1.1, 1.35, 4, 3], ['klippe_b', -15, -18, 1, 1.25, 6, .4], ['muehle', -11.5, -13.5, 1.15, 1.25, 6, .25], ['klippe_d', -20, -24, 1, 1.2, 6, .5]], fernab: 30, busch: 'busch_1' },
  { vorn: '#7b6458', fern: '#d87a4e', auflage: '#ffb274', dicke: .75, erde: '#7a3a20', rand: ['agave', 'gras_2', 'agave', 'gras_2'], zipfel: .2,
    kul: [['klippe_a', -15, -18, 1, 1.25, 8, .3], ['geruest', -9.5, -11.5, .95, 1.1, 3, .4], ['bogen', -17, -20, 1.15, 1.45, 9, .25], ['turm', -13, -16, 1, 1.3, 4, 3], ['wasserturm', -11, -13, 1, 1.1, 3, .5], ['klippe_d', -16, -19, 1.05, 1.3, 6, .4], ['holzkran', -11, -14, 1, 1.1, 4, .2], ['klippe_c', -13, -16, .95, 1.2, 10, .2], ['turm', -20, -24, 1.2, 1.5, 4, 3]], fernab: 13, busch: 'busch_2' },
  { vorn: '#8595a8', fern: '#a8b6c8', auflage: '#f6fbff', dicke: 1.9, erde: '#5c6a7c', rand: ['gras_3', 'eiskristall', 'gras_3'], zipfel: .36,
    kul: [['klippe_b', -14, -17, 1, 1.25, 6, .4], ['winterbaum', -9.5, -12, .9, 1.1, 4, 3], ['boot', -10, -12.5, 1.1, 1.3, 5, .4], ['klippe_c', -18, -22, 1, 1.25, 10, .2], ['turmruine', -11, -14, .95, 1.1, 4, 3], ['bogen', -18, -22, 1.1, 1.35, 9, .3], ['winterbaum', -11, -14, 1, 1.2, 4, 3], ['klippe_d', -20, -25, 1, 1.3, 6, .5]], fernab: 26, busch: 'busch_3' },
  { vorn: '#69769e', fern: '#7f8dbb', auflage: '#c9d9fb', dicke: 1.8, erde: '#39456a', rand: ['eiskristall', 'gras_4', 'gras_4'], zipfel: .36,
    kul: [['turmruine', -10.5, -13, 1, 1.15, 4, 3], ['klippe_d', -22, -26, 1, 1.2, 6, .5], ['winterbaum', -9.5, -12, .95, 1.15, 4, 3], ['bogen', -16, -20, 1.1, 1.35, 9, .3], ['wasserturm', -11.5, -13.5, 1, 1.05, 3, .5], ['klippe_c', -19, -23, 1, 1.3, 10, .3], ['turm', -18, -22, 1, 1.2, 4, 3]], fernab: 24, busch: 'busch_3' },
];

// Stein: gemaltes Bild von drei Seiten aufgetragen, oben die Auflage der Region
const BILD = { block: { value: null }, laubwerk: { value: null }, balken: { value: null } };
const U = { auflage: { value: new T.Color('#86ad45') }, dicke: { value: 1 }, glut: { value: new T.Color('#000') } };
export function malRegion(R, stein, laub, holz) { BILD.block.value = stein; BILD.laubwerk.value = laub; BILD.balken.value = holz; U.auflage.value.set(LAND[R].auflage); U.dicke.value = LAND[R].dicke; }
const MALER = {
  // Stein: Bild von drei Seiten, oben die Auflage der Region
  block: `vec3 q = sP * .15 + floor(sP.z * .2) * .37; vec3 k = texture2D(stein, q.zy).rgb * g.x + texture2D(stein, q.xz).rgb * g.y + texture2D(stein, q.xy).rgb * g.z;
        float l = dot(diffuseColor.rgb, vec3(.4)); diffuseColor.rgb = pow(diffuseColor.rgb, vec3(.82)) * pow(k, vec3(1.45)) * 1.72;
        float a = smoothstep(.62 - dicke * .16, .84 - dicke * .16, n.y + (k.g - .72) * 1.1) * dicke; diffuseColor.rgb = mix(diffuseColor.rgb, auflage * (.42 + .72 * k.g) * (.55 + .45 * min(1., l * 2.)), min(1., a));`,
  // Laub: Blätterbild, zwischen den Blättern dunkel
  laubwerk: `vec3 q = sP * .42; float k = texture2D(stein, q.zy).g * g.x + texture2D(stein, q.xz).g * g.y + texture2D(stein, q.xy).g * g.z; diffuseColor.rgb *= .34 + 1.75 * k * k + .35 * k;`,
  // Holz: Maserung läuft an der längeren Seite der Fläche entlang
  balken: `vec2 q = g.y > .5 ? sP.xz : g.x > g.z ? sP.zy : sP.xy; float k = texture2D(stein, q * vec2(.45, .9)).g; diffuseColor.rgb *= .30 + 1.62 * k * k + .12 * k;`,
  // Rinde: gleiche Maserung, läuft den Stamm hinauf
  rinde: `vec2 q = g.x > g.z ? sP.yz : sP.yx; if (g.y > .6) q = sP.xz; float k = texture2D(stein, q * vec2(.28, .62)).g; diffuseColor.rgb *= .16 + 2.1 * k * k;`,
  // Bretter und Pfosten: Maserung hängt am Teil selbst und folgt seiner längsten Seite
  holz: `vec2 q = g.y > .5 ? (sC.z > sC.x ? sP.zx : sP.xz) : g.x > g.z ? (sC.z > sC.y ? sP.zy : sP.yz) : (sC.y > sC.x ? sP.yx : sP.xy); float k = texture2D(stein, q * vec2(.42, .85) + sV).g; diffuseColor.rgb *= .30 + 1.62 * k * k + .12 * k;`,
};
MALER.brocken = `vec3 q = sP * .34 + sV.xyx; vec3 k = texture2D(stein, q.zy).rgb * g.x + texture2D(stein, q.xz).rgb * g.y + texture2D(stein, q.xy).rgb * g.z; diffuseColor.rgb = pow(diffuseColor.rgb, vec3(.82)) * pow(k, vec3(1.45)) * 1.72;`; // rollender Fels
const EIGEN = { holz: 1, brocken: 1 }; // Oberfläche bewegt sich mit dem Teil
export function malMat(art) {
  const m = new T.MeshLambertMaterial({ color: '#ffffff', vertexColors: true }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U, { stein: BILD[art === 'rinde' || art === 'holz' ? 'balken' : art === 'brocken' ? 'block' : art] });
    s.vertexShader = 'varying vec3 sP; varying vec3 sN; varying vec3 sC; varying vec2 sV;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { mat4 w = modelMatrix;
      #ifdef USE_INSTANCING
        w = modelMatrix * instanceMatrix;
      #endif
      ${EIGEN[art] ? 'sC = vec3(length(w[0].xyz), length(w[1].xyz), length(w[2].xyz)); sP = transformed * sC; sN = normalize(objectNormal / sC); sV = fract(vec2(w[0].x + sC.x, sC.y) * 7.3 + floor(sC.zx * 9.) * .13);' : 'sC = vec3(1.); sV = vec2(0.); sP = (w * vec4(transformed, 1.)).xyz; sN = normalize(mat3(w) * objectNormal);'} }`);
    s.fragmentShader = 'varying vec3 sP; varying vec3 sN; varying vec3 sC; varying vec2 sV; uniform sampler2D stein; uniform vec3 auflage; uniform float dicke;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n = normalize(sN), g = pow(abs(n), vec3(5.)); g /= g.x + g.y + g.z; ${MALER[art]} }`); };
  m.customProgramCacheKey = () => 'mal-' + art; m.userData.keep = true; return m;
}

// Mehrere Einzelteile gleichen Materials zu einem Netz verbinden: spart Zeichenaufrufe
const v = new T.Vector3(), nm = new T.Matrix3(), kf = new T.Color();
export function verschmelzen(L) {
  let nv = 0, ni = 0; for (const [g] of L) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Uint8Array(nv * 4).fill(255), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, q = 0;
  for (const [g, m, col] of L) { const { position: p, normal: n, color: c } = g.attributes; nm.getNormalMatrix(m); kf.set(col || '#fff');
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.set([v.x, v.y, v.z], (o + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.set([v.x, v.y, v.z], (o + i) * 3); const k = (o + i) * 4; C[k] = Math.min(255, (c ? c.getX(i) : 1) * kf.r * 255); C[k + 1] = Math.min(255, (c ? c.getY(i) : 1) * kf.g * 255); C[k + 2] = Math.min(255, (c ? c.getZ(i) : 1) * kf.b * 255); }
    const ix = g.index.array; for (let i = 0; i < ix.length; i++) I[q++] = ix[i] + o; o += p.count; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}

const PLATTEN = [['a', 2.4, 1.0], ['b', 2.0, 1.15], ['c', 1.5, 1.1], ['d', 1.2, 1.2], ['e', 2.8, 1.3], ['f', 1.7, .85], ['g', 1.1, .9], ['h', 2.2, 1.5]];
const eis = (track, x) => track.ground.some(q => q.ice && x > q.pts[0].x && x < q.pts[q.pts.length - 1].x);

// Vorderkante: Steinplatten in Reihen, folgen dem Verlauf der Strecke
export function vorderkante(track, R, r, B, M, Zf) {
  const L = LAND[R], F = track.finish, inPit = (a, b) => track.pits.some(p => b > p.x1 - .12 && a < p.x2 + .12), y0 = x => track.groundAt(Math.max(-15, Math.min(F.x + 20, x)));
  let tief = .12; for (let j = 0; j < 6; j++) { const s = 1 + j * .16; let x = -24 - r() * 2, hm = 0;
    while (x < F.x + 28) { const wahl = PLATTEN.filter(p => !inPit(x, x + p[1] * s)); if (!wahl.length) { x += .3; continue; }
      const [k, w0, h0] = wahl[Math.floor(r() * wahl.length)], w = w0 * s, h = h0 * s, a = y0(x + .1), m = y0(x + w / 2), b = y0(x + w - .1), hang = (b - a) / w;
      if (Math.abs(hang) > 1.1 || Math.abs((a + b) / 2 - m) > .45) { x += .35; continue; }
      if (j && r() < .1) { x += w * .6; continue; }
      const win = Math.atan(hang), tone = .82 + r() * .3 - j * .07; kf.set(L.vorn).multiplyScalar(tone); if (r() < .2) kf.lerp(new T.Color(L.erde), .35);
      B.add('platte_' + k, M(x + w / 2, Math.min(m, (a + b) / 2) - tief / Math.cos(win) - h / 2 - r() * .1, Zf - .32 * s + r() * .16 + j * .07, s, s * (.95 + r() * .12), s, 0, win + (r() - .5) * .05), '#' + kf.getHexString());
      hm = Math.max(hm, h); x += w * .97 + (r() < .15 ? r() * .3 : 0); }
    tief += .98 * (1 + j * .2); }
}

// Überhang: Gras, Laub, Sand oder Schnee fällt in Zipfeln über die Kante
export function ueberhang(track, R, r, Zf, noise2) {
  const L = LAND[R], p = [], c = [], u = [], F = track.finish, inPit = x => track.pits.some(q => x > q.x1 - .06 && x < q.x2 + .06), S = 1 / 4.4, schnee = R > 2;
  const quad = (V, K) => { for (const i of [0, 1, 2, 0, 2, 3]) { const [x, y, z] = V[i]; p.push(x, y, z); u.push(x * S, (z * .5 - y) * S); c.push(K[i], K[i], K[i]); } };
  const punkte = []; for (const g of track.ground) { if (g.ice) { punkte.push(null); continue; } let first = true; for (let i = 1; i < g.pts.length; i++) { const a = g.pts[i - 1], b = g.pts[i]; if (Math.abs(b.y - a.y) > (b.x - a.x) * 2.2) { punkte.push(null); continue; } const n = Math.max(1, Math.round((b.x - a.x) / .13)); for (let q = first ? 0 : 1; q <= n; q++) { const x = a.x + (b.x - a.x) * q / n; punkte.push(inPit(x) ? null : [x, a.y + (b.y - a.y) * q / n]); } first = false; } punkte.push(null); }
  // weich: Schnee und Sand hängen in runden Bögen, Gras und Laub in kurzen Büscheln
  const weich = schnee || R === 2; for (const lage of [1, 0]) { let vor = null; for (const q of punkte) { if (!q) { vor = null; continue; } const [x, y] = q, lang = noise2(x * .8 + lage * 9, 4), buschel = noise2(x * 2.6 + lage * 5, 8), t = weich ? .13 + L.zipfel * (.25 + .8 * lang) * (.62 + .38 * Math.sin(x * 4.3 + lang * 5)) : .12 + L.zipfel * (.2 + .75 * lang) * (.35 + .9 * buschel) + .13 * r() + lage * .10, z = Zf + .19 - lage * .07 + .05 * noise2(x * 1.3, 2), e = [x, y, t, z], h = lage ? .62 : 1, u0 = schnee ? .78 : .46;
    if (vor) { const [xa, ya, ta, za] = vor; if (!lage) quad([[xa, ya - .02, Zf - .55], [x, y - .02, Zf - .55], [x, y + .015, z - .08], [xa, ya + .015, za - .08]], [.97, .97, 1.06, 1.06]); quad([[xa, ya + .015, za - .08], [x, y + .015, z - .08], [x, y - t * .45, z + .05], [xa, ya - ta * .45, za + .05]], [1.08 * h, 1.08 * h, .8 * h, .8 * h]); quad([[xa, ya - ta * .45, za + .05], [x, y - t * .45, z + .05], [x, y - t, z - .03], [xa, ya - ta, za - .03]], [.8 * h, .8 * h, u0 * h, u0 * h]); } vor = e; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g;
}

// Große Kulissen in der Mitteltiefe. Gibt drehbare Räder und Lichter zurück.
export function kulissen(track, R, r, H, B, M, frei, sh, pitNear, x0, x1) {
  const L = LAND[R], aus = { raeder: [], lichter: [] }, zieh = (a, b) => a + (b - a) * r(); let i = track.id * 3 % L.kul.length;
  for (let x = x0 + 12 + r() * 10; x < x1 - 8; ) { const [n, za, zb, sa, sb, platz, dreh] = L.kul[i++ % L.kul.length], z = zieh(za, zb), s = zieh(sa, sb), w = platz * s; x += w * .5;
    if ((z > -14 && pitNear(x, platz * .5)) || Math.abs(x - track.finish.x - 5) < w + 5) { x += 5; continue; }
    const fels = /^(klippe|bogen|turm$)/.test(n), y = Math.min(H(x - w * .4, z), H(x + w * .4, z), H(x, z)) - (fels ? .1 : .05), ry = dreh > 2 ? r() * 6.3 : (r() - .5) * 2 * dreh, col = fels ? 1 : n === 'turmruine' || n === 'muehle' ? 2 : 0;
    kf.set(L.fern).multiplyScalar(.88 + r() * .2); B.add(n, M(x, y, z, s * (fels && r() < .5 ? 1.15 : 1), s, s, ry), col ? (col > 1 ? '@' : '#') + kf.getHexString() : null); frei.push([x, z, w * (fels ? .72 : .6)]);
    if (z > -23) sh.push(M(x, H(x, z) + .06, z + .4, w * .52, 1, w * .3));
    if (n === 'muehle') { aus.raeder.push([x - 4.05 * s, y + 1.9 * s, z + .1, .95 * s]); frei.push([x - 4 * s, z, 4]); for (const q of [0, 1]) B.add('rinne', M(x - (8.1 + q * 7.6) * s, H(x - (8.1 + q * 7.6) * s, z) + (.35 + .3 * q) * s - .6, z, s * .95, s * .82, s * .95, 0, .03)); frei.push([x - 12 * s, z, 7]); aus.lichter.push([x, y + 3.3 * s, z + 2.3 * s, 5, '#ffc870']); }
    if (n === 'turmruine') aus.lichter.push([x, y + 3 * s, z + 2.2 * s, 6, '#ffb45c']);
    // Kleinere Brocken am Fuß
    if (fels) for (let q = 0; q < 3; q++) { const dx = x + (r() - .5) * w * 1.7, dz = z + 2.4 + r() * 2.5, g = .5 + r() * .9; B.add('fels_gross', M(dx, H(dx, dz) + g * .35, dz, g * 1.2, g * .9, g, r() * 6), '#' + kf.getHexString()); }
    x += w * .5 + 6 + r() * 9; }
  // Dahinter große Felsen am Talrand
  for (let x = x0; x < x1; x += L.fernab * (.7 + r() * .7)) { const n = ['klippe_a', 'klippe_d', 'bogen', 'klippe_b', 'turm', 'klippe_c'][Math.floor(r() * 6)], z = -29 - r() * 8, s = 1.35 + r() * .9; if (frei.some(([a, b, q]) => b < -14 && Math.abs(a - x) < q + 5)) continue; kf.set(L.fern).multiplyScalar(.85 + r() * .2); B.add(n, M(x, H(x, z) - .6, z, s, s * (.9 + r() * .3), s, (r() - .5) * .8), '#' + kf.getHexString()); }
  return aus;
}

// Büsche in Gruppen über die Wiesen verteilt, nah kleiner, hinten mehr
export function buesche(track, R, r, H, B, M, ok, sh, x0, x1, noise2) {
  for (let x = x0; x < x1; x += 1.6 + r() * 2.2) { const z = -5.2 - r() ** .7 * 30; if (noise2(x * .09 + 40, z * .12) < .5 || !ok(x, z, 1)) continue; const n = 1 + Math.floor(r() * 2.6); for (let i = 0; i < n; i++) { const X = x + (r() - .5) * 2.6 * (i > 0), Z = z + (r() - .5) * 1.8 * (i > 0), s = (.42 + r() * .5) * (Z < -14 ? 1.5 : 1), y = H(X, Z); B.add(LAND[R].busch, M(X, y - .06, Z, s * (1 + r() * .3), s, s, r() * 6), R === 4 ? '#8fa3dd' : null); if (Z > -24) sh.push(M(X + s * .35, y + .04, Z - .1, s * 1.25, 1, s * .8)); } }
}
