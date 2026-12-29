import type { Metadata, Viewport } from "next";
import { Barlow } from "next/font/google";
import localFont from "next/font/local";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CountStay } from "@/components/layout/CountStay";
import { KeepHistoryState } from "@/components/layout/KeepHistoryState";
import { ScrollToHash } from "@/components/layout/ScrollToHash";
import { accountsEnabled } from "@/lib/accounts/config";
import { AD_ADDRESS_SCRIPT } from "@/lib/adAddresses";
import {
  BASE_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  buildOrganizationSchema,
  buildWebSiteSchema,
} from "@/lib/structuredData";
import { ScrollStops } from "@/lib/math/ScrollStops";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  // globals.css declares a closer stand-in: the one generated here sets this
  // site's prose 1.4% wide, enough to rewrap a question when Barlow arrives.
  adjustFontFallback: false,
});

// STIX Two Text, cut to Latin, Greek and common marks from the full OFL
// release: Google's own subsets leave out daggers and Greek-in-math.
const stix = localFont({
  variable: "--font-stix",
  src: [
    { path: "./fonts/STIXTwoText.woff2", style: "normal", weight: "400 700" },
    { path: "./fonts/STIXTwoText-Italic.woff2", style: "italic", weight: "400 700" },
  ],
  adjustFontFallback: "Times New Roman",
});

// STIX Two Text once more, for Greek and primes only, so it can stand before
// Barlow in --sans. Barlow has no Greek, and the Arial fallback generated for it
// would otherwise catch those letters first. Its prime stands far from the letter.
// Files of its own (fonts/subsets.py), so the text font is not fetched twice.
const stixGreek = localFont({
  variable: "--font-stix-greek",
  src: [
    { path: "./fonts/STIXTwoText-Greek.woff2", style: "normal", weight: "400 700" },
    { path: "./fonts/STIXTwoText-GreekItalic.woff2", style: "italic", weight: "400 700" },
  ],
  adjustFontFallback: false,
  preload: false,
  declarations: [{ prop: "unicode-range", value: "U+0370-03FF, U+2032-2034" }],
});

// STIX Two Math, which draws every formula (fonts/sqmath.py builds the file).
// Not preloaded here: many pages have no formula. Those that do ask for it
// early with components/ui/PreloadMathFont.
const mathFont = localFont({
  variable: "--font-math",
  src: "./fonts/SQMath.woff2",
  adjustFontFallback: false,
  preload: false,
});

// The operators and brackets STIX Two Text does not have (\u27E9, \u2202,
// \u221A, \u2297 and so on), for text: a small cut of the math font
// (fonts/subsets.py), and only those.
const stixSymbols = localFont({
  variable: "--font-stix-symbols",
  src: "./fonts/SQSymbols.woff2",
  adjustFontFallback: false,
  preload: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+2102, U+210F, U+2115, U+211D, U+2124, U+2190-2199, U+21A6, U+21D0-21D4, U+2200-2211, U+2213, U+2217-22EF, U+2308-230B, U+27E8-27EB, U+2713",
    },
  ],
});

const title = {
  default: "StudyQuantum: a free quantum mechanics and computing course",
  template: "%s · StudyQuantum",
};
const description = SITE_DESCRIPTION;

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title,
  description,
  alternates: { canonical: BASE_URL },
  // No `images` key here, deliberately. Next merges the file-convention card
  // (src/app/opengraph-image.tsx) into a segment's `openGraph` only when that
  // segment does not declare `images` itself, so writing one here would trade
  // this route's `og:image:alt` and `og:image:type` for a URL it already has.
  // Every *other* route declares its own `openGraph`, which replaces this
  // object wholesale and so loses the merged image — those re-declare the card
  // through `SITE_OG_IMAGES` in src/lib/pageMetadata.ts. `siteName` is new and
  // has to be stated on both paths: it was absent site-wide, so a shared link
  // showed a title and a description with nothing naming the site they came
  // from.
  openGraph: {
    title: title.default,
    description,
    url: BASE_URL,
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: title.default,
    description,
  },
};

