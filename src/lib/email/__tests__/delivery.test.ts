/**
 * The job, the routes and the sender against a small in-memory database and a
 * fake Resend. Nothing leaves the machine.
 */
import { createHmac } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as cron } from "@/app/api/cron/daily/route";
import { GET as openLink, POST as unsubscribe } from "@/app/api/email/unsubscribe/route";
import { POST as webhook } from "@/app/api/email/webhook/route";
import { POST as hook } from "@/app/api/hooks/send-email/route";
import { buildDigest, type Digest } from "@/lib/accounts/summary";
import { DAILY_CAP, runDaily, weekLabel } from "../daily";
import { sendEmail } from "../send";
import { unsubscribeToken } from "../tokens";

type Row = Record<string, unknown>;
const store = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  rpc: {} as Record<string, unknown>,
}));

vi.mock("node:fs/promises", () => ({ mkdir: vi.fn(), writeFile: vi.fn() }));

vi.mock("@/lib/accounts/supabase", () => {
  class DbError extends Error {}
  const rows = (table: string) => (store.tables[table] ??= []);
  const matches = (row: Row, query: Record<string, string>) =>
    Object.entries(query).every(([column, filter]) => {
      if (["select", "order", "limit", "offset"].includes(column)) return true;
      const [op, ...rest] = filter.split(".");
      const value = rest.join(".");
      return op === "gte" ? String(row[column]) >= value : String(row[column]) === value;
    });
  return {
    DbError,
    adminDb: () => ({
      select: async (table: string, query: Record<string, string>) => {
        const from = Number(query.offset ?? 0);
        return rows(table)
          .filter((row) => matches(row, query))
          .slice(from, from + Number(query.limit ?? 1000));
      },
      upsert: async (table: string, input: Row | Row[], onConflict: string, options: { ignoreDuplicates?: boolean } = {}) => {
        const written: Row[] = [];
        for (const row of Array.isArray(input) ? input : [input]) {
          const clash = rows(table).find((old) => onConflict.split(",").every((c) => old[c] === row[c]));
          if (!clash) rows(table).push({ ...row });
          else if (options.ignoreDuplicates) continue;
          else Object.assign(clash, row);
          written.push(row);
        }
        return written;
      },
      update: async (table: string, query: Record<string, string>, patch: Row) =>
        rows(table)
          .filter((row) => matches(row, query))
          .map((row) => Object.assign(row, patch)),
      remove: async (table: string, query: Record<string, string>) => {
        store.tables[table] = rows(table).filter((row) => !matches(row, query));
      },
      rpc: async (fn: string) => store.rpc[fn] ?? [],
    }),
  };
});

// 2026-12-28 is a Monday.
const MONDAY = Date.parse("2026-12-28T16:00:00Z");
const ADDRESS = "reader@example.com";
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const digest: Digest = buildDigest({ "studyquantum:study-days": ["2026-12-22", "2026-12-27"] }, "UTC", MONDAY);

const reader = (n: number, over: Row = {}) => ({
  user_id: uuid(n),
  email: `reader+${n}@example.com`,
  time_zone: "UTC",
  progress: true,
  reviews: false,
  lessons: false,
  summary: digest,
  ...over,
});

const resend = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const logged: string[] = [];
const mail = () =>
  resend.mock.calls.map(([url, init]) => ({
    url,
    headers: init.headers as Record<string, string>,
    body: JSON.parse(init.body as string) as {
      to: string[];
      subject: string;
      html: string;
      text: string;
      headers?: Record<string, string>;
      tags: { name: string; value: string }[];
    },
  }));

const answer = (status: number, body: object = {}, headers: Record<string, string> = {}) => async () =>
  Response.json(body, { status, headers });

const HOOK_KEY = Buffer.from("test-hook-key");
const WEBHOOK_KEY = Buffer.from("test-webhook-key");

