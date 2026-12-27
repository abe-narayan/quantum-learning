import { describe, expect, it } from "vitest";
import {
  ORBITALS,
  energyEv,
  mostProbableRadius,
  orbitalById,
  angularNodeCount,
  psiSign,
  radialCdf,
  radialNodeCount,
  radialNodePositions,
  radialP,
  radialPeaks,
  radialQuantile,
  radialR,
  radialTailRadius,
  realHarmonic,
  sampleOrbital,
  type AngularKind,
} from "../hydrogen";

/**
 * Every oracle here is a closed form written out by hand (Griffiths-style
 * hydrogen radial functions, the textbook real harmonics, <r> = (3n^2 -
 * l(l+1))/2), never a second call into the module under test.
 */

const RADIAL_PAIRS: [number, number][] = [
  [1, 0],
  [2, 0],
  [2, 1],
  [3, 0],
  [3, 1],
  [3, 2],
];

const ALL_KINDS: AngularKind[] = ["s", "px", "py", "pz", "dz2", "dxz", "dyz", "dxy", "dx2y2"];

describe("orbital table", () => {
  it("lists the 14 real orbitals with n <= 3 and every l < n", () => {
    expect(ORBITALS).toHaveLength(14);
    expect(new Set(ORBITALS.map((o) => o.id)).size).toBe(14);
    for (const o of ORBITALS) expect(o.l).toBeLessThan(o.n);
    expect(orbitalById("3dxy").name).toBe("3d_xy");
    expect(orbitalById("3dx2y2").name).toBe("3d_x2-y2");
    expect(orbitalById("1s").name).toBe("1s");
  });
});

describe("radial functions R_nl", () => {
  it("match the closed forms for 1s, 2s and 2p", () => {
    for (const r of [0.3, 1, 2.5, 7]) {
      expect(radialR(1, 0, r)).toBeCloseTo(2 * Math.exp(-r), 12);
      expect(radialR(2, 0, r)).toBeCloseTo((1 / (2 * Math.SQRT2)) * (2 - r) * Math.exp(-r / 2), 12);
      expect(radialR(2, 1, r)).toBeCloseTo((1 / (2 * Math.sqrt(6))) * r * Math.exp(-r / 2), 12);
    }
  });

  it.each(RADIAL_PAIRS)("integrates r^2 R^2 to 1 for n=%i, l=%i (tol 1e-6)", (n, l) => {
    const h = 0.001;
    let sum = 0;
    for (let r = h; r < 150; r += h) sum += radialP(n, l, r) * h;
    expect(Math.abs(sum - 1)).toBeLessThan(1e-6);
  });

  it("puts the radial nodes at the analytic roots", () => {
    const s2 = radialNodePositions(2, 0);
    expect(s2).toHaveLength(1);
    expect(s2[0]).toBeCloseTo(2, 6);

    const s3 = radialNodePositions(3, 0);
    expect(s3).toHaveLength(2);
    expect(s3[0]).toBeCloseTo((9 - 3 * Math.sqrt(3)) / 2, 6);
    expect(s3[1]).toBeCloseTo((9 + 3 * Math.sqrt(3)) / 2, 6);

    const p3 = radialNodePositions(3, 1);
    expect(p3).toHaveLength(1);
    expect(p3[0]).toBeCloseTo(6, 6);
  });

  it("has most probable radius n^2 when l = n-1 (1s: 1, 2p: 4, 3d: 9)", () => {
    expect(mostProbableRadius(1, 0)).toBeCloseTo(1, 3);
    expect(mostProbableRadius(2, 1)).toBeCloseTo(4, 3);
    expect(mostProbableRadius(3, 2)).toBeCloseTo(9, 3);
  });

  it("puts the global peak of 2s on its outer hump at 3 + sqrt 5", () => {
    expect(mostProbableRadius(2, 0)).toBeCloseTo(3 + Math.sqrt(5), 3);
  });

  it("agrees with <r> = (3n^2 - l(l+1))/2 when P(r) is integrated", () => {
    for (const [n, l] of RADIAL_PAIRS) {
      const h = 0.001;
      let mean = 0;
      for (let r = h; r < 150; r += h) mean += r * radialP(n, l, r) * h;
      expect(mean).toBeCloseTo((3 * n * n - l * (l + 1)) / 2, 4);
    }
  });
});

