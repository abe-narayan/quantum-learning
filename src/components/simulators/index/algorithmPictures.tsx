/** Algorithms: a Grover round, period finding, the Max-Cut landscape. Server only. */
import { ArrowHead, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { GROVER_MARKED, averageCut, groverRound, periodFinding } from "./data";
import { Line, Outcome, Picture, XTick, YTick, pathThrough, round, type Point } from "./frame";

const signed = (value: number) => (value < 0 ? "−" : "") + Math.abs(value).toFixed(2);

export function GroverPicture() {
  const { start, oracle, reflect, mean } = groverRound();
  const [base, unit] = [154, 110];
  const average = round(base - mean * unit);
  const stages = [
    { name: "start", amplitudes: start },
    { name: "oracle", amplitudes: oracle },
    { name: "reflect", amplitudes: reflect },
  ];
  return (
    <Picture
      label={`Three bar charts of eight amplitudes in Grover search. All start equal. The oracle flips the marked one below zero. Reflection about the mean raises it to ${reflect[GROVER_MARKED].toFixed(2)}.`}
    >
      {stages.map(({ name, amplitudes }, j) => {
        const x = 15 + j * 100;
        const marked = x + GROVER_MARKED * 10 + 3.5;
        const value = amplitudes[GROVER_MARKED];
        return (
          <g key={name}>
            {amplitudes.map((a, i) => (
              <rect
                key={i}
                x={x + i * 10}
                y={round(a > 0 ? base - a * unit : base)}
                width={7}
                height={round(Math.abs(a) * unit)}
                fill={i === GROVER_MARKED ? COLOR.ink : COLOR.fill2}
              />
            ))}
            <Line from={[x - 3, base]} to={[x + 80, base]} />
            <Label x={x + 38} y={24} anchor="middle">
              {name}
            </Label>
            <Label x={marked} y={round(base + Math.max(0, -value * unit) + 22)} anchor="middle">
              {signed(value)}
            </Label>
            {name === "start" && (
              <>
                <Line from={[marked, base - value * unit - 4]} to={[marked, 90]} />
                <Label x={marked} y={82} anchor="middle">
                  marked
                </Label>
              </>
            )}
            {name === "oracle" && (
              <>
                <Line from={[x - 3, average]} to={[x + 80, average]} dashed />
                <Label x={x + 38} y={average - 24} anchor="middle">
                  mean
                </Label>
              </>
            )}
          </g>
        );
      })}
    </Picture>
  );
}

export function PeriodPicture() {
  const { powers, period, outcomes } = periodFinding();
  const [top, base] = [74, 176];
  const X = (i: number) => 14 + i * 15.6;
  const K = (k: number) => 26 + k * 2;
  const tallest = Math.max(...outcomes);
  const [from, to] = [round(X(0) + 4.5), round(X(period) + 4.5)];
  return (
    <Picture
      label={`Top: the powers of 2 modulo 21 repeat every ${period} steps. Bottom: the measurement probabilities of the quantum circuit peak at ${period} evenly spaced outcomes.`}
    >
      {/* Not <Tex>: it would set "mod" in italics. */}
      <text x={12} y={25} fill={COLOR.ink} style={{ fontFamily: "var(--serif)", fontSize: 18 }}>
        2
        <tspan dy={-7} fontSize={13} fontStyle="italic">
          x
        </tspan>
        <tspan dy={7}> mod 21</tspan>
      </text>
      {powers.map((v, x) => (
        <rect key={x} x={round(X(x))} y={round(top - v * 2.4)} width={9} height={round(v * 2.4)} fill={COLOR.fill2} />
      ))}
      <Line from={[12, top]} to={[296, top]} />
      <Tex x={296} y={top + 20} anchor="end">
        x
      </Tex>
      <Line from={[from, top + 4]} to={[from, top + 20]} faint />
      <Line from={[to, top + 4]} to={[to, top + 20]} faint />
      <Line from={[from, top + 14]} to={[to, top + 14]} />
      <ArrowHead from={[to, top + 14]} tip={[from, top + 14]} />
      <ArrowHead from={[from, top + 14]} tip={[to, top + 14]} />
      <Label x={to + 10} y={top + 20}>
        {`period ${period}`}
      </Label>

      <Label x={12} y={118}>
        what the circuit measures
      </Label>
      <path
        d={outcomes
          .map((p, k) => (p / tallest > 0.01 ? `M${K(k)} ${base}v${-round((p / tallest) * 50)}` : ""))
          .join("")}
        stroke={COLOR.ink}
        strokeWidth={STROKE.curve}
      />
      <Line from={[12, base]} to={[296, base]} />
      {[0, 64, 128].map((k) => (
        <XTick key={k} x={K(k)} y={base} label={String(k)} />
      ))}
      <Label x={K(64)} y={base + 42} anchor="middle" muted>
        outcome
      </Label>
    </Picture>
  );
}

/**
 * The line where the average cut is `level`, around the hill centered at (g, b).
 * It is convex around the center, so one point on each ray from there draws it.
 */
function contour(g: number, b: number, level: number): Point[] {
  return Array.from({ length: 33 }, (_, i) => {
    const t = (2 * Math.PI * i) / 32;
    const reach = Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t)));
    const dg = ((Math.PI / 4) * Math.cos(t)) / reach;
    const db = ((Math.PI / 8) * Math.sin(t)) / reach;
    let [inside, outside] = [0, 1];
    for (let step = 0; step < 12; step++) {
      const mid = (inside + outside) / 2;
      if (averageCut(g + mid * dg, b + mid * db) > level) inside = mid;
      else outside = mid;
    }
    return [inside * dg, inside * db];
  });
}

