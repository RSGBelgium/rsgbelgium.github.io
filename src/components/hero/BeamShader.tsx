"use client";

/**
 * The hero card's moving ground: soft light beams in the card's blue that
 * slowly cross and part (see beam-renderer.ts for the look). The heartbeat
 * is the molecule's (MoleculeShader); the beams only drift.
 *
 * Put it in the hero card's ground layer: an element that covers the card,
 * is positioned and clips its content. The canvas fills that element. Mark
 * the headline and the intro with `data-beam-zone` (anywhere in the card),
 * and a caption over the beams with `data-beam-zone="caption"`: the beams
 * turn darker under them, so the white text keeps its contrast.
 *
 * - It starts after the page has loaded, and draws at most 30 frames a second.
 * - It pauses while the card is off screen or the tab is hidden.
 * - Under `prefers-reduced-motion` it draws one still frame and stops.
 * - Phones (under 768 px) get no WebGL: a still picture of the beams instead.
 * - Without WebGL the canvas stays transparent and the card's own CSS ground
 *   shows. The canvas fades in over that ground once its first frame is drawn.
 * - Colours come from the theme tokens `card`, `beam` and `beam-light`
 *   (see readPalette), and follow a theme switch.
 */

import { useEffect, useRef } from "react";
import { afterLoad } from "./after-load";
import { createBeamRenderer, DEFAULT_ZONE, readPalette, type Zone } from "./beam-renderer";
import styles from "./BeamShader.module.css";

/** Below this width the card shows the still picture and WebGL never starts. */
const PHONE_QUERY = "(max-width: 767px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Backing store scale, times devicePixelRatio capped at 1: the beams are soft, half resolution is enough. */
const RESOLUTION = 0.5;
const MAX_FPS = 30;
/** The moment of the sweep drawn as the still frame. */
const STILL_TIME = 12;

/**
 * A zone in the canvas's coordinates: the union of some elements, padded.
 *
 * @param pad - Padding and smallest radii, as shares of the canvas
 */
function unionZone(
  elements: HTMLElement[],
  box: DOMRect,
  pad: { x: number; y: number; minX: number; minY: number },
): Zone | undefined {
  const boxes = elements
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 0 && rect.height > 0);
  if (boxes.length === 0) return undefined;
  const top = Math.min(...boxes.map((b) => b.top));
  const bottom = Math.max(...boxes.map((b) => b.bottom));
  const left = Math.min(...boxes.map((b) => b.left));
  const right = Math.max(...boxes.map((b) => b.right));
  return {
    cx: ((left + right) / 2 - box.left) / box.width,
    cy: 1 - ((top + bottom) / 2 - box.top) / box.height,
    rx: Math.max(pad.minX, (right - left) / 2 / box.width + pad.x),
    ry: Math.max(pad.minY, (bottom - top) / 2 / box.height + pad.y),
  };
}

/**
 * The zones where the beams dim, from the elements marked `data-beam-zone`
 * in the nearest ancestor that has any: the copy, and the visual's caption
 * (`data-beam-zone="caption"`), which gets a tighter zone of its own.
 */
function measureZones(canvas: HTMLCanvasElement, box: DOMRect): [Zone, Zone | undefined] {
  let root = canvas.parentElement;
  while (root && !root.querySelector("[data-beam-zone]")) root = root.parentElement;
  if (!root) return [DEFAULT_ZONE, undefined];
  const marked = Array.from(root.querySelectorAll<HTMLElement>("[data-beam-zone]"));
  const isCaption = (element: HTMLElement) => element.dataset.beamZone === "caption";
  const copy = unionZone(
    marked.filter((element) => !isCaption(element)),
    box,
    { x: 0.1, y: 0.09, minX: 0.2, minY: 0.14 },
  );
  const caption = unionZone(marked.filter(isCaption), box, {
    x: 0.08,
    y: 0.07,
    minX: 0.12,
    minY: 0.09,
  });
  return [copy ?? DEFAULT_ZONE, caption];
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

  const draw = (t: number) => {
    renderer.draw(t);
    if (!drawn) {
      drawn = true;
      canvas.dataset.ready = "true";
    }
  };
  // a paused canvas keeps its last frame; after a resize or a colour change it needs a new one
  const redraw = () => draw(reduce.matches ? STILL_TIME : now());

  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame);
    if (ms - last < 1000 / MAX_FPS - 2) return;
    last = ms;
    draw(now());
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
    renderer.setZones(...measureZones(canvas, box));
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
