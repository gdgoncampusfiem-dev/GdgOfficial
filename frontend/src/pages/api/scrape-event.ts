import type { NextApiRequest, NextApiResponse } from "next";
import {
  isSafePublicUrl,
  requireCoreAuth,
  scrapeEventMetadata,
} from "@/lib/coreAuth";

/**
 * POST /api/scrape-event
 * Requires Core Team auth and validates target URL against SSRF before fetching.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const auth = requireCoreAuth(req, res);
  if (!auth) return;

  const { url } = req.body ?? {};
  const trimmed = typeof url === "string" ? url.trim() : "";

  if (!trimmed || !(await isSafePublicUrl(trimmed))) {
    return res
      .status(400)
      .json({ error: "Please provide a valid public http(s) URL." });
  }

  try {
    const meta = await scrapeEventMetadata(trimmed);
    return res.status(200).json({ ...meta, url: trimmed });
  } catch {
    return res.status(500).json({ error: "Failed to inspect event URL." });
  }
}
