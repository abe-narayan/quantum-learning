import { Fragment, type ReactNode } from "react";
import { AboutRail } from "@/app/about/AboutRail";
import { contactEmail, ISSUES_URL, UPDATED, type Kept } from "./facts";

export type LegalSection = { id: string; heading: string; body: ReactNode };

/** The shell of /privacy, /terms, /accessibility, /licenses and /credits: the About page's. */
export function LegalPage({ title, lede, sections }: { title: string; lede: string; sections: LegalSection[] }) {
  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">{title}</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">{lede}</p>
        <p className="small mt-3">
          Updated <time dateTime={UPDATED.iso}>{UPDATED.text}</time>
        </p>
      </div>

      <AboutRail entries={sections.map(({ id, heading }) => ({ id, text: heading }))} />

      <div className="prose row-start-2 mt-(--gap-section) min-w-0 wrap-break-word max-[1099px]:mt-11">
        {sections.map(({ id, heading, body }) => (
          <Fragment key={id}>
            <h2 id={id} className="max-w-measure scroll-mt-24">
              {heading}
            </h2>
            {body}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/** How to reach the person behind the site: email once the owner sets one, and GitHub issues. Email
 *  comes first, so that a private question is not sent to a public page. */
export function Contact() {
  const email = contactEmail();
  return (
    <>
      {email ? (
        <p>
          Write to <a href={`mailto:${email}`}>{email}</a>.
        </p>
      ) : null}
      <p>
        {email ? "You can also " : ""}
        <a href={ISSUES_URL}>{email ? "open" : "Open"} an issue on GitHub</a>. Issues are public and need a free GitHub
        account, so don’t put anything personal in one.
      </p>
    </>
  );
}

/** A row of names and lifetimes; on a narrow column each row stacks. A
 *  lifetime every row shares is left to the text around the table. */
export function KeptTable({ rows, label }: { rows: Kept[]; label: string }) {
  const lifetimes = new Set(rows.map((row) => row.lasts)).size > 1;
  return (
    <div className="table-scroll max-w-measure">
      <table className="records">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            <th scope="col">What it’s for</th>
            <th scope="col">Name in your browser</th>
            {lifetimes ? <th scope="col">How long it stays</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.what}</th>
              <td>
                <span className="cell-label" aria-hidden="true">
                  Name
                </span>
                <code>{row.name}</code>
              </td>
              {lifetimes ? (
                <td>
                  <span className="cell-label" aria-hidden="true">
                    Stays
                  </span>
                  <span>{row.lasts}</span>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
