import { Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import type { Complex } from "@/lib/quantum/complex";
import type { MatrixCell } from "./MatrixGrid";

/** Reshapes a length-dim² combined two-particle vector into a dim×dim grid: cell (i,j) is the amplitude of "particle 1 in state i, particle 2 in state j", matching `tensorProduct`'s own i*dim+j indexing. */
export function vectorToExchangeGrid(vector: readonly Complex[], dim: number): MatrixCell[][] {
  return Array.from({ length: dim }, (_, i) =>
    Array.from({ length: dim }, (_, j) => ({ re: vector[i * dim + j].re, im: vector[i * dim + j].im }))
  );
}

export type ExchangeVerdict = "symmetric" | "antisymmetric" | "not-an-eigenstate" | "undefined-zero-vector";

const VERDICT_LABEL: Record<ExchangeVerdict, string> = {
  symmetric: "+1 eigenstate (symmetric, bosons)",
  antisymmetric: "−1 eigenstate (antisymmetric, fermions)",
  "not-an-eigenstate": "Not an exchange eigenstate",
  "undefined-zero-vector": "Zero vector: this state does not exist (Pauli exclusion)",
};

const CELL = 64;
/* Room left of the grid for the row kets and the name of particle 1. */
const LEFT = 58;
const TOP = 52;
/* A disc or ring for an amplitude of size 1 has this radius. */
const MARK = 16;
const ZERO = 1e-9;

/* Real amplitudes only get a mark: a complex one is not plus or minus. */
function amplitude({ re, im }: MatrixCell): string {
  const size = (v: number) => (Math.abs(v - Math.round(v)) < ZERO ? String(Math.round(Math.abs(v))) : Math.abs(v).toFixed(3));
  if (Math.abs(im) >= ZERO) return `${re < 0 ? "−" : ""}${size(re)} ${im < 0 ? "−" : "+"} ${size(im)}i`;
  if (Math.abs(re) < ZERO) return "0";
  return `${re < 0 ? "−" : "+"}${size(re)}`;
}

function describe(cells: MatrixCell[][], names: string[]): string {
  const entries = cells.flatMap((row, i) =>
    row.flatMap((cell, j) =>
      amplitude(cell) === "0" ? [] : [`${amplitude(cell)} with particle 1 in ${names[i]} and particle 2 in ${names[j]}`]
    )
  );
  return entries.length === 0 ? "every amplitude is 0." : `amplitude ${entries.join("; ")}; the rest are 0.`;
}

/* Unicode has no capital subscripts, so ₛ and ₐ stand for the S and A of the
   lesson's equations. */
const SUBSCRIPTS: Record<string, string> = { "₁": "1", "₂": "2", "ₛ": "S", "ₐ": "A" };

/* A heading such as "P₁₂ψₛ" in the math face: italic ψ and P, true subscripts.
   The rest of the string, words included, stays as written. */
function heading(text: string) {
  return text.split(/([ψP]|[₁₂ₛₐ]+)/).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part === "ψ" || part === "P") return <i key={i}>{part}</i>;
    return <sub key={i}>{Array.from(part, (c) => SUBSCRIPTS[c]).join("")}</sub>;
  });
}

/**
 * Amplitudes on a grid, particle 1 down the side and particle 2 along the top.
 * A filled disc is plus and a ring is minus, its radius the size.
 */
