import type { Course, LessonMetaWithSlug, Pillar, PillarInfo } from "@/lib/content/types";
import type { CurrentQuantumEntryMeta } from "@/lib/content/currentQuantum/types";
import type { GlossaryTerm } from "@/lib/content/glossary";
import type { ProblemMeta } from "@/lib/problems/types";
import type { SearchEntry } from "./types";
// Relative runtime imports, so the plain-Node index generator can follow them.
import { plainMath } from "../content/plainMath";
import { ALSO_KNOWN_AS } from "./alsoKnownAs";
import { containsToken, foldForSearch } from "./match";
import { FOOTER_REFERENCE_ITEMS, navDescription } from "../nav";
import { SIMULATORS } from "../simulators";
import { wordsOf } from "./words";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const SIMULATOR_ENTRIES: SearchEntry[] = SIMULATORS.map((simulator) => ({
  type: "simulator",
  title: simulator.name,
  description: simulator.description,
  href: `/simulators/${simulator.id}`,
}));

/** The real pillar landing page each course is shown on (there's no per-course route). */
// Every pillar has a real landing page now, Quantum Mastery included — it was
// the last holdout and this table used to point it at /learn.
//
// This deliberately restates the routes rather than importing them from
// `src/lib/design/pillars.ts`, which is where they actually live. The reason
// is a hard constraint on this file, documented at length in
// `scripts/generate-search-index.mjs`: that script imports this module
// directly under plain Node (which strips types but resolves neither the
// `@/...` path alias nor extension-less specifiers), so this file's only
// *runtime* imports must be ones plain Node can follow. Every other import
// here is `import type`, which is erased. A value import of PILLAR_VISUALS
// breaks `npm run generate:search-index`, and therefore `predev`/`prebuild` —
// which is exactly how this comment came to be written.
//
// The duplication is guarded instead of trusted:
// `src/lib/design/__tests__/pillars.test.ts` asserts this map matches the
// pillar-identity table entry for entry, and that every route in it is backed
// by a real App Router page.
const PILLAR_HREF: Record<Pillar, string> = {
  "quantum-mechanics": "/mechanics",
  "quantum-computing": "/computing",
  "quantum-hardware": "/hardware",
  "quantum-software": "/software",
  "quantum-mastery": "/mastery",
  apex: "/apex",
};

/** `SearchEntry.level`, left out on the lowest rung. Lessons call that
 *  "foundational" and problems "beginner"; the others have one name. */
function levelOf(difficulty: string): { level?: number } {
  const level = ["intermediate", "advanced", "master"].indexOf(difficulty) + 1;
  return level > 0 ? { level } : {};
}

/** Pages the header and footer do not describe, or do not list at all. The
 *  account page is left out: a site without accounts has none. */
const OTHER_PAGES = [
  {
    label: "Problem of the week",
    href: "/problems/weekly",
    description: "One problem a week, and the problems from past weeks.",
  },
  {
    label: "For teachers",
    href: "/teachers",
    description: "Teachers using the site with a class: links, printing, Google Classroom and what each course needs.",
  },
  { label: "Saved lessons", href: "/saved", description: "The lessons you saved for later and the notes you wrote on them." },
  { label: "Changes", href: "/changes", description: "New courses, lessons, simulators and corrections, by date." },
  { label: "Report a mistake", href: "/report", description: "Tell us about a mistake, a typo, something broken or something you could not use." },
  { label: "Privacy", href: "/privacy", description: "What StudyQuantum keeps about you, who else handles it and how to delete it." },
  { label: "Terms", href: "/terms", description: "The rules for using StudyQuantum, in plain words. It is free, and you can use the lessons if you give credit." },
  { label: "Accessibility", href: "/accessibility", description: "How the site works with a keyboard, a screen reader, large text and a small screen, and how to report a barrier." },
  { label: "Picture credits", href: "/credits", description: "Who made each photograph and borrowed drawing, and under what license." },
  { label: "Licenses", href: "/licenses", description: "How you can use the lessons, and the open-source software and fonts the site is built with." },
];

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * A lesson's metadata plus the bounded term set extracted from its `.mdx`
 * body by `scripts/generate-search-index.mjs` (via
 * `lib/search/lessonKeywords.ts`).
 *
 * Declared here rather than added to `LessonMetaWithSlug` because it is not
 * lesson metadata: nothing on the site reads it, no lesson author writes it,
 * and it exists solely to be carried into `search-index.json`. Optional so
 * that every existing caller of `buildSearchIndex` — including the unit tests,
 * which hand it hand-written fixtures — still compiles and simply produces
 * entries without the field.
 */
type IndexedLesson = LessonMetaWithSlug & { keywords?: string };

/** A term the title or description already holds is found there first, and a
 *  word of a longer term ("body" of "black-body") is found in that one, so
 *  storing either again only costs bytes. */
