import "@fontsource/josefin-sans/100.css";
import "@fontsource/josefin-sans/200.css";
import "@fontsource/josefin-sans/300.css";
import "@fontsource/josefin-sans/400.css";
import "@fontsource/josefin-sans/700.css";
import "lenis/dist/lenis.css";
import "@/styles/globals.css";
import "@/styles/sponsor-deck.css";
import { useEffect, useRef } from "react";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { ReactLenis, useLenis } from "lenis/react";
import { normalizeRoutePath, smoothScrollTo, splitHref } from "@/lib/smoothScroll";
import { PageTransitionProvider } from "@/components/navigation/PageTransitionProvider";

function HashAutoScroll() {
  const router = useRouter();
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const prevPathRef = useRef<string>("");
  const pendingHashRef = useRef<string | null>(null);
  const timerIdsRef = useRef<{ raf: number; timeout: number }>({ raf: 0, timeout: 0 });

  useEffect(() => {
    lenisRef.current = lenis;
    if (lenis && pendingHashRef.current) {
      const hash = pendingHashRef.current;
      pendingHashRef.current = null;
      smoothScrollTo(lenis, hash, { duration: 1.25 });
    }
  }, [lenis]);

  useEffect(() => {
    prevPathRef.current = normalizeRoutePath(router.asPath);

    const clearScheduled = () => {
      window.cancelAnimationFrame(timerIdsRef.current.raf);
      window.clearTimeout(timerIdsRef.current.timeout);
    };

    const scheduleHashScroll = (hash: string, resetToTop: boolean) => {
      clearScheduled();
      pendingHashRef.current = hash;

      if (resetToTop) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true, force: true });
        } else {
          window.scrollTo(0, 0);
        }
      }

      timerIdsRef.current.raf = window.requestAnimationFrame(() => {
        timerIdsRef.current.timeout = window.setTimeout(() => {
          if (pendingHashRef.current === hash) {
            pendingHashRef.current = null;
            smoothScrollTo(lenisRef.current, hash, { duration: 1.25 });
          }
        }, 240);
      });
    };

    if (window.location.hash) {
      scheduleHashScroll(window.location.hash, false);
    }

    const handleRouteChangeComplete = (url: string) => {
      const { path, hash } = splitHref(url);
      const nextNormalized = normalizeRoutePath(path);
      const isCrossPage = nextNormalized !== prevPathRef.current;
      prevPathRef.current = nextNormalized;

      if (hash) {
        scheduleHashScroll(hash, isCrossPage);
      } else {
        window.requestAnimationFrame(() => {
          lenisRef.current?.resize();
        });
      }
    };

    const handleHashChange = () => {
      if (window.location.hash) {
        scheduleHashScroll(window.location.hash, false);
      }
    };

    router.events.on("routeChangeComplete", handleRouteChangeComplete);
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      clearScheduled();
      router.events.off("routeChangeComplete", handleRouteChangeComplete);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [router]);

  return null;
}

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.065,
        smoothWheel: true,
        wheelMultiplier: 0.85,
        syncTouch: true,
        syncTouchLerp: 0.065,
        touchInertiaExponent: 2.2,
        touchMultiplier: 1.1,
      }}
    >
      <PageTransitionProvider effect="crossfade">
        <HashAutoScroll />
        <Component {...pageProps} />
      </PageTransitionProvider>
    </ReactLenis>
  );
}
