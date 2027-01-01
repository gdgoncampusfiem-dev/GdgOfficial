'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { useLenis } from 'lenis/react';

const INTRO_SESSION_KEY = 'gdg_launch_intro_seen';
const TOTAL_DURATION_SEC = 4.2;

/** Silky continuous easing curves. */
const easeOutCubic = (x: number): number => 1 - Math.pow(1 - x, 3);
const easeOutQuart = (x: number): number => 1 - Math.pow(1 - x, 4);
const easeOutQuint = (x: number): number => 1 - Math.pow(1 - x, 5);
const easeInCubic = (x: number): number => x * x * x;
const easeInOutQuart = (x: number): number =>
  x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
const easeInOutQuint = (x: number): number =>
  x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const range = (t: number, start: number, end: number): number =>
  clamp01((t - start) / (end - start));

/**
 * GDG on Campus FIEM Signature Winged Opening Intro (~4.1s):
 * 1. Entry Arrival (0.00 - 0.90s): Emblem floats up & chevron wings unfold open
 * 2. Name Reveal (0.72 - 1.45s): GDGoC FIEM rises smoothly below + gentle wing breath
 * 3. Calm Hold (1.45 - 2.35s): Balanced serene composition on crisp white
 * 4. Winged Takeoff (2.35 - 3.30s): Anticipation dip -> rhythmic wing flaps -> soars upward
 * 5. Curtain Lift (2.70 - 4.10s): White canvas sweeps smoothly upward bottom-to-top to reveal Hero
 *
 * Zero Navbar flash on initial load via `gdg-intro-pending` in `_document.tsx`.
 */
