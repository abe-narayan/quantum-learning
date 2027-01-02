import Link from "next/link";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { Wordmark } from "@/components/layout/Wordmark";
import { ReportLink } from "@/components/report/ReportLink";
import { accountsEnabled } from "@/lib/accounts/config";
import { FOOTER_REFERENCE_ITEMS, TRACK_NAV_ITEMS, type NavItem } from "@/lib/nav";

const HEADING = "mb-1 text-t1 font-semibold leading-[1.3] tracking-normal text-ink-2";

const ACCOUNT_ITEM: NavItem = { label: "Account", href: "/account", description: "" };
const TEACHERS_ITEM: NavItem = { label: "For teachers", href: "/teachers", description: "" };
const SAVED_ITEM: NavItem = { label: "Saved lessons", href: "/saved", description: "" };
const CHANGES_ITEM: NavItem = { label: "Changes", href: "/changes", description: "" };
const LEGAL_LINKS = [
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/accessibility", "Accessibility"],
  ["/licenses", "Licenses"],
  ["/credits", "Credits"],
] as const;

/** No prefetch: see the note at the top of Navbar.tsx. */
function LinkList({ items, className }: { items: NavItem[]; className: string }) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item.href} className="break-inside-avoid">
          <Link
            href={item.href}
            prefetch={false}
            className="flex h-11 items-center leading-tight no-underline underline-offset-4 hover:underline"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  return (
    <footer className="@container border-t border-rule">
      {/* Columns: the brand slot the bar uses, then the two lists. Below 1024
          the brand block spans them, and below 861 everything stacks. The
          container queries stack them too when the text is set large. */}
      <div className="wrap grid gap-y-6 py-8 text-t2 max-[701px]:pt-7 min-[861px]:max-lg:grid-cols-[17.5rem_minmax(0,1fr)] min-[861px]:max-lg:gap-x-6 lg:@min-[62rem]:grid-cols-[calc(var(--rail)+var(--rail-gap))_17.5rem_minmax(0,1fr)] min-[80rem]:@min-[77rem]:grid-cols-[calc(var(--rail)+var(--rail-gap))_21.25rem_minmax(0,1fr)]">
        <div className="min-[701px]:max-lg:max-w-[30rem] min-[861px]:max-lg:col-span-2 lg:pr-11">
          <Link
            href="/"
            prefetch={false}
            className="-mt-2.5 inline-flex min-h-11 items-center rounded-[3px] no-underline"
          >
            <Wordmark />
          </Link>
          <p className="mt-0.5 text-t1 leading-normal text-pretty text-ink-2">
            A free course in quantum mechanics and quantum computing, with worked solutions and simulators. You can{" "}
            <Link href="/terms#content" prefetch={false} className="text-ink underline underline-offset-4">
              use the lessons
            </Link>{" "}
            if you give credit.
          </p>
          <p className="mt-2 text-t1 leading-normal text-ink-2">
            <ReportLink
              online={accountsEnabled()}
              className="-my-2.5 inline-block py-2.5 text-ink underline underline-offset-4"
            />
          </p>
        </div>

        <nav aria-labelledby="footer-tracks">
          <h2 id="footer-tracks" className={HEADING}>
            Tracks
          </h2>
          <LinkList
            items={TRACK_NAV_ITEMS}
            // On a phone the curriculum order reads across, as in the menu.
            className="grid grid-flow-col justify-start grid-rows-[repeat(3,2.75rem)] auto-cols-[8rem] gap-x-6 lg:max-[80rem]:auto-cols-[7rem] max-[701px]:grid-flow-row max-[701px]:grid-cols-3 max-[701px]:grid-rows-[repeat(2,2.75rem)] max-[701px]:gap-x-3 max-[701px]:@max-[17rem]:grid-cols-2"
          />
        </nav>

        <nav aria-labelledby="footer-site">
          <h2 id="footer-site" className={HEADING}>
            Site
          </h2>
          <LinkList
            items={[
              ...FOOTER_REFERENCE_ITEMS,
              SAVED_ITEM,
              CHANGES_ITEM,
              TEACHERS_ITEM,
              ...(accountsEnabled() ? [ACCOUNT_ITEM] : []),
            ]}
            // Columns that fit the space: this list grows, and must never widen the page.
            className="columns-[10.5rem] gap-x-6 max-[701px]:columns-2 max-[701px]:gap-x-4"
          />
        </nav>

        <div className="col-span-full flex items-center border-t border-rule pt-6 max-[701px]:flex-col-reverse max-[701px]:items-start max-[701px]:gap-3.5 max-[701px]:pt-5 min-[701px]:flex-wrap min-[701px]:gap-x-6 min-[701px]:max-lg:flex-row-reverse min-[701px]:max-lg:justify-between">
          <p className="text-t1 text-ink-2 lg:w-[calc(var(--rail)+var(--rail-gap)-1.5rem)]">
            © {new Date().getFullYear()} StudyQuantum
          </p>
          <ThemeSwitch name="theme-footer" />
          {/* Under 1100 they need a line of their own, on the link column. */}
          <nav aria-label="Legal" className="max-[701px]:@container max-[701px]:w-full lg:ml-auto lg:max-[68.75rem]:basis-full lg:max-[68.75rem]:pl-[calc(var(--rail)+var(--rail-gap))]">
            {/* On a phone the five links sit three to a row, so none is left
                alone. With large text there is no room for three, and they wrap;
                a container query sees the text size, a media query does not. */}
            <ul className="flex flex-wrap gap-x-5 max-[701px]:@min-[17rem]:grid max-[701px]:@min-[17rem]:grid-cols-[repeat(3,auto)] max-[701px]:justify-start">
              {LEGAL_LINKS.map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    className="flex h-11 min-w-11 items-center text-t1 no-underline underline-offset-4 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
