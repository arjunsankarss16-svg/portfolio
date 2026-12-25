// Sky, hill, trees, grass and the ring building in the distance.
import * as THREE from 'three';
import { Quads, rng, merge, D } from './geometry.js';
import { shapeGround, inRamp, nearRoad, NORTH, SOUTH, ROAD, LINK, Z0, Z1 } from './ramp.js';

export const height = (x, z) => {
  const zz = z < 0 ? z * .5 : z, e = Math.hypot(x, zz), t = Math.min(1, Math.max(0, (e - 31) / 95)), s = t * t * (3 - 2 * t);
  return shapeGround(-6.2 * s + 7.2 * Math.exp(-(((z + 76) / 25) ** 2) - ((x / 40) ** 2)) * Math.min(1, Math.max(0, (e - 13) / 10)) + Math.min(1, Math.max(0, (e - 34) / 40)) * (Math.sin(x * .045 + 1) * Math.cos(z * .038) * .8), x, z);
};
const GLSL_H = `float hgt(vec2 p){float zz=p.y<0.?p.y*.5:p.y,e=length(vec2(p.x,zz)),s=smoothstep(31.,126.,e);return -6.2*s+7.2*exp(-pow(abs(p.y+76.)/25.,2.)-pow(abs(p.x)/40.,2.))*clamp((e-13.)/10.,0.,1.)+clamp((e-34.)/40.,0.,1.)*(sin(p.x*.045+1.)*cos(p.y*.038)*.8);}`;
const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}`;
export const pathX = z => 9 * Math.sin((z - 24) * .028);

export const SKIES = {
  dawn: { top: 0x5f7fae, mid: 0xb9c4d6, low: 0xf6cfa8, ground: 0x8d8a78, el: 9, az: 52, sun: 0xffc793, int: 2.6, env: .8, lamp: .55, cloud: 0xffdcc4, stars: 0, exp: 1 },
  day: { top: 0x1f5dad, mid: 0x5c9ad8, low: 0xc3dcec, ground: 0x7d8466, el: 47, az: 38, sun: 0xfff2df, int: 3.7, env: .85, lamp: .4, cloud: 0xffffff, stars: 0, exp: .92 },
  sunset: { top: 0x3b4a78, mid: 0xb39c9e, low: 0xffb87e, ground: 0x7a6d62, el: 11, az: 78, sun: 0xffa566, int: 3.4, env: 1.25, lamp: .8, cloud: 0xffa98a, stars: 0, exp: 1.02 },
  night: { top: 0x060b1a, mid: 0x0d1730, low: 0x22314f, ground: 0x10141c, el: 38, az: 60, sun: 0x9db8ff, int: .8, env: 1.1, lamp: 1.6, cloud: 0x1a2440, stars: 1, exp: 1.12 },
};

export function makeSky() {
  const u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, ground: { value: new THREE.Color() }, cloud: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sunD: { value: new THREE.Vector3(0, 1, 0) }, stars: { value: 0 }, studio: { value: 0 }, sA: { value: new THREE.Color(0xf7f4ee) }, sB: { value: new THREE.Color(0xd9d5cb) }, disc: { value: 1 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,low,ground,cloud,sunC,sunD,sA,sB;uniform float stars,studio,disc;${NOISE}
void main(){vec3 r=normalize(d);float y=r.y;vec3 c=mix(low,mid,smoothstep(0.,.2,y));c=mix(c,top,smoothstep(.12,.75,y));
float s=max(dot(r,sunD),0.);c+=sunC*(.35*pow(s,7.)+.5*pow(s,90.))*(1.-.8*stars);
if(y>0.){vec2 q=r.xz/(y+.12);float k=smoothstep(.5,.86,fbm(q*1.15+3.))*smoothstep(.02,.22,y);c=mix(c,mix(cloud,cloud*.8+sunC*.2*pow(s,2.),.5),k*.62);
 vec2 g=floor(r.xz/(y+.3)*330.);float st=step(.998,h2(g))*stars*smoothstep(.05,.4,y);c+=st*vec3(.8,.85,1.)*h2(g+3.);}
float az=atan(r.z,r.x);float hill=.018+.035*fbm(vec2(az*3.,1.7))+.012*fbm(vec2(az*11.,5.));
c=mix(c,mix(mix(ground,low,.55),low,.25),smoothstep(hill+.0015,hill-.0015,y));
c=mix(c,ground,smoothstep(0.,-.12,y));
c+=disc*sunC*smoothstep(.99955,.9998,dot(r,sunD))*(9.-7.*stars);
vec3 S=mix(sB,sA,smoothstep(-.5,.55,y));c=mix(c,S,studio);gl_FragColor=vec4(c,1.);}`,
  }));
  m.renderOrder = -10; m.frustumCulled = false; m.userData.u = u;
  return m;
}

