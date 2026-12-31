import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import { connectToMongoDB, EventModel } from "@/lib/mongodb";
import { extractDatePart, requireCoreAuth } from "@/lib/coreAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "PATCH") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = requireCoreAuth(req, res);
  if (!auth) return;

  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/events/[id]/status:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  try {
    const { id } = req.query;
    const { status, date: bodyDate } = req.body ?? {};

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid event ID." });
    }

    if (status !== "draft" && status !== "published") {
      return res
        .status(400)
        .json({ error: 'Status must be "draft" or "published".' });
    }

    const existing = await EventModel.findById(id).lean();
    if (!existing) {
      return res.status(404).json({ error: "Event not found." });
    }

    const providedDate =
      typeof bodyDate === "string" ? extractDatePart(bodyDate) : "";
    const finalDate = providedDate || existing.date;

    if (status === "published" && !finalDate) {
      return res.status(400).json({
        error: "Event happening date is required before publishing.",
      });
    }

    const updated = await EventModel.findByIdAndUpdate(
      id,
      { status, date: finalDate },
      { new: true },
    ).lean();

    return res.status(200).json({ event: updated });
  } catch (err) {
    console.error("Failed to update event status:", err);
    return res.status(500).json({ error: "Failed to update event status." });
  }
}
