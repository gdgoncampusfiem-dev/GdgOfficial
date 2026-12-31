'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Calendar, Code2, Megaphone, Palette } from 'lucide-react';
import { organizers, teacherMentor } from '@/data/team';

interface TeamIntroOverlayProps {
  onComplete: () => void;
}

type IntroStage = 'drop' | 'fan' | 'snap' | 'reveal';

const DOMAIN_CARDS = [
  {
    id: 'tech',
    label: 'TECH',
    color: '#4285F4',
    Icon: Code2,
  },
  {
    id: 'graphics',
    label: 'GRAPHICS',
    color: '#EA4335',
    Icon: Palette,
  },
  {
    id: 'events',
    label: 'EVENTS',
    color: '#F9AB00',
    Icon: Calendar,
  },
  {
    id: 'outreach',
    label: 'OUTREACH',
    color: '#34A853',
    Icon: Megaphone,
  },
] as const;

const TOTAL_BUILDERS = 29;
const EASE_OUT_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function TeamIntroOverlay({ onComplete }: TeamIntroOverlayProps) {
  const [stage, setStage] = useState<IntroStage>('drop');
  const [builderCount, setBuilderCount] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  // Preload key above-the-fold portraits while the intro plays
  useEffect(() => {
    const preloadUrls = [
      ...teacherMentor.map((m) => m.imageUrl),
      ...organizers.map((m) => m.imageUrl),
    ];
    preloadUrls.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, []);

  // Keep fan spread compact on narrow mobile screens
  useEffect(() => {
    const update = () => setIsMobileViewport(window.innerWidth < 640);
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  // Allow Escape key to skip immediately
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [finishIntro]);

  // Orchestrate the ~2.8s intro timeline
  useEffect(() => {
    if (shouldReduceMotion) {
      const revealTimer = window.setTimeout(() => setStage('reveal'), 220);
      const doneTimer = window.setTimeout(finishIntro, 520);
      return () => {
        window.clearTimeout(revealTimer);
        window.clearTimeout(doneTimer);
      };
    }

    const fanTimer = window.setTimeout(() => setStage('fan'), 680);
    const snapTimer = window.setTimeout(() => setStage('snap'), 1880);
    const revealTimer = window.setTimeout(() => setStage('reveal'), 2320);
    const doneTimer = window.setTimeout(finishIntro, 2820);

    // Smooth counter tick during the fan stage
    let countRaf = 0;
    const countStart = performance.now() + 720;
    const countDuration = 950;

    const tickCount = (now: number) => {
      if (now >= countStart) {
        const progress = Math.min(1, (now - countStart) / countDuration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setBuilderCount(Math.round(eased * TOTAL_BUILDERS));
        if (progress >= 1) return;
      }
      countRaf = requestAnimationFrame(tickCount);
    };
    countRaf = requestAnimationFrame(tickCount);

    return () => {
      window.clearTimeout(fanTimer);
      window.clearTimeout(snapTimer);
      window.clearTimeout(revealTimer);
      window.clearTimeout(doneTimer);
      cancelAnimationFrame(countRaf);
    };
  }, [shouldReduceMotion, finishIntro]);

  const displayedCount = shouldReduceMotion ? TOTAL_BUILDERS : builderCount;
  const isRevealing = stage === 'reveal';
  const fanOffsets = isMobileViewport ? [-45, -15, 15, 45] : [-72, -24, 24, 72];
  const fanRotations = [-13, -4.5, 4.5, 13];
  const fanLiftY = [10, -4, -4, 10];

  const cueText =
    stage === 'drop' || stage === 'fan' ? 'Assembling the crew.' : 'Meet the builders.';

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading Team section"
      initial={{ opacity: 1 }}
      animate={{ opacity: isRevealing ? 0 : 1 }}
      transition={{ duration: shouldReduceMotion ? 0.28 : 0.5, ease: EASE_OUT_SILK }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF8F4] px-4 select-none overflow-hidden ${
        isRevealing ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute top-[max(1.25rem,env(safe-area-inset-top))] right-4 sm:right-8 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-[1.75px] border-[#050505] bg-white text-[#050505] font-mono text-[11px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#050505] hover:translate-y-0.5 hover:shadow-[1px_1px_0px_#050505] active:scale-95 transition-all cursor-pointer"
      >
        <span>Skip</span>
        <ArrowRight className="w-3 h-3" aria-hidden="true" />
      </button>

      {/* Top Chapter Pill */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT_SILK }}
        className="mb-7 sm:mb-9 inline-flex items-center gap-2 px-3 py-1 rounded-full border-[1.75px] border-[#050505] bg-white shadow-[2.5px_2.5px_0px_#050505]"
      >
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4285F4]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#EA4335]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#F9AB00]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#34A853]" />
        </span>
        <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#050505]">
          GDGoC FIEM // Core Team
        </span>
      </motion.div>

      {/* Tactile 4-Card Domain Deck Stage */}
      <div className="relative w-full max-w-[320px] sm:max-w-[400px] h-[155px] sm:h-[185px] flex items-center justify-center">
        {DOMAIN_CARDS.map((card, idx) => {
          const { Icon } = card;
          const isFanned = stage === 'fan';
          const isSnapped = stage === 'snap' || stage === 'reveal';

          const targetX = isFanned ? fanOffsets[idx] : (idx - 1.5) * 2.5;
          const targetY = isFanned ? fanLiftY[idx] : (idx - 1.5) * -1.5;
          const targetRotate = isFanned ? fanRotations[idx] : (idx - 1.5) * 2.2;
          const targetScale = isSnapped ? 0.96 : 1;

          return (
            <motion.div
              key={card.id}
              initial={
                shouldReduceMotion
                  ? { opacity: 1, x: targetX, y: targetY, rotate: targetRotate, scale: 1 }
                  : { opacity: 0, y: -42, x: 0, rotate: (idx - 1.5) * 6, scale: 0.82 }
              }
              animate={{
                opacity: 1,
                x: targetX,
                y: targetY,
                rotate: targetRotate,
                scale: targetScale,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.25 }
                  : {
                      type: 'spring',
                      stiffness: isFanned ? 260 : 320,
                      damping: isFanned ? 22 : 24,
                      delay: stage === 'drop' ? idx * 0.06 : 0,
                    }
              }
              style={{ zIndex: idx + 10 }}
              className="absolute w-[84px] sm:w-[102px] aspect-[4/5] rounded-xl bg-white border-2 border-[#050505] p-1.5 shadow-[3px_4px_0px_#050505] flex flex-col"
            >
              <div
                className="relative flex-1 rounded-md border-[1.5px] border-[#050505] flex flex-col items-center justify-center gap-1.5 overflow-hidden"
                style={{ backgroundColor: `${card.color}18` }}
              >
                <div
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg border-[1.5px] border-[#050505] flex items-center justify-center text-white shadow-[2px_2px_0px_#050505]"
                  style={{ backgroundColor: card.color }}
                >
                  <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
                </div>
                <span className="font-mono text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-[#050505]">
                  {card.label}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Live Roster Counter + Editorial Cue */}
      <div className="mt-7 sm:mt-8 flex flex-col items-center gap-2 text-center">
        <div className="inline-flex items-center gap-2 font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-[#575550]">
          <span>5 Domains</span>
          <span aria-hidden="true">•</span>
          <span className="text-[#050505] tabular-nums">
            {String(displayedCount).padStart(2, '0')} Builders
          </span>
        </div>

        <div className="h-7 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={cueText}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_OUT_SILK }}
              className="font-sans text-lg sm:text-xl font-black tracking-tight text-[#050505]"
            >
              {cueText}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
