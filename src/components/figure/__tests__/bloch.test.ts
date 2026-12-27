import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { blochStateFromAngles, stateToBlochVector } from "@/lib/quantum/bloch";
import { HADAMARD, PAULI_X, PAULI_Y, PAULI_Z, rotationAboutAxis, S_GATE, T_GATE } from "@/lib/quantum/gates";
import { Bloch, layout, percent, sphere, WIDE } from "../Bloch";
import {
  applyTurn,
  AXES,
  camera,
  dot,
  fromAngles,
  GATE_TURNS,
  keyStep,
  length,
  project,
  rotate,
  snapToNamed,
  toAngles,
  unproject,
  type Turn,
  type Vec3,
} from "../blochGeometry";
import { amplitudeText, angleText, arrowShift, Dial, dialPoint, snapDegrees, wedgePath } from "../Dial";
import { labelWidth } from "../marks";

const near = (actual: Vec3, expected: Vec3) =>
  expected.forEach((value, i) => expect(actual[i]).toBeCloseTo(value, 10));

const SOME_STATES: Vec3[] = [
  [0, 0, 1],
  [0, 0, -1],
  [1, 0, 0],
  [0, 1, 0],
  fromAngles(1, 0.4),
  fromAngles(2.3, 3.7),
  fromAngles(0.2, 5.9),
];

describe("the camera", () => {
  const cam = camera(30, 18);
  const at = (v: Vec3) => project(v, cam);

  it("is a right-handed, orthonormal frame", () => {
    for (const a of [cam.right, cam.up, cam.toward]) expect(length(a)).toBeCloseTo(1, 12);
    expect(dot(cam.right, cam.up)).toBeCloseTo(0, 12);
    expect(dot(cam.right, cam.toward)).toBeCloseTo(0, 12);
    const [[a, b, c], [d, e, f]] = [cam.right, cam.up];
    near([b * f - c * e, c * d - a * f, a * e - b * d], cam.toward);
  });

  it("puts |0⟩ at the top and |1⟩ at the bottom", () => {
    expect(at([0, 0, 1]).x).toBeCloseTo(0, 12);
    expect(at([0, 0, 1]).y).toBeCloseTo(-Math.cos(Math.PI / 10), 12);
    expect(at([0, 0, -1]).x).toBeCloseTo(0, 12);
    expect(at([0, 0, -1]).y).toBeCloseTo(Math.cos(Math.PI / 10), 12);
  });

  it("puts |+⟩ front left and |+i⟩ front right, both below the centre", () => {
    const plus = at(AXES.x);
    expect(plus.x).toBeCloseTo(-0.5, 12);
    expect(plus.y).toBeGreaterThan(0);
    expect(plus.depth).toBeGreaterThan(0);
    const plusI = at(AXES.y);
    expect(plusI.x).toBeCloseTo(Math.sqrt(3) / 2, 12);
    expect(plusI.y).toBeGreaterThan(0);
    expect(plusI.depth).toBeGreaterThan(0);
    expect(at([-1, 0, 0]).depth).toBeLessThan(0);
    expect(at([0, -1, 0]).depth).toBeLessThan(0);
  });

  it("is undone by unproject on both hemispheres", () => {
    for (const view of [camera(30, 18), camera(-70, 55), camera(200, -30)]) {
      for (let theta = 0.05; theta < Math.PI; theta += 0.19) {
        for (let phi = 0; phi < 2 * Math.PI; phi += 0.23) {
          const v = fromAngles(theta, phi);
          const p = project(v, view);
          near(unproject(p.x, p.y, p.depth < 0 ? -1 : 1, view), v);
        }
      }
    }
  });

  it("carries a drag past the rim round to the far side", () => {
    const inside = unproject(0.9, 0, 1, cam);
    const outside = unproject(1.1, 0, 1, cam);
    expect(dot(inside, cam.toward)).toBeGreaterThan(0);
    expect(dot(outside, cam.toward)).toBeLessThan(0);
    expect(project(outside, cam).x).toBeCloseTo(0.9, 10);
    expect(length(unproject(5, 5, 1, cam))).toBeCloseTo(1, 12);
  });
});

