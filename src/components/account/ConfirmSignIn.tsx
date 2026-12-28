"use client";

import Link from "next/link";
import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { call } from "./api";
import { FieldError } from "@/components/ui/FieldError";
import { CHECK_KEY } from "./enabled";
import { KeepSignedIn } from "./CodeStep";
import { NEEDS_COOKIES } from "./SignIn";

const onHashChange = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

/** Set before the request, so that no tab can sync in between. Returns the undo. */
function holdSync(): () => void {
  try {
    const before = window.localStorage.getItem(CHECK_KEY);
    window.localStorage.setItem(CHECK_KEY, "1");
    return before ? () => {} : () => window.localStorage.removeItem(CHECK_KEY);
  } catch {
    // With storage blocked there is nothing here to send.
    return () => {};
  }
}

/** The page the emailed link opens. It signs in only on a button press, so a
 *  mail scanner that follows the link cannot use it up. */
export function ConfirmSignIn() {
  // After the #, so that the token is never sent to the server with the page.
  const token = useSyncExternalStore(
    onHashChange,
    () => new URLSearchParams(window.location.hash.slice(1)).get("token_hash") ?? "",
    () => null,
  );
  const [keep, setKeep] = useState(false);
  const [error, setError] = useState("");
  const [refused, setRefused] = useState(false);
  const [busy, setBusy] = useState(false);
  const errorId = useId();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const release = holdSync();
    const result = await call<{ isNew: boolean }>("/api/auth/verify", "POST", {
      token_hash: token,
      keep,
      next: "/account",
    });
    if (result.ok) {
      // Replaced, so that Back does not return to a spent link.
      window.location.replace(result.data.isNew ? "/account?welcome=1" : "/account");
      return;
    }
    release();
    setBusy(false);
    setRefused(result.status === 403);
    setError(result.error);
  }

  if (token === null) {
    return (
      <p className="mt-9" role="status">
        Loading…
      </p>
    );
  }
  if (!navigator.cookieEnabled) return <p className="mt-9">{NEEDS_COOKIES}</p>;
  const toSignIn = (
    <p className="mt-3">
      <Link
        href={refused ? "/account?problem=age" : "/account?signin=1"}
        prefetch={false}
        className="underline underline-offset-4"
      >
        Go to sign in
      </Link>
    </p>
  );
  if (!token) {
    return (
      <div className="mt-9">
        <p>That link is not complete.</p>
        {toSignIn}
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="panel mt-9 max-w-120 p-(--panel-pad)">
      <p>Press the button to finish signing in on this device.</p>
      <div className="mt-2">
        <KeepSignedIn checked={keep} onChange={setKeep} />
      </div>
      <button type="submit" className="btn mt-3 w-full" aria-disabled={busy || undefined}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <FieldError id={errorId}>{error}</FieldError>
      {error ? toSignIn : null}
    </form>
  );
}
