// Physik: Welt, Motorrad, Fahrer, Stoffpuppe. Läuft im Browser und in Node (Testfahrer).
import * as P from '../vendor/planck.min.js';
import { GEO, haltung, koerper, abstand } from './haltung.js';
export { GEO };

export const DT = 1 / 120;
export const WHEEL_R = 0.34;

// Motorräder: Grundwerte. Ausbaustufen 0..5 kommen dazu.
export const BIKES = {
  murmel: { name: 'Murmel 125', torque: 275, top: 12.0, grip: 1.05, susp: 4.2, balance: 1.0, mass: 1.0 },
  gams:   { name: 'Gams 250', torque: 292, top: 12.8, grip: 1.12, susp: 4.6, balance: 1.22, mass: 0.9 },
  wuehler:{ name: 'Wühler 300', torque: 335, top: 12.6, grip: 1.35, susp: 4.4, balance: 1.05, mass: 1.08 },
  falke:  { name: 'Falke 450', torque: 355, top: 15.5, grip: 1.2, susp: 4.8, balance: 1.12, mass: 0.96 },
};
export function bikeStats(id, up = {}) {
  const b = BIKES[id] || BIKES.murmel;
  return {
    torque: b.torque * (1 + 0.045 * (up.motor || 0)), top: b.top + 0.4 * (up.motor || 0),
    grip: b.grip * (1 + 0.05 * (up.reifen || 0)), susp: b.susp + 0.12 * (up.fahrwerk || 0),
    soft: (up.fahrwerk || 0), balance: b.balance * (1 + 0.05 * (up.balance || 0)), mass: b.mass,
  };
}

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const V = (x, y) => new P.Vec2(x, y);
const norm = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const G_BIKE = -1;

