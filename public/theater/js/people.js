// People: Microsoft Rocketbox avatars and motion capture (MIT licence, see people/LICENSE-Microsoft-Rocketbox.md).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { step, STAIR_PATH } from './walk.js';
import { ROLES } from './roles.js';
import { LOW, STAGE, PLANT, CAT } from './layout.js';
import { D, rng } from './geometry.js';
import { height } from './landscape.js';

export const CAST = [['male_adult_08', 'm'], ['female_adult_14', 'f'], ['business_female_01', 'f'], ['business_male_02', 'm'], ['female_adult_05', 'f'], ['female_adult_15', 'f'], ['male_adult_02', 'm'], ['male_adult_12', 'm'], ['male_adult_14', 'm']];
const BASE = new URL('../people/', import.meta.url).href;
const PACE = { m: { walk: 1.402, run: 3.074 }, f: { walk: 1.295, run: 3.157 } };      // metres per second in the source clips
const CLIP = { idle: 'idle_breathe_01', stand: 'idle_neutral_01', walk: 'walk_neutral', run: 'run_neutral', talk: 'gestic_talk_neutral_01', chat: 'gestic_talk_relaxed_01', listen: 'gestic_listen_neutral_01', phone: 'cell_phone_textmessage', present: 'gestic_presentation_left_01', sit: 'sit_chair_idle_neutral_01', sit2: 'sit_chair_idle_relaxed_01' };
export const face = (dx, dz) => Math.atan2(dx, dz);
const spin = (a, b, k) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; };

