/**
 * Main site header and navigation component.
 *
 * The nav is a floating glass pill that stays clear of the page edges: the
 * RSG-Belgium mark and name on the left, the four sections, "Sponsor us" in
 * pastel green, "Join Discord" as the only filled button, and the theme switcher (one icon that opens a
 * small menu). The <header> itself is only a spacer as tall as the room the
 * pill needs, so pages start below it; the home page's hero card slides up
 * under it, so on the home page the pill sits inside the card.
 *
 * The pill takes its look from what is under it:
 * - over a deep blue ground (an element with `data-nav-ground="card"`, the
 *   hero card), it is dark tinted glass with white text;
 * - over the page, it is frosted glass in the page's colours.
 * Before the script runs, CSS picks the card look on pages that have a card
 * (header.module.css), so the first paint is already right. The pill rides
 * up and tightens as soon as the page scrolls.
 *
 * On phones the sections move into a full-height glass sheet, a disclosure:
 * a toggle button with aria-expanded and aria-controls, and a sheet that
 * always stays in the DOM (hidden while closed), so aria-controls never
 * points at a missing element. While it is open, the page behind it is
 * inert and doesn't scroll. It closes on Escape (focus goes back to the
 * toggle), on a link click, on every route change (the header lives in the
 * root layout, so it is not remounted when the page changes) and when the
 * window grows to the desktop layout.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import BrandMark from "@/components/BrandMark";
import Button from "@/components/Button";
import { IconMenu, IconX } from "@/components/icons";
import { NAV_ITEMS, DISCORD_PAGE, SPONSOR_US_LINK, type NavItem } from "@/lib/navigation";
import { ThemeSwitcher } from "./theme-switcher";
import styles from "./header.module.css";

/** The width from which the desktop nav replaces the phone sheet (Tailwind's `lg`). */
const DESKTOP_QUERY = "(min-width: 1024px)";

/** Scroll position (px) past which the pill tightens, and below which it relaxes again. */
const TIGHTEN_AT = 48;
const RELAX_AT = 14;

/**
 * How far (px) the card's bottom edge must clear the pill before the pill
 * turns back from the page look to the card look; the gap keeps it from
 * flickering while the pill itself moves.
 */
const CARD_HYSTERESIS = 40;

/** What is under the pill: the deep blue hero card, or the page ground. */
type Ground = "card" | "page";

/**
 * Whether a nav item belongs to the current page: its own URL or a page below
 * it, e.g. "/news/some-post" is part of "News".
 *
 * @param pathname - The current path, e.g. "/news/some-post"
 * @param url - The nav item's URL, e.g. "/news"
 */
function isCurrentSection(pathname: string, url: string): boolean {
  return pathname === url || pathname.startsWith(`${url}/`);
}

/**
 * A link in the main navigation, used by both the desktop pill and the phone
 * sheet. The current section is marked with `aria-current="page"`, which
 * header.module.css also styles.
 *
 * @param item - The page to link to
 * @param pathname - The current path, from usePathname()
 * @param className - Classes for this menu's links
 * @param onClick - Called when the link is followed (the phone sheet closes)
 */
function NavLink({
  item,
  pathname,
  className,
  onClick,
}: {
  item: NavItem;
  pathname: string;
  className?: string;
  onClick?: () => void;
}) {
  const isCurrent = isCurrentSection(pathname, item.url);
  return (
    <Link
      href={item.url}
      aria-current={isCurrent ? "page" : undefined}
      onClick={onClick}
      className={className}
    >
      {item.title}
    </Link>
  );
}

/**
 * Follows the scroll position: whether the pill is tightened, and whether the
 * hero card or the page is under it. Both are undefined until the first
 * measurement in the browser.
 *
 * @param pillRef - The pill element
 * @param pathname - The current path; the page under the pill changes with it
 */
