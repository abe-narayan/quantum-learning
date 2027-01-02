import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { prepareSearchEntries } from "../match";
import { unpackIndex, type PackedIndex } from "../pack";
import { rankResults } from "../rank";

/**
 * What visitors type, against the real `public/search-index.json`. One block
 * for each reason the search used to fail, and at the end the query sets in
 * `./queries`, scored as a whole.
 */

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
const INDEX = prepareSearchEntries(unpackIndex(JSON.parse(read("public/search-index.json")) as PackedIndex));

const search = (query: string) => rankResults(INDEX, query);
const first = (query: string) => search(query).groups[0]?.matches[0].entry.href;
const firstOf = (type: string, query: string) =>
  search(query).groups.find((group) => group.type === type)?.matches[0].entry.href;
const hrefs = (query: string) =>
  search(query).groups.flatMap((group) => group.matches.map((match) => match.entry.href));

const QUBITS = "/lessons/quantum-computing/qubits-and-quantum-states";

describe("a word in another form", () => {
  it.each([
    ["grovers algorithm", "Grover’s algorithm"],
    ["schroedinger equation", "Schrödinger equation"],
    ["quantum tunnelling", "quantum tunneling"],
    ["normalisation", "normalization"],
    ["density matrices", "density matrix"],
    ["eigen values", "eigenvalues"],
    ["wavepacket", "wave packet"],
    ["blochsphere", "bloch sphere"],
    ["maxcut", "max-cut"],
    ["can a qubit be copied", "can you copy a qubit"],
  ])("%s finds what %s finds", (typed, written) => {
    expect(first(typed)).toBeDefined();
    expect(first(typed)).toBe(first(written));
    expect(search(typed).how).toBe("exact");
  });
});

describe("a misspelt word", () => {
  it.each([
    ["entanglment", "entanglement"],
    ["what is a qbit", "what is a qubit"],
    ["shrodinger equasion", "schrodinger equation"],
    ["clebsch gordon", "clebsch gordan"],
    ["quantom gates?", "quantum gates?"],
    ["simetry", "symmetry"],
    ["partiel trace", "partial trace"],
  ])("%s is answered at once as %s", (typed, meant) => {
    const ranked = search(typed);
    expect(ranked.how).toBe("corrected");
    expect(ranked.interpretedAs).toBe(meant);
    expect(hrefs(typed)).toEqual(hrefs(meant));
  });

  it("is never a word that the site uses", () => {
    // "Block" is one letter from "Bloch", and the subject of "Block Encoding".
    // "Lock" stands there only as "locked". Each with more to come after it.
    for (const query of ["block encoding", "block sphere", "shot noise", "lock ", "click "]) {
      expect(search(query).interpretedAs, query).toBeNull();
    }
  });
});

describe("an ordinary word that the site lacks", () => {
  it.each(["bank", "phone", "city", "monster"])("%s is not read as a word of physics", (word) => {
    expect(search(`${word} `).interpretedAs).toBeNull();
  });
});

describe("words that no page holds together", () => {
  it("falls back to the ones that say most, and names the one it left out", () => {
    const ranked = search("teleportation of my grandmother");
    expect(ranked.how).toBe("partial");
    expect(ranked.missing).toEqual(["grandmother"]);
    expect(ranked.groups[0].matches[0].entry.title).toBe("Quantum Teleportation");
  });

  it("does not ask a page to say that it is about something quantum", () => {
    expect(firstOf("lesson", "quantum tunneling")).toBe(
      "/lessons/quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier"
    );
  });

  it.each(["quantum gravity", "quantum biology", "string theory", "time travel", "asdfgh", "hall effect", "the hall effect"])(
    "still finds nothing for %s",
    (query) => {
      expect(search(query).groups).toEqual([]);
    }
  );

  it.each([
    ["photoelectric effect", "/glossary#photoelectric-effect"],
    ["blackbody radiation", "/glossary#blackbody-radiation"],
  ])("%s is answered by its lesson and its glossary entry", (query, term) => {
    const lesson = "/lessons/quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect";
    expect([lesson, term]).toContain(first(query));
    expect(hrefs(query)).toEqual(expect.arrayContaining([lesson, term]));
  });

  it.each(["planks constant", "plank constant"])("%s leads where planck constant does", (typed) => {
    expect(search(typed).how).toBe("corrected");
    expect(hrefs(typed)).toEqual(hrefs("planck constant"));
  });
});

