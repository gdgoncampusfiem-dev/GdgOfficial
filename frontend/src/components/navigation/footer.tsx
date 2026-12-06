'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
    href: 'https://x.com',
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
    href: 'https://www.linkedin.com',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com',
    icon: (
      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    ),
  },
];

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: 'Chapter',
    links: [
      { label: 'Home', href: '/' },
      { label: 'About', href: '/#about' },
      { label: 'Events', href: '/events' },
      { label: 'Gallery', href: '/gallery' },
      { label: 'Team', href: '/teams' },
    ],
  },
  {
    heading: 'Domains',
    links: [
      { label: 'Tech & Cloud', href: '/domains#domain-tech' },
      { label: 'Creative Design', href: '/domains#domain-creatives' },
      { label: 'PR & Outreach', href: '/domains#domain-outreach' },
      { label: 'Event Management', href: '/domains#domain-events' },
      { label: 'Photography & Media', href: '/domains#domain-photography' },
    ],
  },
  {
    heading: 'Sponsors',
    links: [
      { label: 'Sponsor Us', href: '/sponsors' },
      { label: 'Meet Our Sponsors', href: '/sponsors#partners' },
      { label: 'Sponsor Stories', href: '/sponsors#stories' },
      { label: 'Partner Inquiry', href: '/sponsors#contact' },
      { label: 'GitHub Org', href: 'https://github.com/gdgoncampusfiem-dev', external: true },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'GDG Platform', href: 'https://gdg.community.dev/', external: true },
      { label: 'Google Developers', href: 'https://developers.google.com/community/gdg', external: true },
      { label: 'Code of Conduct', href: 'https://developers.google.com/community-guidelines', external: true },
      { label: 'Privacy Policy', href: 'https://policies.google.com/privacy', external: true },
      { label: 'Admin Portal', href: '/admin' },
    ],
  },
];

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
      className="relative -mt-8 sm:-mt-10 md:-mt-12 w-full overflow-hidden bg-[#151719] select-none pointer-events-none"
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
          {/* Masks the top-left corner artifact on the skyline artwork */}
          <span className="pointer-events-none absolute top-[2%] left-[4.5%] w-[22%] h-[24%] bg-[#151719] shadow-[0_0_1.5rem_1rem_#151719] z-[1]" />
          <Image
            src="/kolkata-footer-art-rygb.png"
            alt="Kolkata landmarks and bridges illustrated across the city skyline"
            width={1916}
            height={460}
            loading="eager"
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
 * Editorial multi-column Mega Sitemap Footer for GDG on Campus FIEM
 * with verified Sponsor partners and an animated Kolkata skyline.
 */
export function Footer({ className, showSkyline = true }: FooterProps) {
  return (
    <footer
      className={cn(
        'w-full bg-[#151719] text-[#F7F8F8] border-t border-white/10 font-product relative z-10 overflow-hidden',
        className
      )}
    >
      {/* Upper Mega Sitemap (21st.dev footer-4 structure) */}
      <div className="relative z-[3] max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-14 pb-2 md:pt-16 md:pb-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <Link
              href="/"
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
