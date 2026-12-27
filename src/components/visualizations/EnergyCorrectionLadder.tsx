"use client";

/**
 * A ground-state energy built up order by order, on a broken energy axis so
 * that corrections a few parts in ten thousand can be told apart. Every energy
 * comes from the lesson that draws it.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, labelWidth, Tex } from "@/components/figure/marks";
import { linearScale, niceTicks } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { spread } from "./EnergyLevelDiagram";

type Props = { unperturbed: number; first: number; second: number; exact: number; ariaLabel: string };

const TOP = 34;
const UPPER = 230;
const HEIGHT = 356;
/* The unperturbed level sits below the break, not to scale. */
const BASE = 322;

const signed = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(6)}`;

export function EnergyCorrectionLadder({ unperturbed, first, second, exact, ariaLabel }: Props) {
  const lo = Math.min(second, exact) - 0.00018;
  const hi = first + 0.00006;
  const y = linearScale([lo, hi], [TOP + UPPER, TOP]);
  const ticks = niceTicks(lo, hi);

  const draw = ({ width, narrow }: Frame) => {
    const axis = Math.ceil(Math.max(...ticks.map((t) => labelWidth(t.toFixed(4))))) + TICK_LENGTH + 6;
    /* The phone column has no room for the longer names. */
    const names = [
      { name: narrow ? "1st order" : "first order", value: first, at: y(first) },
      { name: "exact", value: exact, at: y(exact) },
      { name: narrow ? "2nd order" : "second order", value: second, at: y(second) },
    ];
    const nameRoom = labelWidth(names[2].name) + 8;
    const valueRoom = 76;
    const nameX = width - nameRoom - valueRoom;
    const end = nameX - 10;
    const room = end - axis;
    const step1 = axis + Math.max(20, room * (narrow ? 0.1 : 0.18));
    const step2 = axis + room * (narrow ? 0.86 : 0.6);
    const labelYs = spread(
      names.map((n) => n.at),
      22,
      TOP,
      TOP + UPPER,
    );
    const breakAt = TOP + UPPER + 24;
    const level = (x1: number, x2: number, at: number) => (
      <line x1={x1} y1={at} x2={x2} y2={at} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
    );

    return {
      height: HEIGHT,
      content: (
        <>
          <Label x={0} y={16} muted>
            ground-state energy, natural units
          </Label>
          <g stroke={COLOR.ink} strokeWidth={STROKE.line}>
            <line x1={axis} y1={TOP} x2={axis} y2={breakAt - 6} />
            <line x1={axis} y1={breakAt + 6} x2={axis} y2={HEIGHT - 8} />
            {/* The break in the axis. */}
            <line x1={axis - 7} y1={breakAt - 2} x2={axis + 7} y2={breakAt - 10} />
            <line x1={axis - 7} y1={breakAt + 10} x2={axis + 7} y2={breakAt + 2} />
            {ticks.map((t) => (
              <line key={t} x1={axis - TICK_LENGTH} y1={y(t)} x2={axis} y2={y(t)} />
            ))}
            <line x1={axis - TICK_LENGTH} y1={BASE} x2={axis} y2={BASE} />
          </g>
          {ticks.map((t) => (
            <Label key={t} x={axis - TICK_LENGTH - 4} y={y(t) + 5.5} anchor="end" muted>
              {t.toFixed(4)}
            </Label>
          ))}
          <Label x={axis - TICK_LENGTH - 4} y={BASE + 5.5} anchor="end" muted>
            {unperturbed.toFixed(4)}
          </Label>

          {/* The exact value, a reference across the whole ladder. */}
          <line x1={axis} y1={y(exact)} x2={end} y2={y(exact)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />

          {level(step1 - 16, step1 + 16, BASE)}
          <Arrow from={[step1, BASE]} to={[step1, y(first)]} />
          {level(step1, step2 + 22, y(first))}
          <Arrow from={[step2, y(first)]} to={[step2, y(second)]} />
          {level(step2, end, y(second))}

          <Label x={step1 + 24} y={BASE + 5.5}>
            unperturbed
          </Label>
          <Label x={step1 + 8} y={BASE - 36}>
            {signed(first - unperturbed)}
          </Label>
          {/* Between the two arrows on a phone, where the names are close. */}
          <Label x={step2 + (narrow ? -8 : 10)} y={(y(first) + y(second)) / 2 + 5.5} anchor={narrow ? "end" : "start"} halo="ground">
            {signed(second - first)}
          </Label>

          {names.map((n, i) => (
            <g key={n.name}>
              {Math.abs(labelYs[i] - n.at) > 1 && (
                <line x1={end} y1={n.at} x2={nameX - 3} y2={labelYs[i]} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              )}
              <Label x={nameX} y={labelYs[i] + 6}>
                {n.name}
              </Label>
              <Tex x={width} y={labelYs[i] + 6} anchor="end">
                {n.value.toFixed(6)}
              </Tex>
            </g>
          ))}
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption="The ground-state energy of the quartic oscillator at λ = 0.01, one order at a time, with the exact value dashed. The axis is broken: the unperturbed level is far below where the break puts it."
    >
      <FigureCanvas label={ariaLabel} draw={draw} widths={[350, 640]} />
    </Figure>
  );
}
