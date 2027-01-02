import { describe, expect, it } from "vitest";
import { Complex } from "@/lib/quantum/complex";
import { createGrid, Wavefunction1D } from "@/lib/quantum/wavefunction";
import { barrierPhase, percent } from "../wavefunction-explorer/narration";
import {
  SplitOperatorEvolver,
  probabilityLeftAndRightOf,
  probabilityNearGridEdges,
  probabilityInsideBarrier,
} from "@/lib/quantum/timeEvolution";
import { barrierPotential, freeParticlePotential } from "@/lib/quantum/potentials";
import { defaultParamValues, getPreset } from "../wavefunction-explorer/presets";
import { makeRun, measure, momentumSpectrum, parseLink, SPECS, startState, type Kind, type Spec, type State } from "../wavefunction-explorer/model";

/**
 * What the Wavefunction simulator puts on screen, checked against closed-form
 * physics rather than against the engine that produced it, at the ends of its
 * sliders and not only where it opens.
 */

/** The opening state of a setup, then each slider alone at its two ends. */
function extremes(kind: Kind): State[] {
  const states = [startState(kind)];
  for (const [key, spec] of Object.entries<Spec>(SPECS[kind])) {
    for (const value of [spec.min, spec.max]) {
      const state = startState(kind);
      state.params[key] = value;
      states.push(state);
    }
  }
  return states;
}

const corners = (params: Record<string, number>): State => ({
  kind: "free-gaussian",
  params: { ...startState("free-gaussian").params, ...params },
});

/* The square barrier's textbook transmission, averaged over the momenta of the
   opening packet (width 3, so a spread of 1/6 in momentum). `above` is the part
   of it that had more energy than the barrier, and so did not tunnel. */
function transmitted(momentum: number, height: number, halfWidth: number) {
  let through = 0;
  let total = 0;
  let above = 0;
  for (let k = momentum - 2; k <= momentum + 2; k += 0.0005) {
    const weight = Math.exp(-18 * (k - momentum) ** 2);
    total += weight;
    const energy = (k * k) / 2;
    const gap = height - energy;
    if (k <= 0) continue;
    const q = Math.sqrt(2 * Math.abs(gap)) * 2 * halfWidth;
    const wave = gap > 0 ? Math.sinh(q) : Math.sin(q);
    const part = Math.abs(gap) < 1e-9 ? weight / (1 + height * 2 * halfWidth ** 2) : weight / (1 + (height * height * wave * wave) / (4 * energy * Math.abs(gap)));
    through += part;
    if (gap < 0) above += part;
  }
  return { through: through / total, above: above / through };
}

const name = (state: State) => `${state.kind} ${JSON.stringify(state.params)}`;

