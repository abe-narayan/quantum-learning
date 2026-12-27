"use client";

import { Fragment } from "react";
import { AXES, camera, fromAngles, project, rotate, scale, type Vec3 } from "@/components/figure/blochGeometry";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ArrowHead, Label, StateDot, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/** Two still Bloch spheres: the axes of the named gates, and the circles of Rx, Ry and Rz. */

const CAMERA = camera(40, 20);
const HALF = Math.SQRT1_2;
const H_AXIS: Vec3 = [HALF, 0, HALF];

const px = (value: number) => Math.round(value * 100) / 100;

function view(cx: number, cy: number, R: number) {
  return (v: Vec3) => {
    const p = project(v, CAMERA);
    return { at: [px(cx + R * p.x), px(cy + R * p.y)] as Point, depth: p.depth };
  };
}

type View = ReturnType<typeof view>;

/** A path through points in space, its far side drawn lighter. */
function curve(to: View, points: readonly Vec3[], width: number, front: number, back: number) {
  let near = "";
  let far = "";
  for (let i = 1; i < points.length; i++) {
    const a = to(points[i - 1]);
    const b = to(points[i]);
    const d = `M${a.at[0]} ${a.at[1]}L${b.at[0]} ${b.at[1]}`;
    if (a.depth + b.depth >= 0) near += d;
    else far += d;
  }
  return [
    [far, back],
    [near, front],
  ].map(
    ([d, opacity], i) =>
      d && <path key={i} d={d as string} fill="none" stroke={COLOR.ink} strokeWidth={width} strokeLinecap="round" opacity={opacity as number} />,
  );
}

const line = (to: View, a: Vec3, b: Vec3, width: number, opacity = 1) => {
  const p = to(a).at;
  const q = to(b).at;
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={COLOR.ink} strokeWidth={width} opacity={opacity} />;
};

const EQUATOR = Array.from({ length: 97 }, (_, i) => fromAngles(Math.PI / 2, (2 * Math.PI * i) / 96));

/** The rim, the equator and the two poles. */
function Sphere({ cx, cy, R }: { cx: number; cy: number; R: number }) {
  const to = view(cx, cy, R);
  const north = to(AXES.z).at;
  const south = to([0, 0, -1]).at;
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      {curve(to, EQUATOR, STROKE.line, 0.8, 0.25)}
      {line(to, [0, 0, -1], [0, 0, 0], STROKE.line, 0.3)}
      <StateDot cx={north[0]} cy={north[1]} r={7} outcome={0} />
      <StateDot cx={south[0]} cy={south[1]} r={7} outcome={1} />
      {/* Outside the rim, and past the loop that GateAxes draws round the z axis. */}
      <Tex x={cx + Math.round(0.14 * R) + 8} y={cy - R - 4} color={COLOR.zero} halo="ground">
        |0⟩
      </Tex>
      <Tex x={cx} y={south[1] + 30} anchor="middle" color={COLOR.one} halo="ground">
        |1⟩
      </Tex>
    </g>
  );
}

/** A small loop round an axis, turning the positive way (right-hand rule). */
function Loop({ to, axis }: { to: View; axis: Vec3 }) {
  const seed: Vec3 = Math.abs(axis[0]) > 0.9 ? AXES.y : Math.abs(axis[1]) > 0.9 ? AXES.z : AXES.y;
  const points = Array.from({ length: 41 }, (_, i) => {
    const centre = scale(axis, 1.17);
    const spoke = rotate(scale(seed, 0.14), axis, 0.2 * Math.PI + (1.6 * Math.PI * i) / 40);
    return [centre[0] + spoke[0], centre[1] + spoke[1], centre[2] + spoke[2]] as Vec3;
  });
  return (
    <g>
      {curve(to, points, STROKE.outline, 1, 1)}
      <ArrowHead from={to(points[35]).at} tip={to(points[40]).at} />
    </g>
  );
}

/* ------------------------------------------------------- the six gate axes */

/** The gate and its angle, with the axis under it. */
function GateName({ x, y, anchor, turns, about }: { x: number; y: number; anchor: "start" | "middle" | "end"; turns: [string, string][]; about: string }) {
  return (
    <g>
      <Label x={x} y={y} anchor={anchor} halo="ground">
        {turns.map(([gate, angle], i) => (
          <Fragment key={gate}>
            <tspan dx={i > 0 ? 16 : 0} fontStyle="italic" style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
              {gate}
            </tspan>
            : {angle}
          </Fragment>
        ))}
      </Label>
      <Label x={x} y={y + 20} anchor={anchor} muted halo="ground">
        about {about}
      </Label>
    </g>
  );
}

