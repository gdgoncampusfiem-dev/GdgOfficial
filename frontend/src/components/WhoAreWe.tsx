import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import Image from 'next/image';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }
};

/**
 * =========================================================================
 * SUBHEADING & DESCRIPTION CONFIGURATION
 * =========================================================================
 * - Line 22: Change letter spacing (e.g. '0em', '-0.01em', '0.05em')
 * - Line 23: Description font weight (200 = extra light / thin, 300 = light)
 * - Desktop subheading size is 48px (`md:text-[48px]`)
 */
export const WHO_ARE_WE_LETTER_SPACING = '0em';
export const WHO_ARE_WE_DESC_WEIGHT = 300;

export function WhoAreWe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;

  const paragraphText = "We are a collective of engineers, designers, and visionaries dedicated to building a culture where technology meets empathy—bridging raw talent with world-class engineering to shape what comes next in Kolkata and beyond.";

  // Direct scroll-linked parallax (Lenis already smooths scrollY globally)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -15]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 12]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, 12]);

  return (
    <div ref={containerRef} className="max-w-6xl mx-auto px-6 md:px-12 w-full flex flex-col items-center pt-8 md:pt-12">
      {/* Centered Heading */}
      <div className="w-full flex justify-center mb-10 md:mb-14">
        <div className="relative inline-flex flex-col items-center">
          <motion.h2
            {...fadeUp}
            style={{
              letterSpacing: WHO_ARE_WE_LETTER_SPACING,
              fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif"
            }}
            className="text-2xl sm:text-3xl md:text-[48px] whitespace-nowrap text-[#050505] leading-tight"
          >
            <span className="subheading-words font-light">Who are </span>
            <span className="subheading-last font-bold">we</span>
          </motion.h2>
        </div>
      </div>

      {/* Adjacent Content: Body Text and Pictures at the same level */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center w-full">
        {/* Left: Body Text */}
        <div className="lg:col-span-6 flex flex-col justify-center relative z-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: "'Product Sans Light', 'Product Sans Thin', 'Product Sans', system-ui, -apple-system, sans-serif",
              fontWeight: WHO_ARE_WE_DESC_WEIGHT,
            }}
            className="text-lg sm:text-xl lg:text-[1.45rem] xl:text-[1.6rem] leading-[1.45] tracking-tight text-[#423f3a]"
          >
            {paragraphText}
          </motion.p>
        </div>

        {/* Right: Bento Grid of Pictures */}
        <div className="lg:col-span-6 w-full flex justify-center lg:justify-end relative">
          <div className="w-full max-w-lg grid grid-cols-2 gap-4 lg:gap-5">
            <motion.div
              style={{
                y: shouldReduceMotion ? 0 : y1,
                willChange: shouldReduceMotion ? undefined : 'transform',
                backfaceVisibility: 'hidden',
              }}
              className="col-span-2 aspect-[21/9] sm:aspect-[2/1] relative overflow-hidden rounded-xl bg-black/5 shadow-xs"
            >
              <Image
                src="/images/community/team-stage.webp"
                alt="Community Event"
                fill
                quality={90}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </motion.div>

            <motion.div
              style={{
                y: shouldReduceMotion ? 0 : y2,
                willChange: shouldReduceMotion ? undefined : 'transform',
                backfaceVisibility: 'hidden',
              }}
              className="col-span-1 aspect-square sm:aspect-[4/3] relative overflow-hidden rounded-xl bg-black/5 shadow-xs"
            >
              <Image
                src="/images/community/team-shirts.webp"
                alt="Collaboration and discussion"
                fill
                quality={90}
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </motion.div>

            <motion.div
              style={{
                y: shouldReduceMotion ? 0 : y3,
                willChange: shouldReduceMotion ? undefined : 'transform',
                backfaceVisibility: 'hidden',
              }}
              className="col-span-1 aspect-square sm:aspect-[4/3] relative overflow-hidden rounded-xl bg-black/5 shadow-xs"
            >
              <Image
                src="/images/community/team-hall.webp"
                alt="Technical Workshop Session"
                fill
                quality={90}
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
