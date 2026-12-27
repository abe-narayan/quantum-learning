import { Complex } from "./complex";

/**
 * A radix-2 Cooley-Tukey FFT/IFFT pair, hand-written rather than imported —
 * see docs/ARCHITECTURE.md, section 6, for why: an iterative,
 * in-place, bit-reversal implementation (not a recursive one that slices
 * arrays at every level) so a real-time animation loop can call it hundreds
 * of times per second without allocation overhead dominating, while still
 * avoiding a pulled-in numerical-computing dependency for one operation.
 * The one constraint this buys: grid sizes must be a power of 2.
 *
 * `fft` computes the standard *unnormalized* forward DFT,
 *   X_m = sum_n x_n * exp(-2*pi*i*m*n/N),
 * and `ifft` the standard normalized inverse,
 *   x_n = (1/N) * sum_m X_m * exp(+2*pi*i*m*n/N),
 * so that `ifft(fft(x))` recovers `x` exactly (up to floating point). This
 * raw pair is what this file's own `positionToMomentum`/`momentumToPosition`
 * wrappers apply the actual physical convention on top of — see there for
 * both the dx/sqrt(2*pi) normalization and the centered-grid phase.
 */
export function fft(input: readonly Complex[]): Complex[] {
  const { re, im } = splitParts(input);
  transformInPlace(re, im, -1);
  return joinParts(re, im);
}

export function ifft(input: readonly Complex[]): Complex[] {
  const { re, im } = splitParts(input);
  transformInPlace(re, im, 1);
  return joinParts(re, im, 1 / input.length);
}

/** The real and imaginary parts as two typed arrays, which the loops run on without allocating. */
export function splitParts(values: readonly Complex[]): { re: Float64Array; im: Float64Array } {
  const re = new Float64Array(values.length);
  const im = new Float64Array(values.length);
  for (let i = 0; i < values.length; i++) {
    re[i] = values[i].re;
    im[i] = values[i].im;
  }
  return { re, im };
}

/** The inverse of `splitParts`, with every part multiplied by `scale`. */
export function joinParts(re: Float64Array, im: Float64Array, scale = 1): Complex[] {
  const values: Complex[] = [];
  for (let i = 0; i < re.length; i++) values.push(new Complex(re[i] * scale, im[i] * scale));
  return values;
}

// The bit-reversed order and the twiddle factors (unit-circle points) depend
// only on the transform size and sign, never on the data, and an animation loop
// repeats the same size many times a second, so both are computed once.
type Plan = { reversed: Uint32Array; levels: { cos: Float64Array; sin: Float64Array }[] };

const planCache = new Map<string, Plan>();

function planFor(n: number, sign: 1 | -1): Plan {
  const key = `${n}:${sign}`;
  const cached = planCache.get(key);
  if (cached) return cached;

  const bits = Math.log2(n);
  const reversed = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    for (let b = 0; b < bits; b++) {
      if (i & (1 << b)) reversed[i] |= 1 << (bits - 1 - b);
    }
  }
  const levels: Plan["levels"] = [];
  for (let size = 2; size <= n; size *= 2) {
    const angleStep = (sign * 2 * Math.PI) / size;
    levels.push({
      cos: Float64Array.from({ length: size / 2 }, (_, k) => Math.cos(angleStep * k)),
      sin: Float64Array.from({ length: size / 2 }, (_, k) => Math.sin(angleStep * k)),
    });
  }
  const plan = { reversed, levels };
  planCache.set(key, plan);
  return plan;
}

/**
 * The transform itself, in place and unnormalized: `sign` is -1 forward and 1
 * back. `re` and `im` must have the same power-of-two length.
 */
export function transformInPlace(re: Float64Array, im: Float64Array, sign: 1 | -1): void {
  const n = re.length;
  assertPowerOfTwoLength(n, sign === -1 ? "fft" : "ifft");
  const { reversed, levels } = planFor(n, sign);

  for (let i = 0; i < n; i++) {
    const j = reversed[i];
    if (j <= i) continue;
    const a = re[i];
    const b = im[i];
    re[i] = re[j];
    im[i] = im[j];
    re[j] = a;
    im[j] = b;
  }

  let half = 1;
  for (const { cos, sin } of levels) {
    for (let start = 0; start < n; start += 2 * half) {
      for (let k = 0; k < half; k++) {
        const even = start + k;
        const odd = even + half;
        const oddRe = re[odd] * cos[k] - im[odd] * sin[k];
        const oddIm = re[odd] * sin[k] + im[odd] * cos[k];
        re[odd] = re[even] - oddRe;
        im[odd] = im[even] - oddIm;
        re[even] += oddRe;
        im[even] += oddIm;
      }
    }
    half *= 2;
  }
}

