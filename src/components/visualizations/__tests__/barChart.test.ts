import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { formatPower } from "@/components/figure/scale";
import { BarChart, type BarChartEntry, type BarChartProps } from "../BarChart";

const chart = (props: Partial<BarChartProps> & { bars: BarChartEntry[] }) =>
  renderToStaticMarkup(h(BarChart, { xName: "basis state", yName: "amplitude", ariaLabel: "test", ...props }));

/* The bars of the first drawing (the phone one). */
const rects = (markup: string) =>
  [...markup.split("</svg>")[0].matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="([^"]+)"/g)].map(
    ([, x, y, width, height, fill]) => ({ x: +x, y: +y, width: +width, height: +height, fill }),
  );

const kets = (values: number[]): BarChartEntry[] => values.map((value, i) => ({ label: `|${i.toString(2).padStart(2, "0")}⟩`, value }));

describe("BarChart", () => {
  it("hangs a negative value below the line the positive ones stand on", () => {
    const [up, down] = rects(chart({ bars: kets([0.5, -0.5, 0.5, 0.5]) }));
    expect(down.y).toBeCloseTo(up.y + up.height, 6);
    expect(down.height).toBeCloseTo(up.height, 6);
  });

  it("writes kets of several digits as bit strings, in ink", () => {
    const markup = chart({ bars: kets([0.25, 0.25, 0.25, 0.25]) });
    expect(markup).toContain(">00</tspan>");
    expect(new Set(rects(markup).map((r) => r.fill))).toEqual(new Set(["var(--fig-ink)"]));
  });

  it("colors the two outcomes of one qubit and draws their discs", () => {
    const markup = chart({ bars: [{ label: "|0⟩", value: 0.36 }, { label: "|1⟩", value: 0.64 }], maxValue: 1 });
    const [zero, one] = rects(markup);
    expect([zero.fill, one.fill]).toEqual(["var(--fig-zero)", "var(--fig-one)"]);
    expect(one.height / zero.height).toBeCloseTo(0.64 / 0.36, 6);
    expect(markup.split("</svg>")[0].match(/<circle /g)).toHaveLength(2);
  });

  it("prints probabilities as percentages, on the bars and the axis", () => {
    const markup = chart({ bars: kets([0.5, 0.25, 0.25, 0]), maxValue: 1, percent: true });
    for (const text of ["50%", "25%", "0%", "100%"]) expect(markup).toContain(`>${text}<`);
    expect(markup).not.toContain(">0.50<");
    expect(chart({ bars: kets([1 / 6, 5 / 6, 0, 0]), percent: true })).toContain(">16.7%<");
  });

  it("keeps one scale and one zero line over a set of frames", () => {
    const frames = [kets([0.5, 0.5, 0.5, 0.5]), kets([1, -1, 0, 0])];
    const [first] = rects(chart({ bars: frames[0], all: frames }));
    const [full, hanging] = rects(chart({ bars: frames[1], all: frames }));
    expect(first.height).toBeCloseTo(full.height / 2, 6);
    expect(first.y + first.height).toBeCloseTo(hanging.y, 6);
  });

  it("prints every value that is not zero on a phone, for 8 to 12 bars", () => {
    const peaked = [0.105, 0.237, 0.267, 0.2, 0.113, 0.051, 0.019, 0.006, 0.0002, 0, 0, 0];
    for (const count of [8, 12]) {
      const bars = peaked.slice(0, count).map((value, i) => ({ label: String(i), value, caption: value.toFixed(4) }));
      const phone = chart({ bars }).split("</svg>")[0];
      for (const { value, caption } of bars) if (value) expect(phone).toContain(`>${caption}</text>`);
    }
  });

  it("leaves zeros to the baseline where there are many slots", () => {
    const markup = chart({ bars: Array.from({ length: 32 }, (_, i) => ({ label: String(i), value: i === 11 ? 1 : 0 })) });
    expect(markup).toContain(">1.00</text>");
    expect(markup.split("<table>")[0]).not.toContain(">0.00</text>");
  });

  it("marks a highlighted bar only when some bar is not", () => {
    const paths = (highlights: boolean[]) =>
      chart({ bars: highlights.map((highlight, i) => ({ label: String(i), value: 0.5, highlight })) })
        .split("</svg>")[0]
        .match(/l-6 9h12z/g);
    expect(paths([true, false])).toHaveLength(1);
    expect(paths([true, true])).toBeNull();
  });

  it("writes very large and very small numbers as powers of ten", () => {
    expect([0.01, 0.1295, 3.5e-5, 1024, 2 ** 50].map((v) => formatPower(v))).toEqual([
      "0.0100",
      "0.130",
      "3.50×10⁻⁵",
      "1,024",
      "1.13×10¹⁵",
    ]);
  });

  it("gives long names a row each and prints every number", () => {
    const names = ["classical, exact worst case", "quantum, exact, one query"];
    const markup = chart({ bars: names.map((label, i) => ({ label, value: [129, 1][i] })), yName: "queries" });
    const [long, short] = rects(markup);
    expect(long.width / short.width).toBeCloseTo(129, 0);
    expect(markup).toContain(">129</text>");
    // Again as a table, for screen readers.
    expect(markup).toContain("<td>129</td>");
  });
});
