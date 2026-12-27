"use client";

import { useState } from "react";
import { Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Ket, StateDot } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * One qubit and two projective measurements, Z and X. Every state it can reach
 * is one of |0⟩, |1⟩, |+⟩, |−⟩, and each outcome has the Born-rule chance
 * |⟨outcome|state⟩|².
 */

type State = "0" | "1" | "+" | "−";
type Basis = "Z" | "X";
type Reading = { basis: Basis; result: State };

const H = Math.SQRT1_2;
const KETS: Record<State, readonly [number, number]> = { "0": [1, 0], "1": [0, 1], "+": [H, H], "−": [H, -H] };
/* Where each state sits on the x-z slice of the Bloch sphere, screen y down. */
const AT: Record<State, readonly [number, number]> = { "0": [0, -1], "1": [0, 1], "+": [1, 0], "−": [-1, 0] };

const chance = (state: State, outcome: State) => (KETS[state][0] * KETS[outcome][0] + KETS[state][1] * KETS[outcome][1]) ** 2;

function read(state: State, basis: Basis): State {
  const [first, second]: [State, State] = basis === "Z" ? ["0", "1"] : ["+", "−"];
  return Math.random() < chance(state, first) ? first : second;
}

const nameOf = ({ basis, result }: Reading) => (basis === "Z" ? `Z = ${result}` : `X = ${result === "+" ? "+1" : "−1"}`);

const START = { state: "0" as State, log: [] as Reading[] };
/* Z readings taken right after an X reading, by result, and right after a Z reading. */
type Tally = { afterX: readonly [zeros: number, ones: number]; same: number; afterZ: number };
const EMPTY: Tally = { afterX: [0, 0], same: 0, afterZ: 0 };

export function SequentialMeasure() {
  const [run, setRun] = useState(START);
  const [tally, setTally] = useState(EMPTY);

  const measure = (basis: Basis) => {
    const result = read(run.state, basis);
    const before = run.log[run.log.length - 1];
    if (basis === "Z" && before) {
      setTally((t) =>
        before.basis === "X"
          ? { ...t, afterX: result === "0" ? [t.afterX[0] + 1, t.afterX[1]] : [t.afterX[0], t.afterX[1] + 1] }
          : { ...t, same: t.same + (result === before.result ? 1 : 0), afterZ: t.afterZ + 1 },
      );
    }
    setRun({ state: result, log: [...run.log, { basis, result }] });
  };

  const hundred = () => {
    let zeros = 0;
    for (let i = 0; i < 100; i += 1) {
      const x = read(read("0", "Z"), "X");
      if (read(x, "Z") === "0") zeros += 1;
    }
    setTally((t) => ({ ...t, afterX: [t.afterX[0] + zeros, t.afterX[1] + 100 - zeros] }));
  };

  const draw = ({ width }: Frame) => {
    const r = 76;
    const cx = width / 2;
    const cy = r + 36;
    const [dx, dy] = AT[run.state];
    return {
      height: 2 * r + 72,
      content: (
        <>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={cx - r} x2={cx + r} y1={cy} y2={cy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={cx} x2={cx} y1={cy - r} y2={cy + r} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Ket label="0" x={cx} y={cy - r - 12} anchor="middle" />
          <Ket label="1" x={cx} y={cy + r + 24} anchor="middle" />
          <Ket label="+" x={cx + r + 10} y={cy + 6} />
          <Ket label="−" x={cx - r - 10} y={cy + 6} anchor="end" />
          <StateDot cx={cx + 30} cy={cy - r - 18} r={8} outcome={0} />
          <StateDot cx={cx + 30} cy={cy + r + 18} r={8} outcome={1} />
          <Arrow from={[cx, cy]} to={[cx + dx * r, cy + dy * r]} />
        </>
      ),
    };
  };

  const last = run.log[run.log.length - 1];
  const shown = run.log.slice(-6);

  return (
    <Figure panel className="not-prose">
      <div className="flex flex-wrap items-start gap-x-12 gap-y-5 font-sans">
        <div className="w-full max-w-70 flex-none">
          <FigureCanvas
            label={`A circle with ket 0 at the top, ket 1 at the bottom, ket plus on the right and ket minus on the left. The arrow for the qubit's state points to ket ${run.state === "−" ? "minus" : run.state === "+" ? "plus" : run.state}.`}
            widths={[260, 280]}
            draw={draw}
          />
        </div>
        <div className="min-w-0 flex-[1_1_16rem]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" className="btn" onClick={() => measure("Z")}>
              Measure Z
            </button>
            <button type="button" className="btn" onClick={() => measure("X")}>
              Measure X
            </button>
            <button type="button" className="btn-text" onClick={() => setRun(START)}>
              Start again from |0⟩
            </button>
          </div>
          <p className="mt-4 min-h-12" aria-live="polite">
            {last
              ? `Readings${run.log.length > shown.length ? " (last six)" : ""}: ${shown.map(nameOf).join(", ")}. The state is now |${run.state}⟩.`
              : "The state is |0⟩. No readings yet."}
          </p>
          <Readouts
            className="mt-3 max-w-md"
            items={[
              { label: "Z read right after X: got 0", value: tally.afterX[0], outcome: 0 },
              { label: "Z read right after X: got 1", value: tally.afterX[1], outcome: 1 },
              { label: "Z read right after Z: repeated it", value: `${tally.same} of ${tally.afterZ}` },
            ]}
          />
          <div className="mt-2 flex flex-wrap gap-x-6">
            <button type="button" className="btn-text" onClick={hundred}>
              Run Z, X, Z a hundred times
            </button>
            <button type="button" className="btn-text" onClick={() => setTally(EMPTY)}>
              Clear the counts
            </button>
          </div>
        </div>
      </div>
    </Figure>
  );
}
