// Server only. The session is two httpOnly cookies holding Supabase's tokens,
// plus `sq_in=1`, which carries nothing and only tells the page it may ask who
// the reader is.
import { siteOrigin } from "./config";
import { fail, readCookie, serializeCookie, withCookies } from "./http";
import { rejectCrossSite } from "./origin";
import { allow, callerKey, visitorAddress } from "./rateLimit";
import { authApi } from "./supabase";

export type Session = {
  userId: string;
  email: string;
  accessToken: string;
  providers: string[];
  createdAt: string;
};

/** The parts of Supabase's user object that are used. */
export type AuthUser = {
  id: string;
  email?: string;
  created_at?: string;
  app_metadata?: { provider?: string; providers?: string[] };
  user_metadata?: Record<string, unknown>;
  last_sign_in_at?: string;
  identities?: {
    id?: string;
    provider?: string;
    identity_data?: Record<string, unknown>;
    created_at?: string;
    last_sign_in_at?: string;
  }[];
};

export type Tokens = {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  user?: AuthUser;
};

export function secureCookies(): boolean {
  return siteOrigin().startsWith("https:");
}

/** `__Host-` pins a cookie to this exact host, and browsers accept it only with Secure. */
export function cookieName(name: string): string {
  return secureCookies() ? `__Host-${name}` : name;
}

const KEEP_SECONDS = 60 * 60 * 24 * 60;

export function sessionCookies(tokens: Tokens, keep: boolean): string[] {
  const secure = secureCookies();
  const kept = keep ? KEEP_SECONDS : undefined;
  return [
    serializeCookie(cookieName("sq_at"), tokens.access_token, {
      secure,
      maxAge: keep ? (tokens.expires_in ?? 3600) : undefined,
    }),
    // The first character remembers the reader's choice, so a refresh keeps it.
    serializeCookie(cookieName("sq_rt"), `${keep ? 1 : 0}.${tokens.refresh_token}`, { secure, maxAge: kept }),
    serializeCookie("sq_in", "1", { secure, maxAge: kept, httpOnly: false }),
  ];
}

export function clearSessionCookies(): string[] {
  const secure = secureCookies();
  return [
    serializeCookie(cookieName("sq_at"), "", { secure, maxAge: 0 }),
    serializeCookie(cookieName("sq_rt"), "", { secure, maxAge: 0 }),
    serializeCookie("sq_in", "", { secure, maxAge: 0, httpOnly: false }),
  ];
}

function toSession(user: AuthUser, accessToken: string): Session {
  const meta = user.app_metadata;
  return {
    userId: user.id,
    email: user.email ?? "",
    accessToken,
    providers: meta?.providers ?? (meta?.provider ? [meta.provider] : []),
    createdAt: user.created_at ?? "",
  };
}

export type SessionResult = {
  session: Session | null;
  setCookies: string[];
  /** The sign-in service could not be reached. The reader may well be signed in. */
  unavailable?: boolean;
};

const UNAVAILABLE: SessionResult = { session: null, setCookies: [], unavailable: true };

/** A refusal means the token is dead. A limit or a server error says nothing about it. */
const refused = (status: number) => status >= 400 && status < 500 && status !== 429;

/**
 * Who is asking. Supabase is asked every time, so a user id is never taken from
 * an unchecked token. An expired access token is exchanged for a new pair; two
 * tabs doing that at once both succeed, because Supabase answers a refresh token
 * used again within ten seconds with the same session.
 */
export async function readSession(request: Request): Promise<SessionResult> {
  const access = readCookie(request, cookieName("sq_at"));
  const stored = readCookie(request, cookieName("sq_rt"));
  const signedOut = (): SessionResult => ({
    session: null,
    setCookies: access || stored || readCookie(request, "sq_in") ? clearSessionCookies() : [],
  });

  try {
    if (access) {
      const response = await authApi("/user", { headers: { Authorization: `Bearer ${access}` } });
      if (response.ok) return { session: toSession((await response.json()) as AuthUser, access), setCookies: [] };
      if (!refused(response.status)) return UNAVAILABLE;
    }

    const match = stored?.match(/^([01])\.(.+)$/);
    if (!match) return signedOut();
    // Anyone can send a made-up cookie, and each one would be a call against
    // limits that every reader shares.
    if (!(await allow("refresh", callerKey(request), 60, 600))) return UNAVAILABLE;
    const response = await authApi(
      "/token?grant_type=refresh_token",
      { method: "POST", body: JSON.stringify({ refresh_token: match[2] }) },
      visitorAddress(request),
    );
    if (!response.ok) return refused(response.status) ? signedOut() : UNAVAILABLE;
    const tokens = (await response.json()) as Tokens;
    if (!tokens.user) return UNAVAILABLE;
    return {
      session: toSession(tokens.user, tokens.access_token),
      setCookies: sessionCookies(tokens, match[1] === "1"),
    };
  } catch {
    return UNAVAILABLE;
  }
}

/**
 * Runs `handler` for a signed-in reader. Writes are checked for cross-site
 * requests first, and any refreshed cookies go out with the answer, also when
 * the handler fails.
 */
export async function withReader(
  request: Request,
  handler: (session: Session) => Promise<Response>,
): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    const rejected = rejectCrossSite(request);
    if (rejected) return rejected;
  }
  const { session, setCookies, unavailable } = await readSession(request);
  if (unavailable) return fail(503, "We could not reach your account just now. Your work is saved in this browser.");
  if (!session) return fail(401, "You are signed out. Sign in again to continue.", setCookies);
  try {
    return withCookies(await handler(session), setCookies);
  } catch (error) {
    console.error("account request failed:", error instanceof Error ? error.message : "unknown error");
    return fail(500, "Something went wrong on our side. Try again in a minute.", setCookies);
  }
}
