/**
 * Theme switcher (light/system/dark) component.
 *
 * One icon button in the nav pill (a sun in the light theme, a moon in the
 * dark one) that opens a small menu of the three themes, following the
 * WAI-ARIA menu button pattern:
 * - the button has aria-haspopup, aria-expanded and aria-controls; the menu
 *   always stays in the DOM (hidden while closed);
 * - the options are menuitemradio items, the chosen one aria-checked;
 * - opening it (click, Enter, Space, Arrow Down or Arrow Up) moves focus to
 *   the chosen theme; Arrow keys, Home and End move between the options;
 *   Enter, Space or a click picks one; Escape closes the menu, and picking
 *   an option does too, with focus back on the button; Tab and a click
 *   outside close it as well.
 *
 * The visitor's choice is only known in the browser (next-themes keeps it in
 * localStorage), so no option is checked until the component has mounted.
 * The button's icon follows the `dark` class next-themes sets before the page
 * paints, so it is right from the first frame without a hydration mismatch.
 */

"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from "react";
import {
  IconCheck,
  IconDeviceDesktop,
  IconMoon,
  IconSun,
  type IconProps,
} from "@/components/icons";
import styles from "./theme-switcher.module.css";

/** A theme the visitor can pick: the value next-themes stores, its label and icon. */
type ThemeOption = {
  value: "light" | "system" | "dark";
  label: string;
  Icon: ComponentType<IconProps>;
};

/** The options, in the order they are shown: light, follow the operating system, dark. */
const THEME_OPTIONS: ThemeOption[] = [
  { value: "light", label: "Light", Icon: IconSun },
  { value: "system", label: "System", Icon: IconDeviceDesktop },
  { value: "dark", label: "Dark", Icon: IconMoon },
];

/** Id of the menu, for the button's aria-controls (the switcher is rendered once per page). */
const MENU_ID = "theme-menu";

/**
 * Displays the theme button and its menu.
 */
export function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  // The option that gets focus when the menu opens or an arrow key is pressed.
  const [focusIndex, setFocusIndex] = useState(0);
  const { theme, setTheme } = useTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // useEffect only runs in the browser, after hydration: from then on the stored theme can be shown.
  useEffect(() => {
    setMounted(true);
  }, []);

  // Until mounted, no option is checked, so the server and the first browser render match.
  const activeTheme = mounted ? theme : undefined;
  const checkedIndex = Math.max(
    0,
    THEME_OPTIONS.findIndex(({ value }) => value === activeTheme),
  );

  // Focus follows focusIndex while the menu is open (after it has been shown).
  useEffect(() => {
    if (open) itemRefs.current[focusIndex]?.focus();
  }, [open, focusIndex]);

  // A pointer press outside the switcher closes the menu (focus stays where the press put it).
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  /** Opens the menu with focus on the given option. */
  const openAt = (index: number) => {
    setFocusIndex(index);
    setOpen(true);
  };

  /** Closes the menu and puts focus back on the button. */
  const closeToButton = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const choose = (value: ThemeOption["value"]) => {
    setTheme(value);
    closeToButton();
  };

  const onButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openAt(checkedIndex);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = THEME_OPTIONS.length - 1;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setFocusIndex((index) => (index === last ? 0 : index + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setFocusIndex((index) => (index === 0 ? last : index - 1));
        break;
      case "Home":
        event.preventDefault();
        setFocusIndex(0);
        break;
      case "End":
        event.preventDefault();
        setFocusIndex(last);
        break;
      case "Escape":
        // preventDefault() tells the header's phone sheet that this Escape is handled.
        event.preventDefault();
        closeToButton();
        break;
      case "Tab":
        // Focus moves on from the button, as if the menu had never opened.
        buttonRef.current?.focus();
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-label="Colour theme"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={MENU_ID}
        onClick={() => (open ? setOpen(false) : openAt(checkedIndex))}
        onKeyDown={onButtonKeyDown}
      >
        <IconSun className="h-5 w-5 dark:hidden" />
        <IconMoon className="hidden h-5 w-5 dark:block" />
      </button>

      <div
        id={MENU_ID}
        role="menu"
        aria-label="Colour theme"
        className={styles.menu}
        hidden={!open}
        onKeyDown={onMenuKeyDown}
      >
        {THEME_OPTIONS.map(({ value, label, Icon }, index) => (
          <button
            key={value}
            ref={(element) => {
              itemRefs.current[index] = element;
            }}
            type="button"
            role="menuitemradio"
            aria-checked={activeTheme === value}
            tabIndex={-1}
            className={styles.item}
            onClick={() => choose(value)}
          >
            <Icon className="h-[1.125rem] w-[1.125rem]" />
            {label}
            <IconCheck className={`${styles.check} h-4 w-4`} />
          </button>
        ))}
      </div>
    </div>
  );
}
