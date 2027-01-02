export type NavItem = {
  label: string;
  href: string;
  /**
   * Rendered copy. `{problems}` is substituted with the size of the problem
   * corpus by `navDescription` below — never read this field directly at a
   * surface that shows it to a reader.
   */
  description: string;
};

/** The token `navDescription` replaces. Exported so a test can assert no
 *  surface renders it raw. */
export const PROBLEM_COUNT_TOKEN = "{problems}";

/**
 * The copy for one nav item, with the problem corpus's size filled in.
 *
 * The count is passed in rather than imported: it is counted from
 * `problemMeta.generated.ts`, and this module is imported by `Navbar`, a
 * client component on every page, which must not reach that file.
 */
export function navDescription(item: NavItem, problemCount: number): string {
  return item.description.replaceAll(PROBLEM_COUNT_TOKEN, String(problemCount));
}

/**
 * Where "Start learning" goes, on the pages that offer it.
 *
 * A lesson, not `/learn`: it has no prerequisites and needs no math
 * background, so it starts teaching instead of offering another list.
 * `src/lib/search/__tests__/index.test.ts` checks that the route exists.
 */
/** The lesson's own slug, as `src/content/lessons` spells it, so a server
 *  caller can look up its metadata (`getLessonMeta`). This module is imported
 *  by client components, so it must never import a content registry. */
export const START_LEARNING_SLUG = "quantum-computing/qubits-and-quantum-states/what-is-a-qubit";

export const START_LEARNING_HREF = `/lessons/${START_LEARNING_SLUG}`;

// The brand links home, so there is no "Home" item. The six track pages are
// grouped under "Tracks" (`TRACK_NAV_ITEMS`).
export const NAV_ITEMS: NavItem[] = [
  {
    label: "Learn",
    href: "/learn",
    // The page is headed "Courses" and lists all of them, so the line under
    // "Learn" says so.
    description: "Every course, in order, from school algebra to research.",
  },
  {
    label: "Simulators",
    href: "/simulators",
    // Was "Interactive tools for building intuition about quantum states",
    // which said nothing a reader could not guess from the label and repeated
    // /simulators' own metadata description ("Interactive quantum simulators
    // for building intuition about qubits and circuits") almost word for word.
    // "Building intuition about" was doing filler duty in two files at once.
    //
    // No count. It was spelled out ("Fifteen simulators") because
    // `SIMULATOR_COUNT` derives itself by building the search index, and this
    // module is imported by `Navbar`, a client component in the root layout,
    // so importing it here would drag `lib/search` into every page's bundle.
    // A token like `{problems}` would need the count passed through `Navbar`
    // and `app/not-found.tsx` as well; the sentence reads fine without a
    // number, and the count is on the page it links to. Every surface that
    // does state it derives it (`SITE_DESCRIPTION` in `lib/structuredData.ts`,
    // `/simulators`), pinned by `lib/__tests__/problemCount.test.ts`.
    description: "Each one computes its numbers in your browser.",
  },
  {
    // "Map" alone named nothing a first-time visitor could act on — a map of
    // what? The destination calls itself "The concept map" in its `<h1>` and
    // "Concept Map" in its metadata title, so the label was a truncation of
    // the page's own name rather than a shorter synonym for it. Restored to
    // the name the page uses. It only fits because this item now lives in the
    // Reference panel rather than the flat bar (see REFERENCE_NAV_ITEMS).
    label: "Concept map",
    href: "/map",
    // Was "An interactive map of how key concepts depend on each other."
    // Not "every concept on the site": the map does not reach every lesson.
    description: "How the core ideas depend on each other, and what to learn before each one.",
  },
  {
    label: "Glossary",
    href: "/glossary",
    description: "Every term in alphabetical order, each linked to the lesson that covers it.",
  },
  {
    label: "Problems",
    href: "/problems",
    // Was "Practice problems and quizzes to check your understanding", which
    // was boilerplate *and* wrong: there are no quizzes on this site.
    //
    // The count is derived, not typed. It read "549" against a corpus of 556,
    // and this one string is not a footnote: `Navbar` renders it as the native
    // `title` tooltip on the desktop "Problems" link (so on every page), as
    // visible copy in the mobile menu, and `app/not-found.tsx` prints it in the
    // served 404.
    //
    // `{problems}` rather than an interpolated constant: the only derivation
    // of this figure is `PROBLEM_COUNT` in `lib/structuredData.ts`, which
    // counts the generated problem-meta array and therefore cannot be
    // imported from a module `Navbar` reaches. See `navDescription` above for
    // how the number gets here. The unlike case is `SIMULATOR_COUNT`, which
    // genuinely has no server-side source either.
    description: `${PROBLEM_COUNT_TOKEN} problems, checked on the spot, with a worked solution after.`,
  },
  {
    label: "Review",
    href: "/review",
    description: "Problems you’ve answered, brought back after a day, then a few days, then weeks, so they stick.",
  },
  {
    label: "Your progress",
    href: "/progress",
    description: "Your week, the lessons you’ve finished, and a copy of your work to keep.",
  },
  {
    label: "Practice",
    href: "/practice",
    description: "Five problems from the lessons you’ve finished, mixed by topic.",
  },
  {
    label: "Current Quantum",
    href: "/current-quantum",
    description: "Recent developments in quantum computing and physics, linked back to the lessons.",
  },
  {
    label: "About",
    href: "/about",
    description: "Who makes StudyQuantum, who it is for, and how you can use the lessons.",
  },
];