export function createSim(track, opt = {}) {
  const st = bikeStats(opt.bike || 'murmel', opt.up);
  const assist = opt.assist ?? 0;                 // 0 aus, 1 an
  const world = new P.World({ gravity: V(0, -10.5), allowSleep: true });
  const cpIndex = opt.cp ?? -1;
  const start = cpIndex >= 0 ? track.checkpoints[cpIndex] : track.start;
  const events = [];
  const objects = [];
  const S = { world, track, events, objects, time: 0, cp: cpIndex, crashed: false, finished: false, crashReason: '', ragdoll: null,
    rearOn: false, frontOn: false, airTime: 0, rot: 0, flipsB: 0, flipsF: 0, wheelie: 0, wheelieBest: 0, airBest: 0, crystals: new Set(opt.crystals || []), throttle: 0, lean: 0, slip: 0 };

  // ---------- Strecke ----------
  const groundBody = world.createBody({ type: 'static' });
  track.ground.forEach((g, i) => {
    const ch = new P.Chain(g.pts.map(p => V(p.x, p.y)), false);
    const prev = track.ground[i - 1], next = track.ground[i + 1];
    if (prev) { const q = prev.pts[prev.pts.length - 2]; ch.setPrevVertex(V(q.x, q.y)); }
    if (next) { const q = next.pts[1]; ch.setNextVertex(V(q.x, q.y)); }
    groundBody.createFixture({ shape: ch, friction: g.ice ? 0.2 : 1.0, userData: { solid: true, ice: g.ice } });
  });
  for (const s of track.solids) {
    const b = world.createBody({ type: 'static', position: V(s.x, s.y), angle: s.a || 0 });
    const shape = s.r ? new P.Circle(s.r) : new P.Box(s.w / 2, s.h / 2);
    b.createFixture({ shape, friction: s.ice ? 0.2 : 0.95, userData: { solid: true } });
  }
  for (const d of track.dyn) {
    if (d.t === 'barrel' || d.t === 'crate') {
      const b = world.createBody({ type: 'dynamic', position: V(d.x, d.y), angularDamping: 0.6, linearDamping: 0.05 });
      b.createFixture({ shape: d.t === 'barrel' ? new P.Circle(d.r) : new P.Box(d.w / 2, d.h / 2), density: d.t === 'barrel' ? 22 : 18, friction: 0.7, restitution: 0.05, userData: { solid: true, dyn: true } });
      objects.push({ ...d, body: b });
    } else if (d.t === 'seesaw') {
      const b = world.createBody({ type: 'dynamic', position: V(d.x, d.y), angularDamping: 1.4, angle: d.a0 ?? 0.2 });
      b.createFixture({ shape: new P.Box(d.w / 2, 0.08), density: 55, friction: 1.0, userData: { solid: true } });
      world.createJoint(new P.RevoluteJoint({ enableLimit: true, lowerAngle: -d.lim, upperAngle: d.lim, referenceAngle: 0 }, groundBody, b, V(d.x, d.y)));
      objects.push({ ...d, body: b });
    } else if (d.t === 'rope') {
      const n = d.n, dx = (d.x2 - d.x1) / n, dy = (d.y2 - d.y1) / n; let prev = groundBody;
      const ang = Math.atan2(dy, dx), len = Math.hypot(dx, dy);
      for (let i = 0; i < n; i++) {
        const b = world.createBody({ type: 'dynamic', position: V(d.x1 + dx * (i + 0.5), d.y1 + dy * (i + 0.5)), angle: ang, angularDamping: 2.5, linearDamping: 0.25 });
        b.createFixture({ shape: new P.Box(len / 2, 0.07), density: 90, friction: 1.0, userData: { solid: true } });
        world.createJoint(new P.RevoluteJoint({ enableLimit: true, lowerAngle: -0.16, upperAngle: 0.16 }, prev, b, V(d.x1 + dx * i, d.y1 + dy * i)));
        objects.push({ t: 'plank', w: len, h: 0.14, body: b, rope: true }); prev = b;
      }
      world.createJoint(new P.RevoluteJoint({}, prev, groundBody, V(d.x2, d.y2)));
    } else if (d.t === 'crumble') {
      const b = world.createBody({ type: 'static', position: V(d.x, d.y), angle: d.a || 0 });
      const o = { ...d, body: b, touched: -1 };
      b.createFixture({ shape: new P.Box(d.w / 2 - 0.01, d.h / 2), density: 30, friction: 1.0, userData: { solid: true, crumble: o } });
      objects.push(o);
    } else if (d.t === 'lift') {
      const b = world.createBody({ type: 'kinematic', position: V(d.x, d.y) });
      b.createFixture({ shape: new P.Box(d.w / 2, 0.12), friction: 1.1, userData: { solid: true } });
      objects.push({ ...d, body: b });
      const o = objects[objects.length - 1]; const p = liftPos(o, 0); b.setPosition(V(p.x, p.y));
    }
  }

  // ---------- Motorrad ----------
  const bx = start.x, by = start.y + WHEEL_R - GEO.rear.y + 0.02;
  const chassis = world.createBody({ type: 'dynamic', position: V(bx, by), bullet: true });
  const cf = { friction: 0.35, restitution: 0.05, filterGroupIndex: G_BIKE, userData: { bike: true } };
  chassis.createFixture({ ...cf, density: 128 * st.mass, shape: new P.Polygon([V(-0.34, -0.12), V(-0.18, -0.27), V(0.18, -0.27), V(0.34, -0.05), V(0.3, 0.26), V(-0.36, 0.2)]) });
  chassis.createFixture({ ...cf, density: 20, shape: new P.Polygon([V(-0.78, 0.2), V(-0.3, 0.1), V(-0.3, 0.24), V(-0.76, 0.3)]) });
  chassis.createFixture({ ...cf, density: 20, shape: new P.Polygon([V(0.28, 0.1), V(0.46, 0.3), V(0.4, 0.56), V(0.28, 0.5)]) });

  const wheel = (o) => {
    const b = world.createBody({ type: 'dynamic', position: V(bx + o.x, by + o.y), bullet: true, angularDamping: 0.15 });
    b.createFixture({ shape: new P.Circle(WHEEL_R), density: 24, friction: st.grip, restitution: 0.02, filterGroupIndex: G_BIKE, userData: { wheel: true } });
    return b;
  };
  const rear = wheel(GEO.rear), front = wheel(GEO.front);
  const jr = world.createJoint(new P.WheelJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: 0, frequencyHz: st.susp, dampingRatio: 0.62 }, chassis, rear, rear.getPosition(), V(0, 1)));
  const jf = world.createJoint(new P.WheelJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: 0, frequencyHz: st.susp, dampingRatio: 0.62 }, chassis, front, front.getPosition(), V(-0.28, 0.96)));

  const rider = world.createBody({ type: 'dynamic', position: V(bx + GEO.peg.x, by + GEO.peg.y + GEO.riderY), bullet: true });
  // Nur Gewicht, stößt nirgends an: Ob der Fahrer aufkommt, entscheidet die sichtbare Haltung (beruehrt)
  rider.createFixture({ shape: new P.Box(0.16, 0.34), density: 175, filterGroupIndex: G_BIKE, filterMaskBits: 0 });
  rider.createFixture({ shape: new P.Circle(V(GEO.head.x, GEO.head.y), assist ? 0.13 : 0.165), density: 40, filterGroupIndex: G_BIKE, filterMaskBits: 0 });
  const jp = world.createJoint(new P.RevoluteJoint({ enableLimit: true, lowerAngle: -0.62, upperAngle: 0.72, enableMotor: true, maxMotorTorque: 900 }, chassis, rider, V(bx + GEO.peg.x, by + GEO.peg.y)));
  Object.assign(S, { chassis, rear, front, rider });
  const bikeBodies = [chassis, rear, front, rider];
  const massAll = bikeBodies.reduce((m, b) => m + b.getMass(), 0);
  S.mass = massAll;

  // ---------- Kontakte ----------
  let nr = 0, nf = 0, rearIce = false, vorher = null;
  const crumbles = [];
  function touch(c, on) {
    const a = c.getFixtureA(), b = c.getFixtureB(); const ua = a.getUserData() || {}, ub = b.getUserData() || {};
    const [mine, other, ob] = ua.solid ? [ub, ua, b] : [ua, ub, a];
    if (!other.solid) return;
    if (mine.wheel) { if (ob.getBody() === rear) { nr += on ? 1 : -1; if (on) rearIce = !!other.ice; } else nf += on ? 1 : -1; }
    if (on && other.crumble && (mine.wheel || mine.bike) && other.crumble.touched < 0) crumbles.push(other.crumble);
  }
  world.on('begin-contact', c => touch(c, true));
  world.on('end-contact', c => touch(c, false));
  // Berührt der sichtbare Fahrer etwas Festes? Schnelle Bewegungen werden in Zwischenschritten geprüft.
  const pose = b => { const p = b.getPosition(); return { x: p.x, y: p.y, a: b.getAngle() }; };
  S.haltung = () => haltung(pose(chassis), pose(rider));
  function beruehrt() {
    const jetzt = koerper(S.haltung(), assist), alt = vorher || jetzt; vorher = jetzt; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, weg = 0;
    jetzt.forEach((k, i) => { const a = alt[i]; weg = Math.max(weg, Math.hypot(k.x - a.x, k.y - a.y)); x0 = Math.min(x0, k.x - k.r, a.x - k.r); x1 = Math.max(x1, k.x + k.r, a.x + k.r); y0 = Math.min(y0, k.y - k.r, a.y - k.r); y1 = Math.max(y1, k.y + k.r, a.y + k.r); });
    const nahe = new Set(); world.queryAABB(new P.AABB(V(x0, y0), V(x1, y1)), f => { if ((f.getUserData() || {}).solid) nahe.add(f); return true; }); if (!nahe.size) return null;
    const n = Math.max(1, Math.ceil(weg / 0.08));
    for (let s = 1; s <= n; s++) for (let i = 0; i < jetzt.length; i++) { const k = jetzt[i], a = alt[i], q = s / n; for (const f of nahe) if (abstand(f, a.x + (k.x - a.x) * q, a.y + (k.y - a.y) * q, k.r + 0.01) < k.r) return k.n; }
    return null;
  }
  let hitImpulse = 0;
  world.on('post-solve', (c, imp) => {
    const v = imp.normalImpulses[0]; if (v < 60) return;
    const ub = c.getFixtureB().getUserData() || {}, ua = c.getFixtureA().getUserData() || {};
    if (ua.wheel || ub.wheel || ua.bike || ub.bike) hitImpulse = Math.max(hitImpulse, v);
  });

  function liftPos(o, t) {
    // Hält an beiden Enden, damit man in Ruhe auf- und abfahren kann
    const c = 0.5 - 0.5 * Math.cos((t / o.T + (o.ph || 0)) * 2 * Math.PI), k = clamp((c - 0.1) / 0.8, 0, 1), s = k * k * (3 - 2 * k);
    return { x: o.x + o.dx * s, y: o.y + o.dy * s };
  }

  function crash(why) {
    if (S.crashed || S.finished) return;
    S.crashed = true; S.crashReason = why; events.push({ t: 'crash', why, x: chassis.getPosition().x, y: chassis.getPosition().y });
    jr.setMaxMotorTorque(0); jf.setMaxMotorTorque(0);
    makeRagdoll();
  }

  function makeRagdoll() {
    // Beginnt genau in der sichtbaren Haltung
    const v = rider.getLinearVelocity().clone(), w = rider.getAngularVelocity(), h = S.haltung(), u = p => V(p.x, p.y);
    const seg = (a, b, r, dens) => {
      const m = V((a.x + b.x) / 2, (a.y + b.y) / 2), l = Math.hypot(b.x - a.x, b.y - a.y);
      const bd = world.createBody({ type: 'dynamic', position: m, angle: Math.atan2(b.y - a.y, b.x - a.x), linearVelocity: V(v.x * 0.95, v.y), angularVelocity: w * 0.5, angularDamping: 1.2 });
      bd.createFixture({ shape: new P.Box(Math.max(0.05, l / 2 - 0.02), r), density: dens, friction: 0.7, restitution: 0.12, filterGroupIndex: -2 });
      return { body: bd, len: l };
    };
    const foot = u(h.foot), hand = u(h.hand), hip = u(h.hip), sh = u(h.sh), hd = u(h.hd), knee = ik(hip, foot, 0.44, 0.43, 1), elbow = ik(sh, hand, 0.31, 0.30, -1);
    const torso = seg(hip, sh, 0.12, 170);
    const head = world.createBody({ type: 'dynamic', position: hd, angle: h.ha, linearVelocity: v, angularDamping: 2 });
    head.createFixture({ shape: new P.Circle(0.15), density: 70, friction: 0.5, restitution: 0.25, filterGroupIndex: -2 });
    const ua = seg(sh, elbow, 0.05, 90), la = seg(elbow, hand, 0.045, 90), th = seg(hip, knee, 0.07, 110), shn = seg(knee, foot, 0.055, 110);
    const rj = (a, b, p, lo, hi) => world.createJoint(new P.RevoluteJoint({ enableLimit: true, lowerAngle: lo, upperAngle: hi }, a, b, p));
    rj(torso.body, head, sh, -0.5, 0.5); rj(torso.body, ua.body, sh, -2.2, 2.2); rj(ua.body, la.body, elbow, -1.2, 1.2);
    rj(torso.body, th.body, hip, -1.4, 1.4); rj(th.body, shn.body, knee, -1.3, 1.3);
    S.ragdoll = { torso, head: { body: head }, ua, la, th, sh: shn };
    world.destroyBody(rider); S.rider = null;
  }

  // ---------- Ein Schritt ----------
  let stuck = 0, groundT = 1, landed = 0;
  const slopeCache = track.slopeAt;
  S.step = function (inp) {
    S.time += DT;
    for (const o of objects) {
      if (o.t === 'lift') { const p = liftPos(o, S.time), q = o.body.getPosition(); o.body.setLinearVelocity(V((p.x - q.x) / DT, (p.y - q.y) / DT)); o.body.setAwake(true); }
      else if (o.t === 'crumble' && o.touched >= 0) { o.touched += DT; if (o.touched > o.delay && !o.fell) { o.fell = true; o.body.setType('dynamic'); o.body.setAngularVelocity((o.i % 2 ? 1 : -1) * 0.7); events.push({ t: 'crumble', x: o.x, y: o.y }); } }
    }
    while (crumbles.length) { const c = crumbles.pop(); if (c.touched < 0) c.touched = 0; }

    if (!S.crashed) {
      const gas = S.finished ? 0 : clamp(inp.gas || 0, 0, 1), brk = S.finished ? 0.7 : clamp(inp.brake || 0, 0, 1), lean = S.finished ? 0 : clamp(inp.lean || 0, -1, 1);
      S.throttle = gas; S.lean += clamp(lean - S.lean, -DT * 9, DT * 9);
      const ang = norm(chassis.getAngle()), om = chassis.getAngularVelocity();
      const v = chassis.getLinearVelocity(); const fwd = v.x * Math.cos(ang) + v.y * Math.sin(ang);
      S.speed = fwd; S.rearOn = nr > 0; S.frontOn = nf > 0;
      // Antrieb / Bremse
      const ws = -rear.getAngularVelocity() * WHEEL_R; S.slip = S.rearOn ? Math.abs(ws - fwd) : 0;
      if (brk > 0) {
        if (fwd < 0.8 && S.rearOn && !S.finished && !gas && brk > 0.5) { jr.setMotorSpeed(2.6 / WHEEL_R); jr.setMaxMotorTorque(130 * brk); jf.setMaxMotorTorque(0); }
        else { jr.setMotorSpeed(0); jr.setMaxMotorTorque(170 * brk); jf.setMotorSpeed(0); jf.setMaxMotorTorque(140 * brk); }
      } else if (gas > 0) {
        const f = clamp(1 - Math.max(0, ws) / st.top, 0, 1); jr.setMotorSpeed(-st.top / WHEEL_R);
        jr.setMaxMotorTorque(st.torque * gas * Math.min(1, f * 2.2 + 0.04)); jf.setMaxMotorTorque(0);
      } else { jr.setMotorSpeed(0); jr.setMaxMotorTorque(9); jf.setMaxMotorTorque(0); }
      // Federung: progressiv
      for (const [j, w, o] of [[jr, rear, GEO.rear], [jf, front, GEO.front]]) {
        const comp = Math.max(0, chassis.getLocalPoint(w.getPosition()).y - o.y);
        j.setSpringFrequencyHz(Math.min(13, st.susp * (1 + Math.pow(comp / 0.13, 2) * 0.9)));
      }
      // Gewicht verlagern
      const target = -S.lean * (S.lean > 0 ? 0.56 : 0.66);
      jp.setMotorSpeed(clamp((target - jp.getJointAngle()) * 14, -7, 7));
      const air = !S.rearOn && !S.frontOn;
      const I = 34 * st.mass;
      let tq = 0;
      if (air) {
        if (Math.abs(S.lean) > 0.05) tq = clamp((-S.lean * 5.1 * st.balance - om) * I * 5.5, -620 * st.balance, 620 * st.balance);
        else {
          tq = -om * I * (1.0 + assist * 1.6);
          if (assist) { const sl = slopeCache ? slopeCache(chassis.getPosition().x + v.x * 0.35) : 0; const e = norm(sl * 0.6 + 0.08 - ang); if (Math.abs(e) < 1.6) tq += e * I * 9; }
        }
      } else {
        tq = -S.lean * 190 * st.balance;
        const sl = slopeCache ? slopeCache(chassis.getPosition().x) : 0; const rel = norm(ang - sl);
        // leichter Überschlagschutz, mit Fahrhilfe deutlicher
        const lim = assist ? 0.42 : 0.85; if (rel > lim && om > -0.6 && S.lean > -0.5) tq -= (rel - lim) * (assist ? 620 : 260) + om * (assist ? 60 : 22);
        tq -= om * 7;
      }
      // Nach der Ziellinie fängt sich das Motorrad von selbst, niemand kippt nach dem Sieg noch um
      if (S.finished) tq = clamp((-norm(ang - (slopeCache ? slopeCache(chassis.getPosition().x) : 0)) * 30 - om * 9) * I, -1600, 1600);
      chassis.applyTorque(tq, true);
      if (rearIce && S.rearOn) { /* Eis: Reibung kommt aus dem Untergrund */ }
      // Figuren zählen
      if (air) { S.airTime += DT; S.rot += om * DT; groundT = 0; }
      else {
        groundT += DT;
        if (groundT > 0.12 && S.airTime > 0) {
          if (S.airTime > 0.35) {
            S.airBest = Math.max(S.airBest, S.airTime);
            const n = Math.floor((Math.abs(S.rot) + 1.1) / (2 * Math.PI));
            if (n > 0) { if (S.rot > 0) S.flipsB += n; else S.flipsF += n; events.push({ t: 'flip', n, back: S.rot > 0 }); }
            else if (S.airTime > 1.1) events.push({ t: 'air', s: S.airTime });
          }
          S.airTime = 0; S.rot = 0;
        }
      }
      if (S.rearOn && !S.frontOn && fwd > 0.8) { S.wheelie += fwd * DT; if (S.wheelie > S.wheelieBest) S.wheelieBest = S.wheelie; }
      else if (S.frontOn) { if (S.wheelie > 7) events.push({ t: 'wheelie', m: S.wheelie }); S.wheelie = 0; }
    }

    hitImpulse = 0;
    world.step(DT, 9, 4);
    if (hitImpulse > 110) events.push({ t: 'hit', v: hitImpulse });

    if (!S.crashed && !S.finished) {
      const p = chassis.getPosition(), v = chassis.getLinearVelocity();
      const stoss = beruehrt(); if (stoss) return crash(stoss);
      if (p.y < track.killAt(p.x)) return crash('Absturz');
      // liegt auf der Seite und kommt nicht mehr weg
      if (Math.abs(norm(chassis.getAngle())) > 1.75 && Math.hypot(v.x, v.y) < 1.2 && !(S.rearOn && S.frontOn)) { stuck += DT; if (stuck > 0.9) return crash('Umgekippt'); } else stuck = 0;
      track.checkpoints.forEach((c, i) => { if (i > S.cp && p.x >= c.x && Math.abs(p.y - c.y) < 7) { S.cp = i; events.push({ t: 'cp', i }); } });
      track.crystals.forEach((c, i) => { if (!S.crystals.has(i) && Math.hypot(p.x - c.x, p.y + 0.35 - c.y) < 1.15) { S.crystals.add(i); events.push({ t: 'crystal', i, x: c.x, y: c.y }); } });
      if (p.x >= track.finish.x) {
        S.finished = true; events.push({ t: 'finish' });
        // Im Ziel gibt es keinen Sturz mehr, dafür stößt der Körper wieder an und sinkt beim Umkippen nicht ein
        for (let f = rider.getFixtureList(); f; f = f.getNext()) f.setFilterData({ groupIndex: G_BIKE, categoryBits: 1, maskBits: 0xFFFF });
      }
    }
  };
  S.crash = crash;
  // Einpendeln, damit das Motorrad ruhig auf den Rädern steht
  for (let i = 0; i < 150; i++) S.step({ brake: 0.4, gas: 0 });
  Object.assign(S, { time: 0, airTime: 0, rot: 0, airBest: 0, wheelie: 0, wheelieBest: 0, flipsB: 0, flipsF: 0 }); events.length = 0; stuck = 0;
  return S;
}

// Zweigelenk: Knie / Ellbogen
export function ik(a, b, l1, l2, dir) {
  let dx = b.x - a.x, dy = b.y - a.y; let d = Math.hypot(dx, dy) || 1e-4; const m = Math.min(d, (l1 + l2) * 0.999);
  const k = clamp((l1 * l1 + m * m - l2 * l2) / (2 * m), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); dx /= d; dy /= d;
  return { x: a.x + dx * k - dy * h * dir, y: a.y + dy * k + dx * h * dir };
}
