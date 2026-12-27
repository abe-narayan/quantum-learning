import { accountsEnabled, env } from "@/lib/accounts/config";
import { fail, json, redirect } from "@/lib/accounts/http";
import { turnOff } from "@/lib/email/optOut";
import { readUnsubscribeToken } from "@/lib/email/tokens";

const token = (request: Request) => new URL(request.url).searchParams.get("t") ?? "";

/** Opening the link changes nothing: mail scanners open links. */
export function GET(request: Request): Response {
  return redirect(`/email/unsubscribe?t=${encodeURIComponent(token(request))}`);
}

/**
 * The button on that page, and the one-click unsubscribe of RFC 8058 that mail
 * apps send. Neither has a cookie or an Origin, so the signed token is the whole
 * proof, and all it can do is turn email off. `all=1` turns every list off.
 */
export async function POST(request: Request): Promise<Response> {
  if (!accountsEnabled()) return fail(404, "Not found.");
  const signed = readUnsubscribeToken(token(request), env.unsubscribeSecret());
  if (!signed) return fail(400, "That link is not complete. You can turn email off in your account settings.");
  const all = new URL(request.url).searchParams.get("all") === "1";
  try {
    await turnOff(signed.userId, all ? "all" : signed.list, "unsubscribe");
  } catch (error) {
    console.error("unsubscribe failed:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "That did not save. Try again in a minute.");
  }
  return json({ ok: true });
}
