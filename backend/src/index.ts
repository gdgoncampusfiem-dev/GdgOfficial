import crypto from 'crypto';
import dns from 'dns/promises';
import net from 'net';
import express, { Express, NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import EventModel from '../models/events';
import InquiryModel from '../models/inquiry';
import GalleryPhotoModel from '../models/galleryPhoto';
import TeamMemberModel from '../models/teamMember';
import SiteConfigModel from '../models/siteConfig';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 8080;

app.disable('x-powered-by');
app.set('trust proxy', 1);

const DEFAULT_CORS_ORIGINS = [
  'https://gdgocfiem.vercel.app',
  'http://localhost:3000',
];

const configuredOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([...DEFAULT_CORS_ORIGINS, ...configuredOrigins])
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '64kb' }));

// ── MongoDB connection helper (auto-connect & retry) ─────────────────────────

let connectionPromise: Promise<typeof mongoose> | null = null;

const connectToDatabase = async (): Promise<typeof mongoose> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set in backend/.env');
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(mongoUri, {
        dbName: process.env.MONGODB_DB_NAME || 'gdg_fiem',
        maxPoolSize: 10,
        minPoolSize: 1,
        connectTimeoutMS: 8000,
        socketTimeoutMS: 15000,
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        console.log('✅ Connected to MongoDB');
        return conn;
      })
      .catch((err) => {
        connectionPromise = null;
        console.error('❌ MongoDB connection error:', err);
        throw err;
      });
  }

  return connectionPromise;
};

const ensureDb = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await connectToDatabase();
    next();
  } catch {
    res.status(503).json({
      error: 'Database unavailable. Check MongoDB connection and try again.',
    });
  }
};

// ── Auth helpers (Email + shared password from backend/.env) ─────────────────

const getAuthorizedEmails = (): string[] => {
  const raw = [process.env.EMAIL, process.env.CORE_EMAILS]
    .filter(Boolean)
    .join(',');
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
};

const getTokenSecret = (): string => {
  return process.env.JWT_SECRET || process.env.EVENT_PASSWORD || '';
};

const safeEqual = (a: string, b: string): boolean => {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

interface TokenPayload {
  email: string;
  exp: number;
}

const createToken = (email: string): string => {
  const payload: TokenPayload = {
    email,
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getTokenSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${signature}`;
};

const verifyToken = (token: string): TokenPayload | null => {
  const secret = getTokenSecret();
  if (!secret) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [data, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('base64url');

  if (!safeEqual(signature, expectedSig)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(data, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!payload.email || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
};

interface AuthenticatedRequest extends Request {
  coreEmail?: string;
}

const requireCoreAuth = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Core team authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
    return;
  }

  req.coreEmail = payload.email;
  next();
};

// ── Metadata scraper ─────────────────────────────────────────────────────────

const decodeHtmlEntities = (str: string): string =>
  str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const extractDatePart = (raw?: string): string => {
  if (!raw || typeof raw !== 'string') return '';
  const match = raw.match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : '';
};

const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      value.length <= 2048
    );
  } catch {
    return false;
  }
};

const isSafeMediaSrc = (value: string): boolean => {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && trimmed.length <= 512) {
    return true;
  }
  return isValidHttpUrl(trimmed);
};

const cleanStr = (val: unknown, maxLen = 500): string =>
  typeof val === 'string' ? val.trim().slice(0, maxLen) : '';

const isPrivateOrReservedIp = (ip: string): boolean => {
  const normalized = ip.toLowerCase();
  if (normalized.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(normalized.slice(7));
  }

  const ipVersion = net.isIP(normalized);
  if (ipVersion === 4) {
    const parts = normalized.split('.').map(Number);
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
    return (
      normalized === '::' ||
      normalized === '::1' ||
      normalized.startsWith('fe80:') ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('ff')
    );
  }

  return true;
};

const isSafePublicUrl = async (value: string): Promise<boolean> => {
  if (!isValidHttpUrl(value)) return false;
  const parsed = new URL(value);
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');

  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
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

const scrapeEventMetadata = async (url: string) => {
  if (!(await isSafePublicUrl(url))) {
    return {
      title: 'Untitled Event',
      image: '',
      description: '',
      date: '',
    };
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; GDGBot/1.0; +https://gdg.community.dev)',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      return {
        title: 'Untitled Event',
        image: '',
        description: '',
        date: '',
      };
    }

    const html = (await response.text()).slice(0, MAX_SCRAPE_BYTES);

    const getMeta = (property: string): string => {
      const re = new RegExp(
        `<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*)["']` +
          `|<meta[^>]*content=["']([^"']*)["'][^>]*property=["']${property}["']`,
        'i'
      );
      const match = html.match(re);
      return match ? decodeHtmlEntities(match[1] || match[2] || '') : '';
    };

    const title = getMeta('og:title') || 'Untitled Event';
    const rawImage = getMeta('og:image') || '';
    const image = isValidHttpUrl(rawImage) ? rawImage : '';
    const description = getMeta('og:description') || '';

    // 1. Try JSON-LD Event schema (startDate)
    let eventDate = '';
    const jsonLdMatches = html.matchAll(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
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

    // 2. Fallback to <time datetime="..."> tag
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
      title: 'Untitled Event',
      image: '',
      description: '',
      date: '',
    };
  }
};

