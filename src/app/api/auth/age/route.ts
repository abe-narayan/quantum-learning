import { AGE_BLOCK_COOKIE, signAge } from "@/lib/accounts/age";
import { accountsEnabled, env } from "@/lib/accounts/config";
import { fail, json, readCookie } from "@/lib/accounts/http";
import { readJson, rejectCrossSite } from "@/lib/accounts/origin";
import { ageCookie } from "@/lib/accounts/signIn";

/** Remembers, for an hour, that this browser answered the age question with 13 or over. */
export async function POST(request: Request): Promise<Response> {
  if (!accountsEnabled()) return fail(404, "Accounts are not available.");
  const rejected = rejectCrossSite(request);
  if (rejected) return rejected;
  const body = await readJson(request, 1024);
  if (body instanceof Response) return body;
  const under16 = (body as { under16?: unknown } | null)?.under16;
  if (typeof under16 !== "boolean") return fail(400, "Answer the question about when you were born.");
  if (readCookie(request, AGE_BLOCK_COOKIE)) {
    return fail(403, "You can’t make an account here. Everything on the site works without one.");
  }
  // No Max-Age: the cookie goes when the browser closes, and the signature expires sooner.
  return json({ ok: true }, 200, [ageCookie(await signAge(under16, env.secretKey()))]);
}
