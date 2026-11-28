// hud.js — DOM HUD sync: score, distance+zone, feathers, chase meter with
// state label, corn+combo, speed, mission panel, route strip, popups, menus.
const $ = (id) => document.getElementById(id);
export function buildHud(handlers) {
  const hud = {
    el: {
      score: $('scoreVal'), dist: $('distVal'), zone: $('zoneChip'), feathers: $('feathers'),
      chaseFill: $('chaseFill'), chaseLabel: $('chaseLabel'), corn: $('cornVal'), combo: $('comboVal'),
      speed: $('speedVal'), mission: $('missionVal'), routeMark: $('routeMark'),
      popup: $('popup'), title: $('titleScreen'), end: $('endScreen'), endTitle: $('endTitle'),
      endStats: $('endStats'), hudRoot: $('hud'), searchBadge: $('searchBadge'),
    },
    popupT: 0,
    showPopup(text, cls) {
      this.el.popup.textContent = text;
      this.el.popup.className = 'popup show ' + (cls || '');
      this.popupT = 1.4;
    },
    tick(dt) {
      if (this.popupT > 0) { this.popupT -= dt; if (this.popupT <= 0) this.el.popup.className = 'popup'; }
    },
  };
  $('runBtn').addEventListener('click', () => handlers.start());
  $('howBtn').addEventListener('click', () => handlers.how());
  $('restartBtn').addEventListener('click', () => handlers.restart());
  return hud;
}
export function syncHud(hud, sim, gateDistance) {
  const e = hud.el;
  e.score.textContent = String(Math.floor(sim.score)).padStart(6, '0');
  e.dist.textContent = Math.floor(sim.distance) + ' m';
  const zones = ['BARNYARD', 'HARVEST FIELDS', 'KITCHEN YARD', 'FREEDOM GATE'];
  const zi = sim.distance < 800 ? 0 : sim.distance < 1600 ? 1 : sim.distance < gateDistance ? 2 : 3;
  e.zone.textContent = 'ZONE: ' + zones[zi];
  e.feathers.textContent = '🪶'.repeat(Math.max(0, sim.feathers)) + '·'.repeat(Math.max(0, 3 - sim.feathers));
  const danger = 1 - (sim.farmerGap - 2.2) / (16 - 2.2);
  e.chaseFill.style.width = Math.round(Math.max(4, Math.min(100, danger * 100))) + '%';
  e.chaseFill.style.background = sim.farmerState === 'SEARCH' ? '#ffd94d' : danger > 0.66 ? '#e33f2e' : danger > 0.4 ? '#e07b2a' : '#7dc95e';
  e.chaseLabel.textContent = sim.farmerState === 'SEARCH' ? 'SEARCHING…' : danger > 0.66 ? 'CHASE: CLOSE!' : 'CHASE';
  e.searchBadge.style.display = sim.farmerState === 'SEARCH' ? 'block' : 'none';
  e.corn.textContent = sim.corn;
  e.combo.textContent = '×' + sim.combo.toFixed(1);
  e.speed.textContent = Math.round(sim.speed * 3.6) + ' KM/H';
  const left = Math.max(0, gateDistance - Math.floor(sim.distance));
  e.mission.textContent = sim.state === 'escaped' ? 'YOU ESCAPED!' : 'REACH FREEDOM GATE — ' + left + ' m';
  e.routeMark.style.left = Math.min(97, (sim.distance / gateDistance) * 100) + '%';
}
export function showEnd(hud, sim, best) {
  const e = hud.el;
  e.end.style.display = 'flex';
  e.endTitle.textContent = sim.state === 'escaped' ? 'ESCAPED!' : 'CAUGHT!';
  e.endTitle.className = 'mega2 ' + (sim.state === 'escaped' ? 'escaped' : 'caught');
  e.endStats.innerHTML =
    '<div>FINAL SCORE <b>' + Math.floor(sim.score) + '</b></div>' +
    '<div>DISTANCE <b>' + Math.floor(sim.distance) + ' m</b></div>' +
    '<div>CORN <b>' + sim.corn + '</b></div>' +
    '<div>BEST <b>' + Math.max(best, Math.floor(sim.score)) + '</b></div>';
}
