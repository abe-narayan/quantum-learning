import type { Edge } from "@/lib/quantum/qaoa";

export type QaoaGraphPreset = {
  id: string;
  label: string;
  n: number;
  edges: Edge[];
  /** Where each vertex is drawn: across the graph, and how far from the cut line, both as shares. */
  places: [across: number, away: number][];
  /** Contour levels in edges cut. |E|/2 is left out because it runs along both axes. */
  levels: number[];
};

/** The graphs the Max-Cut lessons use (one edge, a triangle) and the square from their practice questions. */
export const QAOA_GRAPH_PRESETS: QaoaGraphPreset[] = [
  {
    id: "single-edge",
    label: "Edge",
    n: 2,
    edges: [[0, 1]],
    places: [
      [0.2, 0.25],
      [0.8, 0.25],
    ],
    levels: [0.1, 0.3, 0.7, 0.9],
  },
  {
    id: "triangle",
    label: "Triangle",
    n: 3,
    edges: [
      [0, 1],
      [1, 2],
      [0, 2],
    ],
    places: [
      [0.5, 0.38],
      [0.12, 0.15],
      [0.88, 0.15],
    ],
    levels: [0.5, 1, 1.75, 1.9],
  },
  {
    id: "square",
    label: "Square",
    n: 4,
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ],
    places: [
      // 1 and 3 share a column at different heights, so no cut makes the sides cross.
      [0.04, 0.24],
      [0.5, 0.41],
      [0.96, 0.24],
      [0.5, 0.12],
    ],
    levels: [1.25, 1.75, 2.25, 2.75],
  },
];
