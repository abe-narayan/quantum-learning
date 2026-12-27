import Link from "next/link";
import type { ReactNode } from "react";
import { Circuit } from "@/components/figure/Circuit";
import { renderMath } from "@/lib/math/renderMath.mjs";
import { cn } from "@/lib/utils";
import { STAGES, type StageId } from "./compileStages";

/** Inline math, with the punctuation that touches it. */
const M = ({ tex, after }: { tex: string; after?: string }) => (
  <span dangerouslySetInnerHTML={{ __html: renderMath(tex, { after }) }} />
);

/* Gate names are upright, as they are in the circuits beside the words. */
const RZ = "\\mathrm{R}_{\\mathrm{z}}";
const RZ_HALF = `${RZ}(\\pi/2)`;
const ROOT_X = "\\sqrt{\\mathrm{X}}";

const WHAT: Record<StageId, ReactNode> = {
  written: (
    <>
      A Hadamard on <M tex="q_0" after="," /> then a CNOT from <M tex="q_0" /> to <M tex="q_2" after="." /> On this chip
      the three qubits sit in a row and only neighbors are connected, so this CNOT can’t run as written.
    </>
  ),
  routed: (
    <>
      Swap the states of <M tex="q_0" /> and <M tex="q_1" after="," /> do the CNOT from <M tex="q_1" /> to its neighbor{" "}
      <M tex="q_2" after="," /> and swap back. You end in the state you asked for.
    </>
  ),
  native: (
    <>
      Each SWAP is three CNOTs. H becomes <M tex={RZ_HALF} after="," /> <M tex={ROOT_X} after="," />{" "}
      <M tex={RZ_HALF} after="." /> That equals H except for an overall phase, which no measurement can detect.
    </>
  ),
};

/** The three stages printed one under another, so the growth is seen at once. */
export function TranspileFigure({ lesson }: { lesson: { href: string; title: string } }) {
  return (
    <figure className="mt-8 max-[700px]:mt-7">
      <ol className="border-y border-rule">
        {STAGES.map(({ id, name, columns, yours, stages }) => {
          const two = columns.filter((op) => op.targets.length === 2).length;
          return (
            <li
              key={id}
              className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-12 gap-y-4 border-b border-rule py-4 last:border-b-0 min-[900px]:grid-cols-[20rem_minmax(0,1fr)]"
            >
              {/* Each name lines up with wire q0, which brackets push down. */}
              <div className={cn(stages ? "min-[900px]:pt-12" : "min-[900px]:pt-2.5")}>
                <p className="text-t3 font-semibold">{name}</p>
                <p className="mt-2 max-w-measure font-serif text-t2 leading-[1.42]">{WHAT[id]}</p>
                <p className="small mt-2">
                  {columns.length} gates, {two} of them on two qubits
                </p>
              </div>
              <div className="min-w-0">
                <Circuit wires={3} columns={columns} stages={stages} active={yours} note="your CNOT" />
              </div>
            </li>
          );
        })}
      </ol>
      <figcaption className="cap mt-3.5">
        A two-gate circuit compiled for a chip whose gates are <M tex={RZ} after="," /> <M tex={ROOT_X} /> and a CNOT
        between neighbors. Routed this way, the one two-qubit gate you wrote ends up as seven, and on real hardware each
        of them adds error.{" "}
        <Link href={lesson.href} className="underline">
          {lesson.title}
        </Link>{" "}
        works out the routing.
      </figcaption>
    </figure>
  );
}
