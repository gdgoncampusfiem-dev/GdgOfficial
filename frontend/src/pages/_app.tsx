import "@fontsource/josefin-sans/100.css";
import "@fontsource/josefin-sans/200.css";
import "@fontsource/josefin-sans/300.css";
import "@fontsource/josefin-sans/400.css";
import "@fontsource/josefin-sans/700.css";
import "lenis/dist/lenis.css";
import "@/styles/globals.css";
import "@/styles/sponsor-deck.css";
import type { AppProps } from "next/app";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { JetBrains_Mono } from "next/font/google";
import { ReactLenis } from "lenis/react";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

const Footer = dynamic(
  () => import("@/components/navigation/footer").then((m) => m.Footer),
  { ssr: true },
);

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const hideGlobalFooter = router.pathname.startsWith("/admin");

  return (
    <ErrorBoundary>
      <div className={jetbrainsMono.variable}>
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
      </div>
    </ErrorBoundary>
  );
}
