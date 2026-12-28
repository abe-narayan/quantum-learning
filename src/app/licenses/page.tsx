import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/lib/legal/LegalPage";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Licenses",
  description: "How you can use the lessons, and the open-source software and fonts StudyQuantum is built with.",
  path: "/licenses",
});

/** Each license file is read from the installed package when the page is built,
 *  so it is the text that ships. Umami is one copied script, public/umami.js. */
const SOFTWARE = [
  { name: "React, React DOM and Scheduler", file: "node_modules/react/LICENSE" },
  { name: "Next.js", file: "node_modules/next/license.md" },
  { name: "Temml", file: "node_modules/temml/LICENSE" },
  { name: "Tailwind CSS", file: "node_modules/tailwindcss/LICENSE" },
  { name: "Umami tracker", file: "src/lib/legal/umami-LICENSE.txt" },
];

const OFL_FILE = "src/app/fonts/STIXTwo-OFL.txt";

/** Los Alamos asks for this exact text on every copy of its pictures. */
const LANL_NOTICE =
  "Unless otherwise indicated, this information has been authored by an employee or employees of the Los Alamos National Security, LLC (LANS), operator of the Los Alamos National Laboratory under Contract No. DE-AC52-06NA25396 with the U.S. Department of Energy. The U.S. Government has rights to use, reproduce, and distribute this information. The public may copy and use this information without charge, provided that this Notice and any statement of authorship are reproduced on all copies. Neither the Government nor LANS makes any warranty, express or implied, or assumes any liability or responsibility for the use of this information.";

/** The file's words, with its 80-column line breaks undone so it reads on a phone. */
function read(file: string): string {
  const text = readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), file), "utf8").trim();
  return text.replace(/\r\n/g, "\n").replace(/^(.{60,})\n(?=\S)/gm, "$1 ");
}

/** A plus when closed, a minus when open. */
const MARK =
  "relative size-3.5 flex-none before:absolute before:inset-x-0 before:top-[6.5px] before:border-t before:border-current after:absolute after:inset-y-0 after:left-[6.5px] after:border-l after:border-current group-open:after:hidden";

function Text({ name, text }: { name: string; text: string }) {
  return (
    <details className="group border-b border-rule">
      <summary className="flex min-h-11 list-none items-center justify-between gap-4 font-sans text-t2 font-semibold [&::-webkit-details-marker]:hidden">
        {name}
        <span aria-hidden="true" className={MARK} />
      </summary>
      <p className="mt-2 mb-4 max-w-measure text-t1 whitespace-pre-wrap text-ink-2">{text}</p>
    </details>
  );
}

export default function LicensesPage() {
  const sections: LegalSection[] = [
    {
      id: "this-site",
      heading: "This site’s own work",
      body: (
        <p>
          You can use the lessons for free, as long as you give credit: name StudyQuantum and link to the page you used.
          The <Link href="/terms#content">terms</Link> say it in full. Photographs keep their own licenses, listed on the{" "}
          <Link href="/credits">credits page</Link>.
        </p>
      ),
    },
    {
      id: "software",
      heading: "Software",
      body: (
        <>
          <p>These are used to build the site or are sent to your browser with it. All use the MIT license.</p>
          <div className="not-prose mt-4 max-w-measure border-t border-rule">
            {SOFTWARE.map(({ name, file }) => (
              <Text key={file} name={name} text={read(file)} />
            ))}
          </div>
        </>
      ),
    },
    {
      id: "fonts",
      heading: "Fonts",
      body: (
        <>
          <p>All three fonts are under the SIL Open Font License 1.1 and are served from this site.</p>
          <ul>
            <li>
              STIX Two Text, copyright 2001 to 2021 The STIX Fonts Project Authors (
              <span translate="no">github.com/stipub/stixfonts</span>), with Reserved Font Name “TM Math”.
            </li>
            <li>
              SQMath, a cut-down and modified copy of STIX Two Math from the same project, renamed for this site. The
              formulas are drawn with it, and arrows and brackets in the text with a smaller cut of it, SQSymbols.
            </li>
            <li>
              Barlow, copyright 2017 The Barlow Project Authors (<span translate="no">github.com/jpt/barlow</span>).
            </li>
          </ul>
          <div className="not-prose mt-4 max-w-measure border-t border-rule">
            <Text name="SIL Open Font License 1.1, with the STIX notice" text={read(OFL_FILE)} />
          </div>
        </>
      ),
    },
    {
      id: "lanl-notice",
      heading: "Los Alamos notice",
      body: (
        <>
          <p>
            Pictures marked “LANL notice” come from Los Alamos National Laboratory, which asks for this notice with every
            copy:
          </p>
          <blockquote>{LANL_NOTICE}</blockquote>
        </>
      ),
    },
    {
      id: "names",
      heading: "Names and trademarks",
      body: (
        <p>
          Company and product names belong to their owners. StudyQuantum is not connected with any of them. STIX Fonts is
          a trademark of The Institute of Electrical and Electronics Engineers, Inc.
        </p>
      ),
    },
  ];

  return (
    <LegalPage
      title="Licenses"
      lede="How you can use the lessons, and the software, fonts and notices behind the site."
      sections={sections}
    />
  );
}
