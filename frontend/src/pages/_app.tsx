import "@fontsource/josefin-sans/100.css";
import "@fontsource/josefin-sans/200.css";
import "@fontsource/josefin-sans/300.css";
import "@fontsource/josefin-sans/400.css";
import "@fontsource/josefin-sans/700.css";
import "lenis/dist/lenis.css";
import "@/styles/globals.css";
import "@/styles/sponsor-deck.css";
import type { AppProps } from "next/app";
import { ReactLenis } from "lenis/react";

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
      <Component {...pageProps} />
    </ReactLenis>
  );
}
