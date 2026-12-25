import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { zones, wire, dimmable, fade, floorAt, zoneAt, zoneOf } from './zones.js';
import { SYSTEMS } from './systems.js';
import { CARDS } from './boards.js';
import { makeSound } from './sound.js';
import { LOW, PLANT } from './layout.js';
import { makeMaterials, uCut, uFlow, flowing, xray } from './materials.js';
import { makeSky, makeTerrain, makeTrees, makeGrass, makeRing, makeEarth, inSoil, height, SKIES } from './landscape.js';
import { makeBuilding } from './building.js';
import { PARTS } from './parts.js';
import { outdoors } from './ramp.js';
import { STOPS, state as W } from './walk.js';
import { loadPeople } from './people.js';
import { makeGame } from './game.js';
import { TALK, makeTalk } from './talk.js';
import { LEVELS, UNITS, VIEW, CLOSE, SVIEW, plan, section, levelOf, levelAt } from './plan.js';

const $ = id => document.getElementById(id), tick = () => new Promise(r => setTimeout(r, 16));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
const HINT = $('hintText').textContent, V = (...a) => new THREE.Vector3(...a);
const say = (t, p) => { $('loadText').textContent = t; $('loadBar').style.width = p + '%'; return tick(); };

async function start() {
  await say('Setting up the renderer', 10);
  const cv = $('view'), renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, 1, 3200);

  await say('Mixing stone, oak, glass and carbon fibre', 25);
  const M = makeMaterials(); dimmable(M.glowIn);
  await say('Raising the pavilion', 45);
  const B = makeBuilding(M); scene.add(B.root); UNITS.push(...B.live.reg.boxes); wire(B.root, M.glowIn); for (const l of B.live.lamps) l.zone = zoneAt(l.x, l.z, floorAt(l.x, l.y, l.z));
  await say('Growing the landscape', 70);
  const sky = makeSky(), terrain = makeTerrain(), trees = makeTrees(M), grass = makeGrass(), ring = makeRing(M), earth = makeEarth(), land = new THREE.Group();
  land.add(terrain, trees, grass, ring); scene.add(sky, land, earth);

  // Screen content: the opening slide credits the author, then facts. Changes by itself, or from the lectern
  const slideCv = document.createElement('canvas'); slideCv.width = 1216; slideCv.height = 576; const slideTex = new THREE.CanvasTexture(slideCv); slideTex.colorSpace = THREE.SRGBColorSpace; slideTex.anisotropy = 4; M.screen.map = slideTex; let slide = -1;
  const SLIDES = TALK;
  const COLORS = [['#0b1c33', '#14505a', '#3f8f86'], ['#10213f', '#23507a', '#9cc7d8'], ['#2a1f3d', '#7a4a63', '#f0b277'], ['#0c2a2a', '#0f6b5a', '#d8c79a']];
  const photo = new Image(); photo.onload = () => { if (!slide) drawSlide(); }; photo.src = 'img/creator.webp';
  function drawSlide() {
    const g = slideCv.getContext('2d'), b = g.createLinearGradient(0, 0, 1216, 576), serif = '"Instrument Serif", Georgia, serif', sans = '"Inter Tight", system-ui, sans-serif'; COLORS[slide % COLORS.length].forEach((c, i) => b.addColorStop([0, .55, 1][i], c)); g.fillStyle = b; g.fillRect(0, 0, 1216, 576); g.lineWidth = 1.6;
    for (let i = 0; i < 44; i++) { g.strokeStyle = `rgba(255,255,255,${.03 + i / 260})`; g.beginPath(); for (let x = 0; x <= 1216; x += 12) g.lineTo(x, 330 + (i - 22) * 7 * Math.sin(x / 1216 * 3.1416 + slide) + Math.sin(x * .006 + i * .09 + slide * 2) * 70); g.stroke(); }
    g.fillStyle = '#fff'; const [t, u] = SLIDES[slide];
    if (slide) { let px = 150; do g.font = `${px}px ${serif}`; while (g.measureText(t).width > 1080 && (px -= 6)); g.fillText(t, 70, 290); g.font = `40px ${sans}`; g.fillText(u, 76, 360); }
    else { if (photo.complete && photo.naturalWidth) { const w = 540; g.drawImage(photo, 690, 24, w, w * photo.naturalHeight / photo.naturalWidth); } g.font = `500 32px ${sans}`; g.fillText('Theater building study, created by', 70, 210); g.font = `108px ${serif}`; g.fillText(t, 66, 318); g.font = `34px ${sans}`; g.fillText(u, 72, 384); }
    slideTex.needsUpdate = true; wake();
  }
  const setSlide = i => { if (slide !== i) { slide = i; drawSlide(); } };

  // Light
  const sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(touch ? 2048 : 4096, touch ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 46, bottom: -46, near: 20, far: 330 }); sun.shadow.normalBias = .06; sun.shadow.bias = -.0002; sun.shadow.radius = 2.5; scene.add(sun, sun.target);
  const lamp = (x, y, z, i, d, c = 0xffe0b8) => { const l = new THREE.PointLight(c, i, d); l.position.set(x, y, z); scene.add(l); return l; };
  const lobby = lamp(0, 3.7, 0, 0, 70);
  const inside = [lamp(-6, -4.4, -6, 60, 26), lamp(6, -4.4, 2, 60, 26), lamp(0, -4.2, 15.4, 40, 16), lamp(0, -6.6, -29, 60, 20), lamp(0, -7.5, -46, 190, 34), lamp(0, -9, -62, 110, 24, 0xdfe8ff), lamp(0, -5, -79, 160, 36), lamp(0, -5, -106, 160, 36)], torch = lamp(0, -7, 0, 0, 13);
  // Room lights: a few real lamps that take the place of the fittings nearest the visitor, fading so nothing pops
  [2, 2, 2, 2, 3, 3, 4, 5].forEach((z, i) => { inside[i].userData = { zone: z, full: inside[i].intensity }; });
  const pool = [0, 1, 2, 3].map(() => lamp(0, -30, 0, 0, 12));
  function roomLight(p) {
    const w = p && p.y < -2 ? B.live.lamps.map(l => { const t = Math.max(0, 1 - Math.hypot(l.x - p.x, (l.y - p.y - 2.4) * 2.2, l.z - p.z) / 13); return [t * t * (3 - 2 * t), l]; }).filter(q => q[0] > 0).sort((a, b) => b[0] - a[0]) : [], cut = w[4] ? w[4][0] : 0;
    pool.forEach((q, i) => { const e = w[i]; if (!e) { q.intensity = 0; return; } const l = e[1]; q.position.set(l.x, l.y, l.z); q.distance = l.d; q.color.set(l.c); q.intensity = l.i * zones.level[l.zone] * Math.min(1, (e[0] - cut) * 2.5); }); return w.length ? Math.min(1, w[0][0] * 1.6) : 0;
  }

  // Reflections: one environment per sky, plus a warm room for everything below ground
  const pm = new THREE.PMREMGenerator(renderer), envs = {}, U = sky.userData.u;
  const room = new THREE.Scene(); { const mk = (c, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide })); m.position.set(x, y, z); room.add(m); }; mk([.2, .17, .14], 20, 9, 20, 0, 0, 0); mk([.34, .3, .25], 19, .2, 19, 0, -4.2, 0); for (let i = -2; i < 3; i++) mk([5, 4.3, 3.4], 14, .1, .35, 0, 4.2, i * 3.4); mk([1.1, 1, .88], .1, 5, 12, 9.6, 0, 0); }
  const roomEnv = pm.fromScene(room, .03).texture;
  for (const m of Object.values(M)) if (m.userData.inside) { m.envMap = roomEnv; m.envMapIntensity = .75; }

  // Post-processing
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), comp = new EffectComposer(renderer, rt);
  const ao = new GTAOPass(scene, cam, 4, 4), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .16, .5, 1);
  ao.normalMaterial.side = THREE.DoubleSide; ao.updateGtaoMaterial({ radius: .9, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 16, screenSpaceRadius: false }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 10, radiusExponent: 1.4, rings: 3, samples: 16 }); ao.blendIntensity = .9;
  let tier = touch ? 1 : 0;
  const aoSize = ao.setSize.bind(ao); ao.setSize = (w, h) => { const k = tier ? 2 : 1; aoSize(Math.ceil(w / k), Math.ceil(h / k)); };
  const aoRender = ao.render.bind(ao), skip = [sky, trees, grass, earth]; scene.traverse(o => { if (o.isMesh && o.material.transparent) skip.push(o); });
  ao.render = (...a) => { const was = skip.map(o => o.visible); skip.forEach(o => { o.visible = false; }); aoRender(...a); skip.forEach((o, i) => { o.visible = was[i]; }); };
  comp.addPass(new RenderPass(scene, cam)); comp.addPass(ao); comp.addPass(bloom); comp.addPass(new OutputPass());

  // Mirrors render the room a second time, so they only work while the visitor is in that restroom
  B.live.mirrors.forEach(({ mesh }) => { B.parts['RM-01'].node.add(mesh); skip.push(mesh); const draw = mesh.onBeforeRender; mesh.onBeforeRender = (...a) => { const b = game.me && game.me.body, was = b && b.visible; if (b) b.visible = true; const vis = B.live.mirrors.map(m => m.mesh.visible); draw.apply(mesh, a); B.live.mirrors.forEach((m, i) => { m.mesh.visible = vis[i]; }); if (b) b.visible = was; }; });
  const mirrors = () => { for (const m of B.live.mirrors) m.mesh.visible = st.mode === 'walk' && tier < 2 && game.pos.y < -8 && game.pos.y > -10 && Math.abs(game.pos.x - m.x) < 3.6 && game.pos.z > -27.3 && game.pos.z < -14; };

  // Light switches: fittings fade in the shader, lamps here, and the reflections of the room the visitor is in
  const litMats = Object.values(M).filter(m => m.userData.inside); let dim = 1;
  function lighting() {
    for (const l of inside) l.intensity = l.userData.full * zones.level[l.userData.zone]; const k = st.mode === 'walk' && game.pos.y < -2 && !outdoors(game.pos) ? zones.level[zoneOf(game.pos)] : 1; if (Math.abs(k - dim) < .004 && k !== 1 && k !== 0 || k === dim) return dim; dim += Math.sign(k - dim) * Math.min(Math.abs(k - dim), .09);
    for (const m of litMats) m.envMapIntensity = .75 * (.1 + .9 * dim); const people = [...(crowd ? crowd.crowd : []), game.me].filter(Boolean); for (const m of new Set(people.flatMap(p => Object.values(p.model.in)))) m.envMapIntensity = .95 * (.14 + .86 * dim); wake(); return dim;
  }

  let dirty = 3;
  const wake = n => { dirty = Math.max(dirty, n || 3); };
  function size() { const w = innerWidth, h = innerHeight; const d = Math.min(devicePixelRatio || 1, [2, 1.35, 1][tier]); renderer.setPixelRatio(d); renderer.setSize(w, h, false); comp.setPixelRatio(d); comp.setSize(w, h); ao.enabled = tier < 2; grass.visible = tier < 2 && open(); cam.aspect = w / h; cam.updateProjectionMatrix(); wake(); }

  // State
  const st = { mode: 'exterior', sky: 'day', ex: 0, cut: 0, sel: null, hidden: new Set(), solo: null };
  const orbit = new OrbitControls(cam, cv); orbit.enableDamping = true; orbit.dampingFactor = .07; orbit.maxDistance = 420; orbit.minDistance = 4; orbit.addEventListener('change', () => wake());
  const tweens = new Set(), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const tween = (key, ms, f, done) => { for (const t of tweens) if (t.key === key) tweens.delete(t); tweens.add({ key, ms: calm ? 1 : ms, f, done, t: 0 }); wake(); };
  const VIEWS = { exterior: [[38, 3.9, 38], [-.5, 3.3, 0]], exploded: [[176, 58, 80], [0, -22, -38]], cut: [[150, 16, -30], [0, -6.5, -38]], xray: [[118, 46, 52], [0, -9, -36]], mep: [[104, 38, 34], [0, -10, -34]] };
  function fly(p, t, ms = 1500, fov = 36) { const a = cam.position.clone(), b = orbit.target.clone(), f0 = cam.fov, k = Math.max(1, 1.45 / cam.aspect), q = V(...t).add(V(...p).sub(V(...t)).multiplyScalar(k)); if (st.mode === 'exterior') q.y = Math.max(q.y, height(q.x, q.z) + 2.2); const c = V(...t); tween('cam', ms, e => { cam.position.lerpVectors(a, q, e); orbit.target.lerpVectors(b, c, e); cam.fov = f0 + (fov - f0) * e; cam.updateProjectionMatrix(); cam.lookAt(orbit.target); }); }

  function setSky(k) {
    st.sky = k; const s = SKIES[k], el = s.el * Math.PI / 180, az = s.az * Math.PI / 180; const d = V(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    for (const c of ['top', 'mid', 'low', 'ground', 'cloud']) U[c].value.set(s[c]); if (st.mode === 'cut' && k !== 'night' && envs[k]) U.ground.value.set(0xd9d3c7); U.sunC.value.set(s.sun); U.sunD.value.copy(d); U.stars.value = s.stars;
    sun.color.set(s.sun); sun.intensity = s.int; sun.position.copy(d).multiplyScalar(170); lobby.intensity = s.lamp * 75; const gl = Math.max(0, s.lamp - .4); terrain.material.userData.glow.value = gl * .8; M.paving.emissiveIntensity = gl * .09; renderer.toneMappingExposure = s.exp;
    if (!envs[k]) { const e = new THREE.Scene(), p = sky.parent, sv = U.studio.value; U.disc.value = 0; U.studio.value = 0; e.add(sky); envs[k] = pm.fromScene(e, .01, 1, 3000).texture;
      // Under the roof: pale ceiling above, pale stone below, sky only around the horizon
      const lid = (y0, y1, m) => { const g = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 16, 0, 6.2832, y0, y1 - y0), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: new THREE.Color(s.low).lerp(new THREE.Color(0xfff6e8), .6).multiplyScalar(m * (s.stars ? .5 : 1)) })); e.add(g); };
      lid(0, 1.2, .52 + s.lamp * .12); lid(1.66, 3.1416, .5 + s.lamp * .1); envs[k + 'L'] = pm.fromScene(e, .03, 1, 3000).texture; p.add(sky); U.disc.value = 1; U.studio.value = sv; }
    scene.environment = envs[k]; for (const m of Object.values(M)) if (m.userData.lobby) { m.envMap = envs[k + 'L']; m.envMapIntensity = 1.05; } scene.environmentIntensity = s.env;
    M.glow.color.setRGB(1.9, 1.72, 1.42).multiplyScalar(.45 + s.lamp * .7);
    ring.userData.dark.emissive.set(k === 'night' ? 0x8a6a3c : 0); ring.userData.dark.emissiveIntensity = .09; earth.material.uniforms.lum.value = { day: .95, dawn: .75, sunset: .72, night: .3 }[k];
    renderer.shadowMap.needsUpdate = true; document.body.classList.toggle('night', k === 'night' || ['xray', 'mep'].includes(st.mode));
    document.querySelectorAll('[data-sky]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sky === k)); wake();
  }

  const under = ['AU-01', 'AU-02', 'AU-03', 'AU-04', 'AU-05', 'EQ-01', 'RM-01', 'UP-01', 'RS-01', 'SH-01', 'BS-01', 'LD-01', 'PL-01'];
  // Is the sky in view? Always, except when walking below ground away from the loading bay
  const open = () => st.mode !== 'walk' || outdoors(game.pos) || game.pos.z < -97;
  function visible() {
    const outside = st.mode === 'exterior' || (st.mode === 'walk' && outdoors(game.pos)), side = st.mode === 'walk' && game.pos.x < -24 && game.pos.z < 20, x = st.mode === 'xray' || st.mode === 'mep';
    for (const id in B.parts) B.parts[id].node.visible = !st.hidden.has(id) && (!st.solo || st.solo === id) && !(outside && !st.solo && under.includes(id) && !(side && ['RS-01', 'SH-01', 'LD-01', 'BS-01', 'RM-01'].includes(id)));
    const plain = st.mode === 'exploded' || x || !!st.solo; land.visible = !plain; earth.visible = st.mode === 'cut' && !st.solo;
    grass.visible = tier < 2 && open(); sun.visible = open(); { const c = sun.shadow.camera, big = st.mode === 'cut' || st.mode === 'exploded', k = big ? 100 : 62; if (c.right !== k) { c.left = -k; c.right = k; c.top = k * .8; c.bottom = -k * .8; c.updateProjectionMatrix(); } const ramp = st.mode === 'walk' && (side || game.pos.z < -97); sun.target.position.set(ramp ? -50 : 0, big || ramp ? -8 : 0, ramp ? -88 : big ? -38 : 0); sun.position.copy(U.sunD.value).multiplyScalar(170).add(sun.target.position); } trees.visible = ring.visible = open(); renderer.shadowMap.needsUpdate = true; wake();
  }
  function explode(e) { st.ex = e; for (const p of Object.values(B.parts)) p.node.position.set(p.ex[0] * e, p.ex[1] * e, p.ex[2] * e); B.live.petals(Math.max(0, e - .35) * 5.5); renderer.shadowMap.needsUpdate = true; }
  const clip = new THREE.Plane(V(-1, 0, 0), 0);
  function setCut(x) { st.cut = x; clip.constant = x; earth.material.uniforms.x.value = x; wake(); }

  // MEP view: every system in its own colour, the building as a faint outline
  const sysMat = Object.fromEntries(Object.entries(SYSTEMS).map(([k, s]) => [k, flowing(s.col)])), ghost = xray(0x5876a8, .2), faint = xray(0x5876a8, .34); let sysOn = null;
  const sysOf = o => o.userData.sys || (o.userData.base === M.glowIn && !/^LF/.test(o.userData.part) ? 'light' : '');
  function paintSystems() { scene.traverse(o => { if (!o.userData.x) return; const s = sysOf(o); o.material = s && (!sysOn || sysOn === s) ? sysMat[s] : s ? faint : ghost; }); wake(); }
  function showSystem(k) { sysOn = k; if (st.mode === 'mep') paintSystems(); document.querySelectorAll('[data-sys]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sys === (k || ''))); if (k) openCard(k); else $('guide').hidden = true; }
  function openCard(id) {
    const c = CARDS[id], sys = SYSTEMS[id]; $('guide').hidden = false; $('info').hidden = true; $('gName').textContent = c.name; $('gText').textContent = c.text; $('gFlow').replaceChildren(...c.flow.map(t => { const l = document.createElement('li'); l.textContent = t; return l; })); $('gSteps').replaceChildren(...c.steps.map(t => { const l = document.createElement('p'); l.textContent = t; return l; })); $('gLook').textContent = c.look; $('guide').style.setProperty('--sys', sys ? '#' + sys.col.toString(16).padStart(6, '0') : '#0f8b74');
    $('gEst').hidden = !sys; $('gShow').hidden = !sys || st.mode === 'mep'; $('gGo').hidden = !sys || st.mode === 'walk'; $('gShow').onclick = () => { setMode('mep'); showSystem(id); }; $('gGo').onclick = () => { const g = sys.go; setMode('walk'); game.go(g[0], g[1], g[2] === 'plant' ? PLANT : LOW, [g[3], g[4]]); openCard(id); }; if (document.pointerLockElement) document.exitPointerLock(); wake();
  }
  $('gX').onclick = () => { $('guide').hidden = true; };
  for (const [k, n, c] of [['', 'All systems'], ...Object.entries(SYSTEMS).map(([k, s]) => [k, s.name, s.col])]) { const b = document.createElement('button'); b.dataset.sys = k; b.setAttribute('aria-pressed', !k); if (c !== undefined) { const i = document.createElement('i'); i.style.background = '#' + c.toString(16).padStart(6, '0'); b.append(i); } b.append(n); b.onclick = () => showSystem(k || null); $('systems').append(b); }

  function setMode(m) {
    const was = st.mode; if (m === was && m !== 'exterior') return; st.mode = m; roomLight(null); mirrors(); document.body.dataset.mode = m; if (was === 'walk') game.leave();
    document.querySelectorAll('[data-mode-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modeBtn === m));
    let x = m === 'xray'; scene.traverse(o => { if (o.userData.x) o.material = x ? o.userData.x : o.userData.base; }); $('guide').hidden = true; if (m === 'mep') { sysOn = null; paintSystems(); showSystem(null); } if (was === 'walk') dim = 2;
    x = x || m === 'mep'; U.sA.value.set(x ? 0x122a4a : 0xf7f4ee); U.sB.value.set(x ? 0x050d1c : 0xcfcabf); U.ground.value.set(m === 'cut' ? 0xd9d3c7 : SKIES[st.sky].ground); bloom.strength = x ? .3 : .16; bloom.threshold = x ? .5 : 1; ao.enabled = !x && tier < 2;
    tween('studio', 900, (a => e => { U.studio.value = a + ((m === 'exploded' || x ? 1 : 0) - a) * e; })(U.studio.value));
    renderer.clippingPlanes = m === 'cut' ? [clip] : []; uCut.value = m === 'cut' ? 1 : 0; if (m === 'cut') { $('slider').min = -24; $('slider').max = 27; tween('cut', 1700, e => { setCut(27 + (0.4 - 27) * e); $('slider').value = st.cut; }); $('sliderName').textContent = 'Cut position'; }
    if (m === 'exploded') { $('slider').min = 0; $('slider').max = 1; $('sliderName').textContent = 'Separation'; }
    const e0 = st.ex, e1 = m === 'exploded' ? 1 : 0; if (e0 !== e1) tween('ex', 1800, e => { explode(e0 + (e1 - e0) * e); if (m === 'exploded') $('slider').value = st.ex; });
    cam.near = 1; cam.far = 3200; cam.updateProjectionMatrix(); $('hintText').textContent = m === 'walk' ? WALKHINT : HINT; $('hint').classList.remove('gone'); placesOpen(false);
    orbit.enabled = m !== 'walk'; orbit.maxPolarAngle = m === 'exterior' ? 1.56 : 3; orbit.minPolarAngle = .02;
    if (m === 'walk') { for (const t of tweens) if (t.key === 'cam') tweens.delete(t); select(null); game.enter(); game.stop(0); } else { select(st.sel); if (was === 'walk') { const v = VIEWS[m]; orbit.target.set(...v[1]); } fly(...VIEWS[m], 1700); }
    visible(); setSky(st.sky);
  }

  // Walkthrough and people
  const WALKHINT = touch ? 'Left stick to walk, push it fully to run. Drag the view to look around.' : 'W A S D to walk, Shift to run, E to use things, F for lights. Click the view, then move the mouse to look; Esc lets go. V changes the camera, C your character, M opens the plan.';
  Object.assign(W, { solids: B.live.solids });
  const sound = makeSound(), soundBtn = on => { sound.set(on); $('soundBtn').textContent = on ? 'Sound on' : 'Sound off'; $('soundBtn').setAttribute('aria-pressed', on); }; $('soundBtn').onclick = () => soundBtn(!sound.on);
  const talk = makeTalk({ sound, setSlide, wake: () => wake(), caption: t => { $('caption').textContent = t; $('caption').hidden = !t; } }), nextSlide = () => talk.next();
  const game = makeGame({ cam, cv, B, wake: () => wake(), refresh: () => visible(), moveWall: (to, now) => moveWall(to, now), nextSlide, calm, sound, openCard, closeCard: () => { $('guide').hidden = true; }, pickCentre: () => (st.sel ? select(null) : pick(innerWidth / 2, innerHeight / 2)) });
  let crowd = null; const show = z => { const m = st.mode, { y, z: pz } = game.pos; if (m === 'exploded' || m === 'xray' || m === 'mep' || st.solo) return false; if (m === 'cut') return true; if (m === 'exterior') return z === 'up'; if (outdoors(game.pos) && y <= -4.8) return z === 'back'; if (z === 'up2') return y < -2 && y > -7 && pz > 14; if (z === 'up') return y > -4.8; if (z === 'stairs') return y > -4.8 || (pz > -34 && y > -9.4); if (y > -4.8) return false; if (z === 'hall') return pz < -12 && pz > -90 && y > -16; if (z === 'demo') return W.wall > .02 && pz > -32; if (z === 'rooms') return pz > 13; if (z === 'corr') return y > -9.6 && (Math.abs(game.pos.x) > 13.5 || pz < -50); if (z === 'back') return pz < -62; if (z === 'plant') return y < -16.5; return y > -9.4 && pz > -46; };
  const loadCrowd = () => loadPeople(roomEnv, B.live.seatList, B.live.benches, p => { $('peopleLoad').hidden = p >= 1; $('peopleLoad').textContent = `People arriving, ${Math.round(p * 100)}%`; }).then(p => { crowd = p; scene.add(p.root); p.root.traverse(o => { if (o.material && o.material.transparent) skip.push(o); }); game.setPeople(p); window.theater.people = p; wake(); }).catch(e => { console.error(e); $('peopleLoad').textContent = 'People could not load'; });

  // Selecting
  const ray = new THREE.Raycaster(), mark = xray(0x0fae8c, 1, true); let marks = [], down = null, lastPick = null;
  function select(id) {
    st.sel = id; marks.forEach(m => m.removeFromParent()); marks = []; const p = B.parts[id];
    if (p && st.mode !== 'walk') for (const m of p.meshes) { let c; if (m.isInstancedMesh) { c = new THREE.InstancedMesh(m.geometry, mark, m.count); c.instanceMatrix = m.instanceMatrix; c.frustumCulled = false; } else c = new THREE.Mesh(m.geometry, mark); c.renderOrder = 9; c.raycast = () => {}; m.add(c); marks.push(c); skip.includes(c) || skip.push(c); }
    const el = $('info'); el.hidden = !p; if (p) $('guide').hidden = true; document.body.classList.toggle('picked', !!p); if (p) {
      $('iName').textContent = p.name; $('iId').textContent = `${p.id}, ${p.group.toLowerCase()}`; $('iText').textContent = p.text;
      $('iFacts').replaceChildren(...p.facts.map(([a, b]) => { const d = document.createElement('div'); d.innerHTML = '<dt></dt><dd></dd>'; d.firstChild.textContent = a; d.lastChild.textContent = b; return d; }));
      $('iEst').textContent = p.est + '.'; $('iSrc').replaceChildren(...p.src.map(([n, u]) => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n; return a; })); $('iSrcRow').hidden = !p.src.length;
      $('iAct').hidden = !p.action; $('iAct').textContent = p.action || ''; $('iSolo').textContent = st.solo === id ? 'Show everything' : 'Show only this';
    }
    document.querySelectorAll('[data-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === id)); wake();
  }
  function pick(x, y) {
    ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const seen = [];
    if (st.mode === 'cut' && !st.solo) { const q = ray.ray.intersectPlane(clip, V()); if (q && cam.position.x > st.cut && inSoil(q.x, q.y, q.z)) { lastPick = null; return select(null); } }
    for (const h of ray.intersectObjects(Object.values(B.parts).filter(p => p.node.visible).map(p => p.node), true)) { if (st.mode === 'cut' && h.point.x > st.cut) continue; const id = h.object.userData.part; if (id && !seen.includes(id)) seen.push(id); }
    if (!seen.length) { lastPick = null; return select(null); }
    let i = 0; if (lastPick && Math.hypot(lastPick[0] - x, lastPick[1] - y) < 9 && seen.includes(st.sel)) i = (seen.indexOf(st.sel) + 1) % seen.length;   // click again to reach what is behind
    lastPick = [x, y]; select(seen[i]);
  }
  cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY }; if (st.mode === 'walk') return; $('hint').classList.add('gone'); for (const t of tweens) if (t.key === 'cam') tweens.delete(t); });
  cv.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && !(st.mode === 'walk' && e.pointerType === 'mouse')) pick(e.clientX, e.clientY); down = null; }); cv.addEventListener('pointercancel', () => { down = null; });

  function moveWall(to, now) { const a = W.wall; if (a !== to) tween('wall', now ? 1 : 3200, e => { W.wall = a + (to - a) * e; B.live.wall(W.wall); }); }

  // Labels
  const layer = $('labels'), tags = Object.values(B.parts).map(p => { const b = document.createElement('button'); b.className = 'tag'; b.textContent = p.name; b.onclick = () => select(p.id); layer.append(b); return { b, p, w: 0 }; }), wv = V();
  function labels() {
    const on = ['exploded', 'cut', 'xray'].includes(st.mode) && !tweens.size; layer.classList.toggle('on', on); if (!on) return; const placed = [], W = innerWidth, H = innerHeight, small = W < 700;
    const zones = [[0, 0, small ? W : 360, small ? 118 : 190], [0, H - (small ? 150 : 104), W, H]]; const inf = $('info'); if (!inf.hidden) { const r = inf.getBoundingClientRect(); zones.push([r.left, r.top, r.right, r.bottom]); }
    for (const t of tags) { t.w ||= t.b.offsetWidth; const p = t.p; wv.set(...p.at); if (st.mode === 'cut') { if (st.cut < -15) wv.x = 99; else wv.x = Math.min(wv.x, st.cut); } wv.add(p.node.position); wv.project(cam); const x = (wv.x + 1) / 2 * W, y = (1 - wv.y) / 2 * H, box = [x - 6, y - 13, x + t.w + 8, y + 13];
      const ok = p.node.visible && wv.z < 1 && x > 6 && box[2] < W - 6 && y > 60 && ![...placed, ...zones].some(q => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1]);
      t.b.style.visibility = ok ? 'visible' : 'hidden'; if (ok) { placed.push(box); t.b.style.transform = `translate(${x.toFixed(1)}px,${(y - 13).toFixed(1)}px)`; } }
  }

  // Panels
  const groups = {}; for (const p of Object.values(B.parts)) (groups[p.group] ||= []).push(p);
  for (const g in groups) { const h = document.createElement('h3'); h.textContent = g; $('tree').append(h); for (const p of groups[g]) { const row = document.createElement('div'); row.className = 'row'; const a = document.createElement('button'), b = document.createElement('button'); a.textContent = p.name; a.dataset.pick = p.id; a.setAttribute('aria-pressed', false); a.onclick = () => { if (under.includes(p.id) && ['exterior', 'walk'].includes(st.mode)) setMode('cut'); select(p.id); if (innerWidth < 900) $('list').hidden = true; }; b.textContent = 'Hide'; b.setAttribute('aria-label', 'Hide ' + p.name); b.onclick = () => { const off = !st.hidden.has(p.id); off ? st.hidden.add(p.id) : st.hidden.delete(p.id); b.textContent = off ? 'Show' : 'Hide'; b.setAttribute('aria-label', b.textContent + ' ' + p.name); row.classList.toggle('off', off); visible(); }; row.append(a, b); $('tree').append(row); } }
  $('parts').onclick = () => { $('list').hidden = !$('list').hidden; $('parts').setAttribute('aria-expanded', !$('list').hidden); }; $('listX').onclick = () => { $('list').hidden = true; $('parts').setAttribute('aria-expanded', false); };
  $('iX').onclick = () => { if (st.solo) { st.solo = null; visible(); } select(null); };
  $('iSolo').onclick = () => { st.solo = st.solo ? null : st.sel; tween('studio', 500, (a => e => { U.studio.value = a + ((st.solo || ['exploded', 'xray', 'mep'].includes(st.mode) ? 1 : 0) - a) * e; })(U.studio.value)); visible(); select(st.sel); };
  $('iAct').onclick = () => { st.sel === 'LF-01' || st.sel === 'LF-02' ? game.sendLift(+st.sel.slice(-1) - 1) : moveWall(W.wall > .5 ? 0 : 1); };
  $('slider').oninput = e => { const v = +e.target.value; for (const t of tweens) if (t.key === 'ex' || t.key === 'cut') tweens.delete(t); st.mode === 'cut' ? setCut(v) : explode(v); wake(); };
  $('reset').onclick = () => { st.hidden.clear(); st.solo = null; document.querySelectorAll('.row.off').forEach(r => { r.classList.remove('off'); r.lastChild.textContent = 'Hide'; }); select(null); if (st.mode === 'walk') { game.tt = 0; game.stop(0); } else fly(...VIEWS[st.mode], 1200); visible(); };
  STOPS.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.name; b.onclick = () => game.stop(i); $('stops').append(b); });
  // Places bar: folded to one button until the tour is opened. Help box: can be closed, and brought back
  function placesOpen(on) { $('walk').classList.toggle('open', on); document.body.classList.toggle('places', on); $('tour').setAttribute('aria-expanded', on); }
  $('tour').onclick = () => { if ($('walk').classList.contains('open')) return game.setTour(!game.tour); placesOpen(true); game.setTour(true); }; $('walkX').onclick = () => { game.setTour(false); placesOpen(false); };
  const help = on => { $('hint').hidden = !on; $('helpBtn').setAttribute('aria-expanded', on); }; $('hintX').onclick = () => help(false); $('helpBtn').onclick = () => { $('hint').classList.remove('gone'); help($('hint').hidden); }; help(innerWidth > 1180);
  document.querySelectorAll('[data-mode-btn]').forEach(b => { b.onclick = () => setMode(b.dataset.modeBtn); }); document.querySelectorAll('[data-sky]').forEach(b => { b.onclick = () => setSky(b.dataset.sky); });

  // Plans: overlay, section and the small map in the corner
  const pl = { lvl: 0, maps: [] }, svgHead = `xmlns="http://www.w3.org/2000/svg"`, css = $('planCss').textContent;
  function drawPlan(n) { pl.lvl = n; $('planSvg').innerHTML = plan(n) + '<g id="dots"></g><g id="you"><circle r="1.3"/><path d="M0 3.4L-1.1 .8H1.1Z"/></g>'; $('planLevel').textContent = LEVELS[n].y; document.querySelectorAll('[data-level]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.level === n)); markPlan(); }
  function markPlan() {
    if ($('plan').hidden) return; const p = game.pos, on = game.on && levelAt(p.x, p.z, p.y) === pl.lvl, you = document.getElementById('you'); you.style.display = on ? '' : 'none'; you.setAttribute('transform', `translate(${p.z.toFixed(2)} ${(-p.x).toFixed(2)}) rotate(${(-game.yaw * 57.2958 - 90).toFixed(1)})`);
    const sy = $('secYou'); sy.style.display = game.on && Math.abs(p.x) < 24.6 ? '' : 'none'; sy.setAttribute('cx', p.z.toFixed(2)); sy.setAttribute('cy', (-p.y - .9).toFixed(2));
    if (crowd) document.getElementById('dots').innerHTML = crowd.crowd.filter(q => levelOf(q.obj.position.y) === pl.lvl && q.obj.position.z < 36).map(q => `<circle cx="${q.obj.position.z.toFixed(1)}" cy="${(-q.obj.position.x).toFixed(1)}" r=".6"/>`).join('');
  }
  function openPlan(on) { $('plan').hidden = !on; $('planBtn').setAttribute('aria-expanded', on); if (on) { if (document.pointerLockElement) document.exitPointerLock(); $('list').hidden = true; if (game.on) setSite(game.pos.x < -24.6 && game.pos.z < 0); drawPlan(game.on ? levelAt(game.pos.x, game.pos.z, game.pos.y) : pl.lvl); $('planX').focus(); } wake(); }
  let site = false; const setSite = on => { site = on; $('planSvg').setAttribute('viewBox', (on ? VIEW : CLOSE).join(' ')); $('siteBtn').textContent = on ? 'Building only' : 'Show truck ramp'; }; $('siteBtn').onclick = () => setSite(!site); setSite(false); $('secSvg').setAttribute('viewBox', SVIEW.join(' ')); $('secSvg').innerHTML = section() + '<circle id="secYou" r="1.2"/>';
  LEVELS.forEach((l, i) => { const b = document.createElement('button'); b.textContent = l.name; b.dataset.level = i; b.onclick = () => drawPlan(i); $('levels').append(b); });
  $('planBtn').onclick = () => openPlan($('plan').hidden); $('planX').onclick = () => openPlan(false); $('mini').onclick = () => openPlan(true);
  $('planSvg').onclick = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform($('planSvg').getScreenCTM().inverse()), l = LEVELS[pl.lvl]; const was = st.mode; if (was !== 'walk') setMode('walk'); if (game.teleport(-q.y, q.x, l.lo, l.hi)) openPlan(false); else $('planNote').textContent = 'There is no open floor to stand on there. Pick a room, a stair or an aisle.'; };
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('plan').hidden) return openPlan(false); select(null); $('list').hidden = $('guide').hidden = true; } if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey) openPlan($('plan').hidden); });
  const mini = $('mini'), mx = mini.getContext('2d'); LEVELS.forEach((_, n) => { const im = new Image(); im.onload = () => { pl.maps[n] = im; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg ${svgHead} width="${VIEW[2] * 12}" height="${VIEW[3] * 12}" viewBox="${VIEW.join(' ')}"><style>${css}text{display:none}.t{stroke-width:.12}</style>${plan(n)}</svg>`); });
  function drawMini() {
    const n = levelAt(game.pos.x, game.pos.z, game.pos.y), im = pl.maps[n], S = mini.width, k = 5.4 * S / 150; mx.setTransform(1, 0, 0, 1, 0, 0); mx.fillStyle = '#e9e5db'; mx.fillRect(0, 0, S, S); mx.translate(S / 2, S / 2); mx.rotate(game.camYaw + Math.PI / 2); mx.scale(k, k); mx.translate(-game.pos.z, game.pos.x); if (im) mx.drawImage(im, ...VIEW);
    if (crowd) { mx.fillStyle = '#0f8b74'; for (const p of crowd.crowd) if (p.obj.visible && levelOf(p.obj.position.y) === n) { mx.beginPath(); mx.arc(p.obj.position.z, -p.obj.position.x, .42, 0, 7); mx.fill(); } }
    mx.translate(game.pos.z, -game.pos.x); mx.rotate(-game.yaw - Math.PI / 2); mx.fillStyle = '#d2452d'; mx.beginPath(); mx.moveTo(0, 1.7); mx.lineTo(1.05, -1.1); mx.lineTo(0, -.55); mx.lineTo(-1.05, -1.1); mx.fill();
  }

  // Frame loop: draws only when something changed, and lowers quality on slow devices
  let last = 0, slow = 0, count = 0, fr = 0;
  function frame(dt) {
    for (const t of [...tweens]) { t.t = Math.min(1, t.t + dt * 1000 / t.ms); t.f(ease(t.t)); if (t.t >= 1) { tweens.delete(t); t.done && t.done(); } }
    game.update(dt); if (fade(dt)) wake(); const lit = lighting(); if (st.mode === 'mep' && !calm) uFlow.value += dt; talk.volume = Math.max(.6, 1.1 - Math.hypot(game.pos.x - 1.6, game.pos.z + 65) * .015); talk.update(dt, st.mode === 'walk' && game.on && zoneOf(game.pos) === 3 && game.pos.z < -36, !!game.say); if (crowd && !(calm && st.mode !== 'walk')) crowd.update(dt, cam.position, show, game.on ? game.pos : null, st.mode === 'walk' && tier < 1); if (st.mode === 'walk') { drawMini(); torch.position.set(game.pos.x, game.pos.y + 2.5, game.pos.z); torch.intensity = game.pos.y < -2 && !outdoors(game.pos) && !(game.pos.z > -67 && game.pos.z < -36 && game.pos.y > -16) ? 3.2 * (1 - .75 * roomLight(game.pos)) * (.14 + .86 * Math.min(1, lit)) : roomLight(null); mirrors(); if (tier < 1 && game.pos.y > -4 && (fr++ & 1)) renderer.shadowMap.needsUpdate = true; if (game.me) game.me.cast(tier < 1); if (!(fr % 6)) markPlan(); } else { if (![...tweens].some(t => t.key === 'cam')) orbit.update(); if (st.mode === 'exterior') cam.position.y = Math.max(cam.position.y, height(cam.position.x, cam.position.z) + 1.4); }
    sky.position.copy(cam.position); labels(); comp.render(dt);
  }
  function loop(now) {
    requestAnimationFrame(loop); const raw = now - last; last = now; if (window.theater.paused) return;
    if (tweens.size || game.busy() || (st.mode === 'mep' && !calm && tier < 2) || (crowd && !calm && tier < 2 && ['exterior', 'cut'].includes(st.mode) && !st.solo)) dirty = Math.max(dirty, 3); if (dirty <= 0) { count = 0; return; } dirty--;
    if (count++ > 8 && raw < 500) { slow = slow * .93 + raw * .07; if (slow > 42 && tier < 2 && count > 40) { tier++; slow = 20; count = 0; size(); } }
    frame(Math.min(.05, raw / 1000));
  }
  await say('Placing 1,000 seats and lighting the room', 90);
  addEventListener('resize', size); size(); setSky(st.sky); visible(); document.body.dataset.mode = 'exterior';
  orbit.target.set(...VIEWS.exterior[1]); { const p = V(...VIEWS.exterior[0]), t = orbit.target; cam.position.copy(t).add(p.sub(t).multiplyScalar(Math.max(1, 1.45 / cam.aspect))); }
  window.theater = { zones, sound, showSystem, openCard, setMode, setSky, select, setCut, explode, game, talk, openPlan, drawPlan, nextSlide, W, frame, wake, state: st, cam, orbit, scene, renderer, B, M, moveWall, size, paused: !!window.theaterPaused, tier: n => { tier = n; size(); } };
  setSlide(0); frame(0); loadCrowd(); $('load').classList.add('done'); document.body.classList.add('ready'); requestAnimationFrame(loop);
}
start().catch(e => { console.error(e); $('loadText').textContent = 'The 3D view could not start. It needs a browser with WebGL 2 and hardware graphics turned on.'; $('loadBar').parentNode.remove(); });
