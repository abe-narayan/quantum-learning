"use client";

import { useState } from "react";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Ket, Label } from "@/components/figure/marks";
import { linearScale } from "@/components/figure/scale";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { SimulatorFrame } from "@/components/simulators/shared/SimulatorFrame";
import { Complex } from "@/lib/quantum/complex";
import { measure } from "@/lib/quantum/measurement";
import { StateVector } from "@/lib/quantum/state";
import { ProbabilityStrip } from "../ProbabilityStrip";

const START = Math.SQRT1_2;
const NONE = { zeros: 0, ones: 0, last: null as 0 | 1 | null };

const signed = (value: number) => (value <= -0.005 ? "−" : "") + Math.abs(value).toFixed(2);

/**
 * One qubit α|0⟩ + β|1⟩, its two amplitudes, the chances they give and the
 * results of measuring it. β is set by normalization, so the one control is α,
 * sign included. Each measurement prepares the same state again.
 */
export function SuperpositionJourney() {
  const [alpha, setAlpha] = useState(START);
  const [tally, setTally] = useState(NONE);

  const beta = Math.sqrt(Math.max(0, 1 - alpha * alpha));
  const state = new StateVector([new Complex(alpha), new Complex(beta)]);
  const [p0] = state.probabilities();
  const percent = Math.round(p0 * 100);
  const total = tally.zeros + tally.ones;
  const written = `${signed(alpha)}|0⟩ + ${signed(beta)}|1⟩`;

  function change(value: number) {
    // The controls move in hundredths, so ±0.71 stands for the equal superposition.
    const next = Math.abs(value) === 0.71 ? Math.sign(value) * START : value;
    if (next === alpha) return;
    setAlpha(next);
    // A new α is a new state, and old results say nothing about it.
    setTally(NONE);
  }

  function run(count: number) {
    const results = Array.from({ length: count }, () => measure(state).outcome.index as 0 | 1);
    const zeros = results.filter((r) => r === 0).length;
    setTally((t) => ({ zeros: t.zeros + zeros, ones: t.ones + count - zeros, last: results[count - 1] }));
  }

  function draw({ width, narrow }: Frame) {
    const margin = narrow ? 20 : 36;
    const inner = width - 2 * margin;
    const zero = narrow ? 178 : 198;
    const reach = narrow ? 82 : 104;
    const y = linearScale([-1, 1], [zero + reach, zero - reach]);
    const axis = margin + 26;
    const bars = [
      { name: "α", value: alpha, ket: "0", color: COLOR.zero, x: margin + inner * 0.3 },
      { name: "β", value: beta, ket: "1", color: COLOR.one, x: margin + inner * (narrow ? 0.68 : 0.66) },
    ];
    const barWidth = narrow ? 36 : 56;
    // Each bar is named and valued under the plot, clear of the zero line, the
    // other bar and the handle whatever its height.
    const ketY = zero + reach + 36;
    const chanceY = ketY + 74;
    const resultY = chanceY + 82;
    return {
      height: resultY + 52,
      content: (
        <>
          <text x={width / 2} y={34}textAnchor="middle" style={{ fontFamily: "var(--serif)", fontSize: narrow ? 23 : 26 }}>
            |<tspan fontStyle="italic">ψ</tspan>⟩ = <tspan fill={COLOR.zero}>{signed(alpha)} |0⟩</tspan> +{" "}
            <tspan fill={COLOR.one}>{signed(beta)} |1⟩</tspan>
          </text>
          <Label x={margin} y={zero - reach - 30} muted>
            amplitude
          </Label>
          <path d={`M${axis} ${y(1)}V${y(-1)}`} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {[1, 0, -1].map((v) => (
            <g key={v}>
              <line x1={axis - TICK_LENGTH} x2={axis} y1={y(v)} y2={y(v)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Label x={axis - TICK_LENGTH - 4} y={y(v) + 5.5} anchor="end" muted>
                {v === -1 ? "−1" : v}
              </Label>
            </g>
          ))}
          {bars.map((bar) => (
            <g key={bar.name}>
              <rect
                x={bar.x - barWidth / 2}
                y={Math.min(zero, y(bar.value))}
                width={barWidth}
                height={Math.abs(y(bar.value) - zero)}
                fill={bar.color}
                stroke={COLOR.edge}
                strokeWidth={STROKE.outline}
              />
              <Ket label={bar.ket} x={bar.x} y={ketY} anchor="middle" />
              <text x={bar.x} y={ketY + 24} textAnchor="middle" fill={bar.color} style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
                <tspan fontStyle="italic">{bar.name}</tspan> = {signed(bar.value)}
              </text>
            </g>
          ))}
          <line x1={axis} x2={width - margin} y1={zero} y2={zero} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <ProbabilityStrip x={margin} y={chanceY} width={inner} p0={p0} title="chance" />
          <ProbabilityStrip
            x={margin}
            y={resultY}
            width={inner}
            p0={total ? tally.zeros / total : null}
            title={total ? `${total} measured` : "no results yet"}
          />
          <Handle
            x={bars[0].x}
            y={y(alpha)}
            axis="y"
            label="Amplitude α"
            valueText={signed(alpha)}
            value={alpha}
            min={-1}
            max={1}
            step={0.01}
            fromPoint={(point) => y.invert(point[1])}
            onChange={change}
          />
        </>
      ),
    };
  }

  return (
    <SimulatorFrame
      label="Measuring one qubit"
      picture={
        <FigureCanvas
          role="group"
          label={`The state ${written}. Bars show the two amplitudes, ${signed(alpha)} and ${signed(beta)}. The chance of reading 0 is ${percent} percent and of reading 1 is ${100 - percent} percent. ${
            total ? `Measurements so far: ${total}. Read 0: ${tally.zeros}. Read 1: ${tally.ones}.` : "Nothing has been measured yet."
          }`}
          draw={draw}
        />
      }
      sliders={<Slider label="Amplitude α" value={alpha} min={-1} max={1} step={0.01} format={signed} onChange={change} />}
      readouts={
        <Readouts
          items={[
            { label: "Times it read 0", value: tally.zeros, outcome: 0 },
            { label: "Times it read 1", value: tally.ones, outcome: 1 },
          ]}
        />
      }
      action={{ label: "Measure", onClick: () => run(1) }}
      extra={
        <button type="button" className="btn-text" onClick={() => run(10)}>
          Measure 10 times
        </button>
      }
      onReset={() => {
        setAlpha(START);
        setTally(NONE);
      }}
      sentence={
        tally.last === null
          ? `Each measurement of this state reads 0 with a ${percent}% chance and 1 with a ${100 - percent}% chance.`
          : // The counts keep this different from one run to the next, so it is read out each time.
            `Measurement ${total}, on a fresh copy, read ${tally.last} and left it in |${tally.last}⟩. So far ${tally.zeros} of them read 0 and ${tally.ones} read 1.`
      }
      tryThis="Set α to 0.60, then to −0.60, and see whether the chances change."
      units={
        <>
          Amplitudes have no units. <i>β</i> is set to{" "}
          <span className="whitespace-nowrap">
            √(1 − <i>α</i>²)
          </span>
          , so the two chances add to 1.
        </>
      }
    />
  );
}
