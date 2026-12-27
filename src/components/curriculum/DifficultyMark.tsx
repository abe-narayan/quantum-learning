import type { Difficulty } from "@/lib/content/types";

/** What a level asks of the reader, for places that say more than its name. */
export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  foundational: "Needs only school algebra and trigonometry",
  intermediate: "Needs earlier courses",
  advanced: "College-level",
  master: "Graduate-level, with proofs",
};
