"use client";

import { useState, type ReactNode } from "react";
import { Slider } from "@/components/figure/controls";
import { BarChart, chartWidth, type BarChartEntry, type BarChartProps } from "./BarChart";

export type BarChartFrame = {
  /** Pre-formatted, e.g. "c₊ = 0.60". */
  paramLabel: string;
  bars: BarChartEntry[];
};

export type BarChartExplorerProps = Omit<BarChartProps, "bars" | "all"> & {
  frames: BarChartFrame[];
  sliderLabel: string;
  /** Another control of the same chart, above the slider. */
  controls?: ReactNode;
};

/** `BarChart` with a slider through precomputed frames, all on one scale. */
export function BarChartExplorer({ frames, sliderLabel, controls, ...chart }: BarChartExplorerProps) {
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, frames.length - 1);
  const shown = { ...chart, bars: frames[index].bars, all: frames.map((f) => f.bars) };

  return (
    // No wider than the chart, so that the chart and the slider share both edges.
    <div
      className="not-prose panel my-(--gap-figure) p-(--panel-pad) font-sans in-[figure]:my-0"
      style={{ maxWidth: `calc(${chartWidth(shown)}px + 2 * var(--panel-pad) + 2px)` }}
    >
      <BarChart {...shown} />
      {controls && <div className="mt-4">{controls}</div>}
      <Slider
        className="mt-4"
        label={sliderLabel}
        value={index}
        min={0}
        max={frames.length - 1}
        step={1}
        format={(i) => frames[i].paramLabel}
        reserve={frames.map((f) => f.paramLabel)}
        ends={false}
        onChange={setIndex}
      />
    </div>
  );
}
