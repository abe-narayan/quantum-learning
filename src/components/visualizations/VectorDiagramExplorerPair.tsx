"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { Slider } from "@/components/figure/controls";
import { boundsOf, nearestFrame, PlaneCanvas, type PlaneOptions } from "./VectorDiagram";
import type { VectorFrame } from "./VectorDiagramExplorer";

type Panel = {
  /** Heading above this panel, e.g. "Unitary: H (Hadamard)". */
  label: string;
  frames: VectorFrame[];
  ariaLabel: string;
};

/**
 * Two planes driven by one slider, for comparing two sweeps at matching
 * parameter values. Both use the same scale, so their lengths compare by eye.
 */
export function VectorDiagramExplorerPair({
  panels,
  sliderLabel = "Parameter",
  drag,
  ...plane
}: PlaneOptions & {
  panels: readonly [Panel, Panel];
  sliderLabel?: string;
  /** Label of a vector the reader can turn in either panel. */
  drag?: string;
}) {
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, panels[0].frames.length - 1);
  const frame = panels[0].frames[index];
  const bounds = boundsOf(
    panels.flatMap((p) => p.frames.flatMap((f) => f.vectors)),
    plane.unitCircle,
  );

  return (
    <Figure panel className="not-prose">
      {/* Side by side only where each circle stays large enough to drag on. */}
      <div className="@container">
        <div className="grid gap-6 @min-[53.75rem]:grid-cols-2">
          {panels.map((p) => (
            <div key={p.label} className="min-w-0">
              <p className="mb-2 font-sans font-semibold">{p.label}</p>
              <PlaneCanvas
                {...plane}
                vectors={p.frames[Math.min(index, p.frames.length - 1)].vectors}
                ariaLabel={p.ariaLabel}
                bounds={bounds}
                widths={[350, 440]}
                ground="panel"
                turn={
                  drag
                    ? {
                        of: drag,
                        panel: p.label,
                        index,
                        count: p.frames.length,
                        text: frame.paramLabel,
                        onIndex: setIndex,
                        onAngle: (angle) => setIndex(nearestFrame(p.frames, drag, angle)),
                      }
                    : undefined
                }
              />
            </div>
          ))}
        </div>
      </div>
      {panels[0].frames.length > 1 && (
        <div className="mt-4">
          <Slider
            label={sliderLabel}
            value={index}
            min={0}
            max={panels[0].frames.length - 1}
            step={1}
            format={() => frame.paramLabel}
            reserve={panels[0].frames.map((f) => f.paramLabel)}
            ends={false}
            onChange={setIndex}
          />
        </div>
      )}
    </Figure>
  );
}
