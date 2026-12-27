"use client";

import dynamic from "next/dynamic";
import { SimulatorErrorBoundary } from "@/components/simulators/SimulatorErrorBoundary";
import { SimulatorSkeleton } from "@/components/simulators/SimulatorSkeleton";
import { useDeferredMount } from "@/components/motion/useDeferredMount";
import type { StartId } from "./model";

const WavefunctionExplorer = dynamic(
  () => import("./WavefunctionExplorer").then((mod) => mod.WavefunctionExplorer),
  {
    ssr: false,
    loading: () => <SimulatorSkeleton name="wavefunction-explorer" variant="standard" />,
  }
);

/** Visibility-gated so this embed's chunk doesn't fetch until it's actually
 *  near-viewport; see `LazyBlochSphereExplorer`'s doc comment for why this
 *  matters on a lesson page carrying several simulator embeds. */
export function LazyWavefunctionExplorer({
  initialPresetId,
  showMeanSpreadOverlay,
}: {
  initialPresetId?: StartId;
  /** Shades the chance within one spread of the average position. */
  showMeanSpreadOverlay?: boolean;
} = {}) {
  const { ref, ready } = useDeferredMount<HTMLDivElement>();

  return (
    <div ref={ref}>
      <SimulatorErrorBoundary>
        {ready ? (
          <WavefunctionExplorer initialPresetId={initialPresetId} showMeanSpreadOverlay={showMeanSpreadOverlay} />
        ) : (
          <SimulatorSkeleton name="wavefunction-explorer" variant="standard" />
        )}
      </SimulatorErrorBoundary>
    </div>
  );
}
