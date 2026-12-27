"use client";

import { Handle, snapDegrees } from "@/components/figure/Dial";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { ApparatusRect, Beam, Label, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, STROKE, TICK_LENGTH } from "@/components/figure/spec";
import { CHSH_CLASSICAL_BOUND, CHSH_QUANTUM_BOUND } from "@/lib/quantum/chsh";
import { PICTURE_WIDTHS, usePictureHeight } from "../shared/SimulatorFrame";
import { againstLimit, count, fixed, sentPairs, valueText } from "./narration";
import { estimateS, PAIRS_AT, type Pair, type Sent, type Value } from "./pairs";

export type SettingKey = "a" | "aPrime" | "b" | "bPrime";
/** The four settings in whole or fractional degrees, from z toward x. */
export type Degrees = Record<SettingKey, number>;

const NAMES: Record<SettingKey, string> = { a: "a", aPrime: "a′", b: "b", bPrime: "b′" };
const SIDES = [
  { name: "Alice", keys: ["a", "aPrime"] },
  { name: "Bob", keys: ["b", "bPrime"] },
] as const;
/* The pair axis is logarithmic. It runs past the last count so the end point has room. */
const [FIRST, LAST] = [4, 14000];

const px = (value: number) => Math.round(value * 100) / 100;
/** The point at `angle` degrees clockwise from the top of a dial. */
const around = (cx: number, cy: number, r: number, angle: number) => {
  const t = (angle * Math.PI) / 180;
  return [px(cx + r * Math.sin(t)), px(cy - r * Math.cos(t))] as const;
};
const wrap = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;
const sign = (result: 1 | -1) => (result === 1 ? "+1" : "−1");

type Props = {
  angles: Degrees;
  onTurn: (key: SettingKey, degrees: number) => void;
  predicted: number;
  run: readonly Sent[];
  frame: number;
  estimate: Value | null;
  /** The pair to show on the dials: none while pairs are streaming. */
  pair: Pair | null;
};

/** One side's analyzer: the unprimed setting turns on the rim, the primed one on the inner ring. */
function Analyzer({
  cx,
  cy,
  r,
  inner,
  side,
  angles,
  onTurn,
  used,
}: {
  cx: number;
  cy: number;
  r: number;
  /** Radius of the primed setting's ring. */
  inner: number;
  side: (typeof SIDES)[number];
  angles: Degrees;
  onTurn: Props["onTurn"];
  /** Which setting the last pair met, if one is shown. */
  used: 0 | 1 | null;
}) {
  const radii = [r, inner] as const;
  const faint = (i: number) => (used !== null && used !== i ? 0.3 : 1);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <circle cx={cx} cy={cy} r={radii[1]} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.3} />
      {Array.from({ length: 8 }, (_, i) => {
        const [x1, y1] = around(cx, cy, r, 45 * i);
        const [x2, y2] = around(cx, cy, r - TICK_LENGTH, 45 * i);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} />;
      })}
      <Label x={cx} y={cy - r - 19} anchor="middle" muted>
        0°
      </Label>
      {side.keys.map((key, i) => {
        const [x, y] = around(cx, cy, radii[i] - 13, angles[key]);
        return <line key={key} x1={cx} y1={cy} x2={x} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.curve} opacity={faint(i)} />;
      })}
      <circle cx={cx} cy={cy} r={3} fill={COLOR.ink} />
      {side.keys.map((key, i) => {
        const now = Math.round(angles[key]);
        const [x, y] = around(cx, cy, radii[i], angles[key]);
        const t = (angles[key] * Math.PI) / 180;
        return (
          <g key={key}>
            <circle cx={x} cy={y} r={13} fill={COLOR.panel} />
            <Tex x={x} y={y + 5} anchor="middle">
              {NAMES[key]}
            </Tex>
            <Handle
              x={x}
              y={y}
              around
              directions={[
                [Math.cos(t), Math.sin(t)],
                [-Math.cos(t), -Math.sin(t)],
              ]}
              label={`${side.name}'s setting ${NAMES[key]}`}
              min={-180}
              max={180}
              now={now}
              text={`${now} degrees`}
              onDrag={([toX, toY]) => onTurn(key, wrap(snapDegrees((Math.atan2(toX - cx, cy - toY) * 180) / Math.PI)))}
              onKey={(pressed, shift) => {
                const step = shift ? 1 : 5;
                const turn = {
                  ArrowUp: step,
                  ArrowRight: step,
                  ArrowDown: -step,
                  ArrowLeft: -step,
                  PageUp: 45,
                  PageDown: -45,
                }[pressed];
                if (pressed === "Home") onTurn(key, -180);
                else if (pressed === "End") onTurn(key, 180);
                else if (turn === undefined) return false;
                else onTurn(key, wrap(now + turn));
                return true;
              }}
            />
          </g>
        );
      })}
    </g>
  );
}

