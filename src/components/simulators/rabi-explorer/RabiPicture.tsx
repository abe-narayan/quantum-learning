"use client";

/**
 * The picture: the chance of reading 1 against the length of the pulse, with a
 * knob on the time axis, and the same pulse as a turn on the Bloch sphere.
 */
import { SphereView, type View } from "@/components/simulators/bloch-sphere/SphereView";
import { rotate } from "@/components/figure/blochGeometry";
import { Handle } from "@/components/figure/controls";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, percentTick, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE, TEXT } from "@/components/figure/spec";
import { usePictureHeight } from "../shared/SimulatorFrame";
import { blochVector, chance, chanceOfOne, highestChance, turnAngle, turnAxis } from "./model";

/* From this side the path of a resonant pulse stands clear of the sphere's
   outline, and the words "turn axis" find room at the end of the axis. */
export const HOME_VIEW: View = { azimuth: -36, elevation: 18 };
export const T_MAX = 10;
/** The pulse lengths the knob and the time slider move in. */
export const T_STEP = 0.01;

type Props = {
  t: number;
  omega: number;
  detuning: number;
  onTime: (t: number) => void;
  view: View;
  onView: (view: View) => void;
  /** Accessible name of the sphere. */
  sphereLabel: string;
};

function plot({ width }: Frame, pictureHeight: number, { t, omega, detuning, onTime }: Props) {
  /* From 840 the sphere lies over the right of this drawing, with the width its
     classes in RabiPicture give it. Below that it goes underneath, or the time
     axis is too short to read three periods. A picture 260 tall is a short
     screen, which has no room to stack them. */
  const short = pictureHeight === 260;
  const beside = width >= (short ? 640 : 840);
  const sphere = short ? 240 : Math.max(290, Math.min(390, 0.42 * width));
  const plotWidth = beside ? width - sphere - 12 : width;
  const height = beside ? pictureHeight - 16 : Math.min(pictureHeight, width < 420 ? 280 : 340);
  // The left edge of the words under and beside the picture.
  const edge = width < 560 ? 20 : 28;
  const frame = plotFrame({
    at: [edge, 10],
    width: plotWidth - edge,
    height: height - 14,
    x: { name: "pulse length, natural units", domain: [0, T_MAX], ticks: [0, 2, 4, 6, 8, 10] },
    y: { name: "chance of 1", format: percentTick, domain: [0, 1.25], ticks: [0, 0.5, 1] },
    right: beside || width >= 560 ? 24 : 16,
  });
  const { x, y, left, right, bottom } = frame;

  const p = chanceOfOne(t, omega, detuning);
  const most = highestChance(omega, detuning);

  // The pulses that turn |0⟩ by a quarter and a half turn on resonance.
  const quarter = Math.PI / (4 * omega);
  const half = 2 * quarter;
  // Under a strong drive the two lines are too close to name one at a time.
  const tight = x(half) - x(quarter) < 34;
  // Words that start at the π/2 line stay clear of the vertical axis.
  const start = Math.max(left + 8, x(quarter) - 4);
  const names = tight
    ? [{ at: start, text: "π/2, π", anchor: "start" as const }]
    : [
        { at: x(quarter), text: "π/2", anchor: "middle" as const },
        { at: x(half), text: "π", anchor: "middle" as const },
      ];
  const top = y(1.06) - 6;

  return {
    height,
    content: (
      <>
        {[quarter, half].map((at) => (
          <line key={at} x1={x(at)} y1={bottom} x2={x(at)} y2={y(1.06)} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.5} />
        ))}
        {/* π is a constant, so it stands upright. */}
        {names.map((name) => (
          <text key={name.text} x={name.at} y={top} textAnchor={name.anchor} style={{ fontFamily: "var(--serif)", fontSize: TEXT.math }}>
            {name.text}
          </text>
        ))}
        {detuning !== 0 && (
          <>
            {/* Off resonance these lengths give neither a quarter nor a half turn. */}
            <Label
              x={tight ? start : Math.max(left + 52, Math.min(right - 48, (x(quarter) + x(half)) / 2))}
              y={top - 18}
              anchor={tight ? "start" : "middle"}
              muted
            >
              on resonance
            </Label>
            <line x1={left} y1={y(most)} x2={right} y2={y(most)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          </>
        )}
        <Axes plot={frame} />
        <Curve plot={frame} data={(s) => chanceOfOne(s, omega, detuning)} />
        {detuning !== 0 && (
          <Label x={right} y={y(most) - 8} anchor="end" halo="panel">
            highest {chance(most)}
          </Label>
        )}
        <line x1={x(t)} y1={bottom} x2={x(t)} y2={y(p)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <circle cx={x(t)} cy={y(p)} r={4} fill={COLOR.ink} />
        <Handle
          axis="x"
          x={x(t)}
          y={bottom}
          arrows={t <= 0 ? ["right"] : t >= T_MAX ? ["left"] : ["left", "right"]}
          label="Pulse length"
          value={t}
          min={0}
          max={T_MAX}
          step={T_STEP}
          valueText={`t = ${t.toFixed(2)}, chance of 1 ${chance(p)}`}
          fromPoint={([px]) => x.invert(px)}
          // The step nearest a mark lands on it.
          onChange={(next) => onTime([quarter, half].find((at) => Math.abs(next - at) <= T_STEP / 2) ?? next)}
        />
      </>
    ),
  };
}

export function RabiPicture(props: Props) {
  const { t, omega, detuning, view, onView, sphereLabel } = props;
  const pictureHeight = usePictureHeight();
  const axis = turnAxis(omega, detuning);
  const angle = turnAngle(t, omega, detuning);
  // Past a full turn the tip retraces its circle, so one circle is the whole path.
  const drawn = Math.min(angle, 2 * Math.PI);

  return (
    <div className="relative pt-2 pb-2">
      <FigureCanvas
        role="group"
        label={`Chance of reading 1 against pulse length, from 0 to ${T_MAX}. It rises and falls between 0 and ${chance(
          highestChance(omega, detuning),
        )}. At t = ${t.toFixed(2)} it is ${chance(chanceOfOne(t, omega, detuning))}.`}
        widths={[350, 600, 684, 840, 948]}
        draw={(frame) => plot(frame, pictureHeight(frame.width), props)}
      />
      {/* Under the plot, or beside it from 840 (from 640 on a short screen). */}
      <div className="mx-auto w-full max-w-76 px-2 @min-[840px]:absolute @min-[840px]:inset-y-0 @min-[840px]:right-3 @min-[840px]:flex @min-[840px]:w-[clamp(290px,42cqi,390px)] @min-[840px]:max-w-none @min-[840px]:flex-col @min-[840px]:justify-center @min-[840px]:px-0 [@media(width>=600px)_and_(height<=500px)]:w-60 [@media(width>=600px)_and_(height<=500px)]:@min-[640px]:absolute [@media(width>=600px)_and_(height<=500px)]:@min-[640px]:inset-y-0 [@media(width>=600px)_and_(height<=500px)]:@min-[640px]:right-3 [@media(width>=600px)_and_(height<=500px)]:@min-[640px]:flex [@media(width>=600px)_and_(height<=500px)]:@min-[640px]:max-w-none [@media(width>=600px)_and_(height<=500px)]:@min-[640px]:flex-col [@media(width>=600px)_and_(height<=500px)]:@min-[640px]:justify-center [@media(width>=600px)_and_(height<=500px)]:@min-[640px]:px-0">
        <SphereView
          view={view}
          onView={onView}
          state={blochVector(t, omega, detuning)}
          turns={[{ from: rotate([0, 0, 1], axis, angle - drawn), axis, angle: drawn }]}
          names={false}
          chances
          label={sphereLabel}
        />
      </div>
    </div>
  );
}
