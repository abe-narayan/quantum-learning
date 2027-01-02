import { chance, chanceOfOne, highestChance, turnAxis, turnText } from "./model";

/** What the pulse now set does to a qubit that starts in |0⟩. */
export function rabiNarration(t: number, omega: number, detuning: number): string {
  if (t === 0) return "Before the pulse the qubit is in |0⟩ and a measurement reads 0.";

  const p = chance(chanceOfOne(t, omega, detuning));
  const turned = turnText(t, omega, detuning);
  if (turned === "under 1°") return "This pulse is so short that a measurement would still almost surely read 0.";

  if (detuning !== 0) {
    const tilt = Math.round((Math.abs(Math.asin(turnAxis(omega, detuning)[2])) * 180) / Math.PI);
    const most = chance(highestChance(omega, detuning));
    const start = `This pulse turns the arrow ${turned} about an axis tilted ${tilt}° ${
      detuning > 0 ? "above" : "below"
    } the equator, and a measurement would read 1 with chance ${p}`;
    // Printing the same is not enough: two small chances can both read "1%" and be far apart.
    const atTop = p === most && chanceOfOne(t, omega, detuning) >= 0.99 * highestChance(omega, detuning);
    return atTop ? `${start}, which is as far as it goes.` : `${start}. The most any pulse length gives is ${most}.`;
  }

  // The length in π pulses.
  const pulses = (2 * omega * t) / Math.PI;
  const whole = Math.round(pulses);
  if (p === "100%") {
    return whole === 1
      ? "This pulse takes the qubit all the way to |1⟩. Hardware people call it a π pulse."
      : `This pulse is ${whole} π pulses back to back, and it leaves the qubit in |1⟩.`;
  }
  if (p === "0%") {
    return `This pulse is ${whole} π pulses back to back, and the qubit is in |0⟩ again.`;
  }
  if (Math.abs(pulses - 0.5) < 0.001) {
    return "This is a π/2 pulse. The arrow lies on the equator and a measurement reads 0 or 1 with equal chance.";
  }
  return `On resonance this pulse turns the arrow ${turned} about the x axis, and a measurement would read 1 with chance ${p}.`;
}
