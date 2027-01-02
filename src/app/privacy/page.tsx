import type { Metadata } from "next";
import Link from "next/link";
import { accountsEnabled, emailEnabled, enabledProviders } from "@/lib/accounts/config";
import { TOTALS_FROM } from "@/lib/email/templates";
import {
  COOKIES,
  LOCAL_KEYS,
  OWNER_CONFIRMS,
  RETENTION,
  SESSION_KEYS,
  contactEmail,
  type Kept,
} from "@/lib/legal/facts";
import { VisitCounting } from "@/components/report/VisitCounting";
import { Contact, KeptTable, LegalPage, type LegalSection } from "@/lib/legal/LegalPage";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy",
  description: "What StudyQuantum keeps about you, who else handles it and how to delete it. No ads, and visits are counted without cookies.",
  path: "/privacy",
});

const VERCEL = "https://vercel.com/legal/privacy-notice";
const SUPABASE = "https://supabase.com/privacy";
const RESEND = "https://resend.com/legal/privacy-policy";
const GOOGLE = "https://policies.google.com/privacy";
const UMAMI = "https://umami.is/privacy";
const UMAMI_DPA = "https://umami.is/dpa";
const GITHUB = "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement";

const SIGN_IN_WITH = { google: { name: "Google", policy: GOOGLE }, github: { name: "GitHub", policy: GITHUB } };

/** The daily cleanup removes what is older than the limit, so the longest stay is a day more. */
const UNFINISHED = `within about ${RETENTION.unfinishedSignupDays + 1} days`;

