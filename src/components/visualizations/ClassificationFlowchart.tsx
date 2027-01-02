import type { ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { Arrow } from "@/components/figure/marks";
import { STROKE } from "@/components/figure/spec";

type Tier = { tier: string; items: ReactNode[] };

const QUESTIONS: (Tier & { question: string })[] = [
  {
    question: "Is there a complete, checkable mathematical proof of the claim?",
    tier: "Theorem",
    items: [
      "Grover’s Θ(√N) optimality, proved twice (a)",
      <>
        Threshold theorem: <var>p</var>
        <sub>th</sub> &gt; 0 exists, and below it the error can be driven to 0
      </>,
      "Zero-mean parameter-shift gradient at any depth and qubit count, for uniform independent initialization (d)",
      "Barren-plateau variance decay, for deep random ansätze, or for global costs even at shallow depth (d)",
    ],
  },
  {
    question:
      "Is there strong numerical or simulation evidence across many cases, without a matching general proof?",
    tier: "Heuristic",
    items: ["QAOA’s approximation ratio on benchmarked instances (b)", "The surface code’s numerically estimated ~1% threshold"],
  },
  {
    question:
      "Is there a plausible, motivated argument with some real evidence, but no verification in the setting the claim is about?",
    tier: "Conjecture",
    items: [
      "Factoring has no efficient classical algorithm (c)",
      "Random circuit sampling is classically hard (polynomial-hierarchy argument)",
      "NP ⊈ BQP (black-box evidence only)",
    ],
  },
];

const OPEN: Tier = {
  tier: "Open",
  items: ["Is BQP ⊆ NP?", "A ceiling on quantum advantage for practically useful problems"],
};

function Outcome({ tier, items, lead }: Tier & { lead?: string }) {
  return (
    <div className="min-w-0 border-l border-ink pl-4 @2xl:border-l-0 @2xl:pl-0">
      <p className="font-sans font-semibold">
        {lead && <span className="@2xl:sr-only">{lead}: </span>}
        {tier}
      </p>
      <ul className="mt-1.5 space-y-1.5 font-serif leading-snug [&_var]:text-[1.04em]">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/* One arrowhead for every figure, so the short connectors are drawn with the kit. */
const Down = () => (
  <div className="flex items-center gap-2 py-2 pl-6 font-sans font-semibold">
    <svg width={8} height={30} aria-hidden>
      <Arrow from={[4, 0]} to={[4, 30]} width={STROKE.line} />
    </svg>
    no
  </div>
);

/** The first three questions of the checklist as a decision tree, with the lesson's claims at each exit. */
export function ClassificationFlowchart() {
  return (
    <Figure
      className="not-prose @container"
      caption="Read from the top and stop at the first yes. Beside each exit are claims from this lesson and the complexity capstone, in their scoped form. Whichever tier a claim lands in, finish with one more question: what specific new result (a general proof, a broader benchmark, a restricted-case theorem extended) would move it up?"
    >
      <ol aria-label="Decision tree for classifying a claim" className="border-y border-ink py-4 text-t2">
        {QUESTIONS.map((q, i) => (
          <li key={q.tier}>
            <div className="grid gap-y-3 @2xl:grid-cols-[minmax(0,17rem)_4rem_minmax(0,1fr)] @2xl:items-start @2xl:gap-x-4">
              <p className="grid grid-cols-[1.5rem_1fr] gap-x-1 font-sans leading-snug">
                <span className="font-semibold">{i + 1}</span>
                <span>{q.question}</span>
              </p>
              <div aria-hidden className="hidden flex-col items-center font-sans font-semibold @2xl:flex">
                yes
                <svg width={56} height={10}>
                  <Arrow from={[0, 5]} to={[56, 5]} width={STROKE.line} />
                </svg>
              </div>
              <Outcome tier={q.tier} items={q.items} lead="If yes" />
            </div>
            <Down />
          </li>
        ))}
        <li>
          <span className="sr-only">None of the above:</span>
          <Outcome tier={OPEN.tier} items={OPEN.items} />
        </li>
      </ol>
    </Figure>
  );
}
