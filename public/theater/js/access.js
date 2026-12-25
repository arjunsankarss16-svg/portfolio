// The vehicle ramp, turning area, roller door, service tunnel, trucks and restroom signs.
import * as THREE from 'three';
import { Quads, merge } from './geometry.js';
import { height } from './landscape.js';
import { LOW, ROLLER } from './layout.js';
import { NORTH, SOUTH, northX, southX, Z0, Z1, rampY, neckY, NECK, DOOR, neckW, neckE, TUNNEL, LEGS, inRamp } from './ramp.js';
import { state, inTruck } from './walk.js';
import { rbox } from './fittings.js';

const flat = P => P.map(p => [p[0], p[2]]);
const ground = (x, z) => (inRamp(x, z, .6, 0) ? rampY(z) : x > -51 && z < -78 ? neckY(x, z) : height(x, z));

export function makeRamp(M, add, live, parts) {
  // Retaining walls. side = +1 for the north wall, whose thickness runs away from the ramp
  const wall = (q, a, b, y0, ya, yb, t, side) => {           // a, b: [x, z] on the inner face
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / L * side, -(b[0] - a[0]) / L * side], A = [a[0] + n[0] * t, a[1] + n[1] * t], B = [b[0] + n[0] * t, b[1] + n[1] * t], d = a[1] + a[0];
    const face = (p, r, h) => q.quad([p[0], y0[0], p[1]], [r[0], y0[1], r[1]], [r[0], yb, r[1]], [p[0], ya, p[1]], h, [[d, y0[0]], [d + L, y0[1]], [d + L, yb], [d, ya]]);
    face(a, b, [-n[0], 0, -n[1]]); face(A, B, [n[0], 0, n[1]]);
    for (const [Y, h] of [[[ya, yb], 1], [y0, -1]]) { const P = [[a[0], Y[0], a[1]], [b[0], Y[1], b[1]], [B[0], Y[1], B[1]], [A[0], Y[0], A[1]]]; q.quad(...P, [0, h, 0], flat(P)); }
    for (const [p, r, y, yy, h] of [[a, A, y0[0], ya, -1], [b, B, y0[1], yb, 1]]) q.quad([p[0], y, p[1]], [r[0], y, r[1]], [r[0], yy, r[1]], [p[0], yy, p[1]], [(b[0] - a[0]) * h, 0, (b[1] - a[1]) * h], [[0, y], [t, y], [t, yy], [0, yy]]);
  };
  const out = new Quads(), road = new Quads(), inn = new Quads(), glow = new Quads(), rail = new Quads(), paint = new Quads();
  const cuts = [...new Set([...NORTH, ...SOUTH].map(p => p[0]).concat([-129, -80.8, TUNNEL.z0, TUNNEL.z1], Array.from({ length: 70 }, (_, i) => Z0 + i * 2)).filter(z => z >= Z0 && z <= Z1))].sort((a, b) => a - b).filter((z, i, l) => !i || z - l[i - 1] > .02);
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1], b = cuts[i], m = (a + b) / 2, fa = rampY(a), fb = rampY(b);
    for (const [f, side] of [[northX, 1], [southX, -1]]) {
      const p = [f(a), a], r = [f(b), b], top = (x, z) => Math.max(height(x + side * .6, z), rampY(z)) + .95, portal = side > 0 && m > -129 && m < -80.8, hole = side > 0 && m > TUNNEL.z0 && m < TUNNEL.z1;
      wall(out, p, r, portal ? [NECK.ceil - .1, NECK.ceil - .1] : hole ? [LOW + TUNNEL.h, LOW + TUNNEL.h] : [fa - .7, fb - .7], top(...p), top(...r), .5, side);
    }
    const P = [[southX(a), fa, a], [northX(a), fa, a], [northX(b), fb, b], [southX(b), fb, b]]; road.quad(...P, [0, 1, 0], flat(P));
    if (a > -98 && i % 3 === 0) { const c = z => (northX(z) + southX(z)) / 2, S = (z, e) => [c(z) + e, rampY(z) + .012, z], R = [S(a, -.07), S(a, .07), S(b, .07), S(b, -.07)]; paint.quad(...R, [0, 1, 0], flat(R)); }
  }
  // Neck: floor, ceiling and curved side walls, open to the ramp
  const xs = [-24.6, -27, -29, -31, -33, -35, -37, -39, -41, -43, -45, -46.6, -47.4, -48.3, -49.2, -50, -50.9], at = (x, k) => { const w = Math.max(-129.4, neckW(Math.max(-47.4, x))), e = neckE(Math.max(-50.2, x)), z = w + (e - w) * k / 12; return [Math.max(x, northX(z) - .02), z]; };
  for (let i = 1; i < xs.length; i++) {
    for (let k = 0; k < 12; k++) { const C = [at(xs[i - 1], k), at(xs[i], k), at(xs[i], k + 1), at(xs[i - 1], k + 1)]; for (const [y, h] of [[p => neckY(...p), 1], [() => NECK.ceil, -1]]) { const P = C.map(p => [p[0], y(p), p[1]]); inn.quad(...P, [0, h, 0], flat(P)); } }
    for (const [k, side] of [[0, -1], [12, 1]]) { const a = at(xs[i - 1], k), b = at(xs[i], k); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > .05) wall(inn, a, b, [neckY(...a) - .7, neckY(...b) - .7], NECK.ceil + .1, NECK.ceil + .1, .5, side); }
  }
  for (const x of [-28, -34, -40, -45.5]) for (const z of x > -36 ? [-105] : [-118, -110, -102, -95]) if (z > neckW(x) + 1 && z < neckE(x) - 1) glow.box(.2, .04, 2.4, x, NECK.ceil - .06, z);
  // Service tunnel to the exhibit level, for deliveries on foot
  const tx = northX(-29) + .1, zc = (TUNNEL.z0 + TUNNEL.z1) / 2, tl = -24.6 - tx, xc = (tx - 24.6) / 2; inn.box(tl, .5, 4.4, xc, LOW - .5, zc).box(tl, .4, 4.4, xc, LOW + TUNNEL.h, zc); for (const [z, s] of [[TUNNEL.z0, -1], [TUNNEL.z1, 1]]) inn.box(tl, TUNNEL.h, .4, xc, LOW, z + s * .2); for (let x = -28; x > tx + 2; x -= 6) glow.box(2, .04, .12, x, LOW + TUNNEL.h - .05, zc);
  // Safety stripes and rails
  for (const z of [DOOR.z0 + .15, DOOR.z1 - .15]) for (let i = 0; i < 6; i++) (i % 2 ? rail : paint).box(.8, .22, .3, DOOR.x, -14.6 + i * .22, z);
  for (const [f, s] of [[northX, 1], [southX, -1]]) for (let z = -138; z < -12; z += 2) { const y = z0 => Math.max(height(f(z0) + s * .6, z0), rampY(z0)) + .95, x = f(z) + s * .25; rail.box(.05, .75, .05, x, y(z), z); const w = f(z + 2) + s * .25, h = y(z + 2); for (const e of [.4, .72]) for (const o of [0, .04]) { rail.quad([x, y(z) + e + o, z], [w, h + e + o, z + 2], [w + .04, h + e + o, z + 2], [x + .04, y(z) + e + o, z], [0, o ? 1 : -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]); rail.quad([x + o, y(z) + e, z], [w + o, h + e, z + 2], [w + o, h + e + .04, z + 2], [x + o, y(z) + e + .04, z], [o ? 1 : -1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]); } }
  add('RP-01', out.geo(), M.concreteOut); add('RP-01', road.geo(), M.asphalt); add('RP-01', inn.geo(), M.concrete); add('RP-01', glow.geo(), M.glowIn, { shadow: false }); add('RP-01', rail.geo(), M.dark); add('RP-01', paint.geo(), M.line, { shadow: false });

  // Roller door
  const slats = new Quads(); for (let i = 0; i < 24; i++) slats.box(.09, 1 / 24 - .004, 12.8, i % 2 ? .012 : 0, -1 + i / 24, 0); slats.box(.03, 1, 12.8, .03, -1, 0); const shutter = add('LD-01', slats.geo(), M.paint); shutter.position.set(DOOR.x, DOOR.top, (DOOR.z0 + DOOR.z1) / 2);
  add('LD-01', new Quads().box(.7, .6, 12.9, DOOR.x + .7, DOOR.top - .05, (DOOR.z0 + DOOR.z1) / 2).geo(), M.steelIn);
  const setDoor = v => { ROLLER.o = v; shutter.scale.y = 4.72 * (1 - v * .95); }; setDoor(0);

  // Trucks, modelled nose towards +z
  const C = (r, h, x, y, z) => { const g = new THREE.CylinderGeometry(r, r, h, 26).toNonIndexed(); g.rotateZ(Math.PI / 2); return g.translate(x, y, z); }, plain = g => (g.index ? g.toNonIndexed() : g), B = (...a) => plain(rbox(...a));
  const truck = () => {
    const g = new THREE.Group(), put = (l, m) => add('RP-01', merge(l), m, { parent: g }); parts['RP-01'].node.add(g); g.rotation.order = 'YXZ';
    const dark = [B(.9, .3, 8.6, .02, 0, .82, -.1), B(2.12, .78, .06, .02, 0, 2.12, 4.93, -.06), B(2.3, .28, .3, .05, 0, .55, 4.88), B(1.5, .5, .05, .02, 0, 1.2, 4.96)], steel = [B(2.46, .08, .06, .01, 0, 1.12, -4.52), B(.05, 2.3, .03, .005, -.03, 2.4, -4.52)];
    for (const s of [-1, 1]) { dark.push(B(.05, .62, .8, .02, s * 1.2, 2.1, 4.15), B(.16, .42, .2, .05, s * 1.42, 2.15, 4.75), B(.06, .55, 3.2, .02, s * 1.18, .78, .7)); for (const z of [3.7, -2.1, -3.2]) { dark.push(C(.49, .3, s * 1.05, .49, z)); steel.push(C(.25, .32, s * 1.05, .49, z)); } steel.push(B(.03, .04, .3, .01, s * 1.22, 1.72, 3.9)); }
    put([B(2.5, 2.65, 7.6, .04, 0, 2.5, -.7)], M.truckBox); put([B(2.4, 2.25, 1.75, .24, 0, 1.68, 4.05), B(2.3, .7, 1.2, .3, 0, 3.05, 3.75)], M.truckCab); put(dark, M.dark); put(steel, M.steelIn);
    put([-1, 1].map(s => B(.36, .16, .04, .03, s * .88, .92, 4.99)), M.glow); put([-1, 1].map(s => B(.3, .12, .03, .02, s * .95, .95, -4.54)), M.tail); return g;
  };
  const place = (g, s, x, z, ry) => { const f = ground(x + Math.sin(ry) * 3.7, z + Math.cos(ry) * 3.7), b = ground(x - Math.sin(ry) * 2.7, z - Math.cos(ry) * 2.7), y = b + (f - b) * 2.7 / 6.4; g.position.set(x, y, z); g.rotation.set(Math.atan2(b - f, 6.4), ry, 0); Object.assign(s, { on: true, x, y, z, ry }); };
  const s0 = {}, s1 = {}; state.trucks.push(s0, s1); place(truck(), s0, 2.6, -108.7, -Math.PI / 2); const g1 = truck(); place(g1, s1, 2.6, -104.3, -Math.PI / 2);
  const legs = LEGS.map(l => { const c = new THREE.CatmullRomCurve3(l.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 600; const L = c.getLength(); return { ...l, c, L, T: L / l.v }; });
  const T = live.truck = { leg: -1, t: 0, wait: 22, away: false, blocked: false, call: () => { if (T.leg < 0) T.wait = Math.min(T.wait, .1); }, state: s1 };
  const pose = () => { const l = legs[T.leg], e = Math.min(1, T.t), k = .06, u = e < k ? e * e / (2 * k) : e > 1 - k ? 1 - k - (1 - e) ** 2 / (2 * k) : e - k / 2, p = l.c.getPointAt(Math.min(1, u / (1 - k))), d = l.c.getTangentAt(Math.min(1, u / (1 - k))); place(g1, s1, p.x, p.z, Math.atan2(d.x * l.dir, d.z * l.dir)); };
  // Runs while someone is walking. me: visitor position
  live.traffic = (dt, me) => {
    const near = me.y < -13 && Math.hypot(me.x - DOOR.x, me.z + 105) < 9, s = s1, want = near || (s.on && ((T.leg < 0 && T.wait < 4) || (T.leg === 0 && s.x > -38) || T.leg === 2)) ? 1 : 0; let moved = false;
    ROLLER.want = want; if (ROLLER.o !== want) { setDoor(want > ROLLER.o ? Math.min(1, ROLLER.o + dt * .4) : Math.max(0, ROLLER.o - dt * .3)); moved = true; }
    if (T.leg < 0) { T.wait -= dt; if (T.wait <= 0) { if (T.away) { T.away = false; T.leg = 1; T.t = 0; } else if (ROLLER.o === 1) { T.leg = 0; T.t = 0; } } return moved; }
    T.blocked = inTruck(s, me.x, me.z, me.y, 1, legs[T.leg].dir > 0 ? 4.5 : 1) || (legs[T.leg].dir < 0 && inTruck({ ...s, x: s.x - Math.sin(s.ry) * 3, z: s.z - Math.cos(s.ry) * 3 }, me.x, me.z, me.y, .9)); if (T.blocked) return moved;
    if (T.leg === 2 && ROLLER.o < .95 && Math.hypot(s.x - DOOR.x, s.z + 104) < 10) return true;
    T.t += dt / legs[T.leg].T; pose(); g1.visible = true;
    if (T.t >= 1) { if (T.leg === 0) { T.leg = -1; T.away = true; T.wait = 7; s.on = false; g1.visible = false; } else if (T.leg === 1) { T.leg = 2; T.t = 0; } else { T.leg = -1; T.wait = 30; } }
    return true;
  };

  // Restroom signs: one beside each entrance and a pointer in the passage
  const sign = (text, arrow, w, h, x, y, z, ry) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d'); g.fillStyle = '#10213f'; g.fillRect(0, 0, 512, c.height); g.fillStyle = '#f7f4ee'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fig = (fx, woman) => { g.beginPath(); g.arc(fx, 70, 24, 0, 7); g.fill(); g.beginPath(); if (woman) { g.moveTo(fx - 18, 104); g.lineTo(fx + 18, 104); g.lineTo(fx + 50, 220); g.lineTo(fx - 50, 220); } else g.roundRect(fx - 32, 104, 64, 100, 16); g.fill(); g.fillRect(fx - 22, 196, 18, 90); g.fillRect(fx + 4, 196, 18, 90); };
    if (arrow) { g.font = '600 62px "Inter Tight", system-ui, sans-serif'; g.fillText(arrow > 0 ? 'Restrooms  →' : '←  Restrooms', 256, c.height / 2); } else { fig(256, text === 'Women'); g.font = '600 84px "Inter Tight", system-ui, sans-serif'; g.fillText(text, 256, 380); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshBasicMaterial({ map: t }); const p = new THREE.PlaneGeometry(w, h).toNonIndexed(); p.rotateY(ry); p.translate(x, y, z); add('RM-01', p, m, { shadow: false });
  };
  for (const s of [1, -1]) { sign(s > 0 ? 'Men' : 'Women', 0, .42, .4, (14.05 - 1.1) * s, LOW + 1.6, -27.47, Math.PI); sign('', -s, 1.5, .3, 7.53 * s, LOW + 2.1, -25, -s * Math.PI / 2); }
}
