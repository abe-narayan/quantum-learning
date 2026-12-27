"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Kind } from "./report";

type ReportFormComponent = typeof import("./ReportForm").ReportForm;

let request: Promise<ReportFormComponent> | undefined;

/** Every page has a report link and few readers use it, so the form is fetched
 *  when one reaches for the link. A failed fetch is tried again the next time. */
function fetchForm(): Promise<ReportFormComponent> {
  request ??= import("./ReportForm").then(
    (module) => module.ReportForm,
    (error) => {
      request = undefined;
      throw error;
    },
  );
  return request;
}

type Place = { page: string; section: string; sections: string[]; name: string };

/** What the reader is looking at, read from the page when the dialog opens. */
function readPlace(): Place {
  const headings = [...document.querySelectorAll<HTMLElement>("#lesson-prose h2[id], #lesson-prose h3[id]")];
  const text = (element: HTMLElement) => element.textContent?.trim().slice(0, 200) ?? "";
  const linked = headings.find((heading) => `#${heading.id}` === window.location.hash);
  return {
    page: window.location.pathname,
    section: linked ? text(linked) : "",
    sections: [...new Set(headings.map(text).filter(Boolean))],
    name: document.querySelector("h1")?.textContent?.trim() || window.location.pathname,
  };
}

function ReportDialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Escape closes a dialog without asking us.
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(36rem,calc(100vw-1.5rem))] border border-ink bg-panel p-5 text-left font-sans text-t2 font-normal text-ink backdrop:bg-plate/70 min-[701px]:p-8 print:hidden"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-t4 leading-[1.25]">
          {title}
        </h2>
        <button type="button" onClick={() => ref.current?.close()} className="btn-text -mt-1.5">
          Close
        </button>
      </div>
      {/* The body scrolls, so Close stays in view. The padding leaves room for focus outlines. */}
      <div
        role="group"
        aria-labelledby={titleId}
        tabIndex={0}
        className="-mx-2 max-h-[calc(100dvh-10rem)] overflow-y-auto overscroll-contain px-2 pb-1"
      >
        {children}
      </div>
    </dialog>,
    document.body,
  );
}

/**
 * The dialog behind "Report a mistake". It stays mounted after closing, so a
 * half-written report is still there when the reader opens it again.
 */
export function useReportDialog({
  online,
  kind = "",
  title = "Report a mistake",
}: { online?: boolean; kind?: Kind | ""; title?: string } = {}) {
  const [place, setPlace] = useState<Place | null>(null);
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);
  const sent = useRef(false);
  const [ReportForm, setReportForm] = useState<ReportFormComponent | null>(null);

  const load = () => fetchForm().then((form) => setReportForm(() => form));
  /** For the pointer or the focus reaching the control, ahead of the click. */
  const preload = () => {
    if (!ReportForm) load().catch(() => {});
  };

  const show = async () => {
    if (!ReportForm) {
      try {
        await load();
      } catch {
        // Offline, or the site was updated since this page loaded: use the full page.
        window.location.href = `/report?page=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
    }
    setPlace(readPlace());
    setOpen(true);
  };

  const closed = () => {
    setOpen(false);
    if (sent.current) {
      sent.current = false;
      setRound((current) => current + 1);
    }
  };

  const dialog = place && ReportForm ? (
    <ReportDialog open={open} title={title} onClose={closed}>
      <p className="small mt-1 wrap-anywhere">Page: {place.name}</p>
      <ReportForm
        key={round}
        online={online}
        page={place.page}
        section={place.section}
        sections={place.sections}
        startKind={kind}
        onSent={() => {
          sent.current = true;
        }}
        onClose={closed}
      />
    </ReportDialog>
  ) : null;

  return { show, preload, dialog };
}
