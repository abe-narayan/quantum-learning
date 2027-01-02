"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckDisc, ErrorSquare } from "./qecMarks";

type Bits = [number, number, number];

/* Each syndrome of the bit-flip code with the lighter of its two X error
   patterns; the other is that pattern with all three qubits flipped. */
const LIGHT: Bits[] = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

const ROWS = LIGHT.map((light) => ({
  light,
  heavy: light.map((b) => 1 - b) as Bits,
  syndrome: [(light[0] ^ light[1]) as 0 | 1, (light[1] ^ light[2]) as 0 | 1],
  fix: light.indexOf(1),
}));

/* The case the text works through: X₂ against X₀X₁. */
const DISCUSSED = 3;

/** Three data qubits on a line, the flipped ones as error squares. */
function Qubits({ x, y, bits }: { x: number; y: number; bits: Bits }) {
  return (
    <g>
      <line x1={x} x2={x + 72} y1={y} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {bits.map((b, q) =>
        b ? (
          <ErrorSquare key={q} x={x + q * 36} y={y} letter="X" size={24} />
        ) : (
          <circle key={q} cx={x + q * 36} cy={y} r={6} fill={COLOR.ink} />
        ),
      )}
    </g>
  );
}

const Indices = ({ x, y }: { x: number; y: number }) => (
  <g>
    {[0, 1, 2].map((q) => (
      <Label key={q} x={x + q * 36} y={y} anchor="middle" muted>
        {q}
      </Label>
    ))}
  </g>
);

const fixTex = (q: number) => (q < 0 ? "I" : `X_${q}`);

function draw({ width, narrow }: Frame) {
  /* A still figure sits on the page, so it keeps the text's left edge. */
  const left = narrow ? Math.max(0, (width - 350) / 2) : 0;

  if (narrow) {
    return {
      height: 28 + ROWS.length * 118,
      content: (
        <g transform={`translate(${left} 0)`}>
          <Indices x={28} y={18} />
          <Indices x={206} y={18} />
          {ROWS.map((row, i) => {
            const top = 30 + i * 118;
            return (
              <g key={i}>
                {i === DISCUSSED && <rect x={0} y={top} width={350} height={114} fill={COLOR.fill} />}
                <line x1={0} x2={350} y1={top} y2={top} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                <CheckDisc x={20} y={top + 24} reads={row.syndrome[0]} />
                <CheckDisc x={56} y={top + 24} reads={row.syndrome[1]} />
                <Label x={82} y={top + 30}>
                  decoder applies
                </Label>
                <Tex x={204} y={top + 30}>{fixTex(row.fix)}</Tex>
                <Qubits x={28} y={top + 66} bits={row.light} />
                <Qubits x={206} y={top + 66} bits={row.heavy} />
                <Label x={64} y={top + 102} anchor="middle">
                  restored
                </Label>
                <Label x={242} y={top + 102} anchor="middle">
                  logical X
                </Label>
              </g>
            );
          })}
        </g>
      ),
    };
  }

  return {
    height: 62 + ROWS.length * 58,
    content: (
      <g transform={`translate(${left} 0)`}>
        <Label x={0} y={18}>
          checks read
        </Label>
        <Label x={140} y={18}>
          decoder applies
        </Label>
        <Label x={320} y={18}>
          if the errors were
        </Label>
        <Label x={580} y={18}>
          or were
        </Label>
        <Indices x={334} y={46} />
        <Indices x={594} y={46} />
        {ROWS.map((row, i) => {
          const top = 58 + i * 58;
          const mid = top + 29;
          return (
            <g key={i}>
              {i === DISCUSSED && <rect x={0} y={top} width={820} height={58} fill={COLOR.fill} />}
              <line x1={0} x2={820} y1={top} y2={top} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <CheckDisc x={20} y={mid} reads={row.syndrome[0]} />
              <CheckDisc x={60} y={mid} reads={row.syndrome[1]} />
              <Tex x={168} y={mid + 6}>
                {fixTex(row.fix)}
              </Tex>
              <Qubits x={334} y={mid} bits={row.light} />
              <Label x={432} y={mid + 5.5}>
                restored
              </Label>
              <Qubits x={594} y={mid} bits={row.heavy} />
              <Label x={692} y={mid + 5.5}>
                logical X
              </Label>
            </g>
          );
        })}
      </g>
    ),
  };
}

/** Why the bit-flip code has distance 3: every syndrome has two explanations. */
export function SyndromePairs() {
  return (
    <Figure
      className="not-prose"
      caption="Each pair of check readings (Z₀Z₁, then Z₁Z₂) comes from two X error patterns that differ by X on all three qubits. The decoder undoes the one with fewer flips; if the other one happened, the correction completes a logical X. Squares mark flipped qubits, and the shaded row is the case above."
    >
      <FigureCanvas
        shrink
        label="The four syndromes of the bit-flip code. Checks 0 and 0: decoder applies nothing; with no error the state is intact, X on all three qubits is a logical X. Checks 1 and 0: decoder applies X0; X0 is restored, X1 X2 becomes logical X. Checks 1 and 1: decoder applies X1; X1 is restored, X0 X2 becomes logical X. Checks 0 and 1: decoder applies X2; X2 is restored, X0 X1 becomes logical X."
        draw={draw}
        widths={[350, 900]}
      />
    </Figure>
  );
}
