import { useCallback, useEffect, useRef, useState } from 'react';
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
import { TeamIntroOverlay } from '@/components/team/TeamIntroOverlay';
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
  const [introComplete, setIntroComplete] = useState(false);
  const [toast, setToast] = useState<LinkErrorToast | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true);
  }, []);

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

        {!introComplete && <TeamIntroOverlay onComplete={handleIntroComplete} />}

        <div className="relative z-10 pt-28 md:pt-36 pb-20">
          {/* Clean Editorial Hero */}
          <header className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 mb-14 md:mb-20 mt-4">
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-[#050505] tracking-tighter mb-4 uppercase leading-[0.92]">
              Meet Our Team.
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-[#575550] max-w-xl font-normal leading-relaxed">
              The builders, designers, and organizers behind GDG on Campus FIEM.
            </p>
          </header>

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
            {teacherMentor.map((member) => {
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
            {DOMAIN_SECTIONS.map((section) => (
              <section key={section.id} aria-labelledby={`heading-${section.id}`}>
                <h2
                  id={`heading-${section.id}`}
                  className="text-center font-sans text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight mb-6 md:mb-8 px-4"
                >
                  {section.heading}
                </h2>

                {section.layout === 'wave' ? (
                  <DomainWaveConveyor
                    members={section.members}
                    instancePrefix={section.id}
                    speedPxPerSec={section.speedPxPerSec}
                    activeFlippedKey={activeFlippedKey}
                    autoResumeNonce={autoResumeNonce}
                    onPinOpen={handlePinOpen}
                    onFlipBack={handleFlipBack}
                    onHoverStart={handleHoverStart}
                    onHoverEnd={handleHoverEnd}
                    onMissingLink={handleMissingLink}
                  />
                ) : (
                  <>
                    {/* Mobile (< 640px): Moving wave marquee */}
                    <div className="sm:hidden">
                      <DomainWaveConveyor
                        members={section.members}
                        instancePrefix={`${section.id}-mobile`}
                        speedPxPerSec={46}
                        activeFlippedKey={activeFlippedKey}
                        autoResumeNonce={autoResumeNonce}
                        onPinOpen={handlePinOpen}
                        onFlipBack={handleFlipBack}
                        onHoverStart={handleHoverStart}
                        onHoverEnd={handleHoverEnd}
                        onMissingLink={handleMissingLink}
                      />
                    </div>

                    {/* Tablet / Desktop (>= 640px): Clean 3-column grid */}
                    <div className="hidden sm:grid max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:grid-cols-3 gap-4 sm:gap-7 lg:gap-8">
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
                  </>
                )}
              </section>
            ))}
          </div>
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