// ── Login rate limiter ──────────────────────────────────────────────────────

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

// ── Routes ───────────────────────────────────────────────────────────────────

app.get(['/', '/api/health'], (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: 'GDG FIEM API is running',
    database: 'mongodb',
    dbConnected: mongoose.connection.readyState === 1,
  });
});

// Core member login (no public registration)
app.post('/api/auth/login', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  if (loginAttempts.size > 1000) {
    for (const [k, v] of loginAttempts.entries()) {
      if (v.resetAt <= now) loginAttempts.delete(k);
    }
  }
  const entry = loginAttempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= LOGIN_MAX_ATTEMPTS) {
    const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    res.status(429).json({
      error: 'Too many login attempts. Please wait a few minutes and try again.',
    });
    return;
  }
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }

  const { email, password } = req.body ?? {};
  const sharedPassword = process.env.EVENT_PASSWORD;
  const authorizedEmails = getAuthorizedEmails();

  if (!sharedPassword || authorizedEmails.length === 0) {
    res.status(500).json({ error: 'Server auth credentials are not configured.' });
    return;
  }

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    email.length > 254 ||
    password.length > 256
  ) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const isEmailAllowed = authorizedEmails.includes(normalizedEmail);
  const isPasswordValid = safeEqual(password, sharedPassword);

  if (!isEmailAllowed || !isPasswordValid) {
    res.status(401).json({ error: 'Invalid core team email or password.' });
    return;
  }

  loginAttempts.delete(ip);
  const token = createToken(normalizedEmail);
  res.setHeader('Cache-Control', 'private, no-store');
  res.json({ token, email: normalizedEmail });
});

// Verify active session
app.get('/api/auth/me', requireCoreAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({ email: req.coreEmail });
});

// Public: view published events only
app.get('/api/events', ensureDb, async (req: Request, res: Response) => {
  try {
    const rawLimit = Number(req.query.limit);
    const rawPage = Number(req.query.page);
    const limit =
      Number.isFinite(rawLimit) && rawLimit > 0
        ? Math.min(100, Math.floor(rawLimit))
        : 50;
    const page =
      Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

    const events = await EventModel.find({ status: 'published' })
      .select('-addedBy -__v')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.json({ events });
  } catch (err) {
    console.error('Failed to fetch published events:', err);
    res.status(500).json({ error: 'Failed to load published events.' });
  }
});

