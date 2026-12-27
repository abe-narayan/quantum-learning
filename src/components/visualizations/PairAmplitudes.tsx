"use client";

/*
 * Simon's interference for n = 2, s = 01. Each output value is shared by the two
 * inputs x and x ⊕ s, and they add (1/4)(−1)^{x·z} each to the amplitude of
 * |z⟩|f(x)⟩. Plus and minus are arrows to the right and to the left.
 */

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const HIDDEN = 0b01;
const PAIRS = [
  { output: "00", inputs: [0b00, 0b00 ^ HIDDEN] },
  { output: "10", inputs: [0b10, 0b10 ^ HIDDEN] },
];
const bits = (value: number) => value.toString(2).padStart(2, "0");
const dot = (a: number, b: number) => ((a & b & 1) + (((a & b) >> 1) & 1)) % 2;
const sign = (x: number, z: number) => (dot(x, z) === 0 ? 1 : -1);
const half = (sum: number) => (sum === 0 ? "0" : sum > 0 ? "+1/2" : "−1/2");

const ROWS = [0, 1, 2, 3].map((z) => ({
  z,
  orthogonal: dot(z, HIDDEN),
  cells: PAIRS.map(({ inputs }) => {
    const signs = inputs.map((x) => sign(x, z));
    return { signs, sum: (signs[0] + signs[1]) / 2 };
  }),
}));

export function PairAmplitudes() {
  const draw = ({ width, narrow }: Frame) => {
    const side = narrow ? 70 : 150;
    const cell = (width - side) / 2;
    /* The length of one term, 1/4. Two of them reach 1/2, inside half a column. */
    const unit = Math.min(56, cell / 4 - 5);
    const head = 56;
    const row = 74;
    const height = head + ROWS.length * row;
    const zero = (column: number) => side + cell * (column + 0.5);
    return {
      height,
      content: (
        <>
          {PAIRS.map(({ output, inputs }, column) => (
            <g key={output}>
              <Tex x={zero(column)} y={18} anchor="middle">{`|f(x)⟩ = |${output}⟩`}</Tex>
              <Label x={zero(column)} y={40} anchor="middle" muted>
                {`x = ${inputs.map(bits).join(", ")}`}
              </Label>
            </g>
          ))}
          {ROWS.map(({ z, orthogonal, cells }, i) => {
            const top = head + i * row;
            return (
              <g key={z}>
                <line x1={0} x2={width} y1={top + 2} y2={top + 2} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.25} />
                <Tex x={0} y={top + 30}>{`z = ${bits(z)}`}</Tex>
                <Tex x={0} y={top + 54}>{`z·s = ${orthogonal}`}</Tex>
                {cells.map(({ signs, sum }, column) => {
                  const start = zero(column);
                  const middle = start + signs[0] * unit;
                  const end = middle + signs[1] * unit;
                  return (
                    <g key={column}>
                      {/* Zero, which the words below must not be crossed by. */}
                      <line
                        x1={start}
                        x2={start}
                        y1={top + 10}
                        y2={top + 40}
                        stroke={COLOR.ink}
                        strokeWidth={STROKE.line}
                      />
                      <Arrow from={[start, top + 18]} to={[middle, top + 18]} />
                      <Arrow from={[middle, top + 32]} to={[end, top + 32]} />
                      <Label x={start} y={top + 60} anchor="middle">
                        {`sum ${half(sum)}`}
                      </Label>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The two terms that reach each output value, for n = 2 and s = 01. Each is an arrow of length 1/4, to the right for
          plus and to the left for minus, and the second starts where the first ends. When z·s = 0 the two point the same way.
          When z·s = 1 they return to zero. The two columns belong to different output states, so they are never added to each
          other.
        </>
      }
    >
      <FigureCanvas
        widths={[350, 640]}
        label={`Eight pairs of arrows. ${ROWS.map(
          ({ z, cells }) =>
            `For z = ${bits(z)} the amplitudes are ${half(cells[0].sum)} with output 00 and ${half(cells[1].sum)} with output 10.`,
        ).join(" ")}`}
        draw={draw}
      />
    </Figure>
  );
}
