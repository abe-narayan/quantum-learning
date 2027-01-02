import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountInvite, INVITE_SCRIPT, INVITE_WORDS, mayInvite } from "../AccountOffer";
import { doneMessage } from "../AccountView";
import { afterNotNow, asked, mayAsk, offered, POPUP_FREE, POPUP_TITLE, popupWords } from "../popupRule";
import { asksAboutGoal, DEFAULT_PREFS } from "@/lib/learning/prefs";
import { SignIn } from "../SignIn";
import { blockedByAge } from "@/lib/accounts/age";
import { safeNext } from "@/lib/accounts/next";
import { EmailChoices, NO_EMAILS } from "../EmailChoices";
import { mergeProgress } from "@/lib/accounts/merge";
import { applyMerged, batches, fingerprint, readLocal } from "../sync";

const LESSON = "studyquantum:lesson-progress:a/b/c";

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
    clear: () => map.clear(),
  };
}

describe("safeNext", () => {
  it("keeps a path on this site", () => {
    expect(safeNext("/lessons/a/b?x=1")).toBe("/lessons/a/b?x=1");
  });

  it.each(["https://example.com", "//example.com", "/\\example.com", "javascript:alert(1)", "", null])(
    "refuses %s",
    (value) => {
      expect(safeNext(value)).toBe("/account");
    },
  );
});

describe("the sync's view of this browser", () => {
  const storage = () =>
    memoryStorage({
      [LESSON]: '{"completed":true,"completedAt":5}',
      "studyquantum:theme": "dark",
      "studyquantum:account-offer": "no",
      "studyquantum:study-days": "not json",
    });

  it("sends progress only, and skips a damaged record", () => {
    expect(readLocal(storage())).toEqual({ [LESSON]: { completed: true, completedAt: 5 } });
  });

  it("keeps the days of progress made before they were recorded, at a first sync", () => {
    const at = (day: number) => new Date(2026, 11, day, 12).getTime();
    const local = memoryStorage({
      [LESSON]: JSON.stringify({ completed: true, completedAt: at(8) }),
      [`${LESSON}-next`]: JSON.stringify({ completed: true, completedAt: at(15) }),
    });
    const merged = mergeProgress(readLocal(local), { "studyquantum:study-days": ["2026-12-26"] });
    expect(merged["studyquantum:study-days"]).toEqual(["2026-12-08", "2026-12-15", "2026-12-26"]);
  });

  it("splits what is too large for one request, and keeps every entry", () => {
    const entries = Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`k${i}`, "x".repeat(4000)]));
    const parts = batches(entries);
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) expect(JSON.stringify(part).length).toBeLessThan(512 * 1024);
    expect(Object.assign({}, ...parts)).toEqual(entries);
    expect(batches({})).toEqual([{}]);
  });

  it("notices a change and not a change of key order", () => {
    expect(fingerprint({ a: 1, b: 2 })).toBe(fingerprint({ b: 2, a: 1 }));
    expect(fingerprint({ a: 1, b: 2 })).not.toBe(fingerprint({ a: 1, b: 3 }));
  });

  it("writes only what differs and removes nothing", () => {
    const local = storage();
    const { written, failed } = applyMerged(local, {
      [LESSON]: { completed: true, completedAt: 5 },
      "studyquantum:study-days": ["2026-12-26"],
    });
    expect(written.map((w) => w.key)).toEqual(["studyquantum:study-days"]);
    expect(failed).toBe(0);
    expect(local.getItem("studyquantum:theme")).toBe("dark");
    expect(local.length).toBe(4);
  });

  it("counts what a full browser would not take", () => {
    const local = memoryStorage();
    local.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    expect(applyMerged(local, { [LESSON]: { completed: true } })).toEqual({ written: [], failed: 1 });
  });
});

describe("words taken from the address bar", () => {
  it("shows nothing for a name every object has", () => {
    vi.stubGlobal("document", { cookie: "" });
    vi.stubGlobal("navigator", { cookieEnabled: true });
    const html = renderToStaticMarkup(
      createElement(SignIn, { providers: ["email"], next: "/account", problem: "__proto__", onSignedIn: () => {} }),
    );
    expect(html).toContain("Make a free account");
    expect(html).not.toContain("[object");
    expect(doneMessage("__proto__")).toBeUndefined();
    expect(doneMessage("toString")).toBeUndefined();
    vi.unstubAllGlobals();
  });

  it("knows the under-13 answer this browser gave", () => {
    expect(blockedByAge("a=1; sq_age_no=1")).toBe(true);
    expect(blockedByAge("sq_age=1.2.3")).toBe(false);
  });
});

describe("the email boxes", () => {
  const boxes = (under16: boolean) =>
    renderToStaticMarkup(createElement(EmailChoices, { value: NO_EMAILS, under16, onChange: () => {} }));

  it("starts with every box unticked", () => {
    expect(boxes(false).match(/type="checkbox"/g)).toHaveLength(3);
    expect(boxes(false)).not.toContain("checked");
  });

  it("leaves out new-lesson news under 16", () => {
    expect(boxes(true).match(/type="checkbox"/g)).toHaveLength(2);
    expect(boxes(true)).not.toContain("new lessons");
  });
});

