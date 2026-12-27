"use client";

/**
 * The fidelity a spectator keeps after one leaked rotation, F = cos²(ε/2),
 * against the leak angle. It opens on the lesson's worked example, ε = 0.05.
 */
import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const MOST = 0.2;
const fidelity = (epsilon: number) => Math.cos(epsilon / 2) ** 2;

export function LeakSweep() {
  const [epsilon, setEpsilon] = useState(0.05);
  const value = fidelity(epsilon);
  const shown = value.toFixed(6);
  const loss = (1 - value).toFixed(6);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 280 : 320;
    const plot = plotFrame({
      width,
      height,
      x: { name: "leak angle ε (rad)", domain: [0, MOST], ticks: [0, 0.05, 0.1, 0.15, 0.2] },
      y: { name: "fidelity of the spectator, F", domain: [0.99, 1], ticks: [0.99, 0.995, 1] },
      right: 20,
    });
    const at = Math.round(plot.x(epsilon) * 100) / 100;
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <line x1={at} y1={plot.top} x2={at} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Curve plot={plot} data={fidelity} />
          <Dots plot={plot} points={[[epsilon, value]]} />
          <Handle
            x={at}
            y={plot.bottom}
            axis="x"
            label="Leak angle"
            valueText={`${epsilon.toFixed(2)} radians, fidelity ${shown}`}
            value={epsilon}
            min={0}
            max={MOST}
            step={0.01}
            fromPoint={([x]) => plot.x.invert(x)}
            onChange={setEpsilon}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Drag the leak angle from 0 to 0.2 rad. The vertical axis runs only from 0.99 to 1. Near ε = 0 the curve is almost flat because the loss is quadratic, and it falls faster the further you drag."
    >
      <FigureCanvas
        role="group"
        label="Fidelity F = cos²(ε/2) against the leak angle ε from 0 to 0.2 radians. It starts flat at 1 and bends down to 0.990 at 0.2 radians."
        draw={draw}
      />
      <Readouts
        className="mt-4 flex flex-wrap gap-x-10 border-t border-rule pt-3 font-sans"
        items={[
          { label: "Leak angle ε", value: `${epsilon.toFixed(2)} rad` },
          { label: "Fidelity F", value: shown },
          { label: "Loss 1 − F", value: loss },
        ]}
      />
    </Figure>
  );
}
