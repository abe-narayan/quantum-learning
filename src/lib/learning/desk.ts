import type { ProblemAttempt } from "@/lib/problems/progress/types";
import { reviewStateOf, type ReviewItem } from "./review";
import type { LearningSnapshot } from "./useLearningSnapshot";

/** `doors` is the first-visit chooser; `desk` is the returning reader's panel.
 *  The server render (a `null` snapshot), a reader with no progress here, and
 *  a reader who hid progress all get `doors`. */
export function deskVariant(snapshot: Pick<LearningSnapshot, "hasProgress" | "prefs"> | null): "doors" | "desk" {
  if (!snapshot || !snapshot.hasProgress || snapshot.prefs.hideProgress) return "doors";
  return "desk";
}

/**
 * The problems on the reader's review schedule. Storage can hold a slug the
 * site no longer has (a renamed or removed problem), and it has no page to
 * link to, so only slugs in the registry count. The homepage desk and /review
 * both build from this, so they cannot report different totals.
 */
export function scheduledReviewItems(
  problems: ReadonlyMap<string, { attempts: readonly ProblemAttempt[] }>,
  knownSlugs: ReadonlySet<string>
): ReviewItem[] {
  const items: ReviewItem[] = [];
  for (const [slug, progress] of problems) {
    if (!knownSlugs.has(slug)) continue;
    const state = reviewStateOf(progress.attempts);
    if (state) items.push({ slug, state });
  }
  return items;
}
