"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE, TEXT } from "@/components/figure/spec";

const T = 4;
const ROW = 62;
const CELL = 18;

/** H with an upright subscript, as in the text. */
function Term({ x, y, name }: { x: number; y: number; name: string }) {
  return (
    <text x={x} y={y} fill={COLOR.ink} style={{ fontFamily: "var(--serif)", fontSize: TEXT.math }}>
      <tspan fontStyle="italic">H</tspan>
      <tspan dy={4} fontSize={TEXT.math * 0.72}>
        {name}
      </tspan>
    </text>
  );
}

function Bits({ x, y, bits }: { x: number; y: number; bits: string }) {
  return (
    <g>
      {[...bits].map((bit, i) => (
        <g key={i}>
          <rect x={x + i * CELL} y={y - CELL / 2} width={CELL} height={CELL} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={x + i * CELL + CELL / 2} y={y + 5.5} anchor="middle">
            {bit}
          </Label>
        </g>
      ))}
    </g>
  );
}

function draw({ narrow }: Frame) {
  const tX = narrow ? 4 : 40;
  const bitsX = tX + (narrow ? 44 : 60);
  const stateX = bitsX + T * CELL + (narrow ? 30 : 60);
  const termX = stateX + (narrow ? 48 : 90);
  const rowY = (t: number) => 62 + t * ROW;
  const lastRow = rowY(T);
  const badY = lastRow + 96;
  const height = badY + 58;

  return {
    height,
    content: (
      <>
        <Label x={tX} y={16} muted>
          time
        </Label>
        <Label x={bitsX} y={16} muted>
          clock
        </Label>
        <Label x={stateX} y={16} anchor="middle" muted>
          state
        </Label>

        {Array.from({ length: T + 1 }, (_, t) => (
          <g key={t}>
            <Label x={tX} y={rowY(t) + 5.5}>
              {`t = ${t}`}
            </Label>
            <Bits x={bitsX} y={rowY(t)} bits={"1".repeat(t) + "0".repeat(T - t)} />
            <Tex x={stateX} y={rowY(t) + 6} anchor="middle">{`|ϕ_${t}⟩`}</Tex>
          </g>
        ))}

        {Array.from({ length: T }, (_, i) => {
          const from = rowY(i);
          const to = rowY(i + 1);
          const middle = (from + to) / 2;
          return (
            <g key={i}>
              <line x1={stateX} x2={stateX} y1={from + 14} y2={to - 14} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <rect x={stateX - 18} y={middle - 13} width={36} height={26} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
              <Tex x={stateX} y={middle + 5} anchor="middle">{`U_${i + 1}`}</Tex>
              <path
                d={`M${termX} ${from + 6}h8V${to - 6}h-8`}
                fill="none"
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Term x={termX + 16} y={middle + 3} name={`prop,${i + 1}`} />
            </g>
          );
        })}

        {/* The two one-row terms, each on a leader from its row. */}
        {(
          [
            [rowY(0), "in"],
            [lastRow, "out"],
          ] as const
        ).map(([y, name]) => (
          <g key={name}>
            <line x1={stateX + 22} x2={termX + 11} y1={y} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Term x={termX + 16} y={y + 4} name={name} />
          </g>
        ))}

        <Bits x={bitsX} y={badY} bits="1010" />
        <rect x={bitsX + CELL - 3} y={badY - CELL / 2 - 3} width={2 * CELL + 6} height={CELL + 6} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Term x={bitsX + T * CELL + 24} y={badY + 1} name="clock" />
        <Label x={bitsX + T * CELL + 80} y={badY + 5.5}>
          penalizes this 01
        </Label>
        <Label x={bitsX} y={badY + 40} muted>
          not a clock reading
        </Label>
      </>
    ),
  };
}

export function HistoryStateClock() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The history state of a four-gate circuit holds all five rows at once, each with weight 1/5. Here ϕ<sub>t</sub> is the state of
          the computation register after the first t gates. H<sub>in</sub> looks only at t = 0
          and checks the ancillas, H<sub>out</sub> only at t = T and checks the answer qubit, and each H<sub>prop,t</sub> compares two
          neighboring times. The clock is written in unary, and H<sub>clock</sub> penalizes a string such as 1010 that no time produces.
        </>
      }
    >
      <FigureCanvas
        shrink
        label="Five rows, t = 0 to 4. Each has a four-bit unary clock reading (0000, 1000, 1100, 1110, 1111) and a computational state phi t, joined downward by gates U1 to U4. The input term acts at t = 0, one propagation term spans each pair of neighboring rows, and the output term acts at t = 4. Below, the malformed clock string 1010 has its 01 pair boxed, which the clock term penalizes."
        draw={draw}
        widths={[350, 620]}
      />
    </Figure>
  );
}
