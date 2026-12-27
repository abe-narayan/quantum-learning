"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { CheckPatterns, checkFill } from "./checkPatterns";
import { CHECKS, DATA, tile, type Site } from "./surfacePatch";

/*
 * "map" names every qubit and stabilizer on the coordinate grid. "pair" keeps
 * the two stabilizers of the worked commutation check, x_B and z_C, and rings
 * the two qubits they share.
 */

const PAIR = ["x_B", "z_C"];
const SHARED = [4, 7];

const CAPTION = {
  map: "The distance-3 patch on its coordinate grid: 13 data qubits (dots), 6 X stabilizers on cross-hatched tiles and 6 Z stabilizers on level-lined tiles. Each stabilizer acts on the qubits at the corners of its tile. Tiles at an edge are cut in half, which is why those stabilizers have weight 3.",
  pair: "The two bulk stabilizers of the check below. Their tiles meet along one side, and the two ringed qubits at its ends belong to both.",
};

const LABEL = {
  map: "A 5 by 5 coordinate grid holding 13 data qubits, q1 to q13 in reading order, on sites with x plus y even, and 12 stabilizers on the other sites: X stabilizers x_A to x_F in the columns x = 0, 2 and 4, and Z stabilizers z_A to z_F in the rows y = 0, 2 and 4. The left and right edges, where X stabilizers are cut off, are labeled rough, and the top and bottom edges smooth.",
  pair: "The same patch with only the X stabilizer x_B and the Z stabilizer z_C shaded. Both contain the two ringed data qubits, q4 and q7.",
};

export function SurfacePatchMap({ view = "map" }: { view?: "map" | "pair" }) {
  const map = view === "map";

  const draw = ({ width, narrow, id }: Frame) => {
    const u = narrow ? (map ? 64 : 68) : map ? 100 : 76;
    const span = 4 * u;
    const ox = (width - span) / 2 + (narrow && map ? 8 : 0);
    const oy = map ? 66 : narrow ? 14 : 16;
    const at = ([x, y]: Site): [number, number] => [ox + x * u, oy + y * u];
    /* The row numbers and the edge name stand clear of the discs on the edge. */
    const rows = ox - 23;
    const side = narrow ? 42 : 52;
    const turned = (text: string, x: number, turn: number) => (
      <text x={x} y={oy + span / 2} textAnchor="middle" transform={`rotate(${turn} ${x} ${oy + span / 2})`}>
        {text}
      </text>
    );

    return {
      height: oy + span + (map ? 44 : 16),
      content: (
        <>
          <CheckPatterns id={id} />
          {CHECKS.map((c) => {
            const on = map || PAIR.includes(c.name);
            return (
              <path
                key={c.name}
                d={tile(c.site, at)}
                fill={on ? checkFill(id, c.type) : "none"}
                stroke={COLOR.ink}
                strokeWidth={!map && on ? STROKE.curve : STROKE.line}
              />
            );
          })}
          {map && (
            <>
              <Label x={ox + span / 2} y={oy - 46} anchor="middle">
                smooth edge
              </Label>
              <Label x={ox + span / 2} y={oy + span + 36} anchor="middle">
                smooth edge
              </Label>
              {turned("rough edge", ox - side, -90)}
              {turned("rough edge", ox + span + (narrow ? 18 : 34), 90)}
              {[0, 1, 2, 3, 4].map((k) => (
                <g key={k}>
                  <Label x={ox + k * u} y={oy - 22} anchor="middle" muted>
                    {k}
                  </Label>
                  <Label x={rows} y={oy + k * u + 6} anchor="end" muted>
                    {k}
                  </Label>
                </g>
              ))}
              <Tex x={rows} y={oy - 22} anchor="end">
                x
              </Tex>
              <Tex x={rows} y={oy + span + 30} anchor="end">
                y
              </Tex>
            </>
          )}
          {CHECKS.filter((c) => map || PAIR.includes(c.name)).map((c) => {
            const [x, y] = at(c.site);
            return (
              <g key={c.name}>
                <circle cx={x} cy={y} r={17} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
                <Tex x={x} y={y + 4} anchor="middle">
                  {c.name}
                </Tex>
              </g>
            );
          })}
          {DATA.map(({ site, q }) => {
            const [x, y] = at(site);
            const shared = !map && SHARED.includes(q);
            const named = map || shared;
            const right = site[0] < 4;
            return (
              <g key={q}>
                <circle cx={x} cy={y} r={6} fill={COLOR.ink} />
                {shared && <circle cx={x} cy={y} r={12} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />}
                {named && (
                  <Tex x={x + (right ? 10 : -10)} y={y - (shared ? 12 : 9)} anchor={right ? "start" : "end"} halo="ground">
                    {`q_{${q}}`}
                  </Tex>
                )}
              </g>
            );
          })}
        </>
      ),
    };
  };

  return (
    <Figure className="not-prose" caption={CAPTION[view]}>
      <FigureCanvas label={LABEL[view]} draw={draw} widths={[350, map ? 560 : 420]} />
    </Figure>
  );
}
