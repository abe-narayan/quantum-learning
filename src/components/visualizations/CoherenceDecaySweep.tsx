"use client";

/**
 * Population and coherence decaying in real time, P₁ = exp(−t/T₁) and
 * |ρ₀₁(t)/ρ₀₁(0)| = exp(−t/T₂), with T₁ fixed at the lesson's 80 μs and T₂
 * dragged up to the 2T₁ ceiling. It opens on the worked example, T₂ = 30 μs.
 */
import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, greek, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const T1 = 80;
const CEILING = 2 * T1;
const SHORTEST = 10;
const LONGEST_TIME = 200;
const ONE_OVER_E = Math.exp(-1);

const decay = (time: number) => (t: number) => Math.exp(-t / time);
/* Named by the share of 1/T₂ that relaxation carries, T₂/2T₁. */
const regimeOf = (ratio: number) => (ratio >= 1.5 ? "T₁-limited" : ratio < 1 ? "T₂-limited" : "mixed");

export function CoherenceDecaySweep() {
  const [t2, setT2] = useState(30);
  const ratio = t2 / T1;
  const atT1 = decay(t2)(T1);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 320 : 360;
    const plot = plotFrame({
      width,
      height,
      x: { name: "time t (μs)", domain: [0, LONGEST_TIME], ticks: [0, 50, 100, 150, 200] },
      y: { name: "fraction remaining", domain: [0, 1], ticks: [0, 0.5, 1] },
      right: 20,
    });
    const px = (v: number) => Math.round(v * 100) / 100;
    const level = px(plot.y(ONE_OVER_E));
    const one = px(plot.x(T1));
    const two = px(plot.x(t2));
    /* Close together, the two names turn away from each other. */
    const close = Math.abs(one - two) < 34;
    const twoLeft = close && t2 < T1;
    const oneLeft = close && t2 > T1;
    const key = [
      { y: plot.top + 10, dash: undefined, name: "population P₁" },
      { y: plot.top + 32, dash: "10 5", name: "coherence" },
    ];
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          {/* Named on the axis, where no curve or time constant can reach it. */}
          <LevelLine x1={plot.left} x2={plot.right} y={level} />
          <Label x={plot.left - 9} y={level + 5.5} anchor="end" muted>
            1/e
          </Label>
          {[one, two].map((x, i) => (
            <line key={i} x1={x} y1={level} x2={x} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          ))}
          <Curve plot={plot} data={decay(T1)} />
          <Curve plot={plot} data={decay(t2)} dashed />
          <Dots plot={plot} points={[[T1, ONE_OVER_E]]} />
          <Dots plot={plot} points={[[t2, ONE_OVER_E]]} ring />
          {t2 === T1 ? (
            <Label x={one + 8} y={level - 8} halo="ground">
              {greek("T₁ = T₂")}
            </Label>
          ) : (
            <>
              <Label x={oneLeft ? one - 8 : one + 8} y={level - 8} anchor={oneLeft ? "end" : "start"} halo="ground">
                {greek("T₁")}
              </Label>
              <Label x={twoLeft ? two - 8 : two + 8} y={level - 8} anchor={twoLeft ? "end" : "start"} halo="ground">
                {greek("T₂")}
              </Label>
            </>
          )}
          {key.map(({ y, dash, name }) => (
            <g key={name}>
              <line
                x1={plot.right - 154}
                y1={y}
                x2={plot.right - 122}
                y2={y}
                stroke={COLOR.ink}
                strokeWidth={STROKE.curve}
                strokeDasharray={dash}
              />
              <Label x={plot.right - 114} y={y + 5.5}>
                {greek(name)}
              </Label>
            </g>
          ))}
          <Handle
            x={two}
            y={plot.bottom}
            axis="x"
            label="Coherence time T2"
            valueText={`${t2} microseconds, ${ratio.toFixed(2)} times T1, ${regimeOf(ratio)}`}
            value={t2}
            min={SHORTEST}
            max={CEILING}
            step={5}
            fromPoint={([x]) => plot.x.invert(x)}
            onChange={setT2}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="T₁ is fixed at 80 μs. Raise T₂ toward 2T₁ = 160 μs and watch what the dashed coherence curve, |ρ₀₁(t)/ρ₀₁(0)|, does next to the population curve."
    >
      <FigureCanvas
        role="group"
        label={`Two exponential decays against time in microseconds. The population falls to 1/e at T1 = 80 microseconds; the coherence, dashed, falls to 1/e at T2 = ${t2} microseconds.`}
        draw={draw}
      />
      <Readouts
        className="mt-4 flex flex-wrap gap-x-10 border-t border-rule pt-3 font-sans"
        items={[
          { label: "Coherence time T₂", value: `${t2} μs` },
          { label: "T₂ / T₁", value: ratio.toFixed(2) },
          { label: "Regime", value: regimeOf(ratio) },
          { label: "P₁ at t = T₁", value: ONE_OVER_E.toFixed(2) },
          { label: "Coherence at t = T₁", value: atT1.toFixed(2) },
        ]}
      />
    </Figure>
  );
}