/** Pulls the `NAV_ITEMS` entry for a route. Throws rather than returning
 *  `undefined` so a mistyped href in a grouping below is a module-load error
 *  at the first import, not a silently missing link in the header. */
function navItem(href: string): NavItem {
  const item = NAV_ITEMS.find((entry) => entry.href === href);
  if (!item) throw new Error(`No NAV_ITEMS entry for ${href}`);
  return item;
}

/**
 * The "Reference" menu. Both this group and the flat one below are looked up
 * in `NAV_ITEMS` by href, so each route and its copy are written down once,
 * and `navGrouping.test.ts` checks that the two cover it exactly.
 */
export const REFERENCE_NAV_ITEMS: NavItem[] = [
  navItem("/progress"),
  navItem("/review"),
  navItem("/practice"),
  navItem("/map"),
  navItem("/glossary"),
  navItem("/current-quantum"),
];

/** The plain links, in bar order. `Navbar` puts "Tracks" after the first and
 *  "Reference" before the last. */
export const PRIMARY_NAV_ITEMS: NavItem[] = [
  navItem("/learn"),
  navItem("/simulators"),
  navItem("/problems"),
  navItem("/about"),
];

/**
 * The footer's "Site" list: the nav's own items plus `/lessons`.
 *
 * `/lessons` is the complete, filterable index of all 219 authored lessons and
 * it appeared in neither the nav nor the footer — reachable only from two
 * spots on `/learn`, which is a lot of site to hide the list of everything on
 * it behind. It stays out of `NAV_ITEMS` deliberately: the top bar already
 * carries "Learn", and a bar with both would be asking a first-time visitor to
 * tell "Learn" from "All lessons" off two labels, which is the exact
 * redundancy that moved the six track pages into a dropdown. The footer is
 * where a reader who has scrolled past everything goes looking for an index,
 * so that is where the index belongs.
 */
export const FOOTER_REFERENCE_ITEMS: NavItem[] = [
  NAV_ITEMS[0],
  {
    label: "All lessons",
    href: "/lessons",
    description: "Every authored lesson, grouped by track and filterable by difficulty.",
  },
  {
    label: "Where should I start?",
    href: "/start",
    description: "Four questions and two problems, then a lesson to begin with.",
  },
  ...NAV_ITEMS.slice(1),
];

/**
 * The six pillar/track pages, grouped under one "Tracks" nav dropdown, in
 * curriculum order (see `PILLAR_ORDER` in `src/lib/design/pillars.ts`).
 *
 * The descriptions below are the **short form** of `PILLARS[].description` in
 * `src/lib/content/curriculum.ts`, and that is a deliberate relationship
 * rather than an accident of two people writing the same blurb twice. Saying
 * so is the point: they were near-duplicates, each slightly different and
 * slightly worse than the curriculum's own, with nothing recording which was
 * canonical, which is how two parallel blurb sets drift.
 *
 * The nav does not read `curriculum.ts` directly, and must not: this module is
 * imported by `Navbar`, a client component on every page, and
 * `curriculum.ts` is a 12KB-gzip data module with its own client budget. One
 * line of nav copy is not worth putting the whole curriculum in every bundle.
 * So the rule is: keep each line below a strict abbreviation of the
 * corresponding `PILLARS` entry, and when that entry changes, shorten it again
 * here.
 */
export const TRACK_NAV_ITEMS: NavItem[] = [
  {
    label: "Mechanics",
    href: "/mechanics",
    description: "The mathematical and physical foundations of quantum theory.",
  },
  {
    label: "Computing",
    href: "/computing",
    description: "Qubits, gates, circuits, and the algorithms that use them.",
  },
  {
    label: "Hardware",
    href: "/hardware",
    description: "How qubits are physically built, controlled, and scaled.",
  },
  {
    label: "Software",
    href: "/software",
    description: "The simulators, compilers and software kits behind quantum programs.",
  },
  {
    label: "Mastery",
    href: "/mastery",
    description: "Graduate-level rigor: spectral theory, quantum information theory, and advanced algorithms.",
  },
  {
    label: "Apex",
    href: "/apex",
    description: "Research-depth algorithms, fault tolerance, and complexity theory.",
  },
];
