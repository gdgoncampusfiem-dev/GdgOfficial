import crypto from "crypto";
import type { NextApiRequest, NextApiResponse } from "next";

export interface TokenPayload {
  email: string;
  exp: number;
}

export const getAuthorizedEmails = (): string[] => {
  const raw = [process.env.EMAIL, process.env.CORE_EMAILS]
    .filter(Boolean)
    .join(",");
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
};

export const getTokenSecret = (): string => {
  return process.env.JWT_SECRET || process.env.EVENT_PASSWORD || "";
};

export const safeEqual = (a: string, b: string): boolean => {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

export const createCoreToken = (email: string): string => {
  const payload: TokenPayload = {
    email,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getTokenSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
};

export const verifyCoreToken = (token: string): TokenPayload | null => {
  const secret = getTokenSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [data, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64url");

  if (!safeEqual(signature, expectedSig)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8"),
    ) as TokenPayload;
    if (!payload.email || typeof payload.exp !== "number") return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
};

export const requireCoreAuth = (
  req: NextApiRequest,
  res: NextApiResponse,
): TokenPayload | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Core team authentication required." });
    return null;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  const payload = verifyCoreToken(token);
  if (!payload) {
    res
      .status(401)
      .json({ error: "Invalid or expired session. Please log in again." });
    return null;
  }

  return payload;
};

const decodeHtmlEntities = (str: string): string =>
  str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

export const extractDatePart = (raw?: string): string => {
  if (!raw || typeof raw !== "string") return "";
  const match = raw.match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : "";
};

export const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const scrapeEventMetadata = async (url: string) => {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; GDGBot/1.0; +https://gdg.community.dev)",
      },
    });

    if (!response.ok) {
      return {
        title: "Untitled Event",
        image: "",
        description: "",
        date: "",
      };
    }

    const html = await response.text();

    const getMeta = (property: string): string => {
      const re = new RegExp(
        `<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*)["']` +
          `|<meta[^>]*content=["']([^"']*)["'][^>]*property=["']${property}["']`,
        "i",
      );
      const match = html.match(re);
      return match ? decodeHtmlEntities(match[1] || match[2] || "") : "";
    };

    const title = getMeta("og:title") || "Untitled Event";
    const image = getMeta("og:image") || "";
    const description = getMeta("og:description") || "";

    let eventDate = "";
    const jsonLdMatches = html.matchAll(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    );
    for (const match of jsonLdMatches) {
      try {
        const parsed = JSON.parse(match[1].trim());
        const items = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of items) {
          if (item && item.startDate) {
            eventDate = eventDate || extractDatePart(item.startDate);
          }
        }
      } catch {
        // Ignore malformed JSON-LD blocks
      }
    }

    if (!eventDate) {
      const timeMatch = html.match(/<time[^>]*datetime=["']([^"']*)["']/i);
      if (timeMatch) {
        eventDate = extractDatePart(timeMatch[1]);
      }
    }

    return {
      title,
      image,
      description,
      date: eventDate,
    };
  } catch {
    return {
      title: "Untitled Event",
      image: "",
      description: "",
      date: "",
    };
  }
};
