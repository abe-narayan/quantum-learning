/**
 * One qubit and the circuit that got it where it is. The state is the pair
 * (α, β), so a phase common to both shows in the numbers and not on the
 * sphere. No React, so tests can drive it.
 */
import { percent } from "@/components/figure/Bloch";
import { toAngles, type Turn, type Vec3 } from "@/components/figure/blochGeometry";
import { blochStateFromAngles, stateToBlochVector } from "@/lib/quantum/bloch";
import { Complex } from "@/lib/quantum/complex";
import { applySingleQubitGate, rotationAboutAxis } from "@/lib/quantum/gates";
import { measure } from "@/lib/quantum/measurement";
import { StateVector } from "@/lib/quantum/state";
import type { Gate } from "./gateDefinitions";

export type Step = { from: StateVector; to: StateVector } & (
  | { gate: Gate; outcome?: undefined }
  | { gate?: undefined; outcome: 0 | 1 }
);

export type Qubit = {
  start: StateVector;
  steps: readonly Step[];
  /** Position in the circuit. Between k and k+1, step k+1 is turning. */
  pos: number;
  /** Where the position is heading. */
  target: number;
  /** θ and φ in degrees while the sliders own the state, so φ survives a pole. */
  dials: { theta: number; phi: number } | null;
  /** The last φ that meant something, shown at a pole. */
  phi: number;
  /** The highlighted start state, or -1. */
  setup: number;
  /** How many of 100 fresh copies gave 0. */
  tally: number | null;
};

export const degrees = (radians: number) => Math.round((radians * 180) / Math.PI);
export const radians = (deg: number) => (deg * Math.PI) / 180;
/** With a true minus sign. */
export const signed = (value: number) => `${value}`.replace("-", "−");

export function vectorOf(psi: StateVector): Vec3 {
  const { x, y, z } = stateToBlochVector(psi);
  return [x, y, z];
}

export function stateFromVector(v: Vec3): StateVector {
  const { theta, phi } = toAngles(v);
  return blochStateFromAngles({ theta, phi });
}

export const chanceOfZero = (psi: StateVector) => Math.min(1, Math.max(0, psi.probabilities()[0]));

/** Closer than any whole degree: at θ = 1° the φ slider does move the arrow. */
export const atPole = (v: Vec3) => Math.hypot(v[0], v[1]) < 1e-6;
const certain = (p: number) => p > 1 - 1e-9 || p < 1e-9;
export const sameVector = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-6;

/** Part of the way through a gate: the fraction `t` of its turn and of its phase. */
export function turned(from: StateVector, gate: Gate, t: number): StateVector {
  const phase = Complex.fromPolar(1, gate.phase * t);
  const rotated = from.applyMatrix(rotationAboutAxis(gate.axis, gate.angle * t));
  return new StateVector(rotated.amplitudes.map((a) => a.mul(phase)));
}

const ease = (f: number) => (f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f));

/** The step the position is on: the last one finished, or the one turning. -1 before the first. */
export const currentStep = (pos: number) => Math.ceil(pos - 1e-9) - 1;

export function stateAt({ start, steps }: Qubit, pos: number): StateVector {
  const done = Math.floor(pos + 1e-9);
  const base = done === 0 ? start : steps[done - 1].to;
  const part = pos - done;
  const next = steps[done];
  if (part <= 1e-9 || !next) return base;
  return next.gate ? turned(base, next.gate, ease(part)) : next.to;
}

/** The turns made since the last measurement, the one in play last. */
export function turnsAt({ steps, pos }: Qubit): Turn[] {
  const cur = currentStep(pos);
  const turns: Turn[] = [];
  for (let i = 0; i <= cur && i < steps.length; i++) {
    const { gate, from } = steps[i];
    if (!gate) {
      turns.length = 0;
      continue;
    }
    const share = i === cur ? ease(pos - cur) : 1;
    const { x, y, z } = gate.axis;
    turns.push({ from: vectorOf(from), axis: [x, y, z], angle: gate.angle * share, name: gate.id });
  }
  return turns;
}

