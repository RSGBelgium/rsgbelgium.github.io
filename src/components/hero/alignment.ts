/**
 * The alignment on the hero paper: which residues get a colour.
 *
 * Residues fall into three classes (hydrophobic, polar, charged; the letters
 * of each are in the data file). A residue is coloured when its class is the
 * class that at least {@link CONSERVATION_THRESHOLD} of the rows share in its
 * column, the way alignment viewers such as Clustal X shade conserved
 * columns. Everything else stays plain, so the conserved core of the family
 * stands out.
 */

export type ResidueClass = "hydrophobic" | "polar" | "charged";

/** The parts of the data file the figure uses. */
export interface AlignmentData {
  family: string;
  accession: string;
  release: string;
  seedSequences: number;
  licence: string;
  columns: number;
  /** Position number of the first column in the domain's usual numbering. */
  firstPosition: number;
  classes: Record<ResidueClass, string>;
  rows: { name: string; organism: string; seq: string }[];
}

/** Share of a column's rows that must have the same class for it to be coloured. */
export const CONSERVATION_THRESHOLD = 0.8;

/**
 * The class of one residue.
 *
 * @param residue - One-letter amino-acid code
 * @returns Its class, or null for a gap or an unknown letter
 */
export function classOf(
  residue: string,
  classes: Record<ResidueClass, string>,
): ResidueClass | null {
  for (const name of Object.keys(classes) as ResidueClass[]) {
    if (classes[name].includes(residue)) return name;
  }
  return null;
}

/**
 * The conserved class of each column.
 *
 * @param seqs - The aligned sequences, all the same length
 * @param threshold - Share of rows (0..1) that must share a class
 * @returns Per column: the class shared by at least `threshold` of the rows, else null
 */
export function conservedClasses(
  seqs: string[],
  classes: Record<ResidueClass, string>,
  threshold = CONSERVATION_THRESHOLD,
): (ResidueClass | null)[] {
  const width = seqs[0]?.length ?? 0;
  return Array.from({ length: width }, (_, column) => {
    const counts = new Map<ResidueClass, number>();
    for (const seq of seqs) {
      const cls = classOf(seq[column], classes);
      if (cls) counts.set(cls, (counts.get(cls) ?? 0) + 1);
    }
    let best: ResidueClass | null = null;
    let bestCount = 0;
    for (const [cls, count] of counts) {
      if (count > bestCount) {
        best = cls;
        bestCount = count;
      }
    }
    return best && bestCount / seqs.length >= threshold ? best : null;
  });
}

export interface Cell {
  residue: string;
  /** Column index, 0-based. */
  column: number;
  /** The colour class, or null for a plain residue. */
  colour: ResidueClass | null;
}

export interface Row {
  name: string;
  cells: Cell[];
}

/**
 * The figure's rows with a colour (or none) for every residue.
 */
export function colourRows(data: AlignmentData): Row[] {
  const conserved = conservedClasses(
    data.rows.map((row) => row.seq),
    data.classes,
  );
  return data.rows.map((row) => ({
    name: row.name,
    cells: row.seq.split("").map((residue, column) => {
      const cls = classOf(residue, data.classes);
      return { residue, column, colour: cls !== null && cls === conserved[column] ? cls : null };
    }),
  }));
}

/**
 * Splits the columns into consecutive blocks of nearly equal width, the way
 * printed alignments wrap.
 *
 * @param columns - Number of columns
 * @param blocks - Number of blocks
 * @returns [start, end) column ranges; the first blocks take the extra column
 */
export function splitColumns(columns: number, blocks: number): [number, number][] {
  const size = Math.ceil(columns / blocks);
  const ranges: [number, number][] = [];
  for (let start = 0; start < columns; start += size) {
    ranges.push([start, Math.min(columns, start + size)]);
  }
  return ranges;
}
