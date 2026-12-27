"use client";

import { useState } from "react";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Tex, type Point } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const STEP = 5;
/* A quarter turn covers every real orthonormal basis, up to order and sign. */
const clampAngle = (degrees: number) => Math.min(90, Math.max(0, Math.round(degrees / STEP) * STEP));
const round = (value: number) => Math.round(value * 100) / 100;
const number = (value: number) => (round(value) === 0 ? "0.00" : value.toFixed(2).replace("-", "−"));
const pair = ([x, y]: Point) => `(${number(x)}, ${number(y)})`;
const anchorFor = (dx: number) => (dx > 0.35 ? "start" : dx < -0.35 ? "end" : "middle");

/**
 * A vector `v` in the first quadrant, no longer than 1, rebuilt tip to tail from
 * its projections onto an orthonormal basis that the reader can turn.
 */
export function BasisSplit({ v, ariaLabel }: { v: { x: number; y: number }; ariaLabel: string }) {
  const [degrees, setDegrees] = useState(45);
  const angle = (degrees * Math.PI) / 180;
  const e1: Point = [Math.cos(angle), Math.sin(angle)];
  const e2: Point = [-Math.sin(angle), Math.cos(angle)];
  const c1 = v.x * e1[0] + v.y * e1[1];
  const c2 = v.x * e2[0] + v.y * e2[1];
  const first: Point = [c1 * e1[0], c1 * e1[1]];
  const second: Point = [c2 * e2[0], c2 * e2[1]];
  const named = degrees === 0 ? ", e₁ = |0⟩" : degrees === 45 ? ", e₁ = |+⟩" : degrees === 90 ? ", e₁ = |1⟩" : "";
  const valueText = `${degrees}°${named}`;

  const draw = ({ width }: Frame) => {
    // Room at each side for the e₂ label when the second axis points straight left.
    const scale = Math.min((width - 70) / 2.16, 206);
    const height = Math.round(1.12 * scale + 62);
    const ox = round(width / 2);
    const oy = height - 34;
    const at = ([x, y]: Point): Point => [round(ox + x * scale), round(oy - y * scale)];
    const origin = at([0, 0]);
    const tip = at([v.x, v.y]);
    const foot = at(first);
    const side = c2 < 0 ? -1 : 1;
    /* A label `out` pixels from a data point, in a direction given in data axes. */
    const beside = (point: Point, [dx, dy]: Point, out: number, text: string) => {
      const [x, y] = at(point);
      return (
        <Tex x={round(x + dx * out)} y={round(y - dy * out + 6)} anchor={anchorFor(dx)} halo="panel">
          {text}
        </Tex>
      );
    };
    const long = Math.abs(c2) * scale > 24;
    const corner = 9;
    const back: Point = [(origin[0] - foot[0]) / (c1 * scale), (origin[1] - foot[1]) / (c1 * scale)];
    const up: Point = [(tip[0] - foot[0]) / (Math.abs(c2) * scale), (tip[1] - foot[1]) / (Math.abs(c2) * scale)];
    // On e₂, whose half of the plane v never enters.
    const handleAt = at([e2[0] * 1.08, e2[1] * 1.08]);

    return {
      height,
      content: (
        <>
          {/* The direction of |0⟩, from which the basis angle is measured. */}
          <line x1={origin[0]} y1={oy} x2={at([1.02, 0])[0]} y2={oy} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          {/* At 0° the axis e₁ lies on this line and its own label takes the spot. */}
          {degrees > 0 && (
            <Tex x={at([1.02, 0])[0]} y={oy + 22} anchor="end">
              |0⟩
            </Tex>
          )}
          {[e1, e2].map(([x, y], i) => {
            const [x2, y2] = at([x * 1.08, y * 1.08]);
            return <line key={i} x1={origin[0]} y1={origin[1]} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} />;
          })}
          {long && (
            <path
              d={`M${round(foot[0] + back[0] * corner)} ${round(foot[1] + back[1] * corner)}l${round(up[0] * corner)} ${round(up[1] * corner)}l${round(-back[0] * corner)} ${round(-back[1] * corner)}`}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
            />
          )}
          <Arrow from={origin} to={foot} width={STROKE.outline} />
          {Math.abs(c2) * scale > 1 && <Arrow from={foot} to={tip} width={STROKE.outline} />}
          <Arrow from={origin} to={tip} />
          <circle cx={origin[0]} cy={origin[1]} r={3} fill={COLOR.ink} />

          {beside([first[0] * 0.55, first[1] * 0.55], [-side * e2[0], -side * e2[1]], 14, "P₁v")}
          {/* A short second piece is named left of the tip, clear of e₁ and v. */}
          {Math.abs(c2) > 0.35
            ? beside([first[0] + second[0] / 2, first[1] + second[1] / 2], e1, 14, "P₂v")
            : beside([v.x, v.y], [-1, 0.15], 14, "P₂v")}
          {beside([v.x * 0.5, v.y * 0.5], [(-side * v.y) / Math.hypot(v.x, v.y), (side * v.x) / Math.hypot(v.x, v.y)], 14, "v")}
          {beside([e2[0] * 1.08, e2[1] * 1.08], [-e2[1], e2[0]], 24, "e₂")}
          {beside([e1[0] * 1.08, e1[1] * 1.08], e1, 14, "e₁")}
          <Handle
            x={handleAt[0]}
            y={handleAt[1]}
            axis="both"
            label="Turn the basis"
            valueText={valueText}
            onMove={([x, y]) => setDegrees(clampAngle((Math.atan2(oy - y, x - ox) * 180) / Math.PI - 90))}
            onNudge={(dx, dy) => setDegrees(clampAngle(degrees + (dy < 0 || dx < 0 ? STEP : -STEP)))}
          />
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose max-w-xl">
      <FigureCanvas label={ariaLabel} draw={draw} widths={[350, 504]} role="group" />
      <Slider label="Angle of the basis" value={degrees} min={0} max={90} step={STEP} format={() => valueText} endLabels={["0°", "90°"]} onChange={setDegrees} className="mt-3" />
      <Readouts
        className="mt-4 tabular-nums"
        items={[
          { label: "P₁v = |e₁⟩⟨e₁|v", value: pair(first) },
          { label: "P₂v = |e₂⟩⟨e₂|v", value: pair(second) },
          { label: "P₁v + P₂v", value: pair([first[0] + second[0], first[1] + second[1]]) },
        ]}
      />
    </Figure>
  );
}
