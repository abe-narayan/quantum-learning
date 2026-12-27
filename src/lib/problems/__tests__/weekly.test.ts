import { describe, expect, it } from "vitest";
import { COURSES, PILLARS } from "@/lib/content/curriculum";
import { getProblemMeta } from "../metaRegistry";
import { weekIndex, weekMonday, weekNumber } from "../week";
import { WEEKLY_SLUGS } from "../weekly";

describe("the problem of the week", () => {
  const problems = WEEKLY_SLUGS.map((slug) => getProblemMeta(slug));

  it("has one existing problem for each of 52 weeks, none twice", () => {
    expect(WEEKLY_SLUGS).toHaveLength(52);
    expect(new Set(WEEKLY_SLUGS).size).toBe(52);
    expect(WEEKLY_SLUGS.filter((_, i) => !problems[i])).toEqual([]);
  });

  it("draws on every track and every level", () => {
    const pillarOf = new Map(COURSES.map((course) => [course.slug, course.pillar]));
    expect(new Set(problems.map((p) => pillarOf.get(p!.course)))).toEqual(new Set(PILLARS.map((p) => p.slug)));
    expect(new Set(problems.map((p) => p!.difficulty))).toEqual(
      new Set(["beginner", "intermediate", "advanced", "master"]),
    );
  });

  it("changes at midnight UTC as Monday starts", () => {
    expect(new Date(`${weekMonday(0)}T00:00:00Z`).getUTCDay()).toBe(1);
    expect(weekNumber(Date.UTC(2026, 11, 27, 23, 59, 59))).toBe(0);
    expect(weekNumber(Date.UTC(2026, 11, 28))).toBe(1);
    expect(weekNumber(Date.UTC(2026, 11, 20, 23, 59, 59))).toBe(-1);
    expect(weekMonday(1)).toBe("2026-12-28");
  });

  it("starts the list again after the last week, and works before the first", () => {
    expect(weekIndex(52, 52)).toBe(0);
    expect(weekIndex(53, 52)).toBe(1);
    expect(weekIndex(-1, 52)).toBe(51);
  });
});
