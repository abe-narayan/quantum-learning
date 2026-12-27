import type { Metadata } from "next";
import Link from "next/link";
import { ReviewQueue, type ReviewProblem } from "@/components/learning/ReviewQueue";
import { accountsEnabled, emailEnabled } from "@/lib/accounts/config";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { titleRuns } from "@/lib/problems/catalogTitle";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import { buildPageMetadata } from "@/lib/pageMetadata";
import { REVIEW_SCHEDULE_LONG, REVIEW_SCHEDULE_SHORT } from "@/lib/learning/scheduleCopy";

export const metadata: Metadata = buildPageMetadata({
  title: "Review",
  description:
    `Problems you've already answered, brought back ${REVIEW_SCHEDULE_SHORT}, so they stick. Saved in your browser.`,
  path: "/review",
});

/**
 * /review: the spaced-review queue (src/lib/learning/review.ts).
 *
 * The queue itself is computed in the browser from the reader's own attempt
 * history, so this page is static: the server's job is only to hand the client
 * the few fields it shows per problem. Those are shaped here, from the
 * text-extracted meta registry, so no problem module, answer or solution
 * reaches the client graph (DESIGN_SYSTEM.md §10).
 */
export default async function ReviewPage() {
  const lessons = await getAllLessonsMeta();
  const lessonTitle = new Map(lessons.map((l) => [l.slug, l.title]));
  const problems: ReviewProblem[] = getAllProblemMeta().map((p) => ({
    slug: p.slug,
    title: p.title,
    display: titleRuns(p.title),
    lesson: p.lesson ?? "",
    lessonTitle: (p.lesson && lessonTitle.get(p.lesson)) || "",
    minutes: p.estimatedMinutes,
  }));

  return (
    // A screen tall, and the line under the queue unseen until the queue is in,
    // so that neither it nor the footer moves as the list arrives.
    <div className="group wrap with-rail min-h-screen content-start pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Review</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          Problems you have answered come back here: {REVIEW_SCHEDULE_LONG.replace("3 days", "3\u00a0days")}.
        </p>

        <div className="mt-15 max-[700px]:mt-9">
          <ReviewQueue problems={problems} emails={accountsEnabled() && emailEnabled()} />
        </div>

        <p className="mt-(--gap-section) max-w-measure group-has-[[aria-busy]]:invisible">
          Set a weekly goal or back up your work under{" "}
          <Link href="/progress" className="underline">
            Your progress
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
