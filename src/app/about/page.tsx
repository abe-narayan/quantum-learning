import type { Metadata } from "next";
import Link from "next/link";
import { START_LEARNING_HREF } from "@/lib/nav";
import { ENTRY_BAR } from "@/lib/entryBar";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";
import { AboutRail } from "./AboutRail";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "How StudyQuantum is taught, who it is for, how its answers are checked, and how you can use the lessons.",
  path: "/about",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "About", url: `${BASE_URL}/about` },
]);

/** The headings below, listed again for the rail. */
const CONTENTS = [
  { id: "how-it-is-taught", text: "How it is taught" },
  { id: "who-it-is-for", text: "Who it is for" },
  { id: "verification", text: "How the content is sourced and checked" },
  { id: "using-the-lessons", text: "Using the lessons" },
  { id: "who-made-this", text: "Who makes this" },
];

export default function AboutPage() {
  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div>
        <h1 className="mt-6 min-[701px]:mt-13">About StudyQuantum</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          A free quantum physics and computing course with simulators. No account is needed, and
          your progress is saved in your browser.
        </p>
      </div>

      <AboutRail entries={CONTENTS} />

      <div className="row-start-2 mt-(--gap-section) max-[1099px]:mt-11">
        <div className="prose">
          <h2 id="how-it-is-taught" className="max-w-measure scroll-mt-24">
            How it is taught
          </h2>
          <p>
            The math and physics come before the algorithms and the hardware. If a result can be
            derived at your level, the lesson derives it, and if it can’t, the lesson says so.
          </p>
          <p>
            Where an idea is easier to see than to read about, a simulator runs the computation
            beside it, in your own browser. You change a parameter and watch what happens. Where a
            question is still open in research, the lessons say so.
          </p>

          <h2 id="who-it-is-for" className="max-w-measure scroll-mt-24">
            Who it is for
          </h2>
          <p>{ENTRY_BAR}</p>
          <p>
            Here calculus means derivatives, definite integrals and first-order Taylor expansion. Keep
            an introductory calculus book nearby for it. It is the one outside book you need. The first two
            physics courses need no calculus: How Quantum Physics Began works through the experiments, and Mathematical
            Foundations builds the linear algebra from zero. The Computing track needs no calculus course,
            though a few later lessons use an integral or a derivative in passing. You can look up
            unfamiliar terms in the <Link href="/glossary">glossary</Link>.
          </p>
          <p>
            <b>Coming in with a background:</b> <Link href="/mastery">Quantum Mastery</Link> and{" "}
            <Link href="/apex">Apex</Link> are graduate-level: spectral theory for unbounded
            operators, Lindblad dynamics, QSVT, surface-code decoding, resource estimation. If you
            already know the subject, start there.
          </p>
          <p>
            If you’re still deciding, <Link href="/current-quantum">Current Quantum</Link> is dated
            research in plain language, and each item links to the lesson that explains the idea
            behind it.
          </p>

          <h2 id="verification" className="max-w-measure scroll-mt-24">
            How the content is sourced and checked
          </h2>
          <p>
            <b>The simulators work out their numbers as you use them.</b> The Bloch sphere, the
            wavefunction, the mixed states and the rest run on the site&rsquo;s
            own code (complex linear algebra, a split-operator Schrödinger solver, Kraus-operator
            noise channels), which has unit tests. <Link href="/simulators">Open a simulator</Link>{" "}
            and check the numbers against a textbook.
          </p>
          <p>
            <b>Answers are checked on the spot.</b> Multiple-choice answers are matched to a key,
            numeric answers are accepted within a stated tolerance, and short answers are checked
            for the ideas they must contain. A worked solution follows. Every
            numeric answer is also recomputed by automated tests.
          </p>
          <p>
            <b>Research news and images carry their source.</b> Every Current Quantum entry links
            the primary source (a paper, a standards document or an official announcement), and
            every external image carries its credit and license.
          </p>

          <h2 id="using-the-lessons" className="max-w-measure scroll-mt-24">
            Using the lessons
          </h2>
          <p>
            <b>The lessons are free to use, as long as you give credit.</b> You can copy, print and
            share them, in a class or anywhere else. To give credit, name StudyQuantum and link to
            the page you used. Every lesson ends with “Cite or print this lesson”, which has a line
            ready to copy.
          </p>
          <p>
            There is a <Link href="/teachers">page for teachers</Link>.
          </p>
          <p>
            Photographs belong to the people who took them. Their licenses are on the{" "}
            <Link href="/credits">credits page</Link>.
          </p>

          <h2 id="who-made-this" className="max-w-measure scroll-mt-24">
            Who makes this
          </h2>
          <p>
            {/* Kept out of search results, which showed it under every page. Google
                reads the attribute only on a span, div or section. */}
            <span data-nosnippet="">
              StudyQuantum is made by Abe, a high school student, as an independent project. If you
              have an idea or see something to fix, <Link href="/report">send it in</Link>. The{" "}
              <a href="https://github.com/abe-narayan/quantum-learning">source is public</a>.
            </span>
          </p>
        </div>

        <div className="mt-15 flex flex-wrap items-center gap-x-7 gap-y-3.5">
          <Link href={START_LEARNING_HREF} className="btn">
            Start learning
          </Link>
          <Link href="/learn" className="btn-text">
            Browse the courses
          </Link>
          <Link href="/simulators" className="btn-text">
            Try a simulator first
          </Link>
        </div>
      </div>
    </div>
  );
}
