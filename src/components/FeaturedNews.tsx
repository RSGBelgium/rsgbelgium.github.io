/**
 * Featured news section component: the home page's latest news.
 *
 * The section heading with "View All News" beside it, then one card per
 * post (NewsCard): the post's poster or photo, its date, title and excerpt,
 * and a "Read more" cue. A post without a picture shows the RSG-Belgium
 * logo in its place. Each card's only link is its title, stretched over the
 * whole card.
 */

import React from "react";
import type { PostWithPicture } from "@/lib/post-picture";
import Button from "./Button";
import Container from "@/app/_components/container";
import { SECTION_HEADING } from "@/app/_components/page-header";
import NewsCard from "./NewsCard";

interface FeaturedNewsProps {
  /** The latest posts, with their pictures (withPictures in src/lib/post-picture.ts). */
  posts: PostWithPicture[];
}

/**
 * Displays a section of featured news posts.
 *
 * @param posts - Array of news post objects to display
 */
const FeaturedNews: React.FC<FeaturedNewsProps> = ({ posts }) => {
  if (!posts || posts.length === 0) {
    return null; // Or some placeholder if no news
  }

  return (
    <section className="pb-12 pt-16 md:pb-16 md:pt-24">
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-10">
          <h2 className={SECTION_HEADING}>Latest News</h2>
          <Button href="/news" variant="secondary">
            View All News
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {posts.map((post) => (
            // The "Read more" cue is a visual cue only: the title link already leads to the post.
            <NewsCard key={post.slug} post={post} cue="Read more &rarr;" />
          ))}
        </div>
      </Container>
    </section>
  );
};

export default FeaturedNews;
