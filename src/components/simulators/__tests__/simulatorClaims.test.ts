import { describe, expect, it, vi } from "vitest";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GroverExplorer } from "../grover-explorer/GroverExplorer";
import { PeriodFindingExplorer } from "../period-finding-explorer/PeriodFindingExplorer";
import { CircuitBuilder } from "../circuit-builder/CircuitBuilder";
import { parseLink as parseCircuit, run as runCircuit } from "../circuit-builder/model";
import { SyndromeExplorer } from "../syndrome-explorer/SyndromeExplorer";
import { ThreeComponentMixtureExplorer } from "../density-matrix-explorer/ThreeComponentMixtureExplorer";
import { NoiseExplorer } from "../noise-explorer/NoiseExplorer";
import { RabiExplorer } from "../rabi-explorer/RabiExplorer";
import { CHSHBellTestExplorer } from "../chsh-bell-test/CHSHBellTestExplorer";
import { DensityMatrixExplorer } from "../density-matrix-explorer/DensityMatrixExplorer";
import { syndromeNarration } from "../syndrome-explorer/narration";
import { chshSentence } from "../chsh-bell-test/narration";
import { estimateS, sendPairs } from "../chsh-bell-test/pairs";
import { rabiNarration } from "../rabi-explorer/narration";
import { blochVector, chanceOfOne, highestChance } from "../rabi-explorer/model";
import { narrate as narrateNoise } from "../noise-explorer/narration";
import { pathOf } from "../noise-explorer/model";
import { WavefunctionExplorer } from "../wavefunction-explorer/WavefunctionExplorer";
import { barrierPhase, narrate as narrateWave, percent } from "../wavefunction-explorer/narration";
import { makeRun, measure, momentumSpectrum, startState, type StartId } from "../wavefunction-explorer/model";
import { TwoQubitExplorer } from "../two-qubit-explorer/TwoQubitExplorer";
import { qubitMeasurementNarration } from "../two-qubit-explorer/narration";
import { BlochSphereExplorer } from "../bloch-sphere/BlochSphereExplorer";
import { narrate, prepare, pressMeasure } from "../bloch-sphere/qubit";
import { CompareStatesExplorer } from "../compare-states/CompareStatesExplorer";
import { ComplexAmplitudeExplorer } from "../complex-amplitude-explorer/ComplexAmplitudeExplorer";
import { oneAmplitudeWords, phaseWords } from "../complex-amplitude-explorer/narration";
import { HydrogenOrbitalExplorer } from "../hydrogen-orbital-explorer/HydrogenOrbitalExplorer";
import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { pureStateDensityMatrix, purity, vonNeumannEntropy, convexCombination } from "@/lib/quantum/densityMatrix";
import { blochStateFromAngles, densityMatrixToBlochVector, stateToBlochVector } from "@/lib/quantum/bloch";
import { applyKrausChannel, amplitudeDampingChannel, dephasingChannel } from "@/lib/quantum/openSystems";
import { reducedDensityMatrixQubit0, reducedDensityMatrixQubit1 } from "@/lib/quantum/partialTrace";
import { measureQubit } from "@/lib/quantum/measurement";
import { chshValue, spinObservableInXZPlane, CHSH_QUANTUM_BOUND, CHSH_CLASSICAL_BOUND } from "@/lib/quantum/chsh";
import { uniformSuperposition, groverIteration, optimalGroverIterations } from "@/lib/quantum/grover";
import { classicalOrder, periodFindingMeasurementDistribution } from "@/lib/quantum/shor";
import { qaoaCircuit, expectedCutSize, bruteForceMaxCut } from "@/lib/quantum/qaoa";
import { exactTwoLevelTrajectory } from "@/lib/quantum/approximationMethods";
import {
  encodeBitFlipCode,
  encodePhaseFlipCode,
  applyBitFlipErrors,
  applyPhaseFlipErrors,
  runBitFlipCorrectionCycle,
  runPhaseFlipCorrectionCycle,
} from "@/lib/quantum/errorCorrection";
import { QAOA_GRAPH_PRESETS } from "../qaoa-explorer/presets";
import { MIXTURE_PRESETS } from "../density-matrix-explorer/presets";
import { STATE_PRESETS } from "./statePresets";
import { coprimeBases } from "../period-finding-explorer/period";
import { mostProbableRadius, radialNodeCount, radialP } from "../hydrogen-orbital-explorer/hydrogen";

/**
 * One test per simulator, for the single physical claim a reader takes away
 * from driving it, checked against closed-form physics rather than against
 * the engine that computes what is on screen.
 *
 * Everything here is deliberately re-derived: Grover's sin²((2k+1)θ), the
 * Rabi ceiling 4V²/(Δ²+4V²), CHSH's cos(a−b) correlations for |Φ+⟩, the
 * repetition code's syndrome table. Comparing a simulator against the engine
 * it calls proves only that the call happened.
 */

const SQRT1_2 = Math.SQRT1_2;

function bellPhiPlus(): StateVector {
  return new StateVector([new Complex(SQRT1_2), Complex.ZERO, Complex.ZERO, new Complex(SQRT1_2)]);
}

describe("CHSH Bell test explorer", () => {
  /**
   * For |Φ+⟩ and A = cos(θ)Z + sin(θ)X, ⟨A⊗B⟩ = ½Tr(A Bᵀ) = cos(θ_A − θ_B).
   * Everything the instrument shows follows from that one identity, so it is
   * the thing to check, not the engine's own arithmetic.
   */
  const rho = pureStateDensityMatrix(bellPhiPlus());
  const sOf = (a: number, aPrime: number, b: number, bPrime: number) =>
    chshValue(rho, {
      a: spinObservableInXZPlane(a),
      aPrime: spinObservableInXZPlane(aPrime),
      b: spinObservableInXZPlane(b),
      bPrime: spinObservableInXZPlane(bPrime),
    });

  it("matches the closed-form correlation cos(a − b) across the dials' whole range", () => {
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI + (i / 24) * 2 * Math.PI;
      const aPrime = a + 1.1;
      const b = a - 0.7;
      const bPrime = a + 2.3;
      const closedForm =
        Math.cos(a - b) + Math.cos(a - bPrime) + Math.cos(aPrime - b) - Math.cos(aPrime - bPrime);
      expect(sOf(a, aPrime, b, bPrime)).toBeCloseTo(closedForm, 12);
    }
  });

  it("reaches exactly Tsirelson's bound at the quantum-optimal preset and exactly 2 at the all-zero preset", () => {
    expect(sOf(0, Math.PI / 2, Math.PI / 4, -Math.PI / 4)).toBeCloseTo(CHSH_QUANTUM_BOUND, 12);
    expect(sOf(0, 0, 0, 0)).toBeCloseTo(CHSH_CLASSICAL_BOUND, 12);
  });

  it("never exceeds Tsirelson's bound anywhere on the four dials", () => {
    for (let i = 0; i < 11; i++) {
      for (let j = 0; j < 11; j++) {
        for (let k = 0; k < 11; k++) {
          const a = -Math.PI + (i / 10) * 2 * Math.PI;
          const aPrime = -Math.PI + (j / 10) * 2 * Math.PI;
          const b = -Math.PI + (k / 10) * 2 * Math.PI;
          expect(Math.abs(sOf(a, aPrime, b, b + 1.9))).toBeLessThanOrEqual(CHSH_QUANTUM_BOUND + 1e-9);
        }
      }
    }
  });
});

