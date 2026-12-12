export const WorldState = {
  year: 0,
  vars: { Temperature: 42, Water: 28, Oxygen: 8, AtmosphericStability: 65, SoilMoisture: 22 },
  clamp(v) { return Math.max(0, Math.min(100, v)); },
  applyDeltas(deltas) {
    const actualChanges = {};
    for (const [key, delta] of Object.entries(deltas)) {
      if (this.vars[key] === undefined || !delta) continue;
      const prev = this.vars[key];
      const next = this.clamp(prev + delta);
      const diff = next - prev;
      if (Math.abs(diff) >= 0.01) { this.vars[key] = next; actualChanges[key] = diff; }
    }
    return actualChanges;
  }
};
