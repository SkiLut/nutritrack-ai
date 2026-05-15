import { describe, it, expect } from "vitest";
import { forecast } from "../src/services/weight.service.js";

describe("weight forecast", () => {
  it("returns null when fewer than 2 entries", () => {
    expect(forecast([], 7)).toBeNull();
    expect(
      forecast([{ id: "1", date: "2026-01-01", weightKg: 80 }], 7),
    ).toBeNull();
  });

  it("predicts linear trend", () => {
    const logs = [
      { id: "1", date: "2026-01-01", weightKg: 80 },
      { id: "2", date: "2026-01-08", weightKg: 79 },
      { id: "3", date: "2026-01-15", weightKg: 78 },
    ];
    const prediction = forecast(logs, 7);
    expect(prediction).not.toBeNull();
    expect(prediction!).toBeLessThan(78);
    expect(prediction!).toBeGreaterThan(76);
  });
});
