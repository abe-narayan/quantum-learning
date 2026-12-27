import type { Metadata } from "next";
import { TrackPage } from "@/components/pillar/TrackPage";
import { LazyBlochSphereHeroExplorer } from "@/components/simulators/bloch-sphere/LazyBlochSphereHeroExplorer";
import { MathText } from "@/components/ui/MathText";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Computing",
  description:
    "Qubits, gates, and circuits, and the algorithms that give quantum computers their power.",
  path: "/computing",
});

export default function ComputingPage() {
  return (
    <TrackPage
      pillar="quantum-computing"
      lede="Qubits, circuits and the algorithms that use them, from the Bloch sphere to error correction."
    >
      <div className="my-(--gap-figure)">
        <LazyBlochSphereHeroExplorer
          caption={
            <MathText text="The arrow is the state of one qubit. The percentages at the poles are $P(0)$ and $P(1)$, the chances that a measurement reads 0 or 1. X, Z and H each turn the arrow half a turn, about x, z and the axis halfway between them. Drag the tip, or use the arrow keys on it, to start from another state." />
          }
        />
      </div>
    </TrackPage>
  );
}
