'use client';

import { memo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ArrowUpRight } from 'lucide-react';

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'https://gdgocfiem.onrender.com'
).replace(/\/$/, '');

const FALLBACK_IMG = '/placeholder-event.svg';

const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Deterministic date formatter — avoids SSR/client hydration mismatches
const formatEventDate = (dateStr?: string): string => {
  if (!dateStr) return 'Date TBA';
  const [year, month, day] = dateStr.split('-');
  if (!year || !month || !day) return dateStr;
  const monthIdx = parseInt(month, 10) - 1;
  const dayNum = parseInt(day, 10);
  if (Number.isNaN(monthIdx) || Number.isNaN(dayNum) || !FULL_MONTHS[monthIdx]) {
    return dateStr;
  }
  return `${FULL_MONTHS[monthIdx]} ${String(dayNum).padStart(2, '0')}, ${year}`;
};

interface BackendEvent {
  _id: string;
  url: string;
  title: string;
  description?: string;
  image?: string;
  date?: string;
  status: 'draft' | 'published';
}

interface EventCardData {
  id: string;
  title: string;
  date: string;
  venue: string;
  url: string;
  status: 'Open' | 'Closed';
  posterUrl: string;
  pastelBg: string;
  pastelBorder: string;
  accentColor: string;
}

const CARD_THEMES = [
  {
    pastelBg: 'bg-[#E9F9EE]',
    pastelBorder: 'border-[#C8E8D2]',
    accentColor: '#34A853',
  },
  {
    pastelBg: 'bg-[#FFF7E0]',
    pastelBorder: 'border-[#F7E5B5]',
    accentColor: '#FBBC04',
  },
  {
    pastelBg: 'bg-[#E8F0FE]',
    pastelBorder: 'border-[#CCE0FD]',
    accentColor: '#4285F4',
  },
];

/**
 * =========================================================================
 * SUBHEADING CONFIGURATION
 * =========================================================================
 * - Change letter spacing (e.g. '0em', '-0.01em', '0.05em')
 * - Desktop font size is 48px (`md:text-[48px]`)
 * - Global Font Weights: Edit `src/styles/globals.css`:
 *     `--subheading-weight-words` (words before last word)
 *     `--subheading-weight-last`  (last word)
 */
export const RECENT_EVENTS_LETTER_SPACING = '0em';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
};

const safeHttpHref = (raw?: string): string => {
  if (!raw || typeof raw !== 'string') return '#';
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:' ? raw : '#';
  } catch {
    return '#';
  }
};

