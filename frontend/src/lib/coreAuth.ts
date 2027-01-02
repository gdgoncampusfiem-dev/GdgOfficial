import crypto from "crypto";
import dns from "dns/promises";
import net from "net";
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

// ── Sliding-window brute-force protection for login ─────────────────────────

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;

const globalWithRateLimit = global as typeof globalThis & {
  __gdgLoginLimiter?: Map<string, RateLimitEntry>;
};

const loginLimiter =
  globalWithRateLimit.__gdgLoginLimiter || new Map<string, RateLimitEntry>();
globalWithRateLimit.__gdgLoginLimiter = loginLimiter;

export const getClientIp = (req: NextApiRequest): string => {
  const forwarded = req.headers["x-forwarded-for"];
  const first = Array.isArray(forwarded)
    ? forwarded[0]
    : forwarded?.split(",")[0];
  return (first || req.socket?.remoteAddress || "unknown").trim();
};

export const consumeLoginAttempt = (
  key: string,
): { allowed: boolean; retryAfterSec: number } => {
  const now = Date.now();
  if (loginLimiter.size > 1000) {
    for (const [k, v] of loginLimiter.entries()) {
      if (v.resetAt <= now) loginLimiter.delete(k);
    }
  }

  const entry = loginLimiter.get(key);
  if (!entry || entry.resetAt <= now) {
    loginLimiter.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= LOGIN_MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
};

export const clearLoginAttempts = (key: string): void => {
  loginLimiter.delete(key);
};

// ── SSRF & URL guards ───────────────────────────────────────────────────────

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
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      value.length <= 2048
    );
  } catch {
    return false;
  }
};

export const isSafeMediaSrc = (value: string): boolean => {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && trimmed.length <= 512) {
    return true;
  }
  return isValidHttpUrl(trimmed);
};

export const cleanStr = (val: unknown, maxLen = 500): string =>
  typeof val === "string" ? val.trim().slice(0, maxLen) : "";

const isPrivateOrReservedIp = (ip: string): boolean => {
  const normalized = ip.toLowerCase();
  if (normalized.startsWith("::ffff:")) {
    return isPrivateOrReservedIp(normalized.slice(7));
  }

  const ipVersion = net.isIP(normalized);
  if (ipVersion === 4) {
    const parts = normalized.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }

  if (ipVersion === 6) {
    if (
      normalized === "::" ||
      normalized === "::1" ||
      normalized.startsWith("fe80:") ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("ff")
    ) {
      return true;
    }
    return false;
  }

  return true;
};

export const isSafePublicUrl = async (value: string): Promise<boolean> => {
  if (!isValidHttpUrl(value)) return false;
  const parsed = new URL(value);
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");

  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return false;
  }

  if (net.isIP(host)) {
    return !isPrivateOrReservedIp(host);
  }

  try {
    const records = await dns.lookup(host, { all: true });
    if (records.length === 0) return false;
    return records.every((rec) => !isPrivateOrReservedIp(rec.address));
  } catch {
    return false;
  }
};

const MAX_SCRAPE_BYTES = 512 * 1024;

export const scrapeEventMetadata = async (url: string) => {
  const safe = await isSafePublicUrl(url);
  if (!safe) {
    return {
      title: "Untitled Event",
      image: "",
      description: "",
      date: "",
    };
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; GDGBot/1.0; +https://gdg.community.dev)",
      },
      redirect: "error",
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      return {
        title: "Untitled Event",
        image: "",
        description: "",
        date: "",
      };
    }

    const reader = response.body?.getReader();
    let html = "";
    if (reader) {
      const decoder = new TextDecoder();
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.byteLength;
        html += decoder.decode(value, { stream: true });
        if (received >= MAX_SCRAPE_BYTES) {
          await reader.cancel().catch(() => undefined);
          break;
        }
      }
    } else {
      html = (await response.text()).slice(0, MAX_SCRAPE_BYTES);
    }

    const getMeta = (property: string): string => {
      const re = new RegExp(
        `<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*)["']` +
          `|<meta[^>]*content=["']([^"']*)["'][^>]*property=["']${property}["']`,
        "i",
      );
      const match = html.match(re);
      return match ? decodeHtmlEntities(match[1] || match[2] || "") : "";
    };

    const rawTitle = getMeta("og:title") || "Untitled Event";
    const rawImage = getMeta("og:image") || "";
    const description = getMeta("og:description") || "";

    const image = isValidHttpUrl(rawImage) ? rawImage : "";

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
      title: rawTitle,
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
