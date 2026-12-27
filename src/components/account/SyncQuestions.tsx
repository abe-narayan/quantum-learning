"use client";

/*
 * The two things a reader may have to answer before this browser and the
 * account are joined. Both are on the account page, and the sync sends nothing
 * while either is open.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FieldError } from "@/components/ui/FieldError";
import { call } from "./api";
import { CHECK_KEY } from "./enabled";
import { addToAccount, keepAccountOnly, stopSync, syncNow } from "./sync";

/** Two answers of equal weight, side by side. */
export const BOTH_EQUAL =
  "min-h-12 flex-1 basis-48 rounded-[3px] px-4 py-2 font-semibold text-balance ring-2 ring-ink ring-inset underline-offset-4 hover:underline";

function Question({ title, children }: { title: string; children: ReactNode }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <div className="panel mt-9 max-w-148 p-(--panel-pad)">
      <h2 ref={headingRef} tabIndex={-1} className="!m-0 !text-t4">
        {title}
      </h2>
      {children}
    </div>
  );
}

/** Signs out and leaves this browser's progress as it is. */
function SignOutInstead({ label }: { label: string }) {
  const [error, setError] = useState("");

  async function signOut() {
    setError("");
    const result = await call("/api/auth/signout", "POST");
    if (!result.ok) {
      setError(result.error);
      return;
    }
    stopSync();
    window.localStorage.removeItem(CHECK_KEY);
    window.location.assign("/account?done=signedout");
  }

  return (
    <>
      <button type="button" className="btn-text" onClick={signOut}>
        {label}
      </button>
      <FieldError id="sign-out-instead-error">{error}</FieldError>
    </>
  );
}

/** After an emailed link, which anyone could have sent. */
export function CheckAddress({ email }: { email: string }) {
  function yes() {
    window.localStorage.removeItem(CHECK_KEY);
    void syncNow(true);
  }
  return (
    <Question title="Check the address">
      <p className="mt-2 break-words">
        You’re now signed in as <b translate="no">{email}</b>. Nothing saved in this browser has been sent to that
        account yet.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" className="btn" onClick={yes}>
          Yes, that’s me
        </button>
        <SignOutInstead label="Not you? Sign out" />
      </div>
    </Question>
  );
}

/** A different account signed in on a browser that already held progress. */
export function OtherAccount({ email }: { email: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [adding, setAdding] = useState(false);
  /** Removing erases work that may exist nowhere else, so it is asked twice. */
  const [asking, setAsking] = useState(false);
  const askRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLHeadingElement>(null);
  const wasAsking = useRef(false);

  useEffect(() => {
    if (asking) confirmRef.current?.focus();
    else if (wasAsking.current) askRef.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  async function add() {
    if (busy || adding) return;
    setAdding(true);
    setError("");
    await addToAccount();
    setAdding(false);
  }

  async function replace() {
    if (busy || adding) return;
    setBusy(true);
    setError("");
    if (await keepAccountOnly()) {
      window.location.reload();
      return;
    }
    setBusy(false);
    setError("We couldn’t reach your account, so nothing was removed. Try again when you’re connected.");
  }

  return (
    <Question title="This browser holds progress from another account">
      <p className="mt-2 break-words">
        You’re signed in as <b translate="no">{email}</b>. The two haven’t been mixed.
      </p>
      <p className="mt-2">
        Using only your account’s progress removes what is saved in this browser, so anything the other account hadn’t
        synced is lost.
      </p>
      {asking ? (
        <div className="mt-4 border-l-3 border-ink pl-5">
          <h3 ref={confirmRef} tabIndex={-1} className="!m-0 font-semibold">
            Remove what is saved in this browser?
          </h3>
          <p className="mt-1">Your account’s progress takes its place. This can’t be undone.</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6">
            <button type="button" className="btn min-w-43" aria-disabled={busy || undefined} onClick={replace}>
              {busy ? "Removing…" : "Remove and continue"}
            </button>
            <button type="button" className="btn-text" disabled={busy} onClick={() => setAsking(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-3">
          <button ref={askRef} type="button" className={BOTH_EQUAL} onClick={() => setAsking(true)}>
            Use my account’s progress only
          </button>
          <button type="button" className={BOTH_EQUAL} aria-disabled={adding || undefined} onClick={add}>
            {adding ? "Adding…" : "Add this browser’s progress to my account"}
          </button>
        </div>
      )}
      <FieldError id="other-account-error">{error}</FieldError>
      <p className="mt-2">
        <SignOutInstead label="Sign out instead" />
      </p>
    </Question>
  );
}
