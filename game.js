/* Snowball game: the rules, the clock and the texts. The throwing itself happens in scene3d.js. */
const TIME = 40, NEED = 3;
export function startGame(world) {
 const $ = i => document.getElementById(i), main = document.querySelector('main'), play = $('play'), label = play.querySelector('span'), end = $('end');
 let on = false, left = 0, hits = 0, falls = 0, shown = '';
 const best = v => {try {if (v !== undefined) localStorage.setItem('rekord', v); return +localStorage.getItem('rekord') || 0} catch {return 0}};
 const hud = () => {const text = `${Math.ceil(left)}|${hits}|${falls}`; if (text === shown) return; shown = text;
  $('time').textContent = Math.ceil(left); $('hits').textContent = hits; $('pips').innerHTML = Array.from({length: NEED}, (_, i) => `<i${i < hits % NEED ? ' class="on"' : ''}></i>`).join('')};
 const begin = () => {on = true; left = TIME; hits = falls = 0; hud(); end.hidden = true; play.hidden = false; label.textContent = 'Beenden'; main.classList.add('game'); world.play(true); try {window.goatcounter?.count?.({path: 'Spiel: ' + (window.goatcounter.path.slice(1) || 'ohne Namen'), title: 'Schneeballschlacht gestartet', event: true})} catch {} $('world').focus({preventScroll: true})};
 const stop = () => {on = false; end.hidden = true; label.textContent = 'Flo abwerfen'; main.classList.remove('game'); world.play(false)};
 const finish = () => {const old = best(); stop(); if (hits > old) best(hits);
  $('result').textContent = `${hits} Treffer, ${falls === 0 ? 'aber Flo sitzt noch fest im Schlitten.' : falls === 1 ? 'einmal vom Schlitten geholt!' : falls + '-mal vom Schlitten geholt!'}`;
  $('record').textContent = hits > old ? 'Neuer Rekord!' : `Rekord: ${old} Treffer`; end.hidden = false; $('again').focus({preventScroll: true})};
 world.onHit = () => {if (!on) return false; hits++; const down = hits % NEED === 0; if (down) falls++; hud(); return down};
 world.onTick = s => {if (!on) return; left -= s; if (left <= 0) finish(); else hud()};
 world.onFlo = () => {if (!end.hidden) return; begin()};
 play.addEventListener('click', () => on ? stop() : begin());
 $('again').addEventListener('click', begin); $('back').addEventListener('click', stop);
 setTimeout(() => play.hidden = false, 10000);
}
