/**
 * The site's icons: outline icons from Tabler Icons (https://tabler.io/icons,
 * MIT licence), copied as inline SVG paths from @tabler/icons 3.51.0.
 *
 * Each icon is drawn on a 24 × 24 grid and stroked with `currentColor`, so
 * it takes the colour of the text around it. Icons are decorative (hidden
 * from screen readers): show them next to a visible label, or inside a
 * button whose accessible name says what it does.
 *
 * To add an icon, copy the paths of its outline SVG from tabler.io (leave
 * out the invisible `M0 0h24v24H0z` frame) into a new component below.
 */

import type { ReactNode } from "react";

/** Props of every icon. */
export type IconProps = {
  /** Size and colour classes (default: "h-5 w-5"). */
  className?: string;
};

/**
 * The shared SVG frame of a Tabler outline icon.
 *
 * @param className - Size and colour classes
 * @param children - The icon's paths
 */
function TablerIcon({ className = "h-5 w-5", children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Tabler "sun": the light theme. */
export function IconSun(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
      <path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" />
    </TablerIcon>
  );
}

/** Tabler "moon": the dark theme. */
export function IconMoon(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008" />
    </TablerIcon>
  );
}

/** Tabler "device-desktop": follow the operating system's theme. */
export function IconDeviceDesktop(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-10" />
      <path d="M7 20h10" />
      <path d="M9 16v4" />
      <path d="M15 16v4" />
    </TablerIcon>
  );
}

/** Tabler "check": the selected option in a menu. */
export function IconCheck(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M5 12l5 5l10 -10" />
    </TablerIcon>
  );
}

/** Tabler "menu-2": opens the phone menu. */
export function IconMenu(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M4 6l16 0" />
      <path d="M4 12l16 0" />
      <path d="M4 18l16 0" />
    </TablerIcon>
  );
}

/** Tabler "x": closes the phone menu. */
export function IconX(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M18 6l-12 12" />
      <path d="M6 6l12 12" />
    </TablerIcon>
  );
}

/** Tabler "mail": e-mail. */
export function IconMail(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10" />
      <path d="M3 7l9 6l9 -6" />
    </TablerIcon>
  );
}

/** Tabler "brand-github". */
export function IconBrandGithub(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5" />
    </TablerIcon>
  );
}

/** Tabler "brand-discord". */
export function IconBrandDiscord(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M8 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" />
      <path d="M14 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" />
      <path d="M15.5 17c0 1 1.5 3 2 3c1.5 0 2.833 -1.667 3.5 -3c.667 -1.667 .5 -5.833 -1.5 -11.5c-1.457 -1.015 -3 -1.34 -4.5 -1.5l-.972 1.923a11.913 11.913 0 0 0 -4.053 0l-.975 -1.923c-1.5 .16 -3.043 .485 -4.5 1.5c-2 5.667 -2.167 9.833 -1.5 11.5c.667 1.333 2 3 3.5 3c.5 0 2 -2 2 -3" />
      <path d="M7 16.5c3.5 1 6.5 1 10 0" />
    </TablerIcon>
  );
}

/** Tabler "arrow-right": a card that leads to another page of this site. */
export function IconArrowRight(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M5 12l14 0" />
      <path d="M13 18l6 -6" />
      <path d="M13 6l6 6" />
    </TablerIcon>
  );
}

/** Tabler "arrow-up-right": a card that leads to another website. */
export function IconArrowUpRight(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M17 7l-10 10" />
      <path d="M8 7l9 0l0 9" />
    </TablerIcon>
  );
}

/** Tabler "home": the homepage. */
export function IconHome(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M5 12l-2 0l9 -9l9 9l-2 0" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7" />
      <path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6" />
    </TablerIcon>
  );
}

/** Tabler "news": the news. */
export function IconNews(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M16 6h3a1 1 0 0 1 1 1v11a2 2 0 0 1 -4 0v-13a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1v12a3 3 0 0 0 3 3h11" />
      <path d="M8 8l4 0" />
      <path d="M8 12l4 0" />
      <path d="M8 16l4 0" />
    </TablerIcon>
  );
}

/** Tabler "id": an ORCID iD. */
export function IconId(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M3 7a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3l0 -10" />
      <path d="M7 10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
      <path d="M15 8l2 0" />
      <path d="M15 12l2 0" />
      <path d="M7 16l10 0" />
    </TablerIcon>
  );
}

/** Tabler "book": a ResearchGate profile, with its publications. */
export function IconBook(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
      <path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0" />
      <path d="M3 6l0 13" />
      <path d="M12 6l0 13" />
      <path d="M21 6l0 13" />
    </TablerIcon>
  );
}

/** Tabler "brand-linkedin". */
export function IconBrandLinkedin(props: IconProps) {
  return (
    <TablerIcon {...props}>
      <path d="M8 11v5" />
      <path d="M8 8v.01" />
      <path d="M12 16v-5" />
      <path d="M16 16v-3a2 2 0 1 0 -4 0" />
      <path d="M3 7a4 4 0 0 1 4 -4h10a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4l0 -10" />
    </TablerIcon>
  );
}
