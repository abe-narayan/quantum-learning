"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { COLOR, STROKE } from "@/components/figure/spec";
import { cn } from "@/lib/utils";

export type StabilizerGeneratorEntry = {
  /** Short row label, e.g. "g1". */
  label: string;
  /** The generator's Pauli string, one character (I/X/Y/Z) per qubit, e.g. "IIIXXXX". */
  pattern: string;
};

/** Two single-qubit Pauli operators commute unless they're distinct and both non-identity. */
function paulisCommute(a: string, b: string): boolean {
  return a === "I" || b === "I" || a === b;
}

/** A one-qubit error has weight 1, so only the character on that qubit decides. */
function anticommutesWithError(pattern: string, qubit: number, errorType: "X" | "Z"): boolean {
  return !paulisCommute(pattern[qubit - 1] ?? "I", errorType);
}

/* "g1" as the lessons set it: an italic g with its number below. */
function generatorName(label: string) {
  const [, letter, number] = /^([a-z])(\d+)$/.exec(label) ?? [];
  return letter ? (
    <span className="font-serif">
      <i>{letter}</i>
      <sub>{number}</sub>
    </span>
  ) : (
    label
  );
}

/* A Pauli entry: crossed diagonals for X, level lines for Z, both for Y, and
   the letter in a disc. No viewBox, so the letter stays 16px at both sizes. */
function Tile({ pauli, patterns, marked, size }: { pauli: string; patterns: string; marked: boolean; size: string }) {
  const fills = pauli === "Y" ? ["x", "z"] : [pauli.toLowerCase()];
  return (
    <svg
      aria-hidden="true"
      className={cn("mx-auto block", size)}
      style={marked ? { outline: `${STROKE.curve}px solid ${COLOR.ink}`, outlineOffset: 1 } : undefined}
    >
      {fills.map((fill) => (
        <rect key={fill} width="100%" height="100%" fill={`url(#${patterns}${fill})`} />
      ))}
      <rect width="100%" height="100%" fill="none" stroke={COLOR.ink} strokeWidth={2 * STROKE.outline} />
      <circle cx="50%" cy="50%" r={8} fill={COLOR.panel} />
      <text x="50%" y="50%" dy={5.5} textAnchor="middle" fill={COLOR.ink}>
        {pauli}
      </text>
    </svg>
  );
}

/**
 * Stabilizer generators as rows of Pauli entries, one column per qubit. The
 * reader puts an X or Z error on a qubit and sees which checks read 1.
 * Anticommutation is computed from the patterns passed in.
 */