function ExchangeGrid({ cells, names, title }: { cells: MatrixCell[][]; names: string[]; title: string }) {
  const n = cells.length;
  const side = n * CELL;
  const width = LEFT + side + 2;
  const height = TOP + side + 2;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}: ${describe(cells, names)}`}>
      <Label x={LEFT + side / 2} y={16} anchor="middle" muted>
        particle 2
      </Label>
      <g transform={`translate(16 ${TOP + side / 2}) rotate(-90)`}>
        <Label x={0} y={0} anchor="middle" muted>
          particle 1
        </Label>
      </g>
      {names.map((name, i) => (
        <g key={name}>
          <Tex x={LEFT + CELL * (i + 0.5)} y={TOP - 10} anchor="middle">{`|${name}⟩`}</Tex>
          <Tex x={LEFT - 10} y={TOP + CELL * (i + 0.5) + 6} anchor="end">{`|${name}⟩`}</Tex>
        </g>
      ))}
      {Array.from({ length: n + 1 }, (_, i) => (
        <path
          key={i}
          d={`M${LEFT} ${TOP + CELL * i}h${side}M${LEFT + CELL * i} ${TOP}v${side}`}
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
          fill="none"
        />
      ))}
      {cells.map((row, i) =>
        row.map((cell, j) => {
          const cx = LEFT + CELL * (j + 0.5);
          const y = TOP + CELL * i;
          const text = amplitude(cell);
          if (text === "0") {
            return (
              <Label key={j} x={cx} y={y + CELL / 2 + 5.5} anchor="middle" muted>
                0
              </Label>
            );
          }
          const real = Math.abs(cell.im) < ZERO;
          return (
            <g key={`${i}-${j}`}>
              {real && (
                <circle
                  cx={cx}
                  cy={y + 24}
                  r={MARK * Math.abs(cell.re)}
                  fill={cell.re < 0 ? COLOR.page : COLOR.ink}
                  stroke={COLOR.ink}
                  strokeWidth={STROKE.outline}
                />
              )}
              <Label x={cx} y={y + 57} anchor="middle">
                {text}
              </Label>
            </g>
          );
        })
      )}
    </svg>
  );
}

/** The state before and after an operation on the two particles, and what that says about it. */
export function ExchangeDiagramContent({
  before,
  after,
  beforeLabel = "ψ",
  afterLabel = "P₁₂ψ",
  basisLabels,
  verdict,
  verdictLabel,
  operationLabel = "exchange",
}: {
  before: MatrixCell[][];
  after: MatrixCell[][];
  beforeLabel?: string;
  afterLabel?: string;
  basisLabels?: string[];
  verdict?: ExchangeVerdict;
  /** Overrides the verdict text when the grid is only one factor of the state (a spin part, say), so "bosons"/"fermions" would mislead. */
  verdictLabel?: string;
  /** Names what turns the before grid into the after grid, when it is not the exchange operator itself. */
  operationLabel?: string;
}) {
  const names = basisLabels ?? before.map((_, i) => String(i));
  const side = (label: string, cells: MatrixCell[][], title: string) => (
    <div className="flex flex-col items-start" style={{ width: LEFT + cells.length * CELL + 2 }}>
      {/* Two lines of room, so a long label does not push one grid below the other. */}
      <p className="flex min-h-14 items-end pb-1.5 font-serif text-t2 leading-tight">
        <span>{heading(label)}</span>
      </p>
      <ExchangeGrid cells={cells} names={names} title={title} />
    </div>
  );

  return (
    <div className="@container">
      <div className="flex flex-col items-start gap-x-6 gap-y-4 @min-[42rem]:flex-row @min-[42rem]:items-center">
        {side(beforeLabel, before, "Before")}
        <div className="flex items-center gap-3 self-center @min-[42rem]:flex-col @min-[42rem]:gap-1 @min-[42rem]:pt-20">
          <svg width={44} height={8} viewBox="0 0 44 8" aria-hidden="true" className="rotate-90 @min-[42rem]:rotate-0">
            <Arrow from={[0, 4]} to={[44, 4]} width={STROKE.outline} />
          </svg>
          <span className="font-sans text-t1">{operationLabel}</span>
        </div>
        {side(afterLabel, after, "After")}
      </div>
      {verdict && (
        <p aria-live="polite" className="mt-4 font-sans font-semibold">
          {verdictLabel ?? VERDICT_LABEL[verdict]}
        </p>
      )}
    </div>
  );
}