describe("turns", () => {
  it("follow the right-hand rule about x, y and z", () => {
    near(rotate([0, 0, 1], AXES.x, Math.PI / 2), [0, -1, 0]);
    near(rotate([0, 0, 1], AXES.y, Math.PI / 2), [1, 0, 0]);
    near(rotate([1, 0, 0], AXES.z, Math.PI / 2), [0, 1, 0]);
    near(rotate([0, 0, 1], AXES.x, -Math.PI / 2), [0, 1, 0]);
  });

  it("make H a half turn that swaps z with x and flips y", () => {
    const { axis, angle } = GATE_TURNS.H;
    near(rotate([0, 0, 1], axis, angle), [1, 0, 0]);
    near(rotate([1, 0, 0], axis, angle), [0, 0, 1]);
    near(rotate([0, 1, 0], axis, angle), [0, -1, 0]);
    // Halfway it is on the −y side: the right-hand way round.
    near(rotate([0, 0, 1], axis, angle / 2), [0.5, -Math.SQRT1_2, 0.5]);
  });

  it("agree with the gate matrices", () => {
    const matrices = { X: PAULI_X, Y: PAULI_Y, Z: PAULI_Z, H: HADAMARD, S: S_GATE, T: T_GATE };
    const cases = [
      ...Object.entries(matrices).map(([name, matrix]) => ({ ...GATE_TURNS[name as keyof typeof matrices], matrix })),
      ...[0.3, Math.PI / 2, -2.1, 4].flatMap((angle) =>
        Object.values(AXES).map((axis) => ({
          axis,
          angle,
          matrix: rotationAboutAxis({ x: axis[0], y: axis[1], z: axis[2] }, angle),
        })),
      ),
    ];
    for (const { axis, angle, matrix } of cases) {
      for (const state of SOME_STATES) {
        const { theta, phi } = toAngles(state);
        const amplitudes = blochStateFromAngles({ theta, phi }).applyMatrix(matrix);
        const expected = stateToBlochVector(amplitudes);
        near(rotate(state, axis, angle), [expected.x, expected.y, expected.z]);
      }
    }
  });
});

describe("the handle", () => {
  it("moves θ with up and down and φ with left and right", () => {
    const from = fromAngles(Math.PI / 3, Math.PI / 4);
    const angles = (key: string, shift = false) => {
      const { theta, phi } = toAngles(keyStep(from, key, shift, 0)!.state);
      return [Math.round((theta * 180) / Math.PI), Math.round((phi * 180) / Math.PI)];
    };
    expect(angles("ArrowUp")).toEqual([55, 45]);
    expect(angles("ArrowDown")).toEqual([65, 45]);
    expect(angles("ArrowRight")).toEqual([60, 50]);
    expect(angles("ArrowLeft", true)).toEqual([60, 44]);
    expect(keyStep(from, "a", false, 0)).toBeNull();
    expect(keyStep(from, "toString", false, 0)).toBeNull();
  });

  it("stops at the poles and remembers φ there", () => {
    const up = keyStep(fromAngles(0.03, 2), "ArrowUp", false, 2)!;
    near(up.state, [0, 0, 1]);
    const down = keyStep(up.state, "ArrowDown", false, up.phi)!;
    expect(toAngles(down.state).phi).toBeCloseTo(2, 10);
  });

  it("keeps the length of a mixed state", () => {
    expect(length(keyStep(fromAngles(1, 1, 0.4), "ArrowDown", false, 0)!.state)).toBeCloseTo(0.4, 12);
  });

  it("snaps a near miss to a named state", () => {
    expect(snapToNamed(fromAngles(0.05, 1))).toEqual([0, 0, 1]);
    expect(snapToNamed(fromAngles(1.54, 3.1))).toEqual([-1, 0, 0]);
    const free = fromAngles(1, 1);
    expect(snapToNamed(free)).toBe(free);
  });
});

const html = (props: Parameters<typeof Bloch>[0]) => renderToStaticMarkup(createElement(Bloch, props));

