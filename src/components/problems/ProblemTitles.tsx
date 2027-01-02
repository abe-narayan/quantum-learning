import Link from "next/link";
import type { ProblemMeta } from "@/lib/problems/types";
import { RenderedMathText } from "./RenderedMathText";
import { renderTitle } from "./renderProblemMath";

/** Problems as a plain list of links, each named by its title. */
export function ProblemTitles({ problems }: { problems: readonly ProblemMeta[] }) {
  return (
    <ul>
      {problems.map(({ slug, title }) => (
        <li key={slug}>
          {/* Chrome names a link without its math. */}
          <Link href={`/problems/${slug}`} prefetch={false} aria-label={title} className="inline-block py-2.5 underline">
            <RenderedMathText runs={renderTitle(title)} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
