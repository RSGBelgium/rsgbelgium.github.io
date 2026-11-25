"use client";

/**
 * The hero card's moving ground: soft light beams in the card's blue that
 * beat like a resting heart (see beam-renderer.ts for the look).
 *
 * Put it in the hero card's ground layer: an element that covers the card,
 * is positioned and clips its content. The canvas fills that element. Mark
 * the headline and the intro with `data-beam-zone` (anywhere in the card):
 * the beams turn darker under them, so the white text keeps its contrast.
 *
 * - It starts after the page has loaded, and draws at most 30 frames a second.
 * - It pauses while the card is off screen or the tab is hidden.
 * - Under `prefers-reduced-motion` it draws one still frame and stops.
 * - Phones (under 720 px) get no WebGL: a still picture of the beams instead.
 * - Without WebGL the canvas stays transparent and the card's own CSS ground
 *   shows. The canvas fades in over that ground once its first frame is drawn.
 * - Colours come from the theme tokens `card`, `beam`, `beam-light` and
 *   `pulse` (see readPalette), and follow a theme switch.
 */

import { useEffect, useRef } from "react";
import {
  createBeamRenderer,
  DEFAULT_ZONE,
  heartbeat,
  readPalette,
  type Zone,
} from "./beam-renderer";
import { subscribeHeroProgress } from "./hero-progress";
import styles from "./BeamShader.module.css";

/** Below this width the card shows the still picture and WebGL never starts. */
const PHONE_QUERY = "(max-width: 719px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Backing store scale, times devicePixelRatio capped at 1: the beams are soft, half resolution is enough. */
const RESOLUTION = 0.5;
const MAX_FPS = 30;
/** The moment of the sweep drawn as the still frame. */
const STILL_TIME = 12;

/**
 * Runs `start` once the page has loaded and the browser is idle.
 *
 * @returns A function that cancels it if it hasn't run yet
 */
function afterLoad(start: () => void): () => void {
  // Safari has no requestIdleCallback
  const hasIdle = typeof window.requestIdleCallback === "function";
  let cancelled = false;
  let idle = 0;
  const run = () => {
    if (cancelled) return;
    idle = hasIdle
      ? window.requestIdleCallback(start, { timeout: 600 })
      : window.setTimeout(start, 0);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", run);
    if (hasIdle) window.cancelIdleCallback(idle);
    else window.clearTimeout(idle);
  };
}

/**
 * The copy's zone in the canvas's coordinates: the union of the elements
 * marked `data-beam-zone` in the nearest ancestor that has any, padded.
 */
function measureZone(canvas: HTMLCanvasElement, box: DOMRect): Zone {
  let root = canvas.parentElement;
  while (root && !root.querySelector("[data-beam-zone]")) root = root.parentElement;
  if (!root) return DEFAULT_ZONE;
  const boxes = Array.from(root.querySelectorAll<HTMLElement>("[data-beam-zone]"))
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 0 && rect.height > 0);
  if (boxes.length === 0) return DEFAULT_ZONE;
  const top = Math.min(...boxes.map((b) => b.top));
  const bottom = Math.max(...boxes.map((b) => b.bottom));
  const left = Math.min(...boxes.map((b) => b.left));
  const right = Math.max(...boxes.map((b) => b.right));
  return {
    cx: ((left + right) / 2 - box.left) / box.width,
    cy: 1 - ((top + bottom) / 2 - box.top) / box.height,
    rx: Math.max(0.2, (right - left) / 2 / box.width + 0.1),
    ry: Math.max(0.14, (bottom - top) / 2 / box.height + 0.09),
  };
}

/**
 * Starts the beams on the canvas.
 *
 * @returns A function that stops them and frees the GPU, or undefined when WebGL is unavailable
 */
function startBeams(canvas: HTMLCanvasElement): (() => void) | undefined {
  const renderer = createBeamRenderer(canvas);
  if (!renderer) return undefined;

  const root = document.documentElement;
  const reduce = window.matchMedia(REDUCED_MOTION_QUERY);
  const t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;
  let visible = true;
  let hidden = document.hidden;
  let running = false;
  let raf = 0;
  let last = -Infinity;
  let drawn = false;

  const draw = (t: number, beat: number) => {
    renderer.draw(t, beat);
    if (!drawn) {
      drawn = true;
      canvas.dataset.ready = "true";
    }
  };
  // a paused canvas keeps its last frame; after a resize or a colour change it needs a new one
  const redraw = () => (reduce.matches ? draw(STILL_TIME, 0) : draw(now(), 0));

  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame);
    if (ms - last < 1000 / MAX_FPS - 2) return;
    last = ms;
    const t = now();
    draw(t, heartbeat(t));
  };

  const update = () => {
    const wanted = visible && !hidden && !reduce.matches;
    if (wanted && !running) {
      running = true;
      raf = requestAnimationFrame(frame);
    } else if (!wanted && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
    if (!running && (reduce.matches || !drawn)) redraw();
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 1) * RESOLUTION;
    renderer.setSize(
      Math.max(2, Math.round(box.width * scale)),
      Math.max(2, Math.round(box.height * scale)),
    );
    renderer.setZone(measureZone(canvas, box));
    if (!running) redraw();
  };

  renderer.setPalette(readPalette(getComputedStyle(root)));
  resize();

  // the theme switch puts class="dark" on <html>: read the colours again
  const themeObserver = new MutationObserver(() => {
    renderer.setPalette(readPalette(getComputedStyle(root)));
    if (!running) redraw();
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });

  // the canvas fills the card, so its own box follows the card's
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const intersection = new IntersectionObserver(
    (entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    },
    { rootMargin: "80px 0px" },
  );
  intersection.observe(canvas);

  const onVisibility = () => {
    hidden = document.hidden;
    update();
  };
  document.addEventListener("visibilitychange", onVisibility);
  reduce.addEventListener("change", update);

  // the shade under the copy fades as the paper rises and the copy scrolls away
  const unsubscribe = subscribeHeroProgress((progress) => {
    renderer.setZoneStrength(reduce.matches ? 1 : Math.max(0, Math.min(1, 1 - progress * 2)));
  });

  // a lost GPU context (driver reset, too many contexts): fade back to the CSS ground
  const onContextLost = (event: Event) => {
    event.preventDefault();
    running = false;
    cancelAnimationFrame(raf);
    canvas.dataset.ready = "false";
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  update();

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    themeObserver.disconnect();
    resizeObserver.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    reduce.removeEventListener("change", update);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    unsubscribe();
    renderer.dispose();
    delete canvas.dataset.ready;
  };
}

/** The beams canvas and, for phones, the still picture of the beams. */
export default function BeamShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    // without matchMedia (very old browsers, jsdom) the card keeps its CSS ground
    if (!canvas || typeof window.matchMedia !== "function") return;

    const phone = window.matchMedia(PHONE_QUERY);
    let stop: (() => void) | undefined;
    let cancelLoad: () => void = () => {};
    const start = () => {
      if (!stop && !phone.matches) stop = startBeams(canvas);
    };
    const onPhoneChange = () => {
      if (phone.matches) {
        stop?.();
        stop = undefined;
      } else {
        cancelLoad();
        cancelLoad = afterLoad(start);
      }
    };

    cancelLoad = afterLoad(start);
    phone.addEventListener("change", onPhoneChange);
    return () => {
      cancelLoad();
      phone.removeEventListener("change", onPhoneChange);
      stop?.();
    };
  }, []);

  return (
    <>
      <div className={styles.beamsStill} aria-hidden="true" />
      <canvas ref={canvasRef} className={styles.beams} aria-hidden="true" />
    </>
  );
}
