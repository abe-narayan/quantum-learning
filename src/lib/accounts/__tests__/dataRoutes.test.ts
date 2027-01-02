// The five data routes against an in-memory Supabase that knows only what they ask of it.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DELETE } from "@/app/api/account/route";
import { GET as EXPORT } from "@/app/api/export/route";
import { GET as ME } from "@/app/api/me/route";
import { PATCH } from "@/app/api/profile/route";
import { POST as SYNC } from "@/app/api/sync/route";
import { knownLessons } from "../validate";

type Row = Record<string, unknown>;
const USER = "00000000-0000-4000-8000-00000000000a";
const [lesson] = knownLessons;
const LESSON_KEY = `studyquantum:lesson-progress:${lesson}`;
const CONFLICT: Record<string, string[]> = {
  profiles: ["id"],
  progress: ["user_id", "key"],
  summaries: ["user_id"],
  email_choices: ["user_id", "list"],
};

let tables: Record<string, Row[]>;
let alive: boolean;

const matches = (row: Row, query: URLSearchParams) =>
  [...query].every(([column, value]) => !value.startsWith("eq.") || String(row[column]) === value.slice(3));

async function supabase(input: string | URL | Request, init: RequestInit = {}): Promise<Response> {
  const url = new URL(String(input));
  const method = init.method ?? "GET";
  const body = init.body ? (JSON.parse(String(init.body)) as Row | Row[]) : undefined;

  if (url.pathname === "/auth/v1/user") {
    return alive
      ? Response.json({
          id: USER,
          email: "reader@example.com",
          created_at: "2026-01-01T00:00:00Z",
          last_sign_in_at: "2026-12-01T00:00:00Z",
          user_metadata: { full_name: "Fake Name", avatar_url: "https://example.com/a.png" },
          identities: [{ id: "provider-123", provider: "google", identity_data: { user_name: "fake-user" } }],
        })
      : Response.json({}, { status: 401 });
  }
  if (url.pathname === `/auth/v1/admin/users/${USER}` && method === "DELETE") {
    alive = false;
    tables = {};
    return Response.json({});
  }
  if (url.pathname.endsWith("/rpc/rate_limit_hit")) return Response.json(true);

  const table = url.pathname.replace("/rest/v1/", "");
  const rows = (tables[table] ??= []);
  if (method === "GET") return Response.json(rows.filter((row) => matches(row, url.searchParams)));
  if (method === "PATCH") {
    const hit = rows.filter((row) => matches(row, url.searchParams));
    hit.forEach((row) => Object.assign(row, body));
    return Response.json(hit);
  }
  const keys = CONFLICT[table];
  for (const row of body as Row[]) {
    const old = rows.find((r) => keys.every((k) => r[k] === row[k]));
    if (old) Object.assign(old, row);
    else rows.push({ ...row });
  }
  return Response.json(body);
}

const call = (handler: (r: Request) => Promise<Response>, method: string, body?: unknown, headers = {}) =>
  handler(
    new Request("http://localhost:3000/api/x", {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
      headers: {
        cookie: "sq_at=token; sq_in=1",
        origin: "http://localhost:3000",
        "content-type": "application/json",
        ...headers,
      },
    }),
  );

beforeAll(() => {
  vi.stubGlobal("fetch", vi.fn(supabase));
  vi.stubEnv("SUPABASE_URL", "http://supabase.test");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "fake-publishable");
  vi.stubEnv("SUPABASE_SECRET_KEY", "fake-secret");
  vi.stubEnv("ACCOUNTS_PROVIDERS", "google");
  vi.stubEnv("SITE_URL", "http://localhost:3000");
  vi.stubEnv("RESEND_API_KEY", "fake-resend");
  vi.stubEnv("EMAIL_FROM", "reader@example.com");
});

