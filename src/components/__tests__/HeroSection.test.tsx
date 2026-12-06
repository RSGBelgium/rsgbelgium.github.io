import { render, screen } from "@testing-library/react";
import HeroSection from "../HeroSection";

const props = {
  headline: "Welcome to RSG Belgium",
  introText: "Your hub for bioinformatics students.",
  ctaLabel: "Learn More About Us",
  ctaLink: "/about",
};

describe("HeroSection", () => {
  test("renders the headline as the page's h1", () => {
    render(<HeroSection {...props} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(props.headline);
  });

  test("sets the headline's last two words on an accent line, the last one in italic", () => {
    render(<HeroSection {...props} />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent(/^Welcome to RSG Belgium$/);
    expect(screen.getByText("Belgium")).toHaveClass("italic");
    expect(screen.getByText("Belgium").parentElement).toHaveClass("accent");
    expect(screen.getByText("Belgium").parentElement).toHaveTextContent(/^RSG Belgium$/);
  });

  test("keeps a headline no longer than the accent as it is, with no accent line", () => {
    const { container } = render(<HeroSection {...props} headline="RSG-Belgium" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^RSG-Belgium$/);
    expect(container.querySelector(".accent")).toBeNull();
  });

  test("renders the intro text and the call-to-action link", () => {
    render(<HeroSection {...props} />);
    expect(screen.getByText(props.introText)).toBeInTheDocument();
    const cta = screen.getByRole("link", { name: props.ctaLabel });
    expect(cta).toHaveAttribute("href", props.ctaLink);
    expect(cta).toHaveClass("button-primary");
    expect(cta).not.toHaveClass("frost");
  });

  test("is a light card that leaves the nav pill in its page style", () => {
    render(<HeroSection {...props} />);
    const card = screen.getByRole("heading", { level: 1 }).closest(".grain");
    expect(card).not.toBeNull();
    expect(card).not.toHaveAttribute("data-nav-ground");
  });

  test("puts the ground over the CSS beams and the figure after the card", () => {
    render(
      <HeroSection
        {...props}
        ground={<canvas data-testid="shader" />}
        figure={<figure data-testid="alignment" />}
      />,
    );
    const card = screen.getByRole("heading", { level: 1 }).closest(".grain")!;
    const shader = screen.getByTestId("shader");
    const alignment = screen.getByTestId("alignment");

    expect(card).toContainElement(shader);
    expect(shader.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(card).not.toContainElement(alignment);
    expect(card.compareDocumentPosition(alignment) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  test("renders no figure slot without a figure", () => {
    const { container } = render(<HeroSection {...props} />);
    expect(container.querySelector("section")!.children).toHaveLength(1);
  });
});
