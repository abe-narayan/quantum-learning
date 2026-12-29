/**
 * The daily job against the local stand-in over real HTTP, so that the queries
 * it writes are the ones a PostgREST server understands.
 */
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createStandIn, devEnv } from "../../../../scripts/dev-accounts/server.mjs";
import { buildDigest } from "@/lib/accounts/summary";
import { runDaily } from "../daily";

const USER = "00000000-0000-4000-8000-000000000001";
const dataDir = mkdtempSync(path.join(tmpdir(), "sq-mail-"));
let standIn: ReturnType<typeof createStandIn>;

beforeAll(async () => {
  standIn = createStandIn({ dataDir, siteUrl: "http://localhost:3200" });
  await new Promise<void>((resolve) => standIn.server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${(standIn.server.address() as AddressInfo).port}`;
  for (const [name, value] of Object.entries(devEnv(url, "http://localhost:3200"))) vi.stubEnv(name, value);
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterAll(() => {
  vi.unstubAllEnvs();
  standIn.server.close();
});

describe("the daily job against the stand-in", () => {
  it("claims, sends and marks one weekly email, once", async () => {
    // A recent Monday at the job's hour, because the stand-in's cleanup reads the real clock.
    const now = new Date();
    now.setUTCDate(now.getUTCDate() - ((now.getUTCDay() + 6) % 7));
    now.setUTCHours(16, 0, 0, 0);
    const monday = now.getTime();
    const dayBefore = new Date(monday - 86_400_000).toISOString().slice(0, 10);
    const stamp = new Date(monday - 30 * 86_400_000).toISOString();

    const state = standIn.state as {
      users: Record<string, object>;
      tables: Record<string, Record<string, unknown>[]>;
      mail: { subject: string }[];
    };
    state.users[USER] = {
      id: USER,
      email: "reader@example.com",
      created_at: stamp,
      email_confirmed_at: stamp,
      app_metadata: { providers: ["email"] },
      user_metadata: {},
    };
    state.tables.profiles = [{ id: USER, time_zone: "UTC", under16: false, created_at: stamp }];
    state.tables.email_choices = [{ user_id: USER, list: "progress", enabled: true, changed_at: stamp }];
    state.tables.summaries = [
      { user_id: USER, data: buildDigest({ "studyquantum:study-days": [dayBefore] }, "UTC", monday), updated_at: stamp },
    ];

    expect(await runDaily(monday)).toEqual({ sent: 1, unsure: 0, notSent: 0 });
    expect(await runDaily(monday)).toEqual({ sent: 0, unsure: 0, notSent: 0 });

    expect(state.mail.map((m) => m.subject)).toEqual([
      expect.stringMatching(/^Your week on StudyQuantum, /),
      "StudyQuantum: 1 account, 0 new this week",
    ]);
    expect(state.tables.email_log).toEqual([expect.objectContaining({ kind: "weekly", sent_at: expect.any(String) })]);
    const outbox = path.join(dataDir, "outbox");
    const texts = readdirSync(outbox).filter((file) => file.endsWith(".txt")).map((file) => readFileSync(path.join(outbox, file), "utf8"));
    expect(texts.find((text) => text.includes("Your week on StudyQuantum"))).toContain("List-Unsubscribe-Post: List-Unsubscribe=One-Click");
  });
});
