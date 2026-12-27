/**
 * The three drawings: one amplitude on the complex plane, two added tip to
 * tail, and two side by side on their dials. Lengths are in pixels and the
 * circle has magnitude 1.
 */
import { Handle as PointHandle } from "@/components/figure/controls";
import { amplitudeText, Handle as TurnHandle, snapDegrees } from "@/components/figure/Dial";
import type { Drawing, Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, labelWidth, Tex, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { classicalSumProbability, crossBasisProbability, interferenceProbability } from "@/lib/quantum/amplitude";
import { Complex } from "@/lib/quantum/complex";
import { degreesText, percent } from "./narration";

const RAD = Math.PI / 180;
/** Room for the bars beside the plane in a wide drawing. */
const BARS = 290;
const BAR_STEP = 58;

const px = (value: number) => Math.round(value * 100) / 100;
const at = ([x, y]: Point, r: number, { re, im }: { re: number; im: number }): Point => [px(x + r * re), px(y - r * im)];
const polar = (size: number, angle: number) => ({ re: size * Math.cos(angle), im: size * Math.sin(angle) });

/** The handle in the picture, and how far from it a name has to be. */
type Keep = { point: Point; by: number };

/**
 * Axes and the circle of magnitude 1. `names` adds 1, i, −1, −i, Re and Im,
 * leaving out any that the handle would cover.
 */
function Plane({ o, r, reach, names = false, handle }: { o: Point; r: number; reach: number; names?: boolean; handle?: Keep }) {
  const [x, y] = o;
  const end = r * reach;
  const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line, opacity: 0.35 };
  /* Whether a name centred here is clear of the handle. */
  const clear = (nx: number, ny: number) => !handle || Math.hypot(nx - handle.point[0], ny - handle.point[1]) > handle.by;
  return (
    <g>
      <line x1={px(x - end)} y1={y} x2={px(x + end)} y2={y} {...axis} />
      <line x1={x} y1={px(y - end)} x2={x} y2={px(y + end)} {...axis} />
      <circle cx={x} cy={y} r={px(r)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {names && (
        <>
          {clear(x + r + 12, y - 13) && (
            <Label x={px(x + r + 8)} y={y - 8} muted halo="panel">
              1
            </Label>
          )}
          {clear(x - r - 16, y - 13) && (
            <Label x={px(x - r - 8)} y={y - 8} anchor="end" muted halo="panel">
              −1
            </Label>
          )}
          {clear(x + 12, y - r - 13) && (
            <Tex x={x + 9} y={px(y - r - 8)} color={COLOR.ink2} halo="panel">
              i
            </Tex>
          )}
          {clear(x + 16, y + r + 13) && (
            <Tex x={x + 9} y={px(y + r + 18)} color={COLOR.ink2} halo="panel">
              −i
            </Tex>
          )}
          {clear(x + end - 9, y + 15) && (
            <Label x={px(x + end)} y={y + 21} anchor="end" muted>
              Re
            </Label>
          )}
          {clear(x - 17, y - end + 8) && (
            <Label x={x - 8} y={px(y - end + 13)} anchor="end" muted>
              Im
            </Label>
          )}
        </>
      )}
    </g>
  );
}

/** The angle from `from`, turning by `turn` (counterclockwise if positive). */
function Arc({ o, radius, from = 0, turn }: { o: Point; radius: number; from?: number; turn: number }) {
  if (Math.abs(turn) < 0.02) return null;
  const a = at(o, radius, polar(1, from));
  const b = at(o, radius, polar(1, from + turn));
  return (
    <path
      d={`M${a[0]} ${a[1]}A${px(radius)} ${px(radius)} 0 ${Math.abs(turn) > Math.PI ? 1 : 0} ${turn > 0 ? 0 : 1} ${b[0]} ${b[1]}`}
      fill="none"
      stroke={COLOR.ink}
      strokeWidth={STROKE.line}
    />
  );
}

/** A named quantity, its value at the right and a track from 0 to `max`. */
function Bar({
  x,
  y,
  width,
  name,
  math,
  value,
  text,
  max = 1,
  fill = COLOR.fill2,
}: {
  x: number;
  y: number;
  width: number;
  name?: string;
  math: string;
  value: number;
  text: string;
  max?: number;
  fill?: string;
}) {
  const share = Math.min(1, Math.max(0, value / max));
  return (
    <g>
      {name && (
        <Label x={x} y={y + 16}>
          {name}
        </Label>
      )}
      <Tex x={name ? x + labelWidth(name) + 8 : x} y={y + 16}>
        {math}
      </Tex>
      <Label x={x + width} y={y + 16} anchor="end">
        {text}
      </Label>
      <rect x={x} y={y + 25} width={px(width * share)} height={14} fill={fill} />
      <rect x={x} y={y + 25} width={width} height={14} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
    </g>
  );
}

/** Where the plane and the bars go: side by side if there is room, else stacked. */
function layout({ width, narrow }: Frame, tall: number, bars: number) {
  const side = narrow ? width : Math.min(tall, width - BARS);
  const barsHeight = bars * BAR_STEP;
  return narrow
    ? {
        side,
        o: [width / 2, side / 2] as Point,
        bar: { x: 20, y: side + 6, width: width - 40 },
        height: side + barsHeight + 16,
      }
    : {
        side,
        o: [px((width - BARS + 10) / 2), tall / 2] as Point,
        bar: { x: width - BARS + 10, y: px((tall - barsHeight) / 2), width: BARS - 40 },
        height: tall,
      };
}

export function drawOne(
  frame: Frame,
  tall: number,
  z: Complex,
  onChange: (re: number, im: number) => void,
): Drawing {
  const { side, o, bar, height } = layout(frame, tall, 1);
  const r = side / 2 - 46;
  const { re, im } = z;
  const size = z.magnitude();
  const angle = z.phase();
  const tip = at(o, r, z);
  const move = (a: number, b: number) => {
    const length = Math.hypot(a, b);
    const scale = length > 1 ? 1 / length : 1;
    onChange(a * scale, b * scale);
  };
  const hundredth = (value: number) => Math.round(value * 100) / 100 + 0;
  // The name of the arrow sits on the far side of it from the angle.
  const out = angle >= 0 ? 1 : -1;
  const [nx, ny] = [-Math.sin(angle) * out, -Math.cos(angle) * out];
  const arc = Math.min(r * 0.24, size * r * 0.55);
  // a and b are named across the axis from the arrow, pushed further out when
  // the arrow lies close to that axis, so that the handle never covers them.
  const aOff = Math.max(14, 34 - Math.abs(im) * r);
  const bOff = Math.max(10, 30 - Math.abs(re) * r);

  return {
    height,
    content: (
      <g>
        <Plane o={o} r={r} reach={1.18} names handle={{ point: tip, by: 28 }} />
        {size * r >= 24 && (
          <>
            <path
              d={`M${tip[0]} ${o[1]}V${tip[1]}H${o[0]}`}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
              opacity={0.5}
            />
            {/* On a shorter arrow the arc would run through b, with no room for θ. */}
            {size * r >= 60 && <Arc o={o} radius={arc} turn={angle} />}
          </>
        )}
        {size * r >= 1 && <Arrow from={o} to={tip} />}
        <circle cx={o[0]} cy={o[1]} r={3} fill={COLOR.ink} />
        {Math.abs(re) * r >= 16 && (
          <Tex x={tip[0]} y={px(o[1] + (im >= 0 ? aOff : -aOff) + 6)} anchor="middle" halo="panel">
            a
          </Tex>
        )}
        {Math.abs(im) * r >= 16 && (
          <Tex x={px(o[0] + (re >= 0 ? -bOff : bOff))} y={tip[1] + 6} anchor={re >= 0 ? "end" : "start"} halo="panel">
            b
          </Tex>
        )}
        {size * r >= 60 && (
          <>
            <Tex
              x={px(o[0] + Math.cos(angle) * size * r * 0.55 + nx * 15)}
              y={px(o[1] - Math.sin(angle) * size * r * 0.55 + ny * 15 + 6)}
              anchor="middle"
              halo="panel"
            >
              z
            </Tex>
            {Math.abs(angle) > 20 * RAD && (
              <Tex
                x={px(o[0] + Math.cos(angle / 2) * (arc + 14))}
                y={px(o[1] - Math.sin(angle / 2) * (arc + 14) + 6)}
                anchor="middle"
                halo="panel"
              >
                θ
              </Tex>
            )}
          </>
        )}
        <PointHandle
          axis="both"
          x={tip[0]}
          y={tip[1]}
          label="Amplitude z"
          valueText={`${amplitudeText(z)}, magnitude ${size.toFixed(2)}, phase ${degreesText(angle)}`}
          onMove={([x, y]) => move(hundredth((x - o[0]) / r), hundredth((o[1] - y) / r))}
          onNudge={(dx, dy, fine) => {
            const step = fine ? 0.01 : 0.05;
            move(hundredth(re + dx * step), hundredth(im - dy * step));
          }}
        />
        <Bar {...bar} name="Probability" math="|z|^2" value={z.magnitudeSquared()} text={`${percent(z.magnitudeSquared())}%`} />
      </g>
    ),
  };
}

/** The handle that turns an arrow: whole degrees, 5 to a key press, 1 with Shift. */
function Turner({
  point,
  angle,
  value = angle,
  label,
  text,
  onTurn,
  around = false,
  centre,
}: {
  point: Point;
  /** Of the arrow being turned, in radians. */
  angle: number;
  /** The angle the handle sets, where it is measured from another arrow. */
  value?: number;
  label: string;
  text: string;
  onTurn: (radians: number) => void;
  around?: boolean;
  /** What the arrow turns about. */
  centre: Point;
}) {
  const degrees = Math.round(value / RAD);
  /* Back into (−180, 180]. */
  const turn = (value: number) => onTurn((value - 360 * Math.ceil((value - 180) / 360)) * RAD);
  return (
    <TurnHandle
      x={point[0]}
      y={point[1]}
      around={around}
      directions={[
        [-Math.sin(angle), -Math.cos(angle)],
        [Math.sin(angle), Math.cos(angle)],
      ]}
      label={label}
      min={-180}
      max={180}
      now={degrees}
      text={text}
      onDrag={([x, y]) => turn(snapDegrees((Math.atan2(centre[1] - y, x - centre[0]) - (angle - value)) / RAD))}
      onKey={(key, shift) => {
        const step = shift ? 1 : 5;
        const by = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: 45, PageDown: -45 }[key];
        // The ends of the handle's slider, −180° and 180°, are one direction.
        if (key === "End") turn(180);
        else if (by === undefined && key !== "Home") return false;
        else turn(by === undefined ? 0 : degrees + by);
        return true;
      }}
    />
  );
}

