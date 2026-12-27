import type { Metadata } from "next";
import Link from "next/link";
import { accountsEnabled } from "@/lib/accounts/config";
import { Contact, LegalPage, type LegalSection } from "@/lib/legal/LegalPage";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Accessibility",
  description: "How StudyQuantum works with a keyboard, a screen reader, large text and a small screen, and how to report a barrier.",
  path: "/accessibility",
});

const SECTIONS: LegalSection[] = [
  {
    id: "aim",
    heading: "What we aim for",
    body: (
      <p>
        Everyone should be able to learn here, whether they use a keyboard, a screen reader, large text or a small phone.
        The standard we work toward is the Web Content Accessibility Guidelines (WCAG) 2.2, level AA.
      </p>
    ),
  },
  {
    id: "checked",
    heading: "What has been checked",
    body: (
      <>
        <p>We run these checks ourselves, last on December 27, 2026.</p>
        <ul>
          <li>
            Automated tests measure the contrast of text, and of the lines in figures, against the page in light and dark.
          </li>
          <li>
            A script drives Chrome through a sample of pages with the Tab key and reads the names a screen reader would be
            given. It also checks headings, reduced motion and text at 200% size.
          </li>
          <li>Pages are looked at on a phone-sized and a desktop-sized screen.</li>
        </ul>
      </>
    ),
  },
  {
    id: "limits",
    heading: "Good to know",
    body: (
      <ul>
        <li>Formulas are written in MathML, which screen readers can read. How they read it differs from one to another.</li>
        <li>The Bloch sphere and the hydrogen orbital pictures turn by dragging or with the arrow keys.</li>
        <li>Every simulator picture comes with a text summary of its main values.</li>
        <li>
          On a small screen, or with very large text, wide equations, tables and circuits scroll sideways inside their own
          box.
        </li>
        <li>Photographs and diagrams are described in words. Small labels printed inside a photograph may not be.</li>
      </ul>
    ),
  },
  {
    id: "tell-us",
    heading: "Tell us about a barrier",
    body: <TellUs />,
  },
];

function TellUs() {
  return (
    <>
      <p>
        Use the <Link href="/report">report page</Link> and choose “I could not use something”.{" "}
        {accountsEnabled()
          ? "No account or name is needed. The form takes no address, so we can’t write back to you."
          : "It writes a GitHub issue for you to post. The issue is public and you need a free GitHub account."}
      </p>
      <p>For a reply, use one of these.</p>
      <Contact />
    </>
  );
}

export default function AccessibilityPage() {
  return (
    <LegalPage
      title="Accessibility"
      lede="How the site works with a keyboard, a screen reader, large text and a small screen, and how to tell us about a barrier."
      sections={SECTIONS}
    />
  );
}