export function StabilizerTable({
  generators,
  ariaLabel,
  defaultQubit = 1,
  defaultErrorType = "X",
  qubitLabelOffset = 0,
}: {
  generators: StabilizerGeneratorEntry[];
  ariaLabel: string;
  defaultQubit?: number;
  defaultErrorType?: "X" | "Z";
  /** Subtracted from the displayed qubit numbers: 1 gives 0-indexed labels. */
  qubitLabelOffset?: number;
}) {
  const patterns = `paulis-${useId().replace(/\W/g, "")}`;
  const qubits = Array.from({ length: generators[0]?.pattern.length ?? 0 }, (_, i) => i + 1);
  const [selected, setSelected] = useState(defaultQubit);
  const [errorType, setErrorType] = useState<"X" | "Z">(defaultErrorType);

  const flipped = generators.filter((g) => anticommutesWithError(g.pattern, selected, errorType)).map((g) => g.label);
  const names: ReactNode[] = flipped.map((label, i) => (
    <span key={label}>
      {i === 0 ? "" : i === flipped.length - 1 ? " and " : ", "}
      {generatorName(label)}
    </span>
  ));
  // Past four qubits the columns of a phone are under 44px, so buttons of their own take over.
  const crowded = qubits.length > 4;
  const tableWidth = 92 + qubits.length * 56;
  const boxSize = crowded ? "size-6.5 @min-[32rem]:size-9" : "size-9";
  // The error: a solid ink square with its letter.
  const square = (q: number) => (
    <span
      aria-hidden="true"
      className={cn(
        "grid place-items-center border",
        boxSize,
        q === selected ? "border-ink bg-ink text-panel" : "border-rule text-transparent"
      )}
    >
      {errorType}
    </span>
  );

  return (
    <Figure
      panel
      className="not-prose"
      caption="A check reads 1 when its generator anticommutes with the error: on that qubit the two letters differ and neither is I. Crossed lines mark X and level lines mark Z. Pick a qubit number to move the error."
    >
      <svg width={0} height={0} className="absolute" aria-hidden="true">
        <defs>
          <pattern id={`${patterns}x`} width={10} height={10} patternUnits="userSpaceOnUse">
            <path d="M0 0L10 10M10 0L0 10" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.4} />
          </pattern>
          <pattern id={`${patterns}z`} width={10} height={6} patternUnits="userSpaceOnUse">
            <path d="M0 3H10" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.55} />
          </pattern>
        </defs>
      </svg>
      <div role="group" aria-label={ariaLabel} className="@container font-sans">
        {/* In a wide panel the choice and what it does stand beside the table. */}
        <div
          className="grid @min-[48rem]:grid-cols-[var(--table)_minmax(0,1fr)] @min-[48rem]:grid-rows-[auto_1fr] @min-[48rem]:gap-x-9"
          style={{ "--table": `${tableWidth}px` } as CSSProperties}
        >
          <div className="pb-5 @min-[48rem]:col-start-2 @min-[48rem]:row-start-1 @min-[48rem]:border-l @min-[48rem]:border-rule @min-[48rem]:pl-9">
            <Segmented
              label="Error type"
              className="max-w-56"
              options={[
                { value: "X", label: "X error" },
                { value: "Z", label: "Z error" },
              ]}
              value={errorType}
              onChange={setErrorType}
            />
            {crowded && (
              <div role="group" aria-label="Error on qubit" className="mt-4 @min-[32rem]:hidden print:hidden">
                <p aria-hidden="true">Error on qubit</p>
                <div className="mt-1 grid grid-cols-[repeat(4,2.75rem)] gap-2">
                  {qubits.map((q) => (
                    <button
                      key={q}
                      type="button"
                      aria-pressed={q === selected}
                      aria-label={`Qubit ${q - qubitLabelOffset}: put the error here`}
                      onClick={() => setSelected(q)}
                      className={cn("size-11 border border-ink font-semibold", q === selected && "bg-ink text-panel")}
                    >
                      {q - qubitLabelOffset}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <table
            className="w-full table-fixed border-collapse self-start border-y border-ink text-center @min-[48rem]:col-start-1 @min-[48rem]:row-span-2 @min-[48rem]:row-start-1"
            style={{ maxWidth: tableWidth }}
          >
            <thead className="border-b border-ink">
              <tr className="text-t1 text-ink-2">
                <td className="w-7 @min-[32rem]:w-9" />
                <th scope="colgroup" colSpan={qubits.length} className="pt-2 font-normal">
                  qubit
                </th>
                <th scope="col" className="w-11 pt-2 font-normal @min-[32rem]:w-13">
                  reads
                </th>
              </tr>
              <tr>
                <th scope="col">
                  <span className="sr-only">Generator</span>
                </th>
                {qubits.map((q) => (
                  <th key={q} scope="col" className="p-0">
                    {/* Buttons are not printed, so paper gets the number alone. */}
                    <span className="hidden print:block">{q - qubitLabelOffset}</span>
                    {crowded && (
                      <span className="flex flex-col items-center gap-1 pt-1 pb-2 font-semibold @min-[32rem]:hidden print:hidden">
                        {q - qubitLabelOffset}
                        {square(q)}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-pressed={q === selected}
                      aria-label={`Qubit ${q - qubitLabelOffset}: put the error here`}
                      onClick={() => setSelected(q)}
                      className={cn(
                        "flex w-full flex-col items-center gap-1 pt-1 pb-2 font-semibold",
                        crowded && "@max-[32rem]:hidden"
                      )}
                    >
                      {q - qubitLabelOffset}
                      {square(q)}
                    </button>
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {generators.map((g) => {
                const reads = flipped.includes(g.label);
                return (
                  <tr key={g.label} className="border-t border-rule">
                    <th scope="row" className={cn("py-2 text-left", reads ? "font-semibold" : "font-normal")}>
                      {generatorName(g.label)}
                    </th>
                    {g.pattern.split("").map((pauli, i) => (
                      <td key={i} className="p-0 py-2">
                        {pauli === "I" ? (
                          <span className="font-serif text-ink-2">I</span>
                        ) : (
                          <>
                            <Tile pauli={pauli} patterns={patterns} marked={reads && i + 1 === selected} size={boxSize} />
                            <span className="sr-only">{pauli}</span>
                          </>
                        )}
                      </td>
                    ))}
                    <td className="p-0 py-2">
                      <span
                        className={cn(
                          "mx-auto grid size-7 place-items-center rounded-full border-[1.75px] font-semibold leading-none",
                          reads ? "border-fig-edge bg-fig-one text-fig-on-fill" : "border-ink"
                        )}
                      >
                        {reads ? 1 : 0}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p
            aria-live="polite"
            aria-atomic="true"
            className="pt-4 font-serif @min-[48rem]:col-start-2 @min-[48rem]:row-start-2 @min-[48rem]:border-l @min-[48rem]:border-rule @min-[48rem]:pt-0 @min-[48rem]:pl-9"
          >
            <i>{errorType}</i>
            <sub>{selected - qubitLabelOffset}</sub>{" "}
            {flipped.length === 0 ? (
              "anticommutes with none of the generators, so no check reads 1. This code’s stabilizers cannot detect it."
            ) : (
              <>
                anticommutes with {names}, flipping {flipped.length === 1 ? "that syndrome bit" : "those syndrome bits"}.
              </>
            )}
          </p>
        </div>
      </div>
    </Figure>
  );
}
