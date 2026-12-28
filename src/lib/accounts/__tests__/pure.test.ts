import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AGE_COOKIE_SECONDS, ageGroup, readAge, signAge } from "../age";
import { accountsEnabled, enabledProviders, siteOrigin } from "../config";
import { emailAddress } from "../emailAddress";
import { readCookie, serializeCookie, withCookies } from "../http";
import { readJson, rejectCrossSite, safeNext } from "../origin";
import { passwordProblem } from "../password";
import { challengeOf, flowCookie, newFlow, parseFlow, sameState } from "../pkce";
import { clearSessionCookies, sessionCookies } from "../session";

afterEach(() => vi.unstubAllEnvs());

/** Everything the config reads, emptied, so the machine's own environment cannot leak in. */
function blankEnvironment() {
  for (const name of [
    "SITE_URL",
    "NEXT_PUBLIC_SITE_URL",
    "VERCEL_ENV",
    "VERCEL_URL",
    "VERCEL_PROJECT_PRODUCTION_URL",
    "SUPABASE_URL",
    "SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_SECRET_KEY",
    "ACCOUNTS_PROVIDERS",
    "RESEND_API_KEY",
    "EMAIL_FROM",
  ]) {
    vi.stubEnv(name, "");
  }
}

function database() {
  vi.stubEnv("SUPABASE_URL", "http://127.0.0.1:1");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "fake-publishable");
  vi.stubEnv("SUPABASE_SECRET_KEY", "fake-secret");
}

describe("a new password", () => {
  const EMAIL = "reader@example.com";

  it.each(["correct horse battery", "ψ and φ are states", "Zq8!vv2#Lp", "a password-like phrase"])("takes %s", (given) => {
    expect(passwordProblem(given, EMAIL)).toBeNull();
  });

  it.each([
    ["short", /at least 10/],
    ["", /at least 10/],
    ["😀😀😀😀😀", /at least 10/],
    ["          ", /easy to guess/],
    ["passwordpassword", /easy to guess/],
    ["abcdefghijkl", /easy to guess/],
    ["aaaaaaaaaaaa", /easy to guess/],
    ["1234567890", /easy to guess/],
    ["12345678910", /easy to guess/],
    ["Password123!", /easy to guess/],
    ["qwertyuiop", /easy to guess/],
    ["StudyQuantum1", /easy to guess/],
    ["Reader@example.com", /easy to guess/],
    ["x".repeat(60) + "ψ".repeat(7), /too long/],
  ])("refuses %s", (given, why) => {
    expect(passwordProblem(given, EMAIL)).toMatch(why);
  });

  it("refuses the name in front of the @", () => {
    expect(passwordProblem("reader.long.name", "Reader.Long.Name@example.com")).toMatch(/easy to guess/);
    expect(passwordProblem("reader.long.name1234", "Reader.Long.Name@example.com")).toMatch(/easy to guess/);
  });
});

describe("config", () => {
  it("is off with no environment variables", () => {
    blankEnvironment();
    expect(accountsEnabled()).toBe(false);
    expect(enabledProviders()).toEqual([]);
  });

  it("offers only known providers, and email only when mail can be sent", () => {
    blankEnvironment();
    database();
    vi.stubEnv("ACCOUNTS_PROVIDERS", " Google, email,apple,google ");
    expect(enabledProviders()).toEqual(["google"]);
    vi.stubEnv("RESEND_API_KEY", "fake");
    vi.stubEnv("EMAIL_FROM", "reader@example.com");
    expect(enabledProviders()).toEqual(["google", "email"]);
  });

  it("stays off when only email is wanted and mail cannot be sent", () => {
    blankEnvironment();
    database();
    expect(accountsEnabled()).toBe(false);
  });

  it("offers no accounts on a built site with no private contact", () => {
    blankEnvironment();
    database();
    vi.stubEnv("ACCOUNTS_PROVIDERS", "google");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "");
    expect(accountsEnabled()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "project@example.com");
    expect(accountsEnabled()).toBe(true);
  });

  it("takes the site address from SITE_URL without its trailing slash", () => {
    blankEnvironment();
    expect(siteOrigin()).toBe("http://localhost:3000");
    vi.stubEnv("SITE_URL", "https://site.example/");
    expect(siteOrigin()).toBe("https://site.example");
  });
});

describe("cookies", () => {
  it("round-trips a value and is httpOnly and Lax by default", () => {
    const cookie = serializeCookie("a", "x y;z", { secure: true, maxAge: 5 });
    expect(cookie).toBe("a=x%20y%3Bz; Path=/; SameSite=Lax; HttpOnly; Secure; Max-Age=5");
    const request = new Request("http://localhost/", { headers: { cookie: "b=2; a=x%20y%3Bz" } });
    expect(readCookie(request, "a")).toBe("x y;z");
    expect(readCookie(request, "c")).toBeNull();
  });

  it("uses __Host- names on https and plain names on localhost", () => {
    const tokens = { access_token: "at", refresh_token: "rt", expires_in: 3600 };
    vi.stubEnv("SITE_URL", "https://site.example");
    const secure = sessionCookies(tokens, true);
    expect(secure[0]).toMatch(/^__Host-sq_at=at; .*HttpOnly; Secure; Max-Age=3600$/);
    expect(secure[1]).toMatch(/^__Host-sq_rt=1\.rt; .*HttpOnly; Secure; Max-Age=5184000$/);
    // The one cookie the page can read carries nothing.
    expect(secure[2]).toBe("sq_in=1; Path=/; SameSite=Lax; Secure; Max-Age=5184000");

    vi.stubEnv("SITE_URL", "http://localhost:3200");
    const local = sessionCookies(tokens, false);
    expect(local.map((c) => c.split("=")[0])).toEqual(["sq_at", "sq_rt", "sq_in"]);
    for (const cookie of local) expect(cookie).not.toMatch(/Secure|Max-Age/);
    for (const cookie of clearSessionCookies()) expect(cookie).toContain("Max-Age=0");
  });

  it("keeps every Set-Cookie and forbids caching", () => {
    const out = withCookies(new Response("ok"), ["a=1", "b=2"]);
    expect(out.headers.getSetCookie()).toEqual(["a=1", "b=2"]);
    expect(out.headers.get("cache-control")).toBe("no-store");
  });
});

