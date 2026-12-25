// Where a visitor can stand. step() returns the floor height at a point, or null if it is blocked.
import { height } from './landscape.js';
import { LOW, STAGE, CAT, PLANT, Y, STAIR as S, stairY, FAN, LIFTS, rowY, rowR, rowP, CROSS, wallX, WALLS, ARCS, WELLS, TABLES, TR, E } from './layout.js';
import { D } from './geometry.js';
import { inRamp, rampFloors, rampY } from './ramp.js';

// Live state of the moving parts: wall 0..1 (open); per lift: position 0 (exhibit level) .. 1 (lobby) and doors [exhibit, lobby] 0..1
export const state = { wall: 0, entry: [0, 0, 0, 0], lift: [1, 1], door: [[0, 0], [0, 0]], solids: [], trucks: [] };
export { TABLES };

export const ENTRY = [81.8, 98.2, -98.2, -81.8];
function floors(x, z) {
  const out = [], r = Math.hypot(x, z), a = Math.atan2(z, x) / D, e = x >= 0 ? a : (a > 0 ? 180 - a : -180 - a), ax = Math.abs(x);   // e: angle folded to the north side
  if (r > 21 && r < 260 && !inRamp(x, z, .5, 0)) out.push(r < 26 ? 0 : height(x, z));
  if (r > 19.9 && r <= 21 && ENTRY.some((b, i) => Math.abs(a - b) < 2.5 && state.entry[i] > .6)) out.push(0);
  let lift = false;
  LIFTS.forEach((L, k) => {
    const lx = x - L.x, lz = z - L.z, lr = Math.hypot(lx, lz); if (lr > 2.1) return; if (lr < L.r + .3) lift = true;
    for (const [lvl, y, c] of [[0, LOW, L.down], [1, 0, L.up]]) if (state.lift[k] === lvl) { if (lr < L.inner) out.push(y); else if (state.door[k][lvl] > .85) { const u = lx * Math.cos(c * D) + lz * Math.sin(c * D), v = -lx * Math.sin(c * D) + lz * Math.cos(c * D); if (u > 0 && Math.abs(v) < .42) out.push(y); } }
  });
  const inStair = e < S.top && e > S.end;
  if (r <= 20.2 && !lift && !(r > S.open - .3 && inStair) && !(r > 19 && e < S.top + 1 && e > S.end - 1)) out.push(0);
  if (r > S.r0 + .25 && r < S.r1 - .25 && e <= S.top + .3 && e >= S.end) out.push(stairY(e));
  // Exhibit level: one flat floor from the east wall to the back of the auditorium, and the side corridors
  const under = r > S.r0 - .3 && r < 19.4 && inStair, q = Math.hypot(x, z - FAN.z), fan = z > -67.3 && z < E.mid && ax < wallX(z) + .8 && q < FAN.back + .5;
  if (ax < E.x - .2 && z < E.east - .2 && z > -97.8 && !lift && !under && !fan && !(z < -67 && ax < 14.3) && !(z < -82.9 && z > -86.1 && ax > 16.7)) if (!(r < 13.45 && r > 12.4 && (state.wall > .9 ? e < 35 && e > -19 : e > 34.5)) && !(z > 10 && r < 17.5 && TABLES.some(t => { const c = Math.cos(t), s = Math.sin(t); return Math.abs(x * c + z * s - TR) < 1.55 && Math.abs(-x * s + z * c) < .72; }))) out.push(LOW);
  // Auditorium and stage
  if (z > -67.4 && z < -34 && ax < wallX(z) - .35 || q > FAN.end && q < FAN.back + .8 && ax < 7.3 && z > -40) {
    const t = Math.atan2(x, z - FAN.z) / D;
    if (q >= FAN.end && q < (Math.abs(t) < 9.8 ? FAN.back + .9 : FAN.back - .35)) out.push(LOW);
    else if (q >= rowR(9) + 1.05 && q < 30) out.push(CROSS);
    else if (q >= 15.4 && q < FAN.end) {
      let i = 0; while (i < 20 && q >= rowR(i + 1)) i++; const f = (q - rowR(i)) / rowP(i), rise = i < 10 ? .1 : .195;
      if (FAN.aisles.some(b => Math.abs(t - b) * D * q < .5) || ax > wallX(z) - 1.15) out.push(rowY(i) + (f > .5 ? rise : 0)); else if (f > .02 && f < .33) out.push(rowY(i));
    } else if (q > 14.7) out.push(rowY(0));
    if (q < 15.75 && q > 14.1 && Math.abs(ax - 4.6) < .7) out.push(rowY(0) + Math.min(1, Math.max(0, (15.7 - q) / 1.4)));
  }
  if (q < 14.1 && z > -67.8 && ax < 7) out.push(STAGE);
  if (z <= -67.2 && z > -98.2 && ax < 23.7 && !(ax > 16.9 && z < -82.9 && z > -86.1)) out.push(STAGE);
  rampFloors(x, z, out);
  if (z < -31.5 && z > -97.8 && ax < 23.6 && !(ax > 16.9 && z < -82.9 && z > -86.1) && !(z > -67.2 && z < -39.2 && Math.abs(ax - wallX(z) - .25) < .6)) out.push(PLANT);
  // Upper support level over the meeting rooms
  if (z > 16.9 && z < E.east - .3 && ax < 21.1 && r > 18 && !(ax > 13.4 && z > (ax > 20.15 ? 27.4 : 27))) out.push(CAT);
  for (const w of WELLS) {
    const s = Math.sign(w.x1 - w.x0), u = (x - w.x0) * s, L = Math.abs(w.x1 - w.x0), v = z - w.z0, H = w.z1 - w.z0; if (u < -.25 || u > L - .25 || v < .2 || v > H - .2) continue;
    if (u < 1.05) { out.push(...w.ys); continue; }
    if (Math.abs(v - H / 2) < .12 && u < L - 1.2) continue;
    for (let i = 0; i < w.ys.length - 1; i++) { const hi = w.ys[i], lo = w.ys[i + 1], m = (hi + lo) / 2, t = Math.min(1, (u - 1) / (L - 2.2)); out.push(v < H / 2 ? hi + (m - hi) * t : lo + (m - lo) * t); }
  }
  return out;
}
const near = .27;
function walled(x, z, y) {
  for (const w of WALLS) {
    if (w.y0 > y + 1.2 || w.y1 < y + .8) continue; const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L = Math.hypot(dx, dz), px = x - w.a[0], pz = z - w.a[1], t = (px * dx + pz * dz) / L, n = Math.abs(px * dz - pz * dx) / L;
    if (n > w.t / 2 + near || t < -near || t > L + near) continue;
    if (!w.doors.some(d => (d[2] === 'gap' || d.at.some(o => o.o > .5 && Math.abs(o.y - y) < 1)) && Math.abs(t - d[0]) < d[1] / 2 - .2)) return true;
  }
  for (const c of ARCS) { if (c.y0 > y + 1.2 || c.y1 < y + .8) continue; const dz = z - (c.cz || 0), r = Math.hypot(x, dz); if (r < c.r0 - near || r > c.r1 + near) continue; let a = Math.atan2(dz, x) / D; if (c.a1 > 180 && a < 0) a += 360; const m = near / r / D; if (a > c.a0 - m && a < c.a1 + m) return true; }
  return false;
}
export const inTruck = (t, x, z, y, m, ahead = m) => { if (!t.on || Math.abs(t.y - y) > 2.6) return false; const dx = x - t.x, dz = z - t.z, s = Math.sin(t.ry), c = Math.cos(t.ry), f = dx * s + dz * c; return Math.abs(dx * c - dz * s) < 1.25 + m && f > -4.5 - m && f < 5 + ahead; };
export function step(x, z, y, blocked = state.solids) {
  let best = null; for (const f of floors(x, z)) if (Math.abs(f - y) < .62 && (best === null || f > best)) best = f;
  if (best !== null && blocked) { if (state.trucks.some(t => inTruck(t, x, z, best, .3))) return null; for (const [a, b, r, l] of blocked) if (Math.abs(l - best) < 1.2 && Math.hypot(a - x, b - z) < r) return null; if (best < -1.5 && walled(x, z, best)) return null; }
  return best;
}
// Highest floor at a plan point between two heights, used by the plan's "go there"
export const landing = (x, z, lo, hi) => { const f = floors(x, z).filter(v => v >= lo && v <= hi).sort((a, b) => b - a)[0]; return f === undefined || step(x, z, f) === null ? null : f; };

