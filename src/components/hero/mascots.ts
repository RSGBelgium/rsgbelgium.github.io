import { hex } from "./beam-renderer";
import type { MoleculeData, MoleculeInks } from "./molecule-renderer";

type Vec3 = [number, number, number];

class Shape {
  readonly spheres: number[] = [];

  ball([x, y, z]: Vec3, r: number, part: number) {
    this.spheres.push(x, y, z, r, part);
  }

  tube(points: Vec3[], r: number, part: number) {
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b] = [points[i], points[i + 1]];
      const steps = Math.max(
        1,
        Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.5)),
      );
      for (let s = i === 0 ? 0 : 1; s <= steps; s++) {
        const t = s / steps;
        this.ball(
          [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
          r,
          part,
        );
      }
    }
  }
  shell(y0: number, y1: number, radius: (y: number) => number, part: number, r = 1.3) {
    for (let y = y0; y <= y1 + 1e-6; y += r * 1.1) {
      const rad = radius(y);
      const n = Math.max(6, Math.round((2 * Math.PI * rad) / (r * 1.1)));
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n;
        this.ball([rad * Math.cos(a), y, rad * Math.sin(a)], r, part);
      }
    }
  }

  disk(y: number, radius: number, part: number, r = 1.3) {
    for (let rad = 0; rad <= radius; rad += r * 1.1) {
      const n = Math.max(1, Math.round((2 * Math.PI * rad) / (r * 1.1)));
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n;
        this.ball([rad * Math.cos(a), y, rad * Math.sin(a)], r, part);
      }
    }
  }
  toData(): MoleculeData {
    let [lo, hi] = [Infinity, -Infinity];
    for (let i = 0; i < this.spheres.length; i += 5) {
      lo = Math.min(lo, this.spheres[i + 1] - this.spheres[i + 3]);
      hi = Math.max(hi, this.spheres[i + 1] + this.spheres[i + 3]);
    }
    const mid = (lo + hi) / 2;
    return {
      spheres: this.spheres.map((v, i) =>
        i % 5 === 4 ? v : Math.round((i % 5 === 1 ? v - mid : v) * 10),
      ),
    };
  }
}

export interface Mascot {
  data: MoleculeData;
  inks: MoleculeInks;
  period: number;
}

function beer(): MoleculeData {
  const glass = 1;
  const lager = 2;
  const foam = 3;
  const s = new Shape();
  s.disk(0, 8.4, lager);
  s.shell(0, 19, (y) => 8.4 + y * 0.06, lager);
  s.shell(19.5, 24, (y) => 9.9 + Math.sin(((y - 19.5) / 4.5) * Math.PI) * 0.9, foam);
  s.disk(24.6, 9.6, foam);
  for (const [x, z, r] of [
    [-3, 2, 3.2],
    [3.5, -1.5, 3.6],
    [0, -4.5, 2.8],
    [1, 4, 2.6],
  ])
    s.ball([x, 25.8, z], r, foam);
  const handle: Vec3[] = [];
  for (let k = 0; k <= 12; k++) {
    const a = -Math.PI / 2 + (Math.PI * k) / 12;
    handle.push([10 + 6 * Math.cos(a), 10.5 + 6.5 * Math.sin(a), 0]);
  }
  s.tube(handle, 1.7, glass);
  return s.toData();
}

function bioinformatician(): MoleculeData {
  const coat = 1;
  const skin = 2;
  const dark = 3;
  const s = new Shape();
  for (const x of [-3.4, 3.4]) {
    s.tube(
      [
        [x, 0, 0],
        [x, 22, 0],
      ],
      2.7,
      dark,
    );
    s.ball([x, 1, 2], 2.6, dark);
  }
  s.shell(16, 44, (y) => (y < 30 ? 8.6 - (y - 16) * 0.08 : 7.5 + (y - 30) * 0.02), coat, 1.4);
  s.disk(44.6, 7.6, coat, 1.4);
  s.tube(
    [
      [-8, 42, 0],
      [-10.5, 32, 1],
      [-9.5, 25, 3],
    ],
    2.4,
    coat,
  );
  s.tube(
    [
      [8, 42, 0],
      [10, 34, 3],
      [7, 31, 9],
    ],
    2.4,
    coat,
  );
  s.ball([-9.5, 23.5, 3.4], 2, skin);
  s.ball([6.2, 31, 10.4], 2, skin);
  s.tube(
    [
      [1.5, 26.5, 8],
      [1.5, 26.5, 14],
      [-2, 34, 14],
    ],
    0.9,
    dark,
  );
  for (let x = -2; x <= 5; x += 1.2) {
    s.tube(
      [
        [x, 26.5, 8],
        [x, 26.5, 14],
      ],
      0.9,
      dark,
    );
    s.tube(
      [
        [x, 26.5, 14],
        [x - 0.5, 34, 14.5],
      ],
      0.9,
      dark,
    );
  }
  s.tube(
    [
      [0, 44, 0],
      [0, 48, 0],
    ],
    2.6,
    skin,
  );
  s.ball([0, 53.5, 0], 6, skin);
  s.ball([0, 55.5, -1.6], 6.1, dark);
  for (const x of [-2.4, 2.4])
    s.tube(
      [
        [x - 1.2, 54, 5.6],
        [x + 1.2, 54, 5.6],
      ],
      0.7,
      dark,
    );
  return s.toData();
}

export const MASCOTS: { beer: Mascot; scientist: Mascot } = {
  beer: {
    data: beer(),
    inks: { protein: hex("#3F5F92"), helix: hex("#C98400"), dna: hex("#6B7894") },
    period: 6,
  },
  scientist: {
    data: bioinformatician(),
    inks: { protein: hex("#5F6E8C"), helix: hex("#B0704A"), dna: hex("#4A2E1C") },
    period: 9,
  },
};
