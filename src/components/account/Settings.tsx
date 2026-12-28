"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import type { EmailPrefs, Me } from "@/lib/accounts/types";
import { clearDevice } from "@/lib/learning/backup";
import { call } from "./api";
import { EmailChoices } from "./EmailChoices";
import { ACCOUNT_KEY, CHECK_KEY, DELETED_MARK } from "./enabled";
import { FieldError } from "@/components/ui/FieldError";
import { PasswordSettings } from "./PasswordSettings";
import { startSync, stopSync, syncNow, syncStore } from "./sync";

export type SignedIn = Extract<Me, { signedIn: true }>;

export const DELETED_MESSAGE = "studyquantum:account-deleted";

/** The line the account page moves the focus to after a question is answered. */
export const SIGNED_IN_ID = "signed-in-as";

const PROVIDER_NAMES: Record<string, string> = { google: "Google", github: "GitHub", email: "your email" };

const plural = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

function SyncLine() {
  const state = useSyncExternalStore(syncStore.subscribe, syncStore.get, syncStore.get);
  const words = {
    idle: "Your progress syncs to your account.",
    syncing: "Saving…",
    synced: "Saved to your account.",
    full: "This browser is out of space, so some progress from your account isn’t shown here.",
    waiting: "Can’t reach your account just now. Your work is saved in this browser and will be sent later.",
    stuck: "Your account wouldn’t accept this browser’s progress. It’s still saved here. Please report this.",
    "check-address": "Waiting for you to check the address above.",
    "other-account": "Waiting for your answer about the progress in this browser.",
  }[state.status];
  return (
    <p role="status" className="mt-2">
      {words}
    </p>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="mt-11 border-t border-rule pt-6">
      <h2 id={id} className="!m-0 !text-t4">
        {title}
      </h2>
      {children}
    </section>
  );
}

