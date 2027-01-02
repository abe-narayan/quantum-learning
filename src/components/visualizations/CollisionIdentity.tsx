"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, ArrowHead, Label, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Row times, in units of the time between a row and the meeting. */
const TIMES = [-1, 0, 1] as const;
const ROW_Y = [108, 214, 320] as const;
const BALL = 11;
/* Height of one packet's density. Two on top of each other are twice as tall. */
const PEAK = 34;

/**
 * A head-on collision of two identical particles, time running downward: two
 * classical balls with their paths, and the quantum density of the same event.
 */
export function CollisionIdentity({ ariaLabel }: { ariaLabel: string }) {
  function draw({ width }: Frame) {
    const column = (width - 16) / 2;
    const reach = 0.3 * column;
    const sigma = reach / 2.8;
    const left = column / 2;
    const right = width - column / 2;
    const rowY = (t: number) => ROW_Y[1] + t * (ROW_Y[2] - ROW_Y[1]);
    /* Equal masses bounce and exchange velocities, so ball 1 stays on the left. */
    const offset = (t: number) => Math.max(BALL, reach * Math.abs(t));

    /* The two paths, carried a little past the last row for their arrowheads. */
    const path = (side: -1 | 1): Point[] => {
      const last = 1.24;
      const corner = BALL / reach;
      return [-1, -corner, corner, last].map((t): Point => [left + side * offset(t), rowY(t)]);
    };

    /* The density of finding a particle at x: the two packets added. */
    const density = (x: number, centre: number) =>
      [-centre, centre].reduce((sum, c) => sum + Math.exp(-((x - c) ** 2) / (2 * sigma * sigma)), 0);

    return {
      height: 414,
      content: (
        <>
          <Label x={left} y={18} anchor="middle">
            <tspan fontWeight={600}>Classical balls</tspan>
          </Label>
          <Label x={right} y={18} anchor="middle">
            <tspan fontWeight={600}>Quantum particles</tspan>
          </Label>

          {([-1, 1] as const).map((side) => {
            const points = path(side);
            const [before, tip] = [points[2], points[3]];
            return (
              <g key={side}>
                <polyline
                  points={points.join(" ")}
                  fill="none"
                  stroke={COLOR.ink}
                  strokeWidth={STROKE.outline}
                  strokeDasharray={side === 1 ? "10 5" : undefined}
                />
                <ArrowHead from={before} tip={tip} />
                {TIMES.map((t) => (
                  <g key={t}>
                    <circle
                      cx={left + side * offset(t)}
                      cy={rowY(t)}
                      r={BALL}
                      fill={COLOR.classical}
                      stroke={COLOR.edge}
                      strokeWidth={STROKE.outline}
                    />
                    <Label x={left + side * (offset(t) + BALL + 9)} y={rowY(t) + 5.5} anchor="middle" halo="ground">
                      {side === -1 ? "1" : "2"}
                    </Label>
                  </g>
                ))}
              </g>
            );
          })}

          {TIMES.map((t, row) => {
            const base = ROW_Y[row] + 12;
            const centre = reach * Math.abs(t);
            const n = Math.ceil(column / 2);
            const points = Array.from({ length: n + 1 }, (_, i) => {
              const x = -column / 2 + (column * i) / n;
              return `${(right + x).toFixed(1)} ${(base - PEAK * density(x, centre)).toFixed(1)}`;
            });
            const line = `M${points.join("L")}`;
            return (
              <g key={t}>
                <path d={`${line}V${base}H${right - column / 2}Z`} fill={COLOR.fill} />
                <line x1={right - column / 2} y1={base} x2={right + column / 2} y2={base} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                <path d={line} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
                {t !== 0 &&
                  ([-1, 1] as const).map((side) => {
                    const x = right + side * centre;
                    const y = base - PEAK - 11;
                    /* Toward the meeting before it, away from it after. */
                    const direction = t < 0 ? -side : side;
                    return (
                      <g key={side}>
                        <Arrow from={[x - direction * 13, y]} to={[x + direction * 13, y]} width={STROKE.outline} />
                        <Label x={x} y={y - 10} anchor="middle">
                          {t > 0 ? "?" : side < 0 ? "from left" : "from right"}
                        </Label>
                      </g>
                    );
                  })}
              </g>
            );
          })}

          <Label x={left} y={408} anchor="middle" muted>
            position
          </Label>
          <Label x={right} y={408} anchor="middle" muted>
            position
          </Label>
        </>
      ),
    };
  }

  return (
    <Figure
      className="not-prose"
      caption="Time runs downward. The balls carry their numbers through the collision because each has an unbroken path. The curve is the density of finding a particle at each position. It looks the same whether the two packets passed through each other or bounced, so nothing in it says which outgoing hump came in from the left. Simplified: the packets do not spread, and their momenta are taken to differ by much more than their momentum spread."
    >
      <FigureCanvas shrink label={ariaLabel} draw={draw} widths={[350, 640]} />
    </Figure>
  );
}
