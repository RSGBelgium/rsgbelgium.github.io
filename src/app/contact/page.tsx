/**
 * Contact page for RSG-Belgium.
 *
 * Lists the ways to reach RSG-Belgium (e-mail, GitHub, Discord, LinkedIn) as
 * cards. The channels come from src/lib/social.ts, the same list as the
 * footer's, so the two never disagree. This is the one page that shows the
 * e-mail address itself: the footer shows the label "Email". The e-mail
 * card, the board's own address, stands on the deep blue ground; the others
 * are white cards.
 */

import cn from "classnames";
import { Metadata } from "next";
import Container from "@/app/_components/container";
import { PageHeader } from "@/app/_components/page-header";
import { breakBeforeAt, ContactChannelLink, ContactIcon } from "@/components/ContactChannels";
import { IconArrowRight, IconArrowUpRight } from "@/components/icons";
import { pageAlternates } from "@/lib/metadata";
import { CONTACT_CHANNELS, type ContactChannel } from "@/lib/social";
import { isAbsoluteUrl } from "@/lib/urls";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with RSG-Belgium by e-mail, on Discord, LinkedIn or GitHub.",
  alternates: pageAlternates("/contact"),
};

/**
 * The arrow in a card's corner: up and to the right for another website,
 * to the right for a page of this site or an e-mail. Decorative: the link
 * says where it goes.
 *
 * @param channel - The card's channel
 */
function ChannelArrow({ channel }: { channel: ContactChannel }) {
  const Arrow = isAbsoluteUrl(channel.href) ? IconArrowUpRight : IconArrowRight;
  return <Arrow className="h-6 w-6 opacity-60 transition-opacity group-hover:opacity-100" />;
}

/**
 * Renders the Contact page: the page header (title and a short welcome) and
 * one card per channel.
 *
 * Each card has one link (the channel's descriptive link text). The link's
 * `after:` pseudo-element is stretched over the whole card, so the entire
 * card is clickable without nesting the heading and description inside the
 * link (`link-card` in globals.css); the card shows the focus outline when
 * the link is focused.
 */
export default function ContactPage() {
  return (
    <Container>
      <PageHeader
        title="Get in Touch"
        description="Have a question, an idea for an event, or want to collaborate? We'd love to hear from you. Pick whichever channel suits you best."
      />
      <div className="pb-16 md:pb-24">
        {/* grid-cols-1 (minmax(0, 1fr)) and overflow-wrap:anywhere on the link let a long link
            wrap on narrow phones instead of widening the page; the e-mail address breaks before its "@". */}
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5">
          {CONTACT_CHANNELS.map((channel) => {
            const isEmail = channel.id === "email";
            return (
              <li
                key={channel.id}
                data-reveal=""
                className={cn(
                  "link-card lift group flex min-h-[16rem] flex-col p-6 md:min-h-[18rem] md:p-8",
                  isEmail ? "ground-card" : "page-card",
                )}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                      isEmail ? "bg-card-foreground/10 text-beam-light" : "bg-highlight text-link",
                    )}
                  >
                    <ContactIcon id={channel.id} className="h-6 w-6" />
                  </span>
                  <ChannelArrow channel={channel} />
                </div>
                <div className="mt-auto min-w-0 pt-10">
                  <h2 className="font-serif text-[1.75rem] font-normal leading-tight md:text-[2rem]">
                    {channel.label}
                  </h2>
                  <p
                    className={cn(
                      "mt-2 max-w-[34ch] leading-relaxed",
                      isEmail ? "text-card-foreground/80" : "text-foreground-muted",
                    )}
                  >
                    {channel.description}
                  </p>
                  <ContactChannelLink
                    channel={channel}
                    className={cn(
                      "link-card-link mt-5 inline-block [overflow-wrap:anywhere] font-medium hover:underline after:rounded-card",
                      isEmail ? "text-card-foreground" : "text-link",
                    )}
                  >
                    {breakBeforeAt(channel.linkText)}
                  </ContactChannelLink>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Container>
  );
}
