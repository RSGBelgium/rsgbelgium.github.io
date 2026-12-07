/**
 * The title block at the top of a page: the page's `<h1>` and a short
 * description below it.
 *
 * Every page except the home page (which has its hero) and the news posts
 * (which have their own header) starts with it, so page titles look the same
 * everywhere: left-aligned on the page-width wrapper, in Source Serif 4 at
 * the hero's weight, from 44px on phones to 72px on wide screens, with the
 * description in IBM Plex Sans below. Headings further down the page are
 * `<h2>`s, styled with SECTION_HEADING so they stay clearly smaller than
 * the title.
 */

type PageHeaderProps = {
  title: string;
  description: string;
  /** A short label above the title, e.g. "Error 404". */
  eyebrow?: string;
};

/** Classes for a page's section headings (`<h2>`): Source Serif 4, 30px on phones to 44px. */
export const SECTION_HEADING = "font-serif text-title font-normal text-balance";

/** Classes for a short label above a title or heading, e.g. "Error 404": small monospaced capitals. */
export const EYEBROW = "mono-label text-accent-strong";

/**
 * Displays a page's title (`<h1>`) and description.
 *
 * Both are required, so that every page states its own title instead of
 * silently inheriting another page's.
 *
 * @param title - The page's title, rendered as its only `<h1>`
 * @param description - One or two sentences about the page (a paragraph, not a heading)
 * @param eyebrow - Optional short label shown above the title
 */
export function PageHeader({ title, description, eyebrow }: PageHeaderProps) {
  return (
    <div className="pb-10 pt-8 md:pb-16 md:pt-14">
      {eyebrow && <p className={`${EYEBROW} mb-5`}>{eyebrow}</p>}
      <h1 className="font-serif text-display font-normal text-balance">{title}</h1>
      <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-foreground-muted text-pretty md:mt-6 md:text-xl">
        {description}
      </p>
    </div>
  );
}
