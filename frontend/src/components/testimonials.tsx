"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ─── Types ────────────────────────────────────────────────────── */
type AccentTone = "blue" | "green" | "red" | "yellow";

interface Testimonial {
  index: string;
  quote: string;
  name: string;
  role: string;
  initials: string;
  tone: AccentTone;
}

const TONE_STYLES: Record<
  AccentTone,
  { surface: string; number: string }
> = {
  blue: {
    surface: "bg-[#f6f9ff]",
    number: "text-[#4285f4]/[0.13]",
  },
  green: {
    surface: "bg-[#f4faf6]",
    number: "text-[#34a853]/[0.13]",
  },
  red: {
    surface: "bg-[#fef6f5]",
    number: "text-[#ea4335]/[0.12]",
  },
  yellow: {
    surface: "bg-[#fefbf2]",
    number: "text-[#e39a00]/[0.16]",
  },
};

/* ─── Data ─────────────────────────────────────────────────────── */
const col1: Testimonial[] = [
  {
    index: "01",
    quote:
      "GDG on Campus FIEM doesn't just teach you to code — it shows you why you code. The community energy here is unmatched.",
    name: "Arnab Chatterjee",
    role: "GDE · Guest Speaker",
    initials: "AC",
    tone: "blue",
  },
  {
    index: "02",
    quote:
      "AMD × GDG Slingshot was my first proper campus tech event. The talks on Gemini and Flutter were dense but practical — I shipped a project two weeks later.",
    name: "Rounak Ghosh",
    role: "4th Year, CSE",
    initials: "RG",
    tone: "green",
  },
  {
    index: "03",
    quote:
      "Hands-down the most welcoming tech space on campus. Nobody makes you feel silly for asking basic Linux or cloud questions.",
    name: "Priya Das",
    role: "2nd Year, ECE",
    initials: "PD",
    tone: "yellow",
  },
];

const col2: Testimonial[] = [
  {
    index: "04",
    quote:
      "Winning the AI/ML track at the GDG hackathon changed how I approach problem-solving. Mentors pushed us to build something real.",
    name: "Sohini Das",
    role: "3rd Year, CSE",
    initials: "SD",
    tone: "red",
  },
  {
    index: "05",
    quote:
      "Contributing to the community docs showed me that open-source is a conversation, not just code. Opened my first PR here.",
    name: "Pritha Mondal",
    role: "Frontend Domain",
    initials: "PM",
    tone: "yellow",
  },
  {
    index: "06",
    quote:
      "Found my hackathon teammates right here in Lab 4. Went from a rough Figma wireframe to a working prototype in 24 hours.",
    name: "Soham Mukherjee",
    role: "3rd Year, IT",
    initials: "SM",
    tone: "green",
  },
];

const col3: Testimonial[] = [
  {
    index: "07",
    quote:
      "The Android bootcamp was intense and completely worth it. We went from zero to publishing an app on the Play Store in four weekends.",
    name: "Ayush Kumar",
    role: "Android Bootcamp",
    initials: "AK",
    tone: "green",
  },
  {
    index: "08",
    quote:
      "Organizing and speaking at GDG on Campus sessions gave me the confidence to crack my summer internship interviews.",
    name: "Arjun Chatterjee",
    role: "Alumni, CSE '26",
    initials: "AC",
    tone: "red",
  },
  {
    index: "09",
    quote:
      "The Study Jams actually force you to build instead of just watching slideshows. Best tech community at FIEM.",
    name: "Ananya Sen",
    role: "3rd Year, CSE",
    initials: "AS",
    tone: "yellow",
  },
];

const mobileRow1: Testimonial[] = [col1[0], col2[0], col3[0], col1[1], col2[1]];
const mobileRow2: Testimonial[] = [col3[1], col1[2], col2[2], col3[2]];

