/**
 * News listing page for RSG-Belgium.
 *
 * Displays the latest news, events, and announcements: the newest post as
 * one wide card, the others in a grid below it. Each card shows the post's
 * cover, or else the first poster or photo in its text.
 */

import { Metadata } from "next";
import Container from "@/app/_components/container";
import { PageHeader } from "@/app/_components/page-header";
import { getAllPosts } from "@/lib/api";
import { MoreStories } from "@/app/_components/more-stories";
import { HeroPost } from "@/app/_components/hero-post";
import { SITE_NAME } from "@/lib/constants";
import { pageAlternates } from "@/lib/metadata";
import { withPictures } from "@/lib/post-picture";

export const metadata: Metadata = {
  title: "News",
  description: "Stay updated with the latest news, events, and announcements from RSG Belgium.",
  alternates: pageAlternates("/news"),
};

/**
 * Renders the News page with a list of posts and featured content.
 */
export default async function NewsPage() {
  const allPosts = await withPictures(await getAllPosts());
  const heroPost = allPosts[0];
  const morePosts = allPosts.slice(1);

  return (
    <Container>
      <PageHeader
        title="News"
        description={`Stay updated with the latest news and events from ${SITE_NAME}.`}
      />
      {heroPost && <HeroPost post={heroPost} />}
      {morePosts.length > 0 && <MoreStories posts={morePosts} />}
    </Container>
  );
}
