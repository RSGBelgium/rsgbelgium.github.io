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
 * - A beer and a bioinformatician (mascots.ts) stand on the DNA and spin, on
 *   phones too; under reduced motion they stand still.
 * - The drawing is a button: it makes way for the homeodomain alignment
 *   (AlignmentFigure), which takes its place until "Back to the molecule".
 */

import cn from "classnames";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { afterLoad } from "./after-load";
import AlignmentFigure from "./AlignmentFigure";
import { hex, readColor } from "./beam-renderer";
import { heartbeat } from "./heartbeat";
import { MASCOTS, type Mascot } from "./mascots";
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
const MASCOT_PITCH = 2.4;
const STILL_TIME = 1.1;

/** The still picture: the same drawing at rest (no turn, no swell), at twice its CSS size. */
export const STILL = { src: "/images/hero/pdx1-dna-dots.webp", width: 640, height: 420 };

/** The inks from the theme tokens, with their values as fallbacks. */
function readInks(style: Pick<CSSStyleDeclaration, "getPropertyValue">): MoleculeInks {
  return {
    protein: readColor(style, ["--color-hero-protein"], hex("#1A1A1A")),
    helix: readColor(style, ["--color-hero-helix"], hex("#9C7400")),
    dna: readColor(style, ["--color-hero-dna"], hex("#C42A22")),
  };
}

/**
 * Starts the live drawing: the molecule on `canvas` (none on phones and under
 * reduced motion, which keep its still picture) and the two figures.
 *
 * @param frame - The element whose `data-ready` hides the still picture and whose `data-mascots` shows the figures
 * @param animate - False draws the figures once, standing still
 * @returns Its controls, or undefined when WebGL is unavailable
 */
