'use client';

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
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

const EASE_OUT_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.42, 0, 0.58, 1];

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
  const [isCardHovered, setIsCardHovered] = useState(false);
  const photoControls = useAnimationControls();
  const infoControls = useAnimationControls();
  const prevFlippedRef = useRef(isFlipped);

  const accentHex = ACCENT_HEX[item.accentColor] || '#4285F4';
  const displayDate = formattedDate || item.date;
  const fanShiftX = compact ? 15 : 24;

  // Imperative zero-flicker 2-card physical deck-swap synchronized cleanly with isFlipped
  useEffect(() => {
    if (prevFlippedRef.current === isFlipped) return;
    prevFlippedRef.current = isFlipped;

    if (shouldReduceMotion) {
      const reducedTransition = {
        duration: 0.36,
        ease: EASE_OUT_SILK,
        zIndex: { delay: 0.16, duration: 0 },
      };
      if (isFlipped) {
        void photoControls.start({
          x: -2,
          y: -1,
          scale: 0.99,
          rotate: -2.4,
          zIndex: 10,
          transition: reducedTransition,
        });
        void infoControls.start({
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0,
          zIndex: 20,
          transition: reducedTransition,
        });
      } else {
        void photoControls.start({
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0.8,
          zIndex: 20,
          transition: reducedTransition,
        });
        void infoControls.start({
          x: -2,
          y: -1,
          scale: 0.99,
          rotate: -2.4,
          zIndex: 10,
          transition: reducedTransition,
        });
      }
      return;
    }

    const swapTransition = {
      duration: 0.76,
      times: [0, 0.44, 1],
      ease: [EASE_IN_OUT_SMOOTH, EASE_OUT_SILK],
      zIndex: { delay: 0.33, duration: 0 },
    };

    if (isFlipped) {
      void photoControls.start({
        x: [0, -fanShiftX, -2],
        y: [0, 5, -1],
        scale: [1, 0.945, 0.99],
        rotate: [0.8, -7.5, -2.4],
        zIndex: 10,
        transition: swapTransition,
      });
      void infoControls.start({
        x: [-2, fanShiftX, 0],
        y: [-1, -5, 0],
        scale: [0.99, 1.025, 1],
        rotate: [-2.4, 6.5, 0],
        zIndex: 20,
        transition: swapTransition,
      });
    } else {
      void photoControls.start({
        x: [-2, -fanShiftX, 0],
        y: [-1, 5, 0],
        scale: [0.99, 0.945, 1],
        rotate: [-2.4, -7.5, 0.8],
        zIndex: 20,
        transition: swapTransition,
      });
      void infoControls.start({
        x: [0, fanShiftX, -2],
        y: [0, -5, -1],
        scale: [1, 1.025, 0.99],
        rotate: [0, 6.5, -2.4],
        zIndex: 10,
        transition: swapTransition,
      });
    }
  }, [isFlipped, shouldReduceMotion, fanShiftX, photoControls, infoControls]);

  // Subtle mobile one-time fan peek hinting the collector info sheet tucked behind the photo
  useEffect(() => {
    if (!hintPeek || isFlipped || shouldReduceMotion || waitForIntro) return;
    void infoControls.start({
      x: [-2, -5.5, -2],
      y: [-1, -3, -1],
      rotate: [-2.4, -4.8, -2.4],
      transition: {
        duration: 1.05,
        delay: 0.75,
        times: [0, 0.45, 1],
        ease: EASE_IN_OUT_SMOOTH,
      },
    });
  }, [hintPeek, isFlipped, shouldReduceMotion, waitForIntro, infoControls]);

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

  const handleCardMouseEnter = useCallback(() => {
    if (!compact && canHoverFlip() && !isFlipped) {
      setIsCardHovered(true);
      const hoverTransition = { duration: 0.34, ease: EASE_OUT_SILK };
      void photoControls.start({
        x: 0,
        y: -2,
        scale: 1,
        rotate: 0,
        zIndex: 20,
        transition: hoverTransition,
      });
      void infoControls.start({
        x: -4.5,
        y: -2.5,
        scale: 0.99,
        rotate: -4.2,
        zIndex: 10,
        transition: hoverTransition,
      });
    }
  }, [compact, isFlipped, photoControls, infoControls]);

  const handleCornerHoverEnter = useCallback(() => {
    if (!compact && canHoverFlip()) {
      setIsCardHovered(false);
      onHoverStart?.(item.id);
    }
  }, [compact, item.id, onHoverStart]);

  const handleCardMouseLeave = useCallback(() => {
    setIsCardHovered(false);
    if (!compact && canHoverFlip()) {
      if (!isFlipped) {
        const leaveTransition = { duration: 0.36, ease: EASE_OUT_SILK };
        void photoControls.start({
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0.8,
          zIndex: 20,
          transition: leaveTransition,
        });
        void infoControls.start({
          x: -2,
          y: -1,
          scale: 0.99,
          rotate: -2.4,
          zIndex: 10,
          transition: leaveTransition,
        });
      }
      onHoverEnd?.(item.id);
    }
  }, [compact, isFlipped, item.id, onHoverEnd, photoControls, infoControls]);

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
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
      className={`relative flex flex-col w-full ${
        isFlipped ? 'z-30' : isCardHovered ? 'z-20' : 'z-0'
      } ${className}`}
    >
      {/* Two-Card Tactile Polaroid Deck Stage: Front Photo Print <-> Tucked Collector Event Card */}
      <div className={`relative flex flex-col w-full flex-1 ${aspectClass}`}>
        <div className="relative w-full h-full flex-1 p-[2px]">
          {/* ======================== SHEET 1: CRISP POLAROID PRINT (RESTS ON TOP) ======================== */}
          <motion.div
            aria-hidden={isFlipped}
            initial={{ x: 0, y: 0, scale: 1, rotate: 0.8, zIndex: 20 }}
            animate={photoControls}
            className={`group absolute inset-[2px] flex flex-col will-change-transform ${cardRoundedClass} bg-white border-[#050505] ${
              compact
                ? 'border-[1.8px] px-[5px] pt-[5px] pb-0'
                : 'border-[2.15px] px-[7px] pt-[7px] pb-0'
            } ${
              isFlipped
                ? 'pointer-events-none shadow-[2px_3px_0px_rgba(5,5,5,0.16)]'
                : compact
                ? 'pointer-events-auto shadow-[2px_3px_0px_rgba(5,5,5,0.14)]'
                : 'pointer-events-auto shadow-[3px_4px_0px_rgba(5,5,5,0.14)] hover:shadow-[4px_6px_0px_rgba(5,5,5,0.2)]'
            }`}
          >
            {/* Crisp Dark-Outlined Photo Aperture Window */}
            <div
              className={`relative flex-1 min-h-0 w-full overflow-hidden border-[#050505] bg-[#EAE6DC] ${
                compact
                  ? 'rounded-[5.5px] border-[1.5px]'
                  : 'rounded-[6px] border-[1.8px]'
              }`}
            >
              {/* Main Photo Click -> Lightbox on Desktop, Deck-Swap on Mobile/Touch */}
              <button
                type="button"
                tabIndex={isFlipped ? -1 : 0}
                onClick={handleFrontPhotoClick}
                aria-label={
                  compact
                    ? `Show event details for ${item.eventName || item.title}`
                    : `View ${item.title}`
                }
                className="relative block w-full h-full overflow-hidden cursor-pointer active:scale-[0.99] transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#050505]"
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

                {/* Subtle Top-Left Glossy Emulsion Reflection Triangle */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 w-10 h-10 bg-gradient-to-br from-white/25 via-white/5 to-transparent"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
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

              {/* Bottom-Right Swap Button (Positioned symmetrically inside photo window) */}
              {!compact && (
                <button
                  type="button"
                  tabIndex={isFlipped ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPinOpen(item.id);
                  }}
                  onMouseEnter={handleCornerHoverEnter}
                  aria-label={`Show event details card for ${item.eventName || item.title}`}
                  aria-pressed={isFlipped}
                  title="Bring event details card forward"
                  className="absolute bottom-2.5 right-2.5 w-8 h-8 z-20 rounded-full bg-white/95 hover:bg-white text-[#111113] shadow-md flex items-center justify-center cursor-pointer transition-[opacity,transform] duration-200 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Signature White Polaroid Bottom Chin + 4 Google Calibration Dots */}
            <div
              aria-hidden="true"
              className={`shrink-0 flex items-center justify-center ${
                compact
                  ? 'pt-[5px] pb-[6px] gap-[4.5px]'
                  : 'pt-[7px] pb-[8px] gap-[6px]'
              }`}
            >
              <span
                className={`rounded-full bg-[#4285F4] ${
                  compact ? 'w-[5px] h-[5px]' : 'w-[7px] h-[7px]'
                }`}
              />
              <span
                className={`rounded-full bg-[#EA4335] ${
                  compact ? 'w-[5px] h-[5px]' : 'w-[7px] h-[7px]'
                }`}
              />
              <span
                className={`rounded-full bg-[#F9AB00] ${
                  compact ? 'w-[5px] h-[5px]' : 'w-[7px] h-[7px]'
                }`}
              />
              <span
                className={`rounded-full bg-[#34A853] ${
                  compact ? 'w-[5px] h-[5px]' : 'w-[7px] h-[7px]'
                }`}
              />
            </div>
          </motion.div>

          {/* ======================== SHEET 2: COLLECTOR EVENT INFO CARD (TUCKED BEHIND -> SWAPS TO FRONT) ======================== */}
          <motion.div
            aria-hidden={!isFlipped}
            initial={{ x: -2, y: -1, scale: 0.99, rotate: -2.4, zIndex: 10 }}
            animate={infoControls}
            onClick={() => {
              if (compact && isFlipped) {
                onFlipBack(item.id);
              }
            }}
            className={`absolute inset-[2px] overflow-hidden will-change-transform ${cardRoundedClass} border-2 border-[#050505] bg-[#0B0A0E] text-white flex flex-col justify-between ${
              isFlipped
                ? 'pointer-events-auto shadow-[0_20px_44px_-10px_rgba(5,5,5,0.5)]'
                : 'pointer-events-none shadow-[2px_3px_0px_rgba(5,5,5,0.14)]'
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

            {/* Top-Left Angled Corner Slash Wedge (Peeks visibly behind front Polaroid at rest) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-14 h-14 sm:w-16 sm:h-16 z-10"
              style={{
                backgroundColor: accentHex,
                clipPath: 'polygon(0 0, 100% 0, 0 100%)',
              }}
            />

            {/* Top Meta Row: Date Pill + Swap-Back Control */}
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
                aria-label="Return to photo card"
                title="Return to photo card"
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
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

export const PhotoFlipCard = memo(PhotoFlipCardBase);
