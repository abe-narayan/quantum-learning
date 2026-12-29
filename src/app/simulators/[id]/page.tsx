import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { START_LEARNING_HREF } from "@/lib/nav";
import { SIMULATORS, getSimulator } from "@/lib/simulators";
import { simulatorPath } from "@/lib/simulatorLinks";
import { SIMULATOR_LOADERS } from "./loaders";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { ReportLink } from "@/components/report/ReportLink";
import { accountsEnabled } from "@/lib/accounts/config";
import { buildPageMetadata, clampDescription, BASE_URL } from "@/lib/pageMetadata";
import { buildBreadcrumbSchema } from "@/lib/structuredData";

export const dynamicParams = false;

export function generateStaticParams() {
  return SIMULATORS.map((simulator) => ({ id: simulator.id }));
}

type SimulatorPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: SimulatorPageProps): Promise<Metadata> {
  const { id } = await params;
  const simulator = getSimulator(id);
  if (!simulator) return {};
  return buildPageMetadata({
    title: `${simulator.name} simulator`,
    description: clampDescription(simulator.description),
    path: simulatorPath(simulator.id),
  });
}

export default async function SimulatorPage({ params }: SimulatorPageProps) {
  const { id } = await params;
  const simulator = getSimulator(id);
  if (!simulator) notFound();

  const Instrument = await SIMULATOR_LOADERS[simulator.id]();
  const next = SIMULATORS[SIMULATORS.indexOf(simulator) + 1];
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", url: BASE_URL },
    { name: "Simulators", url: `${BASE_URL}/simulators` },
    { name: simulator.name, url: `${BASE_URL}${simulatorPath(simulator.id)}` },
  ]);

  return (
    <div className="wrap pt-4 pb-22">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* The lesson link sits at the right where it fits beside the lede, and drops below where not. */}
      <header className="mb-5 flex flex-wrap items-baseline-last justify-between gap-x-10">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="small">
            <Link href="/simulators" className="inline-flex min-h-11 items-center underline">
              Simulators
            </Link>
          </nav>
          <h1 className="text-t5 leading-[1.12] wrap-break-word hyphens-auto [hyphenate-limit-chars:12]">{simulator.name}</h1>
          <p className="lede mt-2 max-[700px]:hidden">{curlQuotes(simulator.why)}</p>
        </div>
        {simulator.lesson ? (
          <p className="mt-2 max-[700px]:hidden">
            Lesson:{" "}
            {/* Padding on an inline link makes a 44 px target without moving the line. */}
            <Link href={simulator.lesson.href} className="py-3 underline">
              {curlQuotes(simulator.lesson.title)}
            </Link>
          </p>
        ) : null}
      </header>

      <Instrument />

      {/* On a phone the words come after the instrument, or its button is off the first screen. */}
      <div className="mt-6 min-[700px]:hidden">
        <p className="font-serif text-t3 leading-normal">{curlQuotes(simulator.why)}</p>
        {simulator.lesson ? (
          <p className="mt-3">
            Lesson:{" "}
            <Link href={simulator.lesson.href} className="py-3 underline">
              {curlQuotes(simulator.lesson.title)}
            </Link>
          </p>
        ) : null}
      </div>

      <p className="mt-9">
        <Link href={START_LEARNING_HREF} className="btn min-h-12 max-[700px]:w-full">
          New to this? Start with lesson 1
        </Link>
      </p>
      <p className="mt-5 flex flex-wrap gap-x-8">
        {next ? (
          <Link href={simulatorPath(next.id)} className="inline-flex min-h-11 items-center underline">
            Next: {next.name}
          </Link>
        ) : null}
        <Link href="/simulators" className="inline-flex min-h-11 items-center underline">
          All simulators
        </Link>
        <ReportLink
          key={simulator.id}
          page={simulatorPath(simulator.id)}
          online={accountsEnabled()}
          className="inline-flex min-h-11 items-center underline"
        />
      </p>
    </div>
  );
}
