"use client";

import { lazy, Suspense, useEffect, useId, useState } from "react";
import Link from "next/link";
import { ComponentErrorBoundary } from "@/components/ui/ComponentErrorBoundary";
import { FigureLink } from "@/components/problems/FigureLink";
import { RenderedMathText, RenderedScrollableMathText } from "@/components/problems/RenderedMathText";
import { loadPracticeData, type PracticeData } from "./data";

// Lazy, so that a lesson page does not carry the graders until a reader
// reaches the problems at its end.
const ProblemViewClient = lazy(() =>
  import("@/components/problems/ProblemViewClient").then((mod) => ({ default: mod.ProblemViewClient })),
);

/** Holds about the height of what is coming, so that what follows moves
 *  little when it arrives. */
function Loading({ room }: { room: string }) {
  return (
    <p role="status" className={`small mt-6 ${room}`}>
      Loading the answer box.
    </p>
  );
}

/** The panel with its hints and solution, without and with the question. */
const PANEL_ROOM = "min-h-112";
const QUESTION_ROOM = "min-h-150";

/**
 * One problem with the problem page's own answer panel, hints and solution,
 * fetched when it is first shown. Attempts go to the same progress store, so
 * they reach the review queue. Give it `key={slug}`.
 */
export function PracticeProblem({
  slug,
  question = false,
  inRound,
}: {
  slug: string;
  /** Sets the title and question above the panel, for pages that have not
   *  already done so. */
  question?: boolean;
  /** The way on, offered in the answer panel once the problem is solved. */
  inRound?: { label: string; onClick: () => void };
}) {
  const [data, setData] = useState<PracticeData | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const titleId = useId();

  useEffect(() => {
    let live = true;
    loadPracticeData(slug).then(
      (loaded) => live && setData(loaded),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [slug, tries]);

  if (failed) {
    return (
      <div role="alert" className="mt-6">
        <p>This problem did not load. Check your connection.</p>
        <button
          type="button"
          className="btn-text"
          onClick={() => {
            setFailed(false);
            setTries(tries + 1);
          }}
        >
          Try again
        </button>
        <Link href={`/problems/${slug}`} className="btn-text ml-7">
          Open the problem page
        </Link>
      </div>
    );
  }
  if (!data) return <Loading room={question ? QUESTION_ROOM : PANEL_ROOM} />;

  const panel = (
    <ComponentErrorBoundary what="This problem did not load.">
      <Suspense fallback={<Loading room={PANEL_ROOM} />}>
        <ProblemViewClient problem={data.problem} math={data.math} headingLevel={4} inRound={inRound} />
      </Suspense>
    </ComponentErrorBoundary>
  );
  if (!question) return panel;

  return (
    // Names the controls below after this problem, on a page that may hold two.
    <div role="group" aria-labelledby={titleId}>
      <h3 id={titleId} className="text-t1 font-normal tracking-normal text-ink-2">
        <RenderedMathText runs={data.title} />
      </h3>
      <div className="mt-1.5 max-w-measure text-t3 leading-normal font-medium">
        <RenderedScrollableMathText runs={data.prompt} />
      </div>
      <FigureLink problem={data.problem} />
      {panel}
    </div>
  );
}
