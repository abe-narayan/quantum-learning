import type { Metadata } from "next";
import Link from "next/link";
import { accountsEnabled } from "@/lib/accounts/config";
import { Contact, LegalPage, type LegalSection } from "@/lib/legal/LegalPage";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms",
  description: "The rules for using StudyQuantum, in plain words. It is free, with no paid plan, ads or card, and you can use the lessons if you give credit.",
  path: "/terms",
});

export default function TermsPage() {
  const accounts = accountsEnabled();

  const sections: (LegalSection | false)[] = [
    {
      id: "free",
      heading: "It’s free",
      body: (
        <p>
          Free. No paid plan, no ads, no card, ever.{accounts ? " An account is 100% free too, now and always." : ""}
        </p>
      ),
    },
    {
      id: "who",
      heading: "Who can use it",
      body: (
        <p>
          Anyone can read the lessons, solve the problems and use the simulators.
          {accounts ? " You need to be at least 13 to make an account." : ""} If you are under 18, read this page with a
          parent or guardian.
        </p>
      ),
    },
    {
      id: "what-it-is",
      heading: "What the site is",
      body: (
        <p>
          StudyQuantum is a free study site made by Abe, a high school student. It doesn’t give certificates or school
          credit.
        </p>
      ),
    },
    {
      id: "fair-use",
      heading: "Using it fairly",
      body: (
        <p>
          Don’t try to break the site or get into other people’s accounts, don’t flood it with automated requests, and
          don’t use it to send spam or to harm anyone.
        </p>
      ),
    },
    accounts && {
      id: "accounts",
      heading: "Accounts",
      body: (
        <p>
          Keep your password and sign-in codes to yourself. You can delete your account at any time in your{" "}
          <Link href="/account">account settings</Link>. We may close an account that breaks these rules. What an account
          keeps is described on the <Link href="/privacy">privacy page</Link>.
        </p>
      ),
    },
    {
      id: "reports",
      heading: "Reports and suggestions",
      body: (
        <p>
          Please leave personal details out of bug reports. By sending a report or an idea you let us use it to improve the
          site, without payment.
        </p>
      ),
    },
    {
      id: "content",
      heading: "Using the lessons",
      body: (
        <>
          <p>
            You can use the lessons for free, as long as you give credit. Copy them, print them and share them, with the
            problems and drawings in them, in a class or on your own site. To give credit, name StudyQuantum and link to
            the page you used. The lessons still belong to their author, so please don’t present them as your own.
          </p>
          <p>
            Photographs belong to the people who made them and keep their own licenses, listed on the{" "}
            <Link href="/credits">credits page</Link>. The software the site is built with is listed on the{" "}
            <Link href="/licenses">licenses page</Link>. Company and product names belong to their owners, and the site is
            not connected with any of them.
          </p>
        </>
      ),
    },
    {
      id: "copyright",
      heading: "Copyright complaints",
      body: (
        <>
          <p>
            If something here uses your work without permission, tell us which page it is on and what is yours. We look at
            it and, if you are right, take it down quickly.
          </p>
          <Contact />
        </>
      ),
    },
    {
      id: "links",
      heading: "Other websites",
      body: <p>Links to other websites go to places we don’t run. Their rules and privacy policies apply there.</p>,
    },
    {
      id: "no-guarantees",
      heading: "As it is",
      body: (
        <p>
          The site is offered as it is, without guarantees. As far as the law allows, we are not responsible for loss or
          damage that comes from using it. Nothing here takes away rights that the law gives you.
        </p>
      ),
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      body: <p>The date at the top changes when these terms do. Using the site after a change means you accept it.</p>,
    },
  ];

  return (
    <LegalPage
      title="Terms"
      lede="The rules for using StudyQuantum, in plain words."
      sections={sections.filter((section) => section !== false)}
    />
  );
}
