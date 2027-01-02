"use client";

import { useState } from "react";
import { Segmented, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckDisc } from "./qecMarks";

const QUBITS = ["0", "1", "2"] as const;
type Qubit = (typeof QUBITS)[number];

/** The bits of a three-qubit basis state with qubit j flipped. */
const flip = (bits: string, j: number) =>
  [...bits].map((b, i) => (i === j ? (b === "0" ? "1" : "0") : b)).join("");

const codeword = (a: string, b: string) => `α|${a}⟩ + β|${b}⟩`;

/** The two parities Z₀Z₁ and Z₁Z₂ of a basis state. */
const parities = (bits: string) => [Number(bits[0] !== bits[1]), Number(bits[1] !== bits[2])] as (0 | 1)[];

/* One decimal near 0 and near 1, so that 99.8% is not printed as 100%. */
const percent = (p: number) => `${(p * 100).toFixed(Math.min(p, 1 - p) > 1e-9 && Math.min(p, 1 - p) < 0.1 ? 1 : 0)}%`;

/**
 * A rotation of one qubit of the bit-flip code splits the register into two
 * branches with different syndromes, and measuring the checks keeps one.
 * E = exp(−iθX_j/2) = cos(θ/2) I − i sin(θ/2) X_j.
 */
export function ErrorDiscretization() {
  const [degrees, setDegrees] = useState(60);
  const [qubit, setQubit] = useState<Qubit>("0");
  const [kept, setKept] = useState<0 | 1 | null>(null);

  const j = Number(qubit);
  const half = (degrees * Math.PI) / 360;
  const weight = [Math.cos(half), Math.sin(half)];
  const flipped = [flip("000", j), flip("111", j)];
  const branches = [
    { state: codeword("000", "111"), amplitude: weight[0].toFixed(2), bits: "000", what: "no qubit flipped" },
    {
      state: codeword(flipped[0], flipped[1]),
      amplitude: `−${weight[1].toFixed(2)}i`,
      bits: flipped[0],
      what: `qubit ${j} flipped`,
    },
  ].map((branch, i) => ({ ...branch, probability: weight[i] ** 2, syndrome: parities(branch.bits) }));

  const label = `The encoded state α|000⟩ + β|111⟩ after qubit ${j} is rotated by ${degrees} degrees about x, as two branches. ${branches
    .map(
      (b) =>
        `Amplitude ${b.amplitude} on ${b.state}, checks read ${b.syndrome.join(" and ")}, probability ${percent(b.probability)}.`,
    )
    .join(" ")}${kept === null ? "" : ` The measurement kept the branch with ${branches[kept].what}.`}`;

  const draw = ({ width, narrow }: Frame) => {
    const own = narrow ? 350 : 820;
    const left = Math.max(0, (width - own) / 2);
    const rowTop = (i: number) => (narrow ? 78 + i * 148 : 34 + i * 112);
    const height = narrow ? 370 : 252;

    const branch = (i: number) => {
      const b = branches[i];
      const top = rowTop(i);
      const textX = narrow ? 24 : 232;
      const discY = narrow ? top + 80 : top + 40;
      const discX = narrow ? [44, 108] : [500, 560];
      const barX = narrow ? 152 : 620;
      const barY = narrow ? top + 70 : top + 30;
      const bar = (narrow ? 130 : 140) * b.probability;
      return (
        <g key={i} opacity={kept !== null && kept !== i ? 0.28 : 1}>
          {kept === i && (
            <rect x={narrow ? 14 : 214} y={top} width={narrow ? 332 : 602} height={narrow ? 130 : 92} fill={COLOR.fill} />
          )}
          <Tex x={textX} y={top + 28}>{`${b.amplitude} (${b.state})`}</Tex>
          <Label x={textX} y={top + 52} muted>
            {b.what}
          </Label>
          {b.syndrome.map((reads, k) => (
            <g key={k}>
              <CheckDisc x={discX[k]} y={discY} reads={reads} />
              <Tex x={discX[k]} y={discY + 34} anchor="middle" size={16}>
                {k === 0 ? "Z_0Z_1" : "Z_1Z_2"}
              </Tex>
            </g>
          ))}
          <rect x={barX} y={barY} width={bar} height={20} fill={COLOR.fill2} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Label x={barX + bar + 8} y={barY + 15.5}>
            {percent(b.probability)}
          </Label>
        </g>
      );
    };

    return {
      height,
      content: (
        <g transform={`translate(${left} 0)`}>
          {narrow ? (
            <>
              {/* Left-aligned, so the stem of the two branches starts beside
                  the state it splits. */}
              <Tex x={48} y={22}>{`E = e^{−iθX_${j}/2}`}</Tex>
              <Label x={48} y={46} muted>
                acting on the encoded state
              </Label>
              <Tex x={48} y={68}>
                {codeword("000", "111")}
              </Tex>
              <path
                d={`M8 62H40M8 62V${rowTop(1) + 22}M8 ${rowTop(0) + 22}H18M8 ${rowTop(1) + 22}H18`}
                fill="none"
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
            </>
          ) : (
            <>
              <Tex x={0} y={120}>
                {codeword("000", "111")}
              </Tex>
              <Label x={0} y={146} muted>
                encoded state
              </Label>
              <Tex x={0} y={84}>{`E = e^{−iθX_${j}/2}`}</Tex>
              <path
                d={`M142 114H170L204 ${rowTop(0) + 22}H214M170 114L204 ${rowTop(1) + 22}H214`}
                fill="none"
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Label x={530} y={20} anchor="middle" muted>
                checks
              </Label>
              <Label x={620} y={20} muted>
                probability
              </Label>
            </>
          )}
          {branch(0)}
          {branch(1)}
        </g>
      ),
    };
  };

  const measure = () => {
    if (kept !== null) return setKept(null);
    setKept(Math.random() < branches[0].probability ? 0 : 1);
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A rotation about x leaves the register in two branches at once. Measuring the two checks keeps one, with probability cos²(θ/2) or sin²(θ/2), and α and β come through untouched in either. A general error also has Y and Z terms, which these two checks can't tell apart from X and I."
    >
      <FigureCanvas shrink label={label} draw={draw} widths={[350, 900]} />
      <div className="mt-6 grid items-end gap-x-10 gap-y-5 min-[701px]:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
        <Slider
          label="Rotation angle θ"
          value={degrees}
          min={0}
          max={180}
          step={5}
          unit="°"
          onChange={(v) => {
            setDegrees(v);
            setKept(null);
          }}
        />
        <div>
          {/* The same face and size as the slider's label beside it. */}
          <div className="mb-1.5 font-sans text-t2">Qubit that is rotated</div>
          <Segmented
            label="Qubit that is rotated"
            options={QUBITS.map((q) => ({ value: q, label: `Qubit ${q}` }))}
            value={qubit}
            onChange={(q) => {
              setQubit(q);
              setKept(null);
            }}
          />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-rule pt-4">
        <button type="button" className="btn" onClick={measure}>
          {kept === null ? "Measure the checks" : "Start again"}
        </button>
        <p aria-live="polite" aria-atomic="true" className="min-w-0 flex-1 basis-72">
          {kept === null ? (
            "Nothing has been measured yet, so both branches are present."
          ) : (
            <>
              The checks read ({branches[kept].syndrome.join(", ")}). The state is now {branches[kept].state}, and θ is gone
              from it.{" "}
              {kept === 0 ? (
                "Nothing needs correcting."
              ) : (
                <>
                  Applying X<sub>{j}</sub> restores α|000⟩ + β|111⟩ exactly.
                </>
              )}
            </>
          )}
        </p>
      </div>
    </Figure>
  );
}
