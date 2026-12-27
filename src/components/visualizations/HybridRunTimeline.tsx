import { Figure } from "@/components/figure/Figure";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* The lesson's run: 200 iterations, 5 settings of 2,000 shots each. */
const SHOTS = 5 * 2000;
const SHOWN = [1, 2, 200];

const WAIT = 52;
const RUN = 46;
const UPDATE = 28;
const BLOCK = WAIT + RUN + UPDATE;
/* Room for the three dots standing for iterations 3 to 199. */
const GAP = 40;
const BAR = 108;
const BAR_WIDTH = 28;
const TEXT_X = BAR + BAR_WIDTH + 12;

const top = (i: number) => 4 + i * BLOCK + (i === SHOWN.length - 1 ? GAP : 0);

/** Time downward: each iteration waits, runs its shots and updates, one after another. */
export function HybridRunTimeline() {
  return (
    <Figure
      className="not-prose"
      caption="Time runs downward. Each iteration waits in the device's queue, runs 10,000 shots (2,000 for each of 5 measurement settings) and hands the counts to the classical optimizer, which has to finish before the next circuit exists. Heights are not to scale: on a shared device the queue wait routinely dwarfs the shots."
    >
      <svg
        width={280}
        height={top(SHOWN.length - 1) + BLOCK + 4}
        role="img"
        aria-label="A timeline read from top to bottom. Iteration 1 is a queue wait, then 10,000 shots, then a classical update. Iteration 2 starts only after that and repeats the three steps, bringing the total to 20,000 shots. After many more, iteration 200 brings the total to 2,000,000."
        fill={COLOR.ink}
        style={{ maxWidth: "100%", height: "auto" }}
      >
        {SHOWN.map((n, i) => {
          const y = top(i);
          return (
            <g key={n}>
              <Label x={0} y={y + 18}>
                <tspan fontWeight={600}>iteration {n}</tspan>
              </Label>
              <g stroke={COLOR.ink} strokeWidth={STROKE.outline}>
                <rect x={BAR} y={y} width={BAR_WIDTH} height={WAIT} fill={COLOR.ground} />
                <rect x={BAR} y={y + WAIT} width={BAR_WIDTH} height={RUN} fill={COLOR.ink} />
                <rect x={BAR} y={y + WAIT + RUN} width={BAR_WIDTH} height={UPDATE} fill={COLOR.fill2} />
              </g>
              <Label x={TEXT_X} y={y + WAIT / 2 + 5.5}>
                queue wait
              </Label>
              <Label x={TEXT_X} y={y + WAIT + 19}>
                10,000 shots
              </Label>
              <Label x={TEXT_X} y={y + WAIT + 39} muted>
                total {(n * SHOTS).toLocaleString("en-US")}
              </Label>
              <Label x={TEXT_X} y={y + WAIT + RUN + UPDATE / 2 + 5.5}>
                update{" "}
                <tspan fontStyle="italic" style={{ fontFamily: "var(--serif)" }}>
                  θ
                </tspan>
              </Label>
            </g>
          );
        })}
        {[0, 1, 2].map((dot) => (
          <circle key={dot} cx={BAR + BAR_WIDTH / 2} cy={top(SHOWN.length - 1) - GAP + 10 + 10 * dot} r={2.5} />
        ))}
      </svg>
    </Figure>
  );
}
