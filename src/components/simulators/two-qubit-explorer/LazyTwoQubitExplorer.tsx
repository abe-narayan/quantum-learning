"use client";

import dynamic from "next/dynamic";
import { SimulatorErrorBoundary } from "@/components/simulators/SimulatorErrorBoundary";
import { SimulatorSkeleton } from "@/components/simulators/SimulatorSkeleton";
import { useDeferredMount } from "@/components/motion/useDeferredMount";
import type { ComponentProps } from "react";
import type { TwoQubitExplorer as Explorer } from "./TwoQubitExplorer";

const TwoQubitExplorer = dynamic(
  () => import("./TwoQubitExplorer").then((mod) => mod.TwoQubitExplorer),
  {
    ssr: false,
    loading: () => <SimulatorSkeleton name="two-qubit-explorer" variant="standard" />,
  }
);

/** Visibility-gated so this embed's chunk doesn't fetch until it's actually
 *  near-viewport; see `LazyBlochSphereExplorer`'s doc comment for why this
 *  matters on a lesson page carrying several simulator embeds. */
export function LazyTwoQubitExplorer(props: ComponentProps<typeof Explorer>) {
  const { ref, ready } = useDeferredMount<HTMLDivElement>();

  return (
    <div ref={ref}>
      <SimulatorErrorBoundary>
        {ready ? <TwoQubitExplorer {...props} /> : <SimulatorSkeleton name="two-qubit-explorer" variant="standard" />}
      </SimulatorErrorBoundary>
    </div>
  );
}
