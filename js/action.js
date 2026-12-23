// Alles, was knallt, fällt und schwingt: Loopings, Felsen, Zugbrücken, Warnschilder, Feuer, Rauch und Trümmer.
// Gibt es in modelle.glb ein eigenes Modell (looping_brett, fels_gross, eisblock, schneekugel, heukugel, duerrbaum, zugbruecke, sprengkiste), wird es benutzt, sonst die Form von hier.
import * as T from '../vendor/three.min.js';
import { malMat } from './landschaft.js';

const zufall = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + 3.3) * 43758.5453; return x - Math.floor(x); };
const weich = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
export const BREMS_FARBE = '#f6bd16';

// ---------- Tiefe: Im Looping weicht die Bahn zur Seite aus, damit Ein- und Ausfahrt nebeneinander liegen ----------
const AUS = 1.55, REICHW = 7;
export function tiefe(track, x, y, merk) {
  let z = 0; for (let i = 0; i < track.loops.length; i++) {
    const l = track.loops[i], dx = x - l.x, dy = l.y + l.r - y, innen = Math.hypot(dx, dy) < l.r + .3; let w = merk[i];
    if (!innen) { if (dx < -l.r * .6) w = null; else if (dx > l.r * .6) w = 7; } else { let q = Math.atan2(dx, dy); if (w === null || w === undefined) w = q; else { while (q - w > Math.PI) q += -2 * Math.PI; while (q - w < -Math.PI) q += 2 * Math.PI; w = q; } }
    merk[i] = w; const th = w ?? -1;
    if (th <= 0) { if (dx <= 0) z += AUS * weich((dx + REICHW) / REICHW); } else if (th >= 2 * Math.PI) { if (dx >= 0) z -= AUS * weich((REICHW - dx) / REICHW); } else z += AUS - 2 * AUS * th / (2 * Math.PI);
  } return z;
}

// ---------- Formen ----------
const FORM = {}, WERK = {}; const halt = o => { o.userData.keep = true; return o; };
function stein(nr, d = 2) { // unregelmäßiger Brocken mit Bruchflächen, Radius rund 1
  return FORM['stein' + nr + d] ||= (() => { const g = new T.IcosahedronGeometry(1, d), p = g.attributes.position, v = new T.Vector3(), fl = Array.from({ length: 9 }, (_, i) => { const a = zufall(nr, i) * 6.28, b = Math.acos(2 * zufall(nr, i + 40) - 1); return [new T.Vector3(Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)), .74 + .2 * zufall(nr, i + 80)]; });
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let r = 1.04 + .05 * Math.sin(v.x * 5 + nr) * Math.sin(v.y * 6 + v.z * 4); for (const [n, h] of fl) { const c = v.dot(n); if (c > 0) r = Math.min(r, h / c); } v.multiplyScalar(r); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); const c = new Float32Array(p.count * 3), n = g.attributes.normal; for (let i = 0; i < p.count; i += 3) { const k = .72 + .3 * zufall(nr, i) + .14 * n.getY(i); for (let j = 0; j < 9; j++) c[i * 3 + j] = k; } g.setAttribute('color', new T.BufferAttribute(c, 3)); return halt(g); })();
}
const leinwand = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return halt(t); };
const werk = (n, f) => WERK[n] ||= halt(f());
const strohTex = () => WERK.strohTex ||= leinwand(256, 256, (x, w) => { x.fillStyle = '#d9ae4e'; x.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { x.strokeStyle = ['#f0cf78', '#b98a34', '#e2bb5c', '#8f6a26'][i % 4]; x.lineWidth = 1 + zufall(i) * 1.6; const a = zufall(i, 2) * w, b = zufall(i, 3) * w, q = zufall(i, 4) * .7 - .35; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(q) * 26, b + Math.sin(q) * 26); x.stroke(); } });
const spiralTex = () => WERK.spiralTex ||= leinwand(256, 256, (x, w) => { x.fillStyle = '#c99c40'; x.fillRect(0, 0, w, w); for (let k = 0; k < 3; k++) { x.strokeStyle = ['#8f6a26', '#e9c56c', '#b18534'][k]; x.lineWidth = [5, 3, 2][k]; x.beginPath(); for (let a = 0; a < 62; a += .1) { const r = 3 + a * 2 + Math.sin(a * 7 + k) * 1.6 + k * 3; x.lineTo(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); } x.stroke(); } });
const heu = () => FORM.heu ||= halt(new T.CylinderGeometry(1, 1, 1, 30, 1).rotateX(Math.PI / 2));

