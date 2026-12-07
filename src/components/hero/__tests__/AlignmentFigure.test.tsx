import { render, screen, within } from "@testing-library/react";
import AlignmentFigure from "../AlignmentFigure";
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

/** An IntersectionObserver that never reports anything. */
class SilentObserver {
  observe = jest.fn();
  disconnect = jest.fn();
  unobserve = jest.fn();
  takeRecords = jest.fn(() => []);
}

describe("AlignmentFigure", () => {
  const originalMatchMedia = window.matchMedia;
  const originalObserver = window.IntersectionObserver;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    window.IntersectionObserver = originalObserver;
  });

  test("is a figure named by its title: the family and the Pfam accession", () => {
    render(<AlignmentFigure />);
    const figure = screen.getByRole("figure");
    expect(figure).toHaveAccessibleName(/^Homeodomain/);
    expect(figure).toHaveAccessibleName(/Pfam PF00046, seed alignment/);
    expect(figure).toHaveAccessibleName(/11 of 135 sequences, 9 species/);
  });

  test("says how to read the colours and names the source and the licence", () => {
    render(<AlignmentFigure />);
    expect(screen.getByText(/at least 80% of a column shares a class/)).toHaveTextContent(
      "hydrophobic black, polar yellow, charged red.",
    );
    expect(screen.getByText(/^Data:/)).toHaveTextContent(/^Data: Pfam \d+\.\d+ via InterPro/);
    expect(screen.getByText(/^Data:/)).toHaveTextContent(/, CC0 1\.0\.$/);
    expect(screen.getByRole("link", { name: /^InterPro/ })).toHaveAttribute("href", data.url);
  });

  test("keeps the residues as real text, hidden from screen readers behind a short description", () => {
    const { container } = render(<AlignmentFigure />);
    const grid = container.querySelector('[aria-hidden="true"]') as HTMLElement;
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
    window.IntersectionObserver = SilentObserver as unknown as typeof IntersectionObserver;
    render(<AlignmentFigure />);
    expect(screen.getByRole("figure")).toHaveAttribute("data-fill", "armed");
  });

  test("is complete from the start under reduced motion", () => {
    mockMatchMedia(true);
    window.IntersectionObserver = SilentObserver as unknown as typeof IntersectionObserver;
    render(<AlignmentFigure />);
    expect(screen.getByRole("figure")).not.toHaveAttribute("data-fill");
  });
});
