import { act, render } from "@testing-library/react";
import BeamShader from "../BeamShader";

/** Installs a matchMedia where only the queries in `matching` match. */
function mockMatchMedia(matching: string[]) {
  window.matchMedia = jest.fn((query: string) => ({
    matches: matching.some((m) => query.includes(m)),
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })) as unknown as typeof window.matchMedia;
}

/** Renders the shader in a card, as the hero does, and lets the after-load start run. */
async function renderInCard() {
  const result = render(
    <div data-testid="card">
      <BeamShader />
      <h1 data-beam-zone>Headline</h1>
    </div>,
  );
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
  return result;
}

describe("BeamShader", () => {
  const original = window.matchMedia;
  let getContext: jest.SpyInstance;

  beforeEach(() => {
    getContext = jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  afterEach(() => {
    window.matchMedia = original;
    getContext.mockRestore();
  });

  test("renders a decorative canvas and a still picture for phones, both hidden from screen readers", async () => {
    mockMatchMedia([]);
    const { container } = await renderInCard();
    const canvas = container.querySelector("canvas")!;
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect(canvas.previousElementSibling).toHaveAttribute("aria-hidden", "true");
  });

  test("tries WebGL after the page has loaded, and keeps the CSS ground when there is none", async () => {
    mockMatchMedia([]);
    const { container } = await renderInCard();
    expect(getContext).toHaveBeenCalledWith("webgl", expect.objectContaining({ alpha: true }));
    expect(container.querySelector("canvas")).not.toHaveAttribute("data-ready");
  });

  test("never starts WebGL on phones", async () => {
    mockMatchMedia(["max-width: 719px"]);
    await renderInCard();
    expect(getContext).not.toHaveBeenCalled();
  });
});
