import { BEAT_PERIOD, BPM, heartbeat } from "../heartbeat";

describe("heartbeat", () => {
  test("beats at a resting heart rate of 62 bpm", () => {
    expect(BPM).toBe(62);
    expect(BEAT_PERIOD).toBeCloseTo(60 / 62);
    for (const t of [0.1, 0.37, 0.8]) {
      expect(heartbeat(t + BEAT_PERIOD)).toBeCloseTo(heartbeat(t));
      expect(heartbeat(t + 7 * BEAT_PERIOD)).toBeCloseTo(heartbeat(t));
    }
  });

  test("peaks at 1 on the first beat, with a weaker second beat (lub-dub)", () => {
    expect(heartbeat(0)).toBe(0);
    expect(heartbeat(0.05)).toBeCloseTo(1);
    const second = heartbeat(BEAT_PERIOD * 0.3 + 0.04);
    expect(second).toBeGreaterThan(0.55);
    expect(second).toBeLessThan(1);
    expect(heartbeat(BEAT_PERIOD * 0.98)).toBeLessThan(0.1);
  });

  test("stays within 0..1", () => {
    for (let t = -2; t < 4; t += 0.013) {
      const value = heartbeat(t);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });
});
