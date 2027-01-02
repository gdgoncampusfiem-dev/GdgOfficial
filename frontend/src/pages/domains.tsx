import dynamic from 'next/dynamic';
import { useState, useEffect, useRef, useMemo } from 'react';
import { Navbar } from '@/components/navigation/Navbar';
import { SeoHead } from '@/components/seo/SeoHead';
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/lib/seo';
import { motion } from 'framer-motion';

import { TechVisual } from '@/components/domains/TechDomain';
import { CreativesVisual } from '@/components/domains/CreativesDomain';
import { OutreachVisual } from '@/components/domains/OutreachDomain';
import { EventsVisual } from '@/components/domains/EventsDomain';
import { PhotographyVisual } from '@/components/domains/PhotographyDomain';

const TechDomainModal = dynamic(
  () => import('@/components/domains/TechDomainModal').then((m) => m.TechDomainModal),
  { ssr: false },
);
const CreativeDomainModal = dynamic(
  () => import('@/components/domains/CreativeDomainModal').then((m) => m.CreativeDomainModal),
  { ssr: false },
);
const OutreachDomainModal = dynamic(
  () => import('@/components/domains/OutreachDomainModal').then((m) => m.OutreachDomainModal),
  { ssr: false },
);
const EventsDomainModal = dynamic(
  () => import('@/components/domains/EventsDomainModal').then((m) => m.EventsDomainModal),
  { ssr: false },
);
const PhotographyDomainModal = dynamic(
  () => import('@/components/domains/PhotographyDomainModal').then((m) => m.PhotographyDomainModal),
  { ssr: false },
);

// --- Data ---

const DOMAINS = [
  {
    id: 'tech',
    index: '01',
    title: ['Tech', 'Domain'],
    watermark: 'TECH',
    description: 'Building the digital backbone of our community. From cutting-edge web applications to machine learning models, we turn complex problems into elegant code.',
    technologies: ['Web Dev', 'App Dev', 'AI/ML', 'Cloud Computing'],
    accentColor: 'text-[#4285F4]', // Blue
    bgColor: 'bg-[#EAF1FE]', // Pale blue
    Visual: TechVisual
  },
  {
    id: 'creatives',
    index: '02',
    title: ['Creative', 'Design'],
    watermark: 'DESIGN',
    description: 'Crafting the visual identity and user experience. We bridge the gap between human psychology and digital interaction through stunning design and storytelling.',
    technologies: ['UI/UX', 'Graphic Design', 'Video Editing', 'Content Creation'],
    accentColor: 'text-[#EA4335]', // Red
    bgColor: 'bg-[#FCECEB]', // Pale red
    Visual: CreativesVisual
  },
  {
    id: 'outreach',
    index: '03',
    title: ['PR &', 'Outreach'],
    watermark: 'OUTREACH',
    description: 'Connecting our community with the world. We build strategic partnerships, manage communications, and ensure our message reaches the right audience at the right time.',
    technologies: ['Networking', 'Social Media', 'Sponsorships', 'Marketing'],
    accentColor: 'text-[#34A853]', // Green
    bgColor: 'bg-[#EBF6EE]', // Pale green
    Visual: OutreachVisual
  },
  {
    id: 'events',
    index: '04',
    title: ['Event', 'Management'],
    watermark: 'EVENTS',
    description: 'Orchestrating seamless experiences. From massive hackathons to intimate speaker sessions, we handle the logistics, planning, and execution that bring our events to life.',
    technologies: ['Logistics', 'Operations', 'Planning', 'Execution'],
    accentColor: 'text-[#FBBC04]', // Yellow
    bgColor: 'bg-[#FFF7E6]', // Pale yellow
    Visual: EventsVisual
  },
  {
    id: 'photography',
    index: '05',
    title: ['Photography', '& Media'],
    watermark: 'PHOTO',
    description: 'Capturing moments and telling visual stories. We document the community’s journey, events, and milestones through high-quality photography and videography.',
    technologies: ['Photography', 'Videography', 'Lightroom', 'Editing'],
    accentColor: 'text-[#4285F4]', // Blue
    bgColor: 'bg-[#EAF1FE]', // Pale blue
    Visual: PhotographyVisual
  }
];

// --- Helper for Domain Tech Tag Styling ---

