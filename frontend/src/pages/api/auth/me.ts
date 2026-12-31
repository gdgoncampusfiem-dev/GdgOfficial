import type { NextApiRequest, NextApiResponse } from "next";
import { requireCoreAuth } from "@/lib/coreAuth";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const payload = requireCoreAuth(req, res);
  if (!payload) return;

  return res.status(200).json({ email: payload.email });
}
