import { describe, expect, it } from "vitest";
import type { ProblemAttempt } from "@/lib/problems/progress/types";
import { deskVariant, scheduledReviewItems } from "../desk";
import { buildReviewQueue } from "../review";
import { DEFAULT_PREFS } from "../prefs";

const DAY = 86_400_000;
// Noon UTC on day n, so the local-day arithmetic has no edge to fall off.
const attemptOn = (day: number, status: ProblemAttempt["status"]): ProblemAttempt => ({
  timestamp: day * DAY + 12 * 3_600_000,
  submitted: "",
  status,
});

describe("deskVariant", () => {
  const shown = { ...DEFAULT_PREFS, hideProgress: false };
  const hidden = { ...DEFAULT_PREFS, hideProgress: true };

  it.each([
    ["the server render and hydration (no snapshot)", null, "doors"],
    ["a first visit with no progress", { hasProgress: false, prefs: shown }, "doors"],
    ["a reader who hid progress", { hasProgress: true, prefs: hidden }, "doors"],
    ["no progress and hidden", { hasProgress: false, prefs: hidden }, "doors"],
    ["a returning reader", { hasProgress: true, prefs: shown }, "desk"],
  ] as const)("%s gives %s", (_label, snapshot, expected) => {
    expect(deskVariant(snapshot)).toBe(expected);
  });
});

describe("scheduledReviewItems", () => {
  const problems = new Map([
    ["real-a", { attempts: [attemptOn(100, "correct")] }],
    ["real-b", { attempts: [attemptOn(100, "incorrect")] }],
    ["real-untouched", { attempts: [] }],
    ["orphan", { attempts: [attemptOn(100, "correct")] }],
  ]);
  const known = new Set(["real-a", "real-b", "real-untouched"]);

  it("never counts a slug the registry does not have", () => {
    const items = scheduledReviewItems(problems, known);
    expect(items.map((i) => i.slug).sort()).toEqual(["real-a", "real-b"]);
    expect(buildReviewQueue(items, 200, () => undefined).dueTotal).toBe(2);
  });

  it("agrees with a registry that has no slug at all", () => {
    expect(scheduledReviewItems(problems, new Set())).toEqual([]);
  });
});
