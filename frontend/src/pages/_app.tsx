import "@fontsource/josefin-sans/100.css";
import "@fontsource/josefin-sans/200.css";
import "@fontsource/josefin-sans/300.css";
import "@fontsource/josefin-sans/400.css";
import "@fontsource/josefin-sans/700.css";
import "lenis/dist/lenis.css";
import "@/styles/globals.css";
import "@/styles/sponsor-deck.css";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { ReactLenis } from "lenis/react";
import { Footer } from "@/components/navigation/footer";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const hideGlobalFooter =
    router.pathname.startsWith("/admin") ||
    router.pathname === "/sponsor" ||
    router.pathname === "/sponsor-us" ||
    router.pathname === "/sponsors";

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
      <Component {...pageProps} />
      {!hideGlobalFooter && <Footer />}
    </ReactLenis>
  );
}
