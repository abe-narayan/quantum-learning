import type { Metadata } from "next";
import Link from "next/link";
import { LessonRows } from "@/components/curriculum/LessonRow";
import { NUMBER_WORDS, rowLessonsOf } from "@/components/curriculum/courseRowData";
import { NextLessonAction } from "@/components/curriculum/NextLessonAction";
import { WholeWords } from "@/components/curriculum/readingPosition";
import { SideJump, SideRail } from "@/components/curriculum/SideList";
import { getCourseHref } from "@/components/curriculum/courseHref";
import { COURSES, PILLARS, getCoursesByPillar } from "@/lib/content/curriculum";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { START_LEARNING_SLUG } from "@/lib/nav";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";

const TRACKS = NUMBER_WORDS[PILLARS.length];

export const metadata: Metadata = buildPageMetadata({
  title: "Lessons",
  description: `Every lesson in quantum mechanics and quantum computing, listed under its course, from ${COURSES.length} courses in ${TRACKS} tracks. Free, no account needed.`,
  path: "/lessons",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "Courses", url: `${BASE_URL}/learn` },
  { name: "Lessons", url: `${BASE_URL}/lessons` },
]);

/** The contents page: every lesson under its course. */
export default async function LessonsIndexPage() {
  const lessons = await getAllLessonsMeta();
  const tracks = PILLARS.map((pillar) => ({
    ...pillar,
    courses: getCoursesByPillar(pillar.slug).map((course) => ({
      slug: course.slug,
      title: course.title,
      lessons: rowLessonsOf(course, lessons),
    })),
  }));
  const allCourses = tracks.flatMap((track) => track.courses);
  const order = allCourses.flatMap((course) => course.lessons);
  const start = order.find((lesson) => lesson.slug === START_LEARNING_SLUG)!;
  const startCourse = allCourses.find((course) => course.lessons.includes(start))!;
  const sideItems = tracks.map((track) => ({
    href: `#${track.slug}`,
    title: track.title,
    sub: track.courses.map((course) => ({ href: `#${course.slug}`, title: course.title })),
  }));

  return (
    <div className="wrap with-rail pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SideRail heading="Tracks" items={sideItems} after={{ href: "/learn", title: `All ${COURSES.length} courses` }} />

      <div>
        <h1 className="mt-6 min-[701px]:mt-8 min-[1100px]:mt-13">Lessons</h1>
        <p className="lede mt-4">
          {order.length} lessons in {COURSES.length} courses.
        </p>
        <NextLessonAction courses={allCourses} finished={`You’ve finished all ${order.length} lessons.`}>
          <p className="mt-7">
            <Link href={`/lessons/${start.slug}`} className="btn leading-tight">
              Start with <WholeWords text={start.title} />
            </Link>
          </p>
          <p className="small mt-3 max-w-measure">
            {startCourse.title}, lesson {startCourse.lessons.indexOf(start) + 1} of {startCourse.lessons.length},{" "}
            {start.minutes} min.
          </p>
        </NextLessonAction>
        <SideJump summary={`${TRACKS[0].toUpperCase()}${TRACKS.slice(1)} tracks`} action="Jump to" items={sideItems} />

        {tracks.map((track, index) => (
          <section
            key={track.slug}
            id={track.slug}
            aria-labelledby={`${track.slug}-heading`}
            className={index === 0 ? "mt-9 min-[701px]:mt-14" : "mt-(--gap-section)"}
          >
            <h2 id={`${track.slug}-heading`}>{track.title}</h2>
            {track.courses.map((course) => (
              <div key={course.slug} id={course.slug} className="mt-11">
                <h3 className="mb-3 font-semibold">
                  {/* The block padding is the 44px touch target; on an inline link it moves nothing. */}
                  <Link href={getCourseHref(course.slug)} className="py-2.5 underline underline-offset-[5px]">
                    {course.title}
                  </Link>
                </h3>
                <LessonRows lessons={course.lessons} order={order} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