function notIn(text: string, keywords: string): string {
  const covered = foldForSearch(text);
  const kept = keywords.split(" ").filter((term) => !containsToken(covered, foldForSearch(term)));
  const inside = new Set(
    kept
      .map((term) => wordsOf(foldForSearch(term)))
      .filter((words) => words.length > 1)
      .flat()
  );
  return kept.filter((term) => !inside.has(foldForSearch(term))).join(" ");
}

/**
 * Builds the flat, site-wide search index from already-resolved lesson,
 * problem, and course metadata, plus the simulator registry above.
 *
 * Deliberately pure and synchronous, with NO filesystem or Next.js-specific
 * dependencies — every import above is type-only (fully erased at runtime,
 * so none of their `@/...` aliases ever need to resolve), and `courses` is
 * taken as a parameter rather than imported from `curriculum.ts` directly.
 * That makes this whole module safe to `import()` directly from a plain
 * Node script — see `scripts/generate-search-index.mjs`, which can't run
 * inside Next's bundler (so can't dynamically `import()` MDX lesson
 * modules or resolve `@/...` aliases at all) and instead gathers
 * `lessons`/`problems` via lightweight text parsing of the source files and
 * `courses` via a direct `import()` of `curriculum.ts` (itself dependency-free
 * at runtime), then hands all three to this function to assemble
 * `public/search-index.json` at build time. The client-side search overlay
 * fetches that JSON lazily rather than any of this ever running per-request
 * or being embedded in a page's payload — see
 * `src/components/search/SearchOverlay.tsx`.
 */
