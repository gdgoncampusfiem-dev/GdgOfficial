'use client';

import { memo, useCallback } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { Maximize2, RotateCw, RotateCcw, MapPin } from 'lucide-react';
import { GalleryItem } from '@/data/gallery';

const ACCENT_HEX: Record<GalleryItem['accentColor'], string> = {
  blue: '#4285F4',
  red: '#EA4335',
  yellow: '#F9AB00',
  green: '#34A853',
};

interface PhotoFlipCardProps {
  item: GalleryItem;
  formattedDate: string;
  isFlipped: boolean;
  onPinOpen: (id: string) => void;
  onFlipBack: (id: string) => void;
  onHoverStart?: (id: string) => void;
  onHoverEnd?: (id: string) => void;
  onOpenLightbox: (item: GalleryItem) => void;
  sizes: string;
  priority?: boolean;
  quality?: number;
  className?: string;
  aspectClass?: string;
  cardRoundedClass?: string;
  compact?: boolean;
  hintPeek?: boolean;
  waitForIntro?: boolean;
  animateEnter?: boolean;
  enterDelay?: number;
  enterFrom?: { x?: number; y?: number; scale?: number; rotate?: number };
}

function canHoverFlip(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}

function PhotoFlipCardBase({
  item,
  formattedDate,
  isFlipped,
  onPinOpen,
  onFlipBack,
  onHoverStart,
  onHoverEnd,
  onOpenLightbox,
  sizes,
  priority = false,
  quality = 85,
  className = '',
  aspectClass = 'h-full',
  cardRoundedClass = 'rounded-xl',
  compact = false,
  hintPeek = false,
  waitForIntro = false,
  animateEnter = false,
  enterDelay = 0,
  enterFrom,
}: PhotoFlipCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const accentHex = ACCENT_HEX[item.accentColor] || '#4285F4';
  const displayDate = formattedDate || item.date;

  const originX = enterFrom?.x ?? 0;
  const originY = enterFrom?.y ?? 58;
  const originScale = enterFrom?.scale ?? 0.68;
  const originRotate = enterFrom?.rotate ?? 0;

  const hiddenEntry = shouldReduceMotion
    ? {
        opacity: 0,
        x: Number((originX * 0.5).toFixed(1)),
        y: Number((originY * 0.5).toFixed(1)),
        scale: 0.86,
        rotate: 0,
      }
    : {
        opacity: 0,
        x: originX,
        y: originY,
        scale: originScale,
        rotate: originRotate,
      };

  const visibleState = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 };
  const initialMotion = waitForIntro || animateEnter ? hiddenEntry : false;
  const animateMotion = waitForIntro ? hiddenEntry : visibleState;

  const handleCornerHoverEnter = useCallback(() => {
    if (!compact && canHoverFlip()) {
      onHoverStart?.(item.id);
    }
  }, [compact, item.id, onHoverStart]);

  const handleCardMouseLeave = useCallback(() => {
    if (!compact && canHoverFlip()) {
      onHoverEnd?.(item.id);
    }
  }, [compact, item.id, onHoverEnd]);

  const handleFrontPhotoClick = useCallback(() => {
    if (compact || !canHoverFlip()) {
      onPinOpen(item.id);
      return;
    }
    onOpenLightbox(item);
  }, [compact, item, onOpenLightbox, onPinOpen]);

  return (
    <motion.div
      initial={initialMotion}
      animate={animateMotion}
      transition={{
        duration: shouldReduceMotion ? (compact ? 0.72 : 0.82) : compact ? 1.12 : 1.25,
        delay: waitForIntro ? 0 : shouldReduceMotion ? Number((enterDelay * 0.8).toFixed(2)) : enterDelay,
        ease: [0.19, 1, 0.22, 1],
      }}
      onMouseLeave={handleCardMouseLeave}
      className={`relative flex flex-col w-full ${isFlipped ? 'z-30' : 'z-0'} ${className}`}
    >
      {/* Dedicated non-transformed perspective stage so 3D depth never flattens */}
      <div className={`gallery-flip-scene relative flex flex-col w-full flex-1 ${aspectClass}`}>
        <div
          data-flipped={isFlipped ? 'true' : 'false'}
          className={`gallery-flip-inner relative w-full h-full flex-1 ${
            hintPeek && !isFlipped && !shouldReduceMotion ? 'animate-gallery-peek' : ''
          }`}
        >
          {/* ======================== FRONT FACE (SLIM SINGLE-COLOR GDG ON CAMPUS FRAME) ======================== */}
          <div
            aria-hidden={isFlipped}
            style={{ backgroundColor: accentHex }}
            className={`gallery-flip-face gallery-flip-front group absolute inset-0 w-full h-full overflow-hidden ${cardRoundedClass} ${
              compact ? 'p-[2px]' : 'p-[2.5px]'
            } shadow-[0_6px_18px_-6px_rgba(5,5,5,0.14)] transition-[transform,box-shadow] duration-300 ${
              isFlipped
                ? 'pointer-events-none'
                : 'pointer-events-auto hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-8px_rgba(5,5,5,0.22)]'
            }`}
          >
            {/* Main Photo Aperture Click -> Lightbox on Desktop, Tap-to-Flip on Mobile/Touch */}
            <button
              type="button"
              tabIndex={isFlipped ? -1 : 0}
              onClick={handleFrontPhotoClick}
              aria-label={
                compact
                  ? `Flip card for details about ${item.eventName || item.title}`
                  : `View ${item.title}`
              }
              className="relative block w-full h-full overflow-hidden rounded-[9.5px] bg-[#EAE6DC] cursor-pointer active:scale-[0.99] transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                priority={priority}
                quality={quality}
                sizes={sizes}
                className="object-cover saturate-[1.06] contrast-[1.02] transition-transform duration-700 ease-out group-hover:scale-[1.035]"
              />

              {!compact && (
                <>
                  {/* Subtle Bottom Edge Scrim for Crisp Corner Icon Contrast on Desktop Hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-10 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  />

                  {/* Bottom-Left Zoom Button (Invisible at rest on Desktop) */}
                  <span className="pointer-events-none absolute bottom-2.5 left-2.5 w-8 h-8 z-20 rounded-full bg-white/95 text-[#111113] shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </>
              )}
            </button>

            {/* Bottom-Right Flip Button (Desktop Hover/Focus Only — Mobile stays 100% photo-pure) */}
            {!compact && (
              <button
                type="button"
                tabIndex={isFlipped ? -1 : 0}
                onClick={(e) => {
                  e.stopPropagation();
                  onPinOpen(item.id);
                }}
                onMouseEnter={handleCornerHoverEnter}
                aria-label={`Flip card for details about ${item.eventName || item.title}`}
                aria-pressed={isFlipped}
                title="Flip for event details"
                className="absolute bottom-3 right-3 w-8 h-8 z-20 rounded-full bg-white/95 hover:bg-white text-[#111113] shadow-md flex items-center justify-center cursor-pointer transition-[opacity,transform] duration-200 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* ======================== BACK FACE (CREATIVE COLLECTOR POSTER CARD) ======================== */}
          <div
            aria-hidden={!isFlipped}
            onClick={() => {
              if (compact && isFlipped) {
                onFlipBack(item.id);
              }
            }}
            className={`gallery-flip-face gallery-flip-back absolute inset-0 w-full h-full overflow-hidden ${cardRoundedClass} border-2 border-[#050505] bg-[#0B0A0E] text-white shadow-[0_20px_44px_-10px_rgba(5,5,5,0.5)] flex flex-col justify-between ${
              isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {/* Reuses identical front image URL cleanly with zero duplicate network download */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <Image
                src={item.imageUrl}
                alt=""
                fill
                loading="lazy"
                quality={quality}
                sizes={sizes}
                className="object-cover grayscale contrast-125 scale-110 opacity-20"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-[#09090B]/60" />
            </div>

            {/* Concentric Bullseye Target Rings Backdrop */}
            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
              preserveAspectRatio="xMidYMid slice"
            >
              <circle
                cx="120"
                cy="112"
                r="96"
                fill="none"
                stroke={accentHex}
                strokeWidth="1.5"
                strokeOpacity="0.22"
                strokeDasharray="4 6"
              />
              <circle
                cx="120"
                cy="112"
                r="72"
                fill="none"
                stroke={accentHex}
                strokeWidth="14"
                strokeOpacity="0.26"
              />
              <circle
                cx="120"
                cy="112"
                r="42"
                fill={accentHex}
                fillOpacity="0.24"
              />
              <circle
                cx="222"
                cy="18"
                r="30"
                fill="none"
                stroke={accentHex}
                strokeWidth="6"
                strokeOpacity="0.55"
              />
              <circle
                cx="222"
                cy="18"
                r="18"
                fill="none"
                stroke={accentHex}
                strokeWidth="4"
                strokeOpacity="0.8"
              />
            </svg>

            {/* Top-Left Angled Corner Slash Wedge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-14 h-14 sm:w-16 sm:h-16 z-10"
              style={{
                backgroundColor: accentHex,
                clipPath: 'polygon(0 0, 100% 0, 0 100%)',
              }}
            />

            {/* Top Meta Row: Date Pill + Flip-Back Control */}
            <div
              className={`relative z-20 flex items-start justify-between gap-2 ${
                compact ? 'p-2 sm:p-3' : 'p-3 sm:p-4'
              }`}
            >
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0B0A0E]/90 border border-white/25 font-mono font-bold uppercase tracking-[0.14em] text-white shadow-[2px_2px_0px_#050505] ${
                  compact ? 'text-[9px] sm:text-[10px]' : 'text-[10px] sm:text-[11px]'
                }`}
              >
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: accentHex }}
                />
                {displayDate}
              </span>

              <button
                type="button"
                tabIndex={isFlipped ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  onFlipBack(item.id);
                }}
                aria-label="Flip back to photo"
                title="Flip back to photo"
                className={`${
                  compact ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-8 h-8'
                } rounded-full bg-white text-[#050505] border-2 border-[#050505] shadow-[2px_2px_0px_#050505] hover:scale-110 active:scale-95 transition-transform flex items-center justify-center cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white`}
              >
                <RotateCcw className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
              </button>
            </div>

            {/* Center-Bottom Dramatic Diagonal Nameplate Band */}
            <div className="relative z-20 my-auto px-1">
              <div
                className={`-rotate-2 -mx-2 bg-[#141218]/95 border-y-2 shadow-[0_6px_18px_rgba(0,0,0,0.55)] ${
                  compact ? 'px-3.5 py-2 sm:px-5 sm:py-2.5' : 'px-5 py-3 sm:px-6 sm:py-3.5'
                }`}
                style={{ borderColor: accentHex }}
              >
                {item.eventName && (
                  <p
                    className={`font-sans font-black uppercase tracking-tight text-white leading-[1.04] drop-shadow-[2px_2px_0px_#050505] line-clamp-2 ${
                      compact
                        ? 'text-[13px] sm:text-base'
                        : 'text-base sm:text-lg xl:text-[22px]'
                    }`}
                  >
                    {item.eventName}
                  </p>
                )}
                <p
                  className={`font-mono font-semibold text-white/80 leading-snug ${
                    compact
                      ? 'hidden sm:block sm:mt-1 sm:text-[11px] sm:line-clamp-1'
                      : 'mt-1 text-[11px] sm:text-xs line-clamp-1'
                  }`}
                >
                  {item.title}
                </p>
              </div>
            </div>

            {/* Bottom Venue Meta + View Lightbox Action */}
            <div className="relative z-20">
              <div
                className={`flex items-center justify-between gap-2 ${
                  compact ? 'px-2.5 pb-2 pt-1 sm:px-3.5 sm:pb-2.5' : 'px-4 pb-3 pt-1'
                }`}
              >
                {item.location ? (
                  <p
                    className={`inline-flex items-center gap-1 font-mono uppercase tracking-wider text-white/70 truncate ${
                      compact ? 'text-[9px] sm:text-[10px]' : 'text-[10px]'
                    }`}
                  >
                    <MapPin className="w-3 h-3 shrink-0" style={{ color: accentHex }} />
                    <span className="truncate">{item.location}</span>
                  </p>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLightbox(item);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white hover:opacity-90 text-[#050505] font-mono font-black uppercase tracking-wider shadow-[2px_2px_0px_#050505] transition-opacity cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    compact ? 'text-[9px] sm:text-[10px]' : 'text-[10px]'
                  }`}
                >
                  <Maximize2 className="w-2.5 h-2.5" />
                  <span>View</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export const PhotoFlipCard = memo(PhotoFlipCardBase);
