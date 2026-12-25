// Procedural materials. Every texture is drawn here, so the page loads no image files.
import * as THREE from 'three';
import { rng } from './geometry.js';

export const uCut = { value: 0 };            // 1 while the section view is on
const POCHE = 0x26303d;                      // colour of solid material where the section slices it

function canvas(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size, rng(size + draw.length * 7 + String(draw).length)); return c;
}
function tex(c, metres, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metres, 1 / metres);
  t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const speck = (g, s, r, n, cols, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[r() * cols.length | 0]; const k = a + r() * (b - a), x = r() * s, y = r() * s; for (const dx of [0, -s, s]) { g.beginPath(); g.ellipse(x + dx, y, k, k * (.5 + r() * .5), r() * 3, 0, 7); g.fill(); } } };

const cloud = (g, s, r, n, cols, a, b, al) => { for (let i = 0; i < n; i++) { const k = a + r() * (b - a), x = r() * s, y = r() * s, c = cols[r() * cols.length | 0]; for (const dx of [0, -s, s]) for (const dy of [0, -s, s]) { const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, k); q.addColorStop(0, `rgba(${c},${al})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x + dx - k, y + dy - k, 2 * k, 2 * k); } } };

const limestone = canvas(1024, (g, s, r) => {
  g.fillStyle = '#ded6c8'; g.fillRect(0, 0, s, s);
  cloud(g, s, r, 90, ['176,160,134', '255,250,240', '200,186,158'], 60, 260, .07);
  g.globalAlpha = .14; speck(g, s, r, 5200, ['#8f7f67', '#fff8ea', '#b7a688'], .5, 2.2);
});
// Large wall panels with fine joints: one tile is 6.4 m wide and holds 2 x 4 slabs.
const slabs = canvas(1024, (g, s, r) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `hsl(37,${19 + r() * 6}%,${81 + r() * 3.5}%)`; g.fillRect(i * s / 2, j * s / 4, s / 2, s / 4); }
  cloud(g, s, r, 50, ['176,160,134', '255,250,240'], 80, 300, .06); g.globalAlpha = .12; speck(g, s, r, 5200, ['#8f7f67', '#fff8ea', '#b7a688'], .4, 1.3);
  g.globalAlpha = .5; g.fillStyle = '#7d705c'; for (let i = 0; i < 2; i++) g.fillRect(i * s / 2, 0, 1.6, s); for (let j = 0; j < 4; j++) g.fillRect(0, j * s / 4, s, 1.6);
});
const terrazzo = canvas(1024, (g, s, r) => {
  g.fillStyle = '#e9e6df'; g.fillRect(0, 0, s, s);
  g.globalAlpha = .55; speck(g, s, r, 5200, ['#cfc8bb', '#f8f6f1', '#bdb4a5', '#d9d3c8', '#a9a196'], 1, 5);
});
const oak = canvas(1024, (g, s, r) => {
  const n = 8, w = s / n;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 1; g.fillStyle = `hsl(${31 + r() * 5},${36 + r() * 8}%,${55 + r() * 9}%)`; g.fillRect(i * w, 0, w, s);
    g.save(); g.beginPath(); g.rect(i * w, 0, w, s); g.clip();
    for (let k = 0; k < 70; k++) { g.globalAlpha = .05 + r() * .13; g.strokeStyle = r() < .7 ? '#7a5530' : '#f0d6ae'; g.lineWidth = .5 + r() * 1.8; const x = i * w + r() * w, p = r() * 6, a = r() * 6; g.beginPath(); for (let y = 0; y <= s; y += 32) g.lineTo(x + Math.sin(y / s * 6.2832 + p) * a, y); g.stroke(); }
    g.restore(); g.globalAlpha = .5; g.fillStyle = '#4c331b'; g.fillRect(i * w, 0, 2, s);
  }
});
const concrete = canvas(512, (g, s, r) => {
  g.fillStyle = '#a3a19c'; g.fillRect(0, 0, s, s); cloud(g, s, r, 60, ['120,117,111', '214,212,206'], 60, 220, .07);
  g.globalAlpha = .2; speck(g, s, r, 900, ['#83817c', '#bab8b2'], .5, 1.4);
});
const leather = canvas(256, (g, s, r) => { g.fillStyle = '#808080'; g.fillRect(0, 0, s, s); g.globalAlpha = .35; speck(g, s, r, 2600, ['#666', '#9a9a9a'], 1, 3.5); });
const grain = canvas(512, (g, s, r) => { g.fillStyle = '#808080'; g.fillRect(0, 0, s, s); g.globalAlpha = .3; speck(g, s, r, 6000, ['#6c6c6c', '#949494'], .6, 2.4); });
// Galvanised sheet: overlapping crystals of slightly different grey
const spangle = canvas(512, (g, s, r) => {
  g.fillStyle = '#c4c8cb'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) { const x = r() * s, y = r() * s, k = 6 + r() * 16, a0 = r() * 6, v = 178 + r() * 44 | 0; g.globalAlpha = .4; g.fillStyle = `rgb(${v - 4},${v},${v + 3})`; for (const dx of [0, -s, s]) for (const dy of [0, -s, s]) { if (x + dx < -30 || x + dx > s + 30 || y + dy < -30 || y + dy > s + 30) continue; g.beginPath(); for (let j = 0; j < 5; j++) { const a = a0 + j * 1.257, q = k * (.6 + ((i * 7 + j * 13) % 10) / 20); g.lineTo(x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q); } g.fill(); } }
});
// Stacked porcelain tiles, 300 x 150 mm, with fine grout lines
const tiles = canvas(1024, (g, s, r) => {
  const w = s / 4, h = s / 8; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(40,${8 + r() * 5}%,${87 + r() * 5}%)`; g.fillRect(i * w, j * h, w, h); }
  g.fillStyle = '#b9b5ad'; for (let i = 0; i < 4; i++) g.fillRect(i * w, 0, 3, s); for (let j = 0; j < 8; j++) g.fillRect(0, j * h, s, 3);
});
export const leaf = canvas(256, (g, s, r) => {
  for (let i = 0; i < 120; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * s * .42; g.save(); g.translate(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d); g.rotate(r() * 6.28); g.fillStyle = `hsl(${74 + r() * 22},${24 + r() * 16}%,${36 + r() * 26}%)`; g.beginPath(); g.ellipse(0, 0, 15, 5.2, 0, 0, 7); g.fill(); g.restore(); }
});

