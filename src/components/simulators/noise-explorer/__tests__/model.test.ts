import { describe, expect, it } from "vitest";
import type { Vec3 } from "@/components/figure/blochGeometry";
import { isTracePreserving } from "@/lib/quantum/openSystems";
import { CHANNELS, distance, krausOf, limitOf, MAX_STEPS, pathOf, timesOf, type ChannelId } from "../model";
import { narrate } from "../narration";

/** One step of each channel on the Bloch vector, written out by hand. */
const BY_HAND: Record<ChannelId, (p: number, v: Vec3) => Vec3> = {
  "bit-flip": (p, [x, y, z]) => [x, (1 - 2 * p) * y, (1 - 2 * p) * z],
  dephasing: (p, [x, y, z]) => [(1 - 2 * p) * x, (1 - 2 * p) * y, z],
  depolarizing: (p, [x, y, z]) => [(1 - p) * x, (1 - p) * y, (1 - p) * z],
  "amplitude-damping": (p, [x, y, z]) => [Math.sqrt(1 - p) * x, Math.sqrt(1 - p) * y, z + p * (1 - z)],
};

const STARTS = [
  [0, 0],
  [Math.PI, 0],
  [Math.PI / 2, 0],
  [Math.PI / 3, Math.PI / 4],
  [2.4, 4.1],
];

describe("the four channels", () => {
  it.each(CHANNELS.map((c) => c.id))("%s keeps the trace and matches the Bloch map at every step", (channel) => {
    for (const p of [0.005, 0.15, 0.5]) {
      expect(isTracePreserving(krausOf(channel, p))).toBe(true);
      for (const [theta, phi] of STARTS) {
        const path = pathOf(channel, p, theta, phi);
        expect(path).toHaveLength(MAX_STEPS + 1);
        for (let step = 1; step <= MAX_STEPS; step++) {
          expect(distance(path[step], BY_HAND[channel](p, path[step - 1]))).toBeLessThan(1e-12);
        }
      }
    }
  });

  it.each(CHANNELS.map((c) => c.id))("%s ends at the fixed point it is given", (channel) => {
    for (const [theta, phi] of STARTS) {
      const [start] = pathOf(channel, 0.3, theta, phi);
      let v = start;
      for (let step = 0; step < 2000; step++) v = BY_HAND[channel](0.3, v);
      expect(distance(v, limitOf(channel, start))).toBeLessThan(1e-9);
    }
  });

  it.each(CHANNELS.map((c) => c.id))("%s reports T1 and T2 as the e-folding steps of its path", (channel) => {
    const p = 0.15;
    const start = pathOf(channel, p, Math.PI / 3, 0);
    const limit = limitOf(channel, start[0]);
    const { t1, t2 } = timesOf(channel, p);
    const step = 10;
    const left = (k: 0 | 2) => (start[step][k] - limit[k]) / (start[0][k] - limit[k]);
    if (t1 === Infinity) expect(start[step][2]).toBeCloseTo(start[0][2], 12);
    else expect(left(2)).toBeCloseTo(Math.exp(-step / t1), 12);
    if (t2 !== undefined) expect(left(0)).toBeCloseTo(Math.exp(-step / t2), 12);
    expect(t2 ?? 0).toBeLessThanOrEqual(2 * t1 + 1e-12);
  });
});

describe("the sentence under the picture", () => {
  const say = (channel: ChannelId, theta: number, step: number, p = 0.15) => {
    const path = pathOf(channel, p, (theta * Math.PI) / 180, 0);
    return narrate({ channel, p, step, theta, start: path[0], now: path[step] }).sentence;
  };

  it("names a fixed point only once the arrow is there", () => {
    for (const { id } of CHANNELS) {
      expect(say(id, 60, 0), id).not.toMatch(/all but|leaves/);
      expect(say(id, 60, 4), id).not.toMatch(/all but|leaves/);
    }
    expect(say("bit-flip", 60, 40)).toContain("x = 0.87 on the x axis");
    expect(say("dephasing", 60, 40)).toContain("z = 0.50 on the z axis");
    expect(say("depolarizing", 60, 40)).toContain("into the center");
    expect(say("amplitude-damping", 180, 40)).toContain("reached |0⟩");
  });

  it("calls a fixed point at the center by that name", () => {
    for (const [channel, theta] of [["dephasing", 90], ["bit-flip", 0]] as const) {
      expect(say(channel, theta, 40)).toContain("reached the center, the fully mixed state.");
      expect(say(channel, theta, 40)).not.toContain("= 0.00");
    }
  });

  it("says so when a channel cannot move the start", () => {
    expect(say("dephasing", 0, 9)).toContain("never changes");
    expect(say("dephasing", 180, 9)).toContain("never changes");
    expect(say("bit-flip", 90, 9)).toContain("never changes");
    expect(say("amplitude-damping", 0, 9)).toContain("never changes");
    expect(say("depolarizing", 0, 9)).not.toContain("never changes");
  });
});