describe("the popup", () => {
  const DAY = 86_400_000;
  const start = 1_800_000_000_000;
  const work = (lessons: number, problems = 0) => ({ lessons, problems });

  it("waits until there is something to keep", () => {
    for (const early of [work(0), work(1), work(2), work(0, 2), work(1, 1)]) expect(mayAsk(null, early, start, start)).toBe(false);
    for (const enough of [work(3), work(0, 3), work(1, 2)]) expect(mayAsk(null, enough, start, start)).toBe(true);
  });

  it("waits for two more finished things after the offer in the page", () => {
    // A first lesson with two of its problems answered on the way.
    const inPage = offered(work(1, 2), start);
    const next = start + 1;
    for (const early of [work(1, 2), work(2, 2), work(1, 3)]) expect(mayAsk(inPage, early, next, next)).toBe(false);
    for (const enough of [work(3, 2), work(2, 3)]) expect(mayAsk(inPage, enough, next, next)).toBe(true);
    // Not while the page that made the offer is still open.
    expect(mayAsk(inPage, work(3, 2), next, start - 1)).toBe(false);
    expect(afterNotNow(asked(inPage, work(3, 2), start))).toBe(asked(null, work(3, 2), start));
  });

  it("asks about a weekly goal after the second lesson only, and where the page offers no account", () => {
    expect([0, 1, 2, 3, 4].map((lessons) => asksAboutGoal(DEFAULT_PREFS, lessons))).toEqual([false, false, true, false, false]);
    expect(asksAboutGoal({ ...DEFAULT_PREFS, goalAsked: true }, 2)).toBe(false);
  });

  it("comes back once, two weeks and three finished things later, and never again", () => {
    const once = asked(null, work(2), start);
    expect(mayAsk(once, work(9), start + 13 * DAY, start + 13 * DAY)).toBe(false);
    expect(mayAsk(once, work(3, 1), start + 30 * DAY, start + 30 * DAY)).toBe(false);
    expect(mayAsk(once, work(3, 2), start + 14 * DAY, start + 14 * DAY)).toBe(true);
    const twice = asked(once, work(3, 2), start + 14 * DAY);
    expect(mayAsk(twice, work(99, 99), start + 9999 * DAY, start + 9999 * DAY)).toBe(false);
  });

  it("takes a second Not now for a no, and a no for good", () => {
    const once = asked(null, work(2), start);
    expect(afterNotNow(once)).toBe(once);
    expect(afterNotNow(asked(once, work(5), start))).toBe("no");
    expect(mayAsk("no", work(99, 99), start, start)).toBe(false);
    expect(mayAsk("something else", work(99, 99), start, start)).toBe(false);
  });

  it("says what was finished, that it is free, and nothing that presses", () => {
    expect(popupWords(work(2), false)).toContain("Your 2 finished lessons are saved in this browser only.");
    expect(popupWords(work(0, 3), false)).toContain("Your 3 solved problems are saved");
    expect(popupWords(work(1, 4), false)).toContain("Your 1 finished lesson and 4 solved problems are saved");
    expect(popupWords(work(2), true)).toContain("email you");
    expect(popupWords(work(2), false)).not.toContain("email");
    expect(POPUP_FREE).toContain("free");
    expect(POPUP_FREE).toContain("optional");
    for (const words of [POPUP_TITLE, POPUP_FREE, popupWords(work(2, 3), true)]) {
      expect(words).not.toMatch(/\bage\b|\b1\d\b|new lessons|streak|lose|hurry|last chance/i);
    }
  });
});