/** Where the arrow was before the measurement now on show, if it moved. */
export function beforeMeasurement({ steps, pos }: Qubit): Vec3 | undefined {
  const step = steps[currentStep(pos)];
  if (!step || step.gate) return undefined;
  const from = vectorOf(step.from);
  return sameVector(from, vectorOf(step.to)) ? undefined : from;
}

/** A new circuit that starts in `psi`. */
export function prepare(
  psi: StateVector,
  { setup = -1, dials = null, phi }: { setup?: number; dials?: Qubit["dials"]; phi?: number } = {},
): Qubit {
  const v = vectorOf(psi);
  const own = atPole(v) ? 0 : degrees(toAngles(v).phi) % 360;
  return { start: psi, steps: [], pos: 0, target: 0, dials, phi: dials?.phi ?? phi ?? own, setup, tally: null };
}

/** Finish any turn, and drop whatever lies ahead of the position. */
function settle(q: Qubit): Qubit {
  const pos = q.pos < q.target ? q.target : Math.round(q.pos);
  return { ...q, steps: q.steps.slice(0, pos), pos, target: pos, dials: null, tally: null };
}

function add(q: Qubit, step: Step): Qubit {
  const v = vectorOf(step.to);
  return {
    ...q,
    steps: [...q.steps, step],
    target: q.steps.length + 1,
    phi: atPole(v) ? q.phi : degrees(toAngles(v).phi) % 360,
  };
}

export function pressGate(q: Qubit, gate: Gate): Qubit {
  const settled = settle(q);
  const from = stateAt(settled, settled.pos);
  return add(settled, { gate, from, to: applySingleQubitGate(from, gate.matrix, 0) });
}

/** A measurement is a jump, so the position moves with it. `random` is in [0, 1). */
export function pressMeasure(q: Qubit, random: number): Qubit {
  const settled = settle(q);
  const from = stateAt(settled, settled.pos);
  const { outcome, collapsed } = measure(from, random);
  const next = add(settled, { outcome: outcome.index as 0 | 1, from, to: collapsed });
  return { ...next, pos: next.target };
}

export function seek(q: Qubit, position: number): Qubit {
  const pos = Math.max(0, Math.min(q.steps.length, position));
  return { ...q, pos, target: pos, tally: null };
}

/** One step forward along the circuit, turning on the way. */
export function stepForward(q: Qubit): Qubit {
  const settled = q.pos < q.target ? { ...q, pos: q.target } : q;
  const target = Math.min(q.steps.length, Math.floor(settled.pos + 1e-9) + 1);
  const moving = q.steps[target - 1];
  return { ...settled, target, pos: moving?.gate ? settled.pos : target, tally: null };
}

/** One measurement on each of 100 fresh copies. The state does not move. */
export function measureCopies(q: Qubit, random: () => number = Math.random): Qubit {
  const settled = q.pos < q.target ? { ...q, pos: q.target } : q;
  const p = chanceOfZero(stateAt(settled, settled.pos));
  let zeros = 0;
  for (let i = 0; i < 100; i++) if (random() < p) zeros++;
  return { ...settled, tally: zeros };
}

/** What the θ and φ sliders show, in degrees. */
export function anglesOf(q: Qubit) {
  const v = vectorOf(stateAt(q, q.pos));
  const pole = atPole(v);
  if (q.dials) return { ...q.dials, pole };
  const { theta, phi } = toAngles(v);
  return { theta: degrees(theta), phi: pole ? q.phi : degrees(phi) % 360, pole };
}

export type Narration = { sentence: string; tryThis: string };