describe("real spherical harmonics", () => {
  it.each(ALL_KINDS)("%s integrates Y^2 over the sphere to 1 (tol 1e-4)", (kind) => {
    const nz = 600;
    const nphi = 600;
    let sum = 0;
    for (let i = 0; i < nz; i++) {
      const z = -1 + (2 * (i + 0.5)) / nz;
      const s = Math.sqrt(1 - z * z);
      for (let j = 0; j < nphi; j++) {
        const phi = (2 * Math.PI * (j + 0.5)) / nphi;
        const y = realHarmonic(kind, s * Math.cos(phi), s * Math.sin(phi), z);
        sum += y * y;
      }
    }
    const integral = sum * (2 / nz) * ((2 * Math.PI) / nphi);
    expect(Math.abs(integral - 1)).toBeLessThan(1e-4);
  });

  it("is orthogonal across different real harmonics", () => {
    const nz = 300;
    const nphi = 300;
    const overlap = (a: AngularKind, b: AngularKind) => {
      let sum = 0;
      for (let i = 0; i < nz; i++) {
        const z = -1 + (2 * (i + 0.5)) / nz;
        const s = Math.sqrt(1 - z * z);
        for (let j = 0; j < nphi; j++) {
          const phi = (2 * Math.PI * (j + 0.5)) / nphi;
          const x = s * Math.cos(phi);
          const y = s * Math.sin(phi);
          sum += realHarmonic(a, x, y, z) * realHarmonic(b, x, y, z);
        }
      }
      return sum * (2 / nz) * ((2 * Math.PI) / nphi);
    };
    for (let i = 0; i < ALL_KINDS.length; i++) {
      for (let j = i + 1; j < ALL_KINDS.length; j++) {
        expect(Math.abs(overlap(ALL_KINDS[i], ALL_KINDS[j]))).toBeLessThan(1e-4);
      }
    }
  });
});

describe("energy and node counts", () => {
  it("follows E_n = -13.6057 eV / n^2", () => {
    expect(energyEv(1)).toBeCloseTo(-13.6057, 10);
    expect(energyEv(2)).toBeCloseTo(-13.6057 / 4, 10);
    expect(energyEv(3)).toBeCloseTo(-13.6057 / 9, 10);
  });

  it.each(RADIAL_PAIRS)("counts n-l-1 radial nodes as the sign changes of R for n=%i, l=%i", (n, l) => {
    expect(radialNodeCount(n, l)).toBe(n - l - 1);
    expect(radialNodePositions(n, l)).toHaveLength(n - l - 1);
  });
});

/** The one root of 2r^3 - 36r^2 + 135r - 81 above 9: where r^2 R_30^2 has its outer maximum. */
function outerPeak3s() {
  let lo = 9;
  let hi = 20;
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    if (2 * mid ** 3 - 36 * mid ** 2 + 135 * mid - 81 < 0) lo = mid;
    else hi = mid;
  }
  return lo;
}

/**
 * The three readouts, for every state the picker offers. The most probable
 * radii are the roots of d ln(r^2 R^2)/dr, solved by hand: r^2 - 6r + 4 = 0 for
 * 2s, r^2 - 15r + 36 = 0 for 3p, the cubic above for 3s, and n^2 when l = n - 1.
 */
describe("what the readouts print, for all 14 orbitals", () => {
  const PEAK: Record<string, number> = {
    "1,0": 1,
    "2,0": 3 + Math.sqrt(5),
    "2,1": 4,
    "3,0": outerPeak3s(),
    "3,1": 12,
    "3,2": 9,
  };
  const ENERGY = { 1: -13.6057, 2: -3.401425, 3: -1.5117444 } as const;
  const ANGULAR_NODES: Record<AngularKind, number> = {
    s: 0,
    px: 1,
    py: 1,
    pz: 1,
    dz2: 2,
    dxz: 2,
    dyz: 2,
    dxy: 2,
    dx2y2: 2,
  };

  it.each(ORBITALS.map((o) => o.id))("%s: energy, nodes and most probable radius", (id) => {
    const { n, l, kind } = orbitalById(id);
    expect(energyEv(n)).toBeCloseTo(ENERGY[n as 1 | 2 | 3], 6);
    expect(radialNodeCount(n, l)).toBe(n - l - 1);
    expect(angularNodeCount(l)).toBe(ANGULAR_NODES[kind]);
    expect(mostProbableRadius(n, l)).toBeCloseTo(PEAK[`${n},${l}`], 5);
  });
});

