import { render, screen, within } from "@testing-library/react";
import type { PostWithPicture } from "@/lib/post-picture";
import NewsCard from "../NewsCard";
import { makePost } from "@/test-utils/fixtures";

const withPoster: PostWithPicture = {
  ...makePost({
    slug: "2026-05-15-speakers",
    title: "Meet the speakers",
    date: "2026-05-15",
    excerpt: "Three talks in Antwerp.",
  }),
  picture: { src: "/images/poster/speakers.webp", width: 1200, height: 1200 },
};

const withoutPicture = makePost({
  slug: "2018-02-12-looking-back",
  title: "Looking back",
  date: "2018-02-12",
  excerpt: "Our first meeting of 2018.",
});

describe("NewsCard", () => {
  test("has one link, the title, stretched over the card", () => {
    render(<NewsCard post={withPoster} />);
    const card = screen.getByRole("article");
    const links = within(card).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "/news/2026-05-15-speakers");
    expect(links[0]).toHaveClass("link-card-link");
    expect(card).toHaveClass("link-card");
  });

  test("shows the author and the date in the byline by default", () => {
    render(<NewsCard post={withPoster} />);
    expect(
      screen.getByRole("heading", { level: 3, name: "Meet the speakers" }),
    ).toBeInTheDocument();
    expect(screen.getByText("RSG-Belgium")).toBeInTheDocument();
    expect(screen.getByText("May 15, 2026")).toBeInTheDocument();
    expect(screen.getByText("Three talks in Antwerp.")).toBeInTheDocument();
  });

  test("shows the date above the title and a hidden 'Read more' cue on the home page", () => {
    render(<NewsCard post={withPoster} cue="Read more →" />);
    expect(screen.queryByText("RSG-Belgium")).not.toBeInTheDocument();
    expect(screen.getByText("May 15, 2026")).toBeInTheDocument();
    expect(screen.getByText(/Read more/).closest('[aria-hidden="true"]')).not.toBeNull();
  });

  test("makes the featured post an h2 beside its picture", () => {
    render(<NewsCard post={withPoster} heading="h2" layout="wide" />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Meet the speakers" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("article")).toHaveClass("md:grid");
  });

  test("shows the RSG-Belgium logo in place of a missing picture, with the date once", () => {
    render(<NewsCard post={withoutPicture} />);
    const card = screen.getByRole("article");
    expect(card).toHaveClass("page-card");
    const logo = card.querySelector("img");
    expect(logo).toHaveAttribute("alt", "");
    expect(decodeURIComponent(logo?.getAttribute("src") ?? "")).toContain("/images/logo/rsgBe.svg");
    expect(within(card).getAllByText("February 12, 2018")).toHaveLength(1);
    expect(within(card).getByRole("heading", { level: 3 })).toHaveTextContent("Looking back");
  });
});
