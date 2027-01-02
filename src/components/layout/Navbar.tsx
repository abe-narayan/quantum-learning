"use client";

import Link from "next/link";
import { IntentLink } from "@/components/ui/IntentLink";
import { Pending } from "@/components/ui/Pending";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AccountLink, useAccounts } from "@/components/account/AccountLink";
import { PageWait } from "@/components/layout/PageWait";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { Wordmark } from "@/components/layout/Wordmark";
import { PRIMARY_NAV_ITEMS, REFERENCE_NAV_ITEMS, TRACK_NAV_ITEMS, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

/*
 * The bar, the two desktop menus and the compact menu.
 *
 * No link here prefetches on sight. The chrome is on screen on every page view,
 * so the default would download the heavy index pages each time. The nav links
 * prefetch when the reader points at one (ui/IntentLink.tsx).
 */

const [LEARN, SIMULATORS, PROBLEMS, ABOUT] = PRIMARY_NAV_ITEMS;

declare global {
  interface Window {
    sqEarly?: (event: MouseEvent) => void;
    sqPressed?: HTMLButtonElement;
  }
}

type Open = "menu" | "Tracks" | "Reference" | null;

/** `"page"` on the exact route, `"true"` on a page inside the link's section.
 *  Lessons and courses belong to Learn. */
function currentOf(pathname: string, href: string): "page" | "true" | undefined {
  if (pathname === href) return "page";
  const roots = href === LEARN.href ? [href, "/lessons", "/courses"] : [href];
  return roots.some((root) => pathname === root || pathname.startsWith(`${root}/`)) ? "true" : undefined;
}

// The current bar is 3px of ink on the header's hairline, as wide as the word.
const BAR_ITEM =
  "relative flex h-11 items-center gap-2 whitespace-nowrap rounded-[3px] px-2 text-t2 decoration-1 underline-offset-4 aria-[current]:font-semibold aria-[current]:after:absolute aria-[current]:after:inset-x-2 aria-[current]:after:-bottom-3.5 aria-[current]:after:h-[3px] aria-[current]:after:bg-ink";

const SIDE_ITEM =
  "flex h-11 min-w-11 items-center justify-center rounded-[3px] px-1.5 text-t2 underline decoration-1 underline-offset-4 max-lg:font-medium lg:no-underline lg:hover:underline max-[340px]:px-1";

const SHEET_TOP =
  "group relative -mx-2.5 flex min-h-13 items-center px-2.5 text-t3 font-semibold no-underline after:absolute after:inset-x-2.5 after:bottom-0 after:border-b after:border-rule focus-visible:-outline-offset-3";

// In the compact menu the current bar sits under the word, as wide as the word.
const WORD_MARK =
  "relative group-aria-[current]:after:absolute group-aria-[current]:after:inset-x-0 group-aria-[current]:after:h-[3px] group-aria-[current]:after:bg-ink";

function BarLink({ item, pathname }: { item: NavItem; pathname: string }) {
  return (
    <li>
      <IntentLink
        href={item.href}
        aria-current={currentOf(pathname, item.href)}
        className={cn(BAR_ITEM, "no-underline hover:underline")}
      >
        {item.label}
        <Pending bar className="absolute inset-x-2 -bottom-3.5 h-[3px] bg-rule" />
      </IntentLink>
    </li>
  );
}

/** A group in the compact menu: ruled rows from 601px, two columns of names below. */
function SheetGroup({
  label,
  items,
  pathname,
  onNavigate,
}: {
  label: string;
  items: NavItem[];
  pathname: string;
  onNavigate: (href: string) => void;
}) {
  const labelId = `menu-${label.toLowerCase()}`;
  return (
    <>
      <p id={labelId} className="pt-4.5 pb-1.5 text-t1 font-semibold text-ink-2">
        {label}
      </p>
      <ul
        aria-labelledby={labelId}
        className={cn(
          "border-b border-rule pl-5.5 max-[601px]:grid max-[601px]:grid-cols-2 max-[601px]:gap-x-4 max-[601px]:pb-2",
          // "Current Quantum" would wrap in half of a 320px screen.
          label === "Reference" && "max-[360px]:grid-cols-1"
        )}
      >
        {items.map((item) => (
          <li key={item.href} className="border-rule min-[601px]:border-t min-[601px]:first:border-t-0">
            <IntentLink
              href={item.href}
              onClick={() => onNavigate(item.href)}
              aria-current={currentOf(pathname, item.href)}
              className="group relative -mx-2.5 flex min-h-13 items-center px-2.5 no-underline focus-visible:-outline-offset-3 max-[601px]:min-h-12 min-[601px]:grid min-[601px]:grid-cols-[10rem_minmax(0,1fr)] min-[601px]:items-baseline min-[601px]:gap-x-6 min-[601px]:pt-[0.8125rem] min-[601px]:pb-3"
            >
              <b
                className={cn(
                  WORD_MARK,
                  "justify-self-start text-t2 decoration-1 underline-offset-4 group-hover:underline group-aria-[current]:after:-bottom-[0.5625rem]"
                )}
              >
                {item.label}
                <Pending />
              </b>
              <span className="font-serif text-t2 leading-[1.4] text-pretty text-ink-2 max-[601px]:hidden">
                {item.description}
              </span>
            </IntentLink>
          </li>
        ))}
      </ul>
    </>
  );
}

function CompactMenu({
  pathname,
  accounts,
  onNavigate,
}: {
  pathname: string;
  accounts: boolean;
  onNavigate: (href: string) => void;
}) {
  const top = (item: NavItem) => (
    <IntentLink
      href={item.href}
      onClick={() => onNavigate(item.href)}
      aria-current={currentOf(pathname, item.href)}
      className={SHEET_TOP}
    >
      {/* Stretched, so that its bar lands on the row's hairline. */}
      <span className={cn(WORD_MARK, "flex items-center self-stretch group-aria-[current]:after:bottom-0")}>
        {item.label}
        <Pending />
      </span>
    </IntentLink>
  );

  return (
    <nav
      id="mobile-menu-panel"
      aria-label="Site"
      className="absolute inset-x-0 top-[calc(100%+1px)] h-[calc(100dvh-100%-1px)] overflow-y-auto overscroll-contain bg-page px-(--margin) pb-8 lg:@min-[62rem]:hidden"
    >
      {top(LEARN)}
      <SheetGroup label="Tracks" items={TRACK_NAV_ITEMS} pathname={pathname} onNavigate={onNavigate} />
      {top(SIMULATORS)}
      {top(PROBLEMS)}
      <SheetGroup label="Reference" items={REFERENCE_NAV_ITEMS} pathname={pathname} onNavigate={onNavigate} />
      {top(ABOUT)}
      {accounts ? (
        <AccountLink className={SHEET_TOP} current={currentOf(pathname, "/account")} onClick={() => onNavigate("/account")} />
      ) : null}
      <ThemeSwitch name="theme-menu" className="mt-6" />
    </nav>
  );
}

const CURRENT_MARK =
  "aria-[current]:before:absolute aria-[current]:before:w-[3px] aria-[current]:before:bg-ink";

/**
 * A desktop menu: the whole page under the bar, so that no line of it is cut
 * through the middle. A disclosure over ordinary
 * links, not `role="menu"`, which would promise arrow keys it does not have.
 * The id is only referenced while the panel exists.
 */
function Dropdown({
  label,
  items,
  panelId,
  pathname,
  isOpen,
  onToggle,
  onNavigate,
  onClose,
}: {
  label: string;
  items: NavItem[];
  panelId: string;
  pathname: string;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: (href: string) => void;
  onClose: () => void;
}) {
  const itemRef = useRef<HTMLLIElement>(null);
  const holdsCurrent = items.some((item) => currentOf(pathname, item.href));

  // A press elsewhere in the bar closes it.
  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent) {
      if (!itemRef.current?.contains(event.target as Node)) onClose();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen, onClose]);

  return (
    <li
      ref={itemRef}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (isOpen && next && !event.currentTarget.contains(next)) onClose();
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        aria-current={holdsCurrent ? "true" : undefined}
        onClick={onToggle}
        className={cn(BAR_ITEM, "group")}
      >
        <span className="decoration-1 underline-offset-4 group-hover:underline">{label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 11 6"
          className={cn("h-1.5 w-[0.6875rem] shrink-0 fill-ink", isOpen && "rotate-180")}
        >
          <path d="M0 0H11L5.5 6Z" />
        </svg>
      </button>

      {isOpen ? (
        // Focusable so that a click on its blank space does not blur it shut.
        <div
          id={panelId}
          tabIndex={-1}
          className="absolute inset-x-0 top-[calc(100%+1px)] h-[calc(100dvh-100%-1px)] overflow-y-auto overscroll-contain bg-page pt-2 pb-6 outline-none"
        >
          <div className="wrap">
            <ul className="ml-[calc(var(--rail)+var(--rail-gap))] max-w-[60.75rem]">
              {items.map((item) => (
                <li key={item.href} className="border-t border-rule first:border-t-0">
                  <IntentLink
                    href={item.href}
                    onClick={() => onNavigate(item.href)}
                    aria-current={currentOf(pathname, item.href)}
                    className={cn(
                      "group relative -mx-2.5 grid min-h-13 grid-cols-[11.25rem_minmax(0,1fr)] items-baseline gap-x-6 px-2.5 pt-3.5 pb-[0.8125rem] no-underline focus-visible:-outline-offset-3",
                      CURRENT_MARK,
                      "aria-[current]:before:-left-1.5 aria-[current]:before:inset-y-3"
                    )}
                  >
                    <b className="text-t2 decoration-1 underline-offset-4 group-hover:underline">
                      {item.label}
                      <Pending />
                    </b>
                    <span className="font-serif text-t2 leading-[1.4] text-pretty text-ink-2">
                      {item.description}
                    </span>
                  </IntentLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </li>
  );
}

/** `accounts` comes from the server: whether this build offers sign-in. */
export function Navbar({ accounts = false }: { accounts?: boolean }) {
  const pathname = usePathname();
  useAccounts(accounts, pathname);
  const [open, setOpen] = useState<Open>(null);
  const [openedOn, setOpenedOn] = useState(pathname);
  const headerRef = useRef<HTMLElement>(null);
  const isMenuOpen = open === "menu";
  const isSheetOpen = open !== null;
  const close = () => setOpen(null);
  // A menu stays open, its link marked as waiting, until the next page is
  // there. Only a link to this page has to close it.
  const follow = (href: string) => {
    if (href === pathname) close();
  };
  const toggle = (which: Open) => setOpen((now) => (now === which ? null : which));

  // Any navigation closes whatever is open.
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(null);
  }

  // A button of the bar pressed before React was listening (the script in
  // app/layout.tsx keeps it) is pressed now. Not at once: React replays some
  // such presses itself, and a second one would close what the first opened.
  useEffect(() => {
    if (window.sqEarly) removeEventListener("click", window.sqEarly, true);
    const timer = setTimeout(() => {
      if (window.sqPressed?.getAttribute("aria-expanded") === "false") window.sqPressed.click();
      window.sqPressed = undefined;
    });
    return () => clearTimeout(timer);
  }, []);

  // An open menu covers the page: what is behind it takes no focus and does
  // not scroll. Crossing the breakpoint between the two menus closes it.
  useEffect(() => {
    if (!isSheetOpen) return;
    const behind = document.querySelectorAll<HTMLElement>("body > main, body > footer, body > a");
    behind.forEach((element) => (element.inert = true));
    const root = document.documentElement.style;
    root.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // The trigger of whichever menu is open.
      headerRef.current?.querySelector<HTMLElement>('[aria-controls$="-panel"]')?.focus();
      setOpen(null);
    }
    const wide = window.matchMedia("(min-width: 64rem)");
    const handleResize = () => setOpen(null);
    document.addEventListener("keydown", handleKeyDown);
    wide.addEventListener("change", handleResize);
    return () => {
      behind.forEach((element) => (element.inert = false));
      root.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      wide.removeEventListener("change", handleResize);
    };
  }, [isSheetOpen]);

  return (
    // The container queries fold the links into the menu when the text is set
    // too large for one line: they see the text size, the media queries do not.
    // A short window (400% zoom, a phone on its side) lets the bar scroll away:
    // held there, it covers the control that has focus.
    <header
      ref={headerRef}
      className="@container sticky top-0 z-50 border-b border-rule bg-page [@media(max-height:500px)]:relative"
    >
      {/* Minimum heights and wrapping: with text at 200% the bar takes a second
          line instead of pushing the page sideways. */}
      <div className="wrap flex min-h-[3.75rem] flex-wrap items-center min-[701px]:min-h-[4.5rem] max-lg:[@media(max-height:500px)]:min-h-14">
        {/* The brand slot is the lesson page's rail and gap, so the links start
            on the figure column. Under 1100 there is no rail to line up with
            and no room to spare: the links follow the name. */}
        <Link
          href="/"
          prefetch={false}
          onClick={close}
          className="flex min-h-11 max-w-full shrink-0 items-center rounded-[3px] no-underline lg:mr-8 min-[68.75rem]:mr-0 min-[68.75rem]:w-[calc(var(--rail)+var(--rail-gap))]"
        >
          {/* One size down on a 320px screen with a scrollbar, so that Search
              and Menu stay on its line. */}
          <Wordmark className="max-[340px]:text-t2" />
        </Link>

        <nav aria-label="Main" className="hidden lg:@min-[62rem]:block">
          {/* The Account link needs the room at the narrow end of the bar. */}
          <ul className={cn("-ml-2 flex flex-wrap gap-4", accounts && "max-[68.75rem]:gap-0 min-[68.75rem]:max-[75rem]:gap-2")}>
            <BarLink item={LEARN} pathname={pathname} />
            <Dropdown
              label="Tracks"
              items={TRACK_NAV_ITEMS}
              panelId="tracks-dropdown-panel"
              pathname={pathname}
              isOpen={open === "Tracks"}
              onToggle={() => toggle("Tracks")}
              onNavigate={follow}
              onClose={close}
            />
            <BarLink item={SIMULATORS} pathname={pathname} />
            <BarLink item={PROBLEMS} pathname={pathname} />
            <Dropdown
              label="Reference"
              items={REFERENCE_NAV_ITEMS}
              panelId="reference-dropdown-panel"
              pathname={pathname}
              isOpen={open === "Reference"}
              onToggle={() => toggle("Reference")}
              onNavigate={follow}
              onClose={close}
            />
            <BarLink item={ABOUT} pathname={pathname} />
          </ul>
        </nav>

        <div className="-mr-1.5 ml-auto flex gap-0.5 min-[341px]:gap-2">
          <SearchTrigger className={SIDE_ITEM} onOpen={close} />
          {accounts ? (
            <AccountLink
              className={cn(SIDE_ITEM, "max-lg:hidden @max-[62rem]:hidden")}
              current={currentOf(pathname, "/account")}
              onClick={close}
            />
          ) : null}
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls={isMenuOpen ? "mobile-menu-panel" : undefined}
            onClick={() => toggle("menu")}
            className={cn(SIDE_ITEM, "lg:@min-[62rem]:hidden")}
          >
            {isMenuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {isMenuOpen ? <CompactMenu pathname={pathname} accounts={accounts} onNavigate={follow} /> : null}
      <PageWait />
    </header>
  );
}
