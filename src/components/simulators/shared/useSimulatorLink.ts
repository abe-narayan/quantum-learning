"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { SimulatorId } from "@/lib/content/concepts";
import { simulatorShareUrl, syncSimulatorUrl, type SimulatorState } from "@/lib/simulatorLinks";

const URL_SYNC_DEBOUNCE_MS = 400;
const COPY_CONFIRMATION_MS = 2000;
const NO_PARAMS = new URLSearchParams();

/** The query string a simulator starts from. Empty outside the app router. */
export function useUrlParams(): { get(key: string): string | null } {
  return useSearchParams() ?? NO_PARAMS;
}

/**
 * The one "Copy link" behaviour every simulator uses.
 *
 * On the simulator's own page the address bar follows the state, after a short
 * pause so a slider drag writes once, and not on mount. Anywhere else (a
 * lesson, the homepage) the address is left alone. In both places `copy` puts
 * the address of the simulator's own page, with the current state, on the
 * clipboard.
 */
export function useSimulatorLink(id: SimulatorId, state: SimulatorState) {
  const key = JSON.stringify(state);
  const written = useRef(key);
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(
    () => () => {
      if (copyTimeout.current !== null) clearTimeout(copyTimeout.current);
    },
    []
  );

  useEffect(() => {
    if (key === written.current) return;
    const timeout = setTimeout(() => {
      written.current = key;
      syncSimulatorUrl(id, JSON.parse(key), window);
    }, URL_SYNC_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [id, key]);

  const copy = useCallback(async () => {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(simulatorShareUrl(id, JSON.parse(key), window.location));
    } catch {
      // Some browsers and frames refuse the clipboard. The reader is told.
      next = "failed";
    }
    setResult(next);
    if (copyTimeout.current !== null) clearTimeout(copyTimeout.current);
    copyTimeout.current = setTimeout(() => setResult(null), COPY_CONFIRMATION_MS);
  }, [id, key]);

  return { copied: result === "copied", failed: result === "failed", copy };
}
