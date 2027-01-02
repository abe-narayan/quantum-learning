import type { Metadata } from "next";
import Link from "next/link";
import { ColorKey } from "@/components/figure/Symbols";
import { PLATE } from "@/components/simulators/index/plate";
import { SIMULATORS, getSimulator } from "@/lib/simulators";
import { simulatorPath } from "@/lib/simulatorLinks";
import { buildPageMetadata, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";
import { LegacyLinkForwarder } from "./LegacyLinkForwarder";

export const metadata: Metadata = buildPageMetadata({
  title: "Quantum Simulators in Your Browser",
  description: `${SIMULATORS.length} quantum simulators you can drive, from a single qubit through algorithms and error correction. Each computes its numbers live.`,
  path: "/simulators",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: BASE_URL },
  { name: "Simulators", url: `${BASE_URL}/simulators` },
]);

const SIMULATOR_IDS = SIMULATORS.map((simulator) => simulator.id);

/** The count opens a sentence, so it is spelled out. */
const COUNT = ["Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen"][SIMULATORS.length - 13];

/* The rail needs 1272px of room beside three 308px pictures, and three pictures
   need 956px; below that each simulator is one row, and on a phone a stack. */
export default function SimulatorsPage() {
  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <LegacyLinkForwarder ids={SIMULATOR_IDS} />

      <div className="@container pb-11 max-[700px]:pb-4">
        <header className="py-11 pl-[calc(var(--rail)+var(--rail-gap))] @max-[1272px]:pl-0 max-[700px]:pt-6 max-[700px]:pb-7">
          <h1>Simulators</h1>
          <p className="lede mt-4.5 max-w-measure max-[700px]:mt-3.5">
            {COUNT ?? SIMULATORS.length} experiments to run: turn a qubit, send a wave at a wall, catch a flipped bit.
            New to qubits? Start with the{" "}
            <Link href={simulatorPath("bloch-sphere")} className="underline">
              Bloch sphere
            </Link>
            .
          </p>
          <ColorKey symbols={["up", "down", "instrument", "classical", "positive", "negative"]} className="mt-6" />
          <nav aria-label="Groups" className="text-t1 mt-3.5 hidden grid-cols-[repeat(2,minmax(0,max-content))] gap-x-6 wrap-break-word max-[700px]:grid">
            {PLATE.map((group) => (
              <a key={group.id} href={`#${group.id}`} className="py-3 underline">
                {group.title}
              </a>
            ))}
          </nav>
        </header>

        {PLATE.map((group) => (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-title`}
            className="grid scroll-mt-20 grid-cols-[var(--rail)_minmax(0,1fr)] gap-x-(--rail-gap) border-t border-rule pt-8 pb-15 @max-[1272px]:block max-[700px]:pt-6 max-[700px]:pb-11"
          >
            <h2
              id={`${group.id}-title`}
              className="text-t4 -mt-1.5 leading-tight @max-[1272px]:mt-0 @max-[1272px]:mb-6 max-[700px]:mb-4.5"
            >
              {/* Before the title, so it lands on the first line of a title that wraps. */}
              {group.also && <span id={group.also} className="scroll-mt-28" />}
              {group.title}
            </h2>
            <ul className="col-start-2 grid grid-cols-3 gap-x-6 gap-y-11 @max-[1296px]:gap-x-4 @max-[956px]:grid-cols-1 @max-[956px]:gap-y-6 max-[700px]:gap-y-8!">
              {group.items.map(({ id, line, Picture }) => (
                <li
                  key={id}
                  id={id}
                  className="group relative flex flex-col has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-6 has-[a:focus-visible]:outline-ink min-[701px]:@max-[956px]:grid min-[701px]:@max-[956px]:grid-cols-[308px_minmax(0,1fr)] min-[701px]:@max-[956px]:grid-rows-[auto_1fr] min-[701px]:@max-[956px]:content-start min-[701px]:@max-[956px]:items-start min-[701px]:@max-[956px]:gap-x-6"
                >
                  {/* The name comes first for screen readers and is shown under the picture. */}
                  <h3 className="text-t3 mt-3.5 leading-tight font-semibold tracking-normal min-[701px]:@max-[956px]:mt-0">
                    {/* Stretched over the item, so the picture is part of the link. The
                        scroll margin keeps the picture above it clear of the header. */}
                    <Link
                      href={simulatorPath(id)}
                      className="scroll-mt-84 no-underline group-hover:underline after:absolute after:inset-0 focus-visible:outline-none min-[701px]:@max-[956px]:scroll-mt-24"
                    >
                      {getSimulator(id)!.name}
                    </Link>
                  </h3>
                  <div className="panel order-first h-59 min-[701px]:@max-[956px]:row-span-2">
                    <Picture />
                  </div>
                  <p className="text-t2 mt-1 font-serif leading-[1.42] text-pretty min-[701px]:@max-[956px]:max-w-105">{line}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
