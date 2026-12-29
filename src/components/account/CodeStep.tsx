"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { FieldError } from "@/components/ui/FieldError";
import { countVisit } from "@/lib/visitCounts";
import { askForMail, call, codeUsed } from "./api";

export function KeepSignedIn({ checked, onChange }: { checked: boolean; onChange: (keep: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-start gap-3 py-2.5 text-balance">
      <input
        type="checkbox"
        name="keep"
        className="mt-0.5"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      Keep me signed in after I close the browser (uses a cookie)
    </label>
  );
}

/** `passwordSaved` is false when the reader is signed in and the password they chose is not stored. */
export type SignedInResult = { isNew: boolean; next: string; passwordSaved?: false };

/** The code from the email. With `password`, the code also saves it. */
export function CodeStep({
  email,
  password,
  returning,
  signedIn = false,
  keep,
  next,
  submitLabel = "Sign in",
  backLabel = "Use a different address",
  onKeep,
  onDone,
  onBack,
  onNoAccount,
}: {
  email: string;
  password?: string;
  returning: boolean;
  /** Changing the password of the account that is open: there is no doubt that it
   *  exists, and the server keeps this browser's "Keep me signed in". */
  signedIn?: boolean;
  keep?: boolean;
  next: string;
  submitLabel?: string;
  backLabel?: string;
  onKeep?: (keep: boolean) => void;
  onDone: (result: SignedInResult) => void;
  onBack: () => void;
  /** The age question has to be answered (again) before this can go on. */
  onNoAccount: (why: string) => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  /** Signed in, but the password did not reach the account. */
  const [unsaved, setUnsaved] = useState<SignedInResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const errorId = useId();

  useEffect(() => {
    if (unsaved) continueRef.current?.focus();
  }, [unsaved]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    // Pasted codes arrive with spaces or a dash in them.
    const digits = code.replace(/\D/g, "");
    if (digits.length < 6) {
      setError("Enter the code from the email. It is all numbers.");
      inputRef.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    setStatus("");
    const result = await call<SignedInResult>("/api/auth/verify", "POST", {
      email,
      code: digits,
      ...(password === undefined ? {} : { password }),
      keep,
      next,
    });
    if (result.ok) {
      codeUsed(email);
      if (result.data.passwordSaved === false && !signedIn) setUnsaved(result.data);
      else onDone(result.data);
      return;
    }
    if (!signedIn) countVisit("Sign-in failed");
    // Something failed after the code was accepted, which spent it.
    if (result.status === 403 || result.status === 500) codeUsed(email);
    if (result.status === 403) {
      onNoAccount(result.error);
      return;
    }
    setBusy(false);
    setError(result.error);
    inputRef.current?.focus();
  }

  async function resend() {
    setError("");
    setStatus("Asking…");
    const result = await askForMail(email, !returning, password !== undefined);
    if (!result.ok && result.status === 403) onNoAccount(result.error);
    // The route answers before the mail service is called, so it cannot say
    // that anything was sent.
    else setStatus(result.ok ? "Asked for a new code. It can take a minute. If none arrives, wait a minute and ask again." : result.error);
  }

  if (unsaved) {
    return (
      <div role="alert" className="mt-3">
        <p>
          You’re signed in, but your password wasn’t saved. You can set it on the account page, or keep signing in with
          an emailed code.
        </p>
        <button ref={continueRef} type="button" className="btn mt-4 w-full" onClick={() => onDone(unsaved)}>
          Continue
        </button>
      </div>
    );
  }

  const sent = password === undefined ? "a code and a link" : "a code";
  return (
    <form noValidate onSubmit={submit} className="mt-3">
      <p className="break-words">
        {returning && !signedIn ? (
          <>
            If <b>{email}</b> has an account, we’ve asked for an email with {sent} to be sent to it.
          </>
        ) : (
          <>
            We’ve asked for an email with {sent} to be sent to <b>{email}</b>.
          </>
        )}{" "}
        It can take a minute. Check the spam folder too. Use the newest code.
      </p>
      <label className="mt-4 block">
        <span className="font-semibold">Code from the email</span>
        <input
          ref={inputRef}
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          spellCheck={false}
          maxLength={20}
          className="field mt-2 tabular-nums"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
      </label>
      <FieldError id={errorId}>{error}</FieldError>
      {onKeep ? (
        <div className="mt-2">
          <KeepSignedIn checked={keep === true} onChange={onKeep} />
        </div>
      ) : null}
      <button type="submit" className="btn mt-3 w-full" aria-disabled={busy || undefined}>
        {busy ? "Checking…" : submitLabel}
      </button>
      <div className="mt-2 flex flex-wrap gap-x-6">
        <button type="button" className="btn-text" onClick={resend}>
          Send a new code
        </button>
        <button type="button" className="btn-text" onClick={onBack}>
          {backLabel}
        </button>
      </div>
      <p role="status" className="small min-h-6">
        {status}
      </p>
    </form>
  );
}
