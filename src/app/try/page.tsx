import type { Metadata } from "next";
import Link from "next/link";
import { PredictBeforeReveal } from "@/components/mdx/PredictBeforeReveal";
import { ScreenSpots } from "@/components/mdx/ScreenSpots";
import { getLessonMeta } from "@/lib/content/lessons";
import { START_LEARNING_HREF, START_LEARNING_SLUG } from "@/lib/nav";
import { buildPageMetadata } from "@/lib/pageMetadata";
import { ATOMS } from "./question";
import { ThreeMagnets } from "./ThreeMagnets";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Try a quantum question",
    description: "One question from the first lesson of a free quantum course, with the answer and why it comes out that way.",
    path: "/try",
  }),
  // The same question is in the lesson, which is the page to find by search.
  robots: { index: false, follow: true },
};

/** Where an ad that asks this question leads: the question first, then the lesson it is from. */
export default function TryPage() {
  const lesson = getLessonMeta(START_LEARNING_SLUG)!;
  return (
    <div className="wrap pb-22">
      <h1 className="mt-6 text-t5 leading-[1.12] min-[701px]:mt-11">A question from a free quantum course</h1>
      <p className="mt-2 max-w-measure text-pretty font-serif text-t3 leading-normal">{ATOMS.setup}</p>
      <div className="mt-4 -mb-3 max-w-190">
        <ThreeMagnets />
      </div>
      {/* Goes once an answer is shown, which has its own way into the lesson. */}
      <div className="peer">
        <PredictBeforeReveal
          question={ATOMS.question}
          options={ATOMS.options.map(({ up, ...option }) => ({ ...option, picture: <ScreenSpots up={up} down={1 - up} /> }))}
          correctValue="half"
          explanation={ATOMS.explanation}
          after={
            <>
              <p className="max-w-measure text-pretty font-serif text-t3 leading-[1.55]">{ATOMS.next}</p>
              <p className="mt-5">
                {/* The section after this question, so that nobody reads the question twice. */}
                <Link href={`${START_LEARNING_HREF}#is-a-qubit-like-a-spinning-coin`} className="btn min-h-12 max-[700px]:w-full">
                  Go on to lesson 1: {lesson.title}
                </Link>
              </p>
              <p className="small mt-3">
                {lesson.estimatedMinutes} min in all. Needs only school algebra and trigonometry. Free, and no account needed.
              </p>
              <p className="mt-2 flex flex-wrap gap-x-7">
                <Link href="/problems/plus-state-measurement-probability" className="btn-text">
                  Try one with numbers
                </Link>
                <Link href="/learn" className="btn-text">
                  See all the courses
                </Link>
              </p>
            </>
          }
        />
      </div>
      <p className="-mt-5 peer-has-disabled:hidden">
        <Link href={START_LEARNING_HREF} className="btn-text">
          Or read lesson 1: {lesson.title}
        </Link>
      </p>
    </div>
  );
}
