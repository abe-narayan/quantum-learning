"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AGE_BLOCK_COOKIE, ageGroup, blockedByAge } from "@/lib/accounts/age";
import { FieldError } from "@/components/ui/FieldError";
import { passwordProblem } from "@/lib/accounts/password";
import type { Provider } from "@/lib/accounts/types";
import { rememberOffer } from "./AccountOffer";
import { useInApp } from "@/lib/inApp";
import { countVisit } from "@/lib/visitCounts";
import { askForMail, call, codeIsWaiting } from "./api";
import { GitHubMark, GoogleMark } from "./BrandIcons";
import { CodeStep, KeepSignedIn, type SignedInResult } from "./CodeStep";
import { PasswordField } from "./PasswordField";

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
      <p className="small mt-2 text-pretty">The month and year stay in your browser. We don’t send or save them.</p>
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
          <a href={href("google")} onClick={() => countVisit("Chose Google")} className={`${PROVIDER_BUTTON} ${GOOGLE_BUTTON}`}>
            <GoogleMark />
            Continue with Google
          </a>
        </li>
      ) : null}
      {providers.includes("github") ? (
        <li>
          <a href={href("github")} onClick={() => countVisit("Chose GitHub")} className={`${PROVIDER_BUTTON} border-ink bg-panel text-ink`}>
            <GitHubMark />
            Continue with GitHub
          </a>
        </li>
      ) : null}
    </ul>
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
  onSignedIn: (result: SignedInResult) => void;
}) {
  const [mode, setMode] = useState<"new" | "returning">(startReturning ? "returning" : "new");
  const [aged, setAged] = useState(false);
  const [refused, setRefused] = useState(() => blockedByAge());
  const [notice, setNotice] = useState(problem && Object.hasOwn(PROBLEMS, problem) ? PROBLEMS[problem] : "");
  const [sentTo, setSentTo] = useState<string | null>(null);
  /** With the email form: a password, or a code each time. */
  const [way, setWay] = useState<"password" | "code">("password");
  const [forgot, setForgot] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [sending, setSending] = useState(false);
  const [keep, setKeep] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

  /** Email first where Google may refuse. */
  const emailFirst = useInApp() && providers.includes("email");
  const withPassword = way === "password";
  /** A password is being made up, so an emailed code has to follow. */
  const choosing = withPassword && (mode === "new" || forgot);
  const step = refused ? "refused" : sentTo ? "code" : mode === "new" && !aged ? "age" : "choose";
  const view = `${mode}:${step}:${forgot}`;

  // Each new step is announced by moving focus to its heading, but not the first.
  const shown = useRef(view);
  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    headingRef.current?.focus();
  }, [view]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const address = email.trim();
    const badAddress = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
      ? ""
      : "Enter an email address, such as reader@example.com.";
    const badPassword = choosing
      ? (passwordProblem(password, address) ?? "")
      : withPassword && !password
        ? "Enter your password."
        : "";
    setEmailError(badAddress);
    setPasswordError(badPassword);
    if (badAddress || badPassword) {
      (badAddress ? emailRef : passwordRef).current?.focus();
      return;
    }
    setSending(true);
    countVisit("Chose email");
    if (withPassword && !choosing) {
      const result = await call<SignedInResult>("/api/auth/password", "POST", { email: address, password, keep, next });
      if (result.ok) {
        onSignedIn(result.data);
        return;
      }
      setSending(false);
      countVisit("Sign-in failed");
      if (result.status === 403) noAccount(result.error);
      else {
        setPasswordError(result.error);
        passwordRef.current?.focus();
      }
      return;
    }
    const result = await askForMail(address, mode === "new", choosing);
    setSending(false);
    // Back from the code step within the minute: that code still works.
    if (result.ok || codeIsWaiting(address, mode === "new", choosing)) setSentTo(address);
    else if (result.status === 403) noAccount(result.error);
    else setEmailError(result.error);
  }

  /** Another way in: what was typed as a password does not go with it. */
  function change(to: { way?: "password" | "code"; forgot?: boolean; mode?: "new" | "returning" }) {
    setWay(to.way ?? way);
    setForgot(to.forgot ?? false);
    if (to.mode && to.mode !== mode) setNotice("");
    setMode(to.mode ?? mode);
    setPassword("");
    setPasswordError("");
    setEmailError("");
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
    setForgot(false);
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

  const title =
    step === "code"
      ? "Check your email"
      : mode === "new"
        ? "Make a free account"
        : forgot
          ? "Choose a new password"
          : "Sign in";
  const submitLabel = sending
    ? withPassword && !choosing
      ? "Signing in…"
      : "Sending…"
    : !withPassword || forgot
      ? "Email me a code"
      : mode === "new"
        ? "Create account"
        : "Sign in";
  return (
    <>
      {/* The margin keeps it out from under the sticky bar when it takes the focus. */}
      <h2 ref={headingRef} tabIndex={-1} className="!m-0 scroll-mt-20 !text-t4">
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
          {forgot ? null : (
            <>
              {/* First, because it changes what the links below it do. */}
              <div className="mt-3">
                <KeepSignedIn checked={keep} onChange={setKeep} />
              </div>
              {emailFirst ? (
                <p className="small mt-3 text-pretty">
                  You’re in an app’s own browser, where Google may not let you sign in. Your email works here.
                </p>
              ) : (
                <ProviderChoices providers={providers} next={next} keep={keep} />
              )}
            </>
          )}
          {providers.includes("email") ? (
            <form noValidate onSubmit={submit} className={providers.length > 1 && !forgot ? "mt-8" : "mt-5"}>
              {forgot ? <p className="mb-4">We’ll email you a code to check that it’s you.</p> : null}
              <label className="block">
                <span className="font-semibold">{providers.length > 1 && !forgot && !emailFirst ? "Or use your email" : "Email"}</span>
                <input
                  ref={emailRef}
                  type="email"
                  name="email"
                  autoComplete={withPassword ? "username" : "email"}
                  spellCheck={false}
                  className="field mt-2"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={emailError ? errorId : undefined}
                />
              </label>
              <FieldError id={errorId}>{emailError}</FieldError>
              {withPassword ? (
                <PasswordField
                  // Another field, so that a password manager looks at it afresh.
                  key={choosing ? "new" : "current"}
                  label={forgot ? "New password" : "Password"}
                  choosing={choosing}
                  value={password}
                  onChange={setPassword}
                  error={passwordError}
                  inputRef={passwordRef}
                />
              ) : null}
              <button type="submit" className="btn mt-3 w-full" aria-disabled={sending || undefined}>
                {submitLabel}
              </button>
              <div className="mt-2 flex flex-wrap gap-x-6">
                {forgot ? (
                  <button type="button" className="btn-text" onClick={() => change({})}>
                    Back to sign in
                  </button>
                ) : (
                  <>
                    {withPassword && mode === "returning" ? (
                      <button type="button" className="btn-text" onClick={() => change({ forgot: true })}>
                        Forgot your password?
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="btn-text"
                      onClick={() => change({ way: withPassword ? "code" : "password" })}
                    >
                      {withPassword ? "Use an emailed code instead" : "Use a password instead"}
                    </button>
                  </>
                )}
              </div>
            </form>
          ) : null}
          {emailFirst && !forgot ? <ProviderChoices providers={providers} next={next} keep={keep} /> : null}
        </>
      ) : null}

      {step === "code" && sentTo ? (
        <CodeStep
          email={sentTo}
          password={choosing ? password : undefined}
          submitLabel={mode === "new" ? "Finish" : "Sign in"}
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
            onClick={() => change({ mode: mode === "new" ? "returning" : "new" })}
          >
            {mode === "new" ? "I already have an account" : "Make a new account"}
          </button>
        </p>
      ) : null}
    </>
  );
}
