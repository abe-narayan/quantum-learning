import { Figure } from "@/components/figure/Figure";
import { MathText } from "@/components/ui/MathText";
import { MatrixRow, type MatrixBasis, type MatrixPanel } from "./MatrixGrid";
import { MatrixPresetSwitch } from "./MatrixPresetSwitch";

export type MatrixPreset = {
  /** Button text, with math between `$...$`. */
  label: string;
  panels: MatrixPanel[];
};

/** Past this many characters two choices no longer sit side by side on a phone. */
const LONG_LABEL = 24;
const length = (label: string) => label.replace(/\\[a-zA-Z]+|[$\\{}_^]/g, "").length;

/**
 * `MatrixGrid` behind a choice of examples. A Server Component: every example
 * is typeset at build time and the browser only switches between them. Cells
 * are plain data (`matrixToCells` in the lesson's own MDX body).
 */
export function MatrixGridExplorer({
  presets,
  ariaLabel,
  basis,
  digits,
}: {
  presets: MatrixPreset[];
  ariaLabel: string;
  /** For every panel that does not name its own. */
  basis?: MatrixBasis;
  digits?: number;
}) {
  const options = presets.map((preset) => ({
    label: <MathText text={preset.label} />,
    content: (
      <MatrixRow
        panels={preset.panels.map((panel) => ({ basis, ...panel }))}
        digits={digits}
        ariaLabel={ariaLabel}
      />
    ),
  }));
  const shape = ({ panels }: MatrixPreset) => panels.map((p) => `${p.cells.length}x${p.cells[0]?.length}`).join();
  const oneShape = new Set(presets.map(shape)).size === 1;
  const columns = presets.length > 4 ? "grid-cols-3 sm:grid-cols-6" : "";
  const stack = presets.some((preset) => length(preset.label) > LONG_LABEL) ? "max-sm:grid-cols-1" : "";

  return (
    <Figure>
      {options.length > 1 ? (
        <MatrixPresetSwitch
          label={ariaLabel}
          options={options}
          holdHeight={oneShape}
          className={`not-prose mb-5 max-w-measure ${columns} ${stack}`}
        />
      ) : (
        options[0].content
      )}
    </Figure>
  );
}