const getDomainTechColorInfo = (domainId: string, tech: string) => {
  const t = tech.toLowerCase();

  if (domainId === 'tech') {
    if (t.includes('web')) return { shadow: 'hover:shadow-[4px_4px_0px_#4285F4]', color: '#4285F4' };
    if (t.includes('app')) return { shadow: 'hover:shadow-[4px_4px_0px_#34A853]', color: '#34A853' };
    if (t.includes('ai')) return { shadow: 'hover:shadow-[4px_4px_0px_#EA4335]', color: '#EA4335' };
    return { shadow: 'hover:shadow-[4px_4px_0px_#FBBC04]', color: '#FBBC04' };
  }

  if (domainId === 'creatives') {
    if (t.includes('ui')) return { shadow: 'hover:shadow-[4px_4px_0px_#EA4335]', color: '#EA4335' };
    if (t.includes('graphic')) return { shadow: 'hover:shadow-[4px_4px_0px_#FBBC04]', color: '#FBBC04' };
    if (t.includes('video')) return { shadow: 'hover:shadow-[4px_4px_0px_#4285F4]', color: '#4285F4' };
    return { shadow: 'hover:shadow-[4px_4px_0px_#34A853]', color: '#34A853' };
  }

  if (domainId === 'outreach') {
    if (t.includes('network')) return { shadow: 'hover:shadow-[4px_4px_0px_#34A853]', color: '#34A853' };
    if (t.includes('social')) return { shadow: 'hover:shadow-[4px_4px_0px_#4285F4]', color: '#4285F4' };
    if (t.includes('sponsor')) return { shadow: 'hover:shadow-[4px_4px_0px_#FBBC04]', color: '#FBBC04' };
    return { shadow: 'hover:shadow-[4px_4px_0px_#EA4335]', color: '#EA4335' };
  }

  if (domainId === 'events') {
    if (t.includes('logistic')) return { shadow: 'hover:shadow-[4px_4px_0px_#FBBC04]', color: '#FBBC04' };
    if (t.includes('operation')) return { shadow: 'hover:shadow-[4px_4px_0px_#EA4335]', color: '#EA4335' };
    if (t.includes('planning')) return { shadow: 'hover:shadow-[4px_4px_0px_#4285F4]', color: '#4285F4' };
    return { shadow: 'hover:shadow-[4px_4px_0px_#34A853]', color: '#34A853' };
  }

  if (domainId === 'photography') {
    if (t.includes('photo')) return { shadow: 'hover:shadow-[4px_4px_0px_#4285F4]', color: '#4285F4' };
    if (t.includes('video')) return { shadow: 'hover:shadow-[4px_4px_0px_#EA4335]', color: '#EA4335' };
    if (t.includes('lightroom')) return { shadow: 'hover:shadow-[4px_4px_0px_#FBBC04]', color: '#FBBC04' };
    return { shadow: 'hover:shadow-[4px_4px_0px_#34A853]', color: '#34A853' };
  }

  return { shadow: 'hover:shadow-[4px_4px_0px_#4285F4]', color: '#4285F4' };
};

// --- Reusable Component ---

