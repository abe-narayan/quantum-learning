import { describe, expect, it } from "vitest";
import { classicalOrder, periodFindingMeasurementDistribution } from "@/lib/quantum/shor";
import {
  N_CHOICES,
  T_RANGE,
  continuedFraction,
  coprimeBases,
  gcd,
  readPeriod,
  sampleOutcome,
  successChance,
  whyNoPeriod,
} from "../period";

/* a_0 + 1/(a_1 + 1/(a_2 + ...)) as an exact fraction [s, q]. */
function evaluate(terms: readonly number[]): [number, number] {
  return terms.reduceRight<[number, number]>(([s, q], term) => [term * s + q, s], [1, 0]);
}

describe("continued fraction of a measured outcome", () => {
  it("adds back up to k / 2^t for every outcome of every register", () => {
    for (let t = T_RANGE[0]; t <= T_RANGE[1]; t++) {
      for (let k = 0; k < 2 ** t; k++) {
        const [s, q] = evaluate(continuedFraction(k, 2 ** t));
        expect(s * 2 ** t).toBe(k * q);
        expect(gcd(q, s)).toBe(1);
      }
    }
  });

  it("works the textbook example 11/64 = [0; 5, 1, 4, 2] down to q = 6 for a = 2 mod 21", () => {
    expect(continuedFraction(11, 64)).toEqual([0, 5, 1, 4, 2]);
    const reading = readPeriod(11, 64, 2, 21);
    expect(reading.tried.map((step) => [step.s, step.q, step.residue])).toEqual([
      [0, 1, 2],
      [1, 5, 11],
      [1, 6, 1],
    ]);
    expect(reading.found).toBe(6);
  });

  it("only ever reports a q with a^q = 1, which is a multiple of the order", () => {
    for (const N of N_CHOICES) {
      for (const a of coprimeBases(N)) {
        const r = classicalOrder(a, N);
        for (let k = 0; k < 2 ** T_RANGE[1]; k++) {
          const { found, tried } = readPeriod(k, 2 ** T_RANGE[1], a, N);
          if (found === null) {
            expect(tried.every((step) => step.residue !== 1)).toBe(true);
          } else {
            expect(found).toBeLessThan(N);
            expect(found % r).toBe(0);
          }
        }
      }
    }
  });
});

describe("the chance that one run finds the period", () => {
  it("is the share of the peaks s Q / r with s coprime to r, when r divides 2^t", () => {
    // r = 4: peaks s = 1 and 3 of four, each 1/4. r = 2: the one peak s = 1.
    for (const [N, a, expected] of [
      [15, 7, 0.5],
      [35, 8, 0.5],
      [15, 4, 0.5],
    ] as const) {
      const probabilities = periodFindingMeasurementDistribution(a, N, 6);
      expect(successChance(probabilities, a, N, classicalOrder(a, N))).toBeCloseTo(expected, 9);
    }
  });

  it("is zero when the register is too small and grows with more counting qubits", () => {
    const chance = [4, 5, 6, 7].map((t) => successChance(periodFindingMeasurementDistribution(2, 35, t), 2, 35, 12));
    expect(chance[0]).toBe(0);
    expect(chance[1]).toBe(0);
    expect(chance[3]).toBeGreaterThan(chance[2]);
    // It can never pass the share of s coprime to 12, which is 4/12.
    expect(chance[3]).toBeLessThan(1 / 3);
  });
});

describe("why an outcome gave nothing", () => {
  it("tells apart zero, a shared factor, an outcome between peaks and a coarse register", () => {
    expect(whyNoPeriod(0, 64, 6).kind).toBe("zero");
    expect(whyNoPeriod(32, 64, 6)).toEqual({ kind: "shared", s: 3 });
    expect(whyNoPeriod(5, 64, 6).kind).toBe("between");
    expect(whyNoPeriod(1, 16, 12)).toEqual({ kind: "coarse", s: 1 });
  });
});

describe("sampling an outcome", () => {
  it("walks the cumulative distribution and never returns an impossible outcome", () => {
    expect(sampleOutcome([0.5, 0, 0.5], 0)).toBe(0);
    expect(sampleOutcome([0.5, 0, 0.5], 0.5)).toBe(2);
    expect(sampleOutcome([0.5, 0, 0.4999999, 0], 0.99999999)).toBe(2);
  });
});
