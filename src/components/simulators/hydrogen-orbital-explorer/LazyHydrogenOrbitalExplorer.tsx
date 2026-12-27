"use client";

import dynamic from "next/dynamic";
import { SimulatorErrorBoundary } from "@/components/simulators/SimulatorErrorBoundary";
import { SimulatorSkeleton } from "@/components/simulators/SimulatorSkeleton";
import { useDeferredMount } from "@/components/motion/useDeferredMount";

const HydrogenOrbitalExplorer = dynamic(() => import("./HydrogenOrbitalExplorer").then((mod) => mod.HydrogenOrbitalExplorer), {
  ssr: false,
  loading: () => <SimulatorSkeleton name="hydrogen-orbital-explorer" />,
});

/** Visibility-gated so this embed's chunk doesn't fetch until it's actually
 *  near-viewport; see `LazyBlochSphereExplorer`'s doc comment for why this
 *  matters on a page carrying several simulator embeds. */
export function LazyHydrogenOrbitalExplorer({
  initialOrbitalId,
}: {
  /** One of the ids in `ORBITALS`, e.g. "2pz" or "3dxy". */
  initialOrbitalId?: string;
} = {}) {
  const { ref, ready } = useDeferredMount<HTMLDivElement>();

  return (
    // In a lesson it keeps a figure's space from the text around it.
    <div ref={ref} className="in-[.prose]:my-(--gap-figure)">
      <SimulatorErrorBoundary>
        {ready ? <HydrogenOrbitalExplorer initialOrbitalId={initialOrbitalId} /> : <SimulatorSkeleton name="hydrogen-orbital-explorer" />}
      </SimulatorErrorBoundary>
    </div>
  );
}
