"use client";

/**
 * Eigenvalues in the complex plane: those of three unitary matrices sit on the
 * unit circle, those of diag(2, 1/2) do not.
 */
import { useState } from "react";
import { Segmented, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex, type Point } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/* Room beside the circle for the names of eigenvalues, and above it for "Im". */
const BOX = { minX: -2.2, maxX: 2.45, minY: -1.5, maxY: 1.6 };
const px = (value: number) => Math.round(value * 100) / 100;

type Choice = "S" | "H" | "R" | "D";
type Eigenvalue = { re: number; im: number; name: string };

function eigenvalues(choice: Choice, degrees: number): Eigenvalue[] {
  if (choice === "S") return [{ re: 1, im: 0, name: "1" }, { re: 0, im: 1, name: "i" }];
  if (choice === "H") return [{ re: 1, im: 0, name: "1" }, { re: -1, im: 0, name: "−1" }];
  if (choice === "D") return [{ re: 2, im: 0, name: "2" }, { re: 0.5, im: 0, name: "0.5" }];
  const t = (degrees * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  if (Math.abs(s) < 1e-9) return [{ re: c, im: 0, name: "e^{±iθ}" }];
  return [
    { re: c, im: s, name: "e^{iθ}" },
    { re: c, im: -s, name: "e^{−iθ}" },
  ];
}

const SPOKEN: Record<Choice, string> = { S: "S", H: "H", R: "the rotation R(θ)", D: "diag(2, 0.5)" };

export function EigenvalueCircle() {
  const [choice, setChoice] = useState<Choice>("S");
  const [degrees, setDegrees] = useState(60);
  const values = eigenvalues(choice, degrees);
  const sizes = values.map((v) => formatValue(Math.hypot(v.re, v.im), choice === "D" ? 1 : 0));
  const verdict =
    choice === "D"
      ? `|λ| = ${sizes[0]} and ${sizes[1]}: both are off the circle, so this matrix is not unitary.`
      : "|λ| = 1 for every eigenvalue: all on the circle.";

  const draw = ({ width }: Frame) => {
    const s = Math.min((width - 10) / (BOX.maxX - BOX.minX), 124);
    const height = Math.round((BOX.maxY - BOX.minY) * s) + 8;
    const ox = px((width - (BOX.maxX - BOX.minX) * s) / 2 - BOX.minX * s);
    const oy = px(4 + BOX.maxY * s);
    const at = (re: number, im: number): Point => [px(ox + re * s), px(oy - im * s)];
    const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };
    const realTicks = [-1, 1, 2];

    return {
      height,
      content: (
        <>
          <circle cx={ox} cy={oy} r={px(s)} fill="none" {...axis} strokeDasharray={LEVEL_DASH} />
          <line x1={at(BOX.minX, 0)[0]} y1={oy} x2={at(BOX.maxX, 0)[0]} y2={oy} {...axis} />
          <line x1={ox} y1={at(0, BOX.maxY)[1]} x2={ox} y2={at(0, BOX.minY)[1]} {...axis} />
          {realTicks.map((t) => (
            <g key={t}>
              <line x1={at(t, 0)[0]} y1={oy} x2={at(t, 0)[0]} y2={oy + TICK_LENGTH} {...axis} />
              <Label x={at(t, 0)[0] + (t === 2 ? 0 : t * 5)} y={oy + 22} anchor={t === 2 ? "middle" : t > 0 ? "start" : "end"} muted halo="ground">
                {formatValue(t, 0)}
              </Label>
            </g>
          ))}
          <Tex x={ox - 8} y={at(0, -1)[1] + 18} anchor="end" halo="ground">
            −i
          </Tex>
          <Tex x={ox - 8} y={at(0, 1)[1] - 7} anchor="end" halo="ground">
            i
          </Tex>
          <Label x={at(BOX.maxX, 0)[0]} y={oy + 22} anchor="end" muted>
            Re
          </Label>
          <Label x={ox + 8} y={at(0, BOX.maxY)[1] + 13} muted>
            Im
          </Label>

          {/* The longer arrow first, so that a shorter one along it keeps its head. */}
          {[...values]
            .sort((a, b) => Math.hypot(b.re, b.im) - Math.hypot(a.re, a.im))
            .map((v) => (
              <Arrow key={v.name} from={[ox, oy]} to={at(v.re, v.im)} width={STROKE.outline} />
            ))}
          {values.map((v) => {
            const [x, y] = at(v.re, v.im);
            const real = Math.abs(v.im) < 1e-9;
            /* Off the circle a real eigenvalue is named over its dot. On the
               circle the name goes outwards, clear of the dashes and, below the
               axis, clear of the row of tick numbers. */
            const off = real && Math.abs(Math.abs(v.re) - 1) > 1e-9;
            const left = v.re < (real ? 0 : -0.2);
            const dx = off ? 0 : real ? (left ? -10 : 8) : left ? -16 : 10;
            const ly = off ? y - 14 : real ? y - 12 : v.im > 0 ? y - 8 : Math.max(y + 22, oy + 44);
            return (
              <g key={v.name}>
                <circle cx={x} cy={y} r={6} fill={COLOR.ink} />
                <Tex x={px(x + dx)} y={px(ly)} anchor={off ? "middle" : left ? "end" : "start"} halo="ground">
                  {`λ = ${v.name}`}
                </Tex>
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose max-w-xl">
      <Segmented
        label="Matrix"
        options={[
          { value: "S", label: "S" },
          { value: "H", label: "H" },
          { value: "R", label: "R(θ)" },
          { value: "D", label: "diag(2, ½)" },
        ]}
        value={choice}
        onChange={(value) => setChoice(value as Choice)}
        className="mb-4 grid-cols-2 sm:grid-cols-4"
      />
      <FigureCanvas
        widths={[350, 504]}
        draw={draw}
        label={`The complex plane with the unit circle. The eigenvalues of ${SPOKEN[choice]}${choice === "R" ? ` at θ = ${degrees} degrees` : ""} are ${values
          .map((v) => `${formatValue(v.re, 2)}${Math.abs(v.im) < 1e-9 ? "" : ` ${v.im < 0 ? "−" : "+"} ${formatValue(Math.abs(v.im), 2)} i`}`)
          .join(" and ")}. ${verdict}`}
      />
      <p className="mt-3 font-serif text-t2" aria-live="polite">
        {verdict}
      </p>
      {choice === "R" && <Slider className="mt-3" label="Rotation angle θ" value={degrees} min={0} max={180} step={5} unit="°" onChange={setDegrees} />}
    </Figure>
  );
}
