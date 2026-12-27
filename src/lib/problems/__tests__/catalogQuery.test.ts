import { describe, expect, it } from "vitest";
import {
  NO_FILTERS,
  PAGE_SIZE,
  catalogSearch,
  groupByCourse,
  matchesFilters,
  parseCatalogSearch,
} from "../catalogQuery";
import type { ProblemMeta } from "../types";
import { getCourse } from "@/lib/content/curriculum";

const apexNumeric: ProblemMeta = {
  slug: "x",
  title: "X",
  course: "algorithmic-frontiers",
  difficulty: "master",
  estimatedMinutes: 5,
  problemType: "numeric",
  tags: [],
};

describe("parseCatalogSearch", () => {
  it("reads ?track=apex, the link that used to be ignored", () => {
    expect(parseCatalogSearch("?track=apex").filters).toEqual({ ...NO_FILTERS, pillar: "apex" });
  });

  it("reads the filters, the search and the number of rows shown", () => {
    expect(parseCatalogSearch("?track=quantum-hardware&difficulty=advanced&type=numeric&q=ket+vector&show=144")).toEqual({
      filters: { pillar: "quantum-hardware", difficulty: "advanced", type: "numeric", query: "ket vector", course: "" },
      shown: 144,
    });
  });

  it("ignores values it does not know", () => {
    expect(parseCatalogSearch("?track=nope&difficulty=&type=essay&q=&show=-3")).toEqual({
      filters: NO_FILTERS,
      shown: PAGE_SIZE,
    });
    expect(parseCatalogSearch("?show=abc").shown).toBe(PAGE_SIZE);
    expect(parseCatalogSearch("")).toEqual({ filters: NO_FILTERS, shown: PAGE_SIZE });
  });
});

describe("catalogSearch", () => {
  it("round-trips through parseCatalogSearch", () => {
    const state = {
      filters: {
        pillar: "apex",
        difficulty: "master",
        type: "conceptual",
        query: "|+⟩ & x=2 ",
        course: "algorithmic-frontiers",
      } as const,
      shown: PAGE_SIZE * 3,
    };
    expect(parseCatalogSearch(catalogSearch("", state))).toEqual(state);
  });

  it("leaves the default view with a clean address", () => {
    expect(catalogSearch("?track=apex&show=96", { filters: NO_FILTERS, shown: PAGE_SIZE })).toBe("");
  });

  it("keeps parameters it does not own", () => {
    expect(catalogSearch("?utm_source=x&track=apex", { filters: NO_FILTERS, shown: PAGE_SIZE })).toBe("?utm_source=x");
  });
});

const apexPillar = getCourse(apexNumeric.course)?.pillar;

describe("matchesFilters", () => {
  it("matches the track through the problem's course", () => {
    expect(matchesFilters(apexNumeric, { ...NO_FILTERS, pillar: "apex" }, apexPillar)).toBe(true);
    expect(matchesFilters(apexNumeric, { ...NO_FILTERS, pillar: "quantum-hardware" }, apexPillar)).toBe(false);
  });

  it("keeps one course's problems when a course page links to the list", () => {
    const { filters } = parseCatalogSearch("?course=algorithmic-frontiers");
    expect(matchesFilters(apexNumeric, filters, apexPillar)).toBe(true);
    expect(matchesFilters({ ...apexNumeric, course: "other" }, filters, apexPillar)).toBe(false);
  });

  it("applies difficulty and type", () => {
    expect(matchesFilters(apexNumeric, { ...NO_FILTERS, difficulty: "beginner" }, apexPillar)).toBe(false);
    expect(matchesFilters(apexNumeric, { ...NO_FILTERS, type: "conceptual" }, apexPillar)).toBe(false);
  });

  it("searches the title, tags and lesson name, whatever the punctuation or word order", () => {
    const problem: ProblemMeta = {
      ...apexNumeric,
      title: "Bob’s Cauchy–Schwarz Bound",
      lesson: "quantum-computing/protocols/quantum-teleportation",
      tags: ["born-rule"],
    };
    const found = (query: string) => matchesFilters(problem, { ...NO_FILTERS, query }, apexPillar);
    expect(found("bob's cauchy-schwarz")).toBe(true);
    expect(found("  bound BOB ")).toBe(true);
    expect(found("teleportation born rule")).toBe(true);
    expect(found("teleportation grover")).toBe(false);
    expect(found("protocols")).toBe(false);
  });

  it("finds accented names and kets however they are typed", () => {
    const problem: ProblemMeta = { ...apexNumeric, title: "Schrödinger evolution of |+⟩ and |1⟩", tags: ["schrodinger"] };
    for (const query of ["Schrödinger", "schrodinger", "|+>", "|1>", "|+⟩"]) {
      expect(matchesFilters(problem, { ...NO_FILTERS, query }, apexPillar), query).toBe(true);
    }
  });
});

describe("groupByCourse", () => {
  const list = ["a", "a", "b", "c", "c"].map((course, i) => ({ ...apexNumeric, slug: `p${i}`, course }));
  const slugs = (n: number) => groupByCourse(list.slice(0, n)).flatMap((g) => g.problems.map((p) => p.slug));

  it("starts a group at each new course and keeps the order", () => {
    expect(groupByCourse(list).map((g) => [g.course, g.problems.length])).toEqual([
      ["a", 2],
      ["b", 1],
      ["c", 2],
    ]);
  });

  it("only adds rows at the end when more are shown", () => {
    expect(slugs(5).slice(0, 3)).toEqual(slugs(3));
    expect(groupByCourse([])).toEqual([]);
  });
});