beforeEach(() => {
  store.tables = {};
  store.rpc = { email_recipients: [reader(1)] };
  logged.length = 0;
  resend.mockReset();
  resend.mockImplementation(answer(200, { id: "sent" }));
  vi.stubGlobal("fetch", resend);
  for (const method of ["log", "error"] as const) {
    vi.spyOn(console, method).mockImplementation((...parts) => void logged.push(parts.join(" ")));
  }
  for (const [name, value] of Object.entries({
    SITE_URL: "https://example.org",
    SUPABASE_URL: "http://127.0.0.1:1",
    SUPABASE_PUBLISHABLE_KEY: "test-publishable",
    SUPABASE_SECRET_KEY: "test-secret",
    RESEND_API_KEY: "test-resend-key",
    RESEND_API_URL: "http://127.0.0.1:2",
    EMAIL_FROM: "StudyQuantum <reader@example.com>",
    UNSUBSCRIBE_SECRET: "test-unsubscribe-secret",
    CRON_SECRET: "test-cron-secret",
    SEND_EMAIL_HOOK_SECRET: `v1,whsec_${HOOK_KEY.toString("base64")}`,
    RESEND_WEBHOOK_SECRET: `whsec_${WEBHOOK_KEY.toString("base64")}`,
  })) {
    vi.stubEnv(name, value);
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the daily job", () => {
  it("sends the weekly email with unsubscribe headers and a key that names it", async () => {
    await runDaily(MONDAY);
    const [sent] = mail();
    expect(mail()).toHaveLength(1);
    expect(sent.url).toBe("http://127.0.0.1:2/emails");
    expect(sent.headers["Idempotency-Key"]).toBe(`weekly/${uuid(1)}/2026-12-28`);
    expect(sent.headers["User-Agent"]).toBeTruthy();
    expect(sent.body.to).toEqual(["reader+1@example.com"]);
    expect(sent.body.subject).toBe("Your week on StudyQuantum, December 21 to 27");
    expect(sent.body.headers?.["List-Unsubscribe"]).toMatch(/^<https:\/\/example\.org\/api\/email\/unsubscribe\?t=v1\./);
    expect(sent.body.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(sent.body.text).toContain("Days studied: 2 (your goal is 3)");
    expect(sent.body.text).toContain("https://example.org/email/unsubscribe?t=v1.");
    expect(sent.body.text).not.toMatch(/streak|in a row/i);
    expect(sent.body.html).not.toMatch(/<img|<script|background-image/i);
    expect(store.tables.email_log[0]).toMatchObject({ kind: "weekly", period: "2026-12-28" });
    expect(store.tables.email_log[0].sent_at).toBeTruthy();
  });

  it("sends the owner totals and nothing about anyone, on Mondays and after a new account", async () => {
    const owner = () => mail().filter(({ body }) => body.to[0] === "owner@example.com");
    store.rpc.email_recipients = [];
    store.tables.profiles = [{ id: uuid(1), created_at: "2026-12-01T10:00:00Z" }, { id: uuid(2), created_at: "2026-12-27T23:00:00Z" }];
    store.tables.summaries = [{ user_id: uuid(1), data: { v: 1, studyDays: ["2026-12-01", "2026-12-26", "2026-12-28"], lessonsDone: 4, problemsSolved: 1 } }];
    await runDaily(MONDAY);
    expect(owner()).toHaveLength(0);

    vi.stubEnv("REPORTS_TO_EMAIL", "owner@example.com");
    await runDaily(MONDAY);
    const [sent] = owner();
    expect(sent.headers["Idempotency-Key"]).toBe("owner/2026-12-28");
    expect(sent.body.subject).toBe("StudyQuantum: 2 accounts, 1 new this week");
    expect(sent.body.text).toContain("1 account was made in the last 7 days, 1 of them yesterday.");
    // Too few accounts for a total to be about nobody.
    expect(sent.body.text).not.toMatch(/studied|finished|study emails/);
    expect(sent.body.text).not.toMatch(/reader|00000000/);

    await runDaily(MONDAY + 2 * 86_400_000);
    expect(owner()).toHaveLength(1);
    for (const n of [3, 4, 5]) store.tables.profiles.push({ id: uuid(n), created_at: "2026-12-30T18:00:00Z" });
    await runDaily(MONDAY + 3 * 86_400_000);
    expect(owner()).toHaveLength(2);
    expect(owner()[1].body.text).toContain("1 person with an account studied in the last 7 days, 1 of them on two days or more.");
    expect(owner()[1].body.text).toContain("finished 4 lessons and solved 1 problem.");
  });

  it("never sends twice, on a second run or the next day", async () => {
    await runDaily(MONDAY);
    await runDaily(MONDAY);
    await runDaily(MONDAY + 86_400_000);
    expect(mail()).toHaveLength(1);
  });

  it("keeps the claim when the answer never came, so the email is not repeated", async () => {
    resend.mockImplementation(async () => {
      throw new TypeError("network down");
    });
    expect(await runDaily(MONDAY)).toEqual({ sent: 0, unsure: 1, notSent: 0 });
    // Tried twice at once, with the same key and the same words.
    expect(mail()).toHaveLength(2);
    expect(resend.mock.calls[0][1].body).toBe(resend.mock.calls[1][1].body);
    resend.mockClear();
    resend.mockImplementation(answer(200));
    await runDaily(MONDAY + 86_400_000);
    expect(mail()).toHaveLength(0);
  });

  it("gives the claim back when Resend refused, and sends the next day", async () => {
    resend.mockImplementation(answer(422, { name: "validation_error" }));
    expect((await runDaily(MONDAY)).notSent).toBe(1);
    expect(store.tables.email_log).toHaveLength(0);
    resend.mockImplementation(answer(200));
    expect((await runDaily(MONDAY + 86_400_000)).sent).toBe(1);
  });

  it("treats a reused key as already sent, and stops at the quota", async () => {
    resend.mockImplementation(answer(409, { name: "invalid_idempotent_request" }));
    expect((await runDaily(MONDAY)).sent).toBe(1);

    store.tables = {};
    store.rpc.email_recipients = [reader(1), reader(2), reader(3)];
    resend.mockClear();
    resend.mockImplementation(answer(429, { name: "daily_quota_exceeded" }));
    await runDaily(MONDAY);
    expect(mail()).toHaveLength(1);
    expect(store.tables.email_log).toHaveLength(0);
  });

  it("sends at most eighty a day, over any number of runs", async () => {
    store.rpc.email_recipients = Array.from({ length: 100 }, (_, n) => reader(n + 1));
    expect((await runDaily(MONDAY, Date.now() + 100_000)).sent).toBe(DAILY_CAP);
    expect((await runDaily(MONDAY)).sent).toBe(0);
    expect(mail()).toHaveLength(DAILY_CAP);
  }, 60_000);

  it("sends nothing to a reader with every list off", async () => {
    store.rpc.email_recipients = [reader(1, { progress: false })];
    await runDaily(MONDAY);
    expect(mail()).toHaveLength(0);
  });

  it("sends nothing when there would be no way to unsubscribe", async () => {
    vi.stubEnv("UNSUBSCRIBE_SECRET", "");
    await runDaily(MONDAY);
    expect(mail()).toHaveLength(0);
  });

  it("welcomes a reader who has just said yes, before anything else", async () => {
    store.tables.email_choices = [
      { user_id: uuid(1), list: "progress", enabled: true, changed_at: "2026-12-27T10:00:00+00:00" },
    ];
    await runDaily(MONDAY);
    expect(mail().map((m) => m.body.subject)).toEqual(["Your StudyQuantum emails are on"]);
    expect(mail()[0].headers["Idempotency-Key"]).toBe(`welcome/${uuid(1)}/once`);
  });

  it("warns an unused account without asking for consent", async () => {
    store.rpc = { inactive_readers: [{ user_id: uuid(9), email: ADDRESS }] };
    await runDaily(MONDAY);
    const [sent] = mail();
    expect(sent.body.subject).toBe("Your StudyQuantum account will be deleted");
    expect(sent.body.headers).toBeUndefined();
    expect(sent.body.text).toContain("After January 27");
    expect(store.tables.email_log[0]).toMatchObject({ kind: "inactive", period: "2026-12" });
    expect(store.tables.email_log[0].sent_at).toBeTruthy();
  });

  it("puts nothing personal in a subject or a log line", async () => {
    store.rpc.email_recipients = [reader(1), reader(2)];
    resend.mockImplementationOnce(answer(422, { name: "validation_error", message: "reader+1@example.com" }));
    await runDaily(MONDAY);
    for (const text of [...mail().map((m) => m.body.subject), ...logged]) {
      expect(text).not.toMatch(/@|00000000-0000|reader\+/);
    }
  });

  it("answers only to the cron secret", async () => {
    const call = (authorization?: string) =>
      cron(new Request("https://example.org/api/cron/daily", { headers: authorization ? { authorization } : {} }));
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong")).status).toBe(401);
    expect((await call("Bearer test-cron-secret")).status).toBe(200);
    vi.stubEnv("CRON_SECRET", "");
    expect((await call("Bearer ")).status).toBe(404);
  });

  it("names a week across two months in full", () => {
    const day = (iso: string) => Date.parse(iso) / 86_400_000;
    expect(weekLabel(day("2026-12-14"))).toBe("December 14 to 20");
    expect(weekLabel(day("2026-11-30"))).toBe("November 30 to December 6");
  });
});

describe("unsubscribing", () => {
  const token = () => unsubscribeToken(uuid(1), "progress", "test-unsubscribe-secret");
  const url = (query: string) => `https://example.org/api/email/unsubscribe?${query}`;
  const post = (query: string) =>
    unsubscribe(new Request(url(query), { method: "POST", body: "List-Unsubscribe=One-Click" }));
  const off = () => store.tables.email_choices?.map((row) => [row.list, row.enabled]) ?? [];

  it("changes nothing when the link is only opened", () => {
    const response = openLink(new Request(url(`t=${token()}`)));
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(`/email/unsubscribe?t=${encodeURIComponent(token())}`);
    expect(off()).toEqual([]);
  });

  it("turns off the one list from a one-click request with no cookie or origin", async () => {
    expect((await post(`t=${token()}`)).status).toBe(200);
    expect(off()).toEqual([["progress", false]]);
    expect((await post(`t=${token()}`)).status).toBe(200);
    expect(off()).toEqual([["progress", false]]);
  });

  it("turns off everything when asked", async () => {
    await post(`t=${token()}&all=1`);
    expect(off()).toEqual([["progress", false], ["reviews", false], ["lessons", false]]);
  });

  it("refuses a token it did not sign", async () => {
    expect((await post(`t=${token()}x`)).status).toBe(400);
    expect((await post("")).status).toBe(400);
    expect(off()).toEqual([]);
  });
});

describe("Resend's webhook", () => {
  const event = (type: string, data: object = {}) =>
    JSON.stringify({ type, data: { to: [ADDRESS], tags: { kind: "weekly", reader: uuid(1) }, ...data } });

  function call(body: string, { at = Math.floor(Date.now() / 1000), sign = body } = {}) {
    const signature = createHmac("sha256", WEBHOOK_KEY).update(`msg.${at}.${sign}`).digest("base64");
    return webhook(
      new Request("https://example.org/api/email/webhook", {
        method: "POST",
        headers: { "svix-id": "msg", "svix-timestamp": String(at), "svix-signature": `v1,${signature}` },
        body,
      }),
    );
  }

  it.each([
    ["email.complained", {}],
    ["email.bounced", { bounce: { type: "Permanent" } }],
    ["email.suppressed", {}],
  ])("turns every list off on %s", async (type, data) => {
    expect((await call(event(type, data))).status).toBe(200);
    expect(store.tables.email_choices.map((row) => row.enabled)).toEqual([false, false, false]);
  });

  it("leaves email on for a passing bounce, a delivery, or mail with no reader", async () => {
    await call(event("email.bounced", { bounce: { type: "Transient" } }));
    await call(event("email.bounced", { bounce: { type: "Temporary" } }));
    await call(event("email.delivered"));
    await call(event("email.complained", { tags: { kind: "signin" } }));
    await call(event("email.complained", { tags: { reader: "eq.anything" } }));
    expect(store.tables.email_choices).toBeUndefined();
  });

  it("refuses a tampered or old request", async () => {
    expect((await call(event("email.complained"), { sign: event("email.delivered") })).status).toBe(401);
    expect((await call(event("email.complained"), { at: Math.floor(Date.now() / 1000) - 600 })).status).toBe(401);
    expect(store.tables.email_choices).toBeUndefined();
  });
});

describe("Supabase's sign-in hook", () => {
  const payload = JSON.stringify({
    user: { email: ADDRESS },
    email_data: { token: "123456", token_hash: "fakehash0123456789", email_action_type: "magiclink" },
  });

  function call(body: string, signedBody = body) {
    const at = Math.floor(Date.now() / 1000);
    const signature = createHmac("sha256", HOOK_KEY).update(`msg.${at}.${signedBody}`).digest("base64");
    return hook(
      new Request("https://example.org/api/hooks/send-email", {
        method: "POST",
        headers: { "webhook-id": "msg", "webhook-timestamp": String(at), "webhook-signature": `v1,${signature}` },
        body,
      }),
    );
  }

  it("sends the code and a link that only opens the confirm page", async () => {
    expect((await call(payload)).status).toBe(200);
    const [sent] = mail();
    expect(sent.body.subject).toBe("Your StudyQuantum sign-in code");
    expect(sent.body.text).toContain("123456");
    // After a #, so that the token never reaches the host's request log.
    expect(sent.body.text).toContain("https://example.org/account/confirm#token_hash=fakehash0123456789");
    expect(sent.body.headers).toBeUndefined();
    expect(sent.headers["Idempotency-Key"]).toMatch(/^signin\/[0-9a-f]{64}$/);
  });

  it("sends nothing for a signature that does not match", async () => {
    expect((await call(payload.replace("reader@", "other@"), payload)).status).toBe(401);
    expect(mail()).toHaveLength(0);
  });

  it("says so when the email did not go", async () => {
    resend.mockImplementation(answer(500));
    expect((await call(payload)).status).toBe(500);
    expect(mail()).toHaveLength(1);
    expect(logged.join(" ")).not.toContain("123456");
  });
});

describe("outside production", () => {
  const email = {
    to: ADDRESS,
    kind: "report" as const,
    subject: "A report",
    html: "<p>Text</p>",
    text: "Text",
    idempotencyKey: "report/1",
  };

  it("writes to the outbox, even with a key set", async () => {
    vi.stubEnv("RESEND_API_URL", "");
    expect(await sendEmail(email)).toBe("sent");
    expect(resend).not.toHaveBeenCalled();
    expect(mkdir).toHaveBeenCalled();
    expect(vi.mocked(writeFile).mock.calls[0][0]).toMatch(/outbox[\\/]report-[0-9a-f]{12}\.html$/);
  });

  it("says skipped in production with no key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(await sendEmail(email)).toBe("skipped");
    expect(resend).not.toHaveBeenCalled();
  });
});
