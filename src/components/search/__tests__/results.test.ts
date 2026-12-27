import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { buildWebSiteSchema, BASE_URL } from "@/lib/structuredData";
import { loadEngine, type Engine } from "../engine";
import { SearchResults } from "../SearchResults";
import { useResults } from "../useResults";
import { firstResults, noticeText, searchHref, statusText, totalOf } from "../resultText";

/*
 * What the overlay, /search and the homepage field share, asked of the real
 * committed index.
 */

let engine: Engine;

beforeAll(async () => {
  const file = readFileSync(path.join(process.cwd(), "public/search-index.json"), "utf8");
  vi.stubGlobal("fetch", async () => new Response(file));
  engine = await loadEngine();
});
afterAll(() => vi.unstubAllGlobals());

const answer = (query: string, exact = false) => {
  const ranked = engine.search(query, exact);
  const readings = ranked.interpretedAs ? engine.readings(query, ranked.interpretedAs) : [];
  return { ranked, readings, notice: noticeText(ranked, readings) };
};

describe("the address of a results page", () => {
  it("carries the query, trimmed and encoded", () => {
    expect(searchHref("  bell state ")).toBe("/search?q=bell%20state");
    expect(searchHref("a&b=c#d")).toBe("/search?q=a%26b%3Dc%23d");
    expect(searchHref("qbit", true)).toBe("/search?q=qbit&exact=1");
    expect(searchHref("   ")).toBe("/search");
  });

  it("is what the site's structured data offers to a search engine", () => {
    expect(buildWebSiteSchema().potentialAction).toMatchObject({
      "@type": "SearchAction",
      target: { urlTemplate: `${BASE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    });
  });
});

describe("what the reader is told", () => {
  it("says which word was read as what", () => {
    const { ranked, readings, notice } = answer("entaglement");
    expect(ranked.how).toBe("corrected");
    expect(readings).toEqual([["entaglement", "entanglement"]]);
    expect(notice).toBe("“entaglement” was read as “entanglement”.");
  });

  it("finds only the words as typed when asked to", () => {
    expect(answer("entaglement", true).ranked.groups).toEqual([]);
    const { ranked, notice } = answer("entanglement", true);
    expect(totalOf(ranked.groups)).toBeGreaterThan(20);
    expect(notice).toBeNull();
  });

  it("names the words that no first result has", () => {
    expect(
      noticeText(
        { groups: answer("qubit").ranked.groups, interpretedAs: null, how: "partial", missing: ["a", "b", "c"] },
        [],
      ),
    ).toBe("No page has all of these words. The first results don’t have “a”, “b” or “c”.");
  });

  it("says nothing extra about a plain answer, or about a question cut to its subject", () => {
    expect(answer("qubit").notice).toBeNull();
    const question = answer("what is a qubit");
    expect(question.readings).toEqual([]);
    expect(question.notice).toBeNull();
  });

  it("counts the results, and has other words for loading, failure and none", () => {
    const { ranked } = answer("qubit");
    expect(statusText("qubit", "ready", ranked)).toBe(`${totalOf(ranked.groups)} results for “qubit”`);
    expect(statusText("qubit", "loading", null)).toBe("Loading the search index");
    expect(statusText("qubit", "error", null)).toBe("The search index didn’t load.");
    expect(statusText("xqzvw", "ready", answer("xqzvw").ranked)).toBe("No results for “xqzvw”");
    expect(statusText("  ", "ready", null)).toBe("");
  });
});

describe("what the overlay and /search both draw", () => {
  const search = () => ({ engine, failed: false, retry() {} });

  function Drawn({ query }: { query: string }) {
    const results = useResults(search(), query);
    const rest = { current: null };
    return createElement(SearchResults, {
      ...results,
      query,
      search: search(),
      bodyRef: rest,
      fieldRef: rest,
      onQuery() {},
      onExact() {},
      topEdge: () => 0,
      asideClass: "",
      keys: "",
    } satisfies ComponentProps<typeof SearchResults>);
  }

  it("gives two copies on one page no id in common", () => {
    const copy = () => createElement(Drawn, { query: "qubit" });
    const markup = renderToStaticMarkup(createElement("div", null, copy(), copy()));
    const ids = [...markup.matchAll(/ id="([^"]*)"/g)].map((match) => match[1]);
    expect(ids.length).toBeGreaterThan(20);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ends no sentence twice in what a screen reader is told", () => {
    function Spoken() {
      return createElement("p", null, useResults(search(), "entaglement").spoken);
    }
    const said = renderToStaticMarkup(createElement(Spoken));
    expect(said).toContain("was read as “entanglement”");
    expect(said).not.toContain("..");
  });
});

describe("the short list under the homepage field", () => {
  it("holds five results in page order, not all of one kind", () => {
    const { ranked } = answer("qubit");
    const five = firstResults(ranked.groups, 5);
    expect(five).toHaveLength(5);
    expect(new Set(five.map((entry) => entry.type)).size).toBeGreaterThan(2);
    const page = ranked.groups.flatMap((group) => group.matches.map((match) => match.entry));
    expect(five).toEqual(page.filter((entry) => five.includes(entry)));
    expect(five[0]).toBe(page[0]);
  });

  it("fills from one kind when there is no other", () => {
    const [terms] = answer("qubit").ranked.groups;
    expect(firstResults([terms], 5)).toHaveLength(5);
    expect(firstResults([], 5)).toEqual([]);
  });
});
