import type { BlochAngles } from "@/lib/quantum/bloch";

export type MixturePreset = {
  id: string;
  label: string;
  component1: BlochAngles;
  component2: BlochAngles;
  /** The weight on component 1. */
  weight: number;
  /** Where a second recipe for the same matrix starts, in degrees from |0⟩. */
  second?: number;
};

const ZERO: BlochAngles = { theta: 0, phi: 0 };
const ONE: BlochAngles = { theta: Math.PI, phi: 0 };
const PLUS: BlochAngles = { theta: Math.PI / 2, phi: 0 };
const MINUS: BlochAngles = { theta: Math.PI / 2, phi: Math.PI };

export const MIXTURE_PRESETS: MixturePreset[] = [
  { id: "tilted", label: "Tilted pair", component1: ZERO, component2: { theta: (2 * Math.PI) / 3, phi: 0 }, weight: 0.6 },
  { id: "two-recipes", label: "Two recipes", component1: ZERO, component2: ONE, weight: 0.75, second: 60 },
  { id: "mix-0-1", label: "50/50 |0⟩, |1⟩", component1: ZERO, component2: ONE, weight: 0.5 },
  { id: "mix-plus-minus", label: "50/50 |+⟩, |−⟩", component1: PLUS, component2: MINUS, weight: 0.5 },
];
