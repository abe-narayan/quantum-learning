"use client";

import { Handle } from "@/components/figure/controls";
import { amplitudeText } from "@/components/figure/Dial";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import type { StateVector } from "@/lib/quantum/state";
import { PICTURE_WIDTHS, usePictureHeight } from "../shared/SimulatorFrame";
import { chanceBars, chanceOfOne, percent, phaseOf, shownAmplitude, type Measured } from "./model";

/* Room at the left for the qubit 0 bar and its row names, and at the right for
   the handle of the lower bar when it reaches the end. */
const GUTTER = 76;
const RIGHT = 22;
/* The handle of the qubit 0 bar rides up to the top row, clear of the column names. */
const TOP = 48;
const BAR = 22;
/* A bar with its name above it. */
const BAR_STEP = 48;
const DIAL = 16;
/* On a short screen the bars stand beside the table, which is then 198 high. */
const SIDE_WHEN_SHORT = 520;
const SHORT_HEIGHT = 260;
const SHORT_TOP = 44;
const SHORT_SIDE = 99;
/* Between the table and the bars: room for the handle at the left end of a bar. */
const SHORT_GAP = 24;
const BITS = [0, 1] as const;

type PairPictureProps = {
  psi: StateVector;
  measured?: Measured;
  onChance: (qubit: 0 | 1, p: number) => void;
};

/** One bar split between reading 0 (left) and reading 1 (right). */
function SplitBar({ x, y, width, one }: { x: number; y: number; width: number; one: number }) {
  const zeroWidth = width * (1 - one);
  return (
    <g>
      <rect x={x} y={y} width={zeroWidth} height={BAR} fill={COLOR.zero} />
      <rect x={x + zeroWidth} y={y} width={width - zeroWidth} height={BAR} fill={COLOR.one} />
      <rect x={x} y={y} width={width} height={BAR} fill="none" stroke={COLOR.edge} strokeWidth={STROKE.outline} />
      {(
        [
          [1 - one, x + zeroWidth / 2, zeroWidth],
          [one, x + zeroWidth + (width - zeroWidth) / 2, width - zeroWidth],
        ] as const
      ).map(
        ([p, middle, room], i) =>
          room >= 42 && (
            <Label key={i} x={middle} y={y + 16.5} anchor="middle" color={COLOR.onFill}>
              {percent(p)}
            </Label>
          ),
      )}
    </g>
  );
}

function Cell({ x, y, width, height, psi, index }: { x: number; y: number; width: number; height: number; psi: StateVector; index: number }) {
  const p = psi.probabilities()[index];
  const phase = phaseOf(psi, index);
  const cx = x + width / 2;
  // The disc keeps to the band between the labels, the same size in every cell.
  // In a low cell it may reach up between the chance and the dial.
  const largest = Math.max(18, (height - 48 - 28) / 2);
  const cy = y + Math.min(48 + largest, height - 48);
  const radius = Math.min(largest, width * 0.32) * Math.sqrt(p);
  const [dx, dy] = [x + width - 24, y + 24];
  return (
    <g>
      {phase !== null && <circle cx={cx} cy={cy} r={radius} fill={COLOR.fill} stroke={COLOR.ink} strokeWidth={STROKE.outline} />}
      <Tex x={x + 8} y={y + 22}>{`|${index.toString(2).padStart(2, "0")}⟩`}</Tex>
      <text x={x + 8} y={y + 43} fontWeight={600} fill={phase === null ? COLOR.ink2 : COLOR.ink}>
        {percent(p)}
      </text>
      {phase !== null && (
        <>
          <circle cx={dx} cy={dy} r={DIAL} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={dx} y1={dy} x2={dx + DIAL * Math.cos(phase)} y2={dy - DIAL * Math.sin(phase)} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <circle cx={dx} cy={dy} r={3} fill={COLOR.ink} />
          <Tex x={cx} y={y + height - 8} anchor="middle">
            {amplitudeText(shownAmplitude(psi, index))}
          </Tex>
        </>
      )}
    </g>
  );
}

