import { describe, expect, it } from "vitest";
import { buildDigest, emailFacts } from "@/lib/accounts/summary";
import type { Change } from "@/lib/changelog";
import { planEmail, type Candidate, type LogRow } from "../due";

const at = (iso: string) => Date.parse(iso);
const DAY = 86_400_000;
/** Turned on long ago, so that no welcome is owed. */
const OLD = at("2026-10-01T00:00:00Z");

// 2026-12-28 is a Monday.
const MONDAY = at("2026-12-28T16:00:00Z");
const facts = { daysSinceStudy: 2, reviewsDue: 3, weekMet: false };

const candidate = (over: Partial<Candidate> = {}): Candidate => ({
  now: MONDAY,
  timeZone: "America/Los_Angeles",
  lists: { progress: OLD, reviews: OLD },
  facts,
  log: [],
  ...over,
});

const logged = (kind: string, period: string, iso: string): LogRow => ({ kind, period, claimedAt: at(iso) });
const plan = (over: Partial<Candidate> = {}, changes: Change[] = []) => planEmail(candidate(over), changes);

describe("no email without a stored yes", () => {
  it("sends nothing when every list is off, whatever else is true", () => {
    const changes: Change[] = [{ date: "2026-12-27", kind: "new lesson", title: "T", url: "/learn", summary: "S" }];
    for (let hour = 0; hour < 14 * 24; hour += 24) {
      expect(plan({ lists: {}, now: MONDAY + (hour / 24) * DAY }, changes)).toBeNull();
    }
  });

  it("sends only the kind that was asked for", () => {
    expect(plan({ lists: { reviews: OLD } })).toBeNull();
    expect(plan({ lists: { progress: OLD }, now: MONDAY + 3 * DAY })).toBeNull();
  });
});

describe("the weekly email", () => {
  it("is due on the reader's Monday, and on Tuesday or Wednesday if that was missed", () => {
    for (const days of [0, 1, 2]) {
      expect(plan({ now: MONDAY + days * DAY })).toEqual({ kind: "weekly", period: "2026-12-28" });
    }
    expect(plan({ lists: { progress: OLD }, now: MONDAY - DAY })).toBeNull();
  });

  it("uses the reader's own day", () => {
    // Sunday 16:00 UTC is Sunday in California and already Monday in Auckland.
    const sunday = MONDAY - DAY;
    expect(plan({ now: sunday })).toBeNull();
    expect(plan({ now: sunday, timeZone: "Pacific/Auckland" })).toEqual({ kind: "weekly", period: "2026-12-28" });
  });

  it("comes once in a week and again the next week", () => {
    const log = [logged("weekly", "2026-12-28", "2026-12-28T16:00:00Z")];
    expect(plan({ log, lists: { progress: OLD }, now: MONDAY + DAY })).toBeNull();
    expect(plan({ log, now: MONDAY + 7 * DAY })).toEqual({ kind: "weekly", period: "2027-01-04" });
  });

  it("pauses after two weeks without study, and before any study", () => {
    expect(plan({ facts: { ...facts, daysSinceStudy: 14 } })?.kind).toBe("weekly");
    expect(plan({ facts: { ...facts, daysSinceStudy: 15 } })).toBeNull();
    expect(plan({ facts: { ...facts, daysSinceStudy: null } })).toBeNull();
    expect(plan({ facts: null })).toBeNull();
  });
});

describe("the review reminder", () => {
  const thursday = MONDAY + 3 * DAY;

  it("comes Thursday to Saturday when something is due and the goal is not met", () => {
    for (const days of [3, 4, 5]) {
      expect(plan({ now: MONDAY + days * DAY })).toEqual({ kind: "reviews", period: "2026-12-28" });
    }
    expect(plan({ now: MONDAY + 6 * DAY })).toBeNull();
    expect(plan({ now: thursday, facts: { ...facts, reviewsDue: 0 } })).toBeNull();
    expect(plan({ now: thursday, facts: { ...facts, weekMet: true } })).toBeNull();
    expect(plan({ now: thursday, facts: { ...facts, daysSinceStudy: 30 } })).toBeNull();
  });
});

