"use client";

import { useState } from "react";
import { camera, dot, fromAngles, project, toAngles, unproject, type Vec3 } from "@/components/figure/blochGeometry";
import { Handle, Readouts, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, labelWidth, Tex, type Point } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/*
 * A real unit vector in the three-state space of N = diag(1,1,2), and its
 * projection onto one of N's two eigenspaces: the plane of |0⟩ and |1⟩ (P₁,
 * rank 2) or the line along |2⟩ (P₂, rank 1). |0⟩ and |1⟩ here are basis
 * states of a three-level system, not the outcomes of a qubit, so they are ink.
 */

const CAM = camera(28, 20);
const AXIS = 1.25;
const FLOOR = 1.1;
const STEP = (5 * Math.PI) / 180;
const WIDE = 478;

type Mode = "plane" | "line";

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const times = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const size = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
const round = (v: number) => Math.round(v * 100) / 100;

const floor: Vec3[] = Array.from({ length: 73 }, (_, i) => {
  const a = (i / 72) * 2 * Math.PI;
  return [FLOOR * Math.cos(a), FLOOR * Math.sin(a), 0];
});

export function ProjectionShadow({ ariaLabel }: { ariaLabel: string }) {
  const [state, setState] = useState<Vec3>(() => fromAngles((48 * Math.PI) / 180, (68 * Math.PI) / 180));
  const [mode, setMode] = useState<Mode>("plane");
  const [x, y, z] = state;
  const projected: Vec3 = mode === "plane" ? [x, y, 0] : [0, 0, z];
  const kept = dot(projected, projected);
  const p = mode === "plane" ? "P_1" : "P_2";
  const spoken = `v has components ${formatValue(x, 2)} along ket 0, ${formatValue(y, 2)} along ket 1 and ${formatValue(z, 2)} along ket 2`;

  const draw = ({ width }: Frame) => {
    const R = width >= WIDE ? 152 : 100;
    const height = Math.round(2.36 * R + 58);
    const cx = width / 2;
    const cy = 1.2 * R + 30;
    const at = (v: Vec3): Point => {
      const q = project(v, CAM);
      return [round(cx + q.x * R), round(cy + q.y * R)];
    };
    const path = (points: readonly Vec3[]) => `M${points.map((v) => at(v).join(" ")).join("L")}`;
    const line = (a: Vec3, b: Vec3, extra: { width?: number; dash?: string } = {}) => (
      <line
        x1={at(a)[0]}
        y1={at(a)[1]}
        x2={at(b)[0]}
        y2={at(b)[1]}
        stroke={COLOR.ink}
        strokeWidth={extra.width ?? STROKE.line}
        strokeDasharray={extra.dash}
      />
    );
    const origin: Vec3 = [0, 0, 0];
    const tip = at(state);
    const foot = at(projected);
    const dropped = sub(state, projected);
    const gap = size(dropped);
    const long = size(projected);

    /* The right angle at Pv, between the way back to the origin and the way up to v. */
    const corner =
      gap > 0.2 && long > 0.2
        ? (() => {
            const back = times(projected, -0.11 / long);
            const out = times(dropped, 0.11 / gap);
            return path([add(projected, back), add(add(projected, back), out), add(projected, out)]);
          })()
        : null;

    const half = (text: string) => labelWidth(text.replace(/[_^{}]/g, "")) / 2 + 2;
    /* The name of v: past the tip, or beside it when v stands near the |2⟩ axis
       and a name above the tip would land on |2⟩. */
    const upright = Math.abs(tip[0] - cx) < 34 && Math.abs(tip[1] - cy) > R / 2;
    const side = tip[0] >= cx ? 1 : -1;
    const tipName = (text: string) => {
      const dx = tip[0] - cx;
      const dy = tip[1] - cy;
      const l = Math.hypot(dx, dy) || 1;
      const w = half(text);
      const lx = upright ? tip[0] + side * (16 + w) : tip[0] + (dx / l) * (34 + w * 0.6);
      const ly = upright ? tip[1] + 6 : tip[1] + (dy / l) * 34 + 6;
      return (
        <Tex x={round(Math.min(width - w, Math.max(w, lx)))} y={round(ly)} anchor="middle" halo="panel">
          {text}
        </Tex>
      );
    };
    /* The name of the foot in the plane: the first spot round it that is wholly
       on or wholly off the disc and lies on no line. */
    const planeName = (text: string) => {
      const w = half(text);
      const spots: Point[] = [
        [w + 8, 6], [-w - 8, 6], [w + 4, -12], [-w - 4, -12], [w + 4, 22], [-w - 4, 22], [0, 24], [0, -14],
        [w + 30, 6], [-w - 30, 6], [w + 20, 30], [-w - 20, 30],
      ];
      const lines: [Point, Point, number][] = [
        [at(origin), tip, 20],
        [tip, foot, 10],
        [at(origin), foot, 10],
        [at(origin), at([AXIS, 0, 0]), 2],
        [at(origin), at([0, AXIS, 0]), 2],
        [at([0, 0, -FLOOR]), at([0, 0, AXIS]), 4],
      ];
      const cost = ([ox, oy]: Point) => {
        const x = foot[0] + ox;
        const y = foot[1] + oy;
        const corners = [-w, w].flatMap((u) =>
          [-14, 5].map((v) => Math.hypot((x + u - cx) / (FLOOR * R), (y + v - cy) / (FLOOR * R * CAM.toward[2]))),
        );
        let total = corners.some((d) => d < 1.06) && corners.some((d) => d > 0.94) ? 1000 : 0;
        if (x - w < 2 || x + w > width - 2) total += 1000;
        for (const [a, b, weight] of lines) {
          for (let i = 0; i <= 40; i += 1) {
            const px = a[0] + ((b[0] - a[0]) * i) / 40;
            const py = a[1] + ((b[1] - a[1]) * i) / 40;
            if (Math.abs(px - x) < w && py > y - 16 && py < y + 7) total += weight;
          }
        }
        return total;
      };
      const best = spots.reduce((a, b) => (cost(b) < cost(a) ? b : a));
      return (
        <Tex x={round(foot[0] + best[0])} y={round(foot[1] + best[1])} anchor="middle">
          {text}
        </Tex>
      );
    };
    const same = gap < 0.14;

    return {
      height,
      content: (
        <>
          <path
            d={`${path(floor)}Z`}
            fill={COLOR.fill}
            stroke={COLOR.ink}
            strokeWidth={mode === "plane" ? STROKE.curve : STROKE.line}
          />
          {line(origin, [AXIS, 0, 0])}
          {line(origin, [0, AXIS, 0])}
          {line([0, 0, -FLOOR], [0, 0, AXIS], mode === "line" ? { width: STROKE.curve } : {})}
          <Tex x={at([AXIS * 1.12, 0, 0])[0]} y={at([AXIS * 1.12, 0, 0])[1] + 8} anchor="middle">
            |0⟩
          </Tex>
          <Tex x={at([0, AXIS, 0])[0] + 8} y={at([0, AXIS, 0])[1] + 6}>
            |1⟩
          </Tex>
          <Tex x={at([0, 0, AXIS])[0]} y={at([0, 0, AXIS])[1] - 8} anchor="middle">
            |2⟩
          </Tex>
          {!same && line(state, projected, { dash: LEVEL_DASH })}
          {corner && <path d={corner} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />}
          {long > 0.12 && !same && <Arrow from={at(origin)} to={foot} />}
          <Arrow from={at(origin)} to={tip} />
          {same ? (
            tipName(`${p}|v⟩ = |v⟩`)
          ) : (
            <>
              {tipName("|v⟩")}
              {long > 0.25 &&
                (mode === "plane" ? (
                  planeName(`${p}|v⟩`)
                ) : (
                  /* Left of the |2⟩ axis, or on whichever side v is not. */
                  <Tex x={round(cx - side * 10)} y={round(foot[1] + 6)} anchor={side > 0 ? "end" : "start"} halo="panel">
                    {`${p}|v⟩`}
                  </Tex>
                ))}
            </>
          )}
          <Handle
            x={tip[0]}
            y={tip[1]}
            axis="both"
            label="Vector v"
            valueText={spoken}
            onMove={([px, py]) => {
              const side = dot(state, CAM.toward) < 0 ? -1 : 1;
              setState(unproject((px - cx) / R, (py - cy) / R, side, CAM));
            }}
            onNudge={(dx, dy, fine) => {
              const step = fine ? STEP / 5 : STEP;
              const { theta, phi } = toAngles(state);
              setState(fromAngles(Math.min(Math.PI, Math.max(0, theta + dy * step)), phi + dx * step));
            }}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Drag the tip of v. The shaded disc is the plane of |0⟩ and |1⟩, where N reads 1; the vertical line along |2⟩ is where N reads 2. The dashed segment is what the projector throws away. The components are drawn real; complex amplitudes need more dimensions than a picture has."
    >
      <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
        <div className="min-w-0 flex-[1_1_280px]">
          <FigureCanvas label={`${ariaLabel} Now ${spoken}.`} draw={draw} widths={[300, 520]} role="group" />
        </div>
        <div className="w-full font-sans sm:w-72">
          <Segmented
            label="Project onto"
            value={mode}
            onChange={setMode}
            options={[
              { value: "plane", label: "P₁: the plane" },
              { value: "line", label: "P₂: the line" },
            ]}
          />
          <Readouts
            className="mt-4"
            items={[
              { label: "Kept, as squared length", value: formatValue(kept, 2) },
              { label: "Thrown away", value: formatValue(1 - kept, 2) },
              { label: "Total", value: "1.00" },
            ]}
          />
        </div>
      </div>
    </Figure>
  );
}
