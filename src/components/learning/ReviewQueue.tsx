"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AccountInvite, INVITE_WORDS } from "@/components/account/AccountOffer";
import type { MathRuns } from "@/components/problems/mathRuns";
import { RenderedMathText } from "@/components/problems/RenderedMathText";
import { REVIEW_TITLES_KEY, dueLabel, reviewTitleRows } from "@/lib/problems/reviewFlow";
import { useLearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import { buildReviewQueue, DAILY_REVIEW_CAP } from "@/lib/learning/review";
import { scheduledReviewItems } from "@/lib/learning/desk";

/** The fields the review list needs about a problem, shaped on the server so
 *  no problem module or registry reaches this client graph. */
export type ReviewProblem = {
  slug: string;
  title: string;
  /** The title as shown, where that differs from `title`. */
  display?: MathRuns;
  lesson: string;
  lessonTitle: string;
  minutes: number;
};

/** "Coming up" is a glance ahead, not the whole schedule. */
const UPCOMING_SHOWN = 8;

// MathML drops out of a link's accessible name, so it says the plain title.
const shownTitle = (problem: ReviewProblem) =>
  problem.display ? (
    <>
      <span aria-hidden="true">
        <RenderedMathText runs={problem.display} />
      </span>
      <span className="sr-only">{problem.title}</span>
    </>
  ) : (
    problem.title
  );

export function ReviewQueue({
  problems,
  emails,
}: {
  problems: ReviewProblem[];
  /** Whether a reader with an account here can be sent a reminder. */
  emails: boolean;
}) {
  const snapshot = useLearningSnapshot();

  // The problem page names the next due item from these, having no registry.
  useEffect(() => {
    if (!snapshot) return;
    try {
      const rows = reviewTitleRows(problems, new Set(snapshot.problems.keys()));
      window.sessionStorage.setItem(REVIEW_TITLES_KEY, JSON.stringify(rows));
    } catch {
      // Blocked or full storage: the problem page counts what is due instead.
    }
  }, [snapshot, problems]);

  // A screen tall, so what follows starts below the fold and does not jump when
  // the queue arrives.
  if (!snapshot) {
    return (
      <div className="min-h-screen" aria-busy="true">
        <p className="sr-only">Loading your review list</p>
      </div>
    );
  }

  const bySlug = new Map(problems.map((p) => [p.slug, p]));
  const items = scheduledReviewItems(snapshot.problems, new Set(bySlug.keys()));

  if (items.length === 0) {
    return (
      <>
        <h2>Nothing to review yet</h2>
        <p className="mt-3.5 max-w-measure font-serif text-t3">
          Answer a problem and it comes back here tomorrow. Get it wrong when it comes back and it starts over.
        </p>
        <Link href="/problems" className="btn mt-8">
          Find a problem to start with
        </Link>
      </>
    );
  }

  const queue = buildReviewQueue(items, snapshot.today, (slug) => bySlug.get(slug)?.lesson);
  const due = queue.due.flatMap((item) => bySlug.get(item.slug) ?? []);
  const minutes = due.reduce((sum, problem) => sum + problem.minutes, 0);
  const about = `about ${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  const capped = queue.dueTotal > queue.due.length;

  return (
    <>
      <h2>
        {queue.dueTotal === 0 ? "Nothing due today" : `${queue.dueTotal} due today${capped ? "" : `, ${about}`}`}
      </h2>
      {capped ? (
        <p className="mt-3.5 max-w-measure font-serif text-t3">
          Here are {DAILY_REVIEW_CAP} of them, {about}. The rest will still be here tomorrow.
        </p>
      ) : null}

      {due.length > 0 ? (
        <div className="panel mt-4.5 max-w-195 px-(--panel-pad) pb-8">
          <ol className="rows border-t-0">
            {due.map((problem) => (
              <li key={problem.slug}>
                <Link
                  href={`/problems/${problem.slug}`}
                  className="grid items-baseline gap-x-6 gap-y-1 py-5 min-[701px]:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <span className="name text-pretty">{shownTitle(problem)}</span>
                  {/* Not "From ...": a lesson title may itself start with "From". */}
                  {problem.lessonTitle ? <span className="small">Lesson: {problem.lessonTitle}</span> : null}
                  <span className="small min-[701px]:col-start-2 min-[701px]:row-start-1">{problem.minutes} min</span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href={`/problems/${due[0].slug}`} className="btn mt-6">
            Start with the first
          </Link>
        </div>
      ) : null}

      {queue.upcoming.length > 0 ? (
        <>
          <h3 className="mt-11">Coming up</h3>
          <ul className="rows mt-3 max-w-195">
            {queue.upcoming.slice(0, UPCOMING_SHOWN).map((item) => {
              const problem = bySlug.get(item.slug);
              return problem ? (
                <li key={item.slug}>
                  <Link href={`/problems/${item.slug}`} className="group flex items-baseline justify-between gap-6 py-3.5">
                    <span className="min-w-0 text-pretty group-hover:underline">{shownTitle(problem)}</span>
                    <span className="small shrink-0">{dueLabel(item.state.dueDay, snapshot.today)}</span>
                  </Link>
                </li>
              ) : null;
            })}
          </ul>
          {queue.upcoming.length > UPCOMING_SHOWN ? (
            <p className="small mt-3">{queue.upcoming.length - UPCOMING_SHOWN} more after these.</p>
          ) : null}
        </>
      ) : null}

      {emails ? <AccountInvite words={INVITE_WORDS.review()} next="/review" className="mt-11" /> : null}
    </>
  );
}
