import type { ReactNode } from "react";

const LABELS = { note: "Note", warning: "Careful", mistake: "Common mistake" };

/**
 * An aside in a lesson. The label is the only thing that tells the three kinds
 * apart. `mistake` is for what students reliably get wrong.
 *
 * A `div`, not an `aside`: an `aside` outside an `article` or `section` is a
 * page landmark, and a lesson has several of these.
 */
export function Callout({ type = "note", children }: { type?: keyof typeof LABELS; children: ReactNode }) {
  return (
    <div className="note">
      <p>{LABELS[type]}</p>
      {children}
    </div>
  );
}
