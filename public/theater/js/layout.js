// The layout, measured from the planning drawings Foster + Partners filed with the City of Cupertino
// (Planned Development Permit, revision of 1 Nov 2012: lobby plan, exhibit level plan, section).
// Metres. Origin = centre of the round lobby. x = north, z = east, y = height above the lobby floor (+188'-0").
import { D } from './geometry.js';

const ft = v => (v - 188) * .3048;
export const Y = { lobby: 0, catwalk: ft(171.25), exhibit: ft(158), stage: ft(140.5), dock: ft(136.5), plant: ft(128) };
export const LOW = Y.exhibit, STAGE = Y.stage, CAT = Y.catwalk, PLANT = Y.plant;
export const CEIL = LOW + 6.7, SLAB = -1.62;                  // exhibit space ceiling (22 ft clear), underside of the buried roof

// Curved stairs: four flights and three landings, from a = 49.4 (top, east) to -49.4 (foot, west)
export const STAIR = { r0: 17.46, r1: 19.36, top: 49.4, end: -49.4, n: 15, flights: [[49.4, 29.3], [22, 3.1], [-4.1, -22.9], [-29.5, -49.4]], open: 14.75 };
export const stairY = a => { if (a >= STAIR.top) return 0; let y = 0; for (const [p, q] of STAIR.flights) { if (a > p) return y; if (a > q) return y + LOW / 4 * (p - a) / (p - q); y += LOW / 4; } return LOW; };

// Two rotating lifts. up / down = direction the door faces at each level; turn = sign of the rotation
export const LIFTS = [{ x: 10.55, z: 12.19, up: 81, down: 252, turn: 1 }, { x: -10.55, z: 12.19, up: 99, down: -72, turn: -1 }].map(l => ({ ...l, r: 1.36, inner: .95 }));

// Auditorium: 10 rows, a cross aisle, then 11 steeper rows, on arcs around (0, z)
export const FAN = { z: -76.9, rows: 21, front: 10, aisles: [-11.5, 11.5], aisleW: 1.4, back: 42.3, end: 41.22, stage: 14.25 };
export const rowR = i => (i < 10 ? 15.5 + i * 1.05 : 30 + (i - 10) * 1.02), rowP = i => (i < 10 ? 1.05 : 1.02);
export const rowY = i => (i < 10 ? STAGE - 1 + i * .19 : LOW - (20 - i) * .39), CROSS = rowY(9) + .19;
export const wallX = z => 8.27 + (z + 63.6) * .479;
export const wallHalf = r => { let f = 28; for (let i = 0; i < 30; i++) f = Math.asin(Math.min(1, wallX(FAN.z + r * Math.cos(f * D)) / r)) / D; return f; };
export const E = { x: 23.9, x2: 24.6, east: 33.5, mid: -30.7, west: -98.1, dock: -111.7 };          // inner faces of the outer shell

