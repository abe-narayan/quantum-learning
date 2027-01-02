import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { expectedCutSize, qaoaCircuit } from "@/lib/quantum/qaoa";
import { allLikely, cutsOf, landscape, likeliest, OPENING, parseAngles } from "../model";
import { floorTo, narrate, percent } from "../narration";
import { QAOA_GRAPH_PRESETS } from "../presets";
import { QAOAExplorer } from "../QAOAExplorer";

const url = vi.hoisted(() => ({ query: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(url.query) }));

const [EDGE, TRIANGLE, SQUARE] = QAOA_GRAPH_PRESETS;

const probabilities = (preset: typeof EDGE, gamma: number, beta: number) =>
  qaoaCircuit(preset.n, preset.edges, [gamma], [beta]).probabilities();

describe("Max-Cut cuts", () => {
  it("pairs every bit string with its mirror, sorted by edges cut, with chances adding to 1", () => {
    for (const preset of QAOA_GRAPH_PRESETS) {
      const p = probabilities(preset, 0.7, 0.4);
      const cuts = cutsOf(preset, p);
      expect(cuts).toHaveLength(2 ** (preset.n - 1));
      expect(cuts.reduce((sum, cut) => sum + cut.chance, 0)).toBeCloseTo(1, 9);
      expect(cuts.map((cut) => cut.size)).toEqual(cuts.map((cut) => cut.size).sort((a, b) => a - b));
      // The mirror string really is as likely: a bar is twice either one.
      for (const cut of cuts) expect(p[parseInt(cut.mirror, 2)]).toBeCloseTo(cut.chance / 2, 9);
      // The bars average to the readout.
      const average = cuts.reduce((sum, cut) => sum + cut.size * cut.chance, 0);
      expect(average).toBeCloseTo(expectedCutSize(qaoaCircuit(preset.n, preset.edges, [0.7], [0.4]), preset.edges), 9);
    }
  });
});

describe("Max-Cut drawing", () => {
  type Spot = readonly [number, number];
  const turn = (a: Spot, b: Spot, c: Spot) =>
    Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const within = (a: Spot, b: Spot, c: Spot) =>
    [0, 1].every((k) => c[k] >= Math.min(a[k], b[k]) && c[k] <= Math.max(a[k], b[k]));
  const meet = (a: Spot, b: Spot, c: Spot, d: Spot) =>
    (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) ||
    (turn(a, b, c) === 0 && within(a, b, c)) ||
    (turn(a, b, d) === 0 && within(a, b, d)) ||
    (turn(c, d, a) === 0 && within(c, d, a)) ||
    (turn(c, d, b) === 0 && within(c, d, b));

  it("never crosses two edges that share no vertex, whatever the bit string", () => {
    for (const { n, edges, places } of QAOA_GRAPH_PRESETS) {
      for (let index = 0; index < 2 ** n; index += 1) {
        const bits = index.toString(2).padStart(n, "0");
        const at = places.map(([across, away], i): Spot => [across, bits[i] === "0" ? -away : away]);
        for (const [a, b] of edges) {
          for (const [c, d] of edges) {
            if (new Set([a, b, c, d]).size < 4) continue;
            expect(meet(at[a], at[b], at[c], at[d]), `${bits}: ${a}-${b} and ${c}-${d}`).toBe(false);
          }
        }
      }
    }
  });
});

describe("Max-Cut links", () => {
  it("folds an old link's angles onto the map without changing any chance", () => {
    for (const preset of QAOA_GRAPH_PRESETS) {
      for (const [gamma, beta] of [[4.1, 0.3], [5.9, 2.9], [1.2, 2], [6.283, 3.142]]) {
        const folded = parseAngles(String(gamma), String(beta));
        expect(folded.gamma).toBeLessThanOrEqual(Math.PI);
        expect(folded.beta).toBeLessThanOrEqual(Math.PI / 2);
        const before = cutsOf(preset, probabilities(preset, gamma, beta));
        const after = cutsOf(preset, probabilities(preset, folded.gamma, folded.beta));
        after.forEach((cut, i) => expect(cut.chance).toBeCloseTo(before[i].chance, 6));
      }
    }
  });

  it("keeps angles already on the map, and opens at the default for nonsense", () => {
    expect(parseAngles("1.250", "0.400")).toEqual({ gamma: 1.25, beta: 0.4 });
    expect(parseAngles(null, "x")).toEqual(OPENING);
  });
});

