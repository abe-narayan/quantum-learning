"use client";

/**
 * The state as one dial per basis state: the arrow's length is the size of the
 * amplitude and its angle is the phase, with the chance of that result below.
 */
import { amplitudeText, DialMark } from "@/components/figure/Dial";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import type { StateVector } from "@/lib/quantum/state";
import { percent } from "./narration";

const PRESENT = 1e-9;

export function Amplitudes({ state }: { state: StateVector }) {
  const terms = state.amplitudes.map((amplitude, i) => ({
    amplitude,
    name: state.basisLabel(i),
    chance: amplitude.magnitudeSquared(),
  }));
  const present = terms.filter((t) => t.chance > PRESENT);
  const absent = terms.length - present.length;
  const label = `The state. ${present
    .map((t) => `|${t.name}⟩ has amplitude ${amplitudeText(t.amplitude)} and chance ${percent(t.chance)}`)
    .join("; ")}.${absent ? ` The other ${absent === 1 ? "amplitude is" : `${absent} amplitudes are`} 0.` : ""}`;

  const draw = ({ width, narrow }: Frame) => {
    // All in one row when a dial and its number fit, else four to a row.
    const perRow = terms.length * 96 <= width ? terms.length : 4;
    // A fixed cell from the left edge, so that the dials stay put when a qubit is added.
    const cell = Math.min(112, width / perRow);
    // Narrow dials keep what room there is: a short arrow needs a shaft behind its head.
    const r = narrow ? Math.min(38, Math.floor(cell / 2) - 5) : Math.min(44, Math.floor(cell / 2) - 12);
    // A narrow dial has its complex amplitude on two lines.
    const row = 2 * r + (narrow ? 100 : 84);
    const values = terms.map((t) => {
      const value = t.chance > PRESENT ? amplitudeText(t.amplitude) : "0";
      const split = narrow ? value.match(/^(.+) ([+−] .+)$/) : null;
      return split ? [split[1], split[2]] : [value];
    });
    // One height for every percentage, lower only if some number took two lines.
    const chanceY = values.some((lines) => lines.length > 1) ? 62 : 44;

    return {
      // On a phone, room for the eight dials of three qubits, so that nothing under them moves.
      height: Math.ceil((narrow ? 8 : terms.length) / perRow) * row,
      content: terms.map((t, i) => {
        // The first dial's edge is on the drawing's edge; 2 spare px for a wide amplitude.
        const x = r + 2 + cell * (i % perRow);
        const top = row * Math.floor(i / perRow);
        const cy = top + 30 + r;
        const there = t.chance > PRESENT;
        return (
          <g key={t.name}>
            <Tex x={x} y={top + 18} anchor="middle">{`|${t.name}⟩`}</Tex>
            <g opacity={there ? 1 : 0.45}>
              <DialMark cx={x} cy={cy} r={r} amplitude={t.amplitude} />
            </g>
            {values[i].map((line, k) => (
              <Label key={k} x={x} y={cy + r + 22 + 18 * k} anchor="middle" muted={!there}>
                {line}
              </Label>
            ))}
            {there && (
              <g fontWeight={600}>
                <Label x={x} y={cy + r + chanceY} anchor="middle">
                  {percent(t.chance)}
                </Label>
              </g>
            )}
          </g>
        );
      }),
    };
  };

  return <FigureCanvas label={label} draw={draw} widths={[350, 684, 900]} />;
}
