import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { COURSES, PILLARS, getCourse } from "@/lib/content/curriculum";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import type { Course, LessonMeta, LessonMetaWithSlug } from "@/lib/content/types";
import { getCourseCheckpointProblems } from "@/lib/problems/registry";
// The lazy wrapper, not `CourseCheckpoint` itself: a static import would put
// the whole ProblemView/KaTeX chain in the eager client graph of every lesson
// page, though the checkpoint renders only on a course's final lesson.
import { LazyCourseCheckpoint } from "@/components/problems/LazyCourseCheckpoint";
import { prerenderProblemMath, renderMathRuns } from "@/components/problems/renderProblemMath";
import { getCourseHref } from "@/components/curriculum/courseHref";
import { DIFFICULTY_HINT } from "@/components/curriculum/DifficultyMark";
import { coursesReadBy } from "@/components/curriculum/prerequisiteClosure";
import { WholeWords } from "@/components/curriculum/readingPosition";
import { RelatedCurrentQuantum } from "@/components/currentQuantum/RelatedCurrentQuantum";
import { ColorKey } from "@/components/figure/Symbols";
import { LessonNextSteps } from "@/components/learning/LessonNextSteps";
import { ReportLink } from "@/components/report/ReportLink";
import { BackToTop } from "@/components/ui/BackToTop";
import { WasThisClear } from "@/components/report/WasThisClear";
import { AccountPopup } from "@/components/account/AccountPopup";
import { FirstWorkInvite } from "@/components/account/FirstWorkInvite";
import { accountsEnabled, emailEnabled } from "@/lib/accounts/config";
import { BASE_URL } from "@/lib/structuredData";
import { cn } from "@/lib/utils";
import { CiteThis } from "./CiteThis";
import { LessonCompleteToggle } from "./LessonCompleteToggle";
import { LessonFooterNav, type NextCourse } from "./LessonFooterNav";
import { LessonNote } from "./LessonNote";
import { LessonObjectives } from "./LessonObjectives";
import { PrerequisiteReadout } from "./PrerequisiteReadout";
import { ResumeLine } from "./ResumeLine";
import { PrintedAddress } from "./PrintLesson";
import { ReadingPlace } from "./ReadingPlace";
import { SaveLesson } from "./SaveLesson";
import { SectionLinks } from "./SectionLink";
import { TableOfContentsDesktop, TableOfContentsMobile } from "./TableOfContents";
import {
  DISTANT_UPSTREAM_LESSONS,
  chainLessonCount,
  lessonPrerequisiteChain,
} from "@/components/apex/readiness";

/** `id` of the lesson text, read by the contents list. */
const LESSON_PROSE_ID = "lesson-prose";

function moduleIndex(course: Course | undefined, moduleSlug: string): number {
  return course?.modules.findIndex((module) => module.slug === moduleSlug) ?? -1;
}

function sortByCourseOrder(lessons: LessonMetaWithSlug[], course: Course | undefined) {
  return [...lessons].sort((a, b) => moduleIndex(course, a.module) - moduleIndex(course, b.module));
}

/** The lesson that corresponds to a course's first module, if one has been authored. */
function firstLessonOf(targetCourse: Course, allLessons: LessonMetaWithSlug[]): LessonMetaWithSlug | undefined {
  const firstModule = targetCourse.modules[0];
  if (!firstModule) return undefined;
  return allLessons.find(
    (lesson) => lesson.course === targetCourse.slug && lesson.module === firstModule.slug,
  );
}


/**
 * ============================================================
 * A forward link the reader can actually follow
 * ============================================================
 * This used to be `COURSES.filter(c => c.prerequisites.includes(finished))`,
 * the bare reverse edge, which is a half-truth and the half it leaves out is
 * the one that strands people. 24 forward edges in the graph point at a
 * course that needs *another* prerequisite the reader has not been sent to:
 * finishing Wave Mechanics offered "Start Operators, Observables &
 * Measurement", which also wants Quantum Gates & Circuits from the Computing
 * track, so the confident-looking next step landed the reader on a course
 * telling them they were not ready. `/courses/[slug]` annotates its next steps
 * the same way; this mirrors it so the two surfaces cannot disagree about
 * what comes next.
 *
 * Annotated, not hidden. A reader who can see that the next course needs one
 * more thing has something useful; dropping it silently makes the curriculum
 * look smaller than it is. Startable courses sort first, so the cap of three
 * can never spend all its slots on blocked ones.
 *
 * When *no* dependent is startable, the reverse edge has no usable answer at
 * all, and the courses the closure has just opened are the better one, same
 * substitution and same suppression rule the course page uses. Those do not
 * build on the finished course, so the rows say which kind they are. An
 * introduction that no other course builds on is left out of them: it would be
 * the first offer after every graduate course.
 */
