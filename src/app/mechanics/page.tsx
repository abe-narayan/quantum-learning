import type { Metadata } from "next";
import { TrackPage } from "@/components/pillar/TrackPage";
import { PotentialsFigure } from "@/components/visualizations/tracks/PotentialsFigure";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Quantum Mechanics Course and Problems",
  description:
    "A free quantum mechanics course from linear algebra to the hydrogen atom and beyond, with the main results derived, and practice problems.",
  path: "/mechanics",
});

export default function MechanicsPage() {
  return (
    <TrackPage
      pillar="quantum-mechanics"
      lede="First the experiments that began quantum physics. Then the theory, built up from linear algebra, with the main results derived."
      note="From the third course on you need calculus, which isn’t taught here. Some later courses also use courses from the Computing track."
    >
      <PotentialsFigure />
    </TrackPage>
  );
}
