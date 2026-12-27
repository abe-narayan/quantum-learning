"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AGE_BLOCK_COOKIE, ageGroup, blockedByAge } from "@/lib/accounts/age";
import { FieldError } from "@/components/ui/FieldError";
import type { Provider } from "@/lib/accounts/types";
import { rememberOffer } from "./AccountOffer";
import { call } from "./api";
import { GitHubMark, GoogleMark } from "./BrandIcons";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const REFUSED_LINE =
  "You can’t make an account here. Everything on the site works without one, and your progress is saved in this browser.";

export const NEEDS_COOKIES = "Signing in needs cookies. Everything else works without them.";

/** Why the provider round trip ended back here (`/account?problem=`). */
const PROBLEMS: Record<string, string> = {
  cancelled: "Sign-in was cancelled. Nothing changed.",
  expired: "That sign-in took too long. Try again.",
  age: "That sign-in has no account here yet. To make one, answer the question below first.",
  failed: "Sign-in didn’t work. Your progress is saved in this browser. Try again in a minute.",
};

const PROVIDER_BUTTON =
  "flex min-h-12 w-full items-center justify-center gap-2.5 rounded-[3px] border px-3 py-2 text-t1 font-medium no-underline underline-offset-4 hover:underline";

// Google's published colors for its button on light and dark ground.
const GOOGLE_BUTTON =
  "border-[light-dark(#747775,#8e918f)] bg-[light-dark(#ffffff,#131314)] text-[light-dark(#1f1f1f,#e3e3e3)]";

