/*
 * The browser's side of /api. Every write is sent as JSON, which the routes
 * require, and every failure comes back as a sentence that can be shown.
 */

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export const OFFLINE = "You seem to be offline. Try again when you’re connected.";
const FAILED = "That didn’t work. Try again in a minute.";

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
