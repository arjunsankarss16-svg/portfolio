// Lighting zones: every room is one circuit that can be switched on its own.
import { LOW, STAGE, CAT, PLANT, ROOMS, wallX } from './layout.js';
import { soffit } from './kit.js';

const YS = [0, CAT, LOW, STAGE, PLANT], MAX = 96, NAMED = ['Always on', 'Lobby', 'Exhibit space', 'Auditorium', 'Backstage', 'Loading bay', 'Service corridor', 'Upper corridor', 'Plant level'];
export const zones = { level: new Float32Array(MAX).fill(1), want: new Uint8Array(MAX).fill(1), uniform: { value: new Float32Array(MAX).fill(1) } };
// Floor of the space a point belongs to
export function floorAt(x, y, z) {
  if (y > -1.4) return 0; const ax = Math.abs(x);
  if (z < -98.2) return STAGE; if (z < -67.3) return y > LOW - .3 && ax > 14.2 ? LOW : y > STAGE - .3 ? STAGE : PLANT;
  if (z < -31.1) return y <= soffit(x, z) + .05 ? PLANT : LOW;
  return z > 16.8 && ax < 21.4 && Math.hypot(x, z) > 17.7 && y > CAT - .15 ? CAT : LOW;
}
export function zoneAt(x, z, floor) {
  if (floor === 0) return 1; const n = YS.indexOf(floor), ax = Math.abs(x);
  if (z > -67.3 && z < -34 && ax < wallX(z) && floor !== PLANT) return 3; if (floor === STAGE && z < -98.2) return 5; if (floor === STAGE && ax < 14.1 && z < -67.3 && z > -90) return 4;
  let b = -1, s = 1e9; ROOMS.forEach((o, i) => { if (o.l === n && Math.abs(x - o.x) <= o.hx + .3 && Math.abs(z - o.z) <= o.hz + .3 && o.hx * o.hz < s) { b = i; s = o.hx * o.hz; } });
  if (b >= 0) { const m = ROOMS[b].name; return m === 'Exhibit space' || m === 'Hands-on area' ? 2 : m === 'Auditorium' ? 3 : m === 'Backstage' ? 4 : m === 'Loading bay' ? 5 : m === 'Stairs' ? 0 : NAMED.length + b; }
  return floor === LOW ? (Math.hypot(x, z) < 19.6 || (ax < 7.7 && z < -10) ? 2 : ax > 14.2 ? 6 : 0) : floor === PLANT ? 8 : 7;
}
export const zoneName = i => (i < NAMED.length ? NAMED[i] : ROOMS[i - NAMED.length].name);
export const zoneOf = p => zoneAt(p.x, p.z, p.y > -2 ? 0 : [CAT, LOW, STAGE, PLANT].reduce((a, b) => (Math.abs(b - p.y) < Math.abs(a - p.y) ? b : a)));
export function toggle(i) { zones.want[i] = zones.want[i] ? 0 : 1; return zones.want[i]; }
// Fades the circuits; returns true while something is changing
export function fade(dt) { let moving = false; for (let i = 0; i < MAX; i++) { const w = zones.want[i], v = zones.level[i]; if (v !== w) { zones.level[i] = w > v ? Math.min(1, v + dt * 5) : Math.max(0, v - dt * 5); zones.uniform.value[i] = .045 + .955 * zones.level[i]; moving = true; } } return moving; }
// Give every light fitting the number of its circuit
export function wire(root, mat) {
  const memo = new Map();
  root.traverse(m => {
    if (!m.isMesh || m.material !== mat) return; const p = m.geometry.attributes.position, a = new Float32Array(p.count), own = /^LF-/.test(m.userData.part);
    if (!own) for (let i = 0; i < p.count; i += 3) { const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = p.getY(i), z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, k = (x * 4 | 0) + ',' + (y * 4 | 0) + ',' + (z * 4 | 0); let n = memo.get(k); if (n === undefined) memo.set(k, n = zoneAt(x, z, floorAt(x, y, z))); a[i] = a[i + 1] = a[i + 2] = n; }
    m.geometry.setAttribute('zone', new p.constructor(a, 1));
  });
}
export const dimmable = mat => { mat.onBeforeCompile = s => { s.uniforms.uZone = zones.uniform; s.vertexShader = `attribute float zone;uniform float uZone[${MAX}];varying float vLit;\n` + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit=uZone[int(zone+.5)];'); s.fragmentShader = 'varying float vLit;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vLit;'); }; return mat; };
