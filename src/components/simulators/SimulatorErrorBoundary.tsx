"use client";

import type { ReactNode } from "react";
import { ComponentErrorBoundary } from "@/components/ui/ComponentErrorBoundary";

interface SimulatorErrorBoundaryProps {
  children: ReactNode;
  /** Optional custom fallback. Receives the caught error and a reset callback. */
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

/**
 * Scopes a render or lifecycle crash to a single simulator, so a bug in one
 * does not take down the lesson around it.
 */
export function SimulatorErrorBoundary({ children, fallback }: SimulatorErrorBoundaryProps) {
  return (
    <ComponentErrorBoundary what="This simulator did not load." fallback={fallback}>
      {children}
    </ComponentErrorBoundary>
  );
}
