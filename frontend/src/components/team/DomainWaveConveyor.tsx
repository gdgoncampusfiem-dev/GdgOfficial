import { useCallback, useEffect, useRef, useState } from 'react';
import { TeamMember } from '@/data/team';
import { SocialPlatform, TeamCard } from './TeamCard';

interface DomainWaveConveyorProps {
  members: TeamMember[];
  instancePrefix: string;
  speedPxPerSec?: number;
  activeFlippedKey: string | null;
  autoResumeNonce?: number;
  onPinOpen: (key: string) => void;
  onFlipBack: (key: string) => void;
  onHoverStart?: (key: string) => void;
  onHoverEnd?: (key: string) => void;
  onMissingLink?: (memberName: string, platform: SocialPlatform) => void;
}

const DRAG_THRESHOLD_PX = 6;

function wrapOffset(offset: number, halfWidth: number): number {
  let next = offset;
  while (next >= 0) next -= halfWidth;
  while (next < -halfWidth) next += halfWidth;
  return next;
}

export function DomainWaveConveyor({
  members,
  instancePrefix,
  speedPxPerSec = 52,
  activeFlippedKey,
  autoResumeNonce = 0,
  onPinOpen,
  onFlipBack,
  onHoverStart,
  onHoverEnd,
  onMissingLink,
}: DomainWaveConveyorProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isHoveredRef = useRef(false);
  const activeFlippedKeyRef = useRef<string | null>(activeFlippedKey);
  const offsetRef = useRef<number | null>(null);
  const halfWidthRef = useRef(0);
  const velocityRef = useRef(0);
  const suppressClickRef = useRef(false);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    lastX: number;
    lastTime: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
  });

  const [isInView, setIsInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    activeFlippedKeyRef.current = activeFlippedKey;
  }, [activeFlippedKey]);

  // Immediately resume auto-scrolling when the user clicks outside a card to unflip it
  useEffect(() => {
    if (autoResumeNonce > 0) {
      isHoveredRef.current = false;
    }
  }, [autoResumeNonce]);

  // Detect user's reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Activate animation only when this domain section enters the viewport
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const baseMembers = members.length <= 4 ? [...members, ...members] : members;
  const loopMembers = [...baseMembers, ...baseMembers];
  const cardKeys = loopMembers.map((member, idx) => `${instancePrefix}-${member.id}-${idx}`);
  const cardKeysRef = useRef<string[]>(cardKeys);

  useEffect(() => {
    cardKeysRef.current = cardKeys;
  });

  // Allow horizontal trackpad / wheel scrolling without affecting normal vertical page scroll
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || reducedMotion) return;

    const handleWheel = (e: WheelEvent) => {
      const halfWidth = halfWidthRef.current;
      if (halfWidth <= 0) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;

      e.preventDefault();
      if (offsetRef.current === null) {
        offsetRef.current = -halfWidth;
      }
      offsetRef.current = wrapOffset(offsetRef.current - e.deltaX, halfWidth);
      velocityRef.current = 0;
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, [reducedMotion]);

  // Smooth 60fps left-to-right glide + cursor drag/inertia + center "speed-bump" vertical wave
  useEffect(() => {
    if (!isInView || reducedMotion) return;

    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    let viewportWidth = viewport.clientWidth;
    let halfWidth = track.scrollWidth / 2;
    halfWidthRef.current = halfWidth;
    let cardCenters = cardRefs.current.map((card) =>
      card ? card.offsetLeft + card.offsetWidth / 2 : 0
    );

    const measure = () => {
      viewportWidth = viewport.clientWidth;
      halfWidth = track.scrollWidth / 2;
      halfWidthRef.current = halfWidth;
      cardCenters = cardRefs.current.map((card) =>
        card ? card.offsetLeft + card.offsetWidth / 2 : 0
      );
      if (offsetRef.current === null && halfWidth > 0) {
        offsetRef.current = -halfWidth;
      }
    };

    measure();
    window.addEventListener('resize', measure);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (halfWidth > 0) {
        if (offsetRef.current === null) {
          offsetRef.current = -halfWidth;
        }

        const activeKey = activeFlippedKeyRef.current;
        const hasFlippedInSection =
          activeKey !== null && activeKey.startsWith(`${instancePrefix}-`);

        if (dragStateRef.current.moved) {
          // Offset is driven directly 1:1 by pointermove while dragging
          offsetRef.current = wrapOffset(offsetRef.current, halfWidth);
        } else if (Math.abs(velocityRef.current) > 4) {
          offsetRef.current = wrapOffset(
            offsetRef.current + velocityRef.current * dt,
            halfWidth
          );
          velocityRef.current *= Math.pow(0.08, dt);
        } else {
          velocityRef.current = 0;
          if (!isHoveredRef.current && !hasFlippedInSection) {
            const effectiveSpeed = viewportWidth < 640 ? speedPxPerSec * 0.78 : speedPxPerSec;
            offsetRef.current = wrapOffset(offsetRef.current + effectiveSpeed * dt, halfWidth);
          }
        }

        const currentOffset = offsetRef.current;
        track.style.transform = `translate3d(${currentOffset.toFixed(2)}px, 0, 0)`;

        const centerX = viewportWidth / 2;
        const bumpRadius = viewportWidth < 640 ? 150 : 250;
        const liftPx = viewportWidth < 640 ? 16 : 22;

        for (let i = 0; i < cardRefs.current.length; i++) {
          const card = cardRefs.current[i];
          if (!card) continue;
          const isFlippedCard = activeKey !== null && cardKeysRef.current[i] === activeKey;
          const cardCenter = currentOffset + cardCenters[i];
          const dist = Math.abs(cardCenter - centerX);

          if (dist < bumpRadius) {
            const t = 1 - dist / bumpRadius;
            // Smooth cosine bell curve — rises smoothly over the center speed-bump
            const bump = 0.5 * (1 - Math.cos(Math.PI * t));
            const y = -liftPx * bump;
            const scale = 1 + 0.065 * bump;
            card.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
            card.style.zIndex = isFlippedCard ? '25' : bump > 0.3 ? '20' : '1';
          } else {
            card.style.transform = 'translate3d(0, 0px, 0) scale(1)';
            card.style.zIndex = isFlippedCard ? '25' : '1';
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
    };
  }, [isInView, reducedMotion, speedPxPerSec, instancePrefix, members.length]);

  // Window-level pointer move/up listeners so drag keeps working outside viewport bounds
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      const totalDx = e.clientX - drag.startX;
      if (!drag.moved) {
        if (Math.abs(totalDx) < DRAG_THRESHOLD_PX) return;
        drag.moved = true;
        suppressClickRef.current = true;
        velocityRef.current = 0;
        setIsDragging(true);
      }

      const halfWidth = halfWidthRef.current;
      if (halfWidth <= 0) return;

      const now = performance.now();
      const dx = e.clientX - drag.lastX;
      const dt = Math.max(0.004, (now - drag.lastTime) / 1000);

      if (offsetRef.current === null) {
        offsetRef.current = -halfWidth;
      }
      offsetRef.current = wrapOffset(offsetRef.current + dx, halfWidth);

      const instantVelocity = Math.max(-1800, Math.min(1800, dx / dt));
      velocityRef.current = velocityRef.current * 0.4 + instantVelocity * 0.6;

      drag.lastX = e.clientX;
      drag.lastTime = now;
    };

    const handlePointerEnd = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      const wasMoved = drag.moved;
      const idleMs = performance.now() - drag.lastTime;
      if (idleMs > 90) {
        velocityRef.current = 0;
      }

      drag.active = false;
      drag.pointerId = null;
      drag.moved = false;

      if (wasMoved) {
        setIsDragging(false);
        // Clear click suppression on next macrotask if browser doesn't emit a trailing click
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    suppressClickRef.current = false;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
    };
  }, []);

  const handleClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  }, []);

  if (reducedMotion) {
    return (
      <div className="flex gap-5 overflow-x-auto px-6 py-5 no-scrollbar">
        {members.map((member) => {
          const cardKey = `${instancePrefix}-${member.id}`;
          return (
            <div
              key={cardKey}
              className="shrink-0 w-[180px] sm:w-[230px]"
            >
              <TeamCard
                member={member}
                cardKey={cardKey}
                isFlipped={activeFlippedKey === cardKey}
                onPinOpen={onPinOpen}
                onFlipBack={onFlipBack}
                onHoverStart={onHoverStart}
                onHoverEnd={onHoverEnd}
                onMissingLink={onMissingLink}
                sizes="(max-width: 640px) 180px, 230px"
                aspectClass="aspect-[4/5]"
                compact
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={viewportRef}
      style={{ touchAction: 'pan-y' }}
      onPointerDown={handlePointerDown}
      onClickCapture={handleClickCapture}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') isHoveredRef.current = true;
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') isHoveredRef.current = false;
      }}
      className={`relative w-full overflow-hidden py-11 sm:py-14 select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Subtle Left & Right Edge Fades matching #FAF8F4 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 z-30 bg-gradient-to-r from-[#FAF8F4] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 z-30 bg-gradient-to-l from-[#FAF8F4] to-transparent"
      />

      <div
        ref={trackRef}
        className={`flex items-center gap-5 sm:gap-7 lg:gap-8 w-max will-change-transform ${
          isDragging ? 'pointer-events-none' : ''
        }`}
      >
        {loopMembers.map((member, idx) => {
          const cardKey = cardKeys[idx];
          return (
            <div
              key={cardKey}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="relative shrink-0 w-[175px] sm:w-[225px] md:w-[240px]"
            >
              <TeamCard
                member={member}
                cardKey={cardKey}
                isFlipped={activeFlippedKey === cardKey}
                onPinOpen={onPinOpen}
                onFlipBack={onFlipBack}
                onHoverStart={onHoverStart}
                onHoverEnd={onHoverEnd}
                onMissingLink={onMissingLink}
                sizes="(max-width: 640px) 175px, 240px"
                aspectClass="aspect-[4/5]"
                compact
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
