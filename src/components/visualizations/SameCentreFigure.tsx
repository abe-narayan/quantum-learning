"use client";

import { useState } from "react";
import { Handle, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Ket } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { BlochSlice, SliceMatrix, sliceLayout } from "./BlochSlice";

const STEP = 5;
const wrap = (degrees: number) => ((Math.round(degrees / STEP) * STEP) % 360 + 360) % 360;

/**
 * Mixtures of an orthonormal pair |a⟩, |b⟩ in the x–z slice: the chord between
 * them always passes through the centre, and the 50/50 mixture sits there.
 */
export function SameCentreFigure() {
  const [angle, setAngle] = useState(60);
  const [weight, setWeight] = useState(0.5);
  const alpha = (angle * Math.PI) / 180;
  const a = [Math.sin(alpha), Math.cos(alpha)] as const;
  const length = 2 * weight - 1;
  const point = [length * a[0], length * a[1]] as const;
  const where =
    Math.abs(length) < 1e-9
      ? "at the center, which is I/2"
      : `${formatValue(Math.abs(length), 2)} of a radius from the center`;
  // The handle appends its own sentence, so no period here.
  const valueText = `basis angle ${angle} degrees, weight ${formatValue(weight, 2)} on a. The mixture is ${where}`;

  const draw = ({ width }: Frame) => {
    const { cx, cy, r, matrixTop, height } = sliceLayout(width);
    const at = ([x, z]: readonly [number, number], k = 1) => [cx + r * k * x, cy - r * k * z] as const;
    const ends = [a, [-a[0], -a[1]] as const];
    const [ax, ay] = at(a);
    const [bx, by] = at(ends[1]);
    const [mx, my] = at(point);
    // Where the ket of an end of the chord goes: just outside the rim, clear of
    // the handle. Within 15 degrees of an axis the axis ket is in that spot, so
    // the name steps sideways from the end.
    const ketAt = (end: readonly [number, number], i: number) => {
      const [x, y] = at(end);
      const near = Math.cos(Math.PI / 12);
      if (Math.abs(end[1]) > near) {
        const side = Math.abs(end[0]) > 1e-9 ? Math.sign(end[0]) : i ? -1 : 1;
        return [x + 36 * side, cy - Math.sign(end[1]) * (r + 14)] as const;
      }
      if (Math.abs(end[0]) > near) {
        const side = Math.abs(end[1]) > 1e-9 ? Math.sign(end[1]) : i ? -1 : 1;
        return [cx + Math.sign(end[0]) * (r + 14), y - 36 * side] as const;
      }
      const [ox, oy] = at(end, 1 + 38 / r);
      return [ox, Math.max(12, oy)] as const;
    };
    return {
      height,
      content: (
        <>
          <BlochSlice cx={cx} cy={cy} r={r} />
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <circle cx={bx} cy={by} r={5} fill={COLOR.ink} />
          {ends.map((end, i) => {
            const [x, y] = ketAt(end, i);
            return <Ket key={i} label={i ? "b" : "a"} x={x} y={y + 6} anchor="middle" />;
          })}
          <circle cx={mx} cy={my} r={7} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <SliceMatrix x={point[0]} z={point[1]} cx={cx + 16} top={matrixTop} />
          <Handle
            x={ax}
            y={ay}
            axis="both"
            // At an end of an axis, no head points into the axis ket.
            arrows={(["left", "right", "up", "down"] as const).filter((head) => {
              const [hx, hz] = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] }[head];
              return hx * a[0] + hz * a[1] < Math.cos(Math.PI / 12);
            })}
            label="The state a"
            valueText={valueText}
            onMove={([x, y]) => setAngle(wrap((Math.atan2(x - cx, cy - y) * 180) / Math.PI))}
            onNudge={(dx, dy) => setAngle((v) => wrap(v + STEP * (dx - dy)))}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A slice through the Bloch ball. Orthogonal states |a⟩ and |b⟩ sit at opposite ends of a diameter, and their mixture is a point on it (the ring). At weight 1/2 the ring stays at the center however you turn the basis. Only bases with real amplitudes lie in this slice."
    >
      <div className="grid items-center gap-x-8 gap-y-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <FigureCanvas role="group" widths={[320, 420]} label={`Bloch slice with a diameter from state a to state b. ${valueText}.`} draw={draw} />
        <div className="min-w-0 space-y-4 font-sans text-t2">
          <Slider label="Basis angle" unit="°" min={0} max={355} step={STEP} value={angle} endLabels={["0°", "355°"]} onChange={setAngle} />
          <Slider
            label="Weight on a"
            min={0}
            max={1}
            step={0.05}
            value={weight}
            format={(v) => formatValue(v, 2)}
            mark={{ value: 0.5, label: "50/50" }}
            onChange={setWeight}
          />
        </div>
      </div>
    </Figure>
  );
}