// Core Team: view all events (drafts + published) with counts
app.get('/api/events/manage', ensureDb, requireCoreAuth, async (_req: Request, res: Response) => {
  try {
    const events = await EventModel.find().sort({ createdAt: -1 }).lean();
    const total = events.length;
    const drafts = events.filter((e) => e.status === 'draft').length;
    const published = events.filter((e) => e.status === 'published').length;

    res.setHeader('Cache-Control', 'private, no-store');
    res.json({
      events,
      stats: { total, drafts, published },
    });
  } catch (err) {
    console.error('Failed to fetch managed events:', err);
    res.status(500).json({ error: 'Failed to load events.' });
  }
});

// Core Team: scrape event metadata from a public URL without saving yet
app.post('/api/scrape-event', requireCoreAuth, async (req: Request, res: Response) => {
  const rawUrl = cleanStr(req.body?.url, 2048);
  if (!rawUrl || !(await isSafePublicUrl(rawUrl))) {
    res.status(400).json({ error: 'Please provide a valid public http(s) URL.' });
    return;
  }
  const meta = await scrapeEventMetadata(rawUrl);
  res.json(meta);
});

// Core Team: add event URL (draft or published, with optional manual overrides)
app.post('/api/events', ensureDb, requireCoreAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      url,
      status,
      date: bodyDate,
      title: bodyTitle,
      description: bodyDescription,
      image: bodyImage,
    } = req.body ?? {};
    const trimmedUrl = typeof url === 'string' ? url.trim() : '';

    if (!trimmedUrl || !(await isSafePublicUrl(trimmedUrl))) {
      res.status(400).json({ error: 'Please enter a valid public http(s) event URL.' });
      return;
    }

    const eventStatus: 'draft' | 'published' =
      status === 'published' ? 'published' : 'draft';

    const providedDate =
      typeof bodyDate === 'string' ? extractDatePart(bodyDate) : '';

    if (eventStatus === 'published' && !providedDate) {
      res.status(400).json({ error: 'Event happening date is required when publishing.' });
      return;
    }

    const existing = await EventModel.findOne({ url: trimmedUrl }).lean();
    if (existing) {
      res.status(409).json({ error: 'This event URL has already been added.' });
      return;
    }

    const needsScrape = !cleanStr(bodyTitle, 200);
    const meta = needsScrape
      ? await scrapeEventMetadata(trimmedUrl)
      : { title: 'Untitled Event', image: '', description: '', date: '' };

    const customImage = cleanStr(bodyImage, 2048);
    const finalImage =
      customImage && isSafeMediaSrc(customImage) ? customImage : meta.image;
    const finalDate = providedDate || meta.date;

    const created = await EventModel.create({
      url: trimmedUrl,
      title: cleanStr(bodyTitle, 200) || meta.title,
      description: cleanStr(bodyDescription, 1500) || meta.description,
      image: finalImage,
      date: finalDate,
      status: eventStatus,
      addedBy: req.coreEmail || '',
    });

    res.status(201).json({ event: created });
  } catch (err: unknown) {
    const mongoErr = err as { code?: number };
    if (mongoErr?.code === 11000) {
      res.status(409).json({ error: 'This event URL has already been added.' });
      return;
    }
    console.error('Failed to create event:', err);
    res.status(500).json({ error: 'Failed to save event.' });
  }
});

