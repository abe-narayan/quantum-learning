import { describe, expect, it } from "vitest";
import { listContextFrom, nextFromList, parseListContext, slugFromProblemHref } from "../listContext";

const items = [
  { slug: "a", title: "A" },
  { slug: "b", title: "B" },
  { slug: "c", title: "C" },
];

describe("next problem within the list the reader came from", () => {
  it("offers the neighbour in the filtered list", () => {
    const context = listContextFrom(items, "a", "?track=apex");
    expect(nextFromList(context, "a")).toEqual({ next: items[1], listHref: "/problems?track=apex" });
  });

  it("carries on after the reader follows it, and still works after Back", () => {
    let context = listContextFrom(items, "a", "");
    context = { ...context, trail: [...context.trail, "b"] };
    expect(nextFromList(context, "b")?.next).toEqual(items[2]);
    expect(nextFromList(context, "a")?.next).toEqual(items[1]);
  });

  it("says nothing about a problem the reader reached some other way", () => {
    const context = listContextFrom(items, "a", "");
    expect(nextFromList(context, "c")).toBeNull();
    expect(nextFromList(context, "zzz")).toBeNull();
    expect(nextFromList(null, "a")).toBeNull();
  });

  it("has no next at the end of the list, but keeps the way back", () => {
    const context = listContextFrom(items, "c", "?type=numeric");
    expect(nextFromList(context, "c")).toEqual({
      previous: items[1],
      next: undefined,
      listHref: "/problems?type=numeric",
    });
  });

  it("survives broken or foreign storage", () => {
    expect(parseListContext(null)).toBeNull();
    expect(parseListContext("{")).toBeNull();
    expect(parseListContext("[1]")).toBeNull();
    expect(parseListContext(JSON.stringify({ query: "", items: "no", trail: [] }))).toBeNull();
    const context = listContextFrom(items, "a", "");
    expect(parseListContext(JSON.stringify(context))).toEqual(context);
  });

  it("reads the slug out of a problem link and nothing else", () => {
    expect(slugFromProblemHref("/problems/born-rule")).toBe("born-rule");
    expect(slugFromProblemHref("/problems")).toBeNull();
    expect(slugFromProblemHref("/lessons/a/b")).toBeNull();
    expect(slugFromProblemHref(null)).toBeNull();
  });
});
