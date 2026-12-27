import { applyCostUnitary, applyMixerUnitary, expectedCutSize, uniformSuperposition } from "@/lib/quantum/qaoa";
import type { QaoaGraphPreset } from "./presets";

/* γ from 0 to π and β from 0 to π/2 hold every value of the chances: β repeats
   every π/2, and (2π − γ, π/2 − β) gives what (γ, β) gives. */
const GAMMA_SPAN = Math.PI;
const BETA_SPAN = Math.PI / 2;
export const GAMMA_MAX = 3.14;
export const BETA_MAX = 1.57;
/** A spot low on the hill, so that there is somewhere to drag to. */
export const OPENING = { gamma: 1.35, beta: 0.14 };

const mod = (value: number, period: number) => ((value % period) + period) % period;
const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));

/**
 * The angles a link asks for. Links made when γ ran to 2π and β to π are
 * folded to the point on the map with the same chance for every cut.
 */
export function parseAngles(rawGamma: string | null, rawBeta: string | null) {
  let gamma = Number(rawGamma ?? NaN);
  let beta = Number(rawBeta ?? NaN);
  if (!Number.isFinite(gamma)) gamma = OPENING.gamma;
  if (!Number.isFinite(beta)) beta = OPENING.beta;
  // The slack keeps "3.142" and "1.571" where they are.
  if (beta < 0 || beta > BETA_SPAN + 1e-3) beta = mod(beta, BETA_SPAN);
  if (gamma < 0 || gamma > GAMMA_SPAN + 1e-3) {
    gamma = mod(gamma, 2 * Math.PI);
    if (gamma > GAMMA_SPAN) {
      gamma = 2 * Math.PI - gamma;
      beta = mod(BETA_SPAN - beta, BETA_SPAN);
    }
  }
  return { gamma: clamp(gamma, GAMMA_SPAN), beta: clamp(beta, BETA_SPAN) };
}

/** An angle as the handle and the arrow keys set it: two decimals, on the map. */
export const snapAngle = (value: number, max: number) => clamp(Math.round(value * 100) / 100, max);

export type Cut = {
  /** The bit string with vertex 0 on side 0, and its mirror image. */
  bits: string;
  mirror: string;
  /** Edges it cuts. */
  size: number;
  /** Chance of measuring either string. */
  chance: number;
};

/** The ways to split the vertices into two groups, fewest edges cut first. */
export function cutsOf({ n, edges }: QaoaGraphPreset, probabilities: readonly number[]): Cut[] {
  const all = 2 ** n - 1;
  const bits = (index: number) => index.toString(2).padStart(n, "0");
  return Array.from({ length: 2 ** (n - 1) }, (_, index) => {
    const text = bits(index);
    return {
      bits: text,
      mirror: bits(all - index),
      size: edges.filter(([i, j]) => text[i] !== text[j]).length,
      chance: probabilities[index] + probabilities[all - index],
    };
  }).sort((a, b) => a.size - b.size);
}

/** The first of the likeliest cuts. The tolerance matters: tied chances differ in the last digits. */
export function likeliest(cuts: readonly Cut[]) {
  const top = Math.max(...cuts.map((cut) => cut.chance));
  return cuts.findIndex((cut) => cut.chance > top - 1e-9);
}

/** True when every cut, and so every bit string, is as likely as the next. */
export const allLikely = (cuts: readonly Cut[]) => cuts.every((cut) => Math.abs(cut.chance - cuts[0].chance) < 1e-9);

const CELLS = 64;

/**
 * The average cut over the whole map. Sampled once for a graph and read off by
 * interpolation, because a contour drawing asks for thousands of points.
 */
export function landscape({ n, edges }: QaoaGraphPreset) {
  const start = uniformSuperposition(n);
  const grid: number[][] = Array.from({ length: CELLS + 1 }, () => []);
  for (let i = 0; i <= CELLS; i++) {
    // The cost layer depends on γ alone, so a whole column shares it.
    const cost = applyCostUnitary(start, edges, (i / CELLS) * GAMMA_SPAN);
    for (const [j, row] of grid.entries()) {
      row.push(expectedCutSize(applyMixerUnitary(cost, (j / CELLS) * BETA_SPAN), edges));
    }
  }
  return (gamma: number, beta: number) => {
    const x = (gamma / GAMMA_SPAN) * CELLS;
    const y = (beta / BETA_SPAN) * CELLS;
    const i = Math.min(CELLS - 1, Math.floor(x));
    const j = Math.min(CELLS - 1, Math.floor(y));
    const along = (row: number[]) => row[i] + (x - i) * (row[i + 1] - row[i]);
    return along(grid[j]) + (y - j) * (along(grid[j + 1]) - along(grid[j]));
  };
}
