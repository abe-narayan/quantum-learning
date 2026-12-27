import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/report/route";

/* The route against a stand-in for `fetch`: no database and no mail server. */

const calls: { url: string; init: RequestInit }[] = [];
let withinLimit = true;
let storeStatus = 201;

const ENV = {
  SUPABASE_URL: "https://db.example.com",
  SUPABASE_PUBLISHABLE_KEY: "fake-publishable",
  SUPABASE_SECRET_KEY: "fake-secret",
  RESEND_API_KEY: "fake-resend",
  RESEND_API_URL: "https://mail.example.com",
  EMAIL_FROM: "StudyQuantum <site@example.com>",
  REPORTS_TO_EMAIL: "reader@example.com",
  ACCOUNTS_PROVIDERS: "email",
  SITE_URL: "https://site.example.com",
};

beforeEach(() => {
  calls.length = 0;
  withinLimit = true;
  storeStatus = 201;
  for (const [name, value] of Object.entries(ENV)) vi.stubEnv(name, value);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url: String(url), init });
    if (url.includes("/rpc/")) return Response.json(withinLimit);
    if (url.includes("/reports") && init.method === "POST") return new Response("[]", { status: storeStatus });
    return Response.json({});
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const GOOD = { kind: "broken", message: "The slider does not move.", page: "/simulators/a?x=1", elapsed: 9000 };

function send(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request("https://site.example.com/api/report", {
      method: "POST",
      headers: {
        origin: "https://site.example.com",
        host: "site.example.com",
        "content-type": "application/json",
        "user-agent": "Mozilla/5.0 Firefox/140",
        ...headers,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

const sent = (path: string, method = "POST") =>
  calls.filter((call) => call.url.includes(path) && call.init.method === method);

describe("POST /api/report", () => {
  it("stores the report without saying who sent it, then emails it", async () => {
    const response = await send(GOOD);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");

    const [row] = JSON.parse(String(sent("/rest/v1/reports")[0].init.body));
    expect(row).toEqual({
      id: expect.any(String),
      kind: "broken",
      message: "The slider does not move.",
      page: "/simulators/a",
      section: null,
      browser: "Firefox",
    });

    const [mail] = sent("mail.example.com/emails");
    const body = JSON.parse(String(mail.init.body));
    expect(body.to).toEqual(["reader@example.com"]);
    expect(body.subject).toBe("A report from the site: Something is broken");
    expect(body.text).toContain("https://site.example.com/simulators/a");
    expect((mail.init.headers as Record<string, string>)["Idempotency-Key"]).toBe(`report/${row.id}`);

    // Reports older than a year go.
    expect(sent("/rest/v1/reports?created_at=lt.", "DELETE")).toHaveLength(1);
  });

  it("tells a program that fills the hidden field that all went well, and keeps nothing", async () => {
    expect((await send({ ...GOOD, leave_empty: "x" })).status).toBe(200);
    expect(calls).toHaveLength(0);
  });

  it("refuses another site, a hurried sender, a bad body and a huge one", async () => {
    expect((await send(GOOD, { origin: "https://elsewhere.example.com" })).status).toBe(403);
    expect((await send({ ...GOOD, elapsed: 100 })).status).toBe(400);
    expect((await send({ ...GOOD, message: "" })).status).toBe(400);
    expect((await send("{")).status).toBe(400);
    expect((await send({ ...GOOD, message: "a".repeat(30_000) })).status).toBe(413);
    expect(calls).toHaveLength(0);
  });

  it("answers 503 when the site has no database", async () => {
    vi.stubEnv("SUPABASE_URL", "");
    expect((await send(GOOD)).status).toBe(503);
    expect(calls).toHaveLength(0);
  });

  it("stores nothing past the rate limit", async () => {
    withinLimit = false;
    expect((await send(GOOD)).status).toBe(429);
    expect(sent("/rest/v1/reports")).toHaveLength(0);
  });

  it("answers 503 and sends no mail when the report cannot be stored", async () => {
    storeStatus = 500;
    expect((await send(GOOD)).status).toBe(503);
    expect(sent("mail.example.com")).toHaveLength(0);
  });

  it("takes the form without JavaScript, and gives the words back if it cannot", async () => {
    const form = "kind=idea&message=Add+%3Cmore%3E+pictures&page=%2Flearn";
    const type = { "content-type": "application/x-www-form-urlencoded" };

    const good = await send(form, type);
    expect(good.status).toBe(200);
    const thanks = await good.text();
    expect(thanks).toContain("Your report was sent.");
    expect(thanks).not.toContain("Abe");

    storeStatus = 500;
    const bad = await send(form, type);
    expect(bad.status).toBe(503);
    const html = await bad.text();
    expect(html).toContain("Add &#60;more&#62; pictures</textarea>");
    expect(html).toContain("/issues/new?");

    expect((await send(form, { ...type, origin: "https://elsewhere.example.com" })).status).toBe(403);
  });
});
