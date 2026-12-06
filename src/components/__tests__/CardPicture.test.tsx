import { render } from "@testing-library/react";
import CardPicture from "../CardPicture";

describe("CardPicture", () => {
  test("stands a poster on its ground like a printed sheet", () => {
    const { container } = render(
      <CardPicture
        picture={{ src: "/images/poster/a.webp", width: 1131, height: 1600 }}
        className="aspect-[4/3]"
      />,
    );
    expect(container.firstChild).toHaveClass("poster-mat", "aspect-[4/3]");
    expect(container.querySelector("img")).toHaveClass("poster-print");
  });

  test("lets a photo fill its ground", () => {
    const { container } = render(
      <CardPicture picture={{ src: "/images/photo_gallery/a.webp", width: 1366, height: 768 }} />,
    );
    expect(container.querySelector("img")).toHaveClass("object-cover", "h-full", "w-full");
  });

  test("shows a landscape poster whole, centred on its ground", () => {
    const { container } = render(
      <CardPicture picture={{ src: "/images/poster/a.jpg", width: 1600, height: 800 }} />,
    );
    const image = container.querySelector("img");
    expect(image).toHaveClass("poster-print", "poster-print-wide");
    expect(image).not.toHaveClass("object-cover");
  });

  test("is decorative, with the image's own size", () => {
    const { container } = render(
      <CardPicture picture={{ src: "/images/poster/a.webp", width: 1200, height: 1200 }} />,
    );
    const image = container.querySelector("img");
    expect(image).toHaveAttribute("alt", "");
    expect(image).toHaveAttribute("width", "1200");
    expect(image).toHaveAttribute("height", "1200");
  });
});
