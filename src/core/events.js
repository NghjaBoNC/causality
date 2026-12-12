import { EVENT_DEFINITIONS } from '../data/events.js';
import { WorldState } from './state.js';
import { HistoryLog } from './log.js';

export const EventSystem = {
  queue: [], lastNaturalYear: {},
  schedule(type, { intensity = 50, scope = 50, duration = 10, delay = 50, source = "Người chơi" }) {
    const def = EVENT_DEFINITIONS[type];
    if (!def) return;
    this.queue.push({ id: Date.now() + Math.random(), type, name: def.name, intensity, scope, duration, triggerYear: WorldState.year + delay, source });
    this.queue.sort((a, b) => a.triggerYear - b.triggerYear);
  },
  getNextScheduledYear() { return this.queue.length > 0 ? this.queue[0].triggerYear : Infinity; },
  processScheduled(currentYear) {
    while (this.queue.length > 0 && this.queue[0].triggerYear <= currentYear) {
      this.executeEvent(this.queue.shift(), currentYear);
    }
  },
  processNaturalEvents(year, dt) {
    if (dt <= 0) return;
    let triggeredThisStep = 0;
    for (const [type, def] of Object.entries(EVENT_DEFINITIONS)) {
      if (triggeredThisStep >= 1) break;
      const last = this.lastNaturalYear[type] ?? -Infinity;
      if (year - last < def.cooldown || !def.canTrigger(WorldState.vars)) continue;
      let modP = def.annualProb;
      if (type === "Storm" && WorldState.vars.AtmosphericStability < 45) modP *= 2.5;
      if (type === "Drought" && WorldState.vars.Temperature > 60) modP *= 2.2;
      if (type === "Rain" && WorldState.vars.Water > 50) modP *= 1.8;
      const cumulativeP = 1 - Math.pow(1 - Math.min(0.95, modP), dt);
      if (Math.random() < cumulativeP) {
        this.lastNaturalYear[type] = year;
        triggeredThisStep++;
        this.executeEvent({
          type, name: def.name,
          intensity: Math.floor(30 + Math.random() * 55),
          scope: Math.floor(30 + Math.random() * 60),
          duration: 10, source: "Tự phát từ trạng thái hành tinh"
        }, year);
      }
    }
  },
  executeEvent(ev, year) {
    const def = EVENT_DEFINITIONS[ev.type];
    if (!def.canTrigger(WorldState.vars)) {
      HistoryLog.add(year, `[Hủy] ${ev.name}`, `Không đủ điều kiện môi trường: ${def.failReason}`, {}, "normal");
      return;
    }
    const durationFactor = 1 + Math.log10(Math.max(1, ev.duration)) * 0.35;
    const factor = (ev.intensity / 50) * (ev.scope / 50) * durationFactor;
    const actualChanges = WorldState.applyDeltas(def.apply(WorldState.vars, factor));
    const isMajor = ev.type === "MeteorImpact" || ev.type === "VolcanicEruption" || ev.intensity >= 80;
    HistoryLog.add(year, `${ev.name} (Cường độ ${ev.intensity}%, Phạm vi ${ev.scope}%)`, `Nguồn: ${ev.source} | Tồn tại: ${ev.duration} năm`, actualChanges, isMajor ? "danger" : "warn");
  }
};
