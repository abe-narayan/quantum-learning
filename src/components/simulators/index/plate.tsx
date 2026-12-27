/**
 * What /simulators shows: five groups of three, each a computed picture and one
 * line; the names are the registry's. The grouping is by what a reader sees, so it
 * differs from the registry's, but the group ids match, so old `#group` links land.
 */
import type { ComponentType, ReactNode } from "react";
import type { SimulatorId } from "@/lib/content/concepts";
import { GroverPicture, MaxCutPicture, PeriodPicture } from "./algorithmPictures";
import { CodePicture, DecayPicture, MixedPicture } from "./noisePictures";
import { BellPicture, CircuitPicture, TwoQubitPicture } from "./pairPictures";
import { AmplitudePicture, BlochPicture, ThreeViewsPicture } from "./qubitPictures";
import { OrbitalPicture, RabiPicture, WavePicture } from "./wavePictures";

type Item = { id: SimulatorId; line: ReactNode; Picture: ComponentType };
type Group = { id: string; also?: string; title: string; items: Item[] };

export const PLATE: Group[] = [
  {
    id: "single-qubit-fundamentals",
    title: "One qubit",
    items: [
      {
        id: "bloch-sphere",
        line: "A qubit you know completely is a point on a sphere, and every one-qubit gate turns it.",
        Picture: BlochPicture,
      },
      {
        id: "complex-amplitude-explorer",
        line: "An arrow with a length and a direction. The length squared is the probability.",
        Picture: AmplitudePicture,
      },
      {
        id: "compare-states-explorer",
        line: "One state as a point, as two complex numbers and as two probabilities.",
        Picture: ThreeViewsPicture,
      },
    ],
  },
  {
    id: "multi-qubit-entanglement",
    title: "Two qubits",
    items: [
      {
        id: "two-qubit-explorer",
        line: "Entangle two qubits, measure one, and see what that says about the other.",
        Picture: TwoQubitPicture,
      },
      {
        id: "circuit-builder",
        line: "Put gates on wires and step through the state after each one.",
        Picture: CircuitPicture,
      },
      {
        id: "chsh-bell-test",
        line: (
          <>
            Turn the detectors and push <i>S</i> past 2, the limit for answers each particle carries with it in advance.
          </>
        ),
        Picture: BellPicture,
      },
    ],
  },
  {
    id: "dynamics-and-noise",
    also: "atoms-and-orbitals",
    title: "Waves, atoms and pulses",
    items: [
      {
        id: "wavefunction-explorer",
        line: "Send a wave packet at a wall it does not have the energy to climb.",
        Picture: WavePicture,
      },
      {
        id: "hydrogen-orbital-explorer",
        line: "Where the electron is found, dot by dot, with the sign of the wavefunction.",
        Picture: OrbitalPicture,
      },
      {
        id: "rabi-explorer",
        line: (
          <>
            Drive a qubit and see why a detuned, <span className="whitespace-nowrap">off-frequency</span> pulse never
            fully flips it.
          </>
        ),
        Picture: RabiPicture,
      },
    ],
  },
  {
    id: "algorithms",
    title: "Algorithms",
    items: [
      {
        id: "grover-explorer",
        line: "Flip the marked amplitude, reflect all of them about the mean, repeat.",
        Picture: GroverPicture,
      },
      {
        id: "period-finding-explorer",
        line: "The heart of Shor’s algorithm: read a period from interference.",
        Picture: PeriodPicture,
      },
      {
        id: "qaoa-explorer",
        line: "Tune two angles so a quantum circuit favors good cuts of a graph.",
        Picture: MaxCutPicture,
      },
    ],
  },
  {
    id: "error-correction",
    title: "Noise and errors",
    items: [
      {
        id: "density-matrix-explorer",
        line: "A qubit you only partly know sits inside the sphere, not on it.",
        Picture: MixedPicture,
      },
      {
        id: "noise-explorer",
        line: "Apply noise step by step and see where each kind takes a qubit.",
        Picture: DecayPicture,
      },
      {
        id: "syndrome-explorer",
        line: "Find a flipped qubit with two parity checks, without reading the data.",
        Picture: CodePicture,
      },
    ],
  },
];
