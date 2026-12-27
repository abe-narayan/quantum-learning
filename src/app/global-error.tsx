"use client";

import { useEffect, type CSSProperties } from "react";
import Link from "next/link";
import "./globals.css";

// Catches an error thrown by the root layout itself (e.g. the Navbar), which
// error.tsx can't, and replaces the whole document. It gets the global styles
// but not the fonts layout.tsx loads, and the font stacks in globals.css are
// invalid without these variables. It imports no site component: any of them
// could be what failed.
//
// `retry` (not `reset`) is the recovery prop in this version of Next.js:
// node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md.
const FONT_FALLBACKS = {
  "--font-barlow": "Arial",
  "--font-stix": '"Times New Roman"',
  "--font-stix-symbols": "serif",
} as CSSProperties;

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" style={FONT_FALLBACKS} suppressHydrationWarning>
      <head>
        <title>Something went wrong · StudyQuantum</title>
        {/* The same script as layout.tsx (themeStore.test.ts compares them):
            only an explicit light or dark choice sets the attribute. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var k="studyquantum:theme",t=localStorage.getItem(k)||localStorage.getItem("quantumlearn:theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()',
          }}
        />
      </head>
      <body>
        <main className="wrap with-rail pb-28 max-[700px]:pb-16">
          <div>
            <h1 className="mt-6 min-[701px]:mt-13">Something went wrong</h1>
            <p className="lede mt-4.5 max-[700px]:mt-3">
              This page ran into an error. Try again, or go back to the home page.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3.5">
              <button type="button" onClick={() => retry()} className="btn">
                Try again
              </button>
              <Link href="/" prefetch={false} className="btn-text">
                Back to home
              </Link>
              {/* A plain page load: the dialog is a site component. */}
              <Link href="/report" prefetch={false} className="btn-text">
                Report this error
              </Link>
            </div>
            {error.digest ? (
              <p className="small mt-8 wrap-anywhere">Error reference: {error.digest}</p>
            ) : null}
          </div>
        </main>
      </body>
    </html>
  );
}
