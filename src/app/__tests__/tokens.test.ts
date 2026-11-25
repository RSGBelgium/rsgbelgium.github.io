/**
 * @jest-environment node
 *
 * Tests for the colour tokens in src/app/globals.css (see "Color Palette" in
 * README.md): every text pairing passes WCAG AA in both themes, text on glass
 * passes over the worst ground that can sit under it, and the hex copies that
 * scripts read match the channels that Tailwind uses.
 */

import fs from "node:fs";
import path from "node:path";

type RGB = [number, number, number];

const read = (file: string) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const globals = read("globals.css");
const header = read("_components/header.module.css");

/** The declarations of the first rule with this selector at the top level of `@layer base`. */
function block(selector: string): string {
  const match = new RegExp(`\\n  ${selector.replace(".", "\\.")} \\{([\\s\\S]*?)\\n  \\}`).exec(
    globals,
  );
  if (!match) throw new Error(`No "${selector}" block in globals.css`);
  return match[1];
}

/** The `--color-*` channel tokens declared in a block, by name. */
function channels(css: string): Record<string, RGB> {
  const tokens: Record<string, RGB> = {};
  for (const [, name, r, g, b] of css.matchAll(/--color-([\w-]+):\s*(\d+) (\d+) (\d+);/g)) {
    tokens[name] = [Number(r), Number(g), Number(b)];
  }
  return tokens;
}

/** A custom property's value in a block, e.g. "rgb(3 22 58 / 0.55)" or "#00347d". */
function property(css: string, name: string): string {
  const match = new RegExp(`--${name}:\\s*([^;]+);`).exec(css);
  if (!match) throw new Error(`No --${name} in globals.css`);
  return match[1].trim();
}

/** Parses "rgb(3 22 58 / 0.55)" into a colour and its alpha. */
function translucent(value: string): { rgb: RGB; alpha: number } {
  const match = /rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/.exec(value);
  if (!match) throw new Error(`Not an rgb() colour with alpha: ${value}`);
  return { rgb: [Number(match[1]), Number(match[2]), Number(match[3])], alpha: Number(match[4]) };
}

const hexToRgb = (hex: string): RGB =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;

/** WCAG relative luminance. */
function luminance([r, g, b]: RGB): number {
  const [R, G, B] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/** WCAG contrast ratio of two opaque colours. */
function contrast(a: RGB, b: RGB): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** A translucent colour laid over an opaque ground. */
const over = (top: RGB, alpha: number, ground: RGB): RGB =>
  top.map((c, i) => alpha * c + (1 - alpha) * ground[i]) as RGB;

const light = channels(block(":root"));
const themes: Record<string, Record<string, RGB>> = {
  light,
  dark: { ...light, ...channels(block(".dark")) },
};

const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];

/** Text colour, background: every pairing the site uses for text. */
const TEXT_PAIRS: [string, string][] = [
  ["foreground", "background"],
  ["foreground", "surface"],
  ["foreground", "surface-muted"],
  ["foreground", "highlight"],
  ["foreground-muted", "background"],
  ["foreground-muted", "surface"],
  ["foreground-muted", "surface-muted"],
  ["link", "background"],
  ["link", "surface"],
  ["link", "surface-muted"],
  ["link", "highlight"],
  ["accent-strong", "background"],
  ["accent-strong", "surface"],
  ["primary-foreground", "primary"],
  ["primary-foreground", "primary-hover"],
  // On the hero card: the headline and intro, the accent line, the nav's filled button.
  ["card-foreground", "card"],
  ["beam-light", "card"],
  ["card", "beam-light"],
];

describe.each(Object.entries(themes))("the %s theme", (_theme, tokens) => {
  test.each(TEXT_PAIRS)("%s text on %s passes AA (4.5:1)", (text, background) => {
    expect(contrast(tokens[text], tokens[background])).toBeGreaterThanOrEqual(4.5);
  });

  test("the focus outline and filled buttons stand out from the page (3:1)", () => {
    for (const ground of ["background", "surface"]) {
      expect(contrast(tokens["accent-strong"], tokens[ground])).toBeGreaterThanOrEqual(3);
      expect(contrast(tokens.primary, tokens[ground])).toBeGreaterThanOrEqual(3);
    }
  });

  test("the nav pill over the page keeps its text readable over black and white content", () => {
    // The pill's page look in header.module.css: the surface colour at this alpha.
    const alpha = Number(/--nav-bg:\s*rgb\(var\(--color-surface\) \/ ([\d.]+)\)/.exec(header)![1]);
    for (const content of [BLACK, WHITE, tokens.card]) {
      const pill = over(tokens.surface, alpha, content);
      expect(contrast(tokens.foreground, pill)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("the hex copies for scripts match the channels", () => {
    const rootCss = block(":root");
    for (const name of ["card", "beam", "beam-light", "pulse", "data-1", "data-2", "data-3"]) {
      expect(hexToRgb(property(rootCss, name))).toEqual(tokens[name]);
    }
  });
});

describe("glass", () => {
  const rootCss = block(":root");
  const { card, beam, "beam-light": beamLight, pulse } = light;

  test("white text on the dark glass pill passes AA over every colour of the card's light", () => {
    const glass = translucent(property(rootCss, "glass"));
    for (const ground of [card, beam, beamLight, pulse]) {
      expect(contrast(WHITE, over(glass.rgb, glass.alpha, ground))).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("white text on the frosted button passes AA over the card", () => {
    const frost = translucent(property(rootCss, "frost"));
    expect(contrast(WHITE, over(frost.rgb, frost.alpha, card))).toBeGreaterThanOrEqual(4.5);
  });
});
