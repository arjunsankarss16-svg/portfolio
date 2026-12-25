// Room-by-room fit-out: what a working building has on its walls, ceilings and floors.
// Positions are found by casting rays at the finished structure, so nothing floats and nothing covers a door.
// None of this is on the filed drawings, so all of it is marked as estimated.
import * as THREE from 'three';
import { tile, SIGN } from './boards.js';
import { LOW, STAGE, CAT, PLANT, SLAB, DOORS, ROOMS, FAN, Y, rowY } from './layout.js';
import { roomAt } from './plan.js';
import { height } from './landscape.js';
import { ROAD, rampY, bayY } from './ramp.js';

const PI = Math.PI, F = PLANT, YS = [0, CAT, LOW, STAGE, PLANT], V = (...a) => new THREE.Vector3(...a);

// Rays against the structure, with its triangles sorted into 2 m cells
function caster(parts, M) {
  const solid = new Set(['concrete', 'concreteOut', 'plaster', 'stoneIn', 'oak', 'slats', 'floorIn', 'floor', 'dark', 'soffitIn', 'steel', 'stone', 'tile', 'tileDark', 'white'].map(k => M[k]).filter(Boolean)), cells = new Map(), key = (x, z) => x * 1000 + z;
  for (const id of ['SH-01', 'BS-01', 'RM-01', 'AU-01', 'AU-03', 'AU-04', 'AU-05', 'PL-01', 'FY-01', 'UP-01', 'RS-01', 'ST-01', 'ST-02', 'LD-01', 'FL-01', 'DM-01']) for (const m of parts[id].meshes) {
    if (m.isInstancedMesh || m.parent !== parts[id].node || !solid.has(m.material) || (m.userData.svc && ![M.tile, M.tileDark, M.white].includes(m.material))) continue; const p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 3) { const t = [0, 1, 2].map(k => V().fromBufferAttribute(p, i + k)), x = t.map(q => q.x), z = t.map(q => q.z); if (m.userData.svc && Math.max(...x) - Math.min(...x) < .5 && Math.max(...z) - Math.min(...z) < .5) continue; for (let a = Math.floor(Math.min(...x) / 2); a <= Math.floor(Math.max(...x) / 2); a++) for (let b = Math.floor(Math.min(...z) / 2); b <= Math.floor(Math.max(...z) / 2); b++) { const k = key(a, b), l = cells.get(k); l ? l.push(t) : cells.set(k, [t]); } }
  }
  const ray = new THREE.Ray(), hit = V();
  return (x, y, z, dx, dy, dz, far) => {
    ray.origin.set(x, y, z); ray.direction.set(dx, dy, dz); let best = null, d = far; const seen = new Set(), n = Math.ceil(Math.hypot(dx, dz) * far / .8);
    for (let i = 0; i <= n; i++) { const s = n ? i * far / n : 0; if (s > d + 1.7) break; const k = key(Math.floor((x + dx * s) / 2), Math.floor((z + dz * s) / 2)); if (seen.has(k)) continue; seen.add(k); for (const t of cells.get(k) || []) if (ray.intersectTriangle(t[0], t[1], t[2], false, hit)) { const q = hit.distanceTo(ray.origin); if (q < d && q > .01) { d = q; best = t; } } }
    if (!best) return null; const nn = V().crossVectors(best[1].clone().sub(best[0]), best[2].clone().sub(best[0])).normalize(); if (nn.dot(ray.direction) > 0) nn.negate(); return { d, n: nn };
  };
}

