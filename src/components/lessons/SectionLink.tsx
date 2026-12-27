"use client";

import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Copies the address of this page, or of one section of it. */
export function CopyLink({ id, label, className }: { id?: string; label: string; className?: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    const page =
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ??
      window.location.origin + window.location.pathname;
    let said = "Copied";
    try {
      await navigator.clipboard.writeText(id ? `${page}#${id}` : page);
    } catch {
      // The address bar then holds the link to copy by hand.
      if (id) window.location.hash = id;
      said = "Link is in the address bar";
    }
    setStatus(said);
    window.setTimeout(() => setStatus(""), said === "Copied" ? 2000 : 4000);
  }

  const copied = status === "Copied";
  return (
    <>
      {/* The words are CSS content: the contents list and the resume line read
          each heading's text, and must not read these. */}
      <button
        type="button"
        aria-label={label}
        onClick={copy}
        data-label={copied ? "Copied" : "Copy link"}
        className={cn(
          // The 44 px target is the pseudo-element, so that a wrapped line is
          // not overlapped by the button's own box and focus ring.
          "relative inline-block cursor-pointer rounded-[3px] align-middle font-sans text-t1 font-normal tracking-normal text-ink-2 underline decoration-1 underline-offset-4 before:absolute before:inset-x-0 before:-inset-y-3.5 after:content-[attr(data-label)] hover:text-ink print:hidden",
          className,
          copied && "opacity-100",
        )}
      />
      <span
        role="status"
        className={cn(
          "ml-3 align-middle font-sans text-t1 font-normal tracking-normal text-ink-2 print:hidden",
          copied && "sr-only",
        )}
      >
        {status}
      </span>
    </>
  );
}

/**
 * Puts a "Copy link" button at the end of every `##` and `###` heading of the
 * lesson. The headings are server HTML, so the buttons are portalled into
 * them once the page is in the browser.
 */
export function SectionLinks({ containerId }: { containerId: string }) {
  const pathname = usePathname();
  const [hosts, setHosts] = useState<{ id: string; host: HTMLElement }[]>([]);

  // Before the paint: a button can add a line to its heading (on a phone), and
  // Back has to put the reader on a page that already has those lines.
  useLayoutEffect(() => {
    const added: { id: string; host: HTMLElement; heading: Element }[] = [];
    const container = document.getElementById(containerId);
    if (!container) return;
    for (const heading of container.querySelectorAll("h2[id], h3[id]")) {
      // Questions, figures and simulators have headings of their own.
      if (heading.closest(".not-prose")) continue;
      // Named before the button goes in, so the heading is not read out as
      // "Normalization Copy link to this section". The contents list names
      // headings with math from the same text.
      heading.setAttribute("aria-label", heading.textContent?.trim() ?? "");
      heading.classList.add("group/section");
      const host = document.createElement("span");
      // So the contents list can leave it out of the heading it copies.
      host.dataset.sectionLink = "";
      // A space, not only a margin: it collapses when the button wraps.
      host.append(" ");
      heading.append(host);
      added.push({ id: heading.id, host, heading });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the buttons must be in before the paint
    setHosts(added);
    return () => {
      for (const { host, heading } of added) {
        host.remove();
        heading.removeAttribute("aria-label");
      }
      setHosts([]);
    };
  }, [containerId, pathname]);

  return hosts.map(({ id, host }) =>
    createPortal(
      <CopyLink
        id={id}
        label="Copy link to this section"
        className="ml-1 opacity-0 group-hover/section:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
      />,
      host,
      id,
    ),
  );
}
