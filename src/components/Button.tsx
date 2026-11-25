/**
 * Reusable button/link component.
 *
 * Renders a styled button or link with variant and size options: a Next.js
 * link for a path on this site, an ExternalLink (a new tab, announced to
 * screen readers) for another website.
 * Buttons are pills in IBM Plex Sans (the body font). The variant colours
 * are the `.button-*` classes in src/app/globals.css, built from the theme
 * tokens, so they work in light and dark mode.
 */

import cn from "classnames";
import Link from "next/link";
import React from "react";
import { isAbsoluteUrl } from "@/lib/urls";
import ExternalLink from "./ExternalLink";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  children: React.ReactNode;
  /**
   * Colour variant (default: "primary"):
   * - primary: solid RSG blue (light blue in the dark theme), for the main action
   * - secondary: pale blue, for secondary actions
   * - outline: bordered, for use on the page background
   * - inverse: frosted glass with white text, for the hero card
   * - paper: solid white with deep blue text, for the other deep blue cards (glass stays in the hero)
   */
  variant?: "primary" | "secondary" | "outline" | "inverse" | "paper";
  size?: "sm" | "md" | "lg";
}

/** Classes of each size: the height (at least, so a long label can wrap), side padding and text size. */
const SIZE_STYLES = {
  sm: "min-h-10 px-4 py-1.5 text-sm",
  md: "min-h-12 px-[1.375rem] py-2 text-[0.9375rem]",
  lg: "min-h-14 px-7 py-2.5 text-base",
};

/** The colour classes of each variant (globals.css); inverse also takes the frosted glass recipe. */
const VARIANT_STYLES = {
  primary: "button-primary",
  secondary: "button-secondary",
  outline: "button-outline",
  inverse: "button-inverse frost",
  paper: "button-paper",
};

const Button: React.FC<ButtonProps> = ({
  href,
  children,
  className,
  variant = "primary",
  size = "md",
  ...props
}) => {
  // Keyboard focus uses the site-wide :focus-visible outline in globals.css.
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-full border text-center font-medium leading-tight transition-colors duration-200 ease-out";

  const combinedClassName = cn(baseStyles, SIZE_STYLES[size], VARIANT_STYLES[variant], className);

  if (href) {
    // As a link, the remaining props (onClick, aria-*, ...) go on the <a>.
    const linkProps = props as React.AnchorHTMLAttributes<HTMLAnchorElement>;

    if (isAbsoluteUrl(href)) {
      return (
        <ExternalLink href={href} className={combinedClassName} {...linkProps}>
          {children}
        </ExternalLink>
      );
    }

    return (
      <Link href={href} className={combinedClassName} {...linkProps}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={combinedClassName} {...props}>
      {children}
    </button>
  );
};

export default Button;
