"use client";

/*
 * What the precision register of phase estimation reads, for a phase that may
 * or may not fit in its bits. With t qubits and eigenphase φ the probability of
 * outcome x is |2^-t Σ_k e^{2πik(φ − x/2^t)}|², summed here in closed form.
 */

import { useState } from "react";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth, Tex } from "@/components/figure/marks";
import { Axes, plotFrame, type Plot, percentTick } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

function probabilities(phi: number, t: number) {
  const size = 2 ** t;
  return Array.from({ length: size }, (_, x) => {
    const delta = phi - x / size;
    const below = Math.sin(Math.PI * delta);
    if (Math.abs(below) < 1e-9) return 1;
    const p = (Math.sin(Math.PI * size * delta) / (size * below)) ** 2;
    return p < 1e-12 ? 0 : p;
  });
}

/* The two outcomes either side of φ, the circle closing from the last to 0. */
const bracket = (phi: number, size: number) => {
  const low = Math.floor(phi * size + 1e-9) % size;
  return [low, (low + 1) % size] as const;
};

const percent = (p: number) => (p > 1 - 1e-9 ? "100%" : `${(100 * p).toFixed(1)}%`);

/* Room left of outcome 0 for its bar. */
const LEFT_EDGE = -1 / 16;

function PhiLine({ plot, phi }: { plot: Plot; phi: number }) {
  return (
    <line
      x1={plot.x(phi)}
      x2={plot.x(phi)}
      y1={plot.top}
      y2={plot.bottom}
      stroke={COLOR.ink}
      strokeWidth={STROKE.line}
      strokeDasharray={LEVEL_DASH}
    />
  );
}

function Bins({ plot, values, width }: { plot: Plot; values: readonly number[]; width: number }) {
  return (
    <>
      {values.map((p, x) =>
        p > 0 ? (
          <rect
            key={x}
            x={plot.x(x / values.length) - width / 2}
            y={plot.y(p)}
            width={width}
            height={plot.y(0) - plot.y(p)}
            fill={COLOR.ink}
          />
        ) : null,
      )}
    </>
  );
}

const PHI = 1 / 3;
const PRECISIONS = [3, 4, 5];

/** Three registers on one phase, 1/3: the bins narrow and the weight stays. */
export function PhaseBins() {
  const panels = PRECISIONS.map((t) => {
    const values = probabilities(PHI, t);
    const [low, high] = bracket(PHI, 2 ** t);
    return { t, values, low, high, together: values[low] + values[high] };
  });

  const draw = ({ width, narrow }: Frame) => {
    const each = narrow ? 186 : 200;
    return {
      height: panels.length * each + 24,
      content: panels.map(({ t, values, low, high }, i) => {
        const last = i === panels.length - 1;
        const x = { name: "estimate of φ", domain: [LEFT_EDGE, 1] as const, ticks: [0, 0.25, 0.5, 0.75, 1] };
        const plot = plotFrame({
          width,
          height: each + 24,
          at: [0, i * each],
          x,
          y: { name: `probability, t = ${t}`, format: percentTick, domain: [0, 1], ticks: [0, 0.5, 1] },
        });
        const pitch = plot.x(1 / values.length) - plot.x(0);
        const bar = Math.max(3, Math.min(18, pitch * 0.6));
        return (
          <g key={t}>
            <PhiLine plot={plot} phi={PHI} />
            {/* Only the last panel carries the tick numbers and the axis name. */}
            {last ? (
              <Axes plot={plot} />
            ) : (
              <Axes plot={{ ...plot, xAxis: { ...x, ticks: [] } }} xName={false} />
            )}
            <Bins plot={plot} values={values} width={bar} />
            <Tex x={plot.x(PHI) + 6} y={plot.top + 12} halo="ground">
              φ = 1/3
            </Tex>
            {/* Beside the bars, outward, so that narrow bins never collide. */}
            <Label x={plot.x(low / values.length) - bar / 2 - 5} y={plot.y(values[low]) + 6} anchor="end" halo="ground">
              {percent(values[low])}
            </Label>
            <Label x={plot.x(high / values.length) + bar / 2 + 5} y={plot.y(values[high]) + 6} halo="ground">
              {percent(values[high])}
            </Label>
          </g>
        );
      }),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The probability of each outcome for φ = 1/3, drawn at the estimate x/2ᵗ it stands for, with three, four and five
          precision qubits. The percentages are the two outcomes on either side of the dashed line. Together they hold{" "}
          {percent(panels[0].together)}, {percent(panels[1].together)} and {percent(panels[2].together)}.
        </>
      }
    >
      <FigureCanvas
        widths={[350, 760]}
        label={`Three bar charts of outcome probability for phase one third. ${panels
          .map(
            ({ t, values, low, high }) =>
              `With ${t} qubits the outcomes ${low} and ${high} of ${values.length} have ${percent(values[low])} and ${percent(values[high])}.`,
          )
          .join(" ")}`}
        draw={draw}
      />
    </Figure>
  );
}

/* Steps of 1/96 land on every eighth and on 1/3 and 2/3. */
const STEPS = 96;

