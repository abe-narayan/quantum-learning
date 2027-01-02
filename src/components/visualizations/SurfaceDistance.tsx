"use client";

/**
 * What a surface-code distance buys and what it costs: the illustrative fit
 * p_L = 0.1 (p/p_th)^((d+1)/2) with p_th = 0.01, against odd d, with the
 * 2d² − 1 physical qubits of one patch under the same axis.
 */
import { useState } from "react";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

const THRESHOLD = 0.01;
/* The fit means nothing near one half, so nothing is drawn above it. */
const CUT = 0.5;
const DISTANCES = Array.from({ length: 15 }, (_, i) => 3 + 2 * i);

const qubits = (d: number) => 2 * d * d - 1;
const logical = (p: number, d: number) => 0.1 * (p / THRESHOLD) ** ((d + 1) / 2);
const count = (n: number) => n.toLocaleString("en-US");

export function SurfaceDistance() {
  const [p, setP] = useState(0.001);
  const [d, setD] = useState(23);
  const points = DISTANCES.filter((k) => logical(p, k) <= CUT).map((k) => [k, Math.log10(logical(p, k))] as const);
  /* Above threshold the curve runs on to the distance where the fit reaches the cut. */
  const reach = p > THRESHOLD ? (2 * Math.log(CUT / 0.1)) / Math.log(p / THRESHOLD) - 1 : Infinity;
  const curve = reach < 31 ? [...points, [reach, Math.log10(CUT)] as const] : points;
  /* Near and above threshold the whole curve sits between 0.01 and 1. */
  const zoomed = logical(p, 31) >= 0.01;
  const value = logical(p, d);
  /* In words for a screen reader, and set with a raised exponent on the page. */
  const [digits, exponent] = value.toExponential(1).split("e");
  const said = value > CUT ? "off the fit" : value >= 0.01 ? value.toPrecision(2) : `${digits} times 10 to the ${exponent}`;
  const rate =
    value >= 0.01 ? (
      said
    ) : (
      <>
        {digits} × 10<sup>−{-exponent}</sup>
      </>
    );

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 330 : 370;
    const plot = plotFrame({
      width,
      height: height - 20,
      x: { name: "code distance d", domain: [3, 31], ticks: [] },
      y: zoomed
        ? { name: "logical error rate, as a power of ten", domain: [-2, 0], ticks: [-2, -1.5, -1, -0.5, 0] }
        : { name: "logical error rate, as a power of ten", domain: [-18, 0], ticks: [-15, -10, -5, 0] },
      right: 26,
    });
    const at = plot.x(d);
    const named = narrow ? [3, 11, 21, 31] : [3, 7, 11, 15, 19, 23, 27, 31];
    return {
      height,
      content: (
        <>
          <Axes plot={plot} xName={false} />
          {named.map((k) => (
            <g key={k}>
              <line x1={plot.x(k)} y1={plot.bottom} x2={plot.x(k)} y2={plot.bottom + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={plot.x(k)} y={plot.bottom + 24} anchor="middle" muted>
                {k}
              </Label>
              <Label x={plot.x(k)} y={plot.bottom + 44} anchor="middle" muted>
                {count(qubits(k))}
              </Label>
            </g>
          ))}
          <Label x={(plot.left + plot.right) / 2} y={plot.bottom + 68} anchor="middle" muted>
            {narrow ? "distance d, then physical qubits" : "code distance d, and below it the physical qubits 2d² − 1"}
          </Label>
          <line x1={at} y1={plot.top} x2={at} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {p > THRESHOLD && (
            <LevelLine
              x1={plot.left}
              x2={plot.right}
              y={plot.y(Math.log10(CUT))}
              label={narrow ? "fit not used above 0.5" : "the fit is not used above 0.5"}
              ground="panel"
            />
          )}
          <Curve plot={plot} data={curve} />
          <Dots plot={plot} points={points} />
          <Handle
            x={at}
            y={plot.bottom}
            axis="x"
            label="Code distance"
            valueText={`distance ${d}, ${count(qubits(d))} physical qubits, logical error rate ${said}`}
            value={d}
            min={3}
            max={31}
            step={2}
            fromPoint={([x]) => plot.x.invert(x)}
            onChange={setD}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The fit above against code distance, with the number of physical qubits each distance costs. Its threshold of 0.01 and prefactor of 0.1 are illustrative: both depend on the code, the noise and the decoder. Near and above threshold the axis zooms in to the range 0.01 to 1. Above threshold, read only the direction of the curve. The counts are for one surface-code patch, without the routing space and magic-state factories a real machine also needs."
    >
      <FigureCanvas
        role="group"
        label={`Logical error rate against code distance for a physical error rate of ${p}. ${
          p < THRESHOLD
            ? "Below threshold the logical error rate falls by a constant factor with every step in distance."
            : p > THRESHOLD
              ? "Above threshold the logical error rate rises with distance."
              : "At threshold the logical error rate does not change with distance."
        }`}
        draw={draw}
      />
      <div className="mt-4 grid items-start gap-x-10 gap-y-4 border-t border-rule pt-4 font-sans min-[701px]:grid-cols-2">
        <Slider
          label="Physical error rate p"
          value={p}
          min={0.001}
          max={0.013}
          step={0.001}
          format={(v) => v.toFixed(3)}
          mark={{ value: THRESHOLD, label: "threshold" }}
          onChange={setP}
        />
        <Readouts
          items={[
            { label: "Distance d", value: d },
            { label: "Physical qubits per logical qubit", value: count(qubits(d)) },
            { label: "Logical error rate", value: rate },
            { label: "Physical qubits for 50 logical", value: count(50 * qubits(d)) },
          ]}
        />
      </div>
    </Figure>
  );
}