// Core Team: update event fields cleanly
app.patch('/api/events/:id', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid event ID.' });
      return;
    }

    const existing = await EventModel.findById(id).lean();
    if (!existing) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }

    const { url, title, description, image, date, status } = req.body ?? {};
    const updates: Record<string, unknown> = {};

    if (typeof url === 'string' && url.trim()) {
      const trimmedUrl = url.trim();
      if (!(await isSafePublicUrl(trimmedUrl))) {
        res.status(400).json({ error: 'Please provide a valid public http(s) URL.' });
        return;
      }
      updates.url = trimmedUrl;
    }
    if (typeof title === 'string') updates.title = cleanStr(title, 200) || 'Untitled Event';
    if (typeof description === 'string') updates.description = cleanStr(description, 1500);
    if (typeof image === 'string') {
      const trimmedImg = image.trim();
      if (trimmedImg && !isSafeMediaSrc(trimmedImg)) {
        res.status(400).json({ error: 'Cover image must be a valid http(s) URL or local /images path.' });
        return;
      }
      updates.image = trimmedImg;
    }
    if (typeof date === 'string') {
      updates.date = extractDatePart(date) || cleanStr(date, 40);
    }
    if (status === 'draft' || status === 'published') {
      const nextDate = typeof updates.date === 'string' ? updates.date : existing.date;
      if (status === 'published' && !nextDate) {
        res.status(400).json({ error: 'Event happening date is required before publishing.' });
        return;
      }
      updates.status = status;
    }

    const updated = await EventModel.findByIdAndUpdate(id, updates, { new: true }).lean();
    res.json({ event: updated });
  } catch (err: unknown) {
    const mongoErr = err as { code?: number };
    if (mongoErr?.code === 11000) {
      res.status(409).json({ error: 'Another event already uses that URL.' });
      return;
    }
    console.error('Failed to update event:', err);
    res.status(500).json({ error: 'Failed to update event.' });
  }
});

// Core Team: publish or move back to draft
app.patch('/api/events/:id/status', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, date: bodyDate } = req.body ?? {};

    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid event ID.' });
      return;
    }

    if (status !== 'draft' && status !== 'published') {
      res.status(400).json({ error: 'Status must be "draft" or "published".' });
      return;
    }

    const existing = await EventModel.findById(id).lean();
    if (!existing) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }

    const providedDate =
      typeof bodyDate === 'string' ? extractDatePart(bodyDate) : '';
    const finalDate = providedDate || existing.date;

    if (status === 'published' && !finalDate) {
      res.status(400).json({ error: 'Event happening date is required before publishing.' });
      return;
    }

    const updated = await EventModel.findByIdAndUpdate(
      id,
      { status, date: finalDate },
      { new: true }
    ).lean();

    res.json({ event: updated });
  } catch (err) {
    console.error('Failed to update event status:', err);
    res.status(500).json({ error: 'Failed to update event status.' });
  }
});

// Core Team: delete event
app.delete('/api/events/:id', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid event ID.' });
      return;
    }

    const deleted = await EventModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }

    res.json({ message: 'Event deleted successfully.', id });
  } catch (err) {
    console.error('Failed to delete event:', err);
    res.status(500).json({ error: 'Failed to delete event.' });
  }
});

// ── Sponsor Inquiries (Public submit -> Core Team manage) ────────────────────

const INQUIRY_STATUSES = ['NEW', 'UNDER_REVIEW', 'CONTACTED', 'CONFIRMED', 'DECLINED'] as const;
const inquirySubmitAttempts = new Map<string, { count: number; resetAt: number }>();

app.post('/api/inquiries', ensureDb, async (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const entry = inquirySubmitAttempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= 12) {
    res.status(429).json({ error: 'Too many submissions. Please try again later.' });
    return;
  }
  if (!entry || entry.resetAt <= now) {
    inquirySubmitAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }

  try {
    const organization = cleanStr(req.body?.organization, 160);
    const organizationType = cleanStr(req.body?.organizationType, 80);
    const email = cleanStr(req.body?.email, 254).toLowerCase();
    const phone = cleanStr(req.body?.phone, 40);
    const websiteRaw = cleanStr(req.body?.website, 512);
    const referenceId =
      cleanStr(req.body?.referenceId, 40) ||
      `GDG-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Date.now().toString().slice(-3)}`;

    if (!organization || !organizationType || !email || !phone) {
      res.status(400).json({ error: 'Organization name, type, email, and phone are required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid organization email.' });
      return;
    }
    let safeWebsite = '';
    if (websiteRaw) {
      const normalized = /^https?:\/\//i.test(websiteRaw) ? websiteRaw : `https://${websiteRaw}`;
      safeWebsite = isValidHttpUrl(normalized) ? normalized : '';
    }

    const created = await InquiryModel.create({
      organization,
      organizationType,
      email,
      phone,
      website: safeWebsite,
      referenceId,
      status: 'NEW',
    });

    res.status(201).json({ inquiry: created, referenceId });
  } catch (err) {
    console.error('Failed to save inquiry:', err);
    res.status(500).json({ error: 'Failed to record partnership inquiry.' });
  }
});

