import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";
import { weeklyRows } from "./rows";
import { WeeklyArchive } from "./WeeklyProblem";

export const metadata: Metadata = buildPageMetadata({
  title: "Problem of the week",
  description:
    "One quantum mechanics or quantum computing problem a week, with hints and a worked solution, and the problems from past weeks. Free, no account needed.",
  path: "/problems/weekly",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "Problems", url: `${BASE_URL}/problems` },
  { name: "Problem of the week", url: `${BASE_URL}/problems/weekly` },
]);

export default function WeeklyPage() {
  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Problem of the week</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          One problem a week, changing on Monday at 00:00 UTC. Each has hints and a worked solution.
        </p>
        <WeeklyArchive rows={weeklyRows()} />
        <p className="mt-8">
          <Link href="/problems" className="btn-text">
            All problems
          </Link>
        </p>
      </div>
    </div>
  );
}
