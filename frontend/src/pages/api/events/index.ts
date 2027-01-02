import type { NextApiRequest, NextApiResponse } from "next";
import { connectToMongoDB, EventModel } from "@/lib/mongodb";
import {
  cleanStr,
  extractDatePart,
  isSafeMediaSrc,
  isSafePublicUrl,
  requireCoreAuth,
  scrapeEventMetadata,
} from "@/lib/coreAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/events:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  if (req.method === "GET") {
    try {
      const rawLimit = Number(req.query.limit);
      const rawPage = Number(req.query.page);
      const limit =
        Number.isFinite(rawLimit) && rawLimit > 0
          ? Math.min(100, Math.floor(rawLimit))
          : 50;
      const page =
        Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

      const events = await EventModel.find({ status: "published" })
        .select("-addedBy -__v")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=60, stale-while-revalidate=300",
      );
      return res.status(200).json({ events });
    } catch (err) {
      console.error("Failed to fetch published events:", err);
      return res
        .status(500)
        .json({ error: "Failed to load published events." });
    }
  }

  if (req.method === "POST") {
    const auth = requireCoreAuth(req, res);
    if (!auth) return;

    try {
      const {
        url,
        status,
        date: bodyDate,
        title: bodyTitle,
        description: bodyDescription,
        image: bodyImage,
      } = req.body ?? {};
      const trimmedUrl = typeof url === "string" ? url.trim() : "";

      if (!trimmedUrl || !(await isSafePublicUrl(trimmedUrl))) {
        return res
          .status(400)
          .json({ error: "Please enter a valid public http(s) event URL." });
      }

      const eventStatus: "draft" | "published" =
        status === "published" ? "published" : "draft";

      const providedDate =
        typeof bodyDate === "string" ? extractDatePart(bodyDate) : "";

      if (eventStatus === "published" && !providedDate) {
        return res
          .status(400)
          .json({ error: "Event happening date is required when publishing." });
      }

      const existing = await EventModel.findOne({ url: trimmedUrl }).lean();
      if (existing) {
        return res
          .status(409)
          .json({ error: "This event URL has already been added." });
      }

      const customTitle = cleanStr(bodyTitle, 200);
      const meta = customTitle
        ? { title: "Untitled Event", image: "", description: "", date: "" }
        : await scrapeEventMetadata(trimmedUrl);

      const customImage = cleanStr(bodyImage, 2048);
      const finalImage =
        customImage && isSafeMediaSrc(customImage) ? customImage : meta.image;
      const finalDate = providedDate || meta.date;

      const created = await EventModel.create({
        url: trimmedUrl,
        title: customTitle || meta.title,
        description: cleanStr(bodyDescription, 1500) || meta.description,
        image: finalImage,
        date: finalDate,
        status: eventStatus,
        addedBy: auth.email || "",
      });

      return res.status(201).json({ event: created });
    } catch (err: unknown) {
      const mongoErr = err as { code?: number };
      if (mongoErr?.code === 11000) {
        return res
          .status(409)
          .json({ error: "This event URL has already been added." });
      }
      console.error("Failed to create event:", err);
      return res.status(500).json({ error: "Failed to save event." });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