app.get('/api/inquiries', ensureDb, requireCoreAuth, async (_req: Request, res: Response) => {
  try {
    const inquiries = await InquiryModel.find().sort({ createdAt: -1 }).limit(200).lean();
    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ inquiries });
  } catch (err) {
    console.error('Failed to fetch inquiries:', err);
    res.status(500).json({ error: 'Failed to load sponsor inquiries.' });
  }
});

app.patch('/api/inquiries/:id', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }

    const updates: Record<string, unknown> = {};
    const status = req.body?.status;
    if (typeof status === 'string') {
      if (!INQUIRY_STATUSES.includes(status as (typeof INQUIRY_STATUSES)[number])) {
        res.status(400).json({ error: 'Invalid inquiry status.' });
        return;
      }
      updates.status = status;
    }
    if (typeof req.body?.internalNote === 'string') {
      updates.internalNote = cleanStr(req.body.internalNote, 1000);
    }

    const updated = await InquiryModel.findByIdAndUpdate(id, updates, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ inquiry: updated });
  } catch (err) {
    console.error('Failed to update inquiry:', err);
    res.status(500).json({ error: 'Failed to update inquiry.' });
  }
});

app.delete('/api/inquiries/:id', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    const deleted = await InquiryModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    res.json({ message: 'Inquiry deleted.', id });
  } catch (err) {
    console.error('Failed to delete inquiry:', err);
    res.status(500).json({ error: 'Failed to delete inquiry.' });
  }
});

// ── Live Gallery Photos ──────────────────────────────────────────────────────

const GALLERY_CATEGORIES = ['devfest', 'workshops', 'hackathons', 'community'] as const;
const GALLERY_ASPECTS = ['aspect-[3/4]', 'aspect-[4/3]', 'aspect-[16/9]', 'aspect-square'] as const;
const ACCENT_COLORS = ['blue', 'red', 'yellow', 'green'] as const;

app.get('/api/gallery', ensureDb, async (_req: Request, res: Response) => {
  try {
    const photos = await GalleryPhotoModel.find()
      .select('-addedBy -__v')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.json({ photos });
  } catch (err) {
    console.error('Failed to load gallery photos:', err);
    res.status(500).json({ error: 'Failed to load gallery photos.' });
  }
});

app.post('/api/gallery', ensureDb, requireCoreAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const title = cleanStr(req.body?.title, 180);
    const subtitle = cleanStr(req.body?.subtitle, 500);
    const date = cleanStr(req.body?.date, 40);
    const eventName = cleanStr(req.body?.eventName, 140);
    const imageUrl = cleanStr(req.body?.imageUrl, 2048);
    const category = GALLERY_CATEGORIES.includes(req.body?.category)
      ? req.body.category
      : 'community';
    const aspect = GALLERY_ASPECTS.includes(req.body?.aspect)
      ? req.body.aspect
      : 'aspect-[4/3]';
    const accentColor = ACCENT_COLORS.includes(req.body?.accentColor)
      ? req.body.accentColor
      : 'blue';

    if (!title || !isSafeMediaSrc(imageUrl)) {
      res.status(400).json({ error: 'Photo title and a valid image URL or /images path are required.' });
      return;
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
      addedBy: req.coreEmail || '',
    });

    res.status(201).json({ photo: created });
  } catch (err) {
    console.error('Failed to add gallery photo:', err);
    res.status(500).json({ error: 'Failed to save gallery photo.' });
  }
});

