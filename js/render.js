// 3D-Darstellung mit eigenen Blender-Modellen (werkzeug/modelle.py) und gerenderten Bergpanoramen
import * as T from '../vendor/three.min.js';
import { GEO, WHEEL_R, ik } from './physics.js';
import { REGIONS } from './tracks.js';
import { haltung, zusammenhalten } from './haltung.js';
import { createAktion, tiefe, namenSchild } from './action.js';
import { LAND, malMat, malRegion, verschmelzen, vorderkante, ueberhang, kulissen, buesche } from './landschaft.js';
import { gelaende, amBau, bautenBauen } from './bauten.js';
import { hutBauen } from './huete.js';

const THEMES = [
  { sky: ['#4d97cf', '#b9e0ee', '#fbf3d6'], fog: '#b7d8dc', near: 17, far: 135, sun: '#fff0cc', sunI: 3.1, hemi: ['#cfe8ff', '#7d9152', 1.5], tint: '#ffffff', far2: '#86b05a', water: ['#1f6f86', '#58b5bd'], trees: ['tanne_a', 'tanne_b', 'laub_d', 'tanne_b'], dens: 1, tuft: ['gras_0', 'gras_0', 'blume_0'], rocks: ['fels_a', 'fels_b', 'fels_c'], rockC: '#c9c4ba', props: ['zaun', 'ballen', 'kuh', 'kuh', 'huette', 'ballen'], top2: '#8fb35c', staub: '#b79c74', part: 'pollen', panY: 19, sunPos: [-18, 34, 24] },
  { sky: ['#6fa3bd', '#f0d6a4', '#fdebc2'], fog: '#e2c594', near: 16, far: 125, sun: '#ffd89a', sunI: 3.3, hemi: ['#ffe6bf', '#7a5a34', 1.35], tint: '#ffffff', far2: '#c08a44', water: ['#2c5f5c', '#6fa79a'], trees: ['laub_a', 'laub_b', 'laub_c', 'tanne_a', 'laub_a'], dens: 1.15, tuft: ['gras_1'], rocks: ['fels_a', 'fels_b', 'fels_c'], rockC: '#a99b88', props: ['stapel', 'pilze', 'saege', 'zaun', 'pilze', 'huette', 'stapel'], top2: '#b88a48', staub: '#a9854f', part: 'leaf', leaf: ['#d0702a', '#e09a2e', '#b8482a', '#c9b03a'], panY: 10, sunPos: [-24, 25, 24] },
  { sky: ['#6b4a78', '#e27a52', '#ffc57a'], fog: '#d98a62', near: 16, far: 125, sun: '#ffbf80', sunI: 3.5, hemi: ['#ffc4a0', '#6a3c34', 1.3], tint: '#ffffff', far2: '#b4623e', water: ['#1f6f68', '#59b39c'], trees: ['kiefer_a', 'kiefer_b'], dens: 0.42, tuft: ['gras_2'], rocks: ['fels_a', 'fels_b', 'fels_c'], rockC: '#c07850', props: ['lore', 'foerderturm', 'laterne', 'lore', 'zaun'], top2: '#cf8a5e', staub: '#d9a274', part: 'dust', panY: 15, sunPos: [-30, 20, 22] },
  { sky: ['#5f9fd0', '#cfe6f4', '#ffffff'], fog: '#cfe2ee', near: 16, far: 125, sun: '#fff6e6', sunI: 2.5, hemi: ['#dceeff', '#8fa8c0', 1.5], tint: '#ffffff', far2: '#dce9f4', water: ['#5aa9c8', '#c4ecf6'], trees: ['schnee_a', 'schnee_b'], dens: 0.95, tuft: ['gras_3'], rocks: ['fels_s'], rockC: '#aab6c4', props: ['schneemann', 'huette', 'laterne', 'zaun', 'schneemann'], top2: '#eef6fc', staub: '#f4f9ff', part: 'snow', panY: 8, sunPos: [-18, 30, 26] },
  { sky: ['#0b1536', '#1d4470', '#4f9c98'], fog: '#26496f', near: 18, far: 130, sun: '#e2e9ff', sunI: 2.0, hemi: ['#b9c9ea', '#4a5470', 1.15], tint: '#dfe2ee', far2: '#7f98c4', water: ['#16365c', '#3f7fa8'], trees: ['schnee_a', 'schnee_b'], dens: 0.7, tuft: ['gras_4'], rocks: ['fels_s'], rockC: '#8e9cc4', props: ['laterne', 'huette', 'laterne', 'schneemann', 'laterne'], top2: '#c4d4ee', staub: '#c4d4ee', part: 'snow', panY: 11, sunPos: [-14, 32, 24], night: true },
  // Zweiter Teil: der Gipfelgrat ohne Licht, blaugrau und voll Rauch
  { sky: ['#070b18', '#15293b', '#55777c'], fog: '#2f4a55', near: 12, far: 92, sun: '#c6e6ea', sunI: 1.75, hemi: ['#94b8c6', '#323f4e', 1.1], tint: '#afc8d2', far2: '#5f7c88', water: ['#1c2c3a', '#4d6a7c'], trees: ['schnee_a', 'schnee_b'], dens: 0.6, tuft: ['gras_4'], rocks: ['fels_s'], rockC: '#8a949f', props: ['huette', 'zaun', 'huette', 'zaun'], top2: '#9aa7b3', staub: '#aab4bd', part: 'asche', panY: 3, sunPos: [-14, 32, 24], night: true, rauch: true, panC: '#6d8b98' },
];
const DUNKEL = { schwarz: '#1b1f26' }; // nur für den Fremden
export const PAINTS = { rot: '#d3222a', gelb: '#f4b400', blau: '#1f6fd0', gruen: '#2f9a4c', orange: '#ee6c1b', weiss: '#f1f1ec', tuerkis: '#17a5a0', violett: '#7b48b8' };

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const UP = new T.Vector3(0, 1, 0), DOWN = new T.Vector3(0, -1, 0), BACK = new T.Vector3(-1, 0, 0), tB = new T.Vector3();
const M = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rz = 0, rx = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
// Teil von a nach b ausrichten; base ist die Richtung, in die das Modell gebaut ist
function aim(m, ax, ay, az, bx, by, bz, base, stretch) { tB.set(bx - ax, by - ay, bz - az); const l = tB.length() || 1e-3; tB.multiplyScalar(1 / l); m.quaternion.setFromUnitVectors(base, tB); if (stretch) { m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); m.scale.y = l; } else m.position.set(ax, ay, az); }
function noise2(x, y) { const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }

// ---------- Werkstoffe und Modelle ----------
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { color = NeutralToneMapping( color ); float l = dot( color, vec3( .3, .59, .11 ) ); color = max( vec3( 0. ), mix( vec3( l ), color, 1.10 ) ); return mix( color, color * color * ( 3. - 2. * color ), .30 ); }');
const KIT = {}, MATS = {}, TEX = {};
const LOOK = { // Name: Farbe, Rauheit, Metall
  lack: ['#d3222a', .28, 0], akzent: ['#f4b400', .35, 0], jacke: ['#1f6fd0', .75, 0], helm: ['#f1f1ec', .22, 0], brille: ['#26292e', .5, 0], glas: ['#2b5a78', .08, .4], hose: ['#465061', .85, 0], stiefel: ['#2c2e33', .55, 0], handschuh: ['#3a3e46', .8, 0], dunkel: ['#2b2e33', .5, .2], rahmen: ['#3a3f46', .4, .5], metall: ['#d4dae0', .3, .85], motor: ['#a9b0b6', .45, .7], auspuff: ['#c9a882', .3, .85], felge: ['#dfe4ea', .3, .8], gummi: ['#24262a', .92, 0], sitz: ['#33302e', .8, 0], licht: ['#fff6d8', .15, 0], schild: ['#fbf6e8', .5, 0], schnalle: ['#d9c48a', .35, .6], haut: ['#e0a988', .7, 0], tasche: ['#f4b400', .7, 0], klappe: ['#d3222a', .7, 0], ruecklicht: ['#e0242a', .3, 0],
};
const LAM = { lackrot: '#d3222a', gelb: '#f6bd16', signal: '#f6bd16', stahl: '#8d99a4', fenster: '#8fc4dc', glasscheibe: '#bfe4ee', lampe: '#ffd98a', schwarz: '#17191c' };
const std = (n, c) => { const [h, r, m] = LOOK[n]; return new T.MeshStandardMaterial({ color: c || h, roughness: r, metalness: m, vertexColors: true }); };
function matFor(n) { if (!MATS[n]) { if (LOOK[n]) MATS[n] = std(n); else if (['block', 'laubwerk', 'balken', 'rinde', 'holz'].includes(n)) MATS[n] = malMat(n); else if (n === 'eis') MATS[n] = new T.MeshStandardMaterial({ color: '#dff4ff', emissive: '#1b5f8a', emissiveIntensity: .35, roughness: .12, metalness: .05, vertexColors: true }); else if (n === 'kristall') MATS[n] = new T.MeshStandardMaterial({ color: '#4fdcf0', emissive: '#0e8fb4', emissiveIntensity: .7, roughness: .08, metalness: .1, flatShading: true }); else MATS[n] = new T.MeshLambertMaterial({ color: LAM[n] || '#ffffff', vertexColors: true, side: n === 'blatt' ? T.DoubleSide : T.FrontSide }); MATS[n].userData.keep = true; } return MATS[n]; }
const loadImg = (l, u) => new Promise((ok, no) => l.load(u, t => { t.colorSpace = T.SRGBColorSpace; ok(t); }, undefined, no));
async function tex(n) { if (!TEX[n]) { const t = TEX[n] = loadImg(new T.TextureLoader(), 'img/' + n); t.catch(() => { delete TEX[n]; }); } return TEX[n]; }
async function loadKit(on) {
  const g = await new Promise((ok, no) => new T.GLTFLoader().load('img/modelle.glb', ok, e => on(Math.min(.8, e.loaded / 2.6e6 * .8)), no));
  for (const n of g.scene.children) { const list = []; n.traverse(o => { if (o.isMesh) { o.geometry.userData.keep = true; list.push([o.geometry, /^fels_/.test(n.name) ? 'block' : o.material.name]); } }); KIT[n.name] = list; }
}
// Der Geist ist einfarbig. Seine gleichfarbigen Flächen pro Gelenk
// zusammen zeichnen, ohne die Bewegung oder die gespeicherte Fahrt zu ändern.
const einfarbig = {};
function gemeinsameForm(name) {
  if (einfarbig[name]) return einfarbig[name];
  const punkte = [], normalen = [], ecken = [];
  for (const [teil] of KIT[name]) {
    const start = punkte.length / 3;
    const { position, normal } = teil.attributes;
    for (let i = 0; i < position.count; i++) {
      punkte.push(position.getX(i), position.getY(i), position.getZ(i));
      normalen.push(normal.getX(i), normal.getY(i), normal.getZ(i));
    }
    for (const i of teil.index.array) ecken.push(start + i);
  }
  const form = new T.BufferGeometry();
  form.setAttribute('position', new T.Float32BufferAttribute(punkte, 3));
  form.setAttribute('normal', new T.Float32BufferAttribute(normalen, 3));
  form.setIndex(ecken);
  form.userData.keep = true;
  einfarbig[name] = form;
  return form;
}

