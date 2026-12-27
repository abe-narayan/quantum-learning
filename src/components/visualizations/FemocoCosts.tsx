"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { greek } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { formatPower } from "@/components/figure/scale";

/**
 * Phase estimation of the Reiher et al. FeMoCo active space, from Table III of
 * Lee et al., arXiv:2011.03494. One accounting for every row: the Trotter
 * entry is half its T count, since a Toffoli costs about two T gates.
 */
const METHODS = [
  { name: "Trotter (Reiher et al., 2016)", toffolis: 5.0e13, qubits: 111 },
  { name: "Qubitization, sparse (Berry et al., 2019)", short: "Sparse (Berry, 2019)", toffolis: 8.8e10, qubits: 2190 },
  { name: "Single factorization (Berry et al., 2019)", short: "Single factor. (2019)", toffolis: 9.5e10, qubits: 3320 },
  { name: "Double factorization (von Burg et al., 2020)", short: "Double factor. (2020)", toffolis: 1.0e10, qubits: 3725 },
  { name: "Tensor hypercontraction (Lee et al., 2020)", short: "Hypercontraction (2020)", toffolis: 5.3e9, qubits: 2142 },
];

const ROW = 50;
const [LOW, HIGH] = [9, 14];

function draw({ width, narrow }: Frame) {
  const left = 8;
  const right = width - 12;
  // Rounded so that server and browser print the same attributes.
  const x = (value: number) => Math.round((left + ((Math.log10(value) - LOW) / (HIGH - LOW)) * (right - left)) * 100) / 100;
  const axis = METHODS.length * ROW + 10;
  return {
    height: axis + 48,
    content: (
      <>
        {METHODS.map((method, i) => {
          const y = i * ROW + 36;
          const end = x(method.toffolis);
          const value = `${formatPower(method.toffolis, 2)}, ${method.qubits.toLocaleString("en-US")} qubits`;
          const flip = end > width * 0.55;
          return (
            <g key={method.name}>
              <Label x={left} y={y - 18}>
                {narrow ? (method.short ?? "Trotter (2016)") : method.name}
              </Label>
              <line x1={left} y1={y} x2={end} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <circle cx={end} cy={y} r={6} fill={COLOR.ink} />
              <Label x={flip ? end - 12 : end + 12} y={flip ? y - 7 : y + 6} anchor={flip ? "end" : "start"} halo="ground">
                {greek(value)}
              </Label>
            </g>
          );
        })}
        <line x1={left} y1={axis} x2={right} y2={axis} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        {[9, 10, 11, 12, 13, 14].map((power, i) => (
          <g key={power}>
            <line x1={x(10 ** power)} y1={axis} x2={x(10 ** power)} y2={axis + 6} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Label x={x(10 ** power)} y={axis + 24} anchor={power === 14 ? "end" : power === 9 ? "start" : "middle"} muted>
              {greek(["10⁹", "10¹⁰", "10¹¹", "10¹²", "10¹³", "10¹⁴"][i])}
            </Label>
          </g>
        ))}
        <Label x={(left + right) / 2} y={axis + 44} anchor="middle" muted>
          Toffoli gates, log scale
        </Label>
      </>
    ),
  };
}

export function FemocoCosts() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          Estimated Toffoli gates and logical qubits to phase-estimate one model of FeMoco (the active space of Reiher et
          al.), from Table III of Lee et al.,{" "}
          <a href="https://arxiv.org/abs/2011.03494" target="_blank" rel="noreferrer">
            arXiv:2011.03494
          </a>
          . The Trotter value is half its T count. Years are those of the preprints.
        </>
      }
    >
      <FigureCanvas
        label={`Toffoli counts for FeMoco on a log scale. ${METHODS.map(
          (m) => `${m.name}: ${formatPower(m.toffolis, 2)} Toffolis on ${m.qubits.toLocaleString("en-US")} logical qubits.`,
        ).join(" ")}`}
        widths={[310, 760]}
        draw={draw}
      />
    </Figure>
  );
}
