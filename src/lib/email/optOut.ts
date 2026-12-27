// Server only. Turns lists off for a reader who is not signed in: the link in an
// email, a bounce or a complaint. It never turns anything on.
import { adminDb, DbError } from "@/lib/accounts/supabase";
import type { UnsubscribeList } from "./tokens";

const WHY = {
  unsubscribe: "Turned off with the unsubscribe link in an email.",
  bounce: "Turned off because mail to this address could not be delivered.",
  complaint: "Turned off because an email was reported as unwanted.",
} as const;

export async function turnOff(userId: string, list: UnsubscribeList, source: keyof typeof WHY): Promise<void> {
  const lists = list === "all" ? ["progress", "reviews", "lessons"] : [list];
  const changed_at = new Date().toISOString();
  try {
    await adminDb().upsert(
      "email_choices",
      lists.map((name) => ({ user_id: userId, list: name, enabled: false, changed_at, wording: WHY[source], source })),
      "user_id,list",
    );
  } catch (error) {
    // The account is gone, so there is nothing left to turn off.
    if (error instanceof DbError && error.code === "23503") return;
    throw error;
  }
}
