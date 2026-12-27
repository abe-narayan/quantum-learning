/** A course as the chooser sees it. One object per course, shared by its lessons. */
export type CourseGate = { slug: string; needs: string[] };

/**
 * Picks a "next lesson" by finding the learner's furthest point in the
 * curriculum's reading order (the index of their last completed lesson)
 * and returning the first uncompleted lesson after it. That covers the
 * common case of working through courses roughly in order, including
 * jumping ahead into a later course before finishing an earlier one. If
 * nothing uncompleted follows their furthest point (the tail is done but
 * something earlier was skipped), it falls back to the first uncompleted
 * lesson anywhere in the list.
 *
 * Reading order is not prerequisite order, so a course the reader has not
 * started is passed over until the courses it requires are finished. If one of
 * those is a course they are partway through, they are sent back to it first.
 * A required course that is not in `lessons` cannot be judged and counts as
 * met.
 */
export function findNextLesson<T extends { slug: string; course?: CourseGate }>(
  lessons: T[],
  completed: ReadonlySet<string>
): T | undefined {
  let furthestIndex = -1;
  const started = new Set<string>();
  const unfinished = new Set<string>();
  lessons.forEach(({ slug, course }, i) => {
    if (completed.has(slug)) {
      furthestIndex = i;
      if (course) started.add(course.slug);
    } else if (course) {
      unfinished.add(course.slug);
    }
  });

  const open = ({ slug, course }: T) =>
    !completed.has(slug) &&
    (!course || started.has(course.slug) || !course.needs.some((need) => unfinished.has(need)));

  for (const lesson of lessons.slice(furthestIndex + 1)) {
    if (open(lesson)) return lesson;
    const owed = lessons.find(
      (other) =>
        other.course &&
        started.has(other.course.slug) &&
        lesson.course?.needs.includes(other.course.slug) &&
        open(other)
    );
    if (owed) return owed;
  }

  return lessons.find(open);
}
