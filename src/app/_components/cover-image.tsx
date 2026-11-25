/**
 * Cover image of a post, on the post's own page.
 *
 * The whole image is shown, centred on a muted ground (a framed figure, like
 * the images in the post's text), never wider than the image itself
 * (scaled up, it looks blurred) nor taller than 60% of the screen: a tall
 * poster becomes narrower instead of pushing the post's text a screen or two
 * down. Its real size (`size`, read from the file by the loader) lets the
 * browser reserve the right space before it loads; without one (an external
 * image), a 1300 x 630 placeholder ratio is used.
 *
 * The news cards show a post's picture with CardPicture instead.
 */

import Image from "next/image";
import type { ImageSize } from "@/lib/image-size";

type Props = {
  title: string;
  src?: string;
  size?: ImageSize;
};

/** Proportions assumed for images whose size is unknown. */
const FALLBACK_SIZE: ImageSize = { width: 1300, height: 630 };

/** The tallest a cover may be on a post's page: 60% of the (smallest) screen height. */
const MAX_COVER_HEIGHT = "60svh";

/**
 * Displays a post's cover image, framed.
 *
 * @param title - The title of the post (for the alt text)
 * @param src - The image source URL (optional; nothing is rendered without it)
 * @param size - The image's width and height in pixels, when known
 */
const CoverImage = ({ title, src, size = FALLBACK_SIZE }: Props) => {
  // If no src is provided, don't render the image
  if (!src) {
    return null;
  }

  // The width is capped, not the height, so that the image keeps its
  // proportions and its space is still reserved before it loads.
  const maxWidth = `min(${size.width}px, ${MAX_COVER_HEIGHT} * ${size.width} / ${size.height})`;

  return (
    <div className="rounded-card bg-surface-muted p-3 sm:p-6 md:p-8">
      <Image
        src={src}
        alt={`Cover image for ${title}`}
        className="block mx-auto w-full h-auto rounded-md shadow-sm"
        style={{ maxWidth }}
        width={size.width}
        height={size.height}
      />
    </div>
  );
};

export default CoverImage;
