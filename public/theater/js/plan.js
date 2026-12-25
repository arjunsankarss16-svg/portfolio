// Floor plans and long section, drawn from layout.js, the same numbers the 3D model uses.
// Orientation matches the filed drawing: east to the right, north up. Plan x = model z, plan y = -model x.
import { Y, LOW, STAGE, CAT, PLANT, CEIL, SLAB, STAIR as S, stairY, FAN, LIFTS, rowY, rowR, rowP, CROSS, wallX, wallHalf, WALLS, ARCS, ROOMS, WELLS, TABLES, TR, E } from './layout.js';
import { D } from './geometry.js';
import { NORTH, SOUTH, neckW, neckE, TUNNEL, northX, inRamp, inNeck, DOCK } from './ramp.js';

const f = n => +n.toFixed(2), xy = (x, z) => `${f(z)} ${f(-x)}`, pt = (r, a, cz = 0) => xy(r * Math.cos(a * D), cz + r * Math.sin(a * D));
const arc = (r, a0, a1, cz = 0) => `M${pt(r, a0, cz)}A${f(r)} ${f(r)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${pt(r, a1, cz)}`;
const band = (r0, r1, a0, a1, cz = 0) => { const g = Math.abs(a1 - a0) > 180 ? 1 : 0; return `${arc(r1, a0, a1, cz)}L${pt(r0, a1, cz)}A${f(r0)} ${f(r0)} 0 ${g} ${a1 > a0 ? 0 : 1} ${pt(r0, a0, cz)}Z`; };
const path = (c, d) => `<path class="${c}" d="${d}"/>`, circ = (x, z, r, c = 'l') => `<circle class="${c}" cx="${f(z)}" cy="${f(-x)}" r="${r}"/>`, rect = (c, x0, z0, x1, z1) => path(c, `M${xy(x0, z0)}L${xy(x1, z0)}L${xy(x1, z1)}L${xy(x0, z1)}Z`);
const num = v => (v > -.005 ? '0.00' : '−' + Math.abs(v).toFixed(2));

export const LEVELS = [
  { name: 'Lobby', y: 'Lobby level, 0.00', lo: -2.4, hi: 1 }, { name: 'Upper support', y: `Upper support and catwalk level, ${num(CAT)} m`, lo: CAT - .1, hi: CAT + .1 },
  { name: 'Exhibit level', y: `Exhibit level, ${num(LOW)} m, with the auditorium stepping down`, lo: -15.6, hi: LOW + .1 }, { name: 'Stage level', y: `Stage and backstage level, ${num(STAGE)} m`, lo: -15.8, hi: -13.8 }, { name: 'Plant level', y: `Plant level, ${num(PLANT)} m`, lo: PLANT - .1, hi: PLANT + .1 },
];
export const levelAt = (x, z, y) => (roomAt(x, z, y) === 'Park' ? 0 : levelOf(y));
export const levelOf = y => (y > -2.4 ? 0 : y > -7.2 ? 1 : y > -12.6 ? 2 : y > -16.3 ? 3 : 4);
export const VIEW = [-150, -29, 197, 114], CLOSE = [-115, -29, 162, 62.5], SVIEW = [-115, -11, 162, 33];

