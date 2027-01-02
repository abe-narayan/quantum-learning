"use client";

import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useProblemsProgress } from "@/lib/problems/progress";
import {
  PLACEMENT_PROBLEMS,
  PLACEMENT_QUESTIONS,
  checkResult,
  parsePlacement,
  recommend,
  type Answers,
  type Level,
  type PLACEMENT_LESSONS,
  type PlacementState,
} from "@/lib/learning/placement";
import { PracticeProblem } from "./PracticeProblem";
import { sessionStore } from "./sessionStore";

const SLUGS = [PLACEMENT_PROBLEMS.modulus, PLACEMENT_PROBLEMS.born];

const store = sessionStore("studyquantum:placement");

/** A reason that names this course links to it. */
const COURSE_NAMED = "Mathematical Foundations";

export type LessonNames = Record<(typeof PLACEMENT_LESSONS)[number], { title: string; minutes: number }>;

/** Four questions, two problems, one recommended lesson. The answers are kept
 *  for the tab, and the problem attempts count like any others. */
export function Placement({ lessons }: { lessons: LessonNames }) {
  const raw = useSyncExternalStore(store.subscribe, store.read, () => null);
  const saved = useMemo(() => parsePlacement(raw), [raw]);
  const [openedAt] = useState(() => Date.now());
  const { answers, asked, since }: PlacementState = saved ?? { answers: {}, asked: false, since: openedAt };
  const [modulus, born] = useProblemsProgress(SLUGS);

  function save(change: Partial<PlacementState>) {
    store.write(JSON.stringify({ answers, asked, since, ...change }));
  }

  const complete = PLACEMENT_QUESTIONS.every((question) => answers[question.id] !== undefined);
  const result =
    asked && complete
      ? recommend(answers as Answers, { modulus: checkResult(modulus, since), born: checkResult(born, since) })
      : null;

  const resultHeading = useRef<HTMLHeadingElement>(null);
  const pressed = useRef(false);
  useEffect(() => {
    if (!result || !pressed.current) return;
    pressed.current = false;
    resultHeading.current?.focus();
  }, [result]);

  function submit() {
    pressed.current = true;
    save({ asked: true });
    // Pressed again with the same answers, nothing changes, so move here too.
    resultHeading.current?.focus();
  }

  return (
    <div className="max-w-195">
      <section aria-labelledby="know" className="mt-11 max-[700px]:mt-8">
        <h2 id="know">What do you already know?</h2>
        <div className="panel mt-5 px-(--panel-pad) py-2">
          {PLACEMENT_QUESTIONS.map((question) => (
            <fieldset key={question.id} className="min-w-0 border-b border-rule py-4 last:border-b-0">
              <legend className="float-left w-full font-semibold">{question.ask}</legend>
              <div className="clear-both flex flex-wrap gap-x-8 pt-1">
                {question.options.map((option, level) => (
                  <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2.5">
                    <input
                      type="radio"
                      name={question.id}
                      checked={answers[question.id] === level}
                      onChange={() => save({ answers: { ...answers, [question.id]: level as Level } })}
                    />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <section aria-labelledby="try" className="mt-(--gap-section)">
        <h2 id="try">Try two problems</h2>
        <p className="mt-3.5 max-w-measure font-serif text-t3">
          Skip either one if it uses something you haven’t met yet. The four answers above are enough.
        </p>
        <ol className="rows mt-5">
          {SLUGS.map((slug) => (
            <li key={slug} className="pt-6 pb-2 not-last:border-ink not-last:pb-9 [&+li]:pt-9 [&_section:last-child]:border-b-0">
              <PracticeProblem slug={slug} question />
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-11">
        <button type="button" onClick={submit} className="btn min-h-12 max-[700px]:w-full">
          Show where to start
        </button>
        <p role="status" className="mt-3 empty:mt-0">
          {asked && !complete ? "Answer the four questions at the top first." : ""}
        </p>
      </div>

      {result ? (
        <section aria-labelledby="result" className="mt-8 border-y border-ink py-7">
          <h2 id="result" ref={resultHeading} tabIndex={-1}>
            Start with {lessons[result.lesson].title}
          </h2>
          <p className="mt-3.5 max-w-measure font-serif text-t3">
            {result.reason.split(COURSE_NAMED).map((part, i) => (
              <Fragment key={part}>
                {i > 0 && (
                  <Link href="/courses/mathematical-foundations" className="underline">
                    {COURSE_NAMED}
                  </Link>
                )}
                {part}
              </Fragment>
            ))}
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
            <Link href={`/lessons/${result.lesson}`} className="btn">
              Open the lesson ({lessons[result.lesson].minutes} min)
            </Link>
            <Link href={`/lessons/${result.other.lesson}`} className="btn-text">
              {result.other.label}
            </Link>
          </p>
          <p className="mt-4 max-w-measure font-serif text-t3">
            You can open any lesson whenever you like. The{" "}
            <Link href="/map" className="underline">
              concept map
            </Link>{" "}
            shows what each idea builds on.
          </p>
        </section>
      ) : null}
    </div>
  );
}
