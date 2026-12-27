/**
 * The numbers behind the fifteen pictures on /simulators, all computed with the
 * same code the simulators run. Server only, so none of it reaches the browser.
 */
import { exactTwoLevelTrajectory } from "@/lib/quantum/approximationMethods";
import { blochStateFromAngles, densityMatrixToBlochVector, stateToBlochVector } from "@/lib/quantum/bloch";
import { runInstructions, type GateInstruction } from "@/lib/quantum/circuitBuilder";
import { Complex } from "@/lib/quantum/complex";
import { chshValue, spinObservableInXZPlane } from "@/lib/quantum/chsh";
import { convexCombination, pureStateDensityMatrix, purity } from "@/lib/quantum/densityMatrix";
import { applyBitFlipError, encodeBitFlipCode, runBitFlipCorrectionCycle } from "@/lib/quantum/errorCorrection";
import { HADAMARD, applyCNOT, applySingleQubitGate, rotationAboutAxis } from "@/lib/quantum/gates";
import { groverDiffusion, uniformSuperposition } from "@/lib/quantum/grover";
import { amplitudeDampingChannel, applyKrausChannel, dephasingChannel } from "@/lib/quantum/openSystems";
import { applyPhaseOracle } from "@/lib/quantum/oracles";
import { expectedCutSize, qaoaCircuit, type Edge } from "@/lib/quantum/qaoa";
import { classicalOrder, periodFindingMeasurementDistribution } from "@/lib/quantum/shor";
import { StateVector } from "@/lib/quantum/state";
import { mulberry32 } from "@/lib/random";
import { radialNodePositions, radialR, realHarmonic } from "../hydrogen-orbital-explorer/hydrogen";
import { makeRun, measure, startState } from "../wavefunction-explorer/model";

const zero = StateVector.zero(1);
const plus = zero.applyMatrix(HADAMARD);

/** The Bloch vector during the half turn about (x+z)/√2 that the H gate makes from |0⟩. */
export function hadamardTurn(steps = 90) {
  const axis = { x: 1, y: 0, z: 1 };
  return Array.from({ length: steps + 1 }, (_, i) =>
    stateToBlochVector(zero.applyMatrix(rotationAboutAxis(axis, (Math.PI * i) / steps)))
  );
}

export const amplitude = new Complex(0.5, 0.5);

export function threeViewsState() {
  const state = blochStateFromAngles({ theta: Math.PI / 3, phi: Math.PI / 4 });
  const [alpha, beta] = state.amplitudes;
  return { bloch: stateToBlochVector(state), alpha, beta };
}

const hadamardFirst = applySingleQubitGate(StateVector.zero(2), HADAMARD, 0);
const bellState = applyCNOT(hadamardFirst, 0, 1);

export function twoQubitOutcomes() {
  return {
    product: applySingleQubitGate(hadamardFirst, HADAMARD, 1).probabilities(),
    bell: bellState.probabilities(),
  };
}

/** The basis states present before the circuit H, CNOT and after each gate. */
export function circuitSteps() {
  const gates: GateInstruction[] = [
    { gate: "H", targets: [0] },
    { gate: "CNOT", targets: [0, 1] },
  ];
  return [0, 1, 2].map((count) => {
    const state = runInstructions(2, gates.slice(0, count));
    return state.probabilities().flatMap((p, i) => (p > 1e-9 ? [state.basisLabel(i)] : []));
  });
}

/** S for Φ+ with a = 0°, a′ = 90°, b = θ, b′ = −θ. */
export function chshAt(degrees: number) {
  const theta = (degrees * Math.PI) / 180;
  return chshValue(pureStateDensityMatrix(bellState), {
    a: spinObservableInXZPlane(0),
    aPrime: spinObservableInXZPlane(Math.PI / 2),
    b: spinObservableInXZPlane(theta),
    bPrime: spinObservableInXZPlane(-theta),
  });
}

