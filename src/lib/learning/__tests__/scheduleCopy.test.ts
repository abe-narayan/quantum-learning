import { describe, expect, it } from "vitest";
import { REVIEW_GAPS_DAYS } from "../review";
import { REVIEW_SCHEDULE_LONG, REVIEW_SCHEDULE_SHORT } from "../scheduleCopy";

describe("review schedule copy", () => {
  it("is written for the gaps the schedule actually uses", () => {
    expect(REVIEW_GAPS_DAYS).toEqual([1, 3, 7, 16, 35]);
  });

  it("names every gap in the long form and the first three in the short form", () => {
    expect(REVIEW_SCHEDULE_LONG).toMatch(/next day.*3 days.*a week.*two weeks.*a month/);
    expect(REVIEW_SCHEDULE_SHORT).toMatch(/a day.*3 days.*a week/);
  });
});
