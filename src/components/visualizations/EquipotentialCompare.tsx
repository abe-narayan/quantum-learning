"use client";

import { useState } from "react";
import { Handle, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* Half the width of each square, in the units of x and z. */
const HALF = 3.6;
/* The distance from the origin of the point the reader turns. */
const R = 2;
const LEVELS = [1, 4, 9];
const TITLE = 28;
const READOUT = 52;

const px = (v: number) => Math.round(v * 100) / 100;
const fixed = (v: number) => (Math.abs(v - Math.round(v)) < 0.005 ? String(Math.round(v)) : v.toFixed(2));

/**
 * The x-z plane of two potentials, with the same three equipotentials. A point
 * held at r = 2 is turned away from the z axis: V stays put for x² + y² + z²
 * and changes for x² + y².
 */
export function EquipotentialCompare() {
  const [degrees, setDegrees] = useState(35);
  const theta = (degrees * Math.PI) / 180;
  const centralV = R * R;
  const axialV = (R * Math.sin(theta)) ** 2;

  function panel(left: number, top: number, side: number, central: boolean) {
    const cx = left + side / 2;
    const cy = top + TITLE + side / 2;
    const k = side / 2 / HALF;
    const x = (v: number) => px(cx + v * k);
    const z = (v: number) => px(cy - v * k);
    const point: [number, number] = [x(R * Math.sin(theta)), z(R * Math.cos(theta))];
    const fromPoint = ([ax, ay]: readonly [number, number]) => {
      const a = Math.atan2(Math.abs(ax - cx), cy - ay);
      return Math.min(180, Math.max(0, Math.round((a * 180) / Math.PI / 5) * 5));
    };
    const value = central ? centralV : axialV;
    return (
      <g key={String(central)}>
        <Tex x={cx} y={top + 16} anchor="middle">
          {central ? "V = x^2 + y^2 + z^2" : "V = x^2 + y^2"}
        </Tex>
        <line x1={x(-HALF)} y1={cy} x2={x(HALF)} y2={cy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={cx} y1={z(-HALF)} x2={cx} y2={z(HALF)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Tex x={x(HALF)} y={cy + 18} anchor="end">
          x
        </Tex>
        <Tex x={cx - 7} y={z(HALF) + 12} anchor="end">
          z
        </Tex>
        {LEVELS.map((c) => {
          const s = Math.sqrt(c);
          return central ? (
            <circle key={c} cx={cx} cy={cy} r={px(s * k)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          ) : (
            [-s, s].map((v) => (
              <line key={`${c}${v}`} x1={x(v)} y1={z(HALF)} x2={x(v)} y2={z(-HALF)} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
            ))
          );
        })}
        {/* The circle the point travels on, at r = 2. */}
        {!central && (
          <circle cx={cx} cy={cy} r={px(R * k)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        )}
        {LEVELS.map((c) => {
          const s = Math.sqrt(c);
          // Circles are named down their lower right, lines at their lower end.
          const at: [number, number] = central
            ? [x(s * Math.SQRT1_2), z(-s * Math.SQRT1_2) + 6]
            : [x(s), z(-HALF) + 18];
          return (
            <Label key={c} x={at[0]} y={at[1]} anchor="middle" halo="ground">
              {c}
            </Label>
          );
        })}
        <line x1={cx} y1={cy} x2={point[0]} y2={point[1]} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Handle
          x={point[0]}
          y={point[1]}
          axis="x"
          arrows={[]}
          label="Angle of the point from the z axis"
          valueText={`${degrees} degrees, V = ${fixed(value)}`}
          value={degrees}
          min={0}
          max={180}
          step={5}
          fromPoint={fromPoint}
          onChange={setDegrees}
        />
        <Label x={cx} y={top + TITLE + side + READOUT - 6} anchor="middle">
          {`at the dot, V = ${fixed(value)}`}
        </Label>
      </g>
    );
  }

  function draw({ width, narrow }: Frame) {
    const side = narrow ? Math.min(width, 300) : Math.min((width - 40) / 2, 330);
    const one = TITLE + side + READOUT;
    const inner = narrow ? side : side * 2 + 40;
    const left = (width - inner) / 2;
    return {
      height: narrow ? one * 2 + 16 : one,
      content: (
        <>
          {panel(left, 0, side, true)}
          {panel(narrow ? left : left + side + 40, narrow ? one + 16 : 0, side, false)}
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      caption={
        <>
          The <i>x</i>-<i>z</i> plane, with the equipotentials <i>V</i> = 1, 4 and 9. The dot stays at distance{" "}
          <i>r</i> = 2 from the origin while you turn it, and only <i>x</i>
          <sup>2</sup> + <i>y</i>
          <sup>2</sup> changes with it. The constant in front of each potential is set to 1.
        </>
      }
    >
      <FigureCanvas
        role="group"
        label="Two drawings of the x-z plane. In the first the equipotentials of x squared plus y squared plus z squared are three circles of radius 1, 2 and 3. In the second the equipotentials of x squared plus y squared are vertical straight lines at x equals plus and minus 1, 2 and 3. A dot at distance 2 from the origin can be turned from the z axis."
        draw={draw}
      />
      <Slider
        className="mt-4"
        label="Angle from the z axis"
        value={degrees}
        min={0}
        max={180}
        step={5}
        unit="°"
        onChange={setDegrees}
      />
    </Figure>
  );
}
