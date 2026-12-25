// Equipment and furniture. None of this is documented, so all of it is marked as estimated.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Quads, merge, D } from './geometry.js';
import { LOW, STAGE, CAT, PLANT, Y, CEIL, rowY, rowR, FAN, TABLES, TR, LIFTS } from './layout.js';

const T = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return g.translate(x, y, z); };
const plain = g => (g.index ? g.toNonIndexed() : g);
export const rbox = (w, h, d, r, x, y, z, rx = 0, ry = 0, seg = 2) => T(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), x, y, z, rx, ry);
const box = (w, h, d, x, y, z, rx = 0, ry = 0) => T(plain(new THREE.BoxGeometry(w, h, d)), x, y, z, rx, ry);
const cyl = (r0, r1, h, x, y, z, rx = 0, rz = 0, n = 20) => T(plain(new THREE.CylinderGeometry(r0, r1, h, n)), x, y, z, rx, 0, rz);

// Auditorium seat, facing -z. detail 1 is used near the visitor, detail 0 everywhere else.
export function seatGeometry(k, detail) {
  const bend = (g, amt, lum = 0) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (.25 * k), y = p.getY(i); p.setZ(i, p.getZ(i) - amt * x * x - lum * Math.exp(-Math.pow((y - .62) / .13, 2))); } g.computeVertexNormals(); return g; };
  const n = detail ? 4 : 1, L = [], W = [], S = [];
  if (detail) {
    L.push(rbox(.49 * k, .13, .5, .055, 0, .4, -.03, -.05, 0, 3), rbox(.46 * k, .05, .46, .02, 0, .325, -.01, -.05));
    L.push(bend(rbox(.49 * k, .3, .12, .05, 0, .61, .255, .17, 0, 3), .03, .02), bend(rbox(.49 * k, .22, .115, .05, 0, .855, .302, .17, 0, 3), .03), bend(rbox(.44 * k, .15, .1, .045, 0, 1.035, .335, .14, 0, 3), .035));
    for (const s of [-1, 1]) { L.push(rbox(.045, .24, .4, .018, s * .272 * k, .47, .02, 0, 0, 2)); W.push(rbox(.06, .028, .43, .012, s * .272 * k, .607, .0, 0, 0, 2)); }
    W.push(bend(rbox(.53 * k, .78, .022, .01, 0, .76, .372, .165, 0, 3), .034)); W.push(rbox(.5 * k, .02, .5, .008, 0, .29, 0, -.05));
    S.push(cyl(.035, .045, .27, 0, .15, .06), rbox(.34, .018, .3, .008, 0, .012, .06), box(.1, .035, .004, 0, .98, .412, .165), box(.5 * k, .03, .05, 0, .27, .1));
  } else {
    L.push(rbox(.49 * k, .15, .5, .045, 0, .39, -.03, -.05, 0, n), bend(rbox(.49 * k, .66, .12, .045, 0, .78, .29, .165, 0, n), .03));
    for (const s of [-1, 1]) { L.push(box(.045, .24, .4, s * .272 * k, .47, .02)); W.push(box(.06, .028, .43, s * .272 * k, .607, 0)); }
    W.push(box(.53 * k, .78, .022, 0, .76, .372, .165)); S.push(box(.08, .27, .1, 0, .15, .06));
  }
  return [L, W, S].map(a => merge(a.map(plain)));
}