afterAll(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

beforeEach(() => {
  alive = true;
  tables = { profiles: [{ id: USER, time_zone: "UTC", under16: true, created_at: "2026-01-01T00:00:00Z" }] };
});

const sync = (entries: Row, timeZone = "Europe/Paris") => call(SYNC, "POST", { entries, timeZone });

describe("signed out", () => {
  it("says so on /api/me and refuses the rest", async () => {
    alive = false;
    expect(await (await call(ME, "GET")).json()).toStrictEqual({ signedIn: false });
    expect((await sync({})).status).toBe(401);
    expect((await call(EXPORT, "GET")).status).toBe(401);
    expect((await call(DELETE, "DELETE", {})).status).toBe(401);
  });

  it("refuses writes from another site", async () => {
    const answer = await call(DELETE, "DELETE", {}, { origin: "https://other.example" });
    expect(answer.status).toBe(403);
    expect(alive).toBe(true);
  });
});

describe("signed in", () => {
  it("merges a sync, stores it with a summary and takes the device's time zone once", async () => {
    const first = await sync({ [LESSON_KEY]: { completed: true, completedAt: 1000 } });
    expect(first.status).toBe(200);
    expect(first.headers.get("cache-control")).toBe("no-store");

    // A second device that undid the lesson, with the store's bare record.
    const second = await sync({ [LESSON_KEY]: { completed: false, completedAt: null } }, "Asia/Tokyo");
    const { entries } = (await second.json()) as { entries: Record<string, { completed: boolean }> };
    expect(entries[LESSON_KEY].completed).toBe(false);
    expect(tables.progress).toHaveLength(1);
    expect(tables.profiles[0].time_zone).toBe("Europe/Paris");
    expect(tables.summaries[0].data).toMatchObject({ lessonsDone: 0, timeZone: "Europe/Paris" });
  });

  it("refuses to join a browser that holds another account's progress", async () => {
    const entries = { [LESSON_KEY]: { completed: true, completedAt: 1000 } };
    const refused = await call(SYNC, "POST", { entries, holds: "someone-else" });
    expect(refused.status).toBe(409);
    expect(tables.progress ?? []).toHaveLength(0);

    const { account } = (await (await sync(entries)).json()) as { account: string };
    expect(account).not.toContain(USER);
    expect((await call(SYNC, "POST", { entries, holds: account })).status).toBe(200);
    expect(await (await call(ME, "GET")).json()).toMatchObject({ account });
  });

  it("answers Me from the stored progress", async () => {
    await sync({ [LESSON_KEY]: { completed: true, completedAt: Date.now() } });
    expect(await (await call(ME, "GET")).json()).toMatchObject({
      signedIn: true,
      email: "reader@example.com",
      under16: true,
      emailPrefs: { progress: false, reviews: false, lessons: false },
      summary: { lessonsDone: 1 },
    });
  });

  it("saves the goal as a preference, and email choices with what was shown", async () => {
    const answer = await call(PATCH, "PATCH", {
      weeklyGoal: 5,
      emailPrefs: { progress: true, reviews: false },
      source: "welcome",
    });
    expect(await answer.json()).toMatchObject({
      emailPrefs: { progress: true, reviews: false },
      summary: { weeklyGoal: 5 },
    });
    expect(tables.progress[0]).toMatchObject({ key: "studyquantum:prefs", value: { weeklyGoalDays: 5 } });
    expect(tables.email_choices[0]).toMatchObject({ list: "progress", enabled: true, source: "welcome" });
    expect(tables.email_choices[0].wording).toContain("Mondays");

    const before = tables.email_choices[0].changed_at;
    await call(PATCH, "PATCH", { emailPrefs: { progress: true } });
    expect(tables.email_choices[0]).toMatchObject({ changed_at: before, source: "welcome" });
  });

  it("does not offer new-lesson email under 16", async () => {
    const answer = await call(PATCH, "PATCH", { emailPrefs: { lessons: true } });
    expect(answer.status).toBe(400);
    expect(tables.email_choices ?? []).toHaveLength(0);
  });

  it("exports everything as a file with an explanation first", async () => {
    await sync({ [LESSON_KEY]: { completed: true, completedAt: 1000 } });
    const answer = await call(EXPORT, "GET");
    expect(answer.headers.get("content-disposition")).toContain("attachment");
    const file = (await answer.json()) as Row;
    expect(Object.keys(file)[0]).toBe("about");
    // The sign-in service keeps it with the session, and the file leaves it out.
    expect((file.about as string[]).find((line) => line.startsWith("Not in this file"))).toContain("IP address");
    expect(file).toMatchObject({
      account: {
        email: "reader@example.com",
        lastSignInAt: "2026-12-01T00:00:00Z",
        providerData: { full_name: "Fake Name", avatar_url: "https://example.com/a.png" },
        identities: [{ provider: "google", providerAccountId: "provider-123", data: { user_name: "fake-user" } }],
      },
      profile: { under16: true, createdAt: "2026-01-01T00:00:00Z" },
      emailChoiceHistory: [],
    });
    expect((file.progress as Row)[LESSON_KEY]).toMatchObject({ completed: true });
    expect((file.progressSavedAt as Row)[LESSON_KEY]).toEqual(expect.any(String));
  });

  it("takes no yes to email while the site can send none", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await call(PATCH, "PATCH", { emailPrefs: { progress: true } })).status).toBe(400);
    expect((await call(PATCH, "PATCH", { emailPrefs: { progress: false } })).status).toBe(200);
    vi.stubEnv("RESEND_API_KEY", "fake-resend");
  });

  it("deletes the account and clears the session", async () => {
    const answer = await call(DELETE, "DELETE", {});
    expect(await answer.json()).toMatchObject({ ok: true });
    expect(alive).toBe(false);
    const cookies = answer.headers.getSetCookie().join("\n");
    for (const name of ["sq_at=", "sq_rt=", "sq_in="]) expect(cookies).toContain(name);
    expect(cookies).toContain("Max-Age=0");
  });
});
