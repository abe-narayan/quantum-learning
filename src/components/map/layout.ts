/**
 * Where each concept sits in the drawing on /map.
 *
 * A concept's step is the longest chain of prerequisites under it, so it is
 * always drawn lower than everything it needs. A step too wide for one row
 * takes more than one. Every line gets a slot of its own in each row it passes,
 * so it runs between names, never behind one. Lines from the same concept share
 * a slot.
 *
 * Server-only: the page computes this and sends the client the result.
 */
import { CONCEPT_NODES, getPrerequisitePath } from "@/lib/content/concepts";
import { PILLARS } from "@/lib/content/curriculum";

/**
 * x is computed for the narrowest canvas the drawing is shown on (a 1280
 * window with a scrollbar) and stored as a percentage: on a wider canvas the
 * distances only grow and the names do not.
 */
export const CANVAS = 1120;
/** Kept clear at the left for the "Step n" labels. */
export const LABELS = 76;
const NAME = 128;
const ROOT_NAME = 184;
const SLOT = 8;

/** A name, or (with `slot`) the room a line from `id` takes in a row it passes. */
type Item = { id: string; slot: boolean; width: number };

export type ConceptMapLayout = {
  /** Steps from the top, each one or more rows of ids, left to right. */
  steps: string[][][];
  /** Per concept: the center of its name in percent of the canvas, and the
   *  name's width in pixels. */
  names: Record<string, { x: number; width: number }>;
  /** Direct prerequisites, less those a longer route already implies. `skips`
   *  marks the ones that jump two or more steps. `route` is [row, x%] for the
   *  source, every row passed and the target, rows counted across all steps. */
  links: { from: string; to: string; skips: boolean; route: [number, number][] }[];
};

const gap = (a: Item, b: Item) => (a.slot && b.slot ? 4 : a.slot || b.slot ? 8 : 12);
/** Closest the centers of two neighbors may come. */
const apart = (a: Item, b: Item) => (a.width + b.width) / 2 + gap(a, b);
const rowWidth = (row: Item[]) =>
  row.reduce((sum, item, i) => sum + item.width + (i ? gap(row[i - 1], item) : 0), 0);
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