describe("cross-site checks", () => {
  const post = (headers: Record<string, string>) =>
    rejectCrossSite(new Request("http://localhost:3000/api/x", { method: "POST", headers }));
  const json = { "content-type": "application/json; charset=utf-8" };

  it("lets this site's own JSON through", () => {
    vi.stubEnv("SITE_URL", "https://site.example");
    expect(post({ ...json, origin: "https://site.example", "sec-fetch-site": "same-origin" })).toBeNull();
    // A preview deployment: the Origin matches the Host that was called.
    expect(post({ ...json, origin: "https://preview.example", host: "preview.example" })).toBeNull();
  });

  it("refuses other sites, a missing Origin and form encodings", () => {
    vi.stubEnv("SITE_URL", "https://site.example");
    expect(post({ ...json, origin: "https://evil.example", host: "site.example" })?.status).toBe(403);
    expect(post(json)?.status).toBe(403);
    expect(post({ ...json, origin: "null" })?.status).toBe(403);
    expect(post({ ...json, origin: "https://site.example", "sec-fetch-site": "same-site" })?.status).toBe(403);
    expect(post({ origin: "https://site.example", "content-type": "text/plain" })?.status).toBe(415);
  });

  it("reads JSON up to the limit and no further", async () => {
    const request = (body: string) => new Request("http://localhost/", { method: "POST", body });
    expect(await readJson(request('{"a":1}'), 10)).toEqual({ a: 1 });
    expect(await readJson(request(""), 10)).toEqual({});
    expect(((await readJson(request(`"${"x".repeat(20)}"`), 10)) as Response).status).toBe(413);
    expect(((await readJson(request("{"), 10)) as Response).status).toBe(400);
  });

  it("only follows a path on this site", () => {
    expect(safeNext("/progress?x=1#y")).toBe("/progress?x=1#y");
    for (const bad of ["//evil.example", "https://evil.example", "/\\evil.example", "/\t/evil.example", "a", "", null, 3]) {
      expect(safeNext(bad)).toBe("/account");
    }
  });
});

describe("age", () => {
  const today = new Date(2026, 11, 26);

  it("counts the birthday as not yet reached in the birth month", () => {
    expect(ageGroup(12, 2013, today)).toBe("under13");
    expect(ageGroup(11, 2013, today)).toBe("under16");
    expect(ageGroup(12, 2010, today)).toBe("under16");
    expect(ageGroup(11, 2010, today)).toBe("adult");
    expect(ageGroup(1, 2026, today)).toBe("under13");
  });

  it("signs the answer, and rejects a changed, expired or foreign one", async () => {
    const value = await signAge(true, "secret-a", 1_000_000);
    expect(await readAge(value, "secret-a", 1_000_000)).toEqual({ under16: true });
    expect(await readAge(value.replace(/^1/, "0"), "secret-a", 1_000_000)).toBeNull();
    expect(await readAge(value, "secret-b", 1_000_000)).toBeNull();
    expect(await readAge(value, "secret-a", 1_000_000 + AGE_COOKIE_SECONDS * 1000)).toBeNull();
    expect(await readAge(null, "secret-a")).toBeNull();
  });
});

describe("PKCE", () => {
  it("derives the S256 challenge the way Supabase checks it", () => {
    const flow = newFlow("/progress", true);
    expect(flow.verifier).toMatch(/^[\w-]{43}$/);
    expect(challengeOf(flow.verifier)).toBe(createHash("sha256").update(flow.verifier).digest("base64url"));
  });

  it("round-trips the one-use cookie and drops an unsafe next", () => {
    const flow = newFlow("/progress", false);
    const value = flowCookie(flow).split(";")[0].split("=")[1];
    expect(parseFlow(value)).toEqual(flow);
    const tampered = Buffer.from(JSON.stringify({ ...flow, next: "//evil.example" })).toString("base64url");
    expect(parseFlow(tampered)?.next).toBe("/account");
    expect(parseFlow("not json")).toBeNull();
    expect(flowCookie(null)).toContain("Max-Age=0");
  });

  it("compares states of any length", () => {
    expect(sameState("abc", "abc")).toBe(true);
    expect(sameState("abc", "abd")).toBe(false);
    expect(sameState("abc", "")).toBe(false);
  });
});

describe("email addresses", () => {
  it("normalizes a plausible address and refuses the rest", () => {
    expect(emailAddress(" Reader@Example.COM ")).toBe("reader@example.com");
    for (const bad of ["reader", "reader@example", "a b@example.com", "a@example.com,b@example.com", 4, `${"a".repeat(250)}@example.com`]) {
      expect(emailAddress(bad)).toBeNull();
    }
  });
});
