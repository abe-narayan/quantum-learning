import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Requirement } from "@/app/courses/[slug]/Requirement";
import { orderedLessons } from "@/components/curriculum/ContinueLearning";
import { CourseRows } from "@/components/curriculum/CourseRow";
import { courseRowData, lessonsOfCourse } from "@/components/curriculum/courseRowData";
import { NextLessonAction } from "@/components/curriculum/NextLessonAction";
import { WholeWords } from "@/components/curriculum/readingPosition";
import { PILLARS, getCourse, getCoursesByPillar, getPillar } from "@/lib/content/curriculum";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import type { Pillar } from "@/lib/content/types";
import { getProblemMetaForCourse } from "@/lib/problems/metaRegistry";
import { BASE_URL, buildBreadcrumbSchema, buildCourseListSchema, pillarUrl } from "@/lib/structuredData";

/** A track: what to start with, one figure, its courses, and what builds on it. */
export async function TrackPage({
  pillar,
  lede,
  note,
  children,
}: {
  pillar: Pillar;
  lede: string;
  /** Under the prerequisite line: what the track needs that no course here teaches. */
  note?: string;
  children: ReactNode;
}) {
  const lessons = await getAllLessonsMeta();
  const { title } = getPillar(pillar)!;
  const courses = getCoursesByPillar(pillar);
  const rows = courseRowData(courses, lessons);
  const order = await orderedLessons();
  const first = courses[0];
  const start = rows[0].lessons[0];
  const own = new Set(courses.map((course) => course.slug));

  const needs = first.prerequisites.map((slug) => {
    const course = getCourse(slug)!;
    return { slug, title: course.title, lessonSlugs: lessonsOfCourse(course, lessons).map((l) => l.slug) };
  });
  const lessonCount = rows.reduce((sum, course) => sum + course.lessons.length, 0);
  const hours = courses.reduce((sum, course) => sum + course.estimatedHours, 0);
  const problemCount = courses.reduce((sum, course) => sum + getProblemMetaForCourse(course.slug).length, 0);
  const needsThis = (course: (typeof courses)[number]) => course.prerequisites.some((slug) => own.has(slug));
  const leadsTo = PILLARS.filter((other) => other.slug !== pillar && getCoursesByPillar(other.slug).some(needsThis));
  // A track builds on this one if its first course does. In the others only later courses do.
  const builtOnBy = leadsTo.filter((other) => needsThis(getCoursesByPillar(other.slug)[0]));
  const partly = leadsTo.filter((other) => !builtOnBy.includes(other));
  const linked = (tracks: typeof leadsTo) =>
    tracks.map((other, i) => (
      <Fragment key={other.slug}>
        {i === 0 ? "" : i === tracks.length - 1 ? " and " : ", "}
        <Link href={pillarUrl(other.slug).slice(BASE_URL.length)} className="underline">
          {other.title}
        </Link>
      </Fragment>
    ));

  const url = pillarUrl(pillar);
  const schema = [
    buildCourseListSchema(courses),
    buildBreadcrumbSchema([
      { name: "Home", url: BASE_URL },
      { name: title.replace("Quantum ", ""), url },
    ]),
  ];

  return (
    <div className="wrap pb-28 max-[700px]:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div className="grid grid-cols-[minmax(0,1fr)] justify-start gap-x-22 pt-10 max-[700px]:pt-6 min-[900px]:grid-cols-[minmax(0,40rem)_auto] min-[900px]:items-end">
        <div>
          <p className="small">
            <Link href="/learn" className="-my-3.5 inline-block py-3.5 underline">
              Tracks
            </Link>
          </p>
          <h1 className="mt-3">{title}</h1>
          <p className="lede mt-3">{lede}</p>
        </div>
        <div>
          <NextLessonAction
            courses={rows}
            finished={<p>You’ve finished all {lessonCount} lessons in this track.</p>}
          >
            <p className="mt-7">
              <Link href={`/lessons/${start.slug}`} className="btn leading-tight">
                Start: <WholeWords text={start.title} />
              </Link>
            </p>
            <p className="small mt-3 max-w-105">
              Lesson 1 of {first.title}, {start.minutes} min.
            </p>
            <p className="small">Free, no account needed.</p>
          </NextLessonAction>
          <div className="small mt-3 max-w-105">
            <p>
              {courses.length} courses, {lessonCount} lessons, about {hours} hours.{" "}
              <Link href={`/problems?track=${pillar}`} prefetch={false} className="underline">
                {`${problemCount}\u00a0problems in this track`}
              </Link>
            </p>
            <Requirement courses={needs} />
            {note ? <p>{note}</p> : null}
          </div>
        </div>
      </div>

      {children}

      <section aria-labelledby="courses-heading" className="mt-(--gap-section)">
        <h2 id="courses-heading">Courses</h2>
        <div className="mt-5">
          <CourseRows courses={rows} order={order} />
        </div>
        {leadsTo.length > 0 && (
          <p className="mt-8">
            {builtOnBy.length > 0 && (
              <>
                {linked(builtOnBy)} {builtOnBy.length === 1 ? "builds" : "build"} on this track
                {partly.length > 0 ? ", and some" : "."}
              </>
            )}
            {partly.length > 0 && (
              <>
                {builtOnBy.length === 0 && "Some"} courses in {linked(partly)}{" "}
                {builtOnBy.length > 0 && "also "}require courses here.
              </>
            )}
          </p>
        )}
      </section>
    </div>
  );
}
