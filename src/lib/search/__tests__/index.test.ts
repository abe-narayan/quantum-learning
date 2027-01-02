import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Course, LessonMetaWithSlug } from "@/lib/content/types";
import type { ProblemMeta } from "@/lib/problems/types";
import { GLOSSARY_TERMS, type GlossaryTerm } from "@/lib/content/glossary";
import { plainMath } from "@/lib/content/plainMath";
import { START_LEARNING_HREF } from "@/lib/nav";
import { buildSearchIndex } from "../index";
import { unpackIndex, type PackedIndex } from "../pack";
import { packIndex } from "../packIndex";
import type { SearchEntry } from "../types";

const COURSES: Course[] = [
  {
    slug: "qubits-and-quantum-states",
    pillar: "quantum-computing",
    title: "Qubits and Quantum States",
    description: "The first course.",
    difficulty: "foundational",
    estimatedHours: 6,
    prerequisites: [],
    modules: [{ slug: "intro", title: "Intro" }],
  },
];

const LESSONS: LessonMetaWithSlug[] = [
  {
    slug: "quantum-computing/qubits-and-quantum-states/what-is-a-qubit",
    title: "What Is a Qubit?",
    description: "The first lesson.",
    course: "qubits-and-quantum-states",
    module: "intro",
    order: 1,
    difficulty: "foundational",
    estimatedMinutes: 20,
    prerequisites: [],
    objectives: ["Know what a qubit is."],
  },
];

const PROBLEMS = [
  {
    slug: "qubit-basics-1",
    title: "Qubit Basics",
    course: "qubits-and-quantum-states",
    difficulty: "beginner",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["qubit", "superposition"],
  },
] as unknown as ProblemMeta[];

// A real entry rather than a hand-written literal: `GlossaryTerm` gains
// fields as the glossary grows (`level`, `relatedIds`, …), and a fixture that
// restates its shape would break on every one of those without saying
// anything true about search. Only `id`/`title`/`definition`/`pillar` are
// read here, and those are stable.
const TERMS: GlossaryTerm[] = [GLOSSARY_TERMS[0]];

describe("buildSearchIndex", () => {
  const index = buildSearchIndex(LESSONS, PROBLEMS, COURSES, TERMS);

  function find(type: SearchEntry["type"]) {
    const entry = index.find((candidate) => candidate.type === type);
    if (!entry) throw new Error(`no ${type} entry produced`);
    return entry;
  }

  it("gives every entry a non-empty title, description and href", () => {
    expect(index.length).toBeGreaterThan(0);
    for (const entry of index) {
      expect(entry.title.trim()).not.toBe("");
      expect(entry.description.trim()).not.toBe("");
      expect(entry.href.startsWith("/")).toBe(true);
    }
  });

  it("labels a lesson with the course it lives in, so two same-named lessons are distinguishable", () => {
    const lesson = find("lesson");
    expect(lesson.course).toBe("Qubits and Quantum States");
    expect(lesson.pillar).toBe("quantum-computing");
    expect(lesson.href).toBe(`/lessons/${LESSONS[0].slug}`);
  });

  it("labels a problem with its course too", () => {
    const problem = find("problem");
    expect(problem.course).toBe("Qubits and Quantum States");
    expect(problem.href).toBe("/problems/qubit-basics-1");
  });

  it("points a course entry at its own page, never at the pillar landing page", () => {
    const course = find("course");
    expect(course.href).toBe("/courses/qubits-and-quantum-states");
  });

  it("leaves `course` unset for entries that don't belong to one", () => {
    expect(find("simulator").course).toBeUndefined();
    expect(find("course").course).toBeUndefined();
  });
});

describe("glossary terms in the index", () => {
  it("points a term at its `/glossary#<id>` anchor, carrying the full definition", () => {
    const index = buildSearchIndex(LESSONS, PROBLEMS, COURSES, TERMS);
    const term = index.find((entry) => entry.type === "term");
    expect(term).toEqual({
      type: "term",
      title: TERMS[0].title,
      // Plain text: a row is matched and shown as characters, never TeX source.
      description: plainMath(TERMS[0].definition),
      href: `/glossary#${TERMS[0].id}`,
      pillar: TERMS[0].pillar,
      // 0 because this call passes no link counts. The field is a ranking
      // weight the generator fills from the real corpus (see `linkCount` in
      // ../types.ts); asserted rather than ignored so that adding another
      // invisible field to a term entry has to be a deliberate edit here.
      linkCount: 0,
    });
  });
});

describe("what orders and widens the index", () => {
  it("lists lessons in teaching order, and marks the harder ones", () => {
    const course = { ...COURSES[0], modules: [{ slug: "intro", title: "Intro" }, { slug: "next", title: "Next" }] };
    const later = { ...LESSONS[0], slug: "a-later-lesson", module: "next", difficulty: "advanced" as const };
    const lessons = buildSearchIndex([later, LESSONS[0]], [], [course], []).filter((entry) => entry.type === "lesson");
    expect(lessons.map((entry) => [entry.href, entry.level])).toEqual([
      [`/lessons/${LESSONS[0].slug}`, undefined],
      ["/lessons/a-later-lesson", 2],
    ]);
  });

  it("carries the other names of a page", () => {
    const page = buildSearchIndex([], [], COURSES, []).find((entry) => entry.href === "/about");
    expect(page?.alsoKnownAs).toContain("who made this");
  });
});