describe("who may be invited to make an account", () => {
  const OFFER = "studyquantum:account-offer";
  const ACCOUNT = "studyquantum:synced-account";
  type Reader = { cookie?: string; cookies?: boolean; held?: Record<string, string>; blocked?: boolean };

  const READERS: [name: string, reader: Reader, invited: boolean][] = [
    ["a fresh browser", {}, true],
    ["other cookies and progress", { cookie: "a=1; xsq_in=1; sq_in=12", held: { [LESSON]: "{}" } }, true],
    ["one offered an account in the page", { held: { [OFFER]: "asked 0 1800000000000 1" } }, true],
    ["one shown the popup", { held: { [OFFER]: "asked 1 1800000000000 2" } }, true],
    ["signed in", { cookie: "sq_in=1" }, false],
    ["signed in, among other cookies", { cookie: "a=1; sq_in=1; b=2" }, false],
    ["the age answer refused", { cookie: "a=1; sq_age_no=1" }, false],
    ["said no", { held: { [OFFER]: "no" } }, false],
    ["has had an account", { held: { [ACCOUNT]: "3f9a" } }, false],
    ["deleted an account", { held: { [ACCOUNT]: "deleted" } }, false],
    ["cookies off", { cookies: false }, false],
    ["storage blocked", { blocked: true }, false],
  ];

  function visit({ cookie = "", cookies = true, held = {}, blocked = false }: Reader) {
    const localStorage = memoryStorage(held);
    if (blocked) {
      localStorage.getItem = () => {
        throw new Error("SecurityError");
      };
    }
    const marks: string[] = [];
    const currentScript = { parentNode: { setAttribute: (name: string) => void marks.push(name) } };
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("localStorage", localStorage);
    vi.stubGlobal("navigator", { cookieEnabled: cookies });
    vi.stubGlobal("document", { cookie, currentScript });
    return marks;
  }

  afterEach(() => void vi.unstubAllGlobals());

  it.each(READERS)("%s", (_, reader, invited) => {
    const marks = visit(reader);
    expect(mayInvite()).toBe(invited);
    // The home page's script decides before React is there, by the same rule.
    new Function(INVITE_SCRIPT)();
    expect(marks).toEqual(invited ? ["data-invite"] : []);
  });

  it("is nobody where storage can't be reached at all", () => {
    visit({});
    vi.stubGlobal("window", {
      get localStorage() {
        throw new Error("SecurityError");
      },
    });
    expect(mayInvite()).toBe(false);
  });

  it("draws nothing on the server, where the reader is unknown", () => {
    expect(renderToStaticMarkup(createElement(AccountInvite, { words: "x", next: "/" }))).toBe("");
  });
});

describe("what an invitation says", () => {
  const first = [
    INVITE_WORDS.first(true),
    INVITE_WORDS.first(false),
    INVITE_WORDS.first(true, "lesson"),
    INVITE_WORDS.first(true, "lesson", true),
  ];
  const later = [INVITE_WORDS.progress, INVITE_WORDS.review].flatMap((words) => [words(true), words(false)]);

  it.each([...first, ...later])("%s", (words) => {
    expect(words).toContain("free account");
    expect(words).toMatch(/other devices|every device/);
    // Nothing here may hint at the age question, or promise the list that
    // readers under 16 are never offered. No pressure either.
    expect(words).not.toMatch(/\bage\b|\b1\d\b|new lessons|streak|lose/i);
  });

  it.each(later)("says one can go on without: %s", (words) => {
    expect(words).toContain("keep going without one");
  });

  it.each(first)("says what is kept and that it can be deleted: %s", (words) => {
    expect(words).toContain("keeps your finished lessons, answers and reviews on every device");
    expect(words).toContain("You can delete it at any time.");
  });

  it("offers the review email under a problem only, at most once a week", () => {
    expect(INVITE_WORDS.first(true)).toContain("review reminder, at most once a week");
    expect(INVITE_WORDS.first(false)).not.toContain("email");
    expect(INVITE_WORDS.first(true, "lesson")).not.toContain("email");
  });

  it("promises email only where the site can send it", () => {
    expect(INVITE_WORDS.progress(true)).toContain("email you");
    expect(INVITE_WORDS.progress(false)).not.toContain("email");
  });

  it("gives yes and no the same look", () => {
    const source = readFileSync(path.resolve(import.meta.dirname, "../AccountOffer.tsx"), "utf8");
    const choices = source.slice(source.indexOf("<Link href={`/account?next="));
    expect(choices.match(/className="[^"]*"/g)?.slice(0, 2)).toEqual(['className="btn-text"', 'className="btn-text"']);
    const card = readFileSync(path.resolve(import.meta.dirname, "../AccountPopup.tsx"), "utf8");
    const answers = card.slice(card.indexOf("<Link href={`/account?next="));
    expect(answers.match(/className="[^"]*"/g)?.slice(0, 2)).toEqual(['className="btn-text"', 'className="btn-text"']);
  });
});

describe("the account screens' promises", () => {
  const dir = path.resolve(import.meta.dirname, "..");
  const source = readdirSync(dir)
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => readFileSync(path.join(dir, file), "utf8"))
    .join("\n");

  it("ticks no box for the reader", () => {
    expect(source).not.toMatch(/defaultChecked/);
    expect(source).not.toMatch(/useState<EmailPrefs>\(\{/);
  });

  it("stops the invitations when the age answer is refused, past the end of its cookie", () => {
    const signIn = readFileSync(path.join(dir, "SignIn.tsx"), "utf8");
    // One way to refuse, and it stores the same "no" as "No thanks". e2e.mjs checks it in a browser.
    expect(signIn.match(/setRefused\(true\)/g)).toHaveLength(1);
    expect(signIn).toMatch(/function refuse\(\) \{[^}]*rememberOffer\("no"\);\s*setRefused\(true\);/);
    expect(signIn).toContain("onRefused={refuse}");
  });

  it("asks the age question without saying what passes", () => {
    const signIn = readFileSync(path.join(dir, "SignIn.tsx"), "utf8");
    expect(signIn).toContain("When were you born?");
    expect(signIn).not.toMatch(/\b13\b[^;\n]*(older|over|years)/i);
  });
});
