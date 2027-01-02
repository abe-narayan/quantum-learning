import Link from "next/link";
import type { Problem } from "@/lib/problems/types";

/** Where a question is set in the browser, its drawing stays on the problem's
 *  own page: it is drawn on the server (ProblemFigure.tsx). */
export function FigureLink({ problem }: { problem: Problem }) {
  if (!problem.figure) return null;
  return (
    <p className="mt-3">
      This question has a drawing.{" "}
      <Link href={`/problems/${problem.meta.slug}`} prefetch={false} className="underline">
        See it on the problem’s own page
      </Link>
    </p>
  );
}