describe("the humps and the shell share", () => {
  it.each(RADIAL_PAIRS)("finds one maximum of P(r) between the nodes for n=%i, l=%i", (n, l) => {
    const peaks = radialPeaks(n, l);
    expect(peaks).toHaveLength(n - l);
    for (const r of peaks) {
      expect(radialP(n, l, r)).toBeGreaterThan(radialP(n, l, r - 0.01));
      expect(radialP(n, l, r)).toBeGreaterThan(radialP(n, l, r + 0.01));
    }
  });

  it("gives the 1s share inside r as 1 - e^(-2r)(1 + 2r + 2r^2)", () => {
    for (const r of [0, 0.5, 1, 2.35, 6]) {
      // 5e-5, the accuracy of the table (see the quantile tests below).
      expect(radialCdf(1, 0, r)).toBeCloseTo(1 - Math.exp(-2 * r) * (1 + 2 * r + 2 * r * r), 4);
    }
    expect(radialCdf(1, 0, 1000)).toBe(1);
  });

  it("signs psi by position: the lobes of 3p_x flip at r = 6 and d_z2 is negative round its middle", () => {
    expect(psiSign(orbitalById("3px"), 3, 0, 0)).toBe(1);
    expect(psiSign(orbitalById("3px"), 12, 0, 0)).toBe(-1);
    expect(psiSign(orbitalById("3px"), -12, 0, 0)).toBe(1);
    expect(psiSign(orbitalById("3dz2"), 0, 0, -9)).toBe(1);
    expect(psiSign(orbitalById("3dz2"), 9, 0, 0)).toBe(-1);
  });
});

describe("sampler", () => {
  const N = 40000;

  function meanOf(values: ArrayLike<number>): number {
    let sum = 0;
    for (let i = 0; i < values.length; i++) sum += values[i];
    return sum / values.length;
  }

  function radii(sample: ReturnType<typeof sampleOrbital>): number[] {
    return Array.from({ length: sample.count }, (_, i) =>
      Math.hypot(sample.positions[3 * i], sample.positions[3 * i + 1], sample.positions[3 * i + 2])
    );
  }

  it.each(["1s", "2s", "2pz", "3dxy"])("has mean r within 2%% of (3n^2 - l(l+1))/2 for %s", (id) => {
    const o = orbitalById(id);
    const expected = (3 * o.n * o.n - o.l * (o.l + 1)) / 2;
    const sampled = meanOf(radii(sampleOrbital(o, N, 7)));
    expect(Math.abs(sampled - expected) / expected).toBeLessThan(0.02);
  });

  it("has mean r within 2% for 3d_z2 as well, since the radial law depends on (n, l) only", () => {
    const o = orbitalById("3dz2");
    const sampled = meanOf(radii(sampleOrbital(o, N, 11)));
    expect(Math.abs(sampled - 10.5) / 10.5).toBeLessThan(0.02);
  });

  it("gives 2p_z a mean cos^2(theta) of 3/5 and equal weight to both signs", () => {
    const sample = sampleOrbital(orbitalById("2pz"), N, 3);
    const cos2 = Array.from({ length: N }, (_, i) => {
      const x = sample.positions[3 * i];
      const y = sample.positions[3 * i + 1];
      const z = sample.positions[3 * i + 2];
      return (z * z) / (x * x + y * y + z * z);
    });
    expect(Math.abs(meanOf(cos2) - 3 / 5)).toBeLessThan(0.02);
    const negative = Array.from(sample.signs).filter((s) => s < 0).length / N;
    expect(Math.abs(negative - 0.5)).toBeLessThan(0.02);
  });

  it("colours 2p_z by the sign of z, which is the sign of psi", () => {
    const sample = sampleOrbital(orbitalById("2pz"), 2000, 5);
    for (let i = 0; i < sample.count; i++) {
      expect(sample.signs[i]).toBe(sample.positions[3 * i + 2] < 0 ? -1 : 1);
    }
  });

  it("colours 2s negative outside its node at r = 2 and positive inside", () => {
    const sample = sampleOrbital(orbitalById("2s"), 5000, 9);
    for (let i = 0; i < sample.count; i++) {
      const r = Math.hypot(sample.positions[3 * i], sample.positions[3 * i + 1], sample.positions[3 * i + 2]);
      if (Math.abs(r - 2) < 1e-3) continue;
      expect(sample.signs[i]).toBe(r < 2 ? 1 : -1);
    }
  });

  it("never puts a d_xy point on a nodal plane, and alternates its sign by quadrant", () => {
    const sample = sampleOrbital(orbitalById("3dxy"), 4000, 13);
    for (let i = 0; i < sample.count; i++) {
      const product = sample.positions[3 * i] * sample.positions[3 * i + 1];
      expect(sample.signs[i]).toBe(product < 0 ? -1 : 1);
    }
  });

  it("is deterministic for a fixed seed, and a smaller sample is a prefix of a larger one", () => {
    const o = orbitalById("3dz2");
    const a = sampleOrbital(o, 3000, 42);
    const b = sampleOrbital(o, 3000, 42);
    const c = sampleOrbital(o, 1000, 42);
    expect(Array.from(a.positions)).toEqual(Array.from(b.positions));
    expect(Array.from(c.positions)).toEqual(Array.from(a.positions.slice(0, 3000)));
    expect(Array.from(sampleOrbital(o, 1000, 43).positions)).not.toEqual(Array.from(c.positions));
  });

  it("covers the tail table: 99.5% of the 1s probability lies inside its quantile radius", () => {
    const rq = radialQuantile(1, 0, 0.995);
    // Closed form: 1 - e^(-2r)(1 + 2r + 2r^2).
    expect(1 - Math.exp(-2 * rq) * (1 + 2 * rq + 2 * rq * rq)).toBeCloseTo(0.995, 4);
  });
});

