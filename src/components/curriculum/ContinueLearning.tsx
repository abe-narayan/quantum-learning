import { getAllLessonsMeta } from "@/lib/content/lessons";
import { PILLARS, getCoursesByPillar } from "@/lib/content/curriculum";
import { rowLessonsOf } from "./courseRowData";

/** Every lesson in the curriculum's reading order, as the lean rows the client
 *  halves need. Shared with the homepage so both pick the same next lesson. */
export async function orderedLessons() {
  const allLessons = await getAllLessonsMeta();
  return PILLARS.flatMap((pillar) => getCoursesByPillar(pillar.slug)).flatMap((course) =>
    rowLessonsOf(course, allLessons)
  );
}
