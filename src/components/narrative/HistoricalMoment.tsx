import type { ReactNode } from "react";

/** A dated moment in the history of the subject. */
export function HistoricalMoment({
  date,
  place,
  children,
}: {
  date: string;
  place?: string;
  children: ReactNode;
}) {
  return (
    <div className="note">
      <p>{["History", date, place].filter(Boolean).join(", ")}</p>
      {children}
    </div>
  );
}