export function MaxCutPicture() {
  const [x0, y0, side] = [48, 34, 164];
  const X = (gamma: number) => round(x0 + (gamma / Math.PI) * side);
  const Y = (beta: number) => round(y0 + side - (beta / (Math.PI / 2)) * side);
  const centers = [1, 3].flatMap((i) =>
    [1, 3].map((j) => {
      const [g, b] = [(i * Math.PI) / 4, (j * Math.PI) / 8];
      return { g, b, value: averageCut(g, b) };
    })
  );
  // The four quadrants are mirror images, so one set of lines serves each.
  const best = centers.reduce((a, c) => (c.value >= a.value - 1e-9 ? c : a));
  const node: Point[] = [
    [234, 86],
    [284, 86],
    [284, 136],
    [234, 136],
  ];
  return (
    <Picture
      label={`Contour map of the average cut size over the two angles of a one-layer QAOA circuit on a square graph. Its hills average ${best.value.toFixed(0)} and its hollows ${Math.min(...centers.map((c) => c.value)).toFixed(0)}. The best cut of the graph itself has 4 edges.`}
    >
      <defs>
        <path
          id="simulator-maxcut-lines"
          d={[2.25, 2.5, 2.75]
            .map((level) => {
              const line = contour(best.g, best.b, level);
              return `${pathThrough(line.map(([g, b]) => [(g / Math.PI) * side, (-b / (Math.PI / 2)) * side]))}Z`;
            })
            .join("")}
        />
      </defs>
      {centers.map(({ g, b, value }) => (
        <g key={`${g}-${b}`}>
          <use href="#simulator-maxcut-lines" x={X(g)} y={Y(b)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Label x={X(g)} y={Y(b) + 6} anchor="middle">
            {value.toFixed(0)}
          </Label>
        </g>
      ))}
      <rect x={x0} y={y0} width={side} height={side} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
      {/* Names all four numbers. */}
      <Label x={x0 + side / 2} y={24} anchor="middle">
        average cut
      </Label>
      <XTick x={X(0)} y={y0 + side} label="0" />
      <XTick x={X(Math.PI / 2)} y={y0 + side} label="π/2" />
      <XTick x={X(Math.PI)} y={y0 + side} label="π" />
      {/* One 0 at the origin serves both axes. */}
      <Line from={[x0 - 6, Y(0)]} to={[x0, Y(0)]} />
      <YTick x={x0} y={Y(Math.PI / 2)} label="π/2" />
      <Tex x={x0 - 12} y={Y(Math.PI / 4) + 5} anchor="end">
        {"β"}
      </Tex>
      <Tex x={X(0.75 * Math.PI)} y={y0 + side + 22} anchor="middle">
        {"γ"}
      </Tex>
      {/* The graph, colored by one best cut. */}
      {node.map((from, i) => (
        <Line key={i} from={from} to={node[(i + 1) % 4]} width={STROKE.outline} />
      ))}
      {node.map((at, i) => (
        <Outcome key={i} at={at} outcome={i % 2 === 0 ? 0 : 1} r={10} />
      ))}
      <Label x={259} y={168} anchor="middle">
        best cut: 4
      </Label>
    </Picture>
  );
}
