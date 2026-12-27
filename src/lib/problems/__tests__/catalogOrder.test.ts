import { describe, expect, it } from "vitest";
import { sortByLessonOrder } from "../catalogOrder";
import { getAllProblemMeta, getProblemMetaForLesson } from "../metaRegistry";
import { COURSES } from "@/lib/content/curriculum";
import { getAllLessonsMeta } from "@/lib/content/lessons";

describe("sortByLessonOrder", () => {
  it("puts each course's problems in the order its lessons are taught, not in file-name order", async () => {
    const lessons = await getAllLessonsMeta();
    const bySlug = new Map(lessons.map((lesson) => [lesson.slug, lesson]));
    const sorted = sortByLessonOrder(getAllProblemMeta(), lessons, COURSES);

    const position = (slug: string) => {
      const lesson = bySlug.get(slug)!;
      const courseIndex = COURSES.findIndex((course) => course.slug === lesson.course);
      const moduleIndex = COURSES[courseIndex].modules.findIndex((module) => module.slug === lesson.module);
      expect(courseIndex).toBeGreaterThanOrEqual(0);
      expect(moduleIndex).toBeGreaterThanOrEqual(0);
      return courseIndex * 1_000_000 + moduleIndex * 1_000 + lesson.order;
    };

    const positions = sorted.map((problem) => position(problem.lesson!));
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(sorted).toHaveLength(getAllProblemMeta().length);
  });

  it("keeps one lesson's problems in the same order as the lesson's own practice list", async () => {
    const sorted = sortByLessonOrder(getAllProblemMeta(), await getAllLessonsMeta(), COURSES);
    for (const slug of new Set(sorted.map((problem) => problem.lesson!))) {
      expect(sorted.filter((problem) => problem.lesson === slug).map((problem) => problem.slug)).toEqual(
        getProblemMetaForLesson(slug).map((problem) => problem.slug)
      );
    }
  });

  it("starts the first course with its first lesson", async () => {
    const sorted = sortByLessonOrder(getAllProblemMeta(), await getAllLessonsMeta(), COURSES);
    expect(sorted[0].lesson).toContain(`/${COURSES[0].slug}/${COURSES[0].modules[0].slug}`);
  });
});
