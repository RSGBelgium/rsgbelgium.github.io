/**
 * Section for displaying additional post previews ("More Stories").
 *
 * Renders a grid of NewsCards for a list of posts: each post's poster or
 * photo with its title, excerpt and byline, or a typographic card on the
 * deep blue ground for a post without a picture. One column on phones, two
 * from `md`, three from `lg`; every card takes one cell, so the cards of a
 * last row that is not full keep the size of the others.
 */

import NewsCard from "@/components/NewsCard";
import type { PostWithPicture } from "@/lib/post-picture";
import { SECTION_HEADING } from "./page-header";

type Props = {
  /** The posts, with their pictures (withPictures in src/lib/post-picture.ts). */
  posts: PostWithPicture[];
};

/**
 * Displays a section of additional post previews.
 *
 * @param posts - Array of post objects to preview
 */
export function MoreStories({ posts }: Props) {
  return (
    <section className="pb-16 md:pb-24">
      <h2 className={`${SECTION_HEADING} mb-8 md:mb-10`}>More Stories</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {posts.map((post) => (
          <NewsCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
