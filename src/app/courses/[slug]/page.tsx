import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { orderedLessons } from "@/components/curriculum/ContinueLearning";
import { CourseRows } from "@/components/curriculum/CourseRow";
import { courseRowData, lessonsOfCourse, rowLessonsOf } from "@/components/curriculum/courseRowData";
import { LessonRows } from "@/components/curriculum/LessonRow";
import { NextLessonAction } from "@/components/curriculum/NextLessonAction";
import { WholeWords } from "@/components/curriculum/readingPosition";
import { SideJump, SideRail } from "@/components/curriculum/SideList";
import { coursesReadBy, dependentsOf, nowOpenAfter } from "@/components/curriculum/prerequisiteClosure";
import { MathText } from "@/components/ui/MathText";
import { COURSES, getCoursesByPillar, getCourse, getPillar } from "@/lib/content/curriculum";
import { getAllLessonsMeta, getLessonMeta } from "@/lib/content/lessons";
import { plainMath } from "@/lib/content/plainMath";
import { DIFFICULTY_LABEL, type Course, type LessonMetaWithSlug } from "@/lib/content/types";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { ProblemTitles } from "@/components/problems/ProblemTitles";
import { getProblemMetaForCourse, getProblemMetaForLesson } from "@/lib/problems/metaRegistry";
import { BASE_URL, buildBreadcrumbSchema, buildCourseSchema, pillarUrl } from "@/lib/structuredData";
import { buildPageMetadata, clampDescription } from "@/lib/pageMetadata";
import { Requirement } from "./Requirement";

type CoursePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return COURSES.map((course) => ({ slug: course.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) return {};

  return buildPageMetadata({
    title: course.title,
    description: clampDescription(plainMath(course.description)),
    path: `/courses/${course.slug}`,
  });
}

const OUTCOMES_SHOWN = 6;

/** The first objective of lessons spread evenly through the course, so the
 *  list shows where the course ends and not only where it starts. */
function outcomesOf(lessons: LessonMetaWithSlug[]): string[] {
  const firsts = [...new Set(lessons.map((lesson) => lesson.objectives[0]).filter(Boolean))];
  if (firsts.length <= OUTCOMES_SHOWN) return firsts;
  return Array.from({ length: OUTCOMES_SHOWN }, (_, i) =>
    i === OUTCOMES_SHOWN - 1 ? firsts[firsts.length - 1] : firsts[Math.floor((i * firsts.length) / OUTCOMES_SHOWN)]
  );
}

/** What a lesson row says that the course head does not: another level, or a
 *  requirement from a course this one does not already require. */
function lessonExtra(lesson: LessonMetaWithSlug, course: Course, covered: Set<string>): string {
  const outside = lesson.prerequisites
    .map(getLessonMeta)
    .filter((required) => required && !covered.has(required.course))
    .map((required) => required!.title);
  return [
    lesson.difficulty !== course.difficulty ? DIFFICULTY_LABEL[lesson.difficulty] : "",
    outside.length ? `Requires ${outside.join(" and ")}` : "",
  ]
    .filter(Boolean)
    .join(". ");
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  const pillar = getPillar(course.pillar)!;
  const trackHref = pillarUrl(course.pillar).slice(BASE_URL.length);
  const allLessons = await getAllLessonsMeta();
  const lessons = lessonsOfCourse(course, allLessons);
  const covered = coursesReadBy(course.slug);
  // For the courses named below: a prerequisite in another track must count.
  const order = await orderedLessons();

  const problemCount = getProblemMetaForCourse(course.slug).length;
  const readingOrder = rowLessonsOf(course, allLessons);
  const rows = lessons.map((lesson, i) => ({
    ...readingOrder[i],
    extra: lessonExtra(lesson, course, covered),
    about: <MathText text={lesson.description} />,
  }));
  const first = readingOrder[0];

  const required = course.prerequisites.map((prerequisite) => ({
    slug: prerequisite,
    title: getCourse(prerequisite)!.title,
    lessonSlugs: lessonsOfCourse(getCourse(prerequisite)!, allLessons).map((lesson) => lesson.slug),
  }));

  const inTrack = getCoursesByPillar(course.pillar);
  const sideItems = inTrack.map((other) => ({
    href: `/courses/${other.slug}`,
    title: other.title,
    current: other.slug === course.slug,
    slugs: lessonsOfCourse(other, allLessons).map((lesson) => lesson.slug),
  }));

  // A course every one of whose dependents still needs something else would
  // end the road, so those pages also name what is open to the reader now.
  const dependents = dependentsOf(course.slug);
  const alsoOpen = dependents.some((dependent) => dependent.alsoNeeds.length === 0)
    ? []
    : nowOpenAfter(course.slug).filter(
        // A course that needs nothing first follows only another such course.
        (open) => open.prerequisites.length > 0 || course.prerequisites.length === 0,
      );
  // The second list was open before this course too, so it claims no more than "next".
  const onward = [
    { heading: "Courses that build on this one", courses: dependents.map((d) => d.course) },
    { heading: "Other courses you could take next", courses: alsoOpen },
  ].filter((section) => section.courses.length > 0);

  const url = `${BASE_URL}/courses/${course.slug}`;
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: "Courses", url: `${BASE_URL}/learn` },
    { name: pillar.title, url: pillarUrl(course.pillar) },
    { name: course.title, url },
  ]);

  return (
    <div className="wrap with-rail pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([buildCourseSchema(course, url), breadcrumbSchema]),
        }}
      />
      <SideRail heading={pillar.title} items={sideItems} />

      {/* The skip link leads here, past the list of the track's courses. */}
      <div data-main-column tabIndex={-1} className="focus:outline-none">
        <nav aria-label="Breadcrumb" className="small mt-3 flex flex-wrap items-center gap-x-2 min-[1100px]:mt-10">
          {/* A phone has room for the track only; the nav still reaches Courses. */}
          <span className="hidden min-[701px]:contents">
            <Link href="/learn" prefetch={false} className="inline-flex min-h-11 items-center underline">
              Courses
            </Link>
            <span aria-hidden="true">/</span>
          </span>
          <Link href={trackHref} prefetch={false} className="inline-flex min-h-11 items-center underline">
            {pillar.title}
          </Link>
        </nav>
        <h1 className="mt-1">{course.title}</h1>
        <p className="lede mt-4">
          <MathText text={course.description} />
        </p>
        <div className="mt-3.5 max-w-measure text-pretty">
          <p>
            {lessons.length} lessons, about {course.estimatedHours} hours.{" "}
            {DIFFICULTY_LABEL[course.difficulty]}.
            {problemCount > 0 && (
              <>
                {" "}
                <Link href={`/problems?course=${course.slug}`} prefetch={false} className="underline">
                  {`${problemCount}\u00a0${problemCount === 1 ? "problem" : "problems"} in this course`}
                </Link>
                .
              </>
            )}
          </p>
          <Requirement courses={required} />
        </div>
        <NextLessonAction
          courses={[{ title: course.title, lessons: readingOrder }]}
          nameCourse={false}
          finished={
            <>
              <p>You’ve finished all {lessons.length} lessons.</p>
              <p className="mt-3">
                {onward.length > 0 ? (
                  <a href="#next-courses" className="btn leading-tight">
                    {onward[0].heading}
                  </a>
                ) : (
                  <Link href="/learn" prefetch={false} className="btn leading-tight">
                    All {COURSES.length} courses
                  </Link>
                )}
              </p>
            </>
          }
        >
          <p className="mt-7">
            <Link href={`/lessons/${first.slug}`} className="btn leading-tight">
              Start: <WholeWords text={first.title} />
            </Link>
          </p>
          <p className="small mt-3">
            Lesson 1 of {lessons.length}, {first.minutes} min.
          </p>
        </NextLessonAction>
        <SideJump
          summary={`Course ${inTrack.indexOf(course) + 1} of ${inTrack.length} in ${pillar.title}`}
          action="Show"
          items={sideItems}
        />

        <section aria-labelledby="lessons-heading" className="mt-9 min-[701px]:mt-14">
          <h2 id="lessons-heading">Lessons</h2>
          <div className="mt-5">
            <LessonRows lessons={rows} />
          </div>
        </section>

        {problemCount > 0 && (
          <section aria-labelledby="problems-heading" className="mt-(--gap-section)">
            <h2 id="problems-heading">Problems</h2>
            <details className="mt-5 border-y border-rule">
              <summary className="py-3 font-semibold">
                {problemCount === 1 ? "The problem" : `All ${problemCount} problems`}, by lesson
              </summary>
              <div className="pb-4">
                {lessons.map((lesson) => {
                  const ofLesson = getProblemMetaForLesson(lesson.slug);
                  return ofLesson.length > 0 ? (
                    <Fragment key={lesson.slug}>
                      <h3 className="mt-5 text-t2">{curlQuotes(lesson.title)}</h3>
                      <ProblemTitles problems={ofLesson} />
                    </Fragment>
                  ) : null;
                })}
              </div>
            </details>
          </section>
        )}

        <section aria-labelledby="outcomes-heading" className="mt-(--gap-section)">
          <h2 id="outcomes-heading">By the end you can</h2>
          <ul className="mt-5 list-disc pl-5 min-[701px]:columns-2 min-[701px]:gap-14">
            {outcomesOf(lessons).map((outcome) => (
              <li key={outcome} className="mb-3 break-inside-avoid text-pretty font-serif leading-[1.42]">
                <MathText text={outcome} />
              </li>
            ))}
          </ul>
        </section>

        {onward.map(({ heading, courses }, i) => (
          <section
            key={heading}
            id={i === 0 ? "next-courses" : undefined}
            aria-label={heading}
            className="mt-(--gap-section)"
          >
            <h2>{heading}</h2>
            <div className="mt-5">
              <CourseRows courses={courseRowData(courses, allLessons)} order={order} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
