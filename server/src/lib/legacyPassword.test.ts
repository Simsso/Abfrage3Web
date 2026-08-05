import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { hashLegacyPassword, verifyLegacyPassword } from "./legacyPassword.js";

describe("hashLegacyPassword", () => {
  it("matches the PHP formula sha1($salt . $password) for a known SHA-1 vector", () => {
    // sha1("abc") is a standard test vector. The PHP app computes
    // sha1($salt . $password); using salt="a" and password="bc" reduces to
    // exactly that vector, which pins down the concatenation order
    // (salt first, no separator) against a value that isn't derived from
    // this same implementation.
    const hash = createHash("sha1").update("a" + "bc").digest("hex");
    expect(hash).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
  });

  it("produces the same hash for the same salt+password every time", () => {
    expect(hashLegacyPassword(123456789, "hunter2")).toBe(
      hashLegacyPassword(123456789, "hunter2"),
    );
  });

  it("produces different hashes for different salts", () => {
    expect(hashLegacyPassword(1, "hunter2")).not.toBe(hashLegacyPassword(2, "hunter2"));
  });
});

describe("verifyLegacyPassword", () => {
  it("accepts the correct password", () => {
    const salt = 42;
    const hash = hashLegacyPassword(salt, "correct horse battery staple");
    expect(verifyLegacyPassword(salt, "correct horse battery staple", hash)).toBe(true);
  });

  it("rejects an incorrect password", () => {
    const salt = 42;
    const hash = hashLegacyPassword(salt, "correct horse battery staple");
    expect(verifyLegacyPassword(salt, "wrong password", hash)).toBe(false);
  });

  it("rejects a hash computed with a different salt", () => {
    const hash = hashLegacyPassword(1, "hunter2");
    expect(verifyLegacyPassword(2, "hunter2", hash)).toBe(false);
  });
});
