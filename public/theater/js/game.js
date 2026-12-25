// The walkthrough: a person you steer in third or first person, lift rides, seats, conversations.
import * as THREE from 'three';
import { height } from './landscape.js';
import { LOW, STAGE, LIFTS, DOORS, FAN, CROSS, rowY } from './layout.js';
import { outdoors, inRamp } from './ramp.js';
import { roomAt } from './plan.js';
import { step, landing, state as W, STOPS, TOUR, ENTRY } from './walk.js';
import { CAST, face } from './people.js';
import { roleName } from './roles.js';
import { zones, zoneOf, zoneName, toggle } from './zones.js';
import { D } from './geometry.js';

const $ = id => document.getElementById(id), V = (...a) => new THREE.Vector3(...a), ang = d => Math.atan2(Math.sin(d), Math.cos(d));

export function makeGame({ cam, cv, B, wake, refresh, moveWall, nextSlide, calm, pickCentre, sound, openCard, closeCard }) {
  const g = { on: false, people: null, me: null, cast: 0, pos: V(0, 0, 40), yaw: 0, camYaw: 0, pitch: -.08, dist: 3.3, first: false, speed: 0, sitting: null, ride: null, tour: false, tt: 0, near: null, up: 0, calls: [null, null] };
  const keys = new Set(), joy = { x: 0, y: 0 }, KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
  const ray = new THREE.Raycaster(), solidParts = ['FY-01', 'ST-01', 'ST-02', 'DW-01', 'DM-01', 'FL-01', 'AU-01', 'AU-03', 'AU-04', 'AU-05', 'RF-01', 'RM-01', 'RP-01', 'UP-01', 'RS-01', 'SH-01', 'BS-01', 'LD-01', 'PL-01']; const walls = solidParts.flatMap(id => B.parts[id].meshes.filter(m => !m.material.transparent && !m.isInstancedMesh));
  let dist = 3.3, lastDrag = 0, eyeY = 1.6, clock = 0;

  // Tour path
  const pts = TOUR.map(([x, z, y]) => V(x, y === null ? height(x, z) : y, z)), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); curve.arcLengthDivisions = 800; const LEN = curve.getLength();
  g.setTour = on => { if (on && g.tt >= 1) g.tt = 0; if (on) { stand(); g.ride = null; } g.tour = on; $('tour').textContent = on ? 'Pause tour' : g.tt > 0 && g.tt < 1 ? 'Resume tour' : 'Guided tour'; $('tour').setAttribute('aria-pressed', on); wake(); };

  g.setPeople = p => { g.people = p; g.setCast(g.cast); };
  g.setCast = i => { if (!g.people) return; g.cast = i % CAST.length; const old = g.me; g.me = new g.people.Person(g.cast); if (old) old.obj.removeFromParent(); g.people.root.parent.add(g.me.obj); g.me.play('idle'); g.me.obj.visible = g.on; wake(); };
  g.setFirst = f => { g.first = f; $('camBtn').textContent = f ? 'Third person' : 'First person'; wake(); };

  g.go = (x, z, y, look) => { stand(true); g.ride = null; g.setTour(false); g.pos.set(x, y, z); if (look) { g.camYaw = face(-(look[0] - x), -(look[1] - z)); g.yaw = g.camYaw + Math.PI; } g.pitch = -.08; dist = .8; g.speed = 0; clock = 0; refresh(); wake(); };
  g.stop = i => { const s = STOPS[i]; if (s.open) moveWall(1, true); g.go(s.p[0], s.p[1], s.y === null ? height(...s.p) : s.y, s.look); };
  g.enter = () => { g.on = true; if (g.me) g.me.obj.visible = true; cam.fov = 58; cam.near = .12; cam.updateProjectionMatrix(); };
  g.leave = () => { g.on = false; keys.clear(); if (g.me) g.me.obj.visible = false; if (document.pointerLockElement) document.exitPointerLock(); $('prompt').hidden = true; $('lightBtn').hidden = true; $('bubble').hidden = true; g.say = null; sound.hush(); sound.level(0, 0); };

  // Lifts. calls[k]: { from, to, t } while car k is moving
  const closest = (p, max) => { let k = -1, d = max; LIFTS.forEach((l, i) => { const q = Math.hypot(p.x - l.x, p.z - l.z); if (q < d) { d = q; k = i; } }); return k; };
  function sendLift(k, to, withMe) { if (g.calls[k]) return; const L = LIFTS[k]; g.calls[k] = { to, from: W.lift[k], t: 0, me: withMe ? g.pos.clone().sub(V(L.x, g.pos.y, L.z)) : null, yaw: g.yaw }; if (withMe) { g.ride = true; g.setTour(false); } if (g.on) sound.play('lift', withMe ? 1 : .5); wake(); }
  function liftStep(dt) {
    LIFTS.forEach((L, k) => {
      const c = g.calls[k], near = g.on && Math.hypot(g.pos.x - L.x, g.pos.z - L.z) < 3.4, dr = W.door[k];
      for (const l of [0, 1]) { const y = l ? 0 : LOW, open = !c && W.lift[k] === l && near && Math.abs(g.pos.y - y) < 1.5 ? 1 : 0, d = dr[l]; if (d !== open) { dr[l] = Math.max(0, Math.min(1, d + Math.sign(open - d) * dt * 1.25)); B.live.door(k, l, dr[l] * dr[l] * (3 - 2 * dr[l])); wake(); } }
      if (!c || dr[0] > 0 || dr[1] > 0) return;
      c.t = Math.min(1, c.t + dt / (calm ? 2 : 8.5)); const e = c.t * c.t * (3 - 2 * c.t), v = c.from + (c.to - c.from) * e; W.lift[k] = v; B.live.lift(k, v);
      if (c.me) { const turn = -171 * D * (c.from - v) * L.turn, o = c.me.clone().applyAxisAngle(V(0, 1, 0), turn); g.pos.set(L.x + o.x, LOW * (1 - v), L.z + o.z); g.yaw = c.yaw + turn; g.camYaw += turn - (c.last || 0); c.last = turn; }
      wake(); if (c.t >= 1) { W.lift[k] = c.to; g.calls[k] = null; if (g.on) sound.play('ding', c.me ? 1 : .5); if (c.me) g.ride = null; refresh(); }
    });
  }
  g.sendLift = k => sendLift(k, W.lift[k] > .5 ? 0 : 1, false);

  // Doors: E opens and closes them; the glass entrance slides open for anyone nearby
  const nearDoor = () => { let b = null, bd = 1.5; for (const d of DOORS) if (Math.abs(d.y - g.pos.y) < .6) { const q = Math.hypot(d.x - g.pos.x, d.z - g.pos.z); if (q < bd) { bd = q; b = d; } } return b; };
  function doorStep(dt) {
    for (const d of DOORS) if (d.o !== d.want) { d.o = d.want > d.o ? Math.min(1, d.o + dt * 1.5) : Math.max(0, d.o - dt * 1.5); d.leaves.forEach(l => l.set()); wake(); }
    ENTRY.forEach((a, k) => { const x = Math.cos(a * D) * 20.5, z = Math.sin(a * D) * 20.5, by = p => p.y > -1.5 && Math.hypot(p.x - x, p.z - z) < 4.2, to = (g.on && by(g.pos)) || (g.people && g.people.crowd.some(q => q.curve && by(q.obj.position))) ? 1 : 0, v = W.entry[k]; if (v !== to) { W.entry[k] = to > v ? Math.min(1, v + dt * 1.1) : Math.max(0, v - dt * .7); const t = W.entry[k]; B.live.entry(k, t * t * (3 - 2 * t)); wake(); } });
  }

  // Sitting
  function sit(s) { if (s.row !== undefined) { g.camYaw = s.ry + Math.PI; g.pitch = -.1; } g.setTour(false); g.sitting = { s, from: g.pos.clone(), yaw0: g.yaw, t: 0, out: false }; g.speed = 0; s.taken = g; sound.play('sit'); }
  function stand(now) { const q = g.sitting; if (!q) return; if (now) { q.s.taken = null; g.pos.copy(q.from); g.sitting = null; } else if (!q.out) { q.out = true; q.t = 1 - q.t; } wake(); }

  // People: the nearest one with something to say. They greet you when you walk up, and tell you more when asked
  const nearest = max => { let b = null, bd = max; if (g.people) for (const q of g.people.crowd) if (q.role && q.obj.visible && Math.abs(q.obj.position.y - g.pos.y) < 1) { const d = q.obj.position.distanceTo(g.pos); if (d < bd) { bd = d; b = q; } } return b; };
  const hush = () => { if (g.say) { g.say = null; $('bubble').hidden = true; sound.hush(); } };
  function speakTo(q) {
    const lines = q.role.slice(1), n = q.n = q.heard === undefined ? 0 : (q.n + 1) % lines.length, line = lines[n], t = line.split(' ').length * .42 + 1.6, s = g.say = { q, t: t + 9 }; q.heard = clock; q.greet = t; $('bubble').innerHTML = '<b></b><span></span>'; $('bubble').firstChild.textContent = q.role[0]; $('bubble').lastChild.textContent = line;
    if (!sound.say(line, q.g === 'f', g.people.crowd.indexOf(q), { key: `${q.role.key}-${n}-${q.g}`, fail: () => { if (g.say === s) s.t = t; }, done: () => { if (g.say === s) s.t = 1.4; q.greet = .5; } })) s.t = t; wake();
  }
  g.speakTo = speakTo;
  function greetStep() {
    if (g.say) sound.near(Math.max(.25, Math.min(1, 1.25 - g.say.q.obj.position.distanceTo(g.pos) * .16)));
    if (g.say && g.say.q.obj.position.distanceTo(g.pos) > 5) hush(); if (g.say || g.tour || g.ride || g.sitting) return; const q = nearest(2.3); if (!q || q.quiet || q.role[0] === 'Visitor' || (q.heard !== undefined && clock - q.heard < 45) || roomAt(q.obj.position.x, q.obj.position.z, q.obj.position.y) !== roomAt(g.pos.x, g.pos.z, g.pos.y)) return; speakTo(q);
  }

  // What can be done from here?
  function options() {
    const p = g.pos; if (g.sitting) return { t: 'Stand up', f: () => stand() }; if (g.ride) return null;
    const k = closest(p, 3.4), lr = k < 0 ? 99 : Math.hypot(p.x - LIFTS[k].x, p.z - LIFTS[k].z), lvl = p.y > -4 ? 1 : 0;
    if (lr < .98 && !g.calls[k]) return lvl ? { t: 'Go down to the exhibit level', f: () => sendLift(k, 0, true) } : { t: 'Go up to the lobby', f: () => sendLift(k, 1, true) };
    if (k >= 0 && lr < 2.5 && W.lift[k] !== lvl && !g.calls[k] && Math.abs(p.y - (lvl ? 0 : LOW)) < 1) return { t: 'Call the lift', f: () => sendLift(k, lvl, false) };
    const who = nearest(1.95), again = who && g.say && g.say.q === who, talkTo = who && { t: `${again && who.role.length > 2 ? 'Ask' : 'Talk to'} the ${roleName(who.role[0])}${again && who.role.length > 2 ? ' for more' : ''}`, f: () => speakTo(who) }; const wd = who ? who.obj.position.distanceTo(p) : 9; if (wd < 1.65 && !B.live.benches.some(b => !b.taken && Math.abs(b.y - p.y) < .5 && Math.hypot(b.x - p.x, b.z - p.z) < Math.min(.75, wd))) return talkTo;
    if (B.live.truck.leg < 0 && !B.live.truck.away && p.z < -98 && Math.hypot(p.x - 2, p.z + 101.5) < 6) return { t: 'Send the truck out', f: () => B.live.truck.call() };
    const use = B.live.uses.find(u => Math.abs(u.y - p.y) < .6 && Math.abs(u.x - p.x) < u.r && Math.abs(u.z - p.z) < (u.along || u.r)); if (use) return { t: use.t, f: () => sound.play(use.snd) };
    const dr = nearDoor(); if (dr && !dr.locked && !(g.say && nearest(1.4))) return { t: dr.want ? 'Close the door' : 'Open the door', f: () => { const me = Math.abs((g.pos.x - dr.x) * -dr.uz + (g.pos.z - dr.z) * dr.ux); if (dr.want && me < .45) return; dr.want = dr.want ? 0 : 1; sound.play(dr.want ? 'door' : 'shut', dr.stall ? .5 : 1); } };
    if (who && wd >= 1.65) return talkTo;
    { let b = null, bd = 2.1; for (const o of B.live.boards) if (Math.abs(o.y - p.y) < .6) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } } if (b) return $('guide').hidden ? { t: 'Read the board', f: () => { sound.play('page'); openCard(b.id); } } : { t: 'Close the board', f: closeCard }; }
    if (p.y < -5) {
      const r = Math.hypot(p.x, p.z), e = Math.abs(Math.atan2(p.z, p.x) / D - 90); if (Math.abs(p.y - LOW) < .5 && p.z > 0 && (W.wall > .5 ? e < 54 && Math.abs(r - 12.6) < .9 : e < 50 && Math.abs(r - 12.9) < 1.5) && lr > 2.4) return { t: W.wall > .5 ? 'Close the wall' : 'Open the hidden area', f: () => moveWall(W.wall > .5 ? 0 : 1) };
      if (Math.abs(p.y - STAGE) < .4 && Math.hypot(p.x - 3.9, p.z + 65) < 1.4) return { t: 'Next slide', f: nextSlide };
      let best = null, bd = 1.25; for (const s of p.z < -37 && zoneOf(p) === 3 ? B.live.seatList : B.live.benches) if (!s.taken && Math.abs(s.y - p.y) < .5) { const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd) { bd = d; best = s; } } if (best) return { t: 'Sit down', f: () => sit(best) };
    }
    return null;
  }
  // Light switches: F, or the button beside the prompt
  const nearSwitch = () => { if (g.pos.y < -2) { let b = null, bd = 1.5; for (const q of B.live.switches) if (q.zone && Math.abs(q.y - g.pos.y) < .6) { const d = Math.hypot(q.x - g.pos.x, q.z - g.pos.z) + (q.zone === zoneOf(g.pos) ? 0 : .6); if (d < bd) { bd = d; b = q; } } return b; } return null; };
  g.flick = () => { if (!g.sw) return; sound.play('click'); toggle(g.sw.zone); wake(); };
  g.act = () => { if (g.near) { g.near.f(); wake(); } };

  // Input
  // Phones only allow sound after a finger lifts, so listen for that too
  for (const n of ['keydown', 'pointerdown', 'pointerup', 'click']) addEventListener(n, () => { if (g.on) sound.start(); });
  addEventListener('keydown', e => { if (!g.on || (e.target.matches && e.target.matches('input')) || e.ctrlKey || e.metaKey) return; if (e.code === 'KeyE' || e.code === 'Enter' && e.target === cv) { if (!e.repeat) g.act(); return; } if (e.code === 'KeyF') { if (!e.repeat) g.flick(); return; } if (e.code === 'KeyV') return g.setFirst(!g.first); if (e.code === 'KeyC') return g.setCast(g.cast + 1); const k = KEY[e.code]; if (!k) return; e.preventDefault(); if (k !== 'run') g.setTour(false); keys.add(k); wake(); });
  addEventListener('keyup', e => keys.delete(KEY[e.code])); addEventListener('blur', () => keys.clear());
  const turn = (dx, dy, k) => { g.camYaw -= dx * k; g.pitch = Math.max(-1.15, Math.min(1.1, g.pitch - dy * k)); lastDrag = clock; wake(); };
  let drag = null;
  cv.addEventListener('pointerdown', e => { if (!g.on) return; cv.focus({ preventScroll: true }); drag = [e.clientX, e.clientY, e.pointerId]; if (e.pointerType === 'mouse') { if (document.pointerLockElement === cv) return pickCentre(); try { const p = cv.requestPointerLock(); p && p.catch && p.catch(() => {}); } catch { /* dragging still works */ } } });
  addEventListener('pointermove', e => { if (!g.on) return; if (document.pointerLockElement === cv) return turn(e.movementX, e.movementY, .0023); if (!drag || drag[2] !== e.pointerId) return; turn(e.clientX - drag[0], e.clientY - drag[1], .0045); drag[0] = e.clientX; drag[1] = e.clientY; });
  addEventListener('pointerup', e => { if (drag && drag[2] === e.pointerId) drag = null; });
  cv.addEventListener('wheel', e => { if (!g.on) return; e.preventDefault(); g.dist = Math.max(1.4, Math.min(6, g.dist + e.deltaY * .003)); wake(); }, { passive: false });
  const st = $('stick'), kn = $('knob'); let sid = null; const move = e => { const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, l = Math.max(1, Math.hypot(x, y)); joy.x = x / l; joy.y = y / l; kn.style.transform = `translate(${joy.x * 36}px,${joy.y * 36}px)`; wake(); };
  st.onpointerdown = e => { sid = e.pointerId; st.setPointerCapture(sid); g.setTour(false); move(e); }; st.onpointermove = e => e.pointerId === sid && move(e); st.onpointerup = st.onpointercancel = () => { sid = null; joy.x = joy.y = 0; kn.style.transform = ''; };
  $('prompt').onclick = g.act; $('lightBtn').onclick = g.flick; $('camBtn').onclick = () => g.setFirst(!g.first); $('castBtn').onclick = () => g.setCast(g.cast + 1);
  g.busy = () => g.on || g.calls.some(Boolean) || W.door.some(d => d[0] > 0 || d[1] > 0);

  g.update = dt => {
    clock += dt; liftStep(dt); doorStep(dt); if (!g.on) return; let anim = 'idle', rate = 1;
    if (keys.has('tl')) turn(-dt * 1.9, 0, 1); if (keys.has('tr')) turn(dt * 1.9, 0, 1);
    let f = keys.has('f') - keys.has('b') - joy.y, s = keys.has('r') - keys.has('l') + joy.x; const mag = Math.min(1, Math.hypot(f, s)), want = mag > .12;
    if (g.sitting) {
      const q = g.sitting; if (want && !q.out && q.t >= 1) stand(); q.t = Math.min(1, q.t + dt / .8); const k = q.t * q.t * (3 - 2 * q.t), w = q.out ? 1 - k : k; g.pos.set(q.from.x + (q.s.x - q.from.x) * w, q.from.y + (q.s.y - q.from.y) * w, q.from.z + (q.s.z - q.from.z) * w); g.yaw = q.yaw0 + ang(q.s.ry - q.yaw0) * (q.out ? 1 : k); anim = q.out ? 'idle' : 'sit'; if (q.out && q.t >= 1) { q.s.taken = null; g.pos.copy(q.from); g.sitting = null; }
    } else if (g.tour) {
      const v = 2.1; g.tt = Math.min(1, g.tt + dt * v / LEN); const p = curve.getPointAt(g.tt), n = curve.getTangentAt(Math.min(1, g.tt + .8 / LEN)); g.pos.x = p.x; g.pos.z = p.z; const y = step(p.x, p.z, p.y, null); g.pos.y += ((y === null ? p.y : y) - g.pos.y) * Math.min(1, dt * 12); g.yaw += ang(face(n.x, n.z) - g.yaw) * Math.min(1, dt * 6); if (clock - lastDrag > 1.2) { g.camYaw += ang(g.yaw + Math.PI - g.camYaw) * Math.min(1, dt * 1.6); g.pitch += (-.06 - g.pitch) * Math.min(1, dt); } anim = 'walk'; rate = v / (g.me ? g.me.pace('walk') : 1.4); if (g.tt >= 1) g.setTour(false);
    } else if (!g.ride) {
      const run = keys.has('run') || Math.hypot(joy.x, joy.y) > .93, top = want ? (run ? 4.3 : 1.85) * Math.max(.5, mag) : 0; g.speed += (top - g.speed) * Math.min(1, dt * 7);
      if (want) { const dir = g.camYaw + Math.PI + Math.atan2(-s, f); g.yaw += ang(dir - g.yaw) * Math.min(1, dt * 9); if (clock - lastDrag > 1.6 && f > .3) g.camYaw += ang(g.yaw + Math.PI - g.camYaw) * Math.min(1, dt * .9); }
      if (g.speed > .06) {
        const L = g.speed * dt, n = Math.max(1, Math.ceil(L / .12)); let moved = false; const block = (x, z, y) => g.people && g.people.crowd.some(q => q.obj.visible && !q.seat && Math.abs(q.obj.position.y - y) < 1.2 && Math.hypot(q.obj.position.x - x, q.obj.position.z - z) < .48 && Math.hypot(q.obj.position.x - x, q.obj.position.z - z) < Math.hypot(q.obj.position.x - g.pos.x, q.obj.position.z - g.pos.z));
        for (let i = 0; i < n; i++) for (const t of [0, .5, -.5, 1.05, -1.05]) { const a = g.yaw + t, x = g.pos.x + Math.sin(a) * L / n * Math.cos(t), z = g.pos.z + Math.cos(a) * L / n * Math.cos(t), y = step(x, z, g.y0 ?? g.pos.y); if (y !== null && !block(x, z, y)) { g.pos.x = x; g.pos.z = z; g.y0 = y; moved = true; break; } }
        if (!moved) g.speed *= Math.max(0, 1 - dt * 14);
      }
      if (g.y0 === undefined || Math.abs(g.y0 - g.pos.y) > 1.2) g.y0 = g.pos.y; g.pos.y += (g.y0 - g.pos.y) * Math.min(1, dt * 12);
      if (g.speed > .15 && (want || g.speed > .6)) { anim = g.speed > 2.5 ? 'run' : 'walk'; rate = g.speed / (g.me ? g.me.pace(anim) : 1.4); }
    }
    if (g.sitting || g.tour || g.ride) g.y0 = undefined;
    if (B.live.traffic(dt, g.pos)) wake(); const out = outdoors(g.pos), zone = [out, g.pos.y > -1.2, g.pos.x < -24, g.pos.z < -97].join(); if (zone !== g.zone) { g.zone = zone; refresh(); }
    if (g.me) { g.me.zone(!out && g.pos.y < -1.2); g.me.play(anim, .22, rate); g.me.mixer.update(dt); g.me.put(g.pos.x, g.pos.y, g.pos.z, g.yaw); }
    // Footsteps on the beat of the walk, softer on grass and in the auditorium; plant hum and room murmur
    if (anim === 'walk' || anim === 'run') { const v = g.tour ? 2.1 : g.speed; g.foot = (g.foot || 0) + v * dt; if (g.foot > (anim === 'run' ? 1.15 : .74)) { g.foot = 0; const soft = (g.pos.y > -1.4 && Math.hypot(g.pos.x, g.pos.z) > 26) || zoneOf(g.pos) === 3; sound.play('step', anim === 'run' ? 1.2 : .8, !soft); } } else g.foot = .5;
    { const pl = g.pos.y < -16 ? .3 : zoneName(zoneOf(g.pos)) === 'Mechanical' ? .16 : g.pos.y < -2 ? .02 : 0, near = g.people ? g.people.crowd.reduce((n, q) => n + (q.obj.visible ? Math.max(0, 1 - q.obj.position.distanceTo(g.pos) / 12) : 0), 0) : 0; sound.level(pl, Math.min(.05, near * .008) + (out ? .012 : 0)); }
    // Camera
    const low = g.sitting && !g.sitting.out ? 1.12 : 1.58; eyeY += (low - eyeY) * Math.min(1, dt * 5); const cp = Math.cos(g.pitch), back = V(Math.sin(g.camYaw) * cp, -Math.sin(g.pitch), Math.cos(g.camYaw) * cp), eye = V(g.pos.x, g.pos.y + eyeY, g.pos.z), seated = g.sitting && g.sitting.s.row !== undefined, one = g.first || !g.me || seated;
    if (one) { cam.position.copy(eye).addScaledVector(back, g.sitting ? -.12 : -.1); if (g.me) g.me.body.visible = false; }
    else {
      const side = V(Math.cos(g.camYaw), 0, -Math.sin(g.camYaw)), inLift = closest(g.pos, 1.3) >= 0, rake = p => { const q = Math.hypot(p.x, p.z - FAN.z); return p.y < LOW + .5 && p.y > STAGE - 1.2 && p.z > -62 && p.z < -33 && q > 15.5 && q < FAN.end + 1.2 ? q : 0; }, inFan = rake(g.pos), reach = inLift ? 2.2 : inFan ? Math.min(g.dist, 2.5) : g.dist, off = side.multiplyScalar(inLift ? .2 : .52 * Math.min(1, cam.aspect)).addScaledVector(back, reach); off.y += .12;
      const L = off.length(); ray.set(eye, off.clone().divideScalar(L)); ray.near = 0; ray.far = L + .3; const h = ray.intersectObjects(walls.filter(m => m.parent.visible !== false), false).find(q => q.distance > .05); let max = h ? Math.max(.35, h.distance - .28) : L; const ex = eye.x + off.x, ez = eye.z + off.z, onTop = out && !inRamp(g.pos.x, g.pos.z) && g.pos.y > height(g.pos.x, g.pos.z) - 1.5, gy = onTop && Math.hypot(ex, ez) > 26 ? height(ex, ez) + .3 : -99;
      dist = max < dist ? max : dist + (max - dist) * Math.min(1, dt * 4); cam.position.copy(eye).addScaledVector(ray.ray.direction, Math.min(dist, L)); cam.position.y = Math.max(cam.position.y, gy);
      // Among the seats, stay above the backs of the row behind
      const cq = inFan && rake(V(cam.position.x, LOW, cam.position.z)), i = cq < 26 ? Math.floor((cq - 15.5) / 1.05) : cq < 30 ? -1 : Math.min(20, Math.floor((cq - 30) / 1.02) + 10), lift = cq ? Math.max(0, (i < 0 ? CROSS : rowY(i)) + 1.62 - cam.position.y) : 0; g.up += (lift - g.up) * Math.min(1, dt * 6); cam.position.y += g.up; g.me.body.visible = Math.min(dist, L) > .75;
    }
    cam.rotation.set(g.pitch - (one ? 0 : Math.min(.3, g.up * .16)), g.camYaw, 0, 'YXZ'); B.live.detail(g.pos);
    const here = roomAt(g.pos.x, g.pos.z, g.pos.y); if (here !== g.here) { g.here = here; $('here').textContent = here; }
    greetStep();
    // Prompt, speech bubble
    g.sw = g.tour || g.sitting || g.ride ? null : nearSwitch(); { const b = $('lightBtn'); b.hidden = !g.sw; if (g.sw) { const t = `${zones.want[g.sw.zone] ? 'Lights off' : 'Lights on'}: ${zoneName(g.sw.zone).toLowerCase()}`; if (b.lastChild.textContent !== t) b.lastChild.textContent = t; } if (!$('guide').hidden && g.speed > 1.2) closeCard(); }
    g.near = g.tour ? null : options(); const pr = $('prompt'); pr.hidden = !g.near; if (g.near && pr.lastChild.textContent !== g.near.t) pr.lastChild.textContent = g.near.t;
    if (g.say) { g.say.t -= dt; const p = g.say.q.obj.position.clone(); p.y += 1.95; p.project(cam); const b = $('bubble'); b.hidden = g.say.t <= 0 || p.z > 1; b.style.transform = `translate(-50%,-100%) translate(${Math.max(b.offsetWidth / 2 + 8, Math.min(innerWidth - b.offsetWidth / 2 - 8, (p.x + 1) / 2 * innerWidth)).toFixed(1)}px,${((1 - p.y) / 2 * innerHeight).toFixed(1)}px)`; if (g.say.t <= 0) { g.say = null; } }
  };
  g.teleport = (x, z, lo, hi) => { const y = landing(x, z, lo, hi); if (y === null) return false; g.go(x, z, y); return true; };
  return g;
}
