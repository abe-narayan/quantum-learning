"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, type Point } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

export type WalkFrame = {
  /** Number of steps, even. */
  steps: number;
  /** Probabilities at the positions -steps, -steps + 2, ..., steps. */
  quantum: number[];
  classical: number[];
};

const px = (value: number) => Math.round(value * 100) / 100;

/**
 * Where the quantum and the classical walker are after T steps. Quantum
 * probabilities are ink bars, classical ones the classical color. One frame is a
 * still figure with the two side by side; several get a slider over T and the
 * light-cone edges at ±T/√2. The lesson computes the frames.
 */
export function WalkDistribution({
  frames,
  caption,
  ariaLabel,
}: {
  frames: WalkFrame[];
  caption: string;
  ariaLabel: string;
}) {
  const still = frames.length === 1;
  const [index, setIndex] = useState(still ? 0 : 1);
  const frame = frames[Math.min(index, frames.length - 1)];
  const most = Math.max(...frames.map((f) => f.steps));

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 270 : 320;
    const reach = still ? most + 1 : most + 2;
    const plot = plotFrame({
      width,
      height,
      x: {
        name: "position x",
        domain: [-reach, reach],
        ticks: still ? frame.quantum.map((_, i) => -most + 2 * i) : [-40, -20, 0, 20, 40],
      },
      y: { name: "probability", domain: [0, 0.55], ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5] },
    });
    const at = (i: number) => -frame.steps + 2 * i;
    const zero = plot.y(0);
    const pitch = plot.x(2) - plot.x(0);
    const wide = still ? Math.min(58, pitch * 0.38) : Math.max(2.5, pitch * 0.55);
    const bar = (x: number, p: number, key: string, classical = false) => (
      <rect
        key={key}
        x={px(x)}
        y={px(plot.y(p))}
        width={px(wide)}
        height={px(zero - plot.y(p))}
        fill={classical ? COLOR.classical : COLOR.ink}
        stroke={classical ? COLOR.edge : undefined}
        strokeWidth={classical ? STROKE.outline : undefined}
      />
    );
    const middle = frame.steps / 2;

    let marks;
    if (still) {
      const centre = plot.x(0);
      // The right-hand peak, so its name stays clear of the one at the center.
      const lead = frame.quantum.lastIndexOf(Math.max(...frame.quantum));
      marks = (
        <>
          {frame.quantum.map((p, i) => (
            <g key={i}>
              {bar(plot.x(at(i)) - wide, frame.classical[i], "c", true)}
              {bar(plot.x(at(i)), p, "q")}
              {/* Printed where a bar is wide enough for "0.0625", as the text writes it. */}
              {wide >= 54 &&
                [frame.classical[i], p].map((v, side) => (
                  <Label key={side} x={px(plot.x(at(i)) + (side - 0.5) * wide)} y={px(plot.y(v) - 7)} anchor="middle">
                    {Number(v.toFixed(4))}
                  </Label>
                ))}
            </g>
          ))}
          <Label x={px(centre - wide / 2)} y={px(plot.y(frame.classical[middle]) - (narrow ? 8 : 28))} anchor="middle">
            classical
          </Label>
          <Label x={px(plot.x(at(lead)))} y={px(plot.y(frame.quantum[lead]) - (narrow ? 8 : 28))}>
            quantum
          </Label>
        </>
      );
    } else {
      const outline: Point[] = [
        [plot.x(-frame.steps - 2), zero],
        ...frame.classical.map((p, i): Point => [plot.x(at(i)), plot.y(p)]),
        [plot.x(frame.steps + 2), zero],
      ];
      const right = frame.quantum.reduce((best, p, i) => (at(i) > 0 && p > frame.quantum[best] ? i : best), middle + 1);
      const edge = frame.steps / Math.SQRT2;
      // The classical name sits on top of its own hump once the two light-cone
      // lines are far enough apart, and left of the cone while they are not.
      const roomy = plot.x(edge) - plot.x(0) > 44;
      // The quantum name goes right of its peak, past the light-cone line if the
      // line would cross it, and left of the peak once there is no room.
      const peak = plot.x(at(right));
      const beside = peak + wide / 2 + 3;
      const cone = plot.x(edge);
      const named = cone > beside - 4 && cone < beside + 66 ? cone + 6 : beside;
      const flip = named + 66 > width;
      marks = (
        <>
          <path
            d={`M${outline.map(([x, y]) => `${px(x)} ${px(y)}`).join("L")}Z`}
            fill={COLOR.classical}
            stroke={COLOR.edge}
            strokeWidth={STROKE.outline}
          />
          {frame.quantum.map((p, i) => bar(plot.x(at(i)) - wide / 2, p, String(i)))}
          {[-1, 1].map((side) => {
            const x = plot.x(side * edge);
            const outward = side < 0 || x + 48 > plot.right ? "end" : "start";
            return (
              <g key={side}>
                <line x1={px(x)} x2={px(x)} y1={px(plot.top)} y2={px(zero)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
                <Label x={px(x + (outward === "start" ? 5 : -5))} y={px(plot.top + 12)} anchor={outward} halo="ground">
                  {side < 0 ? "−" : "+"}T/√2
                </Label>
              </g>
            );
          })}
          <Label
            x={px(roomy ? plot.x(0) : plot.x(-edge) - 6)}
            y={px(roomy ? plot.y(frame.classical[middle]) - 8 : plot.y(frame.classical[middle] / 2))}
            anchor={roomy ? "middle" : "end"}
            halo="ground"
          >
            classical
          </Label>
          <Label
            x={px(flip ? peak - wide / 2 - 3 : named)}
            y={px(plot.y(frame.quantum[right]) - (flip ? 30 : 4))}
            anchor={flip ? "end" : "start"}
            halo="ground"
          >
            quantum
          </Label>
        </>
      );
    }

    return {
      height,
      content: (
        <>
          {marks}
          <Axes plot={plot} />
        </>
      ),
    };
  };

  return (
    <Figure panel={!still} caption={caption} className="not-prose">
      <FigureCanvas label={still ? ariaLabel : `${ariaLabel} Shown for T = ${frame.steps}.`} draw={draw} />
      {!still && (
        <Slider
          className="mt-4 max-w-md"
          label="Steps T"
          value={frame.steps}
          min={frames[0].steps}
          max={most}
          step={2}
          onChange={(value) => setIndex(frames.findIndex((f) => f.steps === value))}
        />
      )}
    </Figure>
  );
}
