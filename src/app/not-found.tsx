/**
 * Site-wide "page not found" (404) page.
 *
 * Next.js renders it for unknown URLs and when a page calls notFound(). The
 * static export writes it to out/404.html, which GitHub Pages serves for
 * every URL that has no file. Below the page header, the two ways back are
 * cards with their Tabler icons, like the channels on the Contact page.
 */

import type { Metadata } from "next";
import Link from "next/link";
import type { ComponentType } from "react";
import Container from "@/app/_components/container";
import { PageHeader } from "@/app/_components/page-header";
import { IconArrowRight, IconHome, IconNews, type IconProps } from "@/components/icons";

export const metadata: Metadata = {
  title: "Page not found",
};

/** The ways back: where each card leads, its text and its icon. */
const WAYS_BACK: { href: string; label: string; Icon: ComponentType<IconProps> }[] = [
  { href: "/", label: "Go to the homepage", Icon: IconHome },
  { href: "/news", label: "Read the latest news", Icon: IconNews },
];

/**
 * Renders a friendly 404 message with links back to the homepage and the news.
 */
export default function NotFound() {
  return (
    <Container>
      <PageHeader
        eyebrow="Error 404"
        title="Page not found"
        description="Sorry, we couldn't find this page. It may have been moved, or the link may be out of date."
      />
      <ul className="grid max-w-3xl grid-cols-1 gap-4 pb-16 sm:grid-cols-2 md:gap-5 md:pb-24">
        {WAYS_BACK.map(({ href, label, Icon }) => (
          <li
            key={href}
            className="page-card link-card lift group flex items-center gap-4 p-5 md:p-6"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-highlight text-link">
              <Icon className="h-6 w-6" />
            </span>
            <Link
              href={href}
              className="link-card-link font-serif text-xl leading-snug text-foreground after:rounded-card hover:underline"
            >
              {label}
            </Link>
            <IconArrowRight className="ml-auto h-5 w-5 shrink-0 text-foreground-muted transition-transform motion-safe:group-hover:translate-x-0.5" />
          </li>
        ))}
      </ul>
    </Container>
  );
}
