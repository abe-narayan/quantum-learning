"use client";

import { useState } from "react";
import { Handle } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Ket, Label, Tex, type Point } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/*
 * The x-z slice of the Bloch sphere: the real states cos(θ/2)|0⟩ + sin(θ/2)|1⟩,
 * with x = sin θ and z = cos θ. P(0) = (1+z)/2 and P(+) = (1+x)/2, so each
 * probability is how far the arrow's shadow has come along one diameter.
 */

const px = (value: number) => Math.round(value * 100) / 100;
const two = (p: number) => p.toFixed(2);
const wrap = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;

export function BasisShadows() {
  const [degrees, setDegrees] = useState(40);
  const theta = (degrees * Math.PI) / 180;
  const x = Math.sin(theta);
  const z = Math.cos(theta);
  const p0 = (1 + z) / 2;
  const plus = (1 + x) / 2;
  const spoken = `P(0) = ${two(p0)}, P(1) = ${two(1 - p0)}, P(+) = ${two(plus)}, P(−) = ${two(1 - plus)}`;

  const draw = ({ width }: Frame) => {
    const r = width >= 480 ? 140 : 94;
    /* The z bar stands left of the circle and the x bar lies under it, so the
       centre sits to the right of the middle. */
    const cx = Math.round(width / 2) + 30;
    const cy = r + 34;
    const barX = cx - r - 50;
    const barY = cy + r + 62;
    const thick = 14;
    const tip: Point = [px(cx + r * x), px(cy - r * z)];
    const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };
    const dashed = { ...axis, strokeDasharray: LEVEL_DASH, opacity: 0.6 };

    return {
      height: barY + thick + 58,
      content: (
        <>
          <circle cx={cx} cy={cy} r={r} fill="none" {...axis} />
          <line x1={cx - r} x2={cx + r} y1={cy} y2={cy} {...axis} />
          <line x1={cx} x2={cx} y1={cy - r} y2={cy + r} {...axis} />
          <Ket label="0" x={cx} y={cy - r - 12} anchor="middle" />
          <Ket label="1" x={cx} y={cy + r + 26} anchor="middle" />
          <Ket label="+" x={cx + r + 8} y={cy + 6} />
          <Ket label="−" x={cx - r - 8} y={cy + 6} anchor="end" />

          {/* The two shadows of the tip, carried out to the bars. */}
          <line x1={barX + thick} x2={tip[0]} y1={tip[1]} y2={tip[1]} {...dashed} />
          <line x1={tip[0]} x2={tip[0]} y1={tip[1]} y2={barY} {...dashed} />
          <circle cx={cx} cy={tip[1]} r={4} fill={COLOR.ink} />
          <circle cx={tip[0]} cy={cy} r={4} fill={COLOR.ink} />

          {/* The height of the shadow splits the vertical bar: P(0), filled, below and P(1) above. */}
          <rect x={barX} y={tip[1]} width={thick} height={px(cy + r - tip[1])} fill={COLOR.ink} />
          <rect x={barX} y={cy - r} width={thick} height={2 * r} fill="none" {...axis} />
          <Tex x={barX - 6} y={cy - r + 14} anchor="end">
            P(1)
          </Tex>
          <Label x={barX - 6} y={cy - r + 36} anchor="end">
            {two(1 - p0)}
          </Label>
          <Tex x={barX - 6} y={cy + r - 24} anchor="end">
            P(0)
          </Tex>
          <Label x={barX - 6} y={cy + r - 2} anchor="end">
            {two(p0)}
          </Label>

          {/* And its sideways reach splits the horizontal bar into P(+) and P(−). */}
          <rect x={cx - r} y={barY} width={px(tip[0] - (cx - r))} height={thick} fill={COLOR.ink} />
          <rect x={cx - r} y={barY} width={2 * r} height={thick} fill="none" {...axis} />
          <Tex x={cx - r} y={barY + thick + 22}>
            {`P(+) = ${two(plus)}`}
          </Tex>
          {/* A narrow drawing has no room for both on one line. */}
          <Tex x={cx + r} y={barY + thick + (r === 140 ? 22 : 46)} anchor="end">
            {`P(−) = ${two(1 - plus)}`}
          </Tex>

          <Arrow from={[cx, cy]} to={tip} />
          <Handle
            x={tip[0]}
            y={tip[1]}
            directions={[
              [Math.cos(theta), Math.sin(theta)],
              [-Math.cos(theta), -Math.sin(theta)],
            ]}
            label="State arrow"
            min={0}
            max={359}
            now={degrees}
            text={`${degrees} degrees from |0⟩ toward |+⟩. ${spoken}`}
            onDrag={([mx, my]) => setDegrees(wrap((Math.atan2(mx - cx, cy - my) * 180) / Math.PI))}
            onKey={(key, shift) => {
              const step = shift ? 1 : 5;
              const turn = { ArrowRight: step, ArrowDown: step, ArrowLeft: -step, ArrowUp: -step, Home: -degrees, End: 359 - degrees }[key];
              if (turn === undefined) return false;
              setDegrees((d) => wrap(d + turn));
              return true;
            }}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose max-w-xl"
      caption="Drag the tip of the arrow. Its height splits the upright bar into the chances of 0 and 1, and its sideways position splits the level bar into the chances of + and −. Only states with real amplitudes are drawn, the circle through |0⟩ and |+⟩."
    >
      <FigureCanvas
        shrink
        label={`A circle with ket 0 at the top, ket 1 at the bottom, ket plus at the right and ket minus at the left, and an arrow for the state. Its shadows on the two diameters give ${spoken}.`}
        widths={[320, 504]}
        draw={draw}
        role="group"
      />
    </Figure>
  );
}
