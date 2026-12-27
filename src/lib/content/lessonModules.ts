import type { ComponentType } from "react";
import type { LessonMeta } from "./types";
import { LESSON_METAS } from "./lessonMeta.generated";
import { devLessons } from "./devLessons";

/**
 * Lesson BODIES. Only the lesson route imports this file. A page that imports
 * it, even through a helper beside it, is given every client component the
 * lessons use: the home page once downloaded the figures and the practice code
 * of all of them for a list of titles. Titles and the rest of the metadata are
 * in `./lessons`.
 */

/** Known-good slugs as a Set for O(1) membership checks in `loadLesson`. */
const KNOWN_SLUGS = new Set(LESSON_METAS.map((lesson) => lesson.slug));

type LessonModule = {
  default: ComponentType;
  lessonMeta: LessonMeta;
};

const lessonModuleCache = new Map<string, Promise<LessonModule | null>>();

/**
 * Dynamically loads a single lesson's MDX component and metadata by slug.
 *
 * The generated registry (via `getAllLessonSlugs()`) establishes the full set
 * of known-good slugs up front, and the lesson route sets `dynamicParams =
 * false`. That means a thrown error here for a slug that IS in that known
 * set is never a legitimate "not found" — it's a real bug in the MDX file
 * (a parse-time or evaluation-time error, e.g. a ReferenceError) and must
 * fail the build loudly instead of silently rendering as a 404. Only a slug
 * that ISN'T in the known set gets its import errors swallowed, since that's
 * the only case where "the module genuinely doesn't exist" is a legitimate
 * explanation for the failure.
 */
export function loadLesson(slug: string): Promise<LessonModule | null> {
  // Development gives each lesson in use its own route, because compiling all
  // 219 together takes about 5 GB and one broken figure would break them all.
  // The branch must be an if/else on NODE_ENV so the bundler drops the other
  // half.
  if (process.env.NODE_ENV === "development") {
    if (!KNOWN_SLUGS.has(slug)) return Promise.resolve(null);
    const lesson = devLessons.get(slug);
    if (lesson) return Promise.resolve(lesson as LessonModule);
    throw new Error(`This lesson has no development route yet. Run: node scripts/audit/dev-lesson.mjs ${slug}`);
  } else {
    return loadFromCorpus(slug);
  }
}

function loadFromCorpus(slug: string): Promise<LessonModule | null> {
  const cached = lessonModuleCache.get(slug);
  if (cached) return cached;

  const promise = (async () => {
    if (!KNOWN_SLUGS.has(slug)) return null;
    // Known-good slug: don't catch. Any error here is a genuine bug in the
    // lesson's MDX and should fail the build, not silently 404.
    // `@vite-ignore` stops Vitest's static analysis from choking on a variable
    // with "/" in it.
    // Inside its own NODE_ENV branch: the bundler follows this import, and
    // compiles all 219 lessons, unless it sits in the branch it drops.
    if (process.env.NODE_ENV === "development") return null;
    else return (await import(/* @vite-ignore */ `@/content/lessons/${slug}.mdx`)) as LessonModule;
  })();

  lessonModuleCache.set(slug, promise);
  return promise;
}