describe("Grover explorer", () => {
  it("matches sin²((2k+1)θ) exactly at every qubit count and iteration the controls allow", () => {
    for (let n = 2; n <= 6; n++) {
      const dimension = 2 ** n;
      const theta = Math.asin(1 / Math.sqrt(dimension));
      for (let marked = 0; marked < dimension; marked++) {
        let state = uniformSuperposition(n);
        for (let k = 0; k <= 18; k++) {
          expect(state.probabilities()[marked]).toBeCloseTo(Math.sin((2 * k + 1) * theta) ** 2, 12);
          expect(state.norm()).toBeCloseTo(1, 12);
          state = groverIteration(state, [marked]);
        }
      }
    }
  });

  it("reports the textbook optimal iteration count, and P(marked) really does fall past it", () => {
    for (let n = 2; n <= 4; n++) {
      const dimension = 2 ** n;
      const optimal = optimalGroverIterations(n, 1);
      expect(optimal).toBe(Math.floor((Math.PI / 4) * Math.sqrt(dimension)));

      let state = uniformSuperposition(n);
      const history: number[] = [];
      for (let k = 0; k <= optimal + 1; k++) {
        history.push(state.probabilities()[dimension - 1]);
        state = groverIteration(state, [dimension - 1]);
      }
      // The Predict panel's whole question: one step past the optimum, does it climb or fall?
      expect(history[optimal + 1]).toBeLessThan(history[optimal]);
      // And the optimum is genuinely the best of the run.
      expect(Math.max(...history)).toBeCloseTo(history[optimal], 12);
    }
  });
});

describe("Period finding explorer", () => {
  it("puts every peak exactly on a multiple of 2^t / r whenever that is an integer", () => {
    for (const [N, a, xBits] of [
      [15, 7, 6],
      [15, 2, 4],
      [15, 4, 5],
      [21, 8, 5],
    ] as const) {
      const r = classicalOrder(a, N);
      const dimension = 2 ** xBits;
      const spacing = dimension / r;
      expect(Number.isInteger(spacing)).toBe(true);

      const distribution = periodFindingMeasurementDistribution(a, N, xBits);
      expect(distribution.reduce((sum, p) => sum + p, 0)).toBeCloseTo(1, 9);
      const peaks = distribution.map((p, i) => [i, p] as const).filter(([, p]) => p > 1e-9);
      expect(peaks).toHaveLength(r);
      for (const [index, probability] of peaks) {
        expect(index % spacing).toBe(0);
        expect(probability).toBeCloseTo(1 / r, 9);
      }
    }
  });

  it("offers only bases genuinely coprime to N, for every N the control exposes", () => {
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
    for (const N of [15, 21, 35]) {
      const bases = coprimeBases(N);
      expect(bases.length).toBeGreaterThan(0);
      for (const a of bases) {
        expect(gcd(a, N)).toBe(1);
        // classicalOrder throws for a non-coprime base, so this also proves
        // the readout can never be driven into that error.
        expect(classicalOrder(a, N)).toBeGreaterThan(0);
      }
    }
  });
});

describe("QAOA explorer", () => {
  it("never reports an approximation ratio above 1, on any graph, anywhere on the two sliders", () => {
    for (const preset of QAOA_GRAPH_PRESETS) {
      const trueMax = bruteForceMaxCut(preset.n, preset.edges);
      expect(trueMax).toBe(
        preset.id === "single-edge" ? 1 : preset.id === "triangle" ? 2 : 4
      );
      for (let i = 0; i <= 20; i++) {
        for (let j = 0; j <= 20; j++) {
          const gamma = (i / 20) * 2 * Math.PI;
          const beta = (j / 20) * Math.PI;
          const state = qaoaCircuit(preset.n, preset.edges, [gamma], [beta]);
          expect(state.norm()).toBeCloseTo(1, 9);
          const expected = expectedCutSize(state, preset.edges);
          expect(expected).toBeGreaterThanOrEqual(0);
          expect(expected).toBeLessThanOrEqual(trueMax + 1e-9);
        }
      }
    }
  });

  it("solves one edge and the triangle exactly at p=1, and stops at 3 of 4 on the square", () => {
    // The lesson says so, so it is checked by a dense sweep of the engine.
    const bestOf = (preset: (typeof QAOA_GRAPH_PRESETS)[number]) => {
      let best = 0;
      for (let i = 0; i <= 120; i++) {
        for (let j = 0; j <= 120; j++) {
          const cut = expectedCutSize(
            qaoaCircuit(preset.n, preset.edges, [(i / 120) * 2 * Math.PI], [(j / 120) * Math.PI]),
            preset.edges
          );
          if (cut > best) best = cut;
        }
      }
      return best;
    };
    const byId = Object.fromEntries(QAOA_GRAPH_PRESETS.map((p) => [p.id, p]));
    expect(bestOf(byId["single-edge"])).toBeCloseTo(1, 6);
    expect(bestOf(byId["triangle"])).toBeGreaterThan(2 - 1e-3);
    expect(bestOf(byId["square"])).toBeCloseTo(3, 6);
    expect(bestOf(byId["square"])).toBeLessThan(4 * 0.995);
  });
});

describe("Rabi explorer", () => {
  /**
   * H = [[0, V], [V, Δ]] has exact solution
   * P(1) = 4V²/(Δ²+4V²) · sin²(√(Δ²+4V²) t / 2),
   * which is both the ceiling the narration quotes and the Ω_eff the readout
   * prints. The RK4 trajectory is checked against that, not against itself.
   */
  it("matches the exact two-level solution at both ends of both sliders", () => {
    for (const driveStrength of [0.2, 1, 3]) {
      for (const detuning of [-4, -1.3, 0, 2.5, 4]) {
        const omegaEff = Math.sqrt(detuning * detuning + 4 * driveStrength * driveStrength);
        const ceiling = (4 * driveStrength * driveStrength) / (detuning * detuning + 4 * driveStrength * driveStrength);
        const tMax = (3 * 2 * Math.PI) / omegaEff;
        const trajectory = exactTwoLevelTrajectory(0, detuning, driveStrength, tMax, 240);

        for (const point of trajectory) {
          const p1 = point.c[1].magnitudeSquared();
          const p0 = point.c[0].magnitudeSquared();
          expect(p0 + p1).toBeCloseTo(1, 6);
          expect(p1).toBeCloseTo(ceiling * Math.sin((omegaEff * point.t) / 2) ** 2, 5);
          expect(p1).toBeLessThanOrEqual(ceiling + 1e-5);
        }

        // The window is three Ω_eff cycles, so sample 40 is at a peak.
        expect(trajectory[40].c[1].magnitudeSquared()).toBeCloseTo(ceiling, 5);
      }
    }
  });

  /* The explorer uses closed forms, and its Δ is drive minus qubit, so |1⟩
     sits at −Δ. The sphere's arrow has no overall phase to compare. */
  it("draws the chance and the Bloch arrow that the integrator gives", () => {
    for (const omega of [0.2, 1, 3]) {
      for (const detuning of [-4, -1.3, 0, 2.5, 4]) {
        for (const point of exactTwoLevelTrajectory(0, -detuning, omega, 6, 2400).filter((_, i) => i % 100 === 0)) {
          expect(chanceOfOne(point.t, omega, detuning)).toBeCloseTo(point.c[1].magnitudeSquared(), 5);
          const expected = stateToBlochVector(new StateVector([point.c[0], point.c[1]]));
          const [x, y, z] = blochVector(point.t, omega, detuning);
          expect(x).toBeCloseTo(expected.x, 5);
          expect(y).toBeCloseTo(expected.y, 5);
          expect(z).toBeCloseTo(expected.z, 5);
        }
        expect(highestChance(omega, detuning)).toBeCloseTo((4 * omega * omega) / (detuning * detuning + 4 * omega * omega), 12);
      }
    }
  });

  it("puts a full flip on resonance and never a full flip off it", () => {
    const onResonance = exactTwoLevelTrajectory(0, 0, 1, (3 * 2 * Math.PI) / 2, 240);
    expect(Math.max(...onResonance.map((p) => p.c[1].magnitudeSquared()))).toBeCloseTo(1, 5);

    const detuned = exactTwoLevelTrajectory(0, 2, 1, (3 * 2 * Math.PI) / Math.sqrt(8), 240);
    expect(Math.max(...detuned.map((p) => p.c[1].magnitudeSquared()))).toBeCloseTo(0.5, 5);
  });
});

