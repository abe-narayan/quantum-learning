"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { SimulatorErrorBoundary } from "@/components/simulators/SimulatorErrorBoundary";
import { SimulatorSkeleton } from "@/components/simulators/SimulatorSkeleton";
import { useDeferredMount } from "@/components/motion/useDeferredMount";

const BlochSphereHeroExplorer = dynamic(
  () => import("./BlochSphereHeroExplorer").then((mod) => mod.BlochSphereHeroExplorer),
  {
    ssr: false,
    loading: () => <SimulatorSkeleton variant="hero" />,
  }
);

export function LazyBlochSphereHeroExplorer({ caption }: { caption: ReactNode }) {
  const { ref, ready } = useDeferredMount<HTMLDivElement>();

  return (
    <div ref={ref}>
      <SimulatorErrorBoundary>
        {ready ? (
          <BlochSphereHeroExplorer caption={caption} />
        ) : (
          // The server renders this branch, so the caption is in the page's HTML.
          <>
            <SimulatorSkeleton variant="hero" />
            <p className="cap mt-4">{caption}</p>
          </>
        )}
      </SimulatorErrorBoundary>
    </div>
  );
}
