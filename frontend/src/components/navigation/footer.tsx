'use client';

import { useEffect, useRef, type MouseEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/router';
import type Lenis from 'lenis';
import { useLenis } from 'lenis/react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

// Update with official chapter social handles when ready
const SOCIAL_LINKS = [
  {
    label: 'X (Twitter)',
    href: 'https://x.com/gdgoncampusfiem',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'Linktree',
    href: 'https://linktr.ee/gdgoncampusfiem',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M13.5108 5.85343L17.5158 1.73642L19.8404 4.11701L15.6393 8.12199H21.5488V11.4268H15.6113L19.8404 15.5345L17.5158 17.8684L11.7744 12.099L6.03299 17.8684L3.70842 15.5438L7.93745 11.4361H2V8.12199H7.90944L3.70842 4.11701L6.03299 1.73642L10.038 5.85343V0H13.5108V5.85343ZM10.038 16.16H13.5108V24H10.038V16.16Z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/gdgoncampusfiem',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/gdgoncampusfiem',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    ),
  },
  {
    label: 'WhatsApp',
    href: 'https://chat.whatsapp.com/K3Pgf3akr528N7ihZN8v4i',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.97 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/gdgoncampusfiem',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M12 2.04C6.5 2.04 2 6.53 2 12.06C2 17.06 5.66 21.21 10.44 21.96V14.96H7.9V12.06H10.44V9.85C10.44 7.34 11.93 5.96 14.22 5.96C15.31 5.96 16.45 6.15 16.45 6.15V8.62H15.19C13.95 8.62 13.56 9.39 13.56 10.18V12.06H16.34L15.89 14.96H13.56V21.96A10 10 0 0 0 22 12.06C22 6.53 17.5 2.04 12 2.04Z" />
      </svg>
    ),
  },
];

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: 'Chapter',
    links: [
      { label: 'About', href: '/#about' },
      { label: 'Events', href: '/events' },
      { label: 'Gallery', href: '/gallery' },
      { label: 'Team', href: '/teams' },
    ],
  },
  {
    heading: 'Domains',
    links: [
      { label: 'Tech', href: '/domains#domain-tech' },
      { label: 'Creative Design', href: '/domains#domain-creatives' },
      { label: 'PR & Outreach', href: '/domains#domain-outreach' },
      { label: 'Event Management', href: '/domains#domain-events' },
      { label: 'Photography & Media', href: '/domains#domain-photography' },
    ],
  },
  {
    heading: 'Sponsors',
    links: [
      { label: 'Meet Our Sponsors', href: '/sponsors#partners' },
      { label: 'Sponsor Stories', href: '/sponsors#stories' },
      { label: 'Sponsor Us', href: '/sponsors#contact' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Google Developers', href: 'https://developers.google.com/community/gdg', external: true },
      { label: 'Privacy Policy', href: 'https://policies.google.com/privacy', external: true },
    ],
  },
];

function normalizeRoutePath(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0] || '/';
  if (clean === '/sponsor' || clean === '/sponsor-us' || clean === '/sponsors') {
    return '/sponsors';
  }
  return clean;
}

function splitHref(href: string): { path: string; hash: string } {
  const hashIndex = href.indexOf('#');
  if (hashIndex === -1) {
    return { path: href || '/', hash: '' };
  }
  return {
    path: href.slice(0, hashIndex) || '/',
    hash: href.slice(hashIndex),
  };
}

function checkReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollToTarget(
  lenis: Lenis | undefined,
  target: string | number,
  options: { duration?: number; lock?: boolean; immediate?: boolean; onComplete?: () => void } = {}
): boolean {
  if (typeof window === 'undefined') return false;

  const immediate = Boolean(options.immediate || checkReducedMotion());
  const durationSec = immediate ? 0 : (options.duration ?? 1.0);
  const resolvedTarget =
    typeof target === 'string'
      ? document.getElementById(target.startsWith('#') ? target.slice(1) : target)
      : target;

  if (resolvedTarget === null) return false;

  let finished = false;
  const finishOnce = () => {
    if (finished) return;
    finished = true;
    options.onComplete?.();
  };

  if (lenis) {
    lenis.resize();
    lenis.scrollTo(resolvedTarget, {
      immediate,
      lock: options.lock ?? false,
      duration: durationSec,
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      onComplete: finishOnce,
    });
    return true;
  }

  const destTop =
    typeof resolvedTarget === 'number'
      ? resolvedTarget
      : resolvedTarget.getBoundingClientRect().top + window.scrollY;

  if (immediate || Math.abs(window.scrollY - destTop) < 2) {
    window.scrollTo({ top: destTop, behavior: 'auto' });
    finishOnce();
    return true;
  }

  window.scrollTo({ top: destTop, behavior: 'smooth' });
  window.setTimeout(finishOnce, Math.round(durationSec * 1000));
  return true;
}

let pendingFooterNav: { targetPath: string; hash: string } | null = null;

/**
 * Animated Kolkata skyline & bridge illustration that rises from the bottom
 * horizon of the footer when scrolled into view.
 */
function FooterSkyline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: false, amount: 0.15 });
  const prefersReducedMotion = useReducedMotion();

  const isVisible = prefersReducedMotion || isInView;

  return (
    <div
      ref={containerRef}
      className="relative z-[1] -mt-12 sm:-mt-16 md:-mt-20 lg:-mt-28 w-full overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Subtle horizon shimmer along the footer floor as the bridges rise */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={isVisible ? { scaleX: 1, opacity: [0, 0.65, 0.18] } : { scaleX: 0, opacity: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 2.1, delay: 0.1, ease: [0.33, 0, 0.2, 1] }
        }
        style={{
          background:
            'linear-gradient(90deg, rgba(234,67,53,0.6), rgba(249,171,0,0.6), rgba(52,168,83,0.6), rgba(66,133,244,0.6))',
        }}
        className="absolute bottom-0 inset-x-0 h-px origin-center z-[2]"
      />

      <div className="relative left-1/2 -translate-x-1/2 w-[max(100%,58rem)]">
        <motion.div
          initial={
            prefersReducedMotion
              ? { y: '0%', scale: 1, opacity: 1 }
              : { y: '100%', scale: 0.985, opacity: 0 }
          }
          animate={
            isVisible
              ? { y: '0%', scale: 1, opacity: 1 }
              : { y: '100%', scale: 0.985, opacity: 0 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  y: { duration: 2.6, delay: 0.18, ease: [0.33, 0, 0.2, 1] },
                  scale: { duration: 2.6, delay: 0.18, ease: [0.33, 0, 0.2, 1] },
                  opacity: { duration: 1.6, delay: 0.18, ease: 'easeOut' },
                }
          }
          style={{ transformOrigin: 'bottom center' }}
          className="relative will-change-[transform,opacity]"
        >
          {/* Masks the top-left corner artifact and right edge on the skyline artwork */}
          <span className="pointer-events-none absolute top-[2%] left-[4.5%] w-[22%] h-[24%] bg-[#151719] shadow-[0_0_1.5rem_1rem_#151719] z-[1]" />
          <span className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#151719] via-[#151719]/85 to-transparent z-[1]" />
          <Image
            src="/kolkata-footer-art-rygb.png"
            alt="Kolkata landmarks and bridges illustrated across the city skyline"
            width={1916}
            height={460}
            loading="eager"
            unoptimized
            className="block w-full h-auto"
          />
        </motion.div>
      </div>
    </div>
  );
}

interface FooterProps {
  className?: string;
  showSkyline?: boolean;
}

/**
 * Self-contained Mega Sitemap Footer for GDG on Campus FIEM
 * with social links, 4 navigation columns, and an animated Kolkata skyline.
 */
