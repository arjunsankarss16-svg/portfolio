// Lounge and office furniture, safety equipment, information boards and the corridor services.
// None of it is on the filed drawings, so all of it is marked as estimated.
import * as THREE from 'three';
import { tile, SIGN } from './boards.js';
import { LOW, STAGE, CAT, PLANT, SLAB, CEIL, wallX } from './layout.js';
import { soffit } from './kit.js';
import { rng } from './geometry.js';

const PI = Math.PI, F = PLANT;
export function makeInterior(K, M, live, solids, benches) {
  const { box, rbox, cyl, ring, ball, tube, label, at, put } = K, r = rng(31); live.boards = []; live.uses ||= [];
  const sign = (k, w, x, y, z, lit) => put(lit ? 'signLit' : 'sign', tile(new THREE.PlaneGeometry(w, w / 2), SIGN.indexOf(k), 4, 3).translate(x, y, z));
  const seat = (x, z, ry, dy = 0) => { const [a, b, c] = K.world(x, 0, z); benches.push({ x: a, y: b + dy, z: c, ry }); };
  const stop = (x, z, q) => { const [a, b, c] = K.world(x, 0, z); solids.push([a, c, q, b]); };

  // ---- Furniture. Local axes: front faces +z ----
  const feet = (w, d, h = .12) => { for (const a of [-1, 1]) for (const b of [-1, 1]) cyl('steelIn', .014, h, a * w / 2, h / 2, b * d / 2, 'y', 10); };
  function sofa(x, y, z, ry, n = 3, m = 'leather') {
    at(x, y, z, ry, () => {
      const w = n * .66 + .36; feet(w - .2, .62); rbox(m, w, .16, .84, .05, 0, .2, 0, 0, 0, 0, 3); rbox(m, w - .1, .5, .2, .08, 0, .5, -.33, -.12, 0, 0, 4); for (const e of [-1, 1]) rbox(m, .17, .42, .84, .07, e * (w / 2 - .085), .4, 0, 0, 0, 0, 4);
      for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * .66; rbox(m, .645, .17, .64, .06, q, .36, .07, 0, 0, 0, 4); rbox(m, .63, .4, .17, .07, q, .63, -.2, -.2, 0, 0, 4); seat(q, .04, ry); } if (n > 1) rbox('fabric', .4, .36, .13, .06, -w / 2 + .42, .62, -.04, -.32, .25, .1, 4);
      for (let q = -w / 2 + .3; q <= w / 2 - .25; q += .45) stop(q, -.05, .5);
    });
  }
  const stem = (x0, y0, z0, a, L, bend, wd) => { const P = [], n = 6; for (let i = 0; i < n; i++) { const f = t => { const o = Math.sin(t * bend) / bend * L, h = (1 - Math.cos(t * bend)) / bend * L; return [x0 + Math.cos(a) * h, y0 + o, z0 + Math.sin(a) * h, wd * Math.sin(Math.min(1, t * 1.02) * PI) ** .7 + .004]; }, p = f(i / n), q = f((i + 1) / n), s = [-Math.sin(a), Math.cos(a)], v = (o, e) => [o[0] + s[0] * o[3] * e, o[1], o[2] + s[1] * o[3] * e]; P.push(...v(p, -1), ...v(p, 1), ...v(q, 1), ...v(p, -1), ...v(q, 1), ...v(q, -1)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); put('foliage', g); };
  function planter(x, y, z, h = 1.3) { at(x, y, z, 0, () => { K.lathe('white', [[0, 0], [.17, 0], [.21, .1], [.25, .44], [.255, .46], [.225, .46], [.215, .4], [0, .4]], 0, 0, 0, 1, 1, 30); cyl('soil', .216, .02, 0, .41, 0, 'y', 24); for (let i = 0; i < 26; i++) stem((r() - .5) * .18, .4, (r() - .5) * .18, i * 2.4 + r(), h * (.55 + r() * .5), .5 + r() * 1.25, .035 + r() * .03); stop(0, 0, .42); }); }
  function coffee(x, y, z, q = .46) { at(x, y, z, 0, () => { cyl('table', q, .035, 0, .39, 0, 'y', 48); cyl('steelIn', .03, .36, 0, .2, 0, 'y', 16); cyl('steelIn', q * .6, .014, 0, .008, 0, 'y', 36); rbox('white', .2, .012, .27, .003, -.14, .414, .05, 0, .3); rbox('pBlue', .19, .014, .25, .003, -.13, .427, .04, 0, .5); K.lathe('ceramic', [[0, 0], [.026, 0], [.036, .07], [.032, .07], [.024, .01], [0, .01]], .17, .41, -.08, 1, 1, 20); cyl('ceramic', .06, .008, .17, .412, -.08, 'y', 24); stop(0, 0, q + .24); }); }
  // Task chair with arms, five-star base and castors
  function task(x, y, z, ry) { at(x, y, z, ry, () => { rbox('fabric', .5, .08, .48, .035, 0, .46, 0, 0, 0, 0, 4); rbox('fabric', .46, .5, .06, .028, 0, .82, -.25, -.12, 0, 0, 4); box('rubber', .07, .34, .03, 0, .6, -.27, -.1); cyl('steelIn', .026, .3, 0, .3, 0, 'y', 14); for (let i = 0; i < 5; i++) { const a = i * 1.2566; box('rubber', .3, .025, .045, Math.cos(a) * .15, .1, Math.sin(a) * .15, 0, -a); ball('rubber', .032, Math.cos(a) * .29, .035, Math.sin(a) * .29, 1, 1, .7, 10); } for (const e of [-1, 1]) { rbox('rubber', .055, .025, .26, .01, e * .28, .67, .02); box('steelIn', .02, .2, .03, e * .28, .56, -.02); } seat(0, .02, ry); }); }
  function desk(x, y, z, ry, w = 1.6) {
    at(x, y, z, ry, () => { K.unit('Desk', w, .76, .75, 0, false); rbox('table', w, .03, .75, .01, 0, .74, 0); for (const e of [-1, 1]) { box('cabDark', .05, .7, .05, e * (w / 2 - .08), .37, 0); box('cabDark', .06, .03, .66, e * (w / 2 - .08), .015, 0); } rbox('white', .4, .55, .5, .01, w / 2 - .34, .33, -.06); for (const q of [.2, .38, .54]) box('steelIn', .14, .012, .012, w / 2 - .34, q, .2);
      for (const e of [-.32, .3]) { rbox('rubber', .56, .34, .02, .006, e, 1.12, -.16, 0, -e * .5); put('gadget', tile(new THREE.PlaneGeometry(.54, .32), e < 0 ? 0 : 1, 2, 2).rotateY(-e * .5).translate(e, 1.12, -.148)); box('steelIn', .04, .22, .03, e, .87, -.18); rbox('steelIn', .2, .012, .15, .005, e, .762, -.17); } rbox('white', .4, .014, .13, .005, 0, .762, .12); rbox('white', .06, .022, .1, .01, .29, .766, .13); K.lathe('ceramic', [[0, 0], [.034, 0], [.038, .09], [.033, .09], [.03, .01], [0, .01]], -.6, .755, .1, 1, 1, 18); for (let q = -w / 2 + .3; q < w / 2; q += .5) stop(q, -.05, .5); });
    const a = Math.sin(ry), b = Math.cos(ry); task(x + a * .62, y, z + b * .62, ry + PI);
  }
  const lockers = (x, y, z, ry, n) => at(x, y, z, ry, () => { K.unit('Lockers', n * .4, 1.9, .5); for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * .4; rbox('cab', .395, 1.9, .5, .006, q, .95, 0); rbox(i % 3 ? 'white' : 'teal', .37, 1.8, .02, .005, q, .97, .255); for (let k = 0; k < 4; k++) box('rubber', .18, .01, .006, q, 1.66 + k * .03, .267); box('steelIn', .02, .11, .02, q + .13, 1.02, .272); } });
  const credenza = (x, y, z, ry, w) => at(x, y, z, ry, () => { K.unit('Cabinet', w, .78, .42); rbox('laminate', w, .7, .42, .008, 0, .43, 0); rbox('counter', w + .02, .025, .44, .005, 0, .79, 0); box('rubber', w - .1, .08, .36, 0, .04, 0); const n = Math.round(w / .55); for (let i = 1; i < n; i++) box('rubber', .006, .66, .004, -w / 2 + i * w / n, .43, .211); cyl('chrome', .055, .22, -w * .3, .91, 0, 'y', 20); for (let i = 0; i < 4; i++) K.lathe('ceramic', [[0, 0], [.028, 0], [.036, .08], [.031, .08], [.025, .01], [0, .01]], -w * .3 + .2 + i * .1, .803, (i % 2) * .08 - .04, 1, 1, 16); });

  for (const s of [1, -1]) {
    const X = v => v * s;
    // Lounge in the exhibit space
    rbox('rug', 3.7, .014, 3.5, .005, X(7.9), LOW + .008, -.7); sofa(X(9.4), LOW, -.7, -s * PI / 2, 3); sofa(X(7.6), LOW, -2.35, 0, 1, 'fabric'); sofa(X(7.6), LOW, .95, PI, 1, 'fabric'); coffee(X(7.9), LOW, -.7); planter(X(9.6), LOW, -2.75, 1.5); planter(X(4.7), LOW, -17.2, 1.4);
    // Meeting rooms: cabinet, glass board, papers and glasses
    credenza(X(9.85), LOW, 22.6, s * PI / 2, 2.2); at(X(15.77), LOW, 21.6, -s * PI / 2, () => { rbox('white', 2.2, 1.1, .02, .008, 0, 1.5, .012); box('steelIn', 2.1, .02, .06, 0, .94, .04); for (const [q, m] of [[-.3, 'red'], [-.1, 'pBlue'], [.1, 'rubber']]) cyl(m, .009, .12, q, .96, .045, 'x', 8); for (let i = 0; i < 5; i++) box('pBlue', .5 - i * .06, .008, .002, -.5 + i * .02, 1.82 - i * .09, .023); ring('red', .16, .006, .4, 1.55, .024, 'z', 26); });
    for (const [x, z, n] of [[12.7, 22.6, 4], [7.2, 22.9, 3]]) for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const q = z + (i - (n - 1) / 2) * .92; box('white', .2, .004, .28, X(x) + e * .38, LOW + .766, q); if (i % 2) cyl('rubber', .004, .14, X(x) + e * .24, LOW + .77, q, 'z', 6); K.lathe('ceramic', [[0, 0], [.028, 0], [.034, .09], [.03, .09], [.025, .01], [0, .01]], X(x) + e * .3, LOW + .764, q + .2, 1, 1, 14); } planter(X(15.3), LOW, 26.2, 1.2);
    // Upper support offices
    desk(X(3.4), CAT, 21.4, PI); desk(X(3.4), CAT, 24.9, PI); desk(X(5.5), CAT, 28.9, -s * PI / 2); planter(X(6.4), CAT, 21.2, 1.1); lockers(X(1.6), CAT, 30.5, PI, 6);
    // Crew rooms beside the auditorium
    lockers(X(18.6), LOW, -53.62, PI, 7); at(X(17.4), LOW, -61.6, 0, () => { K.unit('Crew table', 1.7, .74, .85, 0, false); rbox('table', 1.7, .035, .85, .015, 0, .73, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl('steelIn', .02, .71, a * .75, .355, b * .34, 'y', 12); for (const q of [-.5, 0, .5]) stop(q, 0, .5); }); for (const e of [-1, 1]) for (const q of [-.42, .42]) task(X(17.4) + q, LOW, -61.6 + e * .72, e > 0 ? PI : 0); planter(X(20.6), LOW, -59.7, 1);
  }

  // ---- Safety. Local axes: on a wall, facing +z ----
  const F_ = f => K.wrap('fire', f);
  const bare = F_(() => { cyl('red', .08, .46, 0, .95, .12, 'y', 22); ball('red', .08, 0, 1.18, .12, 1, .6); box('white', .1, .16, .004, 0, .97, .2); cyl('valve', .022, .08, 0, 1.26, .12, 'y', 10); box('valve', .03, .02, .17, 0, 1.32, .15); box('rubber', .025, .018, .14, 0, 1.285, .16); cyl('white', .018, .012, .03, 1.27, .13, 'x', 12); tube('rubber', [[-.02, 1.27, .12], [-.13, 1.27, .12], [-.13, .86, .12]], .011, .06, 8); box('steelIn', .06, .3, .02, 0, 1, .01); }), extinguisher = F_(() => { bare(); box('steelIn', .19, .025, .1, 0, .86, .07); sign('ext', .34, 0, 1.72, .008); });
  const hose = F_(() => { rbox('red', .8, .9, .22, .012, 0, 1.25, .11); box('cabDark', .66, .66, .01, 0, 1.3, .222); ring('white', .22, .035, 0, 1.3, .222, 'z', 30); ring('white', .14, .035, 0, 1.3, .222, 'z', 26); cyl('red', .06, .03, 0, 1.3, .235, 'z', 18); box('steelIn', .7, .012, .02, 0, 1.64, .226); box('steelIn', .7, .012, .02, 0, .96, .226); box('chrome', .02, .13, .03, .35, 1.28, .235); label('FIRE HOSE', .4, .05, 0, .87, .223); sign('hose', .34, 0, 1.92, .008); });
  const callPoint = F_(() => { rbox('red', .1, .1, .045, .008, 0, 1.2, .022); box('white', .066, .05, .004, 0, 1.2, .046); cyl('rubber', .011, .004, 0, 1.2, .049, 'z', 12); sign('call', .26, 0, 1.42, .008); cyl('red', .055, .07, 0, 2.35, .035, 'z', 20); ball('white', .035, 0, 2.35, .08, 1, 1, .6, 12); });
  const aid = () => { rbox('white', .42, .5, .16, .015, -.3, 1.35, .08); box('pGreen', .16, .05, .004, -.3, 1.4, .162); box('pGreen', .05, .16, .004, -.3, 1.4, .162); label('FIRST AID', .3, .038, -.3, 1.19, .162); rbox('white', .4, .5, .18, .015, .3, 1.35, .09); box('cabDark', .3, .3, .006, .3, 1.4, .181); rbox('yellow', .2, .16, .02, .01, .3, 1.38, .185); label('AED', .3, .038, .3, 1.17, .182); sign('aid', .34, 0, 1.9, .008); };
  const panel = F_(() => { rbox('red', .7, .9, .16, .012, 0, 1.45, .08); box('device', .24, .14, .004, -.14, 1.66, .162); for (let i = 0; i < 12; i++) cyl(i % 5 ? 'led' : 'yellow', .009, .008, .1 + (i % 4) * .055, 1.7 - (i / 4 | 0) * .05, .162, 'z', 8); for (let i = 0; i < 12; i++) rbox('white', .05, .035, .01, .004, -.22 + (i % 4) * .08, 1.48 - (i / 4 | 0) * .06, .163); cyl('steelIn', .018, .012, .24, 1.4, .163, 'z', 12); label('ALARM PANEL', .5, .063, 0, 1.13, .162); });
  const exitSign = (x, y, z, ry, top) => at(x, y, z, ry, () => { K.use('light'); rbox('white', .5, .26, .05, .01, 0, 0, 0); sign('exit', .46, 0, 0, .027, true); put('signLit', tile(new THREE.PlaneGeometry(.46, .23), 0, 4, 3).rotateY(PI).translate(0, 0, -.027)); if (top !== undefined) { const [a, , c] = K.world(0, 0, 0); cyl('steelIn', .008, top - y - .13, 0, .13 + (top - y - .13) / 2, 0, 'y', 8); K.reg.rods.push({ x: a, z: c, y0: y + .13, y1: top, own: 'exit sign' }); } K.use(); });
  const detector = F_((x, y, z) => { cyl('white', .055, .022, x, y - .011, z, 'y', 22); cyl('white', .042, .025, x, y - .034, z, 'y', 22, .05); cyl('red', .005, .008, x + .025, y - .047, z, 'y', 6); });
  const twin = K.wrap('light', () => { rbox('white', .3, .1, .08, .015, 0, 2.5, .04); for (const e of [-1, 1]) { cyl('white', .05, .06, e * .1, 2.6, .07, 'z', 16); cyl('led', .006, .006, .02, 2.5, .081, 'z', 6); } });
  live.exitSign = exitSign; live.safety = { extinguisher, bare, hose, callPoint, aid, twin }; live.mounts = [];
  for (const s of [1, -1]) {
    const X = v => v * s, wall = (z, f, y = LOW, x = 23.9) => { live.mounts.push({ name: 'corridor', x: X(x), z, w: f === aid ? 1.1 : .85, y0: y + .7, y1: y + 2.7, nx: -s, nz: 0, off: 0 }); at(X(x), y, z, -s * PI / 2, f); };
    for (const z of [-41, -5.2, 17.4, -57.4]) wall(z, extinguisher); for (const z of [-11.6, 21.4, -49.6]) wall(z, hose); for (const z of [-2.2, 26, -44, -60.4]) wall(z, callPoint); wall(3.4, aid); for (const z of [-14.6, 5.6, 29.6, -52]) wall(z, twin);
    for (const z of [-12.6, 5.6, 23.6, -37, -58]) exitSign(X(22.7), LOW + 2.62, z, 0, SLAB); for (const z of [-21, -3.5, 15.4, 31.5, -40, -56.6]) detector(X(22.62), SLAB, z);
    for (const [x, z] of [[12.7, 19.6], [7.2, 20.2], [2.2, 24], [19.8, 24.4], [6, 29], [17.5, 18]]) detector(X(x), CAT - .2, z); for (const [x, z] of [[11.4, 25.2], [6, 25.4], [3.8, 27.4], [20.6, 21]]) K.head(X(x), CAT - .26, z); for (const [x, z] of [[19.6, -26.4], [3.4, 29.4], [19.4, 9.2], [20.4, -69]]) detector(X(x), SLAB, z);
    for (const [x, z] of [[17, -43.8], [16.9, -66], [12, -36.4], [12, -83.9], [5.4, -92], [20.6, -80]]) detector(X(x), soffit(X(x), z), z);
    // Exhibit space ceiling
    for (const [x, z] of [[4, -3], [4, 6], [9, -8]]) { K.head(X(x), CEIL - .06, z); detector(X(x + 1.4), CEIL, z + 1.2); }
    // Plant level: exits, extinguishers and signs
    exitSign(X(16.52), F + 2.62, -84.5, -s * PI / 2); at(X(16.58), F, -83.35, -s * PI / 2, callPoint); at(X(23.9), F, -66.2, -s * PI / 2, extinguisher); at(X(23.9), F, -43.1, -s * PI / 2, hose); at(X(23.9), F, -51.4, -s * PI / 2, () => sign('ears', .5, 0, 1.9, .008)); for (const z of [-75.2, -69.6]) at(X(23.9), F, z, -s * PI / 2, () => sign('volt', .4, 0, 2.5, .008)); planter(X(5.6), 0, -13.6, 1.4);
  }
  live.mounts.push({ name: 'alarm panel', x: 23.9, z: -17.6, w: .75, y0: LOW + .9, y1: LOW + 2, nx: -1, nz: 0, off: 0 }); wallN(-17.6, panel); function wallN(z, f, s = 1) { at(23.9 * s, LOW, z, -s * PI / 2, f); }
  // Lighting control panels for the two large rooms, in the passage between them
  for (const s of [1, -1]) for (const [x, z, zone] of [[7.55, -21, 2], [7.6, -32.6, 3]]) { at(x * s, LOW, z, -s * PI / 2, () => { K.use('light'); rbox('cabDark', .26, .18, .02, .008, 0, 1.25, .012); for (let i = 0; i < 4; i++) rbox('white', .045, .1, .012, .004, -.085 + i * .057, 1.25, .026); cyl('led', .005, .004, .11, 1.32, .024, 'z', 8); K.use(); }); live.switches.push({ x: (x - .6) * s, y: LOW, z, zone }); }
  live.uses.push({ x: 23.1, y: LOW, z: -17.6, r: 1.1, t: 'Test the fire alarm', snd: 'alarm' });

  // ---- Information boards: on a wall, or on a stand ----
  function board(id, x, y, z, ry, stand) {
    at(x, y, z, ry, () => { const w = 1.5, h = .94; if (stand) { K.unit('Board ' + id, w + .1, 1.95, .16); for (const e of [-1, 1]) { rbox('cabDark', .06, 2, .05, .01, e * (w / 2 + .02), 1, 0); rbox('cabDark', .09, .03, .5, .01, e * (w / 2 + .02), .015, 0); } } rbox('cabDark', w + .05, h + .05, .04, .008, 0, 1.45, stand ? 0 : .02); put('bd_' + id, new THREE.PlaneGeometry(w, h).translate(0, 1.45, stand ? .022 : .042)); if (stand) put('bd_' + id, new THREE.PlaneGeometry(w, h).rotateY(PI).translate(0, 1.45, -.022)); });
    if (!stand) live.mounts.push({ name: 'board', x, z, w: 1.55, y0: y + .9, y1: y + 2, nx: Math.sin(ry), nz: Math.cos(ry), off: 0 });
    live.boards.push({ id, x: x + Math.sin(ry) * (stand ? 0 : .2), y, z: z + Math.cos(ry) * (stand ? 0 : .2) });
  }
  K.flush('RM-01');
  board('guide', -.6, 0, 15.2, 0, true); board('roof', 6.4, 0, -14, Math.atan2(-6.4, 14), true); K.flush('FF-01');
  for (const s of [1, -1]) { board('fire', 23.9 * s, LOW, -20, -s * PI / 2); board('light', 23.9 * s, LOW, 8.4, -s * PI / 2); board('evac', 23.9 * s, LOW, 12.6, -s * PI / 2); board('comms', 23.9 * s, LOW, -24.4, -s * PI / 2); } board('guide', -4.7, LOW, -11.4, .4, true);
  board('air', 16.3, F, -51.9, 0, true); board('cooling', 21.2, F, -61.6, -PI / 2, true); board('hot', 9.4, F, -81.6, -PI / 2, true); board('water', 16.5, F, -31.9, PI, true); board('power', 18.4, F, -69, .5, true);

  // ---- Corridor services: supply and return mains, sprinkler line, cable ladder, cold water ----
  for (const s of [1, -1]) {
    const X = v => v * s, n = s > 0 ? ' north' : ' south', y = LOW + 4.6, near = p => Math.abs(p[2] - 23) < .5 || Math.abs(p[2] + 24.62) < .6;
    K.duct('Corridor supply riser' + n, [[X(21.35), CAT + 2.75, 23], [X(23.2), CAT + 2.75, 23], [X(23.2), y + .2, 23]], .7, .4, { top: SLAB }); K.duct('Corridor supply' + n, [[X(23.2), y, 31.4], [X(23.2), y, -62]], .7, .45, { top: SLAB, skip: near }); K.duct('Corridor return' + n, [[X(21.95), y, 31.4], [X(21.95), y, -62]], .7, .45, { top: SLAB, skip: near });
    for (let z = -59; z < 31; z += 4.5) { box('white', .5, .02, .2, X(23.2), y - .236, z); for (let k = -2; k <= 2; k++) box('cabDark', .44, .006, .018, X(23.2), y - .249, z + k * .035); box('white', .5, .02, .3, X(21.95), y - .236, z + 2); for (let k = -4; k <= 4; k++) box('cabDark', .44, .006, .014, X(21.95), y - .249, z + 2 + k * .03); }
    for (const z of [-30, 2.4]) for (const x of [23.2, 21.95]) { box('cabDark', .16, .16, .3, X(x + (x > 23 ? -.44 : .44)), y, z); box('red', .02, .02, .2, X(x + (x > 23 ? -.53 : .53)), y, z); }
    K.duct('Meeting room supply' + n, [[X(23.05), y - .1, 19.8], [X(23.05), LOW + 3.55, 19.8], [X(5.6), LOW + 3.55, 19.8]], .5, .24, { top: CAT - .2, skip: p => Math.abs(p[0]) > 21 });
    for (const x of [13.8, 11.4, 7.2]) { box('white', .6, .025, .6, X(x), LOW + 3.4, 19.8); for (const q of [.5, .36, .22]) box(q === .36 ? 'white' : 'cabDark', q, .012, q, X(x), LOW + 3.39 - (.5 - q) * .05, 19.8); }
    K.pipe('Corridor fire main' + n, [[X(22.55), LOW + 3.95, 31.4], [X(22.55), LOW + 3.95, -62]], .05, 'red', { top: SLAB, step: 3.1, label: 'FIRE MAIN' }); for (let z = -60.5; z < 31; z += 3.05) K.head(X(22.55), LOW + 3.83, z);
    K.as('power', () => live.ladder('Corridor ladder' + n, [X(23.6), LOW + 3.96, -62], [X(23.6), LOW + 3.96, 31.4], .26, { wall: s }));
    // Cold water: booster set on the plant level, up through the slab, along the corridor to the restrooms
    K.use('water'); at(X(22), F, -35, s > 0 ? 0 : PI, () => { K.unit('Booster pumps', 1.5, 1.3, 1.1); box('concrete', 1.7, .1, 1.3, 0, .05, 0); box('cabDark', 1.5, .08, 1, 0, .15, 0); for (const q of [-.42, .06]) { cyl('pumpBlue', .13, .22, q, .3, 0, 'y', 22); cyl('steelIn', .09, .5, q, .64, 0, 'y', 22); cyl('pumpBlue', .115, .34, q, 1.06, 0, 'y', 22); for (let i = 0; i < 12; i++) box('pumpBlue', .012, .3, .02, q + Math.cos(i * .5236) * .12, 1.06, Math.sin(i * .5236) * .12, 0, -i * .5236); for (const e of [-1, 1]) { cyl('copper', .035, .36, q, .3, e * .28, 'z', 12); K.valve(q, .3, e * .3, .035, 'z', 'y', 1); } } for (const e of [-1, 1]) cyl('copper', .05, 1.3, 0, .3, e * .46, 'x', 16); ball('pBlue', .17, .5, .6, .1, 1, 1.4); cyl('steelIn', .03, .2, .5, .3, .1, 'y', 10); K.gauge(-.15, .52, .46); label('BOOSTER PUMPS', .5, .063, -.1, .16, .505); });
    K.pipe('Cold water riser' + n, [[X(22.5), F + .3, -34.54], [X(23.7), F + .3, -34.54], [X(23.7), LOW + 3.2, -34.54], [X(23.7), LOW + 3.2, -26.5], [X(15.3), LOW + 3.2, -26.5], [X(15.3), LOW + 3.2, -14.3]], .035, 'copper', { hang: false, flange: 0, label: 'COLD WATER' }); K.floorHole(X(23.7), LOW, -34.54, .035, .5);
    for (let z = -33.6; z < -27; z += 1.6) box('steelIn', .2, .03, .04, X(23.8), LOW + 3.155, z); for (let z = -25.4; z < -14; z += 1.9) box('steelIn', .3, .03, .04, X(15.17), LOW + 3.155, z); for (const x of [16.8, 19]) { K.rod(X(x), -26.5, LOW + 3.23, SLAB, .006, 'Cold water riser' + n); } for (let q = F + 1; q < LOW - 1; q += 1.8) box('steelIn', .2, .04, .05, X(23.8), q, -34.54);
    K.pipe('Drain' + n, [[X(15.12), LOW + .55, -26.6], [X(15.12), LOW + .4, -14.3]], .055, 'valve', { hang: false, flange: 0, sys: 'water', label: 'DRAIN' });
    at(X(18.6), F, -32.9, 0, () => { K.unit('Sump pumps', 1.4, 1, 1.2); box('concrete', 1.6, .12, 1.4, 0, .06, 0); box('steelIn', 1.3, .02, 1.1, 0, .13, 0); for (const q of [-.35, .35]) { cyl('pumpBlue', .15, .42, q, .36, 0, 'y', 22); cyl('cabDark', .17, .05, q, .6, 0, 'y', 22); ball('pumpBlue', .15, q, .62, 0, 1, .4); cyl('valve', .055, .5, q, .4, .25, 'y', 14); } cyl('valve', .055, .9, 0, .66, .25, 'x', 14); label('SUMP PUMPS', .5, .063, 0, .07, -.705, PI); }); K.pipe('Sewer' + n, [[X(18.6), F + .66, -32.65], [X(18.6), F + 3.6, -32.65], [X(24.8), F + 3.6, -32.65]], .055, 'valve', { flange: 0, sys: 'water', label: 'DRAIN', top: LOW - .45, step: 2.4 }); K.use();
    // Sprinkler branches in the chiller halls
    for (const z of [-61.45, -57, -52.6, -48.1]) { const x1 = Math.max(15.8, wallX(z) + 1.2); K.pipe('Fire branch' + z + n, [[X(20.2), F + 7.9, z], [X(x1), F + 7.9, z]], .03, 'red', { flange: 0, step: 2.2 }); for (const x of [x1 + .15, (x1 + 20.2) / 2 + .4]) K.head(X(x), F + 7.8, z); }
  }
  // Building management panel in the north hall
  at(23.9, F, -47.4, -PI / 2, () => { K.use('power'); rbox('white', .9, 1.2, .24, .015, 0, 1.45, .12); put('gadget', tile(new THREE.PlaneGeometry(.5, .32), 1, 2, 2).translate(0, 1.72, .243)); for (let i = 0; i < 8; i++) cyl(i % 3 ? 'led' : 'yellow', .012, .01, -.28 + i * .08, 1.46, .243, 'z', 10); box('chrome', .02, .14, .03, .38, 1.3, .25); label('BMS PANEL', .5, .063, 0, 1.2, .242); K.use(); });
  K.flush('PL-01');
}
