import {
  BEAT_PERIOD,
  BPM,
  createBeamRenderer,
  FALLBACK_PALETTE,
  heartbeat,
  parseColor,
  readPalette,
} from "../beam-renderer";

/** A computed style that only knows the given custom properties. */
const styleWith = (values: Record<string, string>) => ({
  getPropertyValue: (name: string) => values[name] ?? "",
});

describe("parseColor", () => {
  test("reads the site's token format: bare RGB channels", () => {
    expect(parseColor(" 0 52 125 ")).toEqual([0, 52 / 255, 125 / 255]);
  });

  test("reads hex and rgb() colours", () => {
    expect(parseColor("#00347D")).toEqual([0, 52 / 255, 125 / 255]);
    expect(parseColor("#fff")).toEqual([1, 1, 1]);
    expect(parseColor("rgb(0, 52, 125)")).toEqual([0, 52 / 255, 125 / 255]);
    expect(parseColor("rgb(0 52 125 / 50%)")).toEqual([0, 52 / 255, 125 / 255]);
  });

  test("rejects empty and malformed values", () => {
    expect(parseColor("")).toBeNull();
    expect(parseColor("blue")).toBeNull();
    expect(parseColor("0 52")).toBeNull();
    expect(parseColor("0 52 300")).toBeNull();
    expect(parseColor("#12345")).toBeNull();
  });
});

describe("readPalette", () => {
  test("falls back to the Direction C colours when the tokens are missing", () => {
    expect(readPalette(styleWith({}))).toEqual(FALLBACK_PALETTE);
    expect(FALLBACK_PALETTE.card).toEqual(parseColor("#00347D"));
    expect(FALLBACK_PALETTE.beam).toEqual(parseColor("#4F86E0"));
    expect(FALLBACK_PALETTE.beamLight).toEqual(parseColor("#BBD3FF"));
    expect(FALLBACK_PALETTE.pulse).toEqual(parseColor("#E385EC"));
  });

  test("reads --color-* tokens first, then the short names", () => {
    const palette = readPalette(
      styleWith({
        "--color-card": "1 2 3",
        "--card": "#ffffff",
        "--beam": "#000000",
        "--color-pulse": "rgb(255, 0, 0)",
      }),
    );
    expect(palette.card).toEqual([1 / 255, 2 / 255, 3 / 255]);
    expect(palette.beam).toEqual([0, 0, 0]);
    expect(palette.beamLight).toEqual(FALLBACK_PALETTE.beamLight);
    expect(palette.pulse).toEqual([1, 0, 0]);
  });
});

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

describe("createBeamRenderer", () => {
  test("returns null without WebGL, so the card keeps its CSS ground", () => {
    const canvas = document.createElement("canvas");
    const getContext = jest.spyOn(canvas, "getContext").mockReturnValue(null);
    expect(createBeamRenderer(canvas)).toBeNull();
    expect(getContext).toHaveBeenCalledWith("webgl", expect.objectContaining({ alpha: true }));
  });
});