export function KeepSignedIn({ checked, onChange }: { checked: boolean; onChange: (keep: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" name="keep" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      Keep me signed in on this device (uses a cookie)
    </label>
  );
}

/** Month and year of birth, with no default and nothing to say what passes. */
function AgeQuestion({ onPassed, onRefused }: { onPassed: () => void; onRefused: () => void }) {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const monthRef = useRef<HTMLSelectElement>(null);
  const yearRef = useRef<HTMLSelectElement>(null);
  const errorId = useId();
  const thisYear = new Date().getFullYear();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!month || !year) {
      setError("Choose both a month and a year.");
      (month ? yearRef : monthRef).current?.focus();
      return;
    }
    const group = ageGroup(Number(month), Number(year));
    if (group === "under13") {
      // Nothing is sent. The cookie lasts until the browser closes.
      document.cookie = `${AGE_BLOCK_COOKIE}=1; Path=/; SameSite=Lax`;
      onRefused();
      return;
    }
    setBusy(true);
    setError("");
    const result = await call("/api/auth/age", "POST", { under16: group === "under16" });
    setBusy(false);
    if (result.ok) onPassed();
    else if (result.status === 403) onRefused();
    else setError(result.error);
  }

  const describedBy = error ? errorId : undefined;
  return (
    <form noValidate onSubmit={submit} className="mt-4">
      <fieldset>
        <legend className="font-semibold">When were you born?</legend>
        <div className="mt-2 grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
          <label className="block">
            <span className="text-t1">Month</span>
            <select
              ref={monthRef}
              name="birth-month"
              autoComplete="off"
              className="field mt-1"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              aria-invalid={error && !month ? true : undefined}
              aria-describedby={describedBy}
            >
              <option value="">Choose</option>
              {MONTHS.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-t1">Year</span>
            <select
              ref={yearRef}
              name="birth-year"
              autoComplete="off"
              className="field mt-1"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              aria-invalid={error && !year ? true : undefined}
              aria-describedby={describedBy}
            >
              <option value="">Choose</option>
              {Array.from({ length: thisYear - 1899 }, (_, i) => thisYear - i).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>
      <FieldError id={errorId}>{error}</FieldError>
      <button type="submit" className="btn mt-4 w-full" aria-disabled={busy || undefined}>
        {busy ? "Checking…" : "Continue"}
      </button>
    </form>
  );
}

function ProviderChoices({
  providers,
  next,
  keep,
}: {
  providers: Provider[];
  next: string;
  keep: boolean;
}) {
  const href = (provider: Provider) =>
    `/api/auth/start?${new URLSearchParams({ provider, next, ...(keep ? { keep: "1" } : {}) })}`;
  // Plain links: a full page load leaves for the provider, and nothing may prefetch them.
  return (
    <ul className="mt-4 grid gap-3">
      {providers.includes("google") ? (
        <li>
          <a href={href("google")} className={`${PROVIDER_BUTTON} ${GOOGLE_BUTTON}`}>
            <GoogleMark />
            Continue with Google
          </a>
        </li>
      ) : null}
      {providers.includes("github") ? (
        <li>
          <a href={href("github")} className={`${PROVIDER_BUTTON} border-ink bg-panel text-ink`}>
            <GitHubMark />
            Continue with GitHub
          </a>
        </li>
      ) : null}
    </ul>
  );
}

function CodeStep({
  email,
  returning,
  keep,
  next,
  onKeep,
  onDone,
  onBack,
  onNoAccount,
}: {
  email: string;
  returning: boolean;
  keep: boolean;
  next: string;
  onKeep: (keep: boolean) => void;
  onDone: (result: { isNew: boolean; next: string }) => void;
  onBack: () => void;
  /** The age question has to be answered (again) before this can go on. */
  onNoAccount: (why: string) => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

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
    const result = await call<{ isNew: boolean; next: string }>("/api/auth/verify", "POST", {
      email,
      code: digits,
      keep,
      next,
    });
    if (result.ok) {
      onDone(result.data);
      return;
    }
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
    const result = await call("/api/auth/email", "POST", { email, new: !returning });
    if (!result.ok && result.status === 403) onNoAccount(result.error);
    // The route answers before the mail service is called, so it cannot say
    // that anything was sent.
    else setStatus(result.ok ? "Asked for a new code. It can take a minute. If none arrives, wait a minute and ask again." : result.error);
  }

  return (
    <form noValidate onSubmit={submit} className="mt-3">
      <p className="break-words">
        {returning ? (
          <>
            If <b>{email}</b> has an account, we’ve asked for an email with a code and a link to be sent to it.
          </>
        ) : (
          <>
            We’ve asked for an email with a code and a link to be sent to <b>{email}</b>.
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
      <div className="mt-2">
        <KeepSignedIn checked={keep} onChange={onKeep} />
      </div>
      <button type="submit" className="btn mt-3 w-full" aria-disabled={busy || undefined}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <div className="mt-2 flex flex-wrap gap-x-6">
        <button type="button" className="btn-text" onClick={resend}>
          Send a new code
        </button>
        <button type="button" className="btn-text" onClick={onBack}>
          Use a different address
        </button>
      </div>
      <p role="status" className="small min-h-6">
        {status}
      </p>
    </form>
  );
}

export function SignIn({
  providers,
  next,
  problem,
  startReturning = false,
  onSignedIn,
}: {
  providers: Provider[];
  next: string;
  problem: string | null;
  /** This browser has had an account before. */
  startReturning?: boolean;
  onSignedIn: (result: { isNew: boolean; next: string }) => void;
}) {
  const [mode, setMode] = useState<"new" | "returning">(startReturning ? "returning" : "new");
  const [aged, setAged] = useState(false);
  const [refused, setRefused] = useState(() => blockedByAge());
  const [notice, setNotice] = useState(problem && Object.hasOwn(PROBLEMS, problem) ? PROBLEMS[problem] : "");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [sending, setSending] = useState(false);
  const [keep, setKeep] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

  const step = refused ? "refused" : sentTo ? "code" : mode === "new" && !aged ? "age" : "choose";
  const view = `${mode}:${step}`;

  // Each new step is announced by moving focus to its heading, but not the first.
  const shown = useRef(view);
  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    headingRef.current?.focus();
  }, [view]);

  async function sendCode(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setEmailError("Enter an email address, such as reader@example.com.");
      emailRef.current?.focus();
      return;
    }
    setSending(true);
    setEmailError("");
    const result = await call("/api/auth/email", "POST", { email: address, new: mode === "new" });
    setSending(false);
    if (result.ok) setSentTo(address);
    else if (result.status === 403) noAccount(result.error);
    else setEmailError(result.error);
  }

  function refuse() {
    // The cookie ends with the browser. This keeps the site from inviting the
    // same reader again tomorrow, and it says no more than "No thanks" does.
    rememberOffer("no");
    setRefused(true);
  }

  function noAccount(why: string) {
    setSentTo(null);
    if (blockedByAge()) {
      refuse();
      return;
    }
    setMode("new");
    setAged(false);
    setNotice(why);
  }

  // Without them the age answer and the sign-in are both lost without a word.
  if (!navigator.cookieEnabled) return <p>{NEEDS_COOKIES}</p>;

  if (step === "refused") {
    return (
      <>
        <h2 ref={headingRef} tabIndex={-1} className="!m-0 !text-t4">
          No account here
        </h2>
        <p className="mt-2">{REFUSED_LINE}</p>
        {next !== "/account" ? (
          <p className="mt-2">
            <Link href={next} prefetch={false} className="btn-text">
              {next.startsWith("/lessons/") ? "Back to your lesson" : "Go back"}
            </Link>
          </p>
        ) : null}
      </>
    );
  }

  const title = step === "code" ? "Check your email" : mode === "new" ? "Make a free account" : "Sign in";
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1} className="!m-0 !text-t4">
        {title}
      </h2>
      {notice && step !== "code" ? (
        <p role="alert" className="mt-3 font-semibold">
          {notice}
        </p>
      ) : null}

      {step === "age" ? (
        <AgeQuestion
          onPassed={() => {
            setNotice("");
            setAged(true);
          }}
          onRefused={refuse}
        />
      ) : null}

      {step === "choose" ? (
        <>
          {/* First, because it changes what the links below it do. */}
          <div className="mt-3">
            <KeepSignedIn checked={keep} onChange={setKeep} />
          </div>
          <ProviderChoices providers={providers} next={next} keep={keep} />
          {providers.includes("email") ? (
            <form noValidate onSubmit={sendCode} className="mt-5">
              <label className="block">
                <span className="font-semibold">{providers.length > 1 ? "Or use your email" : "Email"}</span>
                <input
                  ref={emailRef}
                  type="email"
                  name="email"
                  autoComplete="email"
                  spellCheck={false}
                  className="field mt-2"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={emailError ? errorId : undefined}
                />
              </label>
              <FieldError id={errorId}>{emailError}</FieldError>
              <button type="submit" className="btn mt-3 w-full" aria-disabled={sending || undefined}>
                {sending ? "Sending…" : "Email me a code"}
              </button>
              <p className="small mt-2">No password to make up or remember.</p>
            </form>
          ) : null}
        </>
      ) : null}

      {step === "code" && sentTo ? (
        <CodeStep
          email={sentTo}
          returning={mode === "returning"}
          keep={keep}
          next={next}
          onKeep={setKeep}
          onDone={onSignedIn}
          onBack={() => setSentTo(null)}
          onNoAccount={noAccount}
        />
      ) : null}

      {step !== "code" ? (
        <p className="mt-4 border-t border-rule pt-2">
          <button
            type="button"
            className="btn-text text-left"
            onClick={() => setMode(mode === "new" ? "returning" : "new")}
          >
            {mode === "new" ? "I already have an account" : "Make a new account"}
          </button>
        </p>
      ) : null}
    </>
  );
}
