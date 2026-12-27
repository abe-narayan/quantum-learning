"use client";

/**
 * Measuring Z on cos θ|0⟩ + sin θ|1⟩: the two outcomes as bars at +1 and −1,
 * the mean ⟨Z⟩ = cos 2θ and one standard deviation ΔZ = |sin 2θ| from it.
 */
import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Dimension, Label, StateDot } from "@/components/figure/marks";
import { Axes, formatValue, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const px = (value: number) => Math.round(value * 100) / 100;
const two = (value: number) => formatValue(value, 2);
const percent = (chance: number) => `${Math.round(100 * chance)}%`;

export function SpinOutcomes() {
  const [degrees, setDegrees] = useState(30);
  const t = (degrees * Math.PI) / 180;
  const pUp = Math.cos(t) ** 2;
  const pDown = 1 - pUp;
  const mean = Math.cos(2 * t);
  const spread = Math.abs(Math.sin(2 * t));
  const words = `θ = ${degrees} degrees: outcome +1 with probability ${percent(pUp)}, outcome −1 with probability ${percent(pDown)}, mean ${two(mean)}, standard deviation ${two(spread)}`;

  const draw = ({ width, narrow }: Frame) => {
    const plotHeight = narrow ? 260 : 280;
    const height = plotHeight + 36;
    const plot = plotFrame({
      width,
      height: plotHeight,
      x: { name: "value of Z found", domain: [-1.6, 1.6], ticks: [-1, 0, 1] },
      y: { name: "probability", format: percentTick, domain: [0, 1.25], ticks: [0, 0.5, 1] },
    });
    const barWidth = narrow ? 30 : 46;
    const meanX = px(plot.x(mean));
    /* ΔZ is drawn from the mean toward the middle, so it stays on the axis. */
    const towards = mean > 0 ? -1 : 1;
    /* Low enough that a value set above a short line clears the axis name. */
    const strip = plotHeight + 24;

    return {
      height,
      content: (
        <g>
          <Axes plot={plot} />
          {[
            { z: 1, p: pUp, outcome: 0 as const, fill: COLOR.zero },
            { z: -1, p: pDown, outcome: 1 as const, fill: COLOR.one },
          ].map(({ z, p, outcome, fill }) => {
            const x = plot.x(z);
            const y = plot.y(p);
            return (
              <g key={z}>
                <rect x={px(x - barWidth / 2)} y={px(y)} width={barWidth} height={px(plot.bottom - y)} fill={fill} />
                <StateDot cx={px(x - 26)} cy={px(y - 14)} r={9} outcome={outcome} />
                <Label x={px(x - 12)} y={px(y - 8)} halo="panel">
                  {percent(p)}
                </Label>
              </g>
            );
          })}
          <line x1={meanX} y1={plot.top} x2={meanX} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <Label x={meanX} y={plot.top - 6} anchor={mean > 0.7 ? "end" : mean < -0.7 ? "start" : "middle"} halo="panel">
            mean ⟨Z⟩ = {two(mean)}
          </Label>
          {spread > 1e-6 ? (
            <Dimension
              from={towards > 0 ? [meanX, strip] : [px(plot.x(mean - spread)), strip]}
              to={towards > 0 ? [px(plot.x(mean + spread)), strip] : [meanX, strip]}
              value={`ΔZ = ${two(spread)}`}
            />
          ) : (
            <Label x={meanX} y={strip + 5} anchor={mean > 0 ? "end" : "start"}>
              ΔZ = 0
            </Label>
          )}
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The two results of measuring Z on many copies of cos θ|0⟩ + sin θ|1⟩, with their mean and one standard deviation. A definite state has all its weight on one bar and no spread. The spread is largest when the two results are equally likely."
    >
      <FigureCanvas label={`Bars for the two outcomes of Z. ${words}.`} draw={draw} />
      <Slider
        label="State angle θ"
        className="mt-4 max-w-md font-sans"
        value={degrees}
        min={0}
        max={90}
        step={1}
        unit="°"
        endLabels={["0°, |0⟩", "90°, |1⟩"]}
        onChange={setDegrees}
      />
      <Readouts
        className="mt-3 max-w-md font-sans"
        items={[
          { label: "P(+1) = cos² θ", value: percent(pUp), outcome: 0 },
          { label: "P(−1) = sin² θ", value: percent(pDown), outcome: 1 },
        ]}
      />
    </Figure>
  );
}