describe("Bloch", () => {
  it("renders complete on the server, with a sentence that says what it shows", () => {
    const out = html({ state: fromAngles(Math.PI / 3, Math.PI / 4), chances: true });
    expect(out.match(/<svg/g)).toHaveLength(2);
    expect(out).toContain("60 degrees from |0⟩ and 45 degrees around z");
    expect(out).toContain("75%");
    expect(out).toContain('role="img"');
    expect(out).not.toContain('role="slider"');
  });

  it("has a slider handle when it can be moved", () => {
    const out = html({ state: [1, 0, 0], onChange: () => {} });
    expect(out).toContain('role="group"');
    expect(out).toContain('role="slider"');
    expect(out).toContain('aria-valuenow="90"');
    expect(out).toContain("90 degrees from 0, 0 degrees around z, chance of 0 50%");
  });

  it("draws no arrow for the completely mixed state", () => {
    const out = html({ state: [0, 0, 0], onChange: () => {}, angles: true, latitude: true });
    expect(out).toContain("completely mixed");
    expect(out).not.toContain('role="slider"');
    expect(out).not.toContain("NaN");
  });

  it("names the axis of a tilted turn", () => {
    const from: Vec3 = [0, 0, 1];
    const out = html({ state: [1, 0, 0], turns: [{ from, ...GATE_TURNS.H }] });
    expect(out).toContain("axis of H");
    expect(out).toContain("a turn of 180 degrees about the axis of H");
    expect(out).not.toContain("NaN");
  });

  it("fits a phone", () => {
    for (const width of [280, 350, 460]) {
      const { cx, R } = layout(width);
      expect(cx - 1.13 * R).toBeGreaterThanOrEqual(20);
      expect(cx + 1.13 * R).toBeLessThanOrEqual(width - 20);
    }
  });

  it("has one height on each side of the threshold, so hydration moves nothing", () => {
    const heights = (from: number, to: number) =>
      new Set(Array.from({ length: to - from + 1 }, (_, i) => layout(from + i).height));
    expect(heights(350, WIDE - 1).size).toBe(1);
    expect([...heights(WIDE, 1000)]).toEqual([layout(WIDE).height]);
    expect(layout(WIDE).R).toBeGreaterThan(layout(WIDE - 1).R);
  });

  it("cuts nothing off however far the view is tilted, and keeps the sphere in place", () => {
    for (const width of [230, 290, 350, WIDE]) {
      const still = new Set<string>();
      for (let elevation = -80; elevation <= 80; elevation += 10) {
        for (let azimuth = -180; azimuth < 180; azimuth += 15) {
          const view = { azimuth, elevation };
          const s = sphere({ width }, { state: [1, 0, 0], chances: true, view }, true);
          const drawn = renderToStaticMarkup(createElement("svg", null, s.drawing));
          // The outline, every line as drawn, and every label.
          const lines = [...drawn.matchAll(/ y[12]="([-\d.]+)"/g)].map((m) => Number(m[1]));
          expect(lines.length).toBeGreaterThan(0);
          const ys = [s.cy - s.R, s.cy + s.R, ...lines, ...s.labels.flatMap(({ box }) => [box[1], box[3]])];
          expect(Math.min(...ys), `${width} ${azimuth} ${elevation}`).toBeGreaterThanOrEqual(0);
          expect(Math.max(...ys), `${width} ${azimuth} ${elevation}`).toBeLessThanOrEqual(s.height);
          expect(s.height).toBe(Math.round(2.26 * s.R + 84));
          still.add(`${s.cy} ${s.height}`);
        }
      }
      expect(still.size, `${width}`).toBe(1);
    }
  });

  it("gives the direction of a turn about a negative axis its sign", () => {
    const turn = { axis: [-1, 0, 0] as Vec3, angle: Math.PI / 2 };
    const out = html({ ...applyTurn([0, 0, 1], turn) });
    expect(out).toContain("a turn of minus 90 degrees about the x axis");
  });

  it("draws every turn axis thin and names it", () => {
    const out = html({ ...applyTurn([0, 0, 1], { axis: AXES.x, angle: 1, name: "Rx" }) });
    expect(out).toContain("axis of Rx");
    expect(out).not.toContain('stroke-width="1.75" opacity');
    expect(html({ ...applyTurn([0, 0, 1], { axis: AXES.y, angle: 1 }) })).toContain("turn axis");
  });

  it("never rounds a small chance to nothing", () => {
    expect([0, 0.001, 0.754, 0.999, 1].map(percent)).toEqual(["0%", "under 1%", "75%", "over 99%", "100%"]);
  });
});

