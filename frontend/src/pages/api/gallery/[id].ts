import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import { connectToMongoDB, GalleryPhotoModel } from "@/lib/mongodb";
import { cleanStr, isSafeMediaSrc, requireCoreAuth } from "@/lib/coreAuth";

const GALLERY_CATEGORIES = ["devfest", "workshops", "hackathons", "community"] as const;
const GALLERY_ASPECTS = ["aspect-[3/4]", "aspect-[4/3]", "aspect-[16/9]", "aspect-square"] as const;
const ACCENT_COLORS = ["blue", "red", "yellow", "green"] as const;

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
    console.error("MongoDB connection error in /api/gallery/[id]:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  const { id } = req.query;
  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid photo ID." });
  }

  if (req.method === "PATCH") {
    try {
      const updates: Record<string, unknown> = {};
      if (typeof req.body?.title === "string") {
        updates.title = cleanStr(req.body.title, 180);
      }
      if (typeof req.body?.subtitle === "string") {
        updates.subtitle = cleanStr(req.body.subtitle, 500);
      }
      if (typeof req.body?.date === "string") {
        updates.date = cleanStr(req.body.date, 40);
      }
      if (typeof req.body?.eventName === "string") {
        updates.eventName = cleanStr(req.body.eventName, 140);
      }
      if (GALLERY_CATEGORIES.includes(req.body?.category)) {
        updates.category = req.body.category;
      }
      if (GALLERY_ASPECTS.includes(req.body?.aspect)) {
        updates.aspect = req.body.aspect;
      }
      if (ACCENT_COLORS.includes(req.body?.accentColor)) {
        updates.accentColor = req.body.accentColor;
      }
      if (typeof req.body?.imageUrl === "string") {
        const url = cleanStr(req.body.imageUrl, 2048);
        if (!isSafeMediaSrc(url)) {
          return res.status(400).json({ error: "Invalid image URL." });
        }
        updates.imageUrl = url;
      }

      const updated = await GalleryPhotoModel.findByIdAndUpdate(id, updates, {
        new: true,
      }).lean();
      if (!updated) {
        return res.status(404).json({ error: "Photo not found." });
      }
      return res.status(200).json({ photo: updated });
    } catch (err) {
      console.error("Failed to update gallery photo:", err);
      return res.status(500).json({ error: "Failed to update gallery photo." });
    }
  }

  try {
    const deleted = await GalleryPhotoModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Photo not found." });
    }
    return res.status(200).json({ message: "Photo deleted.", id });
  } catch (err) {
    console.error("Failed to delete gallery photo:", err);
    return res.status(500).json({ error: "Failed to delete gallery photo." });
  }
}
