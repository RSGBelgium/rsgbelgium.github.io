/**
 * The paper's rise, ported from the BenchEval demo's scroll.js.
 *
 * At the top of the page the paper is lifted (`--dy`) so that its top edge
 * peeks over the hero card's lower edge, tilted back and slightly smaller.
 * Scrolling sets `--p` from 0 to 1, which the CSS maps to translate, rotateX
 * and scale (origin top centre), until the paper lands flat, centred in the
 * window. One passive scroll listener and one animation frame per scroll
 * step; the transform is the only thing that changes.
 *
 * The progress is published to hero-progress.ts and as `--hero-p` on
 * `<html>`, so the hero copy and the beams can follow it.
 */

import { setHeroProgress } from "./hero-progress";

/** Where the paper's top edge sits at the top of the page, as a share of the window height. */
const PEEK = 0.74;
const PEEK_PHONE = 0.84;
/** Smallest gap between the landed paper and the top of the window (clears the floating nav). */
const LANDED_TOP = 92;
const LANDED_TOP_PHONE = 88;
const PHONE_WIDTH = 720;

export interface RiseOptions {
  /** Called once, when the paper first lands. */
  onLanded?: () => void;
}

/**
 * Starts the rise on the paper's wrapper.
 *
 * Without JavaScript, or under reduced motion, the wrapper never gets
 * `data-rise="on"` and the paper simply sits flat where it is.
 *
 * @returns A function that stops it
 */
export function startPaperRise(wrap: HTMLElement, options: RiseOptions = {}): () => void {
  const root = document.documentElement;
  let landingEnd = 1;
  let viewportHeight = window.innerHeight;
  let lastWidth = window.innerWidth;
  let ticking = false;
  let landed = false;
  let frameId = 0;

  const measure = () => {
    viewportHeight = window.innerHeight;
    const phone = window.innerWidth < PHONE_WIDTH;
    wrap.dataset.measuring = "";
    const box = wrap.getBoundingClientRect();
    delete wrap.dataset.measuring;
    const top = box.top + window.scrollY;
    const peek = viewportHeight * (phone ? PEEK_PHONE : PEEK);
    const lift = Math.min(0, peek - top);
    const centred = Math.max(
      phone ? LANDED_TOP_PHONE : LANDED_TOP,
      (viewportHeight - box.height) / 2,
    );
    // on a page too short to scroll that far, the paper lands at the bottom of the page
    const maxScroll = document.documentElement.scrollHeight - viewportHeight;
    landingEnd = Math.max(1, Math.min(top - centred, maxScroll));
    wrap.style.setProperty("--dy", `${lift.toFixed(1)}px`);
  };

  const frame = () => {
    ticking = false;
    const progress = Math.min(1, Math.max(0, window.scrollY / landingEnd));
    const value = progress.toFixed(4);
    wrap.style.setProperty("--p", value);
    root.style.setProperty("--hero-p", value);
    wrap.dataset.landed = progress >= 1 ? "true" : "false";
    setHeroProgress(progress);
    if (progress >= 0.999 && !landed) {
      landed = true;
      options.onLanded?.();
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      frameId = requestAnimationFrame(frame);
    }
  };

  const onResize = () => {
    if (window.innerWidth !== lastWidth || Math.abs(window.innerHeight - viewportHeight) > 120) {
      lastWidth = window.innerWidth;
      measure();
      onScroll();
    }
  };

  measure();
  wrap.dataset.rise = "on";
  frame();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);

  // the paper's height can change once the web fonts arrive: measure again then
  let stopped = false;
  document.fonts?.ready.then(() => {
    if (stopped) return;
    measure();
    onScroll();
  });

  return () => {
    stopped = true;
    cancelAnimationFrame(frameId);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    delete wrap.dataset.rise;
    delete wrap.dataset.landed;
    wrap.style.removeProperty("--p");
    wrap.style.removeProperty("--dy");
    root.style.removeProperty("--hero-p");
    setHeroProgress(0);
  };
}
