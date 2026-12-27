"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// A jump by a plain `#` link makes a history entry without Next's state. Next
// ignores Back onto such an entry, so after leaving the page the other one
// stayed on screen under this address. The entry gets this page's state.
export function KeepHistoryState() {
  const path = usePathname();
  useEffect(() => {
    let state: unknown = window.history.state;
    const keep = () => {
      // Back onto another page's entry can also fire this, before this page is gone.
      if (window.location.pathname !== path) return;
      if (window.history.state) state = window.history.state;
      else window.history.replaceState(state, "");
    };
    window.addEventListener("hashchange", keep);
    return () => window.removeEventListener("hashchange", keep);
  }, [path]);

  return null;
}
