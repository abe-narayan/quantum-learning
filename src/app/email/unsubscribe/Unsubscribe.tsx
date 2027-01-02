"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const NAMES: Record<string, string> = {
  progress: "the weekly progress email",
  reviews: "review reminders",
  lessons: "emails about new lessons",
  /** The optional lists. Sign-in codes and account notices are not one of them. */
  all: "study and lesson emails",
};

const never = () => () => {};

/**
 * The page behind the unsubscribe link. Nothing is sent until a button is
 * pressed, because mail scanners open links.
 */
export function Unsubscribe() {
  const token = useSyncExternalStore(
    never,
    () => new URLSearchParams(window.location.search).get("t") ?? "",
    () => null,
  );
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (token === null) {
    return (
      <p className="mt-9" role="status">
        Loading…
      </p>
    );
  }
  // The signed token names the list. The server checks the signature.
  const list = token.split(".")[2] ?? "";
  const settings = (words: string) => (
    <Link href="/account" prefetch={false} className="underline underline-offset-4">
      {words}
    </Link>
  );
  if (!Object.hasOwn(NAMES, list)) {
    return (
      <p className="mt-9 max-w-measure">
        That link is not complete. You can turn email off in your {settings("account settings")}.
      </p>
    );
  }

  async function turnOff(all: boolean) {
    setBusy(true);
    setError("");
    const failed = "That did not save. Check your connection and try again.";
    try {
      const response = await fetch(
        `/api/email/unsubscribe?t=${encodeURIComponent(token ?? "")}${all ? "&all=1" : ""}`,
        { method: "POST" },
      );
      if (response.ok) setDone(NAMES[all ? "all" : list]);
      else setError(((await response.json()) as { error?: string }).error ?? failed);
    } catch {
      setError(failed);
    }
    setBusy(false);
  }

  return (
    <>
      <p role="status" className={done ? "mt-9 max-w-measure" : undefined}>
        {done === NAMES.all
          ? "Done. Study and lesson emails are off. Sign-in codes and notices about your account still come."
          : done
            ? `Done. You won’t get ${done} any more.`
            : ""}
      </p>
      {done ? (
        <p className="mt-3">{settings("Change your email choices")}</p>
      ) : (
        <div className="panel mt-9 max-w-120 p-(--panel-pad)">
          <p>Stop {list === "all" ? "all study and lesson emails" : NAMES[list]}? Your account and progress stay as they are.</p>
          <button type="button" className="btn mt-5 w-full" disabled={busy} onClick={() => turnOff(false)}>
            {list === "all" ? "Turn off study and lesson emails" : "Unsubscribe"}
          </button>
          {list === "all" ? null : (
            <button type="button" className="btn-text mt-2" disabled={busy} onClick={() => turnOff(true)}>
              Turn off all study and lesson emails
            </button>
          )}
          <p role="alert" className="mt-3 empty:mt-0">
            {error}
          </p>
        </div>
      )}
    </>
  );
}
