/**
 * One problem as data, written out at build time.
 *
 * Practice from memory shows a problem's answer panel inside a lesson, on
 * /practice and on /start. Sent with those pages, every answer and solution
 * would weigh down each of them, so the panel fetches this file when the
 * reader gets to it. The math is already typeset.
 */
import { getLessonMeta } from "@/lib/content/lessons";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import { getProblem } from "@/lib/problems/registry";
import { prerenderProblemMath, renderMathRuns, renderTitle } from "@/components/problems/renderProblemMath";
import type { PracticeData } from "@/components/practice/data";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProblemMeta().map((problem) => ({ slug: problem.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const problem = getProblem((await params).slug);
  if (!problem) return new Response(null, { status: 404 });
  const lesson = problem.meta.lesson ? getLessonMeta(problem.meta.lesson) : undefined;

  const data: PracticeData = {
    problem,
    title: renderTitle(problem.meta.title),
    prompt: renderMathRuns(problem.question.prompt),
    math: prerenderProblemMath(problem),
    lesson: lesson ? { slug: lesson.slug, title: curlQuotes(lesson.title) } : null,
  };
  return Response.json(data);
}
