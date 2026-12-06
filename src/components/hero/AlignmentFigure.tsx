"use client";

/**
 * The alignment band under the hero card: eleven homeodomain sequences from
 * the Pfam seed alignment PF00046 (homeodomain-alignment.json, prepared
 * outside the repository from the Pfam release named in the file), the same
 * protein family as the molecule in the card.
 *
 * Once most of the alignment is on screen it fills in column by column.
 * Under reduced motion, or without JavaScript, it is complete from the start.
 *
 * The residues are real text. The grid is hidden from screen readers, which
 * get a one-sentence description instead of 627 letters; the caption is read
 * as it is.
 */

import cn from "classnames";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import ExternalLink from "@/components/ExternalLink";
import { colourRows, CONSERVATION_THRESHOLD, splitColumns, type AlignmentData } from "./alignment";
import data from "./homeodomain-alignment.json";
import styles from "./AlignmentFigure.module.css";

const alignment: AlignmentData = data;
const rows = colourRows(alignment);
const speciesCount = new Set(alignment.rows.map((row) => row.organism)).size;
const columns = Array.from({ length: alignment.columns }, (_, column) => column);

/** Time between two columns of the fill-in, in ms (the CSS uses the same step). */
const FILL_STEP_MS = 45;
/** Length of one column's fade, in ms. */
const FILL_FADE_MS = 320;

/** One block of the alignment: a ruler over the rows, for the columns [start, end). */
function Block({ start, end }: { start: number; end: number }) {
  return (
    <div className={styles.block}>
      <div className={cn(styles.row, styles.ruler)}>
        <span className={styles.name} />
        {columns.slice(start, end).map((column) => {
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

/**
 * The alignment band.
 *
 * @param compact - Caption above the alignment, no band spacing: the hero shows it in the molecule's place
 */
export default function AlignmentFigure({ compact = false }: { compact?: boolean }) {
  const figureRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const figure = figureRef.current;
    const grid = gridRef.current;
    if (!figure || !grid || typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver !== "function") return;

    let timer = 0;
    figure.dataset.fill = "armed";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const needed = Math.min(entry.boundingClientRect.height, window.innerHeight) * 0.7;
          if (!entry.isIntersecting || entry.intersectionRect.height < needed) continue;
          observer.disconnect();
          figure.dataset.fill = "filling";
          timer = window.setTimeout(
            () => {
              figure.dataset.fill = "done";
            },
            alignment.columns * FILL_STEP_MS + FILL_FADE_MS + 100,
          );
        }
      },
      { threshold: Array.from({ length: 11 }, (_, i) => i / 10) },
    );
    observer.observe(grid);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      delete figure.dataset.fill;
    };
  }, []);

  return (
    <div className={compact ? undefined : styles.band}>
      <figure
        ref={figureRef}
        className={cn(styles.figure, compact && styles.compact, "font-mono")}
        style={{ "--cols": alignment.columns } as CSSProperties}
        aria-labelledby={titleId}
      >
        <figcaption className={styles.caption}>
          <span id={titleId} className={styles.head}>
            <span className={cn(styles.title, "font-serif")}>{alignment.family}</span>
            <span className={styles.meta}>
              <span>
                {data.database} {alignment.accession}, {data.alignment} alignment
              </span>
              <span>
                {alignment.rows.length} of {alignment.seedSequences} sequences, {speciesCount}{" "}
                species
              </span>
            </span>
          </span>
          <span className={styles.legend}>
            Residues coloured where at least {Math.round(CONSERVATION_THRESHOLD * 100)}% of a column
            shares a class: hydrophobic black, polar yellow, charged red.
          </span>
          <span className={styles.data}>
            Data: {alignment.release} via{" "}
            <ExternalLink href={data.url} className={styles.link}>
              InterPro
            </ExternalLink>
            , {alignment.licence}.
          </span>
        </figcaption>

        <div ref={gridRef} className={styles.alignment} aria-hidden="true">
          <div className={styles.wide}>
            <Block start={0} end={alignment.columns} />
          </div>
          <div className={styles.split}>
            {splitColumns(alignment.columns, 2).map(([start, end]) => (
              <Block key={start} start={start} end={end} />
            ))}
          </div>
        </div>

        <p className="sr-only">
          Alignment of {alignment.rows.length} homeodomain sequences from {speciesCount} species,
          from yeast and thale cress to human, with the conserved columns coloured.
        </p>
      </figure>
    </div>
  );
}
