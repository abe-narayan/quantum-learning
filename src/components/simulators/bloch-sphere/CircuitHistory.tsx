"use client";

/** What was pressed, in order, drawn as a circuit. Press a step to go to it. */
import { layout, WIDE } from "@/components/figure/Bloch";
import { dot, NAMED_STATES } from "@/components/figure/blochGeometry";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Ket, Label, Meter, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { currentStep, degrees, signed, vectorOf, type Qubit, type Step } from "./qubit";

const Y = 22;
const HEIGHT = 54;
const BOX = 36;
const GAP = 10;

const isTurn = (step: Step) => step.gate?.id.startsWith("R_");
const boxWidth = (step: Step) => (step.gate === undefined ? BOX + 26 : isTurn(step) ? 76 : BOX);

function inWords(step: Step) {
  if (!step.gate) return `measurement, outcome ${step.outcome}`;
  return isTurn(step) ? `gate ${step.gate.id.replace("_", "")} by ${degrees(step.gate.angle)} degrees` : `gate ${step.gate.id}`;
}

function startName(qubit: Qubit) {
  const v = vectorOf(qubit.start);
  return NAMED_STATES.find((s) => dot(s.at, v) > 1 - 1e-6)?.name ?? "ψ";
}

export function CircuitHistory({
  qubit,
  onSeek,
  maxRadius,
}: {
  qubit: Qubit;
  onSeek: (position: number) => void;
  /** The sphere's, so that the wire starts under its left edge. */
  maxRadius?: number;
}) {
  const { steps } = qubit;
  const name = startName(qubit);
  const label = `The circuit so far starts in |${name}⟩${
    steps.length ? ` and has ${steps.map(inWords).join(", then ")}` : " and has no gates yet"
  }.`;

  const draw = ({ width }: Frame) => {
    const cur = currentStep(qubit.pos);
    // The ket's width in 18px math, and 8px before the wire.
    const ket = (name.length > 1 ? 32 : 24) + 8;
    const sphere = layout(width, maxRadius);
    const wireFrom = Math.max(8 + ket, width >= WIDE ? sphere.cx - sphere.R : 0);
    const room = width - wireFrom - 16;
    // Older steps give way to "…" until the row fits.
    let first = 0;
    const used = () => steps.slice(first).reduce((sum, step) => sum + boxWidth(step) + GAP, first ? 32 : 0);
    while (first < steps.length - 1 && used() > room) first++;

    let x = wireFrom + 4 + (first ? 32 : 0);
    const boxes = steps.slice(first).map((step, j) => {
      const i = first + j;
      const now = i === cur;
      const w = boxWidth(step);
      const left = x;
      x += w + GAP;
      const ink = now ? COLOR.edge : COLOR.ink;
      const outline = { fill: now ? COLOR.apparatus : COLOR.panel, stroke: ink, strokeWidth: STROKE.outline };
      const square = step.gate ? w : BOX;
      const press = () => onSeek(i + 1);
      return (
        <g
          key={i}
          role="button"
          tabIndex={0}
          aria-label={`Step ${i + 1} of ${steps.length}: ${inWords(step)}`}
          aria-current={now ? "step" : undefined}
          className="group cursor-pointer outline-none"
          onClick={press}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            press();
          }}
        >
          <g opacity={i > cur ? 0.45 : 1}>
            {step.gate ? (
              <>
                <rect x={left} y={Y - BOX / 2} width={w} height={BOX} {...outline} />
                <g className="[&_tspan]:not-italic">
                  <Tex x={left + w / 2} y={Y + 6} anchor="middle" color={ink}>
                    {isTurn(step) ? `${step.gate.id} ${signed(degrees(step.gate.angle))}°` : step.gate.id}
                  </Tex>
                </g>
              </>
            ) : (
              <>
                <Meter x={left + BOX / 2} y={Y} size={BOX} active={now} />
                <StateDot cx={left + BOX + 17} cy={Y} r={9} outcome={step.outcome} />
              </>
            )}
          </g>
          {now && <path d={`M${left + square / 2} ${Y + 22}l6 9h-12Z`} fill={COLOR.ink} />}
          <rect
            x={left - 4}
            y={0}
            width={w + 8}
            height={44}
            fill="transparent"
            stroke={COLOR.ink}
            strokeWidth={2}
            className="[stroke-opacity:0] group-focus-visible:[stroke-opacity:1]"
          />
        </g>
      );
    });

    const end = steps.length ? Math.min(width - 4, x + 6) : wireFrom + 38;
    return {
      height: HEIGHT,
      content: (
        <>
          <Ket x={wireFrom - ket} y={Y + 6} label={name} />
          <line x1={wireFrom} y1={Y + 0.5} x2={end} y2={Y + 0.5} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {first > 0 && (
            <>
              <rect x={wireFrom + 8} y={Y - 10} width={22} height={20} fill={COLOR.panel} />
              <Tex x={wireFrom + 19} y={Y + 5} anchor="middle">
                ⋯
              </Tex>
            </>
          )}
          {boxes}
          {!steps.length && (
            <Label x={end + 12} y={Y + 5.5} muted>
              no gates yet
            </Label>
          )}
        </>
      ),
    };
  };

  return <FigureCanvas label={label} draw={draw} widths={[320, 700]} role="group" />;
}
