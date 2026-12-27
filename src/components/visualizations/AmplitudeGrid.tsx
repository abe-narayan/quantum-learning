"use client";

/**
 * Several states side by side as a grid: one row per state, one column per
 * basis state. A real amplitude is a mark whose area is its probability, a
 * filled disc for plus and a ring for minus, so that a sign is never a color.
 */
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

export type AmplitudeRow = {
  name: string;
  amplitudes: readonly number[];
  /** A row the text is about: its name is bold. */
  marked?: boolean;
};

const HEAD = 56;
const EXACT = 1e-9;

const signed = (a: number) => {
  const size = Math.abs(Math.abs(a) - 1) < EXACT ? "1" : Math.abs(a).toFixed(2);
  return `${a < 0 ? "−" : "+"}${size}`;
};

export function AmplitudeGrid({
  rows,
  columns,
  rowName,
  columnName,
  values = false,
  label,
  caption,
}: {
  rows: readonly AmplitudeRow[];
  /** Bit strings of the basis states. */
  columns: readonly string[];
  /** Heads the row names. */
  rowName: string;
  /** Heads the columns. */
  columnName: string;
  /** Print each amplitude under its mark. */
  values?: boolean;
  /** Accessible name: what the grid shows. */
  label: string;
  caption?: string;
}) {
  const names = Math.ceil(Math.max(labelWidth(rowName), ...rows.map((r) => labelWidth(r.name) * 1.05))) + 14;
  const rowHeight = values ? 58 : 38;
  const cellMost = values ? 96 : 52;
  const height = HEAD + rowHeight * rows.length + 2;

  const draw = ({ width }: Frame) => {
    const cell = Math.min(cellMost, (width - names - 1) / columns.length);
    const right = names + cell * columns.length;
    const centre = (i: number) => names + cell * (i + 0.5);
    const most = Math.min(14, cell / 2 - 5);
    return {
      height,
      content: (
        <>
          {/* Centred over the columns, unless that would push it past the right edge. */}
          <Label x={Math.min((names + right) / 2, width - labelWidth(columnName) / 2)} y={18} anchor="middle" muted>
            {columnName}
          </Label>
          <Label x={0} y={HEAD - 12} muted>
            {rowName}
          </Label>
          {columns.map((name, i) => (
            <Label key={name} x={centre(i)} y={HEAD - 12} anchor="middle">
              {name}
            </Label>
          ))}
          <line x1={0} x2={right} y1={HEAD - 0.5} y2={HEAD - 0.5} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {rows.map((row, r) => {
            const top = HEAD + rowHeight * r;
            const middle = top + (values ? 20 : rowHeight / 2);
            return (
              <g key={row.name}>
                <Label x={0} y={top + rowHeight / 2 + 5.5}>
                  <tspan fontWeight={row.marked ? 600 : undefined}>{row.name}</tspan>
                </Label>
                <line
                  x1={0}
                  x2={right}
                  y1={top + rowHeight - 0.5}
                  y2={top + rowHeight - 0.5}
                  stroke={r === rows.length - 1 ? COLOR.ink : "var(--rule)"}
                  strokeWidth={STROKE.line}
                />
                {row.amplitudes.map((a, i) => {
                  if (Math.abs(a) < EXACT) {
                    return <circle key={i} cx={centre(i)} cy={middle} r={1.5} fill={COLOR.ink} />;
                  }
                  const radius = most * Math.min(1, Math.abs(a));
                  return (
                    <g key={i}>
                      <circle
                        cx={centre(i)}
                        cy={middle}
                        r={a > 0 ? radius : radius - STROKE.curve / 2}
                        fill={a > 0 ? COLOR.ink : "none"}
                        stroke={a > 0 ? "none" : COLOR.ink}
                        strokeWidth={STROKE.curve}
                      />
                      {values && (
                        <Label x={centre(i)} y={top + rowHeight - 7} anchor="middle">
                          {signed(a)}
                        </Label>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure className="not-prose" caption={caption}>
      <FigureCanvas label={label} widths={[350, names + cellMost * columns.length + 1]} draw={draw} />
      <table className="sr-only">
        <thead>
          <tr>
            <th scope="col">{rowName}</th>
            {columns.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              {row.amplitudes.map((a, i) => (
                <td key={i}>{Math.abs(a) < EXACT ? "0" : formatValue(a, 2)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Figure>
  );
}
