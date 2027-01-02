import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as securityTxt } from "@/app/.well-known/security.txt/route";
import PrivacyPage from "@/app/privacy/page";
import { AGE_BLOCK_COOKIE } from "@/lib/accounts/age";
import { flowCookie, newFlow } from "@/lib/accounts/pkce";
import { sessionCookies } from "@/lib/accounts/session";
import { ageCookie } from "@/lib/accounts/signIn";
import { COOKIES, EVENT_NAMES, KEEP_SIGNED_IN_DAYS, LOCAL_KEYS, OWNER_CONFIRMS, RETENTION, SESSION_KEYS } from "../facts";

/** What /privacy lists, held against what the code does. */

const ROOT = process.cwd();

function sources(dir: string): string[] {
  return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "__tests__" || relative === "src/lib/legal" ? [] : sources(relative);
    return /\.(tsx?|mjs)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [readFileSync(path.join(ROOT, relative), "utf8")] : [];
  });
}

const CODE = sources("src").join("\n");

/** `studyquantum:saved:…` stands for every key that starts `studyquantum:saved:`. */
const stem = (name: string) => name.replace("…", "");

afterEach(() => vi.unstubAllEnvs());

describe("browser storage", () => {
  it("lists every studyquantum: name the code uses", () => {
    const used = new Set(CODE.match(/studyquantum:[a-z][a-z-]*:?/g));
    const listed = new Set([...LOCAL_KEYS, ...SESSION_KEYS].map((kept) => stem(kept.name)).concat(EVENT_NAMES));
    expect([...used].filter((name) => !listed.has(name))).toEqual([]);
  });

  it("lists nothing the code no longer uses", () => {
    const listed = [...LOCAL_KEYS, ...SESSION_KEYS].map((kept) => stem(kept.name));
    expect(listed.filter((name) => !CODE.includes(name))).toEqual([]);
  });
});

/** Name and Max-Age of a Set-Cookie header, without the `__Host-` prefix. */
function parse(header: string) {
  const name = header.slice(0, header.indexOf("=")).replace("__Host-", "");
  const maxAge = header.match(/Max-Age=(\d+)/)?.[1];
  return { name, maxAge: maxAge === undefined ? undefined : Number(maxAge) };
}

describe("cookies", () => {
  const listed = new Set(COOKIES.map((cookie) => cookie.name));

  function all() {
    vi.stubEnv("SITE_URL", "https://example.org");
    const tokens = { access_token: "a", refresh_token: "r", expires_in: 3600 };
    return [...sessionCookies(tokens, true), flowCookie(newFlow("/", true)), ageCookie("x")].map(parse);
  }

  it("lists every cookie the server sets, and the one the page sets", () => {
    for (const { name } of all()) expect(listed, name).toContain(name);
    expect(listed).toContain(AGE_BLOCK_COOKIE);
  });

  it("names no sq_ cookie the privacy page leaves out", () => {
    // `sq_state` is a query parameter on the sign-in callback, not a cookie.
    const names = new Set(CODE.match(/\bsq_[a-z_]+\b/g));
    names.delete("sq_state");
    expect([...names].filter((name) => !listed.has(name))).toEqual([]);
  });

  it("states how long the sign-in cookies last", () => {
    const byName = new Map(all().map((cookie) => [cookie.name, cookie.maxAge]));
    expect(byName.get("sq_rt")).toBe(KEEP_SIGNED_IN_DAYS * 24 * 60 * 60);
    expect(byName.get("sq_pkce")).toBe(10 * 60);
    expect(byName.get("sq_age")).toBeUndefined();
    vi.stubEnv("SITE_URL", "https://example.org");
    const unticked = sessionCookies({ access_token: "a", refresh_token: "r" }, false).map(parse);
    expect(unticked.map((cookie) => cookie.maxAge)).toEqual([undefined, undefined, undefined]);
  });
});

describe("retention", () => {
  it("is what the database cleanup carries out", () => {
    const sql = readdirSync(path.join(ROOT, "supabase/migrations"))
      .map((file) => readFileSync(path.join(ROOT, "supabase/migrations", file), "utf8"))
      .join("\n");
    expect(sql).toContain(`claimed_at < now() - interval '${RETENTION.emailLogDays} days'`);
    expect(sql).toContain(`created_at < now() - interval '${RETENTION.reportMonths} months'`);
    expect(sql).toContain(`window_start < now() - interval '${RETENTION.rateLimitHours} hours'`);
    expect(sql).toContain(`last_used < now() - interval '${RETENTION.inactiveAccountMonths} months'`);
    expect(sql).toContain(`sent_at < now() - interval '${RETENTION.inactiveWarningDays} days'`);
    expect(sql).toContain(`created_at < now() - interval '${RETENTION.unfinishedSignupDays} days'`);
  });
});

