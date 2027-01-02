import type { Metadata } from "next";
import Link from "next/link";
import { ProblemsCatalog } from "@/components/problems/ProblemsCatalog";
import { weeklyRows } from "./weekly/rows";
import { WeeklyProblem } from "./weekly/WeeklyProblem";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { COURSES } from "@/lib/content/curriculum";
import { sortByLessonOrder } from "@/lib/problems/catalogOrder";
import { titleRuns } from "@/lib/problems/catalogTitle";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";

export const metadata: Metadata = buildPageMetadata({
  title: "Quantum Practice Problems with Solutions",
  description: `${getAllProblemMeta().length} practice problems in quantum mechanics and quantum computing, with checked answers, hints and worked solutions. Free, no account needed.`,
  path: "/problems",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "Problems", url: `${BASE_URL}/problems` },
]);

export default async function ProblemsPage() {
  const lessons = await getAllLessonsMeta();
  // The list is a client component, so it gets only the fields it reads.
  const problems = sortByLessonOrder(getAllProblemMeta(), lessons, COURSES).map(
    ({ slug, title, course, lesson, difficulty, estimatedMinutes, problemType, tags }) => ({
      slug,
      title,
      display: titleRuns(title),
      course,
      lesson,
      difficulty,
      estimatedMinutes,
      problemType,
      tags,
    })
  );
  const courses = COURSES.map(({ slug, title, pillar }) => ({ slug, title, pillar }));

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Practice problems</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          Each answer is checked on the spot, and there are hints and a worked solution if you get stuck.
        </p>
        <WeeklyProblem rows={weeklyRows()} />
        <ProblemsCatalog
          problems={problems}
          courses={courses}
          links={
            <Link href="/practice" className="btn-text">
              Practice past lessons
            </Link>
          }
        />
      </div>
    </div>
  );
}
