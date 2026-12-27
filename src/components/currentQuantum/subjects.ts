import type { CurrentQuantumCategory } from "@/lib/content/currentQuantum/types";

/** Menu order. */
export const SUBJECT_LABELS: Record<CurrentQuantumCategory, string> = {
  algorithms: "Algorithms",
  "error correction": "Error correction",
  "hardware milestone": "Hardware milestone",
  "quantum networking": "Quantum networking",
  sensing: "Sensing",
  cryptography: "Cryptography",
  // Holds a proposal, a theorem and a prize as well as experiments. The id
  // stays, so old `?subject=` links still work.
  "historical experiment": "History",
};

/** The value of `?subject=` in the address bar. */
export function subjectId(category: CurrentQuantumCategory): string {
  return category.replaceAll(" ", "-");
}