describe("security.txt", () => {
  it("is served only once a contact address is set", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "");
    expect(securityTxt().status).toBe(404);

    vi.stubEnv("NEXT_PUBLIC_CONTACT_EMAIL", "security@example.com");
    const response = securityTxt();
    expect(response.status).toBe(200);
    const text = await response.text();
    expect(text).toContain("Contact: mailto:security@example.com");
    const expires = Date.parse(text.match(/^Expires: (.+)$/m)![1]);
    expect(expires).toBeGreaterThan(Date.now());
  });
});

describe("the privacy page", () => {
  const render = () => renderToStaticMarkup(createElement(PrivacyPage)).replace(/<[^>]*>/g, " ");

  it("describes accounts, cookies and their companies only when accounts are on", () => {
    for (const name of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY"]) vi.stubEnv(name, "");
    const off = render();
    expect(off).toContain("The site sets no cookies.");
    expect(off).toContain("How we count visits");
    expect(off).not.toContain("Supabase");
    for (const kept of [...LOCAL_KEYS, ...SESSION_KEYS]) expect(off.includes(kept.name), kept.name).toBe(!kept.accountsOnly);

    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "publishable");
    vi.stubEnv("SUPABASE_SECRET_KEY", "secret");
    vi.stubEnv("ACCOUNTS_PROVIDERS", "google");
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("EMAIL_FROM", "site@example.org");
    const on = render();
    expect(on).not.toContain("The site sets no cookies.");
    for (const words of ["Supabase", "Resend", "sq_in", "How we count visits", "We never sell your data", "within one month", "the IP address it last signed in"]) {
      expect(on).toContain(words);
    }
  });

  it("names only the sign-in ways and email the configuration offers", () => {
    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "publishable");
    vi.stubEnv("SUPABASE_SECRET_KEY", "secret");
    vi.stubEnv("ACCOUNTS_PROVIDERS", "github");
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");
    const noEmail = render();
    expect(noEmail).toContain("If you sign in with GitHub");
    for (const words of ["Resend", "sign-in code", "password", "months is deleted", "we can send"]) {
      expect(noEmail).not.toContain(words);
    }
    // The companies are told apart by their privacy links: the words "Google" and
    // "GitHub" also appear in the cookie list and the contact line.
    const links = () => renderToStaticMarkup(createElement(PrivacyPage));
    expect(links()).not.toContain("policies.google.com");

    vi.stubEnv("ACCOUNTS_PROVIDERS", "email");
    vi.stubEnv("RESEND_API_KEY", "key");
    vi.stubEnv("EMAIL_FROM", "site@example.org");
    const emailOnly = render();
    expect(emailOnly).toContain("sign-in code");
    expect(emailOnly).toContain("your password, if you choose one");
    expect(emailOnly).toContain("months is deleted");
    expect(emailOnly).not.toContain("If you sign in with");
    expect(emailOnly).not.toContain("sq_pkce");
    expect(links()).not.toMatch(/policies\.google\.com|docs\.github\.com/);
  });

  it("claims no region and no transfer clauses until the owner fills them in", () => {
    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "publishable");
    vi.stubEnv("SUPABASE_SECRET_KEY", "secret");
    vi.stubEnv("ACCOUNTS_PROVIDERS", "google");
    const filledIn = { ...OWNER_CONFIRMS };
    try {
      Object.assign(OWNER_CONFIRMS, { databaseRegion: null, transferClauses: false });
      const before = render();
      // Umami's are in its public agreement. These are the owner's to confirm.
      expect(before).not.toContain("The data processing terms of Supabase");
      expect(before).not.toContain("in the United States");

      Object.assign(OWNER_CONFIRMS, { databaseRegion: "the United States", transferClauses: true });
      const after = render();
      expect(after).toContain(", in the United States");
      expect(after).toMatch(/The data processing terms of Supabase\s+include the standard contract clauses/);
    } finally {
      Object.assign(OWNER_CONFIRMS, filledIn);
    }
  });
});
