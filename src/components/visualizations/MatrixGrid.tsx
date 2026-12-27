import { useId, type ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { MathText } from "@/components/ui/MathText";
import type { Matrix } from "@/lib/quantum/matrix";
import { cn } from "@/lib/utils";

/** Plain, serializable shape — safe to pass across the Server→Client boundary, unlike a `Matrix` instance. */
export type MatrixCell = { re: number; im: number };

/**
 * What the rows and columns stand for. A list names the basis of an operator,
 * as TeX for what stands inside each ket: it prints bras down the side and kets
 * along the top. An object prints its strings like any other label, for a
 * matrix whose two sides are not one basis.
 */
export type MatrixBasis = string[] | { rows?: string[]; cols?: string[] };

export type MatrixPanel = {
  /** Text, with math between `$...$`. */
  label?: string;
  cells: MatrixCell[][];
  highlightDiagonal?: boolean;
  basis?: MatrixBasis;
};

/** Converts a real `Matrix` into plain cells. Call this in a Server Component (an MDX lesson body) before handing data to a client component. */
export function matrixToCells(matrix: Matrix): MatrixCell[][] {
  return Array.from({ length: matrix.rows }, (_, r) =>
    Array.from({ length: matrix.cols }, (_, c) => {
      const entry = matrix.get(r, c);
      return { re: entry.re, im: entry.im };
    })
  );
}

/** Below this a float counts as the exact number it is next to. */
const EXACT = 1e-9;

/** Exact integers print bare, as in a textbook. Everything else keeps its
 *  decimals, so a small entry reads "0.00" and only a true zero reads "0". */
function magnitude(value: number, digits: number): string {
  const size = Math.abs(value);
  if (Math.abs(size - Math.round(size)) < EXACT) return String(Math.round(size));
  // A half rounds up however its float fell: 0.22499999999999998 is 0.225.
  const scale = 10 ** digits;
  return (Math.round(Number((size * scale).toPrecision(12))) / scale).toFixed(digits);
}

function Entry({ cell: { re, im }, digits }: { cell: MatrixCell; digits: number }) {
  if (Math.abs(re) < EXACT && Math.abs(im) < EXACT) return <span className="text-ink-2">0</span>;

  const shown = 5 * 10 ** -(digits + 1);
  const real = Math.abs(re) >= shown;
  if (Math.abs(im) < shown) return real ? (re < 0 ? "−" : "") + magnitude(re, digits) : (0).toFixed(digits);

  const size = magnitude(im, digits);
  return (
    <>
      {real && `${re < 0 ? "−" : ""}${magnitude(re, digits)} ${im < 0 ? "−" : "+"} `}
      {!real && im < 0 && "−"}
      {size !== "1" && size}
      <i>i</i>
    </>
  );
}

const texts = (names?: string[]) => names?.map((name) => <MathText key={name} text={name} />);

/** A matrix between parentheses, with the names of its rows and columns outside them. */
function MatrixCellGrid({
  cells,
  digits = 2,
  highlightDiagonal = false,
  basis,
  labelledBy,
}: Omit<MatrixPanel, "label"> & { digits?: number; labelledBy?: string }) {
  const height = cells.length;
  const width = cells[0]?.length ?? 0;
  const names: { rows?: ReactNode[]; cols?: ReactNode[] } = Array.isArray(basis)
    ? {
        rows: texts(basis.map((b) => `$\\langle{${b}}|$`)),
        cols: texts(basis.map((b) => `$|{${b}}\\rangle$`)),
      }
    : { rows: texts(basis?.rows), cols: texts(basis?.cols) };
  if ((names.rows && names.rows.length !== height) || (names.cols && names.cols.length !== width)) {
    throw new Error(`A ${height} by ${width} matrix does not match its basis names.`);
  }
  // Row names stay in view while a wide matrix scrolls under them.
  const pinned = "sticky left-0 self-stretch bg-(--ground,var(--page))";

  // Grid lines: [row names] ( entries ) and [column names] over the rows.
  const left = names.rows ? 1 : 0;
  const top = names.cols ? 1 : 0;
  const parenthesis = { gridRow: `${top + 1} / span ${height}` };

  return (
    <div
      role="table"
      aria-labelledby={labelledBy}
      className="inline-grid font-serif text-t3 leading-snug tabular-nums"
      style={{ gridTemplateColumns: `${left ? "auto " : ""}0.45em repeat(${width}, minmax(max-content, 1fr)) 0.45em` }}
    >
      {names.cols && (
        <div role="row" className="col-span-full row-start-1 grid grid-cols-subgrid">
          {names.rows && <span role="cell" className={pinned} />}
          {names.cols.map((name, c) => (
            <span
              key={c}
              role="columnheader"
              className="justify-self-center whitespace-nowrap px-2 pb-1 text-t1 text-ink-2"
              style={{ gridColumn: c + left + 2 }}
            >
              {name}
            </span>
          ))}
        </div>
      )}
      {cells.map((row, r) => (
        <div key={r} role="row" className="col-span-full grid grid-cols-subgrid" style={{ gridRow: r + top + 1 }}>
          {names.rows && (
            <span
              role="rowheader"
              className={cn(pinned, "col-start-1 flex items-center justify-end whitespace-nowrap pr-2 text-t1 text-ink-2")}
            >
              {names.rows[r]}
            </span>
          )}
          {row.map((cell, c) => (
            <span
              key={c}
              role="cell"
              className={cn(
                "m-px border-[1.5px] px-1.5 py-0.5 text-center whitespace-nowrap sm:px-2",
                highlightDiagonal && r === c ? "border-ink" : "border-transparent"
              )}
              style={{ gridColumn: c + left + 2 }}
            >
              <Entry cell={cell} digits={digits} />
            </span>
          ))}
        </div>
      ))}
      {/* Curved ends and a straight middle, as TeX draws a tall parenthesis. */}
      <span
        aria-hidden
        className="border-l-2 border-ink [border-radius:100%_0_0_100%/1.4em_0_0_1.4em]"
        style={{ ...parenthesis, gridColumn: left + 1 }}
      />
      <span
        aria-hidden
        className="border-r-2 border-ink [border-radius:0_100%_100%_0/0_1.4em_1.4em_0]"
        style={{ ...parenthesis, gridColumn: left + width + 2 }}
      />
    </div>
  );
}

/**
 * Named matrices side by side, on the page. `role="group"` and not
 * `role="img"`, which would hide the entries from a screen reader. Each matrix
 * scrolls on its own under its name, with the tab stop that lets a keyboard
 * reader do it, and `eqx` draws the same bar as a wide equation on the side
 * with more.
 */
export function MatrixRow({
  panels,
  digits,
  ariaLabel,
}: {
  panels: MatrixPanel[];
  digits?: number;
  ariaLabel: string;
}) {
  const id = useId();
  return (
    <div role="group" aria-label={ariaLabel} className="not-prose flex flex-wrap items-start gap-x-11 gap-y-6">
      {panels.map(({ label, ...panel }, i) => {
        const labelledBy = label ? `${id}-${i}` : undefined;
        return (
          <div key={i} className="max-w-full min-w-0">
            {label && (
              <p id={labelledBy} className="max-w-80 font-serif text-t2 leading-snug">
                <MathText text={label} />
              </p>
            )}
            <div
              role="group"
              aria-label={labelledBy ? undefined : ariaLabel}
              aria-labelledby={labelledBy}
              tabIndex={0}
              className="eqx mt-0 overflow-x-auto"
            >
              <MatrixCellGrid {...panel} digits={digits} labelledBy={labelledBy} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * A matrix's entries as computed by the engine, optionally beside a second one
 * (M next to M†, U†U next to I) so the reader can check a claimed relation
 * entry by entry. Server only: it takes the real `Matrix` class.
 */
export function MatrixGrid({
  matrix,
  label,
  ariaLabel,
  highlightDiagonal,
  basis,
  compareTo,
  compareLabel,
  compareBasis = basis,
  digits,
}: {
  matrix: Matrix;
  label?: string;
  ariaLabel: string;
  highlightDiagonal?: boolean;
  basis?: MatrixBasis;
  compareTo?: Matrix;
  compareLabel?: string;
  /** Only where the second matrix is written in another basis than the first. */
  compareBasis?: MatrixBasis;
  digits?: number;
}) {
  const panels: MatrixPanel[] = [{ label, cells: matrixToCells(matrix), highlightDiagonal, basis }];
  if (compareTo) {
    panels.push({ label: compareLabel, cells: matrixToCells(compareTo), highlightDiagonal, basis: compareBasis });
  }
  return (
    <Figure>
      <MatrixRow panels={panels} digits={digits} ariaLabel={ariaLabel} />
    </Figure>
  );
}
