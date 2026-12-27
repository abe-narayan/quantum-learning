import { getCourse, getCoursesByPillar } from "@/lib/content/curriculum";
import { DIFFICULTY_LABEL, type Course, type LessonMetaWithSlug } from "@/lib/content/types";
import type { CourseRowData, RowLesson } from "./CourseRow";

/** Server side of `CourseRows`: only these few strings reach the browser. */

export const NUMBER_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];

/** A course's lessons in reading order: module order, then order inside a module. */
export function lessonsOfCourse(course: Course, lessons: LessonMetaWithSlug[]): LessonMetaWithSlug[] {
  const position = new Map(course.modules.map((module, index) => [module.slug, index]));
  return lessons
    .filter((lesson) => lesson.course === course.slug)
    .sort((a, b) => (position.get(a.module) ?? 0) - (position.get(b.module) ?? 0) || a.order - b.order);
}

/** A course's lessons as the client halves get them. They share one gate
 *  object, so it is serialized once per course. */
export function rowLessonsOf(course: Course, lessons: LessonMetaWithSlug[]): RowLesson[] {
  const gate = { slug: course.slug, needs: course.prerequisites };
  return lessonsOfCourse(course, lessons).map(({ slug, title, estimatedMinutes }) => ({
    slug,
    title,
    minutes: estimatedMinutes,
    course: gate,
  }));
}

/** `above` holds the courses listed before this one, which is what "above" points at. */
function requiresLines(course: Course, above: Set<string>): string[] {
  const inTrack = getCoursesByPillar(course.pillar);
  const earlier = inTrack.slice(0, inTrack.findIndex((c) => c.slug === course.slug));
  if (
    earlier.length >= 3 &&
    course.prerequisites.length === earlier.length &&
    earlier.every((c) => course.prerequisites.includes(c.slug) && above.has(c.slug))
  ) {
    return [`Requires all ${NUMBER_WORDS[earlier.length]} courses above`];
  }
  return course.prerequisites.map(
    (slug, index) => `${index ? "and" : "Requires"} ${getCourse(slug)?.title}`
  );
}

export function courseRowData(courses: Course[], lessons: LessonMetaWithSlug[]): CourseRowData[] {
  const above = new Set<string>();
  return courses.map((course) => {
    const row = {
      slug: course.slug,
      title: course.title,
      level: DIFFICULTY_LABEL[course.difficulty],
      requires: requiresLines(course, above),
      lessons: rowLessonsOf(course, lessons),
    };
    above.add(course.slug);
    return row;
  });
}
