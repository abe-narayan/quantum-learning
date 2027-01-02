import { Figure } from "@/components/figure/Figure";
import { Label, Leader, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { dotPotential, dotStates, GRID } from "./doubleWell";

const HIGH = 10;
const LOW = 1;
/* The drawn range of x, and the potential at the top of the drawing. */
const SPAN = 3;
const CEILING = 12;

/* Pixel rows inside one panel. */
const WELL = 140;
const FLOOR = 262;
const PANEL = 296;
/* Pixels per unit of probability density, the same in both panels. */
const DENSITY = 70;

const px = (value: number) => Math.round(value * 100) / 100;
const line = (points: readonly Point[]) => `M${points.map(([x, y]) => `${px(x)} ${px(y)}`).join("L")}`;

const STATES = [HIGH, LOW].map((barrier) => ({ barrier, ...dotStates(barrier) }));

function Panel({ width, state }: { width: number; state: (typeof STATES)[number] }) {
  const on = state.barrier === LOW;
  const mid = width / 2;
  const x = (value: number) => mid + (value / SPAN) * (mid - 4);
  const potential = (value: number) => WELL - (dotPotential(state.barrier, value) / CEILING) * 100;
  const walls: Point[] = GRID.filter((value) => dotPotential(state.barrier, value) <= CEILING).map((value) => [
    x(value),
    potential(value),
  ]);
  const hump = (psi: readonly number[]): Point[] =>
    GRID.flatMap((value, i): Point[] => (Math.abs(value) <= SPAN ? [[x(value), FLOOR - psi[i] ** 2 * DENSITY]] : []));
  const humps = [state.left, state.right].map(hump);
  /* The highest point of each hump, which is where its name goes. */
  const peaks = humps.map((points) => points.reduce((best, point) => (point[1] < best[1] ? point : best)));

  return (
    <>
      <Label x={mid} y={18} anchor="middle">
        {on ? "barrier lowered: " : "barrier high: "}
        <tspan fontStyle="italic" style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
          J
        </tspan>
        {on ? " on" : " off"}
      </Label>
      <path d={line(walls)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
      <Label x={mid} y={px(potential(0) - 10)} anchor="middle" halo="ground">
        barrier
      </Label>
      {humps.map((points, side) => (
        <g key={side}>
          <path d={`${line(points)}L${px(x(SPAN))} ${FLOOR}H${px(x(-SPAN))}Z`} fill={COLOR.fill2} />
          <path d={line(points)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
        </g>
      ))}
      <line x1={x(-SPAN)} y1={FLOOR} x2={x(SPAN)} y2={FLOOR} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {peaks.map(([peakX, peakY], side) => (
        <Label key={side} x={px(peakX)} y={px(peakY - 10)} anchor="middle" halo="ground">
          electron
        </Label>
      ))}
      {on && (
        <>
          <Leader
            points={[
              [mid, FLOOR - 3],
              [mid, FLOOR + 12],
            ]}
          />
          <Label x={mid} y={FLOOR + 28} anchor="middle">
            overlap
          </Label>
        </>
      )}
    </>
  );
}

function Drawing({ width, across, className }: { width: number; across: boolean; className: string }) {
  const panel = across ? (width - 40) / 2 : width;
  const height = across ? PANEL : 2 * PANEL + 16;
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Two neighbouring quantum dots drawn twice, each as a potential with two wells and below it the probability of the two electrons, one in each well. With a high barrier between the wells the two probabilities stay apart and the exchange coupling J is off. With the barrier lowered their tails overlap between the dots and J is on."
      fill={COLOR.ink}
      style={{ maxWidth: "100%", height: "auto" }}
    >
      {STATES.map((state, i) => (
        <g key={state.barrier} transform={`translate(${across ? i * (panel + 40) : 0} ${across ? 0 : i * (PANEL + 16)})`}>
          <Panel width={panel} state={state} />
        </g>
      ))}
    </svg>
  );
}

/** Two dots with one electron each, with the barrier between them high and lowered. */
export function DotBarrier() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          A gate voltage sets the barrier between two dots. Each hump shows where one electron is likely to be, computed
          from the two lowest states of the drawn potential. With a high barrier the humps barely overlap and <i>J</i> is
          nearly zero.
        </>
      }
    >
      <div className="@container">
        <Drawing width={300} across={false} className="mx-auto block @min-[40rem]:hidden" />
        <Drawing width={640} across className="hidden @min-[40rem]:block" />
      </div>
    </Figure>
  );
}
