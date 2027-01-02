/** A chance as a percentage. A chance that is not zero never prints as 0%. */
export function percent(p: number) {
  if (p > 1e-9 && p < 0.0005) return "<0.1%";
  if (p < 1 - 1e-9 && p >= 0.9995) return ">99.9%";
  return `${(p * 100).toFixed(1)}%`;
}

/**
 * What the last half step did, and one thing to try. An odd `step` follows an
 * oracle call, an even one a diffusion. `chances[k]` is the chance of the marked
 * item after k rounds, up to the round on screen.
 */
export function narrate({ step, lastStep, chances, ket, items }: {
  step: number;
  lastStep: number;
  chances: readonly number[];
  ket: string;
  items: number;
}): { sentence: string; tryThis: string } {
  const round = Math.floor(step / 2);
  if (step === 0) {
    return {
      sentence: `All ${items} items start with the same amplitude, and a measurement now would find ${ket} with chance ${percent(1 / items)}.`,
      tryThis: "Press Step to call the oracle.",
    };
  }
  if (step % 2) {
    return {
      sentence: `The oracle has flipped the sign of the amplitude on ${ket}. The chance of finding it is still ${percent(chances[round])}.`,
      tryThis: "Press Step to reflect every bar about the dashed average.",
    };
  }

  const before = chances[round - 1];
  const now = chances[round];
  const change =
    Math.abs(now - before) < 1e-9
      ? `stayed at ${percent(now)}`
      : `${now > before ? "rose" : "fell"} from ${percent(before)} to ${percent(now)}`;
  const fallen = chances.some((chance, k) => k > 0 && chance < chances[k - 1] - 1e-9);
  return {
    sentence: `Diffusion has reflected every amplitude about the average. In round ${round} the chance of ${ket} ${change}.${
      now < before - 1e-9 ? ` Each round turns the state by the same angle, so it can turn past ${ket} and away again.` : ""
    }`,
    tryThis:
      step === lastStep
        ? "Press Reset, or change the number of items."
        : // Printed as 100.0% or >99.9%: it cannot be asked to rise.
          now >= 0.9995
          ? "Run one more round and watch the chance."
          : fallen
          ? "Change the number of items and count the rounds to the first peak."
          : "Keep going and see whether the chance keeps rising.",
  };
}
