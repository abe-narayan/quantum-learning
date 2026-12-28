// The sign-in routes, run end to end against the local stand-in. Nothing here
// reaches a real service: every URL is on this machine.
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { DELETE as deleteAccount } from "@/app/api/account/route";
import { POST as age } from "@/app/api/auth/age/route";
import { GET as daily } from "@/app/api/cron/daily/route";
import { GET as exportData } from "@/app/api/export/route";
import { GET as me } from "@/app/api/me/route";
import { PATCH as profile } from "@/app/api/profile/route";
import { POST as sync } from "@/app/api/sync/route";
import { POST as askForCode } from "@/app/api/auth/email/route";
import { POST as passwordSignIn } from "@/app/api/auth/password/route";
import { POST as signOut } from "@/app/api/auth/signout/route";
import { GET as start } from "@/app/api/auth/start/route";
import { POST as verify } from "@/app/api/auth/verify/route";
import { POST as sendEmailHook } from "@/app/api/hooks/send-email/route";
import { GET as callback } from "@/app/auth/callback/route";
import { allow } from "@/lib/accounts/rateLimit";
import { readSession, withReader } from "@/lib/accounts/session";
import { adminDb, db, DbError } from "@/lib/accounts/supabase";
import { turnOff } from "@/lib/email/optOut";
import { createStandIn, DEV_KEYS, devEnv } from "./server.mjs";

// `after` needs a running Next server. Run the work at once and keep its promise.
const later: Promise<unknown>[] = [];
vi.mock("next/server", () => ({ after: (task: () => Promise<unknown>) => void later.push(task()) }));
const background = () => Promise.all(later.splice(0));

let dataDir: string;
let standIn: ReturnType<typeof createStandIn>;
let site: http.Server;
let siteUrl: string;
let apiUrl: string;

const listen = (server: http.Server) =>
  new Promise<number>((resolve) => server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port)));

beforeAll(async () => {
  dataDir = mkdtempSync(path.join(tmpdir(), "sq-stand-in-"));
  // Just enough of the site for Supabase's hook to reach it.
  site = http.createServer(async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk as Buffer);
    const answer = await sendEmailHook(
      new Request(siteUrl + request.url, {
        method: "POST",
        headers: request.headers as Record<string, string>,
        body: Buffer.concat(chunks).toString("utf8"),
      }),
    );
    response.writeHead(answer.status).end(await answer.text());
  });
  siteUrl = `http://localhost:${await listen(site)}`;
  standIn = createStandIn({ dataDir, siteUrl, emailIntervalMs: 0 });
  apiUrl = `http://127.0.0.1:${await listen(standIn.server)}`;
  for (const [name, value] of Object.entries(devEnv(apiUrl, siteUrl))) vi.stubEnv(name, value);
});

afterAll(() => {
  vi.unstubAllEnvs();
  standIn.server.close();
  site.close();
  rmSync(dataDir, { recursive: true, force: true });
});

beforeEach(() => {
  for (const key of ["users", "sessions", "refresh", "otps", "rate", "tables"] as const) {
    for (const name of Object.keys(standIn.state[key])) delete (standIn.state[key] as Record<string, unknown>)[name];
  }
});

/** The cookies one browser holds, and the address it calls from, if any. */
function browser(address?: string) {
  const jar = new Map<string, string>();
  const headers = (): Record<string, string> => ({
    cookie: [...jar].map(([name, value]) => `${name}=${value}`).join("; "),
    ...(address ? { "x-forwarded-for": address } : {}),
  });
  function store(response: Response): Response {
    for (const cookie of response.headers.getSetCookie()) {
      const [pair] = cookie.split(";");
      const name = pair.slice(0, pair.indexOf("="));
      if (/Max-Age=0(;|$)/.test(cookie)) jar.delete(name);
      else jar.set(name, pair.slice(name.length + 1));
    }
    return response;
  }
  return {
    jar,
    store,
    get: async (handler: (r: Request) => Promise<Response>, url: string) =>
      store(await handler(new Request(url, { headers: headers() }))),
    post: async (handler: (r: Request) => Promise<Response>, body: unknown = {}) =>
      store(
        await handler(
          new Request(`${siteUrl}/api/x`, {
            method: "POST",
            headers: { ...headers(), origin: siteUrl, "content-type": "application/json" },
            body: JSON.stringify(body),
          }),
        ),
      ),
    request: () => new Request(`${siteUrl}/api/me`, { headers: headers() }),
  };
}
type Browser = ReturnType<typeof browser>;

