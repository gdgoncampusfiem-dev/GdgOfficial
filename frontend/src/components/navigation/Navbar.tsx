import { memo, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useLenis } from 'lenis/react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { ChapterLogo } from '@/components/ui/ChapterLogo';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Events', href: '/events' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Domains', href: '/domains' },
  { label: 'Team', href: '/teams' },
  { label: 'Sponsor', href: '/sponsors' },
];

interface NavbarProps {
  theme?: 'light' | 'dark';
}

export const Navbar = memo(function Navbar({ theme = 'dark' }: NavbarProps = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const thresholdRef = useRef(640);
  const lenis = useLenis();

  useEffect(() => {
    let rafId = 0;
    const updateThreshold = () => {
      thresholdRef.current = Math.max(200, window.innerHeight - 80);
    };
    const syncScrollState = () => {
      rafId = 0;
      const next = window.scrollY > thresholdRef.current;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncScrollState);
    };

    updateThreshold();
    syncScrollState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateThreshold, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateThreshold);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyTouchAction = document.body.style.touchAction;

    lenis?.stop();
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      lenis?.start();
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.touchAction = prevBodyTouchAction;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, lenis]);

  const isLightSurface = isScrolled || theme === 'light';

  return (
    <>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#050505] focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
      >
        Skip to content
      </a>
      <header
        className="fixed top-0 left-0 right-0 z-50 bg-transparent flex justify-center px-4 pt-2.5 md:px-8 md:pt-2.5 pointer-events-none"
        style={{ isolation: 'isolate' }}
      >
        <nav
          className={cn(
            "relative pointer-events-auto w-full max-w-6xl rounded-full px-4 sm:px-6 py-2.5 md:py-3 flex items-center justify-between transition-[background-color,border-color,color] duration-200 ease-out font-product",
            isScrolled
              ? "bg-white/60 border border-black/10 shadow-[inset_0_0_0_1px_rgba(255,255,255,1),0_10px_34px_-12px_rgba(16,24,40,0.2)] text-black"
              : theme === 'dark'
                ? "bg-white/10 border border-white/20 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15),0_10px_34px_-12px_rgba(0,0,0,0.5)] text-white"
                : "bg-white/60 border border-white/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.9),0_10px_34px_-12px_rgba(16,24,40,0.16)] text-black"
          )}
          style={{
            fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif",
            backdropFilter: 'blur(16px) saturate(150%)',
            WebkitBackdropFilter: 'blur(16px) saturate(150%)',
            transform: 'translate3d(0, 0, 0)',
            contain: 'layout style',
          }}
        >
          {/* Logo */}
          <Link 
            href="/" 
            className="relative z-10 flex items-center transition-opacity hover:opacity-85 shrink-0"
            aria-label="GDG on Campus FIEM home"
          >
            <ChapterLogo
              variant={isLightSurface ? 'light' : 'dark'}
              priority
              className="h-8 sm:h-9 md:h-10 max-w-[62vw] sm:max-w-none"
            />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex relative z-10 items-center gap-5 lg:gap-8 text-[17px] lg:text-[18px] font-bold tracking-normal capitalize font-product">
            {NAV_LINKS.map((link) => (
              <Link 
                key={link.label} 
                href={link.href} 
                className="px-2 py-1 opacity-85 hover:opacity-100 transition-opacity"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile Toggle */}
          <button 
            type="button"
            className={cn(
              "md:hidden relative z-10 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-colors cursor-pointer",
              isScrolled ? "hover:bg-black/5" : theme === 'dark' ? "hover:bg-white/10" : "hover:bg-black/5"
            )}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-nav-drawer"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>
      </header>

      {/* Mobile Menu Glass Overlay */}
      {isOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-40 md:hidden touch-none overscroll-none transition-all duration-500 font-product"
        >
          <div 
            className="absolute inset-0 bg-black/40" 
            style={{ 
              backdropFilter: 'blur(20px) saturate(150%)', 
              WebkitBackdropFilter: 'blur(20px) saturate(150%)' 
            }}
            onClick={() => setIsOpen(false)}
          />
          <div 
            className="absolute inset-x-4 top-24 rounded-3xl bg-white/10 border border-white/20 p-8 flex flex-col items-center gap-6 shadow-2xl transition-transform duration-500 pointer-events-auto font-product"
            style={{
              fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif",
            }}
          >
            {NAV_LINKS.map((link) => (
              <Link 
                key={link.label} 
                href={link.href} 
                className="text-[25px] font-bold tracking-normal capitalize text-white/95 hover:text-white transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
});
