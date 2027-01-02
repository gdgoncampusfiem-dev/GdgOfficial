import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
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
  if (req.method !== "PATCH" && req.method !== "DELETE") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = requireCoreAuth(req, res);
  if (!auth) return;

  try {
    await connectToMongoDB();
  } catch (err) {
    console.error("MongoDB connection error in /api/team/[id]:", err);
    return res.status(503).json({
      error: "Database unavailable. Check MongoDB connection and try again.",
    });
  }

  const { id } = req.query;
  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid member ID." });
  }

  if (req.method === "PATCH") {
    try {
      const updates: Record<string, unknown> = {};
      if (typeof req.body?.name === "string") {
        updates.name = cleanStr(req.body.name, 120);
      }
      if (TEAM_ROLES.includes(req.body?.role)) {
        updates.role = req.body.role;
      }
      if (typeof req.body?.intro === "string") {
        updates.intro = cleanStr(req.body.intro, 500);
      }
      if (ACCENT_COLORS.includes(req.body?.accentColor)) {
        updates.accentColor = req.body.accentColor;
      }
      if (typeof req.body?.imageUrl === "string") {
        const url = cleanStr(req.body.imageUrl, 2048);
        if (!isSafeMediaSrc(url)) {
          return res.status(400).json({ error: "Invalid portrait URL." });
        }
        updates.imageUrl = url;
      }
      for (const key of ["instagramUrl", "linkedinUrl", "githubUrl"] as const) {
        if (typeof req.body?.[key] === "string") {
          const val = cleanStr(req.body[key], 512);
          updates[key] = val && isValidHttpUrl(val) ? val : "";
        }
      }

      const updated = await TeamMemberModel.findByIdAndUpdate(id, updates, {
        new: true,
      }).lean();
      if (!updated) {
        return res.status(404).json({ error: "Member not found." });
      }
      return res.status(200).json({ member: updated });
    } catch (err) {
      console.error("Failed to update team member:", err);
      return res.status(500).json({ error: "Failed to update team member." });
    }
  }

  try {
    const deleted = await TeamMemberModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Member not found." });
    }
    return res.status(200).json({ message: "Member deleted.", id });
  } catch (err) {
    console.error("Failed to delete team member:", err);
    return res.status(500).json({ error: "Failed to delete team member." });
  }
}