export function makeTerrain() {
  // Polar grid with a hole where the paving starts.
  const R = [26]; while (R[R.length - 1] < 700) R.push(R[R.length - 1] * 1.045 + .25);
  const n = 192, p = [], idx = [];
  R.forEach(r => { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a); p.push(x, height(x, z), z); } });
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, envMapIntensity: .8 }), glow = { value: 0 }; m.userData.glow = glow;
  m.onBeforeCompile = s => {
    s.uniforms.glow = glow; const v2 = L => L.map(p => new THREE.Vector2(...p)), seg = (L, n) => `for(int i=0;i<${L.length - 1};i++){vec2 a=${n}[i],b=${n}[i+1]-a,q=wp.xz-a;rd=min(rd,length(q-b*clamp(dot(q,b)/dot(b,b),0.,1.)));}`, edge = (L, n) => `for(int i=0;i<${L.length - 1};i++){if(wp.z>=${n}[i].x&&wp.z<=${n}[i+1].x)${n}x=mix(${n}[i].y,${n}[i+1].y,(wp.z-${n}[i].x)/(${n}[i+1].x-${n}[i].x));}`; Object.assign(s.uniforms, { rN: { value: v2(NORTH) }, rS: { value: v2(SOUTH) }, rR: { value: v2(ROAD) }, rL: { value: v2(LINK) } });
    s.vertexShader = 'varying vec3 wp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position;');
    s.fragmentShader = `uniform float glow;uniform vec2 rN[${NORTH.length}],rS[${SOUTH.length}],rR[${ROAD.length}],rL[${LINK.length}];varying vec3 wp;${NOISE}\n` + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.55)*glow*exp((26.-length(wp.xz))/8.);').replace('#include <color_fragment>', `
