'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryItem } from '@/data/gallery';

interface MobileCardHandDeckProps {
  remainingItems: GalleryItem[];
  hasMore: boolean;
  onExpandMore: () => void;
  onCollapse: () => void;
  onSelectPhoto: (item: GalleryItem) => void;
}

function getSignedCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

/**
 * Interactive Minimal Playing-Card Hand Deck for Mobile / Android:
 * Fanned Polaroid cards held in a symmetric curve with left/right touch swipe,
 * bare minimal index stepper, and an understated circular Down-Arrow expand control.
 */
export function MobileCardHandDeck({
  remainingItems,
  hasMore,
  onExpandMore,
  onCollapse,
  onSelectPhoto,
}: MobileCardHandDeckProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const total = remainingItems.length;
  const safeActiveIdx = total > 0 ? ((activeIdx % total) + total) % total : 0;

  const stepCard = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setActiveIdx((prev) => ((prev + delta) % total + total) % total);
    },
    [total]
  );

  const handleFrontDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (total <= 1) return;
      const offsetThreshold = 38;
      const velocityThreshold = 260;

      if (info.offset.x < -offsetThreshold || info.velocity.x < -velocityThreshold) {
        stepCard(1);
      } else if (info.offset.x > offsetThreshold || info.velocity.x > velocityThreshold) {
        stepCard(-1);
      }
    },
    [stepCard, total]
  );

  // When all photos are expanded into the masonry grid, show matching minimal upward return trigger
  if (!hasMore || total === 0) {
    return (
      <div className="mt-9 flex flex-col items-center justify-center">
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Show fewer photos"
          className="group flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border-[1.75px] border-[#050505] bg-white text-[#050505] shadow-[2px_2px_0px_#050505] group-active:translate-y-0.5 group-active:shadow-[1px_1px_0px_#050505] transition-all">
            <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#575550]">
            Show less
          </span>
        </button>
      </div>
    );
  }

  // Keep hand symmetric: 5 cards (-2..+2) when >= 5 remain, or 3 balanced cards (-1..+1) when 3–4 remain
  const maxFanRadius = total >= 5 ? 2 : total >= 3 ? 1 : total === 2 ? 1 : 0;
  const visibleEntries = remainingItems
    .map((item, idx) => ({
      item,
      idx,
      offset: getSignedCircularOffset(idx, safeActiveIdx, total),
    }))
    .filter(({ offset }) =>
      total === 2 ? offset === 0 || offset === 1 : Math.abs(offset) <= maxFanRadius
    );

  return (
    <div className="mt-8 sm:mt-10 flex flex-col items-center select-none">
      {/* Curved Playing-Card Hand Stage (touch-action: pan-y keeps Android vertical scroll silky) */}
      <div
        style={{ touchAction: 'pan-y' }}
        className="relative w-full max-w-[350px] sm:max-w-[420px] h-[232px] sm:h-[272px] flex items-center justify-center overflow-visible"
      >
        {visibleEntries.map(({ item, idx, offset }) => {
          const isCenter = offset === 0;
          const absOffset = Math.abs(offset);

          const targetX = offset * 38;
          const targetY = isCenter ? -8 : absOffset === 1 ? 8 : 22;
          const targetRotate = offset * 10.5;
          const targetScale = isCenter ? 1 : absOffset === 1 ? 0.91 : 0.82;
          const cardZIndex = isCenter ? 30 : absOffset === 1 ? 20 : 10;

          return (
            <motion.div
              key={item.id}
              initial={false}
              animate={{
                x: targetX,
                y: targetY,
                rotate: targetRotate,
                scale: targetScale,
                opacity: absOffset >= 2 ? 0.94 : 1,
                zIndex: cardZIndex,
              }}
              transition={
                shouldReduceMotion
                  ? { duration: 0.2 }
                  : {
                      type: 'spring',
                      stiffness: 320,
                      damping: 28,
                      mass: 0.85,
                    }
              }
              drag={isCenter && total > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.48}
              dragDirectionLock
              whileDrag={isCenter ? { scale: 1.03, cursor: 'grabbing' } : undefined}
              onDragEnd={isCenter ? handleFrontDragEnd : undefined}
              style={{
                originX: 0.5,
                originY: 0.92,
                touchAction: 'pan-y',
              }}
              onClick={() => {
                if (isCenter) {
                  onSelectPhoto(item);
                } else {
                  setActiveIdx(idx);
                }
              }}
              role="button"
              tabIndex={isCenter ? 0 : -1}
              onKeyDown={(e) => {
                if (!isCenter) return;
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  stepCard(1);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  stepCard(-1);
                } else if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectPhoto(item);
                }
              }}
              aria-label={
                isCenter
                  ? `${item.eventName || item.title} (${safeActiveIdx + 1} of ${total}). Swipe left or right, or tap to open.`
                  : `Bring ${item.title} to front`
              }
              className={`absolute w-[156px] sm:w-[186px] aspect-[4/4.65] flex flex-col rounded-xl bg-white border-[#050505] border-[1.8px] px-[5px] pt-[5px] pb-0 cursor-pointer will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#050505] ${
                isCenter
                  ? 'shadow-[4px_6px_0px_rgba(5,5,5,0.2)]'
                  : 'shadow-[2px_3px_0px_rgba(5,5,5,0.14)]'
              }`}
            >
              {/* Pure Dark-Bordered Polaroid Aperture */}
              <div className="relative flex-1 min-h-0 w-full overflow-hidden rounded-[5.5px] border-[1.5px] border-[#050505] bg-[#EAE6DC]">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 160px, 190px"
                  quality={80}
                  draggable={false}
                  className="object-cover pointer-events-none select-none saturate-[1.06] contrast-[1.02]"
                />
              </div>

              {/* 4-Dot Calibration Chin */}
              <div
                aria-hidden="true"
                className="shrink-0 flex items-center justify-center pt-[5px] pb-[6px] gap-[4.5px]"
              >
                <span className="w-[5px] h-[5px] rounded-full bg-[#4285F4]" />
                <span className="w-[5px] h-[5px] rounded-full bg-[#EA4335]" />
                <span className="w-[5px] h-[5px] rounded-full bg-[#F9AB00]" />
                <span className="w-[5px] h-[5px] rounded-full bg-[#34A853]" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bare Minimal Index Stepper + Compact Circular Down-Arrow Expand Control */}
      <div className="mt-1 flex flex-col items-center gap-3.5">
        {total > 1 && (
          <div className="inline-flex items-center gap-1.5 text-[#575550]">
            <button
              type="button"
              onClick={() => stepCard(-1)}
              aria-label="Previous card in hand"
              className="p-1.5 rounded-full text-[#575550] hover:text-[#050505] active:scale-90 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[10.5px] font-semibold tracking-[0.2em] text-[#575550] min-w-[38px] text-center">
              {safeActiveIdx + 1}/{total}
            </span>
            <button
              type="button"
              onClick={() => stepCard(1)}
              aria-label="Next card in hand"
              className="p-1.5 rounded-full text-[#575550] hover:text-[#050505] active:scale-90 transition-all cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onExpandMore}
          aria-label={`View more photos (${total} remaining)`}
          className="group flex flex-col items-center gap-1.5 cursor-pointer focus:outline-none"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full border-[1.75px] border-[#050505] bg-white text-[#050505] shadow-[2px_2px_0px_#050505] group-active:translate-y-0.5 group-active:shadow-[1px_1px_0px_#050505] transition-all">
            <motion.span
              aria-hidden="true"
              animate={shouldReduceMotion ? undefined : { y: [0, 2, 0] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <ArrowDown className="w-4 h-4" />
            </motion.span>
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#575550]">
            View more
          </span>
        </button>
      </div>
    </div>
  );
}