/** Start and the stand-in's consent page. Returns the callback address, not yet opened. */
async function consentWithGoogle(who: Browser, email = "reader@example.com", query = "&next=/progress") {
  const toProvider = await who.get(start, `${siteUrl}/api/auth/start?provider=google${query}`);
  expect(toProvider.status).toBe(302);
  const consentPage = await (await fetch(toProvider.headers.get("location")!)).text();
  const flow = /name="flow" value="([^"]+)"/.exec(consentPage)![1];
  const back = await fetch(`${apiUrl}/auth/v1/consent?flow=${flow}&email=${encodeURIComponent(email)}`, {
    redirect: "manual",
  });
  return back.headers.get("location")!;
}

/** The whole way, back through the callback. Returns where the reader lands. */
async function signInWithGoogle(who: Browser, email?: string, query = ""): Promise<URL> {
  const landed = await who.get(callback, await consentWithGoogle(who, email, `&next=/progress${query}`));
  return new URL(landed.headers.get("location")!);
}

const users = () => Object.values(standIn.state.users) as { id: string; email: string }[];
const answerAge = (who: Browser, under16 = false) => who.post(age, { under16 });

describe("the stand-in itself", () => {
  it("refuses to run in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(() => createStandIn({ dataDir, siteUrl })).toThrow(/never runs in production/);
    vi.stubEnv("NODE_ENV", "test");
  });
});

describe("signing in with a provider", () => {
  it("creates an account after the age question and offers the email step", async () => {
    const reader = browser();
    await answerAge(reader, true);
    const landed = await signInWithGoogle(reader);
    expect(landed.pathname + landed.search).toBe("/account?welcome=1&next=%2Fprogress");
    expect([...reader.jar.keys()].sort()).toEqual(["sq_at", "sq_in", "sq_rt"]);
    expect(await adminDb().select("profiles")).toMatchObject([{ id: users()[0].id, under16: true }]);
    const { session } = await readSession(reader.request());
    expect(session).toMatchObject({ email: "reader@example.com", providers: ["google"] });
  });

  it("deletes a new account that skipped the age question, at once", async () => {
    const reader = browser();
    const landed = await signInWithGoogle(reader);
    expect(landed.search).toBe("?problem=age");
    expect(users()).toEqual([]);
    expect(reader.jar.size).toBe(0);
  });

  it("does not let an under-13 answer through, even with an age cookie", async () => {
    const reader = browser();
    await answerAge(reader);
    reader.jar.set("sq_age_no", "1");
    expect((await answerAge(reader)).status).toBe(403);
    expect((await signInWithGoogle(reader)).search).toBe("?problem=age");
    expect(users()).toEqual([]);
  });

  it("lets a returning reader in without the question", async () => {
    const first = browser();
    await answerAge(first);
    await signInWithGoogle(first);
    const second = browser();
    expect((await signInWithGoogle(second)).pathname).toBe("/progress");
    expect(users()).toHaveLength(1);
  });

  it("refuses a callback with the wrong state, and uses the verifier once", async () => {
    const reader = browser();
    await reader.get(start, `${siteUrl}/api/auth/start?provider=google`);
    const wrong = await reader.get(callback, `${siteUrl}/auth/callback?sq_state=other&code=x`);
    expect(wrong.headers.get("location")).toBe(`${siteUrl}/account?problem=expired`);
    expect(reader.jar.has("sq_pkce")).toBe(false);
  });

  it("carries a next page whose letters a header cannot hold", async () => {
    const first = browser();
    await answerAge(first);
    await signInWithGoogle(first);
    const returning = browser();
    const back = await consentWithGoogle(returning, "reader@example.com", "&next=/%E6%97%A5");
    const landed = await returning.get(callback, back);
    expect(landed.headers.get("location")).toBe(`${siteUrl}/%E6%97%A5`);
    expect(returning.jar.has("sq_at")).toBe(true);
  });

  it("hands Supabase the reader's address, with the secret key", async () => {
    const sent = vi.spyOn(globalThis, "fetch");
    const reader = browser("203.0.113.7");
    await answerAge(reader);
    await signInWithGoogle(reader);
    reader.jar.delete("sq_at");
    await readSession(reader.request());
    await reader.post(askForCode, { email: "reader@example.com" });
    await background();
    await reader.post(verify, { email: "reader@example.com", code: "000000" });
    const to = (path: string) => sent.mock.calls.filter(([url]) => String(url).startsWith(`${apiUrl}/auth/v1${path}`));
    for (const path of ["/token?grant_type=pkce", "/token?grant_type=refresh_token", "/otp", "/verify"]) {
      const [call] = to(path);
      expect(call?.[1]?.headers, path).toMatchObject({ "Sb-Forwarded-For": "203.0.113.7", apikey: DEV_KEYS.secret });
    }
    sent.mockRestore();
  });

  it("stops one address from sending made-up refresh tokens to Supabase", async () => {
    const sent = vi.spyOn(globalThis, "fetch");
    const stranger = browser("203.0.113.9");
    stranger.jar.set("sq_rt", "1.junk");
    for (let i = 0; i < 60; i++) await readSession(stranger.request());
    expect((await readSession(stranger.request())).unavailable).toBe(true);
    const refreshes = sent.mock.calls.filter(([url]) => String(url).includes("grant_type=refresh_token"));
    expect(refreshes).toHaveLength(60);
    sent.mockRestore();
  });

  it("keeps the reader signed in only when asked to", async () => {
    for (const [query, expected] of [["", false], ["&keep=1", true]] as const) {
      const reader = browser();
      await answerAge(reader);
      const response = await signInWithGoogle(reader, "reader@example.com", query);
      expect(response).toBeDefined();
      expect(reader.jar.get("sq_rt")!.startsWith(expected ? "1." : "0.")).toBe(true);
    }
  });
});

