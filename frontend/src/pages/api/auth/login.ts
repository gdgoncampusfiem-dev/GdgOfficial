import type { NextApiRequest, NextApiResponse } from "next";
import {
  clearLoginAttempts,
  consumeLoginAttempt,
  createCoreToken,
  getAuthorizedEmails,
  getClientIp,
  safeEqual,
} from "@/lib/coreAuth";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ip = getClientIp(req);
  const rate = consumeLoginAttempt(ip);
  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.retryAfterSec));
    return res.status(429).json({
      error: "Too many login attempts. Please wait a few minutes and try again.",
    });
  }

  const { email, password } = req.body ?? {};
  const sharedPassword = process.env.EVENT_PASSWORD;
  const authorizedEmails = getAuthorizedEmails();

  if (!sharedPassword || authorizedEmails.length === 0) {
    return res
      .status(500)
      .json({ error: "Server auth credentials are not configured." });
  }

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    email.length > 254 ||
    password.length > 256
  ) {
    return res
      .status(400)
      .json({ error: "Email and password are required." });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const isEmailAllowed = authorizedEmails.includes(normalizedEmail);
  const isPasswordValid = safeEqual(password, sharedPassword);

  if (!isEmailAllowed || !isPasswordValid) {
    return res
      .status(401)
      .json({ error: "Invalid core team email or password." });
  }

  clearLoginAttempts(ip);
  const token = createCoreToken(normalizedEmail);
  res.setHeader("Cache-Control", "private, no-store");
  return res.status(200).json({ token, email: normalizedEmail });
}