const EventCardBody = memo(function EventCardBody({ event }: { event: EventCardData }) {
  return (
    <a
      href={safeHttpHref(event.url)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col justify-between h-full"
    >
      <div className="flex flex-col">
        {/* Framed Poster with Rounded Corners */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-black/5 shadow-inner">
          <img
            src={event.posterUrl || FALLBACK_IMG}
            alt={`${event.title} poster`}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMG;
            }}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>

        {/* Event Content Container */}
        <div className="pt-4 sm:pt-5 pb-3">
          <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#050505] line-clamp-2 transition-colors duration-300 group-hover:text-[#4285F4]">
            {event.title}
          </h3>
        </div>
      </div>

      {/* Event Meta & Action */}
      <div className="pt-0 flex flex-col gap-4 mt-auto">
        <div className="flex flex-col gap-2.5 text-xs sm:text-sm font-medium text-[#050505]/75">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-[#4285F4] shrink-0" />
            <span>{event.date}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-[#EA4335] shrink-0" />
            <span className="truncate" title={event.venue}>
              {event.venue}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center">
            {event.status === 'Open' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34A853]/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#0D652D]">
                <span className="w-2 h-2 rounded-full bg-[#34A853] animate-pulse" />
                Open for RSVP
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1.5 text-xs font-medium tracking-wide text-[#050505]/50">
                <span className="w-1.5 h-1.5 rounded-full bg-black/35" />
                Registration Closed
              </span>
            )}
          </div>

          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/5 group-hover:bg-[#050505] text-[#050505] group-hover:text-white flex items-center justify-center transition-colors duration-300">
            <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </div>
    </a>
  );
});

export function RecentEvents() {
  const [recentEvents, setRecentEvents] = useState<EventCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    const loadEvents = async () => {
      if (active) setLoadError(false);
      try {
        const res = await fetch(`${API_BASE}/api/events`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed to load events');
        const data = await res.json();
        const rawEvents: BackendEvent[] = Array.isArray(data.events)
          ? data.events.slice(0, 3)
          : [];

        // Compare dates client-side only to avoid hydration mismatch
        const today = new Date().toISOString().split('T')[0];

        const mapped: EventCardData[] = rawEvents.map((ev, index) => {
          const theme = CARD_THEMES[index % CARD_THEMES.length];
          const isOpen = !ev.date || ev.date >= today;

          return {
            id: ev._id,
            title: ev.title,
            date: formatEventDate(ev.date),
            venue: 'FIEM Campus, Kolkata',
            url: ev.url,
            status: isOpen ? 'Open' : 'Closed',
            posterUrl: ev.image || FALLBACK_IMG,
            ...theme,
          };
        });

        if (active) setRecentEvents(mapped);
      } catch {
        if (active) {
          setRecentEvents([]);
          setLoadError(true);
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (active) setLoading(false);
      }
    };

    loadEvents();
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [reloadNonce]);

  const mobileStacked = recentEvents.slice(0, 2);
  const mobileMarquee = recentEvents.slice(2);
  const marqueeTrack =
    mobileMarquee.length > 0
      ? [...mobileMarquee, ...mobileMarquee, ...mobileMarquee, ...mobileMarquee]
      : [];

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-8 md:px-12 flex flex-col items-center">
      {/* Subheading: "Recent Events" */}
      <div className="w-full flex flex-col items-center text-center mb-10 md:mb-14">
        <motion.h2
          {...fadeUp}
          style={{
            letterSpacing: RECENT_EVENTS_LETTER_SPACING,
            fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif",
          }}
          className="text-2xl sm:text-3xl md:text-[48px] sm:whitespace-nowrap text-[#050505] leading-tight"
        >
          <span className="subheading-words font-light">Our Recent </span>
          <span className="subheading-last font-bold">Events</span>
        </motion.h2>
        <motion.p
          {...fadeUp}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ color: '#575550' }}
          className="mt-3 md:mt-4 text-base sm:text-lg md:text-xl text-[#575550] max-w-3xl font-light leading-relaxed font-product text-center"
        >
          Explore the latest sessions, workshops, and build sprints empowering our developer ecosystem
        </motion.p>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 w-full">
          {CARD_THEMES.map((theme, idx) => (
            <div
              key={idx}
              className={`rounded-2xl ${theme.pastelBg} p-5 animate-pulse h-[380px]`}
            >
              <div className="aspect-[16/10] w-full rounded-xl bg-black/10 mb-5" />
              <div className="h-6 w-3/4 rounded bg-black/10 mb-3" />
              <div className="h-4 w-1/2 rounded bg-black/10 mb-2" />
              <div className="h-4 w-2/3 rounded bg-black/10" />
            </div>
          ))}
        </div>
      )}

      {/* Error / Empty state */}
      {!loading && loadError && recentEvents.length === 0 && (
        <div
          role="status"
          aria-live="polite"
          className="w-full rounded-2xl border-[1.5px] border-[#050505]/25 bg-white/70 py-14 px-6 text-center"
        >
          <p className="text-lg font-semibold text-[#050505]">
            Unable to reach the events service right now
          </p>
          <p className="text-sm text-[#575550] mt-1 font-light">
            The backend may still be waking up. Try refreshing or view all events directly.
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setReloadNonce((n) => n + 1);
            }}
            className="mt-4 inline-flex items-center px-5 py-2 rounded-full border-[1.5px] border-[#050505] bg-white text-xs font-bold uppercase tracking-wider text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-all cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !loadError && recentEvents.length === 0 && (
        <div className="w-full rounded-2xl border-[2px] border-dashed border-[#050505]/20 bg-white/60 py-14 px-6 text-center">
          <p className="text-lg font-semibold text-[#050505]">
            No published events yet
          </p>
          <p className="text-sm text-[#575550] mt-1 font-light">
            Events published from the Events dashboard will appear here automatically.
          </p>
        </div>
      )}

      {/* Desktop / Tablet Grid */}
      {!loading && recentEvents.length > 0 && (
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 w-full items-stretch">
          {recentEvents.map((event, index) => (
            <motion.article
              key={event.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{
                duration: 0.7,
                delay: index * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -6 }}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl ${event.pastelBg} p-4 sm:p-5 lg:p-6 shadow-[0_8px_30px_-6px_rgba(16,24,40,0.08),0_2px_8px_-2px_rgba(16,24,40,0.04)] transition-[transform,box-shadow] duration-300 ease-out hover:shadow-[0_24px_45px_-8px_rgba(16,24,40,0.14),0_8px_20px_-4px_rgba(16,24,40,0.06)]`}
            >
              <EventCardBody event={event} />
            </motion.article>
          ))}
        </div>
      )}

      {/* Mobile: First 2 stacked vertically + 3rd onwards in slow horizontal marquee */}
      {!loading && recentEvents.length > 0 && (
        <div className="flex md:hidden flex-col gap-6 w-full">
          {mobileStacked.map((event, index) => (
            <motion.article
              key={event.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{
                duration: 0.7,
                delay: index * 0.12,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl ${event.pastelBg} p-4 sm:p-5 shadow-[0_8px_30px_-6px_rgba(16,24,40,0.08),0_2px_8px_-2px_rgba(16,24,40,0.04)]`}
            >
              <EventCardBody event={event} />
            </motion.article>
          ))}

          {marqueeTrack.length > 0 && (
            <div
              className="relative w-screen -ml-6 overflow-hidden py-2"
              style={{
                maskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
              }}
            >
              <div
                className="flex w-max items-stretch hover:[animation-play-state:paused] active:[animation-play-state:paused]"
                style={{
                  animation: `sponsor-marquee ${Math.max(18, mobileMarquee.length * 14)}s linear infinite`,
                  willChange: 'transform',
                  backfaceVisibility: 'hidden',
                  transform: 'translate3d(0, 0, 0)',
                }}
              >
                {marqueeTrack.map((event, idx) => (
                  <article
                    key={`${event.id}-marquee-${idx}`}
                    className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl ${event.pastelBg} p-4 shadow-[0_8px_30px_-6px_rgba(16,24,40,0.08),0_2px_8px_-2px_rgba(16,24,40,0.04)] w-[78vw] max-w-[320px] shrink-0 mr-5`}
                  >
                    <EventCardBody event={event} />
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