describe("Density matrix explorer", () => {
  it("gives every preset the purity, entropy and Bloch length it should have", () => {
    const expected: Record<string, { purity: number; entropy: number; radius: number }> = {
      tilted: { purity: 0.64, entropy: 0.7873488522848819, radius: Math.sqrt(0.28) },
      "two-recipes": { purity: 0.625, entropy: 0.8112781244591328, radius: 0.5 },
      "mix-0-1": { purity: 0.5, entropy: 1, radius: 0 },
      "mix-plus-minus": { purity: 0.5, entropy: 1, radius: 0 },
    };
    for (const preset of MIXTURE_PRESETS) {
      const rho = convexCombination([
        { probability: preset.weight, density: pureStateDensityMatrix(blochStateFromAngles(preset.component1)) },
        { probability: 1 - preset.weight, density: pureStateDensityMatrix(blochStateFromAngles(preset.component2)) },
      ]);
      const vector = densityMatrixToBlochVector(rho);
      const target = expected[preset.id];
      expect(purity(rho), `${preset.id} purity`).toBeCloseTo(target.purity, 9);
      expect(vonNeumannEntropy(rho), `${preset.id} entropy`).toBeCloseTo(target.entropy, 9);
      expect(Math.hypot(vector.x, vector.y, vector.z), `${preset.id} |r|`).toBeCloseTo(target.radius, 9);
    }
  });

  it("puts two different recipes for I/2 at the same point, which is the panel's whole claim", () => {
    const zeroOne = MIXTURE_PRESETS.find((p) => p.id === "mix-0-1")!;
    const plusMinus = MIXTURE_PRESETS.find((p) => p.id === "mix-plus-minus")!;
    const build = (preset: typeof zeroOne) =>
      convexCombination([
        { probability: preset.weight, density: pureStateDensityMatrix(blochStateFromAngles(preset.component1)) },
        { probability: 1 - preset.weight, density: pureStateDensityMatrix(blochStateFromAngles(preset.component2)) },
      ]);
    expect(build(zeroOne).equals(build(plusMinus), 1e-12)).toBe(true);
  });
});

describe("Noise explorer", () => {
  /**
   * The simulator names where each channel is heading from the start state
   * alone, since 40 weak steps are nowhere near convergence. So the thing to
   * check is the actual fixed point, run far past what the instrument shows.
   */
  const settle = (angles: (typeof STATE_PRESETS)[number]["angles"], kraus: ReturnType<typeof dephasingChannel>) => {
    let rho = pureStateDensityMatrix(blochStateFromAngles(angles));
    for (let step = 0; step < 4000; step++) rho = applyKrausChannel(rho, kraus);
    return densityMatrixToBlochVector(rho);
  };

  it("sends every starting state to |0> under amplitude damping, pure again at the north pole", () => {
    for (const preset of STATE_PRESETS) {
      const vector = settle(preset.angles, amplitudeDampingChannel(0.15));
      expect(vector.x, `${preset.ket} x`).toBeCloseTo(0, 6);
      expect(vector.y, `${preset.ket} y`).toBeCloseTo(0, 6);
      expect(vector.z, `${preset.ket} z`).toBeCloseTo(1, 6);
    }
  });

  it("kills x and y and leaves z exactly where it started under dephasing", () => {
    for (const preset of STATE_PRESETS) {
      const start = densityMatrixToBlochVector(pureStateDensityMatrix(blochStateFromAngles(preset.angles)));
      const vector = settle(preset.angles, dephasingChannel(0.15));
      expect(vector.x, `${preset.ket} x`).toBeCloseTo(0, 9);
      expect(vector.y, `${preset.ket} y`).toBeCloseTo(0, 9);
      expect(vector.z, `${preset.ket} z`).toBeCloseTo(start.z, 12);
      // Which is the centre exactly for the four equator presets, and not for
      // the two poles: the distinction the Predict panel's options turn on.
      const startsOnEquator = Math.abs(Math.cos(preset.angles.theta)) < 1e-9;
      expect(Math.hypot(vector.x, vector.y, vector.z) < 1e-9, `${preset.ket} reaches the centre`).toBe(startsOnEquator);
    }
  });

  it("leaves the population split untouched under dephasing, which is the T2-versus-T1 distinction the control claims", () => {
    for (const preset of STATE_PRESETS) {
      const rho0 = pureStateDensityMatrix(blochStateFromAngles(preset.angles));
      let rho = rho0;
      for (let step = 0; step < 40; step++) rho = applyKrausChannel(rho, dephasingChannel(0.3));
      expect(rho.get(0, 0).re, `${preset.ket} P(0)`).toBeCloseTo(rho0.get(0, 0).re, 12);
      expect(rho.get(1, 1).re, `${preset.ket} P(1)`).toBeCloseTo(rho0.get(1, 1).re, 12);
    }
  });

  it("decays coherence by exactly (1 - lambda) per application, the law the T2 wiring depends on", () => {
    const lambda = 0.15;
    let rho = pureStateDensityMatrix(blochStateFromAngles({ theta: Math.PI / 2, phi: 0 }));
    for (let step = 1; step <= 20; step++) {
      rho = applyKrausChannel(rho, dephasingChannel(lambda));
      expect(rho.get(0, 1).magnitude()).toBeCloseTo(0.5 * (1 - lambda) ** step, 12);
    }
  });
});

