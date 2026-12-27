import { describe, expect, it } from "vitest";
import { MESSAGE_MAX, browserName, cleanPage, githubIssueUrl, parseReport, plainText } from "../report";

const GOOD = { kind: "typo", message: "  A word is doubled.  ", page: "/lessons/a", section: "Spin" };

describe("parseReport", () => {
  it("trims, keeps the known fields and drops the rest", () => {
    expect(parseReport({ ...GOOD, email: "reader@example.com", elapsed: 5 })).toEqual({
      ok: true,
      report: { kind: "typo", message: "A word is doubled.", page: "/lessons/a", section: "Spin" },
    });
  });

  it("says what is missing", () => {
    expect(parseReport({ kind: "nonsense", message: " a " })).toEqual({
      ok: false,
      problems: { kind: expect.any(String), message: expect.any(String) },
    });
    expect(parseReport({ ...GOOD, kind: "toString" }).ok).toBe(false);
    expect(parseReport(null).ok).toBe(false);
  });

  it("limits the message, after removing control characters", () => {
    expect(parseReport({ ...GOOD, message: "a".repeat(MESSAGE_MAX) }).ok).toBe(true);
    expect(parseReport({ ...GOOD, message: "a".repeat(MESSAGE_MAX + 1) }).ok).toBe(false);
    const parsed = parseReport({ ...GOOD, message: "one\r\ntwo\u001b[31m\u0000" });
    expect(parsed.ok && parsed.report.message).toBe("one\ntwo[31m");
  });
});

describe("cleanPage", () => {
  it("drops the query and fragment, which can carry a sign-in token", () => {
    expect(cleanPage("/account/confirm?token_hash=abc#x")).toBe("/account/confirm");
    expect(cleanPage("https://example.com/lessons/a?t=1")).toBe("/lessons/a");
  });

  it("keeps a reader's own words", () => {
    expect(cleanPage("the lesson about spin?")).toBe("the lesson about spin?");
    expect(cleanPage(7)).toBe("");
  });
});

describe("the ways out when a report cannot be sent", () => {
  const draft = { kind: "physics" as const, message: "Sign & magnitude?", page: "/problems/a", section: "" };

  it("writes the report as text", () => {
    expect(plainText(draft)).toBe("Kind: Something is wrong in the physics\nPage: /problems/a\n\nSign & magnitude?");
  });

  it("fills in a GitHub issue", () => {
    const url = new URL(githubIssueUrl(draft));
    expect(url.pathname).toBe("/abe-narayan/quantum-learning/issues/new");
    expect(url.searchParams.get("body")).toBe(plainText(draft));
  });

  it("cuts a long report so GitHub accepts the address", () => {
    // Half an emoji at the cut must not throw.
    const url = githubIssueUrl({ ...draft, message: "😀 é".repeat(1000) });
    expect(url.length).toBeLessThanOrEqual(7000);
    expect(new URL(url).searchParams.get("body")).toContain("(cut short)");
  });
});

describe("browserName", () => {
  it("keeps only a short name", () => {
    expect(browserName("Mozilla/5.0 (Windows NT 10.0) AppleWebKit Chrome/140 Safari/537 Edg/140")).toBe("Edge");
    expect(browserName("Mozilla/5.0 (iPhone) AppleWebKit Version/19 Mobile Safari/604")).toBe(
      "Safari, phone or tablet",
    );
    expect(browserName("")).toBe("Other");
  });
});
