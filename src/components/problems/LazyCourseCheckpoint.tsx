"use client";

import { lazy, Suspense } from "react";
import type { Problem } from "@/lib/problems/types";
import type { CheckpointMath } from "./mathRuns";
import { ComponentErrorBoundary } from "@/components/ui/ComponentErrorBoundary";
import { LoadingMark } from "@/components/ui/LoadingMark";
import { useDeferredMount } from "@/components/motion/useDeferredMount";

/**
 * The closed checkpoint before its chunk has loaded: the same heading and rows
 * without their buttons, so nothing moves when the real list takes over.
 */
function CheckpointSkeleton({ courseTitle, problems }: Omit<LazyCourseCheckpointProps, "math">) {
  return (
    <div className="not-prose font-sans print:hidden">
      <h2>Course checkpoint</h2>
      <p className="mt-2 text-ink-2">
        {problems.length} problems from across {courseTitle}.{" "}
        {/* Small and inside the line, so nothing moves when the list arrives. */}
        <span role="status" className="sq-wait ml-2 inline-block">
          <LoadingMark small />
          <span className="sr-only">Loading checkpoint…</span>
        </span>
      </p>
      <ol className="rows mt-5">
        {problems.map((problem, index) => (
          <li key={problem.meta.slug} className="flex min-h-14 items-baseline gap-3 py-3.5">
            <span aria-hidden="true" className="w-5 shrink-0 font-semibold">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 font-semibold wrap-break-word">{problem.meta.title}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// React.lazy rather than next/dynamic: `dynamic()`'s `loading` component
// receives no props, so it could only guess at the row count (it hardcoded
// 5, which visibly jumped for courses with fewer checkpoint problems while
// the chunk fetched). A `Suspense` fallback CAN read this component's props,
// so the skeleton stays correctly sized through both waiting phases
// (pre-`ready` and chunk-in-flight) — pixel-identical, no shift. The
// `ready` gate below keeps this out of server rendering entirely (`ready`
// is always false on the server), which preserves the old `ssr: false`
// behavior without next/dynamic.
const CourseCheckpoint = lazy(() =>
  import("./CourseCheckpoint").then((mod) => ({ default: mod.CourseCheckpoint }))
);

type LazyCourseCheckpointProps = {
  courseTitle: string;
  problems: Problem[];
  math: Record<string, CheckpointMath>;
};

/**
 * Thin client-side lazy boundary for `CourseCheckpoint`, following the
 * `LazyCHSHBellTestExplorer` pattern: the lazy `import()` must live inside a
 * `"use client"` module for the split to actually happen (dynamic import of
 * a Client Component from a Server Component does not code-split), plus
 * `useDeferredMount` to keep the chunk off the critical path. To be precise
 * about what that gate does: it mounts on WHICHEVER comes first of
 * near-viewport, first interaction, or the idle-callback timeout (~1.2s
 * after paint) — so the chunk usually loads shortly after paint regardless
 * of scroll position; the win is that it never competes with first paint
 * and hydration, not that it waits for the user to scroll to it.
 *
 * This exists for every *other* lesson page as much as for the one that
 * renders it: a static import from `LessonLayout` would put the checkpoint and
 * the problem views in the eager client graph of all 219 lesson pages, though
 * they render only on a course's final lesson.
 */
export function LazyCourseCheckpoint(props: LazyCourseCheckpointProps) {
  const { ref, ready } = useDeferredMount<HTMLDivElement>();
  const skeleton = <CheckpointSkeleton {...props} />;

  return (
    <div ref={ref}>
      {ready ? (
        // Boundary inside the `ready` gate and outside `Suspense`, so it
        // catches both a failed chunk fetch and a throw from the loaded
        // component's own render. Without it the nearest boundary is the
        // lesson route's error.tsx, which would replace a whole lesson the
        // reader has just finished with an error page over one optional
        // practice block at the very bottom of it.
        <ComponentErrorBoundary what="This checkpoint did not load.">
          <Suspense fallback={skeleton}>
            <CourseCheckpoint {...props} />
          </Suspense>
        </ComponentErrorBoundary>
      ) : (
        skeleton
      )}
    </div>
  );
}
