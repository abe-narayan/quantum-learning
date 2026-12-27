import type { Metadata } from "next";
import Link from "next/link";
import { rowLessonsOf } from "@/components/curriculum/courseRowData";
import { ProgressView } from "@/components/progress/ProgressView";
import { accountsEnabled, emailEnabled } from "@/lib/accounts/config";
import { PILLARS, getCoursesByPillar } from "@/lib/content/curriculum";
import { getAllLessonsMeta } from "@/lib/content/lessons";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { pillarUrl } from "@/lib/structuredData";

export const metadata: Metadata = buildPageMetadata({
  title: "Your progress",
  description:
    "Your week, your study days and the lessons you have finished, saved in your browser. Everything works without an account.",
  path: "/progress",
});

/**
 * /progress is static: the reader's work is read in the browser. The server
 * shapes the few strings the meters need, so no content registry reaches the
 * client (DESIGN_SYSTEM.md §10).
 */
export default async function ProgressPage() {
  const lessons = await getAllLessonsMeta();
  const courseOf = new Map(lessons.map((lesson) => [lesson.slug, lesson.course]));
  const problems = new Map<string, string[]>();
  for (const problem of getAllProblemMeta()) {
    const course = courseOf.get(problem.lesson ?? "") ?? "";
    problems.set(course, [...(problems.get(course) ?? []), problem.slug]);
  }
  const tracks = PILLARS.map((pillar) => ({
    slug: pillar.slug,
    title: pillar.title,
    href: pillarUrl(pillar.slug).slice(BASE_URL.length),
    courses: getCoursesByPillar(pillar.slug).map((course) => ({
      slug: course.slug,
      title: course.title,
      lessons: rowLessonsOf(course, lessons),
      problems: (problems.get(course.slug) ?? []).join(" "),
    })),
  }));

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <ProgressView
        head={
          <>
            <h1 className="mt-6 min-[701px]:mt-13">Your progress</h1>
            <p className="lede mt-4.5 max-[700px]:mt-3">
              Saved in this browser. Everything works without an account.
            </p>
            <p className="mt-2 text-t1">
              <Link href="/saved" prefetch={false} className="inline-flex min-h-11 items-center underline underline-offset-4">
                Saved lessons and notes
              </Link>
            </p>
          </>
        }
        tracks={tracks}
        otherProblems={(problems.get("") ?? []).join(" ")}
        reviewUrl={`${BASE_URL}/review`}
        accounts={accountsEnabled()}
        emails={emailEnabled()}
      />
    </div>
  );
}
