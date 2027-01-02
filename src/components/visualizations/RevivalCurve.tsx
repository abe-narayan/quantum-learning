"use client";

/**
 * The chance of finding a qubit in |+⟩ under H = (g ħω/2) Z. Started in |+⟩ it
 * is cos²(gωt/2); started in the eigenstate |0⟩ it stays 1/2.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, formatValue, plotFrame, percentTick } from "@/components/figure/plot";

const PI = Math.PI;
const px = (value: number) => Math.round(value * 100) / 100;

export function RevivalCurve() {
  const [gap, setGap] = useState(1);
  const gapWords = gap === 0 ? "no gap" : `a gap of ${formatValue(gap, 2)} ħω`;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 260 : 280;
    const plot = plotFrame({
      width,
      height,
      x: { name: "time t, in units of 1/ω", domain: [0, 4 * PI], ticks: [0, PI, 2 * PI, 3 * PI, 4 * PI], unit: PI },
      y: { name: "P(+)", format: percentTick, domain: [0, 1.3], ticks: [0, 0.5, 1] },
    });
    return {
      height,
      content: (
        <g>
          <Axes plot={plot} />
          <LevelLine x1={plot.left} x2={plot.right} y={px(plot.y(0.5))} />
          <Curve plot={plot} data={(t) => Math.cos((gap * t) / 2) ** 2} />
          {/* Under the line at t = 2π, where the default curve is at its top. */}
          <Label x={px(plot.x(2 * PI))} y={px(plot.y(0.5) + 20)} anchor="middle" halo="ground">
            {narrow ? "from |0⟩: ½" : "started in |0⟩: always ½"}
          </Label>
          <Label x={plot.left + 6} y={px(plot.y(1.14))} halo="ground">
            {narrow ? "from |+⟩" : "started in |+⟩: cos²(gap · t / 2ħ)"}
          </Label>
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The probability of finding a qubit in |+⟩ over time, with H = (gap/2) Z. Started in |+⟩, a superposition of the two levels, it swings at the angular frequency gap/ħ. Started in the level |0⟩ it never moves. With no gap the two levels are degenerate and nothing changes at all."
    >
      <FigureCanvas
        label={`Probability of measuring plus against time, with ${gapWords}: a curve from the plus state that ${gap === 0 ? "stays at 100%" : "oscillates between 100% and 0%"}, and a flat dashed line at 50% for the zero state.`}
        draw={draw}
      />
      <Slider
        label="Energy gap, in units of ħω"
        className="mt-4 max-w-md font-sans"
        value={gap}
        min={0}
        max={2}
        step={0.25}
        format={(v) => formatValue(v, 2)}
        endLabels={["0", "2"]}
        onChange={setGap}
      />
    </Figure>
  );
}
