import {
  createBeamRenderer,
  FALLBACK_PALETTE,
  parseColor,
  readColor,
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

describe("readColor", () => {
  test("takes the first name that holds a colour, else the fallback", () => {
    const style = styleWith({ "--a": "nonsense", "--b": "#000000" });
    expect(readColor(style, ["--a", "--b"], [1, 1, 1])).toEqual([0, 0, 0]);
    expect(readColor(style, ["--missing"], [1, 1, 1])).toEqual([1, 1, 1]);
  });
});

describe("readPalette", () => {
  test("falls back to the tokens' colours when the custom properties are missing", () => {
    expect(readPalette(styleWith({}))).toEqual(FALLBACK_PALETTE);
    expect(FALLBACK_PALETTE.card).toEqual(parseColor("#00347D"));
    expect(FALLBACK_PALETTE.beam).toEqual(parseColor("#868686"));
    expect(FALLBACK_PALETTE.beamLight).toEqual(parseColor("#D1D1D1"));
  });

  test("reads --color-* tokens first, then the short names", () => {
    const palette = readPalette(
      styleWith({ "--color-card": "1 2 3", "--card": "#ffffff", "--beam": "#000000" }),
    );
    expect(palette.card).toEqual([1 / 255, 2 / 255, 3 / 255]);
    expect(palette.beam).toEqual([0, 0, 0]);
    expect(palette.beamLight).toEqual(FALLBACK_PALETTE.beamLight);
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
