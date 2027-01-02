import { CHSH_CLASSICAL_BOUND } from "@/lib/quantum/chsh";
import type { Value } from "./pairs";

/** A number with a true minus sign, and no minus on a zero. */
export function fixed(value: number, digits: number) {
  const text = value.toFixed(digits);
  return Number(text) === 0 ? text.replace("-", "") : text.replace("-", "−");
}

export const count = (n: number) => n.toLocaleString("en-US");

export const sentPairs = (n: number) => `${count(n)} ${n === 1 ? "pair" : "pairs"}`;

/**
 * "2.71 ± 0.09", with a third decimal where the error needs it, so that 0.998 is
 * not printed as 1.00. The error is never left off: S can come out a whole
 * number although some pairs of a kind differed.
 */
export function valueText({ value, error }: Value) {
  const digits = error < 0.005 ? 3 : 2;
  return `${fixed(value, digits)} ± ${fixed(error, digits)}`;
}

/**
 * Where the predicted S sits against the limit, which is on its size. "At" means
 * equal up to floating point, not merely printed as 2.000: at whole degrees S
 * comes within 2e-7 of 2 without being 2.
 */
export function againstLimit(predicted: number): "above" | "at" | "inside" {
  const excess = Math.abs(predicted) - CHSH_CLASSICAL_BOUND;
  if (Math.abs(excess) < 1e-9) return "at";
  return excess > 0 ? "above" : "inside";
}

export function chshSentence(predicted: number, pairs: number, estimate: Value | null) {
  const side = againstLimit(predicted);
  if (pairs === 0) {
    // Close enough to print as 2.000 without being 2.
    const just = Math.abs(Math.abs(predicted) - CHSH_CLASSICAL_BOUND) < 0.0005 ? "just " : "";
    const which = predicted < 0 ? "whose size is" : "which is";
    const place = {
      above: `${which} ${just}above`,
      at: `${which} exactly`,
      inside: `${just}inside`,
    }[side];
    return `For these settings quantum mechanics predicts S = ${fixed(predicted, 3)}, ${place} the classical limit of 2.`;
  }
  const sent = sentPairs(pairs);
  if (!estimate) {
    return `${sent} sent. Each of the four setting combinations needs at least one pair before S can be worked out.`;
  }

  const gave = `${sent} ${pairs === 1 ? "gives" : "give"} S = ${valueText(estimate)}`;
  const excess = Math.abs(estimate.value) - CHSH_CLASSICAL_BOUND;
  // A run claims to beat the limit only with enough pairs for the standard error
  // to mean something, and only when it clears the limit by 2 of them.
  if (pairs >= 100 && estimate.error >= 0.005 && excess >= 2 * estimate.error) {
    const errors = Math.floor(excess / estimate.error);
    const past = `${gave}, which is past the limit of 2 by more than ${errors} standard errors`;
    // A lucky run at settings that predict no violation must not read as one.
    return side === "above"
      ? `${past}. Pairs whose answers were all settled at the source would average ${estimate.value < 0 ? "no less than −2" : "no more than 2"}.`
      : `${past}, although the predicted value is ${fixed(predicted, 3)}.`;
  }
  return `${gave}, and the predicted value is ${fixed(predicted, 3)}.`;
}

/** `button` is what the main button says: "Advance" where nothing runs by itself. */
export function chshTry(predicted: number, pairs: number, ended: boolean, button: "Run" | "Advance") {
  const still = button === "Advance";
  if (ended) {
    return still
      ? "Press Advance to start over with a fresh set of pairs and compare."
      : "Press Run again to send a fresh set of pairs and compare.";
  }
  if (pairs > 0) return "Step to send more pairs, or turn a dial to start over with new settings.";
  if (againstLimit(predicted) === "above") {
    return still ? "Press Advance a few times and watch the counts settle." : "Press Run and watch the counts settle.";
  }
  return `Turn Bob's two settings to make S as large as you can, then press ${button}.`;
}
