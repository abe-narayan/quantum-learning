"use client";

import { useState } from "react";
import { Readouts, Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Tex } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

type Vec = readonly [number, number, number];

/* In units of ħ: each spin has z part ±1/2 and a sideways part of length √½,
   so its length is √3/2. The sideways parts are perpendicular for m = ±1,
   parallel for the triplet m = 0 and opposite for the singlet. */
const T = Math.SQRT1_2;
const sideways = (degrees: number, z: number): Vec => [
  T * Math.cos((degrees * Math.PI) / 180),
  T * Math.sin((degrees * Math.PI) / 180),
  z,
];

export const SPIN_STATES = [
  { value: "up", label: "|1, 1⟩", s1: sideways(15, 0.5), s2: sideways(105, 0.5), j: "√2", jz: "+1" },
  { value: "zero", label: "|1, 0⟩", s1: sideways(60, 0.5), s2: sideways(60, -0.5), j: "√2", jz: "0" },
  { value: "down", label: "|1, −1⟩", s1: sideways(15, -0.5), s2: sideways(105, -0.5), j: "√2", jz: "−1" },
  { value: "singlet", label: "|0, 0⟩", s1: sideways(60, 0.5), s2: sideways(240, -0.5), j: "0", jz: "0" },
] as const;

type Choice = (typeof SPIN_STATES)[number]["value"];

/* Seen from a little above: x comes out to the lower left, y runs right. */
const AZIMUTH = (25 * Math.PI) / 180;
const ELEVATION = (20 * Math.PI) / 180;
const project = ([x, y, z]: Vec) =>
  [
    -x * Math.sin(AZIMUTH) + y * Math.cos(AZIMUTH),
    z * Math.cos(ELEVATION) - (x * Math.cos(AZIMUTH) + y * Math.sin(AZIMUTH)) * Math.sin(ELEVATION),
  ] as const;

/** Two spin-1/2 vectors added tip to tail, for the four states of the pair. */
export function AddedSpins() {
  const [choice, setChoice] = useState<Choice>("up");
  const state = SPIN_STATES.find((s) => s.value === choice)!;
  const { s1, s2 } = state;
  const sum: Vec = [s1[0] + s2[0], s1[1] + s2[1], s1[2] + s2[2]];
  const singlet = choice === "singlet";

  function draw({ width }: Frame) {
    const unit = width >= 500 ? 165 : 108;
    /* The y axis reaches further right than anything reaches left. */
    const ox = Math.round(width / 2 - 0.3 * unit);
    /* Room for the lowest circle, at height -1. */
    const oy = Math.round(1.3 * unit) + 22;
    const at = (v: Vec) => {
      const [x, z] = project(v);
      return [Math.round((ox + unit * x) * 100) / 100, Math.round((oy - unit * z) * 100) / 100] as const;
    };
    const o = at([0, 0, 0]);
    const a = at(s1);
    const b = at(sum);
    /* The singlet's second arrow runs straight back along the first, so it is
       drawn a little to one side. */
    const off = singlet ? 10 : 0;
    const from2 = [a[0] + off, a[1]] as const;
    const to2 = [b[0] + off, b[1]] as const;
    /* The circle a tip could lie on, at its height about the z axis. */
    const circle = (v: Vec) => {
      const radius = Math.hypot(v[0], v[1]);
      const points = Array.from({ length: 72 }, (_, i) => {
        const angle = (i / 72) * 2 * Math.PI;
        return at([radius * Math.cos(angle), radius * Math.sin(angle), v[2]]).join(" ");
      });
      const height = at([0, 0, v[2]]);
      const tip = at(v);
      return (
        <g>
          <path d={`M${points.join("L")}Z`} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.45} />
          <line x1={height[0]} y1={height[1]} x2={tip[0]} y2={tip[1]} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        </g>
      );
    };
    const axis = (end: Vec, name: string, dx: number, dy: number) => {
      const p = at(end);
      return (
        <g>
          <line x1={o[0]} y1={o[1]} x2={p[0]} y2={p[1]} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Tex x={p[0] + dx} y={p[1] + dy} anchor="middle">
            {name}
          </Tex>
        </g>
      );
    };
    const mid = (p: readonly [number, number], q: readonly [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const;
    const m1 = mid(o, a);
    const m2 = mid(from2, to2);
    const mj = mid(o, b);
    const heights = [...new Set([s1[2], sum[2]].filter((z) => z !== 0))];
    const names: Record<string, string> = { "1": "ħ", "-1": "−ħ", "0.5": "ħ/2", "-0.5": "−ħ/2" };
    return {
      height: 2 * oy,
      content: (
        <>
          {!singlet && circle(sum)}
          {circle(s1)}
          {axis([1.55, 0, 0], "x", -10, 10)}
          {axis([0, 1.75, 0], "y", 12, 8)}
          <line x1={o[0]} y1={oy - 1.3 * unit} x2={o[0]} y2={oy + 1.3 * unit} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Tex x={o[0]} y={oy - 1.3 * unit - 8} anchor="middle">
            z
          </Tex>
          {heights.map((z) => (
            <Tex key={z} x={o[0] - 6} y={at([0, 0, z])[1] + (z > 0 ? -3 : 15)} anchor="end" halo="ground">
              {names[String(z)]}
            </Tex>
          ))}
          <Arrow from={o} to={a} color={COLOR.ink2} />
          <Arrow from={from2} to={to2} color={COLOR.ink2} />
          {!singlet && <Arrow from={o} to={b} />}
          <circle cx={o[0]} cy={o[1]} r={singlet ? 6 : 3.5} fill={COLOR.ink} />
          <Tex x={m1[0] - 8} y={m1[1] - 4} anchor="end" halo="ground">
            S_1
          </Tex>
          <Tex x={m2[0] + (singlet ? 16 : 10)} y={m2[1] + (singlet ? 4 : -6)} halo="ground">
            S_2
          </Tex>
          {singlet ? (
            <Tex x={o[0] - 14} y={o[1] + 6} anchor="end" halo="ground">
              J = 0
            </Tex>
          ) : (
            <Tex x={mj[0] + 8} y={mj[1] + 18} halo="ground">
              J
            </Tex>
          )}
        </>
      ),
    };
  }

  return (
    <Figure
      panel
      className="not-prose max-w-measure"
      caption={
        <>
          Two spins of length √3/2 ħ, each with z part ±ħ/2, added tip to tail. A tip can lie anywhere on its circle around
          the z axis, so the arrows show one choice. In |1, 0⟩ and |0, 0⟩ which spin points up is a choice too. For |0, 0⟩
          the second arrow is drawn slightly to one side so that both show.
        </>
      }
    >
      <Segmented label="State of the pair" value={choice} options={SPIN_STATES} onChange={setChoice} className="grid-cols-4 mb-4" />
      <FigureCanvas
        shrink
        label={`Vector model of the state ${state.label}: two spins added tip to tail give a total of length ${state.j} ħ with z part ${state.jz} ħ.${singlet ? " The two arrows are exactly opposite." : ""}`}
        draw={draw}
        widths={[310, 560]}
      />
      <Readouts
        className="mt-3 max-w-sm"
        items={[
          { label: "Length of J, in ħ", value: state.j },
          { label: "Z part of J, in ħ", value: state.jz },
        ]}
      />
    </Figure>
  );
}
