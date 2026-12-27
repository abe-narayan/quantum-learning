"use client";

/**
 * p^N against the number of gates N on a logarithmic axis, for four per-gate
 * fidelities at once. Each falls through one half at N = ln 0.5 / ln p.
 */
import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";

const FIDELITIES = [
  { name: "95%", p: 0.95 },
  { name: "99%", p: 0.99 },
  { name: "99.9%", p: 0.999 },
  { name: "99.99%", p: 0.9999 },
];
const DECADES = ["1", "10", "100", "1k", "10k", "100k"];

const count = (n: number) => n.toLocaleString("en-US");

/* A chance as a percentage, or as a power of ten once it is under 0.1%. */
function chance(v: number) {
  if (v >= 0.001) return `${(100 * v).toFixed(v >= 0.01 ? 1 : 2)}%`;
  if (v === 0) return "0";
  const [digits, exponent] = v.toExponential(0).split("e");
  return (
    <>
      {digits} × 10<sup>−{-exponent}</sup>
    </>
  );
}

export function SuccessProbability() {
  /* The handle moves in twentieths of a decade, so 1000 is one of its stops. */
  const [decade, setDecade] = useState(3);
  const n = Math.round(10 ** decade);
  const said = FIDELITIES.map((f) => {
    const v = f.p ** n;
    return `${f.name} gates ${v >= 0.001 ? `${(100 * v).toFixed(1)}%` : "under 0.1%"}`;
  }).join(", ");

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 310 : 360;
    const plot = plotFrame({
      width,
      height,
      x: { name: "gates in a row, N (each step is ten times more)", domain: [0, 5], ticks: [] },
      y: { name: "chance the whole circuit succeeds", format: percentTick, domain: [0, 1], ticks: [0, 0.5, 1] },
      right: 24,
    });
    const at = plot.x(decade);
    return {
      height,
      content: (
        <>
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(0.5)} />
          <Axes plot={plot} xName={false} />
          {DECADES.map((name, k) => (
            <g key={name}>
              <line x1={plot.x(k)} y1={plot.bottom} x2={plot.x(k)} y2={plot.bottom + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={plot.x(k)} y={plot.bottom + 24} anchor="middle" muted>
                {name}
              </Label>
            </g>
          ))}
          <Label x={(plot.left + plot.right) / 2} y={plot.bottom + 46} anchor="middle" muted>
            {narrow ? "gates in a row, N" : "gates in a row, N (each step is ten times more)"}
          </Label>
          <line x1={at} y1={plot.top} x2={at} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {FIDELITIES.map((f) => (
            <Curve key={f.name} plot={plot} data={(x) => f.p ** (10 ** x)} />
          ))}
          <Dots plot={plot} points={FIDELITIES.map((f) => [decade, f.p ** n] as const)} />
          {FIDELITIES.map((f) => {
            const half = Math.log(0.5) / Math.log(f.p);
            /* Rounded, so that server and browser print the same attributes. */
            const x = (gates: number) => Math.round(plot.x(Math.log10(gates)) * 100) / 100;
            return (
              <g key={f.name}>
                {/* Named in a gap in its curve at 0.8, the only place a phone has room
                    for all four, and its crossing of one half is counted below. */}
                <rect
                  x={x(Math.log(0.8) / Math.log(f.p)) - labelWidth(f.name) / 2 - 3}
                  y={plot.y(0.8) - 9}
                  width={labelWidth(f.name) + 6}
                  height={18}
                  fill={COLOR.ground}
                />
                <Label x={x(Math.log(0.8) / Math.log(f.p))} y={plot.y(0.8) + 5.5} anchor="middle">
                  {f.name}
                </Label>
                <Dots plot={plot} points={[[Math.log10(half), 0.5]]} ring />
                <Label x={x(half) - 5} y={plot.y(0.5) + 20} anchor="end" halo="ground">
                  {count(Math.round(half))}
                </Label>
              </g>
            );
          })}
          <Handle
            x={at}
            y={plot.bottom}
            axis="x"
            label="Number of gates"
            valueText={`${count(n)} gates: ${said}`}
            value={decade}
            min={0}
            max={5}
            step={0.05}
            fromPoint={([x]) => plot.x.invert(x)}
            onChange={setDecade}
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
          <i>p</i>
          <sup>
            <i>N</i>
          </sup>{" "}
          for four per-gate fidelities. The rings mark where each curve passes one half, with the gate count there. Drag
          the line to read all four at one depth. The model takes every gate to fail on its own with the same chance, and
          every failure to spoil the result.
        </>
      }
    >
      <FigureCanvas
        role="group"
        label="Success probability against number of gates, on a logarithmic axis. The four curves have the same shape, shifted: they pass 50% at about 14 gates for 95%, 69 for 99%, 693 for 99.9% and 6,931 for 99.99%."
        draw={draw}
      />
      <Readouts
        className="mt-4 flex flex-wrap gap-x-10 border-t border-rule pt-3 font-sans"
        items={[{ label: "Gates N", value: count(n) }, ...FIDELITIES.map((f) => ({ label: f.name, value: chance(f.p ** n) }))]}
      />
    </Figure>
  );
}
