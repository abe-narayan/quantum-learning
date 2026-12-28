/*
 * The browser's side of /api. Every write is sent as JSON, which the routes
 * require, and every failure comes back as a sentence that can be shown.
 */

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export const OFFLINE = "You seem to be offline. Try again when you’re connected.";
const FAILED = "That didn’t work. Try again in a minute.";

/** The emails asked for from this page. Supabase sends one a minute to an
 *  address, and the route cannot say that a second was dropped. */
const mailed = new Map<string, { at: number; password: boolean; used: boolean }>();
const mailKey = (email: string, isNew: boolean) => `${isNew}:${email}`;

function recentMail(email: string, isNew: boolean) {
  const mail = mailed.get(mailKey(email, isNew));
  return mail && Date.now() - mail.at < 60_000 ? mail : null;
}

/** An email from the last minute whose code has not been typed in yet. One asked
 *  for without a password also has a link, which would lose the password. */
export function codeIsWaiting(email: string, isNew: boolean, password: boolean): boolean {
  const mail = recentMail(email, isNew);
  return mail !== null && !mail.used && (mail.password || !password);
}

/** The code is spent, and the next one takes a new email, whoever asks for it. */
export function codeUsed(email: string): void {
  const mail = recentMail(email, true) ?? recentMail(email, false);
  if (!mail) return;
  for (const isNew of [true, false]) mailed.set(mailKey(email, isNew), { ...mail, used: true });
}

/** Asks for an email with a code. `password` says that one was chosen on the
 *  page. The password itself is sent only with the code. */
export async function askForMail(email: string, isNew: boolean, password: boolean): Promise<ApiResult<unknown>> {
  if (recentMail(email, isNew)) {
    return {
      ok: false,
      status: 429,
      error: !codeIsWaiting(email, isNew, password)
        ? "We sent an email to that address less than a minute ago. Wait a minute and ask again."
        : "We asked for an email to that address less than a minute ago. Use the code in it, or wait a minute and ask again.",
    };
  }
  const result = await call("/api/auth/email", "POST", { email, new: isNew, ...(password ? { password } : {}) });
  if (result.ok) mailed.set(mailKey(email, isNew), { at: Date.now(), password, used: false });
  return result;
}

export async function call<T>(
  url: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: unknown,
): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      ...(method === "GET"
        ? {}
        : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) }),
    });
  } catch {
    return { ok: false, status: 0, error: OFFLINE };
  }
  const data: unknown = await response.json().catch(() => null);
  if (response.ok && data !== null) return { ok: true, data: data as T };
  const error = (data as { error?: unknown } | null)?.error;
  return { ok: false, status: response.status, error: typeof error === "string" ? error : FAILED };
}
