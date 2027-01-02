"use client";

import { Suspense, useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { MathRuns } from "@/components/problems/mathRuns";
import { RenderedMathText } from "@/components/problems/RenderedMathText";
import { IntentLink } from "@/components/ui/IntentLink";
import { Pending } from "@/components/ui/Pending";
import { DIFFICULTY_LABEL } from "@/lib/content/types";
import { PILLAR_ORDER, pillarVisual } from "@/lib/design/pillars";
import {
  DIFFICULTIES,
  NO_FILTERS,
  PAGE_SIZE,
  TYPES,
  groupByCourse,
  matchesFilters,
  type CatalogCourse,
  type CatalogFilters,
} from "@/lib/problems/catalogQuery";
import { listContextFrom, saveListContext, slugFromProblemHref } from "@/lib/problems/listContext";
import { useProblemsProgress } from "@/lib/problems/progress";
import { PROBLEM_TO_DIFFICULTY, type ProblemDifficulty, type ProblemMeta, type ProblemType } from "@/lib/problems/types";
import { refreshCatalogState, useCatalogState } from "@/lib/problems/useCatalogState";

/** `display` is the title as shown, where that differs from the one searched. */
type CatalogProblem = ProblemMeta & { display?: MathRuns };

const levelName = (difficulty: ProblemDifficulty) => DIFFICULTY_LABEL[PROBLEM_TO_DIFFICULTY[difficulty]];

const TYPE_NAME: Record<ProblemType, string> = {
  "multiple-choice": "Multiple choice",
  numeric: "Numeric",
  conceptual: "Short answer",
};

/** Re-reads the address when the router changes it (a link to `/problems` while
 *  already here, Back, Forward). `useSearchParams` needs its own `Suspense`
 *  boundary so the catalog itself stays in the prerendered HTML. */
function UrlWatcher() {
  const query = useSearchParams().toString();
  useEffect(refreshCatalogState, [query]);
  return null;
}

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | "all";
  options: readonly (readonly [T, string])[];
  onChange: (value: T | "all") => void;
}) {
  return (
    <label className="block md:w-36">
      <span className="mb-1.5 block text-t1 font-semibold">{label}</span>
      <select className="field" value={value} onChange={(event) => onChange(event.target.value as T | "all")}>
        <option value="all">All</option>
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Row({ problem, solved }: { problem: CatalogProblem; solved: boolean }) {
  return (
    <li>
      <IntentLink
        href={`/problems/${problem.slug}`}
        className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 @min-[52rem]:grid @min-[52rem]:grid-cols-[minmax(0,1fr)_7rem_7.5rem_3.5rem_5rem] @min-[52rem]:gap-x-6"
      >
        <span className="name w-full text-pretty">
          {problem.display ? (
            // MathML drops out of a link's accessible name, so it says the plain title.
            <>
              <span aria-hidden="true">
                <RenderedMathText runs={problem.display} />
              </span>
              <span className="sr-only">{problem.title}</span>
            </>
          ) : (
            problem.title
          )}
          <Pending />
        </span>
        <span className="small">{levelName(problem.difficulty)}</span>
        <span className="small">{TYPE_NAME[problem.problemType]}</span>
        <span className="small">{problem.estimatedMinutes} min</span>
        {solved ? (
          <span className="flex items-baseline gap-1.5 text-t1">
            <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" className="self-center">
              <path d="M1 6.5 5 10.5 13 1.5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            Solved
          </span>
        ) : null}
      </IntentLink>
    </li>
  );
}

export function ProblemsCatalog({
  problems,
  courses,
  links,
}: {
  /** In the order the site teaches them (see `lib/problems/catalogOrder`). */
  problems: CatalogProblem[];
  courses: CatalogCourse[];
  /** Other ways in, set on the count's line so the list starts no lower. */
  links?: ReactNode;
}) {
  const [{ filters, shown }, updateCatalog] = useCatalogState();
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const courseBySlug = new Map(courses.map((course) => [course.slug, course]));
  const slugs = problems.map((problem) => problem.slug);
  const progress = useProblemsProgress(slugs);
  const solved = new Set(slugs.filter((_, index) => progress[index]?.solved));

  const filtered = problems.filter((problem) => {
    const course = courseBySlug.get(problem.course);
    return matchesFilters(problem, filters, course?.pillar, course?.title);
  });
  const visible = filtered.slice(0, shown);
  // `course` is left out: its own button lifts it.
  const isFiltered =
    filters.pillar !== "all" || filters.difficulty !== "all" || filters.type !== "all" || filters.query !== "";

  // A changed filter starts the new list from its first batch.
  const setFilter = (patch: Partial<CatalogFilters>) =>
    updateCatalog((current) => ({ filters: { ...current.filters, ...patch }, shown: PAGE_SIZE }));

  function clear() {
    setFilter(NO_FILTERS);
    // The button that was pressed is gone with the filters.
    searchRef.current?.focus();
  }

  function showMore() {
    const firstNew = visible.length;
    updateCatalog((current) => ({ ...current, shown: current.shown + PAGE_SIZE }));
    // The button may be gone after the last batch, so focus goes on to the new rows.
    requestAnimationFrame(() => {
      listRef.current?.querySelectorAll("a")[firstNew]?.focus({ preventScroll: true });
    });
  }

  // Opening a problem remembers the filtered list, so "Next problem" can carry
  // on down it.
  function rememberList(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as Element).closest("a");
    const slug = slugFromProblemHref(link?.getAttribute("href") ?? null);
    if (slug) saveListContext(listContextFrom(filtered, slug, window.location.search));
  }

  return (
    <>
      <Suspense fallback={null}>
        <UrlWatcher />
      </Suspense>

      <div role="search" aria-label="Problems" className="mt-8 grid grid-cols-2 gap-3 max-[700px]:mt-6 md:flex md:flex-wrap md:gap-4">
        <Select
          label="Track"
          value={filters.pillar}
          options={PILLAR_ORDER.map((pillar) => [pillar, pillarVisual(pillar).short] as const)}
          onChange={(pillar) => setFilter({ pillar })}
        />
        <Select
          label="Level"
          value={filters.difficulty}
          options={DIFFICULTIES.map((difficulty) => [difficulty, levelName(difficulty)] as const)}
          onChange={(difficulty) => setFilter({ difficulty })}
        />
        <Select
          label="Type"
          value={filters.type}
          options={TYPES.map((type) => [type, TYPE_NAME[type]] as const)}
          onChange={(type) => setFilter({ type })}
        />
        <label className="block min-w-0 md:min-w-52 md:flex-1">
          <span className="mb-1.5 block text-t1 font-semibold">Search</span>
          <input
            ref={searchRef}
            type="search"
            className="field"
            value={filters.query}
            onChange={(event) => setFilter({ query: event.target.value })}
          />
        </label>
      </div>

      <div className="mt-2 flex min-h-11 flex-wrap items-center gap-x-6">
        <p role="status" className="small">
          {filtered.length === 0
            ? "No problems match."
            : `${filtered.length} ${filtered.length === 1 ? "problem" : "problems"}`}
        </p>
        {filters.course ? (
          <button
            type="button"
            className="btn-text text-left"
            onClick={() => {
              setFilter({ course: "" });
              searchRef.current?.focus();
            }}
          >
            <span>
              Course: {courseBySlug.get(filters.course)?.title ?? filters.course}
              <span className="sr-only">, remove this filter</span>
              <span aria-hidden="true"> ×</span>
            </span>
          </button>
        ) : null}
        {isFiltered ? (
          <button type="button" className="btn-text" onClick={clear}>
            Clear filters
          </button>
        ) : null}
        <div className="flex flex-wrap gap-x-6 md:ml-auto">{links}</div>
      </div>

      <div ref={listRef} className="@container" onClickCapture={rememberList}>
        {groupByCourse(visible).map((group) => (
          <section key={group.course} aria-labelledby={`course-${group.course}`} className="mt-6 first:mt-2">
            <h2 id={`course-${group.course}`} className="border-b border-ink pb-2 text-t4">
              {courseBySlug.get(group.course)?.title}
            </h2>
            <ul className="rows border-t-0">
              {group.problems.map((problem) => (
                <Row key={problem.slug} problem={problem} solved={solved.has(problem.slug)} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      {visible.length < filtered.length ? (
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" className="btn" onClick={showMore}>
            Show {Math.min(PAGE_SIZE, filtered.length - visible.length)} more
          </button>
          <p className="small">
            {visible.length} of {filtered.length} shown
          </p>
        </div>
      ) : null}
    </>
  );
}
