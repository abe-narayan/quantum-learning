"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const NAMES = 92;
const BAR = 24;

/** For each outcome, the measured probability over the readout-corrected one. */
export function ReadoutCorrectionBars({
  measured,
  corrected,
}: {
  measured: readonly number[];
  corrected: readonly number[];
}) {
  const percent = (p: number) => `${Math.round(100 * p)}%`;
  const draw = ({ width }: Frame) => {
    const full = width - NAMES - 52;
    const groupTop = (k: number) => k * 116;
    return {
      height: 2 * 116 - 14,
      content: (
        <>
          {([0, 1] as const).map((k) => {
            const top = groupTop(k);
            const color = k === 0 ? COLOR.zero : COLOR.one;
            const rows = [
              { name: "measured", value: measured[k], y: top + 32 },
              { name: "corrected", value: corrected[k], y: top + 32 + BAR + 8 },
            ];
            return (
              <g key={k}>
                <StateDot cx={9} cy={top + 12} r={8} outcome={k} />
                <Tex x={24} y={top + 18}>
                  {`|${k}⟩`}
                </Tex>
                {rows.map((row, i) => (
                  <g key={row.name}>
                    <Label x={0} y={row.y + BAR / 2 + 5.5} muted={i === 0}>
                      {row.name}
                    </Label>
                    {/* Outlined for the raw count, filled once corrected. */}
                    <rect
                      x={NAMES}
                      y={row.y}
                      width={Math.round(row.value * full * 100) / 100}
                      height={BAR}
                      fill={i === 0 ? COLOR.ground : color}
                      stroke={color}
                      strokeWidth={STROKE.outline}
                    />
                    <Label x={Math.round((NAMES + row.value * full + 8) * 100) / 100} y={row.y + BAR / 2 + 5.5}>
                      {percent(row.value)}
                    </Label>
                  </g>
                ))}
                <line x1={NAMES} y1={top + 26} x2={NAMES} y2={top + 94} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="The raw readout (outlined) and the corrected estimate (filled) for each outcome. Correcting for the lopsided misread rate moves 14 points from outcome 0 to outcome 1."
    >
      <FigureCanvas
        label={`Outcome 0: measured ${percent(measured[0])}, corrected ${percent(corrected[0])}. Outcome 1: measured ${percent(measured[1])}, corrected ${percent(corrected[1])}.`}
        draw={draw}
        widths={[350, 560]}
      />
    </Figure>
  );
}
