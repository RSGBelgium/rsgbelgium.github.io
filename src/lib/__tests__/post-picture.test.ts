/**
 * @jest-environment node
 */

import { readImageSize } from "@/lib/image-size";
import { findPictureSrc, withPictures } from "@/lib/post-picture";
import { makePost } from "@/test-utils/fixtures";

jest.mock("@/lib/image-size", () => ({
  readImageSize: jest.fn(),
}));

describe("findPictureSrc", () => {
  test("uses the card image first", () => {
    expect(
      findPictureSrc({
        cardImage: "/images/poster/card.webp",
        coverImage: "/images/poster/cover.jpg",
        content: "![Poster](/images/poster/other.webp)",
      }),
    ).toBe("/images/poster/card.webp");
  });

  test("uses the cover image next", () => {
    expect(
      findPictureSrc({
        coverImage: "/images/poster/cover.jpg",
        content: "![Poster](/images/poster/other.webp)",
      }),
    ).toBe("/images/poster/cover.jpg");
  });

  test("ignores a cover image that is not a site path", () => {
    expect(findPictureSrc({ coverImage: "cover.jpg", content: "" })).toBeUndefined();
  });

  test("finds the first poster or event photo in the text", () => {
    expect(
      findPictureSrc({
        content:
          "Intro\n\n![Poster for the hackathon](/images/poster/hackathon.webp)\n\n![Map](/images/maps/map.webp)",
      }),
    ).toBe("/images/poster/hackathon.webp");
    expect(
      findPictureSrc({ content: "![Collage of the evening](/images/photo_gallery/evening.webp)" }),
    ).toBe("/images/photo_gallery/evening.webp");
  });

  test("finds HTML images too, and skips logos and maps", () => {
    expect(
      findPictureSrc({
        content:
          '<img src="/images/logo/beerformatics_logo.svg" alt="Logo">\n\n![Map](/images/maps/a.webp)\n\n<img src="/images/poster/2021.webp" alt="Poster" style="border: 5px solid">',
      }),
    ).toBe("/images/poster/2021.webp");
  });

  test("finds nothing in a post without one", () => {
    expect(findPictureSrc({ content: "Just text and a [link](/news)." })).toBeUndefined();
  });
});

describe("withPictures", () => {
  beforeEach(() => {
    jest.mocked(readImageSize).mockReset();
  });

  test("adds each post's picture with its size, in the same order", async () => {
    jest.mocked(readImageSize).mockResolvedValue({ width: 1200, height: 1200 });
    const posts = [
      makePost({
        slug: "with-cover",
        coverImage: "/images/poster/cover.jpg",
        coverImageSize: { width: 1131, height: 1600 },
      }),
      makePost({ slug: "with-poster", content: "![Poster](/images/poster/a.webp)" }),
      makePost({ slug: "without" }),
    ];

    const result = await withPictures(posts);

    expect(result.map((post) => post.slug)).toEqual(["with-cover", "with-poster", "without"]);
    // The cover's size comes from the loader; only the poster in the text is read.
    expect(result[0].picture).toEqual({
      src: "/images/poster/cover.jpg",
      width: 1131,
      height: 1600,
    });
    expect(result[1].picture).toEqual({ src: "/images/poster/a.webp", width: 1200, height: 1200 });
    expect(result[2].picture).toBeUndefined();
    expect(readImageSize).toHaveBeenCalledTimes(1);
    expect(readImageSize).toHaveBeenCalledWith("/images/poster/a.webp");
  });

  test("leaves out a picture whose size can't be read", async () => {
    jest.mocked(readImageSize).mockResolvedValue(undefined);
    const [post] = await withPictures([
      makePost({ slug: "missing", content: "![Poster](/images/poster/missing.webp)" }),
    ]);
    expect(post.picture).toBeUndefined();
  });
});
