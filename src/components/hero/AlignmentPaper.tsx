"use client";

/**
 * The white paper that rises from the hero card's lower edge, carrying a
 * real multiple sequence alignment: eleven homeodomain sequences from the
 * Pfam seed alignment PF00046 (homeodomain-alignment.json, prepared outside
 * the repository from the Pfam release named in the file).
 *
 * Put it right after the hero card. It rises and tilts into place as the
 * page scrolls (paper-rise.ts). Once it lands, the alignment fills in column
 * by column. Under reduced motion, or without JavaScript, the paper sits flat
 * and the alignment is complete from the start.
 *
 * The residues are real text. The grid is hidden from screen readers, which
 * get a one-sentence description instead of 627 letters; the caption and the
 * source line are read as they are.
 */

import cn from "classnames";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import ExternalLink from "@/components/ExternalLink";
import { colourRows, CONSERVATION_THRESHOLD, splitColumns, type AlignmentData } from "./alignment";
import data from "./homeodomain-alignment.json";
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

/** One block of the alignment: a ruler over the rows, for the columns [start, end). */
function Block({ start, end }: { start: number; end: number }) {
  const blockColumns = columns.slice(start, end);
  return (
    <div className={styles.block}>
      <div className={cn(styles.row, styles.ruler)}>
        <span className={styles.name} />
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

/** The rising paper with the alignment figure. */
export default function AlignmentPaper() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const captionId = useId();

  useEffect(() => {
    const wrap = wrapRef.current;
    const figure = figureRef.current;
    if (!wrap || !figure || typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer = 0;
    let started = false;
    figure.dataset.fill = "armed";
    const fill = () => {
      if (started) return;
      started = true;
      figure.dataset.fill = "filling";
      timer = window.setTimeout(
        () => {
          figure.dataset.fill = "done";
        },
        alignment.columns * FILL_STEP_MS + FILL_FADE_MS + 100,
      );
    };

    const stopRise = startPaperRise(wrap, { onLanded: fill });

    return () => {
      stopRise();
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
          aria-labelledby={captionId}
        >
          <figcaption id={captionId} className={styles.head}>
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
          </figcaption>

          <div className={styles.alignment} aria-hidden="true">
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

          <p className={styles.note}>
            Coloured where at least {Math.round(CONSERVATION_THRESHOLD * 100)}% of a column shares a
            residue class: hydrophobic black, polar yellow, charged red. Data: {alignment.release}{" "}
            via{" "}
            <ExternalLink href={data.url} className={styles.source}>
              InterPro
            </ExternalLink>{" "}
            (EMBL-EBI), {alignment.licence}.
          </p>
        </figure>
      </div>
    </div>
  );
}
