import type { LessonMetaWithSlug } from "./types";
import { LESSON_METAS } from "./lessonMeta.generated";

/**
 * Lesson METADATA comes from `lessonMeta.generated.ts` (produced by
 * `scripts/generate-lesson-registry.mjs` before every dev/build/test run);
 * lesson BODIES are dynamically imported per slug by `loadLesson()` in
 * `./lessonModules`.
 *
 * This split is the site's core build-memory invariant. The previous version
 * of `getAllLessonsMeta()` obtained metadata by dynamically importing every
 * one of the 219 compiled MDX modules — each a full React component tree with
 * KaTeX-rendered math, ~36MB of compiled JS for the corpus — and caching them
 * for the life of the process. Because the root-layout Footer and every
 * catalog/lesson/problem page call it, every one of Next's static-generation
 * worker processes imported and retained the entire compiled corpus, which
 * multiplied into a SIGKILL/OOM on Vercel's 8GB build container. Now metadata
 * consumers touch only a small plain-data array, and the only compiled MDX
 * module a page ever imports is the one lesson body it renders.
 *
 * Staleness semantics match the problem registry: the generated file is
 * rewritten by the `predev`/`prebuild`/`pretest` hooks, so a lesson added
 * mid-`next dev` session appears after re-running the generator (or
 * restarting dev) — same accepted tradeoff as `registry.generated.ts`.
 * Drift between a registry entry and the real module's `lessonMeta` export is
 * caught by the equality assertion in `__tests__/lessons.test.ts`.
 */

/** All authored lesson slugs, e.g. "quantum-computing/qubits-and-quantum-states/what-is-a-qubit".
 *  (Async so the many existing call sites, and any future move back to runtime
 *  discovery, stay unchanged.) */
export function getAllLessonSlugs(): Promise<string[]> {
  return Promise.resolve(LESSON_METAS.map((lesson) => lesson.slug));
}

/** Metadata for every authored lesson, used to drive catalog pages. */
export function getAllLessonsMeta(): Promise<LessonMetaWithSlug[]> {
  return Promise.resolve(LESSON_METAS);
}

/** Registry lookup for a single lesson's metadata — no MDX module import. */
export function getLessonMeta(slug: string): LessonMetaWithSlug | undefined {
  return LESSON_METAS.find((lesson) => lesson.slug === slug);
}