describe("where the labels of the sphere go", () => {
  /* Every state on a 5 degree grid, as the explorer draws it: label boxes stay
     on the sheet and off the arrow, the handle and each other. */
  const faults = (width: number, state: Vec3, turns: Turn[] = []) => {
    const options = { state, turns, angles: true, latitude: true, chances: true, tipLabel: "|ψ⟩" };
    const { labels, height, cx, cy, tip, r } = sphere({ width }, options, true);
    const out: string[] = [];
    for (const [i, { text, box }] of labels.entries()) {
      const [x0, y0, x1, y1] = box;
      const inside = (x: number, y: number) => x > x0 && x < x1 && y > y0 && y < y1;
      if (x0 < 0 || y0 < 0 || x1 > width || y1 > height) out.push(`${text} off the sheet`);
      if (r >= 0.005) {
        for (let k = 0; k <= 200; k++) {
          if (inside(cx + ((tip.x - cx) * k) / 200, cy + ((tip.y - cy) * k) / 200)) {
            out.push(`${text} on the arrow`);
            break;
          }
        }
        if (x0 < tip.x + 22 && x1 > tip.x - 22 && y0 < tip.y + 22 && y1 > tip.y - 22) out.push(`${text} under the handle`);
      }
      for (const other of labels.slice(i + 1)) {
        const [a, b, c, d] = other.box;
        if (x0 < c && x1 > a && y0 < d && y1 > b) out.push(`${text} on ${other.text}`);
      }
    }
    return out;
  };

  it.each([350, WIDE])("is clear for every state at %ipx", (width) => {
    const bad: string[] = [];
    for (let theta = 0; theta <= 180; theta += 5) {
      for (let phi = 0; phi < 360; phi += 5) {
        const state = fromAngles((theta * Math.PI) / 180, (phi * Math.PI) / 180);
        for (const fault of faults(width, state)) bad.push(`θ ${theta} φ ${phi}: ${fault}`);
      }
    }
    expect({ count: bad.length, first: bad.slice(0, 40) }).toEqual({ count: 0, first: [] });
  }, 120_000);

  it.each([350, WIDE])("is clear after each gate at %ipx", (width) => {
    const bad: string[] = [];
    for (const [gate, turn] of Object.entries(GATE_TURNS)) {
      for (let theta = 0; theta <= 180; theta += 30) {
        for (let phi = 0; phi < 360; phi += 30) {
          const { state, turns } = applyTurn(fromAngles((theta * Math.PI) / 180, (phi * Math.PI) / 180), turn);
          for (const fault of faults(width, state, turns)) bad.push(`${gate} θ ${theta} φ ${phi}: ${fault}`);
        }
      }
    }
    expect({ count: bad.length, first: bad.slice(0, 40) }).toEqual({ count: 0, first: [] });
  }, 120_000);
});

