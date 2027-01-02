import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { AccountPopup } from "@/components/account/AccountPopup";
import { getCourseHref } from "@/components/curriculum/courseHref";
import { CopyLink } from "@/components/lessons/SectionLink";
import { ReportLink } from "@/components/report/ReportLink";
import { accountsEnabled, emailEnabled } from "@/lib/accounts/config";
import { getCourse } from "@/lib/content/curriculum";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { DIFFICULTY_LABEL, type LessonMetaWithSlug } from "@/lib/content/types";
import { getProblemMetaForLesson } from "@/lib/problems/metaRegistry";
import { PROBLEM_TO_DIFFICULTY, type Problem, type ProblemMeta } from "@/lib/problems/types";
import { MathHtml } from "@/lib/math/MathHtml";
import { cn } from "@/lib/utils";
import { ProblemFigure } from "./ProblemFigure";
import { ProblemPager } from "./ProblemPager";
import { ProblemRail, type ProblemLink } from "./ProblemRail";
import { RenderedMathText, RenderedScrollableMathText } from "./RenderedMathText";
import { isRenderedMath } from "./mathRuns";
import { SolvedBefore } from "./SolvedBefore";
import { neighbors } from "./problemSequence";
import { renderQuestion, renderTitle } from "./renderProblemMath";

/** A prompt longer than this is set one size down. */
const LONG_PROMPT = 200;

const linkTo = (meta: ProblemMeta): ProblemLink => {
  const title = renderTitle(meta.title);
  return { slug: meta.slug, title, name: title.some(isRenderedMath) ? meta.title : undefined };
};

/**
 * Everything on a problem page that the server can draw: the rail, the head,
 * the question and the way on. `children` is the answer sheet and its aids.
 */
export function ProblemLayout({
  problem,
  allLessons,
  children,
}: {
  problem: Problem;
  allLessons: LessonMetaWithSlug[];
  children: ReactNode;
}) {
  const { slug, lesson, difficulty, estimatedMinutes, prompt } = { ...problem.meta, prompt: problem.question.prompt };
  const lessonBySlug = new Map(allLessons.map((entry) => [entry.slug, entry]));
  const homeLesson = lesson ? lessonBySlug.get(lesson) : undefined;
  const inLesson = homeLesson ? getProblemMetaForLesson(homeLesson.slug) : [];
  const position = inLesson.findIndex((meta) => meta.slug === slug);
  const buildsOn = (problem.meta.prerequisites ?? [])
    .filter((entry) => entry !== lesson)
    .flatMap((entry) => lessonBySlug.get(entry) ?? []);
  const course = getCourse(problem.meta.course);
  const { previous, next, nextLesson } = neighbors(slug, allLessons);
  const heading = linkTo(problem.meta);

  return (
    <div className="wrap with-rail pt-11 pb-28 max-[1099px]:max-w-[calc(40rem+2*var(--margin))] max-[700px]:pt-6 max-[700px]:pb-16">
      {position !== -1 && homeLesson ? (
        <ProblemRail items={inLesson.map(linkTo)} current={slug} lessonHref={`/lessons/${homeLesson.slug}`} />
      ) : null}

      <article className="w-full max-w-[40rem]">
        {/* Ordinary inline text, so a long course name wraps after the slash.
            The padding makes each link 44 px tall without moving a line. */}
        {/* One line of text that wraps by word. Padding on an inline link adds no
            height to its row, so on a phone the row itself is 44px: otherwise the
            second row's link lies over the first and takes its taps. */}
        <nav aria-label="Breadcrumb" className="text-t1 text-ink-2 max-[700px]:-my-[0.65rem] max-[700px]:leading-11 [&_a]:py-3.5 [&_a]:underline">
          <Link href="/problems" prefetch={false}>
            Problems
          </Link>
          {course ? (
            <>
              &nbsp;
              <span aria-hidden="true" data-decorative="" className="mx-0.5">
                /
              </span>{" "}
              <Link href={getCourseHref(course.slug)} prefetch={false}>
                {course.title}
              </Link>
            </>
          ) : null}
        </nav>

        <h1 aria-label={heading.name} className="mt-3.5 text-t5 leading-[1.12] tracking-[-0.015em] [&_math]:text-[0.96em]">
          <RenderedMathText runs={heading.title} />
        </h1>

        <div className="relative mt-3 text-t1 text-ink-2 [&_a]:text-ink [&_a]:underline">
          <p>
            {position !== -1 ? `Problem ${position + 1} of ${inLesson.length}. ` : null}
            {DIFFICULTY_LABEL[PROBLEM_TO_DIFFICULTY[difficulty]]}, about {estimatedMinutes}&nbsp;min.
            {homeLesson ? (
              <>
                {" "}
                Lesson:{" "}
                <Link href={`/lessons/${homeLesson.slug}`} prefetch={false}>
                  {homeLesson.title}
                </Link>
              </>
            ) : null}
          </p>
          {buildsOn.length > 0 ? (
            <p>
              Builds on{" "}
              {buildsOn.map((entry, index) => (
                <Fragment key={entry.slug}>
                  {index > 0 ? (index === buildsOn.length - 1 ? " and " : ", ") : null}
                  <Link href={`/lessons/${entry.slug}`}>{entry.title}</Link>
                </Fragment>
              ))}
              .
            </p>
          ) : null}
          <SolvedBefore slug={slug} />
        </div>

        <div
          className={cn(
            "mt-8 min-w-0 font-medium text-pretty",
            prompt.length > LONG_PROMPT ? "text-t3 leading-normal" : "text-t4 leading-[1.45] tracking-[-0.005em]"
          )}
        >
          {renderQuestion(prompt).map((block, index) =>
            "display" in block ? (
              <MathHtml key={index} display html={block.display} className="my-3 text-[length:inherit] font-normal" />
            ) : (
              <p key={index}>
                <RenderedScrollableMathText runs={block.runs} />
              </p>
            )
          )}
        </div>

        {problem.figure ? <ProblemFigure name={problem.figure} /> : null}

        {children}

        {accountsEnabled() ? <AccountPopup key={`account-${slug}`} page="problem" emails={emailEnabled()} /> : null}
        <ProblemPager
          slug={slug}
          previous={previous && linkTo(previous)}
          next={next && linkTo(next)}
          nextLesson={nextLesson && { slug: nextLesson.slug, title: curlQuotes(nextLesson.title) }}
        />

        <div key={slug} className="mt-3 flex flex-wrap items-center gap-x-4 print:hidden">
          {/* One flex item: the button and its status line. */}
          <span>
            <CopyLink label="Copy link to this problem" className="min-h-11" />
          </span>
          <ReportLink
            page={`/problems/${slug}`}
            online={accountsEnabled()}
            className="btn-text text-t1 font-normal text-ink-2"
          />
        </div>
      </article>
    </div>
  );
}