/**
 * Textbook closed forms for R_nl (a0 = 1), written out here so the tables and the
 * sampler are checked against something that is not the module's own `radialR`.
 */
const CLOSED_R: Record<string, (r: number) => number> = {
  "1,0": (r) => 2 * Math.exp(-r),
  "2,0": (r) => (1 / (2 * Math.SQRT2)) * (2 - r) * Math.exp(-r / 2),
  "2,1": (r) => (1 / (2 * Math.sqrt(6))) * r * Math.exp(-r / 2),
  "3,0": (r) => (2 / (81 * Math.sqrt(3))) * (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3),
  "3,1": (r) => (8 / (27 * Math.sqrt(6))) * r * (1 - r / 6) * Math.exp(-r / 3),
  "3,2": (r) => (4 / (81 * Math.sqrt(30))) * r * r * Math.exp(-r / 3),
};

/** Sign of psi's angular part, as the homogeneous polynomial it is proportional to, and its degree. */
const ANGULAR_POLY: Record<AngularKind, { degree: number; f: (x: number, y: number, z: number) => number }> = {
  s: { degree: 0, f: () => 1 },
  px: { degree: 1, f: (x) => x },
  py: { degree: 1, f: (_x, y) => y },
  pz: { degree: 1, f: (_x, _y, z) => z },
  dz2: { degree: 2, f: (x, y, z) => 3 * z * z - (x * x + y * y + z * z) },
  dxz: { degree: 2, f: (x, _y, z) => x * z },
  dyz: { degree: 2, f: (_x, y, z) => y * z },
  dxy: { degree: 2, f: (x, y) => x * y },
  dx2y2: { degree: 2, f: (x, y) => x * x - y * y },
};

const ORACLE_STEP = 0.002;

/** Normalised cumulative of r^2 R^2 from the closed form, trapezoid on a 0.002 grid out to 40 n. */
function analyticCdf(n: number, l: number) {
  const R = CLOSED_R[`${n},${l}`];
  const cells = Math.round((40 * n) / ORACLE_STEP);
  const cum = new Float64Array(cells + 1);
  let previous = 0;
  for (let i = 1; i <= cells; i++) {
    const r = i * ORACLE_STEP;
    const next = r * r * R(r) ** 2;
    cum[i] = cum[i - 1] + 0.5 * (previous + next) * ORACLE_STEP;
    previous = next;
  }
  const total = cum[cells];
  return {
    /** P(radius <= r). */
    at(r: number): number {
      const x = r / ORACLE_STEP;
      const i = Math.min(cells - 1, Math.floor(x));
      return (cum[i] + (x - i) * (cum[i + 1] - cum[i])) / total;
    },
    /** 1 - P(radius <= r), taken from the far side so it keeps its precision near 1e-7. */
    tailBeyond(r: number): number {
      return (total - cum[Math.round(r / ORACLE_STEP)]) / total;
    },
    /** The radius with P(radius <= r) = q, by bisection on `at`. */
    inverse(q: number): number {
      let lo = 0;
      let hi = 40 * n;
      for (let k = 0; k < 60; k++) {
        const mid = 0.5 * (lo + hi);
        if (this.at(mid) < q) lo = mid;
        else hi = mid;
      }
      return 0.5 * (lo + hi);
    },
  };
}

describe("closed-form oracle", () => {
  it.each(RADIAL_PAIRS)("agrees with radialR for n=%i, l=%i", (n, l) => {
    for (const r of [0.2, 1, 3.7, 8, 20]) {
      expect(CLOSED_R[`${n},${l}`](r)).toBeCloseTo(radialR(n, l, r), 12);
    }
  });
});

