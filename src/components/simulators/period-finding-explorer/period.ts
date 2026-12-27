/**
 * The classical side of period finding: which bases are allowed, the continued
 * fraction of a measured k / 2^t, and what that fraction says about the period.
 */

export const N_CHOICES = [15, 21, 35] as const;
export const T_RANGE = [4, 7] as const;

export function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Every a with 1 < a < N and gcd(a, N) = 1. */
export function coprimeBases(N: number): number[] {
  return Array.from({ length: N - 2 }, (_, i) => i + 2).filter((a) => gcd(a, N) === 1);
}

export function powMod(a: number, q: number, N: number): number {
  let value = 1;
  for (let i = 0; i < q; i++) value = (value * a) % N;
  return value;
}

/** The terms [a0; a1, a2, ...] of the continued fraction of k / Q. */
export function continuedFraction(k: number, Q: number): number[] {
  const terms: number[] = [];
  for (let n = k, d = Q; d > 0; ) {
    const term = Math.floor(n / d);
    terms.push(term);
    [n, d] = [d, n - term * d];
  }
  return terms;
}

export type Convergent = {
  term: number;
  s: number;
  q: number;
  /** a^q mod N. Null when q is not below N, where the search stops. */
  residue: number | null;
};

/**
 * Reads a candidate period out of the outcome k: the fraction is cut off after
 * one term, then two, and so on, and the first denominator q with
 * a^q mod N = 1 is taken. It stops there, or at the first q that reaches N.
 */
export function readPeriod(k: number, Q: number, a: number, N: number) {
  const terms = continuedFraction(k, Q);
  const tried: Convergent[] = [];
  let found: number | null = null;
  let [s0, q0, s1, q1] = [0, 1, 1, 0];
  for (const term of terms) {
    [s0, s1] = [s1, term * s1 + s0];
    [q0, q1] = [q1, term * q1 + q0];
    const residue = q1 < N ? powMod(a, q1, N) : null;
    tried.push({ term, s: s1, q: q1, residue });
    if (residue === 1) found = q1;
    if (residue === 1 || residue === null) break;
  }
  return { terms, tried, found };
}

/** The chance that a single run of the circuit, read this way, gives r itself. */
export function successChance(probabilities: readonly number[], a: number, N: number, r: number): number {
  const Q = probabilities.length;
  return probabilities.reduce((sum, p, k) => sum + (readPeriod(k, Q, a, N).found === r ? p : 0), 0);
}

/**
 * Why the outcome k gave no period, judged against the true one, r. `s` is the
 * peak s Q / r nearest to k.
 */
export function whyNoPeriod(k: number, Q: number, r: number) {
  const s = Math.round((k * r) / Q);
  if (k === 0) return { kind: "zero" as const, s };
  if (Math.abs(k - (s * Q) / r) > 0.5) return { kind: "between" as const, s };
  if (gcd(s, r) > 1) return { kind: "shared" as const, s };
  return { kind: "coarse" as const, s };
}

/** One outcome drawn from the distribution, `u` uniform in [0, 1). */
export function sampleOutcome(probabilities: readonly number[], u: number): number {
  let sum = 0;
  for (let k = 0; k < probabilities.length; k++) {
    sum += probabilities[k];
    if (u < sum) return k;
  }
  // Rounding can leave the total a hair under 1.
  return probabilities.findLastIndex((p) => p > 1e-9);
}

export function percent(p: number): string {
  if (p < 1e-9) return "0%";
  if (p < 0.001) return "under 0.1%";
  return `${(100 * p).toFixed(1).replace(/\.0$/, "")}%`;
}

/** 2^t / r: "16" when whole, else "≈ 10.67" with the sign for it. */
export function spacing(Q: number, r: number) {
  const value = Q / r;
  return Number.isInteger(value)
    ? { relation: "=", value: String(value) }
    : { relation: "≈", value: value.toFixed(2) };
}
