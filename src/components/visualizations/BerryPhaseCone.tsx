"use client";

import { useState } from "react";
import { camera, fromAngles, project, type Vec3 } from "@/components/figure/blochGeometry";
import { Slider } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Leader, Tex, type Point } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { Numbers, PhaseInstrument } from "./PhaseSpacePanel";

const CAM = camera(30, 18);
/** Azimuth of the drawn field direction: in front, clear of the axis. */
const FIELD_PHI = (70 * Math.PI) / 180;
const RINGS = 20;
const TURNS = 72;

/**
 * The sphere of field directions, with the loop n̂ traces at half-angle θ and
 * the cap it encloses. Ω is the cap's solid angle and γ = −Ω/2.
 */
export function BerryPhaseCone({ ariaLabel }: { ariaLabel: string }) {
  const [degrees, setDegrees] = useState(60);
  const theta = (degrees * Math.PI) / 180;
  const omega = 2 * Math.PI * (1 - Math.cos(theta));

  const draw = ({ width, narrow }: Frame) => {
    const R = narrow ? 128 : 170;
    const cx = width / 2;
    const cy = R + 34;
    const at = (v: Vec3): Point => {
      const p = project(v, CAM);
      return [Math.round((cx + R * p.x) * 100) / 100, Math.round((cy + R * p.y) * 100) / 100];
    };
    const depth = (v: Vec3) => project(v, CAM).depth;

    /* The loop and the equator, split into the near side (full) and the far side (light). */
    const circle = (polar: number, stroke: number, key: string) => {
      let near = "";
      let far = "";
      for (let i = 0; i < TURNS; i += 1) {
        const a = fromAngles(polar, (i / TURNS) * 2 * Math.PI);
        const b = fromAngles(polar, ((i + 1) / TURNS) * 2 * Math.PI);
        const [x1, y1] = at(a);
        const [x2, y2] = at(b);
        const d = `M${x1} ${y1}L${x2} ${y2}`;
        if (depth(a) + depth(b) >= 0) near += d;
        else far += d;
      }
      return (
        <g key={key} fill="none" stroke={COLOR.ink} strokeWidth={stroke} strokeLinecap="round">
          <path d={near} />
          <path d={far} opacity={0.35} />
        </g>
      );
    };

    /* The cap as patches of one opaque paint, so overlaps do not darken. */
    const paint = `color-mix(in srgb, var(--fig-ink) 16%, ${COLOR.ground})`;
    let cap = "";
    for (let i = 0; i < RINGS; i += 1) {
      for (let j = 0; j < TURNS; j += 1) {
        const corner = (a: number, b: number) => at(fromAngles((a / RINGS) * theta, (b / TURNS) * 2 * Math.PI));
        const quad = [corner(i, j), corner(i, j + 1), corner(i + 1, j + 1), corner(i + 1, j)];
        // All wound one way: opposite windings cancel where the far side lies behind the near one.
        const area = quad.reduce((sum, [x, y], k) => sum + x * quad[(k + 1) % 4][1] - quad[(k + 1) % 4][0] * y, 0);
        if (area < 0) quad.reverse();
        cap += `M${quad.map((p) => p.join(" ")).join("L")}Z`;
      }
    }

    const origin: Point = [cx, cy];
    const north = at([0, 0, 1]);
    const tip = at(fromAngles(theta, FIELD_PHI));
    const arc = Array.from({ length: 25 }, (_, i) => at(fromAngles((i / 24) * theta, FIELD_PHI, 0.34)));
    const mid = at(fromAngles(theta / 2, FIELD_PHI, 0.46));
    const capCentre = at(fromAngles(theta * 0.5, FIELD_PHI + Math.PI * 1.15));
    const label: Point = [cx - R * 0.82, cy - R - 12];

    return {
      height: 2 * R + 68,
      content: (
        <>
          {degrees > 0 && <path d={cap} fill={paint} stroke={paint} strokeWidth={0.8} />}
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {circle(Math.PI / 2, STROKE.line, "equator")}
          <line x1={cx} y1={at([0, 0, -1])[1]} x2={cx} y2={north[1] - 14} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.6} />
          <Tex x={cx + 7} y={north[1] - 14} halo="ground">
            z
          </Tex>
          {degrees > 0 && degrees < 180 && circle(theta, STROKE.curve, "loop")}
          <path d={`M${arc.map((p) => p.join(" ")).join("L")}`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {degrees >= 20 && (
            <Tex x={mid[0]} y={mid[1] + 6} anchor="middle" halo="ground">
              θ
            </Tex>
          )}
          <Arrow from={origin} to={tip} />
          <Tex x={tip[0] + 8} y={tip[1] + 6} halo="ground">
            n̂
          </Tex>
          {degrees >= 15 && <Leader points={[[label[0] + 10, label[1] + 8], capCentre]} />}
          <Tex x={label[0]} y={label[1]} halo="ground">
            Ω
          </Tex>
        </>
      ),
    };
  };

  return (
    <PhaseInstrument drawing={<FigureCanvas label={ariaLabel} draw={draw} widths={[350, 460]} />}>
      <Slider
        label="Half-angle θ"
        value={degrees}
        min={0}
        max={180}
        step={1}
        unit="°"
        endLabels={["0°", "180°"]}
        onChange={setDegrees}
      />
      <Numbers
        items={[
          [
            <>
              Solid angle <span className="font-serif">Ω</span>
            </>,
            formatValue(omega, 3),
          ],
          [
            <>
              Berry phase <span className="font-serif">γ = −Ω/2</span>
            </>,
            formatValue(-omega / 2, 3),
          ],
        ]}
      />
    </PhaseInstrument>
  );
}