const treads = k => { let d = ''; for (const [p, q] of S.flights) for (let i = 0; i <= S.n; i++) { const a = p - (p - q) * i / S.n, b = k > 0 ? a : 180 - a; d += `M${pt(S.r0, b)}L${pt(S.r1, b)}`; } const A = a => (k > 0 ? a : 180 - a); return path('t', d) + path('l', arc(S.r0, A(S.top), A(S.end)) + arc(S.r1, A(S.top), A(S.end))) + path('a', arc(18.4, A(45), A(-45)) + `M${pt(18, A(-43))}L${pt(18.4, A(-45))}L${pt(18.8, A(-43))}`); };
const well = w => { let d = ''; const s = Math.sign(w.x1 - w.x0), m = (w.z0 + w.z1) / 2; for (let u = 1; u <= Math.abs(w.x1 - w.x0) - 1.2; u += .3) d += `M${xy(w.x0 + u * s, w.z0)}L${xy(w.x0 + u * s, w.z1)}`; return path('t', d + `M${xy(w.x0 + s, m)}L${xy(w.x1 - 1.2 * s, m)}`); };
const walls = n => { let s = ''; for (const w of WALLS) { if (!w.l.includes(n) || n === 4 && w.y0 > PLANT + 3) continue; const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), ux = (w.b[0] - w.a[0]) / L, uz = (w.b[1] - w.a[1]) / L, nx = -uz * w.t / 2, nz = ux * w.t / 2, q = (t, k) => xy(w.a[0] + ux * t + nx * k, w.a[1] + uz * t + nz * k); let p = 0; const seg = (a, b) => { if (b - a > .02) s += path('w', `M${q(a, 1)}L${q(b, 1)}L${q(b, -1)}L${q(a, -1)}Z`); }; for (const [c, d, k] of [...w.doors].sort((a, b) => a[0] - b[0])) { if (k === 'low' && n < 3 || k === 'roll' && n !== 3) continue; seg(p, c - d / 2); p = c + d / 2; if (k === 'shut') s += path('l', `M${q(c - d / 2, 0)}L${q(p, 0)}`); } seg(p, L); } for (const c of ARCS) if (c.l.includes(n)) s += path('w', band(c.r0, c.r1, c.a0, c.a1, c.cz)); return s; };
const fan = seats => {
  const cz = FAN.z, h = wallHalf(FAN.back); let s = path('floor', `${arc(FAN.back, 90 - h, 90 + h, cz)}L${xy(-wallX(-66.9), -66.9)}L${xy(wallX(-66.9), -66.9)}Z`);
  let d = ''; for (let i = 0; i < FAN.rows; i++) { const r = rowR(i) + .62 * rowP(i), H = wallHalf(rowR(i)) - 1.2 / r / D, g = .7 / r / D, e = [-H, ...FAN.aisles, H]; for (let b = 0; b < 3; b++) d += arc(r, 90 - e[b + 1] + (b < 2 ? g : 0), 90 - e[b] - (b ? g : 0), cz); } s += path('seat', d);
  return s + path('fit', `${arc(FAN.stage, 63, 117, cz)}L${xy(-7.3, -67.6)}L${xy(7.3, -67.6)}Z`) + path('wl', [1, -1].map(k => `M${xy(k * wallX(-66.9), -66.9)}L${xy(k * wallX(-39.4), -39.4)}`).join(''));
};
const label = o => { const c = o.s ? 's' : '', y = -o.x + .5; const short = o.name; return `<text class="${c}" x="${f(o.z)}" y="${f(y)}">${short}</text>`; };
const scale = `<g transform="translate(-60 29)"><path class="l" d="M0 0H20M0 -.8V.8M10 -.5V.5M20 -.8V.8"/><text class="s" x="24" y=".7">20 m</text><path class="l" d="M36 1.6V-2.4M35.2 -1L36 -2.4L36.8 -1"/><text class="s" x="38.4" y=".7">N</text></g>`;

