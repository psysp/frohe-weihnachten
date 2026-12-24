/* Background music: three public-domain carols, played by a small music box made with Web Audio.
   A song is notes "pitch:beats" and one chord per bar; "C/G" splits a bar in two. */
export const songs = [
 {name: 'Stille Nacht', bar: 6, beat: .43, style: 'rock', lead: 0,
  notes: 'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:6',
  chords: 'C C G C F C F C G C C/G C'},
 {name: 'O Tannenbaum', bar: 3, beat: .6, style: 'waltz', lead: 1,
  notes: 'C4:1 F4:.75 F4:.25 F4:1 G4:1 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4:1 E4:1 G4:1 F4:1 C4:1 F4:.75 F4:.25 F4:1 G4:1 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4:1 E4:1 G4:1 F4:1.5 C5:.5 C5:.5 A4:.5 D5:1.5 C5:.5 C5:.5 Bb4:.5 Bb4:1.5 Bb4:.5 Bb4:.5 G4:.5 C5:1.5 Bb4:.5 Bb4:.5 A4:.5 A4:1 C4:1 F4:.75 F4:.25 F4:1 G4:1 A4:.75 A4:.25 A4:1.5 A4:.5 G4:.5 A4:.5 Bb4:1 E4:1 G4:1 F4:2',
  chords: 'F F C C/F F F C C/F F Gm C F F F C C/F'},
 {name: 'Jingle Bells', bar: 4, beat: .36, style: 'bells', lead: 0,
  notes: 'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4',
  chords: 'C C C C F C D G C C C C F C G C'}
];
const chord = {C: [48, 52, 55], F: [41, 45, 48], G: [43, 47, 50], D: [50, 54, 57], Gm: [43, 46, 50]};
const midi = n => ({C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11})[n[0]] - (n[1] === 'b' ? 1 : 0) + 12 * (+n.at(-1) + 1);

/* A song as a list of [time, kind, pitch, volume] and its length in seconds */
export function score(s) {
 const out = []; let t = 0;
 for (const n of s.notes.split(' ')) {const [p, d] = n.split(':'); out.push([t * s.beat, 'top', midi(p) + 12, .3]); t += +d}
 const end = t; t = s.lead;
 for (const c of s.chords.split(' ')) {
  const at = b => chord[c.split('/')[c.includes('/') && b >= (s.style === 'waltz' ? 1 : s.bar / 2) ? 1 : 0]], add = (b, m, v, k = 'low') => t + b < end && out.push([(t + b) * s.beat, k, m, v]);
  if (s.style === 'rock') [0, 2, 1, 2, 1, 2].forEach((i, b) => add(b, at(b)[i] + (b ? 12 : 0), b ? .1 : .2));
  if (s.style === 'waltz') for (let b = 0; b < 3; b++) b ? at(b).forEach(m => add(b, m + 12, .07)) : add(b, at(b)[0], .2);
  if (s.style === 'bells') for (let b = 0; b < 4; b++) {b % 2 ? at(b).forEach(m => add(b, m + 12, .06)) : add(b, at(b)[b ? 2 : 0], .17); add(b, 0, .07, 'jingle'); add(b + .5, 0, .035, 'jingle')}
  t += s.bar;
 }
 return {events: out.sort((a, b) => a[0] - b[0]), length: end * s.beat + 2.4};
}

export function startMusic(button) {
 let ctx, out, noise, on = false, song = 0, list = [], i = 0, base = 0, timer, wanted = true;
 try {wanted = localStorage.getItem('musik') !== 'aus'} catch {}
 const label = button.querySelector('span');
 const show = () => {label.textContent = on ? 'Musik aus' : 'Musik an'; button.setAttribute('aria-pressed', on)};
 const setup = () => {
  ctx = new (window.AudioContext || window.webkitAudioContext)(); const rate = ctx.sampleRate;
  out = ctx.createGain(); out.gain.value = 0; const soft = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), wet = ctx.createGain(), hall = ctx.createBuffer(2, rate * 2, rate);
  for (let c = 0; c < 2; c++) {const d = hall.getChannelData(c); for (let n = 0; n < d.length; n++) d[n] = (Math.random() * 2 - 1) * (1 - n / d.length) ** 3.2}
  room.buffer = hall; wet.gain.value = .3; out.connect(soft); out.connect(room); room.connect(wet); wet.connect(soft); soft.connect(ctx.destination);
  noise = ctx.createBuffer(1, rate * .12, rate); const d = noise.getChannelData(0); for (let n = 0; n < d.length; n++) d[n] = Math.random() * 2 - 1;
 };
 const play = ([, kind, m, v], at) => {
  if (kind === 'jingle') {const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7500; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0005, at + .11); s.connect(f); f.connect(g); g.connect(out); s.start(at); return}
  const f = 440 * 2 ** ((m - 69) / 12), long = kind === 'top' ? 1.9 : 1.5;
  for (const [k, a, l] of kind === 'top' ? [[1, 1, 1], [2, .28, .6], [4.02, .13, .22]] : [[1, 1, 1], [2, .2, .5]]) {const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * a, at + .006); g.gain.exponentialRampToValueAtTime(.0004, at + long * l); o.connect(g); g.connect(out); o.start(at); o.stop(at + long * l + .02)}
 };
 /* Notes are planned a little ahead, so that a busy page does not disturb the beat */
 const plan = () => {
  if (ctx.state !== 'running') return;
  if (!list.events) {list = score(songs[song]); i = 0; base = ctx.currentTime + .15}
  while (i < list.events.length && base + list.events[i][0] < ctx.currentTime + .5) {const at = base + list.events[i][0]; if (at > ctx.currentTime - .05) play(list.events[i], Math.max(at, ctx.currentTime)); i++}
  if (ctx.currentTime > base + list.length) {song = (song + 1) % songs.length; list = {}}
 };
 const set = async v => {
  if (v === on) return; on = v; show();
  if (!ctx) setup();
  if (on) {await ctx.resume(); out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(.5, ctx.currentTime, .5); clearInterval(timer); timer = setInterval(plan, 100); plan()}
  else {clearInterval(timer); out.gain.setTargetAtTime(0, ctx.currentTime, .08); setTimeout(() => on || ctx.suspend(), 500)}
 };
 /* Browsers allow sound only after a touch: the first one anywhere starts the music */
 const first = e => {removeEventListener('pointerup', first, true); removeEventListener('keydown', first, true); if (!button.contains(e.target) && wanted) set(true)};
 addEventListener('pointerup', first, true); addEventListener('keydown', first, true);
 button.addEventListener('click', () => {set(!on); try {localStorage.setItem('musik', on ? 'an' : 'aus')} catch {}});
 document.addEventListener('visibilitychange', () => {if (ctx && on) document.hidden ? ctx.suspend() : ctx.resume()});
 /* Sounds of the snowball game; silent while the music is off */
 const sweep = (a, b, len, v, type = 'sine') => {const n = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(a, n); o.frequency.exponentialRampToValueAtTime(b, n + len); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0005, n + len); o.connect(g); g.connect(out); o.start(n); o.stop(n + len)};
 addEventListener('ton', e => {if (!on || ctx?.state !== 'running') return; const k = e.detail;
  if (k === 'wurf') sweep(320, 720, .13, .09); if (k === 'treffer') {sweep(210, 60, .16, .5); play([0, 'jingle', 0, .3], ctx.currentTime); play([0, 'top', 84, .3], ctx.currentTime + .03)}
  if (k === 'sturz') sweep(1100, 170, 1.1, .16, 'triangle'); if (k === 'plumps') sweep(130, 38, .3, .8)});
 show(); button.hidden = false;
}
