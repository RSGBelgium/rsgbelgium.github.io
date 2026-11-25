"use client";

/**
 * The white paper that rises from the hero card's lower edge, carrying a
 * two-panel figure of real data about one protein domain, the homeodomain:
 *
 * - a: the PDX1 homeodomain bound to DNA (PDB 2H1K), drawn as halftone dots
 *   (pdx1-dna-structure.json and /images/hero/pdx1-dna-halftone.png);
 * - b: eleven homeodomain sequences from the Pfam seed alignment PF00046
 *   (homeodomain-alignment.json).
 *
 * Both were prepared outside the repository from the releases named in the
 * data files. Put the paper right after the hero card. It rises and tilts
 * into place as the page scrolls (paper-rise.ts). Once it lands, the
 * alignment fills in column by column. Under reduced motion, or without
 * JavaScript, the paper sits flat and the alignment is complete from the start.
 *
 * The residues are real text. The panels are hidden from screen readers,
 * which get a short description instead of 627 letters and a picture; the
 * caption is read as it is.
 */

import cn from "classnames";
import Image from "next/image";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import ExternalLink from "@/components/ExternalLink";
import { colourRows, CONSERVATION_THRESHOLD, splitColumns, type AlignmentData } from "./alignment";
import data from "./homeodomain-alignment.json";
import structure from "./pdx1-dna-structure.json";
import { startPaperRise } from "./paper-rise";
import styles from "./AlignmentPaper.module.css";

const alignment: AlignmentData = data;
const rows = colourRows(alignment);
const speciesCount = new Set(alignment.rows.map((row) => row.organism)).size;
const columns = Array.from({ length: alignment.columns }, (_, column) => column);

/** Time between two columns of the fill-in, in ms (the CSS uses the same step). */
const FILL_STEP_MS = 45;
/** Length of one column's fade, in ms. */
const FILL_FADE_MS = 320;

/**
 * One block of the alignment: a ruler over the rows, for the columns [start, end).
 *
 * @param label - Shown in the ruler's name cell: the panel letter on the first block
 */
function Block({ start, end, label }: { start: number; end: number; label?: string }) {
  const blockColumns = columns.slice(start, end);
  return (
    <div className={styles.block}>
      <div className={cn(styles.row, styles.ruler)}>
        <span className={cn(styles.name, styles.letter)}>{label}</span>
        {blockColumns.map((column) => {
          const position = alignment.firstPosition + column;
          return (
            <span key={column} className={styles.cell}>
              {position % 10 === 0 && <span className={styles.tick}>{position}</span>}
            </span>
          );
        })}
      </div>
      {rows.map((row) => (
        <div key={row.name} className={styles.row}>
          <span className={styles.name}>{row.name}</span>
          {row.cells.slice(start, end).map((cell) => (
            <span
              key={cell.column}
              className={cn(styles.cell, styles.residue, cell.colour && styles[cell.colour])}
              style={{ "--c": cell.column } as CSSProperties}
            >
              {cell.residue}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The rising paper with the homeodomain figure. */
export default function AlignmentPaper() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const alignmentRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const wrap = wrapRef.current;
    const figure = figureRef.current;
    const grid = alignmentRef.current;
    if (!wrap || !figure || !grid || typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer = 0;
    let landed = false;
    let inView = false;
    let started = false;
    figure.dataset.fill = "armed";
    // the fill plays once the paper has landed and the alignment is on screen (on a phone
    // the paper is taller than the screen, so the alignment comes into view after the landing)
    const maybeFill = () => {
      if (started || !landed || !inView) return;
      started = true;
      figure.dataset.fill = "filling";
      timer = window.setTimeout(
        () => {
          figure.dataset.fill = "done";
        },
        alignment.columns * FILL_STEP_MS + FILL_FADE_MS + 100,
      );
    };

    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                const needed = Math.min(entry.boundingClientRect.height, window.innerHeight) * 0.7;
                inView = entry.isIntersecting && entry.intersectionRect.height >= needed;
              }
              maybeFill();
            },
            { threshold: Array.from({ length: 11 }, (_, i) => i / 10) },
          )
        : null;
    if (observer) observer.observe(grid);
    else inView = true;

    const stopRise = startPaperRise(wrap, {
      onLanded: () => {
        landed = true;
        maybeFill();
      },
    });

    return () => {
      stopRise();
      observer?.disconnect();
      window.clearTimeout(timer);
      delete figure.dataset.fill;
    };
  }, []);

  return (
    <div className={styles.stage}>
      <div ref={wrapRef} className={styles.rise}>
        <figure
          ref={figureRef}
          className={cn(styles.paper, "font-mono")}
          style={{ "--cols": alignment.columns } as CSSProperties}
          aria-labelledby={titleId}
        >
          <figcaption className={styles.caption}>
            <span id={titleId} className={styles.head}>
              <span className={cn(styles.title, "font-serif")}>{alignment.family}</span>
              <span className={styles.meta}>
                <span>
                  PDB {structure.pdb}, {data.database} {alignment.accession}
                </span>
                <span>
                  {alignment.rows.length} of {alignment.seedSequences} seed sequences,{" "}
                  {speciesCount} species
                </span>
              </span>
            </span>
            <span className={styles.legend}>
              <span className={styles.item}>
                <span className={styles.letter}>a</span>
                <span>
                  The PDX1 homeodomain on DNA (hamster, the same sequence as PDX1_HUMAN in b):
                  protein black, recognition helix yellow, DNA red.
                </span>
              </span>
              <span className={styles.item}>
                <span className={styles.letter}>b</span>
                <span>
                  Residues coloured where at least {Math.round(CONSERVATION_THRESHOLD * 100)}% of a
                  column shares a class: hydrophobic black, polar yellow, charged red.
                </span>
              </span>
            </span>
            <span className={styles.data}>
              Data:{" "}
              <ExternalLink href={structure.url} className={styles.link}>
                PDB
              </ExternalLink>{" "}
              and {alignment.release} via{" "}
              <ExternalLink href={data.url} className={styles.link}>
                InterPro
              </ExternalLink>
              , {alignment.licence}.
            </span>
          </figcaption>

          <div className={styles.structure} aria-hidden="true">
            <span className={styles.letter}>a</span>
            <Image
              src={structure.image}
              width={structure.imageWidth}
              height={structure.imageHeight}
              alt=""
              loading="eager"
              className={styles.picture}
            />
          </div>

          <div ref={alignmentRef} className={styles.alignment} aria-hidden="true">
            <div className={styles.wide}>
              <Block start={0} end={alignment.columns} label="b" />
            </div>
            <div className={styles.split}>
              {splitColumns(alignment.columns, 2).map(([start, end], i) => (
                <Block key={start} start={start} end={end} label={i === 0 ? "b" : undefined} />
              ))}
            </div>
          </div>

          <p className="sr-only">
            Panel a draws the PDX1 homeodomain bound to DNA in dots, its recognition helix in the
            DNA&apos;s major groove. Panel b aligns {alignment.rows.length} homeodomain sequences
            from {speciesCount} species, from yeast and thale cress to human, with the conserved
            columns coloured.
          </p>
        </figure>
      </div>
    </div>
  );
}