describe("caps", () => {
  it("sends at most one automatic email a day", () => {
    expect(plan({ log: [logged("welcome", "once", "2026-12-27T21:00:00Z")] })).toBeNull();
  });

  it("sends at most two in one of the reader's weeks", () => {
    const log = [
      logged("weekly", "2026-12-28", "2026-12-28T16:00:00Z"),
      logged("lessons", "2026-12", "2026-12-29T16:00:00Z"),
    ];
    expect(plan({ log, now: MONDAY + 3 * DAY })).toBeNull();
    // Last week's two do not count against this week.
    expect(plan({ log, now: MONDAY + 7 * DAY })?.kind).toBe("weekly");
  });
});

describe("the welcome", () => {
  const lists = { progress: MONDAY - DAY };

  it("comes once, soon after the first yes", () => {
    expect(plan({ lists, facts: null })).toEqual({ kind: "welcome", period: "once" });
    expect(plan({ lists, log: [logged("welcome", "once", "2026-12-20T16:00:00Z")] })?.kind).toBe("weekly");
  });

  it("is not owed weeks later, when the record of it has been cleared away", () => {
    expect(plan({ lists: { progress: MONDAY - 20 * DAY } })?.kind).toBe("weekly");
  });
});

describe("the new-lessons email", () => {
  const change = (date: string, kind: Change["kind"] = "new lesson"): Change => ({
    date,
    kind,
    title: date,
    url: "/learn",
    summary: "S",
  });
  const lists = { lessons: OLD };

  it("needs a new lesson since the reader asked, which is what they agreed to", () => {
    expect(plan({ lists }, [])).toBeNull();
    expect(plan({ lists }, [change("2026-12-27", "correction")])).toBeNull();
    expect(plan({ lists }, [change("2026-12-27", "addition")])).toBeNull();
    expect(plan({ lists }, [change("2026-12-27", "new simulator")])).toBeNull();
    expect(plan({ lists: { lessons: MONDAY - 20 * DAY } }, [change("2026-11-20")])).toBeNull();
    const due = plan({ lists }, [change("2026-12-27"), change("2026-12-26", "new simulator"), change("2026-12-20")]);
    expect(due).toMatchObject({ kind: "lessons", period: "2026-12" });
    expect(due?.kind === "lessons" && due.items.map((item) => item.date)).toEqual(["2026-12-27", "2026-12-20"]);
  });

  it("comes at most once a month", () => {
    const log = [logged("lessons", "2026-12", "2026-12-20T16:00:00Z")];
    expect(plan({ lists, log }, [change("2026-12-27")])).toBeNull();
    // A new calendar month, but under four weeks since the last one.
    expect(plan({ lists, log, now: at("2027-01-04T16:00:00Z") }, [change("2026-12-27")])).toBeNull();
    const later = plan({ lists, log, now: at("2027-01-18T16:00:00Z") }, [change("2026-12-27"), change("2026-12-19")]);
    expect(later?.kind === "lessons" && later.items.map((item) => item.date)).toEqual(["2026-12-27"]);
  });
});

describe("facts read from a stored summary", () => {
  it("counts last week in the reader's time zone on any later day", () => {
    // 05:00 UTC on Monday the 28th is still Sunday evening in California.
    const solved = at("2026-12-28T05:00:00Z");
    const digest = buildDigest(
      {
        "studyquantum:study-days": ["2026-12-22", "2026-12-24", "2026-12-27"],
        "studyquantum:problem-progress:not-a-real-problem": {
          attempts: [{ timestamp: solved, status: "correct", submitted: "a" }],
          solved: true,
          hintsRevealed: 0,
          solutionRevealed: false,
        },
      },
      "America/Los_Angeles",
      solved,
    );
    const monday = emailFacts(digest, MONDAY);
    expect(monday.lastWeek).toMatchObject({ days: 3, goal: 3 });
    expect(monday.daysSinceStudy).toBe(1);
    expect(emailFacts(digest, MONDAY + 21 * DAY).daysSinceStudy).toBe(22);
  });
});
