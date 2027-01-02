/** The Bloch simulator's qubit: the amplitudes it prints and the sentences it says. */
import { describe, expect, it } from "vitest";
import { percent } from "@/components/figure/Bloch";
import { blochStateFromAngles } from "@/lib/quantum/bloch";
import { applySingleQubitGate } from "@/lib/quantum/gates";
import { StateVector } from "@/lib/quantum/state";
import { FIXED_GATES, rotationGate } from "../bloch-sphere/gateDefinitions";
import {
  anglesOf,
  beforeMeasurement,
  measureCopies,
  narrate,
  prepare,
  pressGate,
  pressMeasure,
  seek,
  stateAt,
  stepForward,
  turned,
  turnsAt,
  vectorOf,
  type Qubit,
} from "../bloch-sphere/qubit";

const gate = (id: string) => FIXED_GATES.find((g) => g.id === id)!;
/** Lets a turn finish, as the animation would. */
const done = (q: Qubit): Qubit => ({ ...q, pos: q.target });
const press = (q: Qubit, ...ids: string[]) => ids.reduce((s, id) => done(pressGate(s, gate(id))), q);
const zero = () => prepare(StateVector.zero(1));
const at = (theta: number, phi: number) => prepare(blochStateFromAngles({ theta, phi }));

const expectState = (actual: StateVector, expected: StateVector) =>
  actual.amplitudes.forEach((a, i) => {
    expect(a.re).toBeCloseTo(expected.amplitudes[i].re, 12);
    expect(a.im).toBeCloseTo(expected.amplitudes[i].im, 12);
  });

describe("a finished turn is the gate's matrix, phase included", () => {
  const starts = [StateVector.zero(1), blochStateFromAngles({ theta: 1.1, phi: 4.2 })];

  it("for the six fixed gates and for rotations", () => {
    const gates = [...FIXED_GATES, rotationGate("x", 1), rotationGate("y", -2), rotationGate("z", Math.PI)];
    for (const g of gates) {
      for (const start of starts) expectState(turned(start, g, 1), applySingleQubitGate(start, g.matrix, 0));
    }
  });
});

describe("what the lessons ask the reader to see", () => {
  it("S on |1⟩ turns β into iβ and leaves the arrow", () => {
    const q = press(at(Math.PI, 0), "S");
    const psi = stateAt(q, q.pos);
    expect(psi.amplitudes[1].im).toBeCloseTo(1, 12);
    expect(vectorOf(psi)[2]).toBeCloseTo(-1, 12);
    expect(narrate(q).sentence).toContain("common phase");
  });

  it("S on |+⟩ goes to |+i⟩", () => {
    const q = press(at(Math.PI / 2, 0), "S");
    expect(vectorOf(stateAt(q, q.pos))[1]).toBeCloseTo(1, 12);
  });

  it("H, Z, H from |0⟩ ends at α = 0, β = 1", () => {
    const q = press(zero(), "H", "Z", "H");
    const [alpha, beta] = stateAt(q, q.pos).amplitudes;
    expect(alpha.magnitudeSquared()).toBeCloseTo(0, 12);
    expect(beta.re).toBeCloseTo(1, 12);
    expect(narrate(q).sentence).toContain("act as X");
  });
});

describe("the equator sentence's prediction comes true", () => {
  it.each([0, 0.4, 1.2, Math.PI, 4])("phi = %f", (phi) => {
    const q = at(Math.PI / 2, phi);
    const said = narrate(q).tryThis.match(/chance of 0 becomes (\d+)%/);
    expect(said).not.toBeNull();
    const after = press(q, "H");
    expect(Math.round(100 * stateAt(after, after.pos).probabilities()[0])).toBe(Number(said![1]));
  });

  it.each([Math.PI / 2, (3 * Math.PI) / 2])("sends |±i⟩ through S first (phi = %f)", (phi) => {
    const q = at(Math.PI / 2, phi);
    expect(narrate(q).tryThis).toContain("Press S, then H");
    const after = press(q, "S", "H");
    expect(Math.abs(stateAt(after, after.pos).probabilities()[0] - 0.5)).toBeGreaterThan(0.4);
  });
});

describe("the circuit", () => {
  it("clears the arcs at a measurement and remembers where the arrow was", () => {
    const tilted = press(at(Math.PI / 3, 0), "T");
    const q = pressMeasure(tilted, 0.99);
    expect(q.steps[q.steps.length - 1].outcome).toBe(1);
    expect(turnsAt(q)).toEqual([]);
    expect(beforeMeasurement(q)![2]).toBeCloseTo(0.5, 12);
    expect(vectorOf(stateAt(q, q.pos))[2]).toBeCloseTo(-1, 12);
  });

  it("draws each frame of a turn about the axis, the right way", () => {
    const q = pressGate(at(Math.PI / 2, 0), gate("S"));
    const half = vectorOf(stateAt(q, 0.5));
    expect(half[0]).toBeCloseTo(Math.SQRT1_2, 12);
    expect(half[1]).toBeCloseTo(Math.SQRT1_2, 12);
  });

  it("replays outcomes when scrubbed, and a new gate cuts what lay ahead", () => {
    const q = done(pressGate(pressMeasure(press(zero(), "H"), 0.99), gate("H")));
    expect(vectorOf(stateAt(q, 2))[2]).toBeCloseTo(-1, 12);
    const back = seek(q, 1);
    expect(vectorOf(stateAt(back, back.pos))[0]).toBeCloseTo(1, 12);
    expect(stepForward(back).target).toBe(2);
    expect(done(pressGate(back, gate("Z"))).steps.map((s) => s.gate?.id)).toEqual(["H", "Z"]);
  });

  it("measures 100 copies without moving the state", () => {
    const q = at(Math.PI / 3, 0);
    let i = 0;
    const counted = measureCopies(q, () => ((i++ % 100) + 0.5) / 100);
    expect(counted.tally).toBe(75);
    expectState(stateAt(counted, counted.pos), stateAt(q, q.pos));
    expect(narrate(counted).sentence).toContain("75 gave 0 and 25 gave 1");
  });
});

describe("what is printed is true of the state", () => {
  it("calls only the poles poles: at 1 degree the slider for φ still moves the arrow", () => {
    const pole = (theta: number) => anglesOf(at((theta * Math.PI) / 180, 1)).pole;
    expect([0, 1, 90, 179, 180].map(pole)).toEqual([true, false, false, false, true]);
  });

  it("prints two chances that add to 100% at an exact half", () => {
    // 15 degrees from |0⟩, then 75 about x: z = cos 15° cos 75° = 1/4.
    const q = done(pressGate(at(Math.PI / 12, 0), rotationGate("x", (75 * Math.PI) / 180)));
    const z = vectorOf(stateAt(q, q.pos))[2];
    expect(z).toBeCloseTo(0.25, 12);
    expect([percent((1 + z) / 2), percent((1 - z) / 2)]).toEqual(["62%", "38%"]);
    expect([0.005, 0.995].map(percent)).toEqual(["under 1%", "over 99%"]);
  });

  it("does not say that a chance went from a number to the same number", () => {
    const q = done(pressGate(at(Math.PI / 12, 0), rotationGate("x", Math.PI / 36)));
    expect(narrate(q).sentence).toContain("To the nearest percent, the chance of 0 is still 98%.");
    // From 1 degree, 5 more about x leaves the chance between 99.5% and 100%.
    const near = done(pressGate(at(Math.PI / 180, 0), rotationGate("x", Math.PI / 36)));
    expect(narrate(near).sentence).toContain(". The chance of 0 is still over 99%.");
  });
});
