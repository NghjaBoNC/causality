import { EVENT_DEFINITIONS } from '../data/events.js';
import { WorldState } from '../core/state.js';
import { HistoryLog } from '../core/log.js';
import { EventSystem } from '../core/events.js';
import { SimulationEngine, TimeSystem } from '../core/engine.js';

export const UIController = {
  statMeta: [
    { key: "Temperature", label: "Nhiệt độ (Temperature)", color: "#f97316" },
    { key: "Water", label: "Lượng nước (Water)", color: "#38bdf8" },
    { key: "Oxygen", label: "Nồng độ Oxy (Oxygen)", color: "#34d399" },
    { key: "AtmosphericStability", label: "Ổn định khí quyển", color: "#a78bfa" },
    { key: "SoilMoisture", label: "Độ ẩm đất (Soil Moisture)", color: "#eab308" }
  ],
  init() {
    const sel = document.getElementById("eventTypeSelect");
    for (const [key, def] of Object.entries(EVENT_DEFINITIONS)) {
      const opt = document.createElement("option");
      opt.value = key; opt.textContent = def.name; sel.appendChild(opt);
    }
    sel.addEventListener("change", () => this.updateEventHint());
    this.updateEventHint();
    document.getElementById("inpIntensity").addEventListener("input", e => document.getElementById("valIntensity").textContent = e.target.value);
    document.getElementById("inpScope").addEventListener("input", e => document.getElementById("valScope").textContent = e.target.value);
    document.querySelectorAll("#speedBtns button").forEach(btn => btn.addEventListener("click", () => TimeSystem.setSpeed(Number(btn.dataset.speed))));
    document.querySelectorAll("#skipBtns button").forEach(btn => btn.addEventListener("click", () => SimulationEngine.advance(Number(btn.dataset.skip))));
    document.getElementById("btnSchedule").addEventListener("click", () => this.scheduleCustomEvent());
    HistoryLog.add(0, "Khởi tạo hành tinh sơ khai", "Hệ thống sẵn sàng. Hãy tạo nguyên nhân hoặc cho thời gian trôi để quan sát.", {}, "normal");
    this.render();
  },
  updateEventHint() { document.getElementById("eventHint").textContent = EVENT_DEFINITIONS[document.getElementById("eventTypeSelect").value].desc; },
  isAutoPauseEnabled() { return document.getElementById("autoPauseCheck").checked; },
  scheduleCustomEvent() {
    const type = document.getElementById("eventTypeSelect").value;
    const intensity = Number(document.getElementById("inpIntensity").value);
    const scope = Number(document.getElementById("inpScope").value);
    const duration = Number(document.getElementById("inpDuration").value);
    const delay = Number(document.getElementById("inpDelay").value);
    EventSystem.schedule(type, { intensity, scope, duration, delay, source: "Người chơi" });
    HistoryLog.add(WorldState.year, `Đã lên lịch: ${EVENT_DEFINITIONS[type].name}`, `Dự kiến kích hoạt sau ${delay} năm (Năm ${Math.floor(WorldState.year + delay)})`, {}, "normal");
    this.render();
  },
  formatYear(y) {
    if (y >= 1e9) return (y / 1e9).toFixed(2) + " tỷ năm";
    if (y >= 1e6) return (y / 1e6).toFixed(2) + " triệu năm";
    if (y >= 1e4) return (y / 1e3).toFixed(1) + " nghìn năm";
    return Math.floor(y).toLocaleString("vi-VN") + " năm";
  },
  render() {
    document.getElementById("clockDisplay").textContent = "Thời gian: " + this.formatYear(WorldState.year);
    document.getElementById("statsContainer").innerHTML = this.statMeta.map(m => {
      const val = WorldState.vars[m.key];
      return `<div class="stat-row"><div class="stat-head"><span>${m.label}</span><span style="font-weight:700;color:${m.color}">${val.toFixed(1)}</span></div><div class="bar-bg"><div class="bar-fill" style="width:${val}%;background:${m.color}"></div></div></div>`;
    }).join("");
    document.getElementById("queueCount").textContent = EventSystem.queue.length;
    document.getElementById("queueList").innerHTML = EventSystem.queue.length === 0
      ? `<div style="font-size:11px;color:var(--muted)">Chưa có sự kiện nào đang chờ.</div>`
      : EventSystem.queue.map(ev => `<div class="item"><div class="item-meta"><span>${ev.name}</span><span>Còn ${Math.max(0, Math.ceil(ev.triggerYear - WorldState.year))} năm</span></div><div>Cường độ: ${ev.intensity}% | Phạm vi: ${ev.scope}% | Tồn tại: ${ev.duration}y</div></div>`).join("");
    document.getElementById("logCount").textContent = HistoryLog.entries.length;
    document.getElementById("logList").innerHTML = HistoryLog.entries.map(item => `<div class="item ${item.severity}"><div class="item-meta"><span>Năm ${this.formatYear(item.year)}</span><span>${item.changeStr}</span></div><div style="font-weight:600;color:#fff">${item.title}</div><div style="color:var(--muted);font-size:10.5px">${item.cause}</div></div>`).join("");
    this.renderPlanet();
  },
  renderPlanet() {
    const canvas = document.getElementById("planetCanvas"), ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2, r = 82;
    const { Temperature, Water, Oxygen, AtmosphericStability, SoilMoisture } = WorldState.vars;
    ctx.clearRect(0, 0, w, h);
    const atmoAlpha = Math.max(0.1, (Oxygen + AtmosphericStability) / 220);
    const atmoGrad = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r + 18);
    atmoGrad.addColorStop(0, `rgba(56, 189, 248, ${atmoAlpha})`);
    atmoGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = atmoGrad; ctx.beginPath(); ctx.arc(cx, cy, r + 18, 0, Math.PI * 2); ctx.fill();
    let baseColor = "#6b4f3a";
    if (Temperature > 72) baseColor = "#c2410c";
    else if (Temperature < 18) baseColor = "#bae6fd";
    else if (SoilMoisture > 45) baseColor = "#3f6212";
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = baseColor; ctx.fillRect(0, 0, w, h);
    if (Water > 2) {
      const waterY = (cy + r) - (Water / 100) * (r * 2);
      ctx.fillStyle = Temperature < 12 ? "rgba(224, 242, 254, 0.88)" : "rgba(14, 165, 233, 0.82)";
      ctx.fillRect(0, waterY, w, h);
    }
    const cloudOpacity = (100 - AtmosphericStability) / 140 + (Water / 300);
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.65, cloudOpacity)})`;
    ctx.fillRect(cx - r, cy - 28, r * 2, 10); ctx.fillRect(cx - r, cy + 14, r * 2, 8);
    const shadow = ctx.createRadialGradient(cx - 28, cy - 28, 10, cx, cy, r);
    shadow.addColorStop(0, "rgba(255,255,255,0.12)"); shadow.addColorStop(0.7, "rgba(0,0,0,0.15)"); shadow.addColorStop(1, "rgba(0,0,0,0.75)");
    ctx.fillStyle = shadow; ctx.fillRect(0, 0, w, h); ctx.restore();
    let desc = "Hành tinh ôn hòa";
    if (Temperature > 75) desc = "Bề mặt nung chảy, bốc hơi mạnh";
    else if (Temperature < 15) desc = "Kỷ băng hà toàn cầu";
    else if (Water > 75) desc = "Thế giới đại dương bao phủ";
    else if (SoilMoisture < 12) desc = "Hành tinh khô cằn, bụi đá";
    else if (Oxygen > 25 && SoilMoisture > 40) desc = "Môi trường lý tưởng cho sinh quyển";
    document.getElementById("planetSummary").textContent = desc;
    document.getElementById("eraTag").textContent = WorldState.year < 10000 ? "Kỷ Nguyên Sơ Khai" : WorldState.year < 1e6 ? "Kỷ Định Hình Khí Quyển" : "Kỷ Cổ Địa Chất";
  }
};
