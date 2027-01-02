import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import { connectToMongoDB, InquiryModel, InquiryStatus } from "@/lib/mongodb";
import { cleanStr, requireCoreAuth } from "@/lib/coreAuth";

const INQUIRY_STATUSES: InquiryStatus[] = [
  "NEW",
  "UNDER_REVIEW",
  "CONTACTED",
  "CONFIRMED",
  "DECLINED",
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "PATCH" && req.method !== "DELETE") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = requireCoreAuth(req, res);
  if (!auth) return;

  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/inquiries/[id]:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  const { id } = req.query;
  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid inquiry ID." });
  }

  if (req.method === "PATCH") {
    try {
      const updates: Record<string, unknown> = {};
      if (typeof req.body?.status === "string") {
        if (!INQUIRY_STATUSES.includes(req.body.status as InquiryStatus)) {
          return res.status(400).json({ error: "Invalid inquiry status." });
        }
        updates.status = req.body.status;
      }
      if (typeof req.body?.internalNote === "string") {
        updates.internalNote = cleanStr(req.body.internalNote, 1000);
      }

      const updated = await InquiryModel.findByIdAndUpdate(id, updates, {
        new: true,
      }).lean();
      if (!updated) {
        return res.status(404).json({ error: "Inquiry not found." });
      }
      return res.status(200).json({ inquiry: updated });
    } catch (err) {
      console.error("Failed to update inquiry:", err);
      return res.status(500).json({ error: "Failed to update inquiry." });
    }
  }

  try {
    const deleted = await InquiryModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Inquiry not found." });
    }
    return res.status(200).json({ message: "Inquiry deleted.", id });
  } catch (err) {
    console.error("Failed to delete inquiry:", err);
    return res.status(500).json({ error: "Failed to delete inquiry." });
  }
}