// The browser chrome around the page: the page color of whichever scheme the
// device asks for. themeStore.ts puts the reader's own choice ahead of these.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E2E8EB" },
    { media: "(prefers-color-scheme: dark)", color: "#0C1626" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Site-wide JSON-LD: who publishes this site (Organization) and what this
  // site is (WebSite). Per-page structured data (LearningResource, Course,
  // BreadcrumbList, ...) is emitted by the individual pages themselves.
  const siteJsonLd = [buildOrganizationSchema(), buildWebSiteSchema()];

  return (
    <html
      lang="en"
      // globals.css smooth-scrolls <html>; this tells Next to switch that off
      // while it changes route.
      data-scroll-behavior="smooth"
      className={`${barlow.variable} ${stix.variable} ${mathFont.variable} ${stixSymbols.variable} ${stixGreek.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the reader's own light or dark choice before first paint.
            With no choice stored, no attribute is set and globals.css follows
            the device. The old key is from before the site was renamed.
            `localStorage` itself can throw, hence the try. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var k="studyquantum:theme",t=localStorage.getItem(k)||localStorage.getItem("quantumlearn:theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()',
          }}
        />
        {/* The bar is on screen before React can answer it, and a press on
            Menu or Search in that time was lost. The last one is kept here and
            Navbar presses it once it can. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'addEventListener("click",window.sqEarly=function(e){var b=e.target.closest&&e.target.closest("header button[aria-expanded]");if(b)window.sqPressed=b},true)',
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: AD_ADDRESS_SCRIPT }} />
        {/* Counts visits, on the live address only. No cookie, nothing after a
            `?` or `#`, and nobody whose browser says Do Not Track. /privacy says
            what is sent. The script is a copy, so no other company's code runs
            here; it sends to the one host next.config.ts allows. */}
        <script
          defer
          src="/umami.js"
          data-website-id="bf433fab-0bdb-43f9-b846-02347cd2ff81"
          data-domains="studyquantum.org"
          data-do-not-track="true"
          data-exclude-search="true"
          data-exclude-hash="true"
          data-before-send="sqAd"
        />
        {/* A page with a loading.tsx arrives as its loading line, with the page
            itself hidden after the footer until React's inline script swaps the
            two (B: and S: are React's own ids). Without JavaScript this shows the
            page. In the first layer, because Tailwind hides [hidden] with
            !important, and there the earliest layer wins. */}
        <noscript>
          <style>{'@layer theme{body>[id^="S:"]{display:block!important}template[id^="B:"]+*{display:none!important}main:has(>template[id^="B:"]){flex:none!important}footer{order:1}}'}</style>
        </noscript>
        {/* Written here and not in `metadata.alternates`: a page that sets its
            own canonical URL replaces that whole object. */}
        <link rel="alternate" type="application/rss+xml" title="StudyQuantum changes" href="/feed.xml" />
      </head>
      <body className="flex min-h-dvh flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        {/* Above the nav (z-50), or the nav paints over it when focused. */}
        <a
          href="#main-content"
          className="btn sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-60 focus:px-5 focus:py-4"
        >
          Skip to content
        </a>
        <Navbar accounts={accountsEnabled()} />
        {/* `tabIndex={-1}` is what makes the skip link above actually skip.
            A fragment link to a non-focusable element only moves the scroll
            position and sets the sequential-focus starting point; browsers
            have never agreed on the latter, and where it is not honoured the
            next Tab goes back to the top of the document — so the reader
            lands in the content visually, presses Tab, and is returned to the
            navigation they just asked to skip. Making the target
            programmatically focusable moves real focus and is what every
            implementation of this pattern does. `-1` keeps it out of the Tab
            order itself, so nothing else changes.

            `focus:outline-none` here is the one place on this site that
            suppresses a focus indicator without substituting another, and it
            is deliberate: `<main>` is `flex-1` inside a column flexbox, so
            the sitewide 2px `:focus-visible` outline would trace the entire
            content region — the full width and height of the page — which
            reads as a rendering fault, not as "you are here". This element is
            a landmark, not an operable control, and it is not in the Tab
            order, so SC 2.4.7 Focus Visible does not apply to it; the visible
            confirmation the reader gets is the page moving to the content
            they asked for. Every actual control keeps its ring. */}
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <ScrollStops />
        <KeepHistoryState />
        <CountStay />
        <ScrollToHash />
      </body>
    </html>
  );
}
