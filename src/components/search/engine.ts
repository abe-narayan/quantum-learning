/**
 * The index parser and the ranking, in one module that is only ever loaded
 * with `import()` (see `useSearch`): no page pays for them until a reader goes
 * to search.
 */
import { suggestCorrection } from "@/lib/search/didYouMean";
import { fetchSearchIndex } from "@/lib/search/fetchIndex";
import { compareGroups, TYPE_ORDER } from "@/lib/search/groupRanking";
import {
  foldForSearch,
  matchesAllTokens,
  matchScore,
  prepareSearchEntries,
  tokenizeQuery,
  type SearchableEntry,
} from "@/lib/search/match";
import { rankResults, type RankedResults } from "@/lib/search/rank";
import type { SearchEntry } from "@/lib/search/types";
import { suggestionTokensFor } from "./suggestionQuery";

export type Ranked = RankedResults;

export type Engine = {
  /** `exact` answers the words as typed, with nothing replaced or left out. */
  search(query: string, exact?: boolean): Ranked;
  /** The lesson at this address, for the list of lessons opened last. */
  lesson(href: string): SearchEntry | undefined;
  /** "Did you mean", for a query with no results. */
  suggest(query: string): string | null;
  /** Which typed word was answered as which other. */
  readings(typed: string, answered: string): [string, string][];
};

/** Only the pages that hold every typed word, spelled as it was typed. */
function asTyped(index: SearchableEntry[], query: string): Ranked {
  const tokens = tokenizeQuery(query);
  const hits = tokens.length
    ? index
        .filter((candidate) => matchesAllTokens(candidate, tokens))
        .map((candidate) => ({ entry: candidate.entry, score: matchScore(candidate, tokens), quality: 0 }))
    : [];
  const groups = TYPE_ORDER.flatMap((type) => {
    const matches = hits.filter((hit) => hit.entry.type === type).sort((a, b) => a.score - b.score);
    return matches.length ? [{ type, matches, bestScore: matches[0].score }] : [];
  }).sort(compareGroups);
  return { groups, interpretedAs: null, how: "exact", missing: [] };
}

/** The words replaced, place by place. Nothing when the query was reworded,
 *  as a question is, and the answer then says only what it answered. */
function readings(typed: string, answered: string): [string, string][] {
  const from = typed.trim().split(/\s+/);
  const to = answered.split(" ");
  if (from.length !== to.length) return [];
  return from.flatMap((word, at): [string, string][] => (foldForSearch(word) === to[at] ? [] : [[word, to[at]]]));
}

let loading: Promise<Engine> | null = null;

/** Fails when the index cannot be fetched; a later call tries again. */
export function loadEngine(): Promise<Engine> {
  loading ??= fetchSearchIndex()
    .then((entries): Engine => {
      const index = prepareSearchEntries(entries);
      return {
        search: (query, exact) => (exact ? asTyped(index, query) : rankResults(index, query)),
        lesson: (href) =>
          index.find(({ entry }) => entry.type === "lesson" && entry.href === href)?.entry,
        suggest: (query) => {
          // `suggestionTokensFor` bounds the work, which grows with the query.
          const tokens = suggestionTokensFor(query);
          return tokens === null ? null : suggestCorrection(tokens, index);
        },
        readings,
      };
    })
    .catch((error: unknown) => {
      loading = null;
      throw error;
    });
  return loading;
}
