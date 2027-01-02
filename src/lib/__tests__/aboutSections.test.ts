import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COURSES } from "@/lib/content/curriculum";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";

/**
 * ============================================================
 * /about's section anchors
 * ============================================================
 * Each section heading keeps an id so that "how you can use the lessons" can be
 * linked to, and the "On this page" rail links to them. An `id` that
 * lost its heading, or a heading that lost its scroll margin, fails silently.
 * Read as source because the page is a server component.
 */

const PAGE = readFileSync(path.resolve(import.meta.dirname, "../../app/about/page.tsx"), "utf8");

/** The anchors other pages and readers already link to. */
const ANCHORS = ["how-it-is-taught", "who-it-is-for", "verification", "using-the-lessons", "who-made-this"];

const sections = ANCHORS.map((id) => ({ id }));

describe("/about section anchors", () => {
  it("lists every section heading in the rail, in page order", () => {
    const headings = [...PAGE.matchAll(/<h2[^>]*?\sid="([^"]+)"/g)].map((match) => match[1]);
    const rail = [...PAGE.matchAll(/\{ id: "([^"]+)", text:/g)].map((match) => match[1]);
    expect(headings).toEqual(ANCHORS);
    expect(rail).toEqual(headings);
  });

  it("has exactly one heading carrying each anchor id", () => {
    for (const section of sections) {
      // `\s`, so the rail's `{ id: "..." }` entries are not counted.
      const occurrences = [...PAGE.matchAll(new RegExp(`\\sid="${section.id}"`, "g"))].length;
      expect(occurrences, `#${section.id} has ${occurrences} targets, not 1`).toBe(1);
      // On a heading, not on some wrapper: the browser scrolls the id into
      // view, and landing on a panel's top edge with the heading above the
      // fold reads as landing in the wrong place.
      expect(PAGE, `#${section.id} is not on an h2`).toMatch(
        new RegExp(`<h2[^>]*\\n?\\s*id="${section.id}"|<h2 id="${section.id}"`),
      );
    }
  });

  it("clears the sticky header when it scrolls a section into view", () => {
    // The header is sticky, 72px high (60px on phones). Without a scroll margin
    // the browser puts the heading at y=0, i.e. underneath the header, so the
    // anchor appears to land one heading too far down.
    for (const section of sections) {
      const heading = PAGE.slice(PAGE.indexOf(`id="${section.id}"`));
      expect(
        heading.slice(0, 200),
        `#${section.id} scrolls under the sticky header`,
      ).toContain("scroll-mt-");
    }
  });
});

describe("/about and unfinished courses", () => {
  it("does not say the courses are partly written when every module has a lesson", () => {
    const written = new Set(LESSON_METAS.map((lesson) => lesson.slug));
    const unwritten = COURSES.flatMap((course) =>
      course.modules
        .map((module) => `${course.pillar}/${course.slug}/${module.slug}`)
        .filter((slug) => !written.has(slug)),
    );
    if (unwritten.length === 0) {
      expect(PAGE).not.toMatch(/uneven|how much of it is\s+written/i);
    }
  });
});
