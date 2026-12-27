import { compile } from "@mdx-js/mdx";
import remarkMath from "remark-math";
import { describe, expect, it } from "vitest";
import remarkCurlyQuotes, { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";

const build = async (source: string) =>
  String(await compile(source, { remarkPlugins: [remarkMath, remarkCurlyQuotes] }));

describe("curlQuotes", () => {
  it("tells opening quotes from closing ones and apostrophes", () => {
    expect(curlQuotes(`Bob's "correction" ('the fix') from the '90s`)).toBe(
      "Bob’s “correction” (‘the fix’) from the ’90s"
    );
  });

  it("sets a prime after a lone capital or Greek letter", () => {
    expect(curlQuotes("A, A', and B'; H' and ψ'.")).toBe("A, A′, and B′; H′ and ψ′.");
    expect(curlQuotes("A's and the wells' 'Plan A' run")).toBe("A’s and the wells’ ‘Plan A’ run");
  });

  it("leaves math alone", () => {
    expect(curlQuotes("the state $\\psi'$'s norm")).toBe("the state $\\psi'$’s norm");
  });
});

describe("remarkCurlyQuotes", () => {
  it("carries the quote direction across emphasis, code and math", async () => {
    const code = await build(`A "**bold**" word, \`x\`'s value and $y$'s.`);
    expect(code).toContain("“");
    expect(code).toContain("”");
    expect(code.match(/’/g)).toHaveLength(2);
  });

  it("leaves code and HTML attributes straight", async () => {
    const code = await build(`Run \`print("a")\`.\n\n<svg aria-label="Bob's" />`);
    expect(code).toContain('print(\\"a\\")');
    expect(code).toContain("Bob's");
  });

  it("curls the string props a component prints, and no others", async () => {
    const code = await build(`<Box title="Stone's theorem" ariaLabel="Bob's" />`);
    expect(code).toContain("Stone’s theorem");
    expect(code).toContain("Bob's");
  });

  it.each(["question", "explanation", "label", "footnote", "tryThisHint"])("curls the %s prop", async (name) => {
    expect(await build(`<Box ${name}="the well's" />`)).toContain("the well’s");
  });

  it("curls the labels inside an options expression, and nothing else there", async () => {
    const code = await build(`<Box options={[{ label: "Bob's", value: "bob's" }]} />`);
    expect(code).toContain("Bob’s");
    expect(code).toContain("bob's");
  });
});
