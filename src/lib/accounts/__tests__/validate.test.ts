import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { KINDS } from "@/components/report/report";
import { COURSES } from "@/lib/content/curriculum";
import { knownKey, knownLessons, knownProblems, MAX_ENTRIES, validateProfile, validateSync } from "../validate";

const [lesson] = knownLessons;
const [problem] = knownProblems;
const sync = (entries: unknown, timeZone?: unknown) => validateSync({ entries, timeZone }, 1000);

describe("validateSync", () => {
  it("keeps known keys and slugs and drops the rest", () => {
    const result = sync(
      {
        [`studyquantum:lesson-progress:${lesson}`]: { completed: true, completedAt: 5, extra: 1 },
        "studyquantum:lesson-progress:no/such/lesson": { completed: true, completedAt: 5 },
        [`studyquantum:problem-progress:${problem}`]: { attempts: [] },
        "studyquantum:theme": "dark",
        "studyquantum:finished-courses": { [COURSES[0].slug]: 3, "made-up": 9 },
        __proto__x: 1,
      },
      "Europe/Paris",
    );
    expect(result).toMatchObject({ ok: true, timeZone: "Europe/Paris" });
    if (!result.ok) return;
    expect(Object.keys(result.entries).sort()).toStrictEqual([
      "studyquantum:finished-courses",
      `studyquantum:lesson-progress:${lesson}`,
      `studyquantum:problem-progress:${problem}`,
    ]);
    expect(result.entries["studyquantum:finished-courses"]).toStrictEqual({ [COURSES[0].slug]: 3 });
  });

  it("stamps an undo with the time it arrived", () => {
    const key = `studyquantum:lesson-progress:${lesson}`;
    const result = sync({ [key]: { completed: false, completedAt: null } });
    expect(result.ok && result.entries[key]).toStrictEqual({ completed: false, completedAt: null, updatedAt: 1000 });
  });

  it("refuses a body with no entries or too many, and ignores a bad time zone", () => {
    expect(validateSync(null, 0).ok).toBe(false);
    expect(sync([]).ok).toBe(false);
    expect(sync(Object.fromEntries(Array.from({ length: MAX_ENTRIES + 1 }, (_, i) => [`k${i}`, 1]))).ok).toBe(false);
    expect(sync({}, "Nowhere/Town")).toMatchObject({ ok: true, timeZone: null });
  });
});

describe("validateProfile", () => {
  it("drops unknown fields, a name among them", () => {
    expect(validateProfile({ name: "Ada", under16: false, source: "welcome" })).toStrictEqual({
      ok: true,
      patch: { source: "welcome" },
    });
    expect(validateProfile({ emailPrefs: { reviews: true, spam: true } })).toMatchObject({
      patch: { emailPrefs: { reviews: true } },
    });
  });

  it("names the field that is wrong", () => {
    for (const [body, field] of [
      [{ timeZone: "Mars/Base" }, "timeZone"],
      [{ weeklyGoal: 8 }, "weeklyGoal"],
      [{ weeklyGoal: "3" }, "weeklyGoal"],
      [{ emailPrefs: { progress: "yes" } }, "emailPrefs"],
    ] as const) {
      expect(validateProfile(body)).toMatchObject({ ok: false, field });
    }
  });
});

describe("the migration agrees with the code", () => {
  const sql = readFileSync(path.join(process.cwd(), "supabase/migrations/0001_accounts.sql"), "utf8");

  it("accepts every key the validator accepts", () => {
    const pattern = new RegExp(/key ~ '([^']+)'/.exec(sql)![1]);
    const keys = [
      ...[...knownLessons].flatMap((s) => [`studyquantum:lesson-progress:${s}`, `studyquantum:saved:${s}`]),
      ...[...knownProblems].flatMap((s) => [`studyquantum:problem-progress:${s}`, `studyquantum:why:${s}`]),
    ];
    for (const key of keys) {
      expect(knownKey(key), key).toBe(true);
      expect(pattern.test(key), key).toBe(true);
    }
    for (const key of ["studyquantum:prefs", "studyquantum:study-days", "studyquantum:finished-courses"]) {
      expect(sql).toContain(`'${key}'`);
    }
  });

  it("has Row Level Security and a server grant on every table", () => {
    const tables = [...sql.matchAll(/create table public\.(\w+)/g)].map((m) => m[1]);
    expect(tables.length).toBe(8);
    const serverGrant = /grant select, insert, update, delete on([^;]+)to service_role;/.exec(sql)![1];
    for (const table of tables) {
      expect(sql).toContain(`alter table public.${table} enable row level security;`);
      // The record of consent is read only: only its trigger adds to it.
      if (table === "email_consent_log") expect(sql).toContain(`grant select on public.${table} to service_role;`);
      else expect(serverGrant).toContain(`public.${table}`);
    }
  });

  it("records every change to an email choice, and lets no key rewrite the record", () => {
    expect(sql).toMatch(/create trigger log_email_choice after insert or update on public\.email_choices/);
    expect(sql).not.toMatch(/grant [^;]*(update|delete)[^;]*email_consent_log[^;]*;/);
    expect(sql).toMatch(/email_consent_log \([^)]*references auth\.users \(id\) on delete cascade/s);
  });

  it("accepts every kind of report", () => {
    for (const kind of Object.keys(KINDS)) expect(sql).toContain(`'${kind}'`);
  });
});