function assertPowerOfTwoLength(n: number, fnName: string) {
  if (n === 0 || (n & (n - 1)) !== 0) {
    throw new Error(`${fnName} requires a power-of-two input length, got ${n}.`);
  }
}

/**
 * The momentum (wavenumber) grid conjugate to a position grid of `n` points
 * spaced by `dx`. Returned in *native FFT bin order* — k[0] = 0, then
 * increasing positive frequencies, then the wrapped negative frequencies in
 * the back half (the same convention as e.g. numpy's `fftfreq`, scaled by
 * 2*pi for angular wavenumber). This order matches `fft()`'s own output
 * bin-for-bin, so k[m] always pairs correctly with amplitude bin m with no
 * fftshift needed for any of the physics computed from it (fftshift is only
 * ever needed if you want to *plot* k monotonically increasing).
 */
export function momentumGrid(n: number, dx: number): { k: number[]; dk: number } {
  const length = n * dx;
  const dk = (2 * Math.PI) / length;
  const k = Array.from({ length: n }, (_, m) => (m < n / 2 ? m * dk : (m - n) * dk));
  return { k, dk };
}

/**
 * The (-1)^m alternating sign that converts between the raw, index-based
 * DFT and a transform referred to the *centered* position grid built by
 * `wavefunction.ts`'s `createGrid` (x_n = n*dx - L/2). It is its own
 * inverse, so `positionToMomentum` and `momentumToPosition` apply the same
 * signs.
 *
 * Where it comes from: exp(-i*k_m*x_n) = exp(-i*k_m*n*dx) * exp(+i*k_m*L/2),
 * and the first factor is exactly the raw DFT kernel. The second factor is
 * independent of n, so it pulls straight out of the sum, and since
 * k_m*L/2 = pi*m (for both the positive bins m and the wrapped negative
 * bins m-N, because N is even), it is exactly (-1)^m.
 */
function centeredGridSigns(values: readonly Complex[]): Complex[] {
  return values.map((value, m) => (m % 2 === 0 ? value : value.scale(-1)));
}

/**
 * Forward position -> momentum transform, in natural units (hbar = 1) so
 * momentum equals wavenumber k:
 *
 *   phi(k_m) = (dx / sqrt(2*pi)) * sum_n psi(x_n) * exp(-i*k_m*x_n)
 *
 * The position grid is the *centered* one `wavefunction.ts`'s `createGrid`
 * builds (x_n = n*dx - L/2), and the x_n above are those actual, centered
 * coordinates — the same ones `Wavefunction1D.expectationPosition` sums
 * against. That consistency is the whole point of `centeredGridSigns`: the
 * raw index-based DFT computes the transform as if the grid started at
 * x=0, which differs from the formula above by exp(+i*k_m*L/2) = (-1)^m.
 *
 * Dropping that factor is tempting, because it is invisible to every
 * quantity built from |phi(k)|^2 alone — the momentum probability density,
 * <p>, <p^2>, Parseval, and therefore every number `Wavefunction1D`
 * currently reports. But it is not invisible to phi itself, and it is
 * genuinely wrong: a real wavefunction centered at x=0 (a stationary
 * Gaussian, any even-parity eigenstate) has a real, even phi(k), and
 * without this correction the engine returns one whose sign alternates
 * bin to bin. That is the failure this factor prevents, and the reason
 * the position and momentum representations here are referred to one and
 * the same coordinate origin rather than two silently different ones.
 */
export function positionToMomentum(amplitudes: readonly Complex[], dx: number): Complex[] {
  const scale = dx / Math.sqrt(2 * Math.PI);
  const { re, im } = splitParts(amplitudes);
  transformInPlace(re, im, -1);
  // The signs of `centeredGridSigns`, applied before the Complex objects exist.
  for (let m = 1; m < re.length; m += 2) {
    re[m] *= -1;
    im[m] *= -1;
  }
  return joinParts(re, im, scale);
}

/** Inverse of `positionToMomentum` — see there for the normalization and centered-grid conventions. */
export function momentumToPosition(amplitudes: readonly Complex[], dx: number): Complex[] {
  const scale = Math.sqrt(2 * Math.PI) / dx;
  return ifft(centeredGridSigns(amplitudes)).map((value) => value.scale(scale));
}
