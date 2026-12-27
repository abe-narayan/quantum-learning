"use client";

import dynamic from "next/dynamic";
import { SimulatorErrorBoundary } from "@/components/simulators/SimulatorErrorBoundary";
import { SimulatorSkeleton } from "@/components/simulators/SimulatorSkeleton";
import { useDeferredMount } from "@/components/motion/useDeferredMount";

const CircuitBuilder = dynamic(() => import("./CircuitBuilder").then((mod) => mod.CircuitBuilder), {
  ssr: false,
  loading: () => <SimulatorSkeleton name="circuit-builder" variant="standard" />,
});

/** Visibility-gated so this embed's chunk doesn't fetch until it's actually
 *  near-viewport; see `LazyBlochSphereExplorer`'s doc comment for why this
 *  matters on a lesson page carrying several simulator embeds. */
export function LazyCircuitBuilder() {
  const { ref, ready } = useDeferredMount<HTMLDivElement>();

  return (
    <div ref={ref}>
      <SimulatorErrorBoundary>
        {ready ? <CircuitBuilder /> : <SimulatorSkeleton name="circuit-builder" variant="standard" />}
      </SimulatorErrorBoundary>
    </div>
  );
}
