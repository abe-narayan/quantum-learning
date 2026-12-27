import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Regression coverage for the cross-tab staleness gap: the native `storage`
 * event fires only in *other* tabs/windows on this origin, never the one
 * that made the write, so `handleExternalStorageChange` is what lets a
 * second tab pick up a write made by the first. Mirrors the stubbing style
 * of `lib/problems/__tests__/progressStore.test.ts` — a plain `window`
 * object (no real DOM needed) with an in-memory `localStorage` fake.
 */
function makeFakeLocalStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    get length() {
      return data.size;
    },
    key: (i: number) => Array.from(data.keys())[i] ?? null,
  };
}

const KEY = "studyquantum:problem-progress:some-problem";

describe("handleExternalStorageChange (problem progress)", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("window", { localStorage: makeFakeLocalStorage() });
  });

  it("ignores keys outside this store's prefix and returns false", async () => {
    const { getProgressStore, handleExternalStorageChange } = await import("./localStorageStore");
    const store = getProgressStore();

    const relevant = handleExternalStorageChange({
      key: "some-other-app:setting",
      newValue: "1",
    } as StorageEvent);

    expect(relevant).toBe(false);
    expect(store.getProblemProgress("some-problem").solved).toBe(false);
  });

  it("updates the cache for a matching key written by another tab", async () => {
    const { getProgressStore, handleExternalStorageChange } = await import("./localStorageStore");
    const store = getProgressStore();

    // Prime this tab's cache with the empty snapshot, as a real subscriber would.
    const before = store.getProblemProgress("some-problem");
    expect(before.solved).toBe(false);

    const written = {
      attempts: [{ timestamp: 1, submitted: "42", status: "correct" }],
      solved: true,
      hintsRevealed: 1,
      solutionRevealed: false,
    };
    const relevant = handleExternalStorageChange({ key: KEY, newValue: JSON.stringify(written) } as StorageEvent);

    expect(relevant).toBe(true);
    const after = store.getProblemProgress("some-problem");
    expect(after).toEqual(written);
    expect(after).not.toBe(before);
  });

  it("resets to EMPTY_PROGRESS when a key is removed in another tab (newValue: null)", async () => {
    const { getProgressStore, handleExternalStorageChange } = await import("./localStorageStore");
    const store = getProgressStore();

    handleExternalStorageChange({
      key: KEY,
      newValue: JSON.stringify({ attempts: [], solved: true, hintsRevealed: 2, solutionRevealed: true }),
    } as StorageEvent);
    expect(store.getProblemProgress("some-problem").solved).toBe(true);

    handleExternalStorageChange({ key: KEY, newValue: null } as StorageEvent);
    expect(store.getProblemProgress("some-problem")).toEqual({
      attempts: [],
      solved: false,
      hintsRevealed: 0,
      solutionRevealed: false,
    });
  });

  it("falls back to EMPTY_PROGRESS for corrupted JSON instead of throwing", async () => {
    const { getProgressStore, handleExternalStorageChange } = await import("./localStorageStore");
    const store = getProgressStore();

    expect(() => handleExternalStorageChange({ key: KEY, newValue: "{not json" } as StorageEvent)).not.toThrow();
    expect(store.getProblemProgress("some-problem").solved).toBe(false);
  });

  it("coerces corrupted field values (truthy non-booleans) back to safe defaults", async () => {
    // Valid JSON, wrong shape: `"false"` / `1` are truthy, so without the
    // per-field type guards this record would render as solved with the
    // solution already revealed.
    const { getProgressStore, handleExternalStorageChange } = await import("./localStorageStore");
    const store = getProgressStore();

    handleExternalStorageChange({
      key: KEY,
      newValue: JSON.stringify({ attempts: "nope", solved: "false", hintsRevealed: "3", solutionRevealed: 1 }),
    } as StorageEvent);

    expect(store.getProblemProgress("some-problem")).toEqual({
      attempts: [],
      solved: false,
      hintsRevealed: 0,
      solutionRevealed: false,
    });
  });

  it("reads a corrupted record straight from storage as safe defaults too (getItem path)", async () => {
    const fakeStorage = makeFakeLocalStorage();
    vi.stubGlobal("window", { localStorage: fakeStorage });
    fakeStorage.setItem(KEY, JSON.stringify({ attempts: [], solved: "yes", hintsRevealed: 2, solutionRevealed: "no" }));

    const { getProgressStore } = await import("./localStorageStore");
    const progress = getProgressStore().getProblemProgress("some-problem");
    expect(progress.solved).toBe(false);
    expect(progress.solutionRevealed).toBe(false);
    expect(progress.hintsRevealed).toBe(2); // valid fields survive the guard
  });

  it("clears the whole cache on a `key: null` event, so the next read reflects underlying storage again", async () => {
    const fakeStorage = makeFakeLocalStorage();
    vi.stubGlobal("window", { localStorage: fakeStorage });

    const { getProgressStore, handleExternalStorageChange } = await import("./localStorageStore");
    const store = getProgressStore();

    // Populate the cache (and persist) via a normal write.
    store.revealHint("some-problem", 1);
    expect(store.getProblemProgress("some-problem").hintsRevealed).toBe(1);

    // Simulate another tab writing directly to the shared backing storage —
    // this tab's cache doesn't know about it yet.
    fakeStorage.setItem(
      KEY,
      JSON.stringify({ attempts: [], solved: false, hintsRevealed: 9, solutionRevealed: false })
    );
    expect(store.getProblemProgress("some-problem").hintsRevealed).toBe(1); // still stale, cache wins

    const relevant = handleExternalStorageChange({ key: null, newValue: null } as StorageEvent);
    expect(relevant).toBe(true);

    // Cache is now empty, so the read falls through to storage and picks up the new value.
    expect(store.getProblemProgress("some-problem").hintsRevealed).toBe(9);
  });
});

