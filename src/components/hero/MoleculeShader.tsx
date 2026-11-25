"use client";

/**
 * The hero's molecule: the PDX1 homeodomain bound to its DNA site (PDB
 * 2H1K), drawn live as halftone dots (molecule-renderer.ts) in the card's
 * inks: the protein in the beams' pale blue, its recognition helix (the one
 * that reads the DNA) in the data yellow, the DNA in the data red.
 *
 * - It sways slowly, 20 degrees each way about the vertical axis once every
 *   26 s, and its dots swell on each heartbeat, 62 times a minute.
 * - It starts after the page has loaded, draws at most 30 frames a second,
 *   and pauses off screen and on hidden tabs.
 * - A still picture of the same drawing shows until the first frame, and
 *   instead of WebGL on phones (under 768 px), under reduced motion and
 *   without WebGL.
 */

import cn from "classnames";
import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { afterLoad } from "./after-load";
import { hex, readColor } from "./beam-renderer";
import { heartbeat } from "./heartbeat";
import { createMoleculeRenderer, type MoleculeInks } from "./molecule-renderer";
import structure from "./pdx1-dna-structure.json";
import styles from "./MoleculeShader.module.css";

const PHONE_QUERY = "(max-width: 767px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** The sway: 20 degrees each way, once every 26 s. */
const MAX_TURN = (20 * Math.PI) / 180;
const SWAY_PERIOD = 26;
/** How much bigger the dots get at the peak of a beat. */
const SWELL = 0.26;
/** The dot screen's cell, in CSS pixels. */
const PITCH = 3.4;
const MAX_FPS = 30;

/** The still picture: the same drawing at rest (no turn, no swell), at twice its CSS size. */
export const STILL = { src: "/images/hero/pdx1-dna-dots.webp", width: 640, height: 420 };

/** The inks from the theme tokens, with the Direction C values as fallbacks. */
function readInks(style: Pick<CSSStyleDeclaration, "getPropertyValue">): MoleculeInks {
  return {
    protein: readColor(style, ["--color-beam-light", "--beam-light"], hex("#BBD3FF")),
    helix: readColor(style, ["--color-data-2", "--data-2"], hex("#F2C200")),
    dna: readColor(style, ["--color-data-3", "--data-3"], hex("#E0312B")),
  };
}

/**
 * Starts the live drawing on the canvas.
 *
 * @param frame - The element whose `data-ready` hides the still picture
 * @returns A function that stops it and frees the GPU, or undefined when WebGL is unavailable
 */
function startMolecule(canvas: HTMLCanvasElement, frame: HTMLElement): (() => void) | undefined {
  const renderer = createMoleculeRenderer(canvas, structure, MAX_TURN);
  if (!renderer) return undefined;

  const root = document.documentElement;
  const t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;
  let visible = true;
  let hidden = document.hidden;
  let running = false;
  let raf = 0;
  let last = -Infinity;

  const draw = (t: number) => {
    renderer.draw(MAX_TURN * Math.sin((2 * Math.PI * t) / SWAY_PERIOD), SWELL * heartbeat(t));
    frame.dataset.ready = "true";
  };

  const frameLoop = (ms: number) => {
    raf = requestAnimationFrame(frameLoop);
    if (ms - last < 1000 / MAX_FPS - 2) return;
    last = ms;
    draw(now());
  };

  const update = () => {
    const wanted = visible && !hidden;
    if (wanted && !running) {
      running = true;
      raf = requestAnimationFrame(frameLoop);
    } else if (!wanted && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setSize(Math.round(box.width * dpr), Math.round(box.height * dpr), PITCH * dpr);
    if (!running) draw(now());
  };

  renderer.setInks(readInks(getComputedStyle(root)));
  resize();

  const themeObserver = new MutationObserver(() => {
    renderer.setInks(readInks(getComputedStyle(root)));
    if (!running) draw(now());
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });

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

  // a lost GPU context: back to the still picture
  const onContextLost = (event: Event) => {
    event.preventDefault();
    running = false;
    cancelAnimationFrame(raf);
    delete frame.dataset.ready;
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
    canvas.removeEventListener("webglcontextlost", onContextLost);
    renderer.dispose();
    delete frame.dataset.ready;
  };
}

/** The molecule figure: the live drawing over its still picture, and its caption. */
export default function MoleculeShader() {
  const frameRef = useRef<HTMLDivElement>(null);
  const captionId = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    // without matchMedia (very old browsers, jsdom) the still picture stays
    if (!frame || !canvas || typeof window.matchMedia !== "function") return;

    const phone = window.matchMedia(PHONE_QUERY);
    const reduce = window.matchMedia(REDUCED_MOTION_QUERY);
    let stop: (() => void) | undefined;
    let cancelLoad: () => void = () => {};
    const start = () => {
      if (!stop && !phone.matches && !reduce.matches) stop = startMolecule(canvas, frame);
    };
    const onChange = () => {
      if (phone.matches || reduce.matches) {
        cancelLoad();
        stop?.();
        stop = undefined;
      } else {
        cancelLoad();
        cancelLoad = afterLoad(start);
      }
    };

    cancelLoad = afterLoad(start);
    phone.addEventListener("change", onChange);
    reduce.addEventListener("change", onChange);
    return () => {
      cancelLoad();
      phone.removeEventListener("change", onChange);
      reduce.removeEventListener("change", onChange);
      stop?.();
    };
  }, []);

  return (
    <figure className={styles.figure} aria-labelledby={captionId}>
      <div ref={frameRef} className={styles.frame} aria-hidden="true">
        <Image
          src={STILL.src}
          width={STILL.width}
          height={STILL.height}
          alt=""
          loading="eager"
          className={styles.still}
        />
        <canvas ref={canvasRef} className={styles.canvas} />
      </div>
      {/* data-beam-zone: the beams behind dim under the caption, so its white text keeps AA */}
      <figcaption
        id={captionId}
        className={cn(styles.caption, "font-mono")}
        data-beam-zone="caption"
      >
        PDX1 homeodomain bound to DNA, PDB {structure.pdb}
      </figcaption>
      <p className="sr-only">
        A dot drawing of the protein gripping the DNA double helix, its recognition helix in yellow
        lying in the DNA&apos;s major groove.
      </p>
    </figure>
  );
}
