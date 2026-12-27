"use client";

import { useState } from "react";
import { useHydrated } from "./useHydrated";
import { useReportDialog } from "./useReportDialog";

/**
 * "Yes" sends nothing. "Not really" opens the report dialog for this lesson.
 * Mounted only where reports can be received.
 */
export function WasThisClear() {
  const hydrated = useHydrated();
  const [yes, setYes] = useState(false);
  const { show, preload, dialog } = useReportDialog({ online: true, kind: "unclear", title: "What was not clear?" });
  if (!hydrated) return null;

  return (
    <div role="group" aria-label="Was this clear?" className="flex min-h-11 flex-wrap items-center gap-x-5">
      {yes ? null : (
        <>
          <span aria-hidden="true">Was this clear?</span>
          <button type="button" onClick={() => setYes(true)} className="btn-text min-w-11">
            Yes
          </button>
          <button type="button" onPointerEnter={preload} onFocus={preload} onClick={show} className="btn-text">
            Not really
          </button>
        </>
      )}
      <span role="status">{yes ? "Glad to hear it." : null}</span>
      {dialog}
    </div>
  );
}
