"use client";

/**
 * The x–z circle of the Bloch sphere with the direction of H = z Z + x X, for
 * x² + z² = 1. The energy of a state is the length of its arrow's shadow on that
 * direction. The reader drags the state round the circle.
 */
import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, type Point } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { BlochSlice } from "./BlochSlice";

const TURN = 2 * Math.PI;
const wrap = (angle: number) => ((angle % TURN) + TURN) % TURN;

export function BlochEnergy({ x, z, start }: { x: number; z: number; start: number }) {
  const [theta, setTheta] = useState(start);
  const energy = x * Math.sin(theta) + z * Math.cos(theta);
  const ground = wrap(Math.atan2(-x, -z));
  const reading = `θ = ${theta.toFixed(2)}, energy ${formatValue(energy, 3)}`;

  const draw = ({ width }: Frame) => {
    const r = Math.min(140, Math.floor(width / 2 - 56));
    const cx = width / 2;
    const cy = r + 40;
    const height = 2 * r + 80;
    /* A point of the circle at polar angle t from |0⟩, towards |+⟩. */
    const on = (t: number, radius = r): Point => [cx + radius * Math.sin(t), cy - radius * Math.cos(t)];
    const axis = Math.atan2(x, z);
    const state = on(theta);
    const foot = on(axis, energy * r);
    const down = on(ground);
    const tipH = on(axis, r);
    return {
      height,
      content: (
        <>
          <BlochSlice cx={cx} cy={cy} r={r} />
          {/* The direction of H, both ways: energy +1 one end, −1 the other. */}
          <line x1={down[0]} y1={down[1]} x2={tipH[0]} y2={tipH[1]} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <circle cx={down[0]} cy={down[1]} r={5} fill={COLOR.ink} />
          <circle cx={tipH[0]} cy={tipH[1]} r={5} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Label x={tipH[0] + 8} y={tipH[1] - 6}>
            +1
          </Label>
          <Label x={down[0] - 8} y={down[1] + 18} anchor="end">
            −1
          </Label>
          <line x1={state[0]} y1={state[1]} x2={foot[0]} y2={foot[1]} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <circle cx={foot[0]} cy={foot[1]} r={3.5} fill={COLOR.ink} />
          <Arrow from={[cx, cy]} to={state} />
          <Handle
            x={state[0]}
            y={state[1]}
            axis="both"
            /* Arrowheads along the circle, so they never cover a ket. */
            arrows={Math.abs(Math.sin(theta)) > Math.abs(Math.cos(theta)) ? ["up", "down"] : ["left", "right"]}
            label="Trial state on the circle"
            valueText={reading}
            onMove={([px, py]) => setTheta(wrap(Math.atan2(px - cx, cy - py)))}
            onNudge={(dx, dy, fine) => setTheta((t) => wrap(t + (dx - dy) * (fine ? 0.01 : 0.05)))}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The circle holds the states with φ = 0 or π, θ measured from |0⟩ at the top. The heavy line is the direction of H, marked with the energy at each end. Drag the state: its energy is where the dashed perpendicular meets that line, and it is −1 only at the filled dot."
    >
      {/* One column the width of the widest drawing, so the circle and its
          readouts share a center inside the wider panel. */}
      <div className="mx-auto w-full max-w-[560px]">
        <FigureCanvas
          role="group"
          label={`The x to z circle of the Bloch sphere with the direction of H pointing up and to the right, and the ground state opposite it at the lower left. The trial state is at theta ${theta.toFixed(2)} with energy ${formatValue(energy, 3)}.`}
          widths={[350, 560]}
          draw={draw}
        />
        <Readouts
          className="mx-auto mt-4 max-w-xs font-sans"
          items={[
            { label: "Angle θ, radians", value: theta.toFixed(2) },
            { label: "Energy ⟨H⟩", value: formatValue(energy, 3) },
          ]}
        />
      </div>
    </Figure>
  );
}
