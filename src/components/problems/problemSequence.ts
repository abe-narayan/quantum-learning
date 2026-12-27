import { COURSES } from "@/lib/content/curriculum";
import type { LessonMetaWithSlug } from "@/lib/content/types";
import { sortByLessonOrder } from "@/lib/problems/catalogOrder";
import { getAllProblemMeta } from "@/lib/problems/metaRegistry";
import type { ProblemMeta } from "@/lib/problems/types";

let ordered: ProblemMeta[] | undefined;

/** The problems either side of this one in the order the site teaches them, so
 *  the last problem of a lesson leads to the next lesson. */
export function neighbors(slug: string, lessons: readonly LessonMetaWithSlug[]) {
  ordered ??= sortByLessonOrder(getAllProblemMeta(), lessons, COURSES);
  const index = ordered.findIndex((meta) => meta.slug === slug);
  return {
    previous: index > 0 ? ordered[index - 1] : undefined,
    next: index === -1 ? undefined : ordered[index + 1],
  };
}
