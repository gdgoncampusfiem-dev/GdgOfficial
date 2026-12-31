import type { NextApiRequest, NextApiResponse } from "next";
import {
  createCoreToken,
  getAuthorizedEmails,
  safeEqual,
} from "@/lib/coreAuth";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, password } = req.body ?? {};
  const sharedPassword = process.env.EVENT_PASSWORD;
  const authorizedEmails = getAuthorizedEmails();

  if (!sharedPassword || authorizedEmails.length === 0) {
    return res
      .status(500)
      .json({ error: "Server auth credentials are not configured." });
  }

  if (typeof email !== "string" || typeof password !== "string") {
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

  const token = createCoreToken(normalizedEmail);
  return res.status(200).json({ token, email: normalizedEmail });
}