describe("the names of the angle and of the arrow", () => {
  it.each([350, WIDE])("stay with what they name at %ipx", (width) => {
    const unnamed: string[] = [];
    let farthest = 0;
    let shown = 0;
    for (let theta = 20; theta <= 160; theta += 10) {
      for (let phi = 10; phi <= 350; phi += 10) {
        for (const size of [1, 0.5]) {
          const state = fromAngles((theta * Math.PI) / 180, (phi * Math.PI) / 180, size);
          const { labels, tip } = sphere({ width }, { state, angles: true, chances: true, tipLabel: "|ψ⟩" }, false);
          const found = (name: string) => labels.find(({ text }) => text === name);
          // The arc is drawn wherever the arrow is far enough from the z axis.
          if (Math.hypot(state[0], state[1]) > 0.12 && !found("φ")) unnamed.push(`θ ${theta} φ ${phi} r ${size}`);
          const [x0, y0, x1, y1] = found("|ψ⟩")!.box;
          shown += 1;
          if (Math.hypot((x0 + x1) / 2 - tip.x, (y0 + y1) / 2 - tip.y) <= 40) farthest += 1;
        }
      }
    }
    expect(unnamed).toEqual([]);
    expect(farthest / shown).toBeGreaterThan(0.95);
  });
});

describe("Dial", () => {
  it("keeps the rim labels 8px clear of the handle wherever a drag snaps", () => {
    for (const angle of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      const amplitude = { re: 0.5 * Math.cos(angle), im: 0.5 * Math.sin(angle) };
      const out = renderToStaticMarkup(createElement(Dial, { amplitude, angleLabels: true, onChange: () => {} }));
      const [, hx, hy] = /cx="([\d.]+)" cy="([\d.]+)" r="8"/.exec(out)!.map(Number);
      const labels = [...out.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)<\/text>/g)];
      expect(labels).toHaveLength(4);
      for (const [, x, y, text] of labels) {
        const halfWidth = labelWidth(text) / 2;
        // Baseline to centre is 5.5; a line of 16px figures is 12 tall.
        const dx = Math.max(0, Math.abs(Number(x) - hx) - halfWidth);
        const dy = Math.max(0, Math.abs(Number(y) - 5.5 - hy) - 6);
        expect(Math.hypot(dx, dy) - 9, text).toBeGreaterThanOrEqual(8);
      }
    }
  });

  it("sets two arrows apart only when one would hide the other", () => {
    expect(arrowShift(70, 0)).toEqual([0, 0]);
    expect(arrowShift(0, 0)[1]).toBe(-5);
    expect(arrowShift(355, 0)[1]).toBeCloseTo(5, 0);
  });

  it("measures angles counterclockwise from the right", () => {
    expect(dialPoint(100, 100, 50, { re: 0, im: 1 })).toEqual([100, 50]);
    expect(dialPoint(100, 100, 50, { re: -0.5, im: 0 })).toEqual([75, 100]);
    // Sweep flag 0 is counterclockwise on screen; the large arc starts past π.
    expect(wedgePath(100, 100, 30, Math.PI / 2)).toBe("M100 100L130 100A30 30 0 0 0 100 70Z");
    expect(wedgePath(100, 100, 30, (3 * Math.PI) / 2)).toBe("M100 100L130 100A30 30 0 1 0 100 130Z");
    expect(wedgePath(100, 100, 30, 0)).toBe("");
  });

  it("prints values and angles", () => {
    expect(amplitudeText({ re: Math.sqrt(3) / 2, im: 0 })).toBe("0.87");
    expect(amplitudeText({ re: 0, im: -0.5 })).toBe("−0.50i");
    expect(amplitudeText({ re: 0.354, im: -0.354 })).toBe("0.35 − 0.35i");
    expect(amplitudeText({ re: -0.001, im: 0 })).toBe("0.00");
    expect(angleText(Math.PI / 2)).toBe("π/2");
    expect(angleText((70 * Math.PI) / 180)).toBe("70°");
    expect([2, 88, 94, 100, 358].map(snapDegrees)).toEqual([0, 90, 90, 100, 360]);
  });

  it("says its value, and is a slider only when it can be turned", () => {
    const amplitude = { re: 0, im: 0.5 };
    const still = renderToStaticMarkup(createElement(Dial, { amplitude, ket: "1", readout: true }));
    expect(still).toContain("Amplitude of |1⟩: 0.50i, size 0.50, angle π/2.");
    expect(still).not.toContain('role="slider"');
    const turning = renderToStaticMarkup(createElement(Dial, { amplitude, onChange: () => {} }));
    expect(turning).toContain('aria-valuenow="90"');
  });
});
