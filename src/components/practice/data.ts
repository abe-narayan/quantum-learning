/** What `/practice/data/[slug]` serves, and the one place it is fetched. */
import type { MathRuns, ProblemMath } from "@/components/problems/mathRuns";
import type { Problem } from "@/lib/problems/types";

export type PracticeData = {
  problem: Problem;
  title: MathRuns;
  prompt: MathRuns;
  math: ProblemMath;
  lesson: { slug: string; title: string } | null;
};

const cache = new Map<string, Promise<PracticeData>>();

export function loadPracticeData(slug: string): Promise<PracticeData> {
  let data = cache.get(slug);
  if (!data) {
    data = fetch(`/practice/data/${slug}`).then((response) => {
      if (!response.ok) throw new Error(`${response.status} for ${slug}`);
      return response.json() as Promise<PracticeData>;
    });
    // A failed request must not be remembered, or "Try again" could not work.
    data.catch(() => cache.delete(slug));
    cache.set(slug, data);
  }
  return data;
}
