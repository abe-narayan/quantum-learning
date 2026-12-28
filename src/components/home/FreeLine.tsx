"use client";

import Link from "next/link";
import { INVITE_SCRIPT, useMayInvite } from "@/components/account/AccountOffer";
import styles from "./library.module.css";

/**
 * The first screen's last line on a build with accounts: `plain`, or for a
 * reader who may be invited, the same line with a way to an account. Both are in
 * the HTML and one is not displayed. The server's copy of the script picks as
 * the page is parsed; after that, and on a visit from another page, React does.
 */
export function FreeLine({ plain, emails }: { plain: string; emails: boolean }) {
  const invite = useMayInvite();
  return (
    <div className={styles.free} data-invite={invite ? "" : undefined} suppressHydrationWarning>
      {/* React never runs a script it draws itself, and the other type keeps it
          from warning about that. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: INVITE_SCRIPT }}
      />
      <p className={styles.plain}>{plain}</p>
      <p className={styles.invite}>
        Free, with no ads.{" "}
        <Link href="/account?next=/" prefetch={false} className={`underline ${styles.inviteLink}`}>
          Make a free account
        </Link>{" "}
        to keep your progress on every device{emails ? " and get study emails" : ""}, or start without one.
      </p>
    </div>
  );
}
