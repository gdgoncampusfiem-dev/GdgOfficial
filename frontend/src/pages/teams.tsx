import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { SeoHead } from '@/components/seo/SeoHead';
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/lib/seo';
import { FacultySpotlight } from '@/components/team/FacultySpotlight';
import { DomainWaveConveyor } from '@/components/team/DomainWaveConveyor';
import { SocialPlatform, TeamCard } from '@/components/team/TeamCard';
import {
  teacherMentor,
  organizers,
  techTeam,
  graphicsTeam,
  prOutreachTeam,
  eventManagementTeam,
  TeamMember,
} from '@/data/team';

interface DomainSectionConfig {
  id: string;
  heading: React.ReactNode;
  members: TeamMember[];
  layout: 'grid' | 'wave';
  speedPxPerSec?: number;
}

interface LinkErrorToast {
  id: number;
  message: string;
}

const HERO_LINE_1 = 'Meet Our ';
const HERO_LINE_2 = 'Team.';
const TOTAL_HERO_CHARS = HERO_LINE_1.length + HERO_LINE_2.length;
const CHAR_INTERVAL_MS = 58;
const INITIAL_DELAY_MS = 180;
const REVEAL_PAUSE_MS = 140;
const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'https://gdgocfiem.onrender.com'
).replace(/\/$/, '');

const ROLE_TO_SECTION: Record<string, string> = {
  Organizer: 'organizers',
  Tech: 'tech',
  Graphics: 'graphics',
  'PR & Outreach': 'pr-outreach',
  'Event Management': 'event-management',
};

const DOMAIN_SECTIONS: DomainSectionConfig[] = [
  {
    id: 'organizers',
    heading: <span className="font-black text-[#050505]">Organizers</span>,
    members: organizers,
    layout: 'grid',
  },
  {
    id: 'tech',
    heading: <span className="font-black text-[#1A73E8]">Tech</span>,
    members: techTeam,
    layout: 'wave',
    speedPxPerSec: 52,
  },
  {
    id: 'graphics',
    heading: <span className="font-black text-[#EA4335]">Graphics</span>,
    members: graphicsTeam,
    layout: 'wave',
    speedPxPerSec: 46,
  },
  {
    id: 'pr-outreach',
    heading: (
      <>
        <span className="font-light text-[#050505]">PR &amp; </span>
        <span className="font-black text-[#34A853]">Outreach</span>
      </>
    ),
    members: prOutreachTeam,
    layout: 'grid',
  },
  {
    id: 'event-management',
    heading: (
      <>
        <span className="font-light text-[#050505]">Event </span>
        <span className="font-black text-[#1A73E8]">Management</span>
      </>
    ),
    members: eventManagementTeam,
    layout: 'wave',
    speedPxPerSec: 50,
  },
];

const TEAMS_SCHEMAS = [
  {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Team | GDG on Campus FIEM',
    description:
      'Meet the Faculty Coordinator, Organizers, and domain teams powering GDG on Campus FIEM.',
    url: absoluteUrl('/teams'),
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
    mentions: [...teacherMentor, ...organizers].map((member) => ({
      '@type': 'Person',
      name: member.name,
      jobTitle: member.role,
      affiliation: { '@id': ORGANIZATION_ID },
    })),
  },
  buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Team', path: '/teams' },
  ]),
];

