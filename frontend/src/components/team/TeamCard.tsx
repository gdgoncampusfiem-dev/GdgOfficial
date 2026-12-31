'use client';

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { RotateCw, RotateCcw } from 'lucide-react';
import { GoogleColor, TeamMember } from '@/data/team';
import { GithubIcon, InstagramIcon, LinkedinIcon } from './TeamSocialIcons';

const ACCENT_HEX: Record<GoogleColor, string> = {
  blue: '#4285F4',
  red: '#EA4335',
  yellow: '#F9AB00',
  green: '#34A853',
};

export type SocialPlatform = 'Instagram' | 'LinkedIn' | 'GitHub';

interface TeamCardProps {
  member: TeamMember;
  cardKey: string;
  isFlipped: boolean;
  onPinOpen: (key: string) => void;
  onFlipBack: (key: string) => void;
  onHoverStart?: (key: string) => void;
  onHoverEnd?: (key: string) => void;
  onMissingLink?: (memberName: string, platform: SocialPlatform) => void;
  sizes: string;
  priority?: boolean;
  quality?: number;
  className?: string;
  aspectClass?: string;
  compact?: boolean;
  hintPeek?: boolean;
  showFrontSocialHotspots?: boolean;
}

function canHoverFlip(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}

function normalizeSocialUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed === '#' || trimmed === '-' || /^n\/?a$/i.test(trimmed)) {
    return null;
  }
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.href;
  } catch {
    return null;
  }
}

const EASE_OUT_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.42, 0, 0.58, 1];

