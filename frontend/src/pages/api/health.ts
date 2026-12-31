import type { NextApiRequest, NextApiResponse } from "next";
import mongoose from "mongoose";
import { connectToMongoDB } from "@/lib/mongodb";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    await connectToMongoDB();
    return res.status(200).json({
      status: "ok",
      message: "GDG FIEM API is running",
      database: "mongodb",
      dbConnected: mongoose.connection.readyState === 1,
    });
  } catch (err) {
    console.error("Health check MongoDB error:", err);
    return res.status(503).json({
      status: "error",
      message: "Database unavailable. Check MongoDB Atlas connection and whitelist.",
      database: "mongodb",
      dbConnected: false,
    });
  }
}
