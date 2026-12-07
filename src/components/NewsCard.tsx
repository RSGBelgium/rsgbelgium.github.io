/**
 * A news post as a card: the home page's latest news, the News page's
 * featured post and the grid below it.
 *
 * - A post with a picture (src/lib/post-picture.ts) shows it at the top, on
 *   its muted ground: a poster stands on it like a printed sheet, a photo
 *   fills it.
 * - A post without one shows the RSG-Belgium logo on our posters' gradient
 *   (CardLogo) in the picture's place, so every card has a picture.
 *
 * Each card has exactly one link, the title, stretched over the whole card
 * (`link-card` in globals.css): keyboard and screen-reader users meet one
 * link per post, while the whole card is clickable and shows the focus
 * outline. The picture is decorative. The `wide` layout (the featured post)
 * puts the picture on the left and the text on the right from `md` up.
 */

import cn from "classnames";
import Link from "next/link";
import Avatar from "@/app/_components/avatar";
import DateFormatter from "@/app/_components/date-formatter";
import { TitleText } from "@/app/_components/title-text";
import { DEFAULT_AUTHOR } from "@/lib/constants";
import type { PostWithPicture } from "@/lib/post-picture";
import { postPath } from "@/lib/urls";
import CardLogo from "@/app/_components/card-logo";
import CardPicture from "./CardPicture";

type NewsCardProps = {
  post: PostWithPicture;
  /** The title's heading level: h2 for the featured post, h3 in a grid under a section heading. */
  heading?: "h2" | "h3";
  /** "stack" (picture above text) or "wide" (picture beside the text from `md` up). */
  layout?: "stack" | "wide";
  /**
   * The "Read more" cue of the home page's cards. With it, the date goes
   * above the title and the cue at the foot of the card (a visual cue only,
   * hidden from screen readers); without it, the author and the date go at
   * the foot, as on the News page.
   */
  cue?: string;
};

/**
 * Displays one post as a card.
 *
 * @param post - The post, with its picture if it has one
 * @param heading - The title's heading level
 * @param layout - Picture above (stack) or beside (wide) the text
 * @param cue - The "Read more" cue (home page), in place of the byline
 */
export default function NewsCard({
  post,
  heading: Heading = "h3",
  layout = "stack",
  cue,
}: NewsCardProps) {
  const { picture } = post;
  const wide = layout === "wide";
  const author = post.author || DEFAULT_AUTHOR;
  const meta = cue ? "date" : "byline";
  const ground = wide ? "aspect-[4/3] md:col-span-7 md:aspect-[16/11]" : "aspect-[4/3]";

  const title = (
    <Heading
      className={cn("font-serif font-normal text-balance break-words", {
        "text-title": wide,
        "text-[1.375rem] leading-snug": !wide,
        "mt-3": meta === "date",
      })}
    >
      <Link
        href={postPath(post.slug)}
        className="link-card-link text-inherit decoration-1 underline-offset-4 hover:underline"
      >
        <TitleText text={post.title} />
      </Link>
    </Heading>
  );

  const text = (
    <div className={cn("flex flex-1 flex-col", wide ? "p-4 md:p-8 lg:p-10" : "px-4 pb-4 pt-5")}>
      {meta === "date" && (
        <p className="mono-label text-foreground-muted">
          <DateFormatter dateString={post.date} />
        </p>
      )}
      {title}
      {post.excerpt && (
        <p
          className={cn("mt-3 leading-relaxed text-foreground-muted text-pretty", {
            "text-lg md:mt-5": wide,
            "text-[0.9375rem]": !wide,
          })}
        >
          {post.excerpt}
        </p>
      )}
      <div className="mt-auto pt-6">
        {cue ? (
          <ReadMoreCue text={cue} />
        ) : (
          <Avatar name={author.name} picture={author.picture} date={post.date} size="xs" />
        )}
      </div>
    </div>
  );

  return (
    <article
      data-reveal=""
      className={cn("page-card link-card lift flex flex-col p-2", {
        "md:grid md:grid-cols-12": wide,
      })}
    >
      {picture ? (
        <CardPicture picture={picture} className={ground} />
      ) : (
        <CardLogo className={cn("overflow-hidden rounded-xl", ground)} />
      )}
      {wide ? <div className="flex md:col-span-5">{text}</div> : text}
    </article>
  );
}

/** The "Read more" cue at the foot of a home page card. A visual cue only: the title link already leads to the post. */
function ReadMoreCue({ text, className = "text-link" }: { text: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("text-sm font-medium", className)}>
      {text}
    </span>
  );
}
