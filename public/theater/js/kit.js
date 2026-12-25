// Building-services kit: swept ducts and pipes, hangers, wall sleeves, light fittings and labels.
// Every run, unit and hanger is also written to a register, so clashes can be checked against the structure.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Quads, merge } from './geometry.js';
import { WALLS, LOW, STAGE, CROSS, PLANT, SLAB, FAN, rowY, rowR, rowP, wallX, wallHalf } from './layout.js';

const plain = g => (g.index ? g.toNonIndexed() : g), V = (...a) => new THREE.Vector3(...a), D = Math.PI / 180;
const zb = FAN.z + FAN.back * Math.cos(wallHalf(FAN.back) * D), k = .5 / Math.hypot(1, .479);
// The two splayed auditorium walls run down to the plant level as well
const SPLAY = [1, -1].map(s => ({ a: [s * (wallX(-66.9) + .25), -66.9], b: [s * (wallX(zb) + .25), zb], t: k, y0: PLANT, y1: SLAB, doors: [] }));

// Underside of whatever is above a point on the plant level
export function soffit(x, z) {
  const ax = Math.abs(x), q = Math.hypot(x, z - FAN.z);
  if (z <= -67.3) return STAGE - .4;
  if (ax > wallX(z) + .45) return z > zb ? LOW - .45 : LOW - .35;
  if (q > FAN.back + .5) return LOW - .45; if (q < FAN.stage) return STAGE - .3; if (q < 15.5) return rowY(0) - .44;
  if (q > 26 && q < 30) return CROSS - .44; if (q > FAN.end) return LOW - .44;
  for (let i = 0; i < FAN.rows; i++) if (q >= rowR(i) && q <= rowR(i) + rowP(i)) return rowY(i) - .46;
  return CROSS - .44;
}

const LABELS = ['AHU-01', 'AHU-02', 'AHU-03', 'AHU-04', 'CHILLER', 'CHW SUPPLY', 'CHW RETURN', 'CONDENSER WATER', 'FIRE MAIN', 'SWITCHBOARD', 'DISTRIBUTION BOARD', 'BUFFER TANK', 'HOT WATER', 'FIRE PUMP', 'DANGER  480 V', 'UPS', 'HEAT EXCHANGER', 'STAGE LIFT', 'KEEP CLEAR', 'PUMP', 'MCC', 'THERMAL STORE', 'COLD WATER', 'DRAIN', 'SUMP PUMPS', 'BOOSTER PUMPS', 'FIRE HOSE', 'FIRST AID', 'FIRE ALARM', 'AED', 'ALARM PANEL', 'BMS PANEL', 'MEETING ROOM', 'CONTROL ROOM', 'STORAGE', 'PLANT ROOM', 'ELECTRICAL', 'STAFF ONLY', 'OFFICE', 'STAIRS', 'GOODS LIFT', 'GREEN ROOM', 'BACKSTAGE', 'LOADING BAY', 'WAY OUT', 'EXHIBIT SPACE', 'REFUGE AREA', 'EYE WASH', 'WATER', 'WASTE', 'PAPER', 'PLASTIC', 'WELCOME', 'SPILL KIT', 'FIRE SERVICE INLET'];
function labelMap() {
  const c = document.createElement('canvas'); c.width = 512; c.height = LABELS.length * 64; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  LABELS.forEach((t, i) => { const warn = /DANGER|KEEP/.test(t); g.fillStyle = warn ? '#f0c419' : '#f4f3ee'; g.fillRect(0, i * 64, 512, 64); g.fillStyle = '#15181c'; g.font = '600 40px "Inter Tight", Arial, sans-serif'; g.fillText(t, 256, i * 64 + 34, 480); });
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return m;
}

