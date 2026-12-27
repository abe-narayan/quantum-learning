"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, ArrowHead, Label } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { BlochSlice, SliceMatrix, sliceLayout } from "./BlochSlice";

/**
 * A gate turns ρ's point at a fixed distance from the centre; a Z measurement
 * sends it to a pole. The turn drawn is about y, U = R_y(α), which keeps the
 * point in the x–z slice.
 */
export function TurnAndMeasureFigure() {
  const [angle, setAngle] = useState(60);
  // 0.6 at 60 degrees gives p(0) = 0.65 and p(1) = 0.35, which add to 1 as printed.
  const [length, setLength] = useState(0.6);
  const alpha = (angle * Math.PI) / 180;
  const x = length * Math.sin(alpha);
  const z = length * Math.cos(alpha);
  const p0 = (1 + z) / 2;

  const draw = ({ width }: Frame) => {
    const { cx, cy, r, matrixTop, height } = sliceLayout(width);
    const at = (t: number, radius: number) => [cx + r * radius * Math.sin(t), cy - r * radius * Math.cos(t)] as const;
    const point = at(alpha, length);
    // The path of the turn, from the starting point straight up.
    const turned = length * r * alpha > 16;
    const arc = turned
      ? `M${cx} ${cy - r * length}A${r * length} ${r * length} 0 ${angle > 180 ? 1 : 0} 1 ${point[0]} ${point[1]}`
      : "";
    return {
      height,
      content: (
        <>
          <BlochSlice cx={cx} cy={cy} r={r} />
          {length > 0 && <circle cx={cx} cy={cy} r={r * length} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />}
          <Arrow from={point} to={[cx, cy - r]} color={COLOR.zero} />
          <Arrow from={point} to={[cx, cy + r]} color={COLOR.one} />
          {turned && (
            <>
              <path d={arc} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
              <ArrowHead from={at(alpha - 8 / (r * length), length)} tip={point} />
            </>
          )}
          <circle cx={point[0]} cy={point[1]} r={7} fill={COLOR.ink} />
          <Label x={cx + 20} y={cy - r - 10} color={COLOR.zero}>
            {`p(0) = ${formatValue(p0, 2)}`}
          </Label>
          <Label x={cx + 20} y={cy + r + 22} color={COLOR.one}>
            {`p(1) = ${formatValue(1 - p0, 2)}`}
          </Label>
          <SliceMatrix x={x} z={z} cx={cx + 16} top={matrixTop} name="ρ′" />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A slice through the Bloch ball. The gate turns the dot along its circle, so its distance from the center, and with it the purity, stays fixed. Measuring Z sends the dot to one of the two poles with the probabilities shown. The gate drawn turns about the y axis; other single-qubit gates turn about other axes and also keep the distance."
    >
      <div className="grid items-center gap-x-8 gap-y-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <FigureCanvas
          widths={[320, 420]}
          label={`Bloch slice. The state is ${formatValue(length, 2)} of a radius from the center, turned ${angle} degrees from the |0⟩ axis. Measuring Z gives 0 with probability ${formatValue(p0, 2)} and 1 with probability ${formatValue(1 - p0, 2)}.`}
          draw={draw}
        />
        <div className="min-w-0 space-y-4 font-sans text-t2">
          <Slider label="Gate turns by" unit="°" min={0} max={355} step={5} value={angle} endLabels={["0°", "355°"]} onChange={setAngle} />
          <Slider
            label="Distance from center"
            min={0}
            max={1}
            step={0.05}
            value={length}
            format={(v) => formatValue(v, 2)}
            endLabels={["0, which is I/2", "1, pure"]}
            onChange={setLength}
          />
        </div>
      </div>
    </Figure>
  );
}
