"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Handle } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { blochStateFromAngles } from "@/lib/quantum/bloch";
import { densityMatrixMeasurementProbability, pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import { outerProduct } from "@/lib/quantum/projectors";

const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** The Born-rule chance that the state comes out along +n, n at `axis` from z in the x-z plane. */
function chanceUp(input: number, axis: number) {
  const up = blochStateFromAngles({ theta: rad(axis), phi: 0 });
  const rho = pureStateDensityMatrix(blochStateFromAngles({ theta: rad(input), phi: 0 }));
  return densityMatrixMeasurementProbability(rho, outerProduct(up.amplitudes, up.amplitudes));
}

/**
 * A fixed spin state and an analyzer axis the reader turns in the x-z plane:
 * the two outcomes stay two and their probabilities move.
 */
export function SpinAxisMeasurement({
  inputTheta = Math.PI / 3,
  ariaLabel,
}: {
  /** Angle of the fixed input state's spin from +z, in the x-z plane. */
  inputTheta?: number;
  ariaLabel: string;
}) {
  const input = Math.round((inputTheta * 180) / Math.PI);
  const [axis, setAxis] = useState(120);
  const [outcome, setOutcome] = useState<1 | -1 | null>(null);
  const up = chanceUp(input, axis);
  const state = outcome === null ? input : outcome === 1 ? axis : axis + 180;

  const change = (degrees: number) => {
    setOutcome(null);
    setAxis(Math.min(180, Math.max(0, degrees)));
  };

  const sentence =
    outcome === null
      ? `Along n the chances are ${up.toFixed(2)} for +n and ${(1 - up).toFixed(2)} for −n. Press Measure to take one atom through.`
      : `This atom came out ${outcome === 1 ? "+n" : "−n"}. Its spin now points ${outcome === 1 ? "along n" : "against n"}, and measuring n again gives the same answer.`;

  function draw({ narrow }: Frame) {
    const r = narrow ? 92 : 112;
    const cx = narrow ? 155 : 190;
    const cy = r + 44;
    const at = (degrees: number, radius: number) =>
      [cx + radius * Math.sin(rad(degrees)), cy - radius * Math.cos(rad(degrees))] as const;
    const plus = at(axis, r);
    const minus = at(axis + 180, r);
    const tip = at(state, r);
    const name = (degrees: number) => {
      /* A little past the end, so the name clears the kets at top and bottom. */
      const [x, y] = at(degrees + 14, r + 24);
      return { x, y: y + 6 };
    };
    /* The bars sit beside the circle on a wide page and under it on a phone. */
    const bars = narrow ? { x: 0, y: 2 * r + 100, w: 200 } : { x: 400, y: cy - 30, w: 200 };
    return {
      height: narrow ? bars.y + 56 : 2 * r + 88,
      content: (
        <>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Tex x={cx} y={cy - r - 12} anchor="middle" color={COLOR.zero}>
            |↑⟩
          </Tex>
          <Tex x={cx} y={cy + r + 24} anchor="middle" color={COLOR.one}>
            |↓⟩
          </Tex>
          {/* The analyzer's axis, with a detector at each end. */}
          <line x1={plus[0]} y1={plus[1]} x2={minus[0]} y2={minus[1]} stroke={COLOR.edge} strokeWidth={5} />
          <line x1={plus[0]} y1={plus[1]} x2={minus[0]} y2={minus[1]} stroke={COLOR.apparatus} strokeWidth={2.5} />
          <Tex {...name(axis)} anchor="middle" halo="ground">
            +n
          </Tex>
          <Tex {...name(axis + 180)} anchor="middle" halo="ground">
            −n
          </Tex>
          {outcome !== null && (
            <line x1={cx} y1={cy} x2={at(input, r)[0]} y2={at(input, r)[1]} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.5} />
          )}
          <Arrow from={[cx, cy]} to={tip} />
          <circle cx={cx} cy={cy} r={3.5} fill={COLOR.ink} />
          {/* To one side of the arrow, so that the head stays clear. */}
          <Tex x={at(state - 22, r * 0.66)[0]} y={at(state - 22, r * 0.66)[1] + 6} anchor="middle" halo="ground">
            |ψ⟩
          </Tex>
          <Handle
            x={plus[0]}
            y={plus[1]}
            around
            directions={[
              [Math.cos(rad(axis)), Math.sin(rad(axis))],
              [-Math.cos(rad(axis)), -Math.sin(rad(axis))],
            ]}
            label="Analyzer axis n"
            min={0}
            max={180}
            now={axis}
            text={`${axis} degrees from z, chance of +n ${up.toFixed(2)}`}
            onDrag={([x, y]) => change(Math.round((Math.atan2(x - cx, cy - y) * 180) / Math.PI))}
            onKey={(key) => {
              const next = { ArrowRight: axis + 5, ArrowDown: axis + 5, ArrowLeft: axis - 5, ArrowUp: axis - 5, Home: 0, End: 180 }[key];
              if (next === undefined) return false;
              change(next);
              return true;
            }}
          />
          {[
            { label: "+n", share: up, color: COLOR.zero, bit: 0 as const },
            { label: "−n", share: 1 - up, color: COLOR.one, bit: 1 as const },
          ].map((bar, i) => {
            const y = bars.y + i * 34;
            return (
              <g key={bar.label}>
                <StateDot cx={bars.x + 10} cy={y} r={8} outcome={bar.bit} />
                <Tex x={bars.x + 26} y={y + 6}>
                  {bar.label}
                </Tex>
                <rect x={bars.x + 58} y={y - 9} width={Math.max(0, bar.share * bars.w)} height={18} fill={bar.color} stroke={COLOR.ink} strokeWidth={STROKE.line} />
                <Label x={bars.x + 66 + bar.share * bars.w} y={y + 6}>
                  {bar.share.toFixed(2)}
                </Label>
              </g>
            );
          })}
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      className="not-prose"
      caption={`Spin directions in the x-z plane, with +z up. Every atom arrives with its spin ${input}° from z, and the yellow line is the axis n that the magnet measures. Drag the end of that axis, then press Measure to take one atom through. A thin line then shows where the spin pointed before.`}
    >
      <FigureCanvas
        label={`${ariaLabel} The input spin is ${input} degrees from z and the analyzer axis n is ${axis} degrees from z. ${sentence}`}
        draw={draw}
        widths={[310, 700]}
        role="group"
      />
      <Slider className="mt-4" label="Analyzer axis, angle from z" value={axis} min={0} max={180} step={1} unit="°" endLabels={["0°", "180°"]} onChange={change} />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={() => setOutcome(Math.random() < up ? 1 : -1)}>
          Measure
        </button>
        <button type="button" className="btn-text" aria-disabled={outcome === null} onClick={() => setOutcome(null)}>
          Reset
        </button>
      </div>
      <p className="small mt-3 min-h-12" aria-live="polite">
        {sentence}
      </p>
    </Figure>
  );
}
