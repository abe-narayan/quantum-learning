"use client";

import type { MouseEvent, ReactNode } from "react";
import { useReportDialog } from "./useReportDialog";

/** A link to `/report` that opens the dialog in place when JavaScript runs. */
export function ReportLink({
  page,
  online,
  title,
  className = "btn-text",
  children = "Report a mistake",
}: {
  /** For the address of `/report`. The dialog reads the page itself. */
  page?: string;
  /** Whether this site can receive reports: `accountsEnabled()` on the server.
   *  Required, because a link that guesses offers a button that always fails. */
  online: boolean;
  title?: string;
  className?: string;
  children?: ReactNode;
}) {
  const { show, preload, dialog } = useReportDialog({ online, title });

  function open(event: MouseEvent) {
    // Opening in a new tab stays a plain link.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show();
  }

  return (
    <>
      <a
        href={page ? `/report?page=${encodeURIComponent(page)}` : "/report"}
        onPointerEnter={preload}
        onFocus={preload}
        onClick={open}
        aria-haspopup="dialog"
        className={className}
      >
        {children}
      </a>
      {dialog}
    </>
  );
}
