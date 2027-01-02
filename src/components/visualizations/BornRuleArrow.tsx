"use client";

/**
 * The Born rule for two outcomes and real amplitudes: a unit state whose two
 * legs are the overlaps, and a bar of length 1 cut into their squares.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Handle } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Dimension, Tex, type Point } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const BAR = 30;
const px = (value: number) => Math.round(value * 100) / 100;
const around = (degrees: number) => ((degrees % 360) + 360) % 360;
const two = (value: number) => formatValue(value, 2);

export function BornRuleArrow() {
  /* Opens at the lesson's example: c+ = 0.6 and c- = 0.8. */
  const [angle, setAngle] = useState(53);
  const t = (angle * Math.PI) / 180;
  const cPlus = Math.cos(t);
  const cMinus = Math.sin(t);
  const pPlus = cPlus ** 2;
  const pMinus = cMinus ** 2;
  const said = `c₊ = ${two(cPlus)}, c₋ = ${two(cMinus)}, P(+1) = ${two(pPlus)}, P(−1) = ${two(pMinus)}`;

  const draw = ({ width, narrow }: Frame) => {
    const r = narrow ? Math.min(112, (width - 110) / 2) : 130;
    const cx = narrow ? Math.round(width / 2) : Math.round(1.25 * r) + 12;
    const cy = Math.round(1.25 * r) + 28;
    const tip: Point = [px(cx + cPlus * r), px(cy - cMinus * r)];
    const circleBottom = cy + 1.25 * r + 8;

    const barX = narrow ? 8 : cx + 1.25 * r + 80;
    const barWidth = narrow ? width - 16 : Math.min(440, width - barX - 8);
    const barY = narrow ? Math.round(circleBottom) + 40 : cy - 40;
    const cut = px(barX + pPlus * barWidth);

    // The label of the state sits just off the tip, away from the upper axis name.
    const off = angle >= 40 && angle < 140 ? -0.17 : 0.17;
    const psi: Point = [px(cx + (r + 20) * Math.cos(t + off)), px(cy - (r + 20) * Math.sin(t + off) + 6)];
    const plusY = cMinus >= -1e-9 ? cy + 22 : cy - 10;
    const minusY = cMinus >= -1e-9 ? Math.min((cy + tip[1]) / 2 + 6, cy - 8) : Math.max((cy + tip[1]) / 2 + 6, cy + 22);
    const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };

    return {
      height: Math.round(narrow ? barY + BAR + 62 : Math.max(circleBottom, barY + BAR + 62)),
      content: (
        <>
          <circle cx={cx} cy={cy} r={r} fill="none" {...axis} opacity={0.45} />
          {/* The two legs: the overlaps of the state with the two eigenvectors. */}
          <line x1={cx} y1={cy} x2={tip[0]} y2={cy} stroke={COLOR.fill2} strokeWidth={8} />
          <line x1={cx} y1={cy} x2={cx} y2={tip[1]} stroke={COLOR.fill2} strokeWidth={8} />
          <line x1={cx - 1.25 * r} y1={cy} x2={cx + 1.25 * r} y2={cy} {...axis} />
          <line x1={cx} y1={cy - 1.25 * r} x2={cx} y2={cy + 1.25 * r} {...axis} />
          <Tex x={cx + 1.25 * r + 5} y={cy + 6}>
            {"|e_{+}⟩"}
          </Tex>
          <Tex x={cx} y={cy - 1.25 * r - 7} anchor="middle">
            {"|e_{−}⟩"}
          </Tex>
          <path d={`M${cx} ${tip[1]}H${tip[0]}V${cy}`} fill="none" {...axis} strokeDasharray={LEVEL_DASH} />

          {/* Under its leg, but never across the upright axis when the leg is short. */}
          <Tex x={px(cPlus >= -1e-9 ? Math.max((cx + tip[0]) / 2, cx + 48) : Math.min((cx + tip[0]) / 2, cx - 48))} y={plusY} anchor="middle" halo="ground">
            {`c_{+} = ${two(cPlus)}`}
          </Tex>
          <Tex x={cPlus >= -1e-9 ? cx - 9 : cx + 9} y={px(minusY)} anchor={cPlus >= -1e-9 ? "end" : "start"} halo="ground">
            {`c_{−} = ${two(cMinus)}`}
          </Tex>

          <Arrow from={[cx, cy]} to={tip} />
          <Tex x={psi[0]} y={psi[1]} anchor="middle" halo="ground">
            |ψ⟩
          </Tex>

          <rect x={barX} y={barY} width={px(cut - barX)} height={BAR} fill={COLOR.fill2} />
          <rect x={cut} y={barY} width={px(barX + barWidth - cut)} height={BAR} fill={COLOR.fill} />
          <rect x={barX} y={barY} width={barWidth} height={BAR} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <line x1={cut} y1={barY} x2={cut} y2={barY + BAR} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Dimension from={[barX, barY]} to={[barX + barWidth, barY]} value="total 1" offset={-18} />
          <Tex x={barX} y={barY + BAR + 26}>
            {`P(+1) = c_{+}^{2} = ${two(pPlus)}`}
          </Tex>
          <Tex x={barX + barWidth} y={barY + BAR + 54} anchor="end">
            {`P(−1) = c_{−}^{2} = ${two(pMinus)}`}
          </Tex>

          <Handle
            x={tip[0]}
            y={tip[1]}
            around
            directions={[
              [-Math.sin(t), -Math.cos(t)],
              [Math.sin(t), Math.cos(t)],
            ]}
            label="Direction of the state"
            min={0}
            max={359}
            now={angle}
            text={said}
            onDrag={([mx, my]) => setAngle(around(Math.round((Math.atan2(cy - my, mx - cx) * 180) / Math.PI)))}
            onKey={(key, shift) => {
              const step = shift ? 10 : 1;
              const by = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step }[key];
              if (by !== undefined) setAngle(around(angle + by));
              else if (key === "Home") setAngle(0);
              else if (key === "End") setAngle(359);
              else return false;
              return true;
            }}
          />
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose">
      <FigureCanvas
        shrink
        role="group"
        draw={draw}
        label={`A state of length 1 drawn at ${angle} degrees from the axis of the first eigenvector. Its overlaps with the two eigenvectors are the two legs of a right triangle. A bar of length 1 is divided into their squares: ${said}.`}
      />
      <Slider className="mt-4 max-w-md" label="Angle of the state" value={angle} min={0} max={359} step={1} unit="°" onChange={setAngle} />
    </Figure>
  );
}
