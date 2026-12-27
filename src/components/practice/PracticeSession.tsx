"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useLearningSnapshot } from "@/lib/learning/useLearningSnapshot";
import {
  PRACTICE_SIZE,
  drawPractice,
  outcomeSince,
  parseRound,
  summaryHeading,
  type Outcome,
  type Round,
} from "@/lib/learning/practice";
import { RenderedMathText } from "@/components/problems/RenderedMathText";
import { START_LEARNING_HREF } from "@/lib/nav";
import { loadPracticeData, type PracticeData } from "./data";
import { PracticeProblem } from "./PracticeProblem";
import { sessionStore } from "./sessionStore";

const roundStore = sessionStore("studyquantum:practice-round");

const RESULT: Record<Outcome, string> = {
  first: "Right first time",
  later: "Right after another try",
  missed: "Not solved yet",
  skipped: "Skipped",
};

/** `lessons` maps each lesson slug to the slugs of its problems. */
export function PracticeSession({ lessons }: { lessons: Record<string, string[]> }) {
  const snapshot = useLearningSnapshot();
  const raw = useSyncExternalStore(roundStore.subscribe, roundStore.read, () => null);
  const round = useMemo(() => parseRound(raw), [raw]);
  const pool = useMemo(
    () => Object.entries(lessons).flatMap(([lesson, slugs]) => slugs.map((slug) => ({ slug, lesson }))),
    [lessons],
  );

  // Set by a button press, so that focus moves to the new heading and never on
  // arrival.
  const moved = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus();
  }, [raw]);

  // Fetched ahead, so that the next problem is there when it is asked for.
  const upcoming = round?.slugs[round.index + 1];
  useEffect(() => {
    // A failure is reported when the problem is shown.
    if (upcoming) loadPracticeData(upcoming).catch(() => {});
  }, [upcoming]);

  if (!snapshot) return <p className="small mt-11">Reading your progress from this browser.</p>;

  const completed = new Set(
    Object.keys(lessons).filter((lesson) => snapshot.lessons.get(lesson)?.completed),
  );

  function go(next: Round | null) {
    moved.current = true;
    roundStore.write(next && JSON.stringify(next));
  }

  function start() {
    const drawn = drawPractice({
      pool,
      completed,
      progress: snapshot!.problems,
      today: snapshot!.today,
      random: Math.random,
    });
    go({ slugs: drawn.map((problem) => problem.slug), index: 0, startedAt: Date.now() });
  }

  if (round) {
    const { slugs, index, startedAt } = round;
    const outcomes = slugs.map((slug) => outcomeSince(snapshot.problems.get(slug)?.attempts ?? [], startedAt));

    if (index >= slugs.length) {
      return (
        <Summary
          slugs={slugs}
          outcomes={outcomes}
          headingRef={heading}
          onAgain={completed.size > 0 ? start : undefined}
          onDone={() => go(null)}
        />
      );
    }

    const slug = slugs[index];
    const outcome = outcomes[index];
    const solved = outcome === "first" || outcome === "later";
    const last = index === slugs.length - 1;
    const onward = last ? "See how it went" : "Next problem";
    const advance = () => go({ slugs, index: index + 1, startedAt });

    return (
      <div className="group/round mt-11 max-w-195 max-[700px]:mt-8">
        <h2 ref={heading} tabIndex={-1} className="text-t4">
          Problem {index + 1} of {slugs.length}
        </h2>
        <div className="mt-5 [&_section:last-child]:border-b-0">
          <PracticeProblem key={slug} slug={slug} question inRound={{ label: onward, onClick: advance }} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-rule pt-6">
          {/* Out of the way while the answer panel offers the way on itself. */}
          <button
            type="button"
            className={`${solved ? "btn min-h-12 max-[700px]:w-full" : "btn-text"} group-has-[[data-onward]]/round:hidden`}
            onClick={advance}
          >
            {outcome === "skipped" && !last ? "Skip this problem" : onward}
          </button>
          {/* The lesson names the topic, which the reader is first to work out. */}
          {outcome === "skipped" ? null : <LessonOf slug={slug} />}
          <button type="button" className="btn-text" onClick={() => go(null)}>
            End practice
          </button>
        </div>
      </div>
    );
  }

  if (completed.size === 0) {
    return (
      <div className="mt-11 max-w-measure max-[700px]:mt-8">
        <h2>Finish a lesson first</h2>
        <p className="mt-3.5 font-serif text-t3">
          Practice draws its problems from lessons you have marked as done. Read one, press “Mark as done” at
          the end of it, and come back.
        </p>
        <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-1">
          <Link href={START_LEARNING_HREF} className="btn">
            Start the first lesson
          </Link>
          <Link href="/start" className="btn-text">
            Find where to start
          </Link>
        </p>
      </div>
    );
  }

  const available = pool.filter((problem) => completed.has(problem.lesson)).length;
  const size = Math.min(available, PRACTICE_SIZE);

  return (
    <div className="mt-11 max-w-measure max-[700px]:mt-8">
      <p className="font-serif text-t3">
        {size} {size === 1 ? "problem" : "problems"} from the{" "}
        {completed.size === 1
          ? "lesson you have marked as done."
          : `${completed.size} lessons you have marked as done, with the topics mixed.`}{" "}
        Answer from memory first.
      </p>
      <button type="button" className="btn mt-7 min-h-12 max-[700px]:w-full" onClick={start}>
        Start practice
      </button>
    </div>
  );
}

