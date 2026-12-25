// Small geometry kit. Units are metres, y is up, angles are measured from +x towards +z.
import * as THREE from 'three';

export const D = Math.PI / 180;
export const val = (v, t) => (typeof v === 'function' ? v(t) : v);

// Collects quads into one closed, non-indexed mesh. Winding is fixed from a normal hint.
export class Quads {
  constructor() { this.p = []; this.n = []; this.u = []; }
  quad(a, b, c, d, hint, uv, normals) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let g = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const flip = g[0] * hint[0] + g[1] * hint[1] + g[2] * hint[2] < 0;
    const l0 = Math.hypot(...g); if (l0 < 1e-7 && !normals) return this; const l = l0 || 1;
    g = g.map(v => (flip ? -v : v) / l);
    const P = [a, b, c, d], N = normals || [g, g, g, g];
    for (const i of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) {
      this.p.push(...P[i]); this.n.push(...N[i]); this.u.push(...uv[i]);
    }
    return this;
  }
  // Curved block: radii and heights may each be a function of t (0..1) along the sweep.
  sector({ r0 = 0, r1, a0 = 0, a1 = 360, y0, y1, n, cx = 0, cz = 0, ends = true }) {
    n = n || Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3));
    const full = Math.abs(a1 - a0) >= 359.99;
    const at = (r, y, a) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    for (let i = 0; i < n; i++) {
      const t = i / n, s = (i + 1) / n, a = (a0 + (a1 - a0) * t) * D, b = (a0 + (a1 - a0) * s) * D;
      const ri = val(r0, t), Ri = val(r1, t), rj = val(r0, s), Rj = val(r1, s);
      const li = val(y0, t), hi = val(y1, t), lj = val(y0, s), hj = val(y1, s);
      const xz = v => [v[0], v[2]];
      let A = at(ri, hi, a), B = at(Ri, hi, a), C = at(Rj, hj, b), E = at(rj, hj, b);
      this.quad(A, B, C, E, [0, 1, 0], [A, B, C, E].map(xz));
      A = at(ri, li, a); B = at(Ri, li, a); C = at(Rj, lj, b); E = at(rj, lj, b);
      this.quad(A, B, C, E, [0, -1, 0], [A, B, C, E].map(xz));
      const na = [Math.cos(a), 0, Math.sin(a)], nb = [Math.cos(b), 0, Math.sin(b)], neg = v => v.map(k => -k);
      this.quad(at(Ri, li, a), at(Rj, lj, b), at(Rj, hj, b), at(Ri, hi, a), na, [[a * Ri, li], [b * Rj, lj], [b * Rj, hj], [a * Ri, hi]], [na, nb, nb, na]);
      if (ri > 0.001) this.quad(at(ri, li, a), at(rj, lj, b), at(rj, hj, b), at(ri, hi, a), neg(na), [[a * ri, li], [b * rj, lj], [b * rj, hj], [a * ri, hi]], [neg(na), neg(nb), neg(nb), neg(na)]);
      if (!full && ends) for (const [on, th, r, R, l, h, sg] of [[i === 0, a, ri, Ri, li, hi, -1], [i === n - 1, b, rj, Rj, lj, hj, 1]]) if (on) {
        const k = sg * Math.sign(a1 - a0);
        this.quad(at(r, l, th), at(R, l, th), at(R, h, th), at(r, h, th), [-Math.sin(th) * k, 0, Math.cos(th) * k], [[r, l], [R, l], [R, h], [r, h]]);
      }
    }
    return this;
  }
  // Vertical prism over a plan polygon [[x,z],...], optional holes.
  prism(poly, y0, y1, holes = []) {
    const all = [poly, ...holes], flat = all.flat();
    const v2 = a => a.map(p => new THREE.Vector2(p[0], p[1]));
    let ring = v2(poly); if (THREE.ShapeUtils.isClockWise(ring)) { poly = [...poly].reverse(); ring = v2(poly); }
    const hs = holes.map(h => (THREE.ShapeUtils.isClockWise(v2(h)) ? h : [...h].reverse()));
    const pts = [poly, ...hs].flat();
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(ring, hs.map(v2))) for (const [y, s] of [[y1, 1], [y0, -1]]) {
      const P = [pts[i], pts[j], pts[k]].map(q => [q[0], y, q[1]]);
      const cr = (P[1][2] - P[0][2]) * (P[2][0] - P[0][0]) - (P[1][0] - P[0][0]) * (P[2][2] - P[0][2]);
      for (const m of cr * s > 0 ? [0, 1, 2] : [0, 2, 1]) { this.p.push(...P[m]); this.n.push(0, s, 0); this.u.push(P[m][0], P[m][2]); }
    }
    for (const r of [poly, ...hs]) for (let i = 0, L = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [dz, 0, -dx], [[L, y0], [L + len, y0], [L + len, y1], [L, y1]]);
      L += len;
    }
    return this;
  }
  box(w, h, d, x, y, z, ry = 0) {
    const c = Math.cos(ry), s = Math.sin(ry);
    return this.prism([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]), y, y + h);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    return g;
  }
}
export const arc = (r, a0, a1, n, cx = 0, cz = 0) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * D; return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
});
export const circle = (r, n = 96, cx = 0, cz = 0) => arc(r, 0, 360, n, cx, cz).slice(0, -1);

export function merge(list) {
  const out = new THREE.BufferGeometry();
  list = list.map(g => (g.index ? g.toNonIndexed() : g));
  for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const a = new Float32Array(list.reduce((n, g) => n + g.attributes[k].array.length, 0));
    let o = 0; for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new THREE.BufferAttribute(a, s));
  }
  return out;
}
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
