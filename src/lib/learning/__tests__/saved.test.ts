import { describe, expect, it } from "vitest";
import { collectBackup, importBackup } from "../backup";
import { keptLessons, NOTE_MAX, NOT_SAVED, parseSaved, SAVED_PREFIX, writeSaved } from "../saved";

function memory(entries: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(entries));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

const at = (storage: Storage, slug: string) => parseSaved(storage.getItem(SAVED_PREFIX + slug));

describe("saved lessons and notes", () => {
  it("keeps the note when the lesson is saved, and the reverse", () => {
    const storage = memory();
    writeSaved(storage, "a/b", { note: "check the sign" }, 1);
    writeSaved(storage, "a/b", { saved: true }, 2);
    expect(at(storage, "a/b")).toEqual({ saved: true, note: "check the sign", updatedAt: 2 });
  });

  it("lists saved and noted lessons, newest first", () => {
    const storage = memory({ "studyquantum:prefs": "{}" });
    writeSaved(storage, "saved", { saved: true }, 1);
    writeSaved(storage, "noted", { note: "x" }, 3);
    writeSaved(storage, "removed", { saved: true }, 2);
    writeSaved(storage, "removed", { saved: false }, 4);
    writeSaved(storage, "blank", { note: "  \n" }, 5);
    expect(keptLessons(storage).map((l) => l.slug)).toEqual(["noted", "saved"]);
    // The removal itself stays on record, so that it can sync.
    expect(at(storage, "removed")).toEqual({ saved: false, note: "", updatedAt: 4 });
  });

  it("reads damaged or missing records as not saved", () => {
    for (const raw of [null, undefined, "", "{", "3", "[]", '{"saved":1}', '{"saved":true,"note":"","updatedAt":null}']) {
      expect(parseSaved(raw)).toEqual(NOT_SAVED);
    }
  });

  it("cuts a note at the limit", () => {
    const storage = memory();
    writeSaved(storage, "a", { note: "n".repeat(NOTE_MAX + 5) }, 1);
    expect(at(storage, "a").note).toHaveLength(NOTE_MAX);
  });

  it("says when the browser refuses to keep it", () => {
    const storage = memory();
    storage.setItem = () => {
      throw new Error("full");
    };
    expect(writeSaved(storage, "a", { saved: true }, 1)).toBe(false);
  });

  it("travels in a progress file", () => {
    const from = memory();
    writeSaved(from, "a/b", { saved: true, note: "mine" }, 7);
    const file = JSON.stringify(collectBackup(from, new Date(0)));
    const to = memory();
    expect(importBackup(to, file).ok).toBe(true);
    expect(at(to, "a/b")).toEqual({ saved: true, note: "mine", updatedAt: 7 });
  });

  it("refuses a progress file with a damaged note", () => {
    const file = JSON.stringify({
      format: "studyquantum-progress",
      version: 1,
      entries: { [`${SAVED_PREFIX}a`]: '{"saved":true}' },
    });
    const to = memory();
    expect(importBackup(to, file).ok).toBe(false);
    expect(to.length).toBe(0);
  });
});
