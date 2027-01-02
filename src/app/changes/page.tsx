import type { Metadata } from "next";
import Link from "next/link";
import { CHANGELOG, type Change } from "@/lib/changelog";
import { getLessonMeta } from "@/lib/content/lessons";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { buildPageMetadata } from "@/lib/pageMetadata";
import { longDate } from "@/lib/longDate";

export const metadata: Metadata = buildPageMetadata({
  title: "Changes",
  description:
    "New courses, lessons, simulators and corrections on StudyQuantum, by date.",
  path: "/changes",
});

function byDate(changes: readonly Change[]): [string, Change[]][] {
  const days = new Map<string, Change[]>();
  for (const change of changes) {
    const day = days.get(change.date);
    if (day) day.push(change);
    else days.set(change.date, [change]);
  }
  return [...days];
}

function Lessons({ slugs }: { slugs: readonly string[] }) {
  return (
    <details>
      <summary className="inline-flex min-h-11 items-center text-t1 underline underline-offset-4">
        {slugs.length === 1 ? "The lesson corrected" : `The ${slugs.length} lessons corrected`}
      </summary>
      <ul className="columns-[2_17rem] gap-x-8 pb-2 text-t2">
        {slugs.map((slug) => (
          <li key={slug} className="break-inside-avoid">
            <Link href={`/lessons/${slug}`} prefetch={false} className="block py-1.5 underline pointer-coarse:py-2.5">
              {curlQuotes(getLessonMeta(slug)?.title ?? slug)}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function ChangesPage() {
  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Changes</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">What has been added and corrected, newest first.</p>
        <p className="mt-2 text-t1">
          <a href="/feed.xml" className="inline-flex min-h-11 items-center underline underline-offset-4">
            RSS feed
          </a>
        </p>

        {byDate(CHANGELOG).map(([date, changes]) => (
          <section key={date} aria-labelledby={`on-${date}`} className="mt-(--gap-section) max-w-195 first-of-type:mt-11">
            <h2 id={`on-${date}`} className="text-t4">
              <time dateTime={date}>{longDate(date)}</time>
            </h2>
            <ul className="rows mt-4">
              {changes.map((change) => (
                <li key={`${change.kind} ${change.url}`} className="py-4">
                  <h3 className="name">
                    <Link
                      href={change.url}
                      prefetch={false}
                      className="no-underline hover:underline pointer-coarse:-my-2.5 pointer-coarse:block pointer-coarse:py-2.5"
                    >
                      {curlQuotes(change.title)}
                    </Link>
                  </h3>
                  <p className="cap mt-1">{curlQuotes(change.summary)}</p>
                  {change.lessons ? <Lessons slugs={change.lessons} /> : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
