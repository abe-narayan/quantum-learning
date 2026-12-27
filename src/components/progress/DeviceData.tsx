"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { call } from "@/components/account/api";
import { hasSession } from "@/components/account/enabled";
import { clearDevice, collectBackup, importBackup } from "@/lib/learning/backup";
import { downloadFile } from "@/lib/learning/download";
import { savePrefs, type LearningSnapshot } from "@/lib/learning/useLearningSnapshot";

/** A real backup is far smaller; this only stops a wrong file from being read
 *  whole into memory. */
const MAX_BACKUP_BYTES = 2 * 1024 * 1024;

/**
 * The reader's controls over what is kept here: the switch that hides every
 * progress readout, the progress file, and deleting it all. Everything acts on
 * this browser's storage only; nothing is sent anywhere.
 */
export function DeviceData({ snapshot }: { snapshot: LearningSnapshot }) {
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const clearRef = useRef<HTMLButtonElement>(null);
  const hideRef = useRef<HTMLInputElement>(null);
  /** Where the hide switch sat on screen when it was pressed. */
  const hideTop = useRef<number | null>(null);
  const hidden = snapshot.prefs.hideProgress;

  // Pressing it removes or restores everything above; the page scrolls so that
  // the switch, and what it says, stay where the reader is looking.
  useLayoutEffect(() => {
    if (hideTop.current === null || !hideRef.current) return;
    window.scrollBy({ top: hideRef.current.getBoundingClientRect().top - hideTop.current, behavior: "instant" });
    hideTop.current = null;
  }, [hidden]);

  function download() {
    try {
      const backup = collectBackup(window.localStorage, new Date());
      downloadFile(
        `studyquantum-progress-${backup.exportedAt.slice(0, 10)}.json`,
        JSON.stringify(backup, null, 2),
        "application/json"
      );
      setMessage("Downloaded your progress file.");
    } catch {
      setMessage("This browser won’t let the page read what it stored, so there’s nothing to download.");
    }
  }

  async function restore(file: File) {
    if (file.size > MAX_BACKUP_BYTES) {
      setMessage("That file is too large to be a progress file.");
      return;
    }
    let result: ReturnType<typeof importBackup>;
    try {
      result = importBackup(window.localStorage, await file.text());
    } catch {
      setMessage("This browser couldn’t read the file or save it. Check that site data is allowed.");
      return;
    }
    if (!result.ok) {
      setMessage(result.reason);
      return;
    }
    setMessage("Restored. Reloading the page.");
    window.setTimeout(() => window.location.reload(), 900);
  }

  async function clearAll() {
    // Left signed in, the account's copy would be back at the next sync.
    if (hasSession()) {
      const result = await call("/api/auth/signout", "POST");
      if (!result.ok) {
        setMessage("We couldn’t sign you out, so nothing was deleted. Try again when you’re connected.");
        return;
      }
    }
    try {
      clearDevice(window.localStorage, window.sessionStorage);
    } catch {
      setMessage("This browser blocks site data, so there’s nothing stored to delete.");
      return;
    }
    window.location.reload();
  }

  function keep() {
    setAsking(false);
    clearRef.current?.focus();
  }

  return (
    <section id="data" aria-labelledby="data-heading" className="mt-(--gap-section) max-w-195">
      <h2 id="data-heading">Your data</h2>
      <label className="mt-5 flex min-h-11 items-center gap-3">
        <input
          ref={hideRef}
          type="checkbox"
          checked={hidden}
          onChange={(e) => {
            hideTop.current = e.target.getBoundingClientRect().top;
            savePrefs({ ...snapshot.prefs, hideProgress: e.target.checked });
          }}
        />
        Hide streaks and progress
      </label>
      <p className="cap mt-3">
        Clearing site data deletes your progress, and some browsers clear it on their own after a while. A progress file
        is a copy you keep, and you can use it to move your work to another device.
      </p>
      <div className="mt-2 flex flex-wrap gap-x-7">
        <button type="button" onClick={download} className="btn-text">
          Download progress file
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="btn-text">
          Restore from a file
        </button>
        <button
          ref={clearRef}
          type="button"
          aria-expanded={asking}
          onClick={() => setAsking((open) => !open)}
          className="btn-text"
        >
          Clear everything on this device
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void restore(file);
            e.target.value = "";
          }}
        />
      </div>
      {asking ? (
        <div
          className="panel mt-4 px-(--panel-pad) py-6"
          onKeyDown={(e) => {
            if (e.key === "Escape") keep();
          }}
        >
          <p className="max-w-measure">
            This deletes your progress, saved lessons, notes, goal and settings from this browser. It can’t be undone
            without a progress file.
            {hasSession() ? " It also signs you out. The copy in your account stays." : ""}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-2">
            <button type="button" onClick={clearAll} className="btn">
              Delete everything
            </button>
            <button type="button" autoFocus onClick={keep} className="btn-text">
              Cancel
            </button>
          </div>
        </div>
      ) : null}
      <p role="status" className="small mt-2 min-h-6">
        {message}
      </p>
    </section>
  );
}
