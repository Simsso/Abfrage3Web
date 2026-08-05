import { createHash } from "node:crypto";

// Mirrors the legacy PHP app's password hashing exactly, so migrated
// accounts (database.class.php: `sha1($salt . $password)`, salt is a
// decimal-string integer from PHP's rand(0, 999999999)) keep working
// without rehashing at migration time.
export function hashLegacyPassword(salt: number, password: string): string {
  return createHash("sha1").update(String(salt) + password).digest("hex");
}

export function verifyLegacyPassword(
  salt: number,
  password: string,
  expectedHash: string,
): boolean {
  const actual = hashLegacyPassword(salt, password);
  // Lengths are fixed (40 hex chars) and never secret-dependent, so a
  // simple constant-time compare is enough here.
  if (actual.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) {
    diff |= actual.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}