// Gegner: alle Farben eines Teils in ein Netz gerechnet, spart fast alle Zeichenaufrufe
const bunt = {}, buntMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .12 }); buntMat.userData.keep = true;
function bunteForm(name, over) {
  const T0 = KIT['g_' + name] || KIT[name], farbe = m => (over[m] || matFor(m)).color, k = name + T0.map(([, m]) => farbe(m).getHexString()).join();
  return bunt[k] ||= (() => { const g = verschmelzen(T0.map(([geo, m]) => [geo, new T.Matrix4(), '#' + farbe(m).getHexString()])); g.userData.keep = true; return g; })();
}

function model(name, over = {}) {
  const g = new T.Group();
  if (over['*'] && KIT[name]?.length > 1) {
    g.add(new T.Mesh(gemeinsameForm(name), over['*']));
    return g;
  }
  if (over.schlicht && KIT[name]) { const o = new T.Mesh(bunteForm(name, over), buntMat); o.receiveShadow = true; o.castShadow = /^(rad_|rumpf|hinterrad|vorderrad|kopf)/.test(name); g.add(o); return g; }
  for (const [geo, m] of KIT[name] || []) {
    const o = new T.Mesh(geo, over['*'] || over[m] || matFor(m));
    o.receiveShadow = !over['*'];
    // Sehr kleine Beschläge und die dünnen Seile haben bereits gemalte Schatten.
    o.castShadow = o.receiveShadow && name !== 'brett_m' && !['akzent', 'schnalle', 'glas', 'haut', 'licht', 'ruecklicht', 'schild'].includes(m);
    g.add(o);
  }
  return g;
}

// ---------- Motorrad und Fahrer ----------
export function makeRider(look, ghost, schlicht) {
  const g = new T.Group(), own = []; const mk = (n, c) => { const m = std(n, c); own.push(m); return m; }; const P = k => PAINTS[look[k]] || DUNKEL[look[k]]; const over = ghost ? { '*': new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .3, depthWrite: false }) } : { lack: mk('lack', P('paint')), jacke: mk('jacke', P('suit')), helm: mk('helm', P('helmet')) }; if (ghost) own.push(over['*']);
  if (!ghost) { const ac = { gelb: '#d3222a', orange: '#fbf6e8', weiss: '#d3222a', schwarz: '#b0683c' }; over.akzent = mk('akzent', ac[look.paint]); if (look.gast) { over.hose = mk('hose', '#20242b'); over.tasche = mk('tasche', '#262b33'); over.klappe = mk('klappe', '#1b1f26'); over.glas = mk('glas', '#4f9be8'); over.brille = mk('brille', '#12151a'); over.felge = mk('felge', '#6b747e'); over.haut = mk('haut', '#1b1f26'); } if (look.suit === 'gelb') over.tasche = mk('tasche', '#d3222a'); if (schlicht) over.schlicht = 1; }
  const add = n => { const m = model(n, over); g.add(m); return m; }; const id = look.bike || 'murmel';
  const frame = add('rad_' + id), wr = add('hinterrad'), wf = add('vorderrad'), fo = add('gabel_oben'), fu = add('gabel_unten'), arm = add('schwinge'), shock = add('daempfer'), fender = add('kotfluegel');
  if (look.fuss) for (const q of [frame, wr, wf, fo, fu, arm, shock, fender]) q.visible = false; // steht als Zuschauer am Weg
  const torso = add('rumpf'), pel = add('becken'), head = add('kopf'), pack = add('tasche'); const legs = [1, -1].map(z => ({ z, t: add('schenkel'), s: add('wade'), f: add('schuh') })), arms = [1, -1].map(z => ({ z, u: add('oberarm'), l: add('unterarm'), h: add('hand') })); arms[1].h.scale.z = -1;
  const hut = !ghost && !schlicht && look.hut ? hutBauen(look.hut) : null; if (hut) head.add(hut);
  const L2 = (b, p) => { const c = Math.cos(b.a), s = Math.sin(b.a); return { x: b.x + p.x * c - p.y * s, y: b.y + p.x * s + p.y * c }; };
  function update(c, r, f, rd, rag) {
    frame.position.set(c.x, c.y, 0); frame.rotation.z = c.a; wr.position.set(r.x, r.y, 0); wr.rotation.z = r.a; wf.position.set(f.x, f.y, 0); wf.rotation.z = f.a;
    const pv = L2(c, { x: -.12, y: -.16 }), cr = L2(c, { x: .41, y: .47 }); aim(arm, pv.x, pv.y, 0, r.x, r.y, 0, BACK); aim(fo, cr.x, cr.y, 0, f.x, f.y, 0, DOWN); aim(fu, f.x, f.y, 0, cr.x, cr.y, 0, UP);
    const s1 = L2(c, { x: -.2, y: .15 }); aim(shock, pv.x + (r.x - pv.x) * .42, pv.y + (r.y - pv.y) * .42, 0, s1.x, s1.y, 0, UP, true); const fa = Math.atan2(cr.y - f.y, cr.x - f.x) - Math.PI / 2; fender.position.set(f.x - Math.sin(fa) * .385, f.y + Math.cos(fa) * .385, 0); fender.rotation.z = fa + .16;
    let hip, sh, hd, ha, foot, hand, knee, elb, fr;
    if (rag) { const e = (s, k) => { const p = s.body.getPosition(), a = s.body.getAngle(), l = s.len / 2 * k; return { x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l }; }; hip = e(rag.torso, -1); sh = e(rag.torso, 1); const p = rag.head.body.getPosition(); hd = { x: p.x, y: p.y }; ha = rag.head.body.getAngle(); elb = e(rag.ua, 1); hand = e(rag.la, 1); knee = e(rag.th, 1); foot = e(rag.sh, 1); fr = Math.atan2(foot.y - knee.y, foot.x - knee.x) + Math.PI / 2; }
    else { ({ hip, sh, hd, hand, foot, ha } = haltung(c, rd)); knee = ik(hip, foot, .44, .43, 1); elb = ik(sh, hand, .31, .30, -1); fr = c.a; }
    const pk = { hip, sh, hd, elb, hand, knee, foot };
    if (rag) zusammenhalten(pk);
    const ta = Math.atan2(sh.y - hip.y, sh.x - hip.x) - Math.PI / 2; torso.position.set(hip.x, hip.y, 0); torso.rotation.z = ta; pel.position.set(hip.x, hip.y, 0); pel.rotation.z = ta; head.position.set(hd.x, hd.y, 0); head.rotation.z = ha;
    pack.position.set(hip.x * .42 + sh.x * .58 - Math.cos(ta) * .215, hip.y * .42 + sh.y * .58 - Math.sin(ta) * .215, 0); pack.rotation.z = ta;
    // Beide Körperseiten teilen die Gelenkpunkte in der Seitenansicht.
    // Nur die Tiefe unterscheidet sich. Der Ärmel reicht genau bis zum Griff.
    const glied = (teil, von, bis, z0, z1, laenge) => {
      aim(teil, von.x, von.y, z0, bis.x, bis.y, z1, DOWN);
      teil.scale.y = Math.hypot(bis.x - von.x, bis.y - von.y, z1 - z0) / laenge;
    };
    for (const l of legs) {
      glied(l.t, hip, knee, l.z * .096, l.z * .19, .44);
      glied(l.s, knee, foot, l.z * .19, l.z * .185, .43);
      l.f.position.set(foot.x, foot.y, l.z * .185);
      l.f.rotation.z = fr;
    }
    for (const a of arms) {
      glied(a.u, sh, elb, a.z * .185, a.z * .30, .31);
      glied(a.l, elb, hand, a.z * .30, a.z * .295, .30);
      a.h.position.set(hand.x, hand.y, a.z * .295);
      a.h.rotation.z = Math.atan2(hand.y - elb.y, hand.x - elb.x) - .16;
    }
  }
  return { group: g, update, fade(k) { over['*'].opacity = .46 * k; }, dispose() { own.forEach(m => m.dispose()); } };
}

