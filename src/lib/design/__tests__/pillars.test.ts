import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readGlobalsCss } from "./cssTokens";
import { PILLARS } from "@/lib/content/curriculum";
import { TRACK_NAV_ITEMS } from "@/lib/nav";
import { PILLAR_ORDER, PILLAR_VISUALS } from "@/lib/design/pillars";

/**
 * The six tracks. Each has a name and a route and no color of its own; these
 * tests keep the routes in step with the curriculum, the navigation and search.
 */

const GLOBALS_CSS = readGlobalsCss();

describe("tracks", () => {
  it("covers exactly the pillars the curriculum defines", () => {
    const curriculumSlugs = PILLARS.map((pillar) => pillar.slug).sort();
    expect(Object.keys(PILLAR_VISUALS).sort()).toEqual(curriculumSlugs);
    expect([...PILLAR_ORDER].sort()).toEqual(curriculumSlugs);
  });

  it("orders pillars foundational-first and terminates at Apex", () => {
    expect(PILLAR_ORDER[0]).toBe("quantum-mechanics");
    expect(PILLAR_ORDER[PILLAR_ORDER.length - 1]).toBe("apex");
  });

  it("routes every pillar to a distinct absolute path", () => {
    const routes = PILLAR_ORDER.map((pillar) => PILLAR_VISUALS[pillar].route);
    for (const route of routes) expect(route.startsWith("/")).toBe(true);
    expect(new Set(routes).size).toBe(routes.length);
  });

  it("has a real App Router page behind every pillar route", () => {
    // A route declared in the table but not backed by a page file is a dead
    // link that neither `tsc` nor `next build` would flag.
    const appDir = path.resolve(import.meta.dirname, "../../../app");
    for (const pillar of PILLAR_ORDER) {
      const route = PILLAR_VISUALS[pillar].route;
      const pagePath = path.join(appDir, route.replace(/^\//, ""), "page.tsx");
      expect(existsSync(pagePath), `${pillar}: no page at ${route} (${pagePath})`).toBe(true);
    }
  });

  it("lists every pillar route in the Tracks navigation", () => {
    const navHrefs = new Set(TRACK_NAV_ITEMS.map((item) => item.href));
    for (const pillar of PILLAR_ORDER) {
      const route = PILLAR_VISUALS[pillar].route;
      expect(navHrefs.has(route), `${pillar} (${route}) is missing from TRACK_NAV_ITEMS`).toBe(true);
    }
  });

  it("agrees with the search index's own pillar-route map", () => {
    // `src/lib/search/index.ts` cannot import the pillar table: the
    // search-index generator loads that module under plain Node, which
    // resolves neither the `@/...` alias nor extension-less specifiers. It
    // restates the routes, and this keeps the restatement honest.
    const source = readFileSync(path.resolve(import.meta.dirname, "../../search/index.ts"), "utf8");
    const block = source.match(/const PILLAR_HREF: Record<Pillar, string> = \{([^}]*)\}/);
    expect(block, "PILLAR_HREF not found in src/lib/search/index.ts").not.toBeNull();

    const routes = new Map<string, string>();
    for (const entry of block![1].matchAll(/"?([\w-]+)"?:\s*"([^"]+)"/g)) {
      routes.set(entry[1], entry[2]);
    }

    expect([...routes.keys()].sort()).toEqual(Object.keys(PILLAR_VISUALS).sort());
    for (const [pillar, visual] of Object.entries(PILLAR_VISUALS)) {
      expect(routes.get(pillar), `search index routes ${pillar} wrongly`).toBe(visual.route);
    }
  });

  it("orders the Tracks navigation by curriculum depth", () => {
    const routeToDepth = new Map(
      PILLAR_ORDER.map((pillar, depth) => [PILLAR_VISUALS[pillar].route, depth]),
    );
    const depths = TRACK_NAV_ITEMS.map((item) => routeToDepth.get(item.href)).filter(
      (depth): depth is number => depth !== undefined,
    );
    expect(depths).toEqual([...depths].sort((a, b) => a - b));
  });

  it("gives no track a color of its own", () => {
    expect(GLOBALS_CSS).not.toMatch(/data-pillar|--pillar-[\w-]+\s*:/);

    // The old utility names stay as aliases until their last use is gone. Each
    // must resolve to a neutral, so none can turn back into a track color.
    const aliases = [...GLOBALS_CSS.matchAll(/--color-pillar[\w-]*:\s*([^;]+);/g)].map((m) => m[1].trim());
    for (const value of aliases) {
      expect(["var(--ink)", "var(--ink-2)", "var(--rule)", "transparent"]).toContain(value);
    }
  });
});
