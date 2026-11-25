/**
 * The picture a news card shows for a post.
 *
 * Most posts have no `coverImage`, but many announce an event with its
 * poster in the text. A card shows the post's card image, else its cover
 * image (cardImageOf in src/lib/card-image.ts), or else the first poster or
 * event photo in its text (an image in /images/poster/ or
 * /images/photo_gallery/, so maps and logos are skipped). A post with none
 * of these gets the RSG-Belgium logo on its card. Only the site's own images are
 * used, as for cover images (`npm run check:content` checks that they
 * exist).
 */

import type { Post } from "@/interfaces/post";
import { cardImageOf } from "./card-image";
import { readImageSize, type ImageSize } from "./image-size";

/** A post's picture: its URL and its size in pixels. */
export type PostPicture = { src: string } & ImageSize;

/** A post as a news card needs it: the post and, if it has one, its picture. */
export type PostWithPicture = Post & { picture?: PostPicture };

/**
 * The first poster or event photo in a post's markdown, as a markdown image
 * (`![alt](/images/poster/a.webp)`) or an HTML `<img src="...">`.
 */
const BODY_PICTURE =
  /(?:!\[[^\]]*\]\(\s*<?|<img\b[^>]*?\bsrc\s*=\s*["'])(\/images\/(?:poster|photo_gallery)\/[^\s)"'>]+)/i;

/**
 * Finds the URL of a post's picture: its card image, else its cover image,
 * or else the first poster or event photo in its text.
 *
 * @param post - The post's card and cover images and its markdown
 * @returns A site path such as "/images/poster/a.webp", or undefined
 */
export function findPictureSrc(
  post: Pick<Post, "cardImage" | "cardImageSize" | "coverImage" | "coverImageSize" | "content">,
): string | undefined {
  return cardImageOf(post)?.src ?? post.content.match(BODY_PICTURE)?.[1];
}

/**
 * Adds each post's picture, with its size, for the news cards.
 *
 * @param posts - Posts as the content loader returns them
 * @returns The same posts, in the same order; those with a picture whose size
 *   can be read get a `picture`
 */
export async function withPictures(posts: Post[]): Promise<PostWithPicture[]> {
  return Promise.all(
    posts.map(async (post) => {
      const src = findPictureSrc(post);
      if (!src) return post;
      const known =
        src === post.cardImage
          ? post.cardImageSize
          : src === post.coverImage
            ? post.coverImageSize
            : undefined;
      const size = known ?? (await readImageSize(src));
      return size ? { ...post, picture: { src, ...size } } : post;
    }),
  );
}