function drawAxes({ width, narrow }: Frame) {
  const R = narrow ? Math.min(100, Math.floor(width / 2 - 75)) : 160;
  const cx = Math.round(width / 2);
  const cy = Math.round(1.24 * R + 64);
  const to = view(cx, cy, R);
  const axes = [AXES.x, AXES.y, AXES.z, H_AXIS] as const;
  const [, y, z] = axes.map((axis) => to(scale(axis, 1.17)).at);
  const clear = 0.14 * R + 8;
  /* The X and H names stand left of the rim: an end clear of it at height `dy`
     from the centre, `dy` being the row of text nearest the equator. */
  const leftOf = (dy: number) => cx - Math.round(Math.sqrt(R * R - dy * dy)) - 8;
  const xTop = Math.round(0.42 * R);

  return {
    height: Math.round(cy + 0.94 * R + 40),
    content: (
      <>
        <Sphere cx={cx} cy={cy} R={R} />
        {axes.map((axis, i) => (
          <g key={i}>
            {line(to, [0, 0, 0], scale(axis, 1.36), STROKE.outline)}
            <Loop to={to} axis={axis} />
          </g>
        ))}
        <circle cx={cx} cy={cy} r={3} fill={COLOR.ink} />
        <GateName x={leftOf(xTop - 13)} y={cy + xTop} anchor="end" turns={[["X", "π"]]} about="x" />
        <GateName x={y[0] + clear + 4} y={y[1] + 2} anchor="start" turns={[["Y", "π"]]} about="y" />
        <GateName
          x={z[0]}
          y={z[1] - clear - 30}
          anchor="middle"
          turns={[
            ["Z", "π"],
            ["S", "π/2"],
            ["T", "π/4"],
          ]}
          about="z"
        />
        <GateName x={leftOf(R - 25)} y={cy - R} anchor="end" turns={[["H", "π"]]} about="x + z" />
      </>
    ),
  };
}

/** The rotation axis of each named gate on one sphere. */
export function GateAxes() {
  return (
    <Figure caption="The axis and angle of each gate. A small loop shows the positive sense of turning about its axis. H turns about the line halfway between x and z.">
      <FigureCanvas
        label="A Bloch sphere with |0⟩ at the north pole and |1⟩ at the south pole, and four rotation axes. About x, gate X turns by π. About y, gate Y turns by π. About z, gate Z turns by π, S by π/2 and T by π/4. About the diagonal halfway between x and z, gate H turns by π."
        draw={drawAxes}
      />
    </Figure>
  );
}

/* ------------------------------------------------- the circles of Rx Ry Rz */

/** θ = 60°, φ = 30°: on none of the three axes. */
const STATE = fromAngles(Math.PI / 3, Math.PI / 6);

const FAMILIES = (["x", "y", "z"] as const).map((name) => {
  const path = Array.from({ length: 181 }, (_, i) => rotate(STATE, AXES[name], (2 * Math.PI * i) / 180));
  /* The arrowhead goes on the near side, well away from the starting point and
     off the z axis on screen, where an upright head would read as part of it. */
  const seen = path.map((v) => project(v, CAMERA));
  let head = 40;
  for (let i = 40; i <= 160; i++) {
    const clear = Math.abs(seen[i].x) >= 0.3;
    if (clear && (Math.abs(seen[head].x) < 0.3 || seen[i].depth > seen[head].depth)) head = i;
  }
  return { name, path, head };
});

/* Each letter sits past the rim, at the end of its axis line. */
const AXIS_NAMES = [
  { axis: "x", line: 1.46, at: [1.66, 0, 0] as Vec3 },
  { axis: "y", line: 1.3, at: [0, 1.46, 0] as Vec3 },
  { axis: "z", line: 1.22, at: [0, 0, 1.36] as Vec3 },
] as const;

function drawCircles({ width, narrow }: Frame) {
  const each = narrow ? width : width / 3;
  const R = narrow ? 100 : Math.min(112, Math.floor(each / 2 - 34));
  const tall = Math.round(2.2 * R + 92);

  return {
    height: narrow ? 3 * tall : tall,
    content: FAMILIES.map(({ name, path, head }, i) => {
      const cx = Math.round(narrow ? width / 2 : each * (i + 0.5));
      const top = narrow ? i * tall : 0;
      const cy = Math.round(top + 1.28 * R + 46);
      const to = view(cx, cy, R);
      const state = to(STATE).at;
      return (
        <g key={name}>
          <Label x={cx} y={top + 18} anchor="middle">
            <tspan fontStyle="italic" style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
              R
              <tspan dy={4} fontSize={13}>
                {name}
              </tspan>
            </tspan>
            <tspan dy={-4} dx={6}>
              turns about {name}
            </tspan>
          </Label>
          <Sphere cx={cx} cy={cy} R={R} />
          {AXIS_NAMES.map(({ axis, line: reach, at }) => {
            const on = axis === name;
            const end = to(at).at;
            return (
              <g key={axis}>
                {line(to, [0, 0, 0], scale(AXES[axis], reach), on ? STROKE.outline : STROKE.line, on ? 1 : 0.35)}
                <Tex x={end[0]} y={end[1] + 5} anchor="middle" color={on ? COLOR.ink : COLOR.ink2} halo="ground">
                  {axis}
                </Tex>
              </g>
            );
          })}
          {curve(to, path, STROKE.curve, 1, 0.3)}
          <ArrowHead from={to(path[head - 6]).at} tip={to(path[head]).at} />
          <circle cx={state[0]} cy={state[1]} r={5.5} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Tex x={state[0] - 10} y={state[1] - 8} anchor="end" halo="ground">
            ψ
          </Tex>
        </g>
      );
    }),
  };
}

/** The circle one state travels on under Rx, under Ry and under Rz. */
export function RotationCircles() {
  return (
    <Figure caption="The path of one state, θ = 60° and φ = 30°, as the rotation angle runs from 0 to 2π. The arrowhead shows the direction of increasing angle. The far side of each sphere is drawn lighter.">
      <FigureCanvas
        label="Three Bloch spheres with the same starting state ψ. Under Rx it travels on a circle around the x axis, under Ry on a circle around the y axis, and under Rz on a horizontal circle around the z axis, which keeps it at one latitude."
        draw={drawCircles}
      />
    </Figure>
  );
}