export default function PrivacyPage() {
  const accounts = accountsEnabled();
  const providers = enabledProviders();
  const others = providers.filter((provider) => provider !== "email").map((provider) => SIGN_IN_WITH[provider]);
  const otherNames = others.map((other) => other.name).join(" or ");
  const byEmail = providers.includes("email");
  const signIn = [byEmail && "with your email and a password, or a code sent to your email", otherNames && `with ${otherNames}`]
    .filter(Boolean)
    .join(", or ");
  // Without it no email leaves the site, so nobody can be warned and no unused account is deleted.
  const email = emailEnabled();
  const countsChoice = (
    <p>
      The visit counts are at Umami. They have no name on them, so we usually can’t tell which are yours. While there are
      few accounts, the time one was made could show which visit made it. We don’t look for that. You can{" "}
      <a href="#counting">keep yours from being counted</a>.
    </p>
  );
  const written = (rows: Kept[]) => rows.filter((row) => accounts || !row.accountsOnly);

  const sections: (LegalSection | false)[] = [
    {
      id: "short-version",
      heading: "The short version",
      body: accounts ? (
        <ul>
          <li>Everything on the site works without an account. Without one, your progress stays in your own browser.</li>
          <li>
            If you make an account, we keep your email address and your progress, so that they are the same on every
            device{email ? " and we can send the emails you choose" : ""}.
          </li>
          <li>
            We never sell your data, and there are no ads on this site. We pay for ads for it on other sites, and we send
            those sites nothing about you. The companies listed below handle some of your data, only to run and improve
            this site.
          </li>
          <li>
            We count visits with a service called Umami. It sets no cookies, we never tell it who you are, and you can{" "}
            <a href="#counting">turn it off</a>.
          </li>
        </ul>
      ) : (
        <ul>
          <li>This site has no accounts right now. What you do here is saved in your own browser.</li>
          <li>
            We never sell your data, and there are no ads on this site. We pay for ads for it on other sites, and we send
            those sites nothing about you. The companies listed below handle some of your data, only to run and improve
            this site.
          </li>
          <li>
            We count visits with a service called Umami. It sets no cookies, we never tell it who you are, and you can{" "}
            <a href="#counting">turn it off</a>.
          </li>
          <li>The site sets no cookies.</li>
        </ul>
      ),
    },
    {
      id: "who",
      heading: "Who runs this site",
      body: (
        <>
          <p>
            StudyQuantum is an independent project run by Abe. When this page says “we”, it means Abe. To ask about your
            data, to report a problem or to complain:
          </p>
          <Contact />
        </>
      ),
    },
    {
      id: "browser",
      heading: "What your browser saves",
      body: (
        <>
          <p>
            Your progress and settings are saved in your browser’s own storage, on your device. Some browsers clear them
            on their own if you haven’t visited for a while. On the <Link href="/progress">progress page</Link> you can
            download a copy, restore it or delete it.
          </p>
          <p>These stay until you clear them:</p>
          <KeptTable rows={written(LOCAL_KEYS)} label="Saved in your browser until you clear it" />
          <p>These are forgotten when you close the tab:</p>
          <KeptTable rows={written(SESSION_KEYS)} label="Saved until you close the tab" />
          <p>
            You may also see names starting with <code>quantumlearn:</code>. The site used that name before it was
            renamed, and it copies those entries to the new names.
          </p>
          {accounts ? (
            <p>
              If you are signed in, your progress, notes, saved lessons and study settings are also copied to your account.
              The list of recent lessons is not.
            </p>
          ) : null}
        </>
      ),
    },
    {
      id: "visiting",
      heading: "When you visit",
      body: (
        <>
          <p>
            The site is hosted by Vercel. To send you a page, its servers get your IP address, your browser’s name and the
            page you asked for, and they use them to block attacks. Vercel keeps these logs for as long as{" "}
            <a href={VERCEL}>its privacy policy</a> says.
          </p>
          <p>
            The pictures, fonts and code all come from this site, and there are no ads or tracking pixels.
          </p>
        </>
      ),
    },
    {
      id: "counting",
      heading: "How we count visits",
      body: (
        <>
          <p>
            We want to know how many people use the site, how long they stay and how many come back. A company called
            Umami does this counting for us. When you open a page, and when you do one of the things below, your browser
            sends Umami:
          </p>
          <ul>
            <li>the address and title of the page, and the page or site you came from</li>
            <li>your screen size, your language, and the name of your browser and device</li>
            <li>your IP address, because every request on the internet carries one</li>
            <li>
              that the page stayed in view for 10 seconds, 1 minute or 5 minutes, that you scrolled past the first screen,
              and that you reached the end of a lesson
            </li>
            <li>
              that a guess was made, a simulator was used, an answer was checked, a hint or a solution was opened, or a
              lesson was marked as done
            </li>
            {accounts ? (
              <li>
                that an account was offered or turned down, which way of signing in was chosen, that a sign-in by email
                failed, and that an account was made
              </li>
            ) : null}
            <li>that you studied on another day than before</li>
            <li>that an error page was shown.</li>
          </ul>
          <p>
            These counts say which page it was. They don’t say{" "}
            {accounts
              ? "what you typed, whether an answer was right, or whose account it was"
              : "what you typed or whether an answer was right"}
            . Anything after a “?” or “#” in an address is cut off before it is
            sent, so Umami doesn’t get the words you search for here.
          </p>
          <p>
            An ad for this site may lead to an address of its own, such as /go/youtube. The name of that ad then goes with
            your counts until you leave or reload, so that we can see whether the people it brought stayed.
          </p>
          <p>
            Umami uses your IP address to work out roughly where you are, such as your city, and to make a code that
            stands for your browser. The code is how a second visit is recognized, and it changes every month. Your IP
            address is not saved with the counts, but Umami’s <a href={UMAMI}>privacy policy</a> says it may be kept in
            the logs that run and protect the service. The counts are deleted after 6 months, though copies can stay in
            Umami’s backups for a while after that.
          </p>
          <p>
            This sets no cookie, and saves nothing in your browser unless you turn the counting off. Umami is never sent
            your name or email address{accounts ? ", and we don’t match the counts to accounts" : ""}.
            {accounts ? " If you told us you are under 13, nothing more is counted until you close the browser." : ""}
          </p>
          <p>
            We count visits to learn whether the site is useful and which ads bring people who stay. The law in the European Union and the United Kingdom
            calls this a legitimate interest, and you can object to it. Turn the counting off here, turn on Do Not Track
            in your browser, or write to us.
          </p>
          <VisitCounting />
        </>
      ),
    },
    accounts && {
      id: "accounts",
      heading: "If you make an account",
      body: (
        <>
          <p>
            An account is free, and no card is asked for. It keeps your
            progress on every device{email ? ", shows your streak and progress, and sends the emails you choose" : " and shows your streak and progress"}.
            You don’t need one to use the site, and making one needs an email address.
          </p>
          <h3>Your age</h3>
          <p>
            Before you can make one, we ask the month and year you were born. Your browser works out your age from them,
            and the month and year are never sent or saved. If you are under 13, you can’t make an account. We don’t save
            your answer; your browser keeps a cookie until you close it, so that the question isn’t asked again, and a
            note not to invite you to make an account, which stays until you clear it. If you are 13 to 15, we keep a note that you are under 16 and don’t offer the email about new lessons.
          </p>
          <h3>What we keep</h3>
          <ul>
            <li>your email address, how you sign in, when you made the account and when you last signed in</li>
            {byEmail ? (
              <li>
                your password, if you choose one, stored in a scrambled form (a hash) that nobody can read back, us
                included
              </li>
            ) : null}
            <li>
              for each browser you are signed in on, the IP address it last signed in or renewed its sign-in from. It
              stays until you sign out there{byEmail ? ", choose a new password in another browser" : ""} or delete your
              account. Closing the browser doesn’t remove it.
            </li>
            <li>your time zone, so that your study days are counted correctly</li>
            <li>
              your progress and settings from the list above: lessons, problem answers, hints, notes, your one-sentence reasons,
              saved lessons, study days, your weekly goal and finished courses and tracks
            </li>
            <li>a short summary of that progress, which the emails and our totals are made from</li>
            <li>which emails you ticked, when you did and the words you agreed to, and every change since</li>
            <li>whether you are under 16</li>
            <li>a record of the emails we sent you</li>
          </ul>
          <p>
            We never ask for your full birth date, real name, school, address, phone number, location or contacts. You
            sign in {signIn}.
          </p>
          {byEmail ? (
            // The cleanup removes only sign-ups with no profile, never an existing account.
            <p>If you ask for a code to make an account and never use it, your address is deleted {UNFINISHED}.</p>
          ) : null}
          {otherNames ? (
            <p>
              If you sign in with {otherNames}, we are told your email address and your account number there, and may also
              be sent your name, your username and a link to your profile picture. Those are kept with your sign-in record,
              and are in the file when you download your data. We don’t show or use them.
            </p>
          ) : null}
          <h3>Cookies</h3>
          <p>
            Cookies are only used for accounts: to ask the age question, to sign you in and to keep you signed in. If you
            don’t tick “Keep me signed in”, the sign-in cookies go when you close the browser. On the live site the sign-in
            and age cookies the server sets start with <code>__Host-</code>. <code>sq_in</code> does not.
          </p>
          {/* The sign-in cookie of Google and GitHub is never set where neither is offered. */}
          <KeptTable
            rows={others.length ? COOKIES : COOKIES.filter((cookie) => cookie.name !== "sq_pkce")}
            label="Cookies used for accounts"
          />
          <h3>Emails</h3>
          {email ? (
            <p>
              We send a sign-in code when you make an account, choose a new password or ask for a code, and a warning
              before an unused account is deleted. Every other
              email, including one welcome message, waits until you tick a box, and has a link that turns it off without
              signing in. If an email bounces or is marked as spam, we turn those emails off. There are no tracking pixels
              or tracked links, and no email ever sells anything.
            </p>
          ) : (
            <p>The site sends no email.</p>
          )}
        </>
      ),
    },
    accounts && {
      id: "why",
      heading: "Why we use it",
      body: (
        <ul>
          <li>To run your account and keep your progress in step across devices, because you asked for that.</li>
          <li>To count visits, so that we know whether the site is useful and which ads bring people who stay.</li>
          {email ? (
            <>
              <li>
                To know whether accounts are used. On Mondays, and after someone makes an account, we get an email with
                totals: how many accounts there are and how many are new. Once there are {TOTALS_FROM}, it also says how
                many people studied that week, how many lessons and problems were finished, and how many people get
                emails. It has no names or addresses in it.
              </li>
              <li>To send the emails you ticked, because you agreed to them. You can change your mind at any time.</li>
              <li>To warn you before an unused account is deleted, so that nothing goes without notice.</li>
            </>
          ) : null}
          <li>
            To stop abuse. We count how often codes are asked for, how often someone tries to sign in and how often
            reports are sent, using a scrambled fingerprint of your IP address or email address that changes every day. Our counter never stores the address itself. When you sign in
            or stay signed in, your IP address is also passed to Supabase, which limits attempts by it, keeps it with
            your sign-in as listed above, and may keep it in its logs.
          </li>
          <li>To do what the law requires.</li>
        </ul>
      ),
    },
    {
      id: "reports",
      heading: "Reporting a problem",
      body: accounts ? (
        <p>
          The <Link href="/report">report form</Link> sends what you write, the page and section you were on, and the name
          of your browser. It doesn’t ask for your name or email address, so please leave out personal details. The
          report we store is deleted after {RETENTION.reportMonths} months. A copy may also be emailed to Abe.
        </p>
      ) : (
        <p>
          The <Link href="/report">report page</Link> turns what you write into a GitHub issue that you post yourself. It
          will be public, and GitHub’s <a href={GITHUB}>privacy policy</a> applies to it.
          {contactEmail() ? " You can email it to us instead, and we delete that email within 12 months." : null}
        </p>
      ),
    },
    {
      id: "companies",
      heading: "Companies that handle it",
      body: (
        <>
        <ul>
          <li>
            <a href={VERCEL}>Vercel</a> hosts the site.
          </li>
          <li>
            <a href={UMAMI}>Umami</a> counts visits.
          </li>
          {accounts ? (
            <>
              <li>
                <a href={SUPABASE}>Supabase</a> runs sign-in and the database where accounts are stored
                {OWNER_CONFIRMS.databaseRegion ? `, in ${OWNER_CONFIRMS.databaseRegion}` : ""}.
              </li>
              {email ? (
                <li>
                  <a href={RESEND}>Resend</a> sends our emails, so it gets your email address and the message.
                </li>
              ) : null}
              {others.map((other) => (
                <li key={other.name}>
                  <a href={other.policy}>{other.name}</a>, only if you choose to sign in with it.
                </li>
              ))}
            </>
          ) : (
            <li>
              <a href={GITHUB}>GitHub</a>, only if you post an issue there.
            </li>
          )}
          {contactEmail() ? <li>The companies that carry and store our mail, if you email us.</li> : null}
          </ul>
          <p>
              If you live in the European Union or the United Kingdom, your data may be sent to the United States and
              other countries where these companies work. Umami is an American company, and its{" "}
              <a href={UMAMI_DPA}>data processing agreement</a> includes the standard contract clauses for this and the
              addition the United Kingdom asks for.
              {accounts && OWNER_CONFIRMS.transferClauses
                ? ` The data processing terms of ${email ? "Supabase and Resend" : "Supabase"} include the standard contract clauses for this, and you can ask us for a copy.`
                : ""}{" "}
              Vercel says in <a href={VERCEL}>its privacy notice</a> that it is certified under the EU-U.S. Data Privacy
              Framework.
          </p>
        </>
      ),
    },
    accounts && {
      id: "how-long",
      heading: "How long we keep it",
      body: (
        <ul>
          <li>
            Your account and everything in it: until you delete it
            {email ? `, or until it has gone unused for ${RETENTION.inactiveAccountMonths} months` : ""}.
          </li>
          <li>The email address from a sign-up that was never finished: deleted {UNFINISHED}.</li>
          {email ? (
            <>
              <li>
                An account nobody has used for {RETENTION.inactiveAccountMonths} months is deleted, and we email you at
                least {RETENTION.inactiveWarningDays} days before that happens.
              </li>
              <li>The record of emails sent: {RETENTION.emailLogDays} days.</li>
              <li>The emails with totals: until we delete them from our mailbox.</li>
            </>
          ) : null}
          <li>Visit counts: 6 months.</li>
          <li>Bug reports in our database: {RETENTION.reportMonths} months.</li>
          <li>
            The daily fingerprints used to stop abuse: deleted within about{" "}
            {Math.ceil(RETENTION.rateLimitHours / 24) + 1} days.
          </li>
          <li>After you delete something, our providers may keep copies in their logs and backups for a while.</li>
        </ul>
      ),
    },
    {
      id: "choices",
      heading: "Your choices",
      body: accounts ? (
        <>
          <p>
            In your <Link href="/account">account settings</Link> you can change your time zone
            {email ? " and email choices" : ""}, download everything stored in your account
            {byEmail ? " except your scrambled password and the IP addresses" : " except the IP addresses"} of your
            sign-ins, and delete your account. Deleting it removes it right
            away.
          </p>
          <p>
            You can also ask us to show, correct or delete your data, to stop using it, or to give you a copy to take
            elsewhere. We answer within one month.
          </p>
          {countsChoice}
        </>
      ) : (
        <>
          <p>
            Your progress and settings are on your own device. The <Link href="/progress">progress page</Link> downloads,
            restores or deletes them, and clearing this site’s data in your browser removes them too.
          </p>
          {countsChoice}
          <p>You can ask us about your data or object to how it is used. We answer within one month.</p>
        </>
      ),
    },
    {
      id: "signals",
      heading: "Do Not Track and Global Privacy Control",
      body: (
        <p>
          If your browser sends Do Not Track, your visits aren’t counted and nothing is sent to Umami. Global Privacy
          Control asks sites not to sell your data or pass it on for advertising. We never do that, with or without the
          signal.
        </p>
      ),
    },
    accounts && {
      id: "children",
      heading: "Children and parents",
      body: (
        <p>
          Anyone under 13 can use the whole site without an account. Their visits are counted like everyone else’s until
          they tell us their age or turn the counting off. If we learn that an account belongs to someone under
          13, we delete it. A parent can ask what we hold about their child and have it deleted.
        </p>
      ),
    },
    {
      id: "complaints",
      heading: "Complaints",
      body: (
        <p>
          Tell us first, using the contact above. We reply within 30 days and tell you what we did. You can also complain
          to the data protection authority where you live (in the United Kingdom, the Information Commissioner’s Office).
        </p>
      ),
    },
    {
      id: "changes",
      heading: "Changes to this page",
      body: (
        <p>
          The date at the top changes when this page does. If something important changes, this page says what changed
          and from when. In December 2026 we began to count visits with Umami. Before that, visits were not counted. On December
          29, 2026 we began to count how long pages stay in view, how far they are read, what is used on them, how people
          sign in and error pages, and to keep an ad’s name with the whole visit.{accounts && email ? " We also began to email ourselves totals of accounts." : ""} The{" "}
          <Link href="/terms">terms</Link> are a separate page.
        </p>
      ),
    },
  ];

  return (
    <LegalPage
      title="Privacy"
      lede="What the site keeps about you, who else handles it and how to delete it."
      sections={sections.filter((section) => section !== false)}
    />
  );
}