/**
 * α then β, tip to tail. With `basis`, both are divided by √2, so the sum is
 * ⟨+|ψ⟩ and its square a probability.
 */
export function drawSum(
  frame: Frame,
  tall: number,
  alpha: Complex,
  beta: Complex,
  delta: number,
  basis: boolean,
  onDelta: (radians: number) => void,
): Drawing {
  const { side, o, bar, height } = layout(frame, tall, basis ? 4 : 2);
  // Unscaled, the chain can reach √2.
  const r = basis ? side / 2 - 46 : (side / 2 - 12) / 1.45;
  const scale = basis ? Math.SQRT1_2 : 1;
  const first = at(o, r * scale, alpha);
  const sum = alpha.add(beta);
  const end = at(o, r * scale, sum);
  const betaAngle = beta.phase();
  const betaLength = beta.magnitude() * r * scale;
  const alphaLength = alpha.magnitude() * r * scale;
  const drawn = (from: Point, to: Point) => Math.hypot(to[0] - from[0], to[1] - from[1]) >= 1;

  // Arrows that lie along one another are drawn a little apart.
  const flat = Math.abs(Math.sin(delta)) * Math.min(alphaLength, betaLength) < 9;
  const [ux, uy] = alphaLength > 0 ? [(first[0] - o[0]) / alphaLength, (first[1] - o[1]) / alphaLength] : [1, 0];
  const beside = (point: Point, by: number): Point => [px(point[0] - uy * by), px(point[1] + ux * by)];
  const betaShift = flat && Math.cos(delta) < 0 ? -8 : 0;
  const sumShift = flat && alphaLength > 0 && betaLength > 0 ? 8 : 0;

  // A name goes on the outside of the triangle the three arrows make.
  const centroid: Point = [(o[0] + first[0] + end[0]) / 3, (o[1] + first[1] + end[1]) / 3];
  // `held` is for an arrow that ends on the handle: on a short one the name
  // moves back from it.
  const name = (from: Point, to: Point, along: number, text: string, side_: number, held = false) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const width = text.length > 1 ? 42 : 18;
    if (length < 34) return null;
    const share = held && betaLength > 1 ? Math.min(along, 1 - 44 / length) : along;
    const x = from[0] + (to[0] - from[0]) * share;
    const y = from[1] + (to[1] - from[1]) * share;
    let nx = -(to[1] - from[1]) / length;
    let ny = (to[0] - from[0]) / length;
    const away = flat ? side_ * (nx * -uy + ny * ux) : nx * (x - centroid[0]) + ny * (y - centroid[1]);
    if (away < 0) [nx, ny] = [-nx, -ny];
    const clear = 12 + Math.abs(nx) * (width / 2 - 6);
    return (
      <Tex x={px(x + nx * clear)} y={px(y + ny * clear + 6)} anchor="middle" halo="panel">
        {text}
      </Tex>
    );
  };

  const plus = crossBasisProbability(alpha, beta);
  const zero = percent(alpha.magnitudeSquared());
  const quantum = interferenceProbability(alpha, beta);
  const classical = classicalSumProbability(alpha, beta);
  const alphaColor = basis ? COLOR.zero : COLOR.ink2;
  const betaColor = basis ? COLOR.one : COLOR.ink2;

  return {
    height,
    content: (
      <g>
        <Plane o={o} r={r} reach={basis ? 1.18 : 1.45} names handle={betaLength > 1 ? { point: end, by: 36 } : undefined} />
        {betaLength > 1 && (
          // Every place the end of β can reach.
          <circle cx={first[0]} cy={first[1]} r={px(betaLength)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />
        )}
        {drawn(o, first) && <Arrow from={o} to={first} color={alphaColor} />}
        {drawn(first, end) && <Arrow from={beside(first, betaShift)} to={beside(end, betaShift)} color={betaColor} />}
        {drawn(o, end) && <Arrow from={beside(o, sumShift)} to={beside(end, sumShift)} />}
        <circle cx={o[0]} cy={o[1]} r={3} fill={COLOR.ink} />
        {name(o, first, flat ? 0.75 : 0.5, basis ? "α/√2" : "α", betaShift ? 1 : -1)}
        {/* Laid along α, the middle of β is where the axis has its 1. */}
        {name(beside(first, betaShift), beside(end, betaShift), flat && !betaShift ? 0.3 : 0.5, basis ? "β/√2" : "β", -1, true)}
        {name(beside(o, sumShift), beside(end, sumShift), flat ? 0.3 : 0.5, basis ? "⟨+|ψ⟩" : "α + β", 1, true)}
        {betaLength > 1 && (
          <Turner
            around
            point={end}
            centre={first}
            angle={betaAngle}
            value={delta}
            label="Relative phase δ"
            text={`${degreesText(delta)}, sum ${amplitudeText(sum.scale(scale))}`}
            onTurn={onDelta}
          />
        )}
        {basis ? (
          <>
            <Bar {...bar} math="P(0) = |α|^2" value={alpha.magnitudeSquared()} text={`${zero}%`} fill={COLOR.zero} />
            <Bar {...bar} y={bar.y + BAR_STEP} math="P(1) = |β|^2" value={beta.magnitudeSquared()} text={`${100 - zero}%`} fill={COLOR.one} />
            <Bar {...bar} y={bar.y + 2 * BAR_STEP} math="P(+)" value={plus} text={`${percent(plus)}%`} />
            <Bar {...bar} y={bar.y + 3 * BAR_STEP} math="P(−)" value={1 - plus} text={`${100 - percent(plus)}%`} />
          </>
        ) : (
          <>
            <Bar {...bar} name="Quantum" math="|α + β|^2" value={quantum} max={2} text={quantum.toFixed(2)} />
            <Bar {...bar} y={bar.y + BAR_STEP} name="Classical" math="|α|^2 + |β|^2" value={classical} max={2} text={classical.toFixed(2)} fill={COLOR.fill} />
            <Label x={bar.x} y={bar.y + BAR_STEP + 58} muted>
              0
            </Label>
            <Label x={bar.x + bar.width} y={bar.y + BAR_STEP + 58} anchor="end" muted>
              2
            </Label>
          </>
        )}
      </g>
    ),
  };
}

