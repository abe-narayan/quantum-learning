"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* A six-qubit chain routing CNOT(0, 5): the control's data walks to qubit 4. */
const SITES = 6;
const SWAPS = SITES - 2;
/* Row k: which qubit's data each physical site holds after k SWAPs. */
const ROWS = Array.from({ length: SWAPS + 1 }, (_, k) => {
  const held = Array.from({ length: SITES }, (_, q) => q);
  for (let s = 0; s < k; s++) [held[s], held[s + 1]] = [held[s + 1], held[s]];
  return held;
});

const ROW = 52;
const TOP = 66;
const R = 13;

function draw({ width }: Frame) {
  const names = width < 420 ? 84 : 112;
  // A circle at each end and the CNOT box round the last pair fit inside.
  const step = Math.min(64, (width - names - 2 * R - 8) / (SITES - 1));
  const x = (q: number) => names + R + q * step;
  const y = (row: number) => TOP + row * ROW;
  const height = y(SWAPS) + 50;
  return {
    height,
    content: (
      <>
        <Label x={x(0) - R} y={16} muted>
          physical qubit
        </Label>
        {ROWS[0].map((q) => (
          <Label key={q} x={x(q)} y={38} anchor="middle" muted>
            {q}
          </Label>
        ))}
        {ROWS.map((held, k) => (
          <g key={k}>
            <Label x={0} y={y(k) + 5.5} muted>
              {k === 0 ? "start" : `SWAP ${k}`}
            </Label>
            <line x1={x(0)} y1={y(k)} x2={x(SITES - 1)} y2={y(k)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            {/* The CNOT, on the one edge that joins the two after the walk. */}
            {k === SWAPS && (
              <rect
                x={x(SITES - 2) - R - 4}
                y={y(k) - R - 4}
                width={step + 2 * R + 8}
                height={2 * R + 8}
                fill={COLOR.apparatus}
                stroke={COLOR.edge}
                strokeWidth={STROKE.outline}
              />
            )}
            {held.map((data, q) => {
              const control = data === 0;
              const target = data === SITES - 1;
              return (
                <g key={q}>
                  <circle
                    cx={x(q)}
                    cy={y(k)}
                    r={R}
                    fill={control ? COLOR.ink : COLOR.ground}
                    stroke={COLOR.ink}
                    strokeWidth={target ? 2.25 : STROKE.line}
                  />
                  {target && <circle cx={x(q)} cy={y(k)} r={R - 4} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />}
                  {!target && (
                    <text
                      x={x(q)}
                      y={y(k) + 5.5}
                      textAnchor="middle"
                      fill={control ? COLOR.ground : COLOR.ink}
                      style={{ fontFamily: "var(--sans)", fontSize: 16, fontWeight: control ? 600 : 400 }}
                    >
                      {data}
                    </text>
                  )}
                </g>
              );
            })}
            {k > 0 && <Arrow from={[x(k - 1) + 2, y(k) - R - 8]} to={[x(k) - 2, y(k) - R - 8]} width={STROKE.line} both />}
          </g>
        ))}
        <Label x={(x(SITES - 2) + x(SITES - 1)) / 2} y={y(SWAPS) + R + 26} anchor="middle">
          CNOT
        </Label>
      </>
    ),
  };
}

export function SwapWalk() {
  return (
    <Figure
      className="not-prose"
      caption="CNOT(0, 5) on a six-qubit chain. Each circle shows whose data a physical qubit holds: the filled one is the control's, the double ring the target's, 5. Each arrow marks a SWAP. After four, the two are neighbors and the CNOT can run. The four SWAPs that carry everything back are not drawn."
    >
      <FigureCanvas
        label="Five rows of a six-qubit chain. At the start the control's data is on qubit 0 and the target's on qubit 5. After each of four SWAPs the control's data is one qubit further along, on qubits 1, 2, 3 and 4, and the data it passes moves one qubit back. After the fourth SWAP the control sits next to the target and the CNOT runs between qubits 4 and 5."
        draw={draw}
        widths={[350, 520]}
      />
    </Figure>
  );
}