app.patch('/api/gallery/:id', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid photo ID.' });
      return;
    }
    const updates: Record<string, unknown> = {};
    if (typeof req.body?.title === 'string') updates.title = cleanStr(req.body.title, 180);
    if (typeof req.body?.subtitle === 'string') updates.subtitle = cleanStr(req.body.subtitle, 500);
    if (typeof req.body?.date === 'string') updates.date = cleanStr(req.body.date, 40);
    if (typeof req.body?.eventName === 'string') updates.eventName = cleanStr(req.body.eventName, 140);
    if (GALLERY_CATEGORIES.includes(req.body?.category)) updates.category = req.body.category;
    if (GALLERY_ASPECTS.includes(req.body?.aspect)) updates.aspect = req.body.aspect;
    if (ACCENT_COLORS.includes(req.body?.accentColor)) updates.accentColor = req.body.accentColor;
    if (typeof req.body?.imageUrl === 'string') {
      const url = cleanStr(req.body.imageUrl, 2048);
      if (!isSafeMediaSrc(url)) {
        res.status(400).json({ error: 'Invalid image URL.' });
        return;
      }
      updates.imageUrl = url;
    }

    const updated = await GalleryPhotoModel.findByIdAndUpdate(id, updates, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    res.json({ photo: updated });
  } catch (err) {
    console.error('Failed to update gallery photo:', err);
    res.status(500).json({ error: 'Failed to update gallery photo.' });
  }
});

app.delete('/api/gallery/:id', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid photo ID.' });
      return;
    }
    const deleted = await GalleryPhotoModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    res.json({ message: 'Photo deleted.', id });
  } catch (err) {
    console.error('Failed to delete gallery photo:', err);
    res.status(500).json({ error: 'Failed to delete gallery photo.' });
  }
});

// ── Live Team Roster ─────────────────────────────────────────────────────────

const TEAM_ROLES = [
  'Faculty Coordinator',
  'Organizer',
  'Tech',
  'Graphics',
  'PR & Outreach',
  'Event Management',
] as const;

app.get('/api/team', ensureDb, async (_req: Request, res: Response) => {
  try {
    const members = await TeamMemberModel.find()
      .select('-addedBy -__v')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.json({ members });
  } catch (err) {
    console.error('Failed to load team members:', err);
    res.status(500).json({ error: 'Failed to load team roster.' });
  }
});

app.post('/api/team', ensureDb, requireCoreAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const name = cleanStr(req.body?.name, 120);
    const role = TEAM_ROLES.includes(req.body?.role) ? req.body.role : 'Tech';
    const imageUrl = cleanStr(req.body?.imageUrl, 2048);
    const instagramRaw = cleanStr(req.body?.instagramUrl, 512);
    const linkedinRaw = cleanStr(req.body?.linkedinUrl, 512);
    const githubRaw = cleanStr(req.body?.githubUrl, 512);
    const intro = cleanStr(req.body?.intro, 500);
    const accentColor = ACCENT_COLORS.includes(req.body?.accentColor)
      ? req.body.accentColor
      : 'blue';

    if (!name || !isSafeMediaSrc(imageUrl)) {
      res.status(400).json({ error: 'Member name and a valid portrait URL or /images path are required.' });
      return;
    }

    const created = await TeamMemberModel.create({
      name,
      role,
      imageUrl,
      instagramUrl: instagramRaw && isValidHttpUrl(instagramRaw) ? instagramRaw : '',
      linkedinUrl: linkedinRaw && isValidHttpUrl(linkedinRaw) ? linkedinRaw : '',
      githubUrl: githubRaw && isValidHttpUrl(githubRaw) ? githubRaw : '',
      intro,
      accentColor,
      addedBy: req.coreEmail || '',
    });

    res.status(201).json({ member: created });
  } catch (err) {
    console.error('Failed to create team member:', err);
    res.status(500).json({ error: 'Failed to save team member.' });
  }
});

