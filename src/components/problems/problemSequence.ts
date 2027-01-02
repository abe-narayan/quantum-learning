import { COURSES } from "@/lib/content/curriculum";
import type { LessonMetaWithSlug } from "@/lib/content/types";
import { sortByLessonOrder } from "@/lib/problems/catalogOrder";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import type { ProblemMeta } from "@/lib/problems/types";

let ordered: ProblemMeta[] | undefined;

/** The problems either side of this one in the order the site teaches them, so
 *  the last problem of a lesson leads to the next lesson. `nextLesson` is set
 *  when the next problem is another lesson's: that lesson is then the way on,
 *  to be read before its problems. */
export function neighbors(slug: string, lessons: readonly LessonMetaWithSlug[]) {
  ordered ??= sortByLessonOrder(getAllProblemMeta(), lessons, COURSES);
  const index = ordered.findIndex((meta) => meta.slug === slug);
  const next = index === -1 ? undefined : ordered[index + 1];
  return {
    previous: index > 0 ? ordered[index - 1] : undefined,
    next,
    nextLesson:
      next && next.lesson !== ordered[index].lesson ? lessons.find((lesson) => lesson.slug === next.lesson) : undefined,
  };
}
