"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const N = 6;

/* How many of the 2^N basis strings have k copies in |00⟩. */
const COUNT = [1, 6, 15, 20, 15, 6, 1];

/**
 * The Schmidt coefficient of every basis string of six copies of
 * √p|00⟩ + √(1−p)|11⟩, λ_k = p^k (1−p)^(6−k), sorted from k = 6 to k = 0.
 * Each type is one level step, because its strings share one coefficient.
 */
export function TypeStaircase({ caption }: { caption: string }) {
  const [p, setP] = useState(0.9);
  const log = (k: number) => k * Math.log10(p) + (N - k) * Math.log10(1 - p);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 260 : 300;
    const plot = plotFrame({
      width,
      height,
      x: { name: "basis strings, sorted by k", domain: [0, 64], ticks: [0, 16, 32, 48, 64] },
      /* The margin below -6 holds the k = 0 step and its number. */
      y: { name: "log₁₀ of the coefficient λ", domain: [-7, 0], ticks: [-6, -4, -2, 0] },
      right: 18,
    });
    const steps: { k: number; from: number; to: number }[] = [];
    let from = 0;
    for (let k = N; k >= 0; k -= 1) {
      steps.push({ k, from, to: from + COUNT[k] });
      from += COUNT[k];
    }
    const x = (v: number) => plot.x(v);
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          {steps.map(({ k, from, to }) => (
            <g key={k}>
              <line x1={x(from)} x2={x(to)} y1={plot.y(log(k))} y2={plot.y(log(k))} stroke={COLOR.ink} strokeWidth={4} />
              {/* A short upright stroke at each end keeps neighbouring steps apart. */}
              <line x1={x(to)} x2={x(to)} y1={plot.y(log(k)) - 6} y2={plot.y(log(k)) + 6} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              {/* Numbers go under the steps: the first step is at the very top, under the axis name. */}
              <Label
                x={k === N ? x(from) + 4 : x((from + to) / 2)}
                y={plot.y(log(k)) + 21}
                anchor={k === N ? "start" : "middle"}
              >
                {String(k)}
              </Label>
            </g>
          ))}
        </>
      ),
    };
  };

  const largest = p ** N;
  const next = p ** (N - 1) * (1 - p);
  const label = `Schmidt coefficient of each of the 64 basis strings for six copies at p = ${p.toFixed(2)}, on a logarithmic scale. The strings are sorted by k, and the seven types form seven level steps, numbered k = 6 to 0 from the left. Within a step every coefficient is the same. Between neighbouring steps the ratio is ${(largest / next).toFixed(2)}.`;

  return (
    <Figure panel caption={caption} className="not-prose">
      <FigureCanvas label={label} draw={draw} smallest={280} />
      <div className="mt-4 max-w-md">
        <Slider
          label="Weight p of |00⟩"
          value={p}
          min={0.5}
          max={0.9}
          step={0.05}
          format={(v) => v.toFixed(2)}
          onChange={setP}
        />
        <p className="mt-2 font-sans text-t2">
          Neighboring types differ by a factor p/(1−p) = <span className="font-semibold">{(p / (1 - p)).toFixed(2)}</span>.
        </p>
      </div>
    </Figure>
  );
}