// Solid materials paint their back faces flat while cutting, which reads as a filled section.
function solid(opts, cap = POCHE, extra) {
  const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, shadowSide: THREE.FrontSide, ...opts });
  const col = new THREE.Color(cap);
  m.onBeforeCompile = s => {
    s.uniforms.uCut = uCut; s.uniforms.uCap = { value: col };
    s.fragmentShader = 'uniform float uCut;uniform vec3 uCap;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'if(uCut>.5&&!gl_FrontFacing)outgoingLight=uCap;\n#include <opaque_fragment>');
    extra && extra(s);
    // Lamps are points here, not real fittings, so their mirror highlights are kept faint
    if (m.userData.inside || m.userData.lobby) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular*=.08;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect*=.05;\n#endif');
  };
  m.customProgramCacheKey = () => 'solid' + (extra ? extra.name : '') + !!(m.userData.inside || m.userData.lobby);
  return m;
}

export function makeMaterials() {
  const lime = tex(limestone, 3.2), limeB = tex(grain, 1.1, false);
  const M = {
    stone: solid({ map: lime, bumpMap: limeB, bumpScale: .35, roughness: .62 }),
    stoneIn: solid({ map: tex(slabs, 6.4), bumpMap: limeB, bumpScale: .3, roughness: .55 }),
    paving: solid({ map: tex(limestone, 4), bumpMap: limeB, bumpScale: .6, roughness: .8, color: 0xe8e4dc, emissive: 0xf2c79a, emissiveIntensity: 0 }),
    floor: solid({ map: tex(terrazzo, 2.4), color: 0xfff3e2, roughness: .3 }),
    floorIn: solid({ map: tex(terrazzo, 2.4), roughness: .32 }),
    concrete: solid({ map: tex(concrete, 7), roughness: .9 }),
    concreteOut: solid({ map: tex(concrete, 7), roughness: .95, color: 0xdcd6cc }),
    asphalt: solid({ color: 0x4a4947, bumpMap: limeB, bumpScale: .8, roughness: .96 }),
    line: solid({ color: 0xe9c65a, roughness: .8 }),
    truckBox: solid({ color: 0xf1f1ee, roughness: .45 }),
    truckCab: solid({ color: 0x1f5f73, roughness: .3, clearcoat: .7, clearcoatRoughness: .2 }),
    tail: new THREE.MeshBasicMaterial({ color: 0xc0261c }),
    galv: solid({ map: tex(spangle, .9), color: 0xdfe3e6, metalness: .72, roughness: .42 }),
    jacket: solid({ color: 0xe4e5e3, roughness: .42, metalness: .25 }),
    cab: solid({ color: 0xc3cacd, roughness: .42, metalness: .15, clearcoat: .2 }),
    cabDark: solid({ color: 0x4d565c, roughness: .5, metalness: .2 }),
    teal: solid({ color: 0x2e6f78, roughness: .4, metalness: .15, clearcoat: .3 }),
    pumpBlue: solid({ color: 0x2b5c93, roughness: .38, metalness: .15, clearcoat: .35 }),
    pBlue: solid({ color: 0x3d78b4, roughness: .42, clearcoat: .2 }),
    pGreen: solid({ color: 0x4d8a63, roughness: .42, clearcoat: .2 }),
    copper: solid({ color: 0xc77a4a, metalness: .85, roughness: .28 }),
    red: solid({ color: 0xb3261c, roughness: .4, clearcoat: .3 }),
    yellow: solid({ color: 0xe0b01f, roughness: .55 }),
    valve: solid({ color: 0x39434a, roughness: .45, metalness: .3 }),
    rubber: solid({ color: 0x1d1f22, roughness: .85 }),
    white: solid({ color: 0xf0efeb, roughness: .4 }),
    ceramic: solid({ color: 0xf7f7f4, roughness: .09, clearcoat: 1, clearcoatRoughness: .04 }),
    chrome: solid({ color: 0xe6e8ea, metalness: 1, roughness: .07 }),
    tile: solid({ map: tex(tiles, 1.2), roughness: .24, clearcoat: .5, clearcoatRoughness: .1 }),
    tileDark: solid({ map: tex(tiles, 1.2), color: 0x5f6669, roughness: .3, clearcoat: .4, clearcoatRoughness: .15 }),
    counter: solid({ map: tex(limestone, 1.4), color: 0x8d8a86, roughness: .2, clearcoat: .6, clearcoatRoughness: .1 }),
    laminate: solid({ map: tex(oak, 1.6), roughness: .38, clearcoat: .3 }, 0x7d5630),
    led: new THREE.MeshBasicMaterial({ color: new THREE.Color(.35, 1.5, .5) }),
    plaster: solid({ color: 0xe9e4da, bumpMap: limeB, bumpScale: .12, roughness: .92 }),
    paint: solid({ color: 0xa9b4bb, roughness: .55, metalness: .2 }),
    oak: solid({ map: tex(oak, 1.5), roughness: .5, clearcoat: .15, clearcoatRoughness: .4 }, 0x7d5630),
    slats: solid({ map: tex(oak, 2.2), roughness: .62 }, 0x7d5630),
    dark: solid({ color: 0x17181b, roughness: .8 }),
    carbon: solid({ color: 0xc9cccf, metalness: .55, roughness: .34, clearcoat: 1, clearcoatRoughness: .08 }, 0x0f8b74),
    soffit: solid({ color: 0xe6e5e1, metalness: .1, roughness: .3, clearcoat: .8, clearcoatRoughness: .14 }, 0x0f8b74),
    steel: solid({ color: 0xc4c7ca, metalness: 1, roughness: .24 }),
    steelIn: solid({ color: 0xc4c7ca, metalness: 1, roughness: .24 }),
    silicone: solid({ color: 0x9aa3a5, roughness: .5 }),
    leather: solid({ color: 0xa27a57, roughness: .46, bumpMap: tex(leather, .22, false), bumpScale: .5, }, 0x7a4826),
    table: solid({ map: tex(oak, 1.2), roughness: .4, clearcoat: .3 }, 0x7d5630),
    bark: new THREE.MeshStandardMaterial({ color: 0x5d5145, roughness: 1 }),
    leaves: new THREE.MeshStandardMaterial({ map: (() => { const t = new THREE.CanvasTexture(leaf); t.colorSpace = THREE.SRGBColorSpace; return t; })(), alphaTest: .42, side: THREE.DoubleSide, roughness: .85 }),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.72, 1.42) }),
    glowIn: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.5, 1.2) }),
    conduit: new THREE.MeshStandardMaterial({ color: 0xc08a3e, metalness: .8, roughness: .4 }),
    device: new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 64, 64); g.addColorStop(0, '#e8a06a'); g.addColorStop(.5, '#5c8fb8'); g.addColorStop(1, '#173a5e'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }),
    screen: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  };
  M.asphalt.userData.lobby = M.concreteOut.userData.lobby = true; M.concreteOut.shadowSide = THREE.DoubleSide;
  for (const k of ['stone', 'stoneIn', 'floorIn', 'concrete', 'plaster', 'paint', 'steelIn', 'oak', 'slats', 'dark', 'leather', 'table', 'truckBox', 'truckCab', 'galv', 'jacket', 'cab', 'cabDark', 'teal', 'pumpBlue', 'pBlue', 'pGreen', 'copper', 'red', 'yellow', 'valve', 'rubber', 'white', 'ceramic', 'chrome', 'tile', 'tileDark', 'counter', 'laminate']) M[k].userData.inside = true;
  M.floor.userData.lobby = M.steel.userData.lobby = M.soffit.userData.lobby = true;
  const glass = (tint, lo, hi) => {
    const g = new THREE.MeshPhysicalMaterial({ color: tint, roughness: .02, metalness: 0, ior: 1.52, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.25, specularIntensity: 1 });
    g.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular*=.1;').replace('#include <opaque_fragment>', `float fz=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),3.5);diffuseColor.a=mix(${lo},${hi},fz);\n#include <opaque_fragment>`); };
    g.customProgramCacheKey = () => 'glass' + lo + hi; return g;
  };
  M.glass = glass(0xdcebe8, '.055', '.72');
  M.glassIn = glass(0xd4e6e2, '.08', '.62'); M.glassIn.userData.inside = true;
  return M;
}

