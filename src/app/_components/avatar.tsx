/**
 * A post's byline: the author's round avatar (or initials) next to their
 * name and, optionally, the post's date.
 *
 * The name is always shown as text next to the picture, so the picture is
 * decorative (`alt=""`): screen readers read the name once, not twice. The
 * text takes the colour of what is around it (the date a little lighter),
 * so the byline reads on a white card and on the deep blue one alike.
 */

import MemberAvatar from "@/components/MemberAvatar";
import DateFormatter from "./date-formatter";

type Props = {
  name?: string;
  picture?: string;
  /** The post's date (ISO string), shown under the name. */
  date?: string;
  /** The avatar's size: "sm" (48px, a post's own page) or "xs" (32px, the news cards). */
  size?: "xs" | "sm";
};

/**
 * Renders a user avatar with the user's name and an optional date.
 *
 * @param name - The user's name (shown next to the picture, and the fallback initials)
 * @param picture - The URL of the user's avatar image
 * @param date - Optional date to show under the name
 * @param size - The avatar's size (default: "sm")
 */
const Avatar = ({ name = "Anonymous", picture, date, size = "sm" }: Props) => {
  return (
    <div className="flex items-center gap-3">
      <MemberAvatar
        name={name}
        image={picture}
        size={size}
        decorative
        className="bg-white ring-1 ring-border"
      />
      <div className="leading-snug">
        <div className="text-sm font-medium">{name}</div>
        {date && (
          <div className="mono-label mt-1 opacity-75">
            <DateFormatter dateString={date} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Avatar;
