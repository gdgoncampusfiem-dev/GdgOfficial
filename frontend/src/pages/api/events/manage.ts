import type { NextApiRequest, NextApiResponse } from "next";
import { connectToMongoDB, EventModel } from "@/lib/mongodb";
import { requireCoreAuth } from "@/lib/coreAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = requireCoreAuth(req, res);
  if (!auth) return;

  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/events/manage:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  try {
    const events = await EventModel.find().sort({ createdAt: -1 }).lean();
    const total = events.length;
    const drafts = events.filter((e) => e.status === "draft").length;
    const published = events.filter((e) => e.status === "published").length;

    res.setHeader("Cache-Control", "private, no-store");
    return res.status(200).json({
      events,
      stats: { total, drafts, published },
    });
  } catch (err) {
    console.error("Failed to fetch managed events:", err);
    return res.status(500).json({ error: "Failed to load events." });
  }
}
