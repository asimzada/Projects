import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_DURATION = 8 * 60 * 60;

export function passwordsMatch(submittedPassword, expectedPassword) {
  const submitted = Buffer.from(submittedPassword);
  const expected = Buffer.from(expectedPassword);

  return (
    submitted.length === expected.length &&
    timingSafeEqual(submitted, expected)
  );
}

export function createSessionToken(secret) {
  const expiry = Math.floor(Date.now() / 1000) + SESSION_DURATION;
  const signature = createHmac("sha256", secret)
    .update(String(expiry))
    .digest("hex");

  return `${expiry}.${signature}`;
}

export function isValidSessionToken(token, secret) {
  if (!secret || typeof token !== "string") return false;

  const [expiryText, receivedSignature, extra] = token.split(".");

  if (!expiryText || !receivedSignature || extra) return false;
  if (!/^[a-f0-9]{64}$/i.test(receivedSignature)) return false;

  const expiry = Number(expiryText);

  if (!Number.isSafeInteger(expiry)) return false;
  if (expiry <= Math.floor(Date.now() / 1000)) return false;

  const expectedSignature = createHmac("sha256", secret)
    .update(String(expiry))
    .digest("hex");
  const received = Buffer.from(receivedSignature, "hex");
  const expected = Buffer.from(expectedSignature, "hex");

  return (
    received.length === expected.length &&
    timingSafeEqual(received, expected)
  );
}
