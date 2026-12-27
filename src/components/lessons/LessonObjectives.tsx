import type { ReactNode } from "react";

/** What the reader will be able to do, set as ordinary text of the lesson. */
export function LessonObjectives({ objectives }: { objectives: ReactNode[] }) {
  if (objectives.length === 0) return null;

  return (
    <>
      <p className="mt-7 font-sans text-t2 font-semibold">By the end you can</p>
      <ul>
        {objectives.map((objective, i) => (
          <li key={i}>{objective}</li>
        ))}
      </ul>
    </>
  );
}