if(wp.x<-45.&&wp.z>${Z0.toFixed(1)}&&wp.z<${Z1.toFixed(1)}){float rNx=-999.,rSx=999.;${edge(NORTH, 'rN')}${edge(SOUTH, 'rS')}if(wp.x<rNx+.2&&wp.x>rSx-.2)discard;}
float rd=99.;if(wp.x<-45.){${seg(ROAD, 'rR')}${seg(LINK, 'rL')}}
float a1=fbm(wp.xz*.06),a2=fbm(wp.xz*.7),a3=ns(wp.xz*9.);vec3 G=mix(vec3(.085,.135,.035),vec3(.2,.215,.075),smoothstep(.3,.7,a1));G*=.72+.42*a2+.22*a3;
float w=2.1,pd=abs(wp.x-9.*sin((wp.z-24.)*.028));float on=smoothstep(w+.12,w,pd)*step(20.,wp.z);vec3 P=vec3(.52,.485,.42)*(.9+.12*a3+.1*a2);
G=mix(G,G*.6,smoothstep(w+.8,w+.1,pd)*step(20.,wp.z));diffuseColor.rgb=mix(G,P,on);vec3 K=mix(vec3(.5,.48,.44),vec3(.085,.088,.092)*(.85+.3*a3),smoothstep(3.75,3.65,rd));diffuseColor.rgb=mix(diffuseColor.rgb,K,smoothstep(4.02,3.95,rd));`);
  };
  const t = new THREE.Mesh(g, m); t.receiveShadow = true; return t;
}

export function makeTrees(M) {
  const grp = new THREE.Group(), r = rng(11), spots = [];
  for (let i = 0; i < 4000 && spots.length < 96; i++) {
    const a = r() * 6.2832, d = 37 + Math.pow(r(), 1.5) * 170, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (z > 20 && Math.abs(x - pathX(z)) < 8.5 || inRamp(x, z, 5) || nearRoad(x, z, 8)) continue;
    if (x > 18 && z > 6 && d < 92 && Math.abs(a - .85) < .5) continue;          // keeps the main view open
    if (d < 215 && Math.abs(a - .785) < .16) continue;
    if (Math.hypot(x, z) < 62 && r() < .45) continue;
    if (spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 7.5)) continue;
    spots.push([x, z]);
  }
  for (let v = 0; v < 3; v++) {
    const q = rng(31 + v), wood = [], P = [], N = [], U = [], H = 5.2 + v * .9;
    const limb = (a, b, r0, r1) => { const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r1, r0, d.length(), 7, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); wood.push(g); };
    const fork = new THREE.Vector3(q() * .5 - .25, H * .3, q() * .5 - .25); limb(new THREE.Vector3(0, -.6, 0), fork, .24, .17);
    for (let b = 0; b < 16; b++) {
      const a = b * 2.4, rad = b < 10 ? 1.7 + q() * 1.3 : .5 + q() * .9, c = new THREE.Vector3(Math.cos(a) * rad, b < 10 ? H * (.5 + q() * .22) : H * (.76 + q() * .18), Math.sin(a) * rad);
      limb(fork, c, .09, .025);
      for (let k = 0; k < 30; k++) {
        const o = new THREE.Vector3(q() - .5, (q() - .5) * .75, q() - .5).normalize().multiplyScalar(.5 + q() * .95), w = .5 + q() * .36;
        const e = new THREE.Euler(q() * 6, q() * 6, q() * 6), ctr = c.clone().add(o), nn = o.clone().normalize().add(new THREE.Vector3(c.x * .25, .55, c.z * .25)).normalize();
        const cs = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([x, y]) => new THREE.Vector3(x, y, 0).applyEuler(e).add(ctr));
        for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...cs[i].toArray()); N.push(...nn.toArray()); U.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const my = spots.filter((_, i) => i % 3 === v), a = new THREE.InstancedMesh(g, M.leaves, my.length), b = new THREE.InstancedMesh(merge(wood), M.bark, my.length), o = new THREE.Object3D(), c = new THREE.Color();
    my.forEach(([x, z], i) => { const s = .85 + r() * .65; o.position.set(x, height(x, z), z); o.rotation.y = r() * 6; o.scale.set(s * (.9 + r() * .25), s, s); o.updateMatrix(); a.setMatrixAt(i, o.matrix); b.setMatrixAt(i, o.matrix); a.setColorAt(i, c.setHSL(.2 + r() * .06, .18, .82 + r() * .16)); });
    a.castShadow = b.castShadow = a.receiveShadow = true; a.frustumCulled = b.frustumCulled = false; grp.add(a, b);
  }
  return grp;
}

export function makeGrass() {
  const r = rng(5), n = 74000, blade = [], N = [];
  for (let k = 0; k < 6; k++) { const a = r() * 6.28, c = Math.cos(a), s = Math.sin(a), d = r() * .13, ox = c * d, oz = s * d, h = .06 + r() * .075, l = .02 + r() * .05; blade.push(ox - s * .006, 0, oz + c * .006, ox + s * .006, 0, oz - c * .006, ox + c * l, h, oz + s * l); for (let i = 0; i < 3; i++) N.push(0, 1, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(blade, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 1, envMapIntensity: .8 }), n), o = new THREE.Object3D(), c = new THREE.Color();
  m.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };   // lit like the ground it grows from
  for (let i = 0; i < n; i++) {
    let x, z; do { const a = r() * 6.2832, d = 26.1 + Math.pow(r(), 1.35) * 36; x = Math.cos(a) * d; z = Math.sin(a) * d; } while (z > 20 && Math.abs(x - pathX(z)) < 2.3);
    o.position.set(x, height(x, z) - .005, z); o.rotation.set(0, r() * 6, 0); o.scale.setScalar(.7 + r() * .7); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.setRGB(.12 + r() * .1, .165 + r() * .08, .045 + r() * .03));
  }
  m.receiveShadow = true; m.frustumCulled = false; return m;
}

export function makeRing(M) {
  // The main campus ring, massing only.
  const cx = -455, cz = -250, y = -10, white = new Quads(), dark = new Quads();
  for (let f = 0; f < 4; f++) {
    white.sector({ r0: 222, r1: 262, a0: -70, a1: 130, y0: y + f * 4.6 + 3.9, y1: y + f * 4.6 + 4.5, n: 120, cx, cz });
    dark.sector({ r0: 226, r1: 258, a0: -70, a1: 130, y0: y + f * 4.6 - .1, y1: y + f * 4.6 + 3.9, n: 120, cx, cz });
  }
  white.sector({ r0: 219, r1: 265, a0: -70, a1: 130, y0: y + 18.3, y1: y + 18.9, n: 120, cx, cz });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(white.geo(), new THREE.MeshStandardMaterial({ color: 0xe9ebec, roughness: .5 })), new THREE.Mesh(dark.geo(), new THREE.MeshStandardMaterial({ color: 0x7f929c, metalness: .85, roughness: .16 })));
  g.userData.dark = g.children[1].material; return g;
}

// Same outline as the shader below: is a point on the cut line solid ground?
export function inSoil(x, y, z) {
  const r = Math.hypot(x, z), ax = Math.abs(x);
  if (y > (r < 26 ? -.5 : height(x, z)) || (r < 20.45 && y > -2)) return false;
  if (ax < 24.95 && y < -.86 && ((z < 34.2 && z > -31 && y > -9.85) || (z <= -31 && z > -98.4 && y > -19.2) || (z <= -98.4 && z > -112.4 && y > -16.5))) return false;
  return true;
}

// The vertical slab of ground shown behind the cut line in the section view.
export function makeEarth() {
  const g = new THREE.PlaneGeometry(1, 1); g.rotateY(Math.PI / 2); g.scale(1, 46, 260); g.translate(0, -11, -39);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, uniforms: { x: { value: 0 }, lum: { value: 1 } },
    vertexShader: 'varying vec2 q;uniform float x;void main(){q=position.zy;gl_Position=projectionMatrix*modelViewMatrix*vec4(x,position.y,position.z,1.);}',
    fragmentShader: `varying vec2 q;uniform float x,lum;${NOISE}${GLSL_H}
