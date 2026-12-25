// Plant, ductwork, pipework, electrical gear, lighting and restrooms.
// The filed drawings only name these rooms, so the equipment and routes are a designed estimate.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { makeKit, soffit } from './kit.js';
import { merge } from './geometry.js';
import { zoneAt } from './zones.js';
import { drawnMaterials } from './boards.js';
import { LOW, STAGE, CAT, PLANT, SLAB, WALLS, DOORS, wallX, FAN } from './layout.js';

const PI = Math.PI, F = PLANT;

// Cubicle door, hinged at the origin and running along z. part 0: panel, part 1: hinges and handles
function leafGeo(w, y0, H, part) {
  const L = [], b = (x, y, z, W, h, d) => L.push(new THREE.BoxGeometry(W, h, d).toNonIndexed().translate(x, y, z));
  if (!part) b(0, y0 + H / 2, w / 2, .024, H - .08, w - .02); else for (const e of [-1, 1]) { b(0, y0 + H / 2 + e * .78, 0, .026, .13, .026); b(e * .022, 1.02, w - .1, .03, .04, .04); b(e * .034, .98, w - .1, .012, .1, .02); }
  return merge(L);
}

export function makeServices(M, add, live, solids) {
  drawnMaterials(M); live.uses = [];
  const K = makeKit(M, add, solids), { box, rbox, cyl, ring, ball, lathe, tube, label, at } = K;
  const lamps = [], lampAt = (x, y, z, i = 17, d = 13, c = 0xfff0dc) => lamps.push({ x, y, z, i, d, c });

  // ---- Equipment. Local axes: length along z, front facing -x, floor at y = 0 ----
  const pad = (w, d) => { box('concrete', w, .1, d, 0, .05, 0); for (const e of [-1, 1]) { box('yellow', .05, .012, d, e * (w / 2 - .025), .102, 0); box('yellow', w, .012, .05, 0, .102, e * (d / 2 - .025)); } };
  const doorSet = (x, y, z, h, hinge) => { for (const e of [-1, 1]) { cyl('rubber', .018, .09, x - .012, y + e * h * .36, z + hinge, 'y', 8); const hy = y + e * h * .22; box('valve', .03, .05, .05, x - .015, hy, z - hinge * .86); box('chrome', .022, .022, .15, x - .04, hy, z - hinge * .86 + hinge * .22); } };

  function ahu(name, L = 6.4, W = 2.2, H = 2.1) {
    K.unit(name, W + .1, H + .35, L); pad(W + .4, L + .4); box('cabDark', W, .14, L, 0, .17, 0); const y0 = .24, yc = y0 + H / 2, secs = [.14, .13, .17, .12, .24, .2]; let z = -L / 2;
    rbox('cab', W - .07, H - .05, L - .04, .02, 0, yc, 0);
    for (const e of [-1, 1]) for (const f of [y0 + .03, y0 + H - .03]) box('jacket', .07, .07, L, e * (W / 2 - .035), f, 0);
    const joint = q => { for (const e of [-1, 1]) box('jacket', .07, H, .07, e * (W / 2 - .035), yc, q); box('jacket', W, .07, .07, 0, y0 + H - .035, q); }; joint(-L / 2 + .035);
    secs.forEach((f, i) => {
      const l = f * L, c = z + l / 2; z += l; joint(Math.min(z, L / 2 - .035));
      for (const e of [-1, 1]) { rbox('cab', .03, H - .26, l - .18, .012, e * (W / 2 - .03), yc, c); }
      const x = -W / 2 + .015;
      if (i !== 2) doorSet(x, yc, c, H - .3, l / 2 - .13);
      if (i === 0) { box('rubber', .02, H * .52, l * .62, x, yc, c); for (let k = 0; k < 11; k++) box('jacket', .05, .02, l * .62, x - .012, yc - H * .24 + k * H * .048, c, 0, 0, .6); }
      if (i === 1 || i === 3) { K.gauge(x - .05, yc + .38, c, -PI / 2); }
      if (i === 4 || i === 5) { cyl('chrome', .15, .035, x - .012, yc + .32, c - l * .1, 'x', 28); cyl('rubber', .12, .04, x - .013, yc + .32, c - l * .1, 'x', 28); }
      if (i === 2) for (const [q, m] of [[-.2, 'pBlue'], [.2, 'pGreen']]) { cyl('steelIn', .1, .04, x - .01, y0 + .75 - q, c + q, 'x', 18); tube(m, [[x, y0 + .75 - q, c + q], [x - .32, y0 + .75 - q, c + q], [x - .32, y0 + H + .5, c + q]], .055); K.valve(x - .32, y0 + 1.5, c + q, .055, 'y', 'x', -1); K.gauge(x - .4, y0 + 1.85, c + q, -PI / 2); }
    });
    label(name, .62, .08, -W / 2 - .022, y0 + H - .17, L * .02, -PI / 2);
    // Drive panel at the fan end
    const vz = L / 2 - .5; rbox('white', .2, .72, .46, .02, -W / 2 - .09, yc + .05, vz); box('device', .006, .1, .16, -W / 2 - .193, yc + .24, vz); for (const [q, m] of [[-.1, 'led'], [0, 'yellow'], [.1, 'red']]) cyl(m, .014, .014, -W / 2 - .195, yc + .08, vz + q, 'x', 10); cyl('steelIn', .014, H - yc + y0 + .42, -W / 2 - .09, yc + .41 + (H - yc + y0) / 2 - .02, vz, 'y', 8);
    // Flexible connectors on the two duct outlets
    for (const e of [-1, 1]) { const q = e * (L / 2 - .78), y = y0 + H; box('steelIn', 1.02, .05, 1.02, 0, y + .02, q); for (let k = 0; k < 4; k++) box('rubber', .92 + (k % 2) * .05, .035, .92 + (k % 2) * .05, 0, y + .062 + k * .033, q); box('steelIn', 1, .03, 1, 0, y + .2, q); }
    return { top: y0 + H + .2, out: L / 2 - .78, coil: [-W / 2 - .305, y0 + H + .5, -L / 2 + L * (.27 + .085)] };
  }

  function chiller(name) {
    const L = 4.7; K.unit(name, 2.1, 2.35, L + .5); pad(2.5, L + .8); for (const e of [-1, 1]) { box('cabDark', .14, .16, L, e * .8, .18, 0); for (const z of [-1.7, 0, 1.7]) box('cabDark', 1.7, .12, .16, 0, .2, z); }
    for (const [x, m, y] of [[.48, 'rubber', .82], [-.5, 'teal', .82]]) {
      cyl(m, .44, L - .5, x, y, 0, 'z', 32); for (const z of [-1.5, 1.5]) box('cabDark', .7, .4, .1, x, .42, z);
      for (const e of [-1, 1]) { const z = e * (L / 2 - .25); cyl('valve', .53, .05, x, y, z, 'z', 32); cyl('valve', .53, .05, x, y, z + e * .08, 'z', 32); ball(m === 'rubber' ? 'cabDark' : 'teal', .44, x, y, z + e * .1, 1, 1, .42, 24); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; cyl('steelIn', .017, .19, x + Math.cos(a) * .487, y + Math.sin(a) * .487, z + e * .04, 'z', 6); } }
      for (const z of [-.9, .2, 1.1]) ring('steelIn', .442, .008, x, y, z, 'z', 28);
    }
    for (const z of [-1.05, 1.05]) { cyl('teal', .33, .95, 0, 1.72, z, 'z', 26); for (let i = -4; i <= 4; i++) cyl('teal', .355, .022, 0, 1.72, z + i * .085, 'z', 26); for (const e of [-1, 1]) { cyl('valve', .37, .04, 0, 1.72, z + e * .49, 'z', 26); } cyl('teal', .26, .3, 0, 1.72, z + Math.sign(z) * .62, 'z', 22, .3); rbox('cabDark', .3, .16, .34, .02, 0, 2.1, z); tube('rubber', [[.12, 1.72, z + Math.sign(z) * .7], [.48, 1.72, z + Math.sign(z) * .7], [.48, 1.2, z + Math.sign(z) * .7]], .11); tube('teal', [[-.1, 1.55, z], [-.5, 1.55, z], [-.5, 1.2, z]], .08); K.valve(-.5, 1.36, z, .07, 'y', 'x', -1); }
    cyl('teal', .17, 1.1, -.62, 1.78, 0, 'y', 22); ball('teal', .17, -.62, 2.33, 0, 1, .5); 
    rbox('white', .26, 1.05, .8, .02, -1.02, 1.5, 0); box('cabDark', .3, .75, .1, -.99, .62, .3); box('cabDark', .3, .75, .1, -.99, .62, -.3); box('device', .008, .26, .38, -1.153, 1.72, 0); cyl('yellow', .045, .02, -1.155, 1.4, .24, 'x', 16); cyl('red', .032, .05, -1.17, 1.4, .24, 'x', 16); for (const [q, m] of [[-.26, 'led'], [-.18, 'led'], [-.1, 'yellow']]) cyl(m, .014, .014, -1.155, 1.4, q, 'x', 10); label('CHILLER', .5, .065, -1.156, 1.94, 0, -PI / 2);
    // Water nozzles at the far end, turned up
    const n = []; for (const [x, m] of [[.48, 'pBlue'], [-.5, 'pGreen']]) for (const q of [0, 1]) { const z = L / 2 - .62 - q * .52 + (x > 0 ? 0 : 0); cyl('steelIn', .17, .05, x, 1.3, z, 'y', 18); n.push([x, 1.28, z, m]); } return n;
  }

  function pump(name) {
    K.unit(name, .95, 1.15, 2); for (const x of [-.36, .36]) for (const z of [-.72, .72]) { cyl('yellow', .05, .1, x, .05, z, 'y', 10); for (let i = 0; i < 3; i++) ring('steelIn', .055, .009, x, .02 + i * .03, z, 'y', 12); }
    box('concrete', .86, .2, 1.8, 0, .2, 0); box('cabDark', .5, .06, 1.6, 0, .33, 0); const y = .68;
    cyl('pumpBlue', .2, .62, 0, y, .42, 'z', 24); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; box('pumpBlue', .035, .012, .56, Math.cos(a) * .21, y + Math.sin(a) * .21, .42, 0, 0, a); } cyl('cabDark', .22, .13, 0, y, .8, 'z', 24, .22); rbox('pumpBlue', .2, .14, .22, .015, .0, y + .27, .44); for (const z of [.2, .64]) box('pumpBlue', .4, .28, .06, 0, y - .22, z);
    cyl('yellow', .13, .2, 0, y, .0, 'z', 18); box('yellow', .26, .3, .2, 0, y - .16, 0); cyl('steelIn', .03, .5, 0, y, 0, 'z', 10);
    cyl('pumpBlue', .15, .16, 0, y, -.17, 'z', 20); cyl('pumpBlue', .29, .17, 0, y, -.34, 'z', 30); ring('pumpBlue', .25, .085, 0, y, -.34, 'z', 30); box('pumpBlue', .3, .24, .14, 0, y - .26, -.34); cyl('pumpBlue', .1, .3, .2, y + .22, -.34, 'y', 18); cyl('steelIn', .16, .035, .2, y + .38, -.34, 'y', 18); cyl('steelIn', .17, .035, 0, y, -.46, 'z', 18);
    tube('pBlue', [[0, y, -.46], [0, y, -.84], [0, 1.9, -.84]], .085, .16); K.valve(0, 1.45, -.84, .085, 'y', 'z', -1); K.gauge(.2, y + .62, -.21); tube('pBlue', [[.2, y + .38, -.34], [.2, 1.9, -.34]], .085); K.valve(.2, 1.6, -.34, .085, 'y', 'x', 1); label('PUMP', .24, .032, 0, y + .27, .553);
    return { suction: [0, 1.9, -.84], out: [.2, 1.9, -.34] };
  }

  function tank(name, r, h, m = 'jacket', text) {
    K.unit(name, r * 2, h + r * .7 + .3, r * 2); box('concrete', r * 2 + .3, .1, r * 2 + .3, 0, .05, 0); const y0 = .1 + .22 + r * .3; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; box('cabDark', .1, .5, .1, Math.cos(a) * r * .8, .32, Math.sin(a) * r * .8); }
    cyl(m, r, h, 0, y0 + h / 2, 0, 'y', 40); for (const e of [0, 1]) ball(m, r, 0, y0 + e * h, 0, 1, .33, 1, 36); for (const t of [.02, .34, .66, .98]) cyl('steelIn', r + .006, .035, 0, y0 + h * t, 0, 'y', 40);
    for (const f of [.28, .72]) K.gauge(-r - .06, y0 + h * f, 0, -PI / 2); cyl('chrome', .016, h * .5, -r - .07, y0 + h * .5, .2, 'y', 8); for (const f of [.26, .74]) cyl('steelIn', .012, .1, -r - .03, y0 + h * f, .2, 'x', 8); cyl('valve', .2, .05, -r + .01, y0 + h * .5, -r * .35, 'x', 20);
    cyl('steelIn', .1, .05, 0, y0 + h + r * .33 + .03, 0, 'y', 16); if (text) label(text, Math.min(.8, r), Math.min(.8, r) / 8, -r - .012, y0 + h * .86, 0, -PI / 2); return y0 + h + r * .33 + .05;
  }

  // Row of switchboard cubicles along z
  function board(name, n, w = .8, h = 2.1, d = .65, text = name) {
    K.unit(name, d, h + .1, n * w); box('cabDark', d - .04, .1, n * w, 0, .05, 0);
    for (let i = 0; i < n; i++) {
      const z = (i - (n - 1) / 2) * w, x = -d / 2; rbox('cab', d, h, w - .008, .008, 0, .1 + h / 2, z); rbox('cab', .025, h - .1, w - .05, .008, x - .008, .1 + h / 2, z); doorSet(x - .02, .1 + h * .5, z, h - .3, w / 2 - .06);
      if (i % 3 === 0) { for (let k = 0; k < 3; k++) { box('cabDark', .012, .32, w * .62, x - .022, .45 + k * .5, z); box('valve', .03, .13, .05, x - .035, .45 + k * .5, z - w * .16); box('red', .045, .03, .05, x - .045, .5 + k * .5, z - w * .16); label('MCC', .16, .02, x - .029, .56 + k * .5, z + w * .14, -PI / 2); } } else for (let k = 0; k < 8; k++) box('rubber', .01, .012, w * .5, x - .022, .32 + k * .035, z);
      box('rubber', .012, .16, .22, x - .022, h - .22, z - .08); box('device', .006, .1, .16, x - .03, h - .22, z - .08); for (const [q, m] of [[.12, 'led'], [.18, 'yellow'], [.24, 'red']]) cyl(m, .015, .014, x - .026, h - .22, z + q, 'x', 10); label(i % 3 === 1 ? 'DANGER  480 V' : text, .4, .05, x - .024, h - .02, z, -PI / 2);
    }
  }
  // Cable ladder: rails, rungs and dressed cables. a, b: ends; carried by rods or wall brackets
  function ladder(name, a, b, w = .5, { top = soffit, wall = 0 } = {}) {
    const alongX = Math.abs(b[0] - a[0]) > .01, L = Math.abs(alongX ? b[0] - a[0] : b[2] - a[2]), c = a.map((v, i) => (v + b[i]) / 2), P = (m, u, v, t, du, dv, h) => box(m, alongX ? du : dv, h, alongX ? dv : du, c[0] + (alongX ? u : v), c[1] + t, c[2] + (alongX ? v : u)); K.reg.runs.push({ name, pts: [a, b], w, h: .1 });
    for (const e of [-1, 1]) P('steelIn', 0, e * w / 2, 0, L, .015, .1); for (let u = -L / 2 + .15; u < L / 2; u += .3) P('steelIn', u, 0, -.03, .03, w, .015);
    [-.36, -.24, -.12, .02, .17, .3].forEach((f, i) => { const g = [c[0], c[1] + .006, c[2]]; g[alongX ? 2 : 0] += f * w; cyl(i === 3 ? 'red' : 'rubber', .02 + (i % 3) * .006, L, ...g, alongX ? 'x' : 'z', 8); });
    const n = Math.max(1, Math.round(L / 1.8)); for (let i = 0; i < n; i++) { const u = -L / 2 + L * (i + .5) / n; if (wall) { P('steelIn', u, 0, -.07, .045, w, .045); P('steelIn', u, wall * (w / 2 + .06), -.07, .045, .14, .045); P('steelIn', u, wall * (w / 2 + .11), -.12, .1, .02, .3); } else { P('steelIn', u, 0, -.07, .045, w + .2, .045); for (const e of [-1, 1]) { const x = c[0] + (alongX ? u : e * (w / 2 + .06)), z = c[2] + (alongX ? e * (w / 2 + .06) : u); K.rod(x, z, c[1] - .1, typeof top === 'function' ? top(x, z) : top, .007, name); } } }
  }
  ahu = K.wrap('air', ahu); chiller = K.wrap('cooling', chiller); pump = K.wrap('cooling', pump); board = K.wrap('power', board); ladder = K.wrap('power', ladder); toilet = K.wrap('water', toilet); urinal = K.wrap('water', urinal);
  { const t = tank; tank = (n, ...a) => K.as(/hot|heater/i.test(n) ? 'hot' : 'cooling', () => t(n, ...a)); }
  live.ladder = ladder;
  const up = (p, y) => [p[0], y, p[2]];
  const extinguisher = K.wrap('fire', (x, y, z, ry) => at(x, y, z, ry, () => { box('red', .26, .8, .02, 0, 1.05, .01); cyl('red', .075, .46, 0, .95, .1, 'y', 18); ball('red', .075, 0, 1.18, .1, 1, .6); cyl('valve', .02, .08, 0, 1.25, .1, 'y', 8); box('valve', .03, .025, .16, 0, 1.3, .13); tube('rubber', [[.02, 1.26, .1], [.11, 1.26, .1], [.11, .92, .1]], .011, .06, 7); }));

  // ---- Plant level: two mirrored halls beside the auditorium, 8.8 m tall ----
  for (const s of [1, -1]) {
    const A = s > 0 ? 0 : PI, X = v => v * s, id = n => (s > 0 ? n : n + 2);
    // Air handlers with supply into the seating plenum and return high in the splayed wall
    [[-45.98, 3.75, 6.9, -1], [-56.52, 3.2, 6.3, 1]].forEach(([z, yS, yR], i) => {
      const name = 'AHU-0' + id(i + 1); let q; at(X(21.6), F, z, A, () => { q = ahu(name); }); const e = i ? 1 : -1, zs = z + e * q.out, zr = z - e * q.out;
      K.duct(name + ' supply', [[X(21.6), F + q.top, zs], [X(21.6), F + yS, zs], [X(2.6), F + yS, zs]], .85, i ? .5 : .6, { skip: p => Math.abs(p[0]) > 18.2 && Math.abs(p[0]) < 19.6 });
      for (const x of [4, 7, 10]) { const y = F + yS + (i ? .25 : .3), t = soffit(X(x), zs); if (t - y > .06) { cyl('galv', .19, t - y, X(x), (t + y) / 2, zs, 'y', 20); cyl('steelIn', .25, .03, X(x), t - .015, zs, 'y', 20); cyl('steelIn', .23, .03, X(x), y + .015, zs, 'y', 20); } }
      const wx = wallX(zr) + .25; K.duct(name + ' return', [[X(21.6), F + q.top, zr], [X(21.6), F + yR, zr], [X(wx), F + yR, zr]], .85, .6);
      // Volume damper and access door on the supply
      box('cabDark', .3, .16, .05, X(17), F + yS, zs + .47); box('red', .16, .02, .03, X(17), F + yS, zs + .5); box('jacket', .5, .02, .42, X(15.8), F + yS - (i ? .26 : .31), zs);
      // Coil pipes up to the rack
      const cz = [-.2, .2].map(d => at(X(21.6), F, z, A, () => K.world(q.coil[0], q.coil[1], q.coil[2] + d)));
      K.pipe(name + ' chilled water', [cz[0], up(cz[0], F + 4.7), [X(19.1), F + 4.7, cz[0][2]]], .055, 'pBlue', { hang: false, flange: 0 }); K.pipe(name + ' return water', [cz[1], up(cz[1], F + 5.08), [X(18.6), F + 5.08, cz[1][2]], [X(18.6), F + 4.7, cz[1][2]]], .055, 'pGreen', { hang: false, flange: 0 });
    });
    // Pipe rack: chilled water supply, return and condenser water on shared trapezes
    for (const [x, m, t] of [[19.1, 'pBlue', 'CHW SUPPLY'], [18.6, 'pGreen', 'CHW RETURN']]) K.pipe(t + (s > 0 ? ' north' : ' south'), [[X(x), F + 4.7, -65.7], [X(x), F + 4.7, -45.2]], .13, m, { hang: false, label: t });
    for (let z = -64.8; z < -45; z += 2.22) { box('steelIn', 1.15, .05, .05, X(18.85), F + 4.54, z); for (const x of [18.35, 19.35]) { K.rod(X(x), z, F + 4.5, soffit(X(x), z), .009, 'CHW rack'); } for (const x of [18.6, 19.1]) ring('steelIn', .137, .01, X(x), F + 4.7, z, 'z', 16); }
    // Chillers, fed from the rack's south end
    [[14.5, -64.9], [15.4, -61.35]].forEach(([x, z], i) => { let n; at(X(x), F, z, s > 0 ? PI / 2 : -PI / 2, () => { n = chiller('Chiller ' + id(i + 1)).map(([a, b, c, m]) => [K.world(a, b, c), m]); });
      n.forEach(([p, m], j) => { const tie = (x, y0, y1) => { cyl('steelIn', .007, y1 - y0 - .2, x, (y0 + y1) / 2, p[2], 'y', 6); cyl('steelIn', .112, .04, x, y0, p[2], 'x', 14); }; const sup = j % 2, y = F + (sup ? 5.12 : 4.25), yc = F + 5.5 + (3 - j) * .4 + i * .9; if (j === 0) tie((p[0] + X(18.2)) / 2, y, y + .87); if (j === 3) for (const x of [p[0] - 1.6 * s, p[0] - 4 * s]) tie(x, yc, yc + .4); if (j < 2) K.pipe('Chiller ' + id(i + 1) + ' water ' + j, [p, up(p, y), [X(sup ? 18.6 : 19.1), y, p[2]], [X(sup ? 18.6 : 19.1), F + 4.7, p[2]]], .1, sup ? 'pGreen' : 'pBlue', { flange: 2, step: 3, hang: !!sup }); else { const wx = wallX(p[2]) + .25; K.pipe('Chiller ' + id(i + 1) + ' condenser ' + j, [p, up(p, yc), [X(wx), yc, p[2]]], .1, 'jacket', { flange: 2, step: 2.2, hang: j === 2, skip: q => Math.abs(q[0]) < wallX(p[2]) + 1, label: 'CONDENSER WATER' }); } at(p[0], p[1], p[2], 0, () => K.valve(0, .75, 0, .1, 'y', 'z', s > 0 ? -1 : 1)); }); });
    // Pumps with their own headers
    { const hs = [], ho = []; for (const x of [13.9, 15.5, 17.1]) { let q; at(X(x), F, -57.2, s > 0 ? 0 : PI, () => { q = pump('Pump ' + x + (s > 0 ? ' N' : ' S')); hs.push(K.world(...q.suction)); ho.push(K.world(...q.out)); }); }
      const yh = F + 2.45; for (const [l, m, t, y] of [[hs, 'pBlue', 'pump suction', yh], [ho, 'pBlue', 'pump discharge', yh + .42]]) { l.forEach(p => K.pipe(t + ' riser', [p, up(p, y)], .085, m, { hang: false, flange: 0 })); const xs = l.map(p => p[0]), x0 = Math.min(...xs.map(Math.abs)) - .3, x1 = t === 'pump suction' ? 18.6 : 19.1; K.pipe(t + ' header', [[X(x0), y, l[0][2]], [X(x1), y, l[0][2]], [X(x1), F + 4.7, l[0][2]]], .11, t === 'pump suction' ? 'pGreen' : m, { step: 1.7, label: t === 'pump suction' ? 'CHW RETURN' : 'CHW SUPPLY' }); } }
    // Switchboards along the outer wall, cable ladder above
    at(X(23.4), F, -72.6, A, () => board('SWITCHBOARD', 10, .8, 2.1, .75)); ladder('Power ladder' + s, [X(23.3), F + 2.75, -82.2], [X(23.3), F + 2.75, -67.9], .5); for (let i = 0; i < 10; i++) for (const e of [-.1, 0, .1]) cyl('rubber', .018, .5, X(23.3) + e, F + 2.45, -76.2 + i * .8, 'y', 6);
    ladder('Hall ladder' + s, [X(23.45), F + 3.1, -67], [X(23.45), F + 3.1, -43.6], .5, { wall: s }); for (const z of [-46, -54.2]) tube('steelIn', [[X(23.2), F + 3.1, z], [X(22.95), F + 3.1, z]], .02);
    // Buffer tanks at the back with a common pipe to the hall
    const ty = []; for (const z of [-88.6, -91.4, -94.2]) at(X(21.6), F, z, A, () => ty.push([z, tank('Buffer tank' + z + s, .78, 1.75, 'jacket', 'BUFFER TANK')]));
    for (const [z, y] of ty) K.pipe('Tank branch', [[X(21.6), F + y, z], [X(21.6), F + 3.02, z], [X(19.4), F + 3.02, z]], .06, 'pGreen', { flange: 0, step: 1.6 });
    K.pipe('Buffer main' + s, [[X(19.4), F + 3.02, -94.6], [X(19.4), F + 3.02, -87.4], [X(15.6), F + 3.02, -87.4], [X(15.6), F + 3.02, -66.6], [X(18.6), F + 3.02, -66.6], [X(18.6), F + 4.7, -66.6], [X(18.6), F + 4.7, -65.7]], .08, 'pGreen', { label: 'CHW RETURN' });
    K.use('hot'); // Heat exchangers and hot water between the columns
    for (const z of [-71.2, -78.6]) at(X(8.2), F, z, A, () => { K.unit('Heat exchanger', .9, 1.8, 1.9); pad(1.2, 2.1); for (const e of [-.62, .62]) box('pumpBlue', .74, 1.6, .06, 0, .95, e); for (let i = 0; i < 34; i++) box(i % 2 ? 'steelIn' : 'chrome', .64 + (i % 2) * .03, 1.42, .018, 0, .95, -.56 + i * .033); for (const x of [-.31, .31]) for (const y of [.35, .75, 1.15, 1.6]) { cyl('steelIn', .017, 1.66, x * 1.07, y, 0, 'z', 8); for (const e of [-.72, .72]) cyl('valve', .032, .05, x * 1.07, y, e, 'z', 6); } for (const y of [.5, 1.4]) for (const x of [-.18, .18]) { cyl('steelIn', .12, .04, x, y, .68, 'z', 18); cyl(x > 0 ? 'red' : 'pGreen', .075, .16, x, y, .76, 'z', 16); } label('HEAT EXCHANGER', .5, .063, 0, 1.68, .652); });
    for (const z of [-85.6, -88.2]) { let y; at(X(8.2), F, z, A, () => { y = tank('Hot water' + z + s, .62, 1.5, 'cab', 'HOT WATER'); }); K.pipe('Hot water branch', [[X(8.2), F + y, z], [X(8.2), F + 2.95, z], [X(6.6), F + 2.95, z]], .045, 'jacket', { flange: 0, hang: false }); }
    K.pipe('Hot water main' + s, [[X(6.6), F + 2.95, -89], [X(6.6), F + 2.95, -68.6]], .06, 'jacket', { label: 'HOT WATER' });
    K.use(); // Back wall: battery cabinets; sprinkler main and heads; extinguishers
    at(X(8.4), F, -97.55, PI / 2, () => board('UPS', 8, .75, 1.95, .7)); ladder('UPS ladder' + s, [X(5.4), F + 2.6, -97.5], [X(13.2), F + 2.6, -97.5], .4);
    K.pipe('Fire main' + s, [[X(2.6), F + 3.05, -95.8], [X(2.6), F + 3.05, -68.2]], .055, 'red', { label: 'FIRE MAIN' }); for (let z = -94.6; z < -68; z += 3.2) K.head(X(2.6), F + 2.92, z);
    K.pipe('Hall fire main' + s, [[X(20.2), F + 7.9, -66.4], [X(20.2), F + 7.9, -42.2]], .055, 'red', { label: 'FIRE MAIN', skip: () => false }); for (let z = -65.5; z < -42; z += 3.2) K.head(X(20.2), F + 7.77, z);
    extinguisher(X(16.52), F, -82.4 + .1, -s * PI / 2); extinguisher(X(23.88), F, -42.4, -s * PI / 2);
    // Under the seating: thermal stores where the rake is high, and a tidy store further forward
    at(X(4.1), F, -42.1, s > 0 ? PI / 2 * 0 : PI, () => tank('Thermal store' + s, 1.3, 3.6, 'jacket', 'THERMAL STORE')); K.pipe('Store pipe' + s, [[X(4.1), F + 4.48 + .1, -42.1], [X(4.1), F + 5.3, -42.1], [X(wallX(-42.1) + .25), F + 5.3, -42.1]], .08, 'pGreen', { label: 'CHW RETURN' });
    at(X(11.6), F, -42.6, s > 0 ? 0 : PI, () => board('DISTRIBUTION BOARD', 4, .8, 2.1, .6));
    at(X(12), F, -31.6, -PI / 2, () => board('DISTRIBUTION BOARD', 8, .8, 2.1, .6)); ladder('Passage ladder' + s, [X(3), F + 3, -31.6], [X(21), F + 3, -31.6], .4, { top: LOW - .45 });
    // Lights
    for (const x of [4.5, 13]) for (const z of [-94, -86.2, -78.2, -70.2]) K.batten(X(x), F + 2.98, z, 'z', 1.5, soffit(X(x), z));
    for (const z of [-93, -89.6]) K.batten(X(18.2), F + 2.98, z, 'z', 1.5, soffit(X(18.2), z)); for (const z of [-80, -74.6, -70]) K.batten(X(20.6), F + 2.98, z, 'z', 1.5, soffit(X(20.6), z));
    for (const [x, z] of [[19.9, -41.4], [17.2, -50.4], [17.2, -55.4], [11.7, -62.6], [18.9, -60.6], [20.3, -63.4], [22.4, -52], [22.4, -62.6], [12.8, -66.4]]) K.batten(X(x), F + 5.05, z, 'z', 1.5, soffit(X(x), z));
    for (const [x, z] of [[8.7, -44.6], [8.4, -50.2], [3.4, -50.2], [2.2, -37], [10.6, -37.4]]) K.batten(X(x), soffit(X(x), z) - .3, z, 'x', 1.4, soffit(X(x), z)); for (const x of [6, 13, 20]) K.batten(X(x), F + 4, -33, 'x', 1.5, LOW - .45);
    for (const [x, z, h] of [[17.6, -48, 4.6], [16.6, -56, 4.6], [16, -62.6, 5], [21, -70, 2.7], [21, -77.5, 2.7], [13.2, -75.8, 2.7], [6, -82, 2.7], [10.2, -92.2, 2.7], [19, -91, 2.7], [8.8, -44.4, 4.2], [8, -51, 2.9], [12, -33, 4]]) lampAt(X(x), F + h - .35, z, 17, 14);
  }
  K.use('fire'); // Fire pump set and the scissor lift under the stage
  at(-1.6, F, -78, PI / 2, () => { K.unit('Fire pump', 1.2, 1.5, 2.6); pad(1.5, 2.9); box('cabDark', .7, .16, 2.4, 0, .18, 0); cyl('red', .24, .8, 0, .72, .55, 'z', 24); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; box('red', .03, .012, .7, Math.cos(a) * .25, .72 + Math.sin(a) * .25, .55, 0, 0, a); } cyl('yellow', .14, .24, 0, .72, .02, 'z', 16); cyl('red', .32, .4, 0, .72, -.42, 'z', 28); ring('red', .28, .1, 0, .72, -.42, 'z', 28); for (const e of [-1, 1]) { cyl('steelIn', .17, .04, e * .5, .72, -.42, 'x', 18); cyl('red', .11, .24, e * .4, .72, -.42, 'x', 16); } rbox('red', .3, 1.2, .7, .02, .0, .9, 1.62); box('device', .006, .14, .22, -.155, 1.2, 1.62); label('FIRE PUMP', .5, .063, -.156, 1.42, 1.62, -PI / 2); });
  { const a = [-2.02, F + .72, -78.5], y = F + 3.05; K.pipe('Fire pump riser', [[-1.18, F + .72, -77.5], [-1.18, F + .72, -77.05], [-1.18, y, -77.05], [-2.6, y, -77.05]], .09, 'red', { hang: false, flange: 0 }); void a; }
  K.use(); at(0, F, -65, 0, () => { K.unit('Stage lift', 5.8, 1.6, 3.2); box('cabDark', 5.8, .12, 3.2, 0, .06, 0); for (const z of [-1.35, 1.35]) for (const [x, e] of [[-1.35, 1], [-1.35, -1], [1.35, 1], [1.35, -1]]) box('steelIn', 2.75, .12, .07, x, .8, z + e * .045, 0, 0, e * .46); for (const x of [-2.55, -.15, .15, 2.55]) for (const y of [.2, 1.4]) cyl('steelIn', .045, 2.9, x, y, 0, 'z', 12); for (const x of [-1.35, 1.35]) { cyl('steelIn', .07, 2.8, x, .8, 0, 'z', 14); for (const z of [-.7, .7]) { cyl('chrome', .045, .8, x, .85, z, 'y', 14); cyl('cabDark', .075, .55, x, .4, z, 'y', 16); } } box('cabDark', 5.8, .14, 3.2, 0, 1.53, 0); box('laminate', 5.76, .03, 3.16, 0, 1.615, 0); for (const e of [-1, 1]) { box('yellow', 5.82, .05, .02, 0, 1.53, e * 1.605); box('yellow', .02, .05, 3.2, e * 2.905, 1.53, 0); } label('STAGE LIFT', .8, .1, 0, 1.53, 1.62); label('KEEP CLEAR', .8, .1, 1.6, .06, 1.611); });
  // Painted walkway through the plant
  for (const s of [1, -1]) for (const e of [-.65, .65]) { box('yellow', .08, .006, 30, s * (14.6 + e) , F + .003, -82.6); } for (const e of [-.65, .65]) box('yellow', 26, .006, .08, 0, F + .003, -83.9 + e);
  K.flush('PL-01');

  // ---- Exhibit level and upper support rooms ----
  for (const s of [1, -1]) {
    const A = s > 0 ? 0 : PI, X = v => v * s, id = s > 0 ? 'AHU-01' : 'AHU-02';
    { let q; at(X(17.1), LOW, -22.6, A + PI, () => { q = ahu(id, 5.6, 2, 1.9); }); const y = LOW + 4.6; for (const [e, wx, n] of [[1, 14.9, 'foyer supply'], [-1, 21.8, 'corridor return']]) K.duct(n + s, [[X(17.1), LOW + q.top, -22.6 + e * q.out], [X(17.1), y, -22.6 + e * q.out], [X(wx), y, -22.6 + e * q.out]], .8, .5, { top: SLAB });
      const c = [-.2, .2].map(d => at(X(17.1), LOW, -22.6, A + PI, () => K.world(q.coil[0], q.coil[1], q.coil[2] + d))); c.forEach((p, i) => K.pipe('Coil ' + i + s, [p, up(p, LOW + 3.3 + i * .35), ...((s > 0) === !!i ? [[p[0] + .4 * s, LOW + 3.3 + i * .35, p[2]]] : []), [p[0] + ((s > 0) === !!i ? .4 * s : 0), LOW + 3.3 + i * .35, -14.6]], .055, i ? 'pGreen' : 'pBlue', { top: SLAB, flange: 0, label: i ? 'CHW RETURN' : 'CHW SUPPLY' }));
      for (const x of [16.2, 17.8]) { let p; at(X(x), LOW, -15.6, PI, () => { p = pump('Room pump' + x + s); p = [K.world(...p.suction), K.world(...p.out)]; }); K.pipe('Room pump pipe', [p[0], up(p[0], LOW + 2.7), [p[0][0], LOW + 2.7, -13.8]], .06, 'pGreen', { hang: false, flange: 0 }); K.pipe('Room pump pipe out', [p[1], up(p[1], LOW + 2.3), [p[1][0], LOW + 2.3, -13.8]], .06, 'pBlue', { hang: false, flange: 0 }); }
      for (const z of [-24.5, -19.8, -15.4]) K.batten(X(20), LOW + 3.2, z, 'z', 1.5, SLAB); lampAt(X(19.7), LOW + 2.8, -21); lampAt(X(19), LOW + 2.8, -15.5); extinguisher(X(21.24), LOW, -19.2, -s * PI / 2); }
    // Electrical rooms
    at(X(18), LOW, 14.55, -PI / 2, () => board('DISTRIBUTION BOARD', 6, .8, 2.1, .6)); ladder('Board ladder' + s, [X(15.6), LOW + 2.65, 14.64], [X(20.6), LOW + 2.65, 14.64], .4, { wall: 1 }); K.batten(X(19.6), LOW + 3.1, 11.8, 'x', 1.4, SLAB); lampAt(X(19.4), LOW + 2.7, 11);
    at(X(23.5), LOW, -73.4, A, () => board('SWITCHBOARD', 10, .8, 2.1, .7)); ladder('Stage power' + s, [X(23.6), LOW + 2.75, -78.4], [X(23.6), LOW + 2.75, -67.7], .5, { wall: s }); for (const z of [-75.6, -70.6]) K.batten(X(20.4), LOW + 3.2, z, 'z', 1.5, SLAB); lampAt(X(20.4), LOW + 2.8, -73);
    // Small plant room by the meeting rooms: hot water and pumps
    { const top = CAT - .2; for (const z of [18.6, 20.8]) { let y; at(X(17.3), LOW, z, A + PI, () => { y = tank('Heater' + z + s, .7, 1.7, 'cab', 'HOT WATER'); }); K.pipe('Heater flow', [[X(17.3), LOW + y, z], [X(17.3), LOW + 3.2, z], [X(18.9), LOW + 3.2, z]], .05, 'jacket', { top, flange: 0, hang: false }); } K.pipe('Hot water header' + s, [[X(18.9), LOW + 3.2, 18.1], [X(18.9), LOW + 3.2, 26.95]], .06, 'jacket', { top, label: 'HOT WATER', skip: p => Math.abs(p[2] - 19.8) < .4 }); at(X(16.35), LOW, 24.4, A + PI, () => board('DISTRIBUTION BOARD', 5, .7, 2, .5)); for (const z of [18.9, 22.6]) K.batten(X(20.2), LOW + 3.2, z, 'z', 1.4, top); K.batten(X(18), LOW + 3.2, 25, 'z', 1.4, top); lampAt(X(19.4), LOW + 2.8, 21.5); }
    // Upper support rooms: a low air handler each side, joined by one return duct
    { let q; at(X(10.3), CAT, 23, s > 0 ? PI / 2 : -PI / 2, () => { q = ahu(s > 0 ? 'AHU-03' : 'AHU-04', 4.6, 1.8, 1.5); }); const y = CAT + 2.75, o = q.out; K.duct('Upper supply' + s, [[X(10.3 + o), CAT + q.top, 23], [X(10.3 + o), y, 23], [X(21.35), y, 23]], .8, .4, { top: SLAB }); K.duct('Upper return' + s, [[X(10.3 - o), CAT + q.top, 23], [X(10.3 - o), y, 23], [X(0), y, 23]], .8, .4, { top: SLAB });
      for (const x of [14.6, 18]) { cyl('galv', .16, .3, X(x), y - .33, 23, 'y', 18); cyl('white', .27, .03, X(x), y - .49, 23, 'y', 24, .2); cyl('rubber', .13, .012, X(x), y - .507, 23, 'y', 20); } for (const x of [1.6, 4.8]) { box('white', .62, .03, .62, X(x), y - .22, 23); for (let k = -4; k <= 4; k++) box('cabDark', .54, .01, .02, X(x), y - .24, 23 + k * .06); }
      const c = [-.2, .2].map(d => at(X(10.3), CAT, 23, s > 0 ? PI / 2 : -PI / 2, () => K.world(q.coil[0], q.coil[1], q.coil[2] + d))); c.forEach((p, i) => { const e = Math.sign(p[2] - 23), zt = 23 + e * 3.95, y2 = CAT + 2.75 + i * .2; void zt; K.pipe('Upper coil ' + i + s, [p, up(p, y2), [p[0], y2, e > 0 ? 26.9 : 19]], .05, i ? 'pGreen' : 'pBlue', { top: SLAB, flange: 0 }); });
      for (const [x, z] of [[16, 20.6], [19.2, 24.9], [9.4, 20.6], [2.6, 21], [2.6, 25.6]]) K.batten(X(x), CAT + 2.95, z, 'x', 1.4, SLAB); lampAt(X(16.5), CAT + 2.6, 21.5); lampAt(X(9.5), CAT + 2.6, 20.2); at(X(20.95), CAT, 20.4, A, () => board('DISTRIBUTION BOARD', 3, .7, 1.9, .4)); extinguisher(X(21.24), CAT, 25.4, -s * PI / 2); }
    // Corridors behind the rooms, and the doors' light switches
    for (const z of [-25, -17, -8, 1, 10, 19, 28]) { K.batten(X(22.7), LOW + 3.1, z, 'z', 1.5, SLAB); } for (const z of [-46, -54, -62]) K.batten(X(22.7), LOW + 3.1, z, 'z', 1.5, SLAB); for (const z of [-22, -4, 14, 26, -50, -60]) lampAt(X(22.7), LOW + 2.7, z, 16, 10);
  }
  lampAt(0, CAT + 2.6, 22);
  live.switches = [];
  // Switch plates beside every room door
  for (const q of WALLS) for (const d of q.doors) {
    if (d[2] === 'gap' || d[2] === 'roll' || !d.at.length || d.at[0].w === undefined) continue; const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), ux = (q.b[0] - q.a[0]) / L, uz = (q.b[1] - q.a[1]) / L;
    let t = d[0] + d[1] / 2 + .24; const free = v => v > .3 && v < L - .3 && !q.doors.some(o => o !== d && Math.abs(o[0] - v) < o[1] / 2 + .12) && !WALLS.some(o => o !== q && o.y0 < d.at[0].y + 1.2 && o.y1 > d.at[0].y + 1.2 && (() => { const wx = o.b[0] - o.a[0], wz = o.b[1] - o.a[1], W = Math.hypot(wx, wz), x = q.a[0] + ux * v - o.a[0], z = q.a[1] + uz * v - o.a[1], a = (x * wx + z * wz) / W; return a > -.1 && a < W + .1 && Math.abs(x * wz - z * wx) / W < o.t / 2 + .16; })()); if (!free(t)) t = d[0] - d[1] / 2 - .24; if (!free(t)) continue;
    for (const o of d.at) for (const e of [1, -1]) at(q.a[0] + ux * t - uz * e * (q.t / 2 + .006), o.y, q.a[1] + uz * t + ux * e * (q.t / 2 + .006), Math.atan2(-uz * e, ux * e), () => { K.use('light'); { const px = q.a[0] + ux * t - uz * e * (q.t / 2 + .5), pz = q.a[1] + uz * t + ux * e * (q.t / 2 + .5); live.switches.push({ x: px, y: o.y, z: pz, zone: zoneAt(px, pz, o.y) }); } rbox('white', .13, .13, .014, .006, 0, 1.16, 0); for (const x of [-.028, .028]) rbox('white', .046, .085, .014, .004, x, 1.16, .009, .06); if (o.metal) { box('red', .1, .1, .04, 0, 1.45, .015); box('white', .06, .035, .004, 0, 1.45, .037); } });
  }
  K.use();

  // ---- Restrooms ----
  live.mirrors = [];
  for (const s of [1, -1]) {
    const men = s > 0, X = v => v * s, A = men ? 0 : PI, ce = LOW + 2.9, wW = 14.75, wB = 8.75, y = LOW;
    const arcZ = x => -Math.sqrt(20.42 ** 2 - x * x);
    // Ceiling, following the curved wall, with a shadow gap and downlights
    { const pts = [[X(wB), -24.8], [X(wW), -24.8]]; for (let i = 0; i <= 12; i++) { const x = wW + (wB - wW) * i / 12; pts.push([X(x), arcZ(x) - .02]); } const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: false }).rotateX(-PI / 2).translate(0, ce, 0); K.put('white', g); box('white', wW - wB, .08, 2.34, X((wW + wB) / 2), ce + .04, -26.06); }
    const down = K.wrap('light', (x, z) => { cyl('chrome', .062, .012, X(x), ce - .005, z, 'y', 20); cyl('glowIn', .046, .014, X(x), ce - .007, z, 'y', 18); K.reg.lights.push([X(x), ce, z]); });
    for (const z of [-23.6, -22, -20.4, -18.9]) { down(10.4, z); down(12.4, z); } for (let i = 0; i < 6; i++) if (-22.8 + i * 1.05 < -17) down(14, -22.8 + i * 1.05); for (const x of [10, 12, 14]) down(x, -26.1); lampAt(X(11.4), LOW + 2.2, -22.6, 9.5, 9, 0xfff3e2); lampAt(X(11.8), LOW + 2.2, -18.8, 8.5, 8, 0xfff3e2);
    box('white', .6, .02, .6, X(11.4), ce - .01, -21.2); for (let k = -4; k <= 4; k++) box('cabDark', .5, .008, .022, X(11.4), ce - .022, -21.2 + k * .058); K.head(X(11.4), ce - .02, -19.6); cyl('white', .055, .04, X(11.4), ce - .02, -22.9, 'y', 18); cyl('led', .006, .01, X(11.43), ce - .042, -22.9, 'y', 6);
    // Tiled walls and skirting
    const tl = (m, w, h, x, yy, z, ry) => K.put(m, (() => { const g = new THREE.BoxGeometry(w, h, .02), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h); return g.rotateY(ry).translate(x, yy, z); })());
    tl('tileDark', 6.7, 2.9, X(wB + .012), y + 1.45, -21.45, PI / 2); tl('tile', 10.6, 2.9, X(wW - .012), y + 1.45, -19.5, PI / 2); tl('tile', 3.75, 2.9, X(10.6), y + 1.45, -24.81, 0); tl('tile', .98, 2.9, X(14.24), y + 1.45, -24.81, 0);

    // Vanity: stone counter on a timber apron, four basins, taps, soap, lit mirror
    const vz = -21.1, vl = 4.6, cx = wB + .3; rbox('counter', .58, .05, vl, .008, X(cx), y + .86, vz); box('counter', .03, .14, vl, X(cx + .275), y + .79, vz); box('laminate', .025, .3, vl - .1, X(cx + .2), y + .69, vz); box('counter', .02, .1, vl, X(wB + .035), y + .93, vz); for (const e of [-1, 0, 1]) box('steelIn', .4, .05, .05, X(cx - .06), y + .8, vz + e * 2);
    K.use('water'); for (let i = 0; i < 4; i++) {
      const z = vz - 1.65 + i * 1.1, bx = X(cx + .03);
      lathe('ceramic', [[.03, .885], [.06, .884], [.12, .892], [.17, .92], [.198, .965], [.205, 1.0], [.212, 1.003], [.215, .995], [.208, .96], [.18, .91], [.13, .885], [.0, .884]].map(([r, h]) => [r, y + h]), bx, 0, z, .92, 1.12, 36); cyl('chrome', .024, .008, bx, y + .896, z, 'y', 16); cyl('rubber', .008, .01, bx, y + .897, z, 'y', 8);
      const tx = X(wB + .1); cyl('chrome', .026, .012, tx, y + .892, z, 'y', 18); tube('chrome', [[tx, y + .885, z], [tx, y + 1.16, z], [tx + s * .17, y + 1.16, z], [tx + s * .17, y + 1.11, z]], .013, .07, 12); cyl('chrome', .016, .03, tx, y + .94, z + .028, 'z', 12); box('chrome', .012, .012, .07, tx, y + .945, z + .07);
      if (i < 3) { const q = z + .55; cyl('chrome', .032, .13, tx + s * .02, y + .95, q, 'y', 18); cyl('chrome', .012, .05, tx + s * .02, y + 1.035, q, 'y', 10); box('chrome', .07, .012, .018, tx + s * .045, y + 1.06, q); }
      tube('chrome', [[bx, y + .84, z], [bx, y + .62, z], [X(wB + .04), y + .62, z]], .017, .05, 10); cyl('chrome', .034, .09, bx, y + .66, z, 'y', 14);
    }
    K.use(); const mh = 1.15, my = y + 1.62; rbox('steelIn', .035, mh + .05, vl + .05, .008, X(wB + .042), my, vz); for (const e of [-1, 1]) { box('glowIn', .018, .018, vl - .04, X(wB + .034), my + e * (mh / 2 + .03), vz); }
    const mir = new Reflector(new THREE.PlaneGeometry(vl, mh), { textureWidth: 1024, textureHeight: 512, clipBias: 0, multisample: 4, color: 0xb9bdbc }); mir.position.set(X(wB + .066), my, vz); mir.rotation.y = s * PI / 2; mir.visible = false; mir.userData.x = null; live.mirrors.push({ mesh: mir, x: X(11.6), z: -21 });
    // Same size plain silver behind it, seen from far away and in the other views
    box('chrome', .004, mh, vl, X(wB + .06), my, vz);
    // Towels, bin and hand dryers on the end walls
    at(X(9.9), y, -24.8, 0, () => { rbox('chrome', .3, .42, .12, .015, 0, 1.35, .06); box('rubber', .22, .012, .06, 0, 1.139, .07); box('white', .2, .06, .005, 0, 1.12, .08); rbox('chrome', .32, .62, .26, .015, 0, .45, .14); box('rubber', .24, .1, .01, 0, .68, .27); }); for (const x of [10.75, 11.45]) at(X(x), y, -24.8, 0, () => { rbox('jacket', .28, .34, .2, .05, 0, 1.2, .1, 0, 0, 0, 4); box('rubber', .16, .012, .07, 0, 1.028, .12); cyl('led', .008, .006, .08, 1.28, .201, 'z', 8); });
    if (K) solids.push([X(9.95), -24.6, .42, LOW]); for (let z = vz - vl / 2; z <= vz + vl / 2; z += .4) solids.push([X(wB + .3), z, .5, LOW]);

    // Cubicles: laminate doors on pilasters, gap below, rail above
    const n = men ? 3 : 6, z0 = -23.3, p = 1.05, fx = 13.15, th = .025, H = 2.05, y0 = .14;
    for (let i = 0; i <= n; i++) { const z = z0 + i * p; box('laminate', wW - fx, H, th, X((wW + fx) / 2), y + y0 + H / 2, z); box('laminate', th, H, .16, X(fx), y + y0 + H / 2, z + (i === 0 ? .08 : i === n ? -.08 : 0)); for (const x of [fx + .04, wW - .15]) { cyl('chrome', .02, y0, X(x), y + y0 / 2, z, 'y', 10); cyl('chrome', .035, .01, X(x), y + .005, z, 'y', 12); } for (let j = 0, x = fx + .1; x < wW; x += .28, j++) solids.push([X(x), z, .19, LOW]); }
    box('chrome', .035, .035, n * p, X(fx), y + y0 + H + .02, z0 + n * p / 2);
    for (let i = 0; i < n; i++) {
      const z = z0 + (i + .5) * p, w = p - .19, hz = z - w / 2; { const leaf = new THREE.Group(), stop = [X(fx), z, .3, LOW], d = { x: X(fx), z, y: LOW, ux: 0, uz: 1, w, h: 2, stall: true, metal: false, locked: false, o: i % 3 === 1 ? 1 : 0, want: i % 3 === 1 ? 1 : 0 }; leaf.position.set(X(fx), y, hz); leaf.name = 'stall'; solids.push(stop); const set = () => { const t = d.o * d.o * (3 - 2 * d.o); leaf.rotation.y = s * (.04 + t * 1.3); stop[2] = d.o > .5 ? 0 : .3; }; set(); d.leaves = [{ set }]; DOORS.push(d); (live.stalls ||= []).push({ leaf, w, y0, H }); }
      toilet(X(wW - .02), y, z, s);
    }
    if (men) for (let i = 0; i < 4; i++) { const z = -19.55 + i * .85; urinal(X(wW - .02), y, z, s); if (i) box('laminate', .42, .95, .022, X(wW - .22), y + .98, z - .425); solids.push([X(wW - .2), z, .42, LOW]); }
    else at(X(wW - .02), y, -16.25, -s * PI / 2, () => { rbox('white', .9, .55, .12, .03, 0, 1.15, .06); box('white', .86, .03, .5, 0, .9, .3); box('white', .86, .1, .02, 0, .95, .55); box('pBlue', .5, .1, .004, 0, 1.25, .123); solids.push([X(wW - .3), -16.25, .5, LOW]); });
    // Floor drain, wet-floor board
    cyl('chrome', .075, .006, X(11.6), y + .003, -19, 'y', 24); for (let k = -2; k <= 2; k++) box('rubber', .1, .003, .008, X(11.6), y + .007, -19 + k * .022);
    for (const e of [-1, 1]) box('yellow', .3, .62, .015, X(9.6), y + .3, -17.9 - .75 + e * .12, -e * .36); 
    live.uses.push({ x: X(cx + .75), y, z: vz, r: .55, along: vl / 2, t: 'Wash your hands', snd: 'tap' }, { x: X(11.1), y, z: -24.2, r: .6, t: 'Dry your hands', snd: 'dryer' }); live.switches.push({ x: X(12.2), y, z: -24.3, zone: zoneAt(X(12.2), -22, y) });
    // Switches just inside the entrance
    at(X(12.2), y, -24.8, 0, () => { rbox('white', .13, .13, .014, .006, 0, 1.16, .01); for (const x of [-.028, .028]) rbox('white', .046, .085, .014, .004, x, 1.16, .02, .06); });
  }
  // Wall-hung pan with seat, raised lid, flush plate, paper and brush. s: which way the wall faces
  function toilet(x, y, z, s) {
    at(x, y, z, -s * PI / 2, () => {
      rbox('tile', .98, 1.12, .16, .005, 0, .56, .08); box('counter', 1, .025, .18, 0, 1.13, .09);
      const oval = (m, pts, sz = 1.32) => lathe(m, pts, 0, 0, .47, 1, sz, 36); oval('ceramic', [[.0, .13], [.07, .13], [.1, .16], [.13, .24], [.168, .34], [.183, .39], [.185, .405], [.178, .412], [.14, .408], [.128, .38], [.11, .3], [.06, .24], [0, .235]]); rbox('ceramic', .3, .24, .22, .05, 0, .285, .25, 0, 0, 0, 4); oval('white', [[.118, .413], [.12, .431], [.15, .436], [.184, .43], [.187, .416], [.118, .413]]); cyl('pBlue', .06, .004, 0, .262, .47, 'y', 20);
      const lid = new THREE.CylinderGeometry(.186, .186, .018, 36).scale(1, 1, 1.3).translate(0, 0, .24).rotateX(-1.72).translate(0, .43, .225); K.put('white', lid); for (const e of [-1, 1]) cyl('chrome', .013, .04, e * .08, .435, .22, 'x', 10);
      rbox('chrome', .24, .16, .012, .006, 0, .97, .166); for (const [q, r] of [[-.045, .042], [.055, .028]]) cyl('jacket', r, .012, q, .97, .174, 'z', 22);
      cyl('white', .055, .1, -.4, .72, .3, 'x', 22); cyl('rubber', .02, .102, -.4, .72, .3, 'x', 12); rbox('chrome', .12, .015, .13, .005, -.42, .785, .3); box('white', .098, .1, .002, -.4, .67, .355); cyl('chrome', .05, .3, .38, .16, .27, 'y', 18); cyl('chrome', .008, .2, .38, .4, .27, 'y', 8); rbox('white', .2, .4, .16, .02, .38, .22, .55 - .02);
      solids.push([x - s * .42, z, .42, LOW]); live.uses.push({ x: x - s * .95, y, z, r: .55, t: 'Flush', snd: 'flush' });
    });
  }
  function urinal(x, y, z, s) {
    at(x, y, z, -s * PI / 2, () => {
      rbox('ceramic', .36, .62, .1, .04, 0, .86, .05, 0, 0, 0, 4); const pts = [[.0, .5], [.08, .505], [.13, .55], [.16, .64], [.175, .74], [.178, .8], [.166, .808], [.15, .78], [.12, .66], [.05, .6], [0, .598]]; lathe('ceramic', pts, 0, 0, .17, 1, 1, 32); for (const e of [-1, 1]) rbox('ceramic', .05, .34, .14, .022, e * .155, .95, .1, 0, 0, 0, 4); cyl('chrome', .024, .006, 0, .602, .17, 'y', 14); tube('chrome', [[0, .5, .13], [0, .4, .13], [0, .4, .0]], .018, .05, 10); cyl('chrome', .014, .2, 0, 1.24, .05, 'y', 10); rbox('chrome', .1, .1, .05, .01, 0, 1.38, .03); cyl('rubber', .012, .006, 0, 1.38, .057, 'z', 12);
    });
  }
  K.flush('RM-01');
  live.mirrors.forEach(m => { m.mesh.name = 'mirror'; });
  for (const { leaf, w, y0, H } of live.stalls) { add('RM-01', leafGeo(w, y0, H, 0), M.laminate, { parent: leaf, shadow: false }); add('RM-01', leafGeo(w, y0, H, 1), M.chrome, { parent: leaf, shadow: false }); }
  live.lamps = lamps; live.reg = K.reg; live.kit = K;
  return K;
}