const P = (r, a) => [r * Math.cos(a * D), r * Math.sin(a * D)];
export const STAIR_PATH = []; for (let a = 49; a >= -49; a -= 7) STAIR_PATH.push([...P(18.4, a), stairY(a)]);
export const STOPS = [
  { name: 'Outside', p: [9.6, 42], y: null, look: [-1, 26] },
  { name: 'Lobby', p: [-3.5, 15], y: 0, look: [0, 0] },
  { name: 'Lift', p: [10.9, 15.9], y: 0, look: [10.55, 12.2] },
  { name: 'Stairs', p: P(18.4, 48), y: stairY(48), look: P(18.4, 20) },
  { name: 'Exhibit space', p: [0, -13], y: LOW, look: [2, 6] },
  { name: 'Hands-on area', p: [0, 9.4], y: LOW, look: [3, 16.5], open: 1 },
  { name: 'Meeting room', p: [14.9, 18.2], y: LOW, look: [12, 24] },
  { name: 'Restrooms', p: [12.3, -23.6], y: LOW, look: [9.4, -20.4] },
  { name: 'Control room', p: [15, -32], y: LOW, look: [9, -45] },
  { name: 'Auditorium', p: [0, -34.2], y: LOW, look: [1, -60] },
  { name: 'Stage', p: [0, -65], y: STAGE, look: [0, -40] },
  { name: 'Backstage', p: [9, -71.5], y: STAGE, look: [-4, -86] },
  { name: 'Loading bay', p: [12.5, -103.6], y: STAGE, look: [-10, -105.2] },
  { name: 'Truck ramp', p: [-60.6, -79], y: rampY(-79), look: [-49, -104] },
  { name: 'Plant level', p: [17.7, -47.6], y: PLANT, look: [16.2, -62] },
];
const ai = q => [Math.sin(11.5 * D) * q, FAN.z + Math.cos(11.5 * D) * q];
export const TOUR = [[12, 50, null], [6.5, 37, null], [4, 27, 0], [2.95, 20.4, 0], [2.9, 17.5, 0], [6, 16, 0], [9.4, 16.4, 0], ...STAIR_PATH, [...P(18, -53), LOW], [...P(15.5, -57), LOW], [4, -17.5, LOW], [2, -24, LOW], [1, -31, LOW], [1, -34, LOW], [4.5, -35.6, LOW], ...[40.5, 37, 34, 31.5].map(q => [...ai(q), rowY([...Array(21).keys()].filter(i => rowR(i) <= q).pop())]), [...ai(28), CROSS], ...[25, 22, 19, 16.5].map(q => [...ai(q), rowY([...Array(10).keys()].filter(i => rowR(i) <= q).pop())])];
