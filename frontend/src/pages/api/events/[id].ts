import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import { connectToMongoDB, EventModel } from "@/lib/mongodb";
import { requireCoreAuth } from "@/lib/coreAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "DELETE") {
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

  try {
    const { id } = req.query;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid event ID." });
    }

    const deleted = await EventModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Event not found." });
    }

    return res
      .status(200)
      .json({ message: "Event deleted successfully.", id });
  } catch (err) {
    console.error("Failed to delete event:", err);
    return res.status(500).json({ error: "Failed to delete event." });
  }
}