// Walls: { l: levels it is drawn on, a: [x, z], b: [x, z], t: thickness, y0, y1, doors: [[distance from a, width, 'open' | 'shut' | 'glass']] }
export const WALLS = [];
const w = (l, x0, z0, x1, z1, t = .22, doors = [], y0 = LOW, y1 = SLAB) => { for (const s of [1, -1]) { WALLS.push({ l: [].concat(l), a: [x0 * s, z0], b: [x1 * s, z1], t, y0, y1, doors }); if (x0 === 0 && x1 === 0) break; } };
const across = (l, x, z, t, doors, y0, y1) => WALLS.push({ l: [].concat(l), a: [-x, z], b: [x, z], t, y0, y1, doors: doors.map(([p, ...r]) => [p + x, ...r]) });
// East block: service corridors, meeting rooms, storage
w(2, 21.35, -27.3, 21.35, 14.9, .22, [[11.2, 1.8], [15.8, 1.2], [37, 1.6]]);
w(2, 21.35, 16.7, 21.35, 31.06, .22, [[8.1, 1.2], [12.9, 1.1]]);
w(2, 21.35, 15, 13.9, 15, .22);
w([2], 21.35, 16.7, 11.4, 16.7, .22, [], LOW, CAT - .2); w(1, 21.35, 16.7, 13.4, 16.7, .22, [], CAT, SLAB);
w(2, 15.9, 16.7, 15.9, 26.95, .22, [], LOW, CAT - .2); w(2, 9.5, 17.5, 9.5, 26.95, .22, [], LOW, CAT - .2); w(2, 4.85, 19.3, 4.85, 31, .22, [], LOW, CAT - .2);
w([2], 21.35, 26.95, 4.85, 26.95, .22, [], LOW, CAT - .2); w(1, 21.35, 26.95, 13.4, 26.95, .22, [[.85, 1.1]], CAT, SLAB);
w([1, 2], 13.4, 26.95, 13.4, 31, .22);
across([2], 21.35, 31, .22, [[-11, 1.6], [0, 2.4], [11, 1.6]], LOW, CAT - .2); across([1], 21.35, 31, .22, [], CAT, SLAB);
w(2, 9.3, 17.4, 8.7, 18, .22, [], LOW, CAT - .2);
w(1, 7, 19.4, 7, 31, .16, [[8.8, 1.2]], CAT, SLAB);
// West of the exhibit space: mechanical, service, electrical, restrooms
w(2, 21.35, -27.3, 8.7, -27.3, .3, [[7.3, 1.3, 'gap']]); w(2, 14.9, -27.3, 14.9, -13.8, .3); w(2, 21.35, -13.8, 15.1, -13.8, .22); w(2, 21.35, -2.75, 20.4, -2.75); w(2, 21.35, 2.9, 20.4, 2.9);
w(2, 14.7, -24.9, 8.7, -24.9, .16, [[1.6, 1.2, 'gap']]); w(2, 8.15, -27.45, 8.15, -18, 1.2);
// Cross corridor, control rooms, stairs
w(2, 21.35, E.mid, 7.6, E.mid, .4, [[4.4, 1.2], [11.4, 1.5]]); w(2, 8.15, -35, 8.15, E.mid, 1.1); w(2, 11.1, -36.2, 11.1, E.mid, .2); w(2, 18, -38.3, 18, E.mid, .22); w(2, 21.35, -39.4, 21.35, E.mid, .22, [[7, 1.1, 'shut']]); w(2, 21.35, -39.4, 18, -38.4, .22);
// Support rooms along the auditorium
w(2, 21.35, -64, 21.35, -42.6, .22, [[1.5, 1.1], [6, 1.1], [11.5, 1.1], [14.9, 1.1], [19.8, 1.1, 'shut']]); w(2, 21.35, -64, 9, -64, .22, [[5.7, 1.5]]); w(2, 14, -64, 14, -59, .22); w(2, 21.35, -59, 14, -59); w(2, 15.9, -59, 15.9, -53.2); w(2, 21.35, -53.2, 15.9, -53.2); w(2, 21.35, -49.9, 17.4, -49.9); w(2, 21.35, -46.5, 19, -46.5); w(2, 15.9, -53.2, 21.35, -42.6);
// Back of house on both sides of the stage: corridor, stores, lifts, stairs, electrical
w([2, 3], 16.7, -98, 16.7, -67.3, .22, [[1.4, 1.1], [10, 1.8, 'shut'], [13.5, 1.2], [22.8, 1.6]], STAGE, SLAB);
w([2, 3, 4], 14.05, -98, 14.05, -67.3, .5, [], PLANT + 3.4, SLAB); WALLS[WALLS.length - 1].doors = WALLS[WALLS.length - 2].doors = [[13.5, 1.5, 'low'], [26, 1.8, 'low']];
for (const z of [-95.1, -90, -78.7]) w([2, 3], 24, z, 16.7, z, .22, [], STAGE, SLAB); for (const z of [-86.1, -82.9]) w([2, 3, 4], 24, z, 16.7, z, .22, [], PLANT, SLAB); w([4], 16.7, -86.1, 16.7, -82.9, .22, [[1.6, 1.2]], PLANT, STAGE - .3);
w([2, 3], 24, -67.3, 7.3, -67.3, .6, [[8.6, 1.8]], STAGE, SLAB);
across([3], 14, -90, .3, [[-9.8, 1.8], [0, 3.4], [9.8, 1.8]], STAGE, SLAB); across([3], 14, -94.9, .22, [[0, 2.4], [-9.8, 1.6], [9.8, 1.6]], STAGE, SLAB); for (const x of [7.3, 3.6]) w([3], x, -94.9, x, -90, .22, [], STAGE, STAGE + 3.6);
across([2, 3], 24, -98.3, .5, [[-9.8, 2.4, 'low'], [9.8, 2.4, 'low']], PLANT, SLAB);
// Outer shell
w([1, 2], E.x + .35, E.mid - .5, E.x + .35, E.east + .7, .7, [], LOW - .7, -.85); w([2, 3, 4], E.x + .35, E.dock - .7, E.x + .35, E.mid - .5, .7, [], PLANT - .8, -.85);
WALLS[WALLS.length - 3].doors = [[2.25, 2.4, 'base', LOW]]; WALLS[WALLS.length - 1].doors = [[7.45, 12.9, 'roll', -14.6, 4.7]];      // south side: service tunnel and the vehicle door
across([1, 2], 24.6, E.east + .35, .7, [], LOW - .7, -.85); across([2, 3], 24.6, E.dock - .35, .7, [], Y.dock - .8, -.85);

