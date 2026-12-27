"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { catalogSearch, parseCatalogSearch, type CatalogState } from "./catalogQuery";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Call when something else may have changed the address. */
export function refreshCatalogState() {
  listeners.forEach((listener) => listener());
}

/**
 * The /problems list state, read from and written to the address bar. The
 * server render and hydration see the unfiltered list; a later client-side
 * mount (Back from a problem) reads the address on its first render, so the
 * list comes back at its old height and the scroll position can be restored.
 */
export function useCatalogState() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const state = useMemo(() => parseCatalogSearch(search), [search]);

  const update = useCallback((change: (current: CatalogState) => CatalogState) => {
    const next = change(parseCatalogSearch(window.location.search));
    const query = catalogSearch(window.location.search, next);
    // `replace`, so Back leaves the list rather than stepping through filters.
    // `null` state lets Next's router pick up the new address.
    window.history.replaceState(null, "", `${window.location.pathname}${query}${window.location.hash}`);
    refreshCatalogState();
  }, []);

  return [state, update] as const;
}
