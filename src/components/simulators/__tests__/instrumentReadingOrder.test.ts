/* A raw `createElement` harness rather than JSX: vitest's `include` here is
   `src/**\/*.test.ts`, and `.ts` files are not parsed for JSX. Same harness as
   `src/components/mdx/__tests__/Term.test.ts`. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SimulatorFrame, type SimulatorFrameProps } from "../shared/SimulatorFrame";

/**
 * ============================================================
 * The order a reader meets an instrument in
 * ============================================================
 * DOM order is the order a phone scrolls and a screen reader walks: see the
 * picture, act on it, set it up, then read about it. The share button is never
 * the first control a reader reaches.
 *
 * `SimulatorFrame` fixes that order itself, for every simulator.
 */

const SIM_DIR = path.resolve(__dirname, "..");

function source(relative: string): string {
  return readFileSync(path.join(SIM_DIR, relative), "utf8");
}

describe("SimulatorFrame: one order", () => {
  const props: SimulatorFrameProps = {
    label: "test",
    picture: "PICTURE_MARKER",
    setups: "SETUPS_MARKER",
    sliders: "SLIDERS_MARKER",
    readouts: "READOUTS_MARKER",
    action: { label: "ACTION_MARKER", onClick: () => {} },
    step: { onClick: () => {} },
    time: { value: 1, max: 10, text: "TIME_MARKER", onChange: () => {} },
    speed: { value: 1, onChange: () => {} },
    onReset: () => {},
    link: { copied: false, copy: () => {} },
    sentence: "SENTENCE_MARKER",
    units: "UNITS_MARKER",
  };
  const html = renderToStaticMarkup(createElement(SimulatorFrame, props));

  it("runs picture, strip, controls, notes, with Copy link last in the strip", () => {
    const order = [
      "PICTURE_MARKER",
      "ACTION_MARKER",
      ">Step<",
      "TIME_MARKER",
      "Speed 1",
      ">Reset<",
      ">Copy link<",
      "SETUPS_MARKER",
      "SLIDERS_MARKER",
      "READOUTS_MARKER",
      "SENTENCE_MARKER",
      "UNITS_MARKER",
    ];
    const positions = order.map((marker) => html.indexOf(marker));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("names the time slider and says its value in words", () => {
    const slider = html.match(/<input[^>]*type="range"[^>]*>/)?.[0];
    expect(slider).toContain('aria-label="Time"');
    expect(slider).toContain('aria-valuetext="TIME_MARKER"');
  });
});

function tsxFilesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...tsxFilesUnder(full));
    else if (entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

describe("the share button is never the first control a reader can reach", () => {
  it("is drawn by the frame alone, which puts it last", () => {
    const own = tsxFilesUnder(SIM_DIR)
      .map((file) => path.relative(SIM_DIR, file).replace(/\\/g, "/"))
      .filter((file) => !file.startsWith("shared/") && source(file).includes('"Copy link"'));
    expect(own).toEqual([]);
  });
});

/**
 * ============================================================
 * Range inputs
 * ============================================================
 * The simulators get a slider from the figure kit's `Slider`, which carries the
 * label, the limits and `aria-valuetext`. A slider hand-rolled beside them is the obvious way to
 * lose those. The one other range input is the frame's time slider, checked
 * above. All of them take their 44px touch height from globals.css.
 */

/** Every `<input …>` element in a source file, as its own raw text. */
function inputElements(text: string): string[] {
  return [...text.matchAll(/<input\b[\s\S]*?\/>/g)].map((m) => m[0]);
}

describe("range inputs", () => {
  it("appear in the simulators only in the frame", () => {
    const offenders = tsxFilesUnder(SIM_DIR)
      .map((file) => path.relative(SIM_DIR, file).replace(/\\/g, "/"))
      .filter((file) => file !== "shared/SimulatorFrame.tsx")
      .filter((file) => inputElements(source(file)).some((el) => el.includes('type="range"')));

    expect(offenders, "use Slider from components/figure/controls instead").toEqual([]);
  });

  it("are at least 44px tall on a touch screen", () => {
    const css = readFileSync(path.resolve(SIM_DIR, "../../app/globals.css"), "utf8");
    expect(css).toMatch(/@media \(pointer: coarse\) \{\s*input\[type="range"\] \{\s*height: 44px;/);
  });

  it("carry an accessible name, and no shorter height, wherever a visualization hand-rolls one", () => {
    const visualizations = path.resolve(SIM_DIR, "..", "visualizations");
    const offenders: string[] = [];

    for (const file of tsxFilesUnder(visualizations)) {
      const text = readFileSync(file, "utf8");
      for (const element of inputElements(text)) {
        if (!element.includes('type="range"')) continue;
        // A `<label htmlFor>` counts.
        const id = element.match(/\bid=\{([^}]+)\}/)?.[1];
        const named =
          element.includes("aria-label") ||
          element.includes("aria-labelledby") ||
          (id !== undefined && text.includes(`htmlFor={${id}}`));
        // A height utility beats the 44px that globals.css gives touch screens,
        // so one under `h-11` (44px) shrinks the target.
        const short = /(?<![-\w])h-(?:[0-9]|10)(?![-\w.])/.test(element);
        if (short || !named) {
          offenders.push(`${path.relative(visualizations, file)} (shorter than 44px: ${short}, named: ${named})`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
