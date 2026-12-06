'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/router';
import { motion, useReducedMotion } from 'framer-motion';
import { prefersReducedMotion, splitHref } from '@/lib/smoothScroll';

export type PageTransitionEffect = 'curtain' | 'unveil' | 'crossfade' | 'shutter';

export interface TransitionMeta {
  eyebrow: string;
  title: string;
}

type TransitionPhase = 'idle' | 'covering' | 'covered' | 'revealing';

interface PageTransitionContextValue {
  effect: PageTransitionEffect;
  isTransitioning: boolean;
  startPageTransition: (href: string, meta?: TransitionMeta) => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  effect: 'curtain',
  isTransitioning: false,
  startPageTransition: () => {},
});

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

const ROUTE_TRANSITION_META: Record<string, TransitionMeta> = {
  '/': { eyebrow: 'GDG ON CAMPUS · FIEM', title: 'HOME' },
  '/#about': { eyebrow: 'CHAPTER STORY', title: 'ABOUT' },
  '/events': { eyebrow: 'SESSIONS & HACKATHONS', title: 'EVENTS' },
  '/gallery': { eyebrow: 'THE VISUAL CHRONICLE', title: 'GALLERY' },
  '/teams': { eyebrow: 'PEOPLE BEHIND PROGRESS', title: 'TEAM' },
  '/domains': { eyebrow: 'FIVE FOCUSED TRACKS', title: 'DOMAINS' },
  '/domains#domain-tech': { eyebrow: 'DOMAIN 01', title: 'TECH' },
  '/domains#domain-creatives': { eyebrow: 'DOMAIN 02', title: 'CREATIVE DESIGN' },
  '/domains#domain-outreach': { eyebrow: 'DOMAIN 03', title: 'PR & OUTREACH' },
  '/domains#domain-events': { eyebrow: 'DOMAIN 04', title: 'EVENT MANAGEMENT' },
  '/domains#domain-photography': { eyebrow: 'DOMAIN 05', title: 'PHOTOGRAPHY & MEDIA' },
  '/sponsors': { eyebrow: 'PARTNERSHIPS', title: 'SPONSOR US' },
  '/sponsor-us': { eyebrow: 'PARTNERSHIPS', title: 'SPONSOR US' },
};

export function getTransitionMeta(href: string, fallbackTitle?: string): TransitionMeta {
  if (ROUTE_TRANSITION_META[href]) {
    return ROUTE_TRANSITION_META[href];
  }
  const { path } = splitHref(href);
  if (ROUTE_TRANSITION_META[path]) {
    return ROUTE_TRANSITION_META[path];
  }
  return {
    eyebrow: 'GDG ON CAMPUS · FIEM',
    title: (fallbackTitle || 'EXPLORE').toUpperCase(),
  };
}

const EFFECT_TIMINGS: Record<
  PageTransitionEffect,
  { coverMs: number; holdMs: number; revealMs: number }
> = {
  curtain: { coverMs: 380, holdMs: 170, revealMs: 500 },
  unveil: { coverMs: 180, holdMs: 45, revealMs: 560 },
  crossfade: { coverMs: 220, holdMs: 45, revealMs: 520 },
  shutter: { coverMs: 300, holdMs: 90, revealMs: 480 },
};

interface PageTransitionProviderProps {
  children: ReactNode;
  effect?: PageTransitionEffect;
}