/** S against the number of pairs, beside its two limits. */
function Convergence({
  left,
  right,
  top,
  bottom,
  narrow,
  id,
  predicted,
  run,
  frame,
  estimate,
}: { left: number; right: number; top: number; bottom: number; narrow: boolean; id: string } & Pick<
  Props,
  "predicted" | "run" | "frame" | "estimate"
>) {
  const x0 = left + 26;
  /* The marked scale stands at the right end of the plot. */
  const x1 = right - 112;
  const head = narrow ? 52 : 34;
  const [high, low] = [top + head, bottom - 46];
  // The quantum limit is marked only once the settings are past 2, because
  // whether S can get past 2 is what the reader is asked to find out.
  const past = againstLimit(predicted) === "above";
  const X = (pairs: number) => px(x0 + (Math.log(pairs / FIRST) / Math.log(LAST / FIRST)) * (x1 - x0));
  const Y = (s: number) => px(low + ((Math.min(4, Math.max(-4, s)) + 4) / 8) * (high - low));
  const line = (s: number, props: object) => (
    <line x1={x0} y1={Y(s)} x2={x1 + 12} y2={Y(s)} stroke={COLOR.ink} strokeWidth={STROKE.line} {...props} />
  );
  const trace = run.slice(0, frame + 1).flatMap(({ pairs, tally }) => {
    const s = pairs >= FIRST ? estimateS(tally) : null;
    return s ? [{ pairs, ...s }] : [];
  });
  const end = trace[trace.length - 1];
  const band = [
    ...trace.map((p) => `${X(p.pairs)},${Y(p.value + p.error)}`),
    ...trace.map((p) => `${X(p.pairs)},${Y(p.value - p.error)}`).reverse(),
  ].join(" ");
  const keyY = narrow ? top + 40 : top + 18;

  return (
    <g>
      <Tex x={left} y={top + 20} size={26}>
        {estimate ? `S = ${valueText(estimate)}` : "S"}
      </Tex>
      {!estimate && (
        <Label x={left + 24} y={top + 19} muted>
          not counted yet
        </Label>
      )}
      {/* The key to the flat line: its own stroke and the value it stands at. */}
      <line
        x1={narrow ? left : right - 172}
        y1={keyY - 5}
        x2={(narrow ? left : right - 172) + 26}
        y2={keyY - 5}
        stroke={COLOR.ink}
        strokeWidth={STROKE.curve}
      />
      <Label x={(narrow ? left : right - 172) + 34} y={keyY}>
        {`predicted ${fixed(predicted, 3)}`}
      </Label>

      <line x1={x0} y1={high} x2={x0} y2={low} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {[-4, -2, 0, 2, 4].map((s) => (
        <g key={s}>
          <line x1={x0 - TICK_LENGTH} y1={Y(s)} x2={x0} y2={Y(s)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={x0 - 10} y={Y(s) + 5.5} anchor="end" muted>
            {fixed(s, 0)}
          </Label>
        </g>
      ))}
      {line(0, { opacity: 0.3 })}
      {line(CHSH_CLASSICAL_BOUND, { strokeDasharray: "6 4" })}
      {line(-CHSH_CLASSICAL_BOUND, { strokeDasharray: "6 4" })}
      {past && line(CHSH_QUANTUM_BOUND, {})}
      {past && line(-CHSH_QUANTUM_BOUND, {})}
      <rect
        x={x1}
        y={Y(CHSH_CLASSICAL_BOUND)}
        width={12}
        height={Y(-CHSH_CLASSICAL_BOUND) - Y(CHSH_CLASSICAL_BOUND)}
        fill={COLOR.classical}
        stroke={COLOR.edge}
        strokeWidth={STROKE.outline}
      />
      {past && (
        <Label x={x1 + 18} y={Y(CHSH_QUANTUM_BOUND) + 3}>
          2√2 quantum
        </Label>
      )}
      <Label x={x1 + 18} y={Y(CHSH_CLASSICAL_BOUND) + 8}>
        2 classical
      </Label>

      <line x1={x0} y1={low} x2={x1} y2={low} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {[10, 100, 1000, 10000].map((n) => (
        <g key={n}>
          <line x1={X(n)} y1={low} x2={X(n)} y2={low + TICK_LENGTH} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {/* A short axis has no room for "1,000" beside "10,000". */}
          {(n !== 1000 || x1 - x0 >= 180) && (
            <Label x={X(n)} y={low + 22} anchor="middle" muted>
              {count(n)}
            </Label>
          )}
        </g>
      ))}
      <Label x={(x0 + x1) / 2} y={low + 42} anchor="middle" muted>
        pairs sent, log scale
      </Label>

      <clipPath id={`${id}-plot`}>
        <rect x={x0} y={high} width={x1 - x0 + 6} height={low - high} />
      </clipPath>
      <g clipPath={`url(#${id}-plot)`}>
        {trace.length > 1 && <polygon points={band} fill={COLOR.fill} />}
        <line x1={x0} y1={Y(predicted)} x2={x1} y2={Y(predicted)} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        {trace.length > 1 && (
          <polyline
            points={trace.map((p) => `${X(p.pairs)},${Y(p.value)}`).join(" ")}
            fill="none"
            stroke={COLOR.ink}
            strokeWidth={STROKE.outline}
          />
        )}
      </g>
      {end && (
        <g stroke={COLOR.ink} strokeWidth={STROKE.outline}>
          <line x1={X(end.pairs)} y1={Y(end.value + end.error)} x2={X(end.pairs)} y2={Y(end.value - end.error)} />
          {[1, -1].map((side) => (
            <line
              key={side}
              x1={X(end.pairs) - 5}
              y1={Y(end.value + side * end.error)}
              x2={X(end.pairs) + 5}
              y2={Y(end.value + side * end.error)}
            />
          ))}
          <circle cx={X(end.pairs)} cy={Y(end.value)} r={4} fill={COLOR.ink} />
        </g>
      )}
    </g>
  );
}

export function BellPicture(props: Props) {
  const { angles, onTurn, predicted, run, frame, estimate, pair } = props;
  const height = usePictureHeight();

  const draw = ({ width, narrow, id }: Frame) => {
    const r = narrow ? Math.min(62, width * 0.155) : 72;
    const inner = r - (narrow ? 34 : 40);
    const cy = r + 40;
    const cx = narrow ? Math.max(r + 24, width * 0.23) : Math.max(r + 48, width * 0.2);
    const centres = [cx, width - cx];
    const source = narrow ? 24 : 56;
    const under = cy + r + 30;
    const resultY = under + (narrow ? 74 : 50);
    const top = resultY + 14;
    const plot = narrow
      ? { left: 20, right: width - 20, top, bottom: top + 268 }
      : { left: 28, right: width - 28, top, bottom: Math.max(height(width), top + 220) };

    return {
      height: plot.bottom,
      content: (
        <>
          {[0, 1].map((i) => (
            <Beam
              key={i}
              narrow={narrow}
              /* The beam stops short of the handle that can stand at 90 degrees. */
              d={`M${px(width / 2 + (i ? 1 : -1) * (source / 2))} ${cy}H${px(centres[i] + (i ? -1 : 1) * (r + 14))}`}
            />
          ))}
          <ApparatusRect x={px(width / 2 - source / 2)} y={cy - 20} width={source} height={40} />
          <Label x={width / 2} y={cy + 42} anchor="middle" halo="panel">
            source
          </Label>
          {SIDES.map((side, i) => {
            const at = centres[i];
            const used = pair ? (i ? pair.bob : pair.alice) : null;
            return (
              <g key={side.name}>
                <Analyzer
                  cx={at}
                  cy={cy}
                  r={r}
                  inner={inner}
                  side={side}
                  angles={angles}
                  onTurn={onTurn}
                  used={used}
                />
                <text x={at} y={under} textAnchor="middle" style={{ fontWeight: 600 }}>
                  {side.name}
                </text>
                {side.keys.map((key, k) => (
                  <Tex
                    key={key}
                    x={narrow ? at : at + (k ? 10 : -10)}
                    y={under + 24 + (narrow ? 24 * k : 0)}
                    anchor={narrow ? "middle" : k ? "start" : "end"}
                  >
                    {`${NAMES[key]} = ${fixed(angles[key], 0)}°`}
                  </Tex>
                ))}
                {pair && used !== null && (
                  <g>
                    <StateDot cx={at - 46} cy={resultY - 5} r={8} outcome={pair.results[i] === 1 ? 0 : 1} />
                    <Tex x={at - 30} y={resultY}>
                      {NAMES[side.keys[used]]}
                    </Tex>
                    <Label x={at - (used ? 9 : 14)} y={resultY}>
                      {`read ${sign(pair.results[i])}`}
                    </Label>
                  </g>
                )}
              </g>
            );
          })}
          <Convergence
            {...plot}
            narrow={narrow}
            id={id}
            predicted={predicted}
            run={run}
            frame={frame}
            estimate={estimate}
          />
        </>
      ),
    };
  };

  const settings = SIDES.map(
    (side) => `${side.name} has ${side.keys.map((key) => `${NAMES[key]} at ${fixed(angles[key], 0)}°`).join(" and ")}`,
  ).join(", ");
  const counted = estimate ? ` S from the counts is ${valueText(estimate)}.` : "";
  const past = againstLimit(predicted) === "above";

  return (
    <FigureCanvas
      role="group"
      label={`A source sends entangled pairs to two analyzers. ${settings}. ${sentPairs(PAIRS_AT[frame])} sent.${counted} The predicted S is ${fixed(predicted, 3)}, on a scale marked at the classical limit 2${past ? " and the quantum limit 2√2" : ""}.`}
      widths={PICTURE_WIDTHS}
      draw={draw}
    />
  );
}
