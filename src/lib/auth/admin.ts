import "server-only";

import { randomBytes, timingSafeEqual } from "crypto";
import { signAdminPayload } from "./edge";

export const ADMIN_SESSION_COOKIE = "admin_session";

const DEFAULT_ADMIN_PASSWORD = "admin123";

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
}

export async function createAdminSessionToken() {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      nonce: randomBytes(16).toString("hex"),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    })
  ).toString("base64url");

  return `${payload}.${await signAdminPayload(payload)}`;
}

export function isValidAdminPassword(password: string) {
  const expected = Buffer.from(getAdminPassword());
  const received = Buffer.from(password);

  if (expected.length !== received.length) return false;
  return timingSafeEqual(expected, received);
}
