"use client";

/**
 * A dependent pair beside an independent one, aiming at the same target point:
 * the first reaches only its own line, the second reaches every point, and in
 * one way only.
 */
import { useState } from "react";
import { Handle } from "@/components/figure/Dial";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, labelWidth, Tex, type Point } from "@/components/figure/marks";
import { formatTick } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

const BOX = { minX: -0.6, maxX: 4.9, minY: -1.4, maxY: 4.5 };
const HEAD = 30;
const FOOT = 62;
const px = (value: number) => Math.round(value * 100) / 100;
/* Halves, kept inside the square of targets. */
const snap = (value: number) => Math.min(4, Math.max(0, Math.round(value * 2) / 2));
const n = formatTick;

type Target = { x: number; y: number };
type Anchor = "start" | "middle" | "end";
type Spot = readonly [x: number, y: number, anchor: Anchor];
type Box = readonly [left: number, top: number, right: number, bottom: number];
type Line = readonly [Point, Point];

const boxOf = (text: string, [x, y, anchor]: Spot): Box => {
  const w = labelWidth(text);
  const left = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
  return [left, y - 14, left + w, y + 5];
};

/* Sampled, which is enough to tell whether a line runs through a name. */
const crosses = ([left, top, right, bottom]: Box, [from, to]: Line) =>
  Array.from({ length: 41 }, (_, i) => i / 40).some((k) => {
    const x = from[0] + (to[0] - from[0]) * k;
    const y = from[1] + (to[1] - from[1]) * k;
    return x > left && x < right && y > top && y < bottom;
  });

/*
 * A name takes the best of its spots: inside the panel, then off the other
 * names, then clear of the handle, whose arrowheads reach 27 px from the target,
 * then off the lines. Earlier spots win ties.
 */
function setName(text: string, spots: readonly Spot[], around: { target: Point; taken: Box[]; lines: readonly Line[]; left: number; right: number }) {
  const { target, taken, lines, left, right } = around;
  const cost = (spot: Spot, order: number) => {
    const box = boxOf(text, spot);
    const gap = Math.hypot(
      Math.max(box[0] - target[0], 0, target[0] - box[2]),
      Math.max(box[1] - target[1], 0, target[1] - box[3]),
    );
    const onName = taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]);
    return (
      order +
      (box[0] < left || box[2] > right ? 1e6 : 0) +
      (onName ? 5e4 : 0) +
      1000 * Math.max(0, 30 - gap) +
      100 * lines.filter((line) => crosses(box, line)).length
    );
  };
  const costs = spots.map(cost);
  const spot = spots[costs.indexOf(Math.min(...costs))];
  taken.push(boxOf(text, spot));
  return (
    <Tex x={px(spot[0])} y={px(spot[1])} anchor={spot[2]} halo="ground">
      {text}
    </Tex>
  );
}