export function buildSearchIndex(
  lessons: IndexedLesson[],
  problems: ProblemMeta[],
  courses: Course[],
  terms: GlossaryTerm[],
  /** The six track landing pages. Passed in rather than imported for the same
   *  reason everything else here is: this module is loaded by
   *  `scripts/generate-search-index.mjs` under plain Node, which resolves no
   *  `@/...` alias, so its only runtime imports must be ones Node can follow.
   *  Defaulted so existing callers that only want a count still compile. */
  pillars: PillarInfo[] = [],
  /** How many times each glossary id is linked from the lesson corpus, used
   *  only to weight glossary results against each other (see `linkCount` in
   *  ./types.ts). Counted by the generator, which is already walking every
   *  lesson file, and passed in rather than computed here because this module
   *  reads no files. Defaulted, so every existing caller still compiles and
   *  simply gets no weighting. */
  termLinkCounts: Record<string, number> = {},
  /** The Current Quantum entries, so that "willow" finds the Willow chip. */
  current: readonly CurrentQuantumEntryMeta[] = []
): SearchEntry[] {
  const coursePillarBySlug = new Map(courses.map((course) => [course.slug, course.pillar]));
  // The course a lesson/problem lives in, by title. A result row that says
  // only "Bell States · Quantum Computing" makes a reader guess; one that says
  // which *course* it sits in tells them whether it's the page they mean.
  const courseTitleBySlug = new Map(courses.map((course) => [course.slug, course.title]));

  // The lesson body's term set rides along here and nowhere else. It is the
  // only reason a stuck reader's query ("power series", "half angle",
  // "theta/2") reaches the lesson that teaches it — see
  // `lib/search/lessonKeywords.ts` for what is extracted, the 600-character
  // per-lesson cap that keeps this file's growth linear in lesson *count*,
  // and why problems are given no such field.
  //
  // Omitted rather than emitted empty when a caller has none, so the JSON
  // stays byte-identical to what it was for every entry kind that has no
  // keywords, and `SearchEntry.keywords` reads as genuinely optional.
  //
  // In teaching order: of two lessons that answer equally well, the one taught
  // first is listed first.
  const courseOrder = new Map(courses.map(({ slug }, position) => [slug, position]));
  const place = ({ course, module, order }: IndexedLesson) => {
    const position = courseOrder.get(course) ?? courses.length;
    const modules = courses.find(({ slug }) => slug === course)?.modules ?? [];
    return [position, modules.findIndex(({ slug }) => slug === module), order];
  };
  const taught = lessons
    .map((lesson) => ({ lesson, at: place(lesson) }))
    .sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1] || a.at[2] - b.at[2])
    .map(({ lesson }) => lesson);
  const lessonEntries: SearchEntry[] = taught.map((lesson) => ({
    type: "lesson",
    title: lesson.title,
    description: plainMath(lesson.description),
    href: `/lessons/${lesson.slug}`,
    pillar: coursePillarBySlug.get(lesson.course),
    course: courseTitleBySlug.get(lesson.course),
    ...levelOf(lesson.difficulty),
    ...(lesson.keywords
      ? { keywords: notIn(`${lesson.title} ${plainMath(lesson.description)}`, lesson.keywords) }
      : {}),
  }));

  const problemEntries: SearchEntry[] = problems.map((problem) => {
    const tagSuffix = problem.tags.length > 0 ? ` · ${problem.tags.slice(0, 3).join(", ")}` : "";
    return {
      type: "problem",
      title: problem.title,
      description: `${titleCase(problem.problemType)} problem · ${titleCase(problem.difficulty)}${tagSuffix}`,
      href: `/problems/${problem.slug}`,
      pillar: coursePillarBySlug.get(problem.course),
      course: courseTitleBySlug.get(problem.course),
      ...levelOf(problem.difficulty),
    };
  });

  const courseEntries: SearchEntry[] = courses.map((course) => ({
    type: "course",
    title: course.title,
    description: plainMath(course.description),
    // Deliberately NOT `PILLAR_HREF[course.pillar]`. Searching a course title
    // and landing on the pillar landing page — where you then have to find
    // that same course again in a list of eight — is a dead end dressed up as
    // a result. `/courses/<slug>` is a real, statically generated page for
    // every course (`src/app/courses/[slug]/page.tsx`).
    //
    // This duplicates `getCourseHref()` in
    // `src/components/curriculum/courseHref.ts` rather than importing it, for
    // the same reason `PILLAR_HREF` above is duplicated: this module is
    // imported by `scripts/generate-search-index.mjs` under plain Node, which
    // resolves no `@/...` alias. `src/lib/design/__tests__/routes.test.ts`
    // asserts the two agree, so they cannot drift silently.
    href: `/courses/${course.slug}`,
    pillar: course.pillar,
  }));

  // Glossary terms.
  //
  // These belong in the *same* search box as everything else because a
  // newcomer's most common query is a word they just hit and didn't
  // recognise ("decoherence", "ancilla", "unitary") — not a lesson title. A
  // search that can't answer a bare single word fails precisely the reader
  // it matters most to.
  //
  // Baked in here, at build time, rather than imported by the search overlay
  // at runtime: `src/lib/content/glossary.ts` is a large prose corpus with a
  // client-bundle budget (`src/lib/design/__tests__/clientBoundary.test.ts`),
  // and the overlay already fetches this prebuilt JSON lazily — so the terms
  // ride along at zero extra client-bundle cost. Do not add a client-side
  // import of the glossary module to `src/components/search/**`.
  //
  // `/glossary#<id>` is the canonical deep link to one entry: the same anchor
  // `GlossaryFilter` renders (`id={term.id}`) and the same one `<Term>` links
  // to (`src/components/mdx/Term.tsx`). Not a dead end either — a glossary
  // entry links on to the lessons that cover the term.
  //
  // The whole definition is carried as the description, not a truncation: it
  // is what makes a term findable by *description* as well as by name, for a
  // reader who only remembers what the thing does. The result row clamps it.
  const termEntries: SearchEntry[] = terms.map((term) => ({
    type: "term",
    title: term.title,
    // Plain text: it is what gets matched. The generator adds typeset markup
    // for the rows whose first line has math (`definitionPreview`).
    description: plainMath(term.definition),
    href: `/glossary#${term.id}`,
    pillar: term.pillar,
    // Ranking only, never rendered. See `linkCount` in ./types.ts for the tie
    // it settles and why alphabetical order was the wrong answer to it.
    linkCount: termLinkCounts[term.id] ?? 0,
  }));

  // Track landing pages. Six entries, and the reason they exist is narrow and
  // real: typing a subject name — "hardware", "mechanics", "software" —
  // returned lessons *about* that subject and never the section itself, so the
  // one query a disoriented newcomer is most likely to type was the one query
  // that could not take them to the obvious place. `PILLAR_HREF` is the route
  // table for exactly this, guarded against the design-system table by
  // `src/lib/design/__tests__/pillars.test.ts`.
  const trackEntries: SearchEntry[] = pillars.map((pillar) => ({
    type: "track",
    title: pillar.title,
    description: pillar.description,
    href: PILLAR_HREF[pillar.slug],
    pillar: pillar.slug,
  }));

  // The site's own pages, under the names the nav and footer give them.
  const pageEntries: SearchEntry[] = [
    ...FOOTER_REFERENCE_ITEMS,
    ...OTHER_PAGES,
  ].map((item) => ({
    type: "page",
    title: item.label,
    description: navDescription(item, problems.length),
    href: item.href,
  }));

  const currentEntries: SearchEntry[] = current.map((entry) => {
    const [year, month] = entry.date.split("-");
    return {
      type: "current",
      title: entry.title,
      // Short on purpose: every byte of this file is downloaded on first search.
      description: `${MONTHS[Number(month) - 1]} ${year}, ${entry.category}`,
      href: `/current-quantum#${entry.slug}`,
    };
  });

  return [
    ...termEntries,
    ...lessonEntries,
    ...problemEntries,
    ...SIMULATOR_ENTRIES,
    ...courseEntries,
    ...trackEntries,
    ...pageEntries,
    ...currentEntries,
  ].map((entry) => {
    const alsoKnownAs = ALSO_KNOWN_AS[entry.href];
    return alsoKnownAs ? { ...entry, alsoKnownAs } : entry;
  });
}
