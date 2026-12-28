"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { passwordProblem } from "@/lib/accounts/password";
import { askForMail, codeIsWaiting } from "./api";
import { CodeStep } from "./CodeStep";
import { PasswordField } from "./PasswordField";
import { startSync, stopSync } from "./sync";

/** Sets a first password or changes one, the same way as on the sign-in panel:
 *  nothing is stored until a code sent to the account's address is typed in. */
export function PasswordSettings({ email }: { email: string }) {
  const [step, setStep] = useState<"closed" | "password" | "code">("closed");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const codeRef = useRef<HTMLHeadingElement>(null);

  // What was pressed goes away at every step, and the focus with it.
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    if (step === "password") inputRef.current?.focus();
    else if (step === "code") codeRef.current?.focus();
    else (statusRef.current?.textContent ? statusRef : openRef).current?.focus();
  }, [step]);

  function close(message: string) {
    setPassword("");
    setError("");
    setStep("closed");
    setStatus(message);
    // It stopped while the sign-in was being replaced.
    startSync();
  }

  async function askForCode(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const wrong = passwordProblem(password, email);
    if (wrong) {
      setError(wrong);
      inputRef.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    const result = await askForMail(email, false, true);
    setBusy(false);
    if (!result.ok && !codeIsWaiting(email, false, true)) {
      setError(result.error);
      return;
    }
    // Saving it ends every older sign-in, this browser's too, and a request
    // sent with the old one would sign the reader out.
    stopSync();
    setStep("code");
  }

  return (
    <>
      {step === "closed" ? (
        <button
          ref={openRef}
          type="button"
          className="btn-text mt-1"
          onClick={() => {
            setStatus("");
            setStep("password");
          }}
        >
          Set or change your password
        </button>
      ) : null}
      <p ref={statusRef} tabIndex={-1} role="status">
        {status}
      </p>
      {step === "password" ? (
        <form noValidate onSubmit={askForCode} className="max-w-112">
          {/* So that a password manager knows whose password this is. */}
          <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
          <PasswordField
            label="New password"
            choosing
            value={password}
            onChange={setPassword}
            error={error}
            inputRef={inputRef}
          />
          <p className="small mt-1">We email you a code to check that it’s you. Saving a new password signs you out on your other devices.</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-6">
            <button type="submit" className="btn min-w-40" aria-disabled={busy || undefined}>
              {busy ? "Sending…" : "Email me a code"}
            </button>
            <button type="button" className="btn-text" onClick={() => close("")}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}
      {step === "code" ? (
        <div className="max-w-112">
          <h3 ref={codeRef} tabIndex={-1} className="mt-4 !mb-0 font-semibold">
            Check your email
          </h3>
          <CodeStep
            email={email}
            password={password}
            returning
            signedIn
            next="/account"
            submitLabel="Save password"
            backLabel="Cancel"
            onDone={({ passwordSaved }) =>
              close(passwordSaved === false ? "Your password was not saved. Try again in a minute." : "Your password is saved.")
            }
            onBack={() => close("")}
            onNoAccount={(why) => close(why)}
          />
        </div>
      ) : null}
    </>
  );
}