// X-ray: glowing silhouettes, brighter where a surface turns away from the camera.
// The same shader, with ordinary blending, marks the selected element.
export const xray = (color, k = 1, mark = false) => new THREE.ShaderMaterial({
  uniforms: { c: { value: new THREE.Color(color) }, k: { value: k } }, defines: mark ? { MARK: 1 } : {}, transparent: true, depthWrite: false, depthTest: false, clipping: true,
  side: mark ? THREE.FrontSide : THREE.DoubleSide, blending: mark ? THREE.NormalBlending : THREE.AdditiveBlending,
  vertexShader: `varying vec3 n,v;
#include <clipping_planes_pars_vertex>
void main(){vec4 p=vec4(position,1.);vec3 m=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;m=mat3(instanceMatrix)*m;
#endif
vec4 mvPosition=modelViewMatrix*p;v=-mvPosition.xyz;n=normalMatrix*m;gl_Position=projectionMatrix*mvPosition;
#include <clipping_planes_vertex>
}`,
  fragmentShader: `uniform vec3 c;uniform float k;varying vec3 n,v;
#include <clipping_planes_pars_fragment>
void main(){
#include <clipping_planes_fragment>
float f=1.-abs(dot(normalize(n),normalize(v)));
#ifdef MARK
gl_FragColor=vec4(c,k*(.16+.6*pow(f,2.)));
#else
gl_FragColor=vec4(c*k*(.006+.2*pow(f,3.)),1.);
#endif
}`,
});

// Systems view: solid colour, softly shaded, with pulses that travel the way the air, water or power goes
export const uFlow = { value: 0 };
export const flowing = color => new THREE.ShaderMaterial({
  uniforms: { c: { value: new THREE.Color(color) }, t: uFlow }, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 n,v;varying vec2 w;void main(){w=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader: `uniform vec3 c;uniform float t;varying vec3 n,v;varying vec2 w;void main(){float d=abs(dot(normalize(n),normalize(v)));vec3 q=c*(.3+.75*d);
    if(w.y>40.){float s=w.y>100.?-1.:1.,k=fract(w.x/3.2-s*t*.45);if(s<0.)k=1.-k;float b=smoothstep(.55,.95,k)*(1.-smoothstep(.95,1.,k));q=q*.62+(c*.5+.6)*b*(.35+.65*d);}
    gl_FragColor=vec4(q,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
});
