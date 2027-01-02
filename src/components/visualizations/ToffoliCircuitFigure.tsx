/**
 * The Toffoli circuit from Clifford+T, drawn on the server for the problem
 * that asks about its T gates. It wraps into rows as the lessons' circuits do.
 */
import { Figure } from "@/components/figure/Figure";
import { Label, Tex } from "@/components/figure/marks";
import { StaticSheets } from "@/components/figure/StaticSheets";
import { COLOR, STROKE } from "@/components/figure/spec";
import { TOFFOLI_CIRCUIT } from "@/lib/quantum/toffoliCircuit";

const ROLES = ["control", "control", "target"];
const NAME = { H: "H", T: "T", P: "T†" } as const;

const WORDS = TOFFOLI_CIRCUIT.map(({ gate, targets: [a, b] }) =>
  gate === "CNOT" ? `CNOT from qubit ${a} to qubit ${b}` : `${NAME[gate]} on qubit ${a}`
).join("; ");

const LABEL = `A circuit on three wires: qubit 0 (control), qubit 1 (control) and qubit 2 (target). Its ${TOFFOLI_CIRCUIT.length} gates in order are: ${WORDS}.`;

/* Wire spacing, room for the wire names, and room above and below a row. */
const GAP = 58;
const LEFT = 66;
const TOP = 24;
const ROW = TOP + 2 * GAP + 24;
const BETWEEN = 24;

function draw({ width }: { width: number }) {
  /* Two rows in the text column, three on a phone. */
  const rows = width >= 560 ? 2 : 3;
  const perRow = Math.ceil(TOFFOLI_CIRCUIT.length / rows);
  const column = (width - LEFT - 20) / perRow;
  const gate = width < 350 ? 34 : 40;
  const outline = { stroke: COLOR.ink, strokeWidth: STROKE.outline };
  const rule = { stroke: COLOR.ink, strokeWidth: STROKE.line };

  const content = Array.from({ length: rows }, (_, row) => {
    const gates = TOFFOLI_CIRCUIT.slice(row * perRow, (row + 1) * perRow);
    /* Half pixels keep the 1px wires sharp. */
    const y = (q: number) => row * (ROW + BETWEEN) + TOP + q * GAP + 0.5;
    const end = LEFT + perRow * column;
    return (
      <g key={row}>
        {row > 0 && (
          <line x1={0} x2={width} y1={y(0) - TOP - BETWEEN / 2} y2={y(0) - TOP - BETWEEN / 2} stroke="var(--rule)" strokeWidth={STROKE.line} />
        )}
        {ROLES.map((role, q) => (
          <g key={q}>
            <Label x={0} y={y(q) - 3}>{`qubit ${q}`}</Label>
            <Label x={0} y={y(q) + 16} muted>
              {role}
            </Label>
            <line x1={LEFT} x2={end} y1={y(q)} y2={y(q)} {...rule} />
            {row < rows - 1 && (
              <Tex x={end + 3} y={y(q) + 5}>
                ⋯
              </Tex>
            )}
          </g>
        ))}
        {gates.map(({ gate: name, targets: [a, b] }, k) => {
          const x = Math.round(LEFT + (k + 0.5) * column) + 0.5;
          if (name === "CNOT") {
            return (
              <g key={k}>
                <line x1={x} x2={x} y1={y(a)} y2={y(b)} {...rule} />
                <circle cx={x} cy={y(a)} r={5.5} fill={COLOR.ink} />
                <circle cx={x} cy={y(b)} r={14} fill={COLOR.ground} {...outline} />
                <path d={`M${x - 14} ${y(b)}h28M${x} ${y(b) - 14}v28`} fill="none" {...outline} />
              </g>
            );
          }
          return (
            /* Gate names are upright, as in the lessons' circuits. */
            <g key={k} className="[&_tspan]:not-italic">
              <rect x={x - gate / 2} y={y(a) - gate / 2} width={gate} height={gate} fill={COLOR.ground} {...outline} />
              <Tex x={x} y={y(a) + 6} anchor="middle">
                {NAME[name]}
              </Tex>
            </g>
          );
        })}
      </g>
    );
  });

  return { height: rows * ROW + (rows - 1) * BETWEEN, content: <>{content}</> };
}

export function ToffoliCircuitFigure() {
  return (
    <Figure
      className="not-prose"
      caption="Read each row from left to right, then go on to the next. A filled dot is the control of a CNOT and ⊕ is its target. T† is the inverse of T."
    >
      <StaticSheets id="toffoli" label={LABEL} draw={draw} />
    </Figure>
  );
}
