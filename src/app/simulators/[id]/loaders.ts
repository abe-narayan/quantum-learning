import type { ComponentType } from "react";
import type { SimulatorId } from "@/lib/content/concepts";

/** The component behind each simulator page. It lives here and not in the
 *  registry because the root layout reads the registry for its counts, and
 *  importing 15 simulators from there makes every page depend on all of them. */
export const SIMULATOR_LOADERS: Record<SimulatorId, () => Promise<ComponentType>> = {
  "bloch-sphere": () => import("@/components/simulators/bloch-sphere/LazyBlochSphereExplorer").then( (m) => m.LazyBlochSphereExplorer ),
  "complex-amplitude-explorer": () => import("@/components/simulators/complex-amplitude-explorer/LazyComplexAmplitudeExplorer").then( (m) => m.LazyComplexAmplitudeExplorer ),
  "compare-states-explorer": () => import("@/components/simulators/compare-states/LazyCompareStatesExplorer").then( (m) => m.LazyCompareStatesExplorer ),
  "density-matrix-explorer": () => import("@/components/simulators/density-matrix-explorer/LazyDensityMatrixExplorer").then( (m) => m.LazyDensityMatrixExplorer ),
  "two-qubit-explorer": () => import("@/components/simulators/two-qubit-explorer/LazyTwoQubitExplorer").then((m) => m.LazyTwoQubitExplorer),
  "circuit-builder": () => import("@/components/simulators/circuit-builder/LazyCircuitBuilder").then((m) => m.LazyCircuitBuilder),
  "chsh-bell-test": () => import("@/components/simulators/chsh-bell-test/LazyCHSHBellTestExplorer").then( (m) => m.LazyCHSHBellTestExplorer ),
  "rabi-explorer": () => import("@/components/simulators/rabi-explorer/LazyRabiExplorer").then((m) => m.LazyRabiExplorer),
  "noise-explorer": () => import("@/components/simulators/noise-explorer/LazyNoiseExplorer").then((m) => m.LazyNoiseExplorer),
  "wavefunction-explorer": () => import("@/components/simulators/wavefunction-explorer/LazyWavefunctionExplorer").then( (m) => m.LazyWavefunctionExplorer ),
  "hydrogen-orbital-explorer": () => import("@/components/simulators/hydrogen-orbital-explorer/LazyHydrogenOrbitalExplorer").then( (m) => m.LazyHydrogenOrbitalExplorer ),
  "grover-explorer": () => import("@/components/simulators/grover-explorer/LazyGroverExplorer").then((m) => m.LazyGroverExplorer),
  "period-finding-explorer": () => import("@/components/simulators/period-finding-explorer/LazyPeriodFindingExplorer").then( (m) => m.LazyPeriodFindingExplorer ),
  "qaoa-explorer": () => import("@/components/simulators/qaoa-explorer/LazyQAOAExplorer").then((m) => m.LazyQAOAExplorer),
  "syndrome-explorer": () => import("@/components/simulators/syndrome-explorer/LazySyndromeExplorer").then((m) => m.LazySyndromeExplorer),
};