export function nextCoursesAfter(
  finishedCourse: Course,
  allLessons: LessonMetaWithSlug[],
): NextCourse[] {
  const behind = coursesReadBy(finishedCourse.slug);
  const withLesson = (candidate: Course, alsoNeeds: Course[]) => {
    const lesson = firstLessonOf(candidate, allLessons);
    const buildsOnIt = candidate.prerequisites.includes(finishedCourse.slug);
    return lesson ? { course: candidate, lesson, alsoNeeds, buildsOnIt } : null;
  };

  const dependents = COURSES.filter((candidate) =>
    candidate.prerequisites.includes(finishedCourse.slug),
  );
  const dependentRows = dependents
    .map((candidate) =>
      withLesson(
        candidate,
        candidate.prerequisites
          .filter((prereqSlug) => !behind.has(prereqSlug))
          .map((prereqSlug) => getCourse(prereqSlug))
          .filter((c): c is Course => Boolean(c)),
      ),
    )
    .filter((row): row is NextCourse => Boolean(row))
    .sort((a, b) => a.alsoNeeds.length - b.alsoNeeds.length);

  if (dependentRows.some((row) => row.alsoNeeds.length === 0)) return dependentRows.slice(0, 3);

  const dependentSlugs = new Set(dependents.map((candidate) => candidate.slug));
  const nowOpen = COURSES.filter(
    (candidate) =>
      !behind.has(candidate.slug) &&
      !dependentSlugs.has(candidate.slug) &&
      (candidate.prerequisites.length > 0 ||
        COURSES.some((other) => other.prerequisites.includes(candidate.slug))) &&
      candidate.prerequisites.every((prereqSlug) => behind.has(prereqSlug)),
  )
    .map((candidate) => withLesson(candidate, []))
    .filter((row): row is NextCourse => Boolean(row));

  // Blocked dependents still ship when nothing is open, because "the next
  // course needs one more thing, and here is which" beats no forward link.
  return (nowOpen.length > 0 ? nowOpen : dependentRows).slice(0, 3);
}

