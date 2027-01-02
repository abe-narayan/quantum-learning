/* `createElement` rather than JSX: vitest's `include` is `*.test.ts`. */
import { SIMULATOR_LOADERS } from "@/app/simulators/[id]/loaders";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import SimulatorPage, { dynamicParams, generateMetadata, generateStaticParams } from "@/app/simulators/[id]/page";
import sitemap from "@/app/sitemap";
import { BlochSphereExplorer } from "@/components/simulators/bloch-sphere/BlochSphereExplorer";
import { CHSHBellTestExplorer } from "@/components/simulators/chsh-bell-test/CHSHBellTestExplorer";
import { CircuitBuilder } from "@/components/simulators/circuit-builder/CircuitBuilder";
import { CompareStatesExplorer } from "@/components/simulators/compare-states/CompareStatesExplorer";
import { ComplexAmplitudeExplorer } from "@/components/simulators/complex-amplitude-explorer/ComplexAmplitudeExplorer";
import { DensityMatrixExplorer } from "@/components/simulators/density-matrix-explorer/DensityMatrixExplorer";
import { GroverExplorer } from "@/components/simulators/grover-explorer/GroverExplorer";
import { HydrogenOrbitalExplorer } from "@/components/simulators/hydrogen-orbital-explorer/HydrogenOrbitalExplorer";
import { NoiseExplorer } from "@/components/simulators/noise-explorer/NoiseExplorer";
import { PeriodFindingExplorer } from "@/components/simulators/period-finding-explorer/PeriodFindingExplorer";
import { QAOAExplorer } from "@/components/simulators/qaoa-explorer/QAOAExplorer";
import { RabiExplorer } from "@/components/simulators/rabi-explorer/RabiExplorer";
import { SyndromeExplorer } from "@/components/simulators/syndrome-explorer/SyndromeExplorer";
import { TwoQubitExplorer } from "@/components/simulators/two-qubit-explorer/TwoQubitExplorer";
import { WavefunctionExplorer } from "@/components/simulators/wavefunction-explorer/WavefunctionExplorer";
import { SIMULATORS, SIMULATOR_GROUPS } from "@/lib/simulators";
import { legacySimulatorTarget, simulatorShareUrl, syncSimulatorUrl, type SimulatorState } from "@/lib/simulatorLinks";
import { BASE_URL } from "@/lib/structuredData";

