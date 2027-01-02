import type { Metadata } from "next";
import { TrackPage } from "@/components/pillar/TrackPage";
import { TranspileFigure } from "@/components/visualizations/tracks/TranspileFigure";
import { getLessonMeta } from "@/lib/content/lessons";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Quantum Software",
  description: "The simulators, compilers, and SDKs used to program, test, and run quantum algorithms.",
  path: "/software",
});

const COMPILATION = "quantum-software/compilation-and-hybrid-algorithms/quantum-compilation-and-transpilation";

export default function SoftwarePage() {
  const { title } = getLessonMeta(COMPILATION)!;
  return (
    <TrackPage
      pillar="quantum-software"
      lede="How a circuit is written as code, simulated, compiled for a chip and run in a loop with a classical computer."
    >
      <TranspileFigure lesson={{ href: `/lessons/${COMPILATION}`, title }} />
    </TrackPage>
  );
}
