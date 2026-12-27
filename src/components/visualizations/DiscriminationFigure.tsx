"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { BarChart, type BarChartEntry } from "./BarChart";
import { boundsOf, nearestFrame, PlaneCanvas, type PlaneVector } from "./VectorDiagram";

export type DiscriminationFrame = {
  /** Pre-formatted, e.g. "s = 0.60". */
  paramLabel: string;
  vectors: PlaneVector[];
  bars: BarChartEntry[];
};

/**
 * Unambiguous discrimination at any overlap: one slider turns |ψ₂⟩ (or drag
 * it) and the three outcome probabilities for input |ψ₁⟩ follow.
 */
export function DiscriminationFigure({
  frames,
  start,
  vectorsLabel,
  barsLabel,
  caption,
}: {
  frames: DiscriminationFrame[];
  /** The frame shown first. */
  start: number;
  vectorsLabel: string;
  barsLabel: string;
  caption: string;
}) {
  const [index, setIndex] = useState(start);
  const frame = frames[index];
  const labels = frames.map((f) => f.paramLabel);

  return (
    <Figure panel caption={caption} className="not-prose">
      <div className="@container">
        <div className="grid items-center gap-6 @min-[46rem]:grid-cols-2">
          <div className="min-w-0">
            <PlaneCanvas
              axes={{ x: "|0⟩", y: "|1⟩" }}
              perpendicular={[["|ψ₂⟩", "|ψ₂⊥⟩"]]}
              vectors={frame.vectors}
              ariaLabel={vectorsLabel}
              bounds={boundsOf(frames.flatMap((f) => f.vectors))}
              widths={[350, 400]}
              ground="panel"
              turn={{
                of: "|ψ₂⟩",
                index,
                count: frames.length,
                text: frame.paramLabel,
                onIndex: setIndex,
                onAngle: (angle) => setIndex(nearestFrame(frames, "|ψ₂⟩", angle)),
              }}
            />
          </div>
          <div className="min-w-0">
            <BarChart
              xName="outcome, when the state is |ψ₁⟩"
              yName="probability"
              bars={frame.bars}
              all={frames.map((f) => f.bars)}
              maxValue={1}
              ariaLabel={barsLabel}
            />
          </div>
        </div>
      </div>
      <Slider
        className="mt-4"
        label="Overlap s"
        value={index}
        min={0}
        max={frames.length - 1}
        step={1}
        format={(i) => labels[i]}
        reserve={labels}
        ends={false}
        onChange={setIndex}
      />
    </Figure>
  );
}
