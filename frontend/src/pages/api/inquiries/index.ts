import type { NextApiRequest, NextApiResponse } from "next";
import { connectToMongoDB, InquiryModel } from "@/lib/mongodb";
import {
  cleanStr,
  isValidHttpUrl,
  requireCoreAuth,
} from "@/lib/coreAuth";

const submitBuckets = new Map<string, { count: number; resetAt: number }>();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/inquiries:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  if (req.method === "POST") {
    const ip =
      String(req.headers["x-forwarded-for"] || "")
        .split(",")[0]
        .trim() ||
      req.socket?.remoteAddress ||
      "unknown";
    const now = Date.now();
    const bucket = submitBuckets.get(ip);
    if (bucket && bucket.resetAt > now && bucket.count >= 12) {
      return res
        .status(429)
        .json({ error: "Too many submissions. Please try again later." });
    }
    if (!bucket || bucket.resetAt <= now) {
      submitBuckets.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    } else {
      bucket.count += 1;
    }

    try {
      const organization = cleanStr(req.body?.organization, 160);
      const organizationType = cleanStr(req.body?.organizationType, 80);
      const email = cleanStr(req.body?.email, 254).toLowerCase();
      const phone = cleanStr(req.body?.phone, 40);
      const websiteRaw = cleanStr(req.body?.website, 512);
      const referenceId =
        cleanStr(req.body?.referenceId, 40) ||
        `GDG-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Date.now().toString().slice(-3)}`;

      if (!organization || !organizationType || !email || !phone) {
        return res.status(400).json({
          error: "Organization name, type, email, and phone are required.",
        });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res
          .status(400)
          .json({ error: "Please provide a valid organization email." });
      }

      let safeWebsite = "";
      if (websiteRaw) {
        const normalized = /^https?:\/\//i.test(websiteRaw)
          ? websiteRaw
          : `https://${websiteRaw}`;
        safeWebsite = isValidHttpUrl(normalized) ? normalized : "";
      }

      const created = await InquiryModel.create({
        organization,
        organizationType,
        email,
        phone,
        website: safeWebsite,
        referenceId,
        status: "NEW",
      });

      return res.status(201).json({ inquiry: created, referenceId });
    } catch (err) {
      console.error("Failed to create inquiry:", err);
      return res
        .status(500)
        .json({ error: "Failed to record partnership inquiry." });
    }
  }

  if (req.method === "GET") {
    const auth = requireCoreAuth(req, res);
    if (!auth) return;

    try {
      const inquiries = await InquiryModel.find()
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();
      res.setHeader("Cache-Control", "private, no-store");
      return res.status(200).json({ inquiries });
    } catch (err) {
      console.error("Failed to fetch inquiries:", err);
      return res
        .status(500)
        .json({ error: "Failed to load sponsor inquiries." });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
