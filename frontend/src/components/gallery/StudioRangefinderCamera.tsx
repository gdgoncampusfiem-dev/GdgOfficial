'use client';

import { useId } from 'react';

export type StudioCameraStage =
  | 'present'
  | 'focus'
  | 'click'
  | 'shutter'
  | 'flash'
  | 'exit';

interface StudioRangefinderCameraProps {
  stage: StudioCameraStage;
  shutterClosed?: boolean;
  className?: string;
}

const CX = 184;
const CY = 166;

// Precomputed 8 overlapping curved metallic iris blades in root viewBox="0 0 360 270"
const STUDIO_IRIS_BLADES = Array.from({ length: 8 }, (_, idx) => {
  const rad = (idx * 45 * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const toRoot = (lx: number, ly: number): [number, number] => [
    CX + lx * cos - ly * sin,
    CY + lx * sin + ly * cos,
  ];
  const [px, py] = toRoot(28.9, -32.3);
  const pts = [
    [28.9, -32.3],
    [32.3, 28.9],
    [64, 36],
    [64, -38],
  ].map(([lx, ly]) => toRoot(lx, ly));

  return {
    id: idx,
    pivotX: Number(px.toFixed(2)),
    pivotY: Number(py.toFixed(2)),
    d: `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L ')} Z`,
  };
});

// 36 fine machined focus-barrel grip flutes around r = 53.5..61
const BARREL_FLUTES = Array.from({ length: 36 }, (_, idx) => {
  const rad = (idx * 10 * Math.PI) / 180;
  const isMajor = idx % 3 === 0;
  const rIn = isMajor ? 53.5 : 55.5;
  const rOut = 60.8;
  return {
    id: idx,
    major: isMajor,
    x1: Number((CX + rIn * Math.cos(rad)).toFixed(2)),
    y1: Number((CY + rIn * Math.sin(rad)).toFixed(2)),
    x2: Number((CX + rOut * Math.cos(rad)).toFixed(2)),
    y2: Number((CY + rOut * Math.sin(rad)).toFixed(2)),
  };
});

/**
 * High-detail studio rangefinder camera matching the GDG Photo Gallery corner camera
 * aesthetic while adding macro hardware precision (Fresnel top flash unit, rotating
 * fluted focus ring, 8-blade beveled metallic iris diaphragm, and snapping shutter curtains).
 */
export function StudioRangefinderCamera({
  stage,
  shutterClosed = false,
  className = 'w-full h-full drop-shadow-[0_24px_44px_rgba(5,5,5,0.18)]',
}: StudioRangefinderCameraProps) {
  const uid = useId().replace(/:/g, '');
  const metalTopId = `st-metal-${uid}`;
  const chromeBezelId = `st-chrome-${uid}`;
  const gripPatternId = `st-leather-${uid}`;
  const lensGlassId = `st-glass-${uid}`;
  const bladeMetalId = `st-blade-${uid}`;
  const vfGlassId = `st-vf-${uid}`;
  const lensClipId = `st-clip-${uid}`;

  const isPressed = stage === 'click';
  const isFlashing = stage === 'flash';

  const focusRotationDeg =
    stage === 'present'
      ? 0
      : stage === 'focus'
      ? 28
      : stage === 'click' || stage === 'shutter' || stage === 'flash'
      ? 34
      : 34;

  const irisSwingDeg =
    stage === 'present'
      ? 6
      : stage === 'focus'
      ? 25
      : stage === 'click'
      ? 29
      : stage === 'shutter'
      ? 35
      : 0;

  const irisTransition =
    stage === 'shutter' || stage === 'flash'
      ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)'
      : stage === 'click'
      ? 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'transform 950ms cubic-bezier(0.25, 0.1, 0.25, 1)';

  return (
    <svg
      viewBox="0 0 360 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {/* Brushed warm silver-aluminum upper deck */}
        <linearGradient id={metalTopId} x1="34" y1="66" x2="326" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="42%" stopColor="#F4F1EA" />
          <stop offset="78%" stopColor="#E6E2D8" />
          <stop offset="100%" stopColor="#D6D1C4" />
        </linearGradient>

        {/* Machined satin chrome lens bezel sheen */}
        <linearGradient id={chromeBezelId} x1="120" y1="100" x2="250" y2="232" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="38%" stopColor="#EAEAEF" />
          <stop offset="72%" stopColor="#C4C4CC" />
          <stop offset="100%" stopColor="#9E9EA8" />
        </linearGradient>

        {/* Micro-grained matte vulcanite leatherette pattern */}
        <pattern id={gripPatternId} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#1B1D22" />
          <circle cx="1.5" cy="1.5" r="0.85" fill="#292C34" />
          <circle cx="4.5" cy="4.5" r="0.85" fill="#111216" />
          <circle cx="4.5" cy="1.5" r="0.55" fill="#24272E" />
        </pattern>

        {/* Multi-coated sapphire & cyan optical lens coating */}
        <radialGradient id={lensGlassId} cx="38%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="32%" stopColor="#2563EB" />
          <stop offset="68%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#070B14" />
        </radialGradient>

        {/* Anodized gunmetal sheen on moving iris blades */}
        <linearGradient id={bladeMetalId} x1="145" y1="128" x2="225" y2="205" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#272D3B" />
          <stop offset="50%" stopColor="#151923" />
          <stop offset="100%" stopColor="#0B0E14" />
        </linearGradient>

        {/* Optical viewfinder glass */}
        <linearGradient id={vfGlassId} x1="246" y1="78" x2="304" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>

        <clipPath id={lensClipId}>
          <circle cx={CX} cy={CY} r="37.5" />
        </clipPath>
      </defs>

      {/* Left & Right Stainless Strap Lugs */}
      <circle cx="29" cy="148" r="8.5" fill={`url(#${chromeBezelId})`} stroke="#141416" strokeWidth="2.4" />
      <circle cx="29" cy="148" r="4" fill="#F3F0E8" stroke="#141416" strokeWidth="1.5" />
      <circle cx="331" cy="148" r="8.5" fill={`url(#${chromeBezelId})`} stroke="#141416" strokeWidth="2.4" />
      <circle cx="331" cy="148" r="4" fill="#F3F0E8" stroke="#141416" strokeWidth="1.5" />

      {/* Top-Left Machined Shutter Collar + Interactive Concave Red Shutter Release Button */}
      <g
        style={{
          transform: `translateY(${isPressed ? '7.5px' : '0px'})`,
          transition: isPressed
            ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Chrome button plunger stem */}
        <rect x="70" y="39" width="20" height="12" rx="2" fill={`url(#${chromeBezelId})`} stroke="#141416" strokeWidth="2" />
        {/* Signature Red Soft-Release Shutter Cap */}
        <rect x="65" y="30" width="30" height="11" rx="5.5" fill="#EA4335" stroke="#141416" strokeWidth="2.2" />
        <line x1="71" y1="33.2" x2="86" y2="33.2" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* Shutter Speed Dial Base Collar */}
      <rect x="57" y="48" width="46" height="18" rx="3" fill="#23252C" stroke="#141416" strokeWidth="2.4" />
      <line x1="65" y1="50" x2="65" y2="64" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
      <line x1="73" y1="50" x2="73" y2="64" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
      <line x1="87" y1="50" x2="87" y2="64" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />
      <line x1="95" y1="50" x2="95" y2="64" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />

      {/* Center Top Prism / Hot-Shoe Rail */}
      <path
        d="M140 66 L151 47 H211 L222 66 Z"
        fill={`url(#${metalTopId})`}
        stroke="#141416"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect x="163" y="53" width="36" height="5" rx="2" fill="#18181B" />

      {/* Top-Right Mounted Studio Fresnel Flash Unit (Matches reference video silhouette!) */}
      <g>
        {/* Lower flash mounting foot */}
        <rect x="253" y="57" width="46" height="10" rx="2" fill="#1F2127" stroke="#141416" strokeWidth="2.2" />
        {/* Brushed aluminum flash casing */}
        <rect
          x="240"
          y="24"
          width="72"
          height="36"
          rx="6.5"
          fill={`url(#${metalTopId})`}
          stroke="#141416"
          strokeWidth="2.6"
        />
        {/* Recessed optical Fresnel reflector lamp window */}
        <rect
          x="248"
          y="30"
          width="56"
          height="23"
          rx="3.2"
          fill={isFlashing ? '#FFFFFF' : '#E2E8F0'}
          stroke="#141416"
          strokeWidth="2"
        />
        {/* Crisp vertical Fresnel glass louver ribs */}
        {[255, 262, 269, 276, 283, 290, 297].map((lx) => (
          <line
            key={lx}
            x1={lx}
            y1="31.5"
            x2={lx}
            y2="51.5"
            stroke={isFlashing ? '#F9AB00' : '#94A3B8'}
            strokeOpacity={isFlashing ? 0.55 : 0.45}
            strokeWidth="1.2"
          />
        ))}
        {/* Horizontal xenon flash tube glow bar */}
        <rect
          x="251"
          y="38.5"
          width="50"
          height="6"
          rx="3"
          fill={isFlashing ? '#FFFBEB' : '#FFFFFF'}
          fillOpacity={isFlashing ? 1 : 0.72}
        />
      </g>

      {/* Main Camera Body Outer Frame */}
      <rect
        x="34"
        y="66"
        width="292"
        height="178"
        rx="22"
        fill={`url(#${metalTopId})`}
        stroke="#141416"
        strokeWidth="3"
      />

      {/* Matte Textured Vulcanite Leatherette Lower Chassis */}
      <path
        d="M36 118 H324 V222 C324 233 315 242 304 242 H56 C45 242 36 233 36 222 V118 Z"
        fill={`url(#${gripPatternId})`}
      />
      {/* Precision Machined Seam Highlight Between Top Deck & Leatherette */}
      <line x1="35" y1="118" x2="325" y2="118" stroke="#141416" strokeWidth="2.6" />
      <line x1="36" y1="120.5" x2="324" y2="120.5" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1.5" />
      <line x1="54" y1="71" x2="306" y2="71" stroke="#FFFFFF" strokeOpacity="0.95" strokeWidth="2" strokeLinecap="round" />

      {/* Precision Top-Deck Brand Nameplate: GDG < > Bracket Mark + Engraved "GDG OC FIEM" */}
      <g aria-label="GDG OC FIEM camera brand nameplate">
        {/* Authentic 4-Color GDG < > Emblem */}
        <g transform="translate(135.5, 76.2)">
          <rect
            x="1.1"
            y="5.6"
            width="6.8"
            height="3"
            rx="1.5"
            transform="rotate(33 4.5 7.1)"
            fill="#4285F4"
            stroke="#141416"
            strokeWidth="0.95"
          />
          <rect
            x="1.1"
            y="2.4"
            width="6.8"
            height="3"
            rx="1.5"
            transform="rotate(-33 4.5 3.9)"
            fill="#EA4335"
            stroke="#141416"
            strokeWidth="0.95"
          />
          <rect
            x="10.1"
            y="5.6"
            width="6.8"
            height="3"
            rx="1.5"
            transform="rotate(-33 13.5 7.1)"
            fill="#F9AB00"
            stroke="#141416"
            strokeWidth="0.95"
          />
          <rect
            x="10.1"
            y="2.4"
            width="6.8"
            height="3"
            rx="1.5"
            transform="rotate(33 13.5 3.9)"
            fill="#34A853"
            stroke="#141416"
            strokeWidth="0.95"
          />
        </g>

        {/* Subtle Metal Engraving Micro-Highlight + Crisp Carbon Fill */}
        <text
          x="157"
          y="85.85"
          fill="#FFFFFF"
          fillOpacity="0.82"
          fontSize="10"
          fontWeight="800"
          letterSpacing="0.7"
          style={{ fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif" }}
        >
          GDG OC FIEM
        </text>
        <text
          x="157"
          y="85.3"
          fill="#141416"
          fontSize="10"
          fontWeight="800"
          letterSpacing="0.7"
          style={{ fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif" }}
        >
          GDG OC FIEM
        </text>
      </g>

      {/* Iconic Red Dot Brand Badge + Metering LED */}
      <circle cx="84" cy="92" r="9.5" fill="#EA4335" stroke="#141416" strokeWidth="2" />
      <circle cx="81" cy="89" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="109" cy="92" r="4.4" fill="#34A853" stroke="#141416" strokeWidth="1.5" />

      {/* Optical Rangefinder Viewfinder Glass Window */}
      <rect
        x="246"
        y="78"
        width="58"
        height="28"
        rx="6"
        fill={isFlashing ? '#FFFFFF' : `url(#${vfGlassId})`}
        stroke="#141416"
        strokeWidth="2.4"
      />
      <line x1="254" y1="100" x2="271" y2="83" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="292" cy="89" r="3.2" fill="#F9AB00" fillOpacity="0.85" />

      {/* Tactile Vertical Self-Timer Lever on Front Grip */}
      <rect x="78" y="146" width="10" height="36" rx="5" fill={`url(#${chromeBezelId})`} stroke="#141416" strokeWidth="2" />
      <circle cx="83" cy="176" r="2.2" fill="#141416" />

      {/* =========================================================================
          HUGE CENTERPIECE SCULPTED PRIME LENS & LIVE MECHANICAL SHUTTER/IRIS
         ========================================================================= */}
      {/* 1. Outer Satin-Aluminum Bayonet Mount */}
      <circle cx={CX} cy={CY} r="72" fill={`url(#${chromeBezelId})`} stroke="#141416" strokeWidth="3" />
      <circle cx={CX} cy={CY} r="65" fill="#18181B" stroke="#141416" strokeWidth="2" />

      {/* 2. Rotating Knurled Focus Barrel Ring (Turns smoothly during focus beat) */}
      <g
        style={{
          transformOrigin: `${CX}px ${CY}px`,
          transformBox: 'view-box',
          transform: `rotate(${focusRotationDeg}deg)`,
          transition: 'transform 1050ms cubic-bezier(0.25, 0.1, 0.25, 1)',
        }}
      >
        {BARREL_FLUTES.map((tick) => (
          <line
            key={tick.id}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={tick.major ? '#F9AB00' : '#E4E4E7'}
            strokeOpacity={tick.major ? 0.9 : 0.42}
            strokeWidth={tick.major ? 2.1 : 1.3}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* 3. Polished Chrome Inner Optical Bevel Collar */}
      <circle cx={CX} cy={CY} r="48" fill={`url(#${chromeBezelId})`} stroke="#141416" strokeWidth="2.2" />
      <circle cx={CX} cy={CY} r="42" fill="#0F172A" stroke="#141416" strokeWidth="1.6" />

      {/* 4. Wide Multi-Coated Sapphire Glass Element */}
      <circle cx={CX} cy={CY} r="38" fill={`url(#${lensGlassId})`} stroke="#141416" strokeWidth="1.8" />
      <circle
        cx={CX}
        cy={CY}
        r={isFlashing ? 20 : 15}
        fill={isFlashing ? '#93C5FD' : '#030712'}
        stroke="#38BDF8"
        strokeOpacity="0.45"
        strokeWidth="1.6"
      />

      {/* 5. Clipped Mechanical Internals: 8-Blade Iris Diaphragm + Snapping Dual Shutter Curtains */}
      <g clipPath={`url(#${lensClipId})`}>
        {/* 8 Overlapping Curved Gunmetal Aperture Blades */}
        {STUDIO_IRIS_BLADES.map((blade) => (
          <path
            key={blade.id}
            d={blade.d}
            fill={`url(#${bladeMetalId})`}
            stroke="#E2E8F0"
            strokeOpacity="0.82"
            strokeWidth="1.25"
            strokeLinejoin="round"
            style={{
              transformOrigin: `${blade.pivotX}px ${blade.pivotY}px`,
              transformBox: 'view-box',
              transform: `rotate(${irisSwingDeg}deg)`,
              transition: irisTransition,
            }}
          />
        ))}

        {/* Dual Mechanical Leaf-Shutter Curtains (Snap shut top+bottom -> fly open before flash) */}
        <g
          style={{
            transform: `translateY(${shutterClosed ? '0px' : '-44px'})`,
            transition: 'transform 115ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <rect x="140" y="124" width="88" height="43" fill="#0B0D12" />
          <line x1="140" y1="166.5" x2="228" y2="166.5" stroke="#94A3B8" strokeOpacity="0.55" strokeWidth="1.2" />
        </g>
        <g
          style={{
            transform: `translateY(${shutterClosed ? '0px' : '44px'})`,
            transition: 'transform 115ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <rect x="140" y="166" width="88" height="43" fill="#0D1017" />
          <line x1="140" y1="166.5" x2="228" y2="166.5" stroke="#64748B" strokeOpacity="0.4" strokeWidth="1" />
        </g>
      </g>

      {/* 6. Crisp Studio Optical Glass Reflections (Over outer glass dome) */}
      <path
        d="M155 150 A31 31 0 0 1 188 135"
        stroke="#FFFFFF"
        strokeOpacity={shutterClosed ? 0.25 : 0.88}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="164" cy="153" r="5" fill="#FFFFFF" fillOpacity={shutterClosed ? 0.2 : 0.85} />
      <circle cx="204" cy="183" r="4" fill="#60A5FA" fillOpacity={shutterClosed ? 0.2 : 0.82} />
      <circle cx="211" cy="175" r="2.2" fill="#F9AB00" fillOpacity="0.82" />
    </svg>
  );
}
