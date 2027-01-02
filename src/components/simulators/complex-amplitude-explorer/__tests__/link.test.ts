import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ComplexAmplitudeExplorer } from "../ComplexAmplitudeExplorer";
import { chance } from "../narration";
import type { SimulatorState } from "@/lib/simulatorLinks";

const page = vi.hoisted(() => ({ query: "", offered: {} as SimulatorState }));

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(page.query) }));
vi.mock("../../shared/useSimulatorLink", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../shared/useSimulatorLink")>()),
  useSimulatorLink: (_id: string, state: SimulatorState) => {
    page.offered = state;
    return { copied: false, copy: async () => {} };
  },
}));

function offered(query: string) {
  page.query = query;
  renderToStaticMarkup(createElement(ComplexAmplitudeExplorer));
  return page.offered;
}

describe("the amplitude link", () => {
  it("keeps β's phase within half a turn however far the global phase has gone", () => {
    // γ = 3.0 and δ = 1.5, so β is at 4.5, which is −1.783 the other way round.
    const state = offered("amp_mode=two&amp_variant=global-vs-relative&amp_mag=0.6&amp_aphase=3.000&amp_bphase=4.500");
    expect(state.amp_aphase).toBe("3.000");
    expect(state.amp_bphase).toBe("-1.783");
    // Reading that link back gives the same link, so δ is still 1.5.
    expect(offered(new URLSearchParams(state as Record<string, string>).toString())).toEqual(state);
  });

  it("shortens an arrow longer than 1 to the circle, keeping its direction", () => {
    const state = offered("amp_mode=single&amp_re=0.9&amp_im=1.2");
    expect([state.amp_re, state.amp_im]).toEqual(["0.600", "0.800"]);
  });
});

describe("the printed chance", () => {
  it("is 0% or 100% only for an outcome that is impossible or certain", () => {
    expect([0, 0.0025, 0.5, 0.9997, 1].map(chance)).toEqual(["0%", "under 1%", "50%", "over 99%", "100%"]);
  });

  it("adds to 100% for the two outcomes at an exact half", () => {
    // |α| = 0.5 and δ = 150° give P(+) = 1/8.
    expect([0.125, 0.875].map(chance)).toEqual(["12%", "88%"]);
  });

  it("is the same after a copied link, on the circle and just inside it", () => {
    const reread = (query: string) => {
      page.query = new URLSearchParams(offered(query) as Record<string, string>).toString();
      return renderToStaticMarkup(createElement(ComplexAmplitudeExplorer));
    };
    // 1 + i is cut back to the circle. 0.99 + 0.14i is on the slider's grid, at 0.9997.
    expect(reread("amp_mode=single&amp_re=1&amp_im=1")).toContain("has probability 100%.");
    expect(reread("amp_mode=single&amp_re=0.99&amp_im=0.14")).toContain("has probability over 99%.");
  });
});

describe("the phase dials", () => {
  const dials = (magnitude: string) => {
    page.query = `amp_mode=two&amp_variant=global-vs-relative&amp_mag=${magnitude}&amp_aphase=0.524&amp_bphase=1.571`;
    return renderToStaticMarkup(createElement(ComplexAmplitudeExplorer));
  };

  it("does not label β's whole angle γ when α has no length", () => {
    const gamma = '<tspan font-style="italic">γ</tspan>';
    expect(dials("0.6")).toContain(gamma);
    expect(dials("0")).not.toContain(gamma);
  });
});
