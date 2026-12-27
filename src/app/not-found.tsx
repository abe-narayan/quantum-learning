import type { Metadata } from "next";
import Link from "next/link";
import { ReportLink } from "@/components/report/ReportLink";
import { accountsEnabled } from "@/lib/accounts/config";
import { NAV_ITEMS, START_LEARNING_HREF, navDescription } from "@/lib/nav";
import { pageOpenGraph, SITE_NAME } from "@/lib/pageMetadata";
import { PROBLEM_COUNT } from "@/lib/structuredData";

const NOT_FOUND_TITLE = "Page not found";
const NOT_FOUND_DESCRIPTION = "The page you're looking for doesn't exist.";

export const metadata: Metadata = {
  title: NOT_FOUND_TITLE,
  description: NOT_FOUND_DESCRIPTION,
  robots: { index: false, follow: true },
  // An explicit null, because leaving the key out inherits the root layout's
  // canonical and every 404 would call itself a copy of the homepage.
  alternates: { canonical: null },
  // Declared for the same reason: without it og:title and og:url are the
  // homepage's. A 404 has no address of its own, so there is no url.
  openGraph: pageOpenGraph({
    title: `${NOT_FOUND_TITLE} · ${SITE_NAME}`,
    description: NOT_FOUND_DESCRIPTION,
    type: "website",
  }),
  twitter: {
    card: "summary_large_image",
    title: `${NOT_FOUND_TITLE} · ${SITE_NAME}`,
    description: NOT_FOUND_DESCRIPTION,
  },
};

// Taken from the nav's own list, so names and descriptions cannot drift.
const WAYS = ["/learn", "/problems", "/simulators", "/glossary"].flatMap((href) =>
  NAV_ITEMS.filter((item) => item.href === href),
);

export default function NotFound() {
  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Page not found</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          The link may be old or mistyped. Search at the top of the page, or start from one of
          these.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3.5">
          <Link href={START_LEARNING_HREF} className="btn">
            Start learning
          </Link>
          <Link href="/" className="btn-text">
            Back to home
          </Link>
          {/* The build knows whether reports can be received. */}
          <ReportLink online={accountsEnabled()}>Report a broken link</ReportLink>
        </div>

        <ul className="rows mt-15 max-w-195 max-[700px]:mt-8">
          {WAYS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="grid items-baseline gap-x-6 gap-y-1 py-4 no-underline min-[701px]:grid-cols-[12.5rem_minmax(0,1fr)]"
              >
                <span className="name">{item.label}</span>
                <span className="text-ink-2">{navDescription(item, PROBLEM_COUNT)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
