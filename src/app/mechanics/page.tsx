import type { Metadata } from "next";
import { TrackPage } from "@/components/pillar/TrackPage";
import { PotentialsFigure } from "@/components/visualizations/tracks/PotentialsFigure";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Mechanics",
  description:
    "The mathematical and physical foundation of quantum theory, from the failure of classical physics through the hydrogen atom and beyond.",
  path: "/mechanics",
});

export default function MechanicsPage() {
  return (
    <TrackPage
      pillar="quantum-mechanics"
      lede="Quantum theory built up from linear algebra, with the main results derived."
    >
      <PotentialsFigure />
    </TrackPage>
  );
}
