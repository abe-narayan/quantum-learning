/**
 * The toy lattice of Decoding Surface Codes: a 3 by 3 grid of Z checks N00 to
 * N22 (row, column) with a data qubit on every edge between them, H along a row
 * and V down a column. A boundary patch adds a half-edge at each end of each
 * row, which touches that one check. No hooks, pixel coordinates.
 */
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckDisc, ErrorSquare } from "./qecMarks";

export type Point = readonly [x: number, y: number];
export type Toy = {
  vertex: (name: string) => Point;
  /** The two ends of a qubit's edge. "L0" to "R2" are the half-edges by row. */
  edge: (name: string) => readonly [Point, Point];
  middle: (name: string) => Point;
  /** How far a half-edge reaches. */
  stub: number;
};

export const EDGES = ["H00", "H01", "H10", "H11", "H20", "H21", "V00", "V01", "V02", "V10", "V11", "V12"];
export const HALF_EDGES = ["L0", "L1", "L2", "R0", "R1", "R2"];
export const VERTICES = ["N00", "N01", "N02", "N10", "N11", "N12", "N20", "N21", "N22"];

/** The row and column of "N12", or of an edge's first end. */
const cell = (name: string): [number, number] => [Number(name[1]), Number(name[2])];

export function toyFrame(ox: number, oy: number, u: number, stub: number): Toy {
  const at = (row: number, column: number): Point => [ox + column * u, oy + row * u];
  const vertex = (name: string) => at(...cell(name));
  const edge = (name: string): readonly [Point, Point] => {
    if (name[0] === "L" || name[0] === "R") {
      const [x, y] = at(Number(name[1]), name[0] === "L" ? 0 : 2);
      return [
        [x, y],
        [name[0] === "L" ? x - stub : x + stub, y],
      ];
    }
    const [row, column] = cell(name);
    return [at(row, column), name[0] === "H" ? at(row, column + 1) : at(row + 1, column)];
  };
  const middle = (name: string): Point => {
    const [[x1, y1], [x2, y2]] = edge(name);
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  };
  return { vertex, edge, middle, stub };
}

/** The checks a set of qubits flips: those it touches an odd number of times. */
export function flipped(qubits: readonly string[]) {
  return VERTICES.filter((v) => {
    const [row, column] = cell(v);
    const touching = [...EDGES, ...HALF_EDGES].filter((q) => {
      if (q[0] === "L") return column === 0 && row === Number(q[1]);
      if (q[0] === "R") return column === 2 && row === Number(q[1]);
      const [r, c] = cell(q);
      return (r === row && c === column) || (q[0] === "H" ? r === row && c + 1 === column : r + 1 === row && c === column);
    });
    return touching.filter((q) => qubits.includes(q)).length % 2 === 1;
  });
}

const lineBetween = ([[x1, y1], [x2, y2]]: readonly [Point, Point]) => ({ x1, y1, x2, y2 });

/** The lattice's edges as hairlines. */
export function ToyEdges({ toy, halves = false }: { toy: Toy; halves?: boolean }) {
  return (
    <g>
      {[...EDGES, ...(halves ? HALF_EDGES : [])].map((q) => (
        <line key={q} {...lineBetween(toy.edge(q))} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      ))}
    </g>
  );
}

/** A correction drawn along qubits: a double line. */
export function Correction({ toy, qubits }: { toy: Toy; qubits: readonly string[] }) {
  return (
    <g>
      {qubits.map((q) => (
        <line key={q} {...lineBetween(toy.edge(q))} stroke={COLOR.ink} strokeWidth={9} />
      ))}
      {qubits.map((q) => (
        <line key={q} {...lineBetween(toy.edge(q))} stroke={COLOR.ground} strokeWidth={4.5} />
      ))}
    </g>
  );
}

/** The nine checks, the lit ones red and printing 1, each with its name. */
export function ToyChecks({ toy, lit, r }: { toy: Toy; lit: readonly string[]; r: number }) {
  return (
    <g>
      {VERTICES.map((v) => {
        const [x, y] = toy.vertex(v);
        return (
          <g key={v}>
            <CheckDisc x={x} y={y} reads={lit.includes(v) ? 1 : 0} r={r} />
            <Label x={x + 6} y={y - r - 5} halo="ground">
              {v}
            </Label>
          </g>
        );
      })}
    </g>
  );
}

/** X errors on qubits, and the names of the other qubits the figure talks about. */
export function ToyErrors({ toy, qubits, size }: { toy: Toy; qubits: readonly string[]; size: number }) {
  return (
    <g>
      {qubits.map((q) => {
        const [x, y] = toy.middle(q);
        return <ErrorSquare key={q} x={x} y={y} letter="X" size={size} />;
      })}
    </g>
  );
}

/** A qubit's name beside the middle of its edge. */
export function EdgeName({ toy, qubit, clear = 8 }: { toy: Toy; qubit: string; clear?: number }) {
  const [x, y] = toy.middle(qubit);
  const down = qubit[0] === "V";
  return (
    <Label x={down ? x - clear - 6 : x} y={down ? y + 6 : y + clear + 18} anchor={down ? "end" : "middle"} halo="ground">
      {qubit}
    </Label>
  );
}
