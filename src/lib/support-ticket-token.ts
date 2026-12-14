import { createHmac, timingSafeEqual } from "node:crypto";

export const SUPPORT_TICKET_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

function getSigningSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required for support tickets");
  return secret;
}

function signTicketAccess(ticketId: string, expiresAt: number) {
  return createHmac("sha256", getSigningSecret())
    .update(`${ticketId}.${expiresAt}`)
    .digest("base64url");
}

export function createSupportTicketToken(ticketId: string, expiresAt: Date) {
  const expiry = Math.floor(expiresAt.getTime() / 1000);
  return `${ticketId}.${expiry}.${signTicketAccess(ticketId, expiry)}`;
}

export function parseSupportTicketToken(token: string) {
  if (token.length > 160) return null;
  const [ticketId, expiresAtValue, signature, ...rest] = token.split(".");
  const expiresAt = Number(expiresAtValue);
  if (
    rest.length > 0 ||
    !ticketId ||
    !/^[a-zA-Z0-9_-]{8,64}$/.test(ticketId) ||
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Math.floor(Date.now() / 1000) ||
    !signature ||
    !/^[A-Za-z0-9_-]{43}$/.test(signature)
  ) {
    return null;
  }

  const expected = signTicketAccess(ticketId, expiresAt);
  const expectedBuffer = Buffer.from(expected, "ascii");
  const receivedBuffer = Buffer.from(signature, "ascii");
  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    return null;
  }

  return { ticketId, expiresAt };
}
