import { createElement, type ComponentType, type ReactNode } from "react";
import { prerender } from "react-dom/static";
import { isBailoutToCSRError } from "next/dist/shared/lib/lazy-dynamic/bailout-to-csr";
import type { MDXComponents } from "mdx/types";
import { beforeAll, describe, expect, it } from "vitest";
import { loadLesson } from "@/lib/content/lessonModules";
import { getAllLessonSlugs } from "@/lib/content/lessons";
import { useMDXComponents } from "@/mdx-components";

/** An MDX module's default export accepts a `components` map at runtime, but
 *  the type `loadLesson` exposes describes it only as a component — so the
 *  prop has to be reintroduced here to call it the way the app does. */
type MDXContent = ComponentType<{ components?: MDXComponents }>;

/**
 * ============================================================
 * Every lesson renders
 * ============================================================
 * `lessons.test.ts` proves every lesson *compiles and evaluates* — that its
 * module loads and exports what it should. That is a different and weaker
 * claim than "the page works", and the gap between them is where the
 * expensive bugs live: a component that throws while rendering imports fine.
 *
 * Two such bugs shipped into this corpus and were caught only by a full
 * `next build`, seven minutes in, one page at a time:
 *
 *   1. `ErrorCorrectionCycle` computed an inner product between a
 *      dimension-8 codeword and a dimension-2 logical state, throwing
 *      "States must have the same dimension for an inner product" the moment
 *      a lesson embedded it.
 *   2. A lesson wrote `e^{iφ}` in bare markdown prose. MDX parses `{iφ}` as a
 *      JSX expression, so the page died with "iφ is not defined" — invisible
 *      in the source, invisible to `tsc`, and invisible to a compile-only
 *      test.
 *
 * Rendering every lesson to static markup catches both in ~80 seconds
 * instead of a seven-minute build that aborts on the first failure and never
 * reveals the second. It is deliberately a *static* render — no jsdom, no new
 * dependency — using the same `react-dom/server` the framework itself uses to
 * prerender these pages, and the real MDX component registry, so what is
 * exercised here is what actually ships.
 *
 * Effects never run in a static render, so this does not exercise canvas
 * drawing, `useEffect`, or event handlers. It covers the render path only —
 * which is exactly the path that turns a build green or red.
 */

/** Renders as `next build` does, waiting for the figures that load on their
 *  own. Throws the first error, also one that a Suspense boundary would hide.
 *  A simulator that is only drawn in the browser says so with a bailout. */
async function renderPage(node: ReactNode): Promise<string> {
  const errors: unknown[] = [];
  const { prelude } = await prerender(node, {
    onError: (error) => {
      if (!isBailoutToCSRError(error)) errors.push(error);
    },
  });
  const html = await new Response(prelude).text();
  if (errors.length > 0) throw errors[0];
  return html;
}

let slugs: string[] = [];
let sample = "";
const failures: Array<{ slug: string; message: string }> = [];
let rendered = 0;
/** Radios beside a formula, and those of them with no name in words. */
let mathChoices = 0;
const unnamedChoices: string[] = [];

describe("lesson render integrity", () => {
  beforeAll(async () => {
    slugs = await getAllLessonSlugs();
    const components = useMDXComponents();

    for (const slug of slugs) {
      const mod = await loadLesson(slug);
      if (!mod) continue;
      try {
        const html = await renderPage(createElement(mod.default as MDXContent, { components }));
        if (slug === "quantum-computing/qubits-and-quantum-states/what-is-a-qubit") sample = html;
        rendered += 1;
        for (const [label] of html.matchAll(/<label\b(?:(?!<\/label>)[\s\S])*<\/label>/g)) {
          if (!label.includes('type="radio"') || !label.includes("<math")) continue;
          mathChoices += 1;
          if (!/<input[^>]*aria-label="[^"]+"/.test(label)) unnamedChoices.push(slug);
        }
      } catch (error) {
        // Keep going rather than bailing on the first failure: when a shared
        // component breaks, knowing it took out forty lessons rather than one
        // is the difference between a five-minute fix and an afternoon.
        failures.push({ slug, message: (error as Error).message });
      }
    }
  }, 600_000);

  it("draws the figures that are loaded on their own", () => {
    // `FigureCanvas` names its server drawings fc0, fc1 and so on.
    expect(sample.match(/<svg class="fc0-/g)?.length ?? 0).toBeGreaterThan(1);
  });

  it("renders every authored lesson to static markup without throwing", () => {
    const report = failures
      .map(({ slug, message }) => `${slug}\n    ${message.split("\n")[0]}`)
      .join("\n  ");

    expect(failures.length, `lessons failed to render:\n  ${report}`).toBe(0);
  });

  // Chrome leaves MathML out of a radio's accessible name, so a choice that is
  // a state or a formula would be read with that part missing.
  it("names every choice that has math in words", () => {
    expect(mathChoices).toBeGreaterThan(100);
    expect(unnamedChoices).toEqual([]);
  });

  it("actually rendered the whole corpus (guards the guard)", () => {
    // Without this, a `loadLesson` regression that returned null for
    // everything would make the assertion above pass vacuously.
    expect(rendered).toBe(slugs.length);
    expect(rendered).toBeGreaterThan(200);
  });
});
