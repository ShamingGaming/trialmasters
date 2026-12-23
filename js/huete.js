// Kopfbedeckungen für den Fahrer, Belohnung von Rosas Schanzen. Sitzen über dem Helm und bewegen sich mit dem Kopf. Nur Bild.
import * as T from '../vendor/three.min.js';
import { Netz, eigen } from './bauten.js';

export const HUETE = { stroh: { name: 'Strohhut' }, filz: { name: 'Filzhut mit Feder' }, lampe: { name: 'Grubenhelm' }, kapitaen: { name: 'Kapitänsmütze' }, sterne: { name: 'Sternenhut' } };

// Drehkörper um die Hochachse. P: [Halbmesser, Höhe, Farbe, Helligkeit]. welle(w, r): hebt und senkt die Krempe
function dreh(N, P, n, welle = () => 0, lx = 1, lz = 1) {
  const v = (i, k) => { const w = i / n * Math.PI * 2, [r, y] = P[k]; return [Math.cos(w) * r * lx, y + welle(w, r), Math.sin(w) * r * lz]; };
  for (let k = 1; k < P.length; k++) { const dr = P[k][0] - P[k - 1][0], dy = P[k][1] - P[k - 1][1], l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l, nm = i => { const w = i / n * Math.PI * 2; return [Math.cos(w) * nr, ny, Math.sin(w) * nr]; };
    for (let i = 0; i < n; i++) { const a = nm(i), b = nm(i + 1), h = (P[k][3] ?? 1) * (i % 2 ? .95 : 1.04); N.eck4(v(i, k - 1), v(i, k), v(i + 1, k), v(i + 1, k - 1), P[k][2], h, [a, a, b, b]); } }
}
// Flacher Stern, von beiden Seiten zu sehen
function stern(N, x, y, z, r, f, dreh0, nx = 0) { const p = i => { const w = dreh0 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; return [x + Math.cos(w) * q, y + Math.sin(w) * q, z + Math.cos(w) * q * nx]; }; for (let i = 0; i < 10; i++) N.eck3([x, y, z + Math.sign(z) * .006], p(i), p(i + 1), f, 1.1); }