// Doors that swing. o = how far open (0..1); a two-storey back-of-house wall has the same door on both floors
export const DOORS = [], ROLLER = { y: -14.6, h: 4.7, o: 0, want: 0 };
for (const q of WALLS) {
  const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  q.doors = q.doors.map(d => { const c = Object.assign([...d], { at: [] }); if (d[2] === 'gap') return c; if (d[2] === 'roll') { c.at.push(ROLLER); return c; } const base = d[2] === 'low' ? STAGE : d[3] ?? q.y0, ys = q.t === .22 && q.y0 === STAGE && Math.abs(dz) > Math.abs(dx) ? [base, LOW] : [base]; for (const y of ys) { const o = { x: q.a[0] + ux * d[0], z: q.a[1] + uz * d[0], y, ux, uz, w: d[1], h: d[1] > 1.7 ? 2.7 : 2.2, metal: d[2] === 'low' || d[1] > 1.7, locked: d[2] === 'shut', o: 0, want: 0 }; c.at.push(o); DOORS.push(o); } return c; });
}
// Curved walls. a = plan angle from north (x) towards east (z)
export const ARCS = [
  { l: [2], r0: 19.4, r1: 20.4, a0: -67, a1: STAIR.end, y0: LOW, y1: SLAB }, { l: [2], r0: 19.4, r1: 20.4, a0: 180 - STAIR.end, a1: 247, y0: LOW, y1: SLAB },
  { l: [2], r0: 17.5, r1: 17.78, a0: 50.6, a1: 86.2, y0: LOW, y1: CEIL + .3 }, { l: [2], r0: 17.5, r1: 17.78, a0: 93.8, a1: 129.4, y0: LOW, y1: CEIL + .3 },
  { l: [2], r0: 19.6, r1: 19.86, a0: 72, a1: 86.2, y0: LOW, y1: CAT - .2 }, { l: [2], r0: 19.6, r1: 19.86, a0: 93.8, a1: 108, y0: LOW, y1: CAT - .2 },
  { l: [2, 3], r0: FAN.back, r1: FAN.back + .5, a0: 90 - 28.2, a1: 79.9, y0: PLANT, y1: SLAB, cz: FAN.z, glass: [68, 77] }, { l: [2, 3], r0: FAN.back, r1: FAN.back + .5, a0: 100.1, a1: 90 + 28.2, y0: PLANT, y1: SLAB, cz: FAN.z, glass: [103, 112] },
];

