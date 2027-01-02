/**
 * Matter waves added into a pulse, for three spreads of momentum: none, 2%
 * and 8% of the middle value. Each pulse is the real part of a Gaussian packet,
 * so its spread in position is exactly h/(4π Δp). Drawn on the server.
 *
 * Units: position in middle wavelengths λ, momentum in h/λ. In them
 * Δx Δp = 1/(4π), and the wave of momentum p is cos(2πpx).
 */
import { Figure } from "@/components/figure/Figure";
import { Label } from "@/components/figure/marks";
import { COLOR, EXTENSION_OPACITY, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { StaticSheets } from "@/components/figure/StaticSheets";

const ROWS = [
  { name: "one wavelength", note: "spread 0", dp: 0 },
  { name: "a narrow range", note: "spread 2%", dp: 0.02 },
  { name: "a wide range", note: "spread 8%", dp: 0.08 },
] as const;

const HALF = 10;
const P = [0.7, 1.3] as const;
/** From this width on, the momenta stand beside the waves. On less, above them. */
const BESIDE = 500;

const spreadOfPosition = (dp: number) => 1 / (4 * Math.PI * dp);

/* The sum of all the waves, with its highest point at 1. */
const pulse = (dp: number) => (x: number) =>
  Math.cos(2 * Math.PI * x) * (dp ? Math.exp(-((x / (2 * spreadOfPosition(dp))) ** 2)) : 1);

const px = (value: number) => Math.round(value * 100) / 100;

function draw({ width }: { width: number }) {
  const stacked = width < BESIDE;
  const amplitude = 34;
  const rowHeight = stacked ? 140 : 118;
  const keyWidth = stacked ? 148 : 168;
  const keyLeft = stacked ? width - keyWidth - 6 : 4;
  const left = stacked ? 4 : keyWidth + 36;
  /* On a phone the momentum axis stands above the rows, over its column. */
  const start = stacked ? 58 : 0;
  const right = width - 6;
  const x = (v: number) => px(left + ((v + HALF) / (2 * HALF)) * (right - left));
  const p = (v: number) => px(keyLeft + ((v - P[0]) / (P[1] - P[0])) * keyWidth);
  const bottom = start + ROWS.length * rowHeight + 4;
  const axis = stacked ? start - 8 : bottom;

  return {
    height: bottom + 52,
    content: (
      <>
        {ROWS.map(({ name, note, dp }, i) => {
          const top = start + i * rowHeight;
          const floor = top + (stacked ? 54 : 98);
          const middle = top + (stacked ? 98 : 64);
          const stem = stacked ? 42 : 50;
          const samples = Math.ceil((right - left) * 2);
          const wave = Array.from({ length: samples + 1 }, (_, j) => {
            const v = -HALF + (2 * HALF * j) / samples;
            return `${j ? "L" : "M"}${x(v)} ${px(middle - amplitude * pulse(dp)(v))}`;
          }).join("");
          const hill = Array.from({ length: 121 }, (_, j) => {
            const v = P[0] + ((P[1] - P[0]) * j) / 120;
            return `${p(v)} ${px(floor - stem * Math.exp(-((v - 1) ** 2) / (2 * (dp || 1) ** 2)))}`;
          }).join("L");
          return (
            <g key={name}>
              <Label x={4} y={top + 20}>
                {name}
              </Label>
              {stacked && (
                <Label x={4} y={top + 41} muted>
                  {note}
                </Label>
              )}
              {dp === 0 ? (
                <line x1={p(1)} x2={p(1)} y1={floor} y2={floor - stem} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
              ) : (
                <>
                  <path d={`M${hill}L${p(P[1])} ${floor}L${p(P[0])} ${floor}Z`} fill={COLOR.fill} />
                  <path d={`M${hill}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
                </>
              )}
              <line x1={p(P[0])} x2={p(P[1])} y1={floor} y2={floor} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <line x1={left} x2={right} y1={middle} y2={middle} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
              <path d={wave} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
            </g>
          );
        })}
        {[0.8, 1, 1.2].map((v) => (
          <g key={v}>
            <line
              x1={p(v)}
              x2={p(v)}
              y1={axis}
              y2={axis + (stacked ? -TICK_LENGTH : TICK_LENGTH)}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
            />
            <Label x={p(v)} y={axis + (stacked ? -12 : 24)} anchor="middle" muted>
              {v}
            </Label>
          </g>
        ))}
        <line x1={p(P[0])} x2={p(P[1])} y1={axis} y2={axis} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Label x={p(1)} y={axis + (stacked ? -34 : 46)} anchor="middle" muted>
          momentum, h/λ
        </Label>
        <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {[-8, -4, 0, 4, 8].map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1={bottom} y2={bottom + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Label x={x(v)} y={bottom + 24} anchor="middle" muted>
              {v < 0 ? `−${-v}` : v}
            </Label>
          </g>
        ))}
        <Label x={px((left + right) / 2)} y={bottom + 46} anchor="middle" muted>
          position, wavelengths λ
        </Label>
      </>
    ),
  };
}

export function WavesIntoPulse() {
  return (
    <Figure
      className="not-prose"
      caption="Hills show how likely each momentum is, all drawn equally tall. With each is the wave its momenta add up to. Momentum spreads: 0, 2% and 8% of the middle momentum h/λ. Position spreads of the two pulses: 4.0 and 1.0 wavelengths."
    >
      <StaticSheets
        id="waves-into-pulse"
        label="Three rows. In the first, a single momentum gives an even wave that fills the whole line. In the second, a narrow hill of momenta gives a long pulse, a fifth as high 10 wavelengths from its middle. In the third, a hill four times as wide gives a short pulse, nearly gone 4 wavelengths from its middle."
        draw={draw}
      />
    </Figure>
  );
}
