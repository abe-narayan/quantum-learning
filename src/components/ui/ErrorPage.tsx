"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { countVisit } from "@/lib/visitCounts";
import { reportHref } from "./reportHref";

export type ErrorBoundaryProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

/**
 * The page every `error.tsx` draws. `retry` (not `reset`) is the recovery prop
 * in this version of Next.js:
 * node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md.
 */
export function ErrorPage({
  error,
  retry,
  title,
  message,
  backHref,
  backLabel,
}: ErrorBoundaryProps & { title: string; message: string; backHref: string; backLabel: string }) {
  const path = usePathname();

  useEffect(() => {
    // No error reporting service is wired up, so the console is the record.
    console.error(error);
    countVisit("Saw an error page");
  }, [error]);

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">{title}</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">{message}</p>

        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3.5">
          <button type="button" onClick={() => retry()} className="btn">
            Try again
          </button>
          <Link href={backHref} className="btn-text">
            {backLabel}
          </Link>
          {/* A plain link: a full load, since the app just failed. */}
          <a href={reportHref(path, error.digest)} className="btn-text">
            Report this error
          </a>
        </div>

        {error.digest ? (
          <p className="small mt-8 wrap-anywhere">Error reference: {error.digest}</p>
        ) : null}
      </div>
    </div>
  );
}
