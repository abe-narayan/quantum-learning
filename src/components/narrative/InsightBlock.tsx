import type { ReactNode } from "react";

/** The one idea to keep from a stretch of a lesson. */
export function InsightBlock({ children }: { children: ReactNode }) {
  return (
    <div className="note">
      <p>Main idea</p>
      {children}
    </div>
  );
}