describe("wavefunction simulator setups", () => {
  it("keeps total probability at 1.0000 from the first frame to the last", () => {
    for (const kind of Object.keys(SPECS) as Kind[]) {
      for (const state of extremes(kind)) {
        const run = makeRun(state);
        for (const frame of [0, Math.round(run.last / 2), run.last]) {
          const psi = run.psi(frame);
          expect(measure(psi).total.toFixed(4), `${name(state)} frame ${frame}`).toBe("1.0000");
          expect(momentumSpectrum(psi).total.toFixed(4), `${name(state)} momentum`).toBe("1.0000");
        }
      }
    }
  }, 120_000);

  it("never lets a packet reach the ends of the grid, where it would wrap around", () => {
    const free = [-6, -0.2, 0, 0.2, 6].flatMap((momentum) =>
      [0.5, 4].flatMap((width) => [-30, 0].map((center) => corners({ momentum, width, center }))),
    );
    const barrier: State[] = [1, 6].flatMap((momentum) =>
      [0.5, 8].flatMap((barrierHeight) =>
        [0.25, 3].map((barrierHalfWidth) => ({
          kind: "tunneling" as const,
          params: { momentum, barrierHeight, barrierHalfWidth },
        })),
      ),
    );
    for (const state of [...free, ...barrier]) {
      const run = makeRun(state);
      expect(probabilityNearGridEdges(run.psi(run.last)), name(state)).toBeLessThan(1e-3);
    }
  }, 120_000);

  it("moves a free packet at p/m and spreads it as sigma(t)^2 = sigma^2 + (t/2 sigma)^2", () => {
    const state = startState("free-gaussian");
    const run = makeRun(state);
    const { momentum, width, center } = state.params;
    for (const frame of [50, run.last]) {
      const t = frame * run.frameTime;
      const stats = measure(run.psi(frame));
      expect(stats.mean).toBeCloseTo(center + momentum * t, 6);
      expect(stats.spread).toBeCloseTo(Math.hypot(width, t / (2 * width)), 6);
      expect(momentumSpectrum(run.psi(frame)).mean).toBeCloseTo(momentum, 6);
    }
  });

  it("prints the closed-form energy of every level, to the printed digits", () => {
    for (let n = 1; n <= 4; n++) {
      for (const halfWidth of [2, 5, 7]) {
        const run = makeRun({ kind: "infinite-well", params: { n, m: 2, share: 0, halfWidth } });
        const exact = (n * n * Math.PI ** 2) / (2 * (2 * halfWidth) ** 2);
        expect(run.energy(run.psi(0)).toFixed(4)).toBe(exact.toFixed(4));
        // And the state on screen has that energy: its wavenumber is n pi / L.
        const psi = run.psi(0);
        const { x, dx } = psi.grid;
        let kinetic = 0;
        for (let i = 1; i < x.length; i++) {
          kinetic += (psi.amplitudes[i].re - psi.amplitudes[i - 1].re) ** 2 / (2 * dx);
        }
        expect(kinetic).toBeCloseTo(exact, 3);
      }
    }
    for (let n = 0; n <= 3; n++) {
      for (const omega of [0.5, 1, 3]) {
        const run = makeRun({ kind: "harmonic-level", params: { n, omega } });
        for (const frame of [0, run.last]) {
          expect(run.energy(run.psi(frame)).toFixed(2), `n ${n} omega ${omega}`).toBe((omega * (n + 0.5)).toFixed(2));
        }
        const before = run.psi(0).probabilityDensity();
        const after = run.psi(run.last).probabilityDensity();
        expect(Math.max(...after.map((p, i) => Math.abs(p - before[i])))).toBeLessThan(1e-3);
      }
    }
  }, 60_000);

  it("swings a coherent state like the classical particle, without changing its shape", () => {
    const state = startState("harmonic-coherent");
    const { x0, omega } = state.params;
    const run = makeRun(state);
    for (const frame of [40, 157, run.last]) {
      const t = frame * run.frameTime;
      const stats = measure(run.psi(frame));
      expect(stats.mean).toBeCloseTo(x0 * Math.cos(omega * t), 3);
      expect(run.ball(t).x).toBeCloseTo(stats.mean, 3);
      expect(stats.spread).toBeCloseTo(1 / Math.sqrt(2 * omega), 3);
    }
    expect(run.energy(run.psi(run.last)).toFixed(2)).toBe((omega / 2 + (omega * omega * x0 * x0) / 2).toFixed(2));
  });

  it("repeats a mix of two well levels after 2 pi over their energy gap", () => {
    const run = makeRun(startState("superposition"));
    const gap = (3 * Math.PI ** 2) / 200;
    expect(run.last * run.frameTime).toBeCloseTo((2 * Math.PI) / gap, 9);
    const start = run.psi(0).probabilityDensity();
    const half = measure(run.psi(run.last / 2));
    const end = run.psi(run.last).probabilityDensity();
    expect(Math.max(...end.map((p, i) => Math.abs(p - start[i])))).toBeLessThan(1e-9);
    expect(half.mean).toBeCloseTo(-measure(run.psi(0)).mean, 9);
  });

  it("splits the opening barrier run into the lesson's 20% through, nearly all of it tunneled", () => {
    const run = makeRun(startState("tunneling"));
    expect(run.energy(run.psi(0)).toFixed(2)).toBe("2.01");
    const { momentum, barrierHeight, barrierHalfWidth } = startState("tunneling").params;
    const { near, far } = measure(run.psi(run.last), barrierHalfWidth);
    // The closed-form rectangular barrier, averaged over the packet's momenta, gives 19.88%.
    expect((100 * far).toFixed(1)).toBe("19.9");
    expect((100 * near).toFixed(1)).toBe("80.1");
    // It is the main example of tunneling, so what gets through must be tunneling.
    expect(transmitted(momentum, barrierHeight, barrierHalfWidth).above).toBeLessThan(0.05);
    // The energy that is printed is the energy the state keeps.
    const setup = getPreset("tunneling").build(defaultParamValues(getPreset("tunneling")));
    expect(run.psi(run.last).expectationEnergy(setup.potential)).toBeCloseTo(run.energy(run.psi(0)), 3);
  });

  it("runs a slow collision to its end, and agrees with the closed form there", () => {
    const corners = [
      // momentum, height, half-width, then the points of a percent allowed
      [2, 3, 0.5, 0.05],
      [2, 3, 1, 0.05],
      [2, 3, 3, 0.1],
      [1, 0.5, 0.25, 0.3],
      [6, 8, 3, 0.1],
      [5, 8, 3, 0.1],
    ];
    for (const [momentum, barrierHeight, barrierHalfWidth, points] of corners) {
      const run = makeRun({ kind: "tunneling", params: { momentum, barrierHeight, barrierHalfWidth } });
      const { near, far } = measure(run.psi(run.last), barrierHalfWidth);
      const at = `p=${momentum} V=${barrierHeight} a=${barrierHalfWidth}`;
      expect(1 - near - far, at).toBeLessThan(1e-3);
      expect(Math.abs(100 * far - 100 * transmitted(momentum, barrierHeight, barrierHalfWidth).through), at).toBeLessThan(points);
    }
  }, 120_000);

  it("ends a barrier run while the wave is still in the picture, which runs from -32 to 32", () => {
    for (const momentum of [1, 2, 2.6, 4, 6]) {
      for (const barrierHeight of [0.5, 3, 8]) {
        for (const barrierHalfWidth of [0.25, 3]) {
          const state: State = { kind: "tunneling", params: { momentum, barrierHeight, barrierHalfWidth } };
          const run = makeRun(state);
          const psi = run.psi(run.last);
          const { density } = measure(psi);
          const shown = psi.grid.x.reduce((sum, x, i) => (Math.abs(x) <= 32 ? sum + density[i] * psi.grid.dx : sum), 0);
          expect(shown, name(state)).toBeGreaterThan(0.7);
        }
      }
    }
  }, 120_000);

  it("can be tuned to let about half through by lowering the barrier", () => {
    const state = startState("tunneling");
    state.params.barrierHeight = 2;
    const run = makeRun(state);
    const { far } = measure(run.psi(run.last), state.params.barrierHalfWidth);
    expect(far).toBeGreaterThan(0.4);
    expect(far).toBeLessThan(0.55);
  });
});

