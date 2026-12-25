// The talk on stage: slides, spoken sentences and captions, kept in step with each other.
// It runs while a visitor is in the auditorium, and waits when they leave or speak to somebody.
export const TALK = [
  ['Arjun Sankar SS', 'BIM Developer · Digital Twin Engineer', 'Good morning, and welcome.', 'The platform you are walking through was created by Arjun Sankar SS.', 'Arjun is a BIM developer and digital twin engineer.', 'He builds tools that turn building models into something people can use.'],
  ['The building', 'Steve Jobs Theater, Apple Park, Cupertino', 'The building you are in is a study of the Steve Jobs Theater, at Apple Park in Cupertino, California.', 'The real one was designed by Foster and Partners.', 'This is an independent study. It is not connected with Apple.'],
  ['47 m', 'Carbon-fibre roof, 44 segments', 'Start with the roof.', 'It is a carbon fibre disc, 47 metres wide, made from 44 identical segments.'],
  ['No columns', 'A glass cylinder 41 m across holds the roof', 'Nothing holds it up except glass.', 'The lobby is a glass cylinder 41 metres across, with no columns inside.'],
  ['171 degrees', 'How far the lift turns on its way down', 'Two glass lifts take you down.', 'Each one turns 171 degrees as it travels, so you leave in the right direction.'],
  ['1,000 seats', 'In 21 curved rows', 'This auditorium is underground.', 'It has 1,000 seats, in 21 curved rows, all facing this stage.'],
  ['Five levels', 'Lobby, offices, exhibit level, stage and plant', 'There is far more below than above.', 'This model has five levels: the lobby, the offices, the exhibit level, the stage and the plant rooms.', 'The layout follows drawings filed with the city in 2012, so the finished building may differ.'],
  ['Behind the walls', 'Air, water, power, data and fire safety', 'A building is also its services.', 'Press the MEP button, and you can follow the air, the water, the power and the fire safety systems.', 'The services and furniture are estimates, and they are marked that way.'],
  ['Digital twin ready', 'Every part has its own ID', 'Every main part here has its own ID.', 'That means live data, such as temperature or energy use, can be connected later.', 'That is how a model becomes a digital twin.'],
  ['Go and explore', 'Everyone here can tell you about their job', 'Now it is your turn.', 'Ride the lift, open the doors, and visit the plant level.', 'Walk up to anyone you meet. They will explain what they do.', 'This platform was created by Arjun Sankar SS, with AI assistance. Thank you for coming.'],
];

export function makeTalk({ sound, setSlide, caption, wake }) {
  const T = { i: 0, j: 0, on: false, busy: false, wait: 0, away: 0, volume: 1, spoken: 0 }; let token = 0;
  const sentence = () => TALK[T.i][T.j + 2];
  function speak() {
    const me = ++token, line = sentence(), n = line.split(' ').length; T.busy = true; T.limit = n * .62 + 5; T.spoken++; setSlide(T.i); caption(line);
    const said = sound.say(line, false, 3, { key: `talk-${T.i}-${T.j}`, hall: true, volume: T.volume, fail: () => { if (me === token) T.timer = n * .42 + 1.2; }, done: () => { if (me === token) finish(); } }); T.timer = said ? 0 : n * .42 + 1.2;
    const last = T.j + 3 >= TALK[T.i].length; sound.load(last ? `talk-${(T.i + 1) % TALK.length}-0` : `talk-${T.i}-${T.j + 1}`);
  }
  function finish() { T.busy = false; T.timer = 0; T.wait = .35; if (++T.j >= TALK[T.i].length - 2) { T.j = 0; T.wait = 1.1; if (++T.i >= TALK.length) { T.i = 0; T.wait = 14; caption(''); } } }
  function pause() { if (T.on) { token++; T.on = T.busy = false; caption(''); } }
  T.pause = pause;
  T.next = () => { token++; sound.hush(); T.busy = false; T.i = (T.i + 1) % TALK.length; T.j = 0; T.wait = .2; setSlide(T.i); wake(); };
  T.update = (dt, inHall, held) => {
    if (!inHall) { if (T.on) { pause(); sound.hush(); } T.away += dt; if (T.away > 60 && (T.i || T.j)) { T.i = T.j = 0; setSlide(0); } return; }
    T.away = 0; if (held) { pause(); T.wait = .8; return; } T.on = true;
    if (T.busy) { sound.near(T.volume); T.limit -= dt; if (T.timer > 0 && (T.timer -= dt) <= 0 || T.limit <= 0) finish(); return; }
    if ((T.wait -= dt) <= 0) speak();
  };
  return T;
}
