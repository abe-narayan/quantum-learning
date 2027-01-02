"use client";

import { useState, type KeyboardEvent } from "react";
import { Readouts, Segmented } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckPatterns, checkFill } from "@/components/visualizations/checkPatterns";
import { CheckDisc, ErrorSquare } from "@/components/visualizations/qecMarks";
import { Complex } from "@/lib/quantum/complex";
import {
  applyBitFlipErrors,
  applyPhaseFlipErrors,
  encodeBitFlipCode,
  encodePhaseFlipCode,
  runBitFlipCorrectionCycle,
  runPhaseFlipCorrectionCycle,
} from "@/lib/quantum/errorCorrection";
import { applySingleQubitGate, HADAMARD } from "@/lib/quantum/gates";
import type { StateVector } from "@/lib/quantum/state";
import { PICTURE_WIDTHS, SimulatorFrame } from "../shared/SimulatorFrame";
import { useSimulatorLink, useUrlParams } from "../shared/useSimulatorLink";
import { syndromeNarration } from "./narration";

const ALPHA = 0.6;
const BETA = 0.8;
const QUBITS = [0, 1, 2];
const CHECKS = [0, 1];

const CODES = {
  "bit-flip": {
    key: "syn_bf",
    error: "X",
    check: "Z",
    encode: encodeBitFlipCode,
    apply: applyBitFlipErrors,
    run: runBitFlipCorrectionCycle,
  },
  "phase-flip": {
    key: "syn_pf",
    error: "Z",
    check: "X",
    encode: encodePhaseFlipCode,
    apply: applyPhaseFlipErrors,
    run: runPhaseFlipCorrectionCycle,
  },
} as const;

type Mode = keyof typeof CODES;
const MODES = Object.keys(CODES) as Mode[];

/** `"0,2"`, a bare `"1"` or `"none"`: the errored qubits a link names. */
function parseQubits(raw: string | null) {
  return QUBITS.filter((q) => raw?.split(",").includes(String(q)));
}

/**
 * The state written out, the term with amplitude 0.6 first, so a swap of the
 * two shows. The phase-flip code is written in |+⟩ and |−⟩.
 */
function kets(state: StateVector, mode: Mode) {
  const s = mode === "bit-flip" ? state : QUBITS.reduce((t, q) => applySingleQubitGate(t, HADAMARD, q), state);
  const symbols = mode === "bit-flip" ? "01" : "+−";
  return [ALPHA, BETA]
    .map((amplitude) => {
      const index = s.amplitudes.findIndex((a) => Math.abs(a.re - amplitude) < 1e-9);
      const label = [...index.toString(2).padStart(3, "0")].map((bit) => symbols[Number(bit)]).join("");
      return `${amplitude} |${label}⟩`;
    })
    .join(" + ");
}

/**
 * The three-qubit repetition codes: put errors on the qubits and see what the
 * two parity checks and the decoder make of them. `mode` is the setup an
 * embedding lesson opens with.
 */