/** The address an explorer reads, and the state it last offered to "Copy link". */
const page = vi.hoisted(() => ({ query: "", offered: null as null | { id: string; state: SimulatorState } }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(page.query),
  usePathname: () => "/",
  useRouter: () => ({ replace: () => {} }),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

vi.mock("@/components/simulators/shared/useSimulatorLink", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/simulators/shared/useSimulatorLink")>();
  return {
    ...actual,
    useSimulatorLink: (id: string, state: SimulatorState) => {
      page.offered = { id, state };
      return { copied: false, copy: async () => {} };
    },
  };
});

/**
 * For every simulator: its component and one state that is not the one it opens
 * in. A state is the query its "Copy link" writes.
 */
const CASES: Record<string, { component: ComponentType<never>; props?: object; state: Record<string, string> }> = {
  "bloch-sphere": { component: BlochSphereExplorer, state: { theta: "1.200", phi: "2.500" } },
  "complex-amplitude-explorer": {
    component: ComplexAmplitudeExplorer,
    state: {
      amp_variant: "global-vs-relative",
      amp_mode: "two",
      amp_re: "-0.300",
      amp_im: "0.900",
      amp_mag: "0.400",
      amp_aphase: "1.100",
      amp_bphase: "-2.000",
    },
  },
  "compare-states-explorer": { component: CompareStatesExplorer, state: { cs_theta: "2.000", cs_phi: "4.000" } },
  "density-matrix-explorer": {
    component: DensityMatrixExplorer,
    state: { dm_t1: "1.000", dm_p1: "0.000", dm_t2: "2.000", dm_p2: "3.142", dm_w: "0.300", dm_b: "0.500" },
  },
  "two-qubit-explorer": {
    component: TwoQubitExplorer,
    // (|01> - i|10>) / sqrt(2)
    state: { tq: "0.000000,0.000000,0.707107,0.000000,0.000000,-0.707107,0.000000,0.000000" },
  },
  "circuit-builder": {
    component: CircuitBuilder,
    state: { qc_n: "3", qc: "H-0_CNOT-0-1_CZ-1-2_MEASURE-2", qc_step: "2" },
  },
  "chsh-bell-test": { component: CHSHBellTestExplorer, state: { chsh: "0.500000,-1.000000,1.500000,-3.000000" } },
  "rabi-explorer": { component: RabiExplorer, state: { rabi_v: "2.000", rabi_d: "-1.500", rabi_t: "117" } },
  "noise-explorer": {
    component: NoiseExplorer,
    state: { noise_preset: "0", noise_channel: "dephasing", noise_strength: "0.300", noise_steps: "23" },
  },
  "wavefunction-explorer": {
    component: WavefunctionExplorer,
    state: {
      wave_preset: "tunneling",
      // Every parameter of the preset, in the preset's own order.
      wave_params: '{"momentum":2.5,"barrierHeight":3,"barrierHalfWidth":1}',
      wave_mode: "momentum",
      wave_spread: "1",
    },
  },
  "hydrogen-orbital-explorer": { component: HydrogenOrbitalExplorer, state: { hy_orb: "3dxy", hy_pts: "4000" } },
  "grover-explorer": { component: GroverExplorer, state: { grover_n: "4", grover_m: "11", grover_i: "3" } },
  "period-finding-explorer": { component: PeriodFindingExplorer, state: { pf_n: "35", pf_a: "8", pf_t: "6" } },
  "qaoa-explorer": { component: QAOAExplorer, state: { qaoa_g: "square", qaoa_gamma: "1.250", qaoa_beta: "0.400" } },
  "syndrome-explorer": { component: SyndromeExplorer, props: { mode: "bit-flip" }, state: { syn_bf: "0,2" } },
};

/** Renders a simulator with `query` in the address bar and returns what it would copy. */
function offeredState(id: string, query: string, props?: object) {
  const { component, props: defaults } = CASES[id];
  page.query = query;
  page.offered = null;
  renderToStaticMarkup(createElement(component as ComponentType<object>, { ...defaults, ...props }));
  const offered = page.offered as null | { id: string; state: SimulatorState };
  if (!offered) throw new Error(`${id} never called useSimulatorLink`);
  expect(offered.id, "the link names the simulator's own page").toBe(id);
  return offered.state;
}

/** Without the keys a state leaves out of the address. */
function present(state: SimulatorState): SimulatorState {
  return Object.fromEntries(Object.entries(state).filter(([, value]) => value !== null));
}

const LESSON = { origin: BASE_URL, pathname: "/lessons/a/b/c", search: "?unrelated=1" };

describe("the simulator registry", () => {
  it("has unique ids, a known group for each, and no 'Explorer' in a name", () => {
    expect(new Set(SIMULATORS.map((s) => s.id)).size).toBe(SIMULATORS.length);
    const groups = new Set<string>(SIMULATOR_GROUPS.map((g) => g.id));
    for (const simulator of SIMULATORS) {
      expect(groups.has(simulator.group), simulator.id).toBe(true);
      expect(simulator.name, simulator.id).not.toMatch(/explorer/i);
    }
  });

  it("has a round-trip case for every simulator and no other", () => {
    expect(Object.keys(CASES).sort()).toEqual(SIMULATORS.map((s) => s.id).sort());
  });
});

describe.each(SIMULATORS.map((s) => [s.id, s] as const))("%s", (id, simulator) => {
  it("has a page with its own title, description and address", async () => {
    expect(dynamicParams).toBe(false);
    expect(generateStaticParams()).toContainEqual({ id });
    const meta = await generateMetadata({ params: Promise.resolve({ id }) });
    expect(meta.title).toBe(simulator.searchTitle);
    expect(simulator.searchTitle).toMatch(/simulator/);
    expect(meta.description!.length).toBeLessThan(160);
    expect(meta.alternates?.canonical).toBe(`${BASE_URL}/simulators/${id}`);
    expect(await SIMULATOR_LOADERS[simulator.id]()).toBeTypeOf("function");
  });

  it("is in the sitemap", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls).toContain(`${BASE_URL}/simulators/${id}`);
  });

  it("opens from a copied link in the state the link was copied in", () => {
    const { state } = CASES[id];
    expect(present(offeredState(id, "")), "the sample state must not be the default").not.toEqual(state);

    const opened = offeredState(id, new URLSearchParams(state).toString());
    expect(present(opened)).toEqual(state);

    // Copied from a lesson, the link still names the simulator's page.
    const link = new URL(simulatorShareUrl(id, opened, LESSON));
    expect(link.pathname).toBe(`/simulators/${id}`);
    expect(present(offeredState(id, link.search.slice(1)))).toEqual(state);
  });
});

