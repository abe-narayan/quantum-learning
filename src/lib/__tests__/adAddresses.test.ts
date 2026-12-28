import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import { AD_ADDRESSES, AD_ADDRESS_SCRIPT } from "../adAddresses";
import { simulatorPath } from "../simulatorLinks";
import { SIMULATORS } from "../simulators";

type Count = { url: string; name?: string };

function open(pathname: string) {
  const location = { pathname, search: "?gclid=1", hash: "", origin: "https://studyquantum.org" };
  const window: { sqAd?: (type: string, count: Count) => Count } = {};
  const history = { shown: null as string | null, replaceState: (_: unknown, __: string, url: string) => void (history.shown = url) };
  new Function("location", "history", "window", AD_ADDRESS_SCRIPT)(location, history, window);
  return { shown: history.shown, count: window.sqAd };
}

describe("ad addresses", () => {
  it("serves an existing page at each", async () => {
    const rewrites = await nextConfig.rewrites?.();
    expect(rewrites).toEqual(Object.entries(AD_ADDRESSES).map(([source, destination]) => ({ source, destination })));
    const pages = ["/", "/problems", ...SIMULATORS.map((simulator) => simulatorPath(simulator.id))];
    for (const page of Object.values(AD_ADDRESSES)) expect(pages).toContain(page);
  });

  it.each(Object.entries(AD_ADDRESSES))("shows the page's own address for %s and counts the ad once", (ad, page) => {
    const { shown, count } = open(ad);
    expect(shown).toBe(`${page}?gclid=1`);
    const real = `https://studyquantum.org${page}`;
    expect(count?.("event", { url: real, name: "press" }).url).toBe(real);
    expect(count?.("event", { url: real }).url).toBe(`https://studyquantum.org${ad}`);
    expect(count?.("event", { url: real }).url).toBe(real);
  });

  it("leaves every other address alone", () => {
    for (const path of ["/", "/simulators/bloch-sphere", "/go/other", "/constructor"])
      expect(open(path)).toEqual({ shown: null, count: undefined });
  });
});
