"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

const SYMBOLS = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr".split(" ");

/* Subshells in filling order, by n + l and then n. A row starts at each s. */
const ROWS = [1, 2, 3, 4, 5]
  .flatMap((n) => Array.from({ length: n }, (_, l) => ({ n, l })))
  .sort((a, b) => a.n + a.l - (b.n + b.l) || a.n - b.n)
  .reduce<{ name: string; l: number; elements: string[] }[][]>((rows, { n, l }) => {
    const start = rows.flat().reduce((sum, s) => sum + s.elements.length, 0);
    if (start >= SYMBOLS.length) return rows;
    if (l === 0) rows.push([]);
    rows[rows.length - 1].push({ name: `${n}${"spd"[l]}`, l, elements: SYMBOLS.slice(start, start + 2 * (2 * l + 1)) });
    return rows;
  }, []);

const length = (row: (typeof ROWS)[number]) => row.reduce((sum, s) => sum + s.elements.length, 0);

/** The first four rows of the periodic table, cut into the subshells that fill. */
export function PeriodicRows({ ariaLabel }: { ariaLabel: string }) {
  const cell = (x: number, y: number, w: number, h: number, symbol: string, late: boolean) => (
    <g key={symbol}>
      <rect x={x} y={y} width={w} height={h} fill={late ? COLOR.fill2 : "none"} stroke={COLOR.ink} strokeWidth={STROKE.line} />
      <Label x={x + w / 2} y={y + h / 2 + 5.5} anchor="middle">
        {symbol}
      </Label>
    </g>
  );

  /* Eighteen columns, with the two counts beside each row. */
  function wide({ width }: Frame) {
    const left = 52;
    const w = Math.floor((width - left - 196) / 18);
    const h = 36;
    const pitch = 66;
    const end = left + 18 * w;
    const inRow = end + 56;
    const inShell = end + 150;
    /* s at the left, d in the middle, p at the right, and helium above neon. */
    const column = (l: number, name: string) => (name === "1s" ? [0, 17] : l === 0 ? [0, 1] : l === 2 ? [2, 11] : [12, 17]);
    return {
      height: 48 + ROWS.length * pitch,
      content: (
        <>
          <Label x={inRow} y={16} anchor="middle" muted>
            in the row
          </Label>
          <Label x={inShell} y={16} anchor="middle" muted>
            shell n holds
          </Label>
          {ROWS.map((row, i) => {
            const y = 48 + i * pitch;
            return (
              <g key={i}>
                <Label x={0} y={y + h / 2 + 5.5} muted>
                  {`row ${i + 1}`}
                </Label>
                {row.map((s) => {
                  const [first, last] = column(s.l, s.name);
                  return (
                    <g key={s.name}>
                      <Label x={left + first * w} y={y - 7}>
                        {s.name}
                      </Label>
                      {s.elements.map((symbol, k) => {
                        const at = s.name === "1s" ? (k === 0 ? first : last) : first + k;
                        return cell(left + at * w, y, w, h, symbol, s.l === 2);
                      })}
                    </g>
                  );
                })}
                <Label x={inRow} y={y + h / 2 + 5.5} anchor="middle">
                  <tspan fontWeight={600}>{length(row)}</tspan>
                </Label>
                <Label x={inShell} y={y + h / 2 + 5.5} anchor="middle">
                  {`${2 * (i + 1) ** 2}`}
                </Label>
              </g>
            );
          })}
        </>
      ),
    };
  }

  /* One line per subshell, under a heading for its row. */
  function phone({ width }: Frame) {
    const left = 34;
    const w = Math.min(44, Math.floor((width - left - 2) / 6));
    const h = 34;
    let y = 0;
    const content = ROWS.map((row, i) => {
      const head = y + 18;
      y += 30;
      const blocks = row.map((s) => {
        const top = y;
        const perLine = s.l === 2 ? 5 : 6;
        y += Math.ceil(s.elements.length / perLine) * h + 6;
        return (
          <g key={s.name}>
            <Label x={0} y={top + h / 2 + 5.5}>
              {s.name}
            </Label>
            {s.elements.map((symbol, k) =>
              cell(left + (k % perLine) * w, top + Math.floor(k / perLine) * h, w, h, symbol, s.l === 2),
            )}
          </g>
        );
      });
      y += 12;
      return (
        <g key={i}>
          <Label x={0} y={head}>
            <tspan fontWeight={600}>{`Row ${i + 1}: ${length(row)} elements`}</tspan>
            {`, shell ${i + 1} holds ${2 * (i + 1) ** 2}`}
          </Label>
          {blocks}
        </g>
      );
    });
    return { height: y, content };
  }

  return (
    <Figure
      className="not-prose"
      caption="The first 36 elements, each placed by the last subshell to fill in the simple filling order. Row 3 closes with 8 elements although shell 3 holds 18; the other ten are the shaded 3d block, which arrives in row 4. Helium sits above neon with the noble gases, although its electrons are 1s."
    >
      <FigureCanvas label={ariaLabel} draw={(frame) => (frame.narrow ? phone(frame) : wide(frame))} widths={[350, 900]} />
    </Figure>
  );
}
