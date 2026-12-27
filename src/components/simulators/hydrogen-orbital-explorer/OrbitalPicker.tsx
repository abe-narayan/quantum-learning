"use client";

/**
 * The quantum numbers, chosen as they are tabulated: a table of n against l,
 * then the orientations of that subshell with the |m| each one is made from.
 */
import type { ReactNode } from "react";
import { Segmented } from "@/components/figure/controls";
import { ORBITALS, orbitalById, type AngularKind, type Orbital } from "./hydrogen";

/** "x2-y2" as it is printed: x²−y², with raised ordinary twos. */
function Shape({ sub }: { sub: string }) {
  return (
    <>
      {sub.split("2").map((part, i) => (
        <span key={i}>
          {i > 0 && <sup>2</sup>}
          {part.replace("-", "−")}
        </span>
      ))}
    </>
  );
}

export function OrbitalName({ orbital }: { orbital: Orbital }) {
  return (
    <span className="whitespace-nowrap">
      {orbital.n}
      {orbital.letter}
      {orbital.sub && (
        <sub>
          <Shape sub={orbital.sub} />
        </sub>
      )}
    </span>
  );
}

const LETTERS = ["s", "p", "d"] as const;

/** The real orbitals of each l, by the |m| whose states they are built from. */
const ORIENTATIONS: Record<number, readonly { kind: AngularKind; m: string; name: ReactNode }[]> = {
  0: [{ kind: "s", m: "0", name: null }],
  1: [
    { kind: "pz", m: "0", name: "z" },
    { kind: "px", m: "±1", name: "x" },
    { kind: "py", m: "±1", name: "y" },
  ],
  2: [
    { kind: "dz2", m: "0", name: <Shape sub="z2" /> },
    { kind: "dxz", m: "±1", name: "xz" },
    { kind: "dyz", m: "±1", name: "yz" },
    { kind: "dxy", m: "±2", name: "xy" },
    { kind: "dx2y2", m: "±2", name: <Shape sub="x2-y2" /> },
  ],
};

const COLUMNS: Record<number, string> = { 1: "grid-cols-3", 2: "grid-cols-5" };

/** The orbital of shell n and subshell l, keeping the orientation if it has one. */
function inSubshell(n: number, l: number, current: Orbital): string {
  const same = ORBITALS.find((o) => o.n === n && o.kind === current.kind);
  return same && same.l === l ? same.id : `${n}${ORIENTATIONS[l][0].kind}`;
}

export function OrbitalPicker({ orbital, onSelect }: { orbital: Orbital; onSelect: (id: string) => void }) {
  return (
    <div>
      <table className="w-full table-fixed border-collapse text-center">
        <caption className="sr-only">Orbital by the quantum numbers n and l</caption>
        <thead>
          <tr className="border-b border-ink text-t1 text-ink-2">
            <td />
            {LETTERS.map((letter, l) => (
              <th key={letter} scope="col" className="pb-1 font-medium">
                <i className="font-serif">l</i> = {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3].map((n) => (
            <tr key={n} className="border-b border-rule">
              <th scope="row" className="text-left text-t1 font-medium text-ink-2">
                <i className="font-serif">n</i> = {n}
              </th>
              {LETTERS.map((letter, l) => (
                <td key={letter} className="p-0.5">
                  {l < n && (
                    <button
                      type="button"
                      aria-pressed={orbital.n === n && orbital.l === l}
                      onClick={() => onSelect(inSubshell(n, l, orbital))}
                      // Shorter rows where a mouse is in use on a laptop, so that the frame fits the window.
                      className="min-h-11 w-full cursor-pointer rounded-[3px] font-semibold underline-offset-4 hover:underline aria-pressed:bg-ink aria-pressed:text-panel [@media(pointer:fine)_and_(height<=900px)]:min-h-8"
                    >
                      {n}
                      {letter}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {orbital.l === 0 ? (
        // There is nothing to choose. As tall as the choices, so the plot below holds still.
        <p className="mt-3 flex min-h-13 items-center text-t1 text-ink-2">
          <span>
            <i className="font-serif">m</i> = 0, a sphere
          </span>
        </p>
      ) : (
        <Segmented
          label="Orientation and m"
          className={`mt-3 ${COLUMNS[orbital.l]} [&>button]:px-1 [&>button]:text-center`}
          value={orbital.kind}
          onChange={(kind) => onSelect(orbitalById(`${orbital.n}${kind}`).id)}
          options={ORIENTATIONS[orbital.l].map(({ kind, m, name }) => ({
            value: kind,
            label: (
              <>
                {name}
                <br />
                <span className="whitespace-nowrap">m = {m}</span>
              </>
            ),
          }))}
        />
      )}
    </div>
  );
}
