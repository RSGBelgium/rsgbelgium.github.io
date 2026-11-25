/**
 * Icons and links for RSG-Belgium's contact channels (src/lib/social.ts).
 *
 * - ContactIcon: the channel's outline icon from the site's Tabler set
 *   (src/components/icons.tsx), stroked with `currentColor`, so it follows
 *   the theme's text colour.
 * - ContactChannelLink: the right kind of link for a channel. Internal paths
 *   use next/link; external URLs open in a new tab and say so to screen
 *   readers; `mailto:` links stay in the same tab.
 * - breakBeforeAt: lets an e-mail address in a link break before its "@".
 *
 * Icons are decorative: always show them next to a visible text label.
 */

import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { type ContactChannel, type ContactChannelId } from "@/lib/social";
import { isAbsoluteUrl } from "@/lib/urls";
import ExternalLink from "./ExternalLink";
import {
  IconBrandDiscord,
  IconBrandGithub,
  IconBrandLinkedin,
  IconMail,
  type IconProps,
} from "./icons";

/** The Tabler icon of each channel. */
const CHANNEL_ICONS: Record<ContactChannelId, ComponentType<IconProps>> = {
  email: IconMail,
  github: IconBrandGithub,
  discord: IconBrandDiscord,
  linkedin: IconBrandLinkedin,
};

type ContactIconProps = {
  id: ContactChannelId;
  /** Size and colour classes (default: "h-5 w-5"); the icon uses the current text colour. */
  className?: string;
};

/**
 * Displays a channel's icon. Decorative: hidden from screen readers.
 *
 * @param id - The channel whose icon to show
 * @param className - Size classes, e.g. "h-6 w-6"
 */
export function ContactIcon({ id, className = "h-5 w-5" }: ContactIconProps) {
  const Icon = CHANNEL_ICONS[id];
  return <Icon className={className} />;
}

/**
 * Lets a link text break before the "@" of an e-mail address, with `<wbr>`.
 *
 * The address can be wider than its line, e.g. in a Contact page card on
 * phones below 335px and in the two-column grid just above `sm` (640-677px).
 * It then breaks as "rsg-belgium" / "@iscbsc.org" instead of in the middle
 * of a word.
 * The `<wbr>` is aria-hidden: Chrome would otherwise put a space in the
 * link's accessible name ("rsg-belgium @iscbsc.org"). Copying the
 * address gives it whole.
 *
 * @param text - A link text; returned unchanged if it has no "@"
 */
export function breakBeforeAt(text: string): ReactNode {
  const at = text.indexOf("@");
  if (at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <wbr aria-hidden="true" />
      {text.slice(at)}
    </>
  );
}

type ContactChannelLinkProps = {
  channel: ContactChannel;
  className?: string;
  children: ReactNode;
};

/**
 * Links to a contact channel with the attributes its kind of URL needs.
 *
 * External links are an ExternalLink: a new tab, and a visually hidden
 * "(opens in a new tab)" at the end of their accessible name.
 *
 * @param channel - The channel to link to
 * @param className - Classes for the link
 * @param children - The link's visible content (it must include text)
 */
export function ContactChannelLink({ channel, className, children }: ContactChannelLinkProps) {
  if (channel.href.startsWith("/")) {
    return (
      <Link href={channel.href} className={className}>
        {children}
      </Link>
    );
  }

  // External links open in a new tab; `mailto:` links and internal paths don't.
  if (isAbsoluteUrl(channel.href)) {
    return (
      <ExternalLink href={channel.href} className={className}>
        {children}
      </ExternalLink>
    );
  }

  return (
    <a href={channel.href} className={className}>
      {children}
    </a>
  );
}
