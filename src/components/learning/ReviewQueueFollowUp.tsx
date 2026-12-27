"use client";

import Link from "next/link";
import { RenderedMathText } from "@/components/problems/RenderedMathText";
import { useLearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import {
  REVIEW_TITLES_KEY,
  parseReviewTitles,
  returnSentence,
  reviewFollowUp,
  type ReviewFollowUp,
} from "@/lib/problems/reviewFlow";

export function ReviewQueueFollowUpView({ followUp, today }: { followUp: ReviewFollowUp; today: number }) {
  const { dueDay, dueLeft, next } = followUp;
  const remaining =
    dueLeft === 0
      ? " Nothing else is due today."
      : next
        ? ""
        : ` ${dueLeft} more ${dueLeft === 1 ? "is" : "are"} due today.`;
  return (
    <div className="mt-4 border-t border-rule pt-4">
      <p className="font-semibold">Review</p>
      <p className="small mt-1.5">
        {returnSentence(dueDay, today)}
        {remaining}
      </p>
      <div className="flex flex-wrap gap-x-7">
        {next ? (
          <Link href={`/problems/${next.slug}`} className="btn-text">
            <span>
              Next due:{" "}
              {next.display ? (
                // MathML drops out of a link's accessible name, so it says the plain title.
                <>
                  <span aria-hidden="true">
                    <RenderedMathText runs={next.display} />
                  </span>
                  <span className="sr-only">{next.title}</span>
                </>
              ) : (
                next.title
              )}
            </span>
          </Link>
        ) : null}
        <Link href="/review" className="btn-text">
          Back to Review
        </Link>
      </div>
    </div>
  );
}

function storedTitles(): string | null {
  try {
    return window.sessionStorage.getItem(REVIEW_TITLES_KEY);
  } catch {
    return null;
  }
}

/** Renders nothing unless the problem `slug` was due in Review today and has
 *  just been answered. */
export function ReviewQueueFollowUp({ slug }: { slug: string }) {
  const snapshot = useLearningSnapshot();
  if (!snapshot) return null;
  const followUp = reviewFollowUp({
    slug,
    progress: snapshot.problems,
    today: snapshot.today,
    titles: parseReviewTitles(storedTitles()),
  });
  return followUp ? <ReviewQueueFollowUpView followUp={followUp} today={snapshot.today} /> : null;
}
