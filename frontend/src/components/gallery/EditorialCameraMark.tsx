'use client';

import { useId, type Ref } from 'react';

export type CameraMechanismState = 'idle' | 'focus' | 'click' | 'flash' | 'dock';

interface RangefinderCameraSvgProps {
  mechanismState?: CameraMechanismState;
  detailed?: boolean;
  className?: string;
}

const LENS_CX = 57;
const LENS_CY = 54.5;

// Precomputed 8 overlapping iris blades around (57, 54.5) in root viewBox space so every
// blade's CSS rotate pivot matches exact transform-box: view-box coordinates across browsers.
const IRIS_BLADES = Array.from({ length: 8 }, (_, idx) => {
  const rad = (idx * 45 * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const toRoot = (lx: number, ly: number): [number, number] => [
    LENS_CX + lx * cos - ly * sin,
    LENS_CY + lx * sin + ly * cos,
  ];
  const [px, py] = toRoot(8.5, -9.5);
  const pts = [
    [8.5, -9.5],
    [9.5, 8.5],
    [18.5, 10.5],
    [18.5, -11.5],
  ].map(([lx, ly]) => toRoot(lx, ly));

  return {
    id: idx,
    pivotX: Number(px.toFixed(2)),
    pivotY: Number(py.toFixed(2)),
    d: `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L ')} Z`,
  };
});

// Precomputed 16 focus barrel knurl marks on r = 15.8..17.6 around (57, 54.5)
const FOCUS_TICKS = Array.from({ length: 16 }, (_, idx) => {
  const rad = (idx * 22.5 * Math.PI) / 180;
  const rInner = idx % 2 === 0 ? 15.2 : 16;
  const rOuter = 17.5;
  return {
    id: idx,
    major: idx % 2 === 0,
    x1: Number((LENS_CX + rInner * Math.cos(rad)).toFixed(2)),
    y1: Number((LENS_CY + rInner * Math.sin(rad)).toFixed(2)),
    x2: Number((LENS_CX + rOuter * Math.cos(rad)).toFixed(2)),
    y2: Number((LENS_CY + rOuter * Math.sin(rad)).toFixed(2)),
  };
});

/**
 * Shared architectural rangefinder camera vector used both in the white studio
 * intro (with live focus-ring rotation & 8-blade iris aperture movement) and
 * docked at the top-left corner of "PHOTO GALLERY".
 */
export function RangefinderCameraSvg({
  mechanismState = 'idle',
  detailed = false,
  className = 'w-full h-full drop-shadow-[0_6px_12px_rgba(5,5,5,0.16)]',
}: RangefinderCameraSvgProps) {
  const uid = useId().replace(/:/g, '');
  const silverGradId = `cam-silver-${uid}`;
  const slateGradId = `cam-slate-${uid}`;
  const chromeRingId = `cam-ring-${uid}`;
  const lensGlassId = `cam-glass-${uid}`;
  const finderGlassId = `cam-vf-${uid}`;
  const irisClipId = `cam-iris-clip-${uid}`;

  const shutterPressed = mechanismState === 'click';
  const flashActive = mechanismState === 'flash';

  const bladeSwingDeg =
    mechanismState === 'focus'
      ? 28
      : mechanismState === 'click'
      ? 38
      : detailed && mechanismState === 'idle'
      ? 8
      : 0;

  const bladeTransition =
    mechanismState === 'click' || mechanismState === 'flash'
      ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)';

  const focusRingDeg =
    mechanismState === 'focus'
      ? 26
      : mechanismState === 'click' || mechanismState === 'flash'
      ? 34
      : 0;

  const showDetailedMechanism = detailed || (mechanismState !== 'idle' && mechanismState !== 'dock');

  return (
    <svg
      viewBox="0 0 112 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={silverGradId} x1="12" y1="16" x2="100" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#F4F1EA" />
          <stop offset="100%" stopColor="#DDD8CD" />
        </linearGradient>

        <linearGradient id={slateGradId} x1="14" y1="36" x2="98" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#32353D" />
          <stop offset="55%" stopColor="#202228" />
          <stop offset="100%" stopColor="#141519" />
        </linearGradient>

        <linearGradient id={chromeRingId} x1="36" y1="32" x2="78" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#E4E4E7" />
          <stop offset="100%" stopColor="#A1A1AA" />
        </linearGradient>

        <radialGradient id={lensGlassId} cx="38%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="32%" stopColor="#2563EB" />
          <stop offset="68%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#090D16" />
        </radialGradient>

        <linearGradient id={finderGlassId} x1="72" y1="22" x2="88" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>

        <clipPath id={irisClipId}>
          <circle cx={LENS_CX} cy={LENS_CY} r="10.9" />
        </clipPath>
      </defs>

      {/* Strap eyelets */}
      <circle cx="9.5" cy="43" r="3.2" fill={`url(#${chromeRingId})`} stroke="#050505" strokeWidth="2" />
      <circle cx="102.5" cy="43" r="3.2" fill={`url(#${chromeRingId})`} stroke="#050505" strokeWidth="2" />

      {/* Left shutter speed dial + interactive red shutter release button */}
      <rect x="20" y="12.5" width="15" height="6" rx="1.6" fill="#27272A" stroke="#050505" strokeWidth="2" />
      <g
        style={{
          transform: `translateY(${shutterPressed ? '3.4px' : '0px'})`,
          transition: 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <rect x="23" y="8" width="9" height="4.5" rx="2" fill="#EA4335" stroke="#050505" strokeWidth="1.8" />
        <circle cx="26.2" cy="9.6" r="0.9" fill="#FFFFFF" fillOpacity="0.85" />
      </g>

      {/* Right exposure dial */}
      <rect x="78" y="13.5" width="12" height="5" rx="1.4" fill={`url(#${chromeRingId})`} stroke="#050505" strokeWidth="1.8" />

      {/* Viewfinder prism deck & hot-shoe */}
      <path
        d="M41 18.5 L45.5 10.5 H66.5 L71 18.5 Z"
        fill={`url(#${silverGradId})`}
        stroke="#050505"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <rect x="49.5" y="13.2" width="13" height="2.4" rx="1" fill="#18181B" />

      {/* Main chassis */}
      <rect
        x="11.5"
        y="18.5"
        width="89"
        height="61"
        rx="11"
        fill={`url(#${silverGradId})`}
        stroke="#050505"
        strokeWidth="2.5"
      />

      {/* Lower satin charcoal grip body wrap */}
      <path
        d="M12.8 36 H99.2 V68.5 C99.2 73.9 94.9 78.2 89.5 78.2 H22.5 C17.1 78.2 12.8 73.9 12.8 68.5 V36 Z"
        fill={`url(#${slateGradId})`}
      />
      <line x1="13" y1="36" x2="99" y2="36" stroke="#050505" strokeWidth="2.2" />
      <line x1="13.5" y1="37.8" x2="98.5" y2="37.8" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.2" />
      <line x1="18" y1="21.2" x2="94" y2="21.2" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="1.6" strokeLinecap="round" />

      {/* Handgrip accent */}
      <rect x="17" y="42" width="7" height="28" rx="3.5" fill="#09090B" fillOpacity="0.45" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="1" />

      {/* GDG red dot & green metering LED */}
      <circle cx="28" cy="27.5" r="3.4" fill="#EA4335" stroke="#050505" strokeWidth="1.4" />
      <circle cx="27" cy="26.5" r="0.9" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="37" cy="27.5" r="1.8" fill="#34A853" stroke="#050505" strokeWidth="1" />

      {/* Optical viewfinder window (illuminates cleanly on flash fire) */}
      <rect
        x="72"
        y="22.5"
        width="17.5"
        height="10"
        rx="2.6"
        fill={flashActive ? '#FFFFFF' : `url(#${finderGlassId})`}
        stroke="#050505"
        strokeWidth="1.8"
      />
      <line x1="74.5" y1="30" x2="80.5" y2="24.2" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="85.8" cy="26.2" r="1.1" fill="#F9AB00" fillOpacity="0.9" />

      {/* Multi-stage sculpted prime lens */}
      <circle cx={LENS_CX} cy={LENS_CY} r="22.5" fill={`url(#${chromeRingId})`} stroke="#050505" strokeWidth="2.5" />
      <circle cx={LENS_CX} cy={LENS_CY} r="18" fill="#18181B" stroke="#050505" strokeWidth="1.8" />

      {/* Rotating knurled focus-barrel scale ticks (active during intro macro detailing) */}
      <g
        style={{
          transformOrigin: `${LENS_CX}px ${LENS_CY}px`,
          transformBox: 'view-box',
          transform: `rotate(${focusRingDeg}deg)`,
          transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {FOCUS_TICKS.map((tick) => (
          <line
            key={tick.id}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={tick.major ? '#F9AB00' : '#FFFFFF'}
            strokeOpacity={showDetailedMechanism ? (tick.major ? 0.78 : 0.35) : 0.12}
            strokeWidth={tick.major ? 0.95 : 0.65}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Stepped chrome aperture collar */}
      <circle cx={LENS_CX} cy={LENS_CY} r="14.2" fill={`url(#${chromeRingId})`} stroke="#050505" strokeWidth="1.6" />

      {/* Multi-coated sapphire optical lens element */}
      <circle cx={LENS_CX} cy={LENS_CY} r="11.2" fill={`url(#${lensGlassId})`} stroke="#050505" strokeWidth="1.4" />
      <circle
        cx={LENS_CX}
        cy={LENS_CY}
        r={flashActive ? 6.5 : 4.8}
        fill={flashActive ? '#93C5FD' : '#030712'}
        stroke="#38BDF8"
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />

      {/* Overlapping 8-Blade Mechanical Iris Diaphragm inside lens glass */}
      {showDetailedMechanism && (
        <g clipPath={`url(#${irisClipId})`}>
          {IRIS_BLADES.map((blade) => (
            <path
              key={blade.id}
              d={blade.d}
              fill="#0F172A"
              stroke="#F8FAFC"
              strokeOpacity="0.88"
              strokeWidth="0.85"
              strokeLinejoin="round"
              style={{
                transformOrigin: `${blade.pivotX}px ${blade.pivotY}px`,
                transformBox: 'view-box',
                transform: `rotate(${bladeSwingDeg}deg)`,
                transition: bladeTransition,
              }}
            />
          ))}
        </g>
      )}

      {/* Studio glass reflections (cleanly visible above open/resting glass) */}
      <path
        d="M48.8 49.8 A9.2 9.2 0 0 1 58.2 45.4"
        stroke="#FFFFFF"
        strokeOpacity={mechanismState === 'click' ? 0.3 : 0.92}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="52.2" cy="50.2" r="2" fill="#FFFFFF" fillOpacity={mechanismState === 'click' ? 0.25 : 0.92} />
      <circle cx="62" cy="59.4" r="1.4" fill="#60A5FA" fillOpacity={mechanismState === 'click' ? 0.2 : 0.88} />
      <circle cx="63.8" cy="56.8" r="0.8" fill="#F9AB00" fillOpacity="0.8" />
    </svg>
  );
}

interface EditorialCameraMarkProps {
  compact?: boolean;
  cameraRef?: Ref<HTMLSpanElement>;
  hideCamera?: boolean;
  hidePrint?: boolean;
}

/**
 * Balanced editorial photography header lockup surrounding "PHOTO GALLERY":
 * - Top-Left: High-contrast studio rangefinder camera (Capture)
 * - Top-Right: Tilted archival stacked instant photo print + lens sparkle (Memory + Google palette)
 */
export function EditorialCameraMark({
  compact = false,
  cameraRef,
  hideCamera = false,
  hidePrint = false,
}: EditorialCameraMarkProps) {
  const uid = useId().replace(/:/g, '');
  const printSkyId = `print-sky-${uid}`;

  return (
    <>
      {/* TOP-LEFT: Tilted Studio Rangefinder Camera (dock destination for intro overlay) */}
      <span
        ref={cameraRef}
        aria-hidden="true"
        className={`pointer-events-none absolute select-none transition-[transform,opacity] duration-500 ease-out group-hover/title:-rotate-6 group-hover/title:scale-105 ${
          compact
            ? '-top-[36px] -left-[24px] sm:-top-[42px] sm:-left-[30px] w-[48px] h-[39px] sm:w-[56px] sm:h-[45px] -rotate-12'
            : '-top-[46px] -left-[38px] xl:-top-[54px] xl:-left-[46px] w-[64px] h-[52px] xl:w-[74px] xl:h-[60px] -rotate-12'
        } ${hideCamera ? 'opacity-0' : 'opacity-100'}`}
      >
        <RangefinderCameraSvg mechanismState="idle" />
      </span>

      {/* TOP-RIGHT: Stacked Archival Photo Print + Google Color Margin & Lens Sparkle */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute select-none transition-[transform,opacity] duration-500 ease-out group-hover/title:rotate-[6deg] group-hover/title:scale-105 ${
          compact
            ? '-top-[30px] -right-[16px] sm:-top-[36px] sm:-right-[24px] w-[38px] h-[36px] sm:w-[44px] sm:h-[42px] rotate-[10deg]'
            : '-top-[40px] -right-[28px] xl:-top-[46px] xl:-right-[36px] w-[48px] h-[46px] xl:w-[56px] xl:h-[54px] rotate-[11deg]'
        } ${hidePrint ? 'opacity-0 scale-75' : 'opacity-100 scale-100'}`}
      >
        <svg
          viewBox="0 0 88 84"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_6px_12px_rgba(5,5,5,0.14)]"
        >
          <defs>
            <linearGradient id={printSkyId} x1="20" y1="20" x2="66" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="52%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          {/* Back tucked contact print frame */}
          <g transform="rotate(-11 40 44)">
            <rect
              x="10"
              y="14"
              width="52"
              height="60"
              rx="4.5"
              fill="#EAE6DC"
              stroke="#050505"
              strokeWidth="2.1"
            />
            <rect x="16" y="20" width="40" height="36" rx="2" fill="#27272A" fillOpacity="0.22" />
          </g>

          {/* Front archival Polaroid / instant gallery frame */}
          <rect
            x="16"
            y="14"
            width="54"
            height="62"
            rx="5"
            fill="#FFFFFF"
            stroke="#050505"
            strokeWidth="2.3"
          />

          {/* Photo aperture frame */}
          <rect
            x="22"
            y="20"
            width="42"
            height="38"
            rx="2.4"
            fill={`url(#${printSkyId})`}
            stroke="#050505"
            strokeWidth="1.7"
          />

          {/* Warm sunset orb inside print */}
          <circle cx="52" cy="31" r="5" fill="#F9AB00" />
          <circle cx="52" cy="31" r="7.5" fill="#F9AB00" fillOpacity="0.22" />

          {/* Architectural silhouette */}
          <path
            d="M23 51 L34 39 L44 48 L51 42 L63 52 V57 H23 V51 Z"
            fill="#0F172A"
          />
          <path
            d="M23 47 C32 41 42 41 51 46"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Glass reflection streak */}
          <path d="M25 23 L35 23 L25 34 Z" fill="#FFFFFF" fillOpacity="0.22" />

          {/* 4-color Google calibration dots on print border */}
          <circle cx="33" cy="67" r="2.3" fill="#4285F4" />
          <circle cx="40" cy="67" r="2.3" fill="#EA4335" />
          <circle cx="47" cy="67" r="2.3" fill="#F9AB00" />
          <circle cx="54" cy="67" r="2.3" fill="#34A853" />

          {/* 4-point lens/Gemini corner sparkle */}
          <path
            d="M76 4 C76.4 9.2 78.8 11.6 84 12 C78.8 12.4 76.4 14.8 76 20 C75.6 14.8 73.2 12.4 68 12 C73.2 11.6 75.6 9.2 76 4 Z"
            fill="#4285F4"
            stroke="#050505"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </>
  );
}