describe("the session", () => {
  async function signedIn() {
    const reader = browser();
    await answerAge(reader);
    await signInWithGoogle(reader);
    return reader;
  }

  it("refreshes a lost access token, and two tabs doing so both stay signed in", async () => {
    const reader = await signedIn();
    reader.jar.delete("sq_at");
    const [one, two] = await Promise.all([readSession(reader.request()), readSession(reader.request())]);
    expect(one.session).not.toBeNull();
    expect(two.session).not.toBeNull();
    // Both tabs are handed the same new refresh token, so either answer may land last.
    expect(one.setCookies[1]).toBe(two.setCookies[1]);
  });

  it("ends the session when an old refresh token comes back after ten seconds", async () => {
    const reader = await signedIn();
    const old = reader.jar.get("sq_rt")!;
    reader.jar.delete("sq_at");
    await readSession(reader.request());
    const clock = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 11_000);
    reader.jar.set("sq_rt", old);
    const { session, setCookies } = await readSession(reader.request());
    clock.mockRestore();
    expect(session).toBeNull();
    expect(setCookies.every((c) => c.includes("Max-Age=0"))).toBe(true);
  });

  it("signs out this device only", async () => {
    const phone = await signedIn();
    const laptop = browser();
    await signInWithGoogle(laptop);
    expect((await phone.post(signOut)).status).toBe(200);
    expect(phone.jar.size).toBe(0);
    expect((await readSession(laptop.request())).session).not.toBeNull();
    expect(Object.keys(standIn.state.sessions)).toHaveLength(1);
  });

  it("answers 401 to a stranger and 503, not signed out, when the service is away", async () => {
    const handler = vi.fn(async () => new Response("secret"));
    expect((await withReader(browser().request(), handler)).status).toBe(401);
    const reader = await signedIn();
    vi.stubEnv("SUPABASE_URL", "http://127.0.0.1:1");
    const away = await withReader(reader.request(), handler);
    vi.stubEnv("SUPABASE_URL", apiUrl);
    expect(away.status).toBe(503);
    expect(away.headers.getSetCookie()).toEqual([]);
    expect(handler).not.toHaveBeenCalled();
  });

  it("limits a reader's token to the reader's own rows", async () => {
    const one = await signedIn();
    const two = browser();
    await answerAge(two);
    await signInWithGoogle(two, "other@example.com");
    const { session } = await readSession(one.request());
    const mine = db(session!.accessToken);
    expect(await mine.select("profiles")).toMatchObject([{ id: session!.userId }]);
    await expect(mine.select("email_log")).rejects.toBeInstanceOf(DbError);
    const other = users().find((u) => u.email === "other@example.com")!;
    await expect(mine.upsert("progress", { user_id: other.id, key: "k", value: 1 }, "user_id,key")).rejects.toBeInstanceOf(
      DbError,
    );
  });
});

