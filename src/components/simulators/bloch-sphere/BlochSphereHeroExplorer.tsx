"use client";

/** The same sphere in small, for the Computing track page. It opens on |+⟩. */
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { blochStateFromAngles } from "@/lib/quantum/bloch";
import { simulatorPath } from "@/lib/simulatorLinks";
import { FIXED_GATES } from "./gateDefinitions";
import { HOME_VIEW, SphereView } from "./SphereView";
import { typeset } from "./typeset";
import { useQubit } from "./useQubit";
import { beforeMeasurement, chanceOfZero, narrate, prepare, pressMeasure, stateAt, turnsAt, vectorOf } from "./qubit";

const GATES = FIXED_GATES.filter((gate) => ["H", "X", "Z"].includes(gate.id));
const opening = () => prepare(blochStateFromAngles({ theta: Math.PI / 2, phi: 0 }));

export function BlochSphereHeroExplorer({ caption }: { caption: ReactNode }) {
  const q = useQubit(opening);
  const { qubit } = q;
  const [view, setView] = useState(HOME_VIEW);
  const psi = stateAt(qubit, qubit.pos);
  const zero = chanceOfZero(psi);
  const untouched = qubit.steps.length === 0 && zero > 0.001 && zero < 0.999;

  return (
    // The panel's column is narrow enough to get the compact sphere, so its buttons stay on the first screen.
    <section
      aria-label="Bloch sphere: one qubit"
      className="not-prose grid items-start gap-x-14 gap-y-4 font-sans text-t2 text-ink min-[900px]:grid-cols-[minmax(0,min(28.75rem,60%))_minmax(0,1fr)]"
    >
      <div className="panel">
        <div className="px-3 pt-2">
          <SphereView
            view={view}
            onView={setView}
            state={vectorOf(psi)}
            turns={turnsAt(qubit)}
            before={beforeMeasurement(qubit)}
            chances
            onChange={q.place}
            onPick={q.place}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-rule px-5 py-3">
          <button type="button" className="btn min-w-22 px-4" onClick={() => q.set(pressMeasure(qubit, Math.random()))}>
            Measure
          </button>
          <div role="group" aria-label="Gates" className="flex overflow-hidden rounded-[3px] border border-ink">
            {GATES.map((gate) => (
              <button
                key={gate.id}
                type="button"
                aria-label={`Apply the ${gate.id} gate`}
                className="size-11 border-l border-ink font-semibold first:border-l-0 focus-visible:-outline-offset-4 active:bg-ink active:text-panel"
                onClick={() => q.gate(gate)}
              >
                {gate.id}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn-text min-w-11"
            onClick={() => {
              setView(HOME_VIEW);
              q.set(opening());
            }}
          >
            Reset
          </button>
        </div>
      </div>
      <div className="@container max-w-measure">
        {/* The longest sentence takes four lines on a phone and two in a wide column. */}
        <p role="status" className="min-h-[4lh] font-serif text-t3 leading-normal text-pretty @min-[520px]:min-h-[2lh]">
          {typeset(narrate(qubit).sentence)}
          {untouched && " Press Measure and the arrow jumps to a pole."}
        </p>
        <p className="cap mt-4">{caption}</p>
        <p className="mt-2">
          <Link href={simulatorPath("bloch-sphere")} className="inline-flex min-h-11 items-center underline">
            Open the full Bloch sphere simulator
          </Link>
        </p>
      </div>
    </section>
  );
}
