import type { Cut } from "./model";

/** A chance in whole percents, never rounded to "0%" or "100%" when it is neither. */
export function percent(chance: number) {
  const value = 100 * chance;
  if (value < 1e-7) return "0%";
  if (value < 0.5) return "<1%";
  if (value > 99.5 && value < 100 - 1e-7) return ">99%";
  return `${Math.round(value)}%`;
}

/** `value` cut off after `digits` decimals, so that a near miss never prints as the best, nor a small value as 0. */
export function floorTo(value: number, digits: number) {
  const steps = Math.floor(value * 10 ** digits + 1e-6);
  if (steps === 0 && value > 1e-9) return `<${(1 / 10 ** digits).toFixed(digits)}`;
  return (steps / 10 ** digits).toFixed(digits);
}

export function cutPhrase(size: number, edges: number) {
  if (edges === 1) return size === 1 ? "cuts the edge" : "leaves the edge uncut";
  if (size === 0) return "cuts no edges";
  return size === edges ? `cuts all ${edges} edges` : `cuts ${size} of the ${edges} edges`;
}

const COUNTS = ["", "", "Two", "Three", "Four", "Five", "Six", "Seven"];

/** What is likely at these angles. `shown` is the cut the graph is drawn with. */
export function narrate(cuts: readonly Cut[], shown: number, edges: number) {
  const { bits, mirror, size, chance } = cuts[shown];
  const tied = cuts.filter((cut) => cut.chance > chance - 1e-9).length;
  if (tied === cuts.length) {
    return `All ${2 * cuts.length} bit strings are equally likely at these angles, so the average cut is half the number of edges, ${edges / 2}.`;
  }
  if (tied > 1) {
    return `${COUNTS[tied]} cuts tie for likeliest at ${percent(chance)} each. The graph shows ${bits}, which ${cutPhrase(size, edges)}.`;
  }
  return `The likeliest cut here is ${bits} or its mirror ${mirror}, at ${percent(chance)}. It ${cutPhrase(size, edges)}.`;
}