describe("attempt elements are validated on read (problem progress)", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("window", { localStorage: makeFakeLocalStorage() });
  });

  const good = { timestamp: 5, submitted: "42", status: "correct" };
  const readAttempts = async (attempts: unknown) => {
    const { getProgressStore, handleExternalStorageChange } = await import("./localStorageStore");
    handleExternalStorageChange({ key: KEY, newValue: JSON.stringify({ attempts }) } as StorageEvent);
    return getProgressStore().getProblemProgress("some-problem").attempts;
  };

  it("keeps only objects with a finite numeric timestamp and a string status", async () => {
    const attempts = await readAttempts([
      null,
      good,
      { timestamp: "x", submitted: "", status: "correct" },
      { submitted: "", status: "correct" },
      { timestamp: 6, submitted: "" },
      { timestamp: 7, submitted: "", status: 1 },
      { timestamp: Number.NaN, submitted: "", status: "correct" }, // serialises as null
      "attempt",
      [],
    ]);
    expect(attempts).toEqual([good]);
  });

  it("drops a timestamp that overflows to Infinity", async () => {
    const { getProgressStore, handleExternalStorageChange } = await import("./localStorageStore");
    handleExternalStorageChange({
      key: KEY,
      newValue: '{"attempts":[{"timestamp":1e999,"submitted":"","status":"correct"}]}',
    } as StorageEvent);
    expect(getProgressStore().getProblemProgress("some-problem").attempts).toEqual([]);
  });

  it("keeps the newest 50 of the valid attempts", async () => {
    const many = Array.from({ length: 60 }, (_, i) => ({ timestamp: i, submitted: "", status: "correct" }));
    const attempts = await readAttempts([null, ...many]);
    expect(attempts).toHaveLength(50);
    expect(attempts[0].timestamp).toBe(10);
    expect(attempts.at(-1)!.timestamp).toBe(59);
  });
});

describe("getAllProblemProgress", () => {
  const record = (n: number) => ({
    attempts: [{ timestamp: n, submitted: "", status: "correct" }],
    solved: true,
    hintsRevealed: 0,
    solutionRevealed: false,
  });

  it("returns every valid record, skips foreign keys, and survives a corrupt entry", async () => {
    vi.resetModules();
    const fake = makeFakeLocalStorage();
    fake.setItem("studyquantum:problem-progress:p1", JSON.stringify(record(1)));
    fake.setItem("studyquantum:problem-progress:p2", JSON.stringify(record(2)));
    fake.setItem("studyquantum:problem-progress:broken", "{not json");
    fake.setItem("studyquantum:lesson-progress:l1", JSON.stringify({ completed: true, completedAt: 1 }));
    fake.setItem("some-other-app:setting", "1");
    vi.stubGlobal("window", { localStorage: fake });

    const { getAllProblemProgress } = await import("./localStorageStore");
    const all = getAllProblemProgress();
    expect([...all.keys()].sort()).toEqual(["broken", "p1", "p2"]);
    expect(all.get("p1")).toEqual(record(1));
    expect(all.get("p2")).toEqual(record(2));
    expect(all.get("broken")).toEqual({ attempts: [], solved: false, hintsRevealed: 0, solutionRevealed: false });
  });

  it("is empty when there is nothing stored, and when storage throws", async () => {
    vi.resetModules();
    vi.stubGlobal("window", { localStorage: makeFakeLocalStorage() });
    expect((await import("./localStorageStore")).getAllProblemProgress().size).toBe(0);

    vi.resetModules();
    vi.stubGlobal("window", {
      localStorage: {
        get length(): number {
          throw new Error("blocked");
        },
      },
    });
    expect((await import("./localStorageStore")).getAllProblemProgress().size).toBe(0);
  });
});