describe("Two-qubit explorer", () => {
  it("gives each half of a Bell pair purity 0.5 and each half of a product state purity 1", () => {
    const bellPurities = [reducedDensityMatrixQubit0, reducedDensityMatrixQubit1].map((reduce) =>
      purity(reduce(pureStateDensityMatrix(bellPhiPlus())))
    );
    for (const value of bellPurities) expect(value).toBeCloseTo(0.5, 12);

    const plusPlus = new StateVector([0.5, 0.5, 0.5, 0.5].map((v) => new Complex(v)));
    const productPurities = [reducedDensityMatrixQubit0, reducedDensityMatrixQubit1].map((reduce) =>
      purity(reduce(pureStateDensityMatrix(plusPlus)))
    );
    for (const value of productPurities) expect(value).toBeCloseTo(1, 12);
  });

  it("makes measuring one half of a Bell pair fix the other, with the outcomes always agreeing", () => {
    for (const draw of [0.1, 0.9]) {
      const result = measureQubit(bellPhiPlus(), 0, draw);
      expect(result.probability).toBeCloseTo(0.5, 12);
      const probabilities = result.collapsed.probabilities();
      const pQubit1IsOne = probabilities.reduce((sum, p, index) => ((index & 1) === 1 ? sum + p : sum), 0);
      // Certain, and equal to qubit 0's outcome: the instrument's whole claim.
      expect(pQubit1IsOne).toBeCloseTo(result.outcome, 12);
    }
  });
});

describe("Bloch sphere explorer", () => {
  it("places every state preset where its ket says it is", () => {
    const expected: Record<string, [number, number, number]> = {
      "0": [0, 0, 1],
      "1": [0, 0, -1],
      "+": [1, 0, 0],
      "-": [-1, 0, 0],
      "+i": [0, 1, 0],
      "-i": [0, -1, 0],
    };
    for (const preset of STATE_PRESETS) {
      const rho = pureStateDensityMatrix(blochStateFromAngles(preset.angles));
      const vector = densityMatrixToBlochVector(rho);
      const [x, y, z] = expected[preset.id];
      expect(vector.x, `${preset.ket} x`).toBeCloseTo(x, 9);
      expect(vector.y, `${preset.ket} y`).toBeCloseTo(y, 9);
      expect(vector.z, `${preset.ket} z`).toBeCloseTo(z, 9);
    }
  });
});

describe("Syndrome explorer", () => {
  const ALPHA = new Complex(0.6);
  const BETA = new Complex(0.8);
  /** The deterministic ancilla draws the instrument itself passes in. */
  const DRAWS: [number, number] = [0.5, 0.5];

  it("names the flipped qubit for every single-qubit error, in both codes, and restores the logical state", () => {
    for (const mode of ["bit-flip", "phase-flip"] as const) {
      const encode = mode === "bit-flip" ? encodeBitFlipCode : encodePhaseFlipCode;
      const applyErrors = mode === "bit-flip" ? applyBitFlipErrors : applyPhaseFlipErrors;
      const runCycle = mode === "bit-flip" ? runBitFlipCorrectionCycle : runPhaseFlipCorrectionCycle;
      const clean = encode(ALPHA, BETA);

      // The parity-check table the decoder claims: q0 -> (1,0), q1 -> (1,1), q2 -> (0,1).
      const expectedSyndrome: Record<number, [0 | 1, 0 | 1]> = { 0: [1, 0], 1: [1, 1], 2: [0, 1] };
      for (const qubit of [0, 1, 2]) {
        const result = runCycle(applyErrors(clean, [qubit]), DRAWS);
        expect(result.syndrome, `${mode} q${qubit}`).toEqual(expectedSyndrome[qubit]);
        expect(result.correctedQubit).toBe(qubit);
        // Recovered exactly, up to the global phase a code cycle may introduce.
        const overlap = clean.innerProduct(result.corrected).magnitude();
        expect(overlap, `${mode} q${qubit} recovery`).toBeCloseTo(1, 9);
      }

      // No error at all: silent syndrome, untouched state.
      const undisturbed = runCycle(clean, DRAWS);
      expect(undisturbed.syndrome).toEqual([0, 0]);
      expect(undisturbed.correctedQubit).toBeNull();
      expect(clean.innerProduct(undisturbed.corrected).magnitude()).toBeCloseTo(1, 9);
    }
  });

  it("really does turn a weight-2 error into a logical flip, which is what the panel says happens", () => {
    const clean = encodeBitFlipCode(ALPHA, BETA);
    const flipped = encodeBitFlipCode(BETA, ALPHA); // the logically flipped codeword
    const result = runBitFlipCorrectionCycle(applyBitFlipErrors(clean, [0, 1]), DRAWS);
    expect(result.correctedQubit).toBe(2);
    expect(clean.innerProduct(result.corrected).magnitude()).toBeLessThan(0.99);
    expect(flipped.innerProduct(result.corrected).magnitude()).toBeCloseTo(1, 9);
  });

  it("leaves a weight-3 error completely invisible to the syndrome", () => {
    const clean = encodeBitFlipCode(ALPHA, BETA);
    const flipped = encodeBitFlipCode(BETA, ALPHA);
    const result = runBitFlipCorrectionCycle(applyBitFlipErrors(clean, [0, 1, 2]), DRAWS);
    expect(result.syndrome).toEqual([0, 0]);
    expect(result.correctedQubit).toBeNull();
    expect(flipped.innerProduct(result.corrected).magnitude()).toBeCloseTo(1, 9);
  });
});

describe("Hydrogen orbital explorer", () => {
  /**
   * The claim: the ground-state electron is most likely found at one Bohr
   * radius, and an orbital has n - l - 1 radial nodes. The node oracle is the
   * textbook R_nl written out by hand, not the module's Laguerre recurrence.
   */
  const R: Record<string, (r: number) => number> = {
    "1,0": (r) => 2 * Math.exp(-r),
    "2,0": (r) => (1 / (2 * Math.SQRT2)) * (2 - r) * Math.exp(-r / 2),
    "2,1": (r) => (1 / (2 * Math.sqrt(6))) * r * Math.exp(-r / 2),
    "3,0": (r) => (2 / (81 * Math.sqrt(3))) * (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3),
    "3,1": (r) => (8 / (27 * Math.sqrt(6))) * r * (1 - r / 6) * Math.exp(-r / 3),
    "3,2": (r) => (4 / (81 * Math.sqrt(30))) * r * r * Math.exp(-r / 3),
  };

  it("puts the most probable radius of 1s at one Bohr radius", () => {
    expect(mostProbableRadius(1, 0)).toBeCloseTo(1, 3);
    // The r^2 weighting is what moves the peak off r = 0, where |R|^2 itself is largest.
    expect(radialP(1, 0, 1)).toBeGreaterThan(radialP(1, 0, 0.5));
    expect(radialP(1, 0, 1)).toBeGreaterThan(radialP(1, 0, 1.5));
  });

  it("reports n - l - 1 radial nodes, the number of sign changes of R_nl, for every (n, l)", () => {
    for (const [key, radial] of Object.entries(R)) {
      const [n, l] = key.split(",").map(Number);
      let changes = 0;
      let previous = radial(0.005);
      for (let r = 0.015; r < 80; r += 0.01) {
        const value = radial(r);
        if (previous * value < 0) changes++;
        previous = value;
      }
      expect(radialNodeCount(n, l), `n=${n}, l=${l}`).toBe(changes);
    }
  });
});

/** The query string a rendered explorer reads in the block below. */
const url = vi.hoisted(() => ({ query: "" }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(url.query),
  usePathname: () => "/simulators",
  useRouter: () => ({ replace: () => {} }),
}));

