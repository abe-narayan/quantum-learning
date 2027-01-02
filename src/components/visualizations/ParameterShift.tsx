"use client";

import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, formatValue, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* ⟨Z⟩ of RY(θ)|0⟩. */
const f = (theta: number) => Math.cos(theta);
const SHIFT = Math.PI / 2;

/** A multiple of 5 degrees as a fraction of π in lowest terms: 60 is π/3. */
function radians(degrees: number): string {
  let [top, bottom] = [degrees, 180];
  while (bottom) [top, bottom] = [bottom, top % bottom];
  const n = degrees / top;
  const d = 180 / top;
  if (n === 0) return "0";
  return `${n === 1 ? "" : n}π${d === 1 ? "" : `/${d}`}`;
}

/**
 * The parameter-shift rule on f(θ) = cos θ: half the difference of the two
 * shifted values equals the slope of the curve at θ.
 */
export function ParameterShift() {
  const [degrees, setDegrees] = useState(60);
  const theta = (degrees * Math.PI) / 180;
  const low = f(theta - SHIFT);
  const high = f(theta + SHIFT);
  const half = (high - low) / 2;
  const slope = -Math.sin(theta);

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 320 : 360;
    const plot = plotFrame({
      width: w,
      height,
      x: {
        name: "angle θ (radians)",
        domain: [-Math.PI / 2, (3 * Math.PI) / 2],
        unit: Math.PI,
        ticks: [-Math.PI / 2, 0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2],
      },
      y: { name: "f(θ) = ⟨Z⟩", domain: [-1.25, 1.25], ticks: [-1, 0, 1] },
    });
    const x = (t: number) => plot.x(t);
    const y = (v: number) => plot.y(v);
    const rise = f(theta) + slope;
    const midY = (low + high) / 2;
    /* The half-difference is measured just right of θ + π/2, from the midpoint
       of the two values, which for cos θ is the zero line. */
    const measureX = x(theta + SHIFT) + 12;
    /* Each ring's name sits on the side of it that the curve leaves free. */
    const lowName = theta <= SHIFT ? { dy: 20, dx: 8 } : { dy: -8, dx: 8 };
    const nearEnd = x(theta + SHIFT) > plot.right - 80;
    const highName = nearEnd
      ? { dy: -8, dx: -8, anchor: "end" as const }
      : theta <= SHIFT
        ? { dy: 20, dx: -6, anchor: "end" as const }
        : { dy: 20, dx: 8, anchor: "start" as const };

    return {
      height,
      content: (
        <>
          <LevelLine x1={plot.left} x2={x(theta + SHIFT)} y={y(low)} />
          <LevelLine x1={plot.left} x2={measureX + 8} y={y(high)} />
          <Axes plot={plot} />
          <Curve plot={plot} data={f} />
          {/* The tangent at θ, and its rise over a run of 1 radian. */}
          <line
            x1={x(theta - 0.35)}
            y1={y(f(theta) - 0.35 * slope)}
            x2={x(theta + 1)}
            y2={y(rise)}
            stroke={COLOR.ink}
            strokeWidth={STROKE.outline}
          />
          <line x1={x(theta)} y1={y(f(theta))} x2={x(theta + 1)} y2={y(f(theta))} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Arrow from={[x(theta + 1), y(f(theta))]} to={[x(theta + 1), y(rise)]} width={STROKE.outline} />
          <Arrow from={[measureX, y(midY)]} to={[measureX, y(high)]} width={STROKE.outline} />
          <Dots plot={plot} points={[[theta, f(theta)]]} />
          <Dots
            plot={plot}
            ring
            points={[
              [theta - SHIFT, low],
              [theta + SHIFT, high],
            ]}
          />
          <Label x={x(theta)} y={y(f(theta)) - 10} anchor="middle" halo="ground">
            θ
          </Label>
          <Label x={x(theta - SHIFT) + lowName.dx} y={y(low) + lowName.dy} halo="ground">
            θ − π/2
          </Label>
          <Label x={x(theta + SHIFT) + highName.dx} y={y(high) + highName.dy} anchor={highName.anchor} halo="ground">
            θ + π/2
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The two rings are the circuit run at θ − π/2 and θ + π/2. The arrow beside the right-hand ring is half their difference. The arrow beside the tangent is its rise over a run of 1 radian. The two arrows have the same length at every θ. The values here are exact; on hardware each would be estimated from shots."
    >
      <div className="grid items-center gap-x-10 gap-y-5 min-[701px]:grid-cols-[minmax(0,1fr)_16rem]">
        <FigureCanvas
          label={`The curve f of theta equals cosine theta. At theta = ${degrees} degrees, the two shifted points have values ${formatValue(low, 2)} and ${formatValue(high, 2)}; half their difference is ${formatValue(half, 2)}, which equals the slope of the tangent at theta.`}
          draw={draw}
          widths={[350, 620]}
        />
        <div>
          {/* Stepped in degrees, printed in radians like the axis. */}
          <Slider label="θ" value={degrees} min={0} max={180} step={5} format={radians} onChange={setDegrees} />
          <Readouts
            className="mt-4"
            items={[
              { label: "f(θ − π/2)", value: formatValue(low, 3) },
              { label: "f(θ + π/2)", value: formatValue(high, 3) },
              { label: "Half the difference", value: formatValue(half, 3) },
              { label: "Slope, −sin θ", value: formatValue(slope, 3) },
            ]}
          />
        </div>
      </div>
    </Figure>
  );
}
