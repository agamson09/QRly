import { randomBytes } from "crypto";

const ALPHABET = "abcdefghijkmnopqrstuvwxyz23456789";

/** Short, URL-safe, unambiguous slug (no l/1/o/0). */
export function generateSlug(length = 8) {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}