describe("a bare topic", () => {
  it.each([
    ["qubit", `${QUBITS}/what-is-a-qubit`],
    ["wavefunction", "/lessons/quantum-mechanics/wave-mechanics/what-is-a-wavefunction"],
    ["entanglement", "/lessons/quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement"],
    ["error correction", "/lessons/quantum-computing/error-correction-and-fault-tolerance/why-quantum-errors-are-different"],
    ["complex numbers", "/lessons/quantum-mechanics/mathematical-foundations/complex-numbers-for-physics"],
  ])("%s leads its lessons with the one that introduces it", (query, lesson) => {
    expect(firstOf("lesson", query)).toBe(lesson);
  });

  it("is not answered first by an exercise or a headline that opens with the word", () => {
    for (const query of ["uncertainty", "electron", "bell inequality", "rydberg atoms"]) {
      expect(["problem", "current"], query).not.toContain(search(query).groups[0].type);
    }
  });
});

describe("the site's own pages", () => {
  it.each([
    ["where do i start", "/start"],
    ["practice problems", "/problems"],
    ["simulator", "/simulators"],
    ["privacy", "/privacy"],
    ["is it free", "/about"],
    ["for teachers", "/teachers"],
    ["news", "/current-quantum"],
    ["bookmarks", "/saved"],
    ["report a mistake", "/report"],
  ])("%s leads to %s", (query, href) => {
    expect(first(query)).toBe(href);
  });

  it("puts the kind of page that was asked for first", () => {
    expect(first("bloch sphere simulator")).toBe("/simulators/bloch-sphere");
    expect(search("grover problems").groups[0].type).toBe("problem");
    expect(search("lesson on entanglement").groups[0].type).toBe("lesson");
  });
});