export function makeFittings(M, add) {
  const solids = [], Z = FAN.z, benches = [], wood = [], steel = [], dark = [], leather = [], scr = [], glow = [], paint = [], white = [];
  const flush = id => { for (const [l, m, s] of [[wood, M.table, 1], [steel, M.steelIn, 1], [dark, M.dark, 1], [leather, M.leather, 1], [scr, M.device, 0], [glow, M.glowIn, 0], [paint, M.paint, 1], [white, M.plaster, 1]]) if (l.length) { add(id, merge(l.map(plain)), m, { shadow: !!s }); l.length = 0; } };
  const S = STAGE, chair = (x, y, z, ry, c = leather) => { const at = (g, dx, dz) => { g.rotateY(ry); return g.translate(x + dx * Math.cos(ry) + dz * Math.sin(ry), y, z - dx * Math.sin(ry) + dz * Math.cos(ry)); }; c.push(at(rbox(.48, .07, .46, .03, 0, .46, 0), 0, 0), at(rbox(.46, .42, .05, .02, 0, .76, -.24, -.12), 0, 0)); steel.push(at(cyl(.025, .025, .38, 0, .24, 0, 0, 0, 8), 0, 0), at(cyl(.26, .28, .03, 0, .03, 0, 0, 0, 16), 0, 0)); };

  // Stage: hanging speakers, lighting bars, monitors, lectern, two chairs and cameras
  for (const s of [1, -1]) {
    for (let i = 0; i < 8; i++) { const a = i * .06; dark.push(rbox(1.05, .3, .5, .03, s * 7.7, -6.05 - i * .325, -64.6 + a * a * 1.1, a, -s * .12)); steel.push(box(.98, .012, .02, s * 7.7, -5.9 - i * .325, -64.32 + a * a * 1.1)); }
    steel.push(cyl(.012, .012, .5, s * 7.4, -5.7, -64.6), cyl(.012, .012, .5, s * 8, -5.7, -64.6)); dark.push(rbox(1, .7, .7, .03, s * 6.5, S + .36, -66.4));
    dark.push(box(.72, .3, .5, s * 2.6, S + .15, Z + 13.4, -.5)); scr.push(box(.6, .34, .01, s * 2.6, S + .25, Z + 13.22, -.95 + Math.PI));
    const q = 28.4, a = (90 + s * 5) * D, x = Math.cos(a) * q, z = Z + Math.sin(a) * q, y = rowY(9) + .19; for (let i = 0; i < 3; i++) { const b = i * 2.094; steel.push(cyl(.014, .02, 1.45, x + Math.cos(b) * .27, y + .69, z + Math.sin(b) * .27, Math.sin(b) * .38, Math.cos(b) * .38, 10)); } dark.push(rbox(.2, .24, .46, .03, x, y + 1.55, z), cyl(.075, .085, .26, x, y + 1.56, z - .34, Math.PI / 2), rbox(.18, .12, .02, .008, x + .2, y + 1.66, z + .1)); solids.push([x, z, .5, y]);
  }
  for (const z of [-62, -55, -46]) { const y = LOW + 3.3, w = [7.4, 10, 13][[-62, -55, -46].indexOf(z)]; dark.push(cyl(.03, .03, w * 2, 0, y, z, 0, Math.PI / 2, 10)); for (let i = 0; i < 9; i++) { const x = -w + .6 + i * (2 * w - 1.2) / 8, t = z === -62 ? .25 : -.75; dark.push(cyl(.12, .15, .36, x, y - .36, z, t), box(.34, .03, .05, x, y - .12, z), box(.02, .28, .04, x - .17, y - .25, z), box(.02, .28, .04, x + .17, y - .25, z)); glow.push(cyl(.1, .1, .01, x, y - .36 - Math.cos(t) * .186, z - Math.sin(t) * .186, t)); } }
  const lx = 3.9, lz = -65; wood.push(rbox(.7, 1.02, .06, .02, lx, S + .53, lz + .2), rbox(.78, .04, .5, .015, lx, S + 1.08, lz - .02, .16)); steel.push(rbox(.66, .02, .46, .008, lx, S + .02, lz), cyl(.006, .006, .3, lx - .2, S + 1.22, lz + .05, .3)); dark.push(box(.33, .012, .23, lx + .05, S + 1.115, lz - .04, .16)); solids.push([lx, lz, .55, S]);
  for (const x of [-4.7, -2.7]) { const ry = x < -4 ? .35 : -.35, z = -65.6; leather.push(rbox(.68, .18, .66, .07, x, S + .43, z, 0, ry, 5), rbox(.68, .58, .16, .07, x - Math.sin(ry) * .33, S + .74, z - Math.cos(ry) * .33, -.16, ry, 5)); for (const s of [-1, 1]) leather.push(rbox(.13, .34, .66, .055, x + s * .37 * Math.cos(ry), S + .48, z - s * .37 * Math.sin(ry), 0, ry, 4)); steel.push(cyl(.2, .24, .16, x, S + .1, z)); solids.push([x, z, .65, S]); }
  wood.push(cyl(.28, .28, .03, -3.7, S + .54, -65.2, 0, 0, 40)); steel.push(cyl(.02, .02, .5, -3.7, S + .27, -65.2), cyl(.17, .17, .015, -3.7, S + .01, -65.2)); solids.push([-3.7, -65.2, .4, S]);
  for (let i = 0; i < FAN.rows; i++) for (const a of FAN.aisles) { const r = rowR(i) + .012, t = (90 + a) * D; glow.push(box(.7, .012, .012, Math.cos(t) * r, rowY(i) - .03, Z + Math.sin(t) * r, 0, Math.PI / 2 - t)); }
  flush('EQ-01');

  for (const s of [1, -1]) {
    // Meeting rooms: table, chairs, wall screen, pendant light
    for (const [x, z, n, w] of [[12.7, 22.6, 4, 1.4], [7.2, 22.9, 3, 1.1]]) {
      wood.push(rbox(w, .045, n * .95, .02, x * s, LOW + .74, z)); for (const e of [-1, 1]) dark.push(rbox(w * .6, .7, .08, .01, x * s, LOW + .36, z + e * n * .33)); glow.push(box(.1, .03, n * .85, x * s, LOW + 2.55, z)); dark.push(box(.14, .05, n * .87, x * s, LOW + 2.59, z));
      for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const cz = z + (i - (n - 1) / 2) * .92, cx = x * s + e * (w / 2 + .32); chair(cx, LOW, cz, -e * Math.PI / 2); benches.push({ x: cx, y: LOW, z: cz, ry: -e * Math.PI / 2 }); }
      dark.push(rbox(1.9, 1.1, .05, .01, x * s, LOW + 1.55, 26.8)); scr.push(box(1.82, 1.02, .01, x * s, LOW + 1.55, 26.77)); for (let k = -1.6; k <= 1.6; k += .55) solids.push([x * s, z + k, w / 2 + .1, LOW]);
    }
    // Storage and support shelving
    for (const z of [22, 24.4]) for (let x = .9; x < 4.2; x += 1.6) { for (const y of [.1, .75, 1.4, 2.05]) steel.push(box(1.5, .03, .6, x * s + s * .4, LOW + y, z)); for (const e of [-.74, .74]) steel.push(box(.04, 2.1, .6, x * s + s * .4 + e, LOW + 1.05, z)); for (const y of [.12, .77, 1.42]) for (const e of [-.42, .3]) wood.push(rbox(.5, .42, .5, .02, x * s + s * .4 + e, LOW + y + .23, z)); solids.push([x * s + s * .4, z, .8, LOW]); }
    for (const z of [20.5, 24]) { paint.push(rbox(3.4, 1.7, 1.5, .04, 9.5 * s, CAT + 1, z)); for (let i = 0; i < 6; i++) dark.push(box(.45, 1.2, .02, 9.5 * s - 1.35 + i * .54, CAT + 1, z - .76)); steel.push(cyl(.3, .3, 5, 13.6 * s, CAT + 2.4, z, 0, Math.PI / 2)); solids.push([8.6 * s, z, .95, CAT], [10.4 * s, z, .95, CAT]); }
    // Mechanical and electrical rooms
    for (const z of [-24, -17.5]) { paint.push(rbox(2.6, 2.2, 3.6, .05, 18.4 * s, LOW + 1.25, z)); for (let i = 0; i < 5; i++) dark.push(box(.02, 1.5, .5, 18.4 * s - s * 1.31, LOW + 1.3, z - 1.3 + i * .65)); steel.push(box(1, 1, 5, 18.4 * s, LOW + 3.6, z)); for (const e of [-1.2, 0, 1.2]) solids.push([18.4 * s, z + e, 1.35, LOW]); }
    for (let i = 0; i < 7; i++) { paint.push(rbox(.55, 2.1, .8, .02, 23.4 * s, LOW + 1.05, -78 + i * .85 + 2)); dark.push(box(.02, .5, .5, 23.12 * s, LOW + 1.5, -78 + i * .85 + 2)); solids.push([23.4 * s, -78 + i * .85 + 2, .5, LOW]); }
    // Control rooms: long desk facing the glass, monitors, two operators' chairs
    { const a = (90 - 17.5) * D, r = FAN.back + 1.35, at = (g, e, f, y) => { g.rotateY(Math.PI / 2 - a); return g.translate((Math.cos(a) * (r + e) - Math.sin(a) * f), LOW + y, Z + Math.sin(a) * (r + e) + Math.cos(a) * f); }, mir = g => { if (s < 0) { g.scale(-1, 1, 1); const ix = g.attributes.position, nn = ['position', 'normal', 'uv']; for (let i = 0; i < ix.count; i += 3) for (const k of nn) { const t = g.attributes[k], n = t.itemSize; for (let c = 0; c < n; c++) { const v = t.array[(i + 1) * n + c]; t.array[(i + 1) * n + c] = t.array[(i + 2) * n + c]; t.array[(i + 2) * n + c] = v; } } } return g; };
      wood.push(mir(at(plain(rbox(5, .05, .8, .02, 0, 0, 0)), 0, 0, .74))); for (const f of [-1.7, -.6, .5, 1.6]) { dark.push(mir(at(plain(rbox(.8, .46, .03, .01, 0, 0, 0)), -.22, f, 1.12))); scr.push(mir(at(box(.76, .42, .01, 0, 0, .018), -.22, f, 1.12))); steel.push(mir(at(box(.05, .2, .04, 0, 0, 0), -.22, f, .85))); } dark.push(mir(at(plain(rbox(1.6, .07, .5, .02, 0, 0, 0)), .12, 0, .8)));
      for (const f of [-1.2, 1]) { const x = (Math.cos(a) * (r + .85) - Math.sin(a) * f) * s, z = Z + Math.sin(a) * (r + .85) + Math.cos(a) * f; chair(x, LOW, z, Math.PI + (Math.PI / 2 - a) * s, dark); benches.push({ x, y: LOW, z, ry: Math.PI + (Math.PI / 2 - a) * s }); } for (let f = -2.3; f <= 2.3; f += .55) solids.push([(Math.cos(a) * r - Math.sin(a) * f) * s, Z + Math.sin(a) * r + Math.cos(a) * f, .5, LOW]); }
    // Restrooms: cubicles and a basin counter
    for (let i = 0; i < 5; i++) { const z = -22.8 + i * 1.05; white.push(box(1.5, 2.05, .04, 13.9 * s, LOW + 1.12, z - .52)); wood.push(box(.04, 1.95, .78, 13.15 * s, LOW + 1.1, z)); white.push(rbox(.38, .4, .52, .1, 14.35 * s, LOW + .3, z), rbox(.36, .4, .16, .04, 14.62 * s, LOW + .72, z)); solids.push([13.9 * s, z, .62, LOW]); }
    white.push(box(1.5, 2.05, .04, 13.9 * s, LOW + 1.12, -18.07)); wood.push(box(.6, .08, 4.4, 9.1 * s, LOW + .86, -20.6)); steel.push(box(.02, 1, 4.3, 8.78 * s, LOW + 1.6, -20.6)); for (let i = 0; i < 4; i++) { white.push(cyl(.21, .16, .12, 9.12 * s, LOW + .94, -22.2 + i * 1.08)); steel.push(cyl(.014, .014, .26, 8.9 * s, LOW + 1.05, -22.2 + i * 1.08)); solids.push([9 * s, -22.2 + i * 1.08, .55, LOW]); }
    // Green rooms beside the stage
    leather.push(rbox(.9, .3, 2.4, .08, 22.9 * s, S + .32, -73, 0, 0, 3), rbox(.24, .55, 2.4, .08, 23.3 * s, S + .62, -73, 0, 0, 3)); wood.push(rbox(.7, .05, 1.3, .02, 21.3 * s, S + .4, -73), rbox(.5, .05, 3.4, .02, 23.4 * s, S + .78, -69.6)); dark.push(box(.4, .38, 1, 21.3 * s, S + .19, -73)); steel.push(box(.02, 1, 3.2, 23.62 * s, S + 1.5, -69.6)); for (let i = 0; i < 7; i++) glow.push(cyl(.05, .05, .04, 23.58 * s, S + 2.1, -71 + i * .47, 0, Math.PI / 2, 10)); for (const z of [-73.7, -72.4]) benches.push({ x: 22.75 * s, y: S, z, ry: -s * Math.PI / 2 }); chair(22.7 * s, S, -69.6, s * Math.PI / 2, dark); solids.push([23, -73, 0, S], [21.3 * s, -73, .75, S], [23.2 * s, -73.9, .5, S], [23.2 * s, -73, .5, S], [23.2 * s, -72.1, .5, S]);
  }
  flush('RM-01');

  // Backstage: flight cases, lighting trusses, rigging motors
  for (const z of [-73.5, -78, -83]) { for (const y of [0, .5]) for (const e of [0, .5]) steel.push(cyl(.03, .03, 25, 0, -5 + y, z + e, 0, Math.PI / 2, 8)); for (let x = -12; x < 12; x += .8) steel.push(cyl(.014, .014, .72, x + .2, -4.75, z, 0, .75, 6), cyl(.014, .014, .72, x + .2, -4.75, z + .5, 0, -.75, 6)); for (let x = -10; x <= 10; x += 2.5) dark.push(cyl(.14, .18, .45, x, -5.35, z, .3)); for (const x of [-9, 0, 9]) { dark.push(rbox(.3, .5, .3, .03, x, -3.9, z + .25)); steel.push(cyl(.01, .01, 1.9, x, -2.7, z + .25)); } }
  for (const [x, z, h, n] of [[-11.8, -87, 1.1, 2], [-10.2, -87.2, .8, 1], [-11.9, -84.8, 1.1, 1], [11.6, -87.4, 1.1, 2], [11.8, -85.2, .8, 2], [10, -87.5, .8, 1], [-12, -74, 1.1, 1], [12, -75.5, .8, 2]]) for (let i = 0; i < n; i++) { const y = S + .16 + i * (h + .02); dark.push(rbox(1.2, h, .75, .02, x, y + h / 2, z)); for (const e of [-.6, .6]) for (const d of [-.375, .375]) steel.push(box(.035, h, .035, x + e, y + h / 2, z + d)); for (const e of [0, h]) for (const d of [-.375, .375]) steel.push(box(1.2, .035, .035, x, y + e, z + d)); if (!i) { for (const e of [-.45, .45]) for (const d of [-.28, .28]) dark.push(cyl(.07, .07, .05, x + e, S + .08, z + d, 0, Math.PI / 2, 10)); solids.push([x - .3, z, .62, S], [x + .3, z, .62, S]); } }
  paint.push(rbox(1.3, 1.1, 1, .04, 0, S + 3.2, -91.6)); dark.push(cyl(.16, .2, .4, 0, S + 3.25, -90.9, Math.PI / 2)); steel.push(box(2, .08, 1.6, 0, S + 2.62, -91.6)); for (const x of [-.9, .9]) steel.push(box(.08, 2.6, .08, x, S + 1.3, -91.6)); solids.push([0, -91.6, 1.1, S]);
  for (const x of [-10, 0, 10]) for (const z of [-71.8, -79.5, -87]) { glow.push(box(1.6, .04, .3, x, -2.3, z)); dark.push(box(1.7, .1, .4, x, -2.22, z)); }
  for (const s of [1, -1]) for (let z = -96; z < -68; z += 5) glow.push(box(.12, .03, 1.6, 15.5 * s, -1.75, z), box(.12, .03, 1.6, 15.5 * s, LOW - .4, z));
  flush('BS-01');

  // Loading bay: dock plates, bumpers, a rail along the walkway and lights
  for (const z of [-104.3, -108.7]) { steel.push(box(1.1, .05, 2.2, 7.6, S - .02, z)); for (const e of [-1.35, 1.35]) dark.push(rbox(.25, .7, .3, .04, 7.06, S - .42, z + e)); }
  for (let x = 6.5; x > -11; x -= 2.4) paint.push(box(.05, .9, .05, x, S + .45, -100.9)); paint.push(box(18, .05, .05, -2.2, S + .92, -100.9)); for (let x = 7; x > -11; x -= .5) solids.push([x, -101, .3, S]);
  for (const z of [-101, -106, -110]) for (const x of [-15, -5, 5, 15]) { glow.push(box(2.4, .04, .2, x, -2.5, z)); dark.push(box(2.5, .1, .3, x, -2.42, z)); }
  flush('LD-01');

  // Plant: air handlers, chillers, ducts and pipes
  const F = PLANT; for (const [x, z] of [[-17, -40], [-17, -50], [17, -40], [17, -50], [-19, -60], [19, -60], [-8, -78], [8, -78]]) { paint.push(rbox(2.6, 1.9, 5.4, .05, x, F + 1.1, z)); for (let i = 0; i < 6; i++) dark.push(box(.02, 1.2, .55, x + (x > 0 ? -1.31 : 1.31), F + 1.15, z - 2.1 + i * .84)); steel.push(cyl(.42, .42, .8, x, F + 2.4, z + 1.4)); for (const e of [-2, -.7, .7, 2]) solids.push([x, z + e, 1.4, F]); }
  for (const x of [-17, 17]) steel.push(cyl(.42, .42, 30, x, F + 2.75, -48, Math.PI / 2)); for (const [y, r, x] of [[2.9, .12, -20.6], [2.6, .09, -20.6], [2.9, .12, 20.6], [2.6, .09, 20.6], [3, .1, 6.6], [3, .1, -6.6]]) (y > 2.8 ? paint : steel).push(cyl(r, r, Math.abs(x) > 10 ? 62 : 18, x, F + y, Math.abs(x) > 10 ? -65 : -79, Math.PI / 2, 0, 12));
  for (const z of [-36, -44, -72, -80, -88]) for (const x of [-12, 0, 12]) glow.push(box(1.8, .04, .14, x, F + (z < -67 ? 3.2 : 4), z)); for (const x of [-10, 0, 10]) glow.push(box(1.4, .04, .12, x, F + 2.15, -57));
  for (const s of [1, -1]) { steel.push(box(6, .05, .05, 0, F + 1.05, -48 + s * 2), box(6, .05, .05, 0, F + 1.05, -65 + s * 2)); for (const zc of [-48, -65]) { steel.push(box(.05, .05, 4, s * 3, F + 1.05, zc)); for (let x = -3; x <= 3; x += 1.5) steel.push(box(.04, 1.05, .04, x, F + .52, zc + s * 2)); for (let k = -3; k <= 3; k += .7) solids.push([k, zc + s * 2, .4, F]); for (let k = -1.6; k <= 1.6; k += .7) solids.push([s * 3, zc + k, .4, F]); } }
  // Chillers with their pipework, pump sets, electrical panels, tanks and cable trays
  const pipe = (pts, r, l = steel) => pts.slice(1).forEach((q, i) => { const p = pts[i], d = [0, 1, 2].findIndex(k => Math.abs(q[k] - p[k]) > .01), L = Math.abs(q[d] - p[d]), c = [0, 1, 2].map(k => (p[k] + q[k]) / 2); l.push(cyl(r, r, L + r * .6, ...c, d === 2 ? Math.PI / 2 : 0, d === 0 ? Math.PI / 2 : 0, 14)); if (i) l.push(T(plain(new THREE.SphereGeometry(r * 1.18, 12, 8)), ...p)); });
  for (const s of [1, -1]) {
    for (const z of [-71.5, -87.5]) { const x = 9.2 * s, y = F + .75; paint.push(cyl(.62, .62, 4.6, x - .72, y, z, 0, Math.PI / 2, 28), cyl(.62, .62, 4.6, x - .72, y + .02, z + 1.4, 0, Math.PI / 2, 28)); steel.push(rbox(1.9, .8, .9, .12, x - .4, y + 1.05, z + .7, 0, 0, 3)); dark.push(rbox(.5, 1.5, 1.1, .03, x + 1.9, y + .55, z + .7)); scr.push(box(.3, .2, .01, x + 1.9, y + 1, z + .14)); for (const e of [-2.4, 1]) dark.push(box(.3, .2, 2.2, x + e - .1, F + .1, z + .7)); for (const e of [-2.2, -1.5]) pipe([[x + e, y + .5, z], [x + e, F + 2.8, z], [x + e, F + 2.8, z + 4.4]], .13, e < -2 ? steel : white); for (const e of [-2, -.6, .8, 2]) solids.push([x + e - .3, z + .7, 1.35, F]); }
    for (let i = 0; i < 4; i++) { const x = 13 * s, z = -37 - i * 2.1; dark.push(box(1.7, .16, .8, x, F + .08, z)); paint.push(cyl(.27, .27, .8, x + .35, F + .52, z, 0, Math.PI / 2, 22)); steel.push(cyl(.33, .33, .28, x - .4, F + .5, z, 0, Math.PI / 2, 22), cyl(.05, .05, .4, x - .15, F + .52, z, 0, Math.PI / 2)); pipe([[x - .4, F + .7, z], [x - .4, F + 2.9, z], [x - 1.5 * s, F + 2.9, z]], .1); steel.push(T(plain(new THREE.TorusGeometry(.13, .018, 6, 18)), x - .4, F + 1.45, z + .17)); solids.push([x, z, .85, F]); }
    pipe([[11.5 * s, F + 2.9, -35], [11.5 * s, F + 2.9, -62]], .16, white); pipe([[11.1 * s, F + 2.55, -35], [11.1 * s, F + 2.55, -62]], .12);
    for (let i = 0; i < 9; i++) { const z = -66 - i * .82; paint.push(rbox(.7, 2.1, .78, .015, 23.2 * s, F + 1.12, z)); dark.push(box(.012, .35, .5, 22.84 * s, F + 1.65, z), box(.02, .2, .03, 22.83 * s, F + 1.1, z + .28)); if (i % 3 === 0) scr.push(box(.012, .16, .22, 22.83 * s, F + 1.68, z)); solids.push([23.2 * s, z, .55, F]); }
    for (const z of [-91, -93.2]) { white.push(cyl(.8, .8, 2.3, 20.8 * s, F + 1.35, z, 0, 0, 30)); steel.push(cyl(.84, .84, .06, 20.8 * s, F + .5, z, 0, 0, 30), cyl(.84, .84, .06, 20.8 * s, F + 2.1, z, 0, 0, 30)); pipe([[20.8 * s, F + 2.4, z], [20.8 * s, F + 3, z], [16 * s, F + 3, z]], .09); solids.push([20.8 * s, z, 1.05, F]); }
    for (const z of [-37, -48, -58]) { steel.push(box(.6, .02, 9, 9.7 * s, F + 3.25, z)); for (const e of [-.3, .3]) steel.push(box(.02, .1, 9, (9.7 + e) * s, F + 3.29, z)); for (const e of [-.18, -.06, .08, .2]) dark.push(cyl(.035, .035, 9, (9.7 + e) * s, F + 3.3, z, Math.PI / 2, 0, 6)); }
    for (const [z, l] of [[-40, 1], [-50, 1], [-60, 0]]) { const x = (l ? 17 : 19) * s; steel.push(box(.9, .6, 1, x, F + 2.35, z - 1.6)); for (const e of [-.9, .9]) dark.push(cyl(.035, .035, .1, x - 1.35 * s, F + 1.1, z + e, 0, Math.PI / 2, 8)); }
  }
  flush('PL-01');

  // Demonstration tables: laptops, tablets and phones on stands
  for (const a of TABLES) {
    const ry = Math.PI / 2 - a, cx = TR * Math.cos(a), cz = TR * Math.sin(a), y = LOW + .91, at = (g, e, f, dy = 0) => { g.rotateY(ry); return g.translate(cx + Math.cos(a) * e - Math.sin(a) * f, y + dy, cz + Math.sin(a) * e + Math.cos(a) * f); };
    for (const s of [-1, 1]) {
      const flip = g => (s > 0 ? g.rotateY(Math.PI / 2) : g.rotateY(-Math.PI / 2));
      steel.push(at(flip(plain(rbox(.31, .014, .22, .006, 0, .008, 0))), -.85, s * .26)); dark.push(at(flip(box(.27, .002, .1, 0, .0165, -.03)), -.85, s * .26)); steel.push(at(flip(plain(rbox(.31, .21, .008, .004, 0, .118, -.14, -.25))), -.85, s * .26)); scr.push(at(flip(box(.295, .195, .002, 0, .119, -.134, -.25)), -.85, s * .26));
      for (const e of [-.3, .08]) { steel.push(at(plain(cyl(.045, .05, .012, 0, .006, 0)), e, s * .27), at(flip(box(.02, .1, .02, 0, .06, -.01, -.3)), e, s * .27)); dark.push(at(flip(plain(rbox(.075, .155, .008, .004, 0, .115, 0, -.45))), e, s * .27)); scr.push(at(flip(box(.069, .147, .002, 0, .1175, .0045, -.45)), e, s * .27)); }
      dark.push(at(flip(plain(rbox(.25, .18, .008, .004, 0, .1, 0, -.6))), .72, s * .26)); scr.push(at(flip(box(.235, .165, .002, 0, .1025, .0045, -.6)), .72, s * .26)); steel.push(at(flip(box(.12, .012, .14, 0, .006, -.03)), .72, s * .26));
    }
  }
  flush('DM-01');

  // Foyer benches, reception desk, terrace benches, path lights, exit signs
  const Q = new Quads(), P = new Quads();
  for (const [a0, a1] of [[150, 170], [10, 30]]) {
    Q.sector({ r0: 11.02, r1: 11.52, a0, a1, y0: LOW + .34, y1: LOW + .46, n: 16 }); P.sector({ r0: 11.1, r1: 11.45, a0: a0 + 1, a1: a1 - 1, y0: LOW + .06, y1: LOW + .34, n: 16 });
    for (let a = a0 + 3; a < a1 - 1; a += 5.6) { const t = a * D; benches.push({ x: Math.cos(t) * 11.2, y: LOW, z: Math.sin(t) * 11.2, ry: Math.atan2(-Math.cos(t), -Math.sin(t)) }); } for (let a = a0; a <= a1; a += 1.5) solids.push([Math.cos(a * D) * 11.27, Math.sin(a * D) * 11.27, .42, LOW]);
  }
  add('FF-01', Q.geo(), M.leather); add('FF-01', P.geo(), M.table);
  const tb = new Quads(); for (const c of [0, 40, 140, 180, 220, 320]) { tb.sector({ r0: 24.2, r1: 24.75, a0: c - 5, a1: c + 5, y0: .38, y1: .46, n: 6 }); for (const e of [-4, 4]) tb.sector({ r0: 24.3, r1: 24.65, a0: c + e - .5, a1: c + e + .5, y0: -.015, y1: .38, n: 1 }); for (let a = c - 5; a <= c + 5; a += 1) solids.push([Math.cos(a * D) * 24.47, Math.sin(a * D) * 24.47, .4, 0]); }
  add('FF-01', tb.geo(), M.stone);
  const dk = new Quads().sector({ r0: 12.2, r1: 12.95, a0: 262, a1: 278, y0: .001, y1: 1.02, n: 12 }), dt = new Quads().sector({ r0: 12.1, r1: 13.05, a0: 261.6, a1: 278.4, y0: 1.02, y1: 1.06, n: 12 }); add('FF-01', dk.geo(), M.stone); add('FF-01', dt.geo(), M.table); for (let a = 261; a <= 279; a += 2) solids.push([Math.cos(a * D) * 12.6, Math.sin(a * D) * 12.6, .6, 0]);
  for (const a of [266, 274]) { const t = a * D, ry = Math.PI / 2 - t, x = Math.cos(t) * 12.7, z = Math.sin(t) * 12.7; steel.push(rbox(.5, .32, .02, .008, x, 1.32, z, 0, ry), cyl(.02, .02, .14, x, 1.13, z), rbox(.2, .012, .16, .005, x, 1.068, z, 0, ry)); scr.push(box(.48, .3, .004, x + Math.cos(t) * .012, 1.32, z + Math.sin(t) * .012, 0, ry)); }
  for (const [x, y, z] of [[0, LOW + 2.7, -27.1], [0, LOW + 2.7, Z + 42.1]]) glow.push(box(.5, .06, .02, x, y + .4, z));
  flush('FF-01');
  return { solids, benches };
}
