'use client';

import { useEffect, useRef, useState, useCallback, type RefObject } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { StudioRangefinderCamera, type StudioCameraStage } from './StudioRangefinderCamera';

interface DockTarget {
  deltaX: number;
  deltaY: number;
  targetScale: number;
}

interface GalleryIntroOverlayProps {
  mobileCameraRef?: RefObject<HTMLSpanElement | null>;
  desktopCameraRef?: RefObject<HTMLSpanElement | null>;
  onCameraArrive?: () => void;
  onComplete: () => void;
}

// 16 crisp tapered radial flash beams emitted behind the camera when the flash fires
const FLASH_RAYS = Array.from({ length: 16 }, (_, idx) => {
  const rad = (idx * 22.5 * Math.PI) / 180;
  const isMajor = idx % 2 === 0;
  const rStart = isMajor ? 125 : 148;
  const rMid = isMajor ? 228 : 208;
  const rEnd = isMajor ? 360 : 295;
  const halfSpread = (isMajor ? 2.5 : 1.75) * (Math.PI / 180);

  const pt = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  return {
    id: idx,
    d: `M ${pt(rStart, rad)} L ${pt(rMid, rad - halfSpread)} L ${pt(rEnd, rad)} L ${pt(rMid, rad + halfSpread)} Z`,
  };
});

/**
 * Full ~9.35s coordinated Studio Camera Showcase -> Photo Gallery Corner Dock sequence:
 * 0.00s - 1.75s (present): Big detailed camera holds calmly inside center reticle.
 * 1.75s - 3.45s (focus): Fluted barrel turns (+28deg); 8 iris blades close cleanly into octagon.
 * 3.45s - 4.65s (click): Red shutter button presses deeply with click rings + 4-point star sparkle.
 * 4.65s - 6.05s (shutter): Dual matte shutter curtains snap closed across the lens then fly open.
 * 6.05s - 7.35s (flash): Top Fresnel flash + sapphire lens fire bright 16-ray starburst & exposure glow.
 * 7.05s - 9.35s (dock): Pastel stage gently dissolves revealing steady PHOTO GALLERY underneath;
 *   camera smoothly tilts (-12deg), shrinks, glides right onto the top-left of P, and softly
 *   dissolves seamlessly into the corner icon right before SEARCH EVENTS & photo cards enter.
 */
