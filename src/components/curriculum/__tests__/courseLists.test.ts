import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CoursePage from "@/app/courses/[slug]/page";
import LearnPage from "@/app/learn/page";
import LessonsPage from "@/app/lessons/page";
import { orderedLessons } from "@/components/curriculum/ContinueLearning";
import { findNextLesson } from "@/components/curriculum/ContinueLearningClient";
import { CourseRows } from "@/components/curriculum/CourseRow";
import { courseRowData } from "@/components/curriculum/courseRowData";
import { COURSES, getCourse, getCoursesByPillar } from "@/lib/content/curriculum";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { getProblemMetaForCourse } from "@/lib/problems/metaRegistry";

/**
 * The three course and lesson lists, as served to a new reader: nothing is
 * missing from them, and what they say about the prerequisite graph is what
 * the graph says.
 */

describe("the lists link everything", () => {
  it("/learn links every course", async () => {
    const html = renderToStaticMarkup(await LearnPage());
    for (const course of COURSES) expect(html).toContain(`href="/courses/${course.slug}"`);
  });

  it("/lessons links every lesson", async () => {
    const html = renderToStaticMarkup(await LessonsPage());
    for (const lesson of LESSON_METAS) expect(html, lesson.slug).toContain(`href="/lessons/${lesson.slug}"`);
  });

  it("a course page links its lessons, its problems, its prerequisites and every course that requires it", async () => {
    for (const course of COURSES) {
      const html = renderToStaticMarkup(await CoursePage({ params: Promise.resolve({ slug: course.slug }) }));
      for (const lesson of LESSON_METAS.filter((l) => l.course === course.slug)) {
        expect(html, `${course.slug} lesson`).toContain(`href="/lessons/${lesson.slug}"`);
      }
      for (const problem of getProblemMetaForCourse(course.slug)) {
        expect(html, `${course.slug} problem`).toContain(`href="/problems/${problem.slug}"`);
      }
      const connected = [
        ...course.prerequisites,
        ...COURSES.filter((c) => c.prerequisites.includes(course.slug)).map((c) => c.slug),
      ];
      for (const slug of connected) expect(html, `${course.slug} to ${slug}`).toContain(`href="/courses/${slug}"`);
    }
  }, 30_000);

  it("typesets the formulas in what a course teaches", async () => {
    const slug = "hilbert-space-and-spectral-theory";
    const html = renderToStaticMarkup(await CoursePage({ params: Promise.resolve({ slug }) }));
    const outcomes = /id="outcomes-heading"[\s\S]*?<\/section>/.exec(html)![0];
    expect(outcomes).toContain("<math");
    expect(outcomes).not.toMatch(/\$|p̂/);
  });
});

describe("where Continue sends a reader", () => {
  const courseOf = (slug: string) => LESSON_METAS.find((lesson) => lesson.slug === slug)!.course;
  const lessonsIn = (course: string) =>
    LESSON_METAS.filter((lesson) => lesson.course === course).map((lesson) => lesson.slug);

  it("passes over a course whose required courses are unfinished", async () => {
    const lessons = await orderedLessons();
    // Operators, Observables & Measurement is next on the page and also needs
    // Quantum Gates & Circuits, which this reader has not done.
    const done = ["mathematical-foundations", "classical-to-quantum", "wave-mechanics"].flatMap(lessonsIn);
    expect(courseOf(findNextLesson(lessons, new Set(done))!.slug)).toBe("one-dimensional-systems");
  });

  it("returns to a required course the reader is partway through", async () => {
    const lessons = await orderedLessons();
    const inCourse = lessons.filter((l) => l.course.slug === "classical-to-quantum");
    // Its last lesson read early: what follows on the page requires the course.
    const done = new Set([...lessonsIn("mathematical-foundations"), inCourse.at(-1)!.slug]);
    expect(findNextLesson(lessons, done)).toBe(inCourse[0]);
  });

  it("stays in a course the reader has started, whatever it requires", async () => {
    const lessons = await orderedLessons();
    const [first, second] = lessons.filter((l) => l.course.slug === "operators-observables-measurement");
    expect(findNextLesson(lessons, new Set([first.slug]))).toBe(second);
  });

  it("reaches every lesson without entering a course before its prerequisites", async () => {
    const lessons = await orderedLessons();
    const done = new Set<string>();
    let next = findNextLesson(lessons, done);
    while (next) {
      const course = getCourse(next.course.slug)!;
      for (const need of course.prerequisites) {
        for (const slug of lessonsIn(need)) expect(done, `${course.slug} needs ${need}`).toContain(slug);
      }
      done.add(next.slug);
      next = findNextLesson(lessons, done);
    }
    expect(done.size).toBe(LESSON_METAS.length);
  });
});

describe("the requirement on a course row", () => {
  const rows = (courses: typeof COURSES) => courseRowData(courses, LESSON_METAS);

  it("names every prerequisite, or says they are all the courses above", () => {
    for (const course of COURSES) {
      const [row] = rows([course]);
      expect(row.requires, course.slug).toEqual(
        course.prerequisites.map((slug, i) => `${i ? "and" : "Requires"} ${getCourse(slug)!.title}`)
      );
    }
  });

  it("says 'above' only when the required courses are in the list above", () => {
    for (const course of COURSES) {
      const track = getCoursesByPillar(course.pillar);
      const row = rows(track).find((r) => r.slug === course.slug)!;
      if (!row.requires[0]?.includes("above")) continue;
      expect(course.prerequisites.slice().sort()).toEqual(
        track.slice(0, track.indexOf(course)).map((c) => c.slug).sort()
      );
    }
  });

  it("reaches the reader", () => {
    const html = renderToStaticMarkup(createElement(CourseRows, { courses: rows(COURSES) }));
    for (const row of rows(COURSES)) {
      for (const line of row.requires) expect(html).toContain(line.replaceAll("&", "&amp;"));
    }
  });
});