/** What a reader can read on the instrument as it opens with `query` in the address bar. */
function screenText<P extends object>(component: ComponentType<P>, query = "", props = {} as P): string {
  url.query = query;
  return renderToStaticMarkup(createElement(component, props))
    .replace(/<annotation[\s\S]*?<\/annotation>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

describe("What the simulators print is true in the state on screen", () => {
  it("says Grover's probability rose when it rose and fell when it fell", () => {
    const at = (round: number) => screenText(GroverExplorer, `grover_n=3&grover_m=5&grover_i=${round}`);
    // N=8: 78.1, 94.5, 33.0, 1.2, 54.8, 100.0 percent over rounds 1 to 6.
    expect(at(3)).toContain("fell from 94.5% to 33.0%");
    expect(at(5)).toContain("rose from 1.2% to 54.8%");
    expect(at(4)).not.toMatch(/up from a/);
    expect(at(5)).not.toMatch(/is falling/);
    // N=4 holds at 25% from round 2 to round 3.
    expect(screenText(GroverExplorer, "grover_n=2&grover_m=0&grover_i=3")).toContain("stayed at 25.0%");
    expect(at(1)).not.toMatch(/other half of Shor/);
  });

  it("says what a period-finding outcome can and cannot tell, with real superscripts", () => {
    const at = (k: number) => screenText(PeriodFindingExplorer, `pf_n=21&pf_a=2&pf_t=6&pf_k=${k}`);
    // 11/64 cuts off at 1/6, and the order of 2 mod 21 is 6.
    expect(at(11)).toContain("That is the period");
    // Read out as plain text, the power must not run into its base as "26 mod 21".
    expect(at(11)).toContain("2 to the power 6 mod 21 = 1");
    // 32/64 is the peak 3 × 64/6, and 3/6 cancels to 1/2.
    expect(at(32)).toContain("The fraction 3/6 cancels to 1/2, which loses the denominator 6");
    // Nothing has been run yet, so the first thing to try is running it.
    expect(at(11)).toContain("Press Measure to run the circuit.");
    expect(at(0)).toContain("says nothing about r");
    // 3/64 is near no multiple of 64/6, and 5/64 cuts off at 1/12, where 2^12 = 1 mod 21.
    expect(at(3)).toContain("not the nearest outcome to any multiple of 64/6");
    expect(at(5)).toContain("a multiple of the period, 6");
    for (const k of [0, 3, 5, 11, 32]) expect(at(k)).not.toContain("2^");
    // In the exact case every outcome off the peaks has zero chance.
    expect(screenText(PeriodFindingExplorer, "pf_n=15&pf_a=7&pf_t=6&pf_k=5")).toContain("its chance is zero");
  });

  it("opens the Circuit Builder before its CNOT and does not say what the CNOT will do", () => {
    const text = screenText(CircuitBuilder);
    expect(text).toContain("After H on q0, measuring every qubit would give 00 or 10, 50% each.");
    expect(text).toContain("Press Step to run CNOT from q0 to q1.");
    expect(text).not.toMatch(/left q0 and q1 entangled|00 or 11/);
  });

  it("opens the syndrome instrument with no error, so no answer is already printed", () => {
    for (const mode of ["bit-flip", "phase-flip"] as const) {
      const text = screenText(SyndromeExplorer, "", { mode });
      expect(text).toContain("Both checks read 0, so the decoder leaves the qubits alone.");
      expect(text).toContain("Correctionnone");
      expect(text).not.toMatch(/reads 1|apply [XZ]|points to qubit|logical/);
    }
  });

  it("calls two Z errors on the phase-flip code a logical bit flip, because the stored 0 and 1 trade places", () => {
    const clean = encodePhaseFlipCode(new Complex(0.6), new Complex(0.8));
    const swapped = encodePhaseFlipCode(new Complex(0.8), new Complex(0.6));
    const { corrected } = runPhaseFlipCorrectionCycle(applyPhaseFlipErrors(clean, [0, 1]), [0.5, 0.5]);
    expect(swapped.innerProduct(corrected).magnitude()).toBeCloseTo(1, 9);
    expect(clean.innerProduct(corrected).magnitude()).toBeLessThan(0.99);

    const text = screenText(SyndromeExplorer, "syn_pf=0,1", { mode: "phase-flip" as const });
    expect(text).toContain("Stored qubitlogical bit flip");
    expect(text).not.toContain("logical phase flip");
    // The amplitudes have changed places between |+++⟩ and |−−−⟩.
    expect(text).toContain("After correction0.6 |−−−⟩ + 0.8 |+++⟩");
  });

  it("writes out the syndrome, the correction and the state that the engine computes", () => {
    const text = screenText(SyndromeExplorer, "syn_bf=1");
    expect(text).toContain("Syndrome(1, 1)");
    expect(text).toContain("CorrectionX on qubit 1");
    expect(text).toContain("Stored qubitrecovered");
    expect(text).toContain("After the errors0.6 |010⟩ + 0.8 |101⟩");
    expect(text).toContain("After correction0.6 |000⟩ + 0.8 |111⟩");
  });

  it("opens an old link to the two side-by-side codes on the setup that holds the errors", () => {
    const text = screenText(SyndromeExplorer, "syn_bf=none&syn_pf=2");
    expect(text).toContain("CorrectionZ on qubit 2");
    expect(text).toContain("X0X1");
  });

  it("does not report a decay that has not happened, or a phase that a pole never had", () => {
    expect(screenText(NoiseExplorer, "noise_preset=%2B&noise_channel=amplitude-damping&noise_strength=0.01")).not.toMatch(
      /nearly fully decayed|all but/
    );
    expect(screenText(NoiseExplorer, "noise_preset=0&noise_channel=dephasing&noise_strength=0.15")).not.toMatch(
      /randomizing away|x and y are at/
    );
  });

  it("draws the purity curve and the path only as far as the reader has stepped", () => {
    url.query = "";
    const markup = renderToStaticMarkup(createElement(NoiseExplorer));
    const curve = /data-curve="purity">[\s\S]*?<path d="([^"]*)"/.exec(markup)?.[1] ?? "";
    // Four steps from the start: the starting point and four segments.
    expect(curve.match(/L/g)).toHaveLength(4);
    const path = /data-path="state"><polyline points="([^"]*)"/.exec(markup)?.[1] ?? "";
    expect(path.split(" ")).toHaveLength(5);
    expect(screenText(NoiseExplorer)).not.toMatch(/nearly hits 1|most fragile|Dephasing does not\.|fixed point/);
  });

  it("never quotes a ceiling of 100% for a detuned drive", () => {
    const text = screenText(RabiExplorer, "rabi_v=3&rabi_d=0.1");
    expect(text).toContain("99.97%");
    expect(text).not.toMatch(/past 100%/);
  });

  it("opens the Bell test without printing the largest S, and states what the limit 2 assumes once", () => {
    const text = screenText(CHSHBellTestExplorer);
    expect(text).not.toMatch(/2\.8[23]/);
    expect(text.match(/assumes three things/g)).toHaveLength(1);
  });

  it("does not say every mixture is secretly one of its two states", () => {
    const text = screenText(DensityMatrixExplorer);
    expect(text).not.toMatch(/The qubit really is one of them/);
    expect(text).not.toMatch(/pulls a pure state toward the center|rather than jumping/);
  });

  // The states below are only reached by clicking, so their sentences are checked at the source.

  it("names the syndrome decoder's gate, and calls two or three errors a logical bit flip", () => {
    for (const mode of ["bit-flip", "phase-flip"] as const) {
      const said = (errors: number[], correctedQubit: number | null) =>
        syndromeNarration({ mode, errors, correctedQubit });
      const gate = mode === "bit-flip" ? "X" : "Z";
      expect(said([2], 2)).toContain(`applies ${gate} there`);
      expect(said([0, 1], 2)).toContain(`applies ${gate} to it`);
      expect(said([0, 1], 2)).toContain("logical bit flip");
      expect(said([0, 1, 2], null)).toContain("logical bit flip");
      expect(said([2], 2)).not.toContain("logical");
    }
  });

  it("stops describing a Bell circuit once the circuit is empty", () => {
    const text = screenText(CircuitBuilder, "qc_n=2&qc=none");
    expect(text).toContain("With no gates, the whole amplitude sits on |00⟩.");
    expect(text).not.toMatch(/Press Step|State after step/);
  });

  it("states the CHSH limit on the size of S when S is negative", () => {
    expect(chshSentence(-2 * Math.SQRT2, 0, null)).toContain("S = \u22122.828, whose size is above the classical limit");
  });

  it("says a run is past the limit of 2 only when it clears it by two standard errors", () => {
    expect(chshSentence(2.0000000000000004, 0, null)).toContain("exactly the classical limit");
    expect(chshSentence(2, 400, { value: 2.15, error: 0.1 })).not.toContain("past the limit");
    expect(chshSentence(2, 400, { value: 2, error: 0 })).not.toContain("past the limit");
    expect(chshSentence(2.828, 400, { value: -2.71, error: 0.07 })).toContain("past the limit of 2 by more than 10");
    expect(chshSentence(2.828, 12, { value: 4, error: 0.7 })).not.toContain("past the limit");
  });

  /* |\u03a6+\u27e9 gives E = cos(a \u2212 b), so at a = 0, a\u2032 = 90\u00b0, b = \u00b145\u00b0 the four are \u00b11/\u221a2. */
  it("sends Bell pairs whose counted S comes to 2\u221a2 at the standard angles, within its scatter", () => {
    const c = SQRT1_2;
    for (const seed of [1, 2, 3, 4, 5]) {
      const run = sendPairs([c, c, c, -c], seed);
      const { pairs, tally } = run[run.length - 1];
      expect(pairs).toBe(10_000);
      expect(tally.reduce((n, row) => n + row.same + row.different, 0)).toBe(10_000);
      const { value, error } = estimateS(tally)!;
      expect(error).toBeGreaterThan(0.02);
      expect(error).toBeLessThan(0.04);
      expect(Math.abs(value - 2 * Math.SQRT2)).toBeLessThan(4 * error);
    }
  });

  it("marks the quantum limit on the Bell test only once the settings are past 2", () => {
    expect(screenText(CHSHBellTestExplorer)).not.toContain("2√2");
    // The standard angles, where the predicted S is 2√2.
    expect(screenText(CHSHBellTestExplorer, "chsh=0,1.570796,0.785398,-0.785398")).toContain("2√2 quantum");
  });

  it("counts S = 2 exactly when all four settings are the same, and no S before all four have pairs", () => {
    const run = sendPairs([1, 1, 1, 1], 1);
    const { value, error } = estimateS(run[run.length - 1].tally)!;
    expect(value).toBe(2);
    expect(error).toBeLessThan(0.005);
    expect(estimateS(run[0].tally)).toBeNull();
  });

  it("calls only the first full transfer a π pulse", () => {
    // V = 1 on resonance: the drive first completes at t = π/2 and again at 3π/2.
    expect(rabiNarration(Math.PI / 2, 1, 0)).toContain("call it a π pulse");
    expect(rabiNarration((3 * Math.PI) / 2, 1, 0)).toContain("3 π pulses back to back");
  });

  it("counts one step as one, and keeps the destination until the arrow is there", () => {
    const path = pathOf("dephasing", 0.15, Math.PI / 2, 0);
    const state = { channel: "dephasing", p: 0.15, step: 1, theta: 90, start: path[0], now: path[1] } as const;
    const text = narrateNoise(state).sentence;
    expect(text).toContain("After 1 step ");
    expect(text).not.toMatch(/z axis|center|all but/);
  });
});

