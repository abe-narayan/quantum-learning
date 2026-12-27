/* `createElement` rather than JSX: vitest only parses JSX in .tsx, and its `include` is `*.test.ts`. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OrbitalShapePlot } from "../../../visualizations/OrbitalShapePlot";
import { OrbitalDensityCloud } from "../../../visualizations/OrbitalDensityCloud";
import { HydrogenOrbitalExplorer } from "../HydrogenOrbitalExplorer";
import { OrbitalPicker } from "../OrbitalPicker";
import { RadialProbabilityPlot } from "../RadialProbabilityPlot";
import { orbitalById } from "../hydrogen";

const NS: [number, number][] = [
  [1, 0],
  [2, 0],
  [2, 1],
  [3, 0],
  [3, 1],
  [3, 2],
];

describe("server render of the explorer", () => {
  const html = renderToStaticMarkup(createElement(HydrogenOrbitalExplorer, {}));

  it("offers the six (n, l) in a table and the three orientations of 2p, with 2p_z chosen", () => {
    expect(html.match(/aria-pressed="/g)).toHaveLength(6);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html.match(/role="radio"/g)).toHaveLength(3);
  });

  it("names the orbital, its nodes and where each sign is, on the picture", () => {
    expect(html).toMatch(/<canvas[^>]*role="img"[^>]*aria-label="[^"]*2p z orbital, which has 0 radial and 1 angular nodes/);
    expect(html).toMatch(/<canvas[^>]*aria-label="[^"]*positive toward \+z and negative toward −z/);
  });

  it("prints the three readouts", () => {
    const text = html.replace(/<[^>]+>/g, " ");
    for (const value of ["−3.40 eV", "0 radial, 1 angular", "4.00 a₀"]) expect(text).toContain(value);
  });
});

describe("orbital picker", () => {
  it.each([
    ["3px", 3],
    ["3dxy", 5],
  ])("offers every orientation of the subshell of %s", (id, count) => {
    const html = renderToStaticMarkup(createElement(OrbitalPicker, { orbital: orbitalById(id), onSelect: () => {} }));
    expect(html.match(/role="radio"/g)).toHaveLength(count);
    expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
  });

  it("states m for an s orbital instead of offering a choice of one", () => {
    const html = renderToStaticMarkup(createElement(OrbitalPicker, { orbital: orbitalById("2s"), onSelect: () => {} }));
    expect(html).not.toMatch(/role="radio/);
    expect(html.replace(/<[^>]+>/g, "")).toContain("m = 0, a sphere");
  });
});

describe("radial plot", () => {
  it.each(NS)("draws finite coordinates and marks every node for n=%i, l=%i", (n, l) => {
    const html = renderToStaticMarkup(
      createElement(RadialProbabilityPlot, {
        n,
        l,
        radius: 1,
        shell: { r: 1, half: 0.5 },
        share: "10%",
        step: 0.1,
        radiusText: "r = 1.0 a₀",
        onRadius: () => {},
        label: "plot",
      })
    );
    expect(html).not.toMatch(/NaN|Infinity/);
    // The server draws the plot at its narrowest and its widest.
    const drawings = html.split(/(?=<svg class="fc)/).slice(1);
    expect(drawings).toHaveLength(2);
    for (const drawing of drawings) {
      // One open ring on the axis per radial node, and the dot at the peak and the knob.
      expect(drawing.match(/<circle[^>]*r="4"/g)).toHaveLength(n - l - 1 + 1);
      // With nodes, the sign of R over each hump, positive first; without, none.
      const signs = [...drawing.matchAll(/data-sign="(.)"/g)].map((match) => match[1]).join("");
      expect(signs).toBe(n - l - 1 === 0 ? "" : "+−+".slice(0, n - l));
    }
  });
});

describe("the two lesson figures", () => {
  it("draws 900 finite dots for each of 1s, 2s and 2p", () => {
    const html = renderToStaticMarkup(createElement(OrbitalDensityCloud, { ariaLabel: "clouds" }));
    expect(html).not.toMatch(/NaN/);
    const paths = [...html.matchAll(/ d="([^"]+)"/g)].map((match) => match[1]);
    expect(paths).toHaveLength(3);
    for (const d of paths) expect(d.match(/h0/g)).toHaveLength(900);
  });

  it("draws the six angular shapes up to l = 2", () => {
    const html = renderToStaticMarkup(createElement(OrbitalShapePlot, { ariaLabel: "shapes" }));
    expect(html).not.toMatch(/NaN/);
    expect(html.match(/<svg/g)).toHaveLength(6);
  });
});
