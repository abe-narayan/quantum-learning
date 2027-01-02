"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { FieldError } from "@/components/ui/FieldError";
import {
  HONEYPOT,
  KINDS,
  MESSAGE_MAX,
  MIN_FILL_MS,
  githubIssueUrl,
  plainText,
  problemsWith,
  type Draft,
  type Kind,
  type Problems,
} from "./report";
import { useHydrated } from "./useHydrated";

type Status = "idle" | "sending" | "sent" | "failed";

/** Built in: a project address, or nothing until one is set. */
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

const subscribeNever = () => () => {};
const since = (time: number) => Date.now() - time;

export function ReportForm({
  online,
  page,
  section: startSection = "",
  sections = [],
  startKind = "",
  onSent,
  onClose,
}: {
  /** False when the server is known to take no reports. */
  online?: boolean;
  /** The page being reported. Left out on `/report`, where the reader names it. */
  page?: string;
  section?: string;
  /** Headings of the page, to choose one from. */
  sections?: string[];
  startKind?: Kind | "";
  onSent?: () => void;
  onClose?: () => void;
}) {
  const id = useId();
  const hydrated = useHydrated();
  const query = useSyncExternalStore(subscribeNever, () => window.location.search, () => "");
  const [kind, setKind] = useState<Kind | "">(startKind);
  const [message, setMessage] = useState("");
  const [typedPage, setTypedPage] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [problems, setProblems] = useState<Problems>({});
  const [status, setStatus] = useState<Status>("idle");
  /** Why the server refused, in its words. */
  const [reason, setReason] = useState("");
  const [copied, setCopied] = useState("");
  const openedAt = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const messageBox = useRef<HTMLTextAreaElement>(null);
  const firstKind = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (status === "sent") thanks.current?.focus();
  }, [status]);

  const section = picked ?? startSection;
  const draft: Draft = {
    kind,
    message,
    page: page ?? typedPage ?? new URLSearchParams(query).get("page") ?? "",
    section: sections.includes(section) ? section : "",
  };
  const kinds = (Object.keys(KINDS) as Kind[]).filter((k) => k !== "unclear" || startKind === "unclear");
  const fallback = online === false || status === "failed";

  async function send(event: FormEvent) {
    event.preventDefault();
    if (online === false || status === "sending") return;
    const found = problemsWith(draft);
    setProblems(found);
    if (found.kind) return firstKind.current?.focus();
    if (found.message) return messageBox.current?.focus();

    setStatus("sending");
    setReason("");
    setCopied("");
    const wait = MIN_FILL_MS - since(openedAt.current);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, elapsed: since(openedAt.current), [HONEYPOT]: trap.current?.value }),
      });
      if (!response.ok) {
        const answer = (await response.json().catch(() => null)) as { error?: unknown } | null;
        setReason(typeof answer?.error === "string" ? answer.error : "");
      }
      setStatus(response.ok ? "sent" : "failed");
      if (response.ok) onSent?.();
    } catch {
      setStatus("failed");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(plainText(draft));
      setCopied("Copied.");
    } catch {
      messageBox.current?.select();
      setCopied("Copying did not work. Your text is selected, so copy it by hand.");
    }
  }

  if (status === "sent") {
    return (
      <div className="mt-4">
        <p ref={thanks} tabIndex={-1} className="lede">
          Thank you. Your report was sent.
        </p>
        {onClose ? (
          <button type="button" onClick={onClose} className="btn mt-6">
            Close
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form
      method="post"
      action="/api/report"
      // Without JavaScript the browser's own checks are the only early ones.
      noValidate={hydrated}
      onSubmit={send}
      className="mt-4 flex max-w-measure flex-col gap-5"
    >
      <fieldset aria-describedby={problems.kind ? `${id}-kind` : undefined}>
        <legend className="mb-1 font-semibold">What kind of report is it?</legend>
        {kinds.map((key, index) => (
          <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              ref={index === 0 ? firstKind : undefined}
              type="radio"
              name="kind"
              value={key}
              required
              checked={kind === key}
              onChange={() => {
                setKind(key);
                setProblems((current) => ({ ...current, kind: undefined }));
              }}
            />
            {KINDS[key]}
          </label>
        ))}
        {problems.kind ? (
          <FieldError id={`${id}-kind`} className="mt-1">
            {problems.kind}
          </FieldError>
        ) : null}
      </fieldset>

      {page === undefined ? (
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">Which page? (optional)</span>
          <input
            className="field"
            name="page"
            autoComplete="off"
            value={draft.page}
            maxLength={300}
            onChange={(event) => setTypedPage(event.target.value)}
          />
        </label>
      ) : (
        <input type="hidden" name="page" value={page} />
      )}

      {sections.length > 0 ? (
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">Which part of the page? (optional)</span>
          <select className="field" name="section" value={draft.section} onChange={(e) => setPicked(e.target.value)}>
            <option value="">Not sure, or all of it</option>
            {sections.map((heading) => (
              <option key={heading} value={heading}>
                {heading}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <div>
        <label htmlFor={`${id}-message`} className="font-semibold">
          What did you see?
        </label>
        <p id={`${id}-hint`} className="small mb-1.5">
          Please leave out your name and other personal details.
          {online !== false && CONTACT_EMAIL ? (
            <>
              {" "}
              The form can’t be answered. If you want a reply, write to{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                {CONTACT_EMAIL}
              </a>
              .
            </>
          ) : null}
        </p>
        <textarea
          ref={messageBox}
          id={`${id}-message`}
          name="message"
          className="field block"
          rows={5}
          required
          maxLength={MESSAGE_MAX}
          autoComplete="off"
          value={message}
          aria-invalid={problems.message ? true : undefined}
          aria-describedby={problems.message ? `${id}-hint ${id}-error` : `${id}-hint`}
          onChange={(event) => {
            setMessage(event.target.value);
            setProblems((current) => ({ ...current, message: undefined }));
          }}
        />
        {problems.message ? (
          <FieldError id={`${id}-error`} className="mt-1.5">
            {problems.message}
          </FieldError>
        ) : null}
      </div>

      <div className="sr-only" aria-hidden="true">
        <label>
          Leave this empty
          <input ref={trap} name={HONEYPOT} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <p role="status" className="empty:hidden mb-3 font-semibold">
          {status === "failed" ? `The report did not send. Your words are still here. ${reason}` : null}
        </p>
        {online === false ? <p className="mb-3">Send your report as an issue on GitHub, or copy it.</p> : null}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {online === false ? null : (
            <button type="submit" className="btn min-w-44" aria-disabled={status === "sending" || undefined}>
              {status === "sending" ? "Sending…" : "Send report"}
            </button>
          )}
          {fallback ? (
            <>
              <a
                href={githubIssueUrl(draft)}
                target="_blank"
                rel="noopener noreferrer"
                className={online === false ? "btn" : "btn-text"}
              >
                Open a GitHub issue
              </a>
              <button type="button" onClick={copy} className="btn-text">
                Copy the text
              </button>
            </>
          ) : null}
        </div>
        <p role="status" className="small mt-2 empty:hidden">
          {copied}
        </p>
        {fallback ? (
          <p className="small mt-2">
            GitHub issues are public, and you need a free account there.
            {CONTACT_EMAIL ? (
              <>
                {" "}
                Without one, email the text to{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                  {CONTACT_EMAIL}
                </a>
                .
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    </form>
  );
}
