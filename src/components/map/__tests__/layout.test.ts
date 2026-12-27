import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import MapPage, { metadata } from "@/app/map/page";
import { CONCEPT_NODES, getPrerequisitePath } from "@/lib/content/concepts";
import { CANVAS, LABELS, layoutConceptMap } from "../layout";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));

const layout = layoutConceptMap();
const rows = layout.steps.flat();
const reading = rows.flat();
const rowOf = new Map(rows.flatMap((row, r) => row.map((id) => [id, r])));
const stepOf = new Map(layout.steps.flatMap((step, s) => step.flat().map((id) => [id, s])));

/** The narrowest canvas the drawing is shown on, and the widest. */
const WIDTHS = [CANVAS, 1296];
const center = (percent: number, width: number) => (percent / 100) * width;

describe("the concept map drawing", () => {
  it("places every concept once, below everything it needs", () => {
    expect([...reading].sort()).toEqual(CONCEPT_NODES.map((n) => n.id).sort());
    for (const node of CONCEPT_NODES) {
      for (const need of node.prerequisiteIds) {
        expect(stepOf.get(need)!, `${need} over ${node.id}`).toBeLessThan(stepOf.get(node.id)!);
      }
    }
  });

  it("opens on the concepts that need nothing, all of them and no others", () => {
    const roots = CONCEPT_NODES.filter((n) => n.prerequisiteIds.length === 0).map((n) => n.id);
    expect(layout.steps[0].flat().sort()).toEqual(roots.sort());
  });

  it("draws fewer lines without losing a single prerequisite", () => {
    const into = new Map(CONCEPT_NODES.map((n) => [n.id, [] as string[]]));
    for (const link of layout.links) into.get(link.to)!.push(link.from);
    const reach = (id: string): string[] => into.get(id)!.flatMap((from) => [from, ...reach(from)]);

    for (const node of CONCEPT_NODES) {
      const all = getPrerequisitePath(node.id).slice(0, -1).map((n) => n.id);
      expect(new Set(reach(node.id)), node.id).toEqual(new Set(all));
      // No drawn line is also implied by a longer drawn route.
      for (const from of into.get(node.id)!) {
        const longer = into.get(node.id)!.filter((other) => other !== from).flatMap(reach);
        expect(longer, `${from} to ${node.id}`).not.toContain(from);
      }
    }
  });

  // A name never leaves its own width, and a line is straight and upright while
  // it passes a row. It bends only between rows, where there are no names.
  it.each(WIDTHS)("runs no line through a name that is not one of its ends at %ipx", (width) => {
    for (const link of layout.links) {
      const at = `${link.from} to ${link.to}`;
      expect(link.route.map(([row]) => row), at).toEqual(
        Array.from({ length: rowOf.get(link.to)! - rowOf.get(link.from)! + 1 }, (_, i) => rowOf.get(link.from)! + i)
      );
      expect(link.route[0][1], at).toBe(layout.names[link.from].x);
      expect(link.route.at(-1)![1], at).toBe(layout.names[link.to].x);
      for (const [row, x] of link.route.slice(1, -1)) {
        for (const id of rows[row]) {
          const name = layout.names[id];
          const clear = Math.abs(center(x, width) - center(name.x, width)) - name.width / 2;
          expect(clear, `${at} behind ${id}`).toBeGreaterThanOrEqual(8);
        }
      }
    }
  });

  it.each(WIDTHS)("keeps names 8px apart, on the canvas and off the step labels at %ipx", (width) => {
    for (const row of rows) {
      let edge = LABELS - 20;
      for (const id of row) {
        const name = layout.names[id];
        expect(center(name.x, width) - name.width / 2 - edge, id).toBeGreaterThanOrEqual(8);
        edge = center(name.x, width) + name.width / 2;
      }
      expect(edge).toBeLessThanOrEqual(width);
    }
  });
});

describe("/map", () => {
  it("lists the concepts in the drawing's order, with their lessons", async () => {
    const page = renderToStaticMarkup(await MapPage());
    const drawn = [...page.matchAll(/data-concept="([^"]+)"/g)].map((m) => m[1]);
    const listed = [...page.matchAll(/<details id="concept-([^"]+)"/g)].map((m) => m[1]);

    expect(drawn).toEqual(reading);
    expect(listed).toEqual(drawn);
    for (const slug of CONCEPT_NODES.flatMap((n) => n.lessonSlugs)) {
      expect(page).toContain(`href="/lessons/${slug}"`);
    }
  });

  it("gives every concept its own name once the bracketed gloss is cut", () => {
    const names = CONCEPT_NODES.map((n) => n.title.replace(/ \(.*\)$/, ""));
    expect(new Set(names).size).toBe(names.length);
  });

  it("says how many concepts it covers, without claiming every one", () => {
    expect(metadata.description).toContain(`${CONCEPT_NODES.length} concepts`);
    expect(metadata.description).not.toMatch(/\b(every|all)\b/i);
  });
});
