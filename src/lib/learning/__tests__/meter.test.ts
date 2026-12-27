import { describe, expect, it } from "vitest";
import { FINISHED_KEY, lessonMeter, parseFinished, recordFinished } from "../meter";

describe("lessonMeter", () => {
  it.each([
    [0, 12, "12 lessons", 0],
    [0, 1, "1 lesson", 0],
    [3, 12, "3 of 12 lessons", 0.25],
    [6, 12, "6 of 12 lessons", 0.5],
    [7, 12, "5 lessons left", 7 / 12],
    [11, 12, "1 lesson left", 11 / 12],
    [12, 12, "Completed", 1],
    [0, 0, "No lessons yet", 0],
  ])("%i of %i reads %s", (done, total, words, fraction) => {
    expect(lessonMeter(done, total)).toEqual({ words, fraction });
  });

  it("keeps a finished course finished when a lesson is added", () => {
    expect(lessonMeter(12, 13, 12)).toEqual({ words: "Completed. 1 new lesson", fraction: 1 });
    expect(lessonMeter(12, 14, 12)).toEqual({ words: "Completed. 2 new lessons", fraction: 1 });
    // A reader who unmarked a lesson since sees the plain count again.
    expect(lessonMeter(11, 13, 12).words).toBe("2 lessons left");
  });
});

describe("recordFinished", () => {
  const storage = () => {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
    } as Storage;
  };
  const course = (slug: string, ...lessons: string[]) => ({ slug, lessons: lessons.map((l) => ({ slug: l })) });

  it("writes down only complete groups, and never a smaller count", () => {
    const s = storage();
    recordFinished([course("a", "1", "2"), course("b", "3", "4"), course("empty")], new Set(["1", "2", "3"]), s);
    expect(parseFinished(s.getItem(FINISHED_KEY))).toEqual({ a: 2 });
    recordFinished([course("a", "1")], new Set(["1"]), s);
    expect(parseFinished(s.getItem(FINISHED_KEY))).toEqual({ a: 2 });
    recordFinished([course("a", "1", "2", "3")], new Set(["1", "2", "3"]), s);
    expect(parseFinished(s.getItem(FINISHED_KEY))).toEqual({ a: 3 });
  });

  it("reads a damaged record as empty", () => {
    for (const bad of [null, "{", "[]", "5"]) expect(parseFinished(bad)).toEqual({});
    expect(parseFinished('{"a": 2, "b": -1, "c": "3"}')).toEqual({ a: 2 });
  });
});