/** A wavefunction setup at one frame, and what is printed under it there. */
function waveAt(id: StartId, frame: number, over: Record<string, number> = {}) {
  const state = startState(id);
  Object.assign(state.params, over);
  const run = makeRun(state);
  const at = Math.min(frame, run.last);
  const psi = run.psi(at);
  const stats = measure(psi, state.params.barrierHalfWidth ?? 0);
  const meanMomentum = momentumSpectrum(psi).mean;
  const words = narrateWave({ state, view: "density", start: at === 0, end: at === run.last, play: "Play", ...stats, meanMomentum });
  return { run, psi, stats, meanMomentum, text: `${words.sentence} ${words.tryThis}` };
}

describe("What the wave and state simulators print is true in the state on screen", () => {
  it("never says a confined state spreads for good", () => {
    for (const id of ["superposition", "harmonic-superposition", "infinite-well-ground", "harmonic-ground"] as const) {
      for (const frame of [0, 60]) expect(waveAt(id, frame).text, id).not.toMatch(/spreads|spreading|(hill|packet) gets wider/);
    }
    expect(waveAt("superposition", 0).text).toMatch(/Levels 1 and 2/);
    expect(waveAt("harmonic-superposition", 0).text).toContain("2π/ω");
  });

  it("follows a packet at a barrier from short of it, to inside it, to wherever it ends up", () => {
    // A wide barrier already overlaps the packet's far tail at t = 0.
    expect(waveAt("tunneling", 0, { barrierHalfWidth: 3 }).text).toContain("too little to get over");
    expect(waveAt("tunneling", 120).text).toContain("inside the barrier right now");
    expect(waveAt("tunneling", 1e6).text).toContain("19.9% of the wave got through and 80.1% came back");
    // Lowering the barrier to the ball's energy would let most through over the top.
    expect(waveAt("tunneling", 1e6).text).toContain("Make the barrier thinner");
    expect(waveAt("tunneling", 500, { momentum: 6, barrierHeight: 0.5 }).text).toMatch(/Almost all of the wave/);
  });

  it("gives the final split after a wide barrier or a slow packet, not a passing one", () => {
    const wide = waveAt("tunneling", 1e6, { barrierHalfWidth: 3 });
    expect(wide.text).toContain("0.08% of the wave got through and 99.8% came back");
    const slow = waveAt("tunneling", 1e6, { momentum: 1, barrierHeight: 0.5, barrierHalfWidth: 0.25 });
    expect(slow.text).toContain("93.5% of the wave got through");
    expect(`${wide.text} ${slow.text}`).not.toContain("right now");
  }, 60_000);

  it("says what is still inside when a run ends before the barrier has emptied", () => {
    const { stats, text } = waveAt("tunneling", 1e6, { momentum: 4, barrierHeight: 8, barrierHalfWidth: 3 });
    expect(1 - stats.near - stats.far).toBeGreaterThan(1e-3);
    expect(text).toContain(`${percent(1 - stats.near - stats.far)} of the wave is still inside the barrier`);
  }, 60_000);

  it("names the button the reader has, and calls equal energies neither too little nor enough", () => {
    const state = { ...startState("tunneling") };
    state.params.barrierHeight = 2;
    const words = narrateWave({ state, view: "density", start: true, end: false, play: "Advance", mean: -10, spread: 2, near: 1, far: 0, meanMomentum: 2 });
    expect(words.sentence).toContain("only just enough to reach the top");
    expect(words.tryThis).toContain("Press Advance");
    expect(words.tryThis).not.toContain("Press Play");
  });

  it("does not say a totally reflected packet has yet to reach the barrier", () => {
    const { stats, meanMomentum, text } = waveAt("tunneling", 1e6, { barrierHeight: 8, barrierHalfWidth: 1 });
    expect(barrierPhase({ ...stats, meanMomentum })).toBe("settled");
    expect(text).toContain("Practically none of the wave got through");
  });

  it("describes each wavefunction setup as its sliders leave it", () => {
    // n counts from 0 on the oscillator and from 1 in the well.
    expect(screenText(WavefunctionExplorer, "wave_preset=harmonic-ground")).toContain("level n = 0, the ground state");
    expect(screenText(WavefunctionExplorer, "wave_preset=harmonic-excited")).not.toContain("the ground state");
    expect(screenText(WavefunctionExplorer, "wave_preset=infinite-well-ground")).toContain("level n = 1, the ground state");
    expect(screenText(WavefunctionExplorer, "wave_preset=tunneling")).not.toMatch(/negative momentum|enough to get over/);
  });

  it("describes a measured pair without suggesting that anything travelled", () => {
    const bell = bellPhiPlus();
    const first = measureQubit(bell, 0, 0.1);
    const text = qubitMeasurementNarration(bell, first);
    expect(text).not.toMatch(/instantaneous/);
    expect(text).toContain("Qubit 1 is now certain to read 0");
    expect(text).toContain("No signal was sent to qubit 1");

    const again = qubitMeasurementNarration(first.collapsed, measureQubit(first.collapsed, 0, 0.9));
    expect(again).toContain("already certain");
    expect(again).not.toMatch(/collapsed/);

    const plusPlus = new StateVector([0.5, 0.5, 0.5, 0.5].map((v) => new Complex(v)));
    expect(qubitMeasurementNarration(plusPlus, measureQubit(plusPlus, 1, 0.1))).toContain("Qubit 0 was independent");

    // (|0+> + |1->)/√2 is entangled, yet measuring q0 leaves q1 a coin flip.
    const rotated = new StateVector([0.5, 0.5, 0.5, -0.5].map((v) => new Complex(v)));
    const partner = qubitMeasurementNarration(rotated, measureQubit(rotated, 0, 0.1));
    expect(partner).toContain("chance that qubit 1 reads 1 is now 50%");
    expect(partner).not.toContain("now certain");

    expect(screenText(TwoQubitExplorer)).not.toMatch(/no classical coin pair|Measure one and the other/);
  });

  it("does not say the arrow jumped when the outcome was certain", () => {
    const measured = (theta: number) =>
      narrate(pressMeasure(prepare(blochStateFromAngles({ theta, phi: 0 })), 0.1)).sentence;
    expect(measured(0)).toContain("already pointed at |0⟩");
    expect(measured(0)).not.toMatch(/jumped|random/);
    expect(measured(Math.PI)).toContain("already pointed at |1⟩");
    expect(measured(Math.PI / 2)).toContain("jumped");

    const text = screenText(BlochSphereExplorer);
    expect(text).not.toMatch(/the one thing a qubit shares|but not exactly 50|only discontinuous jump/);
  });

  it("does not say all three views move when the phase does not move the bars", () => {
    for (const query of ["", "cs_theta=0&cs_phi=0"]) {
      expect(screenText(CompareStatesExplorer, query)).not.toMatch(
        /watch every panel move together|moves all three together|the same slider|arrows in the complex plane/
      );
    }
  });

  it("describes only the bars and sliders the chosen two-amplitude reading has", () => {
    for (const variant of ["basis-change", "global-vs-relative"] as const) {
      const text = screenText(ComplexAmplitudeExplorer, "amp_mode=two", { twoAmplitudeVariant: variant });
      expect(text, variant).not.toMatch(/Quantum|Classical/);
    }
    // Opposite arrows of equal length cancel; in step they give twice the sum of the probabilities.
    const sum = (bphase: string) => screenText(ComplexAmplitudeExplorer, `amp_mode=two&amp_mag=0.707&amp_bphase=${bphase}`);
    expect(sum("3.142")).toContain("gives 0.00, less than the 1.00");
    expect(sum("0")).toContain("gives 2.00, more than the 1.00");
  });

  it("writes the d orbitals as a reader would, not as code", () => {
    expect(screenText(HydrogenOrbitalExplorer)).not.toContain("3d_");
  });

  it("says a level of the well never changes only because it does not", () => {
    // Narrow well, high level: the case a finite wall would have let wobble.
    const { run, text } = waveAt("infinite-well-excited", 40, { halfWidth: 2, n: 4 });
    const before = run.psi(0).probabilityDensity();
    const moved = Math.max(...run.psi(97).probabilityDensity().map((p, i) => Math.abs(p - before[i])));
    expect(moved).toBeLessThan(1e-12);
    expect(text).toContain("its probability never changes");
  });

  it("says which way a negative momentum goes, only where the slider has one", () => {
    expect(screenText(WavefunctionExplorer, "wave_preset=free-gaussian")).toContain("negative momentum sends it left");
  });

  it("says certain, not about 100%, for a state sitting on a pole", () => {
    expect(screenText(CompareStatesExplorer, "cs_theta=0&cs_phi=1")).toContain("gives 0 every time");
    expect(screenText(CompareStatesExplorer, "cs_theta=3.142&cs_phi=1")).toContain("gives 1 every time");
    // At the poles one amplitude has no length, so no advice to turn it.
    for (const query of ["cs_theta=0&cs_phi=1", "cs_theta=3.142&cs_phi=1"]) {
      expect(screenText(CompareStatesExplorer, query)).not.toContain("around its dial");
    }
  });

  it("keeps the relative phase of a shared link after the global phase has been turned", () => {
    // γ = 120°, δ = 120°, so β's own phase is 240°.
    const text = screenText(ComplexAmplitudeExplorer, "amp_mode=two&amp_mag=0.707&amp_aphase=2.094&amp_bphase=4.189", {
      twoAmplitudeVariant: "global-vs-relative" as const,
    });
    expect(text).toContain("Relative phase δ120°");
  });

  it("never prints a probability above 1, even from a link with a longer arrow", () => {
    const text = screenText(ComplexAmplitudeExplorer, "amp_mode=single&amp_re=1.2&amp_im=0.5");
    expect(text).toContain("The outcome it belongs to has probability 100%.");
  });

  it("says nothing about direction for an arrow of no length", () => {
    expect(oneAmplitudeWords(new Complex(0, 0)).sentence).not.toContain("°");
    expect(phaseWords(new Complex(1, 0), new Complex(0, 0), 0, 1).sentence).toContain("no relative phase");
  });
});