describe("the visitor's word for it", () => {
  it.each([
    ["encryption", "/glossary#qkd-bb84"],
    ["schrodingers cat", "/glossary#superposition"],
    ["particle in a box", "/lessons/quantum-mechanics/wave-mechanics/the-infinite-square-well"],
    ["x gate", "/glossary#pauli-matrices"],
    ["how do i diagonalise a matrix", "/lessons/quantum-mechanics/mathematical-foundations/eigenvalues-and-eigenvectors"],
    ["unbreakable secret code", "/glossary#qkd-bb84"],
    ["you cant know where it is and how fast its going", "/glossary#heisenberg-uncertainty-principle"],
    ["log in", "/progress"],
    ["what do the words mean", "/glossary"],
  ])("%s leads to %s", (query, href) => {
    expect(first(query)).toBe(href);
  });

  it("takes over no page's own title", () => {
    const lost = INDEX.map(({ entry }) => entry).filter(
      (entry) =>
        !search(entry.title)
          .groups.find((group) => group.type === entry.type)
          ?.matches.slice(0, 2)
          .some((match) => match.entry.href === entry.href)
    );
    expect(lost.map((entry) => entry.title)).toEqual([]);
  });

  it("counts only when the whole phrase was typed", () => {
    // "Schrodinger's cat" is a name for superposition; a cat qubit is hardware,
    // and in the news.
    expect(first("cat qubits")).toMatch(/^\/current-quantum#/);
  });

  it("finds an effect that a lesson only names in passing", () => {
    expect(firstOf("lesson", "stark effect")).toBe(
      "/lessons/quantum-mechanics/approximation-methods/time-independent-perturbation-theory"
    );
  });
});

const MECHANICS = "/lessons/quantum-mechanics";
const CIRCUITS = "/lessons/quantum-computing/quantum-gates-and-circuits";
/** The first two rows of the first three kinds, which a reader takes in. */
const near = (query: string) =>
  search(query)
    .groups.slice(0, 3)
    .flatMap((group) => group.matches.slice(0, 2).map((match) => match.entry.href));

describe("what a word is worth", () => {
  it("does not grow when it is said twice", () => {
    expect(first("teleportation step by step")).toBe("/glossary#quantum-teleportation");
    expect(first("shor algorithm step by step")).toBe("/glossary#shors-algorithm");
    expect(firstOf("lesson", "factor 15 step by step")).toBe(
      "/lessons/quantum-computing/quantum-algorithms-ii/worked-example-factoring-15"
    );
    expect(new Set(hrefs("qubit qubit"))).toEqual(new Set(hrefs("qubit")));
  });

  it("is little for the start of another word, and full for a longer form", () => {
    expect(first("how to read an abstract")).not.toBe("/glossary#qubit-control-readout");
    expect(near("error bars")).not.toContain("/glossary#barren-plateaus");
    expect(near("factor numbers")).toContain("/glossary#shors-algorithm");
  });

  it("does not carry a longer word, except the one being typed", () => {
    // "Copy" is no copyright, "pass" no password and "star" no start.
    expect(near("why cant you copy a qubit")).not.toContain("/terms");
    expect(first("pass")).not.toBe("/glossary#shors-algorithm");
    expect(hrefs("what holds up a white dwarf star")).not.toContain("/start");
    expect(first("encryptio")).toBe(first("encryption"));
  });

  it("is less for the first letters of another word when nothing holds the rest", () => {
    expect(hrefs("black hole")).not.toContain("/glossary#holevo-quantity");
    expect(search("black hole").missing).toContain("hole");
  });

  it("is reported when it was the first half of a name that the site lacks", () => {
    expect(search("work function")).toMatchObject({ how: "partial", missing: ["work"] });
  });
});

describe("a sentence that no page holds whole", () => {
  it.each([
    ["which type of qubit is best", "/lessons/quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms"],
    ["practice problems to revise old ones", "/problems"],
    ["drag and drop gates and see the result", "/simulators/circuit-builder"],
    ["how long until quantum computers are useful", "/lessons/apex/research-methods-and-synthesis/capstone-the-quantum-computing-landscape-today"],
    ["copy unknown state", `${CIRCUITS}/the-no-cloning-theorem`],
    ["why can't I copy an unknown quantum state", "/glossary#no-cloning-theorem"],
    ["my professor said measurement destroys superposition, why", "/glossary#wavefunction-collapse"],
    ["I keep hearing that a qubit can be both zero and one, is that actually true", `${QUBITS}/what-is-a-qubit`],
  ])("%s still leads to what it names", (query, href) => {
    expect(near(query)).toContain(href);
  });

  it("does not ask for a page of the site by a word that is left over", () => {
    expect(first("does looking at something change it")).toBe("/glossary#wavefunction-collapse");
    expect(first("i know nothing about physics")).toBe("/start");
    expect(near("machine learning")).not.toContain("/learn");
    expect(first("changes")).toBe("/changes");
  });

  it("does not count a word that one page only touches on", () => {
    expect(search("quantum gravity").groups).toEqual([]);
    expect(search("quantum zeno effect").groups).toEqual([]);
  });

  it("answers the full name of a person with the surname", () => {
    for (const [name, given] of [["richard feynman", "richard"], ["anton zeilinger", "anton"], ["niels bohr", "niels"], ["lov grover", "lov"]]) {
      const ranked = search(name);
      expect(ranked.groups.length, name).toBeGreaterThan(0);
      expect(ranked, name).toMatchObject({ how: "partial", missing: [given] });
    }
    expect(first("peter shor")).toBe("/glossary#shors-algorithm");
    // Two subjects are not a person.
    expect(search("dirac pauli").missing).toEqual([]);
  });
});

describe("a name with a small word in it", () => {
  it.each([
    ["quantum well", `${MECHANICS}/wave-mechanics/the-infinite-square-well`],
    ["not gate", "/glossary#pauli-matrices"],
    ["can a qubit be both zero and one", `${QUBITS}/what-is-a-qubit`],
    ["particle going through a wall", "/glossary#quantum-tunneling"],
    ["can particles go through walls", "/glossary#quantum-tunneling"],
    ["go through a wall", "/glossary#quantum-tunneling"],
    ["can you copy a quantum state", "/glossary#no-cloning-theorem"],
    ["which way experiment", "/glossary#double-slit-experiment"],
    ["who made this", "/about"],
    ["who made this site", "/about"],
  ])("%s leads to %s", (query, href) => {
    expect(first(query)).toBe(href);
  });

  it("is not a name for each of its words", () => {
    expect(firstOf("lesson", "quantum")).not.toBe(`${MECHANICS}/wave-mechanics/the-infinite-square-well`);
    expect(first("gate")).toBe("/glossary#quantum-gates");
  });

  it("does not put a lesson before the entry called by the whole query", () => {
    expect(first("double slit")).toBe("/glossary#double-slit-experiment");
  });
});

describe("a spelling of its own", () => {
  it.each([
    ["bloch sfere", "bloch sphere"],
    ["foton", "photon"],
    ["hamiltonion", "hamiltonian"],
    ["theroem", "theorem"],
    ["qubtis", "qubits"],
  ])("%s is answered as %s", (typed, meant) => {
    expect(search(typed)).toMatchObject({ how: "corrected", interpretedAs: meant });
    expect(first(typed)).toBe(first(meant));
  });

  it("finds a name typed as one word, though one page writes it so", () => {
    expect(first("braket notation")).toBe("/glossary#dirac-notation");
  });

  it("does not mind a possessive", () => {
    for (const typed of ["planck's constant", "plancks constant"]) {
      expect(hrefs(typed), typed).toEqual(hrefs("planck constant"));
    }
  });

  it("leaves words that the site lacks alone", () => {
    expect(search("noether").groups).toEqual([]);
    expect(near("quantum sensor")).toContain("/current-quantum#ligo-squeezed-light-quantum-sensing-2023");
  });
});

describe("symbols and formulas", () => {
  it.each([
    ["what does |0> mean", "/glossary#dirac-notation"],
    ["|+>", "/glossary#hadamard-gate"],
    ["a†a", "/glossary#ladder-operators"],
    ["sigma_x", "/glossary#pauli-matrices"],
    ["sigma x", "/glossary#pauli-matrices"],
    ["E = hbar omega", "/glossary#quantum-harmonic-oscillator"],
    ["[x,p] = i hbar", "/glossary#commutator"],
    ["⊗", "/glossary#tensor-product"],
    ["e^{i theta}", `${QUBITS}/complex-numbers-for-quantum-mechanics`],
  ])("%s is near the page that defines it", (query, href) => {
    expect(near(query)).toContain(href);
    expect(search(query).groups[0].type).not.toBe("problem");
  });

  it("keeps a letter with what it is tied to", () => {
    expect(first("quantum d-wave")).toBe("/current-quantum#dwave-onchip-cryogenic-control-2026");
    expect(hrefs("quantum annealing d-wave")).not.toContain("/glossary#wavefunction");
    expect(first("x-gate")).toBe(first("x gate"));
  });
});

describe("a term that a lesson defines in its body or a caption", () => {
  const NOISE = "/lessons/quantum-hardware/noise-decoherence-and-scaling";
  it.each([
    ["dynamical decoupling", `${NOISE}/sources-of-noise`],
    ["hahn echo", `${NOISE}/t1-and-t2-decoherence`],
    ["phonon", `${MECHANICS}/classical-to-quantum/the-quantum-harmonic-oscillator`],
    ["unital channel", "/lessons/quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi"],
    ["what holds up a white dwarf star", `${MECHANICS}/identical-particles/the-pauli-exclusion-principle`],
  ])("%s leads its lessons with the one that does", (query, lesson) => {
    expect(firstOf("lesson", query)).toBe(lesson);
  });
});

describe("a query of any kind", () => {
  it("never throws, whatever is typed", () => {
    for (const query of ["feynman e^{i", "richard (", "[x", "\\", "c++ feynman", "constructor", "__proto__ x", "|", "' '", "a†", "日本"]) {
      expect(() => search(query), query).not.toThrow();
    }
  });

  it.each([
    ["one word of 10,000 letters", "qubitsuperposition".repeat(600)],
    ["one of vowels and double l", "alall".repeat(2000)],
    ["words that nobody knows", "zorblax flimture grobnar wexiting plundric snarfled quibbler vortange dremlock ".repeat(3)],
  ])("is answered quickly: %s", (_, query) => {
    search(query);
    const started = performance.now();
    for (let run = 0; run < 10; run += 1) search(query);
    // 2 to 9 ms each where this was written. Before, 2,400 letters
    // in one word took 2.4 seconds. The margin is for a busy machine.
    expect((performance.now() - started) / 10).toBeLessThan(60);
  });
});

type Asked = { q: string; best: string[]; none?: boolean };

/**
 * Queries written by people who had not seen the search. Each set was scored
 * once, unseen, and the causes of its misses were mended afterwards, so the
 * shares below say that nothing broke, not how a new query does. The floors
 * leave room for a new lesson to take a place, not for a cause above to come
 * back.
 */
describe("the query sets", () => {
  const sets = ["dev-beginners", "dev-students", "dev-typing", "held-a", "held-b", "fresh-curious", "fresh-student"];
  const asked = sets.flatMap((set) => JSON.parse(read(`src/lib/search/__tests__/queries/${set}.json`)) as Asked[]);
  const answerable = asked.filter((query) => !query.none);
  const share = (found: (query: Asked) => boolean) => answerable.filter(found).length / answerable.length;
  const holds = (query: Asked, rows: number, groups?: number) =>
    search(query.q)
      .groups.slice(0, groups)
      .some((group) => group.matches.slice(0, rows).some((match) => query.best.includes(match.entry.href)));

  it("puts a best answer first of all", () => {
    expect(answerable.length).toBeGreaterThan(350);
    expect(share((query) => query.best.includes(first(query.q) ?? ""))).toBeGreaterThanOrEqual(0.92);
  });

  it("puts one among the first two of the first three kinds", () => {
    expect(share((query) => holds(query, 2, 3))).toBeGreaterThanOrEqual(0.98);
  });

  it("hides one behind \"Show all\" almost never", () => {
    expect(share((query) => !holds(query, 3))).toBeLessThanOrEqual(0.01);
  });

  it("mostly finds nothing where the site has nothing, and else says that it is not a full answer", () => {
    const absent = asked.filter((query) => query.none).map((query) => search(query.q));
    expect(absent.filter((ranked) => ranked.groups.length === 0).length).toBeGreaterThanOrEqual(11);
    expect(absent.filter((ranked) => ranked.groups.length > 0 && ranked.how !== "partial")).toEqual([]);
  });
});