function TeamCardBase({
  member,
  cardKey,
  isFlipped,
  onPinOpen,
  onFlipBack,
  onHoverStart,
  onHoverEnd,
  onMissingLink,
  sizes,
  priority = false,
  quality = 90,
  className = '',
  aspectClass = 'aspect-[4/5]',
  compact = false,
  hintPeek = false,
  showFrontSocialHotspots = true,
}: TeamCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isCardHovered, setIsCardHovered] = useState(false);
  const photoControls = useAnimationControls();
  const infoControls = useAnimationControls();
  const prevFlippedRef = useRef(isFlipped);

  const accentHex = ACCENT_HEX[member.accentColor] || '#4285F4';
  const fanShiftX = compact ? 15 : 24;
  const instagramHref = normalizeSocialUrl(member.instagramUrl);
  const linkedinHref = normalizeSocialUrl(member.linkedinUrl);
  const githubHref = normalizeSocialUrl(member.githubUrl);
  const socialIconClass = compact
    ? 'w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]'
    : 'w-[18px] h-[18px] sm:w-5 sm:h-5';
  const socialBtnClass =
    'p-1.5 sm:p-1 text-white/95 hover:text-white hover:scale-110 active:scale-95 transition-all cursor-pointer rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-white';

  // Imperative zero-flicker 2-card physical deck-swap synchronized with isFlipped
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

  // Subtle one-time fan peek hinting the name card tucked behind the photo
  useEffect(() => {
    if (!hintPeek || isFlipped || shouldReduceMotion) return;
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
  }, [hintPeek, isFlipped, shouldReduceMotion, infoControls]);

  const handleCardMouseEnter = useCallback(() => {
    if (!canHoverFlip() || isFlipped) return;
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
  }, [isFlipped, photoControls, infoControls]);

  const handleCornerHoverEnter = useCallback(() => {
    if (canHoverFlip()) {
      setIsCardHovered(false);
      onHoverStart?.(cardKey);
    }
  }, [cardKey, onHoverStart]);

  const handleCardMouseLeave = useCallback(() => {
    setIsCardHovered(false);
    if (!canHoverFlip()) return;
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
    onHoverEnd?.(cardKey);
  }, [isFlipped, cardKey, onHoverEnd, photoControls, infoControls]);

  const handleFrontClick = useCallback(() => {
    onPinOpen(cardKey);
  }, [cardKey, onPinOpen]);

  return (
    <div
      data-team-card=""
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
      className={`relative flex flex-col w-full ${
        isFlipped ? 'z-30' : isCardHovered ? 'z-20' : 'z-0'
      } ${className}`}
    >
      {/* Two-Card Tactile Polaroid Deck Stage: Front Portrait <-> Tucked Member Name Card */}
      <div className={`relative flex flex-col w-full flex-1 ${aspectClass}`}>
        <div className="relative w-full h-full flex-1 p-[2px]">
          {/* ======================== SHEET 1: CRISP POLAROID PRINT (RESTS ON TOP) ======================== */}
          <motion.div
            aria-hidden={isFlipped}
            initial={{ x: 0, y: 0, scale: 1, rotate: 0.8, zIndex: 20 }}
            animate={photoControls}
            className={`group absolute inset-[2px] flex flex-col rounded-xl bg-white border-[#050505] ${
              compact
                ? 'border-[1.8px] p-[5px]'
                : 'border-[2.15px] p-[7px]'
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
              {/* Click anywhere on the portrait to swap and reveal the member's name */}
              <button
                type="button"
                tabIndex={isFlipped ? -1 : 0}
                onClick={handleFrontClick}
                aria-label={`Reveal name and role for ${member.name}`}
                aria-pressed={isFlipped}
                className="relative block w-full h-full overflow-hidden cursor-pointer active:scale-[0.99] transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#050505]"
              >
                <Image
                  src={member.imageUrl}
                  alt={`${member.name} — ${member.role}`}
                  fill
                  priority={priority}
                  quality={quality}
                  sizes={sizes}
                  draggable={false}
                  className="object-cover object-top pointer-events-none select-none transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />

                {/* Subtle Top-Left Glossy Emulsion Reflection Triangle */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 w-10 h-10 bg-gradient-to-br from-white/25 via-white/5 to-transparent"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
                />

                {/* Subtle Bottom Edge Scrim on Desktop Hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-10 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                />
              </button>

              {/* Clickable Transparent Hotspots over Baked-In Corner Social Logos on Front Poster */}
              {showFrontSocialHotspots && (
                <>
                  {linkedinHref ? (
                    <a
                      href={linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isFlipped ? -1 : 0}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`${member.name} LinkedIn`}
                      title={`${member.name} on LinkedIn`}
                      className="absolute top-0 left-0 w-[18%] sm:w-[14.5%] aspect-square z-20 rounded-br-lg cursor-pointer hover:bg-white/15 active:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                    />
                  ) : (
                    <button
                      type="button"
                      tabIndex={isFlipped ? -1 : 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMissingLink?.(member.name, 'LinkedIn');
                      }}
                      aria-label={`${member.name} LinkedIn (unavailable)`}
                      title="LinkedIn link unavailable"
                      className="absolute top-0 left-0 w-[18%] sm:w-[14.5%] aspect-square z-20 rounded-br-lg cursor-pointer hover:bg-white/15 active:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                    />
                  )}

                  {githubHref ? (
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isFlipped ? -1 : 0}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`${member.name} GitHub`}
                      title={`${member.name} on GitHub`}
                      className="absolute top-0 right-0 w-[18%] sm:w-[14.5%] aspect-square z-20 rounded-bl-lg cursor-pointer hover:bg-white/15 active:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                    />
                  ) : (
                    <button
                      type="button"
                      tabIndex={isFlipped ? -1 : 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMissingLink?.(member.name, 'GitHub');
                      }}
                      aria-label={`${member.name} GitHub (unavailable)`}
                      title="GitHub link unavailable"
                      className="absolute top-0 right-0 w-[18%] sm:w-[14.5%] aspect-square z-20 rounded-bl-lg cursor-pointer hover:bg-white/15 active:bg-white/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                    />
                  )}
                </>
              )}

              {/* Bottom-Right Swap Trigger Button (mirrors Gallery PhotoFlipCard) */}
              <button
                type="button"
                tabIndex={isFlipped ? -1 : 0}
                onClick={(e) => {
                  e.stopPropagation();
                  onPinOpen(cardKey);
                }}
                onMouseEnter={handleCornerHoverEnter}
                aria-label={`Show name card for ${member.name}`}
                aria-pressed={isFlipped}
                title="Flip to see name"
                className={`absolute ${
                  compact ? 'bottom-2 right-2 w-7 h-7' : 'bottom-2.5 right-2.5 w-8 h-8'
                } z-20 rounded-full bg-white/95 hover:bg-white text-[#111113] shadow-md flex items-center justify-center cursor-pointer transition-[opacity,transform] duration-200 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white`}
              >
                <RotateCw className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
              </button>
            </div>
          </motion.div>

          {/* ======================== SHEET 2: MEMBER NAME CARD (TUCKED BEHIND -> SWAPS TO FRONT) ======================== */}
          <motion.div
            aria-hidden={!isFlipped}
            initial={{ x: -2, y: -1, scale: 0.99, rotate: -2.4, zIndex: 10 }}
            animate={infoControls}
            onClick={() => {
              if (isFlipped) {
                onFlipBack(cardKey);
              }
            }}
            className={`absolute inset-[2px] overflow-hidden rounded-xl border-2 border-[#050505] bg-[#0B0A0E] text-white flex flex-col justify-between cursor-pointer ${
              isFlipped
                ? 'pointer-events-auto shadow-[0_20px_44px_-10px_rgba(5,5,5,0.5)]'
                : 'pointer-events-none shadow-[2px_3px_0px_rgba(5,5,5,0.14)]'
            }`}
          >
            {/* Reuses identical front image URL cleanly with zero duplicate network download */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <Image
                src={member.imageUrl}
                alt=""
                fill
                loading="lazy"
                quality={quality}
                sizes={sizes}
                draggable={false}
                className="object-cover object-top grayscale contrast-125 scale-110 opacity-20"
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
              className="pointer-events-none absolute top-0 left-0 w-12 h-12 sm:w-14 sm:h-14 z-10"
              style={{
                backgroundColor: accentHex,
                clipPath: 'polygon(0 0, 100% 0, 0 100%)',
              }}
            />

            {/* Top Control Row: Swap-Back Control */}
            <div
              className={`relative z-20 flex items-start justify-end ${
                compact ? 'p-2 sm:p-3' : 'p-3 sm:p-3.5'
              }`}
            >
              <button
                type="button"
                tabIndex={isFlipped ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  onFlipBack(cardKey);
                }}
                aria-label={`Return to photo of ${member.name}`}
                title="Return to photo card"
                className={`w-7 h-7 ${
                  compact ? 'sm:w-7 sm:h-7' : 'sm:w-8 sm:h-8'
                } rounded-full bg-white text-[#050505] border-2 border-[#050505] shadow-[2px_2px_0px_#050505] hover:scale-110 active:scale-95 transition-transform flex items-center justify-center cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white`}
              >
                <RotateCcw className={compact ? 'w-3.5 h-3.5 sm:w-3 sm:h-3' : 'w-3.5 h-3.5'} />
              </button>
            </div>

            {/* Center Dramatic Diagonal Nameplate Band with Person's Name & Domain */}
            <div className="relative z-20 my-auto px-1">
              <div
                className={`-rotate-2 -mx-2 bg-[#141218]/95 border-y-2 shadow-[0_6px_18px_rgba(0,0,0,0.55)] text-center ${
                  compact ? 'px-2.5 py-2 sm:px-4 sm:py-3' : 'px-3 py-2.5 sm:px-5 sm:py-3.5'
                }`}
                style={{ borderColor: accentHex }}
              >
                <p
                  className={`font-sans font-black uppercase tracking-tight text-white leading-[1.06] drop-shadow-[2px_2px_0px_#050505] break-words ${
                    compact
                      ? 'text-[14px] sm:text-[18px] md:text-[20px]'
                      : 'text-[14.5px] sm:text-lg md:text-[22px]'
                  }`}
                >
                  {member.name}
                </p>
                <p
                  className={`font-mono font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-white/75 mt-1 leading-tight ${
                    compact
                      ? 'text-[8px] sm:text-[10px]'
                      : 'text-[8.5px] sm:text-[11px]'
                  }`}
                >
                  {member.domain || member.role}
                </p>
              </div>
            </div>

            {/* Bottom Row: Equally Spaced Social Buttons */}
            <div className="relative z-20">
              <div
                className={`flex items-center justify-evenly ${
                  compact ? 'px-2.5 pb-2.5 pt-1 sm:px-4 sm:pb-4' : 'px-3 pb-3 pt-1 sm:px-4 sm:pb-4'
                }`}
              >
                {instagramHref ? (
                    <a
                      href={instagramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`${member.name} Instagram`}
                      title={`${member.name} on Instagram`}
                      className={socialBtnClass}
                    >
                      <InstagramIcon className={socialIconClass} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMissingLink?.(member.name, 'Instagram');
                      }}
                      aria-label={`${member.name} Instagram (unavailable)`}
                      title="Instagram link unavailable"
                      className={socialBtnClass}
                    >
                      <InstagramIcon className={socialIconClass} />
                    </button>
                  )}

                  {linkedinHref ? (
                    <a
                      href={linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`${member.name} LinkedIn`}
                      title={`${member.name} on LinkedIn`}
                      className={socialBtnClass}
                    >
                      <LinkedinIcon className={socialIconClass} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMissingLink?.(member.name, 'LinkedIn');
                      }}
                      aria-label={`${member.name} LinkedIn (unavailable)`}
                      title="LinkedIn link unavailable"
                      className={socialBtnClass}
                    >
                      <LinkedinIcon className={socialIconClass} />
                    </button>
                  )}

                  {githubHref ? (
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`${member.name} GitHub`}
                      title={`${member.name} on GitHub`}
                      className={socialBtnClass}
                    >
                      <GithubIcon className={socialIconClass} />
                    </a>
                  ) : (
                    <button
                      type="button"
                      tabIndex={isFlipped ? 0 : -1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMissingLink?.(member.name, 'GitHub');
                      }}
                      aria-label={`${member.name} GitHub (unavailable)`}
                      title="GitHub link unavailable"
                      className={socialBtnClass}
                    >
                      <GithubIcon className={socialIconClass} />
                    </button>
                  )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export const TeamCard = memo(TeamCardBase);
