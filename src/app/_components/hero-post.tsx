/**
 * Hero/featured post component: the newest post at the top of the News page.
 *
 * One wide card (NewsCard's `wide` layout): the post's poster or photo on
 * the left, and its title, excerpt and byline on the right; a post without a
 * picture shows the RSG-Belgium logo instead. The title is
 * an `<h2>`: it sits directly below the page's `<h1>`, at the same level as
 * the "More Stories" heading that follows.
 */

import NewsCard from "@/components/NewsCard";
import type { PostWithPicture } from "@/lib/post-picture";

type Props = {
  /** The post, with its picture if it has one. */
  post: PostWithPicture;
};

/**
 * Displays the featured post as one wide card.
 *
 * @param post - The newest post
 */
export function HeroPost({ post }: Props) {
  return (
    <section className="mb-14 md:mb-20">
      <NewsCard post={post} heading="h2" layout="wide" />
    </section>
  );
}
