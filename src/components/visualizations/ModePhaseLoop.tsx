"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Slider } from "@/components/figure/controls";
import { ArrowHead, Label, type Point } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* The mode obeys α(t) = s (g/δ)(1 − e^{iδt}), with s = ±2 when both qubits
   push the same way. g/δ = 1/4 makes the closed loop's phase 2π|α|² = π/2.
   Position and momentum are x = √2 Re α and p = √2 Im α, so the phase is the
   area enclosed in the (x, p) plane. */
const RADIUS = Math.SQRT1_2;

const at = (sign: 1 | -1, angle: number): Point => [
  sign * RADIUS * (1 - Math.cos(angle)),
  -sign * RADIUS * Math.sin(angle),
];

/** The area swept up to the angle δt, which is the phase picked up so far. */
const phase = (angle: number) => (angle - Math.sin(angle)) / 4;

/** Drag time and watch the motion leave, loop and come back. */
export function ModePhaseLoop() {
  /* δt in degrees, so that the end of the slider closes the loop exactly. */
  /* Opens on the finished gate: the lesson has just asked what is left if the
     drive stops halfway. */
  const [degrees, setDegrees] = useState(360);
  const angle = (degrees * Math.PI) / 180;
  const closed = degrees === 360;
  const turns = Number((phase(angle) / Math.PI).toFixed(3));
  const inPi = turns === 0 ? "0" : `${turns}π`;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 300 : 400;
    /* One unit of position is as long as one unit of momentum. */
    const probe = plotFrame({
      width,
      height,
      x: { name: "", domain: [-1, 1] },
      y: { name: "", domain: [-1, 1], ticks: [-1, 0, 1] },
    });
    /* Both loops reach 1.41 to the side, which has to fit on the narrowest phone. */
    const yMax = Math.max(1.15, (1.5 * (probe.bottom - probe.top)) / (probe.right - probe.left));
    const yDomain: [number, number] = [-yMax, yMax];
    const perUnit = (probe.bottom - probe.top) / (yDomain[1] - yDomain[0]);
    const half = (probe.right - probe.left) / perUnit / 2;
    const plot = plotFrame({
      width,
      height,
      x: {
        name: "mode position (natural units)",
        domain: [-half, half],
        ticks: narrow ? [-1, 0, 1] : [-2, -1, 0, 1, 2].filter((t) => Math.abs(t) <= half),
      },
      y: { name: "mode momentum (natural units)", domain: yDomain, ticks: [-1, 0, 1] },
    });
    /* Rounded, so that the server and the browser write the same path. */
    const round = (value: number) => Math.round(value * 100) / 100;
    const pixel = ([x, p]: Point): Point => [round(plot.x(x)), round(plot.y(p))];
    const path = (sign: 1 | -1, to: number) =>
      Array.from({ length: 91 }, (_, i) => pixel(at(sign, (to * i) / 90)).join(" ")).join("L");

    const loop = (sign: 1 | -1) => {
      const now = pixel(at(sign, angle));
      return (
        <g>
          <path d={`M${path(sign, angle)}Z`} fill={COLOR.fill} />
          <path d={`M${path(sign, 2 * Math.PI)}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.45} />
          <path
            d={`M${path(sign, angle)}`}
            fill="none"
            stroke={COLOR.ink}
            strokeWidth={STROKE.curve}
            strokeDasharray={sign === -1 ? "10 5" : undefined}
          />
          {/* Which way round: at the far side of the loop. */}
          <ArrowHead from={pixel(at(sign, 1.45))} tip={pixel(at(sign, 1.75))} />
          <circle cx={now[0]} cy={now[1]} r={6} fill={COLOR.ink} />
        </g>
      );
    };

    const origin = pixel([0, 0]);
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          {loop(1)}
          {loop(-1)}
          <circle cx={origin[0]} cy={origin[1]} r={4} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Label x={plot.x(RADIUS)} y={plot.y(RADIUS) - 10} anchor="middle" halo="panel">
            both +1
          </Label>
          <Label x={plot.x(-RADIUS)} y={plot.y(-RADIUS) + 24} anchor="middle" halo="panel">
            both −1
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose max-w-178"
      caption="The center-of-mass mode, in which both ions move together, drawn as a point with a position and a momentum. When both qubits are pushed the same way, the point runs round one of the two loops and the pair picks up a phase equal to that loop's shaded area. When they are pushed opposite ways the forces cancel and the point stays at the center. Ideal gate: one mode, a force of constant strength, no heating. The strength is chosen so that the closed loop gives π/2."
    >
      <FigureCanvas
        label={`Position and momentum of the shared motional mode at δt = ${degrees} degrees. Two circular loops start at the center, one to the right for both qubits at plus 1 and one to the left for both at minus 1. ${
          closed
            ? "Both are closed and the mode is back at rest"
            : degrees === 0
              ? "The drive has not started and the mode is at rest"
              : "The loops are not yet closed, so the mode is still moving"
        }. The phase so far is ${inPi}.`}
        draw={draw}
        widths={[350, 640]}
      />
      <div className="mt-4 grid items-end gap-x-10 gap-y-4 font-sans sm:grid-cols-2">
        <Slider
          label="Time in the gate, δt"
          value={degrees}
          min={0}
          max={360}
          step={5}
          unit="°"
          endLabels={["start", "loop closes"]}
          onChange={setDegrees}
        />
        <Readouts
          items={[
            { label: "Phase, same push", value: inPi },
            { label: "Phase, opposite push", value: "0" },
            { label: "Mode back at rest", value: closed || degrees === 0 ? "yes" : "no" },
          ]}
        />
      </div>
    </Figure>
  );
}
