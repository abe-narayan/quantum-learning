"use client";

import { useState, type ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { Slider } from "@/components/figure/controls";
import { PotentialDiagram } from "./PotentialDiagram";

export type StandingWaveFrame = {
  /** Pre-formatted, e.g. "E/V0 = 1.50" or "L = 1.283" — computed by the caller, not this component, so no function props cross the server/client boundary (same reasoning as ParametricCurve's CurveFrame). */
  paramLabel: string;
  xValues: number[];
  potential: number[];
  /** The particle's energy E, in the units of the potential. */
  energy: number;
  /** |ψ(x)|², computed by the lesson itself from its own closed-form r/t amplitudes — this component only draws whatever array it's handed. */
  density: number[];
  /** Where the potential jumps, each with its name. */
  markers: { x: number; label: string }[];
};

/**
 * A slider-driven figure for 1D scattering problems (a step or a barrier):
 * |ψ(x)|² above, the potential and E below. The same "scrub through precomputed
 * frames" pattern `ParametricCurve` uses, built on `PotentialDiagram`'s density
 * layout rather than duplicating it. Each frame is a full snapshot (its own potential
 * shape, density curve, and boundary markers) so a swept parameter that
 * moves a boundary — a barrier's width, for instance — renders correctly
 * frame to frame. Every frame's density must come from the lesson's own
 * real scattering-amplitude formulas; this component performs no physics
 * of its own.
 */
export function ScatteringStandingWave({
  frames,
  sliderLabel = "Parameter",
  ariaLabel,
  caption,
  heightLabel,
}: {
  frames: StandingWaveFrame[];
  /** Required when `frames.length > 1` (the slider needs a label); ignored for a single static frame. */
  sliderLabel?: string;
  ariaLabel: string;
  caption?: ReactNode;
  /** The height of the step or barrier, as math: "V_0 = 4". */
  heightLabel: string;
}) {
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, frames.length - 1);
  const frame = frames[index];
  // One scale for every frame, so the slider moves the physics and not the axes.
  const axisMax = {
    energy: Math.max(...frames.flatMap((f) => [...f.potential, f.energy])),
    density: Math.max(...frames.flatMap((f) => f.density)),
  };

  return (
    <Figure panel={frames.length > 1} caption={caption} className="not-prose">
      {/* On a short screen (200% zoom) the slider goes first, next to the |ψ|² it changes. */}
      <div className="flex flex-col gap-6 [@media(max-height:500px)]:flex-col-reverse">
        <PotentialDiagram
          xValues={frame.xValues}
          potential={frame.potential}
          density={frame.density}
          axisMax={axisMax}
          energyLine={frame.energy}
          walls={frame.markers.map((m) => m.x)}
          barrier
          heightLabel={heightLabel}
          markers={frame.markers}
          xName="position x, natural units"
          yName="energy, natural units"
          ariaLabel={ariaLabel}
        />

        {frames.length > 1 && (
          <Slider
            className="gap-2 font-sans text-t2"
            label={sliderLabel}
            value={index}
            min={0}
            max={frames.length - 1}
            step={1}
            format={() => frame.paramLabel}
            ends={false}
            onChange={setIndex}
          />
        )}
      </div>
    </Figure>
  );
}
