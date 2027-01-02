import { accountsEnabled } from "@/lib/accounts/config";
import { fail, json, withCookies } from "@/lib/accounts/http";
import { clearSessionCookies, withReader } from "@/lib/accounts/session";
import { authAdmin } from "@/lib/accounts/supabase";

// The page adds what happened to the browser's own copy.
const DELETED = [
  "Your account is deleted, with its email address, progress, email choices and their history, and the record of emails sent to it.",
  "Our providers may keep copies in their logs and backups for a while, and the service that sends our email keeps a record of past messages.",
].join(" ");

const NOT_CONFIRMED = "We could not confirm that your account was deleted. Try again in a minute.";

/**
 * Deletes the login. Every table hangs from it, so the database removes the
 * reader's rows with it, including anything claimed for sending.
 */
export async function DELETE(request: Request): Promise<Response> {
  if (!accountsEnabled()) return fail(404, "Accounts are not switched on.");
  const response = await withReader(request, async (session) => {
    try {
      const answer = await authAdmin(`/admin/users/${encodeURIComponent(session.userId)}`, {
        method: "DELETE",
        body: JSON.stringify({ should_soft_delete: false }),
      });
      // 404: already gone, for example deleted from another tab.
      if (answer.ok || answer.status === 404) return json({ ok: true, message: DELETED });
      console.error("account was not deleted:", answer.status);
    } catch {
      console.error("account deletion: the service could not be reached");
    }
    return fail(502, NOT_CONFIRMED);
  });
  // Added last, so that it wins over any cookie a token refresh just set.
  return response.ok ? withCookies(response, clearSessionCookies()) : response;
}
