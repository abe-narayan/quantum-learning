import type { FormEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { COLUMN_PAD } from "./classes";

export const PAGE_FIELD_ID = "search-page-field";

/** The form at the top of /search. It goes to /search?q= by itself, so it
 *  works before the page's script has loaded. */
export function PageField({ children, onSubmit }: { children: ReactNode; onSubmit?: (event: FormEvent) => void }) {
  return (
    <form role="search" action="/search" method="get" onSubmit={onSubmit} className="wrap">
      <div className={cn("pt-5", COLUMN_PAD)}>{children}</div>
    </form>
  );
}
