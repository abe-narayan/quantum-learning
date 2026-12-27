import { compile } from "@mdx-js/mdx";
import remarkMath from "remark-math";
import { describe, expect, it } from "vitest";
import rehypeMath from "@/lib/mdx/rehypeMath.mjs";

const build = async (source: string) =>
  String(await compile(source, { remarkPlugins: [remarkMath], rehypePlugins: [rehypeMath] }));

describe("rehypeMath kets", () => {
  it.each(["$|+\\rangle$", "$|-\\rangle$", "$\\langle +|$"])("sets the sign in %s as a name", async (source) => {
    expect(await build(source)).toContain("lspace");
  });

  it("leaves a sum between bars alone", async () => {
    expect(await build("$|x|+|y|$")).not.toContain("lspace");
  });
});

describe("rehypeMath spacing", () => {
  it("drops the typed space only after a formula that ends in a relation", async () => {
    expect(await build("$x$ is 3")).toContain('" is 3"');
    expect(await build("$\\gamma=$ 0.6")).toContain('"0.6"');
  });
});
