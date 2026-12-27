import { describe, expect, it } from "vitest";
import { collectBackup, importBackup } from "../backup";
import { parseRecent, recordVisit, RECENT_KEY, RECENT_MAX } from "../recent";

function memory(entries: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(entries));
  return {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
    clear: () => map.clear(),
  };
}

const visits = (storage: Storage) => parseRecent(storage.getItem(RECENT_KEY));

describe("the lessons opened last", () => {
  it("puts the newest first and keeps one entry per lesson", () => {
    const storage = memory();
    recordVisit(storage, "a", 1);
    recordVisit(storage, "b", 2);
    recordVisit(storage, "a", 3);
    expect(visits(storage).map((v) => v.slug)).toEqual(["a", "b"]);
  });

  it("keeps the section when a lesson is opened again, and replaces it when the reader moves on", () => {
    const storage = memory();
    recordVisit(storage, "a", 1, { id: "one", title: "One" });
    recordVisit(storage, "a", 2);
    expect(visits(storage)[0].section).toEqual({ id: "one", title: "One" });
    recordVisit(storage, "a", 3, { id: "two", title: "Two" });
    expect(visits(storage)[0].section?.id).toBe("two");
  });

  it(`holds ${RECENT_MAX} lessons`, () => {
    const storage = memory();
    for (let i = 0; i < RECENT_MAX + 3; i++) recordVisit(storage, `lesson-${i}`, i);
    expect(visits(storage)).toHaveLength(RECENT_MAX);
    expect(visits(storage)[0].slug).toBe(`lesson-${RECENT_MAX + 2}`);
  });

  it("reads anything it did not write as nothing", () => {
    for (const raw of [null, "", "{", "{}", '[{"slug":1,"at":0}]', '[{"slug":"a","at":0,"section":{"id":"x"}}]']) {
      expect(parseRecent(raw)).toEqual([]);
    }
  });

  it("travels in a backup file, and a damaged list is refused", () => {
    const from = memory();
    recordVisit(from, "a", 1, { id: "one", title: "One" });
    const to = memory();
    expect(importBackup(to, JSON.stringify(collectBackup(from, new Date(0))))).toMatchObject({ ok: true });
    expect(visits(to)).toEqual(visits(from));

    const damaged = { ...collectBackup(from, new Date(0)), entries: { [RECENT_KEY]: '[{"slug":1}]' } };
    expect(importBackup(memory(), JSON.stringify(damaged))).toMatchObject({ ok: false });
  });
});