// Floor-standing equipment, filled in once the model is built
export const UNITS = [];
export function plan(n) {
  let s = '';
  const line = L => L.map(([z, x]) => xy(x, z)).join('L'), ramp = c => path(c, `M${line(NORTH)}L${line([...SOUTH].reverse())}Z`), neck = c => { const a = [], b = []; for (let x = -24.6; x > -48; x -= 1.5) { a.push(xy(x, neckW(x))); b.unshift(xy(x, neckE(x))); } return path(c, `M${a.join('L')}L${xy(-48.6, -128.6)}L${xy(-50.6, -81.5)}L${b.join('L')}Z`); }, tunnel = c => rect(c, -24.6, TUNNEL.z0, northX(-29), TUNNEL.z1);
  const outline = [[E.x, E.east], [E.x, n === 1 || n === 2 ? E.mid - 67.4 : E.dock], [-E.x, n === 1 || n === 2 ? E.mid - 67.4 : E.dock], [-E.x, E.east]];
  if (n === 0) {
    s += ramp('room') + neck('dash') + tunnel('dash') + rect('dash', 24.6, E.dock - .5, -24.6, 34) + circ(0, 0, 26, 'room') + path('path', 'M26 -3.6H37M26 3.6H37') + circ(0, 0, 20.55, 'floor');
    for (const k of [1, -1]) { const A = a => (k > 0 ? a : 180 - a); s += path('void', band(S.open, S.r1, A(S.end), A(S.top))) + treads(k); }
    s += circ(0, 0, 20.55, 'glass') + circ(0, 0, 23.5, 'dash') + path('gap', [81.8, 98.2, -81.8, -98.2].map(a => arc(20.55, a - 3.6, a + 3.6)).join('')) + path('fit', band(12.1, 13.05, 262, 278));
    s += `<text class="s" x="-68" y="1">Buried below: auditorium, backstage and loading bay</text><text class="s" x="0" y="-25">Roof edge, 47 m</text>`;
  } else {
    if (n === 1) s += rect('floor', 21.35, 16.7, -21.35, 31) + rect('dash', 23.9, -98, -23.9, 33.5) + circ(0, 0, 19.4, 'void') + path('dash', arc(FAN.back, 62, 118, FAN.z)) + path('l', [20.5, 26, 31.5, 37].map(r => arc(r - .5, 66, 114, FAN.z) + arc(r + .5, 66, 114, FAN.z)).join(''));
    if (n === 2 || n === 3) s += neck(n === 3 ? 'room' : 'dash') + ramp('room') + (n === 2 ? tunnel('floor') : '');
    if (n === 2) s += path('floor', `M${outline.map(p => xy(...p)).join('L')}Z`) + rect('void', 14, -98, -14, -67.4) + fan(1) + circ(0, 0, CEIL ? 14.7 : 0, 'dash');
    if (n === 3) s += rect('floor', 23.9, -98, -23.9, -67.3) + rect('room', 23.9, E.dock, -23.9, -98.4) + rect('dash', 23.9, -67, -23.9, 33.5) + fan(1) + path('l', `M${xy(DOCK.x, E.dock)}L${xy(DOCK.x, DOCK.strip)}L${xy(DOCK.end, DOCK.strip)}H-98.4`) + [-104.3, -108.7].map(z => rect('fit', 7, z - 1.25, -2.4, z + 1.25)).join('') + path('l', `M${xy(6.2, -69.2)}L${xy(-6.2, -69.2)}`);
    if (n === 4) { s += rect('floor', 23.9, -98, -23.9, -31.2) + rect('dash', 23.9, -31.2, -23.9, 33.5); let c = ''; for (const r of [19, 24.5, 30.5, 37]) { const w = wallHalf(r) - 3; for (let k = -2; k <= 2; k++) { const a = (90 + w * k / 2) * D; c += circ(Math.cos(a) * r, FAN.z + Math.sin(a) * r, .45, 'w'); } } for (const z of [-90, -82, -74]) for (const x of [-11.5, -4, 4, 11.5]) c += rect('w', x - .3, z - .3, x + .3, z + .3); s += c + rect('dash', 3, -66.7, -3, -63.3) + [1, -1].map(k => path('w', `M${xy(k * wallX(-66.9), -66.9)}L${xy(k * wallX(-39.6), -39.6)}L${xy(k * (wallX(-39.6) + .5), -39.6)}L${xy(k * (wallX(-66.9) + .5), -66.9)}Z`)).join('') + path('w', band(FAN.back, FAN.back + .5, 61.8, 118.2, FAN.z)); }
    for (const u of UNITS) if (Math.abs(u.min[1] - [0, CAT, LOW, STAGE, PLANT][n]) < .2) s += rect('fit', u.min[0], u.min[2], u.max[0], u.max[2]);
    if (n === 2) { for (const k of [1, -1]) s += treads(k); s += path('move', band(12.64, 13.2, 35, 145)); for (const t of TABLES) s += `<rect class="fit" x="-1.3" y="-.55" width="2.6" height="1.1" transform="translate(${xy(TR * Math.cos(t), TR * Math.sin(t))}) rotate(${f(t / D - 90)})"/>`; }
    for (const w of WELLS) if (w.ys.some(y => levelOf(y) === n)) s += well(w); s += walls(n);
  }
  if (n === 0 || n === 2) for (const l of LIFTS) s += circ(l.x, l.z, l.r, 'lift');
  if (n === 0 || n === 2 || n === 3) s += `<g class="halo"><text x="-66" y="58.5" transform="rotate(12 -66 58)">Ramp to loading bay</text><text class="s" x="-124" y="55">Turning area</text>${n === 2 ? '<text class="s" x="-29" y="44">Service tunnel</text>' : ''}</g>`;
  return s + `<g class="halo">${ROOMS.filter(r => r.l === n).map(label).join('')}</g>` + scale;
}

