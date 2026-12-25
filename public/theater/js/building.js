// The building itself. Plan centre = middle of the glass cylinder, y = 0 at lobby floor,
// auditorium runs towards -z. Every mesh belongs to one entry in parts.js.
import * as THREE from 'three';
import { Quads, arc, circle, D } from './geometry.js';
import { PARTS } from './parts.js';
import { xray } from './materials.js';
import { makeFitout } from './fitout.js';
import { seatGeometry, makeFittings } from './fittings.js';

import { makeRamp } from './access.js';
import { bayY, DOCK } from './ramp.js';
import { LOW, STAGE, CAT, PLANT, CEIL, SLAB, Y, STAIR, stairY, LIFTS, FAN, rowR, rowP, rowY, CROSS, wallX, wallHalf, WALLS, ARCS, WELLS, DOORS, TABLES, TR, E } from './layout.js';

const N44 = 360 / 44;
const yTop = r => 8.35 - 1.19 * Math.pow(Math.abs(r) / 23.5, 2.2);
const yBot = r => (r < 20.9 ? 6.94 - .24 * Math.pow(r / 20.9, 2) : 6.7 + .4 * Math.pow((r - 20.9) / 2.6, 1.5));

// One roof segment (or the hub): top surface, underside and closed sides.
function roofPiece(r0, r1, half, top) {
  const q = new Quads(), nr = 16, na = half > 100 ? 64 : 5, full = half > 100, g = r => (full ? 0 : .014 / r);
  const pt = (r, k, y) => { const a = (-half + 2 * half * k / na) * D, b = a + (k === 0 ? g(r) : k === na ? -g(r) : 0); return [r * Math.cos(b), y, r * Math.sin(b)]; };
  const nm = (r, k, f, s) => { const e = .01, d = (f(r + e) - f(r - e)) / (2 * e), a = (-half + 2 * half * k / na) * D, l = Math.hypot(1, d); return [-d * Math.cos(a) / l * s, s / l, -d * Math.sin(a) / l * s]; };
  const uv = v => [v[0], v[2]], f = top ? yTop : yBot, s = top ? 1 : -1;
  for (let i = 0; i < nr; i++) {
    const a = Math.max(.001, r0 + (r1 - r0) * i / nr), b = r0 + (r1 - r0) * (i + 1) / nr;
    for (let k = 0; k < na; k++) { const P = [pt(a, k, f(a)), pt(b, k, f(b)), pt(b, k + 1, f(b)), pt(a, k + 1, f(a))]; q.quad(...P, [0, s, 0], P.map(uv), [nm(a, k, f, s), nm(b, k, f, s), nm(b, k + 1, f, s), nm(a, k + 1, f, s)]); }
    if (top && !full) for (const k of [0, na]) { const P = [pt(a, k, yBot(a)), pt(b, k, yBot(b)), pt(b, k, yTop(b)), pt(a, k, yTop(a))], t = (k ? half : -half) * D, h = k ? 1 : -1; q.quad(...P, [-Math.sin(t) * h, 0, Math.cos(t) * h], P.map(uv)); }
  }
  if (top) for (const [r, sg] of full ? [[r1, 1]] : [[r1, 1], [r0, -1]]) for (let k = 0; k < na; k++) { const P = [pt(r, k, yBot(r)), pt(r, k + 1, yBot(r)), pt(r, k + 1, yTop(r)), pt(r, k, yTop(r))]; q.quad(...P, [P[0][0] * sg, 0, P[0][2] * sg], P.map(uv)); }
  return q.geo();
}

