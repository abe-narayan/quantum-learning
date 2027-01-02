import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProblem } from "@/lib/problems/registry";
// Meta-only source for generateStaticParams: enumerating slugs must not be
// the thing that pulls the full 547-problem graph in, though this page's
// render genuinely needs it via `getProblem` above.
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import { getAllLessonsMeta, getLessonMeta } from "@/lib/content/lessons";
import { getCourse, getPillar } from "@/lib/content/curriculum";
import { ProblemLayout } from "@/components/problems/ProblemLayout";
import { ProblemView } from "@/components/problems/ProblemView";
import { PreloadMathFont } from "@/components/ui/PreloadMathFont";
import {
  BASE_URL,
  buildBreadcrumbSchema,
  buildProblemSchema,
  pillarUrl,
} from "@/lib/structuredData";
import { pageOpenGraph, titleTag } from "@/lib/pageMetadata";
import { problemDescription } from "@/lib/promptText";

export function generateStaticParams() {
  return getAllProblemMeta().map((meta) => ({ slug: meta.slug }));
}

export const dynamicParams = false;

type ProblemPageProps = {
  params: Promise<{ slug: string }>;
};

/** The one description the meta tags and the structured data share. */
function describeProblem({ meta, question }: NonNullable<ReturnType<typeof getProblem>>): string {
  return problemDescription(meta.title, question.prompt, {
    lesson: meta.lesson ? getLessonMeta(meta.lesson)?.title : undefined,
    course: getCourse(meta.course)?.title,
  });
}

export async function generateMetadata({ params }: ProblemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) return {};

  const description = describeProblem(problem);
  const url = `${BASE_URL}/problems/${slug}`;
  const fullTitle = `${problem.meta.title} · StudyQuantum`;

  return {
    title: titleTag(problem.meta.title),
    description,
    alternates: { canonical: url },
    // See the note on the lesson route's `generateMetadata`: declaring
    // `openGraph` here replaces the root layout's object, taking the
    // file-convention social card with it, so all 556 problem pages had no
    // `og:image`. `pageOpenGraph` re-declares the card and `og:site_name`.
    openGraph: pageOpenGraph({ title: fullTitle, description, url, type: "article" }),
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

export default async function ProblemPage({ params }: ProblemPageProps) {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) notFound();

  const allLessons = await getAllLessonsMeta();

  const course = getCourse(problem.meta.course);
  const pillar = course ? getPillar(course.pillar) : undefined;

  const problemSchema = buildProblemSchema({
    slug,
    title: problem.meta.title,
    description: describeProblem(problem),
    difficulty: problem.meta.difficulty,
    courseTitle: course?.title,
    courseUrl: course ? `${BASE_URL}/courses/${course.slug}` : undefined,
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Problems", url: `${BASE_URL}/problems` },
    ...(pillar ? [{ name: pillar.title, url: pillarUrl(pillar.slug) }] : []),
    // Course crumb points at the course's own page (matching the visible
    // breadcrumb), not the pillar URL the previous crumb already used.
    ...(course ? [{ name: course.title, url: `${BASE_URL}/courses/${course.slug}` }] : []),
    { name: problem.meta.title, url: `${BASE_URL}/problems/${slug}` },
  ]);

  return (
    <ProblemLayout problem={problem} allLessons={allLessons}>
      <PreloadMathFont />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([problemSchema, breadcrumbSchema]) }}
      />
      <ProblemView problem={problem} allLessons={allLessons} />
    </ProblemLayout>
  );
}
