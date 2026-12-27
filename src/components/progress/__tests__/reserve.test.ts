import { describe, expect, it } from "vitest";
import { RESERVE_SCRIPT } from "../reserve";

const LESSON = "studyquantum:lesson-progress:a";
const DONE = '{"completed":true,"completedAt":5}';

/** The local date `ago` days before today. */
function date(ago: number): string {
  const d = new Date();
  d.setDate(d.getDate() - ago);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** What the script marks its parent with, given what the browser holds. */
function mark(entries: Record<string, string>): string | null {
  const keys = Object.keys(entries);
  const storage = {
    length: keys.length,
    key: (i: number) => keys[i] ?? null,
    getItem: (key: string) => entries[key] ?? null,
  };
  let marked: string | null = null;
  const document = {
    currentScript: { parentNode: { setAttribute: (_: string, value: string) => void (marked = value) } },
  };
  new Function("localStorage", "document", RESERVE_SCRIPT)(storage, document);
  return marked;
}

describe("the room held for the Today block", () => {
  it("is not held for a new reader, one who hid progress, or one who undid everything", () => {
    expect(mark({})).toBeNull();
    expect(mark({ [LESSON]: DONE, "studyquantum:prefs": '{"hideProgress":true}' })).toBeNull();
    expect(mark({ [LESSON]: '{"completed":false,"completedAt":null}' })).toBeNull();
    expect(mark({ "studyquantum:problem-progress:p": '{"attempts":[],"hintsRevealed":1}' })).toBeNull();
  });

  it("is held for a returning reader, less of it after a week away", () => {
    expect(mark({ [LESSON]: DONE })).toBe("today");
    expect(mark({ [LESSON]: DONE, "studyquantum:study-days": JSON.stringify([date(9), date(6)]) })).toBe("today");
    expect(mark({ [LESSON]: DONE, "studyquantum:study-days": JSON.stringify([date(7)]) })).toBe("back");
    expect(mark({ "studyquantum:problem-progress:p": '{"attempts":[{"timestamp":5}]}' })).toBe("today");
  });

  it("leaves the page alone when storage holds nonsense", () => {
    expect(mark({ [LESSON]: DONE, "studyquantum:prefs": "{" })).toBeNull();
  });
});