export function Footer({ className, showSkyline = true }: FooterProps) {
  const router = useRouter();
  const lenis = useLenis();
  const navTokenRef = useRef(0);
  const fallbackTimerRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      navTokenRef.current += 1;
      window.clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!pendingFooterNav) return;

    const currentPath = normalizeRoutePath(router.pathname);
    if (currentPath !== pendingFooterNav.targetPath) return;

    const { hash } = pendingFooterNav;
    pendingFooterNav = null;

    if (!hash) {
      const rafId = window.requestAnimationFrame(() => {
        scrollToTarget(lenis, 0, { immediate: true });
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    let timeoutId = 0;
    let attempts = 0;
    const tryScroll = () => {
      const ok = scrollToTarget(lenis, hash, { duration: 1.5 });
      if (!ok && attempts < 10) {
        attempts += 1;
        timeoutId = window.setTimeout(tryScroll, 60);
      }
    };

    const rafId = window.requestAnimationFrame(() => {
      timeoutId = window.setTimeout(tryScroll, 260);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
    };
  }, [lenis, router.pathname, router.asPath]);

  const handleInternalLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    event.preventDefault();

    const { path, hash } = splitHref(href);
    const currentPath = normalizeRoutePath(router.pathname);
    const targetPath = normalizeRoutePath(path);

    if (currentPath === targetPath) {
      navTokenRef.current += 1;
      window.clearTimeout(fallbackTimerRef.current);

      if (hash) {
        window.history.pushState(null, '', `${router.pathname}${hash}`);
        scrollToTarget(lenis, hash, { duration: 1.35 });
      } else {
        window.history.pushState(null, '', router.pathname);
        scrollToTarget(lenis, 0, { duration: 1.05 });
      }
      return;
    }

    const token = ++navTokenRef.current;
    void router.prefetch(path);

    const navigate = () => {
      if (navTokenRef.current !== token) return;
      navTokenRef.current += 1;
      window.clearTimeout(fallbackTimerRef.current);
      pendingFooterNav = { targetPath, hash };
      void router.push(href, undefined, { scroll: !hash });
    };

    if (checkReducedMotion() || window.scrollY < 10) {
      navigate();
      return;
    }

    window.clearTimeout(fallbackTimerRef.current);
    fallbackTimerRef.current = window.setTimeout(navigate, 1150);

    scrollToTarget(lenis, 0, {
      duration: 0.95,
      lock: true,
      onComplete: navigate,
    });
  };

  return (
    <footer
      className={cn(
        'w-full bg-[#151719] text-[#F7F8F8] border-t border-white/10 font-product relative z-10 overflow-hidden',
        className
      )}
    >
      {/* Upper Mega Sitemap (21st.dev footer-4 structure) */}
      <div className="relative z-[3] max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-12 pb-0 md:pt-14 md:pb-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <Link
              href="/"
              onClick={(e) => handleInternalLinkClick(e, '/')}
              className="inline-flex items-center gap-3 text-white hover:opacity-85 transition-opacity"
              aria-label="GDG on Campus FIEM home"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white p-1.5 shrink-0">
                <Image
                  src="/gdg-mark.png"
                  alt="GDG on Campus FIEM logo"
                  width={447}
                  height={447}
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-base font-bold tracking-tight text-white">
                  GDG on Campus
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-white/50">
                  Future Institute of Engineering &amp; Management
                </span>
              </span>
            </Link>

            <p className="mt-4 text-[15px] leading-relaxed text-white/60 max-w-[300px] font-light">
              The student-led Google Developer Group chapter in Kolkata—learning, building, and
              shipping together across campus.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-4">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className="text-white/55 hover:text-white transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* 4 Sitemap Link Columns */}
          <nav
            aria-label="Footer navigation"
            className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-10"
          >
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading}>
                <h3 className="text-sm font-bold text-white tracking-tight mb-4">
                  {column.heading}
                </h3>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-white/60 hover:text-white transition-colors font-light"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          scroll={!link.href.includes('#')}
                          onClick={(e) => handleInternalLinkClick(e, link.href)}
                          className="text-sm text-white/60 hover:text-white transition-colors font-light"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Animated Bridge / Skyline — pass showSkyline={false} or remove this line to disable */}
      {showSkyline && <FooterSkyline />}
    </footer>
  );
}

export default Footer;
