// Vehicle access, from the same filed drawings: a ramp from the campus road down to the loading bay (sheet P-17.01).
import { LOW, STAGE, Y, E } from './layout.js';

const lerp = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t)), smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const table = pts => z => { let i = 1; while (i < pts.length - 1 && z > pts[i][0]) i++; const [a, u] = pts[i - 1], [b, v] = pts[i]; return u + (v - u) * (z - a) / (b - a); };
const cap = s => [90, 75, 60, 45, 30, 15].map(d => { const t = d * Math.PI / 180; return [-140 - 5.4 * Math.sin(t), -54.8 + s * 5.4 * Math.cos(t)]; });

// Ramp edges as [z, x]: the north wall (towards the building) and the south wall (towards the road)
export const NORTH = [...cap(1), [-140, -49.4], [-115.6, -48.3], [-98.3, -49.1], [-82.3, -50.9], [-31.8, -60.8], [-26.5, -61.9], [-16.4, -65.6], [-6, -71.3]];
export const SOUTH = [...cap(-1), [-140, -60.2], [-117.2, -59.2], [-98.1, -59.9], [-72.3, -63.6], [-44.4, -69.3], [-29, -73], [-16.4, -78], [-6, -82.5]];
export const northX = table(NORTH), southX = table(SOUTH), Z0 = -145.4, Z1 = -6;
export const TURN = -13.87, GRADE = -7.72;                       // turning area (+142'-6") and the top of the ramp (+162'-8")
export const inRamp = (x, z, m = 0, mz = m) => z > Z0 - mz && z < Z1 + mz && x > southX(Math.max(Z0, Math.min(Z1, z))) - m && x < northX(Math.max(Z0, Math.min(Z1, z))) + m;
export const rampY = z => (z < -98 ? TURN : z < -44 ? lerp(TURN, LOW, (z + 98) / 54) : z < -27 ? LOW : lerp(LOW, GRADE, (z + 27) / 15));

// Buried neck between the ramp and the bay. The bay floor falls towards the dock so truck beds line up with the stage level
export const DOOR = { x: -24.25, z0: -111.4, z1: -98.5, top: -9.9 }, NECK = { x: -47.6, ceil: -9 }, DOCK = { x: 7.2, strip: -101, end: -11.3 };
export const neckW = x => (x > -29 ? E.dock : -130.2 + Math.sqrt(Math.max(0, 18.5 ** 2 - (x + 29) ** 2))), neckE = x => (x > -31.8 ? -98.2 : -79.6 - Math.sqrt(Math.max(0, 18.5 ** 2 - (x + 31.8) ** 2)));
export const bayY = x => (x > -16.6 ? lerp(-14.94, Y.dock, (x + 16.6) / 23.8) : lerp(TURN, -14.94, (x + 39.8) / 23.2));
export const neckY = (x, z) => lerp(bayY(x), rampY(z), (-x - 38) / 10);
export const inNeck = (x, z, m = 0) => x <= -23.9 && x > northX(Math.max(-129, Math.min(-81, z))) - .6 && z > neckW(Math.max(-47.4, x)) + m && z < neckE(Math.max(-50.2, x)) - m;
export const TUNNEL = { z0: -30.65, z1: -27.3, h: 3 };         // service tunnel from the ramp to the exhibit level

// Service road beside the ramp, as [x, z]
export const ROAD = [[-72, -190], [-70, -140], [-69.5, -98], [-73.5, -72], [-79.5, -44], [-89, -16], [-103, 10], [-125, 40], [-165, 80]], LINK = [[-77, -7], [-83, 4], [-92, 13], [-107, 18]];
export const nearRoad = (x, z, w) => [ROAD, LINK].some(L => L.some((p, i) => { if (!i) return false; const q = L[i - 1], dx = p[0] - q[0], dz = p[1] - q[1], t = Math.min(1, Math.max(0, ((x - q[0]) * dx + (z - q[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - q[0] - dx * t, z - q[1] - dz * t) < w; }));

// The ground dips to the road on the south side
export const shapeGround = (h, x, z) => { if (x > -40) return h; h -= 4.2 * smooth((-x - 44) / 28) * (1 - smooth((-x - 130) / 90)); const k = Math.exp(-(((x + 77) / 13) ** 2) - ((z + 3) / 12) ** 2); return h + (GRADE - h) * k; };

// In the open air on this side of the building, even though it is below lobby level
export const outdoors = p => p.y > -4.8 || Math.abs(p.x) > 24.9 || p.z > 34.5 || p.z < -112.4;
// Floors a visitor can stand on here
export function rampFloors(x, z, out) {
  if (inRamp(x, z, -.35, 0)) out.push(rampY(z));
  else if (inNeck(x, z, .35)) out.push(neckY(x, z));
  if (x < -23.5 && x > -62.5 && z > TUNNEL.z0 + .3 && z < TUNNEL.z1 - .3) out.push(LOW);
  if (z <= -98 && z > E.dock + .3 && x > -24.4 && x < 23.7) {
    if (x > DOCK.x || (z > DOCK.strip && x > DOCK.end)) out.push(STAGE);
    else if (x < DOCK.x - .3 && z < DOCK.strip - .3 || x < DOCK.end - 1.2) out.push(bayY(x));
    else if (z > DOCK.strip) out.push(lerp(bayY(-12.5), STAGE, (x + 12.5) / 1.2));
  }
}

// One truck shuttles between the dock and the road: out nose first, back in through the turning area
const OUT = [[2.6, -104.3], [-10, -104.3], [-24, -104.3], [-33, -104], [-42, -100.8], [-50, -93.5], [-56, -82], [-60, -66], [-63.8, -46], [-67.2, -30], [-72, -16], [-77, -5], [-84, 4.5], [-94, 11], [-108, 19], [-128, 43], [-160, 75]];
const IN = [...OUT.slice(6).reverse(), [-54.6, -97], [-54.5, -115], [-54.7, -134.5]], BACK = [[-54.7, -134.5], [-54.4, -124], [-51.6, -113.6], [-44.6, -106.6], [-35.5, -104.5], [-24, -104.3], [-10, -104.3], [2.6, -104.3]];
export const LEGS = [{ pts: OUT, v: 5.2, dir: 1 }, { pts: IN, v: 5.2, dir: 1 }, { pts: BACK, v: 2.1, dir: -1 }];
