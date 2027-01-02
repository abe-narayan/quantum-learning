"use client";

/**
 * The powers of a mod N against the exponent x, for a base the reader picks.
 * The first return to 1 is the order r, marked with a dimension line.
 */
import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Dimension, Label } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { BaseChoice } from "./BaseChoice";

/** a^x mod N for x = 0 to count − 1, by repeated multiplication. */
export function powersMod(a: number, N: number, count: number) {
  const out = [1 % N];
  while (out.length < count) out.push((out[out.length - 1] * a) % N);
  return out;
}

export function OrderSequence({ N, bases, initial }: { N: number; bases: readonly number[]; initial: number }) {
  const [a, setA] = useState(initial);
  const r = powersMod(a, N, N + 1).indexOf(1, 1);
  const cycle = powersMod(a, N, r).join(", ");

  const draw = ({ width, narrow }: Frame) => {
    const last = narrow ? 11 : 15;
    const values = powersMod(a, N, last + 1);
    const height = 320;
    const plot = plotFrame({
      width,
      height,
      x: { name: "exponent x", domain: [-0.5, last + 0.5], ticks: narrow ? [0, 4, 8] : [0, 4, 8, 12] },
      y: { name: `${a}ˣ mod ${N}`, domain: [0, N + 6], ticks: [0, 5, 10, 15] },
    });
    const base = plot.y(0);
    /* The dimension line for r, above the tallest possible value. */
    const top = plot.y(N + 4);
    return {
      height,
      content: (
        <>
          <Dimension from={[plot.x(0), top]} to={[plot.x(r), top]} value={`r = ${r}`} />
          {[0, r].map((x) => (
            <line
              key={x}
              x1={plot.x(x)}
              x2={plot.x(x)}
              y1={top}
              y2={plot.y(1) - 30}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
              opacity={0.5}
            />
          ))}
          <Axes plot={plot} />
          {values.map((v, x) => (
            <g key={x}>
              <line x1={plot.x(x)} x2={plot.x(x)} y1={base} y2={plot.y(v)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <circle
                cx={plot.x(x)}
                cy={plot.y(v)}
                r={v === 1 ? 5.5 : 4}
                fill={v === 1 ? COLOR.ink : COLOR.panel}
                stroke={COLOR.ink}
                strokeWidth={STROKE.outline}
              />
              <Label x={plot.x(x)} y={plot.y(v) - 11} anchor="middle" halo="panel">
                {v}
              </Label>
            </g>
          ))}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={`Powers of a mod ${N}, each one found by multiplying the last by a and reducing. Solid dots mark the value 1. After x = 0 it first comes back at x = r, and from there the list repeats.`}
    >
      <div className="@container">
        <FigureCanvas
          label={`The powers of ${a} mod ${N} against the exponent. The values repeat ${cycle}, so the order r is ${r}.`}
          draw={draw}
        />
        <BaseChoice bases={bases} value={a} onChange={setA} />
        <p className="sr-only" role="status">{`Base ${a}: order ${r}, repeating ${cycle}.`}</p>
      </div>
    </Figure>
  );
}