export function LessonLayout({
  meta,
  slug,
  course,
  allLessons: typedLessons,
  renderMath,
  children,
}: {
  meta: LessonMeta;
  slug: string;
  course: Course | undefined;
  /**
   * Every authored lesson site-wide. Prerequisites resolve against it, so a
   * lesson can require one from another course; previous and next come from
   * the current course's part of it.
   */
  allLessons: LessonMetaWithSlug[];
  /** Renders a metadata string's `$...$` math. */
  renderMath: (text: string) => ReactNode;
  /** The lesson text. A function receives the objectives, so the page can set
   *  them after the opening paragraph; otherwise they come before the text. */
  children: ReactNode | ((objectives: ReactNode) => ReactNode);
}) {
  // Metadata strings never pass through the MDX pipeline, which curls quotes.
  const allLessons = typedLessons.map((lesson) => ({ ...lesson, title: curlQuotes(lesson.title) }));
  const title = curlQuotes(meta.title);
  const pillar = course ? PILLARS.find((p) => p.slug === course.pillar) : undefined;
  const courseHref = course
    ? getCourseHref(course.slug, firstLessonOf(course, allLessons)?.slug)
    : undefined;

  const orderedLessons = sortByCourseOrder(
    allLessons.filter((lesson) => lesson.course === course?.slug),
    course,
  );
  const position = orderedLessons.findIndex((lesson) => lesson.slug === slug);
  const prevLesson = position > 0 ? orderedLessons[position - 1] : null;
  const nextLesson = position >= 0 ? (orderedLessons[position + 1] ?? null) : null;
  const finishedCourse = position >= 0 && position === orderedLessons.length - 1 ? course : undefined;
  const checkpointProblems = finishedCourse ? getCourseCheckpointProblems(finishedCourse.slug) : [];
  const checkpointMath = Object.fromEntries(
    checkpointProblems.map((problem) => [
      problem.meta.slug,
      { prompt: renderMathRuns(problem.question.prompt), problem: prerenderProblemMath(problem) },
    ]),
  );

  const bySlug = (wanted: string) => allLessons.find((lesson) => lesson.slug === wanted);
  const prerequisites = meta.prerequisites
    .map(bySlug)
    .filter((lesson): lesson is LessonMetaWithSlug => Boolean(lesson));
  // Walked here so only flat lists cross to the client, and only for lessons
  // far enough up the graph to report it.
  const chain = lessonPrerequisiteChain(course?.slug, allLessons);
  const upstream = chainLessonCount(chain) >= DISTANT_UPSTREAM_LESSONS ? chain : undefined;

  const related = (meta.related ?? []).flatMap((entry) => {
    const lesson = bySlug(entry.slug);
    return lesson ? [{ lesson, note: renderMath(entry.note) }] : [];
  });
  // Lessons in other courses that build on this one.
  const usedIn = allLessons.filter(
    (lesson) => lesson.prerequisites.includes(slug) && lesson.course !== meta.course,
  );

  const usedAgain =
    usedIn.length > 0 ? (
      <>
        This lesson is used again in{" "}
        {usedIn.map((lesson, i) => (
          <Fragment key={lesson.slug}>
            {i === 0 ? null : i === usedIn.length - 1 ? " and " : ", "}
            <Link href={`/lessons/${lesson.slug}`} className="underline">
              {lesson.title}
            </Link>
          </Fragment>
        ))}
        .
      </>
    ) : null;

  const meter = [
    position >= 0 ? `Lesson ${position + 1} of ${orderedLessons.length}, ` : "",
    `${meta.estimatedMinutes} min.`,
  ].join("");

  const objectives = (
    <LessonObjectives objectives={meta.objectives.map((objective) => renderMath(curlQuotes(objective)))} />
  );

  const footerNav = (
    <LessonFooterNav
      prevLesson={prevLesson}
      nextLesson={nextLesson}
      finishedCourse={finishedCourse}
      nextCourseSuggestions={finishedCourse ? nextCoursesAfter(finishedCourse, allLessons) : []}
      pillar={pillar}
      course={course}
      courseHref={courseHref}
    />
  );

  return (
    <div className="relative">
      {/* `max-[1100px]` is `width < 1100px`, the same edge `.with-rail` turns on. */}
      <div className="wrap with-rail pb-28 max-[1100px]:max-w-[calc(47.5rem+2*var(--margin))] max-[700px]:pb-16">
        <header className="pt-10 max-[700px]:pt-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-t1 text-ink-2">
            {pillar ? (
              <>
                {/* No prefetch: these index pages are hundreds of kilobytes
                    and the breadcrumb is on screen at every lesson view. */}
                <Link
                  href={`/learn#${pillar.slug}`}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center underline max-[700px]:hidden"
                >
                  {pillar.title}
                </Link>
                <span aria-hidden="true" data-decorative="" className="max-[700px]:hidden">
                  /
                </span>
              </>
            ) : null}
            {course ? (
              <Link href={courseHref ?? "/learn"} prefetch={false} className="inline-flex min-h-11 items-center underline">
                {course.title}
              </Link>
            ) : (
              <Link href="/learn" prefetch={false} className="inline-flex min-h-11 items-center underline">
                Learn
              </Link>
            )}
          </nav>

          {/* A compound stays whole where it fits and breaks at its hyphen where,
              at large text, it is wider than the column. */}
          <h1 className="break-words [&>span]:inline-block [&>span]:max-w-full [&>span]:whitespace-normal">
            <WholeWords text={title} />
          </h1>
          {/* Descriptions run to several hundred characters. At subtitle size a
              long one pushes the first line of the lesson off a phone. */}
          <p
            className={cn(
              "mt-4.5 max-w-measure text-pretty font-serif max-[700px]:mt-3",
              meta.description.length <= 140 ? "text-t4 leading-[1.35]" : "text-t3 leading-[1.5]",
            )}
          >
            {renderMath(curlQuotes(meta.description))}
          </p>
          <PrerequisiteReadout
            className="mt-4"
            lead={meter}
            none={meta.difficulty === "foundational" ? `${DIFFICULTY_HINT.foundational}.` : undefined}
            prerequisites={prerequisites}
            upstream={upstream}
            distantAt={upstream ? DISTANT_UPSTREAM_LESSONS : undefined}
          />
          <ResumeLine key={`resume-${slug}`} slug={slug} />
          <SaveLesson key={slug} slug={slug} className="mt-1" />
          {/* A key of one would only repeat the noun the symbol stands beside. */}
          {meta.symbols && meta.symbols.length > 1 ? (
            <ColorKey symbols={meta.symbols} className="mt-7.5 max-[700px]:mt-5.5" />
          ) : null}
        </header>

        <TableOfContentsDesktop containerId={LESSON_PROSE_ID} />

        <div>
          <TableOfContentsMobile containerId={LESSON_PROSE_ID} />

          {/* The margin lands a linked heading below the sticky nav bar. */}
          <div id={LESSON_PROSE_ID} className="prose mt-15 max-[700px]:mt-9 [&_[id]]:scroll-mt-22">
            {typeof children === "function" ? (
              children(objectives)
            ) : (
              <>
                {objectives}
                {children}
              </>
            )}
          </div>

          <div data-lesson-end className="mt-11 flex max-w-measure flex-wrap items-start gap-x-6 gap-y-3 print:hidden">
            <LessonCompleteToggle slug={slug} />
          </div>
          {/* The way on comes straight after "Done". What is asked of the reader follows it. */}
          {finishedCourse ? null : footerNav}
          <div className="mt-6 flex max-w-measure flex-wrap items-start gap-x-6 gap-y-3 empty:hidden print:hidden">
            <LessonNextSteps slug={slug} title={title} reviewUrl={`${BASE_URL}/review`} />
          </div>
          {accountsEnabled() ? (
            <>
              <FirstWorkInvite key={`invite-${slug}`} page="lesson" slug={slug} emails={emailEnabled()} />
              <AccountPopup key={`account-${slug}`} page="lesson" emails={emailEnabled()} />
            </>
          ) : null}
          <SectionLinks containerId={LESSON_PROSE_ID} />
          <ReadingPlace key={`place-${slug}`} slug={slug} containerId={LESSON_PROSE_ID} />

          {finishedCourse && checkpointProblems.length > 0 ? (
            <div className="mt-22 max-[700px]:mt-15">
              <LazyCourseCheckpoint
                courseTitle={finishedCourse.title}
                problems={checkpointProblems}
                math={checkpointMath}
              />
            </div>
          ) : null}
          {/* A course's last lesson has no next one, and its checkpoint comes first. */}
          {finishedCourse ? footerNav : null}

          {/* What a reader may do with the lesson comes after the way on to the next one. */}
          <div className="mt-11 max-w-measure">
            <LessonNote key={slug} slug={slug} />
            <CiteThis key={`cite-${slug}`} title={title} url={`${BASE_URL}/lessons/${slug}`} />
          </div>

          <div
            key={`report-${slug}`}
            className="mt-6 flex max-w-measure flex-wrap items-center justify-between gap-x-8 print:hidden"
          >
            {/* The build knows whether reports can be received. */}
            {accountsEnabled() ? <WasThisClear /> : null}
            <ReportLink page={`/lessons/${slug}`} online={accountsEnabled()} />
          </div>

          {/* Further reading sits after previous and next, so nothing stands
              between the end of the lesson and marking it done. */}
          {related.length > 0 ? (
            <section aria-labelledby="related-lessons" className="mt-22 max-w-measure max-[700px]:mt-15">
              <h2 id="related-lessons">Related lessons</h2>
              <div className="font-serif text-t3 leading-[1.55] text-pretty">
                {related.map(({ lesson, note }) => (
                  <p key={lesson.slug} className="mt-4">
                    <Link href={`/lessons/${lesson.slug}`} className="underline">
                      {lesson.title}
                    </Link>
                    . {note}
                  </p>
                ))}
                {usedAgain ? <p className="mt-4">{usedAgain}</p> : null}
              </div>
            </section>
          ) : usedAgain ? (
            <p className="mt-8 max-w-measure font-serif text-t3 leading-[1.55] text-pretty">{usedAgain}</p>
          ) : null}

          <RelatedCurrentQuantum lessonSlug={slug} />
          <BackToTop key={`top-${slug}`} />
          <PrintedAddress url={`${BASE_URL}/lessons/${slug}`} />
        </div>
      </div>
    </div>
  );
}
