import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Segmented, Slider } from "../controls";
import { FigureCanvas, type Frame } from "../FigureCanvas";
import { arrowHeadPoints } from "../marks";
import { formatTick, linearScale, niceTicks } from "../scale";
import { parseTex } from "../tex";

describe("linearScale", () => {
  it("maps and inverts, with a falling range as on a y axis", () => {
    const y = linearScale([0, 8], [300, 20]);
    expect(y(0)).toBe(300);
    expect(y(8)).toBe(20);
    expect(y.invert(y(3))).toBeCloseTo(3, 12);
  });
});

describe("niceTicks", () => {
  it("gives round values", () => {
    expect(niceTicks(0, 8)).toEqual([0, 2, 4, 6, 8]);
    expect(niceTicks(0, 1)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(niceTicks(-30, 30)).toEqual([-20, 0, 20]);
    expect(niceTicks(0, 0.3)).toEqual([0, 0.1, 0.2, 0.3]);
  });

  it("gives three to five ticks, inside the range, for any span", () => {
    for (const lo of [-47.3, -1, 0, 0.002, 13]) {
      for (let span = 0.013; span < 5000; span *= 1.17) {
        const ticks = niceTicks(lo, lo + span);
        expect(ticks.length, `${lo} + ${span}`).toBeGreaterThanOrEqual(3);
        expect(ticks.length, `${lo} + ${span}`).toBeLessThanOrEqual(5);
        expect(ticks[0]).toBeGreaterThanOrEqual(lo - span * 1e-6);
        expect(ticks[ticks.length - 1]).toBeLessThanOrEqual(lo + span * (1 + 1e-6));
      }
    }
  });

  it("steps in fractions of π", () => {
    expect(niceTicks(0, Math.PI, Math.PI).map(formatTick)).toEqual(["0", "π/4", "π/2", "3π/4", "π"]);
    expect(niceTicks(-Math.PI, Math.PI, Math.PI).map(formatTick)).toEqual(["−π", "−π/2", "0", "π/2", "π"]);
  });
});

describe("formatTick", () => {
  it("prints a true minus sign, a plain zero and π", () => {
    expect(formatTick(-2.5)).toBe("−2.5");
    expect(formatTick(-0)).toBe("0");
    expect(formatTick(0.1 + 0.2)).toBe("0.3");
    expect(formatTick(2 * Math.PI)).toBe("2π");
    expect(formatTick((-3 * Math.PI) / 2)).toBe("−3π/2");
    expect(formatTick(3.14)).toBe("3.14");
  });
});

describe("parseTex", () => {
  const show = (source: string) =>
    parseTex(source).map((r) => [r.text, r.italic ? "i" : "u", r.shift === 0 ? "base" : r.shift > 0 ? "sub" : "sup"]);

  it("slants letters and leaves brackets and digits upright", () => {
    expect(show("|ψ⟩")).toEqual([
      ["|", "u", "base"],
      ["ψ", "i", "base"],
      ["⟩", "u", "base"],
    ]);
  });

  it("reads single and braced scripts", () => {
    expect(show("V_0")).toEqual([
      ["V", "i", "base"],
      ["0", "u", "sub"],
    ]);
    expect(show("E_n")).toEqual([
      ["E", "i", "base"],
      ["n", "i", "sub"],
    ]);
    expect(show("e^{iθ}")).toEqual([
      ["e", "i", "base"],
      ["iθ", "i", "sup"],
    ]);
    expect(show("x^2=1")).toEqual([
      ["x", "i", "base"],
      ["2", "u", "sup"],
      ["=1", "u", "base"],
    ]);
  });

  it("keeps a combining mark with its letter", () => {
    expect(show("p̂")).toEqual([["p̂", "i", "base"]]);
  });

  it("sets function names, capital Greek and the minus sign upright", () => {
    expect(show("sin x - Δ")).toEqual([
      ["sin ", "u", "base"],
      ["x", "i", "base"],
      [" − Δ", "u", "base"],
    ]);
  });

  it("shrinks nested scripts again and survives a dangling script mark", () => {
    const [, first, second] = parseTex("e^{x^2}");
    expect(second.scale).toBeLessThan(first.scale);
    expect(second.shift).toBeLessThan(first.shift);
    expect(show("x_")).toEqual([["x", "i", "base"]]);
  });
});

describe("arrowHeadPoints", () => {
  it("puts the tip on the endpoint, 11 long and 6 wide", () => {
    for (const tip of [
      [100, 0],
      [0, -40],
      [30, 40],
    ] as const) {
      const head = arrowHeadPoints([0, 0], tip)!;
      expect(head.tip).toEqual(tip);
      expect(Math.hypot(head.tip[0] - head.base[0], head.tip[1] - head.base[1])).toBeCloseTo(11, 1);
      expect(Math.hypot(head.left[0] - head.right[0], head.left[1] - head.right[1])).toBeCloseTo(6, 1);
    }
  });

  it("draws nothing for a zero-length arrow", () => {
    expect(arrowHeadPoints([5, 5], [5, 5])).toBeNull();
  });
});

describe("FigureCanvas on the server", () => {
  it("renders the phone, tablet and wide drawings at true size, with distinct ids", () => {
    const frames: Frame[] = [];
    const html = renderToStaticMarkup(
      createElement(FigureCanvas, {
        label: "Two spots",
        draw: (frame: Frame) => {
          frames.push(frame);
          return { height: 100, content: createElement("clipPath", { id: `${frame.id}-clip` }) };
        },
      }),
    );
    expect(frames.map((f) => [f.width, f.narrow])).toEqual([
      [350, true],
      [600, false],
      [900, false],
    ]);
    expect(new Set(frames.map((f) => f.id)).size).toBe(3);
    expect(html).toContain('viewBox="0 0 350 100"');
    expect(html).toContain('viewBox="0 0 600 100"');
    expect(html).toContain('viewBox="0 0 900 100"');
    expect(html.match(/aria-label="Two spots"/g)).toHaveLength(3);
  });

  it("needs no tablet drawing when the wide one starts under 600", () => {
    const widths: number[] = [];
    renderToStaticMarkup(
      createElement(FigureCanvas, {
        label: "Sphere",
        widths: [350, 460],
        wideFrom: 460,
        draw: (frame: Frame) => {
          widths.push(frame.width);
          return { height: 100, content: null };
        },
      }),
    );
    expect(widths).toEqual([350, 460]);
  });
});

describe("controls", () => {
  it("prints the ends of a slider the way it prints the value", () => {
    const html = renderToStaticMarkup(
      createElement(Slider, {
        label: "Dots",
        value: 500,
        min: 100,
        max: 20000,
        step: 100,
        format: (v: number) => v.toLocaleString("en-US"),
        onChange: () => {},
      }),
    );
    expect(html).toContain("<span>100</span><span>20,000</span>");
  });

  it("widens an odd last choice only in its own two columns", () => {
    const options = ["a", "b", "c", "d", "e"].map((value) => ({ value, label: value }));
    const group = (className?: string) =>
      renderToStaticMarkup(createElement(Segmented, { label: "Which", options, value: "a", onChange: () => {}, className }));
    expect(group()).toContain("col-span-2");
    expect(group("grid-cols-5")).not.toContain("col-span-2");
  });
});
