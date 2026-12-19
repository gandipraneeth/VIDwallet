import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

// Password hashing with scrypt (node:crypto). Stored format:
//   scrypt:<N>:<r>:<p>:<salt base64>:<hash base64>
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return [
    "scrypt",
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    salt.toString("base64"),
    hash.toString("base64"),
  ].join(":");
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = parts;
  try {
    const expected = Buffer.from(hashB64, "base64");
    const actual = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/**
 * Resolve the demo seed password.
 *
 * - If SEED_DEMO_PASSWORD is set, use it.
 * - In production, seeding without SEED_DEMO_PASSWORD is refused.
 * - Otherwise (development/demo), generate a one-time random password and
 *   print it once at seed time so the demo login is knowable locally.
 *
 * Only the scrypt hash is ever stored.
 */
export function resolveSeedPasswordHash(options: { refuseInProduction: boolean }): string {
  const fromEnv = process.env.SEED_DEMO_PASSWORD;
  if (fromEnv) {
    return hashPassword(fromEnv);
  }
  if (process.env.NODE_ENV === "production" && options.refuseInProduction) {
    throw new Error(
      "Refusing to seed in production without SEED_DEMO_PASSWORD set. " +
        "Set SEED_DEMO_PASSWORD in the environment (see .env.example) and retry.",
    );
  }
  const generated = randomBytes(12).toString("base64url");
  if (process.env.NODE_ENV !== "production") {
    console.log(
      `[seed] SEED_DEMO_PASSWORD not set — generated a one-time demo password for this seed: ${generated}`,
    );
  }
  return hashPassword(generated);
}