/** One sentence on what is happening and one thing to try. */
export function narrate(q: Qubit): Narration {
  const psi = stateAt(q, q.pos);
  const v = vectorOf(psi);
  const p = chanceOfZero(psi);
  const cur = currentStep(q.pos);
  const step = q.steps[cur];

  if (q.tally !== null) {
    const counts =
      q.tally === 100 ? "all 100 gave 0" : q.tally === 0 ? "all 100 gave 1" : `${q.tally} gave 0 and ${100 - q.tally} gave 1`;
    return {
      sentence: `Each of 100 fresh copies of this state was measured once, and ${counts}. The state on the sphere didn't move.`,
      tryThis: certain(p)
        ? "Press H, then measure all 100 again."
        : "Measure all 100 again and see whether the count changes.",
    };
  }

  if (step && !step.gate) {
    const { outcome } = step;
    return sameVector(vectorOf(step.from), vectorOf(step.to))
      ? {
          sentence: `The arrow already pointed at |${outcome}⟩, so the qubit had to give ${outcome}, and nothing moved.`,
          tryThis: "Press H, then Measure a few times.",
        }
      : {
          sentence: `The qubit gave ${outcome}, so it's now |${outcome}⟩ and the arrow has jumped to that pole.`,
          tryThis: `Press Measure again. You'll get ${outcome} every time until a gate moves the arrow.`,
        };
  }

  if (step?.gate) {
    const { gate } = step;
    const name = gate.id.startsWith("R_") ? `${gate.id}(${signed(degrees(gate.angle))}°)` : gate.id;
    if (q.pos < cur + 1 - 1e-9) return { sentence: `${name} turns the arrow about ${gate.about}.`, tryThis: "" };

    const from = vectorOf(step.from);
    const tryThis = certain(p)
      ? `Measure now and you'll get ${p > 0.5 ? 0 : 1} every time.`
      : "Press Measure to see which outcome you get.";
    if (gate.angle === 0) return { sentence: `${name} is a turn of 0°, so nothing changes.`, tryThis };
    if (sameVector(from, vectorOf(step.to))) {
      const moved = step.from.amplitudes.some((a, i) => !a.equals(step.to.amplitudes[i], 1e-9));
      return {
        sentence: `${name} turns about ${gate.about}, and this arrow lies along that axis, so ${
          moved
            ? "the arrow and the chances stay put. The amplitudes changed only by a common phase, which no measurement can see."
            : "nothing changes."
        }`,
        tryThis,
      };
    }
    const played = q.steps.slice(0, cur + 1).map((s) => s.gate?.id).join(" ");
    const fromZero = sameVector(vectorOf(q.start), [0, 0, 1]);
    if (fromZero && played === "H Z H") {
      return { sentence: "Together, H then Z then H act as X on every state.", tryThis };
    }
    const turn = `${name} turned the arrow ${Math.abs(degrees(gate.angle))}° about ${gate.about}`;
    const was = percent(chanceOfZero(step.from));
    const sentence =
      Math.abs(from[2] - v[2]) < 1e-6
        ? `${turn}. Its height stayed the same, so the chance of 0 is still ${percent(p)}.`
        : was === percent(p)
          ? // "over 99%" and "under 1%" are not rounded to the nearest percent.
            `${turn}. ${/^\d/.test(was) ? "To the nearest percent, the" : "The"} chance of 0 is still ${was}.`
          : `${turn}, and the chance of 0 went from ${was} to ${percent(p)}.`;
    return {
      sentence,
      tryThis: fromZero && played === "H" ? "Press Z and then H, and guess first where the arrow will end up." : tryThis,
    };
  }

  if (certain(p)) {
    const bit = p > 0.5 ? 0 : 1;
    return {
      sentence: `The arrow points at |${bit}⟩, so a measurement gives ${bit} every time.`,
      tryThis: "Press H to tip it onto the equator, then Measure.",
    };
  }
  if (Math.abs(v[2]) < 1e-6) {
    // H swaps x and z, so afterwards the chance of 0 is (1 + x) / 2.
    const after = percent((1 + v[0]) / 2);
    return {
      sentence: "The arrow lies on the equator, so a measurement is an even split whatever φ is.",
      tryThis: after === "50%" ? "Press S, then H, to see φ change the chances." : `Press H and the chance of 0 becomes ${after}.`,
    };
  }
  return {
    sentence: `The arrow is the qubit's state, and its height sets the chances: ${percent(p)} for 0 and ${percent(1 - p)} for 1.`,
    tryThis: "Drag the white tip, or press H and watch it turn.",
  };
}