describe("links to the simulator", () => {
  const open = (query: string) => parseLink(new URLSearchParams(query));

  it("still opens the addresses written before the four setups", () => {
    expect(open("wave_preset=infinite-well-excited&wave_params=%7B%22n%22%3A4%2C%22halfWidth%22%3A3%7D")?.params).toEqual(
      { n: 4, m: 2, share: 0, halfWidth: 3 },
    );
    expect(open("wave_preset=superposition&wave_params=%7B%22n2%22%3A4%7D")?.params).toMatchObject({ m: 4, share: 50 });
    expect(open("wave_preset=harmonic-excited")).toMatchObject({ kind: "harmonic-level", params: { n: 1 } });
    expect(open("wave_preset=free-gaussian&wave_mode=momentum")?.view).toBe("momentum");
  });

  it("clamps values from outside a slider's range, and ignores a mangled one", () => {
    expect(open("wave_preset=tunneling&wave_params=%7B%22momentum%22%3A99%7D")?.params.momentum).toBe(6);
    expect(open("wave_preset=tunneling&wave_params=nonsense")).toMatchObject(startState("tunneling"));
    expect(open("wave_preset=unknown")).toBeNull();
    expect(open("")).toBeNull();
  });
});

describe("periodic-box wrap detection", () => {
  it("is quiet while the packet is well inside the box and fires once it reaches the edge", () => {
    const grid = createGrid(512, 0.25);
    const potential = freeParticlePotential(grid);
    const evolver = new SplitOperatorEvolver(grid, potential, 0.02, 1);

    let psi = Wavefunction1D.gaussianPacket(grid, { center: 0, width: 1.5, momentum: 6 });
    expect(probabilityNearGridEdges(psi)).toBeLessThan(1e-9);

    // Ehrenfest: <x> advances at p/m while the packet is genuinely free.
    let previousMeanX = psi.expectationPosition();
    let wrapped = false;
    for (let frame = 0; frame < 260; frame++) {
      psi = evolver.stepMultiple(psi, 4);
      const meanX = psi.expectationPosition();
      if (probabilityNearGridEdges(psi) > 1e-3) {
        wrapped = true;
        break;
      }
      // Until the detector fires, the reported centre must still be moving
      // forward.
      expect(meanX).toBeGreaterThan(previousMeanX - 1e-9);
      previousMeanX = meanX;
    }
    expect(wrapped, "a momentum-6 packet must reach the box edge inside one autoplay pass").toBe(true);

    // Norm is still exactly 1 after wrapping: the norm gives no warning, which
    // is why a separate detector is needed at all.
    expect(psi.norm()).toBeCloseTo(1, 9);
  });
});

