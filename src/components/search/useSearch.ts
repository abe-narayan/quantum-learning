"use client";

import { useEffect, useState } from "react";
import type { Engine } from "./engine";

/** Kept across mounts, so that Back onto the results page draws them at once. */
let cached: Engine | null = null;

export type Search = { engine: Engine | null; failed: boolean; retry: () => void };

/** The search engine, loaded the first time it is `wanted`. */
export function useSearch(wanted: boolean): Search {
  const [engine, setEngine] = useState(() => cached);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!wanted || engine) return;
    let cancelled = false;
    import("./engine")
      .then((module) => module.loadEngine())
      .then(
        (loaded) => {
          cached = loaded;
          if (!cancelled) setEngine(loaded);
        },
        () => {
          if (!cancelled) setFailed(true);
        },
      );
    return () => {
      cancelled = true;
    };
  }, [wanted, engine, attempt]);

  function retry() {
    setFailed(false);
    setAttempt((count) => count + 1);
  }

  return { engine, failed, retry };
}
