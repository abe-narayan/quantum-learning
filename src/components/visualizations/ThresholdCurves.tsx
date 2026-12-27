"use client";

import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { formatPower } from "@/components/figure/scale";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * The empirical fit p_L = A (p/p_th)^((d+1)/2) with an illustrative prefactor
 * A = 0.1 and threshold p_th = 0.01. Both are chosen, not measured. The formula
 * means nothing once p_L approaches one half, so each curve stops there.
 */
const A = 0.1;
const PTH = 0.01;
const DISTANCES = [3, 5, 7] as const;
const logical = (p: number, d: number) => A * (p / PTH) ** ((d + 1) / 2);
/** log10 of the physical rate at which a curve reaches p_L = 0.5. */
const ceiling = (d: number) => Math.log10(PTH * (0.5 / A) ** (2 / (d + 1)));
const X_MIN = -3;
const X_MAX = Math.log10(0.02);

export function ThresholdCurves() {
  const [x, setX] = useState(Math.log10(0.002));
  const p = 10 ** x;

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 340 : 380;
    const plot = plotFrame({
      width: w,
      height,
      x: { name: "log₁₀ (physical error rate p)", domain: [X_MIN, X_MAX], ticks: [-3, -2.5, -2] },
      y: { name: "log₁₀ (logical error rate)", domain: [-5, 0], ticks: [-5, -4, -3, -2, -1, 0] },
    });
    const at = plot.x(x);
    const thresholdX = plot.x(Math.log10(PTH));
    const top = Math.max(...DISTANCES.map((d) => logical(p, d)).filter((v) => v <= 0.5), 1e-5);
    return {
      height,
      content: (
        <>
          <line x1={thresholdX} x2={thresholdX} y1={plot.bottom} y2={plot.top} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={thresholdX - 6} y={plot.top + 16} anchor="end">
            threshold, p = 0.01
          </Label>
          <Axes plot={plot} />
          {DISTANCES.map((d) => (
            <Curve key={d} plot={plot} data={(v) => Math.log10(logical(10 ** v, d))} to={Math.min(X_MAX, ceiling(d))} />
          ))}
          {/* Above the two upper lines and below the lowest, where each is clear. */}
          {DISTANCES.map((d) => {
            // The lowest label starts to the right of the handle's first position.
            const v = d === 7 ? -2.64 : -2.75;
            return (
              <Label
                key={d}
                x={plot.x(v)}
                y={plot.y(Math.log10(logical(10 ** v, d))) + (d === 7 ? 19 : -7)}
                anchor={d === 7 ? "start" : "end"}
                halo="ground"
              >
                d = {d}
              </Label>
            );
          })}
          <line x1={at} x2={at} y1={plot.bottom} y2={plot.y(Math.log10(top))} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Dots
            plot={plot}
            points={DISTANCES.filter((d) => logical(p, d) <= 0.5).map((d) => [x, Math.log10(logical(p, d))])}
          />
          <Handle
            x={at}
            y={plot.bottom}
            axis="x"
            label="Physical error rate"
            value={x}
            min={X_MIN}
            max={X_MAX}
            step={0.01}
            valueText={`p = ${p.toFixed(4)}, ${DISTANCES.map((d) => `distance ${d}: ${formatPower(logical(p, d), 2)}`).join(", ")}`}
            fromPoint={([px]) => plot.x.invert(px)}
            onChange={setX}
          />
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
          A fitted model, not a theorem:{" "}
          <span className="whitespace-nowrap">
            <var>p</var>
            <sub>L</sub> = 0.1 (<var>p</var>/<var>p</var>
            <sub>th</sub>)<sup>(<var>d</var>+1)/2</sup>
          </span>
          , with the prefactor and <var>p</var>
          <sub>th</sub> = 0.01 chosen for illustration. Drag the handle. Below threshold a larger code distance{" "}
          <var>d</var> lowers <var>p</var>
          <sub>L</sub>, above it a larger distance raises it. Each curve stops where <var>p</var>
          <sub>L</sub> reaches 0.5.
        </>
      }
    >
      <div className="grid items-center gap-x-10 gap-y-5 min-[701px]:grid-cols-[minmax(0,1fr)_15rem]">
        <FigureCanvas
          role="group"
          label="Logical error rate against physical error rate on logarithmic scales for code distances 3, 5 and 7. The three curves cross at the threshold, p = 0.01. Below it, distance 7 has the lowest logical error rate and distance 3 the highest; above it the order is reversed."
          draw={draw}
          widths={[350, 620]}
        />
        <Readouts
          items={[
            { label: "p", value: formatPower(p, 2) },
            ...DISTANCES.map((d) => ({
              label: `d = ${d}`,
              value: logical(p, d) <= 0.5 ? formatPower(logical(p, d), 2) : "above 0.5",
            })),
            { label: "Factor per step of 2 in d", value: (p / PTH).toFixed(2) },
          ]}
        />
      </div>
    </Figure>
  );
}
