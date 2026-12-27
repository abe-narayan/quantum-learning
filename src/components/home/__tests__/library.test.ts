import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { START_LEARNING_SLUG } from "@/lib/nav";
import { LISTED } from "../CourseList";
import { COURSE_FIGURES } from "../courseFigures";
import { HOOK } from "../LessonPreview";

describe("the homepage library", () => {
  const mdx = readFileSync(path.join(process.cwd(), "src/content/lessons", `${START_LEARNING_SLUG}.mdx`), "utf8");

  it("prints the first paragraph of the first lesson", () => {
    const hook = /<LessonHook>([\s\S]*?)<\/LessonHook>/.exec(mdx)?.[1];
    expect(hook?.replace(/<Sym [^>]*\/>/g, "").replace(/\s+/g, " ").trim()).toBe(HOOK);
  });

  it("shows the drawing the first lesson opens with", () => {
    expect(/^<(\w+) \/>/m.exec(mdx)?.[1]).toBe("SternGerlachScreen");
  });

  it("has a drawing for each course it lists, and no spare one", () => {
    const listed = LISTED.flatMap((group) => group.courses.map((course) => course.slug));
    expect(Object.keys(COURSE_FIGURES).sort()).toEqual([...listed].sort());
  });
});
