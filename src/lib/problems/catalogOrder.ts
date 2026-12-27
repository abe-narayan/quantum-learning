import { compareProblemDifficulty, type ProblemMeta } from "./types";

type CourseOrder = { slug: string; modules: readonly { slug: string }[] };
type LessonPosition = { slug: string; module: string; order: number };

/**
 * Problems in the order the site teaches: course, then module, then lesson,
 * then easiest first within a lesson (the order the lesson's own practice list
 * uses). A problem whose course or lesson is unknown goes last in its group.
 *
 * The curriculum and lessons are passed in so this file imports neither: the
 * sort runs on the server, and the client receives a list already in order.
 */
export function sortByLessonOrder(
  problems: readonly ProblemMeta[],
  lessons: readonly LessonPosition[],
  courses: readonly CourseOrder[]
): ProblemMeta[] {
  const lessonBySlug = new Map(lessons.map((lesson) => [lesson.slug, lesson]));
  const courseIndex = new Map(courses.map((course, index) => [course.slug, index]));
  const moduleIndex = new Map(
    courses.flatMap((course) => course.modules.map((module, index) => [`${course.slug}/${module.slug}`, index]))
  );
  const LAST = Number.MAX_SAFE_INTEGER;

  const key = (problem: ProblemMeta) => {
    const lesson = lessonBySlug.get(problem.lesson ?? "");
    return [
      courseIndex.get(problem.course) ?? LAST,
      moduleIndex.get(`${problem.course}/${lesson?.module}`) ?? LAST,
      lesson?.order ?? LAST,
    ];
  };

  return [...problems].sort((a, b) => {
    const ka = key(a);
    const kb = key(b);
    return ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2] || compareProblemDifficulty(a.difficulty, b.difficulty);
  });
}