const DomainRow = ({
  domain,
  isEven,
  isSlidUp
}: {
  domain: typeof DOMAINS[0];
  isEven: boolean;
  isSlidUp: boolean;
}) => {
  const isTech = domain.id === 'tech';
  const [selectedSubDomain, setSelectedSubDomain] = useState<string | null>(null);
  const activeTriggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <section id={`domain-${domain.id}`} className={`relative w-full py-20 md:py-32 border-t-[3px] border-[#050505] transition-colors duration-700 ${domain.bgColor} overflow-hidden`}>

      {/* Massive Background Watermark */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none w-full flex justify-center items-center opacity-[0.03] z-0"
      >
        <span className="text-[12rem] sm:text-[20rem] md:text-[28rem] lg:text-[40rem] font-black uppercase text-[#050505] tracking-tighter whitespace-nowrap leading-none">
          {domain.watermark}
        </span>
      </div>

      <div className={`relative z-10 max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 items-center`}>

        {/* Text Content */}
        <div className={`flex flex-col w-full ${isEven ? 'md:order-1' : 'md:order-2'}`}>
          <motion.div
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.15
                }
              }
            }}
            initial="hidden"
            animate={isTech ? (isSlidUp ? 'show' : 'hidden') : undefined}
            whileInView={!isTech ? 'show' : undefined}
            viewport={{ once: true, amount: 0.4 }}
          >
            {/* Title */}
            <motion.h2
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
              }}
              className="text-5xl md:text-6xl lg:text-7xl font-black text-[#050505] uppercase tracking-tighter leading-[0.9] mb-6 md:mb-8"
            >
              {domain.title[0]}<br />
              <span className={domain.accentColor}>{domain.title[1]}</span>
            </motion.h2>

            {/* Description */}
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
              }}
              className="text-lg md:text-xl text-[#575550] max-w-md font-light leading-relaxed mb-8"
            >
              {domain.description}
            </motion.p>

            {/* Mobile Visual (Visible only on small screens, inserted logically) */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
              }}
              className="block md:hidden w-full mb-10"
            >
              <domain.Visual
                isReady={isTech ? isSlidUp : true}
              />
            </motion.div>

            {/* Technologies */}
            <motion.div
              variants={{
                hidden: { opacity: 0 },
                show: { opacity: 1, transition: { staggerChildren: 0.1 } }
              }}
              className="flex flex-wrap gap-2 mb-10 md:mb-12"
            >
              {domain.technologies.map(tech => {
                const { shadow: hoverShadowClass, color: hoverArrowColor } = getDomainTechColorInfo(domain.id, tech);

                return (
                  <motion.button
                    key={tech}
                    type="button"
                    id={`${domain.id}-domain-btn-${tech.toLowerCase().replace(/[\s\/&]/g, '-')}`}
                    variants={{
                      hidden: { opacity: 0, scale: 0.8 },
                      show: { opacity: 1, scale: 1, transition: { duration: 0.4, type: "spring", stiffness: 200 } }
                    }}
                    whileHover={{ y: -2, x: -2 }}
                    whileTap={{ y: 1, x: 1 }}
                    onClick={(e) => {
                      activeTriggerRef.current = e.currentTarget;
                      setSelectedSubDomain(tech);
                    }}
                    aria-haspopup="dialog"
                    aria-expanded={selectedSubDomain === tech}
                    aria-label={`Open ${tech} domain information modal`}
                    className={`group relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider text-[#050505] border-[1.5px] border-[#050505] bg-white shadow-[3px_3px_0px_#050505] ${hoverShadowClass} hover:bg-[#FAF9F5] active:shadow-[1px_1px_0px_#050505] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] focus-visible:ring-offset-2 select-none`}
                  >
                    <span>{tech}</span>
                    <span
                      className="text-[11px] font-black transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      style={{ color: hoverArrowColor }}
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>

          </motion.div>
        </div>

        {/* Desktop Visual Component (Visible only on medium screens and up) */}
        <div className={`hidden md:block w-full ${isEven ? 'md:order-2' : 'md:order-1'}`}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={isTech ? (isSlidUp ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }) : undefined}
            whileInView={!isTech ? { opacity: 1, scale: 1 } : undefined}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <domain.Visual
              isReady={isTech ? isSlidUp : true}
            />
          </motion.div>
        </div>

      </div>

      {/* Tech Domain Information Modal */}
      {domain.id === 'tech' && (
        <TechDomainModal
          isOpen={!!selectedSubDomain}
          domainKey={selectedSubDomain}
          onClose={() => setSelectedSubDomain(null)}
          triggerButtonRef={activeTriggerRef}
        />
      )}

      {/* Creative Domain Information Modal */}
      {domain.id === 'creatives' && (
        <CreativeDomainModal
          isOpen={!!selectedSubDomain}
          domainKey={selectedSubDomain}
          onClose={() => setSelectedSubDomain(null)}
          triggerButtonRef={activeTriggerRef}
        />
      )}

      {/* Outreach Domain Information Modal */}
      {domain.id === 'outreach' && (
        <OutreachDomainModal
          isOpen={!!selectedSubDomain}
          domainKey={selectedSubDomain}
          onClose={() => setSelectedSubDomain(null)}
          triggerButtonRef={activeTriggerRef}
        />
      )}

      {/* Events Domain Information Modal */}
      {domain.id === 'events' && (
        <EventsDomainModal
          isOpen={!!selectedSubDomain}
          domainKey={selectedSubDomain}
          onClose={() => setSelectedSubDomain(null)}
          triggerButtonRef={activeTriggerRef}
        />
      )}

      {/* Photography Domain Information Modal */}
      {domain.id === 'photography' && (
        <PhotographyDomainModal
          isOpen={!!selectedSubDomain}
          domainKey={selectedSubDomain}
          onClose={() => setSelectedSubDomain(null)}
          triggerButtonRef={activeTriggerRef}
        />
      )}
    </section>
  );
};

// --- Typewriter Hero Component ---

const TypewriterHero = ({ onSlidUp }: { onSlidUp?: () => void }) => {
  const fullText = "OUR DOMAINS";
  const [displayed, setDisplayed] = useState("");
  const [cursorVisible, setCursorVisible] = useState(true);
  const [typingComplete, setTypingComplete] = useState(false);
  const [slideUp, setSlideUp] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    let index = 0;
    let slideTimer: NodeJS.Timeout;

    const cursorInterval = setInterval(() => {
      setCursorVisible(v => !v);
    }, 500);

    const interval = setInterval(() => {
      setDisplayed(fullText.slice(0, index + 1));
      index++;
      if (index >= fullText.length) {
        clearInterval(interval);
        setTypingComplete(true);
        // Wait for subtitle to appear, pause ~1s for reading, then smoothly slide up
        slideTimer = setTimeout(() => {
          clearInterval(cursorInterval);
          setCursorVisible(true);
          setSlideUp(true);
        }, 1100);
      }
    }, 150); // Speed of typing

    return () => {
      clearInterval(interval);
      clearInterval(cursorInterval);
      if (slideTimer) clearTimeout(slideTimer);
    };
  }, []);

  const handleFinish = () => {
    setIsDone(true);
    onSlidUp?.();
  };

  useEffect(() => {
    if (slideUp) {
      // 1s transition + 50ms buffer as fallback in case onTransitionEnd doesn't fire
      const timer = setTimeout(() => {
        handleFinish();
      }, 1050);
      return () => clearTimeout(timer);
    }
  }, [slideUp]);

  if (isDone) return null;

  const parts = displayed.split(' ');

  return (
    <div
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === 'transform' && slideUp) {
          handleFinish();
        }
      }}
      style={{
        transform: slideUp ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        transition: 'transform 1s cubic-bezier(0.7, 0, 0.15, 1)',
        willChange: 'transform',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        transformStyle: 'preserve-3d',
      }}
      className={`fixed inset-0 bg-[#F3F0E8] flex flex-col justify-center z-50 overflow-hidden ${slideUp ? 'pointer-events-none' : ''}`}
    >
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-5xl sm:text-7xl md:text-[9rem] font-black text-[#050505] tracking-tighter mb-8 uppercase leading-[0.85] min-h-[2.5em] md:min-h-[2em]">
            {parts[0]}<br />{parts.slice(1).join(' ')}
            <span className={`${cursorVisible ? 'opacity-100' : 'opacity-0'} text-[#EA4335]`}>_</span>
          </p>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: typingComplete ? 1 : 0, y: typingComplete ? 0 : 12 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-xl md:text-2xl text-[#575550] max-w-2xl font-bold leading-relaxed border-l-[4px] border-[#050505] pl-6"
          >
            Five focused tracks. Infinite possibilities. Where do you want to build?
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
};

// --- Page Component ---

const DOMAINS_SCHEMAS = [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Domains | GDG on Campus FIEM',
    description:
      'Five specialized community domains at GDG on Campus FIEM: Tech Domain, Creative Design, PR & Outreach, Event Management, and Photography & Media.',
    url: absoluteUrl('/domains'),
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: DOMAINS.map((domain, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Thing',
          name: domain.title.join(' '),
          description: domain.description,
          url: absoluteUrl(`/domains#domain-${domain.id}`),
        },
      })),
    },
  },
  buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Domains', path: '/domains' },
  ]),
];

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'https://gdgocfiem.onrender.com'
).replace(/\/$/, '');

