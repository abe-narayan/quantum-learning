"use client";

import { useMemo } from "react";
import { noticeText, statusText, type IndexStatus } from "./resultText";
import type { Search } from "./useSearch";

/** The ranked results for a query, with what the field and its status say. */
export function useResults(search: Search, query: string, exact = false) {
  const { engine, failed } = search;
  const typed = query.trim();
  const ranked = useMemo(() => (engine && typed ? engine.search(typed, exact) : null), [engine, typed, exact]);
  const empty = ranked !== null && ranked.groups.length === 0;
  const suggestion = useMemo(
    () => (engine && empty ? engine.suggest(typed) : null),
    [engine, empty, typed],
  );
  const readings = ranked?.interpretedAs ? engine!.readings(typed, ranked.interpretedAs) : [];
  const notice = ranked ? noticeText(ranked, readings) : null;
  /** A word was replaced, so the reader can ask for the words as typed. */
  const corrected = ranked !== null && (ranked.how === "corrected" || readings.length > 0);
  const status: IndexStatus = engine ? "ready" : failed ? "error" : "loading";
  const line = statusText(query, status, ranked);
  const spoken = [line, notice, suggestion ? `Did you mean ${suggestion}?` : null]
    .flatMap((part) => (part ? [part.replace(/\.$/, "")] : []))
    .join(". ");
  return { ranked, suggestion, notice, corrected, exact, status, line, spoken };
}