export function SyndromeExplorer({ mode: initialMode = "bit-flip" }: { mode?: Mode }) {
  const params = useUrlParams();
  // Links from when the page held both codes side by side can name both.
  const [mode, setMode] = useState<Mode>(
    () =>
      MODES.find((m) => parseQubits(params.get(CODES[m].key)).length > 0) ??
      MODES.find((m) => params.get(CODES[m].key) !== null) ??
      initialMode
  );
  const [errors, setErrors] = useState<Record<Mode, number[]>>(() => ({
    "bit-flip": parseQubits(params.get(CODES["bit-flip"].key)),
    "phase-flip": parseQubits(params.get(CODES["phase-flip"].key)),
  }));

  const code = CODES[mode];
  const errored = errors[mode];
  const linked = (m: Mode) => (m === mode ? errored.join(",") || "none" : null);
  const link = useSimulatorLink("syndrome-explorer", {
    syn_bf: linked("bit-flip"),
    syn_pf: linked("phase-flip"),
  });

  const encoded = code.encode(new Complex(ALPHA), new Complex(BETA));
  const afterErrors = code.apply(encoded, errored);
  const { corrected, syndrome, correctedQubit } = code.run(afterErrors, [0.5, 0.5]);
  const before = kets(encoded, mode);
  const after = kets(corrected, mode);

  const toggle = (qubit: number) =>
    setErrors((old) => ({
      ...old,
      [mode]: old[mode].includes(qubit) ? old[mode].filter((q) => q !== qubit) : [...old[mode], qubit].sort(),
    }));

  const draw = ({ width, narrow, id }: Frame) => {
    const pitch = narrow
      ? Math.min(140, Math.round((width - 110) / 2.1))
      : Math.min(260, Math.round((width - 120) / 2.4));
    // Half the height of a check's tile.
    const half = narrow ? 44 : 96;
    const y = half + 34;
    const qubitX = (q: number) => width / 2 + (q - 1) * pitch;
    const checkX = (c: number) => width / 2 + (c - 0.5) * pitch;
    const chains = correctedQubit === null ? [] : CHECKS.filter((c) => syndrome[c]);
    const chain = (strokeWidth: number, stroke: string) =>
      chains.map((c) => (
        <line key={c} x1={checkX(c)} y1={y} x2={qubitX(correctedQubit!)} y2={y} stroke={stroke} strokeWidth={strokeWidth} />
      ));

    return {
      height: y + half + 34,
      content: (
        <>
          <CheckPatterns id={id} />
          {CHECKS.map((c) => (
            <g key={c}>
              <path
                d={`M${qubitX(c)} ${y}L${checkX(c)} ${y - half}L${qubitX(c + 1)} ${y}L${checkX(c)} ${y + half}Z`}
                fill={checkFill(id, code.check)}
                stroke={COLOR.ink}
                strokeWidth={STROKE.outline}
              />
              <Tex x={checkX(c)} y={y - half - 10} anchor="middle">{`${code.check}_${c}${code.check}_${c + 1}`}</Tex>
              <text x={checkX(c)} y={y + half + 24} textAnchor="middle" fill={syndrome[c] ? COLOR.one : COLOR.ink}>
                reads {syndrome[c]}
              </text>
            </g>
          ))}
          {/* The correction is a double line from each lit check to the qubit. */}
          {chain(9, COLOR.ink)}
          {chain(4.5, COLOR.ground)}
          {correctedQubit !== null && (
            <text x={qubitX(correctedQubit)} y={y - 30} textAnchor="middle" fontWeight={600}>
              apply {code.error}
            </text>
          )}
          {CHECKS.map((c) => (
            <CheckDisc key={c} x={checkX(c)} y={y} reads={syndrome[c]} letter={code.check} r={narrow ? 13 : 15} />
          ))}
          {QUBITS.map((q) => (
            <g
              key={q}
              role="button"
              tabIndex={0}
              aria-pressed={errored.includes(q)}
              aria-label={`${code.error} error on qubit ${q}`}
              className="group cursor-pointer outline-none"
              onClick={() => toggle(q)}
              onKeyDown={(event: KeyboardEvent) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                toggle(q);
              }}
            >
              <rect
                x={qubitX(q) - 30}
                y={y - 24}
                width={60}
                height={80}
                fill="transparent"
                strokeWidth={3}
                className="group-focus-visible:stroke-ink"
              />
              {errored.includes(q) ? (
                <ErrorSquare x={qubitX(q)} y={y} letter={code.error} size={narrow ? 28 : 32} />
              ) : (
                <>
                  {/* The ring marks the dot as something to press. A static figure has none. */}
                  <circle
                    cx={qubitX(q)}
                    cy={y}
                    r={15}
                    fill={COLOR.ground}
                    stroke={COLOR.ink}
                    strokeWidth={STROKE.outline}
                    className="group-hover:stroke-3"
                  />
                  <circle cx={qubitX(q)} cy={y} r={7} fill={COLOR.ink} />
                </>
              )}
              <text x={qubitX(q)} y={y + 44} textAnchor="middle">
                qubit {q}
              </text>
            </g>
          ))}
        </>
      ),
    };
  };

  const rows = [
    ["Encoded", before],
    ["After the errors", kets(afterErrors, mode)],
    ["After correction", after],
  ];

  return (
    <SimulatorFrame
      label={`Error syndromes: the three-qubit ${mode} code`}
      picture={
        <div className="flex min-h-[clamp(260px,85cqi,530px)] flex-col justify-center gap-4 py-4 @min-[600px]:gap-8">
          <FigureCanvas
            role="group"
            widths={PICTURE_WIDTHS}
            label={`Three data qubits in a row with a ${code.check} check between each pair of neighbors. Select a qubit to put ${code.error === "X" ? "an X" : "a Z"} error on it or take it off.`}
            draw={draw}
          />
          <table className="mx-auto border-collapse">
            <caption className="sr-only">The three qubits written as a state</caption>
            <tbody>
              {rows.map(([label, state]) => (
                <tr key={label} className="border-t border-rule first:border-t-0">
                  <th scope="row" className="py-1.5 pr-4 text-left align-baseline text-t1 font-normal text-ink-2 @min-[600px]:pr-8">
                    {label}
                  </th>
                  <td className="py-1.5 align-baseline font-serif whitespace-nowrap @max-[14em]:whitespace-normal">{state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
      setups={
        <Segmented
          label="Code"
          options={[
            { value: "bit-flip", label: "Bit flip" },
            { value: "phase-flip", label: "Phase flip" },
          ]}
          value={mode}
          onChange={setMode}
        />
      }
      readouts={
        <Readouts
          items={[
            { label: "Syndrome", value: `(${syndrome[0]}, ${syndrome[1]})` },
            { label: "Correction", value: correctedQubit === null ? "none" : `${code.error} on qubit ${correctedQubit}` },
            {
              label: "Stored qubit",
              value: errored.length === 0 ? "unharmed" : after === before ? "recovered" : "logical bit flip",
            },
          ]}
        />
      }
      onReset={() => setErrors((old) => ({ ...old, [mode]: [] }))}
      link={link}
      sentence={syndromeNarration({ mode, errors: errored, correctedQubit })}
      tryThis={
        [
          `Press a qubit to put ${code.error === "X" ? "an X" : "a Z"} error on it.`,
          "Now press a second qubit.",
          "Compare the first and last rows of kets.",
          "Press a qubit to take its error off.",
        ][errored.length]
      }
      units={`Amplitudes have no units. Errors happen only where you put them, and the checks are read without mistakes. This code catches ${code.error} errors only: ${code.check === "Z" ? "a Z" : "an X"} error would pass both checks unseen.`}
    />
  );
}
