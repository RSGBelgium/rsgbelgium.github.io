/**
 * Tailwind CSS configuration for the RSG-Belgium website.
 *
 * Colours are semantic tokens (`bg-surface`, `text-foreground-muted`, ...)
 * backed by CSS variables in src/app/globals.css, which switch between the
 * light and the dark theme. See "Color Palette" in README.md.
 *
 * Fonts are loaded with next/font in src/app/layout.tsx, which sets the
 * --font-serif, --font-sans and --font-mono variables used here.
 */
import type { Config } from "tailwindcss";

/**
 * Maps a colour token from src/app/globals.css to a Tailwind colour value.
 *
 * The variable holds bare RGB channels, so Tailwind can fill in
 * `<alpha-value>` and opacity modifiers such as `bg-highlight/50` work.
 *
 * @param name - Token name without the `--color-` prefix, e.g. "surface-muted"
 * @returns A colour value such as `rgb(var(--color-surface-muted) / <alpha-value>)`
 */
const token = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    // Tests are not part of the site: class names in them must not end up in the CSS.
    "!./src/**/__tests__/**",
    "!./src/**/*.test.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Headings: Source Serif 4. Text and buttons: IBM Plex Sans. Labels, captions and data: IBM Plex Mono.
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        background: token("background"),
        surface: {
          DEFAULT: token("surface"),
          muted: token("surface-muted"),
        },
        border: token("border"),
        foreground: {
          DEFAULT: token("foreground"),
          muted: token("foreground-muted"),
        },
        primary: {
          DEFAULT: token("primary"),
          hover: token("primary-hover"),
          foreground: token("primary-foreground"),
        },
        link: token("link"),
        accent: {
          DEFAULT: token("accent"),
          strong: token("accent-strong"),
        },
        highlight: token("highlight"),
        sponsor: {
          DEFAULT: token("sponsor"),
          hover: token("sponsor-hover"),
          foreground: token("sponsor-foreground"),
        },
        card: {
          DEFAULT: token("card"),
          foreground: token("card-foreground"),
        },
        beam: {
          DEFAULT: token("beam"),
          light: token("beam-light"),
        },
        pulse: token("pulse"),
        data: {
          1: token("data-1"),
          2: token("data-2"),
          3: token("data-3"),
        },
        // Translucent by design: the alpha is part of the token, so no opacity modifiers.
        glass: {
          DEFAULT: "var(--glass)",
          border: "var(--glass-border)",
        },
        frost: {
          DEFAULT: "var(--frost)",
          border: "var(--frost-border)",
        },
        poster: {
          start: token("poster-start"),
          end: token("poster-end"),
        },
      },
      // A bare `border` (and <hr>) uses the theme's border colour instead of gray-200.
      borderColor: {
        DEFAULT: token("border"),
      },
      spacing: {
        28: "7rem",
      },
      letterSpacing: {
        tighter: "-.04em",
      },
      fontSize: {
        "5xl": "2.5rem",
        "6xl": "2.75rem",
        "7xl": "4.5rem",
        "8xl": "6.25rem",
        // Source Serif 4 display sizes that grow with the screen: a page's <h1> (44 to 72px),
        // a news post's title (36 to 56px) and the section headings (30 to 44px).
        display: [
          "clamp(2.75rem, 1.8rem + 3.3vw, 4.5rem)",
          { lineHeight: "1.02", letterSpacing: "-0.03em" },
        ],
        headline: [
          "clamp(2.25rem, 1.7rem + 2vw, 3.5rem)",
          { lineHeight: "1.06", letterSpacing: "-0.025em" },
        ],
        title: [
          "clamp(1.875rem, 1.45rem + 1.4vw, 2.75rem)",
          { lineHeight: "1.1", letterSpacing: "-0.02em" },
        ],
      },
      // The radius of the cards on every page, the hero card's and the footer's.
      borderRadius: {
        card: "1.25rem",
      },
      boxShadow: {
        sm: "0 5px 10px rgba(0, 0, 0, 0.12)",
        md: "0 8px 30px rgba(0, 0, 0, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
