import type { NextApiRequest, NextApiResponse } from "next";
import { connectToMongoDB, TeamMemberModel } from "@/lib/mongodb";
import {
  cleanStr,
  isSafeMediaSrc,
  isValidHttpUrl,
  requireCoreAuth,
} from "@/lib/coreAuth";

const TEAM_ROLES = [
  "Faculty Coordinator",
  "Organizer",
  "Tech",
  "Graphics",
  "PR & Outreach",
  "Event Management",
] as const;
const ACCENT_COLORS = ["blue", "red", "yellow", "green"] as const;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/team:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  if (req.method === "GET") {
    try {
      const members = await TeamMemberModel.find()
        .select("-addedBy -__v")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=60, stale-while-revalidate=300",
      );
      return res.status(200).json({ members });
    } catch (err) {
      console.error("Failed to load team members:", err);
      return res.status(500).json({ error: "Failed to load team roster." });
    }
  }

  if (req.method === "POST") {
    const auth = requireCoreAuth(req, res);
    if (!auth) return;

    try {
      const name = cleanStr(req.body?.name, 120);
      const role = TEAM_ROLES.includes(req.body?.role) ? req.body.role : "Tech";
      const imageUrl = cleanStr(req.body?.imageUrl, 2048);
      const instagramRaw = cleanStr(req.body?.instagramUrl, 512);
      const linkedinRaw = cleanStr(req.body?.linkedinUrl, 512);
      const githubRaw = cleanStr(req.body?.githubUrl, 512);
      const intro = cleanStr(req.body?.intro, 500);
      const accentColor = ACCENT_COLORS.includes(req.body?.accentColor)
        ? req.body.accentColor
        : "blue";

      if (!name || !isSafeMediaSrc(imageUrl)) {
        return res.status(400).json({
          error:
            "Member name and a valid portrait URL or /images path are required.",
        });
      }

      const created = await TeamMemberModel.create({
        name,
        role,
        imageUrl,
        instagramUrl:
          instagramRaw && isValidHttpUrl(instagramRaw) ? instagramRaw : "",
        linkedinUrl:
          linkedinRaw && isValidHttpUrl(linkedinRaw) ? linkedinRaw : "",
        githubUrl: githubRaw && isValidHttpUrl(githubRaw) ? githubRaw : "",
        intro,
        accentColor,
        addedBy: auth.email || "",
      });

      return res.status(201).json({ member: created });
    } catch (err) {
      console.error("Failed to create team member:", err);
      return res.status(500).json({ error: "Failed to save team member." });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
