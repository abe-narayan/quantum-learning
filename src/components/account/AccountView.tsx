"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import type { EmailPrefs, Me, Provider } from "@/lib/accounts/types";
import { safeNext } from "@/lib/accounts/next";
import { countVisit } from "@/lib/visitCounts";
import { call } from "./api";
import { EmailChoices, NO_EMAILS } from "./EmailChoices";
import { ACCOUNT_KEY, CHECK_KEY, DELETED_MARK, hasSession } from "./enabled";
import { DELETED_MESSAGE, Settings, SIGNED_IN_ID, type SignedIn } from "./Settings";
import { FieldError } from "@/components/ui/FieldError";
import { SignIn } from "./SignIn";
import { startSync, syncStore } from "./sync";
import { BOTH_EQUAL, CheckAddress, OtherAccount } from "./SyncQuestions";

const DONE: Record<string, string> = {
  signedout: "You’re signed out.",
  deleted: "Your account is deleted.",
};

export function doneMessage(done: string | null): string | undefined {
  if (done === null || !Object.hasOwn(DONE, done)) return undefined;
  if (done === "deleted") {
    try {
      return window.sessionStorage.getItem(DELETED_MESSAGE) || DONE.deleted;
    } catch {
      return DONE.deleted;
    }
  }
  return DONE[done];
}

/** Its own step, after the account exists. Both answers look the same. */
function EmailStep({ under16, onDone }: { under16: boolean; onDone: (saved?: Me) => void }) {
  const [prefs, setPrefs] = useState<EmailPrefs>(NO_EMAILS);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => headingRef.current?.focus(), []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const result = await call<Me>("/api/profile", "PATCH", { emailPrefs: prefs, source: "welcome" });
    if (result.ok) {
      onDone(result.data);
      return;
    }
    setBusy(false);
    setError(result.error);
  }

  return (
    <form onSubmit={save} className="panel mt-9 max-w-148 p-(--panel-pad)">
      <h2 ref={headingRef} tabIndex={-1} className="!m-0 !text-t4">
        Your account is ready. Want any emails?
      </h2>
      <p className="mt-2">Optional. The site works the same without these.</p>
      <EmailChoices value={prefs} under16={under16} onChange={setPrefs} />
      <FieldError id="email-step-error">{error}</FieldError>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className={BOTH_EQUAL} onClick={() => onDone()}>
          No thanks
        </button>
        <button type="submit" className={BOTH_EQUAL} aria-disabled={busy || undefined}>
          {busy ? "Saving…" : "Save my choices"}
        </button>
      </div>
      <p className="small mt-3">You can change this on this page whenever you like.</p>
    </form>
  );
}

/** A line about what just happened. The page was reloaded to show it, so it
 *  takes the focus in order to be read out. */
function Happened({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <p ref={ref} tabIndex={-1} className="mt-9 font-semibold">
      {children}
    </p>
  );
}

const never = () => () => {};

function stored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

const mustCheckAddress = () => stored(CHECK_KEY) !== null;

let counted = false;
/** Once: Back to the welcome step builds this page again. */
function countNewAccount() {
  if (!counted) countVisit("Made an account");
  counted = true;
}

