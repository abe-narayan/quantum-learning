// Server only. What happens between "Supabase says who this is" and "the reader
// is signed in", shared by the provider callback and the emailed code or link.
import { AGE_BLOCK_COOKIE, readAge } from "./age";
import { env } from "./config";
import { readCookie, serializeCookie } from "./http";
import { cookieName, secureCookies, type AuthUser } from "./session";
import { adminDb, authAdmin } from "./supabase";

export function ageCookie(value: string, maxAge?: number): string {
  return serializeCookie(cookieName("sq_age"), value, { secure: secureCookies(), maxAge });
}

/** The answer to the age question, if it was given and was 13 or over. */
export async function ageAnswer(request: Request): Promise<{ under16: boolean } | null> {
  if (readCookie(request, AGE_BLOCK_COOKIE)) return null;
  return readAge(readCookie(request, cookieName("sq_age")), env.secretKey());
}

/** Deletes a login that may not become an account, with anything stored for it. */
export async function removeLogin(id: string): Promise<void> {
  const response = await authAdmin(`/admin/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
    body: JSON.stringify({ should_soft_delete: false }),
  });
  if (!response.ok) console.error("could not delete a login that did not become an account:", response.status);
}

/**
 * Makes sure a signed-in user has a profile. A user without one is new, because
 * no session is ever handed out before the profile exists. A new user needs
 * proof that the age question was passed: this browser's signed cookie, or the
 * under-16 answer that our own request for a code stored with the login, so that
 * an emailed link works on another device. A login with neither is deleted, such
 * as one left by a Google sign-in that never came back to us.
 */
export async function admit(request: Request, user: AuthUser): Promise<"returning" | "new" | "refused"> {
  const profiles = adminDb();
  const found = await profiles.select("profiles", { select: "id", id: `eq.${user.id}` });
  if (found.length > 0) return "returning";

  const stored = user.user_metadata?.under16;
  const answered = readCookie(request, AGE_BLOCK_COOKIE)
    ? null
    : ((await ageAnswer(request)) ?? (typeof stored === "boolean" ? { under16: stored } : null));
  if (!answered) {
    await removeLogin(user.id);
    return "refused";
  }
  await profiles.upsert("profiles", { id: user.id, under16: answered.under16 }, "id", { ignoreDuplicates: true });
  return "new";
}
