import type Lenis from 'lenis';

export interface SmoothScrollOptions {
  duration?: number;
  offset?: number;
  immediate?: boolean;
  lock?: boolean;
  onComplete?: () => void;
}

/**
 * Normalizes sponsor route aliases so same-page scroll checks match across
 * /sponsor, /sponsors, and /sponsor-us.
 */
export function normalizeRoutePath(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0] || '/';
  if (clean === '/sponsor' || clean === '/sponsor-us' || clean === '/sponsors') {
    return '/sponsors';
  }
  return clean;
}

/**
 * Splits an internal href into pathname and hash components.
 */
export function splitHref(href: string): { path: string; hash: string } {
  const hashIndex = href.indexOf('#');
  if (hashIndex === -1) {
    return { path: href || '/', hash: '' };
  }
  return {
    path: href.slice(0, hashIndex) || '/',
    hash: href.slice(hashIndex),
  };
}

/**
 * Returns true when the user has enabled reduced motion in system preferences.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smoothly scrolls to a target element selector, element, or Y position using Lenis
 * with a native window fallback and reduced-motion support.
 */
export function smoothScrollTo(
  lenis: Lenis | undefined,
  target: string | number | HTMLElement,
  options: SmoothScrollOptions = {}
): boolean {
  if (typeof window === 'undefined') return false;

  const reduced = prefersReducedMotion();
  const immediate = Boolean(options.immediate || reduced);
  const offset = options.offset ?? 0;
  const durationSec = immediate ? 0 : (options.duration ?? 1.25);

  let resolvedTarget: number | HTMLElement;

  if (typeof target === 'string') {
    const id = target.startsWith('#') ? target.slice(1) : target;
    const element = document.getElementById(id);
    if (!element) return false;
    resolvedTarget = element;
  } else {
    resolvedTarget = target;
  }

  let finished = false;
  const finishOnce = () => {
    if (finished) return;
    finished = true;
    options.onComplete?.();
  };

  if (lenis) {
    lenis.resize();
    lenis.scrollTo(resolvedTarget, {
      offset,
      immediate,
      lock: options.lock ?? false,
      duration: durationSec,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      onComplete: finishOnce,
    });
    return true;
  }

  const destTop =
    typeof resolvedTarget === 'number'
      ? resolvedTarget + offset
      : resolvedTarget.getBoundingClientRect().top + window.scrollY + offset;

  if (immediate || Math.abs(window.scrollY - destTop) < 2) {
    window.scrollTo({ top: destTop, behavior: 'auto' });
    finishOnce();
    return true;
  }

  window.scrollTo({
    top: destTop,
    behavior: 'smooth',
  });
  window.setTimeout(finishOnce, Math.round(durationSec * 1000));
  return true;
}
