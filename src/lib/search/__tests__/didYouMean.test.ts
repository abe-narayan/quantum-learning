import { describe, expect, it } from "vitest";
import type { SearchEntry } from "../types";
import { prepareSearchEntries } from "../match";
import { boundedEditDistance, correctWord, isMisspelling, suggestCorrection } from "../didYouMean";
import { lexiconOf } from "../lexicon";

function entry(title: string, description = "A description with no unusual words in it."): SearchEntry {
  return { type: "term", title, description, href: "/glossary#x" };
}

/** A miniature stand-in for the real index: the words below are the ones the
 *  corpus actually leads with, so a typo test here fails the same way it would
 *  against `public/search-index.json`. */
const CORPUS = prepareSearchEntries([
  entry("Entanglement"),
  entry("Bell State"),
  entry("Decoherence"),
  entry("Measurement and Probability"),
  entry("Quantum Error Correction"),
  entry("Superposition"),
  entry("The Bloch Sphere"),
  entry("Teleportation"),
]);

function suggest(query: string): string | null {
  return suggestCorrection(query.toLowerCase().split(/\s+/).filter(Boolean), CORPUS);
}

describe("boundedEditDistance", () => {
  it("is zero for identical strings", () => {
    expect(boundedEditDistance("qubit", "qubit", 2)).toBe(0);
  });

  it("counts a single substitution, insertion or deletion as one edit", () => {
    expect(boundedEditDistance("qubit", "qubot", 2)).toBe(1);
    expect(boundedEditDistance("qubit", "qubits", 2)).toBe(1);
    expect(boundedEditDistance("qubits", "qubit", 2)).toBe(1);
  });

  it("counts an adjacent transposition as one edit, not two", () => {
    // The most common real typo. Plain Levenshtein charges two here, which
    // pushes exactly the mistakes people make past a distance-1 threshold.
    expect(boundedEditDistance("qubti", "qubit", 2)).toBe(1);
    expect(boundedEditDistance("entanglemnet", "entanglement", 2)).toBe(1);
  });

  it("bails out at the cutoff rather than reporting a true large distance", () => {
    expect(boundedEditDistance("bell", "decoherence", 2)).toBe(3);
    expect(boundedEditDistance("aaaa", "bbbb", 1)).toBe(2);
  });
});

describe("the words a misspelt one is held against", () => {
  it("are those of titles, long enough to correct, and never prose", () => {
    expect(suggest("entanglememt")).toBe("entanglement");
    expect(suggest("measurmnt")).toBe("measurement");
    // "The" is too short, and "description" stands in every description here.
    expect(suggest("thw")).toBeNull();
    expect(suggest("descriptoin")).toBeNull();
  });

  it("count how many titles each stands in", () => {
    const corpus = prepareSearchEntries([entry("Quantum Gates"), entry("Quantum Circuits"), entry("Ancilla")]);
    const counts = new Map(lexiconOf(corpus).words.map((word) => [word.raw, word.names]));
    expect(counts.get("quantum")).toBe(2);
    expect(counts.get("ancilla")).toBe(1);
    expect(counts.get("description")).toBe(0);
  });
});

describe("suggestCorrection", () => {
  it("corrects a single mistyped word", () => {
    expect(suggest("entanglment")).toBe("entanglement");
    expect(suggest("decohrence")).toBe("decoherence");
    expect(suggest("teleporation")).toBe("teleportation");
  });

  it("corrects a transposition", () => {
    expect(suggest("entanglemnet")).toBe("entanglement");
  });

  it("leaves the words the reader got right exactly as typed", () => {
    // "bell" matches on its own; only "stat" is wrong, and rewriting a good
    // token would answer a question nobody asked.
    expect(suggest("bell stpte")).toBe("bell state");
  });

  it("says nothing when every token is individually answerable", () => {
    // "bell superposition" is zero results because the two never co-occur,
    // not because anything is misspelled. There is nothing to correct.
    expect(suggest("bell superposition")).toBeNull();
  });

  it("says nothing for a token too short to correct safely", () => {
    // At three characters, distance 1 reaches a third of the alphabet.
    expect(suggest("qed")).toBeNull();
  });

  it("says nothing when the nearest word is not near", () => {
    expect(suggest("photosynthesis")).toBeNull();
  });

  it("never offers a suggestion that leads to a second empty screen", () => {
    // Both words exist in the vocabulary, but no single entry carries both,
    // so the corrected query would itself return nothing.
    expect(suggest("entanglment decohrence")).toBeNull();
  });

  it("returns null for an empty or whitespace-only query", () => {
    expect(suggestCorrection([], CORPUS)).toBeNull();
    expect(suggest("   ")).toBeNull();
  });

  it("returns null against an empty index", () => {
    expect(suggestCorrection(["entanglment"], [])).toBeNull();
  });
});

describe("correctWord, which answers at once", () => {
  const correct = (word: string, last = false) => correctWord(word, lexiconOf(CORPUS).words, last);

  it.each([
    ["entanglment", "entanglement"],
    ["enganglement", "entanglement"],
    ["measurment", "measurement"],
    ["qantum", "quantum"],
    ["superpozition", "superposition"],
  ])("reads %s as %s", (typed, meant) => {
    expect(correct(typed)).toBe(meant);
  });

  it("does not read one word as another that happens to be close", () => {
    // "Healing" is two letters from "scaling" and "games" one from "gates".
    const lexicon = lexiconOf(prepareSearchEntries([entry("Scaling Challenges"), entry("Quantum Gates")]));
    expect(correctWord("healing", lexicon.words, false)).toBeNull();
    expect(correctWord("games", lexicon.words, false)).toBeNull();
  });

  const among = (word: string, ...titles: string[]) =>
    correctWord(word, lexiconOf(prepareSearchEntries(titles.map((title) => entry(title)))).words, false);

  it.each([
    ["sfere", "Sphere"],
    ["foton", "Photon"],
    ["theroem", "Theorem"],
    // Taken for a plural, these lost a letter before they were compared.
    ["clamis", "Claims"],
    ["qubtis", "Qubits"],
    ["boundraies", "Boundaries"],
  ])("reads %s, spelt by ear or with two letters swapped, as %s", (typed, title) => {
    expect(among(typed, title)).toBe(title.toLowerCase());
  });

  it.each([
    ["sensor", "Tensor"],
    ["phonon", "Photon"],
    ["zeno", "Zero"],
    ["qudit", "Qubit"],
    ["cation", "Action"],
  ])("knows that %s is a word of its own, not %s", (typed, title) => {
    expect(among(typed, title)).toBeNull();
    expect(suggestCorrection([typed], prepareSearchEntries([entry(title)]))).toBeNull();
  });

  it("tells a misspelling from another form of a word", () => {
    expect(isMisspelling("hamiltonion", "hamiltonian")).toBe(true);
    expect(isMisspelling("entanglment", "entanglement")).toBe(true);
    expect(isMisspelling("measured", "measure")).toBe(false);
  });

  it("recognizes a misspelt word before it is finished, and only the last one", () => {
    expect(correct("telepotr", true)).toBe("teleportation");
    expect(correct("telepotr", false)).toBeNull();
  });
});
