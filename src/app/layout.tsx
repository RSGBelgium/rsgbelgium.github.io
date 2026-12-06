/**
 * Root layout for the RSG-Belgium website.
 *
 * - Sets up global fonts and CSS.
 * - Provides site-wide metadata for SEO and social sharing.
 * - Wraps the app in a ThemeProvider for dark/light mode support.
 * - Renders the main page structure: a "Skip to main content" link, the
 *   header, the page's single <main> landmark around the children, and the footer.
 *
 * This file follows Next.js App Router conventions for layouts.
 */
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";
import { ThemeProvider } from "./providers"; // Import the new ThemeProvider
import Header from "@/app/_components/header"; // Corrected path
import Footer from "@/app/_components/footer"; // Corrected path
import SkipLink from "@/app/_components/skip-link";
import RevealObserver from "@/app/_components/reveal-observer";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";
import { BASE_OPEN_GRAPH, FEED_ALTERNATE_TYPES } from "@/lib/metadata";

import "./globals.css"; // Ensure Tailwind/global styles are imported

/*
 * The site's three typefaces (all SIL Open Font License), self-hosted by
 * next/font at build time and exposed as CSS variables for tailwind.config.ts:
 * - Source Serif 4 (--font-serif): headings, with its italic for the accent
 *   line. A variable font with an optical-size axis, so display sizes get
 *   the display cut.
 * - IBM Plex Sans (--font-sans): text and buttons, the body font.
 * - IBM Plex Mono (--font-mono): labels, captions and data.
 * Only the Latin files are preloaded. next/font still declares the other
 * subsets, which browsers fetch when a page needs them: Latin Extended for
 * names such as Ž, ć and š, Greek for the letters in some posts.
 */
const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-serif",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-mono",
});

/** Id of the <main> landmark, the target of the "Skip to main content" link. */
const MAIN_CONTENT_ID = "main-content";

/** Brand black: Safari pinned-tab and Windows tile colour. */
const BRAND_COLOR = "#1A1A1A";

/**
 * Global site metadata for SEO and social platforms.
 * Used by Next.js to populate <head> tags.
 *
 * - Pages set `title` to their own short title; the template appends the site name.
 * - `openGraph`/`twitter` deliberately have no title or description, so that
 *   each page's own title and description are used for link previews. The
 *   share image comes from src/app/opengraph-image.png.
 * - `alternates` only advertises the RSS feed here. Canonical URLs are set per
 *   page with pageAlternates(), so a page can never inherit "/" as its canonical.
 * - `icons`: the RSG-Belgium mark, public/favicon/favicon.svg, for browsers that
 *   show SVG favicons. `npm run optimize:images` generates the other files in
 *   public/favicon/ from it (favicon.ico holds 16, 32 and 48 px icons, and is
 *   copied to the site root). Google Search wants a square favicon whose
 *   size is a multiple of 48 px: the 48, 96 and 144 px PNGs, on white.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Bioinformatics & Computational Biology Student Society`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    types: FEED_ALTERNATE_TYPES,
  },
  openGraph: {
    ...BASE_OPEN_GRAPH,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon/favicon-144x144.png", sizes: "144x144", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/favicon/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    other: [{ rel: "mask-icon", url: "/favicon/safari-pinned-tab.svg", color: BRAND_COLOR }],
  },
  manifest: "/favicon/site.webmanifest",
  other: {
    "msapplication-TileColor": BRAND_COLOR,
    "msapplication-config": "/favicon/browserconfig.xml",
  },
};

/**
 * Site-wide viewport settings: the browser UI (address bar) colour.
 *
 * The colours are the `background` token of each theme (see globals.css):
 * the nav is a floating pill, so the page ground runs up to the address bar.
 * Meta tags can't read CSS variables, hence the literal values. Browsers
 * choose by the operating system's colour scheme: a visitor who picks the
 * other theme with the site's switcher keeps the OS-based colour.
 */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F7F4" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
  ],
};

/**
 * The root layout component for the entire app.
 *
 * @param children - React children to render inside the layout
 * @returns The HTML structure for the app, including theme and layout wrappers
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} ${plexSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      {/* Page background and text colours come from the theme tokens in globals.css. */}
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="min-h-screen flex flex-col">
            {/* First focusable element: lets keyboard users jump past the header. */}
            <SkipLink targetId={MAIN_CONTENT_ID} />
            <Header />
            {/* The page's only <main>: pages render their content inside it, not another <main>.
                tabIndex={-1} lets the skip link move focus here; main itself shows no focus outline. */}
            <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-grow focus:outline-none">
              {children}
            </main>
            <Footer />
          </div>
          {/* Fades blocks marked data-reveal into place as they scroll into view. */}
          <RevealObserver />
        </ThemeProvider>
      </body>
    </html>
  );
}
