import { describe, expect, it } from "vitest";
import { titleRuns } from "../catalogTitle";
import { getAllProblemMeta } from "../metaRegistry";

/** What a reader reads: the text of each run, formulas between « ». */
const shown = (title: string) =>
  (titleRuns(title) ?? [{ text: title }])
    .map((run) => ("html" in run ? `«${run.html.replace(/<[^>]+>/g, "")}»` : run.text))
    .join("");

describe("titles as /problems and /review show them", () => {
  it("sends nothing extra for a title shown as typed", () => {
    expect(titleRuns("Which State Fails Normalization?")).toBeUndefined();
  });

  it("curls quotes and apostrophes", () => {
    expect(shown("What's True of 'Complete' Sets")).toBe("What’s True of ‘Complete’ Sets");
  });

  it("typesets equations typed as text, spaced or not", () => {
    expect(shown("Total Energy at x=2, p=6")).toBe("Total Energy at «x=2,» «p=6»");
    expect(shown("Why m = 1/2 Fails")).toBe("Why «m=1/2» Fails");
  });

  it("leaves words around '=' and half-bracketed numbers as text", () => {
    expect(shown("SWAP Overhead for Control=1, Target=4")).toBe("SWAP Overhead for Control=1, Target=4");
    expect(shown("Confirming gcd(7, 15) = 1")).toBe("Confirming gcd(7, 15) = 1");
    expect(shown("π-Pulse Duration")).toBe("«π»-Pulse Duration");
  });

  it("sets function names upright", () => {
    const html = JSON.stringify(titleRuns("Why P₁(t)=sin²(θ/2), Not sin²(θ)"));
    expect(html).toContain("<mi>sin</mi>");
    expect(html).not.toContain("<mi>s</mi>");
  });

  it("typesets a bracket as one piece, with indices", () => {
    expect(shown("The [Lz, L²] Commutator Matrix")).toBe("The «[Lz,L2]» Commutator Matrix");
    expect(shown("[p,x] From [x,p]")).toBe("«[p,x]» From «[x,p]»");
    expect(shown("The (0,0) Entry of [Jx,Jy] − iJz at j=2")).toBe("The (0,0) Entry of «[Jx,Jy]−iJz» at «j=2»");
    expect(shown("Comparing [[n,k,d]] for Two Codes")).toBe("Comparing «[[n,k,d]]» for Two Codes");
    expect(JSON.stringify(titleRuns("Why the Full Hamiltonian Commutes With Lz"))).toContain("<msub>");
  });

  it("typesets short function calls and roots", () => {
    expect(shown("Real Part of P(x)")).toBe("Real Part of «P(x)»");
    expect(JSON.stringify(titleRuns("What the √N Bound Fixes"))).toContain("<msqrt>");
  });

  it("typesets every title without a math error", () => {
    const broken = getAllProblemMeta().filter(({ title }) => shown(title).includes("math-error") || JSON.stringify(titleRuns(title) ?? []).includes("math-error"));
    expect(broken.map(({ title }) => title)).toEqual([]);
  });
});