const GETEILT = { plank: 1, seesaw: 1, pendel: 1, lift: 1, crumble: 1, klapp: 1 };
// ---------- Szene ----------
export function createRenderer(canvas) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  gl.toneMapping = T.CustomToneMapping; gl.toneMappingExposure = 1.0;
  let ratio = Math.min(window.devicePixelRatio || 1, 2); gl.setPixelRatio(ratio);
  const cam = new T.PerspectiveCamera(34, 1.4, 0.5, 900); let scene = null, W = null, bike = null, ghost = null, look = null; const camS = { x: 0, y: 2, d: 13, shake: 0, flug: 0, tief: 0, ruhe: 0 };
  // Lange Stücke ganz ohne Schanze und Looping, nur mit Hindernissen: Dort schaut die Kamera weiter voraus und geht nur ganz wenig zurück, damit Fahrer und Hindernisse groß bleiben
  const weitsicht = t => { const L = t.weitsicht ||= (() => { const k = [t.start.x - 4, ...t.jumps.map(j => j.x + 6), ...t.loops.map(l => l.x + l.r), t.finish.x].sort((a, b) => a - b), Z = []; for (let i = 1; i < k.length; i++) { const bis = t.jumps.some(j => j.x + 6 === k[i]) ? k[i] - 18 : k[i] - 9; if (bis - k[i - 1] > 75) Z.push([k[i - 1], bis]); } return Z; })(); return x => { for (const [a, b] of L) if (x > a && x < b) return Math.min(1, (x - a) / 12, (b - x) / 10); return 0; }; };
  // Wie lange dauert der Flug noch, und wo landet das Motorrad? Rechnet die Wurfbahn bis zum Boden voraus
  function landung(p, v, g) { let t = 0; while (t < 4) { t += .1; const x = p.x + v.x * t, y = p.y + v.y * t - g / 2 * t * t; if (y < W.track.rideAt(x) + .6) return { t, y }; } return { t, y: p.y }; }
  function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = cam.userData.f = cam.aspect < 1 ? 50 : cam.aspect < 1.5 ? 36 : 32; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  const AK = createAktion({ M, model, matFor, KIT, emit: (...a) => emit(...a), glow: (...a) => glow(...a), camS }); let mitfahrer = [];

  function skyDome(th) {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(th.sky[0]) }, b: { value: new T.Color(th.sky[1]) }, c: { value: new T.Color(th.sky[2]) }, t: { value: 0 }, n: { value: th.rauch ? 2 : th.night ? 1 : 0 } },
      vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 p; uniform vec3 a,b,c; uniform float t,n; float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
        void main(){ float y=p.y; vec3 k=mix(c,b,smoothstep(-.02,.13,y)); k=mix(k,a,smoothstep(.1,.5,y));
        if(n>1.5){ vec3 m=normalize(vec3(.4,.175,-1.)); float d=distance(p,m); float s=.5+.5*sin(p.x*21.+sin(p.y*34.+t*.05)*1.6-t*.035)*sin(p.x*8.-p.y*47.+t*.02); float r=smoothstep(.052,.0495,d);
          vec2 q=(p.xy-m.xy)*46.; float f=.86+.1*sin(q.x*2.1+1.)*sin(q.y*2.7+.4)+.05*sin(q.x*5.3)*sin(q.y*4.1); float v=1.-.5*s*smoothstep(-.03,.03,m.y-y+.012*sin(p.x*60.));
          k+=vec3(.42,.72,.74)*(exp(-d*7.5)*.42+exp(-d*24.)*.5)*(.62+.38*s); k=mix(k,vec3(.9,.97,.93)*f*v,r); }
        else if(n>.5){ vec2 e=vec2(atan(p.x,-p.z),y)*150., q=floor(e); float s=step(.994,h(q))*smoothstep(.12+.2*h(q+9.),.03,length(fract(e)-.5)); k+=s*smoothstep(.1,.35,y)*(.5+.5*sin(t*2.+h(q+3.)*30.));
          float x=atan(p.x,-p.z); float w=.24+.05*sin(x*3.+t*.12)+.03*sin(x*8.-t*.2); float d=(y-w); float g=exp(-pow(max(d,0.)*7.,1.3))*smoothstep(-.03,.01,d); float r=.6+.4*sin(x*46.+sin(x*9.+t*.3)*4.+t*.5);
          k+=vec3(.12,.85,.5)*g*r*.62+vec3(.5,.2,.7)*g*smoothstep(.06,.24,d)*.55; }
        gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}` }); const d = new T.Mesh(new T.SphereGeometry(600, 32, 20), m); d.frustumCulled = false; return d;
  }

  // Spiegelungen für Lack und Metall: kleine Studioszene, einmal je Region berechnet
  let env = null; const pm = new T.PMREMGenerator(gl);
  function makeEnv(th) { env?.dispose(); const s = new T.Scene(), c = k => new T.Color(k); s.background = c(th.sky[1]); const b = (col, i, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c(col).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); }; b(th.top2, .5, 0, -6, 0, 60, 1, 60); b(th.sun, 7, -8, 11, 7, 7, 1, 7); b('#ffffff', 2.4, 9, 6, 8, 1, 6, 9); b(th.sky[0], .8, 0, 14, 0, 40, 1, 40); b(th.fog, .7, 0, -1, -20, 60, 7, 1); env = pm.fromScene(s, .03); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return env.texture; }

  // Sammelt gleiche Modelle und zeichnet sie abschnittsweise in einem Rutsch
  function Batch() { const L = {}; return { add(n, m, o) { (L[n] ||= []).push([m, o]); }, build(g, opt = {}) { const rest = {}; for (const n in L) { const parts = KIT[n] || [], cell = {}, eck = parts.reduce((a, [q]) => a + q.index.count / 3, 0); for (const q of L[n]) (cell[Math.floor(q[0].elements[12] / (/^(tanne|laub|schnee_|kiefer|gras|blume|fels|busch)/.test(n) ? 24 : 48))] ||= []).push(q); for (const c of Object.values(cell)) if (c.length < 3 || eck * c.length < 2600) { for (const [m, col] of c) { const z = Math.floor(m.elements[12] / 30); for (const [geo, mn] of parts) (rest[z + '|' + mn] ||= []).push([geo, m, col?.[0] === '@' ? (mn === 'block' ? '#' + col.slice(1) : null) : col]); } } else for (const [geo, mn] of parts) { const base = matFor(mn); const im = new T.InstancedMesh(geo, base, c.length); const tint = c.some(q => q[1]); c.forEach(([m, col], i) => { im.setMatrixAt(i, m); if (tint) im.setColorAt(i, tC.set(col ? (col[0] === '@' ? (mn === 'block' ? '#' + col.slice(1) : '#fff') : col) : '#fff')); }); im.castShadow = !!opt.cast; im.receiveShadow = opt.recv !== false; im.computeBoundingSphere(); g.add(im); } } for (const k in rest) { const q = new T.Mesh(verschmelzen(rest[k]), matFor(k.split('|')[1])); q.castShadow = !!opt.cast; q.receiveShadow = opt.recv !== false; g.add(q); } } }; }

  const waters = [];
  function waterMat(th, still) { const m = new T.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, a: { value: new T.Color(th.water[0]) }, b: { value: new T.Color(th.water[1]) } }, vertexShader: 'varying vec3 p; varying vec3 n; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; n=normal; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader: `varying vec3 p; varying vec3 n; uniform vec3 a,b; uniform float t; void main(){ vec2 q=n.y>.5?p.xz*vec2(1.,2.):vec2(p.x,p.y*2.5); float w=sin(q.x*2.1+sin(q.y*1.7+t)*1.3+t*.8)+sin(q.x*3.7-q.y*2.3-t*1.1)*.6; float f=smoothstep(1.05,1.5,w); vec3 c=mix(a,b,.35+.16*w); if(n.y<.5) c=mix(a*.55,c,smoothstep(-1.4,0.,0.)*.3+.35); c+=f*.32; gl_FragColor=vec4(c,.93);\n#include <colorspace_fragment>\n}` }); if (!still) waters.push(m); return m; }

  // land: dieselbe Strecke, nur läuft die Erde unter großen Bauten unten durch
  function buildTrack(track, land, th, r, tx) {
    const g = new T.Group(), Zf = 2.3, Zb = -3.4, S = 1 / 4.4; const top = { p: [], c: [], u: [] }, wall = { p: [], c: [], u: [] }, ice = { p: [], c: [], u: [] };
    const vary = x => .86 + .26 * noise2(x * .22, 3); const inPit = x => track.pits.some(p => x > p.x1 - .1 && x < p.x2 + .1);
    const quad = (o, v, uv, k) => { for (const i of [0, 1, 2, 0, 2, 3]) { o.p.push(...v[i]); o.u.push(...uv[i]); const q = Array.isArray(k) ? k[i] : k; o.c.push(q, q, q); } };
    const G = land.ground.map(q => ({ ice: q.ice, pts: q.pts.slice() })); { const a = G[0].pts, b = G[G.length - 1].pts, e = b[b.length - 1]; const l = []; for (let x = -62; x < -14; x += 4) l.push({ x, y: a[0].y + (noise2(x * .2, 5) - .3) * .8 }); a.unshift(...l); for (let i = 1; i < 14; i++) b.push({ x: e.x + i * 4, y: e.y + (noise2(e.x + i * .8, 5) - .3) * .8 }); }
    G.forEach(gr => { for (let i = 1; i < gr.pts.length; i++) {
      const a = gr.pts[i - 1], b = gr.pts[i], steep = Math.abs(b.y - a.y) > (b.x - a.x) * 2.2, pit = inPit((a.x + b.x) / 2), ka = vary(a.x), kb = vary(b.x);
      if (steep || pit) quad(wall, [[a.x, a.y, Zf], [b.x, b.y, Zf], [b.x, b.y, Zb], [a.x, a.y, Zb]], [[Zf * S, a.y * S], [Zf * S, b.y * S], [Zb * S, b.y * S], [Zb * S, a.y * S]], .74);
      else { // Fahrspur leicht ausgefahren: drei Streifen mit eigener Helligkeit
        const zs = [Zf, .75, -.75, Zb], o = gr.ice ? ice : top; for (let z = 0; z < 3; z++) { const m = z === 1 ? .84 : 1; const l = [z === 0 ? 1 : .84, z === 2 ? 1 : .84]; quad(o, [[a.x, a.y, zs[z]], [b.x, b.y, zs[z]], [b.x, b.y, zs[z + 1]], [a.x, a.y, zs[z + 1]]], [[a.x * S, zs[z] * S], [b.x * S, zs[z] * S], [b.x * S, zs[z + 1] * S], [a.x * S, zs[z + 1] * S]], z === 1 ? m * (ka + kb) / 2 : [ka * l[0], kb * l[0], kb * l[1], ka * l[1]]); }
      }
      let ya = a.y, yb = b.y; for (const [d, k0, k1] of [[1.1, .42, .5], [3.2, .5, .44], [8, .44, .3], [24, .3, .12]]) { const na = a.y - d, nb = b.y - d; quad(wall, [[a.x, na, Zf], [b.x, nb, Zf], [b.x, yb, Zf], [a.x, ya, Zf]], [[a.x * S, na * S], [b.x * S, nb * S], [b.x * S, yb * S], [a.x * S, ya * S]], [k1, k1, k0, k0]); ya = na; yb = nb; }
    } });
    const lane = { p: [], c: [], u: [] }, LA = [.8, .72, .55, .3, .28][track.land]; for (const gr of land.ground) if (!gr.ice) for (let i = 1; i < gr.pts.length; i++) { const a = gr.pts[i - 1], b = gr.pts[i]; if (Math.abs(b.y - a.y) > (b.x - a.x) * 2.2 || inPit((a.x + b.x) / 2) || amBau(track, (a.x + b.x) / 2)) continue; const w = x => .78 + .5 * noise2(x * .5, 21), n = Math.max(1, Math.round((b.x - a.x) / 1.2)); for (let q = 0; q < n; q++) { const P = f => [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f + .012], [xa, ya] = P(q / n), [xb, yb] = P((q + 1) / n); for (const [s0, s1, a0, a1] of [[1, .45, 0, LA], [.45, -.45, LA, LA], [-.45, -1, LA, 0]]) { const V = [[xa, ya, s0 * w(xa)], [xb, yb, s0 * w(xb)], [xb, yb, s1 * w(xb)], [xa, ya, s1 * w(xa)]], K = [a0, a0, a1, a1]; for (const k of [0, 1, 2, 0, 2, 3]) { lane.p.push(...V[k]); lane.u.push(V[k][0] / 3.1, V[k][2] / 3.1); lane.c.push(.95, .95, .95, K[k]); } } } }
    if (lane.p.length) { const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(lane.p, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(lane.c, 4)); ge.setAttribute('uv', new T.Float32BufferAttribute(lane.u, 2)); ge.computeVertexNormals(); const q = new T.Mesh(ge, new T.MeshLambertMaterial({ map: tx.wall, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); q.receiveShadow = true; g.add(q); }
    const put = (o, m) => { if (!o.p.length) return; const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); ge.computeVertexNormals(); const q = new T.Mesh(ge, m); q.receiveShadow = true; g.add(q); };
    const gm = t => new T.MeshLambertMaterial({ map: t, vertexColors: true, side: T.DoubleSide, color: th.tint }); put(top, gm(tx.top)); { const m = gm(tx.top), q = new T.Mesh(ueberhang(land, track.land, r, Zf, noise2), m); q.receiveShadow = true; g.add(q); const V = Batch(); vorderkante(land, track.land, r, V, M, Zf); V.build(g); } { const m = gm(tx.stein); m.color.set(LAND[track.land].vorn).multiplyScalar(1.25); put(wall, m); } put(ice, new T.MeshStandardMaterial({ map: tx.stein, color: th.night ? '#8fc4f4' : '#c4f0ff', roughness: .08, metalness: .25, vertexColors: true, side: T.DoubleSide, envMapIntensity: 1.3 }));

    const B = Batch(), D = 3.3; const plank = (x, y, w, h, a, z = -.4, n = 0) => B.add('brett_' + 'abc'[(Math.floor(x * 7) + n) % 3 >>> 0], M(x, y, z, w, h, D + ((n * 7) % 5) * .035, 0, a));
    for (const p of track.pits) if (p.kind === 'abyss') for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.PlaneGeometry(p.x2 - p.x1 + .6, 7), new T.MeshBasicMaterial({ map: mist(), color: th.fog, transparent: true, opacity: .6, depthWrite: false })); f.position.set((p.x1 + p.x2) / 2, Math.max(p.bottom, p.y - 6) + 1 + i, 1.6 - i * 1.7); g.add(f); }
      else { const w = new T.Mesh(new T.BoxGeometry(p.x2 - p.x1 + .5, 1.5, Zf - Zb - .1), waterMat(th, p.kind === 'ice')); w.position.set((p.x1 + p.x2) / 2, p.y - 1.05, (Zf + Zb) / 2 - .02); g.add(w); }
    for (const s of track.solids) { const a = s.a || 0;
      if (s.kind === 'log') B.add('stamm', M(s.x, s.y, -.4, s.r, s.r, D + .4, 0, s.x * 3));
      else if (s.kind === 'deck') { const n = Math.max(2, Math.round(s.w / .34)); for (let i = 0; i < n; i++) { const q = -s.w / 2 + (i + .5) * s.w / n; plank(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q, s.w / n * .96, s.h * .8, a, -.4, i); } for (const z of [-1.7, .9]) B.add('brett_m', M(s.x + Math.sin(a) * s.h * .8, s.y - Math.cos(a) * s.h * .8, z, .16, .2, s.w, Math.PI / 2, 0, -a)); }
      else if (s.kind === 'boards') { const l = Math.max(2, Math.round(s.h / .17)); for (let j = 0; j < l; j++) { const n = Math.round(s.w / .36), off = (j % 2) * .02; for (let i = 0; i < n; i++) plank(s.x - s.w / 2 + (i + .5) * s.w / n + off, s.y - s.h / 2 + (j + .5) * s.h / l, s.w / n * .95, s.h / l * .92, 0, -.4, i + j * 2); } }
      else if (s.kind === 'post') { const n = Math.max(3, Math.round(s.w / .34)), t = s.y + s.h / 2; for (let i = 0; i < n; i++) plank(s.x - s.w / 2 + (i + .5) * s.w / n, t - .09, s.w / n * .96, .18, 0, -.4, i); for (const dx of [-.34, .34]) for (const z of [-1.7, .95]) B.add('stuetze', M(s.x + dx * s.w, t - .18, z, .26, 13, .26)); for (const y of [1.2, 3]) B.add('brett_m', M(s.x, t - y, 1.02, .12, .1, s.w * .95, Math.PI / 2, 0, y > 2 ? .5 : -.5)); }
      else B.add(s.kind === 'hay' ? 'heublock' : s.kind === 'ore' ? 'kasten' : 'kiste', M(s.x, s.y, -.4, s.w * .99, s.h * .985, D)); }
    for (const d of track.deco) if (d.t === 'legs') for (let x = .4; x < d.w; x += 1.7) for (const z of [-1.7, .95]) B.add('stuetze', M(d.x + x, d.y + d.h, z, .2, d.h + .4, .2));
    for (const d of track.dyn) if (d.t === 'seesaw') B.add('wippbock', M(d.x, d.gy + d.h / 2 - .02, 0, 1, d.h * 1.02, 1)); else if (d.t === 'rope') for (const [x, y] of [[d.x1 - .1, d.y1], [d.x2 + .1, d.y2]]) for (const z of [-2.08, 1.28]) B.add('pfosten', M(x, y, z));
    const flags = track.checkpoints.map(c => { B.add('wegpfahl', M(c.x, c.y, -1.75)); const m = new T.MeshLambertMaterial({ color: '#f6bd16', vertexColors: true }), f = model('wegschild', { signal: m }); f.position.set(c.x, c.y, -1.75); f.userData.mat = m; g.add(f); return f; });
    const F = track.finish; B.add('zielbogen', M(F.x, F.y, 0)); B.add('station', M(F.x + 6.6, F.y, -5.9)); B.add('laterne', M(F.x + 1.4, F.y, -2.5)); const laternen = laternenBauen(B, track, g); AK.bauen(B, track, g); B.build(g, { cast: true });
    { const c = document.createElement('canvas'); c.width = 512; c.height = 90; const x = c.getContext('2d'); x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, 512, 90); x.strokeStyle = '#d3222a'; x.lineWidth = 8; x.strokeRect(6, 6, 500, 78); x.fillStyle = '#1c1a17'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 62px BC, sans-serif'; x.fillText(track.id % 6 === 5 ? track.name : REGIONS[track.region].name, 256, 49, 470); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const q = new T.Mesh(new T.PlaneGeometry(3, .53), new T.MeshLambertMaterial({ map: t })); q.position.set(F.x + 5.8, F.y + 3.03, -5.9 + 2.78); q.userData.map = t; g.add(q); }
    // Halme: Kante vorn, Rand hinten, wenige neben der Spur
    const H = Batch(); for (let x = -13; x < F.x + 20; x += .2 + r() * .2) { if (inPit(x) || inPit(x + .15) || inPit(x - .15)) continue; const y = land.groundAt(x); if (Math.abs(land.groundAt(x + .2) - y) > .16) continue; if (track.ground.some(q => q.ice && x > q.pts[0].x && x < q.pts[q.pts.length - 1].x)) continue; const k = r(), z = k < .42 ? 2.12 + r() * .2 : k < .9 ? -2.3 - r() * 1.1 : (r() < .5 ? 1.35 : -1.5) + r() * .5; if (z < 2 && amBau(track, x, .2)) continue; const s = (.55 + r() * .75) * (z > 1.8 ? .8 : 1); H.add(th.tuft[Math.floor(r() * th.tuft.length)], M(x, y, z, s, s * (z > 0 ? .7 : 1), s, r() * 6)); if (r() < .16) { const e = LAND[track.land].rand, q = .4 + r() * .35; H.add(e[Math.floor(r() * e.length)], M(x, y - .03, k < .5 ? 2.2 + r() * .15 : -2.7 - r() * .9, q, q, q, r() * 6)); } if (r() < .06) { const q = .1 + r() * .16; H.add(th.rocks[Math.floor(r() * th.rocks.length)], M(x, y + q * .3, z > 0 ? 2 : -2.6 - r() * .6, q, q, q, r() * 6), th.rockC); } } H.build(g);
    const cm = matFor('kristall'); const crystals = track.crystals.map(c => { const m = new T.Mesh(KIT.kristall[0][0], cm); m.position.set(c.x, c.y, 0); const gs = glow('#7feaff', 1.7, .55); m.add(gs); g.add(m); return m; });
    return { g, flags, crystals, laternen };
  }
  // Laternen am Weg. Jede hat ein Licht und einen warmen Fleck auf dem Boden; ob sie brennt, entscheidet laternenSchalten
  let fleckG; function laternenBauen(B, track, g) {
    if (!track.licht) return null; const F = track.finish, L = [], frei = x => !track.pits.some(p => x > p.x1 - 1.6 && x < p.x2 + 1.6) && !track.loops.some(l => Math.abs(x - l.x) < l.r + 1.6) && !track.dyn.some(d => (d.t === 'spreng' || d.t === 'seesaw') && Math.abs(x - d.x) < 4.5) && !track.checkpoints.some(c => Math.abs(x - c.x) < 1.4), zone = x => track.licht.findLast(q => x >= q.x);
    for (let x = -1; x < F.x - 5; x += 1) { if (!frei(x)) continue; const z = zone(x); if (!z) continue; const k = Math.sin(x * 12.9) * 1.6; if (frei(x + k) && k > -1 && x + k < F.x - 4 && zone(x + k) === z) x += Math.max(0, k); L.push({ x, z }); x += z.art === 'tot' ? 21 : 11; }
    fleckG ||= (() => { const q = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); q.userData.keep = true; return q; })();
    const bau = (o, gr) => { const y = track.groundAt(o.x), a = Math.atan(track.slopeAt(o.x)); o.h = glow('#ffc870', 3.6 * gr, 0); o.h.position.set(o.x + .4, y + 1.8, -2.45); o.k = glow('#fff1cc', 1.1 * gr, 0); o.k.position.set(o.x + .4, y + 1.78, -2.4); o.f = new T.Mesh(fleckG, new T.MeshBasicMaterial({ map: glowT, color: '#ffb45a', blending: T.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false, fog: false })); o.f.scale.set(8.5 * gr, 1, 4.6); o.f.position.set(o.x + .3, y + .05, -.7); o.f.rotation.z = a; o.f.renderOrder = 3; g.add(o.h, o.k, o.f); o.an = 0; o.y = y; return o; };
    for (const o of L) { B.add('laterne', M(o.x, track.groundAt(o.x), -2.75)); bau(o, 1); }
    const ziel = bau({ x: F.x + 1.4, ziel: true, z: { art: 'ziel' } }, track.id % 6 === 5 ? 2.2 : 1.5); L.push(ziel); const warm = new T.PointLight('#ffc070', 0, 34, 1.3); warm.position.set(F.x + 1.6, F.y + 3, 1.6); g.add(warm); L.warm = warm; return L;
  }
  function laternenSchalten(L, px, dt, fertig) {
    for (const z of W.track.licht) if (z.art === 'aus') { if (px > z.x + 3) z.t = (z.t ?? -.6) + dt; else z.t = undefined; }
    let nr = {}; for (let i = L.length - 1; i >= 0; i--) { const o = L[i], z = o.z; const k = nr[z.x] = (nr[z.x] ?? -1) + 1; const soll = z.art === 'an' ? 1 : z.art === 'neu' ? +(px > o.x - 1.2) : z.art === 'aus' ? +!(z.t > k * .5 || px > o.x + 14) : z.art === 'ziel' ? +fertig : 0; if (o.soll !== undefined && soll !== o.soll && Math.abs(o.x - px) < 34 && dt > 0) AK.ton?.(soll ? 'lampe' : 'klack', o.x); if (soll && !o.soll && o.soll !== undefined && o.ziel) AK.warm(o.x + .4, o.y + 1.8, -2.3); o.soll = soll; o.an += (soll - o.an) * (1 - Math.exp(-dt * (soll ? 5 : 16))); const fl = o.an * (.94 + .06 * Math.sin(W.t * 9 + o.x)); o.h.material.opacity = fl * .8; o.k.material.opacity = fl; o.f.material.opacity = fl * .5; o.h.visible = o.k.visible = o.f.visible = o.an > .01; if (o.ziel) L.warm.intensity = o.an * 75; }
  }
  let mistT, glowT; function mist() { if (!mistT) { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#fff0'); q.addColorStop(.6, '#ffff'); q.addColorStop(1, '#ffff'); x.fillStyle = q; x.fillRect(0, 0, 4, 64); mistT = new T.CanvasTexture(c); mistT.userData = { keep: 1 }; } return mistT; }
  function glow(col, size, op) { if (!glowT) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ffff'); q.addColorStop(.3, '#fff6'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); glowT = new T.CanvasTexture(c); } const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: col, blending: T.AdditiveBlending, transparent: true, opacity: op, depthWrite: false, fog: false })); s.scale.setScalar(size); return s; }

  function scatter(track, th, r, tx) {
    const g = new T.Group(), F = track.finish, x0 = -50, x1 = F.x + 60; const cl = x => Math.max(-14, Math.min(F.x + 18, x)); const sm = []; for (let i = 0; i <= Math.ceil((x1 - x0) / 2) + 2; i++) { let s = 0; for (let k = -6; k <= 6; k++) s += track.rideAt(cl(x0 + i * 2 + k * 3)); sm.push(s / 13); } const smooth = x => { const f = Math.max(0, Math.min(sm.length - 2, (x - x0) / 2)), i = Math.floor(f); return sm[i] + (sm[i + 1] - sm[i]) * (f - i); };
    // Gelände hinter der Strecke: schließt an, steigt an, fällt hinten zum Tal ab. Schluchten laufen darin aus.
    // Hinter der Startwand (links von x = -8,6) bleibt die Wiese auf Weghöhe. Folgte sie der Wand nach oben, klaffte darunter eine Lücke
    const H = (x, z) => { const d = -z - 3.4, k = Math.min(1, d / 6), kk = k * k * (3 - 2 * k); let y = track.rideAt(Math.max(-8, cl(x))) * (1 - kk) + smooth(x) * kk; y += kk * ((noise2(x * .06, z * .08 + 9) - .62) * 3.6 + (noise2(x * .19, z * .2) - .5) * .9) - Math.max(0, d - 8) * .035; for (const p of track.pits) { const m = Math.max(0, Math.min(1, Math.min(x - p.x1 + .4 + d * .12, p.x2 + .4 + d * .12 - x) / 1.2)); if (m > 0) y -= m * Math.max(0, 1 - d / 15) * (Math.min(9, Math.max(3, y - p.y + 1.6))); } if (d > 36) y -= (d - 36) ** 1.5 * .35; return y; };
    const zs = [-3.4, -4, -4.8, -5.8, -7, -8.6, -10.5, -13, -16, -20, -24, -29, -34, -40, -46], nx = Math.ceil((x1 - x0) / 1.25), P = [], C = [], U = [], I = [], c1 = new T.Color(), c2 = new T.Color(th.far2), wh = new T.Color('#fff'); for (let i = 0; i <= nx; i++) for (let j = 0; j < zs.length; j++) { const x = x0 + i * 1.25, z = zs[j]; P.push(x, H(x, z) - (j ? 0 : .02), z); U.push(x / 4.4, (z - P[P.length - 2]) / 4.4); const v = .74 + .42 * noise2(x * .14, z * .17); c1.copy(wh).lerp(c2, Math.min(.35, j * .03)).multiplyScalar(v); { const l = Math.max(0, Math.min(1, (noise2(x * .055 + 3, z * .11 + 5) - .42) * 3.4)), q = noise2(x * .09 + 20, z * .16 + 11); c1.multiplyScalar(.82 + .42 * l); c1.r *= 1 + .14 * l - .06 * q; c1.b *= 1 - .10 * l + .08 * q; } const pit = track.pits.some(p => x > p.x1 - .3 && x < p.x2 + .3) && j < 6; if (pit) c1.multiplyScalar(.6); C.push(c1.r, c1.g, c1.b); if (i && j) { const a = (i - 1) * zs.length + j - 1, b = i * zs.length + j - 1; I.push(a, b, b + 1, a, b + 1, a + 1); } }
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(C, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); ge.setIndex(I); ge.computeVertexNormals(); const gm = new T.Mesh(ge, new T.MeshLambertMaterial({ map: tx.top, vertexColors: true, color: th.tint, side: T.DoubleSide })); gm.receiveShadow = true; g.add(gm);
    // Fels unter der Geländekante, damit in Schluchten neben den Wänden nichts durchscheint
    { const p = [], u = [], c = [], ix = [], n = zs.length; for (let i = 1; i <= nx; i++) { const xa = x0 + (i - 1) * 1.25, xb = x0 + i * 1.25; if (!track.pits.some(q => xb > q.x1 - 2 && xa < q.x2 + 2)) continue; const ya = P[(i - 1) * n * 3 + 1] + .03, yb = P[i * n * 3 + 1] + .03, k = p.length / 3; for (const [x, y, h] of [[xa, ya, .62], [xb, yb, .62], [xb, yb - 16, .2], [xa, ya - 16, .2]]) { p.push(x, y, zs[0]); u.push(x / 4.4, y / 4.4); c.push(h, h, h); } ix.push(k, k + 3, k + 2, k, k + 2, k + 1); }
      if (ix.length) { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); q.setIndex(ix); q.computeVertexNormals(); g.add(new T.Mesh(q, new T.MeshLambertMaterial({ map: tx.stein, vertexColors: true, color: LAND[track.land].vorn, side: T.DoubleSide }))); } }
    const B = Batch(), K = Batch(), sh = [], free = []; const pitNear = (x, m) => track.pits.some(p => x > p.x1 - m && x < p.x2 + m) || amBau(track, x, m);
    // Schmuckstücke mit etwas Abstand, danach die Bäume darum herum
    let pi = Math.floor(r() * 3); for (let x = 7 + r() * 8; x < F.x - 4; x += 13 + r() * 12) { if (pitNear(x, 3)) continue; const n = th.props[pi++ % th.props.length], big = n === 'huette' || n === 'foerderturm', near = n === 'pilze' || n === 'laterne' || n === 'zaun'; const z = big ? -13 - r() * 3 : near ? -4.3 - r() * .7 : n === 'lore' ? -5.6 : -5.8 - r() * 2.2, y = H(x, z); const s = n === 'pilze' ? 1.9 : n === 'kuh' ? 1.05 : 1; B.add(n, M(x, y + (big ? -.15 : 0), z, s, s, s, n === 'kuh' ? r() * 1.2 - .6 + (r() < .5 ? Math.PI : 0) : n === 'zaun' || n === 'lore' ? 0 : big ? .25 - r() * .5 : r() * 1 - .5)); free.push([x, z, big ? 5 : 2.4]); sh.push(M(x, y + .04, z, big ? 3.6 : 1.3)); if (n === 'zaun') for (const q of [2.85, -2.85]) B.add('zaun', M(x + q, H(x + q, z), z, 1, 1, 1, 0, Math.atan2(H(x + q + 1, z) - H(x + q - 1, z), 2))); if ((n === 'laterne' || n === 'huette') && th.night && !th.rauch) { const k = glow('#ffc870', n === 'huette' ? 7 : 3.4, .7); k.position.set(x + (n === 'laterne' ? .4 : 0), y + 1.8, z + (n === 'huette' ? 3 : .3)); g.add(k); } }
    free.push([F.x + 6.6, -5.9, 7]); const kul = kulissen(track, track.land, r, H, K, M, free, sh, pitNear, x0, x1); for (const [x, y, z, k, col] of kul.lichter) { const q = glow(th.rauch ? '#6fe6d6' : col, k * (th.night ? 1.3 : .8), th.night ? .75 : .3); q.position.set(x, y, z); g.add(q); } const raeder = kul.raeder.map(([x, y, z, s]) => { const q = model('grossrad'); q.position.set(x, y, z); q.scale.setScalar(s); g.add(q); return q; }); const ok = (x, z, m) => !free.some(([a, b, q]) => Math.abs(x - a) < q + m * .6 && z > b - q * 1.2) && !(pitNear(x, 1) && z > -15);
    for (let x = x0; x < x1; x += 1.15 / th.dens) for (const [za, zb, pr] of [[-9, -14, .16], [-14, -22, .5], [-22, -31, .8], [-31, -41, 1]]) { const cl2 = noise2(x * .045 + 7, za * .03); if (cl2 < .42 || r() > pr * (cl2 * 1.25)) continue; const z = za + (zb - za) * r(), X = x + r() * 1.1; if (!ok(X, z, 2)) continue; const s = (.62 + r() * .5) * (z < -21 ? 1.05 : 1), y = H(X, z); const tn = th.trees[Math.floor(r() * th.trees.length)]; B.add(z < -17 && KIT[tn + '_f'] ? tn + '_f' : tn, M(X, y - .1, z, s, s * (.9 + r() * .25), s, r() * 6)); if (z > -22) sh.push(M(X + .5, y + .05, z - .2, s * 1.35)); }
    buesche(track, track.land, r, H, K, M, ok, sh, x0, x1, noise2);
    for (let x = x0; x < x1; x += .75) { const z = -3.7 - r() * r() * 9; if (pitNear(x, .8) || !ok(x, z, 0)) continue; const y = H(x, z), s = .8 + r() * .9; B.add(th.tuft[Math.floor(r() * th.tuft.length)], M(x, y, z, s, s, s, r() * 6)); if (r() < .13) { const q = .2 + r() * r() * 1.1; B.add(th.rocks[Math.floor(r() * th.rocks.length)], M(x, y + q * .25, z - .6, q, q, q, r() * 6), th.rockC); sh.push(M(x, y + .04, z - .6, q * 1.5)); } } B.build(g); K.build(g, { cast: true });
    const si = new T.InstancedMesh(new T.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: blobT(), color: th.night ? '#050a20' : '#10180c', transparent: true, opacity: .42, depthWrite: false }), sh.length); sh.forEach((m, i) => si.setMatrixAt(i, m)); si.computeBoundingSphere(); si.renderOrder = 1; g.add(si);
    // Die stehende Seilbahn im Mittelgrund
    const S = Batch(), top = x => smooth(x) + 13.5, cab = []; for (let x = -28; x < x1; x += 44) { { const y = top(x) - .4, fuss = Math.min(H(x - 1, -21), H(x + 1, -21), H(x - 1, -23), H(x + 1, -23)); S.add('mast', M(x, y, -22, 1, (y - fuss + .3) / 10, 1)); } for (let k = 0; k < 10; k++) { const p = f => { const y = top(x) + (top(x + 44) - top(x)) * f - Math.sin(f * Math.PI) * 2; return [x + 44 * f, y]; }; const [ax, ay] = p(k / 10), [bx, by] = p((k + 1) / 10); cab.push(M((ax + bx) / 2, (ay + by) / 2, -20.1, Math.hypot(bx - ax, by - ay), .06, .06, 0, Math.atan2(by - ay, bx - ax))); if (k === 4) S.add('gondel', M(bx, by - 2.4, -20.1)); } } S.build(g); const cm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#2b3238' }), cab.length); cab.forEach((m, i) => cm.setMatrixAt(i, m)); cm.computeBoundingSphere(); g.add(cm);
    // Bergpanorama
    const pan = new T.Mesh(new T.PlaneGeometry(420, 115), new T.MeshBasicMaterial({ color: th.panC || '#ffffff', map: tx.pan, transparent: true, fog: false, toneMapped: false, depthWrite: false })); pan.renderOrder = -5; g.add(pan); pan.frustumCulled = false;
    // Ziehende Wolken hinter den Gipfeln; unter dem Bild eine Fläche in der Farbe des Talbodens (sichtbar in Schluchten)
    const flach = o => new T.MeshBasicMaterial({ transparent: true, fog: false, toneMapped: false, depthWrite: false, ...o }), himmel = new T.Mesh(new T.PlaneGeometry(720, 60), flach({ map: tx.wolken, color: th.panC || '#ffffff' })), tal = new T.Mesh(new T.PlaneGeometry(720, 90), flach({ color: new T.Color(TAL[track.land]).multiply(new T.Color(th.panC || '#ffffff')) }));
    tx.wolken.wrapS = T.RepeatWrapping; tx.wolken.repeat.x = 3; himmel.position.set(0, 31 - th.panY, -8); himmel.renderOrder = -7; tal.position.set(0, -102, .1); tal.renderOrder = -6; himmel.frustumCulled = tal.frustumCulled = false; pan.add(himmel, tal);
    return { g, pan, raeder, himmel };
  }
  let bT; function blobT() { if (!bT) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(.55, '#fffa'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); bT = new T.CanvasTexture(c); } return bT; }

  // Partikel: ein Topf für alles
  const PN = 340; function makeParticles() { const m = new T.InstancedMesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: blobT(), transparent: true, opacity: .8, depthWrite: false }), PN); m.frustumCulled = false; const zero = M(0, -999, 0, 0); for (let i = 0; i < PN; i++) { m.setMatrixAt(i, zero); m.setColorAt(i, new T.Color('#fff')); } return { m, a: [], i: 0, zero }; }
  const tC = new T.Color(); function emit(x, y, z, vx, vy, vz, life, size, color, grav = 6, grow = 0) { const P = W?.parts; if (!P) return; const i = P.i = (P.i + 1) % PN; P.a[i] = { x, y, z, vx, vy, vz, life, max: life, size, grav, grow, rot: Math.random() * 6 }; P.m.setColorAt(i, tC.set(color)); P.m.instanceColor.needsUpdate = true; }

  const drop = o => { o.userData.map?.dispose(); if (o.geometry && !o.geometry.userData.keep && !o.isSprite) o.geometry.dispose(); if (o.material && !Array.isArray(o.material) && !o.material.userData.keep) o.material.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.shadow?.map) o.shadow.map.dispose(); };
  const TAL = ['#86ab4a', '#b08c3b', '#e1743e', '#cedded', '#91b1e0'];
  const ST = {}, bar = v => { const b = document.getElementById('load-b'); if (b) b.style.width = Math.max(5, v * 100) + '%'; };
  const ready = (async () => { await loadKit(bar); let n = 0; const names = [['stein', 'jpg'], ['laub', 'jpg'], ['holz', 'jpg']].concat([0, 1, 2, 3, 4].flatMap(i => [[`oben-${i}`, 'jpg'], [`wand-${i}`, 'jpg'], [`berge-${i}`, 'webp'], [`wolken-${i}`, 'webp']])); await Promise.all(names.map(async ([k, e]) => { const t = ST[k] = await tex(k + '.' + e); if (e === 'jpg') { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; } bar(.8 + .2 * ++n / names.length); })); })();
  const api = {
    ready,
    gl, cam, camS, resize, setLook(l) { look = { ...l }; if (W && !W.menu) this.attach(); },
    setQuality(q) { ratio = Math.min(window.devicePixelRatio || 1, q === 'hoch' ? 2 : q === 'mittel' ? 1.5 : 1); gl.setPixelRatio(ratio); if (W?.sun) W.sun.castShadow = q !== 'niedrig'; api.quality = q; resize(); },
    load(track, sim) {
      this.unload(); const th = THEMES[track.region], R = track.land, r = rng(track.id * 97 + 5), tx = { top: ST[`oben-${R}`], wall: ST[`wand-${R}`], pan: ST[`berge-${R}`], wolken: ST[`wolken-${R}`], stein: ST.stein }; for (let i = 0; i < 5; i++) if (i !== R) for (const n of ['oben', 'wand', 'berge', 'wolken']) ST[n + '-' + i].dispose(); // nur die Bilder der aktuellen Region im Grafikspeicher halten
      malRegion(R, ST.stein, ST.laub, ST.holz); scene = new T.Scene(); scene.fog = new T.Fog(th.fog, th.near, th.far); scene.environment = makeEnv(th); scene.environmentIntensity = th.night ? .8 : .62; const sky = skyDome(th); sky.renderOrder = -10; scene.add(sky); waters.length = 0;
      const sun = new T.DirectionalLight(th.sun, th.sunI); sun.castShadow = api.quality !== 'niedrig'; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 90 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .025; scene.add(sun, sun.target, new T.HemisphereLight(...th.hemi));
      const land = gelaende(track), built = buildTrack(track, land, th, r, tx), sc = scatter(land, th, r, tx); sc.raeder.push(...bautenBauen(track, built.g, matFor, track.id * 7 + 3)); scene.add(built.g, sc.g); const parts = makeParticles(); scene.add(parts.m); W = { track, th, sky, sun, pan: sc.pan, raeder: sc.raeder, himmel: sc.himmel, ...built, parts, dyn: new T.Group(), t: 0, amb: 0 }; scene.add(W.dyn); if (th.rauch) { nebelBauen(); const s = W.schein = new T.SpotLight('#ffe6b4', 90, 30, .5, .75, 1.25); s.castShadow = false; scene.add(s, s.target); W.lampe = glow('#ffe9bd', 1.5, .85); W.kegel = AK.kegel(); scene.add(W.lampe, W.kegel); } AK.laden(W, scene); this.attach(); if (sim) { this.bindSim(sim); const p = sim.chassis.getPosition(); camS.x = p.x + 3; camS.y = p.y + 1.6; camS.d = 12; }
    },
    attach() { if (bike) { scene.remove(bike.group); bike.dispose(); } bike = makeRider(look || {}); scene.add(bike.group); },
    // Geist: durchsichtiger Fahrer mit Namensschild. g = { rad, name } oder null
    setGhost(g) { if (ghost) { scene?.remove(ghost.group, ghost.schild); ghost.dispose(); ghost.schild.material.map.dispose(); ghost.schild.material.dispose(); ghost = null; } if (g) { ghost = makeRider({ paint: 'weiss', bike: g.rad }, true); ghost.schild = namenSchild(g.name, '#ffffff'); scene.add(ghost.group, ghost.schild); } },
    // Gegner: eigene Fahrer mit Namensschild
    setGegner(liste) { for (const q of mitfahrer) { scene?.remove(q.rad.group, q.schild, q.rot); q.rad.dispose(); q.schild.material.map.dispose(); q.schild.material.dispose(); } mitfahrer = (liste || []).map(e => { const rad = makeRider(e.look, false, true), schild = namenSchild(e.name, PAINTS[e.look.paint] || '#e0321f'), rot = e.look.gast ? glow('#ff2616', 2.3, .95) : null; scene.add(rad.group, schild); if (rot) scene.add(rot); return { e, rad, schild, rot, merk: [], z: 0 }; }); },
    bindSim(sim) { // bewegliche Teile zur neuen Simulation bauen
      const g = W.dyn; while (g.children.length) { const c = g.children[0]; g.remove(c); c.traverse(drop); } W.links = []; W.merk = []; AK.neu();
      const D = 3.2; for (const o of sim.objects) { let m = AK.baue(o, g); if (m) { g.add(m); AK.seilTeil(o, m); W.links.push([m, o.body, o]); continue; } m = new T.Group(); const put = (n, x, y, z, sx, sy, sz, over) => { const q = model(n, over); q.position.set(x, y, z); q.scale.set(sx, sy, sz); m.add(q); return q; };
        if (o.t === 'barrel') put('fass', 0, 0, 0, o.r, o.r, 1.05); else if (o.t === 'crate') put('kiste', 0, 0, 0, o.w, o.h, .95);
        else if (o.t === 'seesaw') { const n = Math.round(o.w / .36); for (let i = 0; i < n; i++) put(i === 0 || i === n - 1 ? 'brett_m' : 'brett_' + 'abc'[i % 3], -o.w / 2 + (i + .5) * o.w / n, .01, -.4, o.w / n * .96, .14, D, i === 0 || i === n - 1 ? { holz: matFor('gelb') } : {}); for (const z of [-1.6, .8]) put('brett_m', 0, -.1, z, .14, .1, o.w * .98).rotation.y = Math.PI / 2; }
        else if (o.t === 'lift') { put('lift', 0, 0, -.3, 1, 1, 1.25); const pit = W.track.pits.find(q => o.x > q.x1 && o.x < q.x2); if (pit) { const w = pit.x2 - pit.x1 + 9, cx = (pit.x1 + pit.x2) / 2, c = new T.Mesh(new T.BoxGeometry(w, .06, .06), new T.MeshBasicMaterial({ color: '#2b3238' })); c.position.set(cx, o.y + 5.2, -1.33); g.add(c); for (const s of [-1, 1]) { const k = model('stuetze'); k.position.set(cx + s * w / 2, o.y + 5.5, -1.33); k.scale.set(.34, 7, .34); g.add(k); } } }
        else if (o.t === 'crumble') { for (let i = 0; i < 4; i++) put('brett_m', -o.w / 2 + (i + .5) * o.w / 4, 0, -.4, o.w / 4 * .93, o.h * .8, D); for (const z of [-1, 1]) put('brett_m', 0, .012, z * (D / 2 - .05) - .4, o.w * .97, o.h * .86, .14, { holz: matFor('lackrot') }); }
        else { for (const i of [-1, 0, 1]) put('brett_' + 'abc'[i + 1], i * o.w / 3, 0, -.4, o.w / 3 * .93, o.h, D); for (const z of [-2.04, 1.24]) { put('brett_m', 0, .92, z, .045, .045, o.w * 1.05).rotation.y = Math.PI / 2; put('brett_m', o.w / 2, .45, z, .03, .95, .03); } }
        g.add(m); W.links.push([m, o.body, o]); }
      const p0 = sim.chassis.getPosition(); if (Math.abs(camS.x - p0.x) > 16) { camS.x = p0.x - 2; camS.y = p0.y + 1.2; }
      this.sim = sim; W.track.crystals.forEach((_, i) => { W.crystals[i].visible = !sim.crystals.has(i); }); W.flags.forEach((f, i) => f.userData.mat.color.set(i <= sim.cp ? '#4fc36a' : '#f6bd16'));
    },
    event(e) { const c = this.sim?.chassis.getPosition(); if (!W) return; AK.ereignis(c && e.t === 'hit' ? { ...e, c } : e);
      if (e.t === 'cp') { W.flags[e.i].userData.mat.color.set('#4fc36a'); const f = W.flags[e.i].position; for (let i = 0; i < 14; i++) emit(f.x, f.y + 2, f.z, (Math.random() - 0.5) * 5, 2 + Math.random() * 3, Math.random() * 2, 0.9, 0.06, i % 2 ? '#4fc36a' : '#f6bd16', 9); }
      if (e.t === 'crystal') { W.crystals[e.i].visible = false; for (let i = 0; i < 16; i++) emit(e.x, e.y, 0, (Math.random() - 0.5) * 6, (Math.random() - 0.3) * 6, (Math.random() - 0.5) * 4, 0.7, 0.07, '#7feaf5', 5); }
      if (e.t === 'crash') { camS.shake = 0.5; for (let i = 0; i < 22; i++) emit(e.x, e.y, 0, (Math.random() - 0.5) * 8, Math.random() * 6, (Math.random() - 0.5) * 4, 0.8, 0.08, i % 3 ? W.th.staub : '#ffd27a', 10); }
      if (e.t === 'splash') for (let i = 0; i < 46; i++) emit(e.x + (Math.random() - .5) * 1.6, e.y, (Math.random() - .5) * 1.6, (Math.random() - .5) * 5, 3 + Math.random() * 6, (Math.random() - .5) * 3, 1, .05 + Math.random() * .1, i % 3 ? W.th.water[1] : '#ffffff', 11);
      if (e.t === 'hit' && c) { camS.shake = Math.max(camS.shake, Math.min(0.28, e.v / 1400)); for (let i = 0; i < 6; i++) emit(c.x + (Math.random() - 0.5) * 1.4, c.y - 0.6, (Math.random() - 0.5), (Math.random() - 0.5) * 3, Math.random() * 1.5, (Math.random() - 0.5) * 2, 0.6, 0.09, W.th.staub, 1, 0.5); }
      if (e.t === 'crumble') for (let i = 0; i < 5; i++) emit(e.x, e.y, Math.random() - 0.5, (Math.random() - 0.5) * 2, -Math.random(), 0, 0.8, 0.06, '#b98a58', 9);
      if (e.t === 'finish') for (let i = 0; i < 110; i++) emit(W.track.finish.x + (Math.random() - 0.5) * 7, W.track.finish.y + 4 + Math.random() * 2, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 6, Math.random() * 5, (Math.random() - 0.5) * 3, 2.4, 0.07, ['#f4b400', '#d3222a', '#1f6fd0', '#4fc36a', '#ffffff'][i % 5], 4); },
    aktion: AK,
    frame(dt, pose, ghostPose, focus, posen, tempo = 0) {
      if (!W) return; W.t += dt; W.sky.material.uniforms.t.value = W.t; for (const q of W.raeder) q.rotation.z -= dt * .4; for (const w of waters) w.uniforms.t.value = W.t; const s = this.sim;
      if (pose) { bike.group.visible = true; bike.update(pose.c, pose.r, pose.f, pose.rd, s?.ragdoll); bike.group.position.z = tiefe(W.track, pose.c.x, pose.c.y, W.merk); }
      mitfahrer.forEach((q, i) => { const p = posen?.[i], da = p && Math.abs(p.c.x - camS.x) < 24; q.rad.group.visible = !!da; q.schild.visible = !!da; if (q.rot) q.rot.visible = !!p; if (!p) return; const z = q.e.spur + tiefe(W.track, p.c.x, p.c.y, q.merk); if (q.rot) { const a = p.c.a, x = p.c.x - .86 * Math.cos(a) - .3 * Math.sin(a), y = p.c.y - .86 * Math.sin(a) + .3 * Math.cos(a); q.rot.position.set(x, y, z + .1); q.rot.scale.setScalar(2.2 + .3 * Math.sin(W.t * 7)); q.z += dt * Math.min(9, 2 + Math.abs(q.e.sim.speed || 0)) * 2.4; while (q.z > 1) { q.z--; AK.funke(p.r.x + (Math.random() - .5) * .3, p.r.y - .28, z + (Math.random() - .5) * .4, .5); } } if (!da) return; q.rad.update(p.c, p.r, p.f, p.rd, q.e.sim.ragdoll); q.rad.group.position.z = z; q.schild.position.set(p.c.x - .1, p.c.y + 1.75, z); if (!q.rot && q.e.sim.throttle > .4 && Math.random() < dt * 11) emit(p.r.x - .1, p.r.y - .3, z, -1.4 - Math.random(), .8 + Math.random() * 1.4, Math.random() - .5, .6, .06, W.th.staub, 1.5, .6); });
      if (ghost) { const gd = ghostPose && pose ? Math.hypot(ghostPose.x - pose.c.x, ghostPose.y - pose.c.y) : 0; ghost.group.visible = ghost.schild.visible = !!ghostPose && gd > .35; if (ghost.group.visible) { ghost.fade(Math.min(1, (gd - .35) / 1.4)); const { x, y, a, lean, spin } = ghostPose, c = { x, y, a }, q = p => ({ x: x + p.x * Math.cos(a) - p.y * Math.sin(a), y: y + p.x * Math.sin(a) + p.y * Math.cos(a), a: spin }); const ra = a - lean * 0.6, pg = q(GEO.peg); ghost.update(c, q({ x: GEO.rear.x, y: GEO.rear.y + 0.08 }), q({ x: GEO.front.x, y: GEO.front.y + 0.08 }), { x: pg.x - Math.sin(ra) * GEO.riderY, y: pg.y + Math.cos(ra) * GEO.riderY, a: ra }); const gz = -.7 + tiefe(W.track, x, y, W.merkG ||= []); ghost.group.position.z = gz; ghost.schild.position.set(x - .1, y + 1.75, gz); ghost.schild.material.opacity = Math.min(1, (gd - .35) / 1.4); } }
      if (W.links) W.links.forEach((q, i) => { let [m, b, o] = q; if (!b) { AK.zeigen(m, o); return; } AK.zeigen(m, o); // Brücken und Wippen folgen dem Gegner, solange der Spieler weit genug weg ist
        let p = b.getPosition(); if (mitfahrer.length && pose && GETEILT[o.t] && Math.abs(pose.c.x - p.x) > 9) for (const g of mitfahrer) { const h = g.e.sim.objects[i]?.body; if (h && Math.abs(g.e.x - p.x) < 7) { b = h; p = b.getPosition(); break; } }
        if (q[3] && q[3] !== b) q[4] = .3; q[3] = b; if (q[4] > 0) { q[4] -= dt; const k = Math.min(1, dt * 14); m.position.x += (p.x - m.position.x) * k; m.position.y += (p.y - m.position.y) * k; m.rotation.z += (b.getAngle() - m.rotation.z) * k; } else { m.position.set(p.x, p.y, 0); m.rotation.z = b.getAngle(); } });
      if (s && !s.splash) { const p = s.chassis.getPosition(), pit = W.track.pits.find(q => q.kind === 'water' && p.x > q.x1 && p.x < q.x2 && p.y < q.y - .1); if (pit) { s.splash = 1; this.event({ t: 'splash', x: p.x, y: pit.y - .2 }); } }
      W.crystals.forEach((c, i) => { if (c.visible) { c.rotation.y = W.t * 1.8 + i; c.position.y = W.track.crystals[i].y + Math.sin(W.t * 2.4 + i) * 0.09; } });
      if (s && !s.crashed && pose) { const sp = Math.abs(s.speed || 0); if (s.rearOn && s.throttle > 0.3 && Math.random() < dt * (12 + s.slip * 14)) emit(pose.r.x - 0.1, pose.r.y - 0.3, (Math.random() - 0.5) * 0.2, -1.2 - Math.random() * 1.5, 0.7 + Math.random() * 1.6, (Math.random() - 0.5), 0.6, 0.05 + Math.random() * 0.05, W.th.staub, 1.5, 0.6); if (s.throttle > 0.1 && Math.random() < dt * 9) { const a = pose.c.a; emit(pose.c.x - 0.66 * Math.cos(a) - 0.24 * Math.sin(a), pose.c.y - 0.66 * Math.sin(a) + 0.24 * Math.cos(a), 0.12, -0.8, 0.5, 0.2, 0.5, 0.035, '#dcdcdc', -0.6, 0.9); } }
      if (W.laternen) laternenSchalten(W.laternen, pose ? pose.c.x : -99, dt, !!s?.finished);
      if (W.schein && pose) { const a = pose.c.a, ca = Math.cos(a), sa = Math.sin(a), x = pose.c.x + .74 * ca - .36 * sa, y = pose.c.y + .74 * sa + .36 * ca, z = bike.group.position.z; W.schein.position.set(x - .2, y + .3, z + .5); W.schein.target.position.set(x + 9 * Math.cos(a - .1), y + 9 * Math.sin(a - .1), z - .6); W.lampe.position.set(x + .05, y, z + .12); W.kegel.position.set(x, y, z - .05); W.kegel.rotation.z = a - .07; W.lampe.visible = W.kegel.visible = !s?.crashed; }
      if (dt > 0 && !W.menu) leuteZeigen(!!s?.finished);
      if (W.nebel) nebelZiehen(dt, pose ? pose.c.x : -99);
      if (dt > 0) AK.weg2(dt, cx0());
      // Wetter
      const cx = camS.x; if (W.th.part) { W.amb += dt * (W.th.part === 'snow' ? 26 : 9); while (W.amb > 1) { W.amb--; const x = cx + (Math.random() - 0.5) * 24, y = camS.y + 7; if (W.th.part === 'snow') emit(x, y - Math.random() * 5, (Math.random() - 0.7) * 9, -0.7, -1.5, 0, 5, 0.035, '#ffffff', 0); else if (W.th.part === 'leaf') emit(x, y - Math.random() * 4, (Math.random() - 0.7) * 8, -1.2 + Math.random(), -0.9, 0.2, 6, 0.07, W.th.leaf[Math.floor(Math.random() * 4)], 0); else if (W.th.part === 'asche') { const g = Math.random() < .14; emit(x, y - Math.random() * 6, (Math.random() - .7) * 8, -.5 - Math.random() * .5, g ? .3 : -.55, .1, 5, g ? .028 : .035, g ? '#ff9a4a' : '#9aa6b0', 0); if (Math.random() < .16) AK.schwade(cx + (Math.random() - .35) * 40, W.track.groundAt(cx) + Math.random() * 7, -7 - Math.random() * 15); } else emit(x, camS.y + (Math.random() - 0.5) * 8, (Math.random() - 0.6) * 8, W.th.part === 'dust' ? 1 + Math.random() : .25, .1, 0, 5, .02, W.th.part === 'dust' ? '#ffe2b8' : '#fffbe0', 0); } }
      const P = W.parts, m4 = new T.Matrix4(); for (let i = 0; i < PN; i++) { const a = P.a[i]; if (!a) continue; a.life -= dt; if (a.life <= 0) { P.a[i] = null; P.m.setMatrixAt(i, P.zero); continue; } a.vy -= a.grav * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; const k = a.life / a.max, sz = a.size * (a.grow ? 1 + (1 - k) * a.grow * 4 : 1) * Math.min(1, k * 2.5); m4.makeScale(sz, sz, sz * (W.th.part === 'leaf' && a.max > 5 ? 0.3 : 1)); m4.setPosition(a.x, a.y, a.z); P.m.setMatrixAt(i, m4); } P.m.instanceMatrix.needsUpdate = true; AK.bild(dt, cam, W.t); if (s?.boost > 0 && pose && dt > 0) AK.duese(pose.c.x - .8 * Math.cos(pose.c.a), pose.c.y - .8 * Math.sin(pose.c.a), pose.c.a);
      // Kamera
      // Bei langen Flügen geht sie sanft zurück, bis die Landung im Bild ist, und kommt nach dem Aufsetzen ruhig wieder heran
      const f = focus || pose?.c; if (f) { const v = s?.chassis.getLinearVelocity(), cr = s?.crashed;
        let weit = 0, tief = 0; if (v && !cr && !focus && !s.loop && !s.rearOn && !s.frontOn && s.airTime > .1 && W.track.rideAt) { const p = s.chassis.getPosition(), l = landung(p, v, -s.world.getGravity().y); weit = Math.max(0, Math.min(5.2, (s.airTime + l.t - .75) * 4.5)); tief = weit > 0 ? Math.max(0, Math.min(2.6, (p.y - l.y - 1.5) * .3)) : 0; }
        { const z = v && !cr && !focus ? 1.7 * weitsicht(W.track)(f.x) * Math.max(0, Math.min(1, (Math.abs(v.x) - 2) / 4)) : 0; camS.ruhe += (z - camS.ruhe) * (1 - Math.exp(-dt * .9)); }
        camS.flug += (weit - camS.flug) * (1 - Math.exp(-dt * (weit > camS.flug ? 2.6 : 1.3))); camS.tief += (tief - camS.tief) * (1 - Math.exp(-dt * 2.4)); const sp = v && !cr ? Math.min(14, Math.hypot(v.x, v.y)) : 0; const k = 1 - Math.exp(-dt * 4.2); camS.x += (f.x + (focus ? 0 : 1.6 + (cr || !v ? 0 : v.x * 0.26) + camS.flug * .3 + camS.ruhe * .9) - camS.x) * k; const fy = s && W.track.rideAt ? Math.max(f.y, W.track.rideAt(f.x) - (cr ? 1.6 : 3.2)) : f.y; camS.y += (fy + 1.05 - camS.tief + (v && !cr ? v.y * 0.06 : 0) - camS.y) * (1 - Math.exp(-dt * 5)); camS.d += ((focus?.d || (cr ? 9.5 : 12.2 + sp * 0.36 + Math.max(camS.flug, camS.ruhe))) - camS.d) * (1 - Math.exp(-dt * (camS.flug > 1 ? 3.4 : 1.7))); }
      // Am Looping zeigt die Kamera die ganze Bahn
      if (f && !focus && W.track.loops) for (const l of W.track.loops) { const k = Math.max(0, Math.min(1, 1 - (Math.abs(f.x - l.x) - l.r - 1) / 5)); if (k > 0) { const e = k * (1 - Math.exp(-dt * 5)); camS.x += (f.x * .4 + l.x * .6 - camS.x) * e * .8; camS.y += (l.y + l.r * .72 - camS.y) * e; camS.d += (Math.max(camS.d, (l.r * 2 + 3.4) / .62) - camS.d) * e; } }
      { const z = cam.userData.f + Math.max(0, tempo) * 7; if (Math.abs(z - cam.fov) > .02) { cam.fov += (z - cam.fov) * (1 - Math.exp(-dt * 5)); cam.updateProjectionMatrix(); } }
      camS.shake *= Math.exp(-dt * 6); const sh = camS.shake * 0.4, nx = Math.sin(W.t * 61) * sh, ny = Math.cos(W.t * 73) * sh;
      const lift = cam.aspect < 1 ? .4 : .95; cam.position.set(camS.x - 1.7 + nx, camS.y + 1.75 + ny, camS.d); cam.lookAt(camS.x + nx, camS.y + lift + ny, 0); W.sky.position.copy(cam.position); W.pan.position.set(cam.position.x * .8 + W.track.finish.x * .1 - (W.panX || 0), cam.position.y + W.th.panY, -165);
      W.himmel.material.map.offset.x = W.t * .0011 % 1;
      const sp = W.th.sunPos; W.sun.position.set(camS.x + sp[0], camS.y + sp[1], sp[2]); W.sun.target.position.set(camS.x, camS.y, 0); gl.render(scene, cam);
    },
    unload() { if (!scene) return; this.setGegner([]); this.setGhost(null); AK.weg(); scene.traverse(drop); bike = ghost = null; W = null; scene = null; this.sim = null; },
    get world() { return W; },
  };
  // Zweiter Teil: Bodennebel in mehreren Schichten und Irrlichter, die vorausschweben und verlöschen, wenn man näher kommt
  let nebelT = null; const SCHICHT = [[-4.6, 3, .42, .010, .1], [-9.5, 4.6, .5, -.007, .25], [-17, 7, .55, .005, .7], [-30, 11, .6, -.003, 1.6], [2.3, 1.5, .26, .016, -1.05]];
  function nebelBauen() {
    nebelT ||= (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 74; i++) { const px = Math.random() * 512, r = 26 + Math.random() * 40, py = 74 + (Math.random() - .5) * 34, a = .10 + Math.random() * .12; for (const o of [-512, 0, 512]) { const q = x.createRadialGradient(px + o, py, 0, px + o, py, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(px + o - r, py - r, 2 * r, 2 * r); } } x.globalCompositeOperation = 'destination-in'; const v = x.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#0000'); v.addColorStop(.45, '#000c'); v.addColorStop(.75, '#000f'); v.addColorStop(1, '#0000'); x.fillStyle = v; x.fillRect(0, 0, 512, 128); return c; })();
    W.nebel = SCHICHT.map(([z, h, op, v, y], i) => { const t = new T.CanvasTexture(nebelT); t.wrapS = T.RepeatWrapping; t.repeat.x = 74 / (h * 6.5); t.offset.x = i * .37; const m = new T.Mesh(new T.PlaneGeometry(74, h), new T.MeshBasicMaterial({ map: t, color: i === 3 ? '#7fa5ae' : '#9dc2c6', transparent: true, opacity: op, depthWrite: false, fog: false })); m.renderOrder = z > 0 ? 6 : 2; scene.add(m); return { m, t, z, h, v, y, d: 0 }; });
    W.irr = []; for (let x = 16; x < W.track.finish.x - 6; x += 17 + Math.random() * 9) { const o = { x, z: -3.4 - Math.random() * 4.6, h: 1.2 + Math.random() * 1.5, p: Math.random() * 6, a: 1, weg: 0 }; o.g = glow('#5ff0dc', 1.7, 0); o.k = glow('#eafffa', .42, 0); scene.add(o.g, o.k); W.irr.push(o); }
  }
  let nebelY = null; function nebelZiehen(dt, px) {
    const g = W.track.groundAt(camS.x), boden = Math.max(g, camS.y - 5.5); nebelY = nebelY === null || Math.abs(boden - nebelY) > 9 ? boden : nebelY + (boden - nebelY) * (1 - Math.exp(-dt * 1.4));
    for (const q of W.nebel) { q.d += q.v * dt; q.m.position.set(camS.x, nebelY + q.y + q.h * .32, q.z); q.t.offset.x = camS.x / 74 * q.t.repeat.x + q.d; }
    for (const o of W.irr) { const da = Math.abs(o.x - camS.x) < 26; o.g.visible = o.k.visible = da && o.a > .02; if (!da) continue; if (px > o.x - 5.5) o.weg += dt; const t = W.t + o.p, w = Math.min(1, o.weg / 1.6); o.a = 1 - w; const x = o.x + Math.sin(t * .5) * .7 + w * w * 5, y = W.track.groundAt(o.x) + o.h + Math.sin(t * 1.1) * .28 + w * w * 1.8, k = o.a * (.72 + .28 * Math.sin(t * 2.3)); o.g.position.set(x, y, o.z); o.k.position.set(x, y, o.z + .05); o.g.material.opacity = k * .85; o.k.material.opacity = k; }
  }
  // Zuschauer am Ziel: hüpfen und winken, sobald jemand ankommt
  const LEUTE = [['gelb', 'weiss'], ['orange', 'gelb'], ['gruen', 'orange'], ['blau', 'rot'], ['tuerkis', 'violett']];
  function leuteHolen() { const F = W.track.finish; W.leute = W.th.rauch ? [] : LEUTE.map(([suit, helmet], i) => { const r = makeRider({ paint: 'rot', suit, helmet, fuss: true }, false, true), g = new T.Group(); g.add(r.group); g.position.set(F.x - 2.6 + i * 1.75 + (i > 2 ? 1.2 : 0), F.y, -3.15 - (i % 2) * .55); g.rotation.y = -Math.PI / 2 + (.5 - i * .25); g.scale.setScalar(i === 4 ? .82 : 1); scene.add(g); return { r, g, i }; }); }
  function leuteZeigen(jubel) {
    const da = Math.abs(camS.x - W.track.finish.x) < 27; if (da && !W.leute) leuteHolen(); if (!W.leute) return;
    for (const { r, g, i } of W.leute) { g.visible = da; if (!da) continue; const t = W.t * (jubel ? 8.6 : 2.2) + i * 1.9, h = jubel ? Math.max(0, Math.sin(t)) * .34 : 0, k = jubel ? Math.max(0, -Math.sin(t)) * .1 : .015 * Math.sin(t), hy = .86 + h - k, hip = { x: 0, y: hy }, sh = { x: .05, y: hy + .47 }, hd = { x: .09, y: hy + .72 }, fuss = { x: .02, y: .07 + h }, knie = ik(hip, fuss, .44, .43, 1), w = jubel ? 1.5 + .32 * Math.sin(t * 1.3 + i) : -1.15 + .1 * Math.sin(t), el = { x: sh.x + Math.cos(w) * .31, y: sh.y + Math.sin(w) * .31 }, ha = { x: el.x + Math.cos(w + .35) * .3, y: el.y + Math.sin(w + .35) * .3 };
      const S = (a, b) => { const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, an = Math.atan2(b.y - a.y, b.x - a.x); return { len: Math.hypot(b.x - a.x, b.y - a.y), body: { getPosition: () => ({ x, y }), getAngle: () => an } }; }, c = { x: 0, y: .5, a: 0 }; r.update(c, c, c, c, { torso: S(hip, sh), head: { body: { getPosition: () => hd, getAngle: () => 0 } }, ua: S(sh, el), la: S(el, ha), th: S(hip, knie), sh: S(knie, fuss) }); }
  }
  function cx0() { return camS.x; }
  return api;
}
