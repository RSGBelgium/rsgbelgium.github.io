import { render, screen, within } from "@testing-library/react";
import AlignmentPaper from "../AlignmentPaper";
import data from "../homeodomain-alignment.json";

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

  test("is a figure named by its caption, with the family and the accession", () => {
    render(<AlignmentPaper />);
    const figure = screen.getByRole("figure");
    expect(figure).toHaveAccessibleName(/Homeodomain/);
    expect(figure).toHaveAccessibleName(/Pfam PF00046, seed alignment/);
    expect(figure).toHaveAccessibleName(/11 of 135 sequences, 9 species/);
  });

  test("states the source and the licence under the figure, and links the entry", () => {
    render(<AlignmentPaper />);
    expect(screen.getByText(/Data: Pfam \d+\.\d+ via/)).toHaveTextContent("(EMBL-EBI), CC0 1.0.");
    expect(screen.getByText(/hydrophobic black, polar yellow, charged red/)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /InterPro/ });
    expect(link).toHaveAttribute("href", data.url);
    expect(link).toHaveAttribute("target", "_blank");
  });

  test("keeps the residues as real text, hidden from screen readers behind a short description", () => {
    const { container } = render(<AlignmentPaper />);
    const grid = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(grid).not.toBeNull();
    const first = data.rows[0];
    // the wide layout holds each sequence on one line
    const row = within(grid).getAllByText(first.name)[0].parentElement as HTMLElement;
    expect(row.textContent).toBe(first.name + first.seq);
    expect(screen.getByText(/Alignment of 11 homeodomain sequences from 9 species/)).toHaveClass(
      "sr-only",
    );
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
