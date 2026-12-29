import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { ATOMS } from "../question";

const flat = (text: string) => text.replace(/\*\*/g, "").replace(/[’]/g, "'").replace(/\s+/g, " ");
const lesson = flat(
  readFileSync(path.join(process.cwd(), "src/content/lessons/quantum-computing/qubits-and-quantum-states/what-is-a-qubit.mdx"), "utf8"),
);

it("says what the first lesson says", () => {
  for (const { label, value, up } of ATOMS.options) {
    // The lesson gives each answer a reason too: "All up. They were sorted for that already".
    const shown = new RegExp(`label: "${label}[^"]*", value: "${value}", picture: <ScreenSpots up=\\{${up}\\} down=\\{${Number((1 - up).toFixed(2))}\\} />`);
    expect(lesson).toMatch(shown);
  }
  expect(lesson).toContain('correctValue="half"');
  expect(lesson).toContain(flat(ATOMS.explanation).replace(/ Each atom now.*/, ""));
  expect(ATOMS.options.find(({ value }) => value === "half")?.up).toBe(0.5);
  expect(lesson).toContain("## Is a qubit like a spinning coin?");
});
