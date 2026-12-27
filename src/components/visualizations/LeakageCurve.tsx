"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth } from "@/components/figure/marks";
import { Axes, Curve, plotFrame, percentTick } from "@/components/figure/plot";

const X_MAX = 3;

/**
 * The largest probability of finding the spin against the field, for a field
 * turning at ω and a spin that started along it: the exact rotating-frame result
 * x² sin²θ / (1 + 2x cosθ + x²), with x = ω/ω₀.
 */
export const leakage = (x: number, theta: number) => (x * Math.sin(theta)) ** 2 / (1 + 2 * x * Math.cos(theta) + x * x);

export function LeakageCurve({ ariaLabel }: { ariaLabel: string }) {
  const [degrees, setDegrees] = useState(60);
  const theta = (degrees * Math.PI) / 180;
  const slow = (x: number) => (x * Math.sin(theta)) ** 2;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 290 : 330;
    const plot = plotFrame({
      width,
      height,
      x: { name: "ω/ω₀", domain: [0, X_MAX] },
      y: { name: "largest probability of the other state", format: percentTick, domain: [0, 1.05], ticks: [0, 0.25, 0.5, 0.75, 1] },
    });
    // Each name sits where its curve is, clear of the other.
    const nameAt = narrow ? 2.95 : 2.7;
    const slowX = Math.min(2.6, 0.93 / Math.max(Math.sin(theta), 0.3));
    const slowName = "slow-turn estimate";
    // Where the name would run off the plot, it ends at the right edge, above its curve.
    const fits = plot.x(slowX) + 8 + labelWidth(slowName) <= plot.right;
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={slow} dashed />
          <Curve plot={plot} data={(x) => leakage(x, theta)} />
          <Label x={plot.x(nameAt)} y={Math.max(plot.top + 16, plot.y(leakage(nameAt, theta)) - 10)} anchor="end" halo="ground">
            exact
          </Label>
          <Label
            x={fits ? plot.x(slowX) + 8 : plot.right}
            y={Math.max(plot.top + 16, plot.y(Math.min(1, slow(fits ? slowX : X_MAX))) + (fits ? 16 : -10))}
            anchor={fits ? "start" : "end"}
            halo="ground"
          >
            {slowName}
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      caption="Exact: the peak of the oscillating probability for a spin that starts along the field. Dashed: (ω sin θ/ω₀)², its small-ω form. Both follow from the rotating-frame solution of the same Hamiltonian."
    >
      <div className="grid gap-4">
        <FigureCanvas label={ariaLabel} draw={draw} />
        <Slider
          label="Half-angle θ"
          value={degrees}
          min={10}
          max={170}
          step={5}
          unit="°"
          endLabels={["10°", "170°"]}
          onChange={setDegrees}
          className="max-w-96"
        />
      </div>
    </Figure>
  );
}