export function makeKit(M, add, solids) {
  M.label ||= Object.assign(new THREE.MeshStandardMaterial({ map: labelMap(), roughness: .5 }), { userData: { inside: true } });
  let sys = ''; const AUTO = { galv: 'air', pBlue: 'cooling', pGreen: 'cooling', copper: 'water' }, bins = {}, reg = { runs: [], boxes: [], rods: [], sleeves: [], lights: [] }; let mat = null;
  const put = (m, ...gs) => { for (let g of gs) { g = plain(g); if (mat) g.applyMatrix4(mat); (bins[(sys || AUTO[m] || '') + '|' + m] ||= []).push(g); } };
  const T = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return g.translate(x, y, z); };
  const K = { reg, put,
    // Everything drawn inside belongs to one building system, so it can be shown on its own
    use: s => { sys = s || ''; }, as(s, f) { const was = sys; sys = s; const r = f(); sys = was; return r; }, wrap: (s, f) => (...a) => K.as(s, () => f(...a)),
    box: (m, w, h, d, x, y, z, rx, ry, rz) => put(m, T(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz)),
    rbox: (m, w, h, d, r, x, y, z, rx, ry, rz, seg = 2) => put(m, T(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), x, y, z, rx, ry, rz)),
    // axis: 'x', 'y' or 'z'
    cyl: (m, r, h, x, y, z, axis = 'y', n = 16, r2 = r) => put(m, T(new THREE.CylinderGeometry(r2, r, h, n), x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0)),
    ring: (m, R, r, x, y, z, axis = 'z', n = 20) => put(m, T(new THREE.TorusGeometry(R, r, 6, n), x, y, z, axis === 'y' ? Math.PI / 2 : 0, axis === 'x' ? Math.PI / 2 : 0)),
    ball: (m, r, x, y, z, sx = 1, sy = 1, sz = 1, n = 18) => put(m, new THREE.SphereGeometry(r, n, n >> 1).scale(sx, sy, sz).translate(x, y, z)),
    lathe: (m, pts, x, y, z, sx = 1, sz = 1, n = 28, ry = 0) => put(m, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n).scale(sx, 1, sz).rotateY(ry).translate(x, y, z)),
    label: (t, w, h, x, y, z, ry = 0) => { const i = LABELS.indexOf(t), n = LABELS.length, g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let j = 0; j < 4; j++) u.setY(j, 1 - (i + 1 - u.getY(j)) / n); put('label', T(g, x, y, z, 0, ry)); },
    at(x, y, z, ry, f) { const was = mat; mat = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); if (was) mat.premultiply(was); const r = f(); mat = was; return r; },
    // As at(), but also pitched to follow a slope
    tilt(x, y, z, ry, rx, f) { const was = mat; mat = new THREE.Matrix4().makeRotationY(ry).multiply(new THREE.Matrix4().makeRotationX(rx)).setPosition(x, y, z); f(); mat = was; },
    world: (x, y, z) => { const p = V(x, y, z); if (mat) p.applyMatrix4(mat); return [p.x, p.y, p.z]; },
    // Register a unit by its local extents; also keeps people from walking through it
    unit(name, w, h, d, y0 = 0, block = true) {
      const b = new THREE.Box3(V(-w / 2, y0, -d / 2), V(w / 2, y0 + h, d / 2)); if (mat) b.applyMatrix4(mat); reg.boxes.push({ name, min: b.min.toArray(), max: b.max.toArray() });
      if (block) { const a = b.max.x - b.min.x, c = b.max.z - b.min.z, r = Math.min(a, c) / 2, n = Math.max(1, Math.ceil(Math.max(a, c) / r / 1.1)), lv = mat ? mat.elements[13] : 0; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5, x = a > c ? b.min.x + r + (a - 2 * r) * t : (b.min.x + b.max.x) / 2, z = a > c ? (b.min.z + b.max.z) / 2 : b.min.z + r + (c - 2 * r) * t; solids.push([x, z, r + .26, lv]); } }
    },
    sweep(m, pts, R, prof, round, back) {
      const P = pts.map(p => V(...p)), path = [];
      P.forEach((b, i) => {
        if (!i || i === P.length - 1) { const d = (i ? b.clone().sub(P[i - 1]) : P[1].clone().sub(b)).normalize(); path.push([b, d]); return; }
        const u = P[i - 1].clone().sub(b), v = P[i + 1].clone().sub(b), rr = Math.min(R, u.length() * .49, v.length() * .49); u.normalize(); v.normalize(); if (u.dot(v) < -.999) return;
        for (let k = 0; k <= 6; k++) { const t = k / 6, a = b.clone().addScaledVector(u, rr * (1 - t) ** 2).addScaledVector(v, rr * t * t); if (Math.abs(u.dot(v)) < .01) { const q = t * Math.PI / 2; path.push([b.clone().addScaledVector(u, rr * (1 - Math.sin(q))).addScaledVector(v, rr * (1 - Math.cos(q))), v.clone().multiplyScalar(Math.sin(q)).addScaledVector(u, -Math.cos(q)).normalize()]); } else path.push([a, v.clone().multiplyScalar(t).addScaledVector(u, t - 1).normalize()]); }
      });
      const q = new Quads(); let up = Math.abs(path[0][1].y) > .9 ? V(1, 0, 0) : V(0, 1, 0), last = path[0][1], run = 0, prev = null; const n = prof.length;
      path.forEach(([p, d], i) => {
        up.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(last, d)); last = d; const side = d.clone().cross(up).normalize(), pt = ([a, b]) => p.clone().addScaledVector(side, a).addScaledVector(up, b).toArray(), nm = ([a, b]) => side.clone().multiplyScalar(a).addScaledVector(up, b).normalize().toArray(), ring = prof.map(pt), nn = prof.map(nm);
        if (prev) { const L = run + p.distanceTo(prev.p); let w = 0; for (let j = 0; j < n; j++) { const e = (j + 1) % n, len = Math.hypot(prof[e][0] - prof[j][0], prof[e][1] - prof[j][1]), mid = nm([(prof[j][0] + prof[e][0]) / 2, (prof[j][1] + prof[e][1]) / 2]); q.quad(prev.ring[j], prev.ring[e], ring[e], ring[j], mid, [[run, w], [run, w + len], [L, w + len], [L, w]], round ? [prev.nn[j], prev.nn[e], nn[e], nn[j]] : null); w += len; } run = L; }
        if (!i || i === path.length - 1) { const h = d.clone().multiplyScalar(i ? 1 : -1).toArray(); for (let j = 1; j < n - 1; j += 2) { const c = [ring[0], ring[j], ring[j + 1], ring[(j + 2) % n]]; q.quad(...c, h, c.map(v => [v[0] + v[1], v[2]])); } }
        prev = { p, ring, nn };
      });
      // Lengths run along the path in u. The offset in v marks a run, and its direction, for the flow animation
      const g = q.geo(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) + (back ? 128 : 64)); put(m, g);
    },
    rod(x, z, y0, y1, r = .008, own) { K.cyl('steelIn', r, y1 - y0, x, (y0 + y1) / 2, z, 'y', 6); K.box('steelIn', .09, .012, .09, x, y1 - .006, z); reg.rods.push({ x, z, y0, y1, own }); },
    tube: (m, pts, r, R = r * 1.6, n = 14, back) => K.sweep(m, pts, R, Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.28318) * r, Math.sin(i / n * 6.28318) * r]), true, back),
    rect: (m, pts, w, h, R, back) => K.sweep(m, pts, R, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], false, back),
  };
  const isUp = (a, b) => Math.abs(b[1] - a[1]) > .01, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // Hangers cannot be fixed where a wall stands on the line
  const inWall = (x, y, z) => [...WALLS, ...SPLAY].some(q => { if (q.y0 > y || q.y1 < y) return false; const wx = q.b[0] - q.a[0], wz = q.b[1] - q.a[1], W = Math.hypot(wx, wz), u = ((x - q.a[0]) * wx + (z - q.a[1]) * wz) / W; return u > -.1 && u < W + .1 && Math.abs((x - q.a[0]) * wz - (z - q.a[1]) * wx) / W < q.t / 2 + .06; });
  // A framed, sealed opening wherever a run passes through a wall
  function sleeves(name, pts, w, h) {
    pts.slice(1).forEach((b, i) => {
      const a = pts[i]; if (isUp(a, b)) return; const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz);
      for (const q of [...WALLS, ...SPLAY]) {
        if (q.y0 > a[1] || q.y1 < a[1]) continue; const wx = q.b[0] - q.a[0], wz = q.b[1] - q.a[1], W = Math.hypot(wx, wz), det = dx * wz - dz * wx; if (Math.abs(det) < 1e-6) continue;
        const t = ((q.a[0] - a[0]) * wz - (q.a[1] - a[2]) * wx) / det, u = ((q.a[0] - a[0]) * dz - (q.a[1] - a[2]) * dx) / det, m = (q.t / 2 + .03) / L; if (t < -m || t > 1 + m || u < 0 || u > 1) continue;
        const x = a[0] + dx * t, z = a[2] + dz * t, ry = Math.atan2(-wz, wx), sk = Math.abs((dx * wx + dz * wz) / L / W), ww = w / Math.sqrt(1 - sk * sk) + q.t * sk / Math.sqrt(1 - sk * sk);
        K.box('steelIn', ww + .2, h + .2, q.t + .03, x, a[1], z, 0, ry); K.box('rubber', ww + .09, h + .09, q.t + .05, x, a[1], z, 0, ry); reg.sleeves.push({ name, x, y: a[1], z, w: ww + .2, h: h + .2, t: q.t, ux: wx / W, uz: wz / W, wall: q, along: u * W });
      }
    });
  }
  // Rectangular duct with flanged joints and trapeze hangers. top: height of the structure above, or a function of x, z
  K.duct = (name, pts, w, h, { top = soffit, step = 2.4, m = 'galv', skip } = {}) => {
    K.rect(m, pts, w, h, Math.max(w, h) * .75, /return/.test(name)); reg.runs.push({ name, pts, w, h }); sleeves(name, pts, w, h);
    pts.slice(1).forEach((b, i) => {
      const a = pts[i], L = len(a, b), R = Math.max(w, h) * .75, s0 = i ? R : .05, s1 = L - (i < pts.length - 2 ? R : .05), n = Math.max(1, Math.round((s1 - s0) / 1.25)), alongX = Math.abs(b[0] - a[0]) > .01, up = isUp(a, b);
      for (let j = 0; j <= n; j++) { const p = mix(a, b, (s0 + (s1 - s0) * j / n) / L); if (up) K.box('steelIn', (pts[i + 1][0] !== (pts[i + 2] || pts[i - 1] || b)[0] ? h : w) + .07, .035, (pts[i + 1][0] !== (pts[i + 2] || pts[i - 1] || b)[0] ? w : h) + .07, ...p); else K.box('steelIn', alongX ? .035 : w + .07, h + .07, alongX ? w + .07 : .035, ...p); }
      if (up) return; const c = Math.max(1, Math.round((s1 - s0) / step)); for (let j = 0; j < c; j++) { const p = mix(a, b, (s0 + (s1 - s0) * (j + .5) / c) / L), e = w / 2 + .07, y = p[1] - h / 2 - .045; if (skip && skip(p) || [-e, e].some(s => inWall(p[0] + (alongX ? 0 : s), p[1], p[2] + (alongX ? s : 0)))) continue; K.box('steelIn', alongX ? .045 : e * 2 + .1, .045, alongX ? e * 2 + .1 : .045, p[0], y, p[2]); for (const s of [-e, e]) { const x = p[0] + (alongX ? 0 : s), z = p[2] + (alongX ? s : 0); K.rod(x, z, y - .06, typeof top === 'function' ? top(x, z) : top, .007, name); } }
    });
  };
  // Round pipe with flanges and clevis hangers
  K.pipe = (name, pts, r, m, { top = soffit, step = 2.6, hang = true, flange = 3, label, skip } = {}) => {
    K.tube(m, pts, r, r * 1.6, r < .05 ? 10 : 14, /return|suction/.test(name)); reg.runs.push({ name, pts, r }); sleeves(name, pts, r * 2, r * 2);
    pts.slice(1).forEach((b, i) => {
      const a = pts[i], L = len(a, b), ax = ['x', 'y', 'z'][[0, 1, 2].findIndex(k => Math.abs(b[k] - a[k]) > .01)], up = ax === 'y';
      if (flange && L > 1) for (let d = Math.min(.45, L / 2); d < L - .3; d += flange) K.cyl('steelIn', r * 1.28, .05, ...mix(a, b, d / L), ax, 16);
      if (up || !hang) return; const c = Math.max(1, Math.round(L / step)); if (L < .9) return; for (let j = 0; j < c; j++) { const p = mix(a, b, (j + .5) / c); if (skip && skip(p) || inWall(...p)) continue; K.cyl('steelIn', r + .012, .04, ...p, ax, 14); K.rod(p[0], p[2], p[1] + r, typeof top === 'function' ? top(p[0], p[2]) : top, .007, name); }
      if (label && L > 3) for (const e of [1, -1]) { { const back = /return|suction/.test(name) || /RETURN/.test(label), d = Math.sign(ax === 'z' ? b[2] - a[2] : b[0] - a[0]) * (back ? -1 : 1), q = mix(a, b, .5 + (.7 / c) * .5 + .52 / L), g = new THREE.CylinderGeometry(.002, r * .8, r * 2, 3).scale(1, 1, .05); if (ax === 'z') put('white', T(g.rotateX(d * Math.PI / 2).rotateZ(Math.PI / 2), q[0] + e * (r + .004), q[1], q[2])); else if (ax === 'x') put('white', T(g.rotateZ(-d * Math.PI / 2), q[0], q[1], q[2] + e * (r + .004))); } const p = mix(a, b, .5 + (.7 / c) * .5); ax === 'z' ? K.label(label, .7, .09, p[0] + e * (r + .006), p[1], p[2], e * Math.PI / 2) : K.label(label, .7, .09, p[0], p[1], p[2] + e * (r + .006), e > 0 ? 0 : Math.PI); }
    });
  };
  { const d = K.duct, p = K.pipe; K.duct = (...a) => K.as('air', () => d(...a)); K.pipe = (n, pts, r, m, o = {}) => K.as(o.sys || (/fire/i.test(n) ? 'fire' : /hot|heater/i.test(n) ? 'hot' : m === 'copper' ? 'water' : m === 'galv' ? 'air' : 'cooling'), () => p(n, pts, r, m, o)); }
  // An opening through a floor slab
  K.floorHole = (x, y, z, r, t = .5) => { K.cyl('steelIn', r + .06, .03, x, y + .012, z, 'y', 20); K.cyl('rubber', r + .035, .04, x, y + .014, z, 'y', 20); reg.sleeves.push({ name: 'floor', x, y: y - t / 2, z, w: r * 2 + .3, h: t + .3, t: r * 2 + .3, ux: 1, uz: 0 }); };
  // Handwheel valve on a pipe, stem pointing along dir (+1 or -1) of the free axis
  K.valve = (x, y, z, r, axis, stem = 'x', dir = 1) => {
    const L = r * 2.6; K.cyl('valve', r * 1.12, L, x, y, z, axis, 16); for (const e of [-1, 1]) { const o = { x: 0, y: 0, z: 0 }; o[axis] = e * L / 2; K.cyl('steelIn', r * 1.5, .03, x + o.x, y + o.y, z + o.z, axis, 18); }
    const o = { x: 0, y: 0, z: 0 }; o[stem] = dir; const s = r + .13; K.cyl('valve', r * .5, .1, x + o.x * (r + .03), y + o.y * (r + .03), z + o.z * (r + .03), stem, 12); K.cyl('steelIn', .012, .18, x + o.x * s, y + o.y * s, z + o.z * s, stem, 8); const h = r + .2; K.ring('red', r * 1.05 + .02, .011, x + o.x * h, y + o.y * h, z + o.z * h, stem, 18); for (const q of [0, 1]) { const w = { x: .014, y: .014, z: .014 }, f = ['x', 'y', 'z'].filter(v => v !== stem)[q]; w[f] = r * 2.1 + .04; K.box('red', w.x, w.y, w.z, x + o.x * h, y + o.y * h, z + o.z * h); }
  };
  K.gauge = (x, y, z, ry = 0) => K.at(x, y, z, ry, () => { K.cyl('steelIn', .008, .12, 0, -.1, -.02, 'y', 6); K.cyl('steelIn', .058, .035, 0, 0, 0, 'z', 18); K.cyl('white', .05, .005, 0, 0, .019, 'z', 18); K.box('rubber', .004, .038, .003, .008, .012, .023, 0, 0, -.5); });
  // Linear fitting: painted body, frosted lens, end caps, and rods or a plate to the ceiling
  K.batten = (x, y, z, axis, L, top) => {
    const X = axis === 'x', b = (m, w, h, l, dy) => K.box(m, X ? l : w, h, X ? w : l, x, y + dy, z); b('white', .1, .055, L, 0); b('glowIn', .075, .022, L - .06, -.036); b('steelIn', .11, .075, .02, -.008);
    for (const e of [-L / 2, L / 2]) K.box('steelIn', X ? .015 : .108, .085, X ? .108 : .015, x + (X ? e : 0), y - .01, z + (X ? 0 : e)); reg.lights.push([x, y, z]);
    if (top - y < .06) return; for (const e of [-L * .36, L * .36]) K.rod(x + (X ? e : 0), z + (X ? 0 : e), y + .027, top, .005, 'light'); K.cyl('steelIn', .009, top - y - .02, x, (top + y) / 2, z, 'y', 6); K.box('white', .1, .05, .1, x, top - .025, z);
  };
  K.batten = K.wrap('light', K.batten);
  K.head = (x, y, z) => K.as('fire', () => { K.cyl('red', .014, .1, x, y + .05, z, 'y', 8); K.cyl('steelIn', .03, .006, x, y - .035, z, 'y', 12); K.cyl('steelIn', .008, .045, x, y - .012, z, 'y', 6); });
  K.flush = id => { for (const k in bins) { const [s, m] = k.split('|'), mesh = add(id, merge(bins[k]), M[m], { shadow: false }); mesh.userData.svc = true; mesh.userData.sys = s; delete bins[k]; } };
  return K;
}
