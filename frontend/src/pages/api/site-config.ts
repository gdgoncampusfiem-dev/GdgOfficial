import type { NextApiRequest, NextApiResponse } from "next";
import { connectToMongoDB, SiteConfigModel } from "@/lib/mongodb";
import { cleanStr, requireCoreAuth } from "@/lib/coreAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/site-config:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  if (req.method === "GET") {
    try {
      const config = await SiteConfigModel.findOne({ key: "chapter" })
        .select("-updatedBy -__v")
        .lean();
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=60, stale-while-revalidate=300",
      );
      return res.status(200).json({
        stats: config?.stats || [],
        domains: config?.domains || [],
      });
    } catch (err) {
      console.error("Failed to load site config:", err);
      return res
        .status(500)
        .json({ error: "Failed to load site configuration." });
    }
  }

  if (req.method === "PUT") {
    const auth = requireCoreAuth(req, res);
    if (!auth) return;

    try {
      const updateDoc: Record<string, unknown> = {
        updatedBy: auth.email || "",
      };

      if (Array.isArray(req.body?.stats)) {
        updateDoc.stats = req.body.stats
          .slice(0, 8)
          .map((s: Record<string, unknown>) => ({
            key: cleanStr(s?.key, 40) || "metric",
            label: cleanStr(s?.label, 80),
            value: Math.max(0, Math.floor(Number(s?.value) || 0)),
            suffix: cleanStr(s?.suffix, 10),
            prefix: cleanStr(s?.prefix, 10),
            verificationNote: cleanStr(s?.verificationNote, 300),
          }))
          .filter((s: { label: string }) => Boolean(s.label));
      }

      if (Array.isArray(req.body?.domains)) {
        updateDoc.domains = req.body.domains
          .slice(0, 10)
          .map((d: Record<string, unknown>) => ({
            id: cleanStr(d?.id, 40),
            description: cleanStr(d?.description, 600),
            technologies: Array.isArray(d?.technologies)
              ? d.technologies
                  .slice(0, 12)
                  .map((t) => cleanStr(t, 50))
                  .filter(Boolean)
              : [],
          }))
          .filter((d: { id: string }) => Boolean(d.id));
      }

      const updated = await SiteConfigModel.findOneAndUpdate(
        { key: "chapter" },
        { $set: updateDoc },
        { new: true, upsert: true },
      )
        .select("-updatedBy -__v")
        .lean();

      return res.status(200).json({
        stats: updated?.stats || [],
        domains: updated?.domains || [],
      });
    } catch (err) {
      console.error("Failed to update site config:", err);
      return res
        .status(500)
        .json({ error: "Failed to update site configuration." });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
