"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Leader } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckPatterns, checkFill } from "./checkPatterns";
import { CheckDisc } from "./qecMarks";

/* A 3 by 3 window of vertices: one qubit on each of the 12 edges. */
function draw({ width, narrow, id }: Frame) {
  /* A still figure sits on the page, so it keeps the text's left edge. */
  const left = narrow ? Math.max(0, (width - 350) / 2) : 0;
  const a = 100;
  const ox = narrow ? 75 : 210;
  const oy = narrow ? 44 : 16;
  const at = (i: number, j: number): [number, number] => [ox + i * a, oy + j * a];
  const range = [0, 1, 2];
  const qubits = [
    ...range.flatMap((j) => [0, 1].map((i) => at(i + 0.5, j))),
    ...[0, 1].flatMap((j) => range.map((i) => at(i, j + 0.5))),
  ];
  const diamond = ([x, y]: [number, number]) => `M${x} ${y - a / 2}L${x + a / 2} ${y}L${x} ${y + a / 2}L${x - a / 2} ${y}Z`;
  const face = at(0.5, 0.5);
  const vertex = at(1, 1);
  const shared = [at(1, 0.5), at(0.5, 1)];

  return {
    height: narrow ? 292 : 232,
    content: (
      <g transform={`translate(${left} 0)`}>
        <CheckPatterns id={id} />
        {range.map((k) => (
          <path
            key={k}
            d={`M${ox} ${oy + k * a}h${2 * a}M${ox + k * a} ${oy}v${2 * a}`}
            stroke={COLOR.ink}
            strokeWidth={STROKE.line}
            fill="none"
          />
        ))}
        {(
          [
            [face, "X"],
            [vertex, "Z"],
          ] as const
        ).map(([center, type]) => (
          <g key={type}>
            <path d={diamond(center)} fill={checkFill(id, type)} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
            <CheckDisc x={center[0]} y={center[1]} reads={0} letter={type} />
          </g>
        ))}
        {qubits.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={7} fill={COLOR.ink} />
        ))}
        {shared.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={13} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        ))}
        {narrow ? (
          <>
            <Label x={0} y={18}>
              X check on a face
            </Label>
            <Leader points={[[60, 24], [face[0] - 22, face[1] - 12]]} />
            <Label x={350} y={284} anchor="end">
              Z check on a vertex
            </Label>
            <Leader points={[[290, 266], [vertex[0] + 24, vertex[1] + 14]]} />
            <Label x={0} y={284}>
              in both
            </Label>
            <Leader points={[[28, 266], [shared[1][0] - 11, shared[1][1] + 8]]} />
          </>
        ) : (
          <>
            <Label x={0} y={36}>
              X check on a face
            </Label>
            <Leader points={[[136, 31], [face[0] - 24, face[1] - 10]]} />
            <Label x={620} y={182} anchor="end">
              Z check on a vertex
            </Label>
            <Leader points={[[470, 176], [vertex[0] + 28, vertex[1] + 12]]} />
            <Label x={0} y={196}>
              qubit in both checks
            </Label>
            <Leader points={[[156, 190], [shared[1][0] - 12, shared[1][1] + 6]]} />
          </>
        )}
      </g>
    ),
  };
}

/** The repeating tile of the unrotated surface code, one check of each kind. */
export function SurfaceWindow() {
  return (
    <Figure
      className="not-prose"
      caption="A window into the middle of a larger lattice, so no boundary is shown. Dots are data qubits. The tile with level lines is the Z check on the center vertex, the tile with crossed lines is the X check on the upper left face, and the two ringed qubits belong to both."
    >
      <FigureCanvas
        shrink
        label="Three by three vertices of a surface-code lattice with a data qubit on each of the twelve edges. The Z check on the center vertex covers the four qubits on the edges that meet it. The X check on the upper left face covers the four qubits around that face. Two qubits are in both checks."
        draw={draw}
        widths={[350, 620]}
      />
    </Figure>
  );
}
