"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Problem } from "@/lib/problems/types";
import type { ProblemMath } from "./mathRuns";
import { countsAsAttempt, hasContent } from "@/lib/problems/validators/hasContent";
import type { ValidationResult } from "@/lib/problems/validators/types";
import { useProblemProgress } from "@/lib/problems/progress";
import { useListNext } from "@/lib/problems/useListNext";
import { revealNextHint } from "@/lib/problems/hints";
import { dayOf } from "@/lib/learning/days";
import { countVisit } from "@/lib/visitCounts";
import { ReviewQueueFollowUp } from "@/components/learning/ReviewQueueFollowUp";
import { SayWhy } from "@/components/practice/SayWhy";
import { AnswerInput } from "./AnswerInput";
import { CompareAnswer } from "./CompareAnswer";
import { Feedback } from "./Feedback";
import { HintPanel } from "./HintPanel";
import { SolutionPanel } from "./SolutionPanel";

/** The problem after this one in the order the site teaches. `lesson` is set
 *  when it belongs to another lesson, which is then the way on. */
export type NextProblem = { slug: string; lesson?: { slug: string; title: string } };

type Submission = { result: ValidationResult; answer: string; count: number };

const subscribeToNothing = () => () => {};

type Grade = typeof import("@/lib/problems/validators").validateAnswer;

const NO_GRADER: ValidationResult = {
  status: "incorrect",
  message: "The answer checker did not load. Check your connection, then press Check answer again.",
  unread: true,
};

/** Kept at full strength: it is only disabled until the page can grade. */
const CHECK = "btn min-h-12 disabled:cursor-default disabled:opacity-100 max-[700px]:w-full";

/**
 * The answer sheet, hints and solution.
 *
 * This is the `"use client"` boundary, so the math comes in typeset
 * (`mathRuns.ts`) and nothing below here may reach the renderer.
 */