describe("the stored form of the index", () => {
  it("gives back every entry it was handed", () => {
    const lessons = [
      { ...LESSONS[0], keywords: "born-rule superposition" },
      { ...LESSONS[0], slug: "quantum-computing/qubits-and-quantum-states/not-its-title" },
    ];
    const index = buildSearchIndex(lessons, PROBLEMS, COURSES, TERMS);
    const stored = JSON.parse(JSON.stringify(packIndex(index))) as PackedIndex;
    expect(stored.entries.lesson?.map((row) => row.h)).toEqual([
      undefined, // the title spells it
      "quantum-computing/qubits-and-quantum-states/not-its-title",
    ]);
    expect(unpackIndex(stored)).toEqual(
      // A link count of zero is left out.
      index.map((entry) => {
        const stored = { ...entry };
        if (!stored.linkCount) delete stored.linkCount;
        return stored;
      })
    );
  });

  it("stores a lesson keyword only when its title and description lack it", () => {
    const lessons = [{ ...LESSONS[0], keywords: "born-rule lesson qubit" }];
    const [lesson] = buildSearchIndex(lessons, [], COURSES, []).filter((entry) => entry.type === "lesson");
    expect(lesson.keywords).toBe("born-rule");
  });

  it("stores a word once when a longer keyword of the lesson holds it", () => {
    const lessons = [{ ...LESSONS[0], keywords: "bloch bloch-sphere spheres" }];
    const [lesson] = buildSearchIndex(lessons, [], COURSES, []).filter((entry) => entry.type === "lesson");
    expect(lesson.keywords).toBe("bloch-sphere spheres");
  });
});

describe("the generated search index", () => {
  // Read rather than rebuilt: this is the file the browser actually fetches.
  async function readGeneratedIndex(): Promise<SearchEntry[]> {
    const raw = await readFile(path.join(process.cwd(), "public/search-index.json"), "utf8");
    return unpackIndex(JSON.parse(raw) as PackedIndex);
  }

  it("contains a real entry for the navbar's 'Start learning' target", async () => {
    // The site's most-clicked button hardcodes one lesson route
    // (START_LEARNING_HREF in src/lib/nav.ts). If that lesson is ever moved
    // or renamed, this fails instead of the button shipping a 404.
    const entries = await readGeneratedIndex();
    const match = entries.find((entry) => entry.href === START_LEARNING_HREF);
    expect(match, `no lesson at ${START_LEARNING_HREF}`).toBeDefined();
    expect(match?.type).toBe("lesson");
  });

  it("carries every glossary term, so a bare one-word query can be answered", async () => {
    // The whole point of the glossary being in search: a newcomer's most
    // common query is a word, not a lesson title. If the checked-in index
    // ever regenerates without them, this fails loudly.
    const entries = await readGeneratedIndex();
    const termEntries = entries.filter((entry) => entry.type === "term");
    expect(termEntries.length).toBeGreaterThan(100);

    // Asserted as a subset rather than an exact match with GLOSSARY_TERMS:
    // the glossary grows independently of when this artifact was last
    // regenerated (`predev`/`prebuild`/`pretest` do it), and a *newer*
    // glossary than the checked-in index is a stale artifact, not a bug in
    // the index. A term href that points at no real entry is a bug, and is
    // what this checks.
    const realIds = new Set(GLOSSARY_TERMS.map((term) => term.id));
    for (const entry of termEntries) {
      const id = entry.href.replace("/glossary#", "");
      expect(realIds.has(id), `search index points at unknown glossary id "${id}"`).toBe(true);
    }
  });

  it("holds every page of the site a visitor may ask for", async () => {
    const hrefs = new Set((await readGeneratedIndex()).map((entry) => entry.href));
    const files = readdirSync("src/app", { recursive: true, encoding: "utf8" });
    const routes = files
      .filter((file) => path.basename(file) === "page.tsx")
      .map((file) => `/${path.dirname(file).split(path.sep).join("/")}`)
      // One page for many entries, or a page that nobody looks up: the homepage,
      // the results page itself, an address from an email, the one question an
      // ad opens (it is in the first lesson), and the account page, which a site
      // without accounts does not have.
      .filter((route) => !/[[(]/.test(route) && !/^\/(\.|search|try|account.*|email.*)$/.test(route));
    expect(routes.length).toBeGreaterThan(20);
    expect(routes.filter((route) => !hrefs.has(route))).toEqual([]);
  });

  it("has no duplicate hrefs within a kind", async () => {
    const entries = await readGeneratedIndex();
    const seen = new Set<string>();
    for (const entry of entries) {
      const key = `${entry.type}::${entry.href}`;
      expect(seen.has(key), `duplicate ${key}`).toBe(false);
      seen.add(key);
    }
  });
});
