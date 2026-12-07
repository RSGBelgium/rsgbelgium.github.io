/**
 * The scroll reveal: blocks marked `data-reveal` fade and rise into place
 * the first time they scroll into view (the [data-reveal] rules in
 * globals.css).
 *
 * The pages render every block visible, so nothing depends on this script:
 * without JavaScript, or before it runs, the page is complete. When it runs
 * (once per page, from the root layout), it hides only the blocks that are
 * still below the screen, so nothing that is already in view blinks, and
 * shows each of them as it comes into view, a few at a time, 70ms apart.
 * Under reduced motion it does nothing at all.
 *
 * A block goes "" (as rendered) -> "wait" (hidden, below the screen) ->
 * "in" (fading in) -> "done" (at rest, so its own hover transitions are
 * not delayed).
 */

"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** How long the fade-in lasts (the [data-reveal="in"] transition), plus a margin. */
const REVEAL_MS = 900;

/** The gap between blocks that come into view together, and the most blocks that wait for each other. */
const STAGGER_MS = 70;
const MAX_STAGGER = 5;

/**
 * Watches the page's `data-reveal` blocks and reveals each one as it scrolls into view.
 */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target as HTMLElement)
          .sort((a, b) => {
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            return ra.top - rb.top || ra.left - rb.left;
          });

        entering.forEach((block, index) => {
          observer.unobserve(block);
          const delay = Math.min(index, MAX_STAGGER) * STAGGER_MS;
          block.style.setProperty("--reveal-delay", `${delay}ms`);
          block.dataset.reveal = "in";
          timers.push(
            window.setTimeout(() => {
              block.dataset.reveal = "done";
              block.style.removeProperty("--reveal-delay");
            }, delay + REVEAL_MS),
          );
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    const fold = window.innerHeight;
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((block) => {
      const state = block.dataset.reveal;
      if (state === "" || state === "true") {
        // Hide only what the visitor hasn't seen yet.
        if (block.getBoundingClientRect().top >= fold) {
          block.dataset.reveal = "wait";
          observer.observe(block);
        } else {
          block.dataset.reveal = "done";
        }
      } else if (state === "wait") {
        // Left waiting by an earlier run of this effect (React may run it twice).
        observer.observe(block);
      }
    });

    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [pathname]);

  return null;
}
