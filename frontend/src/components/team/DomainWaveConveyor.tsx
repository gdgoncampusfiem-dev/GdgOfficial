import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { TeamMember } from '@/data/team';

interface DomainWaveConveyorProps {
  members: TeamMember[];
  speedPxPerSec?: number;
}

export function DomainWaveConveyor({
  members,
  speedPxPerSec = 52,
}: DomainWaveConveyorProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pausedRef = useRef(false);
  const offsetRef = useRef<number | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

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

  // Smooth 60fps left-to-right glide + center "speed-bump" vertical wave
  useEffect(() => {
    if (!isInView || reducedMotion) return;

    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    let viewportWidth = viewport.clientWidth;
    let halfWidth = track.scrollWidth / 2;
    let cardCenters = cardRefs.current.map((card) =>
      card ? card.offsetLeft + card.offsetWidth / 2 : 0
    );

    const measure = () => {
      viewportWidth = viewport.clientWidth;
      halfWidth = track.scrollWidth / 2;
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

        if (!pausedRef.current) {
          const effectiveSpeed = viewportWidth < 640 ? speedPxPerSec * 0.78 : speedPxPerSec;
          offsetRef.current += effectiveSpeed * dt;
          if (offsetRef.current >= 0) {
            offsetRef.current -= halfWidth;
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
          const cardCenter = currentOffset + cardCenters[i];
          const dist = Math.abs(cardCenter - centerX);

          if (dist < bumpRadius) {
            const t = 1 - dist / bumpRadius;
            // Smooth cosine bell curve — rises smoothly over the center speed-bump
            const bump = 0.5 * (1 - Math.cos(Math.PI * t));
            const y = -liftPx * bump;
            const scale = 1 + 0.065 * bump;
            card.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
            card.style.zIndex = bump > 0.3 ? '20' : '1';
          } else {
            card.style.transform = 'translate3d(0, 0px, 0) scale(1)';
            card.style.zIndex = '1';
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
  }, [isInView, reducedMotion, speedPxPerSec, members.length]);

  if (reducedMotion) {
    return (
      <div className="flex gap-4 overflow-x-auto px-4 pb-3 no-scrollbar">
        {members.map((member) => (
          <div
            key={member.id}
            className="shrink-0 w-[180px] sm:w-[230px] aspect-[4/5] relative overflow-hidden rounded-xl bg-white border border-black/10 shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
          >
            <Image
              src={member.imageUrl}
              alt={`${member.name} — ${member.role}`}
              fill
              quality={90}
              sizes="(max-width: 640px) 180px, 230px"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    );
  }

  const loopMembers = [...members, ...members];

  return (
    <div
      ref={viewportRef}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      onTouchStart={() => {
        pausedRef.current = true;
      }}
      onTouchEnd={() => {
        pausedRef.current = false;
      }}
      className="relative w-full overflow-hidden py-8 sm:py-10 select-none"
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
        className="flex items-center gap-4 sm:gap-6 lg:gap-7 w-max will-change-transform"
      >
        {loopMembers.map((member, idx) => (
          <div
            key={`${member.id}-${idx}`}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="relative shrink-0 w-[175px] sm:w-[225px] md:w-[240px] aspect-[4/5] overflow-hidden rounded-xl bg-white border border-black/10 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          >
            <Image
              src={member.imageUrl}
              alt={`${member.name} — ${member.role}`}
              fill
              quality={90}
              sizes="(max-width: 640px) 175px, 240px"
              className="object-cover pointer-events-none"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
