import { accountsEnabled } from "@/lib/accounts/config";
import { fail, json } from "@/lib/accounts/http";
import { rejectCrossSite } from "@/lib/accounts/origin";
import { clearSessionCookies, readSession } from "@/lib/accounts/session";
import { authApi } from "@/lib/accounts/supabase";

/** Signs out this device only. The cookies go even if Supabase cannot be reached. */
export async function POST(request: Request): Promise<Response> {
  if (!accountsEnabled()) return fail(404, "Accounts are not available.");
  const rejected = rejectCrossSite(request);
  if (rejected) return rejected;
  const { session } = await readSession(request);
  if (session) {
    try {
      // Without a scope Supabase ends the session on every device.
      await authApi("/logout?scope=local", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.accessToken}` },
      });
    } catch {
      console.error("sign out did not reach the sign-in service");
    }
  }
  return json({ ok: true }, 200, clearSessionCookies());
}
