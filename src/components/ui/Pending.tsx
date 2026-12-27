"use client";

import { useLinkStatus } from "next/link";
import { cn } from "@/lib/utils";
import { LoadingMark } from "./LoadingMark";

/**
 * Says that a click on the surrounding `<Link>` was taken, when the next page
 * is slow to come. The mark goes after a row's name and takes no room. The bar
 * goes where the current-page bar sits, placed by `className`.
 */
export function Pending({ bar = false, className }: { bar?: boolean; className?: string }) {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      data-pending={pending || undefined}
      className={cn(bar ? "pending-bar" : "pending-mark", className)}
    >
      {pending && !bar ? <LoadingMark small /> : null}
    </span>
  );
}
