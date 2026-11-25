/**
 * Avatar for a person: a team member, or a post author.
 *
 * Shows the member's photo when there is one, otherwise their initials, so
 * profiles without a photo still look complete. Two shapes:
 * - "circle": a round avatar of a fixed size (the byline of a post), with
 *   the initials on a brand-coloured circle.
 * - "plate": a rounded square that fills the box the caller gives it (the
 *   team cards), with the initials as a monogram in Source Serif 4 on the
 *   deep blue card ground with its grain, sized to the plate.
 *
 * Where the member's name is shown as text right next to the avatar (the team
 * cards), pass `decorative`: the avatar is then hidden from screen readers,
 * which would otherwise read the name twice. On its own, the avatar is
 * announced as an image with the member's name.
 */

import Image from "next/image";
import cn from "classnames";

/** Circle sizes: wrapper size, initials font size and the rendered width in px. */
const SIZES = {
  xs: { box: "w-8 h-8", text: "text-xs", px: 32 },
  sm: { box: "w-12 h-12", text: "text-lg", px: 48 },
  md: { box: "w-24 h-24", text: "text-3xl", px: 96 },
  lg: { box: "w-32 h-32", text: "text-4xl", px: 128 },
} as const;

type MemberAvatarProps = {
  name: string;
  image?: string;
  /** The circle's size (default: "lg", 8rem). A plate takes its size from `className`. */
  size?: keyof typeof SIZES;
  /** "circle" (default) or "plate", a rounded square that fills its box. */
  shape?: "circle" | "plate";
  className?: string;
  decorative?: boolean;
};

/**
 * Get the initials for a name: the first letter of the first and of the last word.
 *
 * @param name - Full name, e.g. "Abane Louis Ashu"
 * @returns Upper-case initials, e.g. "AA"; one letter for single-word names
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  // Array.from splits by code point, so names starting with e.g. "Ž" keep their letter intact.
  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : "";
  return `${first}${last}`.toUpperCase();
}

/**
 * Displays a member's photo, or their initials when they have no photo.
 *
 * @param name - Member's full name (alt text / accessible name unless decorative, and source of the initials)
 * @param image - Path to the photo; empty or missing shows the initials
 * @param size - The circle's size (default: "lg", 8rem)
 * @param shape - "circle" (default) or "plate"
 * @param className - Extra classes for the wrapper: margins or a border, and a plate's size
 * @param decorative - True when the name is visible next to the avatar: empty alt text, hidden initials
 */
export default function MemberAvatar({
  name,
  image,
  size = "lg",
  shape = "circle",
  className,
  decorative = false,
}: MemberAvatarProps) {
  const { box, text, px } = SIZES[size];
  const isPlate = shape === "plate";
  const initialsA11y = decorative
    ? { "aria-hidden": true as const }
    : { role: "img", "aria-label": name };

  if (isPlate && !image) {
    return (
      <div
        className={cn(
          "monogram ground-card flex shrink-0 items-center justify-center rounded-xl",
          className,
        )}
      >
        <span
          {...initialsA11y}
          className="monogram-letters select-none font-serif leading-none tracking-[-0.02em] text-beam-light"
        >
          {getInitials(name)}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden",
        isPlate ? "rounded-xl bg-surface-muted" : ["rounded-full", box],
        className,
      )}
    >
      {image ? (
        <Image
          src={image}
          alt={decorative ? "" : name}
          fill
          sizes={isPlate ? "(min-width: 768px) 280px, 50vw" : `${px}px`}
          className="object-cover"
        />
      ) : (
        <div
          {...initialsA11y}
          className={cn(
            "w-full h-full flex items-center justify-center bg-primary text-primary-foreground font-bold select-none",
            text,
          )}
        >
          {getInitials(name)}
        </div>
      )}
    </div>
  );
}