describe("tunneling phase detection", () => {
  it("separates approaching, crossing, and settled, and only calls the split reflection/transmission when it is one", () => {
    const preset = getPreset("tunneling");
    const setup = preset.build({ momentum: 3, barrierHeight: 2, barrierHalfWidth: 1 });
    const evolver = new SplitOperatorEvolver(setup.grid, setup.potential, setup.dt, 1);
    let psi = setup.psi0;

    // t = 0: the whole packet is left of the barrier and has never touched
    // it. That is not a reflection probability of 1.
    expect(1 - measure(psi, 1).near - measure(psi, 1).far).toBeLessThan(1e-4);
    expect(probabilityLeftAndRightOf(psi, setup.boundary!).right).toBeLessThan(1e-4);

    const phasesSeen = new Set<string>();
    for (let frame = 0; frame < 600; frame++) {
      psi = evolver.stepMultiple(psi, setup.stepsPerFrame);
      // The barrier's edges are smoothed, so its potential is not zero outside it.
      const { near, far } = measure(psi, 1);
      const inside = 1 - near - far;
      const { left, right } = probabilityLeftAndRightOf(psi, setup.boundary!);
      expect(left + right).toBeCloseTo(1, 9);
      phasesSeen.add(inside > 1e-4 ? "crossing" : right > 1e-4 ? "settled" : "approaching");
      if (phasesSeen.has("settled") && probabilityNearGridEdges(psi) > 1e-3) break;
    }
    expect(phasesSeen.has("approaching")).toBe(true);
    expect(phasesSeen.has("crossing")).toBe(true);
    expect(phasesSeen.has("settled")).toBe(true);

    // Both outcomes are real: some of a sub-barrier packet gets through, and
    // some does not.
    const { left, right } = probabilityLeftAndRightOf(psi, setup.boundary!);
    expect(right).toBeGreaterThan(1e-3);
    expect(left).toBeGreaterThan(1e-3);
  });

  it("does not call a packet settled before it has met a thin barrier", () => {
    for (const [momentum, barrierHeight] of [[1, 0.5], [1.2, 2], [3, 1], [6, 0.5]]) {
      const run = makeRun({ kind: "tunneling", params: { momentum, barrierHeight, barrierHalfWidth: 0.25 } });
      const seen: string[] = [];
      for (let frame = 0; frame <= run.last; frame++) {
        const psi = run.psi(frame);
        const phase = barrierPhase({ ...measure(psi, 0.25), meanMomentum: momentumSpectrum(psi).mean });
        if (seen.at(-1) !== phase) seen.push(phase);
      }
      expect(seen, `p ${momentum} V ${barrierHeight}`).toEqual(["approaching", "crossing", "settled"]);
    }
  });

  it("splits a grid point on the barrier's edge between the two sides", () => {
    // A flat density of 1/12.8 on a grid with points at -0.5 and 0.5.
    const grid = createGrid(128, 0.1);
    const flat = new Wavefunction1D(grid, grid.x.map(() => new Complex(1 / Math.sqrt(12.8))));
    const { near, far } = measure(flat, 0.5);
    expect(1 - near - far).toBeCloseTo(1 / 12.8, 9);
  });

  it("prints 100.0% and 0.00% for no share that is not one", () => {
    expect([0, 1e-6, 0.0008, 0.199, 0.99963, 0.99999, 1].map(percent)).toEqual(["0.0%", "<0.01%", "0.08%", "19.9%", ">99.9%", ">99.9%", "100.0%"]);
  });

  it("counts only the barrier region, wherever the barrier is put", () => {
    const grid = createGrid(256, 0.1);
    const potential = barrierPotential(grid, 4, 0.5, 3);
    const onBarrier = Wavefunction1D.gaussianPacket(grid, { center: 4, width: 0.2, momentum: 0 });
    const farAway = Wavefunction1D.gaussianPacket(grid, { center: -8, width: 0.2, momentum: 0 });
    expect(probabilityInsideBarrier(onBarrier, potential)).toBeGreaterThan(0.9);
    expect(probabilityInsideBarrier(farAway, potential)).toBeLessThan(1e-9);
  });
});
