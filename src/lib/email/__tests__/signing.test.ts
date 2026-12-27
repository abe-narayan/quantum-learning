import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { readUnsubscribeToken, unsubscribeToken } from "../tokens";
import { verifySignature } from "../webhookSignature";

const SECRET = "test-unsubscribe-secret";
const USER = "00000000-0000-4000-8000-000000000001";

describe("unsubscribe tokens", () => {
  it("reads back the reader and the list", () => {
    const token = unsubscribeToken(USER, "reviews", SECRET);
    expect(readUnsubscribeToken(token, SECRET)).toEqual({ userId: USER, list: "reviews" });
  });

  it("refuses a changed list, another reader, another secret and junk", () => {
    const token = unsubscribeToken(USER, "reviews", SECRET);
    const [v, , list, sig] = token.split(".");
    for (const bad of [
      token.replace("reviews", "all"),
      `${v}.00000000-0000-4000-8000-000000000002.${list}.${sig}`,
      `${token.slice(0, -2)}xx`,
      `${token}.more`,
      "v1..all.",
      "",
      "a".repeat(5000),
    ]) {
      expect(readUnsubscribeToken(bad, SECRET)).toBeNull();
    }
    expect(readUnsubscribeToken(token, "another-secret")).toBeNull();
    expect(readUnsubscribeToken(token, "")).toBeNull();
  });

  it("will not sign with no secret", () => {
    expect(() => unsubscribeToken(USER, "all", "")).toThrow();
  });
});

describe("webhook signatures", () => {
  const key = Buffer.from("test-hook-key");
  const secret = `whsec_${key.toString("base64")}`;
  const now = Date.UTC(2026, 11, 28, 16);
  const body = '{"type":"email.bounced"}';
  const signed = (seconds: number, text = body) => ({
    id: "msg_test",
    timestamp: String(seconds),
    signature: `v1,${createHmac("sha256", key).update(`msg_test.${seconds}.${text}`).digest("base64")}`,
  });
  const at = now / 1000;

  it("accepts a fresh, correct signature in either form of the secret", () => {
    expect(verifySignature(body, signed(at), secret, now)).toBe(true);
    expect(verifySignature(body, signed(at), `v1,${secret}`, now)).toBe(true);
  });

  it("accepts one good signature among several, as during a rotation", () => {
    const headers = signed(at);
    expect(verifySignature(body, { ...headers, signature: `v1,AAAA ${headers.signature}` }, secret, now)).toBe(true);
  });

  it("refuses an old or future timestamp", () => {
    expect(verifySignature(body, signed(at - 301), secret, now)).toBe(false);
    expect(verifySignature(body, signed(at + 301), secret, now)).toBe(false);
    expect(verifySignature(body, { ...signed(at), timestamp: "soon" }, secret, now)).toBe(false);
  });

  it("refuses a changed body, another key and missing headers", () => {
    expect(verifySignature(`${body} `, signed(at), secret, now)).toBe(false);
    expect(verifySignature(body, signed(at), `whsec_${Buffer.from("other").toString("base64")}`, now)).toBe(false);
    expect(verifySignature(body, { ...signed(at), id: null }, secret, now)).toBe(false);
    expect(verifySignature(body, { ...signed(at), signature: null }, secret, now)).toBe(false);
    expect(verifySignature(body, signed(at), "", now)).toBe(false);
  });
});