/* The run the Wavefunction simulator opens on. */
const barrier = startState("tunneling");
export const BARRIER = { halfWidth: barrier.params.barrierHalfWidth, height: barrier.params.barrierHeight };

/** The wave packet at the end of that run, after meeting the barrier, in natural units. */
export function scatteredPacket() {
  const run = makeRun(barrier);
  const psi = run.psi(run.last);
  const { density, near, far } = measure(psi, BARRIER.halfWidth);
  return { x: run.grid.x, dx: run.grid.dx, density, energy: run.energy(psi), back: near, through: far };
}

/** Positions sampled from |ψ(x, 0, z)|² of the 3p (m = 0) state, in Bohr radii. */
export function orbitalSlice(count: number) {
  const psi = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    return r ? radialR(3, 1, r) * realHarmonic("pz", x / r, 0, z / r) : 0;
  };
  let max = 0;
  for (let i = 1; i <= 400; i++) max = Math.max(max, psi(0, i / 20) ** 2);
  const random = mulberry32(7);
  const dots: { x: number; z: number; positive: boolean }[] = [];
  while (dots.length < count) {
    const x = (random() * 2 - 1) * 23;
    const z = (random() * 2 - 1) * 21;
    const value = psi(x, z);
    if (random() * max <= value * value) dots.push({ x, z, positive: value > 0 });
  }
  return { dots, node: radialNodePositions(3, 1)[0], psi };
}

/** Chance of |1⟩ against pulse length, at drive strength 1. */
export function rabiCurve(detuning: number): [number, number][] {
  return exactTwoLevelTrajectory(0, detuning, 1, Math.PI, 90).map(({ t, c }) => [t, c[1].magnitudeSquared()]);
}

export const GROVER_MARKED = 5;

export function groverRound() {
  const start = uniformSuperposition(3);
  const oracle = applyPhaseOracle(start, [GROVER_MARKED]);
  const real = (state: StateVector) => state.amplitudes.map((a) => a.re);
  return {
    start: real(start),
    oracle: real(oracle),
    reflect: real(groverDiffusion(oracle)),
    mean: real(oracle).reduce((sum, a) => sum + a, 0) / 8,
  };
}

/** Period finding for 2^x mod 21 with 7 counting qubits. */
export function periodFinding() {
  return {
    powers: Array.from({ length: 18 }, (_, x) => 2 ** x % 21),
    period: classicalOrder(2, 21),
    outcomes: periodFindingMeasurementDistribution(2, 21, 7),
  };
}

export const SQUARE: Edge[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
];

/** The average cut of one QAOA layer on the square graph. */
export function averageCut(gamma: number, beta: number) {
  return expectedCutSize(qaoaCircuit(4, SQUARE, [gamma], [beta]), SQUARE);
}

/** An equal mixture of |0⟩ and |+⟩ as a point of the Bloch ball. */
export function mixedPoint() {
  return densityMatrixToBlochVector(
    convexCombination([
      { probability: 0.5, density: pureStateDensityMatrix(zero) },
      { probability: 0.5, density: pureStateDensityMatrix(plus) },
    ])
  );
}

/** Purity of |+⟩ after 0, 1, 2, … noise steps of strength 0.15. */
export function purityUnderNoise(kind: "energy" | "phase", steps = 40) {
  const channel = kind === "energy" ? amplitudeDampingChannel(0.15) : dephasingChannel(0.15);
  let rho = pureStateDensityMatrix(plus);
  return Array.from({ length: steps + 1 }, () => {
    const value = purity(rho);
    rho = applyKrausChannel(rho, channel);
    return value;
  });
}

/** The two parity checks after a bit flip on the middle qubit; 1 means the check reads −1. */
export function middleFlipSyndrome() {
  const encoded = encodeBitFlipCode(new Complex(0.6), new Complex(0.8));
  return runBitFlipCorrectionCycle(applyBitFlipError(encoded, 1), [0, 0]).syndrome;
}
