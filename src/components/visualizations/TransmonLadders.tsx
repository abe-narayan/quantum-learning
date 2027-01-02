"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Ket, Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Illustrative numbers: a 5 GHz qubit and gaps that each fall 0.25 GHz. */
const F01 = 5;
const HARMONIC = [F01, F01, F01];
const TRANSMON = [F01, F01 - 0.25, F01 - 0.5];
/** The shortfall of an upper gap is drawn this many times too large. */
const STRETCH = 4;
/** Pixels for the 0→1 gap, which is also the length of every drive arrow. */
const GAP = 60;

/** Where the four levels sit, bottom first. */
function heights(gaps: readonly number[], base: number) {
  return gaps.reduce((ys, gap) => [...ys, ys[ys.length - 1] - GAP * (1 - (STRETCH * (F01 - gap)) / F01)], [base]);
}

function ladder(left: number, title: string, gaps: readonly number[]) {
  const ys = heights(gaps, 230);
  const x1 = left + 30;
  return (
    <g>
      <Label x={x1 + 45} y={18} anchor="middle">
        {title}
      </Label>
      {ys.map((y, n) => (
        <g key={n}>
          <line x1={x1} y1={y} x2={x1 + 90} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Ket x={x1 - 6} y={y + 6} anchor="end" label={String(n)} />
        </g>
      ))}
      {gaps.map((gap, n) => (
        <g key={n}>
          {/* One photon of the drive: always the length of the 0→1 gap. */}
          <Arrow from={[x1 + 20 + 26 * n, ys[n]]} to={[x1 + 20 + 26 * n, ys[n] - GAP]} width={STROKE.outline} />
          <Label x={x1 + 96} y={(ys[n] + ys[n + 1]) / 2 + 6}>
            {gap.toFixed(2)}
          </Label>
        </g>
      ))}
    </g>
  );
}

/**
 * Harmonic and transmon levels side by side, with an arrow as long as the drive
 * photon's energy standing on each rung.
 */
export function TransmonLadders() {
  const draw = ({ width, narrow }: Frame) => {
    const half = narrow ? width / 2 : 250;
    const start = narrow ? 0 : Math.round((width - 2 * half) / 2);
    const inset = Math.max(0, Math.round((half - 158) / 2));
    return {
      height: 266,
      content: (
        <>
          {ladder(start + inset, "LC circuit", HARMONIC)}
          {ladder(start + half + inset, "transmon", TRANSMON)}
          <Label x={start + half} y={260} anchor="middle" muted>
            numbers are gaps in GHz
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose max-w-140"
      caption="Energy levels of a plain LC circuit and of a transmon. Each upright arrow is as long as one photon of a drive tuned to the 0→1 gap. On the left it fits every rung; on the right it fits only the bottom one and overshoots the others. The frequencies are illustrative, and the shortfall of the upper transmon gaps is drawn four times larger than scale."
    >
      <FigureCanvas
        shrink
        label="Two energy ladders with levels 0 to 3. The LC circuit's three gaps are all 5.00 GHz, so a 5.00 GHz drive photon fits each one. The transmon's gaps are 5.00, 4.75 and 4.50 GHz, so the same photon fits only the 0 to 1 gap."
        draw={draw}
        widths={[350, 560]}
      />
    </Figure>
  );
}
