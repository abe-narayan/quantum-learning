"use client";

import { useState, useSyncExternalStore } from "react";

/** Umami's own switch: its script sends nothing while this is set. */
const OFF_KEY = "umami.disabled";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function isOff(): boolean {
  try {
    return window.localStorage.getItem(OFF_KEY) !== null;
  } catch {
    return false;
  }
}

/** On /privacy: keeps this browser's visits out of the counts, or puts them back. */
export function VisitCounting() {
  const off = useSyncExternalStore(subscribe, isOff, () => false);
  const [status, setStatus] = useState("");

  function change() {
    try {
      if (off) window.localStorage.removeItem(OFF_KEY);
      else window.localStorage.setItem(OFF_KEY, "1");
      const stillOff = navigator.doNotTrack === "1" ? "Do Not Track is on in your browser, so your visits still aren’t counted." : "";
      setStatus(off ? stillOff || "Your visits are counted again." : "Done. Visits from this browser aren’t counted.");
    } catch {
      setStatus("Your browser doesn’t let this site save the choice. Do Not Track works instead.");
    }
    listeners.forEach((listener) => listener());
  }

  return (
    <div className="not-prose mt-4 flex max-w-measure flex-wrap items-center gap-x-6 gap-y-1">
      <button type="button" className="btn-text" onClick={change}>
        {off ? "Count my visits again" : "Don’t count my visits in this browser"}
      </button>
      <p role="status">{status}</p>
    </div>
  );
}
