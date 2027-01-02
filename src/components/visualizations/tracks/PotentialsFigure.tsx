import { Figure } from "@/components/figure/Figure";
import { MathText } from "@/components/ui/MathText";
import { getLessonMeta } from "@/lib/content/lessons";
import { PotentialsPlot, type PotentialId } from "./PotentialsPlot";

const LESSONS: Record<PotentialId, string> = {
  box: "quantum-mechanics/wave-mechanics/the-infinite-square-well",
  oscillator: "quantum-mechanics/wave-mechanics/the-harmonic-oscillator-in-position-space",
  finite: "quantum-mechanics/one-dimensional-systems/the-finite-square-well-setting-up-the-equation",
  barrier: "quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier",
  coulomb: "quantum-mechanics/the-hydrogen-atom/hydrogen-energy-levels",
};

export function PotentialsFigure() {
  const lessons = Object.fromEntries(
    Object.entries(LESSONS).map(([id, slug]) => [
      id,
      { href: `/lessons/${slug}`, title: getLessonMeta(slug)!.title },
    ]),
  ) as Record<PotentialId, { href: string; title: string }>;

  return (
    <Figure
      panel
      caption={
        <MathText text="One electron in five potentials, all on one energy scale and one length scale. Each shaded curve is $|\psi|^2$, which shows how likely the electron is to be found at each place. It stands on its energy level, and the bound states are all drawn to the same height. For hydrogen it is $r^2|\psi|^2$, which shows how likely each distance $r$ from the proton is (s states only). In the finite well the state leaks past the walls, farther for the higher levels. The barrier has no bound states, and any energy above zero is allowed there. Its electron comes in from the left, and the height of that curve is measured against the incoming wave." />
      }
    >
      <PotentialsPlot lessons={lessons} />
    </Figure>
  );
}