function TimeZone({ me }: { me: SignedIn }) {
  const [picked, setPicked] = useState<string | null>(null);
  // Until the reader chooses, what the account holds, which the first sync may set.
  const zone = picked ?? me.timeZone;
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const errorId = useId();
  const zones = Intl.supportedValuesOf("timeZone");
  if (!zones.includes(zone)) zones.unshift(zone);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    const result = await call("/api/profile", "PATCH", { timeZone: zone });
    setBusy(false);
    if (result.ok) setStatus("Saved.");
    else setError(result.error);
  }

  return (
    <form noValidate onSubmit={save} className="mt-4 max-w-112">
      <label className="block">
        <span className="font-semibold">Your time zone</span>
        <select
          name="time-zone"
          className="field mt-2"
          value={zone}
          onChange={(e) => setPicked(e.target.value)}
          aria-describedby={error ? errorId : undefined}
        >
          {zones.map((id) => (
            <option key={id} value={id}>
              {id.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>
      <FieldError id={errorId}>{error}</FieldError>
      <div className="mt-3 flex flex-wrap items-center gap-x-6">
        <button type="submit" className="btn min-w-40" aria-disabled={busy || undefined}>
          {busy ? "Saving…" : "Save time zone"}
        </button>
        <p role="status">{status}</p>
      </div>
    </form>
  );
}

function Emails({ me }: { me: SignedIn }) {
  const [prefs, setPrefs] = useState<EmailPrefs>(me.emailPrefs);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const errorId = useId();

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    const result = await call("/api/profile", "PATCH", { emailPrefs: prefs, source: "settings" });
    setBusy(false);
    if (result.ok) setStatus("Saved.");
    else setError(result.error);
  }

  return (
    <form noValidate onSubmit={save} className="max-w-measure">
      <p className="mt-2">Optional. The site works the same without these.</p>
      <EmailChoices value={prefs} under16={me.under16} onChange={setPrefs} />
      <FieldError id={errorId}>{error}</FieldError>
      <div className="mt-3 flex flex-wrap items-center gap-x-6">
        <button type="submit" className="btn-text" aria-disabled={busy || undefined}>
          {busy ? "Saving…" : "Save email choices"}
        </button>
        <p role="status">{status}</p>
      </div>
    </form>
  );
}

function DeleteAccount() {
  const [asking, setAsking] = useState(false);
  const [clear, setClear] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);
  const errorId = useId();

  useEffect(() => {
    if (asking) headingRef.current?.focus();
    else if (wasAsking.current) openRef.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  async function remove() {
    if (busy) return;
    setBusy(true);
    setError("");
    const result = await call<{ message?: string }>("/api/account", "DELETE");
    if (!result.ok) {
      setBusy(false);
      setError(result.error);
      return;
    }
    stopSync();
    try {
      // Otherwise the account's mark stays with the progress it marks, so that
      // the next account on a shared computer is asked before the two are joined.
      if (clear) clearDevice(window.localStorage, window.sessionStorage);
      else {
        window.localStorage.removeItem(CHECK_KEY);
        // /account then offers to make an account, not to sign in to this one.
        if (window.localStorage.getItem(ACCOUNT_KEY)) window.localStorage.setItem(ACCOUNT_KEY, DELETED_MARK);
      }
    } catch {
      // Blocked storage holds nothing to remove.
    }
    try {
      // What was and was not removed, for the next page.
      const here = clear ? "The progress in this browser was removed too." : "The progress saved in this browser is still here.";
      window.sessionStorage.setItem(DELETED_MESSAGE, `${result.data.message ?? "Your account is deleted."} ${here}`);
    } catch {
      // The page has its own shorter sentence.
    }
    window.location.assign("/account?done=deleted");
  }

  if (!asking) {
    return (
      <button ref={openRef} type="button" className="btn-text" onClick={() => setAsking(true)}>
        Delete my account
      </button>
    );
  }
  return (
    <div className="mt-3 w-full border-l-3 border-ink pl-5">
      <h3 ref={headingRef} tabIndex={-1} className="!m-0 font-semibold">
        Delete your account?
      </h3>
      <p className="mt-1 max-w-measure">
        This removes your sign-in, the synced copy of your progress and your email choices, right away. Progress saved in
        this browser stays unless you tick the box.
      </p>
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          name="clear-after-delete"
          checked={clear}
          onChange={(e) => setClear(e.target.checked)}
        />
        Also remove progress from this browser
      </label>
      <FieldError id={errorId}>{error}</FieldError>
      <div className="mt-2 flex flex-wrap items-center gap-x-6">
        <button type="button" className="btn min-w-43" aria-disabled={busy || undefined} onClick={remove}>
          {busy ? "Deleting…" : "Delete account"}
        </button>
        <button type="button" className="btn-text" disabled={busy} onClick={() => setAsking(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function SignOut() {
  const [clear, setClear] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const errorId = useId();

  async function signOut(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    if (clear) {
      // Removing the browser's copy is only safe once the account has it.
      startSync();
      await syncNow();
      if (syncStore.get().status !== "synced") {
        setBusy(false);
        setError(
          "Your latest work isn’t in your account yet, so nothing was removed. Try again when you’re connected, or untick the box.",
        );
        return;
      }
    }
    const result = await call("/api/auth/signout", "POST");
    if (!result.ok) {
      setBusy(false);
      setError(result.error);
      return;
    }
    stopSync();
    if (clear) {
      try {
        clearDevice(window.localStorage, window.sessionStorage);
      } catch {
        // Blocked storage holds nothing to remove.
      }
    }
    window.location.assign("/account?done=signedout");
  }

  return (
    <form onSubmit={signOut} className="mt-3">
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          name="clear-device"
          checked={clear}
          onChange={(e) => setClear(e.target.checked)}
          aria-describedby={error ? errorId : undefined}
        />
        Also remove progress from this browser (for a shared computer)
      </label>
      <FieldError id={errorId}>{error}</FieldError>
      <button type="submit" className="btn-text mt-1" aria-disabled={busy || undefined}>
        {busy ? "Signing out…" : "Sign out"}
      </button>
    </form>
  );
}

export function Settings({
  me,
  emails,
  passwords,
  counted,
}: {
  me: SignedIn;
  emails: boolean;
  /** Signing in by email is offered, and with it a password. */
  passwords: boolean;
  /** The counts were read after this browser's work reached the account. */
  counted: boolean;
}) {
  const { lessonsDone, problemsSolved } = me.summary;
  const methods = me.providers.map((p) => PROVIDER_NAMES[p] ?? p);
  return (
    <div className="mt-9">
      <p id={SIGNED_IN_ID} tabIndex={-1} className="break-words">
        Signed in as <b translate="no">{me.email}</b>
        {methods.length > 0 ? `. You sign in with ${methods.join(" or ")}.` : "."}
      </p>
      <SyncLine />
      <p className="mt-2">
        {counted ? `${plural(lessonsDone, "lesson")} done and ${plural(problemsSolved, "problem")} solved. ` : null}
        <Link href="/progress" prefetch={false} className="underline underline-offset-4">
          See your progress
        </Link>
      </p>

      {passwords ? (
        <Section title="Password">
          <PasswordSettings email={me.email} />
        </Section>
      ) : null}
      <Section title="Time zone">
        <TimeZone me={me} />
      </Section>
      {emails ? (
        <Section title="Emails">
          <Emails me={me} />
        </Section>
      ) : null}
      <Section title="Your data">
        <div className="mt-2 flex flex-wrap items-center gap-x-7">
          <a href="/api/export" download className="btn-text">
            Download my data
          </a>
          <DeleteAccount />
        </div>
      </Section>
      <Section title="Sign out">
        <SignOut />
      </Section>
    </div>
  );
}