// The other parts' routes against the same stand-in: the tables, column grants and
// database functions it copies from the migration have to be enough for them.
describe("progress, email and deletion", () => {
  it("syncs, saves email choices, sends the welcome mail and deletes everything", async () => {
    const reader = browser();
    await answerAge(reader);
    await signInWithGoogle(reader);
    const write = async (handler: (r: Request) => Promise<Response>, method: string, body?: unknown) =>
      reader.store(
        await handler(
          new Request(`${siteUrl}/api/x`, {
            method,
            headers: {
              cookie: reader.request().headers.get("cookie")!,
              origin: siteUrl,
              "content-type": "application/json",
            },
            body: body === undefined ? undefined : JSON.stringify(body),
          }),
        ),
      );

    const synced = await write(sync, "POST", { entries: {}, timeZone: "America/Los_Angeles" });
    expect(synced.status).toBe(200);

    const patched = await write(profile, "PATCH", { emailPrefs: { progress: true }, source: "welcome" });
    expect(await patched.json()).toMatchObject({
      signedIn: true,
      timeZone: "America/Los_Angeles",
      emailPrefs: { progress: true, reviews: false, lessons: false },
    });
    expect((await reader.get(me, `${siteUrl}/api/me`)).status).toBe(200);
    // Turned off by the unsubscribe link, and on again: the record keeps all three.
    await turnOff(users()[0].id, "progress", "unsubscribe");
    await write(profile, "PATCH", { emailPrefs: { progress: true }, source: "settings" });
    const file = await (await reader.get(exportData, `${siteUrl}/api/export`)).json();
    expect(file.emailChoiceHistory).toMatchObject([
      { list: "progress", enabled: true, source: "welcome", wording: expect.stringContaining("Mondays") },
      { list: "progress", enabled: false, source: "unsubscribe" },
      { list: "progress", enabled: true, source: "settings" },
    ]);
    expect(file.account).toMatchObject({
      providerData: { full_name: "Stand-in Reader" },
      identities: [{ provider: "google", providerAccountId: expect.any(String) }],
      lastSignInAt: expect.any(String),
    });

    const unauthorized = await daily(new Request(`${siteUrl}/api/cron/daily`));
    expect(unauthorized.status).toBe(401);
    const ran = await daily(
      new Request(`${siteUrl}/api/cron/daily`, { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } }),
    );
    expect(await ran.json()).toEqual({ sent: 1, unsure: 0, notSent: 0 });

    const gone = await write(deleteAccount, "DELETE");
    expect(gone.status).toBe(200);
    expect(users()).toEqual([]);
    expect(reader.jar.size).toBe(0);
    for (const table of Object.values(standIn.state.tables)) expect(table).toEqual([]);
  });

  it("removes a login that never got a profile, after two days", async () => {
    const old = new Date(Date.now() - 3 * 86_400_000).toISOString();
    const users = standIn.state.users as Record<string, unknown>;
    const login = (id: string, created_at: string) =>
      (users[id] = { id, email: `${id}@example.com`, created_at, app_metadata: { providers: ["email"] } });
    login("abandoned", old);
    login("new", new Date().toISOString());
    login("kept", old);
    standIn.state.tables.profiles = [{ id: "kept" }];
    await adminDb().rpc("cleanup_old_data", {});
    expect(Object.keys(users).sort()).toEqual(["kept", "new"]);
  });

  it("counts a rate limit in the database function", async () => {
    const hit = () => adminDb().rpc("rate_limit_hit", { p_key: "t", p_limit: 2, p_window_seconds: 60 });
    expect([await hit(), await hit(), await hit()]).toEqual([true, true, false]);
  });
});

