import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { COLUMN_PAD, FIELD, STATUS_LINE } from "@/components/search/classes";
import { PageField, PAGE_FIELD_ID } from "@/components/search/PageField";
import { SearchPage } from "@/components/search/SearchPage";
import { buildPageMetadata } from "@/lib/pageMetadata";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Search",
    description: "Search the lessons, glossary, problems, simulators and courses of StudyQuantum.",
    path: "/search",
  }),
  // A list of results is no answer to a search engine's own query.
  robots: { index: false, follow: true },
};

/** A static page. The query is read in the browser, so the field stands alone
 *  until then. */
export default function Page() {
  return (
    <div className="pb-20 max-[700px]:pb-12">
      <div className="wrap">
        <h1 className={cn("mt-6 min-[701px]:mt-13", COLUMN_PAD)}>Search</h1>
        <noscript>
          {/* The field below could only load this page again. */}
          <style>{`#${PAGE_FIELD_ID}{display:none}`}</style>
          <p className={cn("cap pt-5", COLUMN_PAD)}>
            Search needs JavaScript, so there are no results to show. Look through{" "}
            <Link href="/lessons" prefetch={false} className="underline">
              all lessons
            </Link>{" "}
            or the{" "}
            <Link href="/glossary" prefetch={false} className="underline">
              glossary
            </Link>
            .
          </p>
        </noscript>
      </div>
      <Suspense
        fallback={
          <>
            <PageField>
              <input id={PAGE_FIELD_ID} type="search" name="q" aria-label="Search" className={FIELD} />
            </PageField>
            <div className="wrap">
              <p className={cn(STATUS_LINE, COLUMN_PAD)} />
            </div>
          </>
        }
      >
        <SearchPage />
      </Suspense>
    </div>
  );
}
