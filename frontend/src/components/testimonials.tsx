"use client";

import React from "react";
import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ─── Types ────────────────────────────────────────────────────── */
interface Testimonial {
  quote: string;
  name: string;
  role: string;
  initials: string;
  tint: string;
}

/* ─── Data ─────────────────────────────────────────────────────── */
const col1: Testimonial[] = [
  {
    // blue → green → yellow  (blue anchor at top)
    quote:
      "GDG on Campus FIEM doesn't just teach you to code — it shows you why you code. The community energy here is unmatched.",
    name: "Arnab Chatterjee",
    role: "GDE · Guest Speaker",
    initials: "AC",
    tint: "bg-[#E8F0FE]/80 text-neutral-900 border-[#D2E3FC]",
  },
  {
    quote:
      "AMD × GDG Slingshot was my first proper campus tech event. The talks on Gemini and Flutter were dense but practical — I shipped a project two weeks later.",
    name: "Rounak Ghosh",
    role: "4th Year, CSE",
    initials: "RG",
    tint: "bg-[#E8F5E9]/70 text-neutral-900 border-[#C8E6C9]",
  },
  {
    quote:
      "Hands-down the most welcoming tech space on campus. Nobody makes you feel silly for asking basic Linux or cloud questions.",
    name: "Priya Das",
    role: "2nd Year, ECE",
    initials: "PD",
    tint: "bg-[#FEF7E0]/80 text-neutral-900 border-[#FEEFC3]",
  },
];

const col2: Testimonial[] = [
  {
    // red → yellow → green  (offset by 1 from col1)
    quote:
      "Winning the AI/ML track at the GDG hackathon changed how I approach problem-solving. Mentors pushed us to build something real.",
    name: "Sohini Das",
    role: "3rd Year, CSE",
    initials: "SD",
    tint: "bg-[#FCE8E6]/70 text-neutral-900 border-[#FAD2CF]",
  },
  {
    quote:
      "Contributing to the community docs showed me that open-source is a conversation, not just code. Opened my first PR here.",
    name: "Pritha Mondal",
    role: "Frontend Domain",
    initials: "PM",
    tint: "bg-[#FEF7E0]/80 text-neutral-900 border-[#FEEFC3]",
  },
  {
    quote:
      "Found my hackathon teammates right here in Lab 4. Went from a rough Figma wireframe to a working prototype in 24 hours.",
    name: "Soham Mukherjee",
    role: "3rd Year, IT",
    initials: "SM",
    tint: "bg-[#E8F5E9]/70 text-neutral-900 border-[#C8E6C9]",
  },
];

const col3: Testimonial[] = [
  {
    // green → red → yellow  (offset by 2 from col1 — yellow never aligns with col2)
    quote:
      "The Android bootcamp was intense and completely worth it. We went from zero to publishing an app on the Play Store in four weekends.",
    name: "Ayush Kumar",
    role: "Android Bootcamp",
    initials: "AK",
    tint: "bg-[#E8F5E9]/70 text-neutral-900 border-[#C8E6C9]",
  },
  {
    quote:
      "Organizing and speaking at GDG on Campus sessions gave me the confidence to crack my summer internship interviews.",
    name: "Arjun Chatterjee",
    role: "Alumni, CSE '26",
    initials: "AC",
    tint: "bg-[#FCE8E6]/70 text-neutral-900 border-[#FAD2CF]",
  },
  {
    quote:
      "The Study Jams actually force you to build instead of just watching slideshows. Best tech community at FIEM.",
    name: "Ananya Sen",
    role: "3rd Year, CSE",
    initials: "AS",
    tint: "bg-[#FEF7E0]/80 text-neutral-900 border-[#FEEFC3]",
  },
];

/* ─── Card ──────────────────────────────────────────────────────── */
function TestimonialCard({ item, idx }: { item: Testimonial; idx: number }) {
  return (
    <div
      key={idx}
      className={`rounded-2xl p-6 border ${item.tint}`}
    >
      <p className="text-sm md:text-base leading-relaxed">
        &ldquo;{item.quote}&rdquo;
      </p>
      <div className="mt-6 flex items-center gap-3 pt-4 border-t border-current/10">
        <div className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold bg-neutral-900 text-white">
          {item.initials}
        </div>
        <div>
          <p className="text-sm font-semibold text-neutral-900">{item.name}</p>
          <p className="text-xs text-neutral-500">{item.role}</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Column ─────────────────────────────────────────────────────── */
function MarqueeColumn({
  items,
  reverse = false,
}: {
  items: Testimonial[];
  reverse?: boolean;
}) {
  const doubled = [...items, ...items];
  return (
    <div className="relative h-[540px] overflow-hidden group">
      <div
        className={`flex flex-col gap-5 ${
          reverse ? "animate-marquee-down" : "animate-marquee-up"
        } group-hover:[animation-play-state:paused]`}
      >
        {doubled.map((item, idx) => (
          <TestimonialCard key={idx} item={item} idx={idx} />
        ))}
      </div>
    </div>
  );
}

/* ─── Section ────────────────────────────────────────────────────── */
export function Testimonials() {
  return (
    <section className="w-full py-20 md:py-28 bg-[#F3F0E8]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-12">
        {/* Heading */}
        <div className="w-full flex flex-col items-center text-center mb-10 md:mb-14">
          <motion.h2
            className="text-2xl sm:text-3xl md:text-[48px] sm:whitespace-nowrap text-[#050505] leading-tight"
            style={{ fontFamily: "'Product Sans', 'Google Sans', system-ui, -apple-system, sans-serif" }}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <span className="subheading-words font-light">Community </span>
            <span className="subheading-last font-bold">Voices</span>
          </motion.h2>
          <motion.p
            className="mt-3 md:mt-4 text-base sm:text-lg md:text-xl text-[#575550] max-w-3xl font-light leading-relaxed font-product text-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE, delay: 0.08 }}
          >
            Stories and reflections from students, speakers, and builders across our campus community
          </motion.p>
        </div>

        {/* 3-column marquee with top/bottom fade mask */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]">
          <MarqueeColumn items={col1} />
          <MarqueeColumn items={col2} reverse />
          <div className="hidden md:block">
            <MarqueeColumn items={col3} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
