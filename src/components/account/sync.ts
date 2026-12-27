"use client";

/*
 * Keeps a signed-in reader's browser and account the same. The browser stays
 * the working copy: nothing here blocks a page, and a failed exchange is tried
 * again later with nothing lost. Loaded only when the `sq_in` cookie is there.
 *
 * Each exchange sends this browser's entries, gets the joined map back, joins
 * it once more with whatever changed meanwhile, and writes the result. The
 * join is the same one the server uses (lib/accounts/merge.ts), so the order of
 * devices, tabs and retries does not change the answer.
 */
import { mergeProgress, stampUndos } from "@/lib/accounts/merge";
import type { ProgressEntries } from "@/lib/accounts/types";
import { subscribe as subscribeLessons } from "@/lib/content/progress/useLessonProgress";
import { collectBackup } from "@/lib/learning/backup";
import { RECENT_KEY } from "@/lib/learning/recent";
import { subscribeSaved } from "@/lib/learning/saved";
import { historyDays, serializeStudyDays, STUDY_DAYS_KEY } from "@/lib/learning/streak";
import { subscribe as subscribeProblems } from "@/lib/problems/progress/useProblemProgress";
import { call, type ApiResult } from "./api";
import { ACCOUNT_KEY, CHECK_KEY, HELD_KEY, hasSession, SYNC_EVENT } from "./enabled";

/** What this browser held after its last exchange, as a short hash. */
const SYNCED_KEY = "studyquantum:synced";
/** sessionStorage: this tab has already been taken to the account page to ask. */
const ASKED_KEY = "studyquantum:sync-asked";
const PUSH_DELAY = 2_500;
/** Catches writes that announce nothing. */
const CHECK_EVERY = 30_000;
const PULL_AFTER = 5 * 60_000;
const RETRY_AFTER = [5_000, 15_000, 60_000, 300_000];
/** The route takes 512 KB and 1,500 entries at a time. */
const BATCH_BYTES = 400 * 1024;
const BATCH_ENTRIES = 1500;

export function readLocal(storage: Storage): ProgressEntries {
  const entries: ProgressEntries = {};
  for (const [key, raw] of Object.entries(collectBackup(storage, new Date()).entries)) {
    // Where the reader left off belongs to this browser, and it changes on every scroll.
    if (key === RECENT_KEY) continue;
    try {
      entries[key] = JSON.parse(raw);
    } catch {
      // A damaged record is left where it is and not sent.
    }
  }
  // Progress from before study days were recorded still counts. Without this,
  // the account's days would be written here and the older ones never derived.
  if (storage.getItem(STUDY_DAYS_KEY) === null) {
    const days = historyDays(storage);
    if (days.size > 0) entries[STUDY_DAYS_KEY] = JSON.parse(serializeStudyDays(days));
  }
  return entries;
}

/** Always at least one, so that an empty browser still asks for news. */
export function batches(entries: ProgressEntries): ProgressEntries[] {
  const encoder = new TextEncoder();
  const all: ProgressEntries[] = [{}];
  let bytes = 0;
  for (const [key, value] of Object.entries(entries)) {
    const size = encoder.encode(JSON.stringify({ [key]: value })).length;
    const count = Object.keys(all[all.length - 1]).length;
    if (count > 0 && (bytes + size > BATCH_BYTES || count >= BATCH_ENTRIES)) {
      all.push({});
      bytes = 0;
    }
    all[all.length - 1][key] = value;
    bytes += size;
  }
  return all;
}

export function fingerprint(entries: ProgressEntries): string {
  const text = JSON.stringify(Object.keys(entries).sort().map((key) => [key, entries[key]]));
  // FNV-1a: this only has to notice a change, not resist anyone.
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return `${text.length}.${(hash >>> 0).toString(36)}`;
}

/** Writes the entries that differ. Nothing is removed. `failed` counts those the
 *  browser would not take, which the account still has. */
