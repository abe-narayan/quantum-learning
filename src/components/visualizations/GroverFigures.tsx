"use client";

/**
 * The figures of the two Grover lessons: one iteration amplitude by amplitude,
 * the two reflections in the plane, and the success probability against the
 * number of iterations.
 */
import { useState } from "react";
import { Handle, Readouts, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Leader, Tex, type Point } from "@/components/figure/marks";
import { Axes, Curve, Dots, formatValue, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, EXTENSION_OPACITY, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const round = (value: number) => Math.round(value * 100) / 100;

/* ------------------------------------------------- one iteration, by bars */

export type GroverStage = {
  id: string;
  /** What the button says. */
  name: string;
  /** The real amplitude of every basis state. */
  values: readonly number[];
};

export function GroverReflection({
  stages,
  labels,
  marked,
}: {
  stages: readonly GroverStage[];
  /** Bit strings, one per basis state. */
  labels: readonly string[];
  marked: number;
}) {
  const [chosen, setChosen] = useState(stages[0].id);
  const index = Math.max(0, stages.findIndex((s) => s.id === chosen));
  const { values, name } = stages[index];
  const previous = index > 0 ? stages[index - 1].values : undefined;
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  // Before the oracle every bar is the average, so there is nothing to show.
  const average = index > 0 ? mean : undefined;
  const other = marked === 0 ? 1 : 0;

  const draw = ({ width, narrow }: Frame) => {
    const plot = plotFrame({
      width,
      height: narrow ? 330 : 370,
      x: { name: "basis state" },
      y: { name: "amplitude", domain: [-0.5, 1], ticks: [-0.5, 0, 0.5, 1] },
    });
    const pitch = (plot.right - plot.left) / values.length;
    const bar = Math.min(40, Math.round(pitch * 0.56));
    const centre = (i: number) => plot.left + pitch * (i + 0.5);
    const zero = plot.y(0);
    const meanY = average === undefined ? undefined : plot.y(average);
    // Under a bar that shrank, the old mark sits where its value would go, and a
    // value written there reads as the mark's. It goes under the zero line.
    const shrank = (i: number) => values[i] >= 0 && (previous?.[i] ?? 0) > values[i];
    // Otherwise a value stands clear of its slot: bar, old mark, average.
    const wordY = (i: number) =>
      values[i] < 0
        ? plot.y(values[i]) + 19
        : shrank(i)
          ? zero + 19
          : Math.min(plot.y(values[i]), plot.y(Math.max(0, previous?.[i] ?? 0)), meanY ?? Infinity) - 8;
    // The average's leader stays clear of the last bar at every width.
    const leaderX = round(plot.right - Math.max(3, Math.min(24, (pitch - bar) / 2 - 4)));

    return {
      height: narrow ? 330 : 370,
      content: (
        <>
          <Axes plot={plot} />
          {values.map((v, i) => (
            <rect
              key={i}
              x={round(centre(i) - bar / 2)}
              y={round(Math.min(plot.y(v), zero))}
              width={bar}
              height={round(Math.abs(plot.y(v) - zero))}
              fill={COLOR.ink}
            />
          ))}
          {meanY !== undefined && (
            <g>
              <line x1={plot.left} x2={plot.right} y1={round(meanY)} y2={round(meanY)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
              {/* Inside a bar the same dashes turn to the ground color. */}
              {values.map((v, i) =>
                v > average! ? (
                  <line
                    key={i}
                    x1={round(centre(i) - bar / 2)}
                    x2={round(centre(i) + bar / 2)}
                    y1={round(meanY)}
                    y2={round(meanY)}
                    stroke={COLOR.ground}
                    strokeWidth={STROKE.line}
                    strokeDasharray={LEVEL_DASH}
                    strokeDashoffset={round(centre(i) - bar / 2 - plot.left)}
                  />
                ) : null,
              )}
              <Leader points={[[leaderX, round(plot.y(0.55) + 26)], [leaderX, round(meanY)]]} />
              <Label x={plot.right} y={round(plot.y(0.55))} anchor="end" halo="ground">
                average
              </Label>
              <Label x={plot.right} y={round(plot.y(0.55) + 18)} anchor="end" halo="ground">
                {formatValue(average!, 3)}
              </Label>
            </g>
          )}
          {previous?.map((v, i) =>
            v !== values[i] ? (
              <line
                key={i}
                x1={round(centre(i) - bar / 2 - 3)}
                x2={round(centre(i) + bar / 2 + 3)}
                y1={round(plot.y(v))}
                y2={round(plot.y(v))}
                stroke={COLOR.ink}
                strokeWidth={STROKE.curve}
              />
            ) : null,
          )}
          {/* One old mark is named, so that the two numbers can't be confused. */}
          {shrank(other) && (
            <Label x={round(centre(other) - bar / 2 - 3)} y={round(plot.y(previous![other]) - 8)} halo="ground">
              was {formatValue(previous![other], 3)}
            </Label>
          )}
          {[other, marked].map((i) => (
            <Label key={i} x={round(Math.max(centre(i), plot.left + 24))} y={round(wordY(i))} anchor="middle" halo="ground">
              {formatValue(values[i], 3)}
            </Label>
          ))}
          {labels.map((text, i) => (
            <Label key={text} x={round(centre(i))} y={plot.bottom + 44} anchor="middle" muted={i !== marked}>
              <tspan fontWeight={i === marked ? 600 : undefined}>{text}</tspan>
            </Label>
          ))}
        </>
      ),
    };
  };

  return (
    <div className="not-prose panel p-(--panel-pad) font-sans">
      <Segmented
        label="Stage of one iteration"
        className="max-w-xl"
        value={chosen}
        onChange={setChosen}
        options={stages.map((s) => ({ value: s.id, label: s.name }))}
      />
      <div className="mt-4">
        <FigureCanvas
          label={`Bar chart of the eight real amplitudes, ${name}. The marked state ${labels[marked]} has ${formatValue(values[marked], 3)} and each of the other seven has ${formatValue(values[other], 3)}.${average === undefined ? "" : ` A dashed line marks their average, ${formatValue(average, 3)}.`}${previous ? " A short line over a bar marks where that amplitude was one step earlier." : ""}`}
          draw={draw}
        />
      </div>
      <Readouts
        className="mt-3 max-w-sm"
        items={[
          { label: `Probability of ${labels[marked]}`, value: `${formatValue(100 * values[marked] ** 2, 1)}%` },
          { label: "Probability of each other string", value: `${formatValue(100 * values[other] ** 2, 1)}%` },
        ]}
      />
    </div>
  );
}

/* ------------------------------------------------------- two reflections */

const DEGREE = Math.PI / 180;
/* Far enough for both mirrors to work, and short of where the labels meet. */
const MOST = 45;

const degrees = (angle: number) => `${formatValue(angle, 1)}°`;

export function TwoReflections({ theta }: { theta: number }) {
  const start = theta / DEGREE;
  const [psi, setPsi] = useState(start);
  const out = psi + 2 * start;

  const draw = ({ width }: Frame) => {
    const radius = Math.min(250, width - 150);
    const cx = 14;
    const cy = Math.round(34 + radius * 1.1);
    const at = (angle: number, r = radius): Point => [
      round(cx + r * Math.cos(angle * DEGREE)),
      round(cy - r * Math.sin(angle * DEGREE)),
    ];
    const origin: Point = [cx, cy];
    const arc = (from: number, to: number, r: number) =>
      `M${at(from, r).join(" ")}A${r} ${r} 0 0 0 ${at(to, r).join(" ")}`;
    const thin = { stroke: COLOR.ink, strokeWidth: STROKE.line, fill: "none" };
    const [tx, ty] = at(psi);
    const [mx, my] = at(-psi);
    const [ox, oy] = at(out);
    // The mirror runs well past the arrows, so it shows when ψ lies on it.
    const [sx, sy] = at(start, radius + 60);
    return {
      height: Math.round(cy + radius * Math.sin(MOST * DEGREE) + 36),
      content: (
        <>
          <path d={arc(-MOST, 90, radius)} {...thin} opacity={EXTENSION_OPACITY} />
          <line x1={cx} y1={cy} x2={cx + radius + 34} y2={cy} {...thin} />
          <Tex x={cx + radius + 40} y={cy + 6}>
            |α⟩
          </Tex>
          <line x1={cx} y1={cy} x2={cx} y2={cy - radius - 8} {...thin} />
          <Tex x={cx} y={cy - radius - 16}>
            |β⟩
          </Tex>
          <line x1={cx} y1={cy} x2={sx} y2={sy} {...thin} strokeDasharray={LEVEL_DASH} />
          <Tex x={sx + 4} y={sy + 2}>
            |s⟩
          </Tex>
          <path d={arc(0, start, Math.round(radius * 0.62))} {...thin} />
          <Tex x={at(start / 2, radius * 0.62 + 8)[0]} y={at(start / 2, radius * 0.62 + 8)[1] + 6} halo="ground">
            θ
          </Tex>
          <path d={arc(psi, out, Math.round(radius * 0.42))} {...thin} />
          <Tex x={at(psi + start, radius * 0.42 + 8)[0]} y={at(psi + start, radius * 0.42 + 8)[1] + 4} halo="ground">
            2θ
          </Tex>
          <Arrow from={origin} to={[mx, my]} width={STROKE.outline} />
          {/* Under the handle's circle when ψ is close to its own mirror image. */}
          <Label x={mx + 6} y={Math.max(my + 18, ty + 38)} halo="ground">
            after oracle
          </Label>
          <Arrow from={origin} to={[ox, oy]} />
          <Label x={ox + 4} y={oy - 8} halo="ground">
            after diffusion
          </Label>
          <Arrow from={origin} to={[tx, ty]} />
          {/* Outside the handle's 22 px focus circle. Near the α axis it sits
              above the tip, clear of the mirrored arrow's words. */}
          <Tex x={tx + 24} y={psi < 7 ? ty - 12 : ty + 12} halo="ground">
            ψ
          </Tex>
          <Handle
            x={tx}
            y={ty}
            axis="y"
            value={Math.round(psi)}
            min={0}
            max={MOST}
            step={1}
            label="Angle of the starting vector"
            valueText={`${degrees(psi)}, after both reflections ${degrees(out)}`}
            fromPoint={([x, y]) => Math.atan2(cy - y, x - cx) / DEGREE}
            // Whole degrees, except that the true θ can be found again.
            onChange={(next) => setPsi(Math.abs(next - start) < 0.75 ? start : next)}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose max-w-160"
      caption="The oracle mirrors the state about the horizontal axis, then diffusion mirrors it about the dashed line. Drag ψ: the pair of mirrors turns every starting direction by the same 2θ. Drawn for N = 16, where θ is 14.5°."
    >
      <div className="sm:flex sm:items-end sm:gap-6">
        <div className="min-w-0 sm:flex-1">
          <FigureCanvas
            role="group"
            label={`The plane spanned by ket alpha and ket beta. A starting vector at ${degrees(psi)} is reflected about the alpha axis to ${degrees(-psi)}, then about the line of ket s, at ${degrees(start)}, to ${degrees(out)}.`}
            widths={[350, 384]}
            draw={draw}
          />
        </div>
        <Readouts
          className="mt-3 max-w-xs sm:mt-0 sm:w-48 sm:shrink-0"
          items={[
            { label: "Start ψ", value: degrees(psi) },
            { label: "After the oracle", value: degrees(-psi) },
            { label: "After diffusion", value: degrees(out) },
            { label: "Turned by 2θ", value: degrees(2 * start) },
          ]}
        />
      </div>
    </Figure>
  );
}

/* --------------------------------------------- probability against count */

const LAST = 18;

export function GroverProbabilityCurve({ theta }: { theta: number }) {
  const probability = (k: number) => Math.sin((2 * k + 1) * theta) ** 2;
  const counts: Point[] = Array.from({ length: LAST + 1 }, (_, k) => [k, probability(k)]);
  const named = [3, 6, 9];

  const draw = ({ width, narrow }: Frame) => {
    const plot = plotFrame({
      width,
      height: narrow ? 280 : 320,
      x: { name: "Grover iterations k", domain: [0, LAST], ticks: [0, 3, 6, 9, 12, 15, 18] },
      y: { name: "probability of the marked item", format: percentTick, domain: [0, 1.15], ticks: [0, 0.5, 1] },
    });
    return {
      height: narrow ? 280 : 320,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={probability} />
          <Dots plot={plot} points={counts} />
          {named.map((k) => {
            const high = probability(k) > 0.5;
            // Beside a peak; over a trough, clear of the curve's two sides.
            return (
              <Label
                key={k}
                x={round(plot.x(k) + (high ? 7 : 0))}
                y={round(plot.y(probability(k)) - (high ? 8 : 22))}
                anchor={high ? "start" : "middle"}
                halo="ground"
              >
                {`${Math.round(100 * probability(k))}%`}
              </Label>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="Success probability for one marked item among N = 16. Only the dots are real: an iteration count is a whole number, and the line shows the formula in between."
    >
      <FigureCanvas
        label={`The probability of the marked item against the number of iterations from 0 to ${LAST}. It rises to ${Math.round(100 * probability(3))}% at 3 iterations, falls to ${Math.round(100 * probability(6))}% at 6, rises to ${Math.round(100 * probability(9))}% at 9, and keeps swinging between nearly 0% and nearly 100%.`}
        draw={draw}
      />
    </Figure>
  );
}
