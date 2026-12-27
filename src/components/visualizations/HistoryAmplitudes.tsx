"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* |η⟩ = (|0⟩|0⟩ + |1⟩|1⟩ + |2⟩(|0⟩ − |1⟩)/√2)/√3, one pair per clock value,
   computational qubit 0 then 1. */
const STEPS = [
  [{ value: 1 / Math.sqrt(3), text: "1/√3" }, { value: 0, text: "0" }],
  [{ value: 0, text: "0" }, { value: 1 / Math.sqrt(3), text: "1/√3" }],
  [{ value: 1 / Math.sqrt(6), text: "1/√6" }, { value: -1 / Math.sqrt(6), text: "−1/√6" }],
];

function draw({ width }: Frame) {
  const w = Math.min(width, 560);
  const group = (w - 8) / STEPS.length;
  const bar = Math.min(40, group / 2 - 14);
  const zero = 148;
  const scale = 180;
  // Below the value printed under the longest negative bar.
  const kets = zero + scale / Math.sqrt(6) + 52;
  const height = kets + 68;

  return {
    height,
    content: (
      <>
        <Label x={0} y={16} muted>
          amplitude in |η⟩
        </Label>
        <line x1={4} x2={w - 4} y1={zero} y2={zero} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {STEPS.map((pair, t) => {
          const middle = 4 + group * (t + 0.5);
          return (
            <g key={t}>
              {pair.map(({ value, text }, q) => {
                const x = middle + (q === 0 ? -1 : 1) * (bar / 2 + 6);
                // Rounded so server and browser print the same attribute.
                const end = Math.round((zero - value * scale) * 100) / 100;
                return (
                  <g key={q}>
                    {value !== 0 && (
                      <rect
                        x={x - bar / 2}
                        y={Math.min(zero, end)}
                        width={bar}
                        height={Math.abs(end - zero)}
                        fill={COLOR.fill}
                        stroke={COLOR.ink}
                        strokeWidth={STROKE.outline}
                      />
                    )}
                    <Label x={x} y={value < 0 ? end + 22 : end - 8} anchor="middle">
                      {text}
                    </Label>
                    <Tex x={x} y={Math.round(kets)} anchor="middle">{`|${q}⟩`}</Tex>
                  </g>
                );
              })}
              <path
                d={`M${middle - group / 2 + 10} ${Math.round(kets + 10)}v8H${middle + group / 2 - 10}v-8`}
                fill="none"
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Label x={middle} y={Math.round(kets + 40)} anchor="middle">
                {`t = ${t}`}
              </Label>
              <Label x={middle} y={Math.round(kets + 62)} anchor="middle" muted>
                total 1/3
              </Label>
            </g>
          );
        })}
      </>
    ),
  };
}

export function HistoryAmplitudes() {
  return (
    <Figure
      className="not-prose"
      caption="The six amplitudes of the two-gate history state, grouped by clock value. Each pair is the computational qubit's state at that time, and a negative amplitude hangs below the line. The squares in each pair add to 1/3, so a clock measurement finds each time equally often."
    >
      <FigureCanvas
        label="Bar chart of six amplitudes. At t = 0 the amplitude of computational state 0 is 1 over root 3 and of state 1 is 0. At t = 1 it is the other way round. At t = 2 state 0 has amplitude 1 over root 6 and state 1 has minus 1 over root 6. Each time step carries total probability one third."
        draw={draw}
        widths={[350, 560]}
      />
    </Figure>
  );
}
