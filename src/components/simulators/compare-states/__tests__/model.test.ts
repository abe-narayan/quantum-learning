import { describe, expect, it } from "vitest";
import { fromAngles } from "@/components/figure/blochGeometry";
import { stateToBlochVector } from "@/lib/quantum/bloch";
import { StateVector } from "@/lib/quantum/state";
import {
  afterChange,
  amplitudes,
  chanceOfZero,
  narrate,
  pointAt,
  setChanceOfZero,
  turnAlpha,
  turnBeta,
  type State,
} from "../model";

/** Every corner of the three angles, poles included. */
const STATES: State[] = [0, 0.4, Math.PI / 2, 2.6, Math.PI].flatMap((theta) =>
  [0, 1.1, Math.PI, 5].flatMap((phi) => [0, 2.3, 4.4].map((gamma) => ({ theta, phi, gamma }))),
);

/** The dials, read back as the engine's state. */
function onDials(s: State) {
  const { alpha, beta } = amplitudes(s);
  return new StateVector([alpha, beta]);
}

/** The point on the sphere agrees with the amplitudes on the dials. */
function expectSameState(s: State) {
  const fromDials = stateToBlochVector(onDials(s));
  const [x, y, z] = fromAngles(s.theta, s.phi);
  expect(fromDials.x).toBeCloseTo(x, 12);
  expect(fromDials.y).toBeCloseTo(y, 12);
  expect(fromDials.z).toBeCloseTo(z, 12);
}

describe("three views of one qubit", () => {
  it("draws the same state on the dials, the sphere and the bars", () => {
    for (const s of STATES) {
      expectSameState(s);
      expect(onDials(s).probabilities()[0]).toBeCloseTo(chanceOfZero(s), 12);
    }
  });

  it("turns one arrow and leaves the other arrow and both bars alone", () => {
    for (const s of STATES) {
      const before = amplitudes(s);
      for (const [turn, turned, still] of [
        [turnAlpha, "alpha", "beta"],
        [turnBeta, "beta", "alpha"],
      ] as const) {
        const next = turn(s, 0.7);
        const after = amplitudes(next);
        expect(after[still].re).toBeCloseTo(before[still].re, 12);
        expect(after[still].im).toBeCloseTo(before[still].im, 12);
        expect(after[turned].magnitude()).toBeCloseTo(before[turned].magnitude(), 12);
        if (before[turned].magnitude() > 1e-6) expect(after[turned].phase()).toBeCloseTo(0.7, 12);
        expect(chanceOfZero(next)).toBe(chanceOfZero(s));
        expectSameState(next);
      }
    }
  });

  it("brings the point back when both arrows turn by the same amount", () => {
    const s = { theta: 1, phi: 0.8, gamma: 0.3 };
    const both = turnAlpha(turnBeta(s, 0.3 + 0.8 + 1.5), 0.3 + 1.5);
    expect(both.phi).toBeCloseTo(s.phi, 12);
    expect(both.theta).toBe(s.theta);
  });

  it("sets a bar without turning either arrow", () => {
    for (const p of [0, 0.01, 0.5, 0.99, 1]) {
      const next = setChanceOfZero({ theta: 1, phi: 2, gamma: 3 }, p);
      expect(chanceOfZero(next)).toBeCloseTo(p, 12);
      expect([next.phi, next.gamma]).toEqual([2, 3]);
    }
  });

  it("keeps φ when the point is dragged onto a pole", () => {
    expect(pointAt({ theta: 1, phi: 2, gamma: 0 }, [0, 0, -1])).toEqual({ theta: Math.PI, phi: 2, gamma: 0 });
  });

  it("keeps φ when the only arrow with a length is turned at a pole", () => {
    const s = { theta: 0, phi: 2, gamma: 1 };
    expect(turnAlpha(s, 0.7)).toEqual({ theta: 0, phi: 2, gamma: 0.7 });
    expect(turnBeta({ ...s, theta: Math.PI }, 0.7).phi).toBe(2);
  });

  it("says that the slider for φ turns β's arrow at |1⟩, and only there", () => {
    for (const [theta, turns] of [
      [0, false],
      [Math.PI, true],
    ] as const) {
      const s = { theta, phi: 1, gamma: 0 };
      const moved = amplitudes({ ...s, phi: 2 }).beta.sub(amplitudes(s).beta).magnitude();
      expect(moved > 1e-6).toBe(turns);
      expect(narrate(s, null).sentence.includes("only turns β's arrow")).toBe(turns);
    }
  });

  it("says the bars held still only after a turn of an arrow", () => {
    const s = { theta: Math.PI / 3, phi: Math.PI / 4, gamma: 0 };
    const turns = afterChange(null, s, turnBeta(s, 2), "β");
    const after = turnBeta(s, 2);
    expect(narrate(s, null).sentence).not.toContain("held still");
    expect(narrate(s, null).sentence).toContain("probability 75% and 1 with probability 25%");
    expect(narrate(s, null).sentence).toContain("45° ahead");
    expect(narrate(after, turns).sentence).toContain("held still");
    expect(narrate(after, turns).tryThis).toContain("α's arrow");
    expect(narrate({ ...after, theta: 0 }, turns).sentence).toContain("gives 0 every time");
  });

  it("stops asking once the second arrow has brought the point back", () => {
    const s = { theta: 1, phi: Math.PI / 4, gamma: 0 };
    const one = turnBeta(s, s.phi + 0.5);
    const first = afterChange(null, s, one, "β");
    const two = turnAlpha(one, 0.5);
    const both = afterChange(first, one, two, "α");
    expect(narrate(two, both).sentence).toContain("point is back");
    expect(narrate(two, both).tryThis).toContain("bar");
    // One arrow turned there and back is not both arrows.
    expect(narrate(s, afterChange(first, one, s, "β")).sentence).not.toContain("Both arrows");
    // A change of θ starts afresh.
    expect(afterChange(both, two, setChanceOfZero(two, 0.5), "β")).toBeNull();
  });

  it("asks for a drag, not a turn, when an arrow is too short to have a handle", () => {
    for (const [theta, arrow] of [
      [1, "β"],
      [5, "β"],
      [175, "α"],
      [179, "α"],
    ] as const) {
      const s = { theta: (theta * Math.PI) / 180, phi: 1, gamma: 0 };
      for (const turns of [null, { first: "α", last: "α", from: 0 } as const]) {
        expect(narrate(s, turns).tryThis).toBe(`Drag the point further from the pole and watch ${arrow}'s arrow grow.`);
      }
    }
  });
});
