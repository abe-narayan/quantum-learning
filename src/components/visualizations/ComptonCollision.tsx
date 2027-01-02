/**
 * Compton's collision at 90° with molybdenum X-rays (71.1 pm): a photon in, a
 * photon and an electron out, and the same momentum arrows added head to tail.
 * All lengths and angles are true. Drawn on the server.
 */
import { Figure } from "@/components/figure/Figure";
import { Arrow, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { comptonShiftPm, photonEnergyKev, photonMomentum } from "@/lib/quantum/comptonScattering";

const BEFORE = 71.1;
const AFTER = BEFORE + comptonShiftPm(90);
/** The second photon's momentum as a share of the first one's. */
const SHARE = photonMomentum(AFTER) / photonMomentum(BEFORE);
const keV = (value: number) => `${value.toFixed(2)} keV`;
const IN = photonEnergyKev(BEFORE);
const OUT = photonEnergyKev(AFTER);

const px = (value: number) => Math.round(value * 100) / 100;

function draw({ width }: { width: number }) {
  const wide = width >= 500;
  /* Length of the first photon's momentum arrow. */
  const unit = wide ? 128 : 104;
  const up = px(unit * SHARE);

  const hit: Point = [unit + (wide ? 22 : 18), up + 52];
  const [x, y] = hit;
  const sum: Point = wide ? [width - unit - 24, y + 52] : [x - 4, 2 * y + up + 46];
  const [sx, sy] = sum;
  const height = wide ? 2 * up + 76 : sy + 34;

  return {
    height,
    content: (
      <>
        <Label x={0} y={18} muted>
          The collision
        </Label>
        <line
          x1={x}
          y1={y}
          x2={x + unit * 0.72}
          y2={y}
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
          strokeDasharray={LEVEL_DASH}
        />
        <path d={`M${x + 28} ${y}a28 28 0 0 0 -28 -28`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Tex x={x + 30} y={y - 20}>
          θ = 90°
        </Tex>
        <Arrow from={[x - 14 - unit, y]} to={[x - 14, y]} />
        <Arrow from={[x, y]} to={[x, px(y - up)]} />
        <Arrow from={[x, y]} to={[x + unit, px(y + up)]} />
        <circle cx={x} cy={y} r={7} fill={COLOR.ink} />
        <Label x={x - 14 - unit} y={y - 12}>
          photon in
        </Label>
        <Label x={x - 14 - unit} y={y + 24}>
          {keV(IN)}
        </Label>
        <Label x={x + 12} y={px(y - up + 12)}>
          photon out
        </Label>
        <Label x={x + 12} y={px(y - up + 32)}>
          {keV(OUT)}
        </Label>
        <Label x={px(x + unit * 0.5 - 14)} y={px(y + up * 0.5 + 26)} anchor="end">
          electron
        </Label>
        <Label x={px(x + unit * 0.5 - 14)} y={px(y + up * 0.5 + 46)} anchor="end">
          {keV(IN - OUT)}
        </Label>

        <Label x={wide ? sx - 24 : 0} y={wide ? 18 : px(sy - up - 26)} muted>
          The momenta added
        </Label>
        <Arrow from={sum} to={[sx + unit, sy]} />
        <Arrow from={sum} to={[sx, px(sy - up)]} />
        <Arrow from={[sx, px(sy - up)]} to={[sx + unit, sy]} />
        <Label x={sx + unit / 2} y={sy + 24} anchor="middle">
          photon in
        </Label>
        <Label x={sx - 10} y={px(sy - up / 2 - 4)} anchor="end">
          photon
        </Label>
        <Label x={sx - 10} y={px(sy - up / 2 + 16)} anchor="end">
          out
        </Label>
        <Label x={px(sx + unit * 0.5 + 12)} y={px(sy - up * 0.5 - 8)}>
          electron
        </Label>
      </>
    ),
  };
}

export function ComptonCollision() {
  return (
    <Figure
      className="not-prose"
      caption="An X-ray photon of 71.1 pm leaves at 90° to its first direction. Arrows are momenta, with true lengths and angles. The two arrows after the collision, joined end to end, make the arrow before it. The dot is not to scale."
    >
      <StaticSheets
        id="compton-collision"
        label="A photon of 17.44 kiloelectronvolts comes from the left and meets an electron at rest. A photon of 16.86 kiloelectronvolts leaves straight up, at 90 degrees to the first direction. The electron leaves to the lower right, 44 degrees below the first direction, with 0.58 kiloelectronvolts. Beside this, the momentum arrows are added. The arrow of the outgoing photon followed by the arrow of the electron ends where the arrow of the incoming photon ends. The arrow of the outgoing photon is 3 percent shorter than that of the incoming one."
        draw={draw}
      />
    </Figure>
  );
}