// Rooms: [level, name, x, z, half width in x, half width in z, note]. Mirrored where s = 2.
const R = (l, name, x, z, hx, hz, o = {}) => ({ l, name, x, z, hx, hz, ...o });
const pair = (l, name, x, z, hx, hz, o) => [R(l, name, x, z, hx, hz, o), R(l, name, -x, z, hx, hz, o)];
export const ROOMS = [
  R(0, 'Lobby', 0, 0, 14, 14), 
  R(1, 'Support space', 0, 25.2, 6.8, 5.6), ...pair(1, 'Support', 14, 21.8, 7, 5), ...pair(1, 'Stairs', 17.4, 29, 3.9, 1.9, { s: 1 }), R(1, 'Technical catwalks', 0, -50, 9, 9, { est: 1 }),
  R(2, 'Exhibit space', 0, -4, 12, 12), R(2, 'Hands-on area', 0, 15.4, 9, 2), ...pair(2, 'Meeting room', 12.7, 22, 3.1, 4.8), ...pair(2, 'Meeting room', 7.2, 22.6, 2.2, 4.3), R(2, 'Storage', 0, 25.4, 4.7, 5.5), ...pair(2, 'Support', 9.1, 29, 4.2, 1.9, { s: 1 }), ...pair(2, 'Stairs', 17.4, 29, 3.9, 1.9, { s: 1 }), ...pair(2, 'Plant', 18.6, 21.8, 2.6, 5),
  ...pair(2, 'Mechanical', 18.1, -20.5, 3.1, 6.6), ...pair(2, 'Service', 19.2, -10.4, 2, 2, { s: 1 }), ...pair(2, 'Electrical', 19.4, 10.6, 1.8, 2.6, { s: 1 }), R(2, 'Men’s restroom', 11.6, -20.5, 2.9, 4.2, { s: 1 }), R(2, 'Women’s restroom', -11.6, -20.5, 2.9, 4.2, { s: 1 }), ...pair(2, 'Control', 14.5, -33.6, 3.2, 2.6), ...pair(2, 'Stairs', 19.7, -34.6, 1.6, 3.8, { s: 1 }),
  R(2, 'Auditorium', 0, -44, 9, 6), ...pair(2, 'Support', 17.7, -61.4, 3.5, 2.3, { s: 1 }), ...pair(2, 'Support', 18.6, -56, 2.6, 2.7, { s: 1 }), ...pair(2, 'Electrical', 20.4, -73, 3.5, 5.6), ...pair(2, 'Stairs', 20.4, -84.5, 3.5, 1.5, { s: 1 }), ...pair(2, 'Lift', 20.4, -88, 3.5, 1.8, { s: 1 }), ...pair(2, 'Store', 20.4, -96.5, 3.5, 1.3, { s: 1 }),
  R(3, 'Auditorium', 0, -44, 9, 6), R(3, 'Stage', 0, -65, 6, 2), R(3, 'Backstage', 0, -79, 13.6, 10.5), R(3, 'Projector', 0, -92.4, 3.5, 2.3), ...pair(3, 'Support', 5.5, -92.4, 1.7, 2.3, { s: 1 }), R(3, 'Loading bay', 0, -105, 23, 6.4), ...pair(3, 'Green room', 20.4, -73, 3.5, 5.6, { est: 1 }), ...pair(3, 'Stairs', 20.4, -84.5, 3.5, 1.5, { s: 1 }), ...pair(3, 'Lift', 20.4, -88, 3.5, 1.8, { s: 1 }),
  R(4, 'Under the seating', 0, -50, 9, 9), ...pair(4, 'Chiller hall', 18, -54, 5.5, 11), R(4, 'Under-stage', 0, -80, 12, 9), ...pair(4, 'Service passage', 12, -33, 9, 1.4, { s: 1 }), ...pair(4, 'Stairs', 20.4, -84.5, 3.5, 1.5, { s: 1 }),
];

// Dog-leg stairs you can walk: door side x0, far side x1, two lanes in z, and the levels they join (top first)
export const WELLS = [1, -1].flatMap(s => [
  { x0: 16.9 * s, x1: 23.7 * s, z0: -85.95, z1: -83.05, ys: [LOW, STAGE, PLANT] },
  { x0: 21.2 * s, x1: 13.6 * s, z0: 27.1, z1: 30.85, ys: [CAT, LOW] },
]);
export const TABLES = Array.from({ length: 6 }, (_, i) => (63 + i * 54 / 5) * D), TR = 15.55;
