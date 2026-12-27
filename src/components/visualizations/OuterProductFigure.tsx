"use client";

/**
 * One ket and its density matrix. The reader turns the state on the Bloch
 * sphere (or with the two sliders) and reads rho = |psi><psi| as a product
 * table: the column of amplitudes down the side, the row of their conjugates
 * along the top, and c_i c_j* in each cell.
 */
import { useState, type ReactNode } from "react";
import { Bloch } from "@/components/figure/Bloch";
import { fromAngles, toAngles, type Vec3 } from "@/components/figure/blochGeometry";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { formatValue } from "@/components/figure/plot";

type Z = { re: number; im: number };

const times = (a: Z, b: Z): Z => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const conj = (a: Z): Z => ({ re: a.re, im: -a.im });

/** Two decimals, a true minus sign, and no "+ 0.00i". */
function written({ re, im }: Z) {
  const noRe = Math.abs(re) < 0.005;
  const noIm = Math.abs(im) < 0.005;
  if (noIm) return noRe ? "0" : formatValue(re, 2);
  const imaginary = `${formatValue(Math.abs(im), 2)}i`;
  if (noRe) return `${im < 0 ? "−" : ""}${imaginary}`;
  return `${formatValue(re, 2)} ${im < 0 ? "−" : "+"} ${imaginary}`;
}

/** c₀ or c₁*, in the math face. */
function C({ i, star = false }: { i: 0 | 1; star?: boolean }) {
  return (
    <span className={i === 0 ? "zero" : "one"}>
      <i>c</i>
      <sub>{i}</sub>
      {star && <sup>*</sup>}
    </span>
  );
}

const degrees = (radians: number) => Math.round((radians * 180) / Math.PI);

export function OuterProductFigure({ caption }: { caption?: ReactNode }) {
  const [state, setState] = useState<Vec3>(() => fromAngles(Math.PI / 3, Math.PI / 4));
  const angles = toAngles(state);
  const theta = angles.theta;
  const phi = (angles.phi + 2 * Math.PI) % (2 * Math.PI);
  // At a pole phi has no value, so the slider keeps its own.
  const atPole = Math.sin(theta) < 1e-6;
  const [heldPhi, setHeldPhi] = useState(Math.PI / 4);
  const shownPhi = atPole ? heldPhi : phi;

  // At |1⟩ a phase on the one amplitude is a global phase, so c₁ is written as 1.
  const drawnPhi = atPole ? 0 : phi;
  const c: [Z, Z] = [
    { re: Math.cos(theta / 2), im: 0 },
    { re: Math.sin(theta / 2) * Math.cos(drawnPhi), im: Math.sin(theta / 2) * Math.sin(drawnPhi) },
  ];
  const rho = c.map((row) => c.map((col) => times(row, conj(col))));

  const turn = (next: Vec3) => {
    const a = toAngles(next);
    if (Math.sin(a.theta) > 1e-6) setHeldPhi((a.phi + 2 * Math.PI) % (2 * Math.PI));
    setState(next);
  };

  return (
    <Figure panel caption={caption} className="not-prose">
      <div className="grid items-center gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <Bloch state={state} onChange={turn} onPick={turn} angles names />
        </div>
        {/* At 200% text the table is wider than a phone, so it scrolls.
            `math-scroll` keeps the tab stop only while it does (ScrollStops). */}
        <div role="group" aria-label="Table for ρ" tabIndex={0} className="math-scroll min-w-0 overflow-x-auto">
          <table className="mx-auto border-collapse font-serif text-t2 tabular-nums">
            <caption className="mb-3 text-left text-t1 text-ink-2">
              The ket |ψ⟩ is the column at the left, the bra ⟨ψ| is the row on top, and each cell of ρ is their product.
            </caption>
            <thead>
              <tr>
                <td />
                {([0, 1] as const).map((j) => (
                  <th key={j} scope="col" className="border-b border-ink px-2 pb-2 text-center font-normal">
                    <C i={j} star />
                    <span className="block text-t1 whitespace-nowrap">{written(conj(c[j]))}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {([0, 1] as const).map((i) => (
                <tr key={i}>
                  <th scope="row" className="border-r border-ink py-2 pr-3 text-right font-normal">
                    <C i={i} />
                    <span className="block text-t1 whitespace-nowrap">{written(c[i])}</span>
                  </th>
                  {([0, 1] as const).map((j) => {
                    const entry = rho[i][j];
                    const size = Math.hypot(entry.re, entry.im);
                    return (
                      <td key={j} className="min-w-28 border border-rule px-2 py-2 text-center">
                        <span className="block text-t1">
                          <C i={i} />
                          <C i={j} star />
                        </span>
                        <span className={`block whitespace-nowrap font-semibold ${i === j ? (i === 0 ? "zero" : "one") : ""}`}>
                          {written(entry)}
                        </span>
                        <span className="block text-t1 text-ink-2 whitespace-nowrap">
                          {i === j
                            ? `chance of ${i}`
                            : size < 0.005
                              ? "no coherence"
                              : `phase ${formatValue(degrees(Math.atan2(entry.im, entry.re)), 0)}°`}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-6 grid gap-x-8 gap-y-4 font-sans text-t2 sm:grid-cols-2">
        <Slider
          label="θ, tilt from |0⟩"
          value={degrees(theta)}
          min={0}
          max={180}
          step={5}
          unit="°"
          endLabels={["0°", "180°"]}
          onChange={(v) => setState(fromAngles((v * Math.PI) / 180, shownPhi))}
        />
        <Slider
          label="φ, relative phase of |1⟩"
          value={degrees(shownPhi) % 360}
          min={0}
          max={355}
          step={5}
          unit="°"
          endLabels={["0°", "355°"]}
          onChange={(v) => {
            setHeldPhi((v * Math.PI) / 180);
            setState(fromAngles(theta, (v * Math.PI) / 180));
          }}
        />
      </div>
    </Figure>
  );
}