describe("Retest of the circuit and protocol simulators' sentences", () => {
  it("never prints a Grover chance that is not zero as 0%, or lets the oracle change it", () => {
    // N=64 after 12 rounds: sin²(25θ) is 0.00007.
    const text = screenText(GroverExplorer, "grover_n=6&grover_m=5&grover_i=12");
    expect(text).toContain("&lt;0.1%");
    // The axis ticks, 0% 50% 100%, are not chances.
    expect(text.replaceAll("0%50%100%", "")).not.toMatch(/(^|[^0-9])0(\.0)?%/);
    expect(screenText(GroverExplorer, "grover_n=3&grover_m=5&grover_i=1&grover_h=1")).toContain("still 78.1%");
  });

  it("does not call a Rabi reading the limit while it still has further to go", () => {
    // At Ω = 3 and Δ = 0.1 the chance is 99.48% at t = 0.5 and peaks, at 99.97%, at t = π/(2Ω_R).
    const peak = Math.PI / 2 / Math.hypot(3, 0.05);
    expect(rabiNarration(0.5, 3, 0.1)).not.toContain("as far as it goes");
    expect(rabiNarration(peak, 3, 0.1)).toContain("as far as it goes");
    expect(rabiNarration(peak, 3, 0.01)).not.toMatch(/100(\.00)?%/);
  });

  it("does not call a very short Rabi pulse a number of π pulses", () => {
    expect(rabiNarration(0.01, 0.2, 0)).not.toContain("π pulse");
    expect(rabiNarration(0.01, 0.2, 0)).toContain("read 0");
    expect(rabiNarration((2 * Math.PI) / 2, 1, 0)).toContain("2 π pulses back to back");
  });

  it("does not call two chances the same because they print the same", () => {
    // Ω = 0.2 and Δ = 4: 0.55% at t = 1.98 and 0.99% at the peak both print as "1%".
    expect(rabiNarration(1.98, 0.2, 4)).not.toContain("as far as it goes");
  });

  it("does not answer the Rabi question in the prose around it", () => {
    expect(screenText(RabiExplorer)).not.toMatch(
      /with the size of the detuning|bigger Δ lowers|less of the qubit ever|more of the qubit get across/
    );
  });

  it("gives 1 bit only to the two-state mix that has it", () => {
    const half = (theta: number) =>
      convexCombination([
        { probability: 0.5, density: pureStateDensityMatrix(blochStateFromAngles({ theta: 0, phi: 0 })) },
        { probability: 0.5, density: pureStateDensityMatrix(blochStateFromAngles({ theta, phi: 0 })) },
      ]);
    expect(vonNeumannEntropy(half(Math.PI))).toBeCloseTo(1, 9);
    expect(vonNeumannEntropy(half(Math.PI / 2))).toBeLessThan(0.7);
    expect(screenText(ThreeComponentMixtureExplorer)).not.toContain("50/50 mix of two states");
  });

  it("does not put a slightly off-center state at the exact center", () => {
    const text = screenText(NoiseExplorer, "noise_preset=1&noise_channel=amplitude-damping&noise_strength=0.15&noise_steps=4");
    expect(text).not.toContain("exact center");
    expect(text).not.toMatch(/decay toward the channel.s fixed point/);
  });
});