// Which room is this? Used for the location name while walking.
export function roomAt(x, z, y) { const n = levelOf(y); if (y < -2.4 && (Math.abs(x) > 24.5 || z > 34.2 || inRamp(x, z))) { if (inRamp(x, z)) return z < -98 ? 'Turning area' : 'Truck ramp'; if (y > LOW - .3 && z > -31 && z < -27 && x > -62) return 'Service tunnel'; return inNeck(x, z) && y < -12 ? 'Loading bay' : 'Park'; } if (n === 0) return Math.hypot(x, z) < 20.6 ? 'Lobby' : Math.hypot(x, z) < 26 ? 'Terrace' : 'Park'; const r = Math.hypot(x, z); if (Math.abs(Math.atan2(z, Math.abs(x)) / D) < 50 && r > 17.3 && r < 19.5 && y > LOW + .1) return 'Stairs'; let b = null, bs = 1e9; for (const o of ROOMS) if (o.l === n && Math.abs(x - o.x) <= o.hx + .1 && Math.abs(z - o.z) <= o.hz + .1 && o.hx * o.hz < bs) { b = o; bs = o.hx * o.hz; } if (b) return b.name; if (n >= 2 && z < -34 && z > -67 && Math.abs(x) < wallX(z)) return n === 4 ? 'Mechanical area' : 'Auditorium'; if (n === 4) return 'Under-stage'; return z > E.mid && r < 19.4 || (z > -27 && z < -17 && Math.abs(x) < 7.6) ? 'Exhibit space' : 'Service corridor'; }

// Long section on the centre line, seen from the south: horizontal = z, vertical = height.
export function section() {
  const h = [-Y.catwalk, -LOW, -STAGE, -PLANT].map(v => f(v)); let st = `M${E.mid} ${h[1]}H${f(FAN.z + FAN.end)}`; for (let i = 20; i >= 0; i--) { st += `V${f(-rowY(i))}H${f(FAN.z + rowR(i))}`; if (i === 10) st += `V${f(-CROSS)}H${f(FAN.z + 26)}`; } st += `H${f(FAN.z + FAN.stage)}V${h[2]}H-98.1`;
  let fl = ''; S.flights.forEach(([p, q], j) => { const z = a => f(18.4 * Math.sin(a * D)); fl += `${j ? 'L' : 'M'}${z(p)} ${f(h[1] / 4 * j)}L${z(q)} ${f(h[1] / 4 * (j + 1))}`; });
  const lv = [[0, '0.00'], [h[0], num(CAT)], [h[1], num(LOW)], [h[2], num(STAGE)], [h[3], num(PLANT)]];
  return `<path class="earth" d="M-115 -1.5C-104 -3 -96 -6 -76 -7.2C-60 -7 -46 -1.6 -36 -.2L-26 0H26L37 .2V22H-115Z"/>
<path class="floor" d="M-111.7 1.6H-98.1V${f(-Y.dock)}H-111.7ZM-97.9 1.6H33.5V${h[1]}H${E.mid - .5}V${h[3]}H-97.9ZM-20.4 .4H20.4V1.7H-20.4Z"/>
<path class="wl" d="M-112 1.2V${f(-Y.dock + .4)}H-98V${f(-PLANT + .4)}H-30.9V${f(-LOW + .4)}H33.8V1.2H20.8M-20.8 1.2H-112M-98.1 1.2V${h[2]}M-67.3 1.2V6.5M-26 .1H26"/>
<path class="l" d="${st}M-97.8 ${h[1]}H-90M-94.9 1.6V${h[2]}M-90 1.6V${h[2]}M17.6 2.4V${h[1]}M19.7 ${h[0]}V${h[1]}M19.4 ${h[0]}H33.5M31 1.6V${h[1]}M-30.7 1.6V5.6M-15 ${f(-CEIL)}H17.6M-34.6 5.6H-17.8V${f(-CEIL)}M-66 5.5H-35M13 ${f(-CEIL)}V${h[1]}"/><path class="t" d="${fl}M-69.2 7.4V13.4M-90 ${h[2]}V${h[3]}M-82 ${h[2]}V${h[3]}M-74 ${h[2]}V${h[3]}M-57 14.9V${h[3]}M-47 13.5V${h[3]}M-40 11V${h[3]}"/>
<path class="roof" d="M-23.5 -7.1Q0 -10.4 23.5 -7.1Q0 -6 -23.5 -7.1Z"/><path class="glass" d="M-20.55 -6.7V0M20.55 -6.7V0"/><rect class="lift" x="10.8" y="-2.5" width="2.7" height="${f(-LOW + 2.5)}"/>
${lv.map(([y, t]) => `<path class="dash" d="M34 ${y}H39"/><text class="s" x="39.6" y="${f(y + .4)}" style="text-anchor:start">${t}</text>`).join('')}
<g class="halo"><text x="0" y="-2.6">Lobby</text><text x="0" y="7.4">Exhibit space</text><text class="s" x="25.4" y="3.8">Support</text><text class="s" x="25.4" y="7.8">Storage</text><text x="-52" y="9.6">Auditorium</text><text x="-79" y="9">Backstage</text><text class="s" x="-105" y="9.6">Loading bay</text><text class="s" x="-62" y="17.3">Plant</text></g>`;
}
