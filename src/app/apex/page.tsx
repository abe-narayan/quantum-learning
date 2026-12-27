import type { Metadata } from "next";
import Link from "next/link";
import { FRONTIERS } from "@/components/apex/frontiers";
import { coursesOutsideChain } from "@/components/apex/readiness";
import { TrackHead } from "@/components/apex/TrackHead";
import { LessonRows } from "@/components/curriculum/LessonRow";
import { courseRowData } from "@/components/curriculum/courseRowData";
import { getCourseHref } from "@/components/curriculum/courseHref";
import { Figure } from "@/components/figure/Figure";
import { MathText } from "@/components/ui/MathText";
import { ComplexityMap } from "@/components/visualizations/tracks/ComplexityMap";
import { COURSES, PILLARS, getCourse, getCoursesByPillar, getPillar } from "@/lib/content/curriculum";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { BASE_URL, buildBreadcrumbSchema, buildCourseListSchema, pillarUrl } from "@/lib/structuredData";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Apex",
  description:
    "The last track: research-depth algorithms, fault tolerance, complexity theory, large-scale simulation and compilation, and a final course in reading and evaluating quantum-computing research.",
  path: "/apex",
});

/* What the map cannot draw as a line. */
const UNPROVED = [
  {
    heading: "Believed, not proved",
    items: [
      "$\\mathsf{P}\\neq\\mathsf{NP}$",
      "$\\mathsf{P}\\neq\\mathsf{BQP}$: no fast classical way to factor is known.",
      "$\\mathsf{NP}\\not\\subseteq\\mathsf{BQP}$: for black-box search, a quantum computer gets only a square-root speedup.",
    ],
  },
  {
    heading: "Open",
    items: [
      "Is $\\mathsf{BQP}\\subseteq\\mathsf{NP}$? Probably not: relative to an oracle, $\\mathsf{BQP}$ isn’t even inside $\\mathsf{PH}$, which contains $\\mathsf{NP}$ (Raz and Tal, 2019). Oracle results don’t settle the question.",
    ],
  },
];

export default async function ApexPage() {
  const lessons = await getAllLessonsMeta();
  const courses = getCoursesByPillar("apex");
  const url = pillarUrl("apex");
  const courseListSchema = buildCourseListSchema(courses.map((course) => ({ course, url })));
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: "Apex", url },
  ]);

  const rows = courseRowData(courses, lessons);
  const order = rows.flatMap((row) => row.lessons);
  // Apex is the last track, so the way on is to whatever it never needed.
  const outside = coursesOutsideChain(courses, lessons, COURSES);
  const others = PILLARS.map((pillar) => ({
    title: pillar.title,
    courses: outside.filter((course) => getCourse(course.slug)!.pillar === pillar.slug),
  })).filter((track) => track.courses.length > 0);

  return (
    <div className="wrap pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([courseListSchema, breadcrumbSchema]) }}
      />

      <TrackHead
        title={getPillar("apex")!.title}
        lede="Research-level algorithms, fault tolerance, complexity theory, simulation and compilation, and then a course on reading research papers."
        courses={courses}
        rows={rows}
      />

      <Figure
        caption={
          <MathText text="A line means that the lower class is proved to sit inside the upper one. None of these inclusions is proved to be strict, so even $\mathsf{P}=\mathsf{PSPACE}$ hasn’t been ruled out." />
        }
      >
        {/* The lists sit beside the map only where that leaves them a readable
            column. Below it, they pair off side by side. */}
        <div className="grid items-center gap-x-14 gap-y-6 min-[1300px]:grid-cols-[minmax(0,720px)_minmax(0,1fr)]">
          <ComplexityMap />
          <div className="grid items-start gap-x-14 gap-y-6 min-[701px]:grid-cols-2 min-[1300px]:grid-cols-1">
            {UNPROVED.map(({ heading, items }) => (
              <div key={heading}>
                <p className="font-semibold">{heading}</p>
                <ul className="rows mt-2">
                  {items.map((item) => (
                    <li key={item} className="py-2.5 font-serif leading-[1.42]">
                      <MathText text={item} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Figure>

      <section aria-labelledby="courses-heading" className="mt-(--gap-section)">
        <h2 id="courses-heading">Courses</h2>
        <div className="mt-6">
          {courses.map((course, index) => {
            const row = rows[index];
            const { question, status, grounding } = FRONTIERS.find((entry) => entry.course === course.slug)!;
            const lesson = lessons.find((l) => l.course === course.slug && l.module === grounding)!;
            return (
              <article
                key={course.slug}
                id={`course-${course.slug}`}
                className="grid gap-x-14 gap-y-6 border-t border-ink pt-6 pb-14 min-[1100px]:grid-cols-[minmax(0,min(30rem,50%))_minmax(0,1fr)]"
              >
                <div>
                  <h3>
                    <Link href={getCourseHref(course.slug)} className="inline-flex min-h-11 items-center underline">
                      {course.title}
                    </Link>
                  </h3>
                  <p className="small mt-1">
                    {row.requires.map((line) => (
                      <span key={line} className="block pl-4 -indent-4">
                        {line}
                      </span>
                    ))}
                  </p>
                  <p className="lede mt-4">
                    <MathText text={question} />
                  </p>
                  <p className="mt-3 font-serif leading-[1.45] text-pretty">
                    <b className="font-sans">Status.</b> <MathText text={status} /> See{" "}
                    <Link href={`/lessons/${lesson.slug}`} className="underline">
                      {lesson.title}
                    </Link>
                    .
                  </p>
                </div>
                <LessonRows lessons={row.lessons} order={order} />
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="other-heading" className="mt-(--gap-section)">
        <h2 id="other-heading">Other courses</h2>
        <div className="mt-6 grid gap-x-14 gap-y-8 min-[701px]:grid-cols-2 min-[1100px]:grid-cols-3">
          {others.map((track) => (
            <div key={track.title}>
              <h3>{track.title}</h3>
              <ul className="mt-2">
                {track.courses.map((course) => (
                  <li key={course.slug}>
                    <Link href={course.href} className="flex min-h-11 items-center underline">
                      {course.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
