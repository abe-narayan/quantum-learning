import { percent } from "@/components/figure/Bloch";
import type { Vec3 } from "@/components/figure/blochGeometry";
import { chance, distance, limitOf, type ChannelId } from "./model";

/* Within this of where it is heading, the arrow has arrived for the eye. */
const ARRIVED = 0.05;

const fixed = (value: number) => (Math.abs(value) < 0.005 ? "0.00" : value.toFixed(2).replace("-", "−"));
/** What is left of a length that started at 1: three decimals where two would print 1.00. */
const left = (share: number) => (share >= 0.995 ? share.toFixed(3) : fixed(share));
const steps = (n: number) => `${n} step${n === 1 ? "" : "s"}`;

export function hasArrived(channel: ChannelId, start: Vec3, now: Vec3) {
  return distance(now, limitOf(channel, start)) < ARRIVED;
}

/** True if no number of steps moves this start. */
export function isFixed(channel: ChannelId, start: Vec3) {
  return distance(start, limitOf(channel, start)) < 1e-9;
}

function rule(channel: ChannelId, p: number) {
  switch (channel) {
    case "bit-flip":
      return `In each step a bit flip applies X with chance ${chance(p)}.`;
    case "dephasing":
      return `In each step a phase flip, also called dephasing, applies Z with chance ${chance(p)}.`;
    case "depolarizing":
      return `In each step the depolarizing channel swaps the qubit for the fully mixed state with chance ${chance(p)}.`;
    case "amplitude-damping":
      return `In each step amplitude damping drops a |1⟩ to |0⟩ with chance ${chance(p)}.`;
  }
}

function soFar(channel: ChannelId, p: number, n: number, start: Vec3, now: Vec3) {
  const after = `After ${steps(n)}`;
  switch (channel) {
    case "bit-flip":
      return `${after} y and z are at ${fixed((1 - 2 * p) ** n)} of their starting size, while x hasn't changed.`;
    case "dephasing":
      return `${after} x and y are at ${fixed((1 - 2 * p) ** n)} of their starting size, and z, which sets the chance of reading 0, hasn't moved.`;
    case "depolarizing":
      return `${after} the arrow is at ${fixed((1 - p) ** n)} of its starting length and points the same way.`;
    case "amplitude-damping": {
      const [from, to] = [start, now].map(([, , z]) => percent((1 + z) / 2));
      const moved = from === to ? `has barely moved from ${from}` : `has risen from ${from} to ${to}`;
      const side = Math.hypot(start[0], start[1]) > 0.01;
      const flat = side ? ` The arrow's x and y are at ${left(Math.sqrt(1 - p) ** n)} of their starting size.` : "";
      return `${after} the chance of reading 0 ${moved}.${flat}`;
    }
  }
}

/** Where the arrow is, on the one axis a flip leaves alone. */
function onAxis(after: string, flip: string, axis: "x" | "z", value: number) {
  const center = fixed(value) === "0.00";
  const where = center ? "the center, the fully mixed state" : `${axis} = ${fixed(value)} on the ${axis} axis`;
  return `${after} reached ${where}. ${flip} leaves every state on ${center ? `the ${axis}` : "that"} axis as it is.`;
}

function arrival(channel: ChannelId, n: number, [x, , z]: Vec3) {
  const after = `After ${steps(n)} the arrow has all but`;
  switch (channel) {
    case "bit-flip":
      return onAxis(after, "A bit flip", "x", x);
    case "dephasing":
      return onAxis(after, "A phase flip", "z", z);
    case "depolarizing":
      return `${after} vanished into the center. The fully mixed state is the only one this channel leaves as it is.`;
    case "amplitude-damping":
      return `${after} reached |0⟩, the only state amplitude damping leaves as it is. Because |0⟩ is pure, purity ends near 1.`;
  }
}

function suggestion(channel: ChannelId, theta: number) {
  switch (channel) {
    case "bit-flip":
    case "dephasing":
      return "Start from |0⟩, then from |+⟩, and compare.";
    case "depolarizing":
      return "Move the start and see whether the purity curve changes.";
    case "amplitude-damping":
      return theta > 175
        ? "Follow the purity curve all the way to the end."
        : "Start from |1⟩ and follow the purity curve to the end.";
  }
}

export function narrate({
  channel,
  p,
  step,
  start,
  now,
  theta,
  button = "Play",
}: {
  channel: ChannelId;
  p: number;
  step: number;
  start: Vec3;
  now: Vec3;
  /** Of the start state, in degrees from |0⟩. */
  theta: number;
  /** What the main button says: "Advance" where nothing runs by itself. */
  button?: "Play" | "Advance";
}): { sentence: string; tryThis: string } {
  if (isFixed(channel, start)) {
    return {
      sentence: `${rule(channel, p)} This start state is one the channel never changes, however many steps you take.`,
      tryThis: "Move the start somewhere else on the sphere.",
    };
  }
  if (step === 0) {
    return {
      sentence: `${rule(channel, p)} No step has been taken yet.`,
      tryThis: `Press ${button} and watch where the arrow goes.`,
    };
  }
  return {
    sentence: `${rule(channel, p)} ${
      hasArrived(channel, start, now) ? arrival(channel, step, now) : soFar(channel, p, step, start, now)
    }`,
    tryThis: suggestion(channel, theta),
  };
}
