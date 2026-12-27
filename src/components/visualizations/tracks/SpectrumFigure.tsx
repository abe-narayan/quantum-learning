import { Figure } from "@/components/figure/Figure";
import { MathText } from "@/components/ui/MathText";
import { WellSpectrumPlot } from "./WellSpectrumPlot";
import { PACKET, SCATTERING_ENERGY, WELL, X_MAX, wellSpectrum } from "./wellSpectrum";

export function SpectrumFigure() {
  return (
    <Figure
      panel
      caption={
        <MathText
          text={`A square well ${WELL.depth} deep and ${2 * WELL.halfWidth} wide ($\\hbar=m=1$) has three bound states and, from zero up, a continuum. The second graph shows $\\langle\\psi|E(\\lambda)\\psi\\rangle$, the probability of measuring $\\lambda$ or less in a wave packet $\\psi$ (centered at $x=${PACKET.center}$, width ${PACKET.width}, mean momentum ${PACKET.momentum}), where $E(\\lambda)$ projects onto energies up to $\\lambda$. The spectral theorem puts the steps and the smooth rise in one formula, $H=\\int\\lambda\\,dE(\\lambda)$. Wave functions are scaled to fit between the levels.`}
        />
      }
    >
      <WellSpectrumPlot
        {...wellSpectrum(E_TOP)}
        depth={WELL.depth}
        halfWidth={WELL.halfWidth}
        xMax={X_MAX}
        scatteringEnergy={SCATTERING_ENERGY}
      />
    </Figure>
  );
}

/** The highest energy drawn. */
const E_TOP = 9;
