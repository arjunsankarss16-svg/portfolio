// Sound, made in code: footsteps, doors, lift, switches, water, plant noise, alarm.  The people's lines are recordings.
export function makeSound() {
  let ac = null, out, noise, hum, humG, room, roomG, last = {}; const S = { on: true, ready: false };
  const start = () => {
    if (ac || !S.on) return ac && ac.state === 'suspended' && S.on && ac.resume(); const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .8; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Plant hum: two motors slightly out of tune, and moving air
    humG = ac.createGain(); humG.gain.value = 0; humG.connect(out); for (const [f, v] of [[49, .5], [98.6, .22], [147, .08]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(humG); o.start(); } hum = loop('lowpass', 420, humG, .5);
    roomG = ac.createGain(); roomG.gain.value = 0; roomG.connect(out); room = loop('bandpass', 480, roomG, .7); S.ready = true;
  };
  const loop = (type, f, to, v) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = .7; g.gain.value = v; s.connect(b).connect(g).connect(to); s.start(); return b; };
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const hiss = (t, f, q, v, a, d, type = 'bandpass', f2) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + d); b.Q.value = q; env(g, t, a, v, d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + a + d + .05); };
  const tone = (t, f, v, a, d, type = 'sine', f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, a, v, d); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + .05); };
  const F = {
    step: (t, v, hard) => { const k = .9 + Math.random() * .2; hiss(t, (hard ? 1500 : 620) * k, 1.1, .16 * v, .004, .07); tone(t, 110 * k, .16 * v, .003, .06, 'sine', 62); hiss(t + .07, (hard ? 2300 : 900) * k, 1.4, .06 * v, .004, .05); },
    door: (t, v) => { hiss(t, 1900, 3, .18 * v, .004, .04); tone(t + .02, 240, .05 * v, .01, .12, 'triangle', 170); hiss(t + .12, 380, 1, .1 * v, .15, .4); },
    shut: (t, v) => { hiss(t, 380, 1, .08 * v, .2, .3); tone(t + .55, 95, .35 * v, .004, .16, 'sine', 55); hiss(t + .55, 1300, 1.5, .16 * v, .003, .06); },
    click: (t, v) => { hiss(t, 3200, 4, .3 * v, .001, .018); hiss(t + .035, 2100, 4, .16 * v, .001, .02); },
    lift: (t, v) => { tone(t, 72, .12 * v, .8, 7.2, 'triangle', 92); hiss(t, 300, .8, .06 * v, .8, 7.2); },
    ding: (t, v) => { tone(t, 1046, .16 * v, .004, .9); tone(t + .18, 784, .16 * v, .004, 1.2); },
    flush: (t, v) => { hiss(t, 900, .6, .4 * v, .08, 2.6, 'lowpass', 260); tone(t + 1.6, 170, .07 * v, .1, .8, 'sine', 90); },
    tap: (t, v) => { hiss(t, 2600, .5, .14 * v, .1, 2.2, 'highpass'); hiss(t, 900, .8, .1 * v, .1, 2.2); },
    dryer: (t, v) => { hiss(t, 1100, .5, .35 * v, .25, 3, 'bandpass'); tone(t, 180, .06 * v, .4, 2.8, 'sawtooth', 215); },
    paper: (t, v) => hiss(t, 4200, .8, .2 * v, .02, .25), sit: (t, v) => { hiss(t, 260, .9, .2 * v, .03, .22, 'lowpass'); }, page: (t, v) => { tone(t, 620, .06 * v, .004, .1); tone(t + .07, 930, .06 * v, .004, .14); },
    alarm: (t, v) => { for (let i = 0; i < 8; i++) tone(t + i * .5, i % 2 ? 800 : 970, .13 * v, .02, .44, 'triangle'); },
    // A soft murmur when the device has no speech voices
    mumble: (t, v, p) => { let q = t; for (let i = 0; i < 9; i++) { const f = p * (.88 + Math.random() * .3), d = .07 + Math.random() * .08; tone(q, f, .09 * v, .015, d, 'sawtooth', f * .92); hiss(q, 700 + Math.random() * 900, 5, .1 * v, .015, d); q += d + .05 + (Math.random() < .2 ? .12 : 0); } },
  };
  S.start = start; S.play = (n, v = 1, p) => { if (!S.on || !S.ready || v < .02) return; last[n] = ac.currentTime; F[n](ac.currentTime + .005, v, p); };
  S.level = (h, r) => { if (!S.ready) return; const t = ac.currentTime; humG.gain.setTargetAtTime(S.on ? h : 0, t, .5); roomG.gain.setTargetAtTime(S.on ? r : 0, t, .8); };
  // Voices: recorded lines (voice/<key>.mp3), played with a little hall echo for the talk. If a recording cannot
  // load, the browser's own voice reads the line. Returns true if it will be spoken; `done` runs when it ends, not when cut off
  const clips = new Map(), VOICE = new URL('../voice/', import.meta.url).href; let said = 0, src = null, vg = null, hall = null;
  S.load = key => { if (!S.on || !S.ready || !key) return null; if (!clips.has(key)) clips.set(key, fetch(`${VOICE}${key}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(d => ac.decodeAudioData(d)).catch(() => { clips.delete(key); return null; })); return clips.get(key); };
  S.hush = () => { said++; if (src) { src.onended = null; try { src.stop(); } catch { /* not started */ } src = null; } S.speaking = false; window.speechSynthesis && speechSynthesis.cancel(); };
  S.near = v => { if (vg) vg.gain.setTargetAtTime(v, ac.currentTime, .12); };
  const echo = () => { const n = ac.sampleRate * 1.3 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4; } hall = ac.createConvolver(); hall.buffer = b; const g = ac.createGain(); g.gain.value = .16; hall.connect(g).connect(out); };
  S.say = (line, female, seed, o = {}) => {
    S.hush(); if (!S.on) return false; start(); if (!ac || !o.key) return browser(line, female, seed, o); const me = said;
    S.load(o.key).then(buf => { if (me !== said || !S.on) return; if (!buf) { if (!browser(line, female, seed, o) && o.fail) o.fail(); return; }
      if (!hall) echo(); src = ac.createBufferSource(); vg = ac.createGain(); vg.gain.value = o.volume ?? 1; src.buffer = buf; src.connect(vg).connect(out); if (o.hall) vg.connect(hall); S.speaking = true; S.spoke = (S.spoke || 0) + 1; src.onended = () => { if (me === said) { S.speaking = false; src = null; if (o.done) o.done(); } }; src.start(); });
    return true;
  };
  const browser = (line, female, seed, { volume = 1, done }) => {
    const me = said, y = window.speechSynthesis, all = y ? y.getVoices().filter(v => /^en/i.test(v.lang)) : [];
    if (!all.length) { S.play('mumble', volume, female ? 205 : 118); return false; } const fem = /female|zira|susan|hazel|samantha|karen|moira|tessa|heera|aria|jenny|sonia|neerja|libby|emma|ava/i, mal = /\bmale|david|mark|george|daniel|alex|fred|ravi|rishi|guy|ryan|prabhat|brian|andrew/i, set = all.filter(v => (female ? fem : mal).test(v.name)), l = set.length ? set : all, u = new SpeechSynthesisUtterance(line);
    u.voice = l[seed % l.length]; u.lang = u.voice.lang; u.pitch = (set.length ? 1 : female ? 1.25 : .8) + (seed % 3 - 1) * .07; u.rate = .98; u.volume = volume; u.onend = () => { if (me === said && done) done(); }; y.speak(u); return true;
  };
  S.set = on => { S.on = on; if (on) start(); else { S.level(0, 0); S.hush(); } if (ac) out.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .05); };
  if (window.speechSynthesis) speechSynthesis.getVoices();
  return S;
}
