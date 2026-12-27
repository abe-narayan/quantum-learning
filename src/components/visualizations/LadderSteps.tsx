"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* The levels drawn, |0⟩ to |TOP⟩, and the spacing between their lines. */
const TOP = 3;
const STEP = 64;
const HEAD = 58;

function draw({ width, narrow }: Frame) {
  const left = 44;
  const right = width - (narrow ? 4 : 24);
  const span = right - left;
  const up = left + span * 0.27;
  const down = left + span * 0.7;
  // Level TOP + 1 is only reached by the arrow that leaves the picture.
  const y = (n: number) => HEAD + (TOP + 0.75 - n) * STEP;
  const levels = Array.from({ length: TOP + 1 }, (_, n) => n);
  const gaps = Array.from({ length: TOP }, (_, i) => i + 1);

  return {
    height: y(0) + 60,
    content: (
      <>
        <Tex x={up} y={18} anchor="middle">
          a^†
        </Tex>
        <Label x={up} y={40} anchor="middle">
          raises
        </Label>
        <Tex x={down} y={18} anchor="middle">
          a
        </Tex>
        <Label x={down} y={40} anchor="middle">
          lowers
        </Label>

        {levels.map((n) => (
          <g key={n}>
            <line x1={left} y1={y(n)} x2={right} y2={y(n)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
            <Tex x={left - 10} y={y(n) + 6} anchor="end">
              {`|${n}⟩`}
            </Tex>
          </g>
        ))}

        {/* Both arrows across one gap carry the same factor, √n. */}
        {gaps.map((n) => (
          <g key={n}>
            <Arrow from={[up, y(n - 1)]} to={[up, y(n)]} />
            <Tex x={up + 10} y={(y(n - 1) + y(n)) / 2 + 6}>
              {`√${n}`}
            </Tex>
            <Arrow from={[down, y(n)]} to={[down, y(n - 1)]} />
            <Tex x={down + 10} y={(y(n - 1) + y(n)) / 2 + 6}>
              {`√${n}`}
            </Tex>
          </g>
        ))}

        {/* The ladder goes on upward. */}
        <Arrow from={[up, y(TOP)]} to={[up, y(TOP) - 0.66 * STEP]} />
        <Tex x={up + 10} y={y(TOP) - 0.33 * STEP + 6}>
          {`√${TOP + 1}`}
        </Tex>
        <Label x={(up + down) / 2 + 12} y={y(TOP) - 0.4 * STEP} anchor="middle" muted>
          and so on
        </Label>

        {/* Below |0⟩ there is nothing. */}
        <Tex x={down} y={y(0) + 28} anchor="middle">
          a|0⟩ = 0
        </Tex>
        <Label x={down} y={y(0) + 50} anchor="middle">
          no level below
        </Label>
      </>
    ),
  };
}

/** What a† and a do to the number states: one step up or down, times √n. */
export function LadderSteps() {
  return (
    <Figure
      className="not-prose"
      caption="The two ladder operators on the first four number states. The number beside an arrow is the factor the state picks up, so the arrow up from |1⟩ reads a†|1⟩ = √2 |2⟩ and the arrow down from |2⟩ reads a|2⟩ = √2 |1⟩. The ladder continues upward without end; only the lowest rungs are drawn."
    >
      <FigureCanvas
        label="A ladder of the states 0 to 3. Across each gap an arrow of a dagger goes up and an arrow of a goes down, both with the factor square root of 1, then 2, then 3. One more upward arrow, square root of 4, leaves the picture. Applying a to state 0 gives zero: there is no level below."
        widths={[350, 520]}
        draw={draw}
      />
    </Figure>
  );
}