export default function Domains() {
  const [isSlidUp, setIsSlidUp] = useState(false);
  const [domainOverrides, setDomainOverrides] = useState<
    Record<string, { description?: string; technologies?: string[] }>
  >({});

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    fetch(`${API_BASE}/api/site-config`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.domains) && data.domains.length > 0) {
          const map: Record<
            string,
            { description?: string; technologies?: string[] }
          > = {};
          for (const d of data.domains) {
            if (d && typeof d.id === 'string') {
              map[d.id] = {
                description:
                  typeof d.description === 'string' && d.description.trim()
                    ? d.description.trim()
                    : undefined,
                technologies:
                  Array.isArray(d.technologies) && d.technologies.length > 0
                    ? d.technologies
                    : undefined,
              };
            }
          }
          setDomainOverrides(map);
        }
      })
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const resolvedDomains = useMemo(
    () =>
      DOMAINS.map((domain) => {
        const over = domainOverrides[domain.id];
        if (!over) return domain;
        return {
          ...domain,
          description: over.description ?? domain.description,
          technologies: over.technologies ?? domain.technologies,
        };
      }),
    [domainOverrides],
  );

  return (
    <>
      <SeoHead
        title="Domains | GDG on Campus FIEM"
        description="Explore the five student domains driving GDG on Campus FIEM: Tech Domain, Creative Design, PR & Outreach, Event Management, and Photography & Media."
        canonicalPath="/domains"
        structuredData={DOMAINS_SCHEMAS}
      />

      <main className="relative min-h-screen bg-[#F3F0E8] font-sans selection:bg-[#050505] selection:text-[#F3F0E8] overflow-x-clip">
        <h1 className="sr-only">Domains at GDG on Campus FIEM</h1>

        <Navbar theme="light" />

        <TypewriterHero onSlidUp={() => setIsSlidUp(true)} />

        {/* Alternating Domain Sections (Pre-rendered under curtain to eliminate mount jank) */}
        <div className="w-full">
          {resolvedDomains.map((domain, idx) => (
            <DomainRow
              key={domain.id}
              domain={domain}
              isEven={idx % 2 === 0}
              isSlidUp={isSlidUp}
            />
          ))}
        </div>
      </main>
    </>
  );
}
