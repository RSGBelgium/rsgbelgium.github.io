/**
 * Hero/landing section component: the home page's inset hero card.
 *
 * A rounded card in the deep card blue, inset from the page edges, with fine
 * grain over it. The floating nav pill sits inside its top edge (the card is
 * marked `data-nav-ground="card"`, which turns the pill to dark glass while
 * it is over the card). Inside, from back to front:
 * 1. the ground: soft beams of the two beam blues, drawn with CSS gradients,
 *    and anything passed as `ground` on top of them (the WebGL beam shader,
 *    which fades in over the CSS beams);
 * 2. a scrim that darkens the card behind the copy, so the white text keeps
 *    its contrast whatever the ground does;
 * 3. the grain;
 * 4. the copy, on the left: the headline (the page's h1, in Source Serif 4,
 *    with an optional accent line whose last word is italic), the intro and
 *    the frosted glass button;
 * 5. anything passed as `visual`, on the right (under the copy below 1024
 *    px): the hero's figure, the dot drawing of a protein on its DNA.
 * Anything passed as `figure` is placed right after the card (the alignment).
 */

import type { ReactNode } from "react";
import Button from "./Button";
import styles from "./HeroSection.module.css";

interface HeroSectionProps {
  /**
   * The headline: the page's h1, as one string (the copy is swapped by its
   * exact text). Its last `accentWords` words go on their own line in the
   * beam's light blue, the last one in italic.
   */
  headline: string;
  /** How many of the headline's last words form the accent line (default 2). A headline with no more words than that has no accent line. */
  accentWords?: number;
  introText: string;
  ctaLabel: string;
  ctaLink: string;
  /** Drawn over the CSS beams and under the scrim, grain and copy: the animated ground. */
  ground?: ReactNode;
  /** The hero's figure, inside the card beside the copy. */
  visual?: ReactNode;
  /** Placed right after the card. */
  figure?: ReactNode;
}

/**
 * The headline with its accent line: the last `accentWords` words on their
 * own line, the last one in italic. The text reads exactly as `text`.
 *
 * @param text - The headline, e.g. "Welcome to RSG Belgium"
 * @param accentWords - How many of its last words form the accent line
 */
function Headline({ text, accentWords }: { text: string; accentWords: number }) {
  const words = text.trim().split(/\s+/);
  if (accentWords < 1 || words.length <= accentWords) return <>{text}</>;
  const lead = words.slice(0, -accentWords).join(" ");
  const accent = words.slice(-accentWords);
  const last = accent.pop();
  return (
    <>
      {lead}{" "}
      <span className={styles.accent}>
        {accent.length > 0 && `${accent.join(" ")} `}
        <span className={styles.italic}>{last}</span>
      </span>
    </>
  );
}

/**
 * Displays the hero card with headline, intro and CTA button.
 *
 * @param headline - Main headline text
 * @param accentWords - How many of the headline's last words form the accent line
 * @param introText - Supporting intro text
 * @param ctaLabel - Call-to-action button label
 * @param ctaLink - Call-to-action button link
 * @param ground - Optional animated ground (over the CSS beams)
 * @param visual - Optional figure inside the card, beside the copy
 * @param figure - Optional figure right after the card
 */
const HeroSection = ({
  headline,
  accentWords = 2,
  introText,
  ctaLabel,
  ctaLink,
  ground,
  visual,
  figure,
}: HeroSectionProps) => {
  return (
    <section className={styles.hero}>
      <div className={`${styles.card} grain`} data-nav-ground="card">
        <div className={styles.ground} aria-hidden="true">
          <span className={`${styles.beam} ${styles.beamWide}`} />
          <span className={`${styles.beam} ${styles.beamBright}`} />
          <span className={`${styles.beam} ${styles.beamLow}`} />
          {ground}
        </div>
        <div className={styles.scrim} aria-hidden="true" />

        <div className={styles.copy}>
          <h1 className={styles.title} data-beam-zone>
            <Headline text={headline} accentWords={accentWords} />
          </h1>
          <p className={styles.intro} data-beam-zone>
            {introText}
          </p>
          <Button href={ctaLink} size="lg" variant="inverse" className={styles.cta}>
            {ctaLabel}
          </Button>
        </div>

        {visual && <div className={styles.visual}>{visual}</div>}
      </div>

      {figure && <div className={styles.figure}>{figure}</div>}
    </section>
  );
};

export default HeroSection;
