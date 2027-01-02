"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* |α₁| = |α₂|. The first arrow lies along the real axis and the second leads it by δ. */
const SIZE = Math.SQRT1_2;

const CASES = [0, 90, 180].map((degrees) => {
  const delta = (degrees * Math.PI) / 180;
  const re = SIZE * (1 + Math.cos(delta));
  const im = SIZE * Math.sin(delta);
  return { degrees, re, im, squared: Math.round((re * re + im * im) * 1e9) / 1e9 };
});

const HEIGHT = 236;

/** One case, centred in a panel of `width` whose top is at `top`. */
function panel({ degrees, re, im, squared }: (typeof CASES)[number], x0: number, top: number, width: number, unit: number) {
  const side = SIZE * unit;
  /* How far the drawing reaches to the right of the common tail. */
  const span = degrees === 0 ? 2 * side : side;
  const left = Math.round(x0 + (width - span) / 2);
  const base = top + 166;
  const at = (x: number, y: number): Point => [left + x, base - y];
  const thin = STROKE.outline;

  return (
    <g key={degrees}>
      <Label x={x0 + width / 2} y={top + 18} anchor="middle">
        relative phase {degrees}°
      </Label>
      {degrees === 0 && (
        <>
          <Arrow from={at(0, 44)} to={at(side, 44)} width={thin} />
          <Arrow from={at(side, 44)} to={at(2 * side, 44)} width={thin} />
          <Tex x={left + side / 2} y={base - 54} anchor="middle">
            α_1
          </Tex>
          <Tex x={left + 1.5 * side} y={base - 54} anchor="middle">
            α_2
          </Tex>
          <Arrow from={at(0, 0)} to={at(re * unit, im * unit)} />
          <Tex x={left + side} y={base + 24} anchor="middle">
            α_1 + α_2
          </Tex>
        </>
      )}
      {degrees === 90 && (
        <>
          <Arrow from={at(0, 0)} to={at(side, 0)} width={thin} />
          <Arrow from={at(side, 0)} to={at(side, side)} width={thin} />
          <Arrow from={at(0, 0)} to={at(re * unit, im * unit)} />
          <Tex x={left + side / 2} y={base + 24} anchor="middle">
            α_1
          </Tex>
          <Tex x={left + side + 10} y={base - side / 2 + 6}>
            α_2
          </Tex>
          <Tex x={left + side / 2 - 8} y={base - side / 2 - 6} anchor="end">
            α_1 + α_2
          </Tex>
        </>
      )}
      {degrees === 180 && (
        <>
          {/* The second comes straight back, set a little lower so both show. */}
          <Arrow from={at(0, 46)} to={at(side, 46)} width={thin} />
          <Arrow from={at(side, 30)} to={at(0, 30)} width={thin} />
          <Tex x={left + side / 2} y={base - 56} anchor="middle">
            α_1
          </Tex>
          <Tex x={left + side / 2} y={base - 8} anchor="middle">
            α_2
          </Tex>
          {/* The sum ends where it began: a point under the common tail. */}
          <line x1={left} y1={base - 30} x2={left} y2={base} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray="6 4" />
          <circle cx={left} cy={base} r={4} fill={COLOR.ink} />
          <Tex x={left + side / 2} y={base + 24} anchor="middle">
            α_1 + α_2 = 0
          </Tex>
        </>
      )}
      <Tex x={x0 + width / 2} y={top + 214} anchor="middle">
        {`|α_1 + α_2|^2 = ${squared}`}
      </Tex>
    </g>
  );
}

function draw({ width, narrow }: Frame) {
  const each = narrow ? width : width / 3;
  const unit = Math.min(150, Math.floor((each - 56) / Math.SQRT2));
  return {
    height: narrow ? 3 * HEIGHT : HEIGHT,
    content: CASES.map((c, i) => panel(c, narrow ? 0 : i * each, narrow ? i * HEIGHT : 0, each, unit)),
  };
}

/** The two amplitudes added tip to tail at relative phases of 0, 90 and 180 degrees. */
export function AmplitudeSums() {
  return (
    <Figure caption="The two amplitudes, each of size 1/√2, added tip to tail. Arrows that would overlap are drawn a little apart. The squared length of the sum is 1 + cos δ for relative phase δ. It reaches 2 at δ = 0, so it is not yet a probability.">
      <FigureCanvas
        label="Three arrow additions. At relative phase 0 the two arrows point the same way and the squared length of their sum is 2. At 90 degrees they meet at a right angle and it is 1. At 180 degrees the second arrow retraces the first and the sum is zero."
        draw={draw}
      />
    </Figure>
  );
}
