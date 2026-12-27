import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { dueLabel, parseReviewTitles, returnSentence, reviewFollowUp, reviewTitleRows } from "../reviewFlow";
import { ReviewQueueFollowUpView } from "@/components/learning/ReviewQueueFollowUp";
import type { ProblemAttempt } from "../progress/types";
import { dayOf } from "@/lib/learning/days";

const DAY = 86_400_000;
/** Noon UTC on day 20000, read with a zero offset so the test has no time zone. */
const NOW = 20_000 * DAY + DAY / 2;
const TODAY = dayOf(NOW, 0);

const at = (daysAgo: number, status: ProblemAttempt["status"] = "correct"): ProblemAttempt => ({
  timestamp: NOW - daysAgo * DAY,
  submitted: "x",
  status,
});

const progress = (entries: Record<string, ProblemAttempt[]>) =>
  new Map(Object.entries(entries).map(([slug, attempts]) => [slug, { attempts }]));

const titles = new Map([
  ["a", { title: "Alpha", lesson: "l1" }],
  ["b", { title: "Beta", lesson: "l1" }],
  ["c", { title: "Gamma", lesson: "l2" }],
]);

describe("reviewFollowUp", () => {
  const args = (entries: Record<string, ProblemAttempt[]>, known = titles) => ({
    slug: "a",
    progress: progress(entries),
    today: TODAY,
    titles: known,
    tzOffsetMinutes: 0,
  });

  it("after a due item is answered, says when it returns and offers the next due one from another lesson", () => {
    const followUp = reviewFollowUp(args({ a: [at(1), at(0)], b: [at(2)], c: [at(1)] }));
    expect(followUp).toEqual({ dueDay: TODAY + 3, dueLeft: 2, next: { slug: "c", title: "Gamma" } });
  });

  it("brings a missed item back tomorrow", () => {
    const followUp = reviewFollowUp(args({ a: [at(1), at(0, "incorrect")] }));
    expect(followUp).toEqual({ dueDay: TODAY + 1, dueLeft: 0, next: undefined });
  });

  it("is silent for a first solve, an early repeat, and a due item not yet answered", () => {
    expect(reviewFollowUp(args({ a: [at(0)] }))).toBeNull();
    // Solved, reviewed yesterday, so not due for another two days.
    expect(reviewFollowUp(args({ a: [at(2), at(1), at(0)] }))).toBeNull();
    expect(reviewFollowUp(args({ a: [at(1)] }))).toBeNull();
    expect(reviewFollowUp(args({}))).toBeNull();
  });

  it("still counts what is due when the titles were never stored", () => {
    const followUp = reviewFollowUp(args({ a: [at(1), at(0)], b: [at(2)] }, new Map()));
    expect(followUp).toMatchObject({ dueLeft: 1, next: undefined });
  });
});

describe("the words", () => {
  it("names tomorrow, a weekday, or a count of days", () => {
    // Day 0 (1970-01-01) was a Thursday.
    expect(dueLabel(1, 0)).toBe("tomorrow");
    expect(dueLabel(3, 0)).toBe("Sunday");
    expect(dueLabel(16, 0)).toBe("in 16 days");
    expect(returnSentence(1, 0)).toBe("This one comes back tomorrow.");
    expect(returnSentence(3, 0)).toBe("This one comes back on Sunday.");
    expect(returnSentence(35, 0)).toBe("This one comes back in 35 days.");
  });

  it("stores the scheduled problems' titles and reads them back", () => {
    const problems = [
      { slug: "a", title: "Alpha", lesson: "l1" },
      { slug: "b", title: "Beta", lesson: "l2" },
    ];
    const rows = reviewTitleRows(problems, new Set(["b"]));
    expect(parseReviewTitles(JSON.stringify(rows))).toEqual(new Map([["b", { title: "Beta", lesson: "l2" }]]));
  });

  it("reads back only well-formed stored titles", () => {
    expect(parseReviewTitles(null).size).toBe(0);
    expect(parseReviewTitles("nope").size).toBe(0);
    expect(parseReviewTitles(JSON.stringify([["a", "Alpha", "l1"], ["b"], 4]))).toEqual(
      new Map([["a", { title: "Alpha", lesson: "l1" }]])
    );
  });
});

describe("ReviewQueueFollowUpView", () => {
  const view = (followUp: Parameters<typeof ReviewQueueFollowUpView>[0]["followUp"]) =>
    renderToStaticMarkup(createElement(ReviewQueueFollowUpView, { followUp, today: 0 }));

  it("links the next due problem and Review", () => {
    const html = view({ dueDay: 3, dueLeft: 2, next: { slug: "c", title: "Gamma" } });
    expect(html).toContain("This one comes back on Sunday.");
    expect(html).toContain('href="/problems/c"');
    expect(html).toContain("Next due: Gamma");
    expect(html).toContain('href="/review"');
  });

  it("says when nothing else is due", () => {
    const html = view({ dueDay: 1, dueLeft: 0, next: undefined });
    expect(html).toContain("Nothing else is due today.");
    expect(html).toContain('href="/review"');
  });

  it("counts what is left when it cannot name it", () => {
    expect(view({ dueDay: 1, dueLeft: 3, next: undefined })).toContain("3 more are due today.");
    expect(view({ dueDay: 1, dueLeft: 1, next: undefined })).toContain("1 more is due today.");
  });
});