describe("Max-Cut map", () => {
  it("reads within 0.01 edges of the circuit everywhere", () => {
    for (const preset of QAOA_GRAPH_PRESETS) {
      const surface = landscape(preset);
      for (let gamma = 0.013; gamma < Math.PI; gamma += 0.21) {
        for (let beta = 0.007; beta < Math.PI / 2; beta += 0.13) {
          const exact = expectedCutSize(qaoaCircuit(preset.n, preset.edges, [gamma], [beta]), preset.edges);
          expect(Math.abs(surface(gamma, beta) - exact)).toBeLessThan(0.01);
        }
      }
    }
  });

  it("does not open on a best angle", () => {
    for (const preset of QAOA_GRAPH_PRESETS) {
      const surface = landscape(preset);
      const top = Math.max(...cutsOf(preset, probabilities(preset, 0, 0)).map((cut) => cut.size));
      expect(surface(OPENING.gamma, OPENING.beta) / top).toBeLessThan(0.9);
    }
  });
});

describe("Max-Cut words", () => {
  const sentence = (preset: typeof EDGE, gamma: number, beta: number) => {
    const cuts = cutsOf(preset, probabilities(preset, gamma, beta));
    return narrate(cuts, likeliest(cuts), preset.edges.length);
  };

  it("draws the graph with the cut the sentence names", () => {
    for (let gamma = 0.05; gamma < Math.PI; gamma += 0.19) {
      url.query = `qaoa_g=square&qaoa_gamma=${gamma.toFixed(2)}&qaoa_beta=0.3`;
      const markup = renderToStaticMarkup(createElement(QAOAExplorer));
      const drawn = /graph with cut ([01]+),/.exec(markup)?.[1];
      const written = /(?:likeliest cut here is|graph shows) ([01]+)/.exec(markup)?.[1];
      expect(drawn, url.query).toBeDefined();
      expect(written, url.query).toBe(drawn);
    }
  });

  it("says when nothing is favored yet", () => {
    expect(sentence(TRIANGLE, 0, 0.3)).toContain("All 8 bit strings are equally likely");
    expect(sentence(TRIANGLE, 0, 0.3)).toContain("1.5");
  });

  it("favors no cut only where all are level", () => {
    expect(allLikely(cutsOf(TRIANGLE, probabilities(TRIANGLE, 0, 0.3)))).toBe(true);
    expect(allLikely(cutsOf(SQUARE, probabilities(SQUARE, 0.8, 0)))).toBe(true);
    expect(allLikely(cutsOf(TRIANGLE, probabilities(TRIANGLE, 0.6, 0.3)))).toBe(false);
  });

  it("does not pick one of three tied triangle cuts as the likeliest", () => {
    expect(sentence(TRIANGLE, 0.6, 0.3)).toMatch(/^Three cuts tie for likeliest at 33% each\. The graph shows 001/);
  });

  it("names a single likeliest cut with its mirror and its edges", () => {
    expect(sentence(SQUARE, 1.1, 1.2)).toContain("0000 or its mirror 1111");
    expect(sentence(SQUARE, 1.1, 1.2)).toContain("It cuts no edges.");
    expect(sentence(EDGE, Math.PI / 2, Math.PI / 8)).toContain("01 or its mirror 10, at 100%. It cuts the edge.");
  });

  it("never prints a near miss as certain, or as the best", () => {
    expect(percent(0.9996)).toBe(">99%");
    expect(percent(0.0004)).toBe("<1%");
    expect(floorTo(99.96, 1)).toBe("99.9");
    expect(floorTo(100, 1)).toBe("100.0");
    expect(floorTo(1.9996, 3)).toBe("1.999");
    // The edge at γ = 1.57, β = 1.18 averages 0.00001 edges cut.
    expect(floorTo(0.00001, 3)).toBe("<0.001");
    expect(floorTo(0, 3)).toBe("0.000");
  });
});
