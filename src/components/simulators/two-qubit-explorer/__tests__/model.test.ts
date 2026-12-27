import { describe, expect, it } from "vitest";
import { amplitudeText } from "@/components/figure/Dial";
import { Complex } from "@/lib/quantum/complex";
import { HADAMARD, PAULI_Y, S_GATE, applySingleQubitGate } from "@/lib/quantum/gates";
import { measureQubit } from "@/lib/quantum/measurement";
import { StateVector } from "@/lib/quantum/state";
import {
  SETUPS,
  chanceBars,
  chanceGivenRow,
  chanceOfOne,
  concurrence,
  formatState,
  isEntangled,
  parseState,
  phaseOf,
  shapeOf,
  shownAmplitude,
  withChance,
  withPhase11,
} from "../model";
import { describeState } from "../narration";

const state = (...values: number[]) => new StateVector(values.map((v) => new Complex(v)));
const plusPlus = state(0.5, 0.5, 0.5, 0.5);

describe("two-qubit model", () => {
  it("splits both rows the same way for a product state and not for the entangled setups", () => {
    expect(chanceGivenRow(SETUPS.product, 0)).toBeCloseTo(chanceGivenRow(SETUPS.product, 1)!, 12);
    expect(isEntangled(SETUPS.product)).toBe(false);
    expect(concurrence(SETUPS.bell)).toBeCloseTo(1, 12);
    expect(chanceGivenRow(SETUPS.partly, 0)).toBeCloseTo(0.25, 12);
    expect(chanceGivenRow(SETUPS.partly, 1)).toBeCloseTo(0.8, 12);
  });

  it("changes one qubit's chance and leaves what the other does in each case", () => {
    const { psi } = withChance(shapeOf(SETUPS.partly), 0, 0.8);
    expect(chanceOfOne(psi, 0)).toBeCloseTo(0.8, 12);
    expect(chanceGivenRow(psi, 0)).toBeCloseTo(0.25, 12);
    expect(chanceGivenRow(psi, 1)).toBeCloseTo(0.8, 12);
    expect(chanceOfOne(withChance(shapeOf(psi), 1, 0.3).psi, 1)).toBeCloseTo(0.3, 12);
  });

  it("keeps a product state a product, and finds a Bell pair again after a trip to the end", () => {
    const zero = StateVector.zero(2);
    const lifted = withChance(shapeOf(zero), 0, 0.36).psi;
    expect(lifted.probabilities()[2]).toBeCloseTo(0.36, 12);
    expect(isEntangled(lifted)).toBe(false);

    const end = withChance(shapeOf(SETUPS.bell), 0, 1);
    const back = withChance(end.shape, 0, 0.5).psi;
    expect(concurrence(back)).toBeCloseTo(1, 12);
  });

  it("entangles |++⟩ by turning the phase of |11⟩ without touching any probability", () => {
    const turned = withPhase11(plusPlus, 180);
    turned.probabilities().forEach((p) => expect(p).toBeCloseTo(0.25, 12));
    expect(phaseOf(turned, 3)).toBeCloseTo(Math.PI, 12);
    expect(concurrence(turned)).toBeCloseTo(1, 12);
    expect(describeState(turned)).toContain("phases");
  });

  it("still calls a product state a product after a trip through a link", () => {
    const third = state(Math.sqrt(1 / 3), Math.sqrt(2 / 3), 0, 0);
    const tilted = withChance(shapeOf(third), 0, 0.3).psi;
    const linked = parseState(new URLSearchParams({ tq: formatState(tilted) }))!;
    expect(isEntangled(linked)).toBe(false);
  });

  it("prints each amplitude in the phase frame its dial uses", () => {
    const singlet = state(0, Math.SQRT1_2, -Math.SQRT1_2, 0);
    expect([1, 2].map((i) => amplitudeText(shownAmplitude(singlet, i)))).toEqual(["0.71", "−0.71"]);
    const turned = applySingleQubitGate(StateVector.zero(2), PAULI_Y, 0);
    expect(amplitudeText(shownAmplitude(turned, 2))).toBe("1.00");

    const mixed = applySingleQubitGate(applySingleQubitGate(singlet, HADAMARD, 0), S_GATE, 1);
    mixed.amplitudes.forEach((_, i) => {
      const phase = phaseOf(mixed, i);
      if (phase === null) return;
      const { re, im } = shownAmplitude(mixed, i);
      expect(Math.cos(Math.atan2(im, re) - phase)).toBeCloseTo(1, 12);
    });
  });

  it("after a measurement, keeps the unheard chance where it was and never calls a bar all runs", () => {
    const labels = (rows: { label: string }[]) => rows.map((row) => row.label);
    expect(labels(chanceBars(SETUPS.partly))).toEqual([
      "Qubit 1, all runs",
      "Qubit 1 when qubit 0 reads 0",
      "Qubit 1 when qubit 0 reads 1",
    ]);

    for (const qubit of [0, 1] as const) {
      const other = qubit === 0 ? 1 : 0;
      const before = chanceOfOne(SETUPS.partly, other);
      const { collapsed, outcome } = measureQubit(SETUPS.partly, qubit, 0.99);
      const rows = chanceBars(collapsed, { qubit, outcome, before });
      expect(labels(rows).join()).not.toContain("all runs");
      expect(rows.at(-2)).toEqual({
        label: `Qubit ${other}, after qubit ${qubit} read ${outcome}`,
        one: chanceOfOne(collapsed, other),
      });
      expect(rows.at(-1)).toEqual({ label: `Qubit ${other}, result not heard`, one: before });
      // The first bar carries the qubit 1 handle, so it is always qubit 1 as it is now.
      expect(rows[0].one).toBeCloseTo(chanceOfOne(collapsed, 1), 12);
    }
  });

  it("says alike for Φ and opposite for Ψ", () => {
    expect(describeState(SETUPS.bell)).toContain("always read alike");
    expect(describeState(state(0, Math.SQRT1_2, -Math.SQRT1_2, 0))).toContain("always read opposite");
  });
});