export function applyMerged(
  storage: Storage,
  merged: ProgressEntries,
): { written: { key: string; value: string }[]; failed: number } {
  const written: { key: string; value: string }[] = [];
  let failed = 0;
  for (const [key, entry] of Object.entries(merged)) {
    const value = JSON.stringify(entry);
    if (storage.getItem(key) === value) continue;
    try {
      storage.setItem(key, value);
      written.push({ key, value });
    } catch {
      failed++;
    }
  }
  return { written, failed };
}

/**
 * `waiting`: could not reach the account, will try again. `stuck`: the account
 * refused what was sent, so trying again will not help. `full`: sent, but this
 * browser had no room for all that came back. `check-address` and
 * `other-account`: the reader has a question to answer on the account page, and
 * nothing is sent until then.
 */
export type SyncState = {
  status: "idle" | "syncing" | "synced" | "full" | "waiting" | "stuck" | "check-address" | "other-account";
  at: number | null;
};

let state: SyncState = { status: "idle", at: null };
const listeners = new Set<() => void>();

/** Remembered, so that a lesson page does not claim the account has its work. */
function note(status: SyncState["status"]) {
  try {
    if (status === "check-address" || status === "other-account") window.localStorage.setItem(HELD_KEY, "question");
    else if (status === "stuck" || status === "waiting") window.localStorage.setItem(HELD_KEY, status);
    else if (status === "synced" || status === "full") window.localStorage.removeItem(HELD_KEY);
    else return;
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // Blocked storage: there is nothing to sync either.
  }
}

function setState(status: SyncState["status"]) {
  state = { status, at: status === "synced" ? Date.now() : state.at };
  note(status);
  listeners.forEach((listener) => listener());
}

export const syncStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get: () => state,
};

let stopListening: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let failures = 0;
let lastPull = 0;
let applying = false;
/** The mark that was refused as another account's. */
let refusedMark: string | null = null;
/** Exchanges run one at a time, in this tab and across tabs. */
let queue: Promise<void> = Promise.resolve();

function schedule(delay: number, pull = false) {
  clearTimeout(timer);
  timer = setTimeout(() => void syncNow(pull), delay);
}

/** A sign-in can land on any page, so the question is brought to the account
 *  page, once in each tab. */
function hold(status: "check-address" | "other-account") {
  setState(status);
  if (window.location.pathname.startsWith("/account")) return;
  try {
    if (window.sessionStorage.getItem(ASKED_KEY)) return;
    window.sessionStorage.setItem(ASKED_KEY, "1");
  } catch {
    return;
  }
  window.location.assign("/account");
}

type Stored = { entries: ProgressEntries; account: string };

const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