app.patch('/api/team/:id', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid member ID.' });
      return;
    }
    const updates: Record<string, unknown> = {};
    if (typeof req.body?.name === 'string') updates.name = cleanStr(req.body.name, 120);
    if (TEAM_ROLES.includes(req.body?.role)) updates.role = req.body.role;
    if (typeof req.body?.intro === 'string') updates.intro = cleanStr(req.body.intro, 500);
    if (ACCENT_COLORS.includes(req.body?.accentColor)) updates.accentColor = req.body.accentColor;
    if (typeof req.body?.imageUrl === 'string') {
      const url = cleanStr(req.body.imageUrl, 2048);
      if (!isSafeMediaSrc(url)) {
        res.status(400).json({ error: 'Invalid portrait URL.' });
        return;
      }
      updates.imageUrl = url;
    }
    for (const key of ['instagramUrl', 'linkedinUrl', 'githubUrl'] as const) {
      if (typeof req.body?.[key] === 'string') {
        const val = cleanStr(req.body[key], 512);
        updates[key] = val && isValidHttpUrl(val) ? val : '';
      }
    }

    const updated = await TeamMemberModel.findByIdAndUpdate(id, updates, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    res.json({ member: updated });
  } catch (err) {
    console.error('Failed to update team member:', err);
    res.status(500).json({ error: 'Failed to update team member.' });
  }
});

app.delete('/api/team/:id', ensureDb, requireCoreAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ error: 'Invalid member ID.' });
      return;
    }
    const deleted = await TeamMemberModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    res.json({ message: 'Member deleted.', id });
  } catch (err) {
    console.error('Failed to delete team member:', err);
    res.status(500).json({ error: 'Failed to delete team member.' });
  }
});

// ── Site Config (Live Homepage Metrics & Domain Copy/Tags) ───────────────────

app.get('/api/site-config', ensureDb, async (_req: Request, res: Response) => {
  try {
    const config = await SiteConfigModel.findOne({ key: 'chapter' })
      .select('-updatedBy -__v')
      .lean();
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.json({
      stats: config?.stats || [],
      domains: config?.domains || [],
    });
  } catch (err) {
    console.error('Failed to load site config:', err);
    res.status(500).json({ error: 'Failed to load site configuration.' });
  }
});

app.put('/api/site-config', ensureDb, requireCoreAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updateDoc: Record<string, unknown> = { updatedBy: req.coreEmail || '' };

    if (Array.isArray(req.body?.stats)) {
      updateDoc.stats = req.body.stats
        .slice(0, 8)
        .map((s: Record<string, unknown>) => ({
          key: cleanStr(s?.key, 40) || 'metric',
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
      { key: 'chapter' },
      { $set: updateDoc },
      { new: true, upsert: true }
    )
      .select('-updatedBy -__v')
      .lean();

    res.json({
      stats: updated?.stats || [],
      domains: updated?.domains || [],
    });
  } catch (err) {
    console.error('Failed to update site config:', err);
    res.status(500).json({ error: 'Failed to update site configuration.' });
  }
});

// ── Fallback & global error handlers ────────────────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in (err as object)) {
    res.status(400).json({ error: 'Malformed JSON request payload.' });
    return;
  }
  console.error('Unhandled backend error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

// ── Start server after connecting to MongoDB ─────────────────────────────────

const startServer = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('❌ MONGODB_URI is not set in backend/.env');
    process.exit(1);
  }

  try {
    await connectToDatabase();
  } catch {
    console.warn('⚠️ Will retry MongoDB connection on incoming requests.');
  }

  app.listen(port, () => {
    console.log(`⚡️[server]: Server is running at http://localhost:${port}`);
  });
};

startServer();
