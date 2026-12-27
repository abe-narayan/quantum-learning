// Small response and cookie helpers for the account routes.

/** Account answers are about one reader, so no cache may keep them. */
export function json(data: unknown, status = 200, setCookies: readonly string[] = []): Response {
  return withCookies(Response.json(data, { status }), setCookies);
}

/** The one error shape: `{ error }`, in words a reader can act on. */
export function fail(status: number, message: string, setCookies: readonly string[] = []): Response {
  return json({ error: message }, status, setCookies);
}

export function redirect(url: string, setCookies: readonly string[] = []): Response {
  return withCookies(new Response(null, { status: 302, headers: { Location: url } }), setCookies);
}

export function withCookies(response: Response, setCookies: readonly string[]): Response {
  // A copy, because some responses arrive with headers that cannot be changed.
  const out = new Response(response.body, response);
  for (const cookie of setCookies) out.headers.append("Set-Cookie", cookie);
  out.headers.set("Cache-Control", "no-store");
  return out;
}

export function readCookie(request: Request, name: string): string | null {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0 || part.slice(0, eq).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(eq + 1).trim());
    } catch {
      return null;
    }
  }
  return null;
}

export type CookieOptions = {
  secure: boolean;
  /** Seconds. Leave out for a cookie that goes when the browser closes; 0 deletes it. */
  maxAge?: number;
  /** Default true. */
  httpOnly?: boolean;
};

export function serializeCookie(name: string, value: string, options: CookieOptions): string {
  let cookie = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax`;
  if (options.httpOnly !== false) cookie += "; HttpOnly";
  if (options.secure) cookie += "; Secure";
  if (options.maxAge !== undefined) cookie += `; Max-Age=${options.maxAge}`;
  return cookie;
}
