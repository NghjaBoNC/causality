import { WorldState } from './state.js';
import { EventSystem } from './events.js';
import { CausalRules } from './rules.js';

export const SimulationEngine = {
  onUpdate: null,
  advance(totalDeltaYears) {
    let remaining = totalDeltaYears, safetyGuard = 0;
    while (remaining > 0.0001 && safetyGuard < 60) {
      safetyGuard++;
      const distToEvent = EventSystem.getNextScheduledYear() - WorldState.year;
      let step = Math.min(remaining, Math.max(1, totalDeltaYears / 25));
      if (distToEvent > 0 && distToEvent < step) step = distToEvent;
      WorldState.year += step;
      remaining -= step;
      EventSystem.processScheduled(WorldState.year);
      EventSystem.processNaturalEvents(WorldState.year, step);
      CausalRules.evaluate(WorldState.year, step);
      if (TimeSystem.speed === 0 && totalDeltaYears > 10 && safetyGuard > 1) break;
    }
    if (typeof this.onUpdate === "function") this.onUpdate();
  }
};

export const TimeSystem = {
  speed: 0, lastFrameTime: performance.now(),
  init() {
    const loop = (now) => {
      const realDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      if (this.speed > 0) SimulationEngine.advance(realDt * this.speed);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },
  setSpeed(newSpeed) {
    this.speed = newSpeed;
    document.querySelectorAll("#speedBtns button").forEach(btn => btn.classList.toggle("active", Number(btn.dataset.speed) === newSpeed));
    document.getElementById("speedStatus").textContent = newSpeed === 0 ? "TẠM DỪNG" : `ĐANG CHẠY (${newSpeed} năm/s)`;
  }
};
