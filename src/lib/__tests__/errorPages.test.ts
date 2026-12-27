import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import LessonsError from "@/app/lessons/error";
import ProblemsError from "@/app/problems/error";
import SimulatorsError from "@/app/simulators/error";

/**
 * Each segment's error page also covers that segment's list. A "back to the
 * list" link there would point at the current URL and do nothing, because Next
 * clears an error only when the pathname changes.
 */

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

const BOUNDARIES = [
  ["/lessons", LessonsError],
  ["/problems", ProblemsError],
  ["/simulators", SimulatorsError],
] as const;

const hrefs = (html: string) => [...html.matchAll(/href="([^"]*)"/g)].map((match) => match[1]);

describe("segment error pages", () => {
  for (const [list, Boundary] of BOUNDARIES) {
    const render = () =>
      renderToStaticMarkup(createElement(Boundary, { error: new Error("x"), retry: () => {} }));

    it(`${list}: links home when the list itself failed`, () => {
      pathname = list;
      expect(hrefs(render())).toContain("/");
      expect(hrefs(render())).not.toContain(list);
      expect(render()).toContain("The list of");
    });

    it(`${list}: links back to the list from a page under it`, () => {
      pathname = `${list}/x`;
      expect(hrefs(render())).toContain(list);
    });
  }
});