export function AccountView({ providers, emails }: { providers: Provider[]; emails: boolean }) {
  // Null on the server and while hydrating: what to show depends on this browser.
  const search = useSyncExternalStore(never, () => window.location.search, () => null);
  const signedInCookie = useSyncExternalStore(never, hasSession, () => false);
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState("");
  /** Where to go after the email step, when the account is brand new. False
   *  once the step is answered, whatever the address still says. */
  const [welcome, setWelcome] = useState<string | false | null>(null);

  const sync = useSyncExternalStore(syncStore.subscribe, () => syncStore.get().status, () => "idle");
  const checking = useSyncExternalStore(syncStore.subscribe, mustCheckAddress, () => false);
  /** The account now holds this browser's work. */
  const reached = sync === "synced" || sync === "full";
  /** `me` was asked for after that, so its counts include that work. */
  const [counted, setCounted] = useState(false);
  const requests = useRef(0);

  const load = useCallback(async () => {
    const request = ++requests.current;
    const { status } = syncStore.get();
    const result = await call<Me>("/api/me");
    // A later request is out, and this answer may be from before the sync.
    if (request !== requests.current) return;
    if (result.ok) {
      setMe(result.data);
      if (status === "synced" || status === "full") setCounted(true);
    } else if (result.status === 401) setMe({ signedIn: false });
    else setError(result.error);
  }, []);

  useEffect(() => {
    if (!hasSession()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set only after the request
    void load();
  }, [load]);

  // The first sync changes what the account holds: the counts and, on a new
  // account, the time zone. What was read before it is out of date.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set only after the request
    if (reached && hasSession()) void load();
  }, [load, reached]);

  const params = new URLSearchParams(search ?? "");
  const next = safeNext(params.get("next"));
  const welcomeNext = welcome === false ? null : (welcome ?? (params.get("welcome") === "1" ? next : null));
  const account: SignedIn | null = me?.signedIn ? me : null;
  const view =
    search === null
      ? "loading"
      : account
        ? checking
          ? "check"
          : sync === "other-account"
            ? "other"
            : welcomeNext && emails
              ? "email"
              : "settings"
        : error
          ? "error"
          : // Signed in by the cookie, and the account is on its way.
            me === null && (signedInCookie || hasSession())
            ? "loading"
            : "signin";

  // With no email to choose there is no step, only where the reader was going.
  const goOn = view === "settings" && !emails && welcomeNext !== "/account" ? welcomeNext : null;
  useEffect(() => {
    if (goOn) window.location.replace(goOn);
  }, [goOn]);

  // A screen that replaces one the reader acted on says whose account this is,
  // and takes the focus that would otherwise fall to the top of the page.
  const acted = useRef(false);
  useEffect(() => {
    if (view !== "settings") {
      if (view !== "loading") acted.current = true;
    } else if (acted.current) {
      acted.current = false;
      document.getElementById(SIGNED_IN_ID)?.focus();
    }
  }, [view]);

  // A new account made on another page (Google, GitHub, a link in an email)
  // arrives here with `welcome` in the address. A reload keeps it there.
  useEffect(() => {
    const [arrival] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (arrival?.type === "navigate" && new URLSearchParams(window.location.search).get("welcome") === "1") countNewAccount();
  }, []);

  function signedIn(result: { isNew: boolean; next: string }) {
    try {
      // They typed their own code, so there is no address to check.
      window.localStorage.removeItem(CHECK_KEY);
    } catch {
      // Blocked storage holds no mark.
    }
    startSync();
    const to = safeNext(result.next);
    if (result.isNew) countNewAccount();
    if (result.isNew && emails) {
      // In the address too, so that a reload in the middle keeps the step.
      window.history.replaceState(null, "", `/account?welcome=1&next=${encodeURIComponent(to)}`);
      setWelcome(to);
      void load();
    } else if (to !== "/account") window.location.assign(to);
    else void load();
  }

  function leaveWelcome(saved?: Me) {
    // The settings start from these: without them the boxes just ticked would
    // show empty, and saving that screen would turn them off again.
    if (saved) setMe(saved);
    const to = welcomeNext ?? "/account";
    if (to !== "/account") window.location.assign(to);
    else {
      window.history.replaceState(null, "", "/account");
      setWelcome(false);
    }
  }

  if (view === "loading") {
    return (
      <p className="mt-9" role="status">
        {search === null ? "Loading…" : "Loading your account…"}
      </p>
    );
  }
  if (account) {
    if (view === "check") return <CheckAddress email={account.email} />;
    if (view === "other") return <OtherAccount email={account.email} />;
    return view === "email" ? (
      <EmailStep under16={account.under16} onDone={leaveWelcome} />
    ) : (
      <Settings me={account} emails={emails} passwords={providers.includes("email")} counted={counted} />
    );
  }

  if (view === "error") {
    return (
      <div className="mt-9">
        <p role="alert">{error}</p>
        <button
          type="button"
          className="btn-text"
          onClick={() => {
            setError("");
            void load();
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  const done = doneMessage(params.get("done"));
  // Asked because the cookie said so, and answered that nobody is signed in.
  const lapsed = me !== null;
  const mark = stored(ACCOUNT_KEY);
  const returning =
    params.get("done") !== "deleted" &&
    params.get("problem") !== "age" &&
    (lapsed || params.has("signin") || (mark !== null && mark !== DELETED_MARK));
  return (
    <>
      {done ? <Happened>{done}</Happened> : lapsed ? <Happened>You were signed out. Sign in again to sync.</Happened> : null}
      <div className="panel mt-9 max-w-120 p-(--panel-pad)">
        <SignIn
          providers={providers}
          next={next}
          problem={params.get("problem")}
          startReturning={returning}
          onSignedIn={signedIn}
        />
      </div>
    </>
  );
}
