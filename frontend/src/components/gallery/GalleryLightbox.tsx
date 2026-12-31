'use client';

import { useEffect, useCallback, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryItem } from '@/data/gallery';

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface GalleryLightboxProps {
  item: GalleryItem | null;
  currentIndex: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function GalleryLightbox({
  item,
  currentIndex,
  total,
  onClose,
  onPrev,
  onNext,
}: GalleryLightboxProps) {
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const shouldReduceMotion = useReducedMotion();
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);

  const handleClose = useCallback(() => {
    setSlideDir(0);
    onClose();
  }, [onClose]);

  const handlePrev = useCallback(() => {
    setSlideDir(-1);
    onPrev();
  }, [onPrev]);

  const handleNext = useCallback(() => {
    setSlideDir(1);
    onNext();
  }, [onNext]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    },
    [handleClose, handlePrev, handleNext]
  );

  useEffect(() => {
    if (!item) return;

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [item, handleKeyDown]);

  if (!mounted) return null;

  const slideOffset = shouldReduceMotion || slideDir === 0 ? 0 : slideDir * 24;

  return createPortal(
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-[9999] flex flex-col justify-between p-4 sm:p-7 md:p-10 select-none"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          {/* Matte Dark Canvas Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-[#050505]/96"
            onClick={handleClose}
          />

          {/* Top Bar: Plain Counter + Cross Button Only */}
          <div className="relative z-20 flex items-center justify-between w-full shrink-0">
            <div className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em] text-[#F4F1EA] tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#8E8E93] hover:text-[#F4F1EA] transition-colors cursor-pointer"
              aria-label="Close Lightbox"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Stage Row: Arrows + True-Aspect Photo (No Letterbox Bars) */}
          <div
            className="relative z-20 flex-1 min-h-0 flex items-center justify-between gap-2 sm:gap-6 my-3 sm:my-4"
            onClick={handleClose}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              className="shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-white/55 hover:text-[#F4F1EA] transition-colors cursor-pointer"
              aria-label="Previous Image"
            >
              <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>

            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: slideOffset }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -slideOffset }}
              transition={{
                duration: shouldReduceMotion ? 0.12 : 0.24,
                ease: [0.16, 1, 0.3, 1],
              }}
              drag={shouldReduceMotion ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x > 60 || info.velocity.x > 300) {
                  handlePrev();
                } else if (info.offset.x < -60 || info.velocity.x < -300) {
                  handleNext();
                }
              }}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 min-w-0 h-full flex items-center justify-center cursor-grab active:cursor-grabbing"
            >
              <Image
                src={item.imageUrl}
                alt={item.title}
                width={2400}
                height={1800}
                priority
                quality={95}
                sizes="(max-width: 768px) 84vw, 78vw"
                style={{ width: 'auto', height: 'auto' }}
                className="max-h-[64vh] sm:max-h-[68vh] max-w-full object-contain rounded-lg pointer-events-none"
              />
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-white/55 hover:text-[#F4F1EA] transition-colors cursor-pointer"
              aria-label="Next Image"
            >
              <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>
          </div>

          {/* Bottom Editorial Caption — Date & Title Only */}
          <motion.div
            key={`caption-${item.id}`}
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0.12 : 0.22,
              delay: shouldReduceMotion ? 0 : 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 max-w-2xl mx-auto text-center shrink-0 px-2"
          >
            <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-[#8E8E93]">
              {item.date}
            </p>
            <h3 className="text-base sm:text-lg font-bold text-[#F4F1EA] tracking-tight mt-1">
              {item.title}
            </h3>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