export function ProblemViewClient({
  problem,
  math,
  lessonSlug,
  lessonTitle,
  next,
  inRound,
  offer,
  headingLevel = 3,
}: {
  problem: Problem;
  math: ProblemMath;
  lessonSlug?: string;
  lessonTitle?: string;
  /** `null` after the last problem. Absent in a `CourseCheckpoint`, which sits
   *  inside a lesson and offers no way on. */
  next?: NextProblem | null;
  /** The way on within a /practice round, offered once solved. */
  inRound?: { label: string; onClick: () => void };
  /** Shown under the verdict once the problem is solved. */
  offer?: ReactNode;
  /** Level of the Hints and Solution headings away from the problem's own page,
   *  where they sit under the page's h2. */
  headingLevel?: 3 | 4;
}) {
  const onOwnPage = next !== undefined;
  const panelLevel = onOwnPage ? 2 : headingLevel;
  const slug = problem.meta.slug;
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [comparing, setComparing] = useState(false);
  const { progress, recordAttempt, revealHint, revealSolution, overruleVerdict, clearReveals } =
    useProblemProgress(slug);
  const list = useListNext(onOwnPage ? slug : "");
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  );

  // A problem reopened on a later day (usually from Review) starts with hints
  // and solution hidden. Attempts stay. Progress is empty until hydration, so
  // this waits for stored attempts and runs once.
  const reopenChecked = useRef(false);
  useEffect(() => {
    if (reopenChecked.current || progress.attempts.length === 0) return;
    reopenChecked.current = true;
    const last = progress.attempts[progress.attempts.length - 1].timestamp;
    const hasReveals = progress.hintsRevealed > 0 || progress.solutionRevealed;
    if (hasReveals && dayOf(last) < dayOf(Date.now())) clearReveals();
  }, [progress, clearReveals]);

  const result = submission?.result ?? null;
  const solved = result?.status === "correct";
  const marked = result && !result.unread ? result : null;
  // A problem up for recall opens its solution only after a fresh answer. An
  // answer given earlier today still counts, and `hasAnswered` covers a browser
  // whose storage is blocked.
  const [openedAt] = useState(Date.now);
  const lastAttempt = progress.attempts.at(-1)?.timestamp;
  const answeredEarlier = lastAttempt !== undefined && dayOf(lastAttempt) < dayOf(openedAt);
  const attempted = hasAnswered || (lastAttempt !== undefined && !answeredEarlier);
  const choices = problem.question.type === "multiple-choice";
  const errorId = `${slug}-error`;

  // A correct answer removes the button that has focus, so focus moves to the
  // verdict instead of falling to the body.
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const wasSolved = useRef(solved);
  useEffect(() => {
    if (solved && !wasSolved.current) feedbackRef.current?.focus();
    wasSolved.current = solved;
  }, [solved]);

  // The graders are the largest part of this page's code, so they are fetched
  // once the page is idle, or sooner when the reader reaches the answer.
  const grade = useRef<Grade | null>(null);
  const grading = useRef(false);
  const loadGrader = useCallback(async () => {
    grade.current ??= (await import("@/lib/problems/validators")).validateAnswer;
    return grade.current;
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => loadGrader().catch(() => {}), 2000);
    return () => clearTimeout(timer);
  }, [loadGrader]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (solved || grading.current) return;
    const answer = String(new FormData(event.currentTarget).get("answer") ?? "");
    const show = (result: ValidationResult) =>
      setSubmission((before) => ({ result, answer, count: (before?.count ?? 0) + 1 }));
    if (!grade.current) {
      grading.current = true;
      try {
        await loadGrader();
      } catch {
        return show(NO_GRADER);
      } finally {
        grading.current = false;
      }
    }
    const validation = grade.current!(problem, answer);
    show(validation);
    // An empty field, a lone "?" or a number the grader could not read is not
    // an attempt, so it is not stored and does not open the solution.
    if (!countsAsAttempt(answer, validation)) return;
    setHasAnswered(true);
    recordAttempt({ timestamp: Date.now(), submitted: answer, status: validation.status });
    countVisit("Checked an answer");
  }

  const field = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const setField = useCallback((node: HTMLInputElement | HTMLTextAreaElement | null) => {
    field.current = node;
  }, []);

  function handleClear() {
    if (field.current) {
      field.current.value = "";
      field.current.focus();
    }
    setSubmission(null);
  }

  function handleOverrule() {
    if (!submission) return;
    overruleVerdict();
    setSubmission({
      ...submission,
      result: {
        status: "correct",
        heading: "Marked right",
        message: "You marked this one right. It now counts as solved, in Review too.",
      },
    });
  }

  // Set by the click, so that the panels can tell it from stored progress
  // arriving after hydration.
  const hintRevealIntent = useRef(false);
  const solutionRevealIntent = useRef(false);

  function handleRevealHint() {
    hintRevealIntent.current = true;
    countVisit("Opened a hint");
    revealHint(revealNextHint(progress.hintsRevealed, problem.hints.length));
  }

  function handleRevealSolution() {
    solutionRevealIntent.current = true;
    countVisit("Opened a solution");
    revealSolution();
  }

  // A reader who came from the filtered list carries on down it.
  const onward = list
    ? list.next
      ? { href: `/problems/${list.next.slug}`, label: "Next problem" }
      : { href: list.listHref, label: "Back to the list" }
    : next?.lesson
      ? { href: `/lessons/${next.lesson.slug}`, label: `Next lesson: ${next.lesson.title}` }
      : next
        ? { href: `/problems/${next.slug}`, label: "Next problem" }
        : { href: "/problems", label: "All problems" };

  const canOverrule =
    marked !== null && !solved && problem.answer.type === "conceptual" && hasContent(submission?.answer ?? "");

  return (
    <div>
      <div className="panel mt-6 px-9 py-8 max-[700px]:mt-5 max-[700px]:px-5 max-[700px]:pt-6 max-[700px]:pb-7">
        <form
          aria-label={`Answer: ${problem.meta.title}`}
          onSubmit={handleSubmit}
          onFocus={() => void loadGrader().catch(() => {})}
        >
          <AnswerInput
            problem={problem}
            optionMath={math.options}
            optionSpoken={math.spoken}
            disabled={solved}
            fieldRef={setField}
            invalid={result?.unread}
            errorId={errorId}
            mark={choices && marked && submission ? { optionId: submission.answer, status: marked.status } : undefined}
            correctId={
              progress.solutionRevealed && problem.answer.type === "multiple-choice"
                ? problem.answer.correctOptionId
                : undefined
            }
          />

          {solved && !onOwnPage && !inRound ? null : (
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-1.5">
              {solved && inRound ? (
                // `data-onward` tells the round that its own button can go.
                <button type="button" data-onward className="btn min-h-12 max-[700px]:w-full" onClick={inRound.onClick}>
                  {inRound.label}
                </button>
              ) : solved ? (
                // A lesson's title can take two lines on a phone: same height as `.btn`, looser lines.
                <Link href={onward.href} className="btn min-h-12 py-[0.725em] leading-[1.25] max-[700px]:w-full">
                  {onward.label}
                </Link>
              ) : (
                <>
                  <button type="submit" className={CHECK} disabled={!hydrated}>
                    Check answer
                  </button>
                  {result && !choices ? (
                    <button type="button" className="btn-text justify-start" onClick={handleClear}>
                      Clear
                    </button>
                  ) : null}
                  {onOwnPage ? (
                    <Link href={onward.href} className="btn-text">
                      {onward.label === "Next problem" && !progress.solutionRevealed ? "Skip this problem" : onward.label}
                    </Link>
                  ) : null}
                </>
              )}
            </div>
          )}
        </form>

        <Feedback
          result={result}
          math={math.feedback}
          spoken={math.feedbackSpoken}
          resultRef={feedbackRef}
          submissionId={submission?.count}
          errorId={errorId}
        >
          {canOverrule ? (
            <CompareAnswer
              modelAnswer={math.solution.finalAnswer}
              open={comparing}
              onOpen={() => setComparing(true)}
              onSame={handleOverrule}
            />
          ) : null}
          {!solved && lessonSlug && lessonTitle ? (
            <p className="mt-3.5">
              <Link href={`/lessons/${lessonSlug}`} className="underline">
                Read the lesson: {lessonTitle}
              </Link>
            </p>
          ) : null}
        </Feedback>
        {onOwnPage ? <ReviewQueueFollowUp slug={slug} /> : null}
        {solved ? offer : null}
      </div>

      <div className="mt-11 max-[700px]:mt-8">
        <HintPanel
          level={panelLevel}
          hints={math.hints}
          spoken={math.hintSpoken}
          revealedCount={progress.hintsRevealed}
          onReveal={handleRevealHint}
          revealIntentRef={hintRevealIntent}
        />
        <SolutionPanel
          level={panelLevel}
          // "That answer" is one given in this visit, or one behind the open solution.
          reason={hasAnswered || progress.solutionRevealed ? <SayWhy slug={slug} revealed={progress.solutionRevealed} /> : null}
          answeredEarlier={answeredEarlier}
          math={math.solution}
          optionMath={choices ? math.options : undefined}
          ideaShown={solved && result?.message === problem.explanation?.correctIdea.trim()}
          revealed={progress.solutionRevealed}
          attempted={attempted}
          onReveal={handleRevealSolution}
          revealIntentRef={solutionRevealIntent}
        />
      </div>
    </div>
  );
}
