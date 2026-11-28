// hud.js — HTML/CSS HUD over the canvas: score, distance + zone chip, lives
// as feather icons, the Jed chase meter, corn + combo, speed, mission panel,
// route strip, context popups, and the title / end / pause screens.

import { PHASES, ESCAPE_DISTANCE, STUMBLE_WINDOW } from './config.js';
import { phaseAt, speedAt } from './sim.js';

const $ = (id) => document.getElementById(id);

export function createHud(handlers) {
  const els = {
    hud: $('hud'), score: $('score'), distance: $('distance'), zone: $('zone-chip'),
    lives: $('lives'), chaseFill: $('chase-fill'), chaseWrap: $('chase'),
    corn: $('corn'), combo: $('combo'), speed: $('speed'), mission: $('mission'),
    routeMarker: $('route-marker'), popup: $('popup'), shield: $('shield-badge'),
    golden: $('golden-badge'),
    title: $('title-screen'), end: $('end-screen'), pause: $('pause-screen'),
    endTitle: $('end-title'), endScore: $('end-score'), endDistance: $('end-distance'),
    endCorn: $('end-corn'), endBest: $('end-best'),
    bestScore: $('best-score'), bestDistance: $('best-distance'), bestEscapes: $('best-escapes'),
    how: $('how-panel'),
  };
  $('btn-run').addEventListener('click', () => handlers.onStart());
  $('btn-restart').addEventListener('click', () => handlers.onRestart());
  $('btn-how').addEventListener('click', () => els.how.classList.toggle('hidden'));
  let popupTimer = 0;

  function loadBest() {
    try { return JSON.parse(localStorage.getItem('turkey-run-best') || '{}'); } catch { return {}; }
  }
  function saveBest(sim, escaped) {
    const best = loadBest();
    best.score = Math.max(best.score || 0, Math.floor(sim.score));
    best.distance = Math.max(best.distance || 0, Math.floor(sim.distance));
    best.escapes = (best.escapes || 0) + (escaped ? 1 : 0);
    try { localStorage.setItem('turkey-run-best', JSON.stringify(best)); } catch { /* offline ok */ }
    return best;
  }
  function renderBestCards() {
    const best = loadBest();
    els.bestScore.textContent = (best.score || 0).toLocaleString('en-US');
    els.bestDistance.textContent = `${Math.floor(best.distance || 0)} m`;
    els.bestEscapes.textContent = best.escapes || 0;
  }
  renderBestCards();

  return {
    showTitle() {
      els.title.classList.remove('hidden');
      els.end.classList.add('hidden');
      els.hud.classList.add('hidden');
      renderBestCards();
    },
    showRun() {
      els.title.classList.add('hidden');
      els.end.classList.add('hidden');
      els.hud.classList.remove('hidden');
    },
    showEnd(sim) {
      els.hud.classList.add('hidden');
      const escaped = sim.status === 'escaped';
      const best = saveBest(sim, escaped);
      els.endTitle.textContent = escaped ? 'ESCAPED!' : 'CAUGHT!';
      els.endTitle.className = escaped ? 'end-escaped' : 'end-caught';
      els.endScore.textContent = Math.floor(sim.score).toLocaleString('en-US');
      els.endDistance.textContent = `${Math.floor(sim.distance)} m`;
      els.endCorn.textContent = sim.corn;
      els.endBest.textContent = (best.score || 0).toLocaleString('en-US');
      els.end.classList.remove('hidden');
    },
    setPaused(paused) { els.pause.classList.toggle('hidden', !paused); },
    popup(text, cls = '', holdMs = 1100) {
      els.popup.textContent = text;
      els.popup.className = `popup show ${cls}`;
      clearTimeout(popupTimer);
      popupTimer = setTimeout(() => { els.popup.className = 'popup'; }, holdMs);
    },
    update(sim) {
      els.score.textContent = Math.floor(sim.score).toLocaleString('en-US');
      els.distance.textContent = `${Math.floor(sim.distance)} m`;
      const phase = phaseAt(sim.distance);
      els.zone.textContent = PHASES[phase].chip;
      els.speed.textContent = `${speedAt(sim.distance).toFixed(0)} m/s`;
      els.corn.textContent = sim.corn;
      const goldenLeft = sim.goldenUntil - sim.time;
      els.golden.classList.toggle('hidden', goldenLeft <= 0);
      if (goldenLeft > 0) els.golden.textContent = `GOLDEN 2x ${goldenLeft.toFixed(0)}s`;
      els.combo.textContent = sim.combo > 1 ? `COMBO x${(1 + Math.min(4, sim.combo) * 0.1).toFixed(1)}` : '';
      els.shield.classList.toggle('hidden', !sim.shield);
      // Lives: two feathers; a stumble inside the danger window burns one.
      const recent = sim.stumbles.filter((t) => sim.time - t <= STUMBLE_WINDOW).length;
      const lives = Math.max(0, 2 - recent);
      els.lives.innerHTML = [0, 1].map((i) => `<span class="feather ${i < lives ? '' : 'spent'}">&#129718;</span>`).join('');
      // Chase meter: gap 2..17 m mapped to a bar; red under 6 m.
      const pct = Math.max(0, Math.min(100, ((sim.gap - 2) / 15) * 100));
      els.chaseFill.style.width = `${pct}%`;
      els.chaseFill.className = sim.gap < 6 ? 'danger' : sim.gap < 10 ? 'warn' : 'safe';
      els.chaseWrap.querySelector('.chase-label').textContent =
        sim.gap < 6 ? 'JED IS ON YOU!' : sim.gap < 10 ? 'CHASE: CLOSE' : 'CHASE: JED GAP';
      // Mission + route strip.
      const left = Math.max(0, ESCAPE_DISTANCE - Math.floor(sim.distance));
      els.mission.textContent = left > 0 ? `REACH FREEDOM GATE — ${left} m TO GO` : 'FREEDOM GATE — GO GO GO!';
      els.routeMarker.style.left = `${Math.min(100, (sim.distance / ESCAPE_DISTANCE) * 100)}%`;
    },
  };
}
