import type { Metadata } from "next";
import { TrackPage } from "@/components/pillar/TrackPage";
import { PlatformFigure } from "@/components/visualizations/tracks/PlatformFigure";
import { getLessonMeta } from "@/lib/content/lessons";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Quantum Hardware",
  description: "How qubits are physically built, controlled, read out, and scaled into real devices.",
  path: "/hardware",
});

const CAPSTONE = "quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms";

export default function HardwarePage() {
  const { title } = getLessonMeta(CAPSTONE)!;
  return (
    <TrackPage
      pillar="quantum-hardware"
      lede="How qubits are built as physical objects, and what it takes to cool, drive and read them."
    >
      <PlatformFigure capstone={{ href: `/lessons/${CAPSTONE}`, title }} />
    </TrackPage>
  );
}
