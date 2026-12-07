/**
 * A post's picture on a news card (or an event's poster on the About page),
 * set on a muted ground (`.poster-mat` in globals.css).
 *
 * - A poster or a square flyer stands on the ground like a printed sheet:
 *   as tall as the ground and set a little down from its top edge, so its
 *   title always shows and its foot runs off the lower edge. However tall
 *   the poster, the card keeps its shape.
 * - A photo (clearly wider than tall) fills the ground edge to edge.
 * - A landscape poster (from /images/poster/) is shown whole, centred on the
 *   ground, so its title isn't cropped.
 *
 * The ground's shape comes from the caller (`className`, e.g.
 * "aspect-[4/3]"). The picture is decorative (empty alt text): the card's
 * title or text says what it shows.
 */

import cn from "classnames";
import Image from "next/image";
import type { PostPicture } from "@/lib/post-picture";

type CardPictureProps = {
  picture: PostPicture;
  /** The ground's shape and size, e.g. "aspect-[4/3]". */
  className?: string;
};

/** Pictures this much wider than tall are photos, which fill the ground. */
const PHOTO_RATIO = 1.2;

/**
 * Displays a poster on its ground, or a photo filling it.
 *
 * @param picture - The image's URL and size
 * @param className - Classes for the ground, such as its aspect ratio
 */
export default function CardPicture({ picture, className }: CardPictureProps) {
  const isWide = picture.width / picture.height > PHOTO_RATIO;
  const isPoster = picture.src.startsWith("/images/poster/");
  const print = isWide ? "poster-print poster-print-wide" : "poster-print";

  return (
    <div className={cn("poster-mat", className)}>
      <Image
        src={picture.src}
        alt=""
        width={picture.width}
        height={picture.height}
        className={isWide && !isPoster ? "absolute inset-0 h-full w-full object-cover" : print}
      />
    </div>
  );
}
