import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import { AD_ADDRESSES, AD_ADDRESS_SCRIPT } from "../adAddresses";
import { PROBLEM_METAS } from "../problems/problemMeta.generated";
import { simulatorPath } from "../simulatorLinks";
import { SIMULATORS } from "../simulators";

type Count = { url: string; name?: string; tag?: string };

function open(pathname: string, cookie = "", referrer = "") {
  const location = { pathname, search: "?gclid=1", hash: "", origin: "https://studyquantum.org" };
  const window: { sqAd?: (type: string, count: Count) => Count | undefined } = {};
  const history = { shown: null as string | null, replaceState: (_: unknown, __: string, url: string) => void (history.shown = url) };
  new Function("location", "history", "window", "document", AD_ADDRESS_SCRIPT)(location, history, window, { cookie, referrer });
  return { shown: history.shown, count: window.sqAd };
}

describe("ad addresses", () => {
  it("serves an existing page at each", async () => {
    const rewrites = await nextConfig.rewrites?.();
    expect(rewrites).toEqual(Object.entries(AD_ADDRESSES).map(([source, destination]) => ({ source, destination })));
    const pages = ["/", "/learn", "/mechanics", "/problems", "/try", ...PROBLEM_METAS.map((problem) => `/problems/${problem.slug}`), ...SIMULATORS.map((simulator) => simulatorPath(simulator.id))];
    for (const page of Object.values(AD_ADDRESSES)) expect(pages).toContain(page);
  });

  it.each(Object.entries(AD_ADDRESSES))("shows the page's own address for %s and counts the ad once", (ad, page) => {
    const { shown, count } = open(ad);
    expect(shown).toBe(`${page}?gclid=1`);
    const real = `https://studyquantum.org${page}`;
    expect(count?.("event", { url: real, name: "press" })?.url).toBe(real);
    expect(count?.("event", { url: real })?.url).toBe(`https://studyquantum.org${ad}`);
    expect(count?.("event", { url: real })).toEqual({ url: real, tag: ad.slice("/go/".length) });
  });

  it("leaves every other address alone", () => {
    for (const path of ["/", "/simulators/bloch-sphere", "/go/other", "/constructor"]) {
      const { shown, count } = open(path);
      expect(shown).toBeNull();
      expect(count?.("event", { url: "https://studyquantum.org/" })).toEqual({ url: "https://studyquantum.org/" });
    }
  });

  it("tells a click on the ad from a robot that checks it", () => {
    const count = (referrer: string) => open("/go/reddit-question", "", referrer).count?.("event", { url: "https://studyquantum.org/try" });
    const clicked = { url: "https://studyquantum.org/go/reddit-question", tag: "reddit-question" };
    for (const from of ["", "https://www.reddit.com/", "https://out.reddit.com/x", "android-app://com.reddit.frontpage/"]) expect(count(from)).toEqual(clicked);
    for (const from of ["https://www.golfchannel.com/", "https://dzone.com/articles/reddit.com", "https://notreddit.com/"]) expect(count(from)).toEqual({ url: "https://studyquantum.org/try" });
    expect(open("/go/reddit-question", "", "https://www.golfchannel.com/").shown).toBe("/try?gclid=1");
  });

  it("counts nothing once a reader has said they are under 13", () => {
    for (const cookie of ["sq_age_no=1", "a=b; sq_age_no=1"]) {
      const { shown, count } = open("/go/youtube", cookie);
      expect(shown).toBeTruthy();
      expect(count?.("event", { url: "https://studyquantum.org/" })).toBeUndefined();
    }
    expect(open("/", "sq_age_no=0").count?.("event", { url: "x" })).toEqual({ url: "x" });
  });
});