export async function loadPeople(roomEnv, seats, benches, progress) {
  const gl = new GLTFLoader(), tl = new THREE.TextureLoader(), has = new Set(['male_adult_12', 'male_adult_14']); let done = 0; const tickLoad = x => { progress(++done / (CAST.length + 2)); return x; };
  const tex = (n, srgb) => new Promise(r => tl.load(BASE + n + '.webp', t => { t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; r(t); }, undefined, () => r(null)));
  const [cm, cf, ...models] = await Promise.all([gl.loadAsync(BASE + 'clips-m.glb').then(tickLoad), gl.loadAsync(BASE + 'clips-f.glb').then(tickLoad), ...CAST.map(async ([n]) => {
    const [g, body, bodyN, head, headN, hair] = await Promise.all([gl.loadAsync(`${BASE}${n}.glb`), tex(n + '-body', 1), tex(n + '-body-n'), tex(n + '-head', 1), tex(n + '-head-n'), has.has(n) ? null : tex(n + '-opacity', 1)]);
    const mk = env => { const o = env ? { envMap: roomEnv, envMapIntensity: .95 } : {}; return { body: new THREE.MeshStandardMaterial({ map: body, normalMap: bodyN, roughness: .82, ...o }), head: new THREE.MeshPhysicalMaterial({ map: head, normalMap: headN, roughness: .62, specularIntensity: .45, ...o }), opacity: new THREE.MeshPhysicalMaterial({ map: hair, alphaTest: .4, side: THREE.DoubleSide, roughness: 1, specularIntensity: 0, ...o }) }; };
    return tickLoad({ scene: g.scene, out: mk(false), in: mk(true) });
  })]);
  for (const c of [cm, cf]) for (const a of c.animations) a.tracks = a.tracks.filter(t => !t.name.startsWith('MotionExtraction')); const clips = { m: {}, f: {} }; for (const [g, src] of [['m', cm], ['f', cf]]) for (const k in CLIP) clips[g][k] = src.animations.find(a => a.name === CLIP[k]);
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

  class Person {
    constructor(cast) {
      this.g = CAST[cast][1]; this.model = models[cast]; this.obj = new THREE.Group(); this.body = clone(this.model.scene); this.body.scale.setScalar(.01); this.meshes = []; this.body.traverse(m => { if (m.isMesh) { m.userData.kind = m.material.name === 'body' && this.meshes.some(q => q.userData.kind === 'body') ? 'opacity' : m.material.name; this.meshes.push(m); m.frustumCulled = false; m.raycast = () => {}; } });
      this.shadow = new THREE.Mesh(blobGeo, blobMat); this.shadow.position.y = .02; this.shadow.scale.set(.85, 1, .85); this.shadow.renderOrder = 2; this.shadow.raycast = () => {}; this.obj.add(this.body, this.shadow);
      this.mixer = new THREE.AnimationMixer(this.body); this.acts = {}; this.zone(true); this.t = 0;
    }
    zone(inside) { if (this.inside === inside) return; this.inside = inside; const m = this.model[inside ? 'in' : 'out']; this.meshes.forEach(q => { q.material = m[q.userData.kind]; }); }
    play(n, fade = .28, speed = 1) { const a = this.acts[n] ||= this.mixer.clipAction(clips[this.g][n]); a.timeScale = speed; if (this.now === n) return; const old = this.acts[this.now]; a.reset().setEffectiveWeight(1).fadeIn(this.now ? fade : 0).play(); old && old.fadeOut(fade); this.now = n; }
    pace(n) { return PACE[this.g][n]; }
    cast(on) { if (this.casting !== on) { this.casting = on; this.meshes.forEach(m => { m.castShadow = on; }); } }
    put(x, y, z, ry) { this.obj.position.set(x, y, z); this.obj.rotation.y = ry; return this; }
  }

  // The crowd
  const crowd = [], root = new THREE.Group(), r = rng(9);
  const add = (cast, o) => { const p = Object.assign(new Person(cast), o); p.obj.name = 'visitor'; crowd.push(p); root.add(p.obj); return p; };
  const stand = (cast, x, z, y, tx, tz, clip, zone, role) => { const p = add(cast, { zone_: zone, role: ROLES[role], home: face(tx - x, tz - z), clip }); p.put(x, y, z, p.home); p.play(clip); p.mixer.setTime(r() * 8); };
  // Everyone who works here has a role (roles.js): what they do, and what they explain when you walk up
  stand(3, -5, -3.2, 0, -4, -2.4, 'talk', 'up', 'structure'); stand(4, -3.9, -2.3, 0, -5, -3.2, 'listen', 'up', 'architect'); stand(7, 11.8, -3, 0, 18, -4, 'phone', 'up', 'phone'); stand(8, -8.6, 13.4, 0, -10.5, 12.2, 'stand', 'up', 'lift'); stand(2, 0, -11.4, 0, 0, -6, 'stand', 'up', 'reception');
  stand(7, 3.4, 18, 0, 0, 14, 'stand', 'up', 'security'); stand(6, 14.6, 30.4, height(14.6, 30.4), 10, 34, 'stand', 'up', 'steward');
  stand(5, 3.4, -6.4, LOW, 4.8, -5.6, 'chat', 'down', 'guide'); stand(6, 4.9, -5.5, LOW, 3.6, -6, 'listen', 'down', 'rest'); stand(4, -4.4, -28.6, LOW, 0, -24, 'stand', 'down', 'usher'); stand(7, -5.4, -21, LOW, 0, -18, 'phone', 'down', 'meet');
  stand(2, 1.6, 13.9, LOW, 2, 15.6, 'stand', 'demo', 'product'); stand(8, -2.8, 14.6, LOW, -4, 15, 'talk', 'demo', 'twin'); stand(4, 0, 17, LOW, 0, 15, 'talk', 'demo', 'furniture');
  stand(8, 22.2, -11.6, LOW, 21, -8, 'stand', 'corr', 'fire'); stand(5, 22.2, 4.6, LOW, 21, 8, 'stand', 'corr', 'aid'); stand(1, -22.2, -9.4, LOW, -21, -12, 'stand', 'corr', 'cleaner'); stand(6, 18.4, -56.3, LOW, 17.7, -58, 'stand', 'corr', 'it');
  stand(3, 14.6, 25.8, LOW, 12.7, 23, 'present', 'rooms', 'bim'); stand(6, 6, -76.2, STAGE, 2, -80, 'talk', 'back', 'manager'); stand(1, 4.6, -77.2, STAGE, 6, -76, 'listen', 'back', 'next'); stand(8, 3, -100, STAGE, 6.5, -104, 'stand', 'back', 'dock');
  stand(7, 18.2, -53.4, PLANT, 21.6, -51.5, 'stand', 'plant', 'plant'); stand(3, 7.4, -95.4, PLANT, 7.4, -92, 'stand', 'plant', 'power');
  add(3, { zone_: 'hall', clip: 'present', role: ROLES.speaker, quiet: true, home: 0 }).put(1.6, STAGE, -65.2, 0).play('present');
  const sit = (cast, s, zone, role) => { const p = add(cast, { zone_: zone, seat: s, role: ROLES[role] }); p.put(s.x, s.y, s.z, s.ry); p.play(r() < .5 ? 'sit' : 'sit2', 0, .85 + r() * .3); p.mixer.setTime(r() * 8); s.taken = p; };
  const pool = seats.filter(s => s.row > 1 && s.row < 18 && Math.abs(s.x) < 13); for (let i = 0; i < 38; i++) { const s = pool[r() * pool.length | 0]; if (s.taken || seats.some(q => q.taken && Math.hypot(q.x - s.x, q.z - s.z) < .5)) continue; sit(1 + (r() * 8 | 0), s, 'hall'); }
  const at = (x, z, y = LOW) => benches.filter(b => !b.taken && Math.abs(b.y - y) < .3).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
  [[5, 10.6, 3, 'down', LOW, 'rest'], [6, 9.9, 5, 'down'], [8, -10.4, 4, 'down', LOW, 'rest'], [1, 11.7, 22, 'rooms', LOW, 'architect2'], [5, 13.7, 22.4, 'rooms', LOW, 'mep'], [7, 11.7, 23.3, 'rooms'], [2, 13.7, 21, 'rooms'], [6, 13, -34.5, 'hall', LOW, 'control'], [4, -13, -34.5, 'hall', LOW, 'lights'], [2, 6.6, 13.4, 'demo'], [7, -6.2, 14.2, 'demo'], [5, 9.4, -.7, 'down'], [6, -3.4, 21, 'up2', CAT, 'dev']].forEach(([c, x, z, zone, y, role]) => sit(c, at(x, z, y), zone, role));
  const walkers = (cast, pts, loop, zone, offs, role) => { const c = new THREE.CatmullRomCurve3(pts.map(([x, z, y]) => new THREE.Vector3(x, y === null ? height(x, z) : y, z)), loop, 'centripetal'); c.arcLengthDivisions = 400; const L = c.getLength(); offs.forEach((o, i) => { const p = add(cast[i], { zone_: zone, curve: c, L, s: o * L, dir: i % 2 && !loop ? -1 : 1, loop, role: ROLES[role] }); p.play('walk'); }); };
  walkers([6, 5], [[9.5, 3], [7, -8], [-4, -9], [-11, -4], [-11, 3.2], [-4, 7.5], [4, 7.6]].map(p => [...p, 0]), true, 'up', [.1, .58], 'walker');
  walkers([1, 3], [[12, 50, null], [6.5, 37, null], [4, 27, 0], [3, 21.5, 0], [2.9, 18, 0], [4.6, 13.2, 0], [7, 8, 0]], false, 'up', [.25, .8], 'hill');
  walkers([7, 4], [[-6, 16, 0], [-9.4, 16.4, 0], ...STAIR_PATH.map(([x, z, y]) => [-x, z, y]), [-10.6, -14.6, LOW], [-7, -13, LOW]], false, 'stairs', [.2, .7], 'stairs');
  walkers([1], [[2.4, -10, LOW], [2.4, -30, LOW], [2.2, -34, LOW]], false, 'down', [.3], 'late');
  const p3 = new THREE.Vector3();
  function update(dt, eye, show, me, dynShadow) {
    for (const p of crowd) {
      const z = p.zone_, d = p.obj.position.distanceTo(eye); p.obj.visible = !!show(z, p); if (!p.obj.visible) continue;
      p.zone(p.obj.position.y < -1.2); p.cast(dynShadow && p.obj.position.y > -3);
      if (p.curve) {
        const u = p.s / p.L; p.curve.getPointAt(Math.min(.9999, Math.max(0, u)), p3); const near = me && me.distanceTo(p3) < 1.15; if (near !== !!p.wait) { p.wait = near; p.play(near ? 'idle' : 'walk', .3); }
        if (!near) { p.s += dt * p.pace('walk') * p.dir; if (p.loop) p.s = (p.s + p.L) % p.L; else if (p.s > p.L || p.s < 0) { p.dir *= -1; p.s = Math.min(p.L, Math.max(0, p.s)); } }
        const t = p.curve.getTangentAt(Math.min(.9999, Math.max(0, u))); const want = near ? face(me.x - p3.x, me.z - p3.z) : face(t.x * p.dir, t.z * p.dir), hv = Math.hypot(t.x, t.z) || 1; const side = p.loop ? 0 : -.42 * p.dir; let y = p3.y; const f = step(p3.x, p3.z, p3.y, null); if (f !== null) y = f;
        p.y = p.y === undefined ? y : p.y + (y - p.y) * Math.min(1, dt * 10); p.obj.position.set(p3.x + t.z / hv * side, p.y, p3.z - t.x / hv * side); p.obj.rotation.y = spin(p.obj.rotation.y, want, Math.min(1, dt * 6));
      } else if (p.home !== undefined && p.seat === undefined) { const talk = p.greet > 0; p.greet = (p.greet || 0) - dt; const want = talk && me ? face(me.x - p.obj.position.x, me.z - p.obj.position.z) : p.home; p.obj.rotation.y = spin(p.obj.rotation.y, want, Math.min(1, dt * 5)); if (talk) p.play('chat'); else p.play(p.clip); }
      p.t += dt; const every = d < 14 ? 0 : d < 40 ? .05 : .15; if (p.t >= every) { p.mixer.update(p.t); p.t = 0; }
    }
  }
  return { Person, crowd, root, update, count: crowd.length };
}