export function GalleryIntroOverlay({
  mobileCameraRef,
  desktopCameraRef,
  onCameraArrive,
  onComplete,
}: GalleryIntroOverlayProps) {
  const [stage, setStage] = useState<StudioCameraStage>('present');
  const [shutterClosed, setShutterClosed] = useState(false);
  const [fadeBackdrop, setFadeBackdrop] = useState(false);
  const [dockTarget, setDockTarget] = useState<DockTarget | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const heroCameraRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const arrivedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onArriveRef = useRef(onCameraArrive);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onArriveRef.current = onCameraArrive;
  }, [onCameraArrive]);

  const notifyArrive = useCallback(() => {
    if (arrivedRef.current) return;
    arrivedRef.current = true;
    onArriveRef.current?.();
  }, []);

  const finishIntro = useCallback(() => {
    notifyArrive();
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, [notifyArrive]);

  const measureDockTarget = useCallback((): DockTarget => {
    const heroEl = heroCameraRef.current;
    const desktopEl = desktopCameraRef?.current;
    const mobileEl = mobileCameraRef?.current;

    const targetEl =
      desktopEl && desktopEl.offsetWidth > 0
        ? desktopEl
        : mobileEl && mobileEl.offsetWidth > 0
        ? mobileEl
        : null;

    if (!heroEl || !targetEl || heroEl.offsetWidth === 0) {
      return {
        deltaX: -160,
        deltaY: 40,
        targetScale: 0.2,
      };
    }

    const heroRect = heroEl.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();

    const targetScale = targetEl.offsetWidth / heroEl.offsetWidth;

    return {
      deltaX: targetRect.left + targetRect.width / 2 - (heroRect.left + heroRect.width / 2),
      // Offset ~3.5px up cleanly to align main camera body beneath studio top flash hood
      deltaY:
        targetRect.top +
        targetRect.height / 2 -
        (heroRect.top + heroRect.height / 2) -
        3 * targetScale,
      targetScale,
    };
  }, [desktopCameraRef, mobileCameraRef]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let cancelled = false;
    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
    };

    const fontWait =
      document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise((resolve) => window.setTimeout(resolve, 260)),
          ])
        : Promise.resolve();

    fontWait.then(() => {
      if (cancelled) return;
      window.requestAnimationFrame(() => {
        if (cancelled) return;
        window.requestAnimationFrame(() => {
          if (cancelled) return;

          schedule(() => setStage('focus'), 1750);
          schedule(() => setStage('click'), 3450);
          schedule(() => setStage('shutter'), 4650);
          // Mechanical leaf-shutter snap shut -> wide open
          schedule(() => setShutterClosed(true), 5000);
          schedule(() => setShutterClosed(false), 5580);
          // Flash bloom right as shutter opens cleanly
          schedule(() => setStage('flash'), 6050);
          // Gently dissolve pastel studio backdrop first so PHOTO GALLERY emerges in place
          schedule(() => setFadeBackdrop(true), 7050);
          // Measure live corner target right before smooth 2.15s glide & shrink begins
          schedule(() => {
            setDockTarget(measureDockTarget());
            setStage('exit');
          }, 7250);
          // Crossfade resting corner camera in smoothly over final ~450ms as studio camera fades out
          schedule(notifyArrive, 8900);
          schedule(finishIntro, 9450);
        });
      });
    });

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [finishIntro, notifyArrive, measureDockTarget]);

  // Keyboard Escape skip
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finishIntro();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishIntro]);

  const isFocusing = stage === 'focus';
  const isClicking = stage === 'click';
  const isFlashing = stage === 'flash';
  const isDocking = stage === 'exit';
  const showReticle = stage === 'present' || stage === 'focus' || stage === 'click';

  return (
    <div
      data-lenis-prevent={!fadeBackdrop ? true : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Photo Gallery camera shutter showcase"
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden select-none ${
        fadeBackdrop ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Airy Official GDG Pastel Blue-to-Mint Backdrop -> Softly Crossfades into /gallery Grid */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: fadeBackdrop ? 0 : 1 }}
        transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, #D8EEFA 0%, #EDF3EC 48%, #DEF4DF 100%)',
        }}
      >
        {/* Subtle Ambient Corner Sparkle Echoing Studio Atmosphere */}
        <motion.svg
          viewBox="0 0 32 32"
          initial={{ opacity: 0.4, scale: 0.9 }}
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.9, 1.06, 0.9] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-[10%] right-[7%] w-6 h-6 sm:w-8 sm:h-8 text-white/85"
        >
          <path
            d="M16 2 C16.8 11.2 20.8 15.2 30 16 C20.8 16.8 16.8 20.8 16 30 C15.2 20.8 11.2 16.8 2 16 C11.2 15.2 15.2 11.2 16 2 Z"
            fill="currentColor"
          />
        </motion.svg>
      </motion.div>

      {/* Non-blocking Skip Intro Control */}
      <motion.button
        type="button"
        onClick={finishIntro}
        initial={{ opacity: 0 }}
        animate={{ opacity: fadeBackdrop ? 0 : 1 }}
        transition={{ duration: 0.35 }}
        className={`absolute top-5 right-5 sm:top-7 sm:right-8 z-40 px-3.5 py-1.5 rounded-lg border border-[#050505]/20 bg-white/85 hover:bg-white hover:border-[#050505] font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#575550] hover:text-[#050505] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#050505] ${
          fadeBackdrop ? 'pointer-events-none' : ''
        }`}
      >
        Skip Intro
      </motion.button>

      {/* Soft Fullscreen Photographic Flash Exposure Wash */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={
          isFlashing
            ? { opacity: shouldReduceMotion ? [0, 0.28, 0.16, 0] : [0, 0.78, 0.45, 0] }
            : { opacity: 0 }
        }
        transition={{ duration: 1.15, times: [0, 0.14, 0.42, 1], ease: 'easeOut' }}
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          background:
            'radial-gradient(circle at 60% 34%, rgba(255,255,255,1) 0%, rgba(255,252,240,0.92) 40%, rgba(255,255,255,0.75) 100%)',
        }}
      />

      {/* Centered Studio Camera Stage */}
      <div className="relative z-20 flex flex-col items-center justify-center px-6">
        <div className="relative flex items-center justify-center p-7 sm:p-12">
          {/* Minimalist Viewfinder Crop Corner Reticles */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{
              opacity: showReticle ? 1 : 0,
              scale: isClicking ? 0.94 : isFocusing ? 0.97 : 1,
            }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0"
          >
            <span className="absolute top-0 left-0 w-4 h-4 sm:w-6 sm:h-6 border-t-2 border-l-2 border-[#050505]/30" />
            <span className="absolute top-0 right-0 w-4 h-4 sm:w-6 sm:h-6 border-t-2 border-r-2 border-[#050505]/30" />
            <span className="absolute bottom-0 left-0 w-4 h-4 sm:w-6 sm:h-6 border-b-2 border-l-2 border-[#050505]/30" />
            <span className="absolute bottom-0 right-0 w-4 h-4 sm:w-6 sm:h-6 border-b-2 border-r-2 border-[#050505]/30" />
          </motion.div>

          {/* 16 Pure-White Radial Flash Beams Behind Camera */}
          {isFlashing && (
            <motion.svg
              aria-hidden="true"
              viewBox="-380 -380 760 760"
              initial={{ opacity: 0, scale: 0.52 }}
              animate={{
                opacity: [0, 0.98, 0.82, 0],
                scale: [0.52, 1.04, 1.24, 1.38],
              }}
              transition={{
                duration: 1.15,
                times: [0, 0.16, 0.52, 1],
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] sm:w-[760px] sm:h-[760px] md:w-[920px] md:h-[920px]"
            >
              <g>
                {FLASH_RAYS.map((ray) => (
                  <path key={ray.id} d={ray.d} fill="#FFFFFF" fillOpacity="0.95" />
                ))}
              </g>
            </motion.svg>
          )}

          {/* Outer Hardware-Composited Dock Container: Tilts -12deg, Shrinks, Glides & Softly Dissolves Into Corner Icon */}
          <motion.div
            ref={heroCameraRef}
            initial={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
            animate={
              isDocking && dockTarget
                ? {
                    x: dockTarget.deltaX,
                    y: dockTarget.deltaY,
                    scale: dockTarget.targetScale,
                    rotate: -12,
                    opacity: [1, 1, 0],
                  }
                : { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }
            }
            transition={{
              duration: isDocking ? 2.15 : 0,
              ease: [0.35, 0.04, 0.22, 1],
              opacity: isDocking
                ? { duration: 2.15, times: [0, 0.76, 1], ease: 'easeOut' }
                : undefined,
            }}
            className="relative z-20 w-[265px] h-[199px] sm:w-[350px] sm:h-[262px] md:w-[416px] md:h-[312px] will-change-transform"
          >
            {/* Inner Mechanical Recoil & Studio Entrance */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{
                opacity: 1,
                scale: isClicking ? 0.96 : isFlashing ? 1.025 : 1,
                y: isClicking ? 5 : 0,
              }}
              transition={{
                duration: stage === 'present' ? 0.85 : 0.22,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative w-full h-full"
            >
              <StudioRangefinderCamera stage={stage} shutterClosed={shutterClosed} />

              {/* Pinpoint Click Ripples + Star Sparkle Directly Over Red Shutter Button (22.2%, 13.7%) */}
              {isClicking && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0.85, scale: 0.35 }}
                    animate={{ opacity: 0, scale: 1.9 }}
                    transition={{ duration: 0.72, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-[22.2%] top-[13.7%] -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 border-[#EA4335]/75"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0.7, scale: 0.3 }}
                    animate={{ opacity: 0, scale: 2.35 }}
                    transition={{ duration: 0.85, delay: 0.08, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-[22.2%] top-[13.7%] -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 rounded-full border border-[#050505]/40"
                  />
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 64 64"
                    initial={{ opacity: 0, scale: 0.2, rotate: -15 }}
                    animate={{ opacity: [0, 1, 0.9, 0], scale: [0.2, 1.4, 1.1, 0.6], rotate: [0, 20, 35, 45] }}
                    transition={{ duration: 0.75, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-[22.2%] top-[12.5%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-20 sm:h-20"
                  >
                    <path
                      d="M32 2 C33.8 22.5 41.5 30.2 62 32 C41.5 33.8 33.8 41.5 32 62 C30.2 41.5 22.5 33.8 2 32 C22.5 30.2 30.2 22.5 32 2 Z"
                      fill="#FFFFFF"
                      stroke="#F9AB00"
                      strokeOpacity="0.6"
                      strokeWidth="1.2"
                    />
                  </motion.svg>
                </>
              )}

              {/* Volumetric Radial Burst Directly Over Top-Right Fresnel Flash Lamp (76.7%, 15.5%) */}
              {isFlashing && (
                <>
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0, scale: 0.25 }}
                    animate={{ opacity: [0, 1, 0.75, 0], scale: [0.25, 1.6, 2.2, 2.6] }}
                    transition={{ duration: 1.15, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-[76.7%] top-[15.5%] -translate-x-1/2 -translate-y-1/2 w-36 h-36 sm:w-52 sm:h-52 rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,249,220,0.82) 28%, rgba(249,171,0,0.22) 55%, transparent 75%)',
                    }}
                  />
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 80 80"
                    initial={{ opacity: 0, scale: 0.2, rotate: -10 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.2, 1.55, 0.85], rotate: [0, 18, 36] }}
                    transition={{ duration: 0.95, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-[76.7%] top-[15.5%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-32 sm:h-32"
                  >
                    <path
                      d="M40 2 C41.8 27 53 38.2 78 40 C53 41.8 41.8 53 40 78 C38.2 53 27 41.8 2 40 C27 38.2 38.2 27 40 2 Z"
                      fill="#FFFFFF"
                      stroke="#F9AB00"
                      strokeOpacity="0.45"
                      strokeWidth="1.2"
                    />
                  </motion.svg>
                </>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
