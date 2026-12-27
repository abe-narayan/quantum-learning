"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const BASIS = ["00", "01", "10", "11"];

/** Two global states with one reduced state: |Φ⁺⟩⟨Φ⁺| and I/4. */
const STATES = [
  {
    title: "Bell pair Φ⁺",
    entry: (i: number, j: number) => ((i === 0 || i === 3) && (j === 0 || j === 3) ? "½" : ""),
    global: ["global purity 1", "global entropy 0 bits"],
  },
  {
    title: "random pair I/4",
    entry: (i: number, j: number) => (i === j ? "¼" : ""),
    global: ["global purity 0.25", "global entropy 2 bits"],
  },
];

function Cells({ x, y, size, entry }: { x: number; y: number; size: number; entry: string[][] }) {
  return (
    <g>
      {entry.map((row, i) =>
        row.map((value, j) => (
          <g key={`${i}${j}`}>
            <rect
              x={x + j * size}
              y={y + i * size}
              width={size}
              height={size}
              fill={value ? COLOR.fill2 : "none"}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
            />
            <Tex x={x + j * size + size / 2} y={y + i * size + size / 2 + 6} anchor="middle">
              {value || "0"}
            </Tex>
          </g>
        )),
      )}
    </g>
  );
}

function draw({ width, narrow }: Frame) {
  // Under this the two columns are 140 wide: smaller cells, and each purity and
  // entropy on a line of its own.
  const tight = width < 340;
  const size = tight ? 26 : narrow ? 32 : 40;
  const top = 62;
  // What the third line of the global figures adds.
  const extra = tight ? 20 : 0;
  const reducedTop = top + 4 * size + 112 + extra;
  return {
    height: reducedTop + 2 * size + 36,
    content: STATES.map((state, column) => {
      const centre = (width / 2) * (column + 0.5);
      const x = Math.round(centre - 2 * size + (tight ? 8 : 10));
      const mid = x + 2 * size;
      const global = tight ? ["global state:", ...state.global.map((line) => line.replace("global ", ""))] : state.global;
      return (
        <g key={state.title}>
          <Label x={mid} y={16} anchor="middle">
            <tspan fontWeight={600}>{state.title}</tspan>
          </Label>
          {BASIS.map((name, i) => (
            <g key={name}>
              <Label x={x + i * size + size / 2} y={top - 10} anchor="middle" muted>
                {name}
              </Label>
              <Label x={x - 5} y={top + i * size + size / 2 + 5.5} anchor="end" muted>
                {name}
              </Label>
            </g>
          ))}
          <Cells x={x} y={top} size={size} entry={BASIS.map((_, i) => BASIS.map((__, j) => state.entry(i, j)))} />
          {global.map((line, i) => (
            <Label key={line} x={mid} y={top + 4 * size + 24 + 20 * i} anchor="middle">
              {line}
            </Label>
          ))}
          <Label x={mid} y={top + 4 * size + 70 + extra} anchor="middle" muted>
            trace out B
          </Label>
          <Arrow from={[mid, top + 4 * size + 78 + extra]} to={[mid, reducedTop - 12]} />
          <Cells
            x={mid - size}
            y={reducedTop}
            size={size}
            entry={[
              ["½", ""],
              ["", "½"],
            ]}
          />
          <Label x={mid} y={reducedTop + 2 * size + 26} anchor="middle">
            qubit A: 1 bit
          </Label>
        </g>
      );
    }),
  };
}

export function SameReducedStateFigure() {
  return (
    <Figure
      className="not-prose"
      caption="Density matrices in the basis 00, 01, 10, 11, with nonzero entries shaded. The two global states differ completely, and tracing out qubit B leaves the same I/2 from both. So the entropy of qubit A alone cannot tell them apart."
    >
      <FigureCanvas
        widths={[350, 640]}
        smallest={280}
        label="Left, the Bell pair: a 4 by 4 matrix with one half in its four corner entries, global purity 1 and global entropy 0 bits. Right, I over 4: one quarter on each diagonal entry, global purity 0.25 and global entropy 2 bits. Tracing out qubit B gives the same 2 by 2 matrix, one half on the diagonal, with 1 bit of entropy, in both cases."
        draw={draw}
      />
    </Figure>
  );
}