export function makeFitout(K, M, live, solids, benches, parts) {
  const { box, rbox, cyl, ring, ball, tube, lathe, label, at, put } = K, cast = caster(parts, M), S = live.safety, mounts = live.mounts, miss = live.misses = [];
  const sign = (k, w, x, y, z, lit, ry = 0) => put(lit ? 'signLit' : 'sign', tile(new THREE.PlaneGeometry(w, w / 2), SIGN.indexOf(k), 4, 3).rotateY(ry).translate(x, y, z));
  const screen = (i, w, h, x, y, z, ry = 0, rx = 0) => put('gadget', tile(new THREE.PlaneGeometry(w, h), i, 2, 2).rotateX(rx).rotateY(ry).translate(x, y, z));
  const stop = (x, z, r) => { const [a, b, c] = K.world(x, 0, z); solids.push([a, c, r, b]); };
  const overlaps = (x, y, z, w, y0, y1) => mounts.some(m => y0 + y < m.y1 && y1 + y > m.y0 && Math.hypot(m.x - x, m.z - z) < (m.w + w) / 2 + .06);
  // Fix something to the wall seen from (x, z) in direction (dx, dz). Slides along the wall until it finds a clear, flat place
  function wall(name, x, z, dx, dz, y, w, y0, y1, f, { slide = 2.4, blind = 0, off = 0 } = {}) {
    const l = Math.hypot(dx, dz); dx /= l; dz /= l;
    for (let s = 0; s <= slide * 2 + 1; s += .5) {
      const o = (Math.ceil(s) % 2 ? 1 : -1) * Math.ceil(s) * .3, X = x - dz * o, Z = z + dx * o, ym = y + (y0 + y1) / 2, c = cast(X, ym, Z, dx, 0, dz, 16); if (!c || Math.abs(c.n.y) > .1) continue;
      const flat = [-1, 1].every(e => [y0 + .04, y1 - .04].every(h => { const q = cast(X - dz * e * w / 2, y + h, Z + dx * e * w / 2, dx, 0, dz, 16); return q && Math.abs(q.d - c.d) < .05 + w * .09; })); if (!flat) continue;
      const px = X + dx * c.d, pz = Z + dz * c.d; if (blind && c.d < blind || overlaps(px, y, pz, w, y0, y1)) continue; if (DOORS.some(d => Math.abs(d.y - y) < .6 && y0 < d.h + .1 && Math.hypot(d.x - px, d.z - pz) < d.w / 2 + w / 2 + .08)) continue;
      const nx = c.n.x, nz = c.n.z, h = Math.hypot(nx, nz); at(px + nx / h * off, y, pz + nz / h * off, Math.atan2(nx, nz), f); mounts.push({ name, x: px, z: pz, w, y0: y + y0, y1: y + y1, nx: nx / h, nz: nz / h, off }); return [px + nx / h * .7, pz + nz / h * .7];
    }
    miss.push(name + ' ' + [x, y, z].map(v => v.toFixed(1))); return null;
  }
  // Fix something to the ceiling, away from ducts, pipes and lights
  function ceiling(name, x, z, y, r, f, max = 9) {
    for (const [a, b] of [[0, 0], [.6, 0], [-.6, 0], [0, .6], [0, -.6], [.9, .9], [-.9, .9], [.9, -.9], [-.9, -.9], [1.5, 0], [0, 1.5], [-1.5, 0], [0, -1.5]]) {
      const X = x + a, Z = z + b, c = cast(X, y + 1.9, Z, 0, 1, 0, max); if (!c || Math.abs(c.n.y) < .9) continue; const top = y + 1.9 + c.d;
      if (K.reg.runs.some(q => q.pts.slice(1).some((e, i) => { const s = q.pts[i], m = (q.r || q.w / 2) + r + .05; return Math.max(s[1], e[1]) > y + 1.8 && Math.min(s[1], e[1]) < top && X > Math.min(s[0], e[0]) - m && X < Math.max(s[0], e[0]) + m && Z > Math.min(s[2], e[2]) - m && Z < Math.max(s[2], e[2]) + m; })) || K.reg.lights.some(l => Math.abs(l[1] - top) < 2 && Math.abs(l[0] - X) < r + .8 && Math.abs(l[2] - Z) < r + .8 && Math.min(Math.abs(l[0] - X), Math.abs(l[2] - Z)) < r + .12) || live.ceil.some(q => Math.hypot(q[0] - X, q[1] - Z) < q[2] + r + .1 && Math.abs(q[3] - top) < 1)) continue;
      f(X, top, Z); live.ceil.push([X, Z, r, top, name]); return true;
    }
    miss.push(name + ' ceiling ' + [x, y, z].map(v => v.toFixed(1))); return false;
  }
  live.ceil = [];
  const comms = f => K.wrap('comms', f), power = f => K.wrap('power', f);

  // ---- Small things, local axes: on a wall, facing +z ----
  const socket = power(() => { for (const e of [-.08, .08]) { rbox('white', .13, .085, .012, .005, e, .3, .006); for (const q of [-.03, .03]) { for (const u of [-.008, .008]) box('rubber', .004, .014, .002, e + q + u, .305, .0125); cyl('rubber', .003, .002, e + q, .285, .0125, 'z', 8); } } });
  const data = comms(() => { rbox('white', .085, .085, .012, .005, 0, .3, .006); for (const e of [-.018, .018]) box('rubber', .016, .014, .003, e, .3, .012); });
  const thermostat = K.wrap('air', () => { rbox('white', .11, .11, .022, .02, 0, 1.45, .011, 0, 0, 0, 3); cyl('device', .034, .004, 0, 1.45, .023, 'z', 24); });
  const speakerBox = comms(() => { rbox('white', .22, .32, .16, .025, 0, 2.5, .13, .14, 0, 0, 3); rbox('cabDark', .19, .28, .01, .02, 0, 2.489, .212, .14); box('steelIn', .06, .1, .06, 0, 2.52, .03); });
  const camera = comms(() => { rbox('white', .12, .12, .03, .01, 0, 2.62, .015); cyl('white', .018, .1, 0, 2.62, .07, 'z', 10); cyl('white', .055, .07, 0, 2.6, .13, 'y', 22); ball('rubber', .046, 0, 2.565, .13, 1, .9, 1, 18); cyl('red', .004, .004, .03, 2.6, .182, 'z', 6); });
  const clock = () => { cyl('cabDark', .17, .035, 0, 2.3, .018, 'z', 36); cyl('white', .156, .004, 0, 2.3, .037, 'z', 36); for (let i = 0; i < 12; i++) { const a = i * PI / 6; box('rubber', .008, i % 3 ? .018 : .032, .002, Math.sin(a) * .134, 2.3 + Math.cos(a) * .134, .04, 0, 0, -a); } box('rubber', .011, .085, .003, .032, 2.322, .042, 0, 0, -.96); box('rubber', .007, .125, .003, -.022, 2.355, .044, 0, 0, .37); };
  const fountain = K.wrap('water', () => { rbox('jacket', .46, .5, .36, .03, 0, .82, .18, 0, 0, 0, 3); rbox('steelIn', .44, .03, .34, .012, 0, 1.075, .18); cyl('rubber', .03, .004, 0, 1.092, .2, 'y', 16); tube('chrome', [[.15, 1.08, .1], [.15, 1.17, .1], [.11, 1.19, .13]], .011, .03, 10); rbox('steelIn', .46, .9, .06, .015, 0, 1.5, .03); rbox('rubber', .28, .34, .06, .02, 0, 1.45, .05); cyl('chrome', .012, .05, 0, 1.6, .1, 'y', 10); box('led', .05, .01, .003, 0, 1.75, .062); label('WATER', .16, .02, 0, 1.84, .062); rbox('jacket', .16, .6, .16, .01, 0, .3, .1); });
  const kiosk = comms((w, h, i) => { rbox('rubber', w + .05, h + .05, .06, .01, 0, 1.75, .035); screen(i, w, h, 0, 1.75, .067); });
  const mirror = () => { ball('chrome', .32, 0, 2.7, .1, 1, .75, .5, 28); ring('red', .3, .012, 0, 2.7, .1, 'z', 30); cyl('steelIn', .012, .12, 0, 2.7, .06, 'z', 8); };
  const hooks = () => { rbox('laminate', 1, .1, .02, .006, 0, 1.7, .01); for (let i = 0; i < 6; i++) cyl('chrome', .009, .07, -.42 + i * .168, 1.7, .05, 'z', 8); rbox('fabric', .42, .85, .09, .04, -.25, 1.28, .08, 0, 0, 0, 3); rbox('yellow', .4, .7, .08, .04, .25, 1.34, .08, 0, 0, 0, 3); };
  const refuge = K.wrap('fire', () => { rbox('pGreen', .5, .25, .008, .003, 0, 1.75, .004); label('REFUGE AREA', .46, .058, 0, 1.75, .009); rbox('steelIn', .16, .24, .03, .008, 0, 1.25, .015); cyl('red', .022, .02, 0, 1.2, .034, 'z', 16); for (let i = 0; i < 5; i++) box('rubber', .07, .005, .002, 0, 1.3 + i * .011, .031); });
  const smallSign = (t, w = .42) => () => { rbox('cabDark', w, w / 8 + .03, .012, .004, 0, 1.62, .006); label(t, w - .03, (w - .03) / 8, 0, 1.62, .013); };
  const eyewash = K.wrap('water', () => { box('pGreen', .4, .2, .006, 0, 1.75, .004); label('EYE WASH', .36, .045, 0, 1.75, .008); tube('pGreen', [[0, .95, .01], [0, .95, .26]], .02); lathe('yellow', [[0, .93], [.09, .95], [.15, 1.01], [.156, 1.01], [.1, .94], [0, .92]], 0, 0, .3, 1, 1, 26); for (const e of [-1, 1]) cyl('pGreen', .017, .05, e * .06, 1.02, .3, 'y', 12); box('yellow', .02, .02, .16, .15, .95, .26); });

  // ---- Floor-standing things, local axes: front faces +z ----
  const bins = () => { K.unit('Bins', 1.05, .95, .4); [['WASTE', 'cabDark'], ['PAPER', 'pBlue'], ['PLASTIC', 'pGreen']].forEach(([t, m], i) => { const x = (i - 1) * .345; rbox('jacket', .33, .9, .38, .015, x, .46, 0, 0, 0, 0, 3); rbox(m, .334, .1, .384, .01, x, .84, 0); box('rubber', .2, .05, .01, x, .72, .189); label(t, .2, .025, x, .84, .194); }); };
  const firePoint = K.wrap('fire', () => { K.unit('Fire point', .5, 1.75, .4); rbox('cabDark', .46, .03, .36, .01, 0, .015, 0); rbox('red', .4, 1.7, .06, .01, 0, .88, -.12); at(-.09, -.5, -.09, 0, S.bare); sign('ext', .34, 0, 1.56, -.088); rbox('white', .1, .1, .04, .008, .12, 1.18, -.075); rbox('red', .085, .085, .02, .006, .12, 1.18, -.05); });
  const totem = K.wrap('comms', i => { K.unit('Screen', .8, 1.95, .2); rbox('cabDark', .8, .03, .44, .01, 0, .015, 0); rbox('rubber', .74, 1.86, .07, .015, 0, 1, 0); screen(i, .66, 1.16, 0, 1.24, .037); screen(i, .66, 1.16, 0, 1.24, -.037, PI); label('WELCOME', .5, .063, 0, .5, .037); });
  const rope = n => { for (let i = 0; i <= n; i++) { cyl('steelIn', .16, .025, i * 1.3, .012, 0, 'y', 28); cyl('steelIn', .025, .95, i * 1.3, .49, 0, 'y', 16); ball('steelIn', .034, i * 1.3, .98, 0); stop(i * 1.3, 0, .3); if (i < n) { tube('red', Array.from({ length: 7 }, (_, k) => { const t = k / 6; return [i * 1.3 + t * 1.3, .9 - Math.sin(t * PI) * .2, 0]; }), .017, .1, 8); stop(i * 1.3 + .65, 0, .3); } } };
  const laptop = (x, y, z, ry) => at(x, y, z, ry, () => { rbox('steelIn', .31, .014, .22, .006, 0, .008, 0); screen(3, .27, .105, 0, .0158, -.035, 0, -PI / 2); rbox('steelIn', .31, .21, .008, .004, 0, .118, -.14, -.25); screen(0, .295, .195, 0, .119, -.134, 0, -.25); });
  const ladderA = () => { K.unit('Step ladder', .55, 1.6, .9); for (const e of [-1, 1]) for (const f of [-1, 1]) box(f > 0 ? 'yellow' : 'jacket', .04, 1.66, .06, e * .23, .8, f * .2, -f * .24); for (let i = 1; i < 6; i++) box('jacket', .44, .025, .09, 0, i * .27, .39 - i * .066); box('yellow', .5, .05, .16, 0, 1.6, 0); };
  const pallet = (h, m = 'laminate') => { K.unit('Pallet', 1.2, h + .15, 1); for (const e of [-.5, 0, .5]) box('laminate', .1, .09, 1, e, .06, 0); for (let i = -3; i <= 3; i++) box('laminate', 1.2, .02, .1, 0, .125, i * .145); const n = Math.round(h / .4); for (let j = 0; j < n; j++) for (const a of [-.29, .29]) for (const b of [-.24, .24]) rbox(m, .55, .38, .46, .012, a, .33 + j * .39, b); };
  const pump = () => { K.unit('Pallet jack', .6, 1.2, 1.7); for (const e of [-1, 1]) { rbox('yellow', .16, .06, 1.15, .02, e * .19, .1, .25); cyl('rubber', .04, .14, e * .19, .05, .7, 'x', 14); } rbox('yellow', .5, .42, .22, .03, 0, .3, -.42); cyl('cabDark', .02, .95, 0, .75, -.6, 'y', 10); tube('rubber', [[0, 1.2, -.6], [-.13, 1.2, -.6], [-.13, 1.02, -.6], [.13, 1.02, -.6], [.13, 1.2, -.6], [0, 1.2, -.6]], .014, .04, 8); cyl('rubber', .09, .06, 0, .09, -.55, 'x', 18); };
  function forklift() {
    K.unit('Forklift', 1.25, 2.1, 3.1); for (const e of [-1, 1]) { cyl('rubber', .32, .24, e * .5, .32, .75, 'x', 26); cyl('jacket', .16, .25, e * .5, .32, .75, 'x', 18); cyl('rubber', .24, .2, e * .46, .24, -.75, 'x', 24); cyl('jacket', .12, .21, e * .46, .24, -.75, 'x', 16); for (const z of [-.75, .55]) cyl('cabDark', .028, 1.2, e * .5, 1.5, z, 'y', 10); box('cabDark', .07, 2.05, .12, e * .32, 1.12, 1.12); box('steelIn', .11, .04, 1.05, e * .24, .1, 1.72); box('steelIn', .11, .5, .04, e * .24, .34, 1.2); }
    rbox('yellow', 1.05, .62, 1.05, .1, 0, .68, -.62, 0, 0, 0, 4); rbox('cabDark', 1.08, .56, .36, .12, 0, .7, -1.12, 0, 0, 0, 4); rbox('yellow', 1, .34, .8, .05, 0, .44, .35); rbox('cabDark', 1.1, .05, 1.4, .02, 0, 2.1, -.1); for (let i = 0; i < 6; i++) box('rubber', 1, .03, .04, 0, 2.14, -.65 + i * .22); rbox('rubber', .46, .12, .46, .04, 0, 1.04, -.42); rbox('rubber', .46, .46, .1, .04, 0, 1.3, -.66, -.15); ring('rubber', .15, .015, 0, 1.22, .22, 'y', 24); cyl('cabDark', .025, .5, 0, 1, .3, 'y', 10); box('cabDark', .7, .05, .06, 0, .5, 1.2); box('cabDark', .7, .05, .06, 0, .2, 1.2); cyl('yellow', .05, .08, .3, 2.18, -.5, 'y', 14); for (const e of [-1, 1]) cyl('signLit', .05, .02, e * .42, 1.75, .6, 'z', 14);
  }
  // Car: smooth body from a side profile, glass cabin, wheels
  function car(paint, L = 4.6) {
    const prof = (pts, w, m, bev) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map(p => new THREE.Vector2(...p))); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 40 }); g.translate(0, 0, -(w - bev * 2) / 2).rotateY(-PI / 2); put(m, g); }, k = L / 4.6;
    prof([[-2.2, .42], [-2.22, .72], [-2.05, .92], [-1.2, 1], [.6, .98], [1.6, .84], [2.12, .68], [2.2, .42], [1.6, .3], [0, .27], [-1.6, .3]].map(([a, b]) => [a * k, b]), 1.8, paint, .1); prof([[-1.72, .94], [-1.1, 1.34], [-.4, 1.44], [.3, 1.36], [1.12, .92], [0, .86]].map(([a, b]) => [a * k, b]), 1.5, 'rubber', .14); rbox(paint, 1.12, .035, 1.35 * k, .015, 0, 1.445, -.38 * k, .02);
    for (const z of [-1.4 * k, 1.4 * k]) for (const e of [-1, 1]) { cyl('rubber', .34, .22, e * .8, .34, z, 'x', 30); cyl('jacket', .23, .235, e * .8, .34, z, 'x', 24); for (let i = 0; i < 5; i++) { const a = i * 1.2566; box('cabDark', .005, .05, .2, e * .92, .34 + Math.sin(a) * .11, z + Math.cos(a) * .11, -a); } } for (const e of [-1, 1]) { rbox('white', .42, .08, .06, .02, e * .6, .7, 2.08 * k, 0, e * .25); rbox('red', .45, .06, .05, .02, e * .6, .78, -2.16 * k); rbox(paint, .17, .11, .1, .03, e * 1, 1, .68 * k); } rbox('cabDark', 1.1, .14, .05, .02, 0, .45, 2.19 * k); rbox('white', .5, .11, .02, .005, 0, .55, -2.26 * k);
  }
  const cart = () => { K.unit('Campus cart', 1.35, 1.9, 2.6); for (const z of [-.85, .85]) for (const e of [-1, 1]) { cyl('rubber', .23, .18, e * .55, .23, z, 'x', 24); cyl('jacket', .12, .19, e * .55, .23, z, 'x', 16); } rbox('white', 1.2, .34, 2.4, .08, 0, .44, 0, 0, 0, 0, 4); rbox('white', 1.2, .5, .5, .14, 0, .72, .98, 0, 0, 0, 4); for (const z of [.1, -.72]) { rbox('leather', 1.05, .13, .46, .05, 0, .74, z, 0, 0, 0, 3); rbox('leather', 1.05, .44, .1, .04, 0, 1, z - .25, -.14, 0, 0, 3); } for (const e of [-1, 1]) for (const z of [-1.08, .86]) cyl('cabDark', .022, 1.15, e * .56, 1.32, z, 'y', 10); rbox('white', 1.28, .06, 2.3, .03, 0, 1.9, -.12, 0, 0, 0, 3); ring('rubber', .16, .014, -.28, 1.12, .62, 'z', 24); for (const e of [-1, 1]) cyl('jacket', .07, .02, e * .42, .74, 1.235, 'z', 18); };
  const bike = () => { for (const z of [-.52, .52]) { ring('rubber', .33, .02, 0, .35, z, 'x', 30); ring('jacket', .31, .008, 0, .35, z, 'x', 30); for (let i = 0; i < 6; i++) box('jacket', .003, .62, .003, 0, .35, z, i * PI / 6); } const t = p => tube('teal', p, .016, .03, 8); t([[0, .35, -.52], [0, .8, -.18]]); t([[0, .35, -.52], [0, .32, -.05]]); t([[0, .32, -.05], [0, .88, -.2]]); t([[0, .32, -.05], [0, .74, .36]]); t([[0, .8, -.18], [0, .8, .34]]); t([[0, .35, .52], [0, .95, .3]]); rbox('rubber', .13, .05, .26, .02, 0, .93, -.2); tube('rubber', [[-.26, .98, .24], [-.1, .98, .33], [.1, .98, .33], [.26, .98, .24]], .014, .05, 8); cyl('cabDark', .09, .01, .03, .32, -.05, 'x', 20); };

  // ---- Every door: a name plate outside, a lit exit sign inside ----
  const NAMES = { 'Meeting room': 'MEETING ROOM', Control: 'CONTROL ROOM', Storage: 'STORAGE', Plant: 'PLANT ROOM', Mechanical: 'PLANT ROOM', Electrical: 'ELECTRICAL', Support: 'STAFF ONLY', 'Support space': 'OFFICE', Stairs: 'STAIRS', Store: 'STORAGE', Lift: 'GOODS LIFT', 'Green room': 'GREEN ROOM', Backstage: 'BACKSTAGE', 'Loading bay': 'LOADING BAY', 'Chiller hall': 'PLANT ROOM', 'Under-stage': 'PLANT ROOM', Service: 'STAFF ONLY', 'Service corridor': 'WAY OUT', 'Exhibit space': 'EXHIBIT SPACE', Projector: 'STAFF ONLY' };
  for (const d of DOORS) {
    if (d.stall) continue; const nx = -d.uz, nz = d.ux;
    for (const e of [1, -1]) {
      const here = roomAt(d.x + nx * e * 1, d.z + nz * e * 1, d.y), there = roomAt(d.x - nx * e * 1.1, d.z - nz * e * 1.1, d.y), t = -(d.w / 2 + .42), n = NAMES[there]; if (here === there || d.y < 0 && /Park|Terrace|tunnel|ramp/i.test(here)) continue;
      if (n) wall('Name plate', d.x + nx * e + d.ux * t, d.z + nz * e + d.uz * t, -nx * e, -nz * e, d.y, .44, 1.55, 1.7, smallSign(n), { slide: .9 });
      if (there === 'Stairs' || there === 'Service corridor' || here === 'Meeting room') wall('Exit sign', d.x + nx * e, d.z + nz * e, -nx * e, -nz * e, d.y, .5, d.h + .12, d.h + .4, K.wrap('light', () => { rbox('white', .5, .26, .04, .01, 0, d.h + .26, .02); sign('exit', .46, 0, d.h + .26, .042, true); }), { slide: .3 });
    }
  }
  // Ceiling: detector, speaker and Wi-Fi point in every room
  const smoke = K.wrap('fire', (x, y, z) => { cyl('white', .055, .022, x, y - .011, z, 'y', 22); cyl('white', .042, .025, x, y - .034, z, 'y', 22, .05); cyl('red', .005, .008, x + .025, y - .047, z, 'y', 6); }), speaker = comms((x, y, z) => { cyl('white', .13, .012, x, y - .006, z, 'y', 32); cyl('cabDark', .108, .004, x, y - .0135, z, 'y', 32); for (const r of [.03, .06, .09]) ring('white', r, .002, x, y - .016, z, 'y', 28); }), wifi = comms((x, y, z) => { cyl('white', .1, .034, x, y - .017, z, 'y', 32, .115); ring('led', .045, .003, x, y - .0345, z, 'y', 28); }), emergency = K.wrap('light', (x, y, z) => { rbox('white', .3, .035, .11, .01, x, y - .018, z); cyl('led', .006, .006, x + .11, y - .037, z, 'y', 8); });
  const roomSet = (n, id) => { for (const o of ROOMS) if (o.l === n && !/Stairs|Lift|catwalk|Auditorium|Stage$|Backstage|Loading|hall|Under|passage|restroom|Exhibit|Hands|Service/.test(o.name)) { const big = o.hx * o.hz > 8, y = YS[n]; const up = n === 3 ? 15 : 9; ceiling('Smoke detector', o.x - o.hx * .35, o.z - o.hz * .35, y, .06, smoke, up); ceiling('Ceiling speaker', o.x + o.hx * .4, o.z - o.hz * .4, y, .14, speaker, up); if (big) ceiling('Wi-Fi point', o.x + o.hx * .1, o.z + o.hz * .45, y, .12, wifi); ceiling('Emergency light', o.x - o.hx * .3, o.z + o.hz * .4, y, .16, emergency, up); } K.flush(id); };
  // One room's wall kit: extinguisher, call point with sounder, sockets, data, thermostat, clock, camera
  const kit = (x, z, y, dirs) => { for (const [k, dx, dz, a = 0, b = 0] of dirs) { const T = { ext: [S.extinguisher, .4, .8, 1.85], call: [S.callPoint, .3, 1.1, 2.45], hose: [S.hose, .85, .75, 2.05], aid: [S.aid, 1.1, 1.05, 2.05], light: [S.twin, .34, 2.42, 2.68], power: [socket, .32, .24, .36], data: [data, .1, .24, .36], temp: [thermostat, .13, 1.38, 1.52], clock: [clock, .36, 2.12, 2.48], cam: [camera, .14, 2.5, 2.7], spk: [speakerBox, .26, 2.3, 2.7], water: [fountain, .5, .05, 1.95], refuge: [refuge, .52, 1.1, 1.9], mirror: [mirror, .66, 2.4, 3], hooks: [hooks, 1.04, .8, 1.78], eye: [eyewash, .44, .85, 1.9] }[k]; const p = wall(k, x + a, z + b, dx, dz, y, T[1], T[2], T[3], T[0]); if (p && k === 'water') { solids.push([p[0], p[1], .28, y]); live.uses.push({ x: p[0], z: p[1], y, r: .9, t: 'Drink some water', snd: 'tap' }); } } };

  // ==== Lobby and terrace ====
  for (const [x, z, r] of [[-5.2, 18.3, PI + .28], [5.6, -18.2, -.3], [-8.4, -16.4, .47]]) at(x, 0, z, r, firePoint);
  at(6.6, 0, 16.6, .1, () => totem(0)); at(-6.9, 0, -14.2, .4, () => totem(1)); at(9.2, 0, -15.6, -.53, bins); at(-1.6, 0, -9.6, 0, () => rope(2));
  for (const s of [1, -1]) for (const a of [90 - 8.2, 90 + 8.2]) { const t = a * PI / 180, k = s; rbox('rubber', 1.7, .012, 1.3, .004, Math.cos(t) * 19.4, .008, Math.sin(t) * 19.4 * k, 0, PI / 2 - t * k); }
  // Exit signs on posts beside the glass doors, and tactile strips at the head of the stairs
  for (const s of [1, -1]) at(-.55, 0, 19.3 * s, s > 0 ? PI : 0, () => { K.unit('Exit post', .4, 2.5, .3, 0, true); cyl('steelIn', .15, .02, 0, .01, 0, 'y', 28); cyl('steelIn', .022, 2.3, 0, 1.15, 0, 'y', 14); K.use('light'); rbox('white', .5, .26, .05, .01, 0, 2.38, 0); sign('exit', .46, 0, 2.38, .027, true); sign('exit', .46, 0, 2.38, -.027, true, PI); K.use(); });
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const a = (50.4 + j * .32) * PI / 180, r = 17.62 + i * .2; cyl('steelIn', .017, .008, Math.cos(a) * r * s, .004, Math.sin(a) * r, 'y', 12, .013); }
  // On the welcome desk: visitor book, badges, phone, hand gel, card reader
  at(0, 1.06, -12.62, PI, () => { rbox('white', .3, .02, .22, .004, .1, .01, .05); for (let i = 0; i < 5; i++) rbox('pBlue', .055, .006, .085, .002, -.5 + i * .075, .004, .08); rbox('rubber', .19, .05, .2, .015, .62, .03, -.05, -.15); rbox('rubber', .05, .045, .2, .02, .58, .07, -.05, -.15); cyl('chrome', .035, .14, -.82, .07, 0, 'y', 18); cyl('white', .012, .05, -.82, .16, 0, 'y', 10); rbox('rubber', .09, .02, .15, .008, .4, .012, .12); }); K.flush('FF-01');
  // Outside: fire service inlet, hydrant, bollards, assembly point, bike stands, cart, lamp posts by the path
  const outdoors_ = (x, z, ry, f) => at(x, Math.hypot(x, z) < 26 ? 0 : height(x, z), z, ry, f);
  outdoors_(-24.2, 9.6, -1.2, K.wrap('fire', () => { K.unit('Fire service inlet', .7, 1.1, .4); rbox('red', .6, .06, .34, .01, 0, .03, 0); cyl('red', .06, .8, 0, .42, 0, 'y', 20); rbox('red', .46, .16, .16, .06, 0, .86, 0, 0, 0, 0, 4); for (const e of [-1, 1]) { cyl('valve', .055, .1, e * .13, .86, .12, 'z', 20); ring('chrome', .055, .01, e * .13, .86, .17, 'z', 20); } label('FIRE SERVICE INLET', .44, .055, 0, 1.01, .02); }));
  outdoors_(22.6, 31, 2.6, K.wrap('fire', () => { K.unit('Hydrant', .45, .9, .45); cyl('red', .17, .05, 0, .03, 0, 'y', 24); cyl('red', .11, .6, 0, .33, 0, 'y', 24); cyl('red', .15, .04, 0, .62, 0, 'y', 24); ball('red', .12, 0, .66, 0, 1, .9); cyl('valve', .03, .08, 0, .8, 0, 'y', 6); for (const [x, z, a] of [[.13, 0, 'x'], [-.13, 0, 'x'], [0, .14, 'z']]) cyl('valve', .055, .1, x, .46, z, a, 16); }));
  outdoors_(19, 33.5, PI * .8, () => { K.unit('Assembly point', .9, 2.5, .2); for (const e of [-.4, .4]) cyl('steelIn', .03, 2.5, e, 1.25, 0, 'y', 12); for (const e of [1, -1]) sign('meet', 1, 0, 2.1, e * .03, false, e > 0 ? 0 : PI); box('steelIn', 1.02, .52, .04, 0, 2.1, 0); });
  for (let i = -4; i <= 4; i++) { const a = (90 + i * 4.2) * PI / 180; if (Math.abs(i) !== 1) outdoors_(Math.cos(a) * 25.5, Math.sin(a) * 25.5, 0, () => { cyl('steelIn', .08, .95, 0, .475, 0, 'y', 24); cyl('glow', .081, .05, 0, .82, 0, 'y', 24); cyl('steelIn', .083, .02, 0, .96, 0, 'y', 24); stop(0, 0, .32); }); }
  outdoors_(-14, 29, 1.1, () => { for (let i = 0; i < 5; i++) { tube('steelIn', [[i * .85, 0, -.35], [i * .85, .85, -.35], [i * .85, .85, .35], [i * .85, 0, .35]], .024, .18, 12); stop(i * .85, 0, .45); if (i % 2 === 0) at(i * .85 + .16, 0, 0, 0, bike); } }); outdoors_(16.4, 30.2, -.5, cart); outdoors_(20.4, 27, -.5, cart);
  K.flush('FF-01');
  // Cars on the service road beside the ramp
  { const road = new THREE.CatmullRomCurve3(ROAD.map(([x, z]) => V(x, 0, z))); [[.33, 'pumpBlue'], [.375, 'white'], [.42, 'red'], [.5, 'cabDark'], [.545, 'jacket']].forEach(([t, m], i) => { const p = road.getPointAt(t), d = road.getTangentAt(t), x = p.x - d.z * -2.6, z = p.z + d.x * -2.6, ry = Math.atan2(d.x, d.z), e = 1.4, y0 = height(x - Math.sin(ry) * e, z - Math.cos(ry) * e), y1 = height(x + Math.sin(ry) * e, z + Math.cos(ry) * e); K.tilt(x, (y0 + y1) / 2 + .02, z, ry, Math.atan2(y0 - y1, e * 2), () => car(m, 4.5 + (i % 3) * .15)); solids.push([x - Math.sin(ry), z - Math.cos(ry), 1.25, (y0 + y1) / 2], [x + Math.sin(ry), z + Math.cos(ry), 1.25, (y0 + y1) / 2]); }); K.flush('RP-01'); }

  // ==== Exhibit level ====
  for (const s of [1, -1]) {
    const d = a => [Math.cos(a * PI / 180) * s, Math.sin(a * PI / 180)], ex = (k, a) => { const [x, z] = d(a); kit(x * 16, z * 16, LOW, [[k, x, z]]); };
    ex('hose', -53); ex('ext', -56.4); ex('call', -58.6); ex('water', -62); ex('spk', -55); ex('cam', -60);
    for (const [k, a] of [['ext', 53.5], ['call', 56], ['spk', 60], ['cam', 82], ['power', 64], ['power', 76]]) { const [x, z] = d(a); kit(x * 14.4, z * 14.4, LOW, [[k, x, z]]); }
    { const [x, z] = d(70); wall('Display', x * 14.4, z * 14.4, x, z, LOW, 2.3, 1.05, 2.4, () => kiosk(2.2, 1.24, s > 0 ? 1 : 0)); }
    at(5.9 * s, LOW, -14.6, s * -.5, bins);
    // Passage to the auditorium: today's programme, gel and cameras
    wall('Programme', 6 * s, -23, s, 0, LOW, 1.3, 1.35, 2.15, () => kiosk(1.2, .68, 1)); kit(6 * s, -19.6, LOW, [['cam', s, 0], ['spk', s, 0, 0, -6]]); kit(6 * s, -26, LOW, [['ext', s, 0]]);
    // Meeting rooms
    for (const [x, z] of [[12.7, 22.4], [7.2, 22.6]]) { kit(x * s, z, LOW, [['power', s, 0, 0, 2.2], ['data', s, 0, 0, 2.8], ['power', -s, 0, 0, -2.4], ['temp', s, 0, 0, -2.6], ['clock', 0, 1, 1.5 * s, 0], ['ext', -s, 0, 0, 3.2], ['call', -s, 0, 0, 2.6], ['cam', -s, 0, 0, -3]]);
      K.use('comms'); rbox('rubber', .9, .08, .09, .03, x * s, LOW + .92, 26.74); cyl('chrome', .018, .02, x * s, LOW + .92, 26.69, 'z', 14); K.use(); cyl('rubber', .09, .035, x * s, LOW + .782, z + .2, 'y', 28); cyl('led', .008, .004, x * s, LOW + .801, z + .26, 'y', 8); rbox('steelIn', .3, .012, .14, .005, x * s, LOW + .769, z - .5); laptop(x * s + .3 * s, LOW + .763, z + .75, -s * PI / 2); laptop(x * s - .3 * s, LOW + .763, z - .15, s * PI / 2); }
    // Control rooms: mixing desk, equipment racks, speakers
    kit(14.6 * s, -33.4, LOW, [['ext', 0, 1, 1.2 * s], ['call', 0, 1, -1.2 * s], ['power', 0, 1], ['clock', 0, 1, 2 * s], ['light', 0, 1, -.4 * s]]);
    at(17 * s, LOW, -32.6, -s * PI / 2, () => { K.unit('Equipment racks', 1.3, 2, .8); for (const e of [-.32, .32]) { rbox('rubber', .62, 1.98, .78, .01, e, .99, 0); K.use('comms'); for (let i = 0; i < 13; i++) { rbox(i % 4 ? 'cabDark' : 'jacket', .5, .11, .01, .004, e, .3 + i * .125, .394); for (let k = 0; k < 4; k++) cyl(k % 3 ? 'led' : 'yellow', .005, .004, e - .2 + k * .03, .3 + i * .125, .401, 'z', 6); } K.use(); } });
    // Corridor: refuge point, water, cameras, convex mirrors, bins, screens at the ends
    kit(22.7 * s, -8.6, LOW, [['water', s, 0], ['cam', s, 0, 0, 1.4], ['spk', s, 0, 0, 20], ['spk', s, 0, 0, -26], ['cam', s, 0, 0, -38], ['cam', s, 0, 0, 30], ['mirror', 0, 1, 0, 38], ['power', s, 0, 0, 6], ['power', s, 0, 0, -22], ['refuge', s, 0, 0, 36.6]]);
    at(23.55 * s, LOW, 1.2, -s * PI / 2, bins);
    kit(17.4 * s, 29, LOW, [['refuge', 0, -1, 2.6 * s]]);
    // Storage, small plant, mechanical, electrical, crew and store rooms
    kit(2.6 * s, 28, LOW, [['ext', s, 0, 0, 1.4], ['call', s, 0], ['power', s, 0, 0, -1.4], ['light', 0, 1]]); at(3.9 * s, LOW, 30.2, -s * .5, ladderA);
    kit(19.6 * s, 22.4, LOW, [['ext', s, 0, 0, -3], ['call', s, 0, 0, .6], ['light', s, 0, 0, 3.6], ['cam', 0, 1, 1 * s]]); kit(19.8 * s, -17.4, LOW, [['call', s, 0], ['light', s, 0, 0, 2.6], ['eye', s, 0, 0, -6]]); kit(19.6 * s, 10.8, LOW, [['ext', s, 0, 0, 2], ['call', s, 0], ['light', s, 0, 0, 1]]);
    kit(17.6 * s, -61.8, LOW, [['ext', 0, -1, 1.6 * s], ['call', s, 0, 0, 1.6], ['clock', 0, -1, -1 * s], ['hooks', -s, 0], ['power', 0, -1, .6 * s], ['temp', 0, -1, -2 * s], ['light', 0, 1, 0]]); kit(18.6 * s, -56, LOW, [['ext', s, 0, 0, 1.4], ['call', s, 0, 0, .6], ['power', -s, 0], ['light', 0, 1, 0]]); at(17.7 * s, LOW, -58.1, 0, () => { K.unit('Server racks', 2.5, 2.1, .9); for (let j = 0; j < 4; j++) { const e = (j - 1.5) * .62; rbox('rubber', .6, 2.1, .88, .01, e, 1.05, 0); K.use('comms'); for (let i = 0; i < 16; i++) { rbox('cabDark', .5, .09, .008, .003, e, .28 + i * .108, .444); for (let k = 0; k < 6; k++) cyl((i * 7 + k * 3 + j) % 5 ? 'led' : 'yellow', .004, .004, e - .2 + k * .022, .28 + i * .108, .449, 'z', 6); if (i % 3 === 0) tube(i % 2 ? 'pBlue' : 'yellow', [[e + .05, .28 + i * .108, .45], [e + .05, .28 + i * .108, .5], [e + .26, .28 + i * .108, .5], [e + .26, .28 + i * .108 - .2, .5]], .004, .03, 6); } K.use(); } });
    kit(20.4 * s, -70.6, LOW, [['ext', 0, 1, -1.6 * s], ['call', 0, 1, -.8 * s], ['light', 0, 1, .4 * s]]);
    // Restrooms: help cord, sanitiser, hooks, emergency light
    kit(12 * s, -26, LOW, [['light', 0, -1], ['power', 0, 1, 1.4 * s]]); wall('Help cord', 12 * s, -17.6, 0, 1, LOW, .1, .4, 2.6, () => { cyl('white', .03, .02, 0, 2.5, .012, 'z', 14); cyl('red', .003, 2, 0, 1.5, .03, 'y', 6); cyl('red', .02, .04, 0, .52, .03, 'y', 12); }); wall('Hand gel', 12.9 * s, -26, 0, 1, LOW, .14, 1, 1.4, () => { rbox('white', .12, .24, .1, .02, 0, 1.2, .05, 0, 0, 0, 3); box('pBlue', .05, .1, .004, 0, 1.22, .102); });
  }
  K.flush('RM-01'); roomSet(2, 'RM-01');
  for (const [x, z] of [[-6, -3], [6, 7.6], [0, -13], [-9, 4]]) ceiling('Exhibit speaker', x, z, LOW, .14, speaker, 7); for (const [x, z] of [[0, 3], [0, -22]]) ceiling('Exhibit Wi-Fi', x, z, LOW, .12, wifi, 7); for (const s of [1, -1]) for (const z of [-19, -25]) ceiling('Passage light', 5 * s, z, LOW, .16, emergency); K.flush('RM-01');

  // ==== Upper support offices ====
  for (const s of [1, -1]) { kit(4 * s, 26.4, CAT, [['ext', s, 0, 0, 3.6], ['call', s, 0, 0, 2.6], ['clock', 0, 1, 0], ['power', 0, 1, 1 * s], ['data', 0, 1, 1.6 * s], ['temp', s, 0, 0, -1], ['light', s, 0, 0, 1.6], ['cam', 0, 1, 2 * s]]); kit(15.6 * s, 24.6, CAT, [['call', 0, 1, 2 * s], ['light', 0, 1], ['power', 0, 1, 1 * s]]); kit(17.4 * s, 29, CAT, [['refuge', 0, 1, 2.4 * s]]); at(5.9 * s, CAT, 23.3, -s * PI / 2, bins); }
  at(0, CAT, 26.8, 0, () => { K.unit('Printer', .62, 1.15, .62); rbox('jacket', .6, .95, .6, .03, 0, .5, 0, 0, 0, 0, 3); rbox('cabDark', .6, .16, .58, .03, 0, 1.06, 0, 0, 0, 0, 3); for (const h of [.2, .4]) box('rubber', .5, .01, .004, 0, h, .302); box('white', .22, .012, .3, 0, .82, .2); screen(1, .14, .09, .18, 1.05, .295); }); K.flush('UP-01'); roomSet(1, 'UP-01');

  // ==== Auditorium and stage ====
  for (const s of [1, -1]) {
    for (const a of [66.4, 78.6]) { const t = a * PI / 180, r = FAN.back - 1.2, x = Math.cos(t) * s, z = Math.sin(t); wall(a < 70 ? 'Hall extinguisher' : 'Hall call point', x * r, FAN.z + z * r, x, z, LOW, .3, a < 70 ? .8 : 1.1, a < 70 ? 1.85 : 2.45, () => { rbox('oak', .5, 2.2, .05, .008, 0, 1.4, .02); at(0, 0, .045, 0, a < 70 ? S.extinguisher : S.callPoint); }, { off: .1, slide: .9 }); }
    // Loudspeakers and exit signs along the timber side walls
    for (const z of [-60, -53, -46]) { const x = 8.27 + (z + 63.6) * .479, y = LOW + .6; at((x - .26) * s, y, z, -s * (PI / 2 - .447), K.wrap('comms', () => { rbox('rubber', .34, .62, .3, .03, 0, 1.6, .16, .18, 0, 0, 3); cyl('cabDark', .11, .012, 0, 1.5, .33, 'z', 26); cyl('cabDark', .04, .012, 0, 1.76, .35, 'z', 18); box('steelIn', .08, .14, .12, 0, 1.6, 0); })); }
    at((8.27 + (-64.6 + 63.6) * .479 - .27) * s, STAGE, -64.6, -s * (PI / 2 - .447), () => { K.use('light'); rbox('white', .5, .26, .05, .01, 0, 2.5, 0); sign('exit', .46, 0, 2.5, .027, true); K.use(); });
  }
  // On stage: glass of water, clicker, confidence monitor
  K.lathe('ceramic', [[0, 0], [.03, 0], [.036, .11], [.032, .11], [.026, .01], [0, .01]], 4.18, STAGE + 1.1, -65.1, 1, 1, 18); K.use('comms'); cyl('rubber', .1, .02, 2.5, STAGE + .012, -66.6, 'y', 24); cyl('rubber', .009, 1.4, 2.5, STAGE + .7, -66.6, 'y', 10); ball('cabDark', .032, 2.5, STAGE + 1.44, -66.56); solids.push([2.5, -66.6, .3, STAGE]); K.use(); K.flush('EQ-01');

  // ==== Backstage ====
  for (const s of [1, -1]) {
    kit(12 * s, -76, STAGE, [['ext', s, 0, 0, 2.4], ['call', s, 0, 0, 1.4], ['hose', s, 0, 0, -4.6], ['light', s, 0, 0, -1], ['cam', s, 0, 0, 5], ['spk', s, 0, 0, -8], ['power', s, 0, 0, 4], ['clock', 0, -1, -4 * s, -10], ['aid', 0, -1, -6.2 * s, -10]]); kit(20.6 * s, -73, STAGE, [['ext', -s, 0, 0, 3], ['call', -s, 0, 0, 2.2], ['clock', -s, 0], ['power', -s, 0, 0, -1.4], ['temp', -s, 0, 0, .8], ['hooks', 0, -1, -1.6 * s], ['light', -s, 0, 0, -3]]); kit(15.4 * s, -92, STAGE, [['ext', s, 0, 0, -.4], ['call', -s, 0, 0, -1], ['cam', 0, -1]]);
    kit(20.4 * s, -84.5, STAGE, [['refuge', 0, 1, -2.6 * s]]);
    // Costume rail and make-up lights already in the green room: add a fridge and a kettle
    at(17.4 * s, STAGE, -77.9, 0, () => { K.unit('Fridge', .6, .85, .6); rbox('jacket', .58, .84, .58, .02, 0, .43, 0, 0, 0, 0, 3); box('cabDark', .02, .3, .03, .22, .55, .3); rbox('rubber', .2, .02, .2, .008, -.1, .862, 0); lathe('chrome', [[0, 0], [.08, 0], [.085, .1], [.06, .2], [0, .21]], -.1, .872, 0, 1, 1, 24); });
  }
  at(-9, STAGE, -70.2, .4, () => { K.unit('Stage manager desk', 1.4, 1.2, .7); rbox('rubber', 1.4, .06, .7, .02, 0, .92, 0); for (const e of [-.62, .62]) box('cabDark', .06, .9, .6, e, .45, 0); K.use('comms'); rbox('cabDark', .7, .05, .34, .01, -.28, .98, .06, .2); for (let i = 0; i < 24; i++) rbox(i % 5 ? 'led' : 'red', .035, .012, .025, .004, -.57 + (i % 8) * .082, 1.005 + (i / 8 | 0) * .014, .15 - (i / 8 | 0) * .08, .2); rbox('rubber', .56, .34, .03, .008, .3, 1.24, -.18); screen(0, .54, .32, .3, 1.24, -.163); tube('rubber', [[.6, .95, .1], [.6, 1.3, .1], [.45, 1.36, .2]], .008, .06, 8); K.use(); });
  for (const [x, z, q] of [[8.6, -70.4, 0], [9.5, -70.6, 1]]) at(x, STAGE, z, 0, () => { cyl('cabDark', .02, .7, 0, .42, 0, 'x', 10); for (const e of [-1, 1]) cyl('rubber', .3, .025, e * .2, .32, 0, 'x', 28); for (let i = 0; i < 7; i++) ring(q ? 'yellow' : 'rubber', .22, .025, -.15 + i * .05, .32, 0, 'x', 24); stop(0, 0, .45); });
  at(6, STAGE, -71.8, 0, ladderA); at(10.8, STAGE, -80.6, -PI / 2, () => { for (const e of [-.9, .9]) { cyl('steelIn', .016, 1.7, e, .95, 0, 'y', 10); box('steelIn', .04, .03, .5, e, .08, 0); } cyl('steelIn', .016, 1.8, 0, 1.8, 0, 'x', 10); ['fabric', 'red', 'white', 'cabDark', 'pBlue', 'leather', 'white', 'teal'].forEach((m, i) => { rbox(m, .05, .95, .42, .025, -.7 + i * .19, 1.25, 0, 0, 0, 0, 3); tube('chrome', [[-.7 + i * .19, 1.72, 0], [-.7 + i * .19, 1.83, 0]], .004, .01, 6); }); K.unit('Costume rail', 1.9, 1.85, .5); });
  K.flush('BS-01'); roomSet(3, 'BS-01');

  // ==== Loading bay ====
  const y1 = STAGE; at(15.2, y1, -103.4, -2.2, forklift); at(19.8, y1, -108.6, .1, pump); at(21.8, y1, -106.6, 0, () => pallet(1.2)); at(21.8, y1, -104.4, .06, () => pallet(.8, 'white')); at(17.6, y1, -110.4, 0, () => pallet(1.2)); at(16, y1, -110.4, .05, () => pallet(.4, 'cabDark'));
  kit(20, -105.4, y1, [['ext', 1, 0, 0, 3.4], ['call', 1, 0, 0, 4.2], ['hose', 1, 0, 0, 5.4], ['eye', 1, 0, 0, -4.6], ['cam', 1, 0], ['spk', 1, 0, 0, 1], ['aid', 0, 1, -7], ['light', 0, 1, -9.4], ['light', 1, 0, 0, 2], ['mirror', 0, -1, -10]]); wall('Dock sign', 11, -106, 0, 1, y1, 1.24, 2.3, 2.9, () => { box('yellow', 1.2, .24, .01, 0, 2.6, .006); label('KEEP CLEAR', 1.1, .138, 0, 2.6, .013); });
  for (const z of [-104.3, -108.7]) { for (const e of [-1.05, 1.05]) { K.tilt(-1.45, bayY(-1.45), z + e, PI / 2, 0, () => { rbox('yellow', .28, .2, .2, .03, 0, .1, 0); }); } }
  at(23.2, y1, -100.6, -PI / 2, () => { K.unit('Spill kit', .7, .9, .5); rbox('yellow', .66, .84, .5, .04, 0, .44, 0, 0, 0, 0, 3); rbox('cabDark', .68, .08, .52, .03, 0, .87, 0); label('SPILL KIT', .5, .063, 0, .55, .252); }); K.flush('LD-01');

  // ==== Plant level ====
  for (const s of [1, -1]) {
    kit(20 * s, -61, F, [['eye', s, 0, 0, -1.6], ['call', s, 0, 0, .4], ['light', s, 0, 0, 14.6], ['cam', s, 0, 0, 9.4], ['spk', s, 0, 0, 11.6]]); kit(20.6 * s, -80.6, F, [['ext', 0, -1], ['call', 0, -1, -1.4 * s], ['refuge', 0, -1, 1.2 * s], ['light', 0, -1, -2.6 * s]]); kit(15 * s, -94.6, F, [['ext', 0, -1, 0], ['call', 0, -1, .8 * s], ['light', 0, -1, 1.6 * s]]); kit(19 * s, -35.6, F, [['ext', 0, 1, 1.6 * s], ['call', 0, 1, 2.4 * s], ['light', 0, 1, 1 * s]]); kit(18 * s, -46.4, F, [['aid', s, 0, 0, 1.4]]);
    // Maintenance bench with vice, tool board and stool; mobile tool chest; gas detector
    at(2.6 * s, F, -97.4, 0, () => { K.unit('Workbench', 1.9, .95, .75); rbox('table', 1.9, .06, .75, .01, 0, .9, 0); for (const e of [-.85, .85]) box('cabDark', .08, .87, .68, e, .435, 0); rbox('red', .7, .5, .6, .01, .45, .6, .02); for (let i = 0; i < 3; i++) box('steelIn', .5, .015, .015, .45, .46 + i * .15, .33); rbox('pumpBlue', .16, .14, .2, .02, -.68, 1, .24); cyl('steelIn', .012, .26, -.68, 1, .36, 'x', 8); });
  }
  K.flush('PL-01'); live.fit = { mounts: mounts.length, ceiling: live.ceil.length };
}