function phaseName(n: number) {
  if (n === 0) return "0";
  if (n % 12 === 0) return `${n / 12}/8`;
  if (n % 32 === 0) return `${n / 32}/3`;
  return (n / STEPS).toFixed(3);
}

/** Three precision qubits and a phase the reader drags. */
export function PhaseReadout() {
  const [step, setStep] = useState(36);
  const phi = step / STEPS;
  const values = probabilities(phi, 3);
  const [low, high] = bracket(phi, 8);
  const word = (x: number) => x.toString(2).padStart(3, "0");
  const top = Math.max(...values);
  // Halfway between two estimates the two tie.
  const best = values.flatMap((p, x) => (p > top - 1e-9 ? [x] : []));
  const likely = best.map(word).join(" and ");
  const summary = `φ = ${phaseName(step)}. Most likely: ${likely}, ${percent(top)}${best.length > 1 ? " each" : ""}.`;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 290 : 310;
    const plot = plotFrame({
      width,
      height,
      x: { name: "outcome x, drawn at the phase x/8", domain: [LEFT_EDGE, 1], ticks: [] },
      // Headroom: the handle must clear the value printed on a full bar.
      y: { name: "probability", format: percentTick, domain: [0, 1.35], ticks: [0, 0.5, 1] },
    });
    const pitch = plot.x(1 / 8) - plot.x(0);
    const bar = Math.min(26, pitch * 0.55);
    // The two tallest bars are named, the left one to the left.
    const named = values
      .map((p, x) => ({ p, x }))
      .sort((a, b) => b.p - a.p)
      .slice(0, 2)
      .filter((v) => v.p >= 0.005)
      .sort((a, b) => a.x - b.x);
    // With the φ line between the two named bars, their values stay 6 clear of it.
    const between = named.length === 2 && phi > named[0].x / 8 && phi < named[1].x / 8;
    const line = plot.x(phi);
    return {
      height,
      content: (
        <>
          <PhiLine plot={plot} phi={phi} />
          <Axes plot={plot} />
          {values.map((_, x) => (
            <g key={x}>
              <line
                x1={plot.x(x / 8)}
                x2={plot.x(x / 8)}
                y1={plot.bottom}
                y2={plot.bottom + TICK_LENGTH}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Label x={plot.x(x / 8)} y={plot.bottom + 24} anchor="middle">
                {word(x)}
              </Label>
            </g>
          ))}
          <Bins plot={plot} values={values} width={bar} />
          {named.map(({ p, x }, i) => {
            const centre = plot.x(x / 8);
            const text = percent(p);
            const left = named.length === 2 && i === 0 && centre + bar / 2 - labelWidth(text) > plot.left + 4;
            const right = named.length === 2 && i === 1;
            let end = centre + bar / 2;
            let start = centre - bar / 2;
            if (between) {
              end = Math.min(end, line - 6);
              start = Math.min(Math.max(start, line + 6), plot.right - labelWidth(text));
            }
            return (
              <Label
                key={x}
                x={left ? end : right ? start : centre}
                y={plot.y(p) - 8}
                anchor={left ? "end" : right ? "start" : "middle"}
                halo="ground"
              >
                {text}
              </Label>
            );
          })}
          <Tex x={plot.x(phi) + (phi > 0.85 ? -26 : 26)} y={plot.y(1.27) + 6} anchor={phi > 0.85 ? "end" : "start"} halo="ground">
            φ
          </Tex>
          <Handle
            x={plot.x(phi)}
            y={plot.y(1.27)}
            axis="x"
            label="Phase φ"
            valueText={summary}
            value={step}
            min={0}
            max={STEPS - 1}
            step={1}
            fromPoint={([x]) => plot.x.invert(x) * STEPS}
            onChange={setStep}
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
          Phase estimation with three precision qubits, for any phase. Drag φ, or use the slider. When φ is a multiple of 1/8
          one outcome is certain, and in between the probability spreads. Phases repeat after 1, so just below 1 the weight
          reappears at outcome 000.
        </>
      }
    >
      <FigureCanvas
        role="group"
        widths={[350, 760]}
        label={`Bar chart of the outcome probabilities of the three precision qubits. ${summary}`}
        draw={draw}
      />
      <div className="mt-4 grid gap-x-10 gap-y-4 min-[700px]:grid-cols-2">
        <Slider
          label="Phase φ"
          value={step}
          min={0}
          max={STEPS - 1}
          step={1}
          format={phaseName}
          endLabels={["0", "just below 1"]}
          onChange={setStep}
        />
        <Readouts
          items={[
            { label: "Most likely outcome", value: best.length > 1 ? likely : `${likely}, estimate ${best[0]}/8` },
            { label: best.length > 1 ? "Probability of each" : "Its probability", value: percent(top) },
            // On a multiple of 1/8 (every 12th step) there is only one outcome to name.
            step % 12 === 0
              ? { label: "φ sits on outcome", value: word(low) }
              : { label: `Outcomes ${word(low)} and ${word(high)} together`, value: percent(values[low] + values[high]) },
          ]}
        />
      </div>
    </Figure>
  );
}
