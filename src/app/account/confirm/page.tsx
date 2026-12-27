import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmSignIn } from "@/components/account/ConfirmSignIn";
import { enabledProviders } from "@/lib/accounts/config";

export const metadata: Metadata = {
  title: "Finish signing in",
  robots: { index: false, follow: false },
  // The address holds a one-time token.
  referrer: "no-referrer",
};

export default function ConfirmPage() {
  if (!enabledProviders().includes("email")) notFound();

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Finish signing in</h1>
        <noscript>
          <p className="mt-6">Signing in needs JavaScript. Everything else works without an account.</p>
        </noscript>
        <ConfirmSignIn />
      </div>
    </div>
  );
}
