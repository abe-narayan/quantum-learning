"use client";

/** α and β, each a dial with its probability under it, one column per outcome. */
import { percent } from "@/components/figure/Bloch";
import { amplitudeText, angleOf, DialMark, Handle, type Amplitude } from "@/components/figure/Dial";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { StateDot, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/** From this drawing width the dials and bars are full size: beside the sphere, not under it. */
const BIG = 320;

/* Arrow keys move a bar by 1% and the page keys by 10%. */
const STEPS: Record<string, number> = {
  ArrowUp: 1,
  ArrowRight: 1,
  ArrowDown: -1,
  ArrowLeft: -1,
  PageUp: 10,
  PageDown: -10,
  Home: -100,
  End: 100,
};

type Props = {
  alpha: Amplitude;
  beta: Amplitude;
  chanceOfZero: number;
  onTurn: (of: "α" | "β", angle: number) => void;
  onChanceOfZero: (p: number) => void;
};

export function Amplitudes({ alpha, beta, chanceOfZero, onTurn, onChanceOfZero }: Props) {
  const columns = [
    { name: "α", square: "|α|^2", ket: "0", outcome: 0, amplitude: alpha, p: chanceOfZero },
    { name: "β", square: "|β|^2", ket: "1", outcome: 1, amplitude: beta, p: 1 - chanceOfZero },
  ] as const;

  const draw = ({ width }: Frame) => {
    const big = width >= BIG;
    const r = big ? 64 : 50;
    const bar = big ? 56 : 44;
    const tall = big ? 130 : 76;
    const cy = r + (big ? 50 : 42);
    const valueY = cy + r + (big ? 34 : 30);
    const top = valueY + (big ? 46 : 32);
    const base = top + tall;

    return {
      height: base + 45,
      content: columns.map(({ name, square, ket, outcome, amplitude, p }, i) => {
        const cx = Math.round(width * (i === 0 ? 0.26 : 0.74));
        const color = outcome === 0 ? COLOR.zero : COLOR.one;
        const y = base - tall * p;
        const set = (next: number) => onChanceOfZero(outcome === 0 ? next : 1 - next);
        return (
          <g key={name}>
            <StateDot cx={cx - 16} cy={14} r={8} outcome={outcome} />
            <Tex x={cx - 2} y={20} color={color}>{`|${ket}⟩`}</Tex>
            <DialMark
              cx={cx}
              cy={cy}
              r={r}
              amplitude={amplitude}
              ket={ket}
              onChange={(next) => onTurn(name, angleOf(next))}
            />
            <Tex x={cx} y={valueY} anchor="middle">{`${name} = ${amplitudeText(amplitude)}`}</Tex>

            {/* The full height is a probability of 1. */}
            <rect x={cx - bar / 2} y={top} width={bar} height={tall} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.25} />
            {p > 1e-6 && (
              <rect x={cx - bar / 2} y={y} width={bar} height={base - y} fill={color} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
            )}
            <line x1={cx - bar / 2 - 10} y1={base} x2={cx + bar / 2 + 10} y2={base} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            {/* Beside the bar, clear of the handle's arrowheads at every height. On a phone the
                drawing ends 45px past it, too near for "over 99%", so the sign stands for the word. */}
            <text x={cx + bar / 2 + 14} y={y + 5.5} fill={color} fontWeight={600} style={{ fontVariantNumeric: "tabular-nums" }}>
              {percent(p).replace("over ", ">").replace("under ", "<")}
            </text>
            <Tex x={cx} y={base + 39} anchor="middle">{`P(${ket}) = ${square}`}</Tex>
            <Handle
              x={cx}
              y={y}
              directions={[
                [0, -1],
                [0, 1],
              ]}
              label={`Probability of ${ket}`}
              min={0}
              max={100}
              now={Math.round(100 * p)}
              text={percent(p)}
              onDrag={([, at]) => set(Math.round((100 * (base - at)) / tall) / 100)}
              onKey={(key) => {
                const step = STEPS[key];
                if (step === undefined) return false;
                set(Math.round(100 * p + step) / 100);
                return true;
              }}
            />
          </g>
        );
      }),
    };
  };

  return (
    <FigureCanvas
      label={`The two amplitudes on dials and their probabilities as bars. α is ${amplitudeText(alpha)} and β is ${amplitudeText(beta)}. Probability of 0 ${percent(chanceOfZero)}, of 1 ${percent(1 - chanceOfZero)}.`}
      draw={draw}
      widths={[310, BIG, 480]}
      wideFrom={440}
      role="group"
      className="flex justify-center"
    />
  );
}