export function makeBuilding(M) {
  const root = new THREE.Group(), parts = {}, live = {};
  for (const id in PARTS) { const g = new THREE.Group(); g.name = id; root.add(g); parts[id] = { id, ...PARTS[id], node: g, meshes: [] }; }
  const xm = {};
  const reg = (id, m) => { const p = parts[id]; m.userData.part = id; m.userData.base = m.material; m.userData.x = xm[p.col] ||= xray(p.col, id === 'AU-02' ? .3 : id === 'GL-01' ? .6 : 1); p.meshes.push(m); return m; };
  const add = (id, geo, mat, { shadow = true, parent } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; (parent || parts[id].node).add(m); return reg(id, m); };
  const inst = (id, geo, mat, n, shadow = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; parts[id].node.add(m); return reg(id, m); };
  const Q = () => new Quads(), o = new THREE.Object3D();

  // Roof
  const segs = [inst('RF-01', roofPiece(2.25, 23.5, N44 / 2, true), M.carbon, 44), inst('RF-01', roofPiece(2.25, 23.5, N44 / 2, false), M.soffit, 44, false)];
  live.petals = d => { for (let i = 0; i < 44; i++) { const a = i * N44 * D; o.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); o.rotation.set(0, -a, 0); o.scale.set(1, 1, 1); o.updateMatrix(); segs.forEach(s => s.setMatrixAt(i, o.matrix)); } segs.forEach(s => { s.instanceMatrix.needsUpdate = true; s.computeBoundingSphere(); }); };
  live.petals(0);
  add('RF-02', roofPiece(0, 2.22, 180, true), M.carbon); add('RF-02', roofPiece(0, 2.22, 180, false), M.soffit, { shadow: false });
  // Dark gasket behind the panel seams
  const gasket = roofPiece(2, 23.42, 180, false); gasket.translate(0, .035, 0); const gm = M.silicone.clone(); gm.shadowSide = THREE.DoubleSide; add('RF-01', gasket, gm, { shadow: true });
  const rings = Q(); for (const r of [5.4, 9.6, 13.8, 17.8]) rings.sector({ r0: r - .055, r1: r + .055, y0: yBot(r) - .03, y1: yBot(r) - .004, n: 128 });
  add('RF-03', rings.geo(), M.glow, { shadow: false });

  // Glass wall: 44 curved panels, two of them slide open as entrances
  const panel = Q().sector({ r0: 20.5, r1: 20.55, a0: -N44 / 2 + .045, a1: N44 / 2 - .045, y0: .03, y1: 6.7, n: 6 }).geo();
  const wall = inst('GL-01', panel, M.glass, 44, false); wall.renderOrder = 3;
  live.panel = (i, t) => { const door = [10, 12, 32, 34].indexOf(i); o.position.set(0, 0, 0); o.rotation.set(0, -(i + (door < 0 ? 0 : [-.97, .97][door % 2] * t)) * N44 * D, 0); o.scale.setScalar(1); if (door >= 0) o.scale.set(1.006, 1, 1.006); o.updateMatrix(); wall.setMatrixAt(i, o.matrix); wall.instanceMatrix.needsUpdate = true; }; for (let i = 0; i < 44; i++) live.panel(i, 0);
  live.entry = (k, t) => live.panel([10, 12, 32, 34][k], t);
  add('GL-01', Q().sector({ r0: 20.36, r1: 20.72, y0: .001, y1: .03, n: 132 }).sector({ r0: 20.42, r1: 20.64, y0: 6.64, y1: 6.71, n: 132 }).geo(), M.steel);
  const joint = inst('GL-02', new THREE.BoxGeometry(.055, 6.66, .03).translate(20.525, 3.36, 0).toNonIndexed(), M.silicone, 44), pipe = inst('GL-02', new THREE.CylinderGeometry(.011, .011, 6.6, 8).translate(20.485, 3.36, 0).toNonIndexed(), M.conduit, 44, false);
  for (let i = 0; i < 44; i++) { o.position.set(0, 0, 0); o.scale.setScalar(1); o.rotation.set(0, -(i + .5) * N44 * D, 0); o.updateMatrix(); joint.setMatrixAt(i, o.matrix); pipe.setMatrixAt(i, o.matrix); }

  // Lobby floor and terrace
  const holes = LIFTS.map(l => circle(l.r + .1, 48, l.x, l.z)), S = STAIR, sweep = S.top - S.end;
  const lf = Q().prism(circle(S.open, 128), -.5, 0, holes);
  lf.sector({ r0: S.open, r1: 19.4, a0: S.top + .05, a1: 180 - S.top - .05, y0: -.5, y1: 0 }).sector({ r0: S.open, r1: 19.4, a0: 180 - S.end, a1: 360 + S.end, y0: -.5, y1: 0 }).sector({ r0: 19.4, r1: 20.94, y0: -.5, y1: 0, n: 132 });
  add('FL-01', lf.geo(), M.floor);
  const tr = Q(); for (let i = 0; i < 44; i++) tr.sector({ r0: 20.96, r1: 23.46, a0: i * N44 + .02, a1: (i + 1) * N44 - .02, y0: -.45, y1: -.015, n: 3 }).sector({ r0: 23.48, r1: 26, a0: (i + .5) * N44 + .02, a1: (i + 1.5) * N44 - .02, y0: -.45, y1: -.015, n: 3 });
  add('FL-02', tr.geo(), M.paving);

  // Stairs: four flights and three landings each side, solid stone below, handrail carved into the outer wall
  for (const [id, k] of [['ST-01', 1], ['ST-02', -1]]) {
    const A = a => (k > 0 ? a : 180 - a), st = Q(), wl = Q(), gl = Q(), rl = Q(), f = t => stairY(S.end + sweep * t);
    S.flights.forEach(([p, q], j) => { for (let i = 0; i < S.n; i++) { const h = LOW / 4 * (j + (i + 1) / S.n), a = p - (p - q) * i / S.n; if (h > LOW + .01) st.sector({ r0: S.r0, r1: S.r1, a0: A(a - (p - q) / S.n), a1: A(a), y0: LOW, y1: h, n: 1 }); } const nx = S.flights[j + 1]; if (nx) st.sector({ r0: S.r0, r1: S.r1, a0: A(nx[0]), a1: A(q), y0: LOW, y1: LOW / 4 * (j + 1), n: 4 }); });
    const sw = (r0, r1, y0, y1) => wl.sector({ r0, r1, a0: A(S.end), a1: A(S.top), y0, y1, n: 80 });
    sw(19.4, 20.4, LOW, t => f(t) + .84); sw(19.52, 20.4, t => f(t) + .84, t => f(t) + 1.02); sw(19.4, 20.4, t => f(t) + 1.02, t => Math.max(f(t) + 1.03, -.5));
    wl.sector({ r0: S.r0, r1: 20.4, a0: A(S.top + .05), a1: A(S.top + 1.2), y0: LOW, y1: -.5, n: 1 });
    rl.sector({ r0: 19.42, r1: 19.47, a0: A(S.end), a1: A(S.top), y0: t => f(t) + .9, y1: t => f(t) + .95, n: 80 });
    gl.sector({ r0: S.r0 + .03, r1: S.r0 + .054, a0: A(S.end), a1: A(S.top), y0: t => f(t) + .02, y1: t => f(t) + 1.02, n: 80 }); rl.sector({ r0: S.r0 + .015, r1: S.r0 + .07, a0: A(S.end), a1: A(S.top), y0: t => f(t) + 1.02, y1: t => f(t) + 1.06, n: 80 });
    const gb = (r, a0, a1) => { gl.sector({ r0: r, r1: r + .024, a0: A(a0), a1: A(a1), y0: .005, y1: 1.05, n: 40 }); rl.sector({ r0: r - .012, r1: r + .036, a0: A(a0), a1: A(a1), y0: 1.05, y1: 1.085, n: 40 }); };
    gb(S.open - .06, S.end, 44); gb(19.44, S.end, S.top); gl.sector({ r0: S.open - .06, r1: 19.46, a0: A(S.end - .1), a1: A(S.end), y0: .005, y1: 1.05, n: 1 });
    add(id, st.geo(), M.stone); add(id, wl.geo(), M.stoneIn); add(id, rl.geo(), M.steelIn, { shadow: false }); add(id, gl.geo(), M.glassIn, { shadow: false }).renderOrder = 4;
  }

  // Two lifts: fixed glass shaft, helical rails, doors at both levels, and a car that turns as it travels
  const half = 27, DH = 2.35, up = 3; live.cars = []; live.doors = [];
  LIFTS.forEach((L, j) => {
    const id = ['LF-01', 'LF-02'][j], ring = (q, y0, y1, a0 = 0, a1 = 360) => q.sector({ r0: L.r, r1: L.r + .03, a0, a1, y0, y1, n: 48, cx: L.x, cz: L.z });
    add(id, ring(ring(ring(ring(Q(), DH, up), .005, DH, L.up + half, L.up + 360 - half), LOW + DH, -.51), LOW, LOW + DH, L.down + half, L.down + 360 - half).geo(), M.glassIn, { shadow: false }).renderOrder = 4;
    live.doors.push([[LOW, L.down], [0, L.up]].map(([y, c]) => [-1, 1].map(k => { const g = new THREE.Group(); g.position.set(L.x, 0, L.z); parts[id].node.add(g); const lo = c + (k < 0 ? -half : .3), hi = c + (k < 0 ? -.3 : half); add(id, Q().sector({ r0: L.r + .045, r1: L.r + .07, a0: lo, a1: hi, y0: y + .02, y1: y + DH, n: 12 }).geo(), M.glassIn, { parent: g, shadow: false }).renderOrder = 5; const e = k < 0 ? hi : lo; add(id, Q().sector({ r0: L.r + .035, r1: L.r + .08, a0: e - .6, a1: e + .6, y0: y + .02, y1: y + DH, n: 1 }).geo(), M.steel, { parent: g, shadow: false }); return g; })));
    const post = Q(); for (const [y, c] of [[0, L.up], [LOW, L.down]]) { const a = (c + 46) * D, r = L.r + .4; post.box(.12, 1.05, .05, L.x + Math.cos(a) * r, y, L.z + Math.sin(a) * r, Math.PI / 2 - a); } add(id, post.geo(), M.steel);
    const rails = Q(); for (const s of [0, 180]) rails.sector({ r0: 1.22, r1: 1.29, a0: s + 95, a1: s + 95 - 171 * L.turn, y0: t => LOW + .1 - t * LOW, y1: t => LOW + .24 - t * LOW, n: 64, cx: L.x, cz: L.z });
    rails.sector({ r0: L.r - .04, r1: L.r + .07, y0: up, y1: up + .08, n: 48, cx: L.x, cz: L.z }).sector({ r0: L.r - .02, r1: L.r + .1, y0: .001, y1: .02, n: 48, cx: L.x, cz: L.z }); add(id, rails.geo(), M.steel);
    const car = new THREE.Group(); car.position.set(L.x, 0, L.z); parts[id].node.add(car); live.cars.push(car); const o0 = L.up;
    add(id, Q().sector({ r1: 1.19, y0: -.16, y1: -.02, n: 48 }).geo(), M.steel, { parent: car }); add(id, Q().sector({ r1: 1.15, y0: -.02, y1: 0, n: 48 }).geo(), M.floorIn, { parent: car });
    add(id, Q().sector({ r0: 1.16, r1: 1.19, a0: o0 + 36, a1: o0 + 324, y0: 0, y1: 2.25, n: 48 }).geo(), M.glassIn, { parent: car, shadow: false }).renderOrder = 4;
    add(id, Q().sector({ r0: 1.1, r1: 1.2, y0: 2.25, y1: 2.33, n: 48 }).geo(), M.steel, { parent: car }); add(id, Q().sector({ r0: .96, r1: 1.02, y0: 2.26, y1: 2.29, n: 48 }).geo(), M.glowIn, { parent: car, shadow: false });
    const pa = (o0 + 52) * D, px = Math.cos(pa) * 1.1, pz = Math.sin(pa) * 1.1; add(id, Q().box(.16, .34, .02, px, .98, pz, Math.PI / 2 - pa).geo(), M.steel, { parent: car, shadow: false }); add(id, Q().box(.035, .035, .03, px, 1.2, pz, Math.PI / 2 - pa).box(.035, .035, .03, px, 1.08, pz, Math.PI / 2 - pa).geo(), M.glowIn, { parent: car, shadow: false });
  });
  live.door = (k, lvl, d) => live.doors[k][lvl].forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * d * (half - .5) * D; });
  live.lift = (k, t) => { live.cars[k].position.y = LOW * (1 - t); live.cars[k].rotation.y = -171 * D * (1 - t) * LIFTS[k].turn; }; live.lift(0, 1); live.lift(1, 1);

  // Walls, straight and curved, straight from the layout. Levels decide which part they belong to.
  const cz = FAN.z, mats = {}, bag = (id, m) => (mats[id + '|' + m] ||= { id, m, q: Q() }).q;
  for (const wl of WALLS) {
    const [x0, z0] = wl.a, dx = wl.b[0] - x0, dz = wl.b[1] - z0, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz * wl.t / 2, nz = ux * wl.t / 2, shell = wl.t === .7;
    const id = shell ? 'SH-01' : wl.y0 >= CAT ? 'UP-01' : wl.y0 < LOW - .1 ? 'BS-01' : 'RM-01', q = bag(id, shell || wl.t >= .5 || wl.y0 < LOW - .1 ? 'concrete' : 'plaster');
    const seg = (s, e, y0, y1) => { if (e - s > .01 && y1 - y0 > .01) q.prism([[x0 + ux * s + nx, z0 + uz * s + nz], [x0 + ux * e + nx, z0 + uz * e + nz], [x0 + ux * e - nx, z0 + uz * e - nz], [x0 + ux * s - nx, z0 + uz * s - nz]], y0, y1); };
    let p = 0; for (const [c, w, kind] of [...wl.doors].sort((a, b) => a[0] - b[0])) {
      const s = c - w / 2, e = c + w / 2, door = wl.doors.find(d => d[0] === c), f = kind === 'low' ? STAGE : door[3] ?? wl.y0, h = door[4] || (w > 1.7 ? 2.7 : 2.2); seg(p, s, wl.y0, wl.y1); seg(s, e, wl.y0, f); const up2 = wl.doors.find(d => d[0] === c).at.length > 1; if (up2) { seg(s, e, f + h, LOW); seg(s, e, LOW + h, wl.y1); } else seg(s, e, f + h, wl.y1); p = e;
      const at = wl.doors.find(d => d[0] === c).at, ys = kind === 'gap' ? [f] : at.map(d => d.y);
      for (const y of ys) { const fr = bag(id, 'steelIn'), T = 1 + .04 / wl.t, bx = (s0, s1, y0, y1) => fr.prism([[x0 + ux * s0 + nx * T, z0 + uz * s0 + nz * T], [x0 + ux * s1 + nx * T, z0 + uz * s1 + nz * T], [x0 + ux * s1 - nx * T, z0 + uz * s1 - nz * T], [x0 + ux * s0 - nx * T, z0 + uz * s0 - nz * T]], y0, y1); bx(s, s + .05, y, y + h); bx(e - .05, e, y, y + h); bx(s, e, y + h - .05, y + h); }
    }
    seg(p, L, wl.y0, wl.y1);
  }
  for (const c of ARCS) {
    const id = c.cz ? 'AU-04' : c.r0 < 19 ? 'DM-01' : c.r0 === 19.4 ? 'FY-01' : 'RM-01', q = bag(id, c.cz ? 'concrete' : 'stoneIn'), s = (a0, a1, y0, y1) => q.sector({ r0: c.r0, r1: c.r1, a0, a1, y0, y1, cz: c.cz || 0 });
    if (!c.glass) { s(c.a0, c.a1, c.y0, c.y1); continue; } const [g0, g1] = c.glass; s(c.a0, g0, c.y0, c.y1); s(g1, c.a1, c.y0, c.y1); s(g0, g1, c.y0, LOW + 1); s(g0, g1, LOW + 2.4, c.y1); add('AU-04', Q().sector({ r0: c.r0 + .2, r1: c.r0 + .23, a0: g0, a1: g1, y0: LOW + 1, y1: LOW + 2.4, cz }).geo(), M.glassIn, { shadow: false }).renderOrder = 4;
  }
  // Door leaves: one instanced mesh per finish, each leaf hinged at the frame
  for (const metal of [false, true]) {
    const list = DOORS.filter(d => d.metal === metal), leaves = list.flatMap(d => (d.w > 1.3 ? [1, -1] : [1]).map(sg => ({ d, sg, lw: (d.w - .12) / (d.w > 1.3 ? 2 : 1) }))), body = new THREE.BoxGeometry(1, 1, .05).translate(.5, .5, 0).toNonIndexed(), grip = Q().box(.03, .5, .16, 0, 0, 0).geo();
    const a = inst('RM-01', body, metal ? M.paint : M.oak, leaves.length, false), b = inst('RM-01', grip, M.steelIn, leaves.length, false);
    leaves.forEach((l, i) => { l.set = () => { const { d, sg, lw } = l, hx = d.x - d.ux * sg * (d.w / 2 - .06), hz = d.z - d.uz * sg * (d.w / 2 - .06), t = d.o * d.o * (3 - 2 * d.o), ry = Math.atan2(-d.uz * sg, d.ux * sg) + sg * t * 1.5; o.position.set(hx, d.y + .012, hz); o.rotation.set(0, ry, 0); o.scale.set(lw, d.h - .08, 1); o.updateMatrix(); a.setMatrixAt(i, o.matrix); a.instanceMatrix.needsUpdate = true; o.position.set(hx + Math.cos(ry) * (lw - .09), d.y + .85, hz - Math.sin(ry) * (lw - .09)); o.scale.setScalar(1); o.updateMatrix(); b.setMatrixAt(i, o.matrix); b.instanceMatrix.needsUpdate = true; }; l.set(); (l.d.leaves ||= []).push(l); });
  }
  bag('AU-04', 'concrete').sector({ r0: FAN.back, r1: FAN.back + .5, a0: 79.9, a1: 100.1, y0: PLANT, y1: LOW - .4, cz }).sector({ r0: FAN.back, r1: FAN.back + .5, a0: 79.9, a1: 100.1, y0: LOW + 3.5, y1: SLAB, cz });
  for (const k in mats) add(mats[k].id, mats[k].q.geo(), M[mats[k].m], { shadow: false });
  add('AU-04', Q().sector({ r0: FAN.back + .2, r1: FAN.back + .23, a0: 80, a1: 86.5, y0: LOW, y1: LOW + 3.4, cz }).sector({ r0: FAN.back + .2, r1: FAN.back + .23, a0: 93.5, a1: 100, y0: LOW, y1: LOW + 3.4, cz }).geo(), M.glassIn, { shadow: false }).renderOrder = 4;

  // Floors of the exhibit level, with the back corridors either side of the stage
  const fl = Q(), h0 = 28, rim = arc(FAN.back + .02, 90 - h0, 90 + h0, 40, 0, cz), east = [...rim, [-E.x, rim[40][1]], [-E.x, E.east], [E.x, E.east], [E.x, rim[0][1]]]; fl.prism(east, LOW - .45, LOW);
  const bf = Q(), up1 = Q(); for (const s of [1, -1]) { const side = [[s * E.x, rim[0][1]], [s * (wallX(-39.4) + .5), rim[0][1]], [s * 8.75, -63.6], [s * 7.2, -67.3], [s * 14.3, -67.3], [s * 14.3, -82.9], [s * E.x, -82.9]]; bf.prism(side, LOW - .35, LOW); bf.prism([[s * 14.3, -82.9], [s * 16.7, -82.9], [s * 16.7, -86.1], [s * 14.3, -86.1]], LOW - .35, LOW).prism([[s * 14.3, -86.1], [s * E.x, -86.1], [s * E.x, -98], [s * 14.3, -98]], LOW - .35, LOW); }
  add('FY-01', fl.geo(), M.floorIn); add('RM-01', bf.geo(), M.plaster, { shadow: false });
  const fc = Q().prism(circle(S.open, 128), CEIL, CEIL + .25, holes).sector({ r0: S.open, r1: 17.5, a0: 56, a1: 124, y0: CEIL, y1: CEIL + .25 }).sector({ r0: S.open, r1: 19.4, a0: 228, a1: 312, y0: CEIL, y1: CEIL + .25 }).prism([[-7.55, -17.8], [7.55, -17.8], [7.55, -27.3], [-7.55, -27.3]], LOW + 3.55, LOW + 3.8).prism([[-E.x, -27.3], [E.x, -27.3], [E.x, -30.7], [-E.x, -30.7]], LOW + 3.55, LOW + 3.8).prism([[-7.6, -30.7], [7.6, -30.7], [7.6, -35], [-7.6, -35]], LOW + 3.55, LOW + 3.8);
  add('FY-01', fc.geo(), M.soffitIn || M.stoneIn, { shadow: false });
  const fg = Q(); for (const r of [4.6, 8.4, 12]) fg.sector({ r0: r - .05, r1: r + .05, y0: CEIL - .03, y1: CEIL - .002, n: 128 }); for (const z of [-20.5, -24.5, -29, -33]) fg.box(z === -29 ? 40 : 11, .02, .08, 0, LOW + 3.53, z); add('FY-01', fg.geo(), M.glowIn, { shadow: false });

  // Upper support level, with a slab over the meeting rooms
  up1.prism([[-21.2, 31], [-13.4, 31], [-13.4, 27], [-20, 27], [-20, 31], [-21.2, 31]].slice(0, 0).concat([[-13.4, 31], [-13.4, 26.95], [-21.35, 26.95], [-21.35, 15], ...arc(17.8, 122, 58, 24).map(p => p), [21.35, 15], [21.35, 26.95], [13.4, 26.95], [13.4, 31]]), CAT - .2, CAT);
  for (const s of [1, -1]) up1.prism([[s * 20.2, 26.95], [s * 21.35, 26.95], [s * 21.35, 31], [s * 20.2, 31]], CAT - .2, CAT); add('UP-01', up1.geo(), M.concrete, { shadow: false });

  // Stairs between the back-of-house levels
  const ws = Q(); for (const w of WELLS) { const s = Math.sign(w.x1 - w.x0), L = Math.abs(w.x1 - w.x0), m = (w.z0 + w.z1) / 2, X = u => w.x0 + u * s, slab = (u0, u1, z0, z1, y, t = .16) => ws.prism([[X(u0), z0], [X(u1), z0], [X(u1), z1], [X(u0), z1]], y - t, y); w.ys.forEach((hi, i) => { slab(-.2, 1, w.z0, w.z1, hi); const lo = w.ys[i + 1]; if (lo === undefined) return; const n = Math.round((hi - lo) / 2 / .172), mid = (hi + lo) / 2; slab(L - 1.2, L, w.z0, w.z1, mid); for (let j = 0; j < n; j++) { const a = 1 + (L - 2.2) * j / n, b = 1 + (L - 2.2) * (j + 1) / n; slab(a, b, w.z0, m - .06, hi + (mid - hi) * (j + 1) / n, .24); slab(a, b, m + .06, w.z1, lo + (mid - lo) * (j + 1) / n, .24); } }); }
  add('BS-01', ws.geo(), M.concrete, { shadow: false });

  // Buried roof over everything outside the round lobby
  const lid = Q().prism([[-24.95, E.dock - .7], [24.95, E.dock - .7], [24.95, 34.2], [-24.95, 34.2]], SLAB, -.86, [circle(20.42, 96)]); add('RS-01', lid.geo(), M.concrete);

  // Retractable wall in two leaves, 47 ft radius, in front of the hands-on area
  const leaves = [1, -1].map(s => { const g = new THREE.Group(); parts['DW-01'].node.add(g); add('DW-01', Q().sector({ r0: 12.64, r1: 13.2, a0: s > 0 ? 35 : 90.03, a1: s > 0 ? 89.97 : 145, y0: LOW + .02, y1: CEIL - .04, n: 28 }).geo(), M.stoneIn, { parent: g, shadow: false }); return g; });
  live.wall = t => leaves.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * 54 * D * t; }); live.wall(0);
  const dg = Q(), dt = Q(); dg.sector({ r0: 15.5, r1: 15.62, a0: 58, a1: 122, y0: CEIL - .03, y1: CEIL - .002 }); add('DM-01', dg.geo(), M.glowIn, { shadow: false });
  for (const a of TABLES) { const x = TR * Math.cos(a), z = TR * Math.sin(a), ry = Math.PI / 2 - a; dt.box(1.1, .07, 2.6, x, LOW + .84, z, ry); for (const e of [-1, 1]) dt.box(.9, .84, .08, x + Math.cos(a) * e, LOW, z + Math.sin(a) * e, ry); }
  add('DM-01', dt.geo(), M.table);

  // Auditorium: ceiling, rake, walls
  const hb = wallHalf(FAN.back), plan = [...arc(FAN.back, 90 - hb, 90 + hb, 40, 0, cz), [-wallX(-66.9), -66.9], [wallX(-66.9), -66.9]];
  add('AU-01', Q().prism(plan, LOW + 3.64, LOW + 3.8).geo(), M.dark, { shadow: false });
  const ag = Q(); [18, 23, 28, 33, 38].forEach(r => { const h = wallHalf(r) - 3; ag.sector({ r0: r - .05, r1: r + .05, a0: 90 - h, a1: 90 + h, y0: LOW + 3.6, y1: LOW + 3.638, cz }); }); add('AU-01', ag.geo(), M.glowIn, { shadow: false });
  const cw = Q(); for (const r of [20.5, 26, 31.5, 37]) { const h = wallHalf(r) - 2; cw.sector({ r0: r - .5, r1: r + .5, a0: 90 - h, a1: 90 + h, y0: CAT + .1, y1: CAT + .16, cz }); for (const e of [-.5, .5]) for (const y of [.65, 1.15]) cw.sector({ r0: r + e - .02, r1: r + e + .02, a0: 90 - h, a1: 90 + h, y0: CAT + y, y1: CAT + y + .04, cz }); } for (const x of [-4, 4]) cw.box(.9, .06, 20, x, CAT + .1, cz + 29); add('AU-01', cw.geo(), M.steel, { shadow: false });
  const rk = Q(), sp = Q(), cl = Q(), un = Q(), hw = r => wallHalf(r);
  for (let i = 0; i < FAN.rows; i++) {
    const r = rowR(i), p = rowP(i), h = hw(r + p); rk.sector({ r0: r, r1: r + p, a0: 90 - h, a1: 90 + h, y0: rowY(i) - .42, y1: rowY(i), cz, n: 36 }); un.sector({ r0: r, r1: r + p, a0: 90 - h, a1: 90 + h, y0: rowY(i) - .46, y1: rowY(i) - .425, cz, n: 36 }); const st = i < 10 ? .1 : .195;
    for (const a of FAN.aisles) { const w = FAN.aisleW / 2 / r / D; sp.sector({ r0: r + p / 2, r1: r + p - .004, a0: 90 + a - w, a1: 90 + a + w, y0: rowY(i) + .002, y1: rowY(i) + st, cz, n: 3 }); }
    for (const s of [1, -1]) { const e = 90 + s * h; sp.sector({ r0: r + p / 2, r1: r + p - .004, a0: e - s * 1.15 / r / D, a1: e, y0: rowY(i) + .002, y1: rowY(i) + st, cz, n: 2 }); }
  }
  let h = hw(30); rk.sector({ r0: 26, r1: 30, a0: 90 - h, a1: 90 + h, y0: CROSS - .4, y1: CROSS, cz }); un.sector({ r0: 26, r1: 30, a0: 90 - h, a1: 90 + h, y0: CROSS - .44, y1: CROSS - .405, cz }); h = hw(15.5); rk.sector({ r0: FAN.stage - .4, r1: 15.5, a0: 90 - h, a1: 90 + h, y0: rowY(0) - .4, y1: rowY(0), cz }); un.sector({ r0: FAN.stage - .4, r1: 15.5, a0: 90 - h, a1: 90 + h, y0: rowY(0) - .44, y1: rowY(0) - .405, cz }); h = hw(FAN.back); rk.sector({ r0: FAN.end, r1: FAN.back, a0: 90 - h, a1: 90 + h, y0: LOW - .4, y1: LOW, cz }); un.sector({ r0: FAN.end, r1: FAN.back, a0: 90 - h, a1: 90 + h, y0: LOW - .44, y1: LOW - .405, cz });
  for (const r of [19, 24.5, 30.5, 37]) { const y = r < 26 ? rowY(Math.floor((r - 15.5) / 1.05)) : r < 30 ? CROSS : rowY(10 + Math.floor((r - 30) / 1.02)), w = hw(r) - 3; for (let k = -2; k <= 2; k++) { const a = (90 + w * k / 2) * D; cl.sector({ r1: .28, y0: PLANT, y1: y - .42, n: 14, cx: Math.cos(a) * r, cz: cz + Math.sin(a) * r }); } }
  add('AU-03', rk.geo(), M.oak); add('AU-03', sp.geo(), M.oak); add('AU-03', cl.geo(), M.concrete); add('AU-03', un.geo(), M.concrete, { shadow: false });
  const aw = Q(), fins = Q(), zb = cz + FAN.back * Math.cos(hb * D), e0 = [wallX(-66.9), -66.9], e1 = [wallX(zb), zb];
  for (const s of [1, -1]) {
    aw.prism([[s * e0[0], e0[1]], [s * e1[0], e1[1]], [s * (e1[0] + .5), e1[1]], [s * (e0[0] + .5), e0[1]]], PLANT, SLAB);
    const len = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), n = Math.floor(len / .4), ry = Math.atan2(e1[0] - e0[0], e1[1] - e0[1]) * s;
    for (let i = 1; i < n; i++) { const t = i / n, d = .11, z = e0[1] + (e1[1] - e0[1]) * t, q = Math.hypot(e0[0] + (e1[0] - e0[0]) * t, z - cz), y = (q > 41 ? LOW : q > 30 ? rowY(Math.min(20, 10 + Math.floor((q - 30) / 1.02))) : q > 26 ? CROSS : q > 15.5 ? rowY(Math.floor((q - 15.5) / 1.05)) : rowY(0)) - .3; fins.box(d * 2, LOW + 3.6 - y, .13, s * (e0[0] + (e1[0] - e0[0]) * t - d), y, z, ry); }
  }
  for (let a = 62.6; a < 118; a += .56) { if (Math.abs(a - 90) < 10.5) continue; const win = Math.abs(Math.abs(a - 90) - 17.5) < 4.9; fins.box(.16, win ? .98 : 3.55, .12, Math.cos(a * D) * (FAN.back - .09), LOW + .02, cz + Math.sin(a * D) * (FAN.back - .09), -a * D); }
  add('AU-04', aw.geo(), M.concrete, { shadow: false }); add('AU-04', fins.geo(), M.slats, { shadow: false });

  const slope = (q, fy, z0, z1, xs) => xs.slice(1).forEach((x, i) => { const u = xs[i], P = [[u, fy(u), z0], [x, fy(x), z0], [x, fy(x), z1], [u, fy(u), z1]]; q.quad(...P, [0, 1, 0], P.map(p => [p[0], p[2]])); const B = P.map(p => [p[0], p[1] - .6, p[2]]); q.quad(...B, [0, -1, 0], B.map(p => [p[0], p[2]])); });
  // Stage, screen, backstage floor, loading bay
  const front = arc(FAN.stage, 63, 117, 30, 0, cz), sg = Q().prism([...front, [-7.3, -67.6], [7.3, -67.6]], STAGE - .3, STAGE);
  for (const s of [1, -1]) { for (let i = 0; i < 5; i++) sg.box(1.5, .204, .3, s * 4.6, rowY(0) + i * .204, cz + Math.sqrt(FAN.stage ** 2 - 4.6 ** 2) + 1.3 - i * .28); sg.prism([[s * 7.3, -67.6], [s * 6.4, -64.2], [s * wallX(-64), -64], [s * wallX(-66.9), -66.9]], STAGE - .3, STAGE - .02); }
  add('AU-05', sg.geo(), M.oak); add('AU-05', Q().sector({ r0: 14, r1: FAN.stage - .02, a0: 63, a1: 117, y0: rowY(0) - .4, y1: STAGE - .3, cz }).prism([[-7.3, -67.62], [7.3, -67.62], [7.3, -67], [-7.3, -67]], -6.5, SLAB).geo(), M.dark, { shadow: false });
  const drape = Q(); for (let x = -7.2; x < 7.2; x += .18) drape.box(.13, 8.6, .13, x, STAGE + .02, -70.6 + Math.sin(x * 9) * .06); for (const s of [1, -1]) for (let i = 0; i < 9; i++) drape.box(.13, 8, .16, s * (6.75 + Math.sin(i * 2) * .03), STAGE + .02, -67.8 - i * .17); add('AU-05', drape.geo(), M.dark, { shadow: false });
  const sc = add('AU-05', new THREE.PlaneGeometry(12.4, 5.87).translate(0, -10.35, -69.2).toNonIndexed(), M.screen, { shadow: false }); live.screen = sc; add('AU-05', Q().box(12.6, 6.05, .12, 0, -13.37, -69.28).geo(), M.dark, { shadow: false });
  add('BS-01', Q().prism([[-E.x, -67.3], [E.x, -67.3], [E.x, -82.9], [16.7, -82.9], [16.7, -86.1], [E.x, -86.1], [E.x, -98], [-E.x, -98], [-E.x, -86.1], [-16.7, -86.1], [-16.7, -82.9], [-E.x, -82.9]], STAGE - .4, STAGE).geo(), M.floorIn, { shadow: false });
  const ld = Q().prism([[DOCK.x, E.dock], [E.x, E.dock], [E.x, -98.5], [DOCK.end, -98.5], [DOCK.end, DOCK.strip], [DOCK.x, DOCK.strip]], Y.dock - .7, STAGE); for (let i = 0; i < 3; i++) ld.box(.42, (STAGE - bayY(-12.5)) * (i + 1) / 4 + .7, 2.5, DOCK.end - 1.03 + i * .42, bayY(-12.5) - .7, -99.75); slope(ld, bayY, E.dock, -98.2, [DOCK.x, -16.6, -23.9]); add('LD-01', ld.geo(), M.concrete, { shadow: false });
  add('PL-01', Q().prism([[-E.x, -31.2], [E.x, -31.2], [E.x, -98], [-E.x, -98]], PLANT - .9, PLANT).geo(), M.concrete);
  const lp = Q(), pc = Q(); for (const z of [-90, -82, -74]) for (const x of [-11.5, -4, 4, 11.5]) pc.box(.45, STAGE - .4 - PLANT, .45, x, PLANT, z); lp.box(6, 1.5, 3.5, 0, PLANT - 2.4, -65); add('PL-01', pc.geo(), M.concrete); add('PL-01', lp.geo(), M.concrete);
  for (const s of [1, -1]) add('SH-01', Q().prism([[s * E.x, -31.2], [0, -31.2], [0, -30.6], [s * E.x, -30.6]], PLANT - .9, LOW - .45).geo(), M.concrete);

  // 1,000 seats: tighten the spacing until the fan holds at least 1,000, then trim the overflow
  const place = w => { const out = []; for (let i = 0; i < FAN.rows; i++) { const r = rowR(i) + .62 * rowP(i), H = wallHalf(rowR(i)) - 1.2 / r / D, gap = FAN.aisleW / 2 / r / D, e = [-H, ...FAN.aisles, H]; for (let b = 0; b < 3; b++) { const a0 = e[b] + (b ? gap : 0), a1 = e[b + 1] - (b < 2 ? gap : 0), st = w / r / D, n = Math.floor((a1 - a0) / st + 1e-6), m = (a0 + a1) / 2; for (let k = 0; k < n; k++) out.push([r, m + (k - (n - 1) / 2) * st, i, b]); } } return out; };
  let w = .7, list; do { w -= .002; list = place(w); } while (list.length < 1000);
  let i0 = 0; while (list.length > 1000) { const row = FAN.rows - 1 - (i0 >> 1), b = i0 & 1 ? 2 : 0, ids = list.map((s, i) => [s, i]).filter(([s]) => s[2] === row && s[3] === b); list.splice(ids[b ? ids.length - 1 : 0][1], 1); i0++; }
  // Detailed seats near the visitor, simple ones further away
  const k = w / .56, near = 64, sm = [M.leather, M.table, M.steel], far = seatGeometry(k, 0).map((g, i) => inst('AU-02', g, sm[i], 1000, false)), close = seatGeometry(k, 1).map((g, i) => inst('AU-02', g, sm[i], near, false)); close.forEach(m => { m.count = 0; });
  const mx = [], gone = new THREE.Matrix4().makeScale(0, 0, 0), last = new THREE.Vector3(1e9, 0, 0); let swapped = [];
  live.seatList = list.map(([r, a, i], n) => { const t = (90 + a) * D; o.position.set(Math.cos(t) * r, rowY(i), cz + Math.sin(t) * r); o.rotation.set(0, Math.PI / 2 - t, 0); o.scale.setScalar(1); o.updateMatrix(); mx.push(o.matrix.clone()); far.forEach(m => m.setMatrixAt(n, o.matrix)); return { x: o.position.x + Math.cos(t) * .06, y: rowY(i), z: o.position.z + Math.sin(t) * .06, ry: o.rotation.y + Math.PI, row: i }; });
  live.detail = p => { if (p.distanceTo(last) < 1.2) return; last.copy(p); const by = live.seatList.map((s, i) => [Math.hypot(s.x - p.x, s.z - p.z, s.y - p.y), i]).filter(q => q[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, near).map(q => q[1]); swapped.forEach(i => far.forEach(m => m.setMatrixAt(i, mx[i]))); by.forEach((i, j) => { far.forEach(m => m.setMatrixAt(i, gone)); close.forEach(m => m.setMatrixAt(j, mx[i])); }); swapped = by; close.forEach(m => { m.count = by.length; m.instanceMatrix.needsUpdate = true; }); far.forEach(m => { m.instanceMatrix.needsUpdate = true; }); };
  live.seats = list.length; live.seatPitch = w;
  Object.assign(live, makeFittings(M, add, live)); makeRamp(M, add, live, parts); makeFitout(live.kit, M, live, live.solids, live.benches, parts);
  return { root, parts, live };
}
