import { PILLAR_ORDER } from "@/lib/design/pillars";
import type { Pillar } from "@/lib/content/types";
import type { ProblemDifficulty, ProblemMeta, ProblemType } from "./types";

/**
 * The state of the /problems list, as it is written in the address bar
 * (`?track=apex&type=numeric&q=ket&show=96`). Kept in the URL so a filtered
 * list can be shared, and so Back from a problem returns to the same list at
 * the same depth, which is also what lets the browser restore the scroll
 * position.
 */
/** What the list needs of a course. The page passes these in, so the
 *  curriculum registry stays on the server. */
export type CatalogCourse = { slug: string; title: string; pillar: Pillar };

export type PillarFilter = "all" | Pillar;
export type DifficultyFilter = "all" | ProblemDifficulty;
export type TypeFilter = "all" | ProblemType;

export type CatalogFilters = {
  pillar: PillarFilter;
  difficulty: DifficultyFilter;
  type: TypeFilter;
  query: string;
  /** A course slug, or "" for every course. A course page links with it. */
  course: string;
};

export type CatalogState = { filters: CatalogFilters; shown: number };

export const NO_FILTERS: CatalogFilters = { pillar: "all", difficulty: "all", type: "all", query: "", course: "" };

/** Rows rendered before "Show more", and the size of each further batch. All
 *  556 at once made a page of 85,000px on a phone. */
export const PAGE_SIZE = 48;

export const DIFFICULTIES: readonly ProblemDifficulty[] = ["beginner", "intermediate", "advanced", "master"];
export const TYPES: readonly ProblemType[] = ["multiple-choice", "numeric", "conceptual"];

/** URL parameter name for each piece of state. */
const PARAM = { pillar: "track", difficulty: "difficulty", type: "type", query: "q", course: "course", shown: "show" } as const;

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | "all" {
  return allowed.find((candidate) => candidate === value) ?? "all";
}

export function parseCatalogSearch(search: string): CatalogState {
  const params = new URLSearchParams(search);
  const shown = Number(params.get(PARAM.shown));
  return {
    filters: {
      pillar: oneOf(params.get(PARAM.pillar), PILLAR_ORDER),
      difficulty: oneOf(params.get(PARAM.difficulty), DIFFICULTIES),
      type: oneOf(params.get(PARAM.type), TYPES),
      query: params.get(PARAM.query) ?? "",
      course: params.get(PARAM.course) ?? "",
    },
    shown: Number.isInteger(shown) && shown > PAGE_SIZE ? shown : PAGE_SIZE,
  };
}

/** The query string for `state`, keeping any parameter of `current` that the
 *  list does not own. "" when there is nothing to say. */
export function catalogSearch(current: string, { filters, shown }: CatalogState): string {
  const params = new URLSearchParams(current);
  for (const key of ["pillar", "difficulty", "type"] as const) {
    if (filters[key] === "all") params.delete(PARAM[key]);
    else params.set(PARAM[key], filters[key]);
  }
  for (const key of ["query", "course"] as const) {
    if (filters[key]) params.set(PARAM[key], filters[key]);
    else params.delete(PARAM[key]);
  }
  if (shown > PAGE_SIZE) params.set(PARAM.shown, String(shown));
  else params.delete(PARAM.shown);
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Typed text and titles spell apostrophes and dashes differently. */
function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // accents: "Schrödinger" finds "schrodinger"
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/–/g, "-")
    .replace(/[⟩〉]/g, ">")
    .replace(/[⟨〈]/g, "<");
}

/** Every word typed must appear in the title, the tags, the lesson's name or the
 *  course's title, which heads each group of the list. */
function matchesQuery(problem: ProblemMeta, query: string, courseTitle: string): boolean {
  const lesson = problem.lesson?.split("/").pop() ?? "";
  const text = fold(`${problem.title} ${`${problem.tags.join(" ")} ${lesson}`.replaceAll("-", " ")} ${courseTitle}`);
  return fold(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}

export function matchesFilters(
  problem: ProblemMeta,
  filters: CatalogFilters,
  /** The track of the problem's course. */
  pillar: Pillar | undefined,
  courseTitle = ""
): boolean {
  if (filters.course && problem.course !== filters.course) return false;
  if (filters.pillar !== "all" && pillar !== filters.pillar) return false;
  if (filters.difficulty !== "all" && problem.difficulty !== filters.difficulty) return false;
  if (filters.type !== "all" && problem.problemType !== filters.type) return false;
  return matchesQuery(problem, filters.query, courseTitle);
}

/** Cuts a list already in lesson order into one run per course. */
export function groupByCourse<P extends ProblemMeta>(problems: readonly P[]): { course: string; problems: P[] }[] {
  const groups: { course: string; problems: P[] }[] = [];
  for (const problem of problems) {
    const last = groups.at(-1);
    if (last?.course === problem.course) last.problems.push(problem);
    else groups.push({ course: problem.course, problems: [problem] });
  }
  return groups;
}