describe("What the simulators say about why", () => {
  it("finishes Shor's algorithm only where the period gives factors", () => {
    const at = (a: number, N: number, k: number) =>
      screenText(PeriodFindingExplorer, `pf_n=${N}&pf_a=${a}&pf_t=6&pf_k=${k}`);
    const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
    // The four setups, each read at the first peak above zero.
    for (const [a, N, k] of [[7, 15, 16], [8, 35, 16], [2, 21, 11], [2, 35, 5]]) {
      const half = a ** (classicalOrder(a, N) / 2) % N;
      const [p, q] = [gcd(half - 1, N), gcd(half + 1, N)];
      expect(p * q).toBe(N);
      expect(at(a, N, k)).toContain(`gcd(${half} − 1, ${N}) = ${p}, gcd(${half} + 1, ${N}) = ${q}.`);
    }
    // An odd period (4 mod 21), and a^(r/2) = −1 (14 mod 15).
    for (const [a, N, k] of [[4, 21, 21], [14, 15, 32]]) {
      expect(at(a, N, k)).toContain("That is the period");
      expect(at(a, N, k)).toContain("This base gives no factors");
    }
  });

  it("explains a fall in Grover's chance, and only a fall", () => {
    const at = (round: number) => screenText(GroverExplorer, `grover_n=3&grover_m=5&grover_i=${round}`);
    expect(at(3)).toContain("it can turn past |101⟩ and away again");
    expect(at(5)).not.toContain("turn past");
  });

  it("offers the two H gates that show what a Z did to the Bell pair", () => {
    const chances = (gates: string) => {
      const circuit = parseCircuit(new URLSearchParams(`qc_n=2&qc=${gates}`))!;
      const { states } = runCircuit(2, circuit.gates);
      return states[states.length - 1].probabilities().map((p) => Math.round(100 * p));
    };
    expect(chances("H-0_CNOT-0-1_H-0_H-1")).toEqual([50, 0, 0, 50]);
    expect(chances("H-0_CNOT-0-1_Z-0_H-0_H-1")).toEqual([0, 50, 50, 0]);

    const said = (gates: string) => screenText(CircuitBuilder, `qc_n=2&qc=${gates}`);
    expect(said("H-0_CNOT-0-1_Z-0")).toContain("Now add H on q0 and on q1.");
    expect(said("H-0_CNOT-0-1_Z-1_H-1")).toContain("Now add H on q0.");
    expect(said("H-0_CNOT-0-1_Z-0_H-0_H-1")).not.toContain("Now add H");
  });

  it("names the errors each three-qubit code cannot see", () => {
    const [a, b] = [new Complex(0.6), new Complex(0.8)];
    for (const qubit of [0, 1, 2]) {
      expect(runBitFlipCorrectionCycle(applyPhaseFlipErrors(encodeBitFlipCode(a, b), [qubit]), [0.5, 0.5]).syndrome).toEqual([0, 0]);
      expect(runPhaseFlipCorrectionCycle(applyBitFlipErrors(encodePhaseFlipCode(a, b), [qubit]), [0.5, 0.5]).syndrome).toEqual([0, 0]);
    }
    expect(screenText(SyndromeExplorer)).toContain("catches X errors only: a Z error would pass both checks unseen");
    expect(screenText(SyndromeExplorer, "", { mode: "phase-flip" as const })).toContain(
      "catches Z errors only: an X error would pass both checks unseen"
    );
  });

  it("compares a run past 2 with settled answers only where the prediction is past 2 too", () => {
    const run = { value: 2.71, error: 0.07 };
    expect(chshSentence(2.828, 400, run)).toContain("would average no more than 2");
    // A negative S is under 2 already, so the bound named is the lower one.
    expect(chshSentence(-2.828, 400, { value: -2.71, error: 0.07 })).toContain("would average no less than −2");
    expect(chshSentence(2, 400, run)).not.toContain("settled at the source");
  });

  it("has two tall momentum peaks at every excited level of the well", () => {
    for (const n of [2, 3, 4]) {
      const { points } = momentumSpectrum(waveAt("infinite-well-excited", 0, { n }).psi, true);
      const top = Math.max(...points.map(([, p]) => p));
      const tall = points.filter(
        ([, p], i) => p > top / 2 && p > (points[i - 1]?.[1] ?? 0) && p >= (points[i + 1]?.[1] ?? 0)
      );
      expect(tall.map(([k]) => Math.sign(k)), `n=${n}`).toEqual([-1, 1]);
    }
  });
});
