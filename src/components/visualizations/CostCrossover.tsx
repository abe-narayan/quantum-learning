"use client";

import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Leader, Tex } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { formatPower } from "@/components/figure/scale";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * An illustration, not data: a quantum cost n³ against a classical cost 2^(n/5).
 * The classical one is exponential and yet smaller up to n = 99; the two are
 * equal near n = 99.55, where 3 log n = (n/5) log 2.
 */
const quantum = (n: number) => n ** 3;
const classical = (n: number) => 2 ** (n / 5);
const CROSS = 99.55;
const TESTED = 50;

const count = (v: number) =>
  v < 10 ? v.toFixed(1) : v < 1e7 ? Math.round(v).toLocaleString("en-US") : formatPower(v);

export function CostCrossover() {
  const [n, setN] = useState(TESTED);

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 330 : 370;
    const plot = plotFrame({
      width: w,
      height,
      x: { name: "input size n", domain: [0, 140], ticks: [0, 50, 100] },
      y: { name: "log₁₀ (cost)", domain: [0, 9], ticks: [0, 3, 6, 9] },
    });
    const logQ = (v: number) => Math.log10(quantum(v));
    const logC = (v: number) => Math.log10(classical(v));
    const x = plot.x(n);
    return {
      height,
      content: (
        <>
          <rect x={plot.x(0)} y={plot.top} width={plot.x(TESTED) - plot.x(0)} height={plot.bottom - plot.top} fill={COLOR.fill} />
          <Label x={plot.x(TESTED / 2)} y={plot.top + 18} anchor="middle">
            sizes tested
          </Label>
          <Axes plot={plot} />
          <Curve plot={plot} data={logQ} from={2} />
          <Curve plot={plot} data={logC} from={2} dashed />
          <Label x={plot.x(34)} y={plot.y(5.35)} anchor="end">
            quantum
          </Label>
          <Tex x={plot.x(34) + 6} y={plot.y(5.35)}>
            n^3
          </Tex>
          <Label x={plot.x(114)} y={plot.y(8.05)} anchor="end">
            classical
          </Label>
          <Tex x={plot.x(114) + 6} y={plot.y(8.05)}>
            {"2^{n/5}"}
          </Tex>
          {/* Before the label, whose halo then breaks the cursor line where the two cross. */}
          <line x1={x} x2={x} y1={plot.bottom} y2={plot.y(Math.max(logQ(n), logC(n)))} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Leader points={[[plot.x(CROSS), plot.y(logC(CROSS)) + 8], [plot.x(CROSS), plot.y(3.5)]]} />
          <Label x={plot.x(CROSS)} y={plot.y(3.5) + 20} anchor="middle" halo="ground">
            cross near n = 100
          </Label>
          <Dots plot={plot} points={[[n, logQ(n)]]} />
          <Dots plot={plot} points={[[n, logC(n)]]} ring />
          <Handle
            x={x}
            y={plot.bottom}
            axis="x"
            label="Input size n"
            value={n}
            min={2}
            max={140}
            step={1}
            valueText={`n = ${n}, quantum cost ${count(quantum(n))}, classical cost ${count(classical(n))}`}
            fromPoint={([px]) => plot.x.invert(px)}
            onChange={setN}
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
          Drag the handle to read both costs at any <var>n</var>. The quantum cost <var>n</var>
          <sup>3</sup> (filled dot) is above the classical cost 2<sup>
            <var>n</var>/5
          </sup>{" "}
          (ring, dashed line) up to <var>n</var> = 99, although only the classical one grows exponentially. The two
          functions are invented to show the point, and the vertical scale is logarithmic.
        </>
      }
    >
      <div className="grid items-center gap-x-10 gap-y-5 min-[701px]:grid-cols-[minmax(0,1fr)_15rem]">
        <FigureCanvas
          role="group"
          label="Cost against input size n on a logarithmic scale. The quantum cost n cubed lies above the classical cost 2 to the n over 5 for every n from 2 to 99. They cross just below n = 100, after which the exponential cost is the larger one. The sizes up to 50 are shaded as the range tested."
          draw={draw}
          widths={[350, 620]}
        />
        <Readouts
          items={[
            { label: "n", value: String(n) },
            { label: "Quantum cost", value: count(quantum(n)) },
            { label: "Classical cost", value: count(classical(n)) },
          ]}
        />
      </div>
    </Figure>
  );
}