describe("signing in by email", () => {
  const outbox = () => readdirSync(path.join(dataDir, "outbox")).filter((f) => f.endsWith(".txt"));
  const codeFor = (email: string) => (standIn.state.otps as Record<string, { code: string; hash: string }>)[email];

  async function ask(who: Browser, email: string) {
    const response = await who.post(askForCode, { email });
    await background();
    return { status: response.status, body: await response.json() };
  }

  it("answers the same for any address and creates nothing without the age question", async () => {
    const before = outbox().length;
    const stranger = await ask(browser(), "nobody@example.com");
    expect(stranger).toEqual({ status: 200, body: { ok: true } });
    expect(users()).toEqual([]);
    expect(outbox()).toHaveLength(before);
  });

  it("sends a code through the hook and signs a new reader in", async () => {
    const reader = browser();
    await answerAge(reader, true);
    const before = outbox().length;
    expect(await ask(reader, "Reader@example.com")).toEqual({ status: 200, body: { ok: true } });
    expect(outbox()).toHaveLength(before + 1);
    const { code, hash } = codeFor("reader@example.com");
    const mail = readFileSync(path.join(dataDir, "outbox", outbox().sort().at(-1)!), "utf8");
    expect(mail).toContain(code);
    expect(mail).toContain(`${siteUrl}/account/confirm#token_hash=${hash}`);

    const wrong = await reader.post(verify, { email: "reader@example.com", code: code === "000000" ? "111111" : "000000" });
    expect(wrong.status).toBe(400);
    const right = await reader.post(verify, { email: "reader@example.com", code, keep: true, next: "/progress" });
    expect(await right.json()).toEqual({ ok: true, isNew: true, next: "/progress" });
    expect(reader.jar.get("sq_rt")!.startsWith("1.")).toBe(true);
    expect(await adminDb().select("profiles")).toMatchObject([{ under16: true }]);
  });

  it("signs in from the link on another device, keeping the under-16 answer", async () => {
    const laptop = browser();
    await answerAge(laptop, true);
    await ask(laptop, "reader@example.com");
    const phone = browser();
    const done = await phone.post(verify, { token_hash: codeFor("reader@example.com").hash, next: "//evil.example" });
    expect(await done.json()).toEqual({ ok: true, isNew: true, next: "/account" });
    expect(await adminDb().select("profiles")).toMatchObject([{ under16: true }]);

    // A returning reader needs no age answer.
    const later = browser();
    await ask(later, "reader@example.com");
    const again = await later.post(verify, {
      email: "reader@example.com",
      code: codeFor("reader@example.com").code,
    });
    expect(await again.json()).toMatchObject({ isNew: false });
  });

  describe("with a password", () => {
    const EMAIL = "reader@example.com";
    const FIRST = "correct horse battery";
    const SECOND = "a second long one";
    const lastMail = () => readFileSync(path.join(dataDir, "outbox", outbox().sort().at(-1)!), "utf8");
    const signIn = (who: Browser, password: unknown, email = EMAIL) => who.post(passwordSignIn, { email, password, next: "/progress" });

    /** Asks for a code beside a new password, and types it in. */
    async function setPassword(who: Browser, password: string) {
      await who.post(askForCode, { email: EMAIL, password: true });
      await background();
      return who.post(verify, { email: EMAIL, code: codeFor(EMAIL).code, password });
    }

    it("makes an account, then signs in with it on another device", async () => {
      const laptop = browser();
      await answerAge(laptop);
      const made = await setPassword(laptop, FIRST);
      expect(await made.json()).toEqual({ ok: true, isNew: true, next: "/account" });

      const phone = browser();
      const back = await signIn(phone, FIRST);
      expect(await back.json()).toEqual({ ok: true, isNew: false, next: "/progress" });
      expect((await readSession(phone.request())).session?.email).toBe(EMAIL);
      expect((await readSession(laptop.request())).session?.email).toBe(EMAIL);
    });

    it("mails a code and no link, because a link would lose the password", async () => {
      const reader = browser();
      await answerAge(reader);
      await reader.post(askForCode, { email: EMAIL, password: true });
      await background();
      expect(lastMail()).toContain(codeFor(EMAIL).code);
      expect(lastMail()).not.toContain("token_hash");
      expect(lastMail()).not.toContain("/account/confirm");
    });

    it("stores nothing until the code is typed in, and never on a wrong one", async () => {
      const stranger = browser();
      await answerAge(stranger);
      await stranger.post(askForCode, { email: EMAIL, password: true });
      await background();
      const { code } = codeFor(EMAIL);
      const wrong = await stranger.post(verify, { email: EMAIL, code: code === "000000" ? "111111" : "000000", password: FIRST });
      expect(wrong.status).toBe(400);
      expect((await signIn(browser(), FIRST)).status).toBe(400);
      expect(Object.values(standIn.state.users)).toMatchObject([{ email: EMAIL }]);
    });

    it("refuses a weak password before the code is used up", async () => {
      const reader = browser();
      await answerAge(reader);
      await reader.post(askForCode, { email: EMAIL, password: true });
      await background();
      const { code } = codeFor(EMAIL);
      for (const password of ["short", "Password123!", EMAIL, 5, null]) {
        expect((await reader.post(verify, { email: EMAIL, code, password })).status).toBe(400);
      }
      expect((await reader.post(verify, { email: EMAIL, code, password: FIRST })).status).toBe(200);
    });

    it("takes no password with an emailed link", async () => {
      const reader = browser();
      await answerAge(reader);
      await ask(reader, EMAIL);
      const { hash } = codeFor(EMAIL);
      expect((await reader.post(verify, { token_hash: hash, password: FIRST })).status).toBe(400);
      expect((await reader.post(verify, { token_hash: hash })).status).toBe(200);
    });

    it("replaces a forgotten one, and signs the other devices out", async () => {
      const laptop = browser();
      await answerAge(laptop);
      await setPassword(laptop, FIRST);
      const phone = browser();
      expect(await (await setPassword(phone, SECOND)).json()).toMatchObject({ isNew: false });
      expect((await signIn(browser(), FIRST)).status).toBe(400);
      expect((await signIn(browser(), SECOND)).status).toBe(200);
      expect((await readSession(phone.request())).session?.email).toBe(EMAIL);
      expect((await readSession(laptop.request())).session).toBeNull();
    });

    it("keeps this browser's choice to stay signed in when the page does not ask again", async () => {
      const reader = browser();
      await answerAge(reader);
      await ask(reader, EMAIL);
      await reader.post(verify, { email: EMAIL, code: codeFor(EMAIL).code, keep: true });
      await setPassword(reader, FIRST);
      expect(reader.jar.get("sq_rt")!.startsWith("1.")).toBe(true);
      const shared = browser();
      await setPassword(shared, SECOND);
      expect(shared.jar.get("sq_rt")!.startsWith("0.")).toBe(true);
    });

    it("says that a code is spent when something fails after it was checked", async () => {
      const reader = browser();
      await answerAge(reader);
      await ask(reader, EMAIL);
      const { code } = codeFor(EMAIL);
      const real = globalThis.fetch;
      const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
      const broken = vi.spyOn(globalThis, "fetch").mockImplementation((url, init) =>
        String(url).includes("/rest/v1/profiles") ? Promise.resolve(new Response("{}", { status: 500 })) : real(url, init),
      );
      const response = await reader.post(verify, { email: EMAIL, code });
      broken.mockRestore();
      quiet.mockRestore();
      expect(response.status).toBe(500);
      expect((await response.json()).error).toContain("can’t be used again");
    });

    it("leaves no half-made account when the random password can't be stored", async () => {
      const reader = browser();
      await answerAge(reader);
      await ask(reader, EMAIL);
      const { code } = codeFor(EMAIL);
      const real = globalThis.fetch;
      const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
      const broken = vi.spyOn(globalThis, "fetch").mockImplementation((url, init) =>
        init?.method === "PUT" ? Promise.resolve(new Response("{}", { status: 500 })) : real(url, init),
      );
      expect((await reader.post(verify, { email: EMAIL, code })).status).toBe(500);
      broken.mockRestore();
      quiet.mockRestore();
      expect(await adminDb().select("profiles")).toEqual([]);
      expect(users()).toEqual([]);
    });

    it("takes the password an account already has for an answer, and still signs the others out", async () => {
      const laptop = browser();
      await answerAge(laptop);
      await setPassword(laptop, FIRST);
      const phone = browser();
      expect(await (await setPassword(phone, FIRST)).json()).toEqual({ ok: true, isNew: false, next: "/account" });
      expect((await readSession(phone.request())).session?.email).toBe(EMAIL);
      expect((await readSession(laptop.request())).session).toBeNull();
    });

    it("knows an accented password from a keyboard that builds the letter in two parts", async () => {
      const reader = browser();
      await answerAge(reader);
      await setPassword(reader, "caf\u00e9 au lait");
      expect((await signIn(browser(), "cafe\u0301 au lait")).status).toBe(200);
    });

    it("makes a password planted before the reader came worthless", async () => {
      // Someone with the site's key asks Supabase itself, before the reader ever does.
      const planted = "planted by someone";
      const reader = browser();
      await answerAge(reader);
      await ask(reader, EMAIL);
      const user = Object.values(standIn.state.users)[0] as { id: string; password: string };
      user.password = createHash("sha256").update(`${user.id}|${planted}`).digest("base64url");
      expect((await reader.post(verify, { email: EMAIL, code: codeFor(EMAIL).code })).status).toBe(200);
      expect((await signIn(browser(), planted)).status).toBe(400);
    });

    it("saves a password whose first answer was lost", async () => {
      const reader = browser();
      await answerAge(reader);
      await reader.post(askForCode, { email: EMAIL, password: true });
      await background();
      const { code } = codeFor(EMAIL);
      const real = globalThis.fetch;
      let puts = 0;
      const flaky = vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
        const answer = await real(url, init);
        if (init?.method === "PUT" && ++puts === 1) throw new Error("the connection was lost");
        return answer;
      });
      const response = await reader.post(verify, { email: EMAIL, code, password: FIRST });
      flaky.mockRestore();
      expect(await response.json()).toEqual({ ok: true, isNew: true, next: "/account" });
      expect((await signIn(browser(), FIRST)).status).toBe(200);
    });

    it("takes as long to refuse a stranger as a wrong password", async () => {
      const started = Date.now();
      expect((await signIn(browser(), FIRST, "nobody@example.com")).status).toBe(400);
      expect(Date.now() - started).toBeGreaterThan(650);
    });

    it("answers the same for a stranger, a wrong password and an account without one", async () => {
      const reader = browser();
      await answerAge(reader);
      await ask(reader, "code-only@example.com");
      await reader.post(verify, { email: "code-only@example.com", code: codeFor("code-only@example.com").code });
      const other = browser();
      await answerAge(other);
      await setPassword(other, FIRST);
      const answers = [];
      for (const [email, password] of [["nobody@example.com", FIRST], [EMAIL, SECOND], ["code-only@example.com", FIRST]]) {
        const response = await signIn(browser(), password, email);
        answers.push({ status: response.status, body: await response.json(), cookies: response.headers.getSetCookie() });
      }
      expect(answers[0].status).toBe(400);
      expect(answers[1]).toEqual(answers[0]);
      expect(answers[2]).toEqual(answers[0]);
    });

    it("stops guessing after ten tries from one caller, and leaves the reader's own", async () => {
      const laptop = browser("203.0.113.7");
      await answerAge(laptop);
      await setPassword(laptop, FIRST);
      const stranger = browser("203.0.113.9");
      const guesses = await Promise.all(Array.from({ length: 10 }, (_, i) => signIn(stranger, `wrong guess ${i}`)));
      expect(guesses.map((guess) => guess.status)).toEqual(Array(10).fill(400));
      expect((await signIn(stranger, FIRST)).status).toBe(429);
      expect((await signIn(browser("203.0.113.7"), FIRST)).status).toBe(200);
    });

    it("says so when the account exists and the password was not saved", async () => {
      const reader = browser();
      await answerAge(reader);
      await reader.post(askForCode, { email: EMAIL, password: true });
      await background();
      const { code } = codeFor(EMAIL);
      const real = globalThis.fetch;
      const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
      const broken = vi.spyOn(globalThis, "fetch").mockImplementation((url, init) =>
        init?.method === "PUT" ? Promise.resolve(new Response("{}", { status: 500 })) : real(url, init),
      );
      const response = await reader.post(verify, { email: EMAIL, code, password: FIRST });
      broken.mockRestore();
      expect(await response.json()).toEqual({ ok: true, isNew: true, next: "/account", passwordSaved: false });
      expect((await readSession(reader.request())).session?.email).toBe(EMAIL);
      // What is logged says nothing about the reader.
      expect(JSON.stringify(quiet.mock.calls)).not.toMatch(/reader@|correct horse/);
      quiet.mockRestore();
    });
  });

  it("stops after five codes an hour from one caller, and leaves the reader's own", async () => {
    const stranger = browser("203.0.113.9");
    for (let i = 0; i < 5; i++) expect((await ask(stranger, "reader@example.com")).status).toBe(200);
    expect((await ask(stranger, "reader@example.com")).status).toBe(429);
    expect((await ask(browser("203.0.113.7"), "reader@example.com")).status).toBe(200);
  });

  it("does not let a stranger's wrong guesses lock the reader out", async () => {
    const reader = browser("203.0.113.7");
    await answerAge(reader);
    await ask(reader, "reader@example.com");
    const { code } = codeFor("reader@example.com");
    const wrong = code === "000000" ? "111111" : "000000";
    const stranger = browser("203.0.113.9");
    for (let i = 0; i < 10; i++) await stranger.post(verify, { email: "reader@example.com", code: wrong });
    expect((await stranger.post(verify, { email: "reader@example.com", code: wrong })).status).toBe(429);
    expect((await reader.post(verify, { email: "reader@example.com", code })).status).toBe(200);
  });

  it("tells a new reader whose age answer is gone, instead of promising mail", async () => {
    const reader = browser();
    const answer = await reader.post(askForCode, { email: "reader@example.com", new: true });
    expect(answer.status).toBe(403);
    expect(await answer.json()).toMatchObject({ error: expect.stringContaining("when you were born") });
    expect(later).toHaveLength(0);
  });

  it("takes only so many new sign-ups a day, and still lets readers back in", async () => {
    const first = browser();
    await answerAge(first);
    await signInWithGoogle(first);
    for (let i = 0; i < 50; i++) await allow("signup-all", "all", 50, 86_400);

    const newcomer = browser();
    await answerAge(newcomer);
    const full = await ask(newcomer, "other@example.com");
    expect(full.status).toBe(429);
    expect(full.body.error).toContain("Try again tomorrow, or continue with Google or GitHub");
    expect((await ask(browser(), "reader@example.com")).status).toBe(200);
    // The same browser, saying it has an account, is not a sign-up.
    const back = await newcomer.post(askForCode, { email: "reader@example.com", new: false });
    expect(back.status).toBe(200);
  });

  it.each([
    ["no answer to the age question", false],
    ["an answer of under 13", true],
  ])("deletes a provider sign-in that never came back, asked for by email with %s", async (_, blocked) => {
    const abandoned = browser();
    await answerAge(abandoned);
    await consentWithGoogle(abandoned);
    expect(users()).toHaveLength(1);

    const later = browser();
    if (blocked) later.jar.set("sq_age_no", "1");
    await ask(later, "reader@example.com");
    const refused = await later.post(verify, { email: "reader@example.com", code: codeFor("reader@example.com").code });
    expect(refused.status).toBe(403);
    expect(users()).toEqual([]);
    expect(await adminDb().select("profiles")).toEqual([]);
    expect(later.jar.has("sq_at")).toBe(false);
    expect(later.jar.has("sq_in")).toBe(false);
  });
});
