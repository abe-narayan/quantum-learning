import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccountView } from "@/components/account/AccountView";
import { emailEnabled, enabledProviders } from "@/lib/accounts/config";
import { buildPageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Account",
    description: "A free account keeps your progress on every device. Everything on the site works without one.",
    path: "/account",
  }),
  robots: { index: false },
};

const LINK = "underline underline-offset-4";

/**
 * Sign-up, sign-in and settings on one address. The page is static and the same
 * for everyone; what it shows is decided in the browser. With accounts not set
 * up there is no page.
 */
export default function AccountPage() {
  const providers = enabledProviders();
  if (providers.length === 0) notFound();
  const emails = emailEnabled();

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Account</h1>
        <p className="lede mt-4.5 max-[700px]:mt-3">
          An account keeps your progress on every device
          {emails ? ", and it can send you the study emails you choose" : ""}. Optional, and 100% free, always: no paid
          plan, no ads, no card. Everything works without an account.
        </p>
        <noscript>
          <p className="mt-6">Signing in needs JavaScript. Everything else works without an account.</p>
        </noscript>

        <AccountView providers={providers} emails={emails} />

        <div className="mt-9 grid max-w-measure gap-3">
          {/* Nothing here about age: it sits under the age question, which must not hint at what passes. */}
          <p>
            We store your email address, your progress, your time zone{emails ? ", your email choices" : ""} and a few
            details the privacy policy lists.
          </p>
          <p>
            No other reader, and no teacher, can see your progress. We never sell your data, and there is no advertising.
            The companies that host the site{emails ? ", store its accounts and send its emails" : " and store its accounts"} handle
            it only for that. Read the{" "}
            <Link href="/privacy" prefetch={false} className={LINK}>
              privacy policy
            </Link>{" "}
            and the{" "}
            <Link href="/terms" prefetch={false} className={LINK}>
              terms
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
