import crypto from 'crypto';
import express, { Express, NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import EventModel from '../models/events';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 8080;

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors(
    allowedOrigins.length > 0
      ? { origin: allowedOrigins, credentials: true }
      : undefined
  )
);
app.use(express.json());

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

const scrapeEventMetadata = async (url: string) => {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; GDGBot/1.0; +https://gdg.community.dev)',
      },
    });

    if (!response.ok) {
      return {
        title: 'Untitled Event',
        image: '',
        description: '',
        date: '',
      };
    }

    const html = await response.text();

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
    const image = getMeta('og:image') || '';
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

const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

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
  const { email, password } = req.body ?? {};
  const sharedPassword = process.env.EVENT_PASSWORD;
  const authorizedEmails = getAuthorizedEmails();

  if (!sharedPassword || authorizedEmails.length === 0) {
    res.status(500).json({ error: 'Server auth credentials are not configured.' });
    return;
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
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

  const token = createToken(normalizedEmail);
  res.json({ token, email: normalizedEmail });
});

// Verify active session
app.get('/api/auth/me', requireCoreAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({ email: req.coreEmail });
});

// Public: view published events only
app.get('/api/events', ensureDb, async (_req: Request, res: Response) => {
  try {
    const events = await EventModel.find({ status: 'published' })
      .sort({ createdAt: -1 })
      .lean();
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

    res.json({
      events,
      stats: { total, drafts, published },
    });
  } catch (err) {
    console.error('Failed to fetch managed events:', err);
    res.status(500).json({ error: 'Failed to load events.' });
  }
});

// Core Team: add event URL (draft or published)
app.post('/api/events', ensureDb, requireCoreAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { url, status, date: bodyDate } = req.body ?? {};
    const trimmedUrl = typeof url === 'string' ? url.trim() : '';

    if (!trimmedUrl || !isValidHttpUrl(trimmedUrl)) {
      res.status(400).json({ error: 'Please enter a valid http(s) event URL.' });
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

    const meta = await scrapeEventMetadata(trimmedUrl);
    const finalDate = providedDate || meta.date;

    const created = await EventModel.create({
      url: trimmedUrl,
      title: meta.title,
      description: meta.description,
      image: meta.image,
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