describe("sampler against the analytic distribution, all 14 orbitals", () => {
  const COUNT = 30000;
  const BINS = 30;
  // Upper 0.1% point of chi-square with BINS - 1 = 29 degrees of freedom (58.30). The
  // seeds are fixed, so this is deterministic; the threshold only says how far from
  // the expected spread (mean 29, sd 7.6) a correct sampler is allowed to land.
  const CHI_SQUARE_LIMIT = 58.3;

  const cdfs = new Map<string, ReturnType<typeof analyticCdf>>();
  const cdfFor = (n: number, l: number) => {
    const key = `${n},${l}`;
    if (!cdfs.has(key)) cdfs.set(key, analyticCdf(n, l));
    return cdfs.get(key)!;
  };
  const samples = new Map<string, ReturnType<typeof sampleOrbital>>();
  const sampleFor = (id: string) => {
    if (!samples.has(id)) samples.set(id, sampleOrbital(orbitalById(id), COUNT, 1000 + ORBITALS.findIndex((o) => o.id === id)));
    return samples.get(id)!;
  };

  it.each(ORBITALS.map((o) => o.id))("draws r for %s from r^2 R^2 (binned chi-square, 29 dof, limit 58.3)", (id) => {
    const { n, l } = orbitalById(id);
    const cdf = cdfFor(n, l);
    const edges = Array.from({ length: BINS - 1 }, (_, k) => cdf.inverse((k + 1) / BINS));
    const observed = new Array<number>(BINS).fill(0);
    const sample = sampleFor(id);
    for (let i = 0; i < sample.count; i++) {
      const r = Math.hypot(sample.positions[3 * i], sample.positions[3 * i + 1], sample.positions[3 * i + 2]);
      let bin = 0;
      while (bin < BINS - 1 && r > edges[bin]) bin++;
      observed[bin]++;
    }
    const expected = COUNT / BINS;
    const chiSquare = observed.reduce((sum, count) => sum + (count - expected) ** 2 / expected, 0);
    expect(chiSquare).toBeLessThan(CHI_SQUARE_LIMIT);
  });

  it.each(ORBITALS.map((o) => o.id))("colours %s by the sign of psi = R(r) Y(angles) at each sampled point", (id) => {
    const o = orbitalById(id);
    const R = CLOSED_R[`${o.n},${o.l}`];
    const { degree, f } = ANGULAR_POLY[o.kind];
    const sample = sampleFor(id);
    let skipped = 0;
    let negative = 0;
    for (let i = 0; i < sample.count; i++) {
      const x = sample.positions[3 * i];
      const y = sample.positions[3 * i + 1];
      const z = sample.positions[3 * i + 2];
      const r = Math.hypot(x, y, z);
      const radial = R(r);
      const angular = f(x, y, z);
      // Positions are stored as float32; a point this close to a nodal surface can round to its other side.
      if (Math.abs(radial) < 1e-5 || Math.abs(angular) < 1e-5 * r ** degree) {
        skipped++;
        continue;
      }
      const sign = radial * angular < 0 ? -1 : 1;
      expect(sample.signs[i]).toBe(sign);
      if (sign < 0) negative++;
    }
    expect(skipped).toBeLessThan(COUNT / 100);
    // Only 1s has no node of either kind, so it is the only all-positive cloud.
    if (id === "1s") expect(negative).toBe(0);
    else expect(negative).toBeGreaterThan(0);
  });
});

describe("radial quantile and tail tables, every (n, l)", () => {
  // 0.995 is the explorer's frame quantile (FRAME_QUANTILE).
  const QUANTILES = [0.001, 0.1, 0.5, 0.9, 0.99, 0.995, 0.9999];

  it.each(RADIAL_PAIRS)("puts radialQuantile at the analytic quantile for n=%i, l=%i (tol 5e-5 in probability)", (n, l) => {
    const cdf = analyticCdf(n, l);
    let previous = 0;
    for (const q of QUANTILES) {
      const r = radialQuantile(n, l, q);
      expect(Math.abs(cdf.at(r) - q)).toBeLessThan(5e-5);
      expect(r).toBeGreaterThan(previous);
      previous = r;
    }
  });

  it.each(RADIAL_PAIRS)("leaves about 1e-7 beyond radialTailRadius for n=%i, l=%i", (n, l) => {
    const cdf = analyticCdf(n, l);
    const end = radialTailRadius(n, l);
    // Measured 9.95e-8 to 1.10e-7: the 1s table normalises over [0, 12] and so drops about 1e-8.
    expect(cdf.tailBeyond(end)).toBeGreaterThan(9e-8);
    expect(cdf.tailBeyond(end)).toBeLessThan(1.2e-7);
    expect(radialQuantile(n, l, 0.995)).toBeLessThan(end);
  });
});
