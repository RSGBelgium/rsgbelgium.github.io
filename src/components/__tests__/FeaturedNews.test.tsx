import { render, screen, within } from "@testing-library/react";
import type { PostWithPicture } from "@/lib/post-picture";
import FeaturedNews from "../FeaturedNews";
import { makePost } from "@/test-utils/fixtures";
import { originalSrc } from "@/test-utils/next-image";

const LOGO = "/images/logo/rsgBe.svg";

const posts: PostWithPicture[] = [
  {
    ...makePost({
      slug: "news-1",
      title: "First news article",
      date: "2023-10-01",
      excerpt: "This is the excerpt for the first news.",
    }),
    picture: { src: "/images/poster/news1.jpg", width: 1200, height: 1200 },
  },
  {
    ...makePost({
      slug: "news-2",
      title: "Second news article",
      date: "2023-10-02",
      excerpt: "Excerpt for the second article.",
    }),
    picture: { src: "/images/photo_gallery/news2.webp", width: 1366, height: 768 },
  },
  makePost({ slug: "news-3", title: "Third news article without image", date: "2023-10-03" }),
];

describe("FeaturedNews", () => {
  test("renders the section heading", () => {
    render(<FeaturedNews posts={posts} />);
    expect(screen.getByRole("heading", { level: 2, name: "Latest News" })).toBeInTheDocument();
  });

  test("renders one card per post with its title as the only link", () => {
    render(<FeaturedNews posts={posts} />);
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(posts.length);

    cards.forEach((card, index) => {
      const links = within(card).getAllByRole("link");
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveAccessibleName(posts[index].title);
      expect(links[0]).toHaveAttribute("href", `/news/${posts[index].slug}`);
      expect(within(card).getByRole("heading", { level: 3 })).toHaveTextContent(posts[index].title);
    });
  });

  test("shows the formatted date and the excerpt", () => {
    render(<FeaturedNews posts={posts} />);
    expect(screen.getByText("October 1, 2023")).toHaveAttribute("dateTime", "2023-10-01");
    expect(screen.getByText(posts[0].excerpt!)).toBeInTheDocument();
  });

  test("hides the 'Read more' cue from screen readers", () => {
    render(<FeaturedNews posts={posts} />);
    const cues = screen.getAllByText(/Read more/);
    expect(cues).toHaveLength(posts.length);
    for (const cue of cues) {
      expect(cue.closest('[aria-hidden="true"]')).not.toBeNull();
      expect(cue.closest("a")).toBeNull();
    }
  });

  test("shows each post's picture, or the RSG-Belgium logo, as a decorative image", () => {
    const { container } = render(<FeaturedNews posts={posts} />);
    // Decorative images (alt="") have no img role, so query the DOM directly.
    const images = container.querySelectorAll("img");
    expect(images).toHaveLength(3);
    images.forEach((image) => expect(image).toHaveAttribute("alt", ""));
    expect([...images].map(originalSrc)).toEqual([
      "/images/poster/news1.jpg",
      "/images/photo_gallery/news2.webp",
      LOGO,
    ]);
    for (const card of screen.getAllByRole("article")) expect(card).toHaveClass("page-card");
  });

  test("links to all news", () => {
    render(<FeaturedNews posts={posts} />);
    expect(screen.getByRole("link", { name: "View All News" })).toHaveAttribute("href", "/news");
  });

  test("renders nothing without posts", () => {
    const { container } = render(<FeaturedNews posts={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
