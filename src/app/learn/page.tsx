import type { Metadata } from "next";
import Link from "next/link";
import { CourseRows } from "@/components/curriculum/CourseRow";
import { NUMBER_WORDS, courseRowData } from "@/components/curriculum/courseRowData";
import { NextLessonAction } from "@/components/curriculum/NextLessonAction";
import { WholeWords } from "@/components/curriculum/readingPosition";
import { SideJump, SideRail } from "@/components/curriculum/SideList";
import { getCourseHref } from "@/components/curriculum/courseHref";
import { Today } from "@/components/progress/Today";
import { COURSES, PILLARS, getCourse, getCoursesByPillar, getPillar } from "@/lib/content/curriculum";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import { ENTRY_BAR_MATH } from "@/lib/entryBar";
import { START_LEARNING_SLUG } from "@/lib/nav";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { LESSON_COUNT, buildBreadcrumbSchema, pillarUrl } from "@/lib/structuredData";

const TRACKS = NUMBER_WORDS[PILLARS.length];

export const metadata: Metadata = buildPageMetadata({
  title: "Quantum Mechanics and Computing Courses",
  description: `${COURSES.length} courses and ${LESSON_COUNT} lessons in ${TRACKS} tracks, from school algebra to research-level fault tolerance. Free, no account needed.`,
  path: "/learn",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "Courses", url: `${BASE_URL}/learn` },
]);

export default async function LearnPage() {
  const lessons = await getAllLessonsMeta();
  const tracks = PILLARS.map((pillar) => {
    const courses = getCoursesByPillar(pillar.slug);
    return {
      ...pillar,
      href: pillarUrl(pillar.slug).slice(BASE_URL.length),
      hours: courses.reduce((sum, course) => sum + course.estimatedHours, 0),
      courses: courseRowData(courses, lessons),
    };
  });
  const allCourses = tracks.flatMap((track) => track.courses);
  const order = allCourses.flatMap((course) => course.lessons);

  const start = order.find((lesson) => lesson.slug === START_LEARNING_SLUG)!;
  // The other two courses that need nothing first.
  const firstOf = (slug: string) => allCourses.find((course) => course.slug === slug)!.lessons[0];
  const physics = firstOf("how-quantum-physics-began");
  const maths = firstOf("mathematical-foundations");
  const calculus = getCourse("classical-to-quantum")!;

  const sideItems = tracks.map((track) => ({ href: `#${track.slug}`, title: track.title }));

  return (
    <div className="wrap with-rail pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SideRail
        heading="Tracks"
        items={sideItems}
        after={{ href: "/lessons", title: `All ${order.length} lessons` }}
      />

      <div>
        {/* The Today block sits beside the head where the column has room for both. */}
        <div className="@container">
          <div className="@min-[56rem]:grid @min-[56rem]:grid-cols-[minmax(0,40rem)_minmax(0,1fr)] @min-[56rem]:items-start @min-[56rem]:gap-x-14">
            <div>
              <h1 className="mt-6 min-[701px]:mt-8 min-[1100px]:mt-13">Courses</h1>
              <p className="lede mt-4">
                {COURSES.length} courses in {TRACKS} tracks. You need {ENTRY_BAR_MATH}. The physics courses after
                the first two, beginning with{" "}
                <Link href={getCourseHref(calculus.slug)} className="underline">
                  {calculus.title}
                </Link>
                , also use calculus, which isn&rsquo;t taught here. The {getPillar("quantum-computing")!.title} track
                needs no calculus course.
              </p>
              <NextLessonAction courses={allCourses} finished={`You’ve finished all ${order.length} lessons.`}>
                <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-1">
                  <Link href={`/lessons/${start.slug}`} className="btn leading-tight">
                    Start with <WholeWords text={start.title} />
                  </Link>
                  <Link href={`/lessons/${maths.slug}`} className="btn-text">
                    Start with the mathematics instead
                  </Link>
                </p>
                {/* A returning reader's block is laid over this one, and any height it
                    has beyond theirs shows as a gap. */}
                <p className="small mt-2 max-w-measure text-pretty">
                  {start.title} takes {start.minutes} min and needs no earlier lesson. For the
                  experiments that began quantum physics, start with{" "}
                  <Link href={`/lessons/${physics.slug}`} className="text-ink underline">
                    {physics.title}
                  </Link>
                  . Not sure?{" "}
                  <Link href="/start" className="text-ink underline">
                    Where should I start?
                  </Link>
                </p>
              </NextLessonAction>
            </div>
            <Today
              lessons={order}
              problemSlugs={getAllProblemMeta()
                .map((problem) => problem.slug)
                .join(" ")}
              className="mt-9 max-w-measure @min-[56rem]:mt-13"
            />
          </div>
        </div>
        <SideJump summary={`${TRACKS[0].toUpperCase()}${TRACKS.slice(1)} tracks`} action="Jump to" items={sideItems} />

        {tracks.map((track, index) => (
          <section
            key={track.slug}
            id={track.slug}
            aria-labelledby={`${track.slug}-heading`}
            className={index === 0 ? "mt-9 min-[701px]:mt-14" : "mt-(--gap-section)"}
          >
            <h2 id={`${track.slug}-heading`}>
              {/* The block padding is the 44px touch target; on an inline link it moves nothing. */}
              <Link
                href={track.href}
                className="py-2 underline decoration-2 underline-offset-[6px] hover:decoration-4"
              >
                {track.title}
              </Link>
            </h2>
            <p className="cap mt-3.5">{track.description}</p>
            <p className="small mt-2">
              {track.courses.length} courses,{" "}
              {track.courses.reduce((sum, course) => sum + course.lessons.length, 0)} lessons, about{" "}
              {track.hours} hours.
            </p>
            <div className="mt-5">
              <CourseRows courses={track.courses} order={order} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
