import type { Metadata } from "next";
import Link from "next/link";
import { TrackHead } from "@/components/apex/TrackHead";
import { courseRowData } from "@/components/curriculum/courseRowData";
import { ResultRows } from "@/components/mastery/ResultRows";
import { RESULTS } from "@/components/mastery/results";
import { MathText } from "@/components/ui/MathText";
import { SpectrumFigure } from "@/components/visualizations/tracks/SpectrumFigure";
import { getCoursesByPillar, getPillar } from "@/lib/content/curriculum";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { BASE_URL, buildBreadcrumbSchema, buildCourseListSchema, pillarUrl } from "@/lib/structuredData";
import { buildPageMetadata } from "@/lib/pageMetadata";

const PILLAR = getPillar("quantum-mastery")!;

export const metadata: Metadata = buildPageMetadata({
  title: "Quantum Mastery",
  description: PILLAR.description,
  path: "/mastery",
});

export default async function MasteryPage() {
  const lessons = await getAllLessonsMeta();
  const courses = getCoursesByPillar("quantum-mastery");
  const url = pillarUrl("quantum-mastery");
  const courseListSchema = buildCourseListSchema(courses.map((course) => ({ course, url })));
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: "Quantum Mastery", url },
  ]);

  const rows = courseRowData(courses, lessons);
  const results = rows.map((row) => {
    const { statement, grounding } = RESULTS.find((result) => result.course === row.slug)!;
    const { slug, title } = lessons.find((lesson) => lesson.course === row.slug && lesson.module === grounding)!;
    return { ...row, result: <MathText text={statement} />, provedIn: { slug, title } };
  });
  const slugs = new Set(courses.map((course) => course.slug));
  const leadsToApex = getCoursesByPillar("apex").some((course) => course.prerequisites.some((slug) => slugs.has(slug)));

  return (
    <div className="wrap pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([courseListSchema, breadcrumbSchema]) }}
      />

      <TrackHead
        title={PILLAR.title}
        lede="Graduate mathematical physics and quantum information theory. The earlier courses use many of these results, and here they’re proved."
        courses={courses}
        rows={rows}
      />

      <SpectrumFigure />

      <section aria-labelledby="courses-heading" className="mt-(--gap-section)">
        <h2 id="courses-heading">Courses</h2>
        <div className="mt-6">
          <ResultRows courses={results} />
        </div>
        {leadsToApex ? (
          <p className="mt-8">
            <Link href="/apex" className="underline">
              Apex
            </Link>{" "}
            builds on this track.
          </p>
        ) : null}
      </section>
    </div>
  );
}
