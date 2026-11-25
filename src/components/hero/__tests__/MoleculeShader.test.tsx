import { act, render, screen } from "@testing-library/react";
import { createMoleculeRenderer } from "../molecule-renderer";
import MoleculeShader, { STILL } from "../MoleculeShader";
import structure from "../pdx1-dna-structure.json";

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

/** Renders the figure and lets the after-load start run. */
async function renderMolecule() {
  const result = render(<MoleculeShader />);
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
  return result;
}

describe("MoleculeShader", () => {
  const original = window.matchMedia;
  let getContext: jest.SpyInstance;

  beforeEach(() => {
    getContext = jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  afterEach(() => {
    window.matchMedia = original;
    getContext.mockRestore();
  });

  test("is a figure captioned with the structure and its PDB entry", async () => {
    mockMatchMedia([]);
    await renderMolecule();
    const figure = screen.getByRole("figure", { name: /PDX1 homeodomain bound to DNA, PDB 2H1K/ });
    expect(figure).toHaveTextContent(/recognition helix in yellow/);
    expect(structure.pdb).toBe("2H1K");
  });

  test("captions the drawing in plain text under it, not on a glass chip", async () => {
    mockMatchMedia([]);
    const { container } = await renderMolecule();
    const caption = screen.getByText(/PDX1 homeodomain bound to DNA/);
    expect(caption.tagName).toBe("FIGCAPTION");
    expect(caption).not.toHaveClass("glass");
    expect(caption).not.toHaveClass("frost");
    const frame = container.querySelector('[aria-hidden="true"]')!;
    expect(frame.compareDocumentPosition(caption) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  test("shows a still picture of the drawing, hidden from screen readers with the canvas", async () => {
    mockMatchMedia([]);
    const { container } = await renderMolecule();
    const frame = container.querySelector('[aria-hidden="true"]')!;
    expect(frame.querySelector("canvas")).not.toBeNull();
    const still = frame.querySelector("img")!;
    expect(still).toHaveAttribute("alt", "");
    expect(still.getAttribute("src")).toContain(encodeURIComponent(STILL.src));
  });

  test("tries WebGL after the page has loaded, and keeps the still picture when there is none", async () => {
    mockMatchMedia([]);
    const { container } = await renderMolecule();
    expect(getContext).toHaveBeenCalledWith("webgl", expect.objectContaining({ alpha: true }));
    expect(container.querySelector("[data-ready]")).toBeNull();
  });

  test("never starts WebGL on phones or under reduced motion", async () => {
    mockMatchMedia(["max-width: 767px"]);
    await renderMolecule();
    mockMatchMedia(["prefers-reduced-motion"]);
    await renderMolecule();
    expect(getContext).not.toHaveBeenCalled();
  });
});

describe("createMoleculeRenderer", () => {
  test("returns null without WebGL", () => {
    const canvas = document.createElement("canvas");
    jest.spyOn(canvas, "getContext").mockReturnValue(null);
    expect(createMoleculeRenderer(canvas, structure)).toBeNull();
  });
});
