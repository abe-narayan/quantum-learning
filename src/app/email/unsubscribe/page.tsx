import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { accountsEnabled } from "@/lib/accounts/config";
import { Unsubscribe } from "./Unsubscribe";

export const metadata: Metadata = {
  title: "Turn off email",
  robots: { index: false, follow: false },
  // The address holds the reader's unsubscribe token.
  referrer: "no-referrer",
};

export default function UnsubscribePage() {
  if (!accountsEnabled()) notFound();

  return (
    <div className="wrap with-rail pb-28 max-[700px]:pb-16">
      <div>
        <h1 className="mt-6 min-[701px]:mt-13">Turn off email</h1>
        <noscript>
          <p className="mt-6">
            This button needs JavaScript. The unsubscribe button in your mail app works without it.
          </p>
        </noscript>
        <Unsubscribe />
      </div>
    </div>
  );
}