export default function Teams() {
  const [pinnedFlipKey, setPinnedFlipKey] = useState<string | null>(null);
  const [hoverFlipKey, setHoverFlipKey] = useState<string | null>(null);
  const [autoResumeNonce, setAutoResumeNonce] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(true);
  const [heroTyped, setHeroTyped] = useState(false);
  const [toast, setToast] = useState<LinkErrorToast | null>(null);
  const [liveMembers, setLiveMembers] = useState<TeamMember[]>([]);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    fetch(`${API_BASE}/api/team`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.members)) {
          const mapped: TeamMember[] = data.members.map(
            (m: Record<string, unknown>, idx: number) => ({
              id: String(m._id || `db-member-${idx}`),
              name: String(m.name || 'Member'),
              role: String(m.role || 'Tech'),
              imageUrl: String(m.imageUrl || ''),
              instagramUrl: m.instagramUrl ? String(m.instagramUrl) : undefined,
              linkedinUrl: m.linkedinUrl ? String(m.linkedinUrl) : undefined,
              githubUrl: m.githubUrl ? String(m.githubUrl) : undefined,
              intro: m.intro ? String(m.intro) : undefined,
              accentColor:
                (m.accentColor as TeamMember['accentColor']) || 'blue',
            }),
          );
          setLiveMembers(mapped.filter((m) => Boolean(m.imageUrl)));
        }
      })
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const resolvedFaculty = useMemo(
    () => [
      ...teacherMentor,
      ...liveMembers.filter((m) => m.role === 'Faculty Coordinator'),
    ],
    [liveMembers],
  );

  const resolvedSections = useMemo(
    () =>
      DOMAIN_SECTIONS.map((section) => {
        const extra = liveMembers.filter(
          (m) => ROLE_TO_SECTION[m.role] === section.id,
        );
        return extra.length > 0
          ? { ...section, members: [...section.members, ...extra] }
          : section;
      }),
    [liveMembers],
  );

  // Typewriter hero intro matching the Sponsors page
  useEffect(() => {
    const cursorTimer = window.setInterval(() => {
      setCursorVisible((v) => !v);
    }, 480);

    let intervalId: number | null = null;
    let revealTimer: number | null = null;
    const startTimer = window.setTimeout(() => {
      let current = 0;
      intervalId = window.setInterval(() => {
        current += 1;
        setTypedCount(current);
        if (current >= TOTAL_HERO_CHARS) {
          if (intervalId) window.clearInterval(intervalId);
          window.clearInterval(cursorTimer);
          setCursorVisible(false);
          revealTimer = window.setTimeout(() => {
            setHeroTyped(true);
          }, REVEAL_PAUSE_MS);
        }
      }, CHAR_INTERVAL_MS);
    }, INITIAL_DELAY_MS);

    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(cursorTimer);
      if (intervalId) window.clearInterval(intervalId);
      if (revealTimer) window.clearTimeout(revealTimer);
    };
  }, []);

  const isTypingComplete = typedCount >= TOTAL_HERO_CHARS;
  const line1Typed = HERO_LINE_1.slice(0, Math.min(typedCount, HERO_LINE_1.length));
  const line2Count = Math.max(0, typedCount - HERO_LINE_1.length);
  const line2Typed = HERO_LINE_2.slice(0, line2Count);
  const onSecondLine = typedCount > HERO_LINE_1.length;

  const activeFlippedKey = pinnedFlipKey ?? hoverFlipKey;

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const handleMissingLink = useCallback((memberName: string, platform: SocialPlatform) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({
      id: Date.now(),
      message: `${platform} link is not available for ${memberName}.`,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handlePinOpen = useCallback((key: string) => {
    setPinnedFlipKey((prev) => (prev === key ? null : key));
  }, []);

  const handleFlipBack = useCallback((key: string) => {
    setPinnedFlipKey((prev) => (prev === key ? null : prev));
    setHoverFlipKey((prev) => (prev === key ? null : prev));
  }, []);

  const handleHoverStart = useCallback((key: string) => {
    setHoverFlipKey(key);
  }, []);

  const handleHoverEnd = useCallback((key: string) => {
    setHoverFlipKey((prev) => (prev === key ? null : prev));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinnedFlipKey(null);
        setHoverFlipKey(null);
        dismissToast();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dismissToast]);

  // Flip any open card back and resume the marquee when clicking outside all cards
  useEffect(() => {
    if (!activeFlippedKey) return;

    const handlePointerDownOutside = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-team-card]') || target?.closest('[data-team-toast]')) {
        return;
      }
      setPinnedFlipKey(null);
      setHoverFlipKey(null);
      setAutoResumeNonce((prev) => prev + 1);
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    return () => document.removeEventListener('pointerdown', handlePointerDownOutside);
  }, [activeFlippedKey]);

  return (
    <>
      <SeoHead
        title="Team | GDG on Campus FIEM"
        description="Meet the Faculty Coordinator, Organizers, and Tech, Graphics, PR & Outreach, and Event Management leads powering GDG on Campus FIEM."
        canonicalPath="/teams"
        themeColor="#FAF8F4"
        structuredData={TEAMS_SCHEMAS}
      />

      <main className="relative min-h-screen bg-[#FAF8F4] font-sans selection:bg-[#050505] selection:text-[#F3F0E8] overflow-x-clip">
        <Navbar theme="light" />

        {/* Subtle Architectural Grid + Soft Ambient Glow behind the Hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(rgba(5,5,5,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(5,5,5,0.12) 1px, transparent 1px)',
            backgroundSize: '4rem 4rem',
            maskImage: 'linear-gradient(to bottom, black, transparent 92%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 92%)',
          }}
        />
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: heroTyped ? 1 : 0.4, scale: heroTyped ? 1 : 0.94 }}
          transition={{ duration: 1.1, ease: EDITORIAL_EASE }}
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[36rem] sm:w-[54rem] h-[24rem] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 35% 45%, rgba(66,133,244,0.10), rgba(249,171,0,0.07) 45%, transparent 72%)',
          }}
        />

        <div className="relative z-10 pt-28 md:pt-36 pb-20">
          {/* Clean Editorial Hero with Sponsors-style Typewriter Intro */}
          <header className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 mb-14 md:mb-20 mt-4">
            <motion.h1
              aria-label="Meet Our Team."
              initial={{ opacity: 0.92 }}
              animate={{ scale: isTypingComplete ? 1 : 0.992, opacity: 1 }}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              style={{
                transformOrigin: 'left center',
                fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif",
              }}
              className="text-[clamp(2.1rem,8.5vw,3rem)] sm:text-[clamp(2.8rem,6.4vw,6.25rem)] text-[#050505] tracking-[-0.02em] mb-5 leading-[0.98]"
            >
              <span aria-hidden="true" className="font-light subheading-words">
                {line1Typed}
                {!onSecondLine && !isTypingComplete && (
                  <span
                    className="inline-block w-[0.06em] h-[0.85em] ml-1 align-middle bg-[#050505]"
                    style={{ opacity: cursorVisible ? 1 : 0 }}
                  />
                )}
              </span>
              <span aria-hidden="true" className="font-bold subheading-last">
                {line2Typed}
                {onSecondLine && !isTypingComplete && (
                  <span
                    className="inline-block w-[0.06em] h-[0.85em] ml-1 align-middle bg-[#050505]"
                    style={{ opacity: cursorVisible ? 1 : 0 }}
                  />
                )}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: heroTyped ? 1 : 0, y: heroTyped ? 0 : 16 }}
              transition={{ duration: 0.82, ease: EDITORIAL_EASE }}
              className="text-base sm:text-lg md:text-xl text-[#575550] max-w-xl font-normal leading-relaxed"
            >
              The builders, designers, and organizers behind GDG on Campus FIEM.
            </motion.p>
          </header>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: heroTyped ? 1 : 0, y: heroTyped ? 0 : 22 }}
            transition={{ duration: 0.9, delay: heroTyped ? 0.14 : 0, ease: EDITORIAL_EASE }}
          >

          {/* Faculty Coordinator */}
          <section
            aria-labelledby="faculty-heading"
            className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 mb-16 md:mb-24"
          >
            <h2
              id="faculty-heading"
              className="text-center font-sans text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight mb-8 md:mb-10"
            >
              <span className="font-light text-[#050505]">Faculty </span>
              <span className="font-black text-[#4285F4]">Coordinator</span>
            </h2>
            {resolvedFaculty.map((member) => {
              const cardKey = `faculty-${member.id}`;
              return (
                <FacultySpotlight
                  key={cardKey}
                  member={member}
                  cardKey={cardKey}
                  isFlipped={activeFlippedKey === cardKey}
                  onPinOpen={handlePinOpen}
                  onFlipBack={handleFlipBack}
                  onHoverStart={handleHoverStart}
                  onHoverEnd={handleHoverEnd}
                  onMissingLink={handleMissingLink}
                />
              );
            })}
          </section>

          {/* Organizers & Domain Sections */}
          <div className="space-y-16 md:space-y-24">
            {resolvedSections.map((section) => (
              <section key={section.id} aria-labelledby={`heading-${section.id}`}>
                <h2
                  id={`heading-${section.id}`}
                  className="text-center font-sans text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight mb-6 md:mb-8 px-4"
                >
                  {section.heading}
                </h2>

                {/* Mobile (< 640px): Moving wave marquee */}
                <div className="sm:hidden">
                  <DomainWaveConveyor
                    members={section.members}
                    instancePrefix={`${section.id}-mobile`}
                    speedPxPerSec={section.speedPxPerSec ?? 46}
                    activeFlippedKey={activeFlippedKey}
                    autoResumeNonce={autoResumeNonce}
                    onPinOpen={handlePinOpen}
                    onFlipBack={handleFlipBack}
                    onHoverStart={handleHoverStart}
                    onHoverEnd={handleHoverEnd}
                    onMissingLink={handleMissingLink}
                  />
                </div>

                {/* Tablet / Desktop (>= 640px): Clean multi-row responsive grid */}
                <div
                  className={`hidden sm:grid mx-auto px-4 sm:px-6 py-3 gap-5 md:gap-7 lg:gap-8 ${
                    section.id === 'organizers' || section.id === 'pr-outreach'
                      ? 'max-w-4xl sm:grid-cols-3'
                      : section.id === 'graphics'
                      ? 'max-w-5xl sm:grid-cols-2 md:grid-cols-3'
                      : 'max-w-6xl sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                  }`}
                >
                  {section.members.map((member, idx) => {
                    const cardKey = `${section.id}-${member.id}`;
                    return (
                      <TeamCard
                        key={cardKey}
                        member={member}
                        cardKey={cardKey}
                        isFlipped={activeFlippedKey === cardKey}
                        onPinOpen={handlePinOpen}
                        onFlipBack={handleFlipBack}
                        onHoverStart={handleHoverStart}
                        onHoverEnd={handleHoverEnd}
                        onMissingLink={handleMissingLink}
                        priority={section.id === 'organizers' && idx < 3}
                        sizes="(max-width: 1024px) 30vw, 270px"
                        aspectClass="aspect-[4/5]"
                      />
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
          </motion.div>
        </div>

        {/* Missing Social Link Error Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              data-team-toast=""
              role="alert"
              aria-live="polite"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[100] w-auto max-w-[calc(100vw-2rem)] sm:max-w-md flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0B0A0E] text-white border-2 border-[#050505] shadow-[4px_4px_0px_#EA4335]"
            >
              <AlertCircle className="w-4 h-4 text-[#EA4335] shrink-0" aria-hidden="true" />
              <p className="font-mono text-xs sm:text-[13px] font-medium leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss message"
                className="p-1 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
