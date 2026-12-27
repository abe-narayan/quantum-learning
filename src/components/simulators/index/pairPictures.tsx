/** Two qubits: outcome grids, a circuit, the Bell test. Server only. */
import { ArrowHead, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { chshAt, circuitSteps, twoQubitOutcomes } from "./data";
import { Curve, Dot, GateName, Line, Outcome, Picture, XTick, YTick, pathThrough, round } from "./frame";

const [CELL, TOP] = [50, 62];

function OutcomeGrid({ x0, probabilities, name, ket }: { x0: number; probabilities: number[]; name: string; ket: string }) {
  return (
    <g>
      <Label x={x0 + CELL} y={28} anchor="middle" muted>
        qubit B
      </Label>
      <path
        d={`M${x0} ${TOP}h${2 * CELL}v${2 * CELL}h${-2 * CELL}ZM${x0 + CELL} ${TOP}v${2 * CELL}M${x0} ${TOP + CELL}h${2 * CELL}`}
        fill="none"
        stroke={COLOR.ink}
        strokeWidth={STROKE.line}
      />
      {probabilities.map((p, i) => {
        // Rows are qubit A, columns qubit B; the disc's area is the probability.
        const x = x0 + ((i % 2) + 0.5) * CELL;
        const y = TOP + (Math.floor(i / 2) + 0.5) * CELL;
        if (p < 1e-9) return null;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={round(32 * Math.sqrt(p))} fill={COLOR.fill2} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
            <Tex x={x} y={y + 6} anchor="middle">
              {p > 0.3 ? "½" : "¼"}
            </Tex>
          </g>
        );
      })}
      {([0, 1] as const).map((bit) => (
        <g key={bit}>
          <Outcome at={[x0 + (bit + 0.5) * CELL, TOP - 15]} outcome={bit} r={7} />
          <Outcome at={[x0 - 15, TOP + (bit + 0.5) * CELL]} outcome={bit} r={7} />
        </g>
      ))}
      <Tex x={x0 + CELL} y={TOP + 2 * CELL + 28} anchor="middle">
        {ket}
      </Tex>
      <Label x={x0 + CELL} y={TOP + 2 * CELL + 56} anchor="middle">
        {name}
      </Label>
    </g>
  );
}

export function TwoQubitPicture() {
  const { product, bell } = twoQubitOutcomes();
  return (
    <Picture label="Outcome probabilities of two qubits. Unentangled, all four results have probability one quarter. In the Bell pair only 00 and 11 occur, each with probability one half.">
      <OutcomeGrid x0={52} probabilities={product} name="unentangled" ket="|+⟩|+⟩" />
      <OutcomeGrid x0={186} probabilities={bell} name="Bell pair" ket="(|00⟩ + |11⟩)/√2" />
      <text x={24} y={TOP + CELL} textAnchor="middle" fill={COLOR.ink2} transform={`rotate(-90 24 ${TOP + CELL})`}>
        qubit A
      </text>
    </Picture>
  );
}

export function CircuitPicture() {
  const [y0, y1] = [66, 122];
  const steps = [66, 160, 256];
  const [hadamard, cnot] = [113, 208];
  const states = circuitSteps().map((labels) => ({ sum: labels.map((l) => `|${l}⟩`).join("+"), terms: labels.length }));
  return (
    <Picture
      label={`A two-qubit circuit, a Hadamard gate then a CNOT, with the state after each step: ${states[0].sum}, then ${states[1].sum}, then the Bell state ${states[2].sum}, the last two divided by the square root of 2.`}
    >
      {[y0, y1].map((y) => (
        <g key={y}>
          <Line from={[40, y]} to={[296, y]} />
          <Tex x={34} y={y + 6} anchor="end" color={COLOR.zero}>
            {"|0⟩"}
          </Tex>
        </g>
      ))}
      {steps.map((x, i) => (
        <g key={x}>
          <Line from={[x, 40]} to={[x, 164]} faint />
          <Label x={x} y={26} anchor="middle" muted>
            {i ? `step ${i}` : "start"}
          </Label>
        </g>
      ))}
      <rect x={hadamard - 20} y={y0 - 20} width={40} height={40} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <GateName x={hadamard} y={y0 + 6}>
        H
      </GateName>
      <Line from={[cnot, y0]} to={[cnot, y1]} />
      <Dot at={[cnot, y0]} r={5.5} />
      <circle cx={cnot} cy={y1} r={14} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
      <Line from={[cnot - 14, y1]} to={[cnot + 14, y1]} width={STROKE.outline} />
      <Line from={[cnot, y1 - 14]} to={[cnot, y1 + 14]} width={STROKE.outline} />
      {states.map(({ sum, terms }, i) => (
        <g key={sum}>
          <Tex x={steps[i]} y={190} anchor="middle">
            {sum}
          </Tex>
          {terms > 1 && (
            <>
              <Line from={[steps[i] - 40, 200]} to={[steps[i] + 40, 200]} />
              <Tex x={steps[i]} y={222} anchor="middle">
                {`√${terms}`}
              </Tex>
            </>
          )}
        </g>
      ))}
    </Picture>
  );
}

export function BellPicture() {
  const [x0, x1, base] = [40, 292, 178];
  const X = (degrees: number) => x0 + ((degrees + 45) / 180) * (x1 - 24 - x0);
  const Y = (s: number) => round(base - s * 50);
  const curve = Array.from({ length: 61 }, (_, i) => -45 + 3 * i).map((d) => [X(d), Y(chshAt(d))] as const);
  const peak = chshAt(45);
  return (
    <Picture
      label={`The Bell test value S plotted against the detector angle. It peaks at ${peak.toFixed(2)}, above the classical limit of 2.`}
    >
      <rect x={x1 - 16} y={Y(2)} width={16} height={base - Y(2)} fill={COLOR.classical} stroke={COLOR.edge} strokeWidth={STROKE.outline} />
      <Line from={[x0, Y(2)]} to={[x1 - 16, Y(2)]} dashed />
      <Line from={[x0, 20]} to={[x0, base]} />
      <Line from={[x0, base]} to={[x1, base]} />
      <Curve d={pathThrough(curve)} />
      {[0, 1, 2].map((s) => (
        <YTick key={s} x={x0} y={Y(s)} label={String(s)} />
      ))}
      {[0, 45, 90].map((d) => (
        <XTick key={d} x={X(d)} y={base} label={`${d}°`} />
      ))}
      <Label x={x1} y={Y(2) - 8} anchor="end" halo="panel">
        classical
      </Label>
      {/* How far the peak stands above the limit. */}
      <Line from={[X(45), Y(peak)]} to={[X(45), Y(2)]} />
      <ArrowHead from={[X(45), Y(peak)]} tip={[X(45), Y(2)]} />
      <ArrowHead from={[X(45), Y(2)]} tip={[X(45), Y(peak)]} />
      <Label x={round(X(45))} y={Y(peak) - 9} anchor="middle" halo="panel">
        {`2√2 = ${peak.toFixed(2)}`}
      </Label>
      <Tex x={x0 - 12} y={30} anchor="end">
        {"S"}
      </Tex>
      <Label x={round(X(45))} y={base + 42} anchor="middle" muted>
        angle θ
      </Label>
    </Picture>
  );
}
