/**
 * The distance-3 unrotated patch of Surface Codes in Depth, shared by its two
 * figures: a data qubit where x + y is even (13), a Z check where x is odd and
 * y even (6), an X check where x is even and y odd (6), on a 5 by 5 grid. A
 * check acts on its data neighbors. Qubits are numbered q1 to q13 in reading
 * order, checks lettered A to F. No hooks, pixel coordinates.
 */

export type Site = readonly [x: number, y: number];

const ALL: Site[] = [0, 1, 2, 3, 4].flatMap((y) => [0, 1, 2, 3, 4].map((x) => [x, y] as const));

export const DATA = ALL.filter(([x, y]) => (x + y) % 2 === 0).map((site, i) => ({ site, q: i + 1 }));

/* Rows first, so the letters run A, B, C along the top as in the lesson's tables. */
const lettered = (type: "X" | "Z") =>
  ALL.filter(([x, y]) => (x + y) % 2 === 1 && (x % 2 === 1) === (type === "Z")).map((site, i) => ({
    site,
    type,
    name: `${type.toLowerCase()}_${"ABCDEF"[i]}`,
  }));

export const CHECKS = [...lettered("X"), ...lettered("Z")];

export const neighbors = (a: Site, b: Site) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

/** The numbers of the data qubits a check acts on. */
export const support = (check: Site) => DATA.filter((d) => neighbors(d.site, check)).map((d) => d.q);

/** A check's tile: the diamond on its neighbors, cut off at the patch's edge. */
export function tile([x, y]: Site, at: (site: Site) => readonly [number, number]) {
  const clamp = (v: number) => Math.min(4, Math.max(0, v));
  const corners: Site[] = [
    [x, y - 1],
    [x + 1, y],
    [x, y + 1],
    [x - 1, y],
  ];
  return `M${corners.map(([i, j]) => at([clamp(i), clamp(j)]).join(" ")).join("L")}Z`;
}