void main(){float z=q.x,y=q.y;vec2 p=vec2(x,z);float r=length(p),H=r<26.?0.:hgt(p);if(y>H)discard;
if(r<26.&&y>-.5)discard;if(r<20.45&&y>-2.)discard;
if(abs(x)<24.95&&y<-.86&&((z<34.2&&z>-31.&&y>-9.85)||(z<=-31.&&z>-98.4&&y>-19.2)||(z<=-98.4&&z>-112.4&&y>-16.5)))discard;
float d=H-y,b=fbm(vec2(z*.05,y*.35+x*.03));vec3 c=mix(vec3(.33,.25,.17),vec3(.47,.38,.28),smoothstep(.35,.65,b));c=mix(c,vec3(.55,.49,.4),smoothstep(7.,11.,d+b*4.)*.7);
c*=.86+.2*fbm(vec2(z,y*2.2)*.9)+.1*ns(vec2(z,y)*7.);float pb=ns(vec2(z,y*1.5)*2.6+40.);c=mix(c,c*1.28,smoothstep(.8,.9,pb)*smoothstep(1.5,3.,d));
c=mix(c,vec3(.17,.12,.07),smoothstep(.75,.35,d+b*.3));c=mix(c,vec3(.2,.27,.08),smoothstep(.14,.08,d)*step(26.,r));
float a=smoothstep(-31.,-23.,y+3.*b)*smoothstep(112.,88.,abs(z+39.));gl_FragColor=vec4(c*lum,a);}`,
  }));
  m.visible = false; m.frustumCulled = false; m.renderOrder = 1; return m;
}