describe("pages that do not exist", () => {
  it("answers an unknown id with a 404", async () => {
    await expect(SimulatorPage({ params: Promise.resolve({ id: "no-such" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("the address bar", () => {
  function write(pathname: string, search: string, state: SimulatorState) {
    const replaceState = vi.fn();
    syncSimulatorUrl("rabi-explorer", state, {
      location: { origin: BASE_URL, pathname, search },
      history: { replaceState },
    });
    return replaceState;
  }

  it("follows the state on the simulator's own page, keeping other keys", () => {
    const replaceState = write("/simulators/rabi-explorer", "?keep=1&rabi_v=1.000", { rabi_v: "2.000" });
    expect(replaceState).toHaveBeenCalledWith(null, "", `${BASE_URL}/simulators/rabi-explorer?keep=1&rabi_v=2.000`);
  });

  it("is left alone where the simulator is embedded", () => {
    expect(write("/lessons/a/b/c", "", { rabi_v: "2.000" })).not.toHaveBeenCalled();
    expect(write("/", "", { rabi_v: "2.000" })).not.toHaveBeenCalled();
  });

  it("drops a key whose value is null, so a hidden error stays hidden", () => {
    const url = simulatorShareUrl("syndrome-explorer", { syn_bf: null }, {
      origin: BASE_URL,
      pathname: "/simulators/syndrome-explorer",
      search: "?syn_bf=2&syn_pf=1",
    });
    expect(url).toBe(`${BASE_URL}/simulators/syndrome-explorer?syn_pf=1`);
  });
});

describe("links saved when every simulator was on one page", () => {
  const ids = SIMULATORS.map((s) => s.id);

  it.each([
    ["", "#grover-explorer", "/simulators/grover-explorer"],
    ["?rabi_v=1.000&rabi_d=2.000", "", "/simulators/rabi-explorer?rabi_v=1.000&rabi_d=2.000"],
    ["?theta=1.000&phi=0.000", "", "/simulators/bloch-sphere?theta=1.000&phi=0.000"],
    // The fragment wins over the params, and the last key over earlier ones.
    ["?rabi_v=1.000", "#noise-explorer", "/simulators/noise-explorer?rabi_v=1.000"],
    ["?rabi_v=1.000&grover_n=3", "", "/simulators/grover-explorer?rabi_v=1.000&grover_n=3"],
    // A group heading, an unknown anchor and a plain visit stay on the index.
    ["", "#algorithms", null],
    ["?utm_source=x", "", null],
    ["", "", null],
  ])("sends %s%s to %s", (search, hash, target) => {
    expect(legacySimulatorTarget(search, hash, ids)).toBe(target);
  });
});
