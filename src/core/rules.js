import { WorldState } from './state.js';
import { HistoryLog } from './log.js';

export const CausalRules = {
  cooldowns: {},
  evaluate(year, dt) {
    const s = WorldState.vars;
    const dtScale = Math.min(dt, 50) / 10;
    const evapRate = ((s.Temperature - 45) / 100) * 1.4 * dtScale;
    const soilTarget = s.Water * 0.85 - Math.max(0, s.Temperature - 50) * 0.4;
    const soilDrift = (soilTarget - s.SoilMoisture) * 0.06 * dtScale;
    const atmoRecovery = ((70 - s.AtmosphericStability) * 0.025) * dtScale;
    const oxygenDrift = (s.Water > 30 && s.Oxygen < 21 ? 0.04 : -0.01) * dtScale;

    WorldState.applyDeltas({ Water: -evapRate, SoilMoisture: soilDrift, AtmosphericStability: atmoRecovery, Oxygen: oxygenDrift });

    this.checkRule(year, "evap_condensation", s.Temperature > 68 && s.Water > 45, 120, () => {
      const diff = WorldState.applyDeltas({ AtmosphericStability: -10, Water: -4 });
      HistoryLog.add(year, "Bốc hơi cực đoan gây nhiễu loạn khí quyển", "Nguyên nhân: Nhiệt độ cao (>68) kết hợp lượng nước lớn (>45)", diff, "warn");
    });
    this.checkRule(year, "ice_albedo", s.Temperature < 18 && s.Water > 25, 150, () => {
      const diff = WorldState.applyDeltas({ Temperature: -5, SoilMoisture: -8 });
      HistoryLog.add(year, "Hiệu ứng phản xạ băng tuyết (Ice-Albedo)", "Nguyên nhân: Nhiệt độ giảm sâu (<18) đóng băng bề mặt nước", diff, "warn");
    });
    this.checkRule(year, "atmo_collapse", s.AtmosphericStability < 20, 200, () => {
      const diff = WorldState.applyDeltas({ Temperature: +6, Oxygen: -4, SoilMoisture: -6 });
      HistoryLog.add(year, "Khí quyển mất ổn định nghiêm trọng", "Nguyên nhân: Độ ổn định khí quyển rơi xuống dưới ngưỡng 20", diff, "danger");
    });
    this.checkRule(year, "runaway_greenhouse", s.Temperature > 85 && s.AtmosphericStability < 35, 250, () => {
      const diff = WorldState.applyDeltas({ Water: -12, SoilMoisture: -15, Temperature: +4 });
      HistoryLog.add(year, "Hiệu ứng nhà kính mất kiểm soát", "Nguyên nhân: Nhiệt độ >85 và khí quyển bất ổn làm bay hơi đại dương", diff, "danger");
    });
    this.checkRule(year, "arid_desertification", s.SoilMoisture < 10 && s.Water < 15, 180, () => {
      const diff = WorldState.applyDeltas({ Temperature: +4, AtmosphericStability: -5 });
      HistoryLog.add(year, "Sa mạc hóa toàn bề mặt", "Nguyên nhân: Độ ẩm đất (<10) và lượng nước (<15) cạn kiệt", diff, "warn");
    });
  },
  checkRule(year, id, condition, cooldownYears, action) {
    if (!condition) return;
    const last = this.cooldowns[id] ?? -Infinity;
    if (year - last >= cooldownYears) { this.cooldowns[id] = year; action(); }
  }
};
