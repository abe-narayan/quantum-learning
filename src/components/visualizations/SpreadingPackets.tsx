"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Slider } from "@/components/figure/controls";
import { Label, labelWidth } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* A smooth bump on [−1, 1] with χ(0) = 1, and its derivative. */
const bump = (u: number) => (Math.abs(u) < 1 ? Math.exp(1 - 1 / (1 - u * u)) : 0);
const slope = (u: number) => (Math.abs(u) < 1 ? bump(u) * (-2 * u) / (1 - u * u) ** 2 : 0);

/* Midpoint rule over [−1, 1]; both integrands vanish flat at the ends. */
function integral(f: (u: number) => number) {
  const n = 2000;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += f(-1 + ((i + 0.5) * 2) / n);
  return (sum * 2) / n;
}

const NORM = Math.sqrt(integral((u) => bump(u) ** 2));
const SLOPE_NORM = Math.sqrt(integral((u) => slope(u) ** 2));

/* The momentum being approached, ħ = 1. */
const P = 6;

export const packetPeak = (L: number) => 1 / (Math.sqrt(L) * NORM);
/* ‖(p̂ − p)ψ_L‖ = ‖χ′‖ / (L‖χ‖). */
export const momentumError = (L: number) => SLOPE_NORM / (L * NORM);

export function SpreadingPackets() {
  const [L, setL] = useState(3);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 250 : 290;
    const plot = plotFrame({
      width,
      height,
      x: { name: "position x", domain: [-16, 16], ticks: [-16, -8, 0, 8, 16] },
      y: { name: "Re ψ(x)", domain: [-0.8, 0.8], ticks: [-0.5, 0, 0.5] },
    });
    const envelope = (x: number) => packetPeak(L) * bump(x / L);
    const path = (sign: 1 | -1) => {
      const n = 240;
      return Array.from({ length: n + 1 }, (_, i) => {
        const x = -L + (2 * L * i) / n;
        return `${i === 0 ? "M" : "L"}${plot.x(x).toFixed(1)} ${plot.y(sign * envelope(x)).toFixed(1)}`;
      }).join("");
    };
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          {([1, -1] as const).map((sign) => (
            <path key={sign} d={path(sign)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          ))}
          <Curve plot={plot} data={(x) => envelope(x) * Math.cos(P * x)} />
          <Label x={Math.min(plot.x(L) + 4, width - labelWidth("x = L"))} y={plot.y(0) - 8} halo="ground">
            x = L
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          Normalized packets χ(<i>x</i>/<i>L</i>) <i>e</i>
          <sup>
            <i>ipx</i>
          </sup>{" "}
          with <i>p</i> = 6 and a smooth bump χ on [−1, 1]; the thin lines are the envelope. Widening the packet lowers its
          peak like 1/√<i>L</i> and its momentum error like 1/<i>L</i>, so it gets ever closer to the eigenvalue equation
          and converges to no state.
        </>
      }
    >
      <FigureCanvas
        label={`An oscillating wave packet of half-width ${L} inside a smooth envelope. Its peak height is ${packetPeak(L).toFixed(2)} and its momentum error is ${momentumError(L).toFixed(3)}. A wider packet is lower and has a smaller error.`}
        draw={draw}
      />
      <Slider className="mt-3 max-w-md" label="Half-width L" value={L} min={2} max={16} step={0.5} onChange={setL} />
      <Readouts
        className="mt-3 max-w-xs"
        items={[
          { label: "Peak height", value: packetPeak(L).toFixed(3) },
          { label: "‖(p̂ − p)ψ‖", value: momentumError(L).toFixed(3) },
          { label: "Error × L", value: (momentumError(L) * L).toFixed(2) },
        ]}
      />
    </Figure>
  );
}
