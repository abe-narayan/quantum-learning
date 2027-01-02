"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, ArrowHead, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/*
 * z = 0.6 + 0.8i and its conjugate. |z| = √(0.36 + 0.64) = 1, so both sit on
 * the unit circle, and θ = atan2(0.8, 0.6) = 53.13°.
 */
const A = 0.6;
const B = 0.8;
const THETA = Math.atan2(B, A);

const px = (value: number) => Math.round(value * 100) / 100;

function draw({ width, narrow }: Frame) {
  const r = narrow ? 120 : 168;
  const cx = Math.round(width / 2);
  const cy = Math.round(r * 1.2) + 26;
  const at = (re: number, im: number): Point => [px(cx + re * r), px(cy - im * r)];
  const tip = at(A, B);
  const mirror = at(A, -B);

  /* The arc of the angle from the real axis to z (sign 1) or to z* (sign −1). */
  const arc = (sign: 1 | -1) => {
    const radius = r * 0.24;
    const end: Point = [px(cx + radius * Math.cos(THETA)), px(cy - sign * radius * Math.sin(THETA))];
    const before: Point = [
      px(cx + radius * Math.cos(THETA - 0.2)),
      px(cy - sign * radius * Math.sin(THETA - 0.2)),
    ];
    return (
      <>
        <path
          d={`M${cx + radius} ${cy}A${radius} ${radius} 0 0 ${sign === 1 ? 0 : 1} ${end[0]} ${end[1]}`}
          fill="none"
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
        />
        <ArrowHead from={before} tip={end} />
      </>
    );
  };

  const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };

  return {
    height: 2 * cy,
    content: (
      <>
        <circle cx={cx} cy={cy} r={r} fill="none" {...axis} opacity={0.45} />
        <line x1={cx - r * 1.22} y1={cy} x2={cx + r * 1.22} y2={cy} {...axis} />
        <line x1={cx} y1={cy - r * 1.2} x2={cx} y2={cy + r * 1.2} {...axis} />
        <Label x={cx + r * 1.22 + 6} y={cy + 5.5}>
          Re
        </Label>
        <Label x={cx + 8} y={cy - r * 1.2 + 4}>
          Im
        </Label>
        {(
          [
            ["1", r, 0, 8, 20],
            ["−1", -r, 0, -10, 20],
          ] as const
        ).map(([text, dx, dy, lx, ly]) => (
          <g key={text}>
            <line x1={cx + dx} y1={cy + dy - TICK_LENGTH / 2} x2={cx + dx} y2={cy + dy + TICK_LENGTH / 2} {...axis} />
            <Tex x={cx + dx + lx} y={cy + dy + ly} anchor={lx > 0 ? "start" : "end"} halo="ground">
              {text}
            </Tex>
          </g>
        ))}
        <Tex x={cx - 8} y={cy - r - 7} anchor="end">
          i
        </Tex>
        <Tex x={cx - 8} y={cy + r + 18} anchor="end">
          −i
        </Tex>

        {/* The two parts of z, read off the axes. */}
        <path d={`M${cx} ${tip[1]}H${tip[0]}V${cy}`} fill="none" {...axis} strokeDasharray={LEVEL_DASH} />
        <path d={`M${tip[0]} ${cy}V${mirror[1]}`} fill="none" {...axis} strokeDasharray={LEVEL_DASH} />
        <Tex x={(cx + tip[0]) / 2} y={tip[1] - 9} anchor="middle" halo="ground">
          a = 0.6
        </Tex>
        <Tex x={tip[0] + 8} y={(cy + tip[1]) / 2 + 6} halo="ground">
          b = 0.8
        </Tex>
        <Tex x={tip[0] + 8} y={(cy + mirror[1]) / 2 + 6} halo="ground">
          −b
        </Tex>

        {arc(1)}
        {arc(-1)}
        <Tex x={cx + r * 0.3} y={cy - r * 0.11} halo="ground">
          θ
        </Tex>
        <Tex x={cx + r * 0.3} y={cy + r * 0.11 + 11} halo="ground">
          −θ
        </Tex>

        <Arrow from={[cx, cy]} to={tip} />
        <Arrow from={[cx, cy]} to={mirror} width={STROKE.line} />
        {/* High enough on the arrow that the words stay right of the Im axis. */}
        <Tex x={px(cx + 0.65 * (tip[0] - cx) - 6)} y={px(cy + 0.65 * (tip[1] - cy))} anchor="end" halo="ground">
          r = 1
        </Tex>
        <circle cx={tip[0]} cy={tip[1]} r={4} fill={COLOR.ink} />
        <circle cx={mirror[0]} cy={mirror[1]} r={4} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        <Tex x={tip[0] + 6} y={tip[1] - 10} halo="ground">
          z = a + bi
        </Tex>
        <Tex x={mirror[0] + 6} y={mirror[1] + 22} halo="ground">
          z^* = a − bi
        </Tex>
      </>
    ),
  };
}

export function ComplexPlanePoint() {
  return (
    <Figure
      className="not-prose"
      caption="One number and its conjugate, here z = 0.6 + 0.8i with r = 1 and θ = 53.1°. Conjugation mirrors the point in the real axis. This z happens to lie on the unit circle, but in general r can be any length."
    >
      <FigureCanvas
        shrink
        label="The complex plane with a unit circle. The point z = 0.6 + 0.8i lies on the circle, reached by an arrow of length r = 1 at angle θ = 53.1 degrees from the positive real axis. Dashed lines show its real part a = 0.6 and imaginary part b = 0.8. Its conjugate z* = 0.6 − 0.8i is the mirror image below the real axis, at angle −θ."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