export function SpanPairs() {
  const [target, setTarget] = useState<Target>({ x: 1, y: 3 });
  const { x, y } = target;
  // target = a (1, 1) + b (1, −1) has exactly one solution.
  const a = (x + y) / 2;
  const b = (x - y) / 2;
  const onLine = Math.abs(y - x / 2) < 1e-9;
  const point = `(${n(x)}, ${n(y)})`;
  const independent = `${point} = ${n(a)} (1, 1) ${b < 0 ? "−" : "+"} ${n(Math.abs(b))} (1, −1)`;
  const dependent = onLine
    ? [`${point} = ${n(x / 2)} (2, 1) + 0 (4, 2)`, `${point} = ${x === 0 ? "2 (2, 1) − 1" : `0 (2, 1) + ${n(x / 4)}`} (4, 2)`]
    : [`${point} is off the line,`, "so no combination reaches it"];
  const solved = [independent, "and no other two numbers work"];

  const draw = ({ width, narrow }: Frame) => {
    const gap = 36;
    const panel = narrow ? width : (width - gap) / 2;
    const s = Math.min((panel - 12) / (BOX.maxX - BOX.minX), 60);
    const plane = (BOX.maxY - BOX.minY) * s;
    const tall = HEAD + plane + FOOT;
    const left = (panel - (BOX.maxX - BOX.minX) * s) / 2;
    const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };

    const frame = (index: number) => {
      const top = narrow ? index * (tall + 14) : 0;
      const start = narrow ? 0 : index * (panel + gap);
      const ox = px(start + left - BOX.minX * s);
      const oy = px(top + HEAD + BOX.maxY * s);
      const at = (p: Target): Point => [px(ox + p.x * s), px(oy - p.y * s)];
      return { top, start, ox, oy, at };
    };

    const grid = ({ ox, oy, at }: ReturnType<typeof frame>) => (
      <g>
        <line x1={at({ x: BOX.minX, y: 0 })[0]} y1={oy} x2={at({ x: BOX.maxX, y: 0 })[0]} y2={oy} {...axis} />
        <line x1={ox} y1={at({ x: 0, y: BOX.minY })[1]} x2={ox} y2={at({ x: 0, y: BOX.maxY })[1]} {...axis} />
        {[1, 2, 3, 4].map((t) => (
          <g key={t}>
            <line x1={at({ x: t, y: 0 })[0]} y1={oy} x2={at({ x: t, y: 0 })[0]} y2={oy + TICK_LENGTH} {...axis} />
            <line x1={ox - TICK_LENGTH} y1={at({ x: 0, y: t })[1]} x2={ox} y2={at({ x: 0, y: t })[1]} {...axis} />
            <Label x={at({ x: t, y: 0 })[0]} y={oy + 22} anchor="middle" muted>
              {t}
            </Label>
            <Label x={ox - 10} y={at({ x: 0, y: t })[1] + 5.5} anchor="end" muted>
              {t}
            </Label>
          </g>
        ))}
      </g>
    );

    const handle = ({ at, ox, oy }: ReturnType<typeof frame>, which: string) => {
      const [hx, hy] = at(target);
      return (
        <>
          <circle cx={hx} cy={hy} r={5} fill={COLOR.ink} />
          <Handle
            x={hx}
            y={hy}
            around
            directions={[
              [0, -1],
              [0, 1],
              [-1, 0],
              [1, 0],
            ]}
            label={`Target point, ${which} pair. Arrow keys move it`}
            min={0}
            max={4}
            now={x}
            text={point}
            onDrag={([mx, my]) => setTarget({ x: snap((mx - ox) / s), y: snap((oy - my) / s) })}
            onKey={(key) => {
              const by = { ArrowUp: [0, 0.5], ArrowDown: [0, -0.5], ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0] }[key];
              if (!by) return false;
              setTarget({ x: snap(x + by[0]), y: snap(y + by[1]) });
              return true;
            }}
          />
        </>
      );
    };

    /* What the names of one plane must keep clear of: axes, tick numbers, arrows. */
    /* Every arrow lies right of the upright axis, and so do the names: left of
       it they would run into the tick numbers. */
    const surround = ({ start, ox, oy, at }: ReturnType<typeof frame>, arrows: readonly Line[]) => ({
      target: at(target),
      taken: [1, 2, 3, 4].flatMap((t): Box[] => [
        boxOf(String(t), [at({ x: t, y: 0 })[0], oy + 22, "middle"]),
        boxOf(String(t), [ox - 10, at({ x: 0, y: t })[1] + 5.5, "end"]),
      ]),
      lines: [
        [at({ x: BOX.minX, y: 0 }), at({ x: BOX.maxX, y: 0 })],
        [at({ x: 0, y: BOX.minY }), at({ x: 0, y: BOX.maxY })],
        ...arrows,
      ] as Line[],
      left: ox + 2,
      right: start + panel - 2,
    });

    /* Spots beside an arrow tip that lies on the span line: above the line, then below. */
    const byTip = ([x, y]: Point): Spot[] => [
      [x - 20, y - 38, "middle"],
      [x + 2, y + 44, "start"],
      [x - 34, y - 44, "end"],
    ];

    /* Spots along one step of the sum, on the side given by the unit normal. */
    const beside = (from: Point, to: Point, [nx, ny]: readonly [number, number], shares: readonly number[]): Spot[] =>
      [1, -1].flatMap((side) =>
        [14, 24, 32, 42, 54, 68].flatMap((out) =>
          shares.map((k): Spot => [
            from[0] + (to[0] - from[0]) * k + side * nx * out,
            from[1] + (to[1] - from[1]) * k + side * ny * out + (side * ny < 0 ? -2 : 14),
            side * nx < 0 ? "end" : "start",
          ]),
        ),
      );

    const first = frame(0);
    const second = frame(1);
    const origin: Point = [second.ox, second.oy];
    const corner = second.at({ x: a, y: a });
    const tipOne = second.at({ x: 1, y: 1 });
    const tipTwo = second.at({ x: 1, y: -1 });
    const h = Math.SQRT1_2;

    const onSpan = surround(first, [[first.at({ x: -0.6, y: -0.3 }), first.at({ x: 4.9, y: 2.45 })]]);
    const spanNames = [
      setName("(2, 1)", byTip(first.at({ x: 2, y: 1 })), onSpan),
      setName("(4, 2)", byTip(first.at({ x: 4, y: 2 })), onSpan),
    ];

    const onSum = surround(second, [
      [origin, tipOne],
      [origin, tipTwo],
      [origin, corner],
      [corner, second.at(target)],
    ]);
    /* The steps are named first, so that the basis names give way to them. The
       coefficients sit outside the triangle: left of or under the first step,
       above the second. */
    const sumNames = [
      a !== 0 &&
        setName(`${n(a)} (1, 1)`, beside(origin, corner, b < 0 ? [h, h] : [-h, -h], [0.5, 0.7, 0.9, 0.3]), onSum),
      b !== 0 && setName(`${n(b)} (1, −1)`, beside(corner, second.at(target), [h, -h], [0.5, 0.25, 0]), onSum),
      setName(
        "(1, −1)",
        [
          [tipTwo[0] + 8, tipTwo[1] + 8, "start"],
          [tipTwo[0] - 8, tipTwo[1] + 14, "end"],
        ],
        onSum,
      ),
      /* With a coefficient of 1 the first step is the basis vector, already named. */
      a !== 1 &&
        setName(
          "(1, 1)",
          [
            [tipOne[0] + 8, tipOne[1] + 18, "start"],
            [(origin[0] + tipOne[0]) / 2 + 10, (origin[1] + tipOne[1]) / 2 + 16, "start"],
            [tipOne[0] - 8, tipOne[1] - 8, "end"],
            [tipOne[0] + 10, tipOne[1] - 8, "start"],
          ],
          onSum,
        ),
    ];

    return {
      height: Math.round(narrow ? 2 * tall + 14 : tall),
      content: (
        <>
          <Label x={second.start + panel / 2} y={second.top + 18} anchor="middle">
            Independent: (1, 1) and (1, −1)
          </Label>
          <Label x={first.start + panel / 2} y={first.top + 18} anchor="middle">
            Dependent: (2, 1) and (4, 2)
          </Label>

          {/* Left, or first on a phone: the dependent pair and the line it spans. */}
          {grid(first)}
          <line
            x1={first.at({ x: -0.6, y: -0.3 })[0]}
            y1={first.at({ x: -0.6, y: -0.3 })[1]}
            x2={first.at({ x: 4.9, y: 2.45 })[0]}
            y2={first.at({ x: 4.9, y: 2.45 })[1]}
            {...axis}
            strokeDasharray={LEVEL_DASH}
          />
          <Arrow from={[first.ox, first.oy]} to={first.at({ x: 4, y: 2 })} />
          <Arrow from={[first.ox, first.oy]} to={first.at({ x: 2, y: 1 })} />
          {spanNames.map((name, i) => (
            <g key={i}>{name}</g>
          ))}
          {handle(first, "dependent")}

          {grid(second)}
          {/* The basis pair as thin arrows; dashes stay with the span line. */}
          <Arrow from={origin} to={tipOne} width={STROKE.line} />
          <Arrow from={origin} to={tipTwo} width={STROKE.line} />
          <Arrow from={origin} to={corner} />
          <Arrow from={corner} to={second.at(target)} />
          {sumNames.map((name, i) => (
            <g key={i}>{name}</g>
          ))}
          {handle(second, "independent")}

          {/* What each pair can do for the target: equations in math, words in the label face. */}
          {[dependent, solved].map((lines, i) => {
            const f = i === 0 ? first : second;
            return lines.map((line, j) => {
              const Words = line.includes("=") ? Tex : Label;
              return (
                <Words key={j} x={f.start + panel / 2} y={f.top + HEAD + plane + 26 + 24 * j} anchor="middle">
                  {line}
                </Words>
              );
            });
          })}
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose">
      <FigureCanvas
        role="group"
        widths={[350, 860]}
        draw={draw}
        label={`Two planes with the same target point ${point}. Dependent pair (2, 1) and (4, 2): both arrows lie on one line; ${dependent.join(" ")}. Independent pair (1, 1) and (1, −1): tip to tail, ${independent}.`}
      />
    </Figure>
  );
}