export function layoutConceptMap(): ConceptMapLayout {
  const byId = new Map(CONCEPT_NODES.map((node) => [node.id, node]));
  const ancestors = new Map(
    CONCEPT_NODES.map((node) => [node.id, new Set(getPrerequisitePath(node.id).slice(0, -1).map((a) => a.id))])
  );

  const stepOf = new Map<string, number>();
  const step = (id: string): number => {
    let value = stepOf.get(id);
    if (value === undefined) {
      value = Math.max(-1, ...byId.get(id)!.prerequisiteIds.map(step)) + 1;
      stepOf.set(id, value);
    }
    return value;
  };

  const pairs = CONCEPT_NODES.flatMap((node) =>
    node.prerequisiteIds
      .filter((from) => !node.prerequisiteIds.some((other) => ancestors.get(other)!.has(from)))
      .map((from) => [from, node.id] as const)
  );
  const leadsSomewhere = new Set(pairs.map(([from]) => from));

  const layers: string[][] = [];
  const pillarOrder = PILLARS.map((pillar) => pillar.slug);
  for (const node of [...CONCEPT_NODES].sort(
    (a, b) => pillarOrder.indexOf(a.pillar) - pillarOrder.indexOf(b.pillar)
  )) {
    (layers[step(node.id)] ??= []).push(node.id);
  }

  // Deal the steps into rows, giving a step another row until every row fits.
  const rowsIn = layers.map(() => 1);
  let rows: Item[][];
  let layerOfRow: number[];
  let chains: Item[][];
  for (;;) {
    rows = [];
    layerOfRow = [];
    const placed = new Map<string, { item: Item; row: number }>();
    layers.forEach((layer, depth) => {
      // Names nothing depends on go to the upper row: no line has to get past
      // the row below on their account.
      const sorted = [...layer].sort((a, b) => Number(leadsSomewhere.has(a)) - Number(leadsSomewhere.has(b)));
      const size = Math.ceil(layer.length / rowsIn[depth]);
      for (let part = 0; part < rowsIn[depth]; part++) {
        const ids = new Set(sorted.slice(part * size, (part + 1) * size));
        const row = layer
          .filter((id) => ids.has(id))
          .map((id) => ({ id, slot: false, width: depth === 0 ? ROOT_NAME : NAME }));
        for (const item of row) placed.set(item.id, { item, row: rows.length });
        layerOfRow.push(depth);
        rows.push(row);
      }
    });

    const slots = new Map<string, Item>();
    chains = pairs.map(([from, to]) => {
      const source = placed.get(from)!;
      const target = placed.get(to)!;
      const chain = [source.item];
      for (let row = source.row + 1; row < target.row; row++) {
        const key = `${from}@${row}`;
        let slot = slots.get(key);
        if (!slot) {
          slot = { id: from, slot: true, width: SLOT };
          slots.set(key, slot);
          rows[row].push(slot);
        }
        chain.push(slot);
      }
      chain.push(target.item);
      return chain;
    });

    const over = rows.findIndex((row) => rowWidth(row) > CANVAS - LABELS);
    if (over < 0) break;
    rowsIn[layerOfRow[over]]++;
  }

  // Neighbors one row up and one row down.
  const up = new Map<Item, Set<Item>>();
  const down = new Map<Item, Set<Item>>();
  for (const item of rows.flat()) {
    up.set(item, new Set());
    down.set(item, new Set());
  }
  for (const chain of chains) {
    for (let i = 1; i < chain.length; i++) {
      up.get(chain[i])!.add(chain[i - 1]);
      down.get(chain[i - 1])!.add(chain[i]);
    }
  }

  /** Crossings among the lines between row `r - 1` and row `r`. */
  const crossings = (r: number) => {
    if (r < 1 || r >= rows.length) return 0;
    const above = new Map(rows[r - 1].map((item, i) => [item, i]));
    const segments: [number, number][] = [];
    rows[r].forEach((item, j) => up.get(item)!.forEach((other) => segments.push([above.get(other)!, j])));
    let count = 0;
    for (let i = 0; i < segments.length; i++) {
      for (let j = i + 1; j < segments.length; j++) {
        if ((segments[i][0] - segments[j][0]) * (segments[i][1] - segments[j][1]) < 0) count++;
      }
    }
    return count;
  };
  const allCrossings = () => rows.reduce((sum, _, r) => sum + crossings(r), 0);

  // Order within a row: barycenter sweeps, then swap neighbors while that
  // removes crossings. The best order seen is kept.
  const at = new Map<Item, number>();
  const reindex = () =>
    rows.forEach((row) => row.forEach((item, i) => at.set(item, (i + 0.5) / row.length)));
  reindex();
  let best = rows.map((row) => [...row]);
  let fewest = allCrossings();
  for (let pass = 0; pass < 40; pass++) {
    const near = pass % 2 ? down : up;
    for (const r of pass % 2 ? [...rows.keys()].reverse() : rows.keys()) {
      const key = new Map(
        rows[r].map((item) => {
          const others = [...near.get(item)!];
          return [item, others.length ? mean(others.map((other) => at.get(other)!)) : at.get(item)!];
        })
      );
      rows[r].sort((a, b) => key.get(a)! - key.get(b)!);
      rows[r].forEach((item, i) => at.set(item, (i + 0.5) / rows[r].length));
    }
    for (let again = true, round = 0; again && round < 8; round++) {
      again = false;
      rows.forEach((row, r) => {
        for (let i = 0; i + 1 < row.length; i++) {
          const before = crossings(r) + crossings(r + 1);
          [row[i], row[i + 1]] = [row[i + 1], row[i]];
          if (crossings(r) + crossings(r + 1) < before) again = true;
          else [row[i], row[i + 1]] = [row[i + 1], row[i]];
        }
      });
    }
    reindex();
    const count = allCrossings();
    if (count < fewest) {
      fewest = count;
      best = rows.map((row) => [...row]);
    }
  }
  rows = best;

  const x = new Map<Item, number>();
  for (const row of rows) {
    let center = LABELS + (CANVAS - LABELS - rowWidth(row)) / 2;
    row.forEach((item, i) => {
      center += i ? apart(row[i - 1], item) : item.width / 2;
      x.set(item, center);
    });
  }

  /** Puts each item as near the mean of its neighbors as the spacing allows
   *  (weighted pool adjacent violators). Slots weigh more, so long lines run
   *  straight. */
  function place(row: Item[], near: (item: Item) => Item[]) {
    const offset = [0];
    for (let i = 1; i < row.length; i++) offset.push(offset[i - 1] + apart(row[i - 1], row[i]));
    const blocks: { sum: number; weight: number; count: number }[] = [];
    row.forEach((item, i) => {
      const others = near(item);
      const want = others.length ? mean(others.map((other) => x.get(other)!)) : x.get(item)!;
      const weight = item.slot ? 4 : 1;
      let block = { sum: (want - offset[i]) * weight, weight, count: 1 };
      for (let last = blocks.at(-1); last && last.sum / last.weight > block.sum / block.weight; last = blocks.at(-1)) {
        blocks.pop();
        block = { sum: last.sum + block.sum, weight: last.weight + block.weight, count: last.count + block.count };
      }
      blocks.push(block);
    });
    const low = LABELS + row[0].width / 2;
    const high = CANVAS - row.at(-1)!.width / 2 - offset.at(-1)!;
    let i = 0;
    for (const block of blocks) {
      const start = Math.min(high, Math.max(low, block.sum / block.weight));
      for (let k = 0; k < block.count; k++, i++) x.set(row[i], start + offset[i]);
    }
  }

  for (let pass = 0; pass < 60; pass++) {
    const near =
      pass < 20
        ? (item: Item) => [...(pass % 2 ? down : up).get(item)!]
        : (item: Item) => [...up.get(item)!, ...down.get(item)!];
    for (const row of pass % 2 ? [...rows].reverse() : rows) place(row, near);
  }

  // Center the drawing as a whole in the room beside the step labels.
  const left = Math.min(...[...x].map(([item, center]) => center - item.width / 2));
  const right = Math.max(...[...x].map(([item, center]) => center + item.width / 2));
  const shift = (LABELS + CANVAS - left - right) / 2;
  const percent = (item: Item) => Math.round(((x.get(item)! + shift) / CANVAS) * 100000) / 1000;

  const steps: string[][][] = layers.map(() => []);
  const rowOf = new Map<string, number>();
  const names: ConceptMapLayout["names"] = {};
  rows.forEach((row, r) => {
    const own = row.filter((item) => !item.slot);
    steps[layerOfRow[r]].push(own.map((item) => item.id));
    for (const item of own) {
      rowOf.set(item.id, r);
      names[item.id] = { x: percent(item), width: item.width };
    }
  });

  return {
    steps,
    names,
    links: pairs.map(([from, to], i) => ({
      from,
      to,
      skips: step(to) - step(from) > 2,
      route: chains[i].map((item, k): [number, number] => [rowOf.get(from)! + k, percent(item)]),
    })),
  };
}
