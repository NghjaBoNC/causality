export const HistoryLog = {
  entries: [],
  maxEntries: 80,
  onDanger: null,
  add(year, title, cause, changes = {}, severity = "normal") {
    const changeStr = Object.entries(changes)
      .map(([k, v]) => `${this.shortName(k)} ${v > 0 ? "+" : ""}${v.toFixed(1)}`)
      .join(" | ");
    this.entries.unshift({ year: Math.floor(year), title, cause, changeStr, severity });
    if (this.entries.length > this.maxEntries) this.entries.pop();
    if (severity === "danger" && typeof this.onDanger === "function") this.onDanger();
  },
  shortName(k) {
    return ({ Temperature: "Nhiệt", Water: "Nước", Oxygen: "O₂", AtmosphericStability: "Khí quyển", SoilMoisture: "Độ ẩm đất" })[k] || k;
  }
};
