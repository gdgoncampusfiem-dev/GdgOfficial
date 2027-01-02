import type { NextApiRequest, NextApiResponse } from "next";
import { connectToMongoDB, GalleryPhotoModel } from "@/lib/mongodb";
import { cleanStr, isSafeMediaSrc, requireCoreAuth } from "@/lib/coreAuth";

const GALLERY_CATEGORIES = ["devfest", "workshops", "hackathons", "community"] as const;
const GALLERY_ASPECTS = ["aspect-[3/4]", "aspect-[4/3]", "aspect-[16/9]", "aspect-square"] as const;
const ACCENT_COLORS = ["blue", "red", "yellow", "green"] as const;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/gallery:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  if (req.method === "GET") {
    try {
      const photos = await GalleryPhotoModel.find()
        .select("-addedBy -__v")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=60, stale-while-revalidate=300",
      );
      return res.status(200).json({ photos });
    } catch (err) {
      console.error("Failed to load gallery photos:", err);
      return res.status(500).json({ error: "Failed to load gallery photos." });
    }
  }

  if (req.method === "POST") {
    const auth = requireCoreAuth(req, res);
    if (!auth) return;

    try {
      const title = cleanStr(req.body?.title, 180);
      const subtitle = cleanStr(req.body?.subtitle, 500);
      const date = cleanStr(req.body?.date, 40);
      const eventName = cleanStr(req.body?.eventName, 140);
      const imageUrl = cleanStr(req.body?.imageUrl, 2048);
      const category = GALLERY_CATEGORIES.includes(req.body?.category)
        ? req.body.category
        : "community";
      const aspect = GALLERY_ASPECTS.includes(req.body?.aspect)
        ? req.body.aspect
        : "aspect-[4/3]";
      const accentColor = ACCENT_COLORS.includes(req.body?.accentColor)
        ? req.body.accentColor
        : "blue";

      if (!title || !isSafeMediaSrc(imageUrl)) {
        return res.status(400).json({
          error:
            "Photo title and a valid image URL or /images path are required.",
        });
      }

      const created = await GalleryPhotoModel.create({
        title,
        subtitle,
        date,
        category,
        imageUrl,
        aspect,
        accentColor,
        eventName,
        addedBy: auth.email || "",
      });

      return res.status(201).json({ photo: created });
    } catch (err) {
      console.error("Failed to add gallery photo:", err);
      return res.status(500).json({ error: "Failed to save gallery photo." });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
