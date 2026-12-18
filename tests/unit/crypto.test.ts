import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { decryptValue, encryptValue, generateDataKey, unwrapDataKey, wrapDataKey } from "../../lib/crypto";

describe("note encryption", () => {
  beforeEach(() => {
    process.env.MASTER_KEY = Buffer.alloc(32, 7).toString("base64");
  });

  it("round-trips Unicode content and tags", () => {
    const key = generateDataKey();
    const value = encryptValue("A small bright day 🌤️", key);
    expect(decryptValue(value, key)).toBe("A small bright day 🌤️");
  });

  it("uses a different IV for every encryption", () => {
    const key = generateDataKey();
    const first = encryptValue("same", key);
    const second = encryptValue("same", key);
    expect(first.iv).not.toBe(second.iv);
  });

  it("rejects a different key", () => {
    const value = encryptValue("private", generateDataKey());
    expect(() => decryptValue(value, generateDataKey())).toThrow();
  });

  it("rejects tampered ciphertext", () => {
    const key = generateDataKey();
    const value = encryptValue("private", key);
    const bytes = Buffer.from(value.ciphertext, "base64");
    bytes[0] = bytes[0]! ^ 1;
    expect(() => decryptValue({ ...value, ciphertext: bytes.toString("base64") }, key)).toThrow();
  });

  it("wraps and unwraps a per-user key with the master key", () => {
    const dataKey = generateDataKey();
    const wrapped = wrapDataKey(dataKey);
    expect(unwrapDataKey(wrapped.wrappedDek, wrapped.kekVersion)).toEqual(dataKey);
  });
});