export function PageTransitionProvider({
  children,
  effect = 'curtain',
}: PageTransitionProviderProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<TransitionPhase>('idle');
  const [transitionId, setTransitionId] = useState(0);
  const [meta, setMeta] = useState<TransitionMeta>({
    eyebrow: 'GDG ON CAMPUS · FIEM',
    title: '',
  });

  const activeTokenRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const pendingHrefRef = useRef<string | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const startReveal = useCallback(
    (token: number) => {
      if (activeTokenRef.current !== token) return;
      clearTimers();

      const { holdMs, revealMs } = EFFECT_TIMINGS[effect];

      scheduleTimer(() => {
        if (activeTokenRef.current !== token) return;
        setPhase('revealing');

        scheduleTimer(() => {
          if (activeTokenRef.current !== token) return;
          pendingHrefRef.current = null;
          setPhase('idle');
        }, revealMs);
      }, holdMs);
    },
    [clearTimers, effect, scheduleTimer]
  );

  useEffect(() => {
    const handleComplete = () => {
      if (!pendingHrefRef.current) return;
      startReveal(activeTokenRef.current);
    };

    const handleError = () => {
      if (!pendingHrefRef.current) return;
      startReveal(activeTokenRef.current);
    };

    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleError);

    return () => {
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleError);
    };
  }, [router, startReveal]);

  useEffect(() => {
    return () => {
      activeTokenRef.current += 1;
      clearTimers();
    };
  }, [clearTimers]);

  const startPageTransition = useCallback(
    (href: string, customMeta?: TransitionMeta) => {
      const { path, hash } = splitHref(href);

      if (shouldReduceMotion || prefersReducedMotion()) {
        void router.push(href, undefined, { scroll: !hash });
        return;
      }

      clearTimers();
      const token = ++activeTokenRef.current;
      pendingHrefRef.current = href;
      setTransitionId((prev) => prev + 1);
      setMeta(customMeta ?? getTransitionMeta(href));
      setPhase('covering');

      void router.prefetch(path);

      const { coverMs } = EFFECT_TIMINGS[effect];

      scheduleTimer(() => {
        if (activeTokenRef.current !== token) return;
        setPhase('covered');

        // Safety fallback in case routeChangeComplete doesn't fire
        scheduleTimer(() => {
          if (activeTokenRef.current === token && pendingHrefRef.current === href) {
            startReveal(token);
          }
        }, 1600);

        void router.push(href, undefined, { scroll: !hash });
      }, coverMs);
    },
    [clearTimers, effect, router, scheduleTimer, shouldReduceMotion, startReveal]
  );

  // Curtain Y position across the 4 phases for Option 1 ('curtain'):
  const curtainY =
    phase === 'idle' ? '100%' : phase === 'revealing' ? '-100%' : '0%';

  const isOverlayActive = phase !== 'idle';
  const isUnveilActive = effect === 'unveil' && isOverlayActive;
  const isCrossfadeActive = effect === 'crossfade' && isOverlayActive;

  let wrapperClassName: string | undefined;
  let wrapperStyle: React.CSSProperties | undefined;

  if (isUnveilActive && (phase === 'covered' || phase === 'revealing')) {
    wrapperClassName = 'relative z-[8995]';
    wrapperStyle =
      phase === 'covered'
        ? { clipPath: 'inset(100% 0% 0% 0%)' }
        : {
            clipPath: 'inset(0% 0% 0% 0%)',
            transition: 'clip-path 560ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'clip-path',
          };
  } else if (isCrossfadeActive) {
    wrapperClassName = 'relative z-[8995]';
    if (phase === 'covering') {
      wrapperStyle = {
        opacity: 0,
        transform: 'scale(0.988)',
        transition:
          'opacity 220ms cubic-bezier(0.4, 0, 0.2, 1), transform 220ms cubic-bezier(0.4, 0, 0.2, 1)',
        willChange: 'opacity, transform',
      };
    } else if (phase === 'covered') {
      wrapperStyle = {
        opacity: 0,
        transform: 'translate3d(0, 22px, 0)',
      };
    } else if (phase === 'revealing') {
      wrapperStyle = {
        opacity: 1,
        transform: 'translate3d(0, 0, 0)',
        transition:
          'opacity 480ms cubic-bezier(0.16, 1, 0.3, 1), transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'opacity, transform',
      };
    }
  }

  return (
    <PageTransitionContext.Provider
      value={{
        effect,
        isTransitioning: isOverlayActive,
        startPageTransition,
      }}
    >
      {/* Option 2 ('unveil') & Option 3 ('crossfade'): Warm-white paper backdrop */}
      {(isUnveilActive || isCrossfadeActive) && (
        <motion.div
          key={`paper-backdrop-${transitionId}`}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'revealing' ? 0 : 1 }}
          transition={{
            duration: phase === 'revealing' ? 0.42 : 0.2,
            delay: phase === 'revealing' ? 0.14 : 0,
            ease: 'easeOut',
          }}
          className="fixed inset-0 z-[8990] bg-[#F3F0E8] pointer-events-none"
        />
      )}

      {/* Stable page wrapper: zero styles when idle so fixed children behave natively */}
      <div className={wrapperClassName} style={wrapperStyle}>
        {children}
      </div>

      {/* Option 2 leading architectural edge sweeping upward with the page unveil */}
      {isUnveilActive && phase === 'revealing' && (
        <motion.div
          key={`unveil-line-${transitionId}`}
          aria-hidden="true"
          initial={{ y: '100vh', opacity: 0.9 }}
          animate={{ y: '0vh', opacity: 0 }}
          transition={{
            y: { duration: 0.56, ease: [0.22, 1, 0.36, 1] },
            opacity: { duration: 0.25, delay: 0.35, ease: 'easeOut' },
          }}
          className="fixed top-0 inset-x-0 z-[9000] h-[2px] pointer-events-none bg-[#050505]/30"
        />
      )}

      {/* Option 1: Continuous Upward Dark Architectural Curtain Wipe */}
      {isOverlayActive && effect === 'curtain' && (
        <motion.div
          key={`curtain-${transitionId}`}
          aria-hidden="true"
          initial={{ y: '100%' }}
          animate={{ y: curtainY }}
          transition={{
            duration: phase === 'revealing' ? 0.48 : 0.38,
            ease: [0.76, 0, 0.24, 1],
          }}
          className="fixed inset-0 z-[9000] bg-[#050505] text-[#F3F0E8] flex flex-col items-center justify-center pointer-events-auto select-none overflow-hidden"
        >
          {/* Razor-thin Google 4-color editorial hairline on top leading edge */}
          <div
            className="absolute top-0 inset-x-0 h-[2px]"
            style={{
              background:
                'linear-gradient(90deg, #4285F4 0%, #EA4335 34%, #F9AB00 68%, #34A853 100%)',
            }}
          />

          {/* Subtle architectural blueprint grid texture */}
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(to right, #F3F0E8 1px, transparent 1px),
                linear-gradient(to bottom, #F3F0E8 1px, transparent 1px)
              `,
              backgroundSize: '4rem 4rem',
            }}
          />

          {/* Centered Chapter Title Reveal */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={
              phase === 'revealing'
                ? { opacity: 0, y: -10 }
                : { opacity: 1, y: 0 }
            }
            transition={{
              duration: phase === 'revealing' ? 0.22 : 0.3,
              delay: phase === 'covering' ? 0.14 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 text-center px-6"
          >
            <p className="font-mono text-[10px] sm:text-xs font-semibold tracking-[0.28em] uppercase text-[#F3F0E8]/55 mb-3">
              {meta.eyebrow}
            </p>
            <h2 className="font-sans text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter text-[#F3F0E8] leading-none">
              {meta.title}
            </h2>
          </motion.div>
        </motion.div>
      )}
    </PageTransitionContext.Provider>
  );
}
