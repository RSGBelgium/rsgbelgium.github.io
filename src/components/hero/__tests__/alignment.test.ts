import {
  classOf,
  colourRows,
  CONSERVATION_THRESHOLD,
  conservedClasses,
  splitColumns,
  type AlignmentData,
} from "../alignment";
import data from "../homeodomain-alignment.json";
import structure from "../pdx1-dna-structure.json";

const alignment: AlignmentData = data;
const classes = alignment.classes;

/** Column index of a homeodomain position. */
const at = (position: number) => position - alignment.firstPosition;

describe("the alignment data", () => {
  test("names its real source, accession, release and licence", () => {
    expect(data.family).toBe("Homeodomain");
    expect(data.accession).toBe("PF00046");
    expect(data.database).toBe("Pfam");
    expect(data.release).toMatch(/^Pfam \d+\.\d+$/);
    expect(data.alignment).toBe("seed");
    expect(data.licence).toBe("CC0 1.0");
    expect(data.url).toBe("https://www.ebi.ac.uk/interpro/entry/pfam/PF00046/");
    expect(data.retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("holds 8 to 12 sequences of 40 to 60 columns, ungapped, in the 20 standard amino acids", () => {
    expect(data.rows.length).toBeGreaterThanOrEqual(8);
    expect(data.rows.length).toBeLessThanOrEqual(12);
    expect(data.columns).toBeGreaterThanOrEqual(40);
    expect(data.columns).toBeLessThanOrEqual(60);
    for (const row of data.rows) {
      expect(row.seq).toHaveLength(data.columns);
      expect(row.seq).toMatch(/^[ACDEFGHIKLMNPQRSTVWY]+$/);
      expect(row.end - row.start + 1).toBe(data.columns);
      expect(row.id).toBe(`${row.name}/${row.start}-${row.end}`);
    }
  });

  test("puts every amino acid in exactly one class", () => {
    const letters = Object.values(classes).join("");
    expect(letters.split("").sort().join("")).toBe("ACDEFGHIKLMNPQRSTVWY");
  });

  test("spans yeast, thale cress and human, as the screen-reader description says", () => {
    const organisms = data.rows.map((row) => row.organism);
    expect(organisms).toContain("Saccharomyces cerevisiae");
    expect(organisms).toContain("Arabidopsis thaliana");
    expect(organisms).toContain("Homo sapiens");
  });

  test("is numbered as the homeodomain: the conserved W48 F49 N51 of helix 3", () => {
    for (const row of data.rows) {
      expect(row.seq[at(48)]).toBe("W");
      expect(row.seq[at(49)]).toBe("F");
      expect(row.seq[at(51)]).toBe("N");
    }
  });
});

describe("the structure data", () => {
  test("names its real PDB entry and licence", () => {
    expect(structure.pdb).toBe("2H1K");
    expect(structure.url).toBe("https://www.rcsb.org/structure/2H1K");
    expect(structure.licence).toBe("CC0 1.0");
    expect(structure.organism).toBe("Mesocricetus auratus");
  });

  test("draws a stretch of the protein that is identical to the alignment row it names", () => {
    expect(structure.drawn.matchesAlignmentRow).toBe("PDX1_HUMAN");
    const [first, last] = structure.drawn.residues;
    expect(first).toBeGreaterThanOrEqual(alignment.firstPosition);
    expect(last).toBeLessThanOrEqual(alignment.firstPosition + alignment.columns - 1);
    // helix 3, the recognition helix, ends the homeodomain at position 58
    expect(structure.drawn.recognitionHelix).toEqual([44, 58]);
  });

  test("holds its spheres as x, y, z, radius and one of the three parts", () => {
    expect(structure.spheres.length % 5).toBe(0);
    const count = structure.spheres.length / 5;
    expect(count).toBeGreaterThan(300);
    const parts = new Set<number>();
    for (let i = 0; i < count; i++) {
      const r = structure.spheres[i * 5 + 3];
      parts.add(structure.spheres[i * 5 + 4]);
      expect(r).toBeGreaterThan(0);
      expect(r).toBeLessThan(30); // tenths of an angstrom
    }
    expect([...parts].sort()).toEqual([1, 2, 3]);
  });
});

describe("classOf", () => {
  test("sorts residues into hydrophobic, polar and charged", () => {
    expect(classOf("W", classes)).toBe("hydrophobic");
    expect(classOf("L", classes)).toBe("hydrophobic");
    expect(classOf("Q", classes)).toBe("polar");
    expect(classOf("Y", classes)).toBe("polar");
    expect(classOf("K", classes)).toBe("charged");
    expect(classOf("E", classes)).toBe("charged");
    expect(classOf("-", classes)).toBeNull();
  });
});

describe("conservedClasses", () => {
  test("keeps a column's class only when enough rows share it", () => {
    const seqs = ["WK", "LK", "FQ", "AQ", "VK"];
    expect(conservedClasses(seqs, classes, 0.8)).toEqual(["hydrophobic", null]);
    expect(conservedClasses(seqs, classes, 0.6)).toEqual(["hydrophobic", "charged"]);
  });

  test("defaults to an 80% threshold", () => {
    expect(CONSERVATION_THRESHOLD).toBe(0.8);
  });
});

describe("colourRows", () => {
  const rows = colourRows(alignment);

  test("colours the invariant W48 black in every row", () => {
    for (const row of rows) expect(row.cells[at(48)].colour).toBe("hydrophobic");
  });

  test("leaves a residue plain when it differs from its column's conserved class", () => {
    // position 50 is Q or C (polar) in ten rows and K (charged) in bicoid
    const bicoid = rows.find((row) => row.name === "BCD_DROME")!;
    expect(bicoid.cells[at(50)]).toMatchObject({ residue: "K", colour: null });
    const pdx1 = rows.find((row) => row.name === "PDX1_HUMAN")!;
    expect(pdx1.cells[at(50)]).toMatchObject({ residue: "Q", colour: "polar" });
  });

  test("keeps every residue, in order", () => {
    rows.forEach((row, i) => {
      expect(row.cells.map((cell) => cell.residue).join("")).toBe(alignment.rows[i].seq);
      expect(row.cells.map((cell) => cell.column)).toEqual(row.cells.map((_, column) => column));
    });
  });
});

describe("splitColumns", () => {
  test("wraps the columns into blocks of nearly equal width", () => {
    expect(splitColumns(57, 1)).toEqual([[0, 57]]);
    expect(splitColumns(57, 2)).toEqual([
      [0, 29],
      [29, 57],
    ]);
    expect(splitColumns(10, 3)).toEqual([
      [0, 4],
      [4, 8],
      [8, 10],
    ]);
  });
});
