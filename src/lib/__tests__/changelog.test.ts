import { describe, expect, it } from "vitest";
import { buildRss } from "@/app/feed.xml/rss";
import { CHANGELOG } from "../changelog";
import { COURSES } from "../content/curriculum";
import { LESSON_METAS } from "../content/lessonMeta.generated";
import { longDate } from "../longDate";
import { SIMULATORS } from "../simulators";

const lessons = new Set(LESSON_METAS.map((lesson) => lesson.slug));

const routes = new Set([
  "/lessons",
  "/current-quantum",
  "/glossary",
  "/problems",
  "/credits",
  ...COURSES.map((course) => `/courses/${course.slug}`),
  ...SIMULATORS.map((simulator) => `/simulators/${simulator.id}`),
  ...[...lessons].map((slug) => `/lessons/${slug}`),
]);

describe("changelog", () => {
  it("links only to pages that exist", () => {
    const missing = CHANGELOG.flatMap((change) => [
      ...(routes.has(change.url) ? [] : [change.url]),
      ...(change.lessons ?? []).filter((slug) => !lessons.has(slug)),
    ]);
    expect(missing).toEqual([]);
  });

  it("has real dates, newest first", () => {
    for (const { date } of CHANGELOG) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10)).toBe(date);
    }
    const dates = CHANGELOG.map((change) => change.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("names each entry once", () => {
    const keys = CHANGELOG.map((change) => `${change.date} ${change.kind} ${change.url}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("lists every simulator as added", () => {
    const added = new Set(CHANGELOG.filter((c) => c.kind === "new simulator").map((c) => c.url));
    for (const simulator of SIMULATORS) expect(added).toContain(`/simulators/${simulator.id}`);
  });

  it("writes dates without shifting the day", () => {
    expect(longDate("2026-12-26")).toBe("December 26, 2026");
    expect(longDate("2026-01-01")).toBe("January 1, 2026");
  });
});

describe("feed", () => {
  const xml = buildRss(
    [
      {
        date: "2026-12-26",
        kind: "correction",
        title: "A & B <ket>",
        url: "/lessons/x",
        summary: 'Said "1 < 2".',
        lessons: ["x"],
      },
    ],
    "https://example.org",
    () => "Title & more",
  );

  it("escapes titles once and the HTML description twice", () => {
    expect(xml).toContain("<title>A &amp; B &lt;ket&gt;</title>");
    expect(xml).toContain("&lt;p&gt;Said &amp;quot;1 &amp;lt; 2&amp;quot;.&lt;/p&gt;");
    expect(xml).toContain("Title &amp;amp; more&lt;/a&gt;");
  });

  it("carries an absolute link and an RFC 822 date", () => {
    expect(xml).toContain("<link>https://example.org/lessons/x</link>");
    expect(xml).toContain("<pubDate>Sat, 26 Dec 2026 12:00:00 GMT</pubDate>");
  });

  it("has one item per change, with no bare ampersand", () => {
    const full = buildRss(CHANGELOG, "https://example.org", (slug) => slug);
    expect(full.match(/<item>/g)).toHaveLength(CHANGELOG.length);
    expect(full).not.toMatch(/&(?!amp;|lt;|gt;|quot;)/);
  });
});
