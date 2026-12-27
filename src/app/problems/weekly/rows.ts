import { getLessonMeta } from "@/lib/content/lessons";
import { DIFFICULTY_LABEL } from "@/lib/content/types";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { getProblemMeta } from "@/lib/problems/metaRegistry";
import { PROBLEM_TO_DIFFICULTY } from "@/lib/problems/types";
import { WEEKLY_SLUGS } from "@/lib/problems/weekly";

export type WeeklyRow = { slug: string; title: string; level: string; minutes: number; lesson?: string };

/** Server side of the weekly problem: only these strings reach the browser. */
export function weeklyRows(): WeeklyRow[] {
  return WEEKLY_SLUGS.map((slug) => {
    const problem = getProblemMeta(slug)!;
    const lesson = problem.lesson ? getLessonMeta(problem.lesson)?.title : undefined;
    return {
      slug,
      title: curlQuotes(problem.title),
      level: DIFFICULTY_LABEL[PROBLEM_TO_DIFFICULTY[problem.difficulty]],
      minutes: problem.estimatedMinutes,
      lesson: lesson && curlQuotes(lesson),
    };
  });
}
