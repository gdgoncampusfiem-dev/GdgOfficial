import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import { connectToMongoDB, EventModel } from "@/lib/mongodb";
import {
  cleanStr,
  extractDatePart,
  isSafeMediaSrc,
  isSafePublicUrl,
  requireCoreAuth,
} from "@/lib/coreAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "DELETE" && req.method !== "PATCH") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = requireCoreAuth(req, res);
  if (!auth) return;

  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/events/[id]:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  const { id } = req.query;
  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid event ID." });
  }

  if (req.method === "PATCH") {
    try {
      const existing = await EventModel.findById(id).lean();
      if (!existing) {
        return res.status(404).json({ error: "Event not found." });
      }

      const { url, title, description, image, date, status } = req.body ?? {};
      const updates: Record<string, unknown> = {};

      if (typeof url === "string" && url.trim()) {
        const trimmedUrl = url.trim();
        if (!(await isSafePublicUrl(trimmedUrl))) {
          return res
            .status(400)
            .json({ error: "Please provide a valid public http(s) URL." });
        }
        updates.url = trimmedUrl;
      }
      if (typeof title === "string") {
        updates.title = cleanStr(title, 200) || "Untitled Event";
      }
      if (typeof description === "string") {
        updates.description = cleanStr(description, 1500);
      }
      if (typeof image === "string") {
        const trimmedImg = image.trim();
        if (trimmedImg && !isSafeMediaSrc(trimmedImg)) {
          return res.status(400).json({
            error: "Cover image must be a valid http(s) URL or /images path.",
          });
        }
        updates.image = trimmedImg;
      }
      if (typeof date === "string") {
        updates.date = extractDatePart(date) || cleanStr(date, 40);
      }
      if (status === "draft" || status === "published") {
        const nextDate =
          typeof updates.date === "string" ? updates.date : existing.date;
        if (status === "published" && !nextDate) {
          return res.status(400).json({
            error: "Event happening date is required before publishing.",
          });
        }
        updates.status = status;
      }

      const updated = await EventModel.findByIdAndUpdate(id, updates, {
        new: true,
      }).lean();
      return res.status(200).json({ event: updated });
    } catch (err: unknown) {
      const mongoErr = err as { code?: number };
      if (mongoErr?.code === 11000) {
        return res
          .status(409)
          .json({ error: "Another event already uses that URL." });
      }
      console.error("Failed to update event:", err);
      return res.status(500).json({ error: "Failed to update event." });
    }
  }

  try {
    const deleted = await EventModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Event not found." });
    }

    return res.status(200).json({ message: "Event deleted successfully.", id });
  } catch (err) {
    console.error("Failed to delete event:", err);
    return res.status(500).json({ error: "Failed to delete event." });
  }
}
