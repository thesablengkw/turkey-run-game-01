import { ESCAPE_DISTANCE, PHASES } from "./config.js";

let best = { score: 0, distance: 0, escapes: 0 };
export function getBest() { return best; }
export function recordBest(sim) {
  if (sim.score > best.score) best.score = Math.floor(sim.score);
  if (sim.distance > best.distance) best.distance = Math.floor(sim.distance);
  if (sim.status === "escaped") best.escapes += 1;
  return best;
}
function el(id) { return document.getElementById(id); }
let popupTimer = null;
export function showPopup(text, cls) {
  const p = el("popup"); if (!p) return;
  p.textContent = text; p.className = "popup show " + (cls || "");
  if (popupTimer) clearTimeout(popupTimer);
  popupTimer = setTimeout(() => { p.className = "popup"; }, 1100);
}
export function syncHud(sim) {
  if (!sim) return;
  const set = (id, v) => { const n = el(id); if (n) n.textContent = v; };
  set("hud-score", String(Math.floor(sim.score)).padStart(6, "0"));
  set("hud-distance", Math.floor(sim.distance) + " m");
  set("hud-corn", String(sim.corn));
  set("hud-speed", Math.round(sim.speed) + " m/s");
  const phase = PHASES[sim.phase - 1] || PHASES[0];
  set("hud-zone", "ZONE: " + phase.name);
  const mult = (sim.goldenTimer > 0 ? 2 : 1) * sim.combo;
  set("hud-combo", "x" + (Math.round(mult * 4) / 4).toFixed(mult % 1 ? 2 : 0).replace(/\.?0+$/, ""));
  const lives = Math.max(0, 2 - sim.stumbles.length);
  const featherEl = el("hud-lives");
  if (featherEl) {
    featherEl.innerHTML = "";
    for (let i = 0; i < 2; i++) {
      const sp = document.createElement("span");
      sp.className = "feather" + (i < lives ? "" : " lost");
      featherEl.appendChild(sp);
    }
    if (sim.shield) { const sp = document.createElement("span"); sp.className = "feather shield"; sp.textContent = "S"; featherEl.appendChild(sp); }
  }
  const chase = el("chase-fill");
  if (chase) {
    const pct = Math.round(sim.farmerGap * 100);
    chase.style.width = pct + "%";
    chase.className = "chase-fill" + (sim.farmerGap < 0.35 ? " danger" : sim.farmerGap < 0.65 ? " warn" : "");
  }
  const toGo = Math.max(0, Math.ceil(ESCAPE_DISTANCE - sim.distance));
  set("hud-mission", sim.status === "escaped" ? "YOU ESCAPED!" : "REACH THE FREEDOM GATE — " + toGo + " m TO GO");
  const marker = el("route-marker");
  if (marker) marker.style.left = Math.min(97, (sim.distance / ESCAPE_DISTANCE) * 100) + "%";
  const golden = el("hud-golden");
  if (golden) golden.style.display = sim.goldenTimer > 0 ? "block" : "none";
}
export function showTitle() {
  const t = el("title-screen"); if (t) t.style.display = "flex";
  const e = el("end-screen"); if (e) e.style.display = "none";
  document.body.classList.add("on-title");
  const b = el("best-line"); if (b) b.textContent = "BEST " + best.score + "  ·  " + best.distance + " m  ·  ESCAPES " + best.escapes;
  const set = (id, v) => { const n = el(id); if (n) n.textContent = v; };
  set("coop-score", best.score); set("coop-dist", best.distance + " m"); set("coop-esc", best.escapes);
}
export function hideTitle() { const t = el("title-screen"); if (t) t.style.display = "none"; document.body.classList.remove("on-title"); }
export function showEnd(sim) {
  recordBest(sim);
  const e = el("end-screen"); if (!e) return;
  e.style.display = "flex";
  document.body.classList.add("on-end");
  const v = el("end-verdict");
  if (v) { v.textContent = sim.status === "escaped" ? "ESCAPED!" : "CAUGHT!"; v.className = "end-verdict " + sim.status; }
  const set = (id, val) => { const n = el(id); if (n) n.textContent = val; };
  set("end-score", Math.floor(sim.score));
  set("end-distance", Math.floor(sim.distance) + " m");
  set("end-corn", sim.corn);
  set("end-best", best.score);
}
export function hideEnd() { const e = el("end-screen"); if (e) e.style.display = "none"; document.body.classList.remove("on-end"); }