async function exchange(pull: boolean): Promise<void> {
  if (!hasSession()) {
    stopSync();
    return;
  }
  const storage = window.localStorage;
  if (storage.getItem(CHECK_KEY)) {
    hold("check-address");
    return;
  }
  const mark = storage.getItem(ACCOUNT_KEY);
  // Already refused, and no tab has answered since.
  if (state.status === "other-account" && mark === refusedMark && !pull) return;
  const before = readLocal(storage);
  const beforePrint = fingerprint(before);
  if (!pull && storage.getItem(SYNCED_KEY) === beforePrint) return;

  if (state.status !== "other-account") setState("syncing");
  const timeZone = deviceTimeZone();
  // An empty browser holds nothing of anyone's.
  const holds = mark && Object.keys(before).length > 0 ? mark : undefined;
  // Each answer is the whole stored map, so only the last one is needed.
  let result: ApiResult<Stored> | undefined;
  for (const entries of batches(stampUndos(before, Date.now()))) {
    result = await call("/api/sync", "POST", { entries, timeZone, holds });
    // Signed out while the request was in flight: leave the browser alone.
    if (!stopListening) return;
    if (!result.ok) break;
  }

  if (!result) return;
  if (!result.ok) {
    if (result.status === 401) {
      stopSync();
    } else if (result.status === 409) {
      refusedMark = mark;
      hold("other-account");
    } else if (result.status === 400 || result.status === 413) {
      setState("stuck");
    } else {
      setState("waiting");
      schedule(RETRY_AFTER[Math.min(failures++, RETRY_AFTER.length - 1)], pull);
    }
    return;
  }

  failures = 0;
  if (pull) lastPull = Date.now();
  try {
    storage.setItem(ACCOUNT_KEY, result.data.account);
    window.sessionStorage.removeItem(ASKED_KEY);
  } catch {
    // Without the mark the next account on this browser is not warned.
  }
  const current = readLocal(storage);
  const changedMeanwhile = fingerprint(current) !== beforePrint;
  const { written, failed } = applyMerged(
    storage,
    mergeProgress(stampUndos(current, Date.now()), result.data.entries),
  );
  // The stores listen for other tabs' writes; this is how they hear of ours.
  applying = true;
  for (const { key, value } of written) {
    window.dispatchEvent(new StorageEvent("storage", { key, newValue: value }));
  }
  applying = false;
  if (changedMeanwhile) schedule(PUSH_DELAY);
  else {
    try {
      storage.setItem(SYNCED_KEY, fingerprint(readLocal(storage)));
    } catch {
      // Without the note the next exchange is merely repeated.
    }
  }
  setState(failed ? "full" : "synced");
}

function inTurn(run: () => Promise<void>): Promise<void> {
  const locked = async () => {
    if (navigator.locks) await navigator.locks.request("studyquantum-sync", run);
    else await run();
  };
  queue = queue.then(locked).catch(() => setState("waiting"));
  return queue;
}

/** `pull` asks the account for news even when nothing changed here. */
export function syncNow(pull = false): Promise<void> {
  clearTimeout(timer);
  return inTurn(() => exchange(pull));
}

/** The answer "add it to mine": join it like any other work. */
export function addToAccount(): Promise<void> {
  window.localStorage.removeItem(ACCOUNT_KEY);
  return syncNow(true);
}

/** The answer "use only my account's": what this browser holds is replaced by
 *  it. False, with nothing removed, if the account could not be read. */
export async function keepAccountOnly(): Promise<boolean> {
  let done = false;
  await inTurn(async () => {
    const result = await call<Stored>("/api/sync", "POST", { entries: {}, timeZone: deviceTimeZone() });
    if (!result.ok) return;
    const storage = window.localStorage;
    const held = Object.keys(collectBackup(storage, new Date()).entries);
    for (const key of [...held, SYNCED_KEY]) storage.removeItem(key);
    applyMerged(storage, result.data.entries);
    storage.setItem(ACCOUNT_KEY, result.data.account);
    done = true;
  });
  return done;
}

export function startSync(): void {
  if (stopListening || !hasSession()) return;

  const changed = () => {
    if (!applying) schedule(PUSH_DELAY);
  };
  const visibility = () => {
    if (document.visibilityState === "hidden") void syncNow();
    else void syncNow(Date.now() - lastPull > PULL_AFTER);
  };
  const online = () => void syncNow(true);
  const unsubscribes = [subscribeLessons(changed), subscribeProblems(changed), subscribeSaved(changed)];
  window.addEventListener("studyquantum:prefs-changed", changed);
  window.addEventListener("online", online);
  document.addEventListener("visibilitychange", visibility);
  const interval = setInterval(() => void syncNow(), CHECK_EVERY);

  stopListening = () => {
    unsubscribes.forEach((unsubscribe) => unsubscribe());
    window.removeEventListener("studyquantum:prefs-changed", changed);
    window.removeEventListener("online", online);
    document.removeEventListener("visibilitychange", visibility);
    clearInterval(interval);
  };
  void syncNow(true);
}

export function stopSync(): void {
  clearTimeout(timer);
  stopListening?.();
  stopListening = null;
  failures = 0;
  lastPull = 0;
  setState("idle");
}