function draw({ psi, measured, onChance }: PairPictureProps, { width, narrow }: Frame, short: boolean) {
  const top = short ? SHORT_TOP : TOP;
  const side = short ? SHORT_SIDE : narrow ? 150 : 170;
  // The longest name over a bar needs 240.
  const beside = short ? Math.max(240, Math.min(360, Math.round(width * 0.4))) : 0;
  const forTable = width - GUTTER - RIGHT - (short ? SHORT_GAP + beside : 0);
  const cell = Math.min(short ? 180 : 340, Math.floor(forTable / 2));
  const x0 = GUTTER + Math.floor((forTable - 2 * cell) / 2);
  const grid = 2 * cell;
  const tall = 2 * side;
  const bars = short ? top + 20 : top + tall + 34;
  const barX = short ? x0 + grid + SHORT_GAP : x0;
  const barWidth = short ? beside : grid;
  const [one0, one1] = [chanceOfOne(psi, 0), chanceOfOne(psi, 1)];
  const split0 = top + (1 - one0) * tall;
  const split1 = barX + (1 - one1) * barWidth;

  return {
    // Room for three bars, whether or not the third is drawn, so nothing moves.
    height: short ? SHORT_HEIGHT : bars + 2 * BAR_STEP + BAR + 12,
    content: (
      <>
        {BITS.map((bit) => {
          const middle = x0 + (bit + 0.5) * cell;
          return (
            <g key={bit}>
              <StateDot cx={middle - 45} cy={15} r={8} outcome={bit} />
              <Label x={middle - 31} y={21}>{`qubit 1 = ${bit}`}</Label>
            </g>
          );
        })}
        <Label x={x0 - 10} y={21} anchor="end">
          qubit 0
        </Label>

        <path
          d={`M${x0} ${top}h${grid}v${tall}h${-grid}ZM${x0 + cell} ${top}v${tall}M${x0} ${top + side}h${grid}`}
          fill="none"
          stroke="var(--rule)"
          strokeWidth={STROKE.line}
        />
        {[0, 1, 2, 3].map((i) => (
          <Cell key={i} x={x0 + (i % 2) * cell} y={top + Math.floor(i / 2) * side} width={cell} height={side} psi={psi} index={i} />
        ))}

        {/* Qubit 0 over both columns, upright beside the rows. */}
        <rect x={x0 - 22} y={top} width={12} height={(1 - one0) * tall} fill={COLOR.zero} />
        <rect x={x0 - 22} y={split0} width={12} height={one0 * tall} fill={COLOR.one} />
        <rect x={x0 - 22} y={top} width={12} height={tall} fill="none" stroke={COLOR.edge} strokeWidth={STROKE.outline} />
        {BITS.map((bit) => {
          const middle = top + (bit + 0.5) * side;
          return (
            <g key={bit}>
              <StateDot cx={x0 - 46} cy={middle - 22} r={8} outcome={bit} />
              <Label x={x0 - 46} y={middle + 4} anchor="middle">{`= ${bit}`}</Label>
              <Label x={x0 - 46} y={middle + 26} anchor="middle">
                {percent(bit ? one0 : 1 - one0)}
              </Label>
            </g>
          );
        })}

        {chanceBars(psi, measured).map(({ label, one }, i) => {
          const y = bars + i * BAR_STEP;
          return (
            <g key={label}>
              <Label x={barX} y={y - 6}>
                {label}
              </Label>
              {one === null ? (
                <>
                  <rect x={barX} y={y} width={barWidth} height={BAR} fill="none" stroke="var(--rule)" strokeWidth={STROKE.line} />
                  {/* Only the second and third bars, one per row of the table, can be empty. */}
                  <Label x={barX + barWidth / 2} y={y + 16.5} anchor="middle" muted>
                    {`qubit 0 never reads ${i - 1}`}
                  </Label>
                </>
              ) : (
                <SplitBar x={barX} y={y} width={barWidth} one={one} />
              )}
            </g>
          );
        })}

        <Handle
          axis="y"
          x={x0 - 16}
          y={split0}
          label="How often qubit 0 reads 1"
          value={one0}
          valueText={`Qubit 0 reads 1 ${percent(one0)} of the time`}
          min={0}
          max={1}
          step={0.01}
          fromPoint={([, y]) => 1 - (y - top) / tall}
          onChange={(p) => onChance(0, p)}
        />
        <Handle
          axis="x"
          x={split1}
          y={bars + BAR / 2}
          label="Split of qubit 1 between 0 and 1"
          value={1 - one1}
          valueText={`Qubit 1 reads 0 ${percent(1 - one1)} of the time and 1 ${percent(one1)} of the time`}
          min={0}
          max={1}
          step={0.01}
          fromPoint={([x]) => (x - barX) / barWidth}
          onChange={(p) => onChance(1, 1 - p)}
        />
      </>
    ),
  };
}

/**
 * The four joint results as a 2 by 2 table: rows are qubit 0, columns qubit 1,
 * and a disc's area is the chance of its result. The bars underneath compare
 * qubit 1 over all runs with qubit 1 once qubit 0 is known, or, after a
 * measurement, the chances with and without hearing the result. On a short
 * screen the bars stand beside the table.
 */
export function PairPicture(props: PairPictureProps) {
  const pictureHeight = usePictureHeight();
  const p = props.psi.probabilities();
  const label = `Chances of the four results of two qubits: 00 ${percent(p[0])}, 01 ${percent(p[1])}, 10 ${percent(p[2])}, 11 ${percent(p[3])}.`;
  // From this width the picture is 260 high only on a short screen.
  const short = (width: number) => width >= SIDE_WHEN_SHORT && pictureHeight(width) === 260;
  return (
    <FigureCanvas label={label} role="group" widths={PICTURE_WIDTHS} draw={(frame) => draw(props, frame, short(frame.width))} />
  );
}