/* ─── Card ──────────────────────────────────────────────────────── */
function TestimonialCard({
  item,
  className = "",
}: {
  item: Testimonial;
  className?: string;
}) {
  const styles = TONE_STYLES[item.tone];
  return (
    <article
      className={`group/card relative overflow-hidden flex flex-col justify-between rounded-[1.05rem] border border-black/10 ${styles.surface} shadow-[0_6px_18px_-10px_rgba(5,5,5,0.12)] md:shadow-[0_14px_32px_-18px_rgba(5,5,5,0.14),0_3px_10px_-4px_rgba(5,5,5,0.05)] transition-[transform,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hover:-translate-y-1 md:hover:border-black/15 md:hover:shadow-[0_20px_42px_-18px_rgba(5,5,5,0.2),0_6px_14px_-4px_rgba(5,5,5,0.07)] ${className}`}
      style={{
        fontFamily:
          "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Subtle architectural grid (no GPU mask-image overhead) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(5,5,5,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(5,5,5,0.03) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Big tinted index watermark matching /sponsors story cards */}
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute top-3 right-4 z-0 text-[2.75rem] md:text-[3.5rem] font-bold leading-[0.85] tracking-[-0.05em] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:group-hover/card:scale-[1.03] ${styles.number}`}
      >
        {item.index}
      </span>

      <div className="relative z-10 px-5 pt-5 pb-4 md:px-6 md:pt-6 md:pb-5">
        <p className="mb-2 font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] text-black/50">
          {item.role}
        </p>
        <blockquote className="m-0 max-w-[92%] text-[0.92rem] md:text-[1rem] font-normal leading-[1.46] tracking-[-0.02em] text-[#0b0b0d]">
          &ldquo;{item.quote}&rdquo;
        </blockquote>
      </div>

      {/* Crisp tonal white caption footer (blocks grid lines cleanly) */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-5 py-3 md:px-6 md:py-3.5 bg-white/92 border-t border-black/[0.09]">
        <div className="min-w-0">
          <p className="truncate text-[0.86rem] md:text-[0.9rem] font-semibold leading-snug tracking-[-0.015em] text-[#0b0b0d]">
            {item.name}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="h-7 w-7 shrink-0 rounded-full border border-black/10 bg-[#f6f4ef] flex items-center justify-center font-mono text-[0.6rem] font-bold tracking-[0.06em] text-black/60"
        >
          {item.initials}
        </span>
      </div>
    </article>
  );
}

/* ─── Desktop Column ────────────────────────────────────────────── */
function MarqueeColumn({
  items,
  animationClass,
  delay = 0,
  reduceMotion = false,
}: {
  items: Testimonial[];
  animationClass: string;
  delay?: number;
  reduceMotion?: boolean;
}) {
  const doubled = [...items, ...items];
  return (
    <motion.div
      className="voices-track-wrap relative h-[500px] overflow-hidden"
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.85, ease: EASE, delay }}
    >
      <div className={`voices-track flex flex-col gap-5 pb-5 ${animationClass}`}>
        {doubled.map((item, idx) => (
          <TestimonialCard key={`${item.name}-${idx}`} item={item} />
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Mobile Horizontal Row ─────────────────────────────────────── */
function MobileMarqueeRow({
  items,
  reverse = false,
  delay = 0,
  reduceMotion = false,
}: {
  items: Testimonial[];
  reverse?: boolean;
  delay?: number;
  reduceMotion?: boolean;
}) {
  const doubled = [...items, ...items];
  return (
    <motion.div
      className="voices-track-wrap w-full overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      initial={reduceMotion ? false : { opacity: 0, x: reverse ? 18 : -18 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      <div
        className={`voices-track flex w-max items-stretch gap-3.5 pr-3.5 ${
          reverse ? "animate-voices-right" : "animate-voices-left"
        }`}
      >
        {doubled.map((item, idx) => (
          <TestimonialCard
            key={`${item.name}-m-${idx}`}
            item={item}
            className="w-[74vw] max-w-[276px] shrink-0"
          />
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Section ────────────────────────────────────────────────────── */
export function Testimonials() {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <section className="w-full overflow-x-hidden py-16 md:py-28 bg-[#F3F0E8]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-12">
        {/* Heading */}
        <div className="w-full flex flex-col items-center text-center mb-9 md:mb-14">
          <motion.h2
            className="text-3xl md:text-[48px] sm:whitespace-nowrap text-[#050505] leading-tight"
            style={{
              fontFamily:
                "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif",
            }}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <span className="subheading-words font-light">Community </span>
            <span className="subheading-last font-bold">Voices</span>
          </motion.h2>
          <motion.p
            className="mt-3 md:mt-4 text-sm sm:text-base md:text-xl text-[#575550] max-w-2xl font-light leading-relaxed font-product text-center text-balance"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE, delay: 0.08 }}
          >
            Stories and reflections from students, speakers, and builders across
            our campus community
          </motion.p>
        </div>

        {/* Desktop: 3-column vertical marquee with lightweight fade overlays */}
        <div className="hidden md:block relative">
          <div className="grid grid-cols-3 gap-5">
            <MarqueeColumn
              items={col1}
              animationClass="animate-marquee-up"
              delay={0}
              reduceMotion={reduceMotion}
            />
            <MarqueeColumn
              items={col2}
              animationClass="animate-marquee-down"
              delay={0.1}
              reduceMotion={reduceMotion}
            />
            <MarqueeColumn
              items={col3}
              animationClass="animate-marquee-up-alt"
              delay={0.2}
              reduceMotion={reduceMotion}
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F3F0E8] to-transparent z-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F3F0E8] to-transparent z-20"
          />
        </div>
      </div>

      {/* Mobile: 2 opposing horizontal marquee rows with lightweight edge overlays */}
      <div className="md:hidden relative flex flex-col gap-3.5">
        <MobileMarqueeRow
          items={mobileRow1}
          delay={0}
          reduceMotion={reduceMotion}
        />
        <MobileMarqueeRow
          items={mobileRow2}
          reverse
          delay={0.12}
          reduceMotion={reduceMotion}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#F3F0E8] to-transparent z-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#F3F0E8] to-transparent z-20"
        />
      </div>
    </section>
  );
}

export default Testimonials;