function startMolecule(
  canvas: HTMLCanvasElement | null,
  frame: HTMLElement,
  mascotCanvases: [HTMLCanvasElement, Mascot][],
  animate: boolean,
): MoleculeControls | undefined {
  const renderer = canvas ? createMoleculeRenderer(canvas, structure, MAX_TURN) : null;
  if (canvas && !renderer) return undefined;
  const mascots = mascotCanvases.flatMap(([mascotCanvas, mascot]) => {
    const mascotRenderer = createMoleculeRenderer(mascotCanvas, mascot.data, Math.PI);
    if (!mascotRenderer) return [];
    mascotRenderer.setInks(mascot.inks);
    return [{ canvas: mascotCanvas, renderer: mascotRenderer, period: mascot.period }];
  });
  if (!renderer && mascots.length === 0) return undefined;

  const root = document.documentElement;
  const t0 = performance.now();
  const now = () => (animate ? (performance.now() - t0) / 1000 : STILL_TIME);
  let visible = true;
  let hidden = document.hidden;
  let active = true;
  let running = false;
  let raf = 0;
  let last = -Infinity;

  const draw = (t: number) => {
    const beat = animate ? heartbeat(t) : 0;
    if (renderer) {
      renderer.draw(MAX_TURN * Math.sin((2 * Math.PI * t) / SWAY_PERIOD), SWELL * beat);
      frame.dataset.ready = "true";
    }
    for (const m of mascots) m.renderer.draw((2 * Math.PI * t) / m.period, 0.5 * SWELL * beat);
    if (mascots.length) frame.dataset.mascots = "true";
  };

  const frameLoop = (ms: number) => {
    raf = requestAnimationFrame(frameLoop);
    if (ms - last < 1000 / MAX_FPS - 2) return;
    last = ms;
    draw(now());
  };

  const update = () => {
    const wanted = animate && visible && !hidden && active;
    if (wanted && !running) {
      running = true;
      raf = requestAnimationFrame(frameLoop);
    } else if (!wanted && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const box = canvas?.getBoundingClientRect();
    if (renderer && box?.width && box.height)
      renderer.setSize(Math.round(box.width * dpr), Math.round(box.height * dpr), PITCH * dpr);
    for (const m of mascots) {
      const b = m.canvas.getBoundingClientRect();
      if (b.width && b.height)
        m.renderer.setSize(
          Math.round(b.width * dpr),
          Math.round(b.height * dpr),
          MASCOT_PITCH * dpr,
        );
    }
    if (!running) draw(now());
  };

  renderer?.setInks(readInks(getComputedStyle(root)));
  resize();

  const themeObserver = new MutationObserver(() => {
    renderer?.setInks(readInks(getComputedStyle(root)));
    if (!running) draw(now());
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(frame);

  const intersection = new IntersectionObserver(
    (entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    },
    { rootMargin: "80px 0px" },
  );
  intersection.observe(frame);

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
    delete frame.dataset.mascots;
  };
  const contextCanvases = [
    ...(canvas && renderer ? [canvas] : []),
    ...mascots.map((m) => m.canvas),
  ];
  for (const c of contextCanvases) c.addEventListener("webglcontextlost", onContextLost);

  update();

  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
    themeObserver.disconnect();
    resizeObserver.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    for (const c of contextCanvases) c.removeEventListener("webglcontextlost", onContextLost);
    renderer?.dispose();
    for (const m of mascots) m.renderer.dispose();
    delete frame.dataset.ready;
    delete frame.dataset.mascots;
  };
  const setActive = (next: boolean) => {
    active = next;
    update();
  };
  return { stop, setActive };
}

interface MoleculeControls {
  stop(): void;
  setActive(active: boolean): void;
}

const SWAP_MS = 450;

/**
 * The molecule figure: the live drawing over its still picture, and its
 * caption. Clicking it puts the homeodomain alignment in its place.
 */
export default function MoleculeShader() {
  const frameRef = useRef<HTMLDivElement>(null);
  const captionId = useId();
  const alignmentId = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const beerRef = useRef<HTMLCanvasElement>(null);
  const scientistRef = useRef<HTMLCanvasElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const alignmentRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<MoleculeControls | undefined>(undefined);
  const activeRef = useRef(true);
  const swappedRef = useRef(false);
  const [view, setView] = useState<"molecule" | "alignment">("molecule");
  const [alignmentMounted, setAlignmentMounted] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const beer = beerRef.current;
    const scientist = scientistRef.current;
    // without matchMedia (very old browsers, jsdom) the still picture stays
    if (!frame || !canvas || !beer || !scientist || typeof window.matchMedia !== "function") return;

    const phone = window.matchMedia(PHONE_QUERY);
    const reduce = window.matchMedia(REDUCED_MOTION_QUERY);
    let cancelLoad: () => void = () => {};
    const start = () => {
      if (controlsRef.current) return;
      const still = phone.matches || reduce.matches;
      controlsRef.current = startMolecule(
        still ? null : canvas,
        frame,
        [
          [beer, MASCOTS.beer],
          [scientist, MASCOTS.scientist],
        ],
        !reduce.matches,
      );
      controlsRef.current?.setActive(activeRef.current);
    };
    const onChange = () => {
      cancelLoad();
      controlsRef.current?.stop();
      controlsRef.current = undefined;
      cancelLoad = afterLoad(start);
    };

    cancelLoad = afterLoad(start);
    phone.addEventListener("change", onChange);
    reduce.addEventListener("change", onChange);
    return () => {
      cancelLoad();
      phone.removeEventListener("change", onChange);
      reduce.removeEventListener("change", onChange);
      controlsRef.current?.stop();
      controlsRef.current = undefined;
    };
  }, []);

  useEffect(() => {
    if (!swappedRef.current) return;
    if (view === "alignment") {
      backRef.current?.focus({ preventScroll: true });
      const reduce = window.matchMedia?.(REDUCED_MOTION_QUERY).matches;
      alignmentRef.current?.scrollIntoView?.({
        block: "nearest",
        behavior: reduce ? "auto" : "smooth",
      });
      const timer = window.setTimeout(() => {
        activeRef.current = false;
        controlsRef.current?.setActive(false);
      }, SWAP_MS);
      return () => window.clearTimeout(timer);
    }
    activeRef.current = true;
    controlsRef.current?.setActive(true);
    openRef.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => setAlignmentMounted(false), SWAP_MS);
    return () => window.clearTimeout(timer);
  }, [view]);

  const showAlignment = () => {
    swappedRef.current = true;
    setAlignmentMounted(true);
    setView("alignment");
  };
  const showMolecule = () => {
    swappedRef.current = true;
    setView("molecule");
  };

  return (
    <div className={styles.stage} data-view={view}>
      <figure
        className={cn(styles.figure, styles.layer, styles.moleculeLayer)}
        aria-labelledby={captionId}
        inert={view === "alignment"}
      >
        <button
          ref={openRef}
          type="button"
          className={styles.open}
          aria-label="Show the homeodomain alignment"
          aria-controls={alignmentId}
          aria-expanded={view === "alignment"}
          onClick={showAlignment}
        >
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
            <canvas ref={scientistRef} className={cn(styles.mascot, styles.scientist)} />
            <canvas ref={beerRef} className={cn(styles.mascot, styles.beer)} />
          </div>
        </button>
        <figcaption id={captionId} className={cn(styles.caption, "font-mono")}>
          PDX1 homeodomain bound to DNA, PDB {structure.pdb}
        </figcaption>
        <p className="sr-only">
          A dot drawing of the protein gripping the DNA double helix, its recognition helix in
          yellow lying in the DNA&apos;s major groove.
        </p>
      </figure>

      <div
        ref={alignmentRef}
        id={alignmentId}
        className={cn(styles.layer, styles.alignmentLayer)}
        inert={view !== "alignment"}
        onKeyDown={(event) => {
          if (event.key === "Escape") showMolecule();
        }}
      >
        {alignmentMounted && (
          <>
            <AlignmentFigure compact />
            <button ref={backRef} type="button" className={styles.back} onClick={showMolecule}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path
                  d="M15 6l-6 6 6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back to the molecule
            </button>
          </>
        )}
      </div>
    </div>
  );
}
