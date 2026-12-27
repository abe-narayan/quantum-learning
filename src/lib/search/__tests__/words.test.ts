import { describe, expect, it } from "vitest";
import { foldForSearch } from "../match";
import { contentOf, nameWords, normalWord, rootOf, wordsOf } from "../words";

const normal = (word: string) => normalWord(foldForSearch(word));
const root = (word: string) => rootOf(normal(word));

describe("normalWord", () => {
  it.each([
    ["Grover’s", "grovers"],
    ["Schrödinger", "schroedinger"],
    ["eigenvalue", "eigenvalues"],
    ["matrix", "matrices"],
    ["parity", "parities"],
    ["normalization", "normalisation"],
    ["tunneling", "tunnelling"],
    ["behavior", "behaviour"],
    ["center", "centre"],
  ])("%s and %s are one word", (a, b) => {
    expect(normal(a)).toBe(normal(b));
  });

  it.each([
    ["basis", "bases of attraction"],
    ["gauss", "gaus"],
    ["four", "for"],
    ["fall", "falling"],
    // The rule for "schroedinger" once made these one.
    ["noether", "nother"],
  ])("%s and %s are not", (a, b) => {
    expect(normal(a)).not.toBe(normal(b));
  });
});

describe("rootOf", () => {
  it.each([
    ["measure", "measuring", "measurement"],
    ["entangled", "entangle", "entanglement"],
    ["teleport", "teleported", "teleportation"],
    ["compute", "computer", "computing"],
    ["fall", "falling", "falls"],
  ])("%s, %s and %s share a root", (...words) => {
    expect(new Set(words.map(root)).size).toBe(1);
  });

  it("leaves a word whole when almost nothing would be left of it", () => {
    expect(rootOf("gate")).toBe("gate");
    expect(rootOf("ion")).toBe("ion");
  });
});

describe("the words of a text", () => {
  it("splits at hyphens and slashes, and keeps an apostrophe but no quotation mark", () => {
    expect(wordsOf("bra-ket, t1/t2 and 'shor's' code")).toEqual(["bra", "ket", "t1", "t2", "and", "shor's", "code"]);
  });

  it("drops the words that only say how something was asked", () => {
    expect(contentOf(["difference", "between", "a", "bit", "and", "a", "qubit"])).toEqual(["bit", "qubit"]);
  });

  it("tells a well from doing well", () => {
    for (const thing of ["quantum well", "double well", "particle in a well"]) {
      expect(contentOf(thing.split(" ")), thing).toContain("well");
    }
    for (const praise of ["how well do gates work", "gates explained well", "as well as gates"]) {
      expect(contentOf(praise.split(" ")), praise).toEqual(["gates"]);
    }
  });

  it("drops a word that only says step by step", () => {
    expect(contentOf("teleportation step by step".split(" "))).toEqual(["teleportation"]);
    expect(contentOf("step potential".split(" "))).toEqual(["step", "potential"]);
  });

  it("keeps the small words that a name would be nothing without", () => {
    expect(nameWords(["not", "gate"])).toEqual(["not", "gate"]);
    expect(nameWords(["through", "a", "wall"])).toEqual(["through", "wall"]);
    expect(nameWords(["particle", "in", "a", "box"])).toEqual(["particle", "box"]);
  });

  it("keeps the letters that name gates and operators", () => {
    expect(contentOf(["x", "gate"])).toEqual(["x", "gate"]);
    expect(contentOf(["commutator", "of", "x", "and", "p"])).toEqual(["commutator", "x", "p"]);
  });

  it("keeps everything when there is nothing else, since About is a page", () => {
    expect(contentOf(["about"])).toEqual(["about"]);
  });
});