const BAU = {
  stroh(N) {
    const s = ['#efc763', '#e0b14c', '#f3d27a'], w = (a, r) => r > .2 ? -.035 * Math.cos(2 * a) * (r - .19) / .13 : 0;
    N.auf('farbe'); dreh(N, [[.18, .115, s[0]], [.23, .122, s[1]], [.275, .118, s[0]], [.32, .108, s[1], .95], [.322, .098, '#b98a3a']], 20, w); dreh(N, [[.322, .098, s[1]], [.18, .102, '#b98a3a', .8]], 20, w);
    dreh(N, [[.186, .112, s[0]], [.187, .168, '#c8392e'], [.180, .172, s[2]], [.172, .215, s[0]], [.150, .252, s[1]], [.108, .272, s[2]], [.055, .268, s[1]], [0, .262, s[0]]], 20, undefined, 1.04, .96);
    // Mohn und Margerite am Band
    for (const z of [-1, 1]) { N.scheibe(-.02, .155, z * .19, .036, 8, '#e4372b', .7, 1.1).scheibe(-.02, .155, z * .195, .012, 6, '#2b1c18'); N.scheibe(.05, .15, z * .19, .03, 8, '#fdf8ea', 1.1, 1).scheibe(.05, .15, z * .195, .012, 6, '#f2b632'); }
  },
  filz(N) {
    const g = ['#3f6b3c', '#47773f'], w = (a, r) => r > .2 ? .05 * Math.sin(a) ** 2 * (r - .18) / .1 - .028 * Math.max(0, Math.cos(a)) : 0;
    N.auf('farbe'); dreh(N, [[.18, .11, g[0]], [.23, .112, g[1]], [.278, .122, g[0], 1.1], [.278, .110, '#2b4a2a']], 20, w); dreh(N, [[.278, .110, g[0]], [.18, .10, '#2b4a2a', .8]], 20, w);
    dreh(N, [[.186, .108, g[0]], [.186, .150, '#d8a945'], [.180, .154, g[0]], [.166, .215, g[1]], [.142, .262, g[0]], [.112, .274, g[1], 1.1], [.06, .245, g[0], .75], [0, .235, g[0], .7]], 20, undefined, 1.08, .92);
    // Feder: schwingt nach hinten
    const F = [[.02, .13], [-.03, .24], [-.10, .33], [-.19, .39], [-.29, .41]], b = [.012, .035, .046, .036, .004]; for (const z of [.178]) for (let i = 1; i < F.length; i++) { const [ax, ay] = F[i - 1], [bx, by] = F[i], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l, f = i > 3 ? '#d3452c' : i % 2 ? '#fbf5e6' : '#efe2c4', zz = z * 1.02; N.eck4([ax, ay, zz], [bx, by, zz], [bx + nx * b[i], by + ny * b[i], zz], [ax + nx * b[i - 1], ay + ny * b[i - 1], zz], f, 1.05).eck4([ax - nx * b[i - 1], ay - ny * b[i - 1], zz], [bx - nx * b[i], by - ny * b[i], zz], [bx, by, zz], [ax, ay, zz], f, .86); }
  },
  lampe(N) {
    N.auf('lack'); const o = '#f08a1c'; dreh(N, [[.206, .085, o], [.236, .082, o, .9], [.234, .095, o, 1.1], [.202, .105, o], [.196, .16, o], [.172, .215, o, 1.05], [.128, .256, o, 1.1], [.066, .277, o, 1.12], [0, .283, o, 1.12]], 20, (a, r) => r > .21 ? -.022 * Math.max(0, Math.cos(a)) : 0, 1.06, .96);
    for (let i = 0; i < 7; i++) { const w = q => [Math.cos(q) * .214, .09 + Math.sin(q) * .206], a = w(.35 + i * .35), c = w(.35 + (i + 1) * .35); N.balken(a[0], a[1], c[0], c[1], .022, -.024, .024, '#ffb04a', 1); } // Grat über die Mitte
    N.rohr([.17, .168, 0], [.262, .176, 0], .046, .058, 12, '#c8ced4', 0).rohr([.255, .1755, 0], [.268, .1765, 0], .064, .064, 12, '#e9c15a', 0).rohr([.15, .13, 0], [.19, .165, 0], .02, .02, 5, '#4a4f56'); N.auf('glut').rohr([.262, .176, 0], [.266, .1764, 0], .055, .055, 12, '#fff3c4', 3, 1.2);
    N.auf('farbe'); for (const z of [-.2, .2]) N.balken(-.21, .118, .19, .118, .02, z - .008, z + .008, '#3a2c22');
  },
  kapitaen(N) {
    const b = '#1d2f4f', w = (a, r) => r > .2 ? .022 * Math.cos(a) : .012 * Math.cos(a);
    N.auf('farbe'); dreh(N, [[.182, .10, b], [.186, .165, b], [.19, .168, '#f7f4ea', .8], [.238, .205, '#fbf8ef', .92], [.236, .222, '#fffdf6'], [.12, .238, '#fffdf6', 1.05], [0, .240, '#fffdf6', 1.05]], 22, w, 1.05, .98);
    N.auf('lack'); dreh(N, [[.189, .148, '#e2b23f'], [.194, .158, '#f0c658'], [.189, .168, '#e2b23f']], 22, w, 1.05, .98);
    for (let i = 0; i < 8; i++) { const p = (q, r, y) => { const a = -1.05 + q * 2.1 / 8; return [Math.cos(a) * r * 1.05, y, Math.sin(a) * r]; }; const t = q => 1 - ((q - 4) / 4) ** 2; N.eck4(p(i, .186, .125), p(i, .19 + .075 * t(i), .125 - .055 * t(i)), p(i + 1, .19 + .075 * t(i + 1), .125 - .055 * t(i + 1)), p(i + 1, .186, .125), '#15171c', 1.3); } // Schirm
    // Anker im goldenen Kranz
    N.rohr([.19, .175, 0], [.226, .188, 0], .04, .036, 10, '#e2b23f', 2); N.auf('farbe').quader(.227, .232, .165, .212, -.005, .005, b, '').quader(.227, .232, .168, .176, -.02, .02, b, '');
  },
  sterne(N) {
    const b = ['#28397e', '#223172'], ax = y => -.42 * Math.max(0, y - .2) ** 1.5; // die Spitze neigt sich nach hinten
    N.auf('farbe'); dreh(N, [[.18, .105, b[0]], [.236, .112, b[1]], [.268, .108, '#e2b23f'], [.268, .098, '#b98a2c']], 20, (a, r) => r > .2 ? .02 * Math.sin(a) ** 2 : 0); dreh(N, [[.268, .098, b[0]], [.18, .095, b[1], .7]], 20);
    dreh(N, [[.187, .105, b[0]], [.186, .138, '#e2b23f']], 18); const P = [[.182, .14], [.138, .24], [.096, .34], [.054, .44], [.02, .52], [0, .56]]; for (let k = 1; k < P.length; k++) for (let i = 0; i < 18; i++) { const q = (j, m) => { const w = j / 18 * 6.28319, [r, y] = P[m]; return [Math.cos(w) * r + ax(y), y, Math.sin(w) * r]; }, n = j => { const w = j / 18 * 6.28319; return [Math.cos(w) * .92, .39, Math.sin(w) * .92]; }; N.eck4(q(i, k - 1), q(i, k), q(i + 1, k), q(i + 1, k - 1), b[k % 2], 1 + .06 * (i % 2), [n(i), n(i), n(i + 1), n(i + 1)]); }
    for (const s of [-1, 1]) for (const [x, y, r, d] of [[.045, .205, .042, .3], [-.075, .265, .030, .9], [.012, .335, .028, .1], [-.055, .405, .020, .6], [-.105, .175, .022, .2]]) { const R = .182 - (y - .14) * .42; stern(N, x + ax(y), y, s * (Math.sqrt(Math.max(.0004, R * R - x * x)) + .004), r, '#f6cf5c', d, -s * x / Math.max(.05, R)); }
    stern(N, ax(.56) - .004, .565, .012, .034, '#ffe08a', .3); stern(N, ax(.56) - .004, .565, -.012, .034, '#ffe08a', .3);
  },
};

const fertig = {}; // einmal gerechnet, danach nur noch wiederverwendet
export function hutBauen(art) {
  if (!BAU[art]) return null;
  if (!fertig[art]) { const N = new Netz(), g = new T.Group(); BAU[art](N); N.fertig(g, eigen); g.traverse(o => { if (o.geometry) o.geometry.userData.keep = true; }); g.position.set(-.012, .012, 0); g.rotation.z = .1; fertig[art] = g; }
  return fertig[art].clone();
}
