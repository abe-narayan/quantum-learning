"use client";

import { useState } from "react";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Leader, Tex } from "@/components/figure/marks";
import { Axes, formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import {
  AreaName,
  equalPlot,
  Measure,
  MomentumAxis,
  Numbers,
  ParameterSlider,
  PhaseInstrument,
  under,
} from "./PhaseSpacePanel";

export type UncertaintyFrame = {
  /** The parameter the slider sets, evenly spaced over the frames. */
  value: number;
  /** Semi-axis along x. */
  deltaX: number;
  /** Semi-axis along p. */
  deltaP: number;
};

const delta = (symbol: string) => (
  <span className="font-serif">
    Δ<i>{symbol}</i>
  </span>
);

/**
 * An uncertainty region in the plane of two quadratures: the ellipse with
 * semi-axes Δx and Δp about a fixed centre. One scale for both axes, so equal
 * spreads draw as a circle. The lesson computes every frame.
 */
export function UncertaintyEllipse({
  frames,
  center,
  sliderLabel,
  ariaLabel,
  xName,
  pName,
}: {
  frames: UncertaintyFrame[];
  /** The centre (⟨x⟩, ⟨p⟩), the same in every frame. */
  center: { x: number; y: number };
  sliderLabel: string;
  ariaLabel: string;
  /** Axis names, with their units. */
  xName: string;
  pName: string;
}) {
  const [chosen, setIndex] = useState(0);
  const index = Math.min(chosen, frames.length - 1);
  const frame = frames[index];
  const maxDx = Math.max(...frames.map((f) => f.deltaX));
  const maxDp = Math.max(...frames.map((f) => f.deltaP));
  const product = frame.deltaX * frame.deltaP;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 440 : 500;
    const plot = equalPlot(
      width,
      height,
      { x: xName, p: pName },
      // Room right of the widest ellipse for the name of its centre.
      [Math.min(0, center.x - maxDx), Math.max(0, center.x + 2.5 * maxDx)],
      [Math.min(0, center.y - maxDp), Math.max(0, center.y + maxDp)],
    );
    const cx = plot.x(center.x);
    const cy = plot.y(center.y);
    const right = plot.x(center.x + frame.deltaX);
    const top = plot.y(center.y + frame.deltaP);
    const nameX = plot.x(center.x + maxDx) + 8;
    // An ellipse with a zero radius is not drawn at all, and the eigenstate has one.
    const ellipse = { cx, cy, rx: Math.max(right - cx, 0.5), ry: Math.max(cy - top, 0.5) };
    return {
      height,
      content: (
        <>
          <ellipse {...ellipse} fill={COLOR.fill} />
          <Axes plot={plot} />
          <MomentumAxis plot={plot} />
          <ellipse {...ellipse} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Measure from={[cx, cy]} to={[right, cy]} at={under(plot, cy + ellipse.ry)} name="Δx" />
          <Measure from={[cx, top]} to={[cx, cy]} at={cx - ellipse.rx - 18} name="Δp" />
          <AreaName plot={plot} formula="πΔxΔp" to={[cx + ellipse.rx * 0.5, cy - ellipse.ry * 0.6]} />
          <Leader points={[[nameX - 3, cy + 18], [cx + 5, cy + 3]]} />
          <circle cx={cx} cy={cy} r={4} fill={COLOR.ink} />
          <Tex x={nameX} y={cy + 24} halo="ground">
            (⟨x⟩, ⟨p⟩)
          </Tex>
        </>
      ),
    };
  };

  return (
    <PhaseInstrument drawing={<FigureCanvas label={ariaLabel} draw={draw} widths={[350, 512]} />}>
      <ParameterSlider label={sliderLabel} values={frames.map((f) => f.value)} index={index} setIndex={setIndex} />
      <Numbers
        items={[
          [<>Semi-axis {delta("x")}</>, formatValue(frame.deltaX, 4)],
          [<>Semi-axis {delta("p")}</>, formatValue(frame.deltaP, 4)],
          [<>Product {delta("x")}{delta("p")}</>, formatValue(product, 4)],
          [<>Area <span className="font-serif">π</span>{delta("x")}{delta("p")}</>, formatValue(Math.PI * product, 4)],
        ]}
      />
    </PhaseInstrument>
  );
}