export function LaunchIntro() {
  const lenis = useLenis();
  const [active, setActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const dismissedRef = useRef(false);
  const coverClearedRef = useRef(false);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const timerRef = useRef<number>(0);

  // Single normalized timeline progress (0 -> 1) driven directly on RAF
  const t = useMotionValue(0);

  // Clear the pre-paint html::before cover ONLY once our z-[9999] white curtain node
  // is physically mounted and painted (guarantees zero Navbar flash).
  const handleCurtainRef = useCallback((node: HTMLDivElement | null) => {
    if (!node || coverClearedRef.current) return;
    coverClearedRef.current = true;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.documentElement.classList.remove('gdg-intro-pending');
      });
    });
  }, []);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    controlsRef.current?.stop();
    window.clearTimeout(timerRef.current);
    document.documentElement.classList.remove('gdg-intro-pending');
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in private browsing
    }
    setActive(false);
  }, []);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1') {
        document.documentElement.classList.remove('gdg-intro-pending');
        return;
      }
    } catch {
      document.documentElement.classList.remove('gdg-intro-pending');
      return;
    }

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setReducedMotion(prefersReduced);
    setActive(true);

    if (prefersReduced) {
      t.set(0.45);
      timerRef.current = window.setTimeout(() => {
        controlsRef.current = animate(t, 1, {
          duration: 0.65,
          ease: easeInOutQuint,
          onComplete: dismiss,
        });
      }, 1200);

      return () => {
        window.clearTimeout(timerRef.current);
        controlsRef.current?.stop();
      };
    }

    t.set(0);
    controlsRef.current = animate(t, 1, {
      duration: TOTAL_DURATION_SEC,
      ease: 'linear',
      onComplete: dismiss,
    });

    return () => {
      controlsRef.current?.stop();
    };
  }, [dismiss, t]);

  // Lock background scroll while intro is active (Escape quietly dismisses)
  useEffect(() => {
    if (!active) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, dismiss, lenis]);

  // Ambient soft blue radial glow behind the emblem
  const auraOpacity = useTransform(t, (v) => {
    if (reducedMotion) return 0.55 * (1 - easeInOutQuart(range(v, 0.66, 0.96)));
    const enter = easeOutCubic(range(v, 0.0, 0.2));
    const exit = 1 - easeInOutQuart(range(v, 0.62, 0.8));
    return enter * exit;
  });
  const auraScale = useTransform(t, (v) => {
    if (reducedMotion) return 1;
    return 0.58 + easeOutCubic(range(v, 0.0, 0.35)) * 0.48;
  });

  // ── Whole Winged Emblem + Text Flight Path ─────────────────────────────────
  const groupOpacity = useTransform(t, (v) => {
    if (reducedMotion) return 1 - easeInOutQuart(range(v, 0.66, 0.96));
    const enter = easeOutQuart(range(v, 0.02, 0.19));
    const exit = 1 - easeInCubic(range(v, 0.72, 0.85));
    return enter * exit;
  });

  const groupY = useTransform(t, (v) => {
    if (reducedMotion) return '0vh';
    // 1. Entry glide up from slightly low (+5vh -> 0vh)
    const entryOffset = (1 - easeOutQuint(range(v, 0.02, 0.24))) * 5;
    // 2. Gentle buoyant hover breath right as wings settle
    const breathWave = Math.sin(range(v, 0.24, 0.56) * Math.PI) * -1.2;
    // 3. Soft anticipation dip (+1.6vh) right before takeoff
    const dip = Math.sin(range(v, 0.54, 0.63) * Math.PI) * 1.6;
    // 4. Soaring upward flight away off the top of the viewport (0 -> -74vh)
    const flyAway = -easeInCubic(range(v, 0.6, 0.85)) * 74;
    return `${(entryOffset + breathWave + dip + flyAway).toFixed(2)}vh`;
  });

  const groupScale = useTransform(t, (v) => {
    if (reducedMotion) return 1;
    const enter = 0.82 + easeOutQuint(range(v, 0.02, 0.25)) * 0.18;
    const exit = 1 - easeInCubic(range(v, 0.62, 0.85)) * 0.15;
    return enter * exit;
  });

  // ── Wing Flap Physics (symmetric hinged rotation + spread!) ────────────────
  const leftWingTransform = useTransform(t, (v) => {
    if (reducedMotion) return 'translateX(0px) rotate(0deg)';
    const unfold = easeOutQuint(range(v, 0.03, 0.26));
    const tx = (1 - unfold) * 32;
    const unfoldRot = (1 - unfold) * 22;

    const settleFlap = Math.sin(range(v, 0.25, 0.37) * Math.PI) * 8;

    const flightP = range(v, 0.57, 0.85);
    const flightEnvelope = Math.sin(clamp01(flightP * 1.1) * Math.PI);
    const takeoffFlap = Math.sin(flightP * Math.PI * 3.5) * 20 * flightEnvelope;

    const rot = unfoldRot + settleFlap + takeoffFlap;
    return `translateX(${tx.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
  });

  const rightWingTransform = useTransform(t, (v) => {
    if (reducedMotion) return 'translateX(0px) rotate(0deg)';
    const unfold = easeOutQuint(range(v, 0.03, 0.26));
    const tx = -(1 - unfold) * 32;
    const unfoldRot = -(1 - unfold) * 22;

    const settleFlap = -Math.sin(range(v, 0.25, 0.37) * Math.PI) * 8;

    const flightP = range(v, 0.57, 0.85);
    const flightEnvelope = Math.sin(clamp01(flightP * 1.1) * Math.PI);
    const takeoffFlap = -Math.sin(flightP * Math.PI * 3.5) * 20 * flightEnvelope;

    const rot = unfoldRot + settleFlap + takeoffFlap;
    return `translateX(${tx.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`;
  });

  // ── GDGoC FIEM Text Reveal Below Wings ─────────────────────────────────────
  const textOpacity = useTransform(t, (v) => {
    if (reducedMotion) return 1;
    return easeOutCubic(range(v, 0.17, 0.34));
  });
  const textY = useTransform(t, (v) => {
    if (reducedMotion) return 0;
    const enter = (1 - easeOutQuint(range(v, 0.17, 0.36))) * 20;
    // Slight trailing lag behind the logo during takeoff makes it feel tethered & buoyant
    const trail = easeInCubic(range(v, 0.6, 0.84)) * 18;
    return enter + trail;
  });
  const textTracking = useTransform(t, (v) => {
    if (reducedMotion) return '-0.04em';
    const settle = easeOutCubic(range(v, 0.17, 0.38));
    return `${(0.04 - settle * 0.08).toFixed(4)}em`;
  });

  // Soft slipstream streak rising underneath the logo during takeoff
  const trailOpacity = useTransform(t, (v) => {
    if (reducedMotion) return 0;
    return Math.sin(range(v, 0.58, 0.82) * Math.PI) * 0.35;
  });

  // ── White Background Curtain Sweeping Upward (Bottom → Top!) ───────────────
  const curtainY = useTransform(t, (v) => {
    if (reducedMotion) return '0%';
    return `${(-easeInOutQuint(range(v, 0.65, 1.0)) * 104).toFixed(2)}%`;
  });
  const reducedFadeOpacity = useTransform(t, (v) =>
    reducedMotion ? 1 - easeInOutQuart(range(v, 0.72, 1.0)) : 1
  );

  if (!active) return null;

  return (
    <motion.div
      role="dialog"
      aria-label="GDG on Campus FIEM opening intro"
      aria-modal="false"
      className="fixed inset-0 z-[9999] overflow-hidden pointer-events-auto"
      style={{ opacity: reducedFadeOpacity }}
    >
      {/* Rising white canvas sweeping smoothly upward from bottom to top */}
      <motion.div
        ref={handleCurtainRef}
        className="absolute inset-0 bg-white will-change-transform flex flex-col items-center justify-center px-6"
        style={{ y: curtainY }}
      >
        {/* Subtle Google 4-color bottom edge rim visible as the white curtain peels upward */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px]"
          style={{
            background:
              'linear-gradient(90deg, #4285F4 0%, #EA4335 33%, #FBBC04 66%, #34A853 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-6 h-6 bg-gradient-to-b from-black/20 to-transparent"
        />

        {/* Soft airy Google-blue ambient glow */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute h-[52vh] w-[76vw] max-w-[820px] rounded-full"
          style={{
            opacity: auraOpacity,
            scale: auraScale,
            background:
              'radial-gradient(ellipse at center, rgba(66,133,244,0.22) 0%, rgba(66,133,244,0.06) 44%, transparent 74%)',
          }}
        />

        {/* Soft upward slipstream trail during takeoff */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute h-[220px] w-[140px] rounded-full"
          style={{
            opacity: trailOpacity,
            background:
              'radial-gradient(ellipse at center, rgba(66,133,244,0.28) 0%, transparent 72%)',
            transform: 'translateY(88px)',
          }}
        />

        {/* Flying Winged Emblem + GDGoC FIEM lockup */}
        <motion.div
          className="relative z-10 flex flex-col items-center justify-center will-change-transform"
          style={{
            opacity: groupOpacity,
            y: groupY,
            scale: groupScale,
          }}
        >
          {/* Official 4-color < > emblem acting as flapping wings */}
          <div
            className="relative"
            style={{
              filter: 'drop-shadow(0 16px 30px rgba(66, 133, 244, 0.22))',
            }}
          >
            <svg
              viewBox="0 0 340 180"
              fill="none"
              className="h-auto w-[148px] sm:w-[184px] md:w-[222px]"
              style={{ overflow: 'visible' }}
              aria-hidden="true"
            >
              {/* Left < wing hinged at inner-center apex (128, 90) */}
              <motion.g
                strokeLinecap="round"
                style={{
                  transform: leftWingTransform,
                  transformOrigin: '132px 90px',
                }}
              >
                <line x1="122.5" y1="43.5" x2="42.5" y2="90" stroke="#EA4335" strokeWidth="56" />
                <line x1="42.5" y1="90" x2="122.5" y2="136.5" stroke="#4285F4" strokeWidth="56" />
              </motion.g>

              {/* Right > wing hinged at inner-center apex (208, 90) */}
              <motion.g
                strokeLinecap="round"
                style={{
                  transform: rightWingTransform,
                  transformOrigin: '208px 90px',
                }}
              >
                <line x1="217.5" y1="136.5" x2="297.5" y2="90" stroke="#FBBC04" strokeWidth="56" />
                <line x1="217.5" y1="43.5" x2="297.5" y2="90" stroke="#34A853" strokeWidth="56" />
              </motion.g>
            </svg>
          </div>

          {/* GDGoC FIEM gracefully trailing underneath */}
          <motion.div
            className="mt-6 sm:mt-7 md:mt-8 text-center"
            style={{
              opacity: textOpacity,
              y: textY,
            }}
          >
            <motion.span
              className="block whitespace-nowrap text-[2.15rem] sm:text-[2.95rem] md:text-[3.85rem] leading-none text-[#0b0b0d]"
              style={{
                letterSpacing: textTracking,
                fontFamily:
                  "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif",
              }}
            >
              <strong className="font-bold">GDGoC</strong>{' '}
              <span className="font-light text-[#0b0b0d]/65">FIEM</span>
            </motion.span>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default LaunchIntro;