/**
 * α and β on a dial each. β's dial also carries α's arrow, so the angle between
 * them can be seen to hold while both turn.
 */
export function drawPhases(
  frame: Frame,
  tall: number,
  alpha: Complex,
  beta: Complex,
  gamma: number,
  delta: number,
  onGamma: (radians: number) => void,
  onDelta: (radians: number) => void,
): Drawing {
  const { width, narrow } = frame;
  const r = narrow ? width / 4 - 26 : Math.min(width / 4 - 46, (tall - 170) / 2, 165);
  const height = narrow ? Math.round(2 * r + 138) : tall;
  const cy = narrow ? r + 60 : height / 2 - 18;
  const zero = percent(alpha.magnitudeSquared());

  const dial = (ket: "0" | "1", z: Complex, angle: number) => {
    const o: Point = [px(width * (ket === "0" ? 0.25 : 0.75)), cy];
    const size = z.magnitude();
    const tip = at(o, r, z);
    const rim = at(o, r, polar(1, angle));
    const color = ket === "0" ? COLOR.zero : COLOR.one;
    const ghost = ket === "1" && alpha.magnitude() * r >= 1 ? at(o, r, alpha) : null;
    // Two arrows within 8 degrees are drawn apart, or one would hide the other.
    const nudge = ghost && Math.cos(delta) > Math.cos(8 * RAD) ? 6 : 0;
    const [sx, sy] = [-Math.sin(angle) * nudge, -Math.cos(angle) * nudge];
    const between = Math.min(alpha.magnitude(), size) * r;
    const barWidth = Math.min(2 * r + 24, width / 2 - 24);
    // γ is marked on α's dial and δ on β's. Below 10 degrees δ is too small to draw.
    const gammaArc = ket === "0" ? Math.min(r * 0.28, size * r * 0.6) : 0;
    const deltaArc = ghost && between >= 30 && Math.abs(delta) >= 10 * RAD ? between * 0.6 : 0;
    // The copy of α is named on the side away from β.
    const away = delta < -8 * RAD ? 1 : -1;
    const alphaReach = alpha.magnitude() * r;
    return (
      <g>
        <Label x={o[0]} y={cy - r - 34} anchor="middle">
          <tspan style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: 18 }}>{ket === "0" ? "α" : "β"}</tspan>,
          amplitude of |{ket}⟩
        </Label>
        <Plane o={o} r={r} reach={1} />
        {ghost && <Arrow from={o} to={ghost} color={COLOR.zero} />}
        {gammaArc > 0 && size * r >= 30 && <Arc o={o} radius={gammaArc} turn={angle} />}
        {deltaArc > 0 && <Arc o={o} radius={deltaArc} from={gamma} turn={delta} />}
        {size * r >= 1 && (
          <>
            <Arrow from={[px(o[0] + sx), px(o[1] + sy)]} to={[px(tip[0] + sx), px(tip[1] + sy)]} color={color} />
            {size < 0.999 && (
              <line x1={tip[0]} y1={tip[1]} x2={rim[0]} y2={rim[1]} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />
            )}
          </>
        )}
        <circle cx={o[0]} cy={o[1]} r={3} fill={COLOR.ink} />
        {gammaArc > 0 && size * r >= 36 && Math.abs(angle) > 25 * RAD && (
          <Tex
            x={px(o[0] + Math.cos(angle / 2) * (gammaArc + 13))}
            y={px(o[1] - Math.sin(angle / 2) * (gammaArc + 13) + 6)}
            anchor="middle"
            halo="panel"
          >
            γ
          </Tex>
        )}
        {deltaArc > 0 && Math.abs(delta) > 25 * RAD && (
          <Tex
            x={px(o[0] + Math.cos(gamma + delta / 2) * (deltaArc + 13))}
            y={px(o[1] - Math.sin(gamma + delta / 2) * (deltaArc + 13) + 6)}
            anchor="middle"
            halo="panel"
          >
            δ
          </Tex>
        )}
        {ghost && alphaReach >= 30 && (
          <Tex
            x={px(o[0] + Math.cos(gamma) * alphaReach * 0.6 - Math.sin(gamma) * away * 14)}
            y={px(o[1] - Math.sin(gamma) * alphaReach * 0.6 - Math.cos(gamma) * away * 14 + 6)}
            anchor="middle"
            halo="panel"
          >
            α
          </Tex>
        )}
        {size * r >= 1 && (
          <Turner
            point={rim}
            centre={o}
            angle={angle}
            value={ket === "0" ? gamma : delta}
            label={ket === "0" ? "Global phase, turning α and β" : "Relative phase, turning β alone"}
            text={ket === "0" ? degreesText(gamma) : `${degreesText(delta)} from α`}
            onTurn={ket === "0" ? onGamma : onDelta}
          />
        )}
        <Bar
          x={px(o[0] - barWidth / 2)}
          y={px(cy + r + 30)}
          width={px(barWidth)}
          math={`P(${ket})`}
          value={z.magnitudeSquared()}
          text={`${ket === "0" ? zero : 100 - zero}%`}
          fill={color}
        />
      </g>
    );
  };

  return {
    height,
    content: (
      <g>
        {dial("0", alpha, gamma)}
        {dial("1", beta, beta.phase())}
      </g>
    ),
  };
}
