import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import manifest from "@/app/manifest";
import sitemap from "@/app/sitemap";
import { ReviewQueue } from "@/components/learning/ReviewQueue";
import nextConfig from "../../../next.config";

vi.mock("@/lib/learning/useLearningSnapshot", () => ({
  useLearningSnapshot: () => ({ today: 10, problems: {} }),
}));
vi.mock("@/lib/learning/desk", () => ({
  scheduledReviewItems: () => [{ slug: "p", state: { box: 1, dueDay: 10 } }],
}));

const root = path.resolve(import.meta.dirname, "../../..");

describe("next.config", () => {
  it("does not announce the framework", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("sends /courses to the curriculum page", async () => {
    expect(await nextConfig.redirects!()).toContainEqual({
      source: "/courses",
      destination: "/learn",
      permanent: false,
    });
  });
});

describe("manifest", () => {
  it("uses the light page color", () => {
    expect(manifest().theme_color).toBe("#E2E8EB");
    expect(manifest().background_color).toBe("#E2E8EB");
  });

  it("lists PNG icons that exist at the sizes it claims", () => {
    const pngs = manifest().icons!.filter((icon) => icon.type === "image/png");
    expect(pngs.map((icon) => icon.sizes)).toEqual(["192x192", "512x512"]);
    for (const icon of pngs) {
      const file = readFileSync(path.join(root, "public", icon.src));
      // Width and height sit at bytes 16 and 20 of a PNG's header chunk.
      expect(`${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`).toBe(icon.sizes);
    }
  });
});

describe("sitemap", () => {
  // Vercel builds from a shallow clone, so git cannot date most files there.
  it("claims no modification dates", async () => {
    const dated = (await sitemap()).filter((entry) => entry.lastModified !== undefined);
    expect(dated).toEqual([]);
  });
});

describe("root layout", () => {
  const layout = readFileSync(path.join(root, "src/app/layout.tsx"), "utf8");

  it("tells Next the page smooth-scrolls", () => {
    expect(layout).toMatch(/<html[\s\S]*?data-scroll-behavior="smooth"/);
  });

  it("gives the browser a theme color for each scheme", () => {
    expect(layout).toMatch(/prefers-color-scheme: light\)", color: "#E2E8EB"/);
    expect(layout).toMatch(/prefers-color-scheme: dark\)", color: "#0C1626"/);
  });
});

describe("review queue", () => {
  it("names the lesson without doubling a leading From", () => {
    const html = renderToStaticMarkup(
      createElement(ReviewQueue, {
        problems: [
          { slug: "p", title: "T", lesson: "l", lessonTitle: "From State Vectors to Density Matrices", minutes: 3 },
        ],
        emails: false,
      }),
    ).replaceAll("<!-- -->", "");
    expect(html).toContain("Lesson: From State Vectors to Density Matrices");
    expect(html).not.toContain("From From");
  });
});
