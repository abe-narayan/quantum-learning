"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether this build has accounts. Only the server knows (it reads the
 * environment), so the root layout tells the navigation bar, and the bar tells
 * the client components that are not under it through this store.
 */
let on = false;
const listeners = new Set<() => void>();

export function setAccountsOn(): void {
  if (on) return;
  on = true;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAccountsOn(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => on,
    () => false,
  );
}

/** localStorage: the mark of the account this browser last synced with. */
export const ACCOUNT_KEY = "studyquantum:synced-account";

/** Stands in the mark for an account that was deleted. It matches no account, so
 *  the next one is still asked before the progress left here is joined to it. */
export const DELETED_MARK = "deleted";

/** localStorage: set by the emailed link. Nothing is sent to the account until
 *  the reader has seen whose it is, because anyone can send someone a link. */
export const CHECK_KEY = "studyquantum:check-address";

/** localStorage: why signed-in progress is not reaching the account, "question"
 *  or "stuck". Pages read it here, without loading the sync. */
export const HELD_KEY = "studyquantum:sync-held";

/** The sync changed its mind about something a page may be showing. */
export const SYNC_EVENT = "studyquantum:sync-state";

/** The server sets `sq_in=1` beside the session cookies, which scripts cannot
 *  read. It carries nothing. Without it the browser asks `/api` for nothing. */
export function hasSession(): boolean {
  return typeof document !== "undefined" && document.cookie.split(";").some((part) => part.trim() === "sq_in=1");
}
