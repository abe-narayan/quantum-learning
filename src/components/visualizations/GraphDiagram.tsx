"use client";

import type { ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, StateDot, labelWidth, type Point } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

export type GraphNode = {
  id: string;
  label?: string;
  /** Position in a unit square (0 to 1 both ways); the caller picks the layout. */
  x: number;
  y: number;
  /** The node's bit in a measured string, drawn as its half disc. */
  group?: 0 | 1;
  /** A filled node, for one that passes a test the caption names. */
  filled?: boolean;
  /** A second name printed under the node, such as the physical qubit it sits on. */
  site?: string;
};

export type GraphEdge = {
  from: string;
  to: string;
  /** The edge joins the two sides of a cut: it gets a short stroke across it. */
  cut?: boolean;
  /** The edge under discussion: drawn heavy. */
  heavy?: boolean;
  /** Printed beside the middle of the edge. */
  label?: string;
};

const RADIUS = 15;
/** Room around the unit square for labels outside the nodes. */
const PAD = 34;

const minus = (text: string) => text.replace(/^-/, "−");

/* The angle for a label outside a node: clear of its edges, and away from the
   middle of the graph where there is a choice. */
function labelAngle(node: Point, neighbours: Point[], centre: Point) {
  const angle = (to: Point) => Math.atan2(to[1] - node[1], to[0] - node[0]);
  const gap = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const outward = Math.atan2(node[1] - centre[1], node[0] - centre[0]);
  let best = outward;
  let score = -Infinity;
  for (let step = 0; step < 8; step++) {
    const a = (step * Math.PI) / 4;
    const clear = Math.min(Math.PI, ...neighbours.map((n) => gap(a, angle(n))));
    const value = Math.min(clear, Math.PI / 2) - 0.2 * gap(a, outward);
    if (value > score) {
      best = a;
      score = value;
    }
  }
  return best;
}

function draw(nodes: GraphNode[], edges: GraphEdge[], { width }: Frame) {
  const line = nodes.every((n) => n.y === nodes[0].y);
  const pad = line ? RADIUS + 4 : PAD;
  const across = (n: GraphNode) => pad + n.x * (width - 2 * pad);
  const xs = nodes.map(across).sort((a, b) => a - b);
  const spacing = line ? Math.min(...xs.slice(1).map((x, i) => x - xs[i])) : Infinity;
  const r = Math.min(RADIUS, spacing * 0.38);
  const inside = r >= 14;
  const widest = Math.max(...nodes.map((n) => labelWidth(n.label ?? n.id)));
  /* In a crowded row, label every k-th node, counted from the middle. */
  const every = inside ? 1 : Math.ceil((widest + 8) / spacing);
  const middle = Math.floor((nodes.length - 1) / 2);

  /* A row needs room above for edge labels, and below for names that do not fit
     inside the nodes and for sites. */
  const row = edges.some((e) => e.label) ? 40 : RADIUS + 3;
  const sites = nodes.some((n) => n.site);
  const under = (inside ? 0 : 26) + (sites ? 26 : 0);
  /* A graph is as tall as its nodes reach, so no blank band separates it from
     its caption. A site name under the lowest node needs a little more room. */
  const ys = nodes.map((n) => n.y);
  const top = Math.min(...ys);
  const unit = width * 0.8 - 2 * pad;
  const height = line
    ? row + RADIUS + 3 + under
    : Math.round((Math.max(...ys) - top) * unit + 2 * pad + (sites ? 14 : 4));
  const points = new Map(
    nodes.map((n): [string, Point] => [n.id, [across(n), line ? row : pad + (n.y - top) * unit]]),
  );
  const centre: Point = [width / 2, height / 2];

  const edgeMarks = edges.map((edge, i) => {
    const a = points.get(edge.from);
    const b = points.get(edge.to);
    if (!a || !b) return null;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ux = (b[0] - a[0]) / length;
    const uy = (b[1] - a[1]) / length;
    const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // The normal that points up, so a label goes above its edge.
    const flip = ux > 0 ? 1 : -1;
    const nx = uy * flip;
    const ny = -ux * flip;
    return (
      <g key={i} stroke={COLOR.ink}>
        {/* Trimmed to the circles, which are not filled. */}
        <line
          x1={a[0] + ux * r}
          y1={a[1] + uy * r}
          x2={b[0] - ux * r}
          y2={b[1] - uy * r}
          strokeWidth={edge.heavy ? 5 : edge.cut ? STROKE.curve : STROKE.line}
        />
        {edge.cut && (
          <line
            x1={mid[0] - nx * 9}
            y1={mid[1] - ny * 9}
            x2={mid[0] + nx * 9}
            y2={mid[1] + ny * 9}
            strokeWidth={STROKE.curve}
          />
        )}
        {edge.label && (
          <g stroke="none">
            <Label x={mid[0] + nx * 16} y={mid[1] + ny * 16 + 4} anchor="middle">
              {edge.label}
            </Label>
          </g>
        )}
      </g>
    );
  });

  const nodeMarks = nodes.map((node, i) => {
    const p = points.get(node.id)!;
    const name = minus(node.label ?? node.id);
    let label: ReactNode = null;
    if ((i - middle) % every === 0) {
      if (node.group === undefined && inside) {
        label = (
          <Label x={p[0]} y={p[1] + 5.5} anchor="middle" color={node.filled ? COLOR.panel : undefined}>
            {name}
          </Label>
        );
      } else {
        const neighbours = edges.flatMap((e) =>
          e.from === node.id ? [points.get(e.to)!] : e.to === node.id ? [points.get(e.from)!] : [],
        );
        const a = line ? Math.PI / 2 : labelAngle(p, neighbours, centre);
        const reach = r + 13;
        label = (
          <Label
            x={p[0] + Math.cos(a) * reach}
            y={p[1] + Math.sin(a) * reach + 5.5}
            anchor={Math.cos(a) > 0.5 ? "start" : Math.cos(a) < -0.5 ? "end" : "middle"}
          >
            {name}
          </Label>
        );
      }
    }
    return (
      <g key={node.id}>
        {node.group === undefined ? (
          <circle
            cx={p[0]}
            cy={p[1]}
            r={r}
            fill={node.filled ? COLOR.ink : "none"}
            stroke={COLOR.ink}
            strokeWidth={STROKE.outline}
          />
        ) : (
          <StateDot cx={p[0]} cy={p[1]} r={r} outcome={node.group} />
        )}
        {label}
        {node.site && (
          <Label x={p[0]} y={p[1] + r + (inside ? 23 : 50)} anchor="middle" muted>
            {node.site}
          </Label>
        )}
      </g>
    );
  });

  return {
    height,
    content: (
      <>
        {edgeMarks}
        {nodeMarks}
      </>
    ),
  };
}

/**
 * Nodes and edges: a Max-Cut split, a device's coupling graph, the line a walker
 * moves on. Positions, bits and cuts come from the caller; this only draws them.
 */
export function GraphDiagram({
  nodes,
  edges,
  ariaLabel,
  caption,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  ariaLabel: string;
  caption?: ReactNode;
}) {
  const line = nodes.every((n) => n.y === nodes[0].y);
  return (
    <Figure className="not-prose" caption={caption}>
      {/* 220 is for a column of three; a shared grid can be that narrow. */}
      <FigureCanvas
        label={ariaLabel}
        widths={line ? [220, 350, 720] : [220, 340]}
        draw={(frame) => draw(nodes, edges, frame)}
      />
    </Figure>
  );
}
