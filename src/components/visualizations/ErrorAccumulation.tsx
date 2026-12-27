"use client";

/**
 * How one small rotation error per gate adds up over many gates, for a qubit
 * that starts in |0⟩ with every error about the x axis.
 *
 *   same sign:    the angles add, F = cos²(Nε/2)
 *   random sign:  the average over signs, F = (1 + cos^N ε)/2
 *   never undone: each error multiplies on its own, F = cos^2N(ε/2)
 */
import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const sameSign = (n: number, e: number) => Math.cos((n * e) / 2) ** 2;
const randomSign = (n: number, e: number) => (1 + Math.cos(e) ** n) / 2;
const neverUndone = (n: number, e: number) => Math.cos(e / 2) ** (2 * n);

const show = (v: number) => v.toFixed(v > 0 && v < 0.01 ? 4 : 3);

/* The third curve's dash, told apart from the second's (10 5) and a level (6 4). */
const DOTTED = "2 4";

/* The dash of each curve, in the order of `series`. */
const DASHES = [undefined, "10 5", DOTTED];

/* Its mark at the gate count being read: a disc, a ring, a square. */
function Mark({ kind, x, y }: { kind: number; x: number; y: number }) {
  const paint = { fill: kind === 1 ? COLOR.ground : COLOR.ink, stroke: COLOR.ink, strokeWidth: STROKE.outline };
  return kind === 2 ? <rect x={x - 4} y={y - 4} width={8} height={8} {...paint} /> : <circle cx={x} cy={y} r={4} {...paint} />;
}

/* The curve and its mark, beside its readout. */
function Sample({ kind }: { kind: number }) {
  return (
    <svg width={40} height={12} viewBox="0 0 40 12" aria-hidden className="mr-2 inline-block">
      <line x1={0} y1={6} x2={40} y2={6} stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeDasharray={DASHES[kind]} />
      <Mark kind={kind} x={20} y={6} />
    </svg>
  );
}

export function ErrorAccumulation({ mode }: { mode: "infidelity" | "fidelity" }) {
  const loss = mode === "infidelity";
  const epsilon = loss ? 0.02 : 0.1;
  const most = loss ? 100 : 180;
  const [n, setN] = useState(100);

  const of = (f: (n: number, e: number) => number) => (x: number) => (loss ? 1 - f(x, epsilon) : f(x, epsilon));
  const series = [
    { name: "same sign", value: of(sameSign) },
    { name: "random sign", value: of(randomSign) },
    ...(loss ? [] : [{ name: "never undone", value: of(neverUndone) }]),
  ];
  const said = series.map((s) => `${s.name} ${show(s.value(n))}`).join(", ");

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 290 : 330;
    const plot = plotFrame({
      width,
      height,
      x: { name: "gates in a row, N", domain: [0, most] },
      y: {
        name: loss ? "infidelity, 1 − F" : "fidelity of the spectator, F",
        /* The room above the largest value holds the knob, off every mark. */
        domain: loss ? [0, 0.8] : [0, 1.12],
        ticks: loss ? [0, 0.2, 0.4, 0.6, 0.8] : [0, 0.5, 1],
      },
      /* The fidelity curves are named past their right ends. */
      right: loss ? 24 : 106,
    });
    /* Rounded, so that server and browser print the same attributes. */
    const px = (v: number) => Math.round(v * 100) / 100;
    const at = px(plot.x(n));
    /* Names of the three fidelity curves, kept 20 px apart. */
    const past = series.map((s) => px(plot.y(s.value(most)) + 5));
    if (!loss) {
      past[0] = Math.min(past[0], past[1] - 20);
      past[2] = Math.max(past[2], past[1] + 20);
    }

    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <line x1={at} y1={plot.top} x2={at} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Curve plot={plot} data={series[0].value} />
          <Curve plot={plot} data={series[1].value} dashed />
          {!loss && (
            <path
              d={Array.from({ length: most + 1 }, (_, i) => `${i ? "L" : "M"}${px(plot.x(i))} ${px(plot.y(series[2].value(i)))}`).join("")}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.curve}
              strokeDasharray={DOTTED}
            />
          )}
          {series.map((s, i) => (
            <Mark key={s.name} kind={i} x={at} y={px(plot.y(s.value(n)))} />
          ))}
          {loss ? (
            <>
              <Label x={plot.x(70)} y={plot.y(series[0].value(70)) - 8} anchor="end" halo="ground">
                same sign
              </Label>
              <Label x={plot.x(72)} y={plot.y(series[1].value(72)) - 12} anchor="middle" halo="ground">
                random sign
              </Label>
            </>
          ) : (
            series.map((s, i) => (
              <Label key={s.name} x={plot.right + 10} y={past[i]}>
                {s.name}
              </Label>
            ))
          )}
          <Handle
            x={at}
            y={plot.top}
            axis="x"
            label="Number of gates"
            valueText={`${n} gates: ${said}`}
            value={n}
            min={0}
            max={most}
            step={1}
            fromPoint={([x]) => plot.x.invert(x)}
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
        loss
          ? "Infidelity after N gates that each miss by ε = 0.02 rad about the x axis, for a qubit that starts in |0⟩. With the same sign every time the curve bends upward; with a random sign (dashed, the average over all signs) it stays close to the axis. Drag the line to read any gate count. Relaxation, dephasing and any drift of ε are left out."
          : "Fidelity of a spectator that starts in |0⟩ and picks up a leak of ε = 0.1 rad at every gate on its neighbor. Leaks of one sign add into a single rotation, which carries the spectator away and, after about 63 gates, all the way around again. Drag the line to read any gate count. A real chip mixes these cases."
      }
    >
      <FigureCanvas
        role="group"
        label={
          loss
            ? "Infidelity against number of gates. Errors of the same sign rise steeply, to 0.71 at 100 gates. Errors of random sign stay near zero, 0.0099 at 100 gates."
            : "Spectator fidelity against number of gates. Leaks of the same sign swing between 1 and 0 with a period of about 63 gates. Random signs and errors never undone fall smoothly, to 0.70 and 0.64 at 180 gates."
        }
        draw={draw}
      />
      <Readouts
        className="mt-4 flex flex-wrap gap-x-10 border-t border-rule pt-3 font-sans"
        items={[
          { label: "Gates N", value: n },
          ...series.map((s, i) => ({
            label: (
              <>
                <Sample kind={i} />
                {s.name}
              </>
            ),
            value: show(s.value(n)),
          })),
        ]}
      />
    </Figure>
  );
}
