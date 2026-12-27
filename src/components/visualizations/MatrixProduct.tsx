"use client";

import { useState, type ReactNode } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { cn } from "@/lib/utils";

/* Entry (i, j) of BA is row i of B paired with column j of A. Real entries are
   enough here: B and A are X and Z, in either order. */
type Matrix = readonly [readonly [number, number], readonly [number, number]];

const X: Matrix = [
  [0, 1],
  [1, 0],
];
const Z: Matrix = [
  [1, 0],
  [0, -1],
];

const ORDERS = {
  xz: { left: ["X", X], right: ["Z", Z] },
  zx: { left: ["Z", Z], right: ["X", X] },
} as const;

type Order = keyof typeof ORDERS;

const show = (v: number) => (v < 0 ? `−${-v}` : String(v));
/* A negative factor goes in brackets. */
const factor = (v: number) => (v < 0 ? `(${show(v)})` : show(v));

const CELL = "flex size-11 items-center justify-center";

function Bracketed({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="border-ink grid grid-cols-2 gap-0.5 rounded-[3px] border-x px-1 py-0.5">{children}</div>
      <span className="font-serif italic">{name}</span>
    </div>
  );
}

export function MatrixProduct() {
  const [order, setOrder] = useState<Order>("xz");
  const [[i, j], setEntry] = useState<readonly [number, number]>([0, 1]);
  const [leftName, left] = ORDERS[order].left;
  const [rightName, right] = ORDERS[order].right;
  const entry = (row: number, col: number) => left[row][0] * right[0][col] + left[row][1] * right[1][col];

  const factorCells = (matrix: Matrix, lit: (row: number, col: number) => boolean) =>
    matrix.flatMap((row, r) =>
      row.map((v, c) => (
        <span key={`${r}${c}`} className={cn(CELL, lit(r, c) && "bg-(--fig-fill-2) font-semibold")}>
          {show(v)}
        </span>
      )),
    );

  return (
    <Figure
      panel
      className="not-prose"
      caption="Choose an entry of the product. It is built from one row of the left matrix and one column of the right matrix. Rows and columns are counted from 0."
    >
      <Segmented
        label="Order of the product"
        value={order}
        onChange={setOrder}
        options={[
          { value: "xz", label: "X times Z" },
          { value: "zx", label: "Z times X" },
        ]}
        className="max-w-xs font-sans"
      />
      <div className="text-t3 mt-6 flex items-start justify-center gap-2 font-serif tabular-nums sm:gap-4">
        <Bracketed name={leftName}>{factorCells(left, (r) => r === i)}</Bracketed>
        <Bracketed name={rightName}>{factorCells(right, (_, c) => c === j)}</Bracketed>
        <span aria-hidden className="flex h-[5.9rem] items-center">
          =
        </span>
        <Bracketed name={leftName + rightName}>
          {[0, 1].flatMap((r) =>
            [0, 1].map((c) => (
              <button
                key={`${r}${c}`}
                type="button"
                aria-pressed={r === i && c === j}
                aria-label={`Entry row ${r}, column ${c}: ${show(entry(r, c))}`}
                onClick={() => setEntry([r, c])}
                className={cn(
                  CELL,
                  "border-rule cursor-pointer rounded-[3px] border",
                  r === i && c === j && "border-ink border-2 bg-(--fig-fill-2) font-semibold",
                )}
              >
                {show(entry(r, c))}
              </button>
            )),
          )}
        </Bracketed>
      </div>
      <p className="text-t3 mt-5 text-center font-serif" aria-live="polite">
        <span className="whitespace-nowrap">
          Row {i} of {leftName} with column {j} of {rightName}:
        </span>{" "}
        <span className="whitespace-nowrap">
          {factor(left[i][0])} · {factor(right[0][j])} + {factor(left[i][1])} · {factor(right[1][j])} = {show(entry(i, j))}
        </span>
      </p>
    </Figure>
  );
}
