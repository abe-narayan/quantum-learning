import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { reminderStart, reviewReminderIcs } from "../ics";

const octets = (line: string) => new TextEncoder().encode(line).length;
const unfold = (text: string) => text.replace(/\r\n /g, "");

describe("reviewReminderIcs", () => {
  const now = new Date(Date.UTC(2026, 11, 6, 18, 30, 0));
  const ics = reviewReminderIcs({
    start: reminderStart(now),
    minutes: 15,
    lessonTitle: "Bell States; Entanglement, Measured",
    reviewUrl: "https://example.org/review",
    now,
  });
  const lines = ics.split("\r\n");

  it("is one VEVENT inside one VCALENDAR, CRLF-terminated", () => {
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines.filter((l) => l === "BEGIN:VEVENT")).toHaveLength(1);
    expect(lines.at(-2)).toBe("END:VCALENDAR");
    expect(ics.endsWith("\r\n")).toBe(true);
    expect(ics).not.toMatch(/[^\r]\n/);
  });

  it("starts two days later at the same UTC time and lasts the given minutes", () => {
    expect(lines).toContain("DTSTART:20261208T183000Z");
    expect(lines).toContain("DTEND:20261208T184500Z");
    expect(lines).toContain("DTSTAMP:20261206T183000Z");
  });

  it("escapes commas and semicolons in text fields", () => {
    const description = lines.find((l) => l.startsWith("DESCRIPTION:"))!;
    expect(description).toContain("Bell States\\; Entanglement\\, Measured");
  });

  it("escapes backslashes and newlines in text fields", () => {
    const text = reviewReminderIcs({
      start: reminderStart(now),
      minutes: 15,
      lessonTitle: "A\\B\nC\r\nD",
      reviewUrl: "https://example.org/review",
      now,
    });
    const description = unfold(text).split("\r\n").find((l) => l.startsWith("DESCRIPTION:"))!;
    // The title is A, backslash, B, newline, C, CRLF, D: one escaped backslash and two `\n` escapes.
    expect(description).toContain('"A\\\\B\\nC\\nD"');
    expect(unfold(text)).not.toMatch(/[^\r]\n|\r[^\n]/);
  });

  describe("line folding (RFC 5545 section 3.1)", () => {
    const lessonTitle = "Quantum error correction: the three-qubit bit-flip code, syndromes, and why a measurement that reveals the error need not reveal the state (量子誤り訂正)";
    const long = reviewReminderIcs({
      start: reminderStart(now),
      minutes: 15,
      lessonTitle,
      reviewUrl: "https://studyquantum.example.org/review?from=lesson&utm_source=calendar-reminder&utm_medium=ics",
      now,
    });
    const physical = long.split("\r\n");

    it("never exceeds 75 octets on a physical line, and continuations start with one space", () => {
      expect(Math.max(...physical.map(octets))).toBeLessThanOrEqual(75);
      expect(physical.some((l) => l.startsWith(" "))).toBe(true);
      // Every other non-empty physical line starts a property, so nothing is a bare fragment.
      expect(physical.filter((l) => l && !l.startsWith(" ")).every((l) => /^[A-Z-]+:/.test(l))).toBe(true);
    });

    it("unfolds to the original DESCRIPTION", () => {
      const description = unfold(long).split("\r\n").find((l) => l.startsWith("DESCRIPTION:"))!;
      const escapedTitle = lessonTitle.replace(/,/g, "\\,");
      expect(description).toBe(
        `DESCRIPTION:A short review after "${escapedTitle}". Your due problems are at https://studyquantum.example.org/review?from=lesson&utm_source=calendar-reminder&utm_medium=ics`
      );
    });

    it("does not split a multi-byte character", () => {
      expect(unfold(long)).toContain("(量子誤り訂正)");
    });

    it("leaves short lines alone, and still ends with CRLF", () => {
      expect(physical).toContain("BEGIN:VCALENDAR");
      expect(long.endsWith("END:VCALENDAR\r\n")).toBe(true);
    });
  });
});

describe("reminderStart across a daylight saving change", () => {
  let saved: string | undefined;
  beforeAll(() => {
    saved = process.env.TZ;
    process.env.TZ = "America/New_York";
  });
  afterAll(() => {
    if (saved === undefined) delete process.env.TZ;
    else process.env.TZ = saved;
  });

  it("keeps the local clock time over the spring-forward change (7 Mar 10:00 to 9 Mar 10:00)", () => {
    const start = reminderStart(new Date(2026, 2, 7, 10, 0));
    expect([start.getFullYear(), start.getMonth(), start.getDate(), start.getHours(), start.getMinutes()]).toEqual([2026, 2, 9, 10, 0]);
    expect(start.getTime() - new Date(2026, 2, 7, 10, 0).getTime()).toBe(47 * 3_600_000);
  });

  it("keeps the local clock time over the fall-back change (31 Oct 10:00 to 2 Nov 10:00)", () => {
    const start = reminderStart(new Date(2026, 9, 31, 10, 0));
    expect([start.getMonth(), start.getDate(), start.getHours()]).toEqual([10, 2, 10]);
    expect(start.getTime() - new Date(2026, 9, 31, 10, 0).getTime()).toBe(49 * 3_600_000);
  });
});
