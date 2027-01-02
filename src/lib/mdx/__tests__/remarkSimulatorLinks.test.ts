import { compile } from "@mdx-js/mdx";
import { describe, expect, it } from "vitest";
import { SIMULATOR_LOADERS } from "@/app/simulators/[id]/loaders";
import { SIMULATORS } from "@/lib/simulators";
import { StateVector } from "@/lib/quantum/state";
import { formatState, parseState, SETUPS } from "@/components/simulators/two-qubit-explorer/model";
import remarkSimulatorLinks, { EMBEDS } from "../remarkSimulatorLinks.mjs";

const build = async (source: string) =>
  String(await compile(source, { remarkPlugins: [remarkSimulatorLinks] }));

const LINK = "Open the Rabi oscillations simulator on its own page";

describe("the link under an embedded simulator", () => {
  it("names every simulator as the registry does, and loads the same component", async () => {
    expect(Object.values(EMBEDS).map(([id, name]) => [id, name])).toEqual(
      expect.arrayContaining(SIMULATORS.map((s) => [s.id, s.name])),
    );
    expect(Object.keys(EMBEDS)).toHaveLength(SIMULATORS.length);
    for (const [component, [id]] of Object.entries(EMBEDS)) {
      const loaded = await SIMULATOR_LOADERS[id as keyof typeof SIMULATOR_LOADERS]();
      expect(loaded.name, id).toBe(component);
    }
  });

  it("follows the embed, also inside another component", async () => {
    const out = await build("<InteractiveSection>\n  <LazyRabiExplorer />\n</InteractiveSection>\n");
    expect(out).toContain(LINK);
    expect(out).toContain("/simulators/rabi-explorer");
    expect(out.indexOf("<LazyRabiExplorer")).toBeLessThan(out.indexOf(LINK));
  });

  it("opens the page on the setup the lesson shows", async () => {
    const out = await build(
      '<LazyWavefunctionExplorer initialPresetId="infinite-well-ground" />\n\n<LazySyndromeExplorer mode="phase-flip" />\n',
    );
    expect(out).toContain("/simulators/wavefunction-explorer?wave_preset=infinite-well-ground");
    expect(out).toContain("/simulators/syndrome-explorer?syn_pf=none");
  });

  it("opens a two-qubit or amplitude page on the lesson's state", async () => {
    const out = await build(
      '<LazyTwoQubitExplorer start="bell" />\n\n<LazyComplexAmplitudeExplorer twoAmplitudeVariant="basis-change" />\n',
    );
    const tq = /two-qubit-explorer\?tq=([\d.,]+)/.exec(out)![1];
    expect(formatState(parseState(new URLSearchParams({ tq }))!)).toBe(formatState(SETUPS.bell));
    expect(out).toContain("/simulators/complex-amplitude-explorer?amp_variant=basis-change");

    const zero = await build('<LazyTwoQubitExplorer start="zero" />\n');
    const start = /\?tq=([\d.,]+)/.exec(zero)![1];
    expect(formatState(parseState(new URLSearchParams({ tq: start }))!)).toBe(formatState(StateVector.zero(2)));
  });

  it("is not added where the lesson already links to that page", async () => {
    const out = await build("<LazyRabiExplorer />\n\nIt has [a page of its own](/simulators/rabi-explorer).\n");
    expect(out).not.toContain(LINK);
  });
});
