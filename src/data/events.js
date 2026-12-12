export const EVENT_DEFINITIONS = {
  Rain: {
    name: "Mưa (Rain)",
    desc: "Ngưng tụ hơi nước. Cần có lượng nước tối thiểu (>10) và nhiệt độ chưa chạm ngưỡng đóng băng cực đoan (>5).",
    annualProb: 0.04, cooldown: 15,
    canTrigger: (s) => s.Water >= 10 && s.Temperature >= 5 && s.Temperature <= 90,
    failReason: "Khí quyển quá khô hoặc nhiệt độ quá khắc nghiệt để tạo mưa.",
    apply: (s, factor) => ({ Water: +4 * factor, SoilMoisture: +14 * factor, Temperature: -2.5 * factor, AtmosphericStability: +2 * factor })
  },
  Drought: {
    name: "Hạn hán (Drought)",
    desc: "Suy giảm giáng thủy kéo dài. Dễ xảy ra khi nhiệt độ cao (>45) và khí quyển bất ổn.",
    annualProb: 0.025, cooldown: 30,
    canTrigger: (s) => s.Temperature >= 35,
    failReason: "Nhiệt độ hành tinh quá thấp để hình thành hạn hán.",
    apply: (s, factor) => ({ SoilMoisture: -18 * factor, Water: -6 * factor, Temperature: +3.5 * factor, AtmosphericStability: -3 * factor })
  },
  Storm: {
    name: "Bão (Storm)",
    desc: "Giải phóng năng lượng đối lưu mạnh. Yêu cầu có nước (>15) và chênh lệch năng lượng khí quyển.",
    annualProb: 0.03, cooldown: 20,
    canTrigger: (s) => s.Water >= 15 && s.Temperature >= 15,
    failReason: "Thiếu hơi nước hoặc nhiệt năng để duy trì xoáy thuận.",
    apply: (s, factor) => ({ AtmosphericStability: -14 * factor, SoilMoisture: +9 * factor, Water: +2 * factor, Temperature: -1.5 * factor })
  },
  VolcanicEruption: {
    name: "Núi lửa phun trào (Volcanic Eruption)",
    desc: "Phun trào vật chất từ lớp phủ. Bơm khí nhà kính, tro bụi và làm tiêu hao oxy tự do.",
    annualProb: 0.008, cooldown: 80,
    canTrigger: () => true, failReason: "",
    apply: (s, factor) => ({ Temperature: +8 * factor, AtmosphericStability: -16 * factor, Oxygen: -5 * factor, Water: -2 * factor })
  },
  MeteorImpact: {
    name: "Thiên thạch va chạm (Meteor Impact)",
    desc: "Va chạm động năng cực lớn. Gây mùa đông va chạm, phá vỡ ổn định khí quyển, có thể mang theo băng nước.",
    annualProb: 0.0005, cooldown: 500,
    canTrigger: () => true, failReason: "",
    apply: (s, factor) => ({ Temperature: -15 * factor, AtmosphericStability: -28 * factor, Oxygen: -10 * factor, Water: +5 * factor, SoilMoisture: -8 * factor })
  }
};