/** The lesson a problem belongs to, once its data is here. */
function LessonOf({ slug }: { slug: string }) {
  const [data] = usePracticeData([slug]);
  return data?.lesson ? (
    <Link href={`/lessons/${data.lesson.slug}`} className="btn-text">
      Re-read: {data.lesson.title}
    </Link>
  ) : null;
}

/** The data for each slug, `undefined` while it loads or if it fails. */
function usePracticeData(slugs: string[]): (PracticeData | undefined)[] {
  const [loaded, setLoaded] = useState<Record<string, PracticeData>>({});
  const key = slugs.join(" ");
  useEffect(() => {
    let live = true;
    for (const slug of key.split(" ")) {
      loadPracticeData(slug).then(
        (data) => live && setLoaded((before) => ({ ...before, [slug]: data })),
        // `PracticeProblem` reports a failed load; here the slug stands in.
        () => {},
      );
    }
    return () => {
      live = false;
    };
  }, [key]);
  return slugs.map((slug) => loaded[slug]);
}

function Summary({
  slugs,
  outcomes,
  headingRef,
  onAgain,
  onDone,
}: {
  slugs: string[];
  outcomes: Outcome[];
  headingRef: React.Ref<HTMLHeadingElement>;
  onAgain?: () => void;
  onDone: () => void;
}) {
  const data = usePracticeData(slugs);
  const answered = outcomes.some((outcome) => outcome !== "skipped");

  return (
    <div className="mt-11 max-w-195 max-[700px]:mt-8">
      <h2 ref={headingRef} tabIndex={-1}>
        {summaryHeading(outcomes)}
      </h2>
      <ol className="rows mt-5">
        {slugs.map((slug, i) => (
          <li
            key={slug}
            className="grid items-baseline gap-x-6 py-2 min-[701px]:grid-cols-[minmax(0,1fr)_13rem]"
          >
            <span className="min-w-0">
              <Link href={`/problems/${slug}`} className="name block py-2.5 underline-offset-4 hover:underline">
                {data[i] ? <RenderedMathText runs={data[i].title} /> : slug}
              </Link>
              {data[i]?.lesson ? (
                <Link href={`/lessons/${data[i].lesson.slug}`} className="small block py-3 underline">
                  Lesson: {data[i].lesson.title}
                </Link>
              ) : null}
            </span>
            <span className="text-t2 max-[700px]:pb-2">{RESULT[outcomes[i]]}</span>
          </li>
        ))}
      </ol>
      {answered ? (
        <p className="mt-5 max-w-measure font-serif text-t3">
          The ones you answered will come back in Review on later days.
        </p>
      ) : null}
      <p className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2">
        {onAgain ? (
          <button type="button" className="btn min-h-12 max-[700px]:w-full" onClick={onAgain}>
            Practice again
          </button>
        ) : null}
        <Link href="/review" className="btn-text" onClick={onDone}>
          Go to Review
        </Link>
        <button type="button" className="btn-text" onClick={onDone}>
          Close this summary
        </button>
      </p>
    </div>
  );
}
