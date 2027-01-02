/**
 * One qubit as the three angles the views share, in radians. θ and φ place the
 * point on the sphere; γ is the angle of α, which only the dials can show:
 * α = e^{iγ} cos(θ/2), β = e^{i(γ+φ)} sin(θ/2). No React, so tests can drive it.
 */
import { percent } from "@/components/figure/Bloch";
import { toAngles, type Vec3 } from "@/components/figure/blochGeometry";
import { Complex } from "@/lib/quantum/complex";

export type State = { theta: number; phi: number; gamma: number };

export type Arrow = "α" | "β";

/** The turns that changed φ since θ last moved: the first and latest arrow, and φ before them. */
export type Turned = { first: Arrow; last: Arrow; from: number } | null;

const TURN = 2 * Math.PI;
const NO_LENGTH = 1e-6;
/* DialMark draws no handle on an arrow shorter than this. */
const NO_HANDLE = 0.05;

export function wrap(angle: number) {
  const wrapped = ((angle % TURN) + TURN) % TURN;
  return wrapped > TURN - 1e-9 ? 0 : wrapped;
}

const sameAngle = (a: number, b: number, within: number) => Math.abs(Math.sin((a - b) / 2)) < within;

export function amplitudes({ theta, phi, gamma }: State) {
  return {
    alpha: Complex.fromPolar(Math.cos(theta / 2), gamma),
    beta: Complex.fromPolar(Math.sin(theta / 2), gamma + phi),
  };
}

export const chanceOfZero = ({ theta }: State) => Math.cos(theta / 2) ** 2;

/* A turn leaves the other arrow where it is. When that arrow has no length,
   there is nothing to hold still and φ stays instead. */
export const turnAlpha = (s: State, angle: number): State => ({
  theta: s.theta,
  gamma: angle,
  phi: Math.sin(s.theta / 2) < NO_LENGTH ? s.phi : wrap(s.gamma + s.phi - angle),
});

export const turnBeta = (s: State, angle: number): State =>
  Math.cos(s.theta / 2) < NO_LENGTH
    ? { ...s, gamma: wrap(angle - s.phi) }
    : { ...s, phi: wrap(angle - s.gamma) };

export const setChanceOfZero = (s: State, p: number): State => ({
  ...s,
  theta: 2 * Math.acos(Math.sqrt(Math.min(1, Math.max(0, p)))),
});

/** The state dragged to a point of the sphere. A pole has no φ, so the last one stays. */
export function pointAt(s: State, v: Vec3): State {
  const { theta, phi } = toAngles(v);
  return { ...s, theta, phi: Math.hypot(v[0], v[1]) < NO_LENGTH ? s.phi : phi };
}

/** What is left of the turns once `s` has become `next`. `arrow` is the one whose phase moved. */
export function afterChange(turns: Turned, s: State, next: State, arrow: Arrow): Turned {
  if (Math.abs(next.theta - s.theta) >= 1e-6) return null;
  if (sameAngle(next.phi, s.phi, 1e-6)) return turns;
  return { first: turns?.first ?? arrow, last: arrow, from: turns?.from ?? s.phi };
}

/** One sentence on what the three views show, and one thing to try. */
export function narrate(s: State, turns: Turned): { sentence: string; tryThis: string } {
  const zero = chanceOfZero(s);
  const noPhi = "φ has no value at a pole, and its slider only picks which side θ will tilt the point toward.";
  // α's angle is γ and β's is γ + φ, so at |1⟩ the slider does turn the arrow that is left.
  const noPhiAtOne =
    "φ has no value at a pole, and its slider only turns β's arrow and picks which side θ will tilt the point toward.";
  if (zero > 1 - 1e-6) {
    return {
      sentence: `The point is at |0⟩. β has length 0, a measurement gives 0 every time, and turning α's arrow changes nothing else. ${noPhi}`,
      tryThis: "Drag the point down off the pole and watch β's arrow grow.",
    };
  }
  if (zero < 1e-6) {
    return {
      sentence: `The point is at |1⟩. α has length 0, a measurement gives 1 every time, and turning β's arrow changes nothing else. ${noPhiAtOne}`,
      tryThis: "Drag the point up off the pole and watch α's arrow grow.",
    };
  }
  const short: Arrow | null =
    Math.sin(s.theta / 2) < NO_HANDLE ? "β" : Math.cos(s.theta / 2) < NO_HANDLE ? "α" : null;
  const grow = short && `Drag the point further from the pole and watch ${short}'s arrow grow.`;
  const lead = Math.round((s.phi * 180) / Math.PI) % 360;
  const angle = lead === 0 ? "The two arrows point the same way: φ is 0°." : `β's arrow is ${lead}° ahead of α's, and that angle is φ.`;
  // Within half a degree: a linked φ need not be a whole number of degrees.
  if (turns && turns.first !== turns.last && sameAngle(s.phi, turns.from, 0.005)) {
    return {
      sentence:
        "Both arrows have now turned by the same amount, and the point is back where it was. The bars never moved. A turn shared by both arrows is a global phase, which no measurement can see.",
      tryThis: grow ?? "Drag a bar up or down and watch both arrows change length.",
    };
  }
  if (turns) {
    return {
      sentence: `Both bars held still while the point moved around its circle of latitude. ${angle}`,
      tryThis: grow ?? `Now turn ${turns.last === "α" ? "β" : "α"}'s arrow by the same amount and see where the point goes.`,
    };
  }
  return {
    sentence: `A measurement gives 0 with probability ${percent(zero)} and 1 with probability ${percent(1 - zero)}. ${angle}`,
    tryThis: grow ?? "Turn β's arrow around its dial and watch the sphere and the bars.",
  };
}
