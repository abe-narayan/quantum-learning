import type { ReactNode } from "react";

/** The opening of a lesson, set as an ordinary first paragraph. */
export function LessonHook({
  children,
}: {
  /** Lessons still pass it; nothing prints it. */
  eyebrow?: string;
  children: ReactNode;
}) {
  // A `div`, not a `p`: MDX has already wrapped the text in one.
  return <div>{children}</div>;
}
