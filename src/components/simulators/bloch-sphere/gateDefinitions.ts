import { Matrix } from "@/lib/quantum/matrix";
import {
  HADAMARD,
  PAULI_X,
  PAULI_Y,
  PAULI_Z,
  rotationAboutAxis,
  S_GATE,
  T_GATE,
  type Axis3,
} from "@/lib/quantum/gates";

export type Gate = {
  id: string;
  matrix: Matrix;
  /** On the sphere the gate is a right-handed turn by `angle` about `axis`. */
  axis: Axis3;
  angle: number;
  /** The matrix is that turn times exp(i·phase), which the arrow cannot show. */
  phase: number;
  /** The axis in words. */
  about: string;
};

const X_AXIS = { x: 1, y: 0, z: 0 };
const Y_AXIS = { x: 0, y: 1, z: 0 };
const Z_AXIS = { x: 0, y: 0, z: 1 };

const fixed = (id: string, matrix: Matrix, axis: Axis3, angle: number, about: string): Gate => ({
  id,
  matrix,
  axis,
  angle,
  phase: angle / 2,
  about,
});

export const FIXED_GATES: readonly Gate[] = [
  fixed("X", PAULI_X, X_AXIS, Math.PI, "the x axis"),
  fixed("Y", PAULI_Y, Y_AXIS, Math.PI, "the y axis"),
  fixed("Z", PAULI_Z, Z_AXIS, Math.PI, "the z axis"),
  fixed("H", HADAMARD, { x: Math.SQRT1_2, y: 0, z: Math.SQRT1_2 }, Math.PI, "the axis halfway between x and z"),
  fixed("S", S_GATE, Z_AXIS, Math.PI / 2, "the z axis"),
  fixed("T", T_GATE, Z_AXIS, Math.PI / 4, "the z axis"),
];

export const ROTATION_AXES = [
  { id: "Rx", letter: "x", axis: X_AXIS },
  { id: "Ry", letter: "y", axis: Y_AXIS },
  { id: "Rz", letter: "z", axis: Z_AXIS },
] as const;

export type AxisLetter = (typeof ROTATION_AXES)[number]["letter"];

/** R_x, R_y or R_z by `angle`: the turn itself, with no extra phase. */
export function rotationGate(letter: AxisLetter, angle: number): Gate {
  const { axis } = ROTATION_AXES.find((r) => r.letter === letter)!;
  return { id: `R_${letter}`, matrix: rotationAboutAxis(axis, angle), axis, angle, phase: 0, about: `the ${letter} axis` };
}
