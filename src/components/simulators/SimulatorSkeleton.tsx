import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { Loading } from "@/components/ui/LoadingMark";
import { cn } from "@/lib/utils";

export type SimulatorSkeletonVariant = "standard" | "hero" | "heroWide";

/** Rendered height of each simulator on its own page, measured in boxes 350,
 *  676 and 1281 px wide, so that what follows does not jump when it loads. */
const LOADED_HEIGHT: Record<string, [narrow: number, middle: number, wide: number]> = {
  "bloch-sphere": [1869, 1300, 843],
  "complex-amplitude-explorer": [1187, 969, 684],
  "compare-states-explorer": [1302, 1024, 716],
  "density-matrix-explorer": [1398, 1049, 749],
  "two-qubit-explorer": [1682, 1307, 1004],
  "circuit-builder": [1205, 1136, 804],
  "chsh-bell-test": [1405, 1238, 915],
  "rabi-explorer": [1539, 1138, 804],
  "noise-explorer": [1521, 1182, 796],
  "wavefunction-explorer": [1355, 1168, 855],
  "hydrogen-orbital-explorer": [1359, 1237, 942],
  "grover-explorer": [1175, 1106, 779],
  "period-finding-explorer": [1592, 1303, 978],
  "qaoa-explorer": [1292, 1081, 749],
  "syndrome-explorer": [791, 896, 698],
};

/** The same inside a lesson, at windows 390, 768 and 1440 px wide, where the
 *  boxes are 350, 676 and 957 px. */
const EMBED_HEIGHT: Record<string, [narrow: number, middle: number, wide: number]> = {
  "bloch-sphere": [1898, 1335, 865],
  "complex-amplitude-explorer": [1297, 971, 716],
  "compare-states-explorer": [1359, 1057, 779],
  "density-matrix-explorer": [1400, 1051, 754],
  "three-component-mixture": [1302, 1090, 747],
  "two-qubit-explorer": [1684, 1309, 1004],
  "circuit-builder": [1256, 1138, 848],
  "chsh-bell-test": [1405, 1242, 915],
  "rabi-explorer": [1539, 1139, 804],
  "noise-explorer": [1521, 1152, 801],
  "wavefunction-explorer": [1358, 1170, 860],
  "hydrogen-orbital-explorer": [1359, 1239, 944],
  "grover-explorer": [1226, 1108, 857],
  "period-finding-explorer": [1593, 1308, 1003],
  "qaoa-explorer": [1292, 1083, 749],
  "syndrome-explorer": [791, 896, 698],
  "entanglement-correlation": [704, 626, 601],
  "superposition-journey": [974, 957, 736],
  "tunneling-intro": [429, 474, 561],
  "wave-interference": [956, 851, 851],
};

/**
 * What a simulator looks like before it loads: its space, held, and one line.
 * The swap happens while the reader is looking, so it holds the height that the
 * simulator will have, on its own page or inside a lesson.
 *
 * Simulators are not rendered on the server, so this is also what a printed
 * lesson shows. On paper it is a sentence and no empty space.
 */
function Waiting({ className }: { className: string }) {
  return (
    <div className={cn("flex items-center justify-center text-center text-t1 text-ink-2 print:hidden", className)}>
      <Loading role={null}>Loading…</Loading>
    </div>
  );
}

export function SimulatorSkeleton({
  name = "",
  variant = "standard",
  className,
}: {
  /** Which simulator this holds the place of, inside a lesson. */
  name?: string;
  variant?: SimulatorSkeletonVariant;
  className?: string;
}) {
  const height = LOADED_HEIGHT[usePathname()?.match(/^\/simulators\/([^/]+)$/)?.[1] ?? ""] ?? EMBED_HEIGHT[name];
  return (
    <div role="status" className={cn("not-prose", className)}>
      {variant === "standard" ? (
        // The picture and playback strip of SimulatorFrame, at its heights, and
        // room for the settings that stack under them in a narrow box.
        <div className="panel @container print:hidden">
          <div
            // A fixed height, because some figures are lower than these parts together.
            className="h-(--narrow) overflow-hidden @min-[560px]:h-(--middle) @min-[880px]:h-(--wide)"
            style={height && ({ "--narrow": `${height[0]}px`, "--middle": `${height[1]}px`, "--wide": `${height[2]}px` } as CSSProperties)}
          >
            <Waiting className="min-h-[clamp(260px,85cqi,530px)] min-[701px]:min-h-[clamp(260px,min(100vh_-_240px,85cqi),530px)]" />
            <div className="h-18 border-t border-rule" />
            <div className="min-h-135 border-t border-rule @min-[560px]:min-h-65 @min-[880px]:hidden" />
          </div>
        </div>
      ) : (
        // The hero simulators sit in a panel their page draws.
        <Waiting className={variant === "hero" ? "min-h-136" : "min-h-124"} />
      )}
      <p className="hidden print:block">Interactive simulator. View online to run it.</p>
    </div>
  );
}
