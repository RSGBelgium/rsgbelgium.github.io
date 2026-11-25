import { render, screen, within } from "@testing-library/react";
import AlignmentPaper from "../AlignmentPaper";
import data from "../homeodomain-alignment.json";
import structure from "../pdx1-dna-structure.json";

/** Installs a matchMedia that answers `reduce` for the reduced-motion query and false otherwise. */
function mockMatchMedia(reduce: boolean) {
  window.matchMedia = jest.fn((query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reduce : false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe("AlignmentPaper", () => {
  const original = window.matchMedia;

  afterEach(() => {
    window.matchMedia = original;
    document.documentElement.style.removeProperty("--hero-p");
  });

  test("is a figure named by its title: the family, the PDB entry and the Pfam accession", () => {
    render(<AlignmentPaper />);
    const figure = screen.getByRole("figure");
    expect(figure).toHaveAccessibleName(/^Homeodomain/);
    expect(figure).toHaveAccessibleName(/PDB 2H1K, Pfam PF00046/);
    expect(figure).toHaveAccessibleName(/11 of 135 seed sequences, 9 species/);
  });

  test("captions both panels and names the sources and the licence", () => {
    render(<AlignmentPaper />);
    expect(
      screen.getByText(
        /The PDX1 homeodomain on DNA \(hamster, the same sequence as PDX1_HUMAN in b\)/,
      ),
    ).toHaveTextContent("protein black, recognition helix yellow, DNA red.");
    expect(screen.getByText(/at least 80% of a column shares a class/)).toHaveTextContent(
      "hydrophobic black, polar yellow, charged red.",
    );
    expect(screen.getByText(/^Data:/)).toHaveTextContent(
      /Data: PDB.*and Pfam \d+\.\d+ via InterPro/,
    );
    expect(screen.getByText(/^Data:/)).toHaveTextContent(/, CC0 1\.0\.$/);
    expect(screen.getByRole("link", { name: /^PDB/ })).toHaveAttribute("href", structure.url);
    expect(screen.getByRole("link", { name: /^InterPro/ })).toHaveAttribute("href", data.url);
  });

  test("keeps the residues as real text; screen readers get a description of both panels", () => {
    const { container } = render(<AlignmentPaper />);
    const hidden = Array.from(container.querySelectorAll<HTMLElement>('[aria-hidden="true"]'));
    const structurePanel = hidden.find((el) => el.querySelector("img"))!;
    expect(structurePanel.querySelector("img")).toHaveAttribute("alt", "");
    // next/image rewrites the src in tests (the static export serves the file as it is)
    expect(structurePanel.querySelector("img")?.getAttribute("src")).toContain(
      encodeURIComponent(structure.image),
    );
    const grid = hidden.find((el) => el.textContent?.includes(data.rows[0].seq))!;
    const first = data.rows[0];
    // the wide layout holds each sequence on one line
    const row = within(grid).getAllByText(first.name)[0].parentElement as HTMLElement;
    expect(row.textContent).toBe(first.name + first.seq);
    const description = screen.getByText(/Panel b aligns 11 homeodomain sequences from 9 species/);
    expect(description).toHaveClass("sr-only");
    expect(description).toHaveTextContent(/Panel a draws the PDX1 homeodomain bound to DNA/);
  });

  test("arms the fill-in when motion is allowed", () => {
    mockMatchMedia(false);
    render(<AlignmentPaper />);
    expect(screen.getByRole("figure")).toHaveAttribute("data-fill", "armed");
  });

  test("is complete from the start under reduced motion", () => {
    mockMatchMedia(true);
    const { container } = render(<AlignmentPaper />);
    expect(screen.getByRole("figure")).not.toHaveAttribute("data-fill");
    expect(container.querySelector("[data-rise]")).toBeNull();
  });
});
