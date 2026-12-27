/*
 * The 4×4 matrix of |0⟩⟨0|⊗I + |1⟩⟨1|⊗U, control on qubit 0 (the left digit):
 * two 2×2 blocks on the diagonal, zeros off it. Rows are outputs, columns are
 * inputs.
 */

import { Figure } from "@/components/figure/Figure";
import { Label, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, STROKE, TEXT } from "@/components/figure/spec";
import { MathHtml } from "@/lib/math/MathHtml";
import { renderMath } from "@/lib/math/renderMath.mjs";

const KETS = ["00", "01", "10", "11"];
const CELL = 36;
const ROW = 32;
const LEFT = 52;
const TOP = 30;
const SIDE = LEFT + 4 * CELL + 16;
const WIDTH = SIDE + 78;
const HEIGHT = TOP + 4 * ROW + 6;

/** What stands in row r, column c. */
function entry(r: number, c: number) {
  const block = r >> 1;
  if (block !== c >> 1) return { tex: "0", zero: true };
  if (block === 0) return { tex: r === c ? "1" : "0", zero: false };
  return { tex: `u_{${r & 1}${c & 1}}`, zero: false };
}

export function ControlledUBlocks() {
  const right = LEFT + 4 * CELL;
  const bottom = TOP + 4 * ROW;
  const line = { fill: "none", stroke: COLOR.ink, strokeWidth: STROKE.line };
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          The matrix of C-<MathHtml html={renderMath("U")} /> with rows as outputs and columns as inputs, the control
          written first. Where the control is 0 the block is the identity, where it is 1 the block is{" "}
          <MathHtml html={renderMath("U", { after: "," })} /> and the other two blocks are zero.
        </>
      }
    >
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{ maxWidth: "100%", height: "auto" }}
        fill={COLOR.ink}
        role="img"
        aria-label="A 4 by 4 matrix in the basis 00, 01, 10, 11. The top left 2 by 2 block, control 0, is the identity. The bottom right block, control 1, holds the entries u 00, u 01, u 10, u 11 of U. All eight other entries are zero."
      >
        {[0, 1].map((block) => (
          <rect
            key={block}
            x={LEFT + block * 2 * CELL}
            y={TOP + block * 2 * ROW}
            width={2 * CELL}
            height={2 * ROW}
            fill={COLOR.fill}
            stroke={COLOR.ink}
            strokeWidth={STROKE.outline}
          />
        ))}
        <path d={`M${LEFT} ${TOP - 3}h-6V${bottom + 3}h6M${right} ${TOP - 3}h6V${bottom + 3}h-6`} {...line} />
        {KETS.map((ket, i) => (
          <g key={ket}>
            <Tex x={LEFT + (i + 0.5) * CELL} y={TOP - 10} anchor="middle" size={16}>
              {`|${ket}⟩`}
            </Tex>
            <Tex x={LEFT - 14} y={TOP + i * ROW + 21} anchor="end" size={16}>
              {`|${ket}⟩`}
            </Tex>
          </g>
        ))}
        {KETS.map((_, r) =>
          KETS.map((__, c) => {
            const { tex, zero } = entry(r, c);
            return (
              <Tex
                key={`${r}${c}`}
                x={LEFT + (c + 0.5) * CELL}
                y={TOP + r * ROW + 22}
                anchor="middle"
                color={zero ? COLOR.ink2 : COLOR.ink}
              >
                {tex}
              </Tex>
            );
          }),
        )}
        {([0, 1] as const).map((bit) => {
          const middle = TOP + (2 * bit + 1) * ROW;
          return (
            <g key={bit}>
              <Label x={SIDE} y={middle - 6}>
                control {bit}
              </Label>
              <StateDot cx={SIDE + 8} cy={middle + 11} r={7} outcome={bit} />
              <Label x={SIDE + 22} y={middle + 17}>
                apply{" "}
                <tspan style={{ fontFamily: "var(--serif)", fontSize: TEXT.math, fontStyle: "italic" }}>
                  {bit ? "U" : "I"}
                </tspan>
              </Label>
            </g>
          );
        })}
      </svg>
    </Figure>
  );
}