function usePillState(pillRef: React.RefObject<HTMLDivElement | null>, pathname: string) {
  const [tight, setTight] = useState(false);
  const [ground, setGround] = useState<Ground>();

  useEffect(() => {
    let frame = 0;
    let isTight = false;
    let current: Ground | undefined;

    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      if (!isTight && y > TIGHTEN_AT) isTight = true;
      else if (isTight && y < RELAX_AT) isTight = false;
      setTight(isTight);

      const card = document.querySelector('[data-nav-ground="card"]');
      const pill = pillRef.current;
      if (!card || !pill) {
        current = "page";
      } else {
        const cardBottom = card.getBoundingClientRect().bottom;
        const pillBottom = pill.getBoundingClientRect().bottom;
        const margin = current === "page" ? CARD_HYSTERESIS : 0;
        current = cardBottom > pillBottom + margin ? "card" : "page";
      }
      setGround(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pillRef, pathname]);

  return { tight, ground };
}

/**
 * Displays the floating nav pill, the phone sheet and the theme switcher.
 */
const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { tight, ground } = usePillState(pillRef, pathname);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((open) => !open);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Close the menu whenever the page changes (links, back/forward buttons).
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // While the menu is open, Escape closes it and puts focus back on the toggle.
  // A menu inside the pill (the theme switcher) that handles Escape itself
  // marks the event with preventDefault(), so one press closes one menu.
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setIsMobileMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen]);

  // While the sheet covers the page: the page behind it (the <main> and the
  // <footer> next to the header) is inert, so Tab stays in the header, and it
  // doesn't scroll. Growing the window to the desktop layout closes the sheet.
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const behind = Array.from(headerRef.current?.parentElement?.children ?? []).filter(
      (element) => element.tagName === "MAIN" || element.tagName === "FOOTER",
    );
    behind.forEach((element) => element.setAttribute("inert", ""));

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const desktop = window.matchMedia?.(DESKTOP_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMobileMenuOpen(false);
    };
    desktop?.addEventListener("change", onChange);

    return () => {
      behind.forEach((element) => element.removeAttribute("inert"));
      root.style.overflow = previousOverflow;
      desktop?.removeEventListener("change", onChange);
    };
  }, [isMobileMenuOpen]);

  // The open sheet is page-coloured, so the pill takes the page look over it.
  const pillGround = isMobileMenuOpen ? "page" : ground;

  return (
    <header ref={headerRef} className={styles.header}>
      <div
        ref={pillRef}
        className={styles.pill}
        data-ground={pillGround}
        data-tight={tight ? "" : undefined}
      >
        <Link href="/" className={styles.brand}>
          <BrandMark className={styles.mark} />
          <span>RSG-Belgium</span>
        </Link>

        {/* Desktop navigation: the sections, centred, then the one filled button. */}
        <nav aria-label="Main" className={styles.desktopNav}>
          <ul className={styles.links}>
            {NAV_ITEMS.map((item) => (
              <li key={item.url}>
                <NavLink item={item} pathname={pathname} className={styles.link} />
              </li>
            ))}
          </ul>
          <NavLink item={SPONSOR_US_LINK} pathname={pathname} className={styles.sponsor} />
          <Button href={DISCORD_PAGE.url} variant="primary" size="sm" className={styles.cta}>
            {DISCORD_PAGE.title}
          </Button>
        </nav>

        <div className={styles.actions}>
          {/* Theme switcher: once, in the pill, for every screen size */}
          <ThemeSwitcher />

          {/* Phone menu toggle */}
          <button
            ref={menuButtonRef}
            onClick={toggleMobileMenu}
            type="button"
            className={styles.menuButton}
            aria-controls="mobile-menu"
            aria-expanded={isMobileMenuOpen}
          >
            <span className="sr-only">
              {isMobileMenuOpen ? "Close main menu" : "Open main menu"}
            </span>
            {isMobileMenuOpen ? <IconX className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Phone sheet: always rendered, so the toggle's aria-controls is valid; `hidden` while closed. */}
      <div className={styles.sheet} id="mobile-menu" hidden={!isMobileMenuOpen}>
        <nav aria-label="Main" className={styles.sheetNav}>
          <ul className={styles.sheetLinks}>
            {NAV_ITEMS.map((item, index) => (
              <li key={item.url} style={{ "--i": index } as CSSProperties}>
                <NavLink
                  item={item}
                  pathname={pathname}
                  className={styles.sheetLink}
                  onClick={closeMobileMenu}
                />
              </li>
            ))}
          </ul>
          <div className={styles.sheetCta} style={{ "--i": NAV_ITEMS.length } as CSSProperties}>
            <NavLink
              item={SPONSOR_US_LINK}
              pathname={pathname}
              className={styles.sheetSponsor}
              onClick={closeMobileMenu}
            />
            <Button
              href={DISCORD_PAGE.url}
              variant="primary"
              size="lg"
              className="w-full"
              onClick={closeMobileMenu}
            >
              {DISCORD_PAGE.title}
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