// Piktogramme für Warnschilder
const BILD = {
  fels: x => { x.beginPath(); x.moveTo(40, 190); x.lineTo(40, 80); x.lineTo(110, 110); x.lineTo(96, 190); x.fill(); for (const [a, b, r] of [[150, 92, 17], [176, 142, 21], [134, 160, 13]]) { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(a + Math.cos(i + .4) * r * (1 + (i % 2) * .15), b + Math.sin(i + .4) * r); x.fill(); } },
  baum: x => { x.save(); x.translate(178, 188); x.rotate(-.95); x.fillRect(-9, -40, 18, 44); for (const [y, b] of [[-36, 46], [-68, 38], [-98, 29]]) { x.beginPath(); x.moveTo(-b, y); x.lineTo(b, y); x.lineTo(0, y - 54); x.fill(); } x.restore(); },
  loop: x => { x.lineWidth = 17; x.lineCap = 'round'; x.beginPath(); x.moveTo(44, 186); x.lineTo(128, 186); x.arc(128, 128, 56, Math.PI / 2, -Math.PI * 1.42, true); x.stroke(); x.beginPath(); x.moveTo(150, 186); x.lineTo(206, 186); x.stroke(); x.beginPath(); x.moveTo(204, 164); x.lineTo(232, 186); x.lineTo(204, 208); x.fill(); },
  spreng: x => { x.beginPath(); for (let i = 0; i < 20; i++) { const r = i % 2 ? 34 : 74 + (i % 4) * 5, a = i / 20 * 6.283; x.lineTo(128 + Math.cos(a) * r, 142 + Math.sin(a) * r); } x.fill(); x.fillStyle = BREMS_FARBE; x.beginPath(); x.arc(128, 142, 17, 0, 7); x.fill(); },
  bruecke: x => { x.fillRect(34, 172, 48, 24); x.fillRect(176, 172, 48, 24); x.save(); x.translate(176, 172); x.rotate(.85); x.fillRect(-112, -9, 112, 18); x.restore(); x.lineWidth = 9; x.beginPath(); x.arc(170, 172, 86, Math.PI * 1.22, Math.PI * 1.02, true); x.stroke(); },
  kugel: x => { x.beginPath(); x.arc(98, 138, 47, 0, 7); x.fill(); x.lineWidth = 11; x.lineCap = 'round'; for (const y of [104, 138, 172]) { x.beginPath(); x.moveTo(170 + (y === 138 ? 14 : 0), y); x.lineTo(216, y); x.stroke(); } },
  schub: x => { x.beginPath(); x.moveTo(146, 62); x.lineTo(80, 152); x.lineTo(122, 152); x.lineTo(104, 214); x.lineTo(176, 118); x.lineTo(132, 118); x.fill(); },
  bohle: x => { for (let i = 0; i < 6; i++) { const a = i / 5; x.save(); x.translate(40 + a * 176, 116 + Math.sin(a * Math.PI) * 52); x.rotate(.75 * Math.cos(a * Math.PI)); x.fillRect(-15, -8, 30, 16); x.restore(); } x.lineWidth = 7; x.beginPath(); x.moveTo(30, 78); x.quadraticCurveTo(128, 178, 226, 78); x.stroke(); },
};
const schildTex = art => WERK['schild' + art] ||= leinwand(256, 256, x => { x.clearRect(0, 0, 256, 256); x.save(); x.translate(128, 128); x.rotate(Math.PI / 4); x.fillStyle = '#17191c'; rund(x, -88, -88, 176, 176, 22); x.fillStyle = BREMS_FARBE; rund(x, -79, -79, 158, 158, 16); x.strokeStyle = '#17191c'; x.lineWidth = 5; x.beginPath(); x.roundRect?.(-70, -70, 140, 140, 11); x.stroke(); x.restore(); x.fillStyle = x.strokeStyle = '#17191c'; x.save(); x.translate(128, 128); x.scale(.62, .62); x.translate(-128, -138); BILD[art](x); x.restore(); });
const bilder = {}; export const schildBild = art => bilder[art] ||= schildTex(art).image.toDataURL();
function rund(x, a, b, w, h, r) { x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); x.fill(); }
const zahlTex = n => WERK['zahl' + n] ||= leinwand(128, 128, x => { x.fillStyle = '#c9242b'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 92px BC, sans-serif'; x.fillText(n, 64, 70); });
export const artVon = d => d.t === 'fall' ? 'fels' : d.t === 'klapp' ? (d.kind === 'baum' ? 'baum' : 'bruecke') : d.t === 'spreng' ? 'spreng' : d.t === 'kugel' ? 'kugel' : d.t === 'schub' ? 'schub' : d.t === 'rope' || d.t === 'pendel' ? 'bohle' : null;

// ---------- Teilchen: Feuer, Rauch, Staub, Gischt ----------
const NF = 190; const FEUER = 0, RAUCH = 1, LICHT = 2;
function wolken() {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const A = new Float32Array(NF * 4), B = new Float32Array(NF * 4), C = new Float32Array(NF * 3); g.setAttribute('iA', new T.InstancedBufferAttribute(A, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('iB', new T.InstancedBufferAttribute(B, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('iC', new T.InstancedBufferAttribute(C, 3).setUsage(T.DynamicDrawUsage)); g.instanceCount = NF;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, uniforms: { sonne: { value: new T.Color('#fff') }, schatten: { value: new T.Color('#667') } },
    vertexShader: `attribute vec4 iA; attribute vec4 iB; attribute vec3 iC; varying vec2 u; varying vec4 d; varying vec3 c; void main(){ u=uv*2.-1.; d=iB; c=iC; float s=sin(iB.x),k=cos(iB.x); vec2 p=mat2(k,s,-s,k)*position.xy*iA.w; vec4 v=viewMatrix*vec4(iA.xyz,1.); v.xy+=p; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec2 u; varying vec4 d; varying vec3 c; uniform vec3 sonne,schatten; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ float r=length(u); if(r>1.) discard; float a=d.y, w=d.w; vec2 q=u*1.7+d.z*17.; float z=n(q)*.55+n(q*2.3+4.)*.3+n(q*5.1)*.15;
      if(w>1.5){ float g=pow(1.-r,2.4)*(1.-a); gl_FragColor=vec4(c*g*1.5,0.); return; }
      float rand=1.-smoothstep(.45,1.,r+(z-.5)*.85); float loch=smoothstep(a*1.25-.35,a*1.25+.15,z+.12*(1.-r)); float al=rand*loch*smoothstep(1.,.72,a)*smoothstep(1.,.74,r);
      if(w<.5){ float t=clamp(a*1.5+r*.42+(.5-z)*.75,0.,1.); vec3 f=mix(vec3(1.,.95,.7),vec3(1.,.62,.12),smoothstep(0.,.3,t)); f=mix(f,vec3(.86,.2,.03),smoothstep(.3,.6,t)); f=mix(f,vec3(.13,.1,.1),smoothstep(.58,.92,t)); float glut=1.-smoothstep(.35,.8,t); gl_FragColor=vec4(f*al*(1.+glut*.55),al*mix(.95,.45,glut)); }
      else { vec2 l=u+vec2(z-.5)*.9; float hell=clamp(.5+.5*dot(normalize(vec3(l,sqrt(max(0.,1.-min(1.,dot(l,l)))))),vec3(-.45,.72,.52)),0.,1.); vec3 f=c*mix(schatten,sonne,hell*.85+.1); al*=.86; gl_FragColor=vec4(f*al,al); }
      #include <colorspace_fragment>
      }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; return { o, A, B, C, P: [], i: 0 };
}

const NT = 110;
let ringT; function ringBild() { if (!ringT) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 30, 64, 64, 63); q.addColorStop(0, '#fff0'); q.addColorStop(.55, '#fff2'); q.addColorStop(.82, '#fffb'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); ringT = new T.CanvasTexture(c); ringT.userData = { keep: 1 }; } return ringT; }
export function createAktion({ M, model, matFor, KIT, emit, glow, camS }) {
  let W = null, wolk = null, trum = null, tafel = null, T0 = [], licht = null, lichtT = 0, ringe = [], spaeter = [], warn = [], seile = [], zaehler = null, tm = new T.Matrix4(), tq = new T.Quaternion(), tv = new T.Vector3(), ts = new T.Vector3(), te = new T.Euler(), tc = new T.Color();
  const Z = () => Math.random() - .5;
  function wolke(art, x, y, z, vx, vy, vz, leben, gr, wachs, farbe = '#fff', bremse = 1.6, auf = 0, warte = 0) { const S = wolk; if (!S) return; const i = S.i = (S.i + 1) % NF; S.P[i] = { art, x, y, z, vx, vy, vz, l: -warte, m: leben, gr, wachs, r: Math.random() * 6.3, rv: Z() * .9, b: bremse, auf }; tc.set(farbe); S.C.set([tc.r, tc.g, tc.b], i * 3); S.B[i * 4 + 2] = Math.random() * 7; S.B[i * 4 + 3] = art; S.o.geometry.attributes.iC.needsUpdate = true; }
  function truemmer(x, y, z, n, kraft, gr, farbe, oben = 1, platt = 0) { if (!trum) return; for (let k = 0; k < n; k++) { const i = trum.n = ((trum.n || 0) + 1) % NT, a = Math.random() * 6.283, v = kraft * (.35 + Math.random() * .8); T0[i] = { x: x + Z() * gr * 2, y: y + Z() * gr * 2, z: z + Z(), vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v * oben + kraft * .25, vz: Z() * v * .7, s: gr * (.18 + Math.random() * .34), a: Math.random() * 6, b: Math.random() * 6, w: Z() * 16, l: 2.4 + Math.random() * 1.2, platt }; tc.set(Array.isArray(farbe) ? farbe[k % farbe.length] : farbe).multiplyScalar(.75 + Math.random() * .4); (platt ? tafel : trum).setColorAt(i, tc); tm.makeScale(0, 0, 0); (platt ? trum : tafel).setMatrixAt(i, tm); } trum.instanceColor.needsUpdate = tafel.instanceColor.needsUpdate = true; }
  function ring(x, y, z, gr, dauer, farbe) { const r = ringe.find(q => q.t >= q.d) || ringe[0]; if (!r) return; r.t = 0; r.d = dauer; r.g = gr; r.o.position.set(x, y, z); r.o.material.color.set(farbe); }
  const erde = () => W.th.night || W.track.region === 3 ? ['#e8f2fa', '#b9cbe0', '#8d9ab0'] : W.track.region === 2 ? ['#b4623e', '#7d4630', '#cf8a5e'] : ['#7a5a34', '#9c7a4a', '#5e6e3a'];

  // Explosion. p: Stärke, fern: im Hintergrund, wasser: Fontäne
  function knall(e) {
    const z = e.z ?? 0, p = e.p || 1, y = e.fern ? e.y + (z < -6 ? .6 : 0) : e.y, nah = Math.max(0, 1 - Math.hypot(e.x - camS.x, z * .7) / 26);
    if (e.wasser) { for (let i = 0; i < 22; i++) wolke(RAUCH, e.x + Z() * 1.4, y + Math.random() * .6, z + Z() * 1.6, Z() * 3, 5 + Math.random() * 9, Z() * 2, 1 + Math.random() * .8, .7 + Math.random(), 1.7, i % 3 ? '#e4f4fa' : '#9fd0e2', .9, -7); for (let i = 0; i < 26; i++) emit(e.x + Z() * 2, y, z + Z() * 2, Z() * 7, 5 + Math.random() * 9, Z() * 4, 1.5, .05 + Math.random() * .08, '#e8f8ff', 11); }
    else {
      const k = Math.sqrt(p); wolke(LICHT, e.x, y + .8, z + .4, 0, 0, 0, .22, 11 * k, .3, '#ffd9a0');
      for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28 + Math.random(), v = (2.5 + Math.random() * 4) * k; wolke(FEUER, e.x + Math.cos(a) * .4, y + .5 + Math.sin(a) * .3, z + Z(), Math.cos(a) * v, Math.abs(Math.sin(a)) * v * .9 + 1.3, Z() * 2, .5 + Math.random() * .45, (1.1 + Math.random() * 1.1) * k, 1.5, '#fff', 3.4, 2.4, Math.random() * .06); }
      for (let i = 0; i < 13; i++) { const a = Math.random() * 3.14, v = (1.2 + Math.random() * 2.4) * k; wolke(RAUCH, e.x + Math.cos(a) * .7, y + .6 + Math.random() * .8, z + Z() * 1.4 - .3, Math.cos(a) * v, Math.sin(a) * v + 1, Z(), 1.7 + Math.random() * 1.5, (1.2 + Math.random() * 1.1) * k, 1.4, ['#5a5450', '#7c736b', '#494543'][i % 3], 1.7, 1, .1 + Math.random() * .2); }
      for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; wolke(RAUCH, e.x + s * .5, y + .15, z + Z() * 1.6, s * (4 + Math.random() * 5) * k, .4 + Math.random() * .5, Z() * 2, 1 + Math.random() * .7, .9 * k, 1.6, W.th.staub, 3.2, .3); }
      for (let i = 0; i < 20; i++) { const a = Math.random() * 3.14, v = 6 + Math.random() * 10; emit(e.x, y + .5, z, Math.cos(a) * v * k, Math.sin(a) * v * k, Z() * 6, .5 + Math.random() * .6, .035 + Math.random() * .035, i % 3 ? '#ffd27a' : '#fff6d8', 9); }
      truemmer(e.x, y + .5, z, e.schub ? 5 : 13, 8 * k, .55, e.schub ? '#3a3330' : erde()); ring(e.x, y + .5, z, 8 * k, .38, '#fff1d2');
      if (licht) { licht.position.set(e.x, y + 1.4, z + 2.2); lichtT = 1; licht.userData.p = p; }
    }
    camS.shake = Math.max(camS.shake, nah * (e.fern ? .55 : 1.1) * p);
  }
  const PLATT = { faesser: 1, kiste: 1, stamm: 1, baum: 1, bruecke: 1 };
  const FARBE = { fels: () => erde().concat(W.th.rockC), erz: () => ['#8a5a42', '#5f4a44', '#3fae92'], schnee: () => ['#ffffff', '#d9e8f6'], eis: () => ['#bfe6f7', '#eafaff', '#86c4e2'], ballen: () => ['#e2bb5c', '#b98a34', '#f0cf78'], kiste: () => ['#a8713a', '#7a4f28'], stamm: () => ['#7a5230', '#c79a62'], faesser: () => ['#b3262b', '#4b4440', '#8f2226', '#a59c8e'], baum: () => ['#6b4a2c', '#4a3520'], bruecke: () => ['#8a6238', '#6b4826'] };
  function staub(x, y, n, breit, farbe, hoch = 1) { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; wolke(RAUCH, x + Z() * breit, y + .1, Z() * 1.8, s * (1 + Math.random() * 3), .5 + Math.random() * 1.2 * hoch, Z() * 1.4, .8 + Math.random() * .8, .6 + Math.random() * .7, 1.5, farbe, 2.4, .35); } }

  // ---------- feste Bauten der Strecke ----------
  function bauen(B, track, g) {
    for (const l of track.loops) { const cy = l.y + l.r, n = Math.round(2 * Math.PI * l.r / .33), zb = w => AUS - 2 * AUS * w / (2 * Math.PI) - .55, br = 2 * Math.PI * l.r / n;
      for (let i = 0; i < n; i++) { const w = (i + .5) / n * 2 * Math.PI, d = l.r + .055 - .07 * Math.exp(-((Math.min(w, 2 * Math.PI - w) / .22) ** 2)), x = l.x + Math.sin(w) * d, y = cy - Math.cos(w) * d; B.add(KIT.looping_brett ? 'looping_brett' : 'brett_' + 'abc'[i % 3], M(x, y, zb(w), br * .93, .11, 2.5, 0, w));
        for (const s of [-1, 1]) { const q = l.r + .1; B.add('brett_m', M(l.x + Math.sin(w) * q, cy - Math.cos(w) * q, zb(w) + s * 1.3, br * 1.06, .24, .13, 0, w), Math.floor(i / 3) % 2 ? '#d3222a' : '#fff6e2'); }
        if (i % 6 === 3 && w > .5 && w < 5.8) for (const s of [-1, 1]) { const q = l.r + .32; B.add('brett_m', M(l.x + Math.sin(w) * q, cy - Math.cos(w) * q, zb(w) + s * .8, .13, .42, .13, 0, w), '#9a744a'); } }
      // Gerüst: Pfosten außen, Querbalken oben, Streben
      const oben = l.y + l.r * 2 + .75; for (const s of [-1, 1]) for (const zz of [s > 0 ? -.95 : -2.95, s > 0 ? 2.15 : .15]) { const px = l.x + s * (l.r + .72); B.add('stuetze', M(px, oben + .2, zz, .26, oben - l.y + .9, .26)); for (const h of [.62, 1.35]) B.add('brett_m', M(px - s * .33, l.y + l.r * h, zz, .85, .13, .13, 0, 0)); }
      for (const zz of [-2.9, 2.1]) B.add('brett_m', M(l.x, oben, zz === 2.1 ? -.95 : -2.95, l.r * 2 + 1.8, .2, .2, 0, 0)); for (const f of [-.55, 0, .55]) { const x = l.x + f * l.r, top = cy + Math.sqrt(1 - f * f) * l.r + .1; B.add('brett_m', M(x, (top + oben) / 2, -1.6, .14, oben - top, .14)); }
    }
    // Warnschilder vor allem, was Aufmerksamkeit braucht
    const stellen = track.loops.map(l => [l.x - l.r - 9.5, 'loop']); let letzt = {}; for (const d of track.dyn) { const a = artVon(d); if (!a || a === 'bohle') continue; const x = d.t === 'spreng' ? d.trig - 1 : d.t === 'schub' ? d.x - 13 : d.t === 'kugel' ? d.trig - 2 : d.trig - 1.5; if (letzt[a] !== undefined && x - letzt[a] < 7) continue; letzt[a] = x; stellen.push([x, a]); }
    for (const [x, a] of stellen) { const y = track.groundAt(x), m = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), werk('schildM' + a, () => new T.MeshBasicMaterial({ map: schildTex(a), transparent: true, alphaTest: .4, side: T.DoubleSide, color: '#f3f0e6' }))); m.position.set(x, y + 2.05, -2.55); g.add(m); B.add('stuetze', M(x, y + 1.5, -2.62, .12, 2, .12)); }
    for (const d of track.dyn) if (d.t === 'spreng') { const y = track.groundAt(d.linie); for (const z of [-2.5, 1.9]) B.add('pfosten', M(d.linie, y, z)); for (let i = 0; i < 8; i++) B.add('brett_m', M(d.linie, y + .02, -2 + i * .5, .3, .05, .5, 0, Math.atan(track.slopeAt(d.linie))), i % 2 ? '#d3222a' : '#ffffff'); }
      else if (d.t === 'pendel') for (const s of [-1, 1]) for (const z of [-1.55, 1.3]) B.add('stuetze', M(d.x + s * (d.w / 2 + .75), d.y + d.h + .3, z, .24, d.h + 1.2, .24));
      else if (d.t === 'schub') { const x = d.x - 1.1; for (const z of [-1.6, 1.45]) B.add('fass', M(x, d.y - .15, z, .3, .3, .7, Math.PI / 2, 0, 0), '#ff9b8a'); }
  }

  // ---------- bewegliche Teile ----------
  function kugelForm(o, r) { const m = new T.Group(); let q;
    if (o.kind === 'ballen') { q = new T.Mesh(heu(), [werk('stroh', () => new T.MeshLambertMaterial({ map: strohTex() })), werk('spirale', () => new T.MeshLambertMaterial({ map: spiralTex() })), WERK.spirale]); q.scale.set(r, r, o.t === 'kugel' ? 2.3 : 1.9); for (const z of [-.5, .5]) { const b = new T.Mesh(FORM.band ||= halt(new T.TorusGeometry(1.004, .012, 5, 34)), werk('bandM', () => new T.MeshLambertMaterial({ color: '#7a4a2a' }))); b.scale.set(r, r, 1); b.position.z = z; m.add(b); } }
    else if (o.kind === 'schnee') { q = new T.Mesh(FORM.schnee ||= (() => { const g = new T.IcosahedronGeometry(1, 4), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .04 * Math.sin(v.x * 7) * Math.sin(v.y * 8 + 1) + .03 * Math.sin(v.z * 11 + v.x * 5); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } g.computeVertexNormals(); return halt(g); })(), werk('schneeM', () => new T.MeshLambertMaterial({ color: '#f4faff', emissive: '#20303f' }))); q.scale.setScalar(r); for (let i = 0; i < 7; i++) { const s = new T.Mesh(stein(i, 1), werk('dreck', () => new T.MeshLambertMaterial({ color: '#6b5a48', vertexColors: true, flatShading: true }))); const a = i * 2.4, b = zufall(i, 5) * 2 - 1; s.position.set(Math.cos(a) * Math.sqrt(1 - b * b) * r * .95, Math.sin(a) * Math.sqrt(1 - b * b) * r * .95, b * r * .95); s.scale.setScalar(r * .1); m.add(s); } }
    else if (o.kind === 'eis') { q = new T.Mesh(stein(17, 1), werk('eisM', () => new T.MeshStandardMaterial({ color: '#a9dcf2', roughness: .08, metalness: .1, emissive: '#1d5a7a', emissiveIntensity: .35, flatShading: true, transparent: true, opacity: .93 }))); q.scale.set(r, r * 1.12, r * 1.2); }
    else { const erz = o.kind === 'erz'; q = new T.Mesh(KIT.fels_gross?.[0][0] || stein(3 + (o.i || 0) * 5 + Math.round(o.x) % 7, 2), werk('steinM' + W.track.region, () => { const m = malMat('brocken'); m.color.set(W.th.rockC); return m; })); q.scale.set(r * 1.03, r * 1.03, r * (o.t === 'kugel' ? 1.05 : 1.25)); if (erz || W.track.region === 2) for (let i = 0; i < 4; i++) { const s = new T.Mesh(stein(i + 30, 1), werk('kupfer', () => new T.MeshStandardMaterial({ color: '#3fae92', roughness: .35, metalness: .3, vertexColors: true, flatShading: true }))), a = i * 1.7; s.position.set(Math.cos(a) * r * .8, Math.sin(a) * r * .8, r * .55); s.scale.setScalar(r * .22); m.add(s); } }
    q.castShadow = q.receiveShadow = true; m.add(q); return m; }
  const teil = (m, n, x, y, z, sx, sy, sz, over) => { const q = model(n, over); q.position.set(x, y, z); q.scale.set(sx, sy, sz); m.add(q); return q; };
  function baue(o, g) { // gibt das Teil zurück, wenn es von hier kommt
    const D = 2.9, ZM = -.25; let m;
    if (o.t === 'bumm' || o.t === 'schub') return new T.Group();
    if (o.t === 'kugel') m = kugelForm(o, o.r); else if (o.t === 'fall') { if (o.kind === 'kiste') { m = new T.Group(); teil(m, 'kiste', 0, 0, 0, o.r * 1.84, o.r * 1.6, .95); } else if (o.kind === 'stamm') { m = new T.Group(); teil(m, 'stamm', 0, 0, -.2, o.r, o.r, 2.9); } else m = kugelForm(o, o.r); }
    else if (o.t === 'klapp') { m = new T.Group(); if (o.kind === 'baum') { const s = teil(m, 'stamm', 0, 0, 0, o.dick / 2 * 1.06, o.dick / 2 * 1.06, o.w); s.rotation.y = Math.PI / 2; for (let i = 0; i < 9; i++) { const x = -o.w * .46 + i * o.w * .105, z = i % 2 ? 1 : -1, l = .45 + zufall(i, 7) * .75, a = teil(m, 'stuetze', x, .02, z * .1, .07, l, .07, { '*': werk('ast', () => new T.MeshLambertMaterial({ color: '#6b4a2c', vertexColors: true })) }); a.rotation.set(z * -1.35, 0, -.5); } const w = new T.Mesh(stein(8, 1), werk('wurzel', () => new T.MeshLambertMaterial({ color: '#5a4028', vertexColors: true, flatShading: true }))); w.position.set(o.w / 2 + .1, 0, 0); w.scale.set(.32, .4, .5); m.add(w); }
      else { const n = Math.round(o.w / .34); for (let i = 0; i < n; i++) teil(m, 'brett_' + 'abc'[i % 3], -o.w / 2 + (i + .5) * o.w / n, 0, ZM, o.w / n * .94, o.dick * .9, D); for (const z of [ZM - D / 2, ZM + D / 2]) { teil(m, 'brett_m', 0, .06, z, .14, .22, o.w, { holz: matFor('lackrot') }).rotation.y = Math.PI / 2; } for (const z of [-1.8, 1.35]) { const k = model('stuetze'); k.position.set(o.x + .45, o.y + 4.2, z); k.scale.set(.26, 5, .26); g.add(k); const s = new T.Mesh(FORM.wuerfel ||= halt(new T.BoxGeometry(1, 1, 1)), werk('kette', () => new T.MeshLambertMaterial({ color: '#4a4f55' }))); g.add(s); seile.push({ s, von: [o.x + .45, o.y + 4.1, z], body: o.body, lx: -o.w * .42, ly: .1, o }); } } }
    else if (o.t === 'pendel') { m = new T.Group(); const n = Math.round(o.w / .36); for (let i = 0; i < n; i++) teil(m, 'brett_' + 'abc'[i % 3], -o.w / 2 + (i + .5) * o.w / n, 0, ZM, o.w / n * .95, .16, D); for (const z of [ZM - 1.3, ZM + 1.3]) teil(m, 'brett_m', 0, -.12, z, .14, .14, o.w * .98).rotation.y = Math.PI / 2; const wm = werk('kette', () => new T.MeshLambertMaterial({ color: '#4a4f55' })), wf = FORM.wuerfel ||= halt(new T.BoxGeometry(1, 1, 1)); for (const z of [-1.55, 1.3]) { const b = new T.Mesh(wf, wm); b.position.set(o.x, o.y + o.h, z); b.scale.set(o.w + 1.6, .1, .1); g.add(b); for (const q of [-1, 1]) { const s = new T.Mesh(wf, wm); g.add(s); seile.push({ s, von: [o.x + q * o.w * .4, o.y + o.h, z], body: o.body, lx: q * o.w * .4, ly: .05, o }); } } }
    else if (o.t === 'spreng') { m = new T.Group(); const unten = -o.h / 2; const dyn = (x, y, z) => { teil(m, 'fass', x, y, z, .3, .3, .75, {}); };
      if (o.kind === 'faesser') { for (const [x, y] of [[-.45, .38], [.45, .38], [0, 1.1]]) for (const z of [-1, .05, 1]) teil(m, 'fass', x, unten + y, z, .4, .4, .95); teil(m, 'kiste', 0, unten + 1.75, 0, .8, .5, 1.6); }
      else { const st = o.kind === 'schnee' ? werk('schneeM', () => new T.MeshLambertMaterial({ color: '#f4faff', emissive: '#20303f' })) : werk('steinM' + W.track.region, () => { const m = malMat('brocken'); m.color.set(W.th.rockC); return m; }); for (let i = 0; i < 17; i++) { const r = .36 + zufall(i, 1) * .3, h = zufall(i, 2), s = new T.Mesh(stein(i % 7, 1), st); s.position.set((zufall(i, 3) - .5) * (o.w - r * .8) * (1.15 - h * .5), unten + r * .5 + h * (o.h - r * 1.3), (zufall(i, 4) - .5) * 2.7); s.scale.set(r, r * .85, r * 1.1); s.rotation.set(i, i * 2, 0); s.castShadow = s.receiveShadow = true; m.add(s); } dyn(-o.w * .5, unten + .32, .95); dyn(-o.w * .55, unten + .32, -.5); }
      for (let i = 0; i < 3; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: zahlTex(3 - i), transparent: true, depthTest: false })); s.position.set(0, o.h / 2 + 1, .5); s.scale.setScalar(1.25); s.visible = false; s.renderOrder = 9; m.add(s); (o.zahl ||= {})[3 - i] = s; } }
    else return null;
    return m;
  }

  // ---------- je Strecke ----------
  function laden(w, scene) {
    W = w; wolk = wolken(); wolk.o.material.uniforms.sonne.value.set(w.th.sun).lerp(new T.Color('#fff'), .3); wolk.o.material.uniforms.schatten.value.set(w.th.hemi[1]).lerp(new T.Color('#8a90a0'), .5); scene.add(wolk.o);
    trum = new T.InstancedMesh(stein(5, 0), new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), NT); trum.frustumCulled = false; trum.castShadow = true; tm.makeScale(0, 0, 0); for (let i = 0; i < NT; i++) { trum.setMatrixAt(i, tm); trum.setColorAt(i, tc.set('#888')); } T0 = []; scene.add(trum);
    // Flache Stücke: Bretter, Splitter und verbogenes Blech
    tafel = new T.InstancedMesh(FORM.tafel ||= (() => { const g = new T.BoxGeometry(1.9, .13, .62, 5, 1, 1), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = .72 + .28 * zufall(i, 3); p.setY(i, p.getY(i) + .24 * (1 - x * x) + (Math.abs(x) > .9 ? (zufall(i, 5) - .5) * .12 : 0)); p.setX(i, x + (Math.abs(x) > .9 ? (zufall(i, 6) - .5) * .34 : 0)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; } g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); return halt(g); })(), new T.MeshLambertMaterial({ vertexColors: true }), NT); tafel.frustumCulled = false; tafel.castShadow = true; for (let i = 0; i < NT; i++) { tafel.setMatrixAt(i, tm); tafel.setColorAt(i, tc.set('#888')); } scene.add(tafel);
    licht = new T.PointLight('#ffb45e', 0, 26, 1.4); licht.castShadow = false; scene.add(licht); lichtT = 0; ringe = [0, 1].map(() => { const o = new T.Mesh(FORM.ring ||= halt(new T.PlaneGeometry(2, 2)), new T.MeshBasicMaterial({ map: ringBild(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide, opacity: 0 })); o.renderOrder = 7; scene.add(o); return { o, t: 1, d: 1 }; }); spaeter = [];
  }
  function neu() { seile = []; warn = []; }
  function ereignis(e) {
    if (e.t === 'boom') knall(e);
    else if (e.t === 'warnung') { if (e.art === 'fall') for (let i = 0; i < 5; i++) spaeter.push([i * .06, () => { wolke(RAUCH, e.x + Z(), e.y + 6.5, Z(), 0, -2.5, 0, .9, .45, 1, FARBE[e.kind]?.()[0] || '#998', .4, -6); emit(e.x + Z() * 1.2, e.y + 6.6, Z(), 0, -2, 0, 1.4, .05, FARBE[e.kind]?.()[0] || '#998', 10); }]); if (e.art === 'klapp') staub(e.x, e.y, 5, .8, W.th.staub); if (e.art === 'kugel') camS.shake = Math.max(camS.shake, .3); }
    else if (e.t === 'aufprall') { const s = Math.min(1.5, e.v / 9) * (e.r > .5 ? 1 : .6); staub(e.x, e.y, Math.round(6 + 8 * s), e.breit || e.r * 1.6, W.th.staub, s); if (e.breit) for (let i = 0; i < 8; i++) staub(e.x + i / 7 * e.breit * .9, e.y, 2, .5, W.th.staub, .7); camS.shake = Math.max(camS.shake, .5 * s * Math.max(0, 1 - Math.abs(e.x - camS.x) / 18)); if (e.kind !== 'ballen') truemmer(e.x, e.y + .1, 0, Math.round(5 * s), 3.5 * s, .3, erde()); }
    else if (e.t === 'bruch') { const f = FARBE[e.kind]?.() || erde(); truemmer(e.x, e.y, 0, e.viel ? 34 : 13, e.viel ? 8 : 4.6, e.r * .95, f, 1, PLATT[e.kind] || 0); if (e.kind === 'faesser') truemmer(e.x, e.y, 0, 12, 7, .5, ['#a8713a', '#7a4f28', '#4a3a30'], 1, 1); staub(e.x, e.y - e.r * .5, e.viel ? 18 : 10, e.r * 1.4, e.kind === 'faesser' ? W.th.staub : f[0], 1.3); if (e.kind === 'ballen') for (let i = 0; i < 26; i++) emit(e.x + Z() * e.r, e.y + Z() * e.r, Z() * 1.5, Z() * 6, Math.random() * 5, Z() * 4, 1.6, .05 + Math.random() * .06, f[i % 3], 3); }
    else if (e.t === 'riss') { staub(e.x, e.y, 6, .6, '#b98a58'); truemmer(e.x, e.y, 0, 6, 4, .4, FARBE.bruecke(), 1, 1); camS.shake = Math.max(camS.shake, .22); }
    else if (e.t === 'loop') for (let i = 0; i < 30; i++) emit(e.x + Z() * 5, e.y + 2 + Z() * 3, Z() * 3, Z() * 6, Math.random() * 5, Z() * 3, 1.7, .07, ['#f4b400', '#d3222a', '#1f6fd0', '#4fc36a', '#ffffff'][i % 5], 5);
    else if (e.t === 'hit' && e.c) staub(e.c.x, e.c.y - .65, Math.round(Math.min(9, e.v / 90)), 1.2, W.th.staub, .6);
    else if (e.t === 'finish') { const F = W.track.finish; for (let i = 0; i < 6; i++) spaeter.push([.25 + i * .34, () => feuerwerk(F.x + 1 + Z() * 9, F.y + 5.4 + Math.random() * 2.2, -4 - Math.random() * 5, ['#ffd23c', '#ff5a5a', '#5ab4ff', '#6ee08a', '#ff9be0', '#fff2c0'][i])]); }
  }
  function feuerwerk(x, y, z, f) { wolke(LICHT, x, y, z, 0, 0, 0, .5, 8, .4, f); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, v = 4.6 + (i % 3) * 1.5; wolke(LICHT, x, y, z, Math.cos(a) * v, Math.sin(a) * v + 1, Z() * 3, 1.1 + Math.random() * .4, .62, -.2, i % 5 ? f : '#ffffff', 1.6, -2.2); } api.ton?.('rakete', x); }
  // Rauchfahne hinter einem Boost
  function duese(x, y, a) { for (let i = 0; i < 2; i++) wolke(FEUER, x, y, .1 + Z() * .2, -Math.cos(a) * 5 + Z(), -Math.sin(a) * 5 + Z(), Z(), .28, .5, 1, '#fff', 2, 1); wolke(RAUCH, x, y, Z() * .3, -Math.cos(a) * 3, -Math.sin(a) * 3 + .4, Z(), .8, .4, 1.8, '#d8d2ca', 2, .8); }

  function bild(dt, cam, uhr) {
    if (!W) return;
    if (spaeter.length) spaeter = spaeter.filter(s => { s[0] -= dt; if (s[0] <= 0) { s[1](); return false; } return true; });
    const S = wolk; for (let i = 0; i < NF; i++) { const p = S.P[i]; if (!p) continue; p.l += dt; const j = i * 4; if (p.l >= p.m) { S.P[i] = null; S.A[j + 3] = 0; continue; } if (p.l < 0) { S.A[j + 3] = 0; continue; } const b = Math.exp(-p.b * dt); p.vx *= b; p.vy = p.vy * b + p.auf * dt; p.vz *= b; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.rv * dt; const k = p.l / p.m; S.A[j] = p.x; S.A[j + 1] = p.y; S.A[j + 2] = p.z; S.A[j + 3] = p.gr * (.55 + (1 - (1 - k) ** 2.2) * p.wachs) * 1.35; S.B[j] = p.r; S.B[j + 1] = k; } S.o.geometry.attributes.iA.needsUpdate = S.o.geometry.attributes.iB.needsUpdate = true;
    for (let i = 0; i < NT; i++) { const p = T0[i]; if (!p) continue; p.l -= dt; const M0 = p.platt ? tafel : trum; if (p.l <= 0) { T0[i] = null; tm.makeScale(0, 0, 0); M0.setMatrixAt(i, tm); continue; } p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const b = W.track.groundAt(p.x) + p.s * .5; if (p.z > -3.4 && p.z < 2.3 && p.y < b && p.y > b - 1.2) { p.y = b; p.vy = Math.abs(p.vy) * .36; p.vx *= .66; p.vz *= .66; p.w *= .6; } p.a += p.w * dt; p.b += p.w * .7 * dt; tq.setFromEuler(te.set(p.a, p.b, p.a * .6)); const k = Math.min(1, p.l * 2.2) * p.s; tm.compose(tv.set(p.x, p.y, p.z), tq, ts.set(k, k * (p.platt ? 1 : .8), k * 1.15)); M0.setMatrixAt(i, tm); } trum.instanceMatrix.needsUpdate = tafel.instanceMatrix.needsUpdate = true;
    if (lichtT > 0) { lichtT = Math.max(0, lichtT - dt * 3.2); licht.intensity = lichtT * lichtT * 170 * licht.userData.p; }
    for (const r of ringe) { r.t += dt; const k = Math.min(1, r.t / r.d); r.o.scale.setScalar(.2 + r.g * (1 - (1 - k) ** 2)); r.o.material.opacity = (1 - k) ** 2 * .5; r.o.visible = k < 1; r.o.quaternion.copy(cam.quaternion); }
    for (const s of seile) { const q = s.m || s.body, p = s.m ? s.m.position : q.getPosition(), a = s.m ? s.m.rotation.z : q.getAngle(), ex = p.x + s.lx * Math.cos(a) - s.ly * Math.sin(a), ey = p.y + s.lx * Math.sin(a) + s.ly * Math.cos(a), dx = ex - s.von[0], dy = ey - s.von[1], l = Math.hypot(dx, dy); s.s.position.set((ex + s.von[0]) / 2, (ey + s.von[1]) / 2, s.von[2]); s.s.scale.set(l, .055, .055); s.s.rotation.z = Math.atan2(dy, dx); }
  }
  // Sichtbarkeit und Countdown der Teile
  function zeigen(m, o) { if (o.t === 'fall' || o.t === 'kugel') m.visible = o.da && !o.vorbei; else if (o.t === 'spreng') { m.visible = !o.vorbei; if (o.zahl) { const r = o.zeit < 0 ? 0 : Math.ceil((o.delay - o.zeit) / o.delay * 3); for (const k in o.zahl) { const s = o.zahl[k]; s.visible = +k === r; if (s.visible) s.scale.setScalar(1.25 + .35 * (1 - ((o.zeit * 3 / o.delay) % 1))); } } } }
  function weg() { W = null; wolk = null; trum = tafel = null; licht = null; ringe = []; seile = []; spaeter = []; }
  const api = { bauen, baue, laden, neu, ereignis, bild, zeigen, weg, duese, knall, staub, seilTeil(o, m) { for (const s of seile) if (s.o === o) s.m = m; } };
  return api;
}
// Name über einem Gegner
export function namenSchild(name, farbe) { const t = leinwand(256, 64, x => { x.font = '800 40px BC, sans-serif'; const w = Math.min(236, x.measureText(name).width + 34); x.fillStyle = '#17352fd9'; rund(x, 128 - w / 2, 8, w, 48, 12); x.fillStyle = farbe; rund(x, 128 - w / 2, 8, 9, 48, 4); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, 132, 34); }); t.userData = {}; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.scale.set(1.9, .475, 1); s.renderOrder = 8; return s; }
