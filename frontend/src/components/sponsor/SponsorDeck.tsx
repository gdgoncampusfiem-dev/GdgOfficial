'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, MotionConfig, useMotionValue, useTransform } from "framer-motion"
import { useLenis } from "lenis/react"
import { ArrowRight, ArrowUpRight, Check } from "lucide-react"
import { Navbar } from "@/components/navigation/Navbar"

const CONTRIBUTION_HIGHLIGHTS = [
  {
    index: "01",
    tag: "Workshops & Study Jams",
    quote:
      "Your support funds hands-on labs where students move beyond slides and ship real applications with Cloud, Web, and AI tools.",
    detail: "Hands-on Labs · FIEM Campus",
    color: "blue",
  },
  {
    index: "02",
    tag: "Hackathons & Build Sprints",
    quote:
      "Sponsors help power campus hackathons, mentor reviews, and project tracks that turn weekend prototypes into lasting portfolios.",
    detail: "Build Sprints · Demo Day",
    color: "green",
  },
  {
    index: "03",
    tag: "Mentorship & Tech Talks",
    quote:
      "Partner engineers share architecture reviews, career guidance, and real-world engineering standards directly with student builders.",
    detail: "Speaker Sessions · Code Reviews",
    color: "red",
  },
  {
    index: "04",
    tag: "Accessible Community",
    quote:
      "Contributions keep every workshop, showcase, and developer meetup free and open for hundreds of curious students across Kolkata.",
    detail: "Open Access · Student Community",
    color: "yellow",
  },
]

const SPONSORS = [
  { name: "Google for Developers", image: "/sponsors/gfdlogo.svg", width: 1323, height: 151, displayHeight: 44 },
  { name: "AMD", image: "/sponsors/amdlogo.svg", width: 1223, height: 300, displayHeight: 38 },
  { name: "GitHub", image: "/sponsors/githublogo.svg", width: 1180, height: 278, displayHeight: 42 },
  { name: "Neo4j", image: "/sponsors/neo4jlogo.svg", width: 1216, height: 404, displayHeight: 37 },
]

const HERO_LINE_1 = "Back the People Building"
const HERO_LINE_2 = "What's Next."
const TOTAL_HERO_CHARS = HERO_LINE_1.length + HERO_LINE_2.length
const CHAR_INTERVAL_MS = 58
const INITIAL_DELAY_MS = 180
const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

function BrandMark() {
  return (
    <span className="brand-mark">
      <Image alt="" height={447} src="/gdg-mark.png" width={447} />
    </span>
  )
}

function KolkataHero({
  heroTyped,
  onTypingComplete,
}: {
  heroTyped: boolean
  onTypingComplete: () => void
}) {
  const lenis = useLenis()
  const [typedCount, setTypedCount] = useState(0)
  const [cursorVisible, setCursorVisible] = useState(true)
  const isComplete = typedCount >= TOTAL_HERO_CHARS

  useEffect(() => {
    const cursorTimer = setInterval(() => {
      setCursorVisible((v) => !v)
    }, 480)

    let intervalId: ReturnType<typeof setInterval> | null = null
    const startTimer = setTimeout(() => {
      let current = 0
      intervalId = setInterval(() => {
        current += 1
        setTypedCount(current)
        if (current >= TOTAL_HERO_CHARS) {
          if (intervalId) clearInterval(intervalId)
          clearInterval(cursorTimer)
          setCursorVisible(false)
          onTypingComplete()
        }
      }, CHAR_INTERVAL_MS)
    }, INITIAL_DELAY_MS)

    return () => {
      clearTimeout(startTimer)
      clearInterval(cursorTimer)
      if (intervalId) clearInterval(intervalId)
    }
  }, [onTypingComplete])

  function scrollToContact() {
    if (lenis) {
      lenis.scrollTo("#contact", { duration: 1.1 })
      return
    }
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })
  }

  const line1Typed = HERO_LINE_1.slice(0, Math.min(typedCount, HERO_LINE_1.length))
  const line2Count = Math.max(0, typedCount - HERO_LINE_1.length)
  const line2Typed = HERO_LINE_2.slice(0, line2Count)
  const onSecondLine = typedCount > HERO_LINE_1.length

  return (
    <section className="hero" data-compact-hero>
      <div className="hero-grid" />
      <div className="hero-content">
        <h1
          aria-label="Back the People Building What's Next."
          className="sponsor-hero-title"
        >
          <span aria-hidden="true" className="hero-heading-primary subheading-words">
            {line1Typed}
            {!onSecondLine && !isComplete && (
              <span
                className="inline-block w-[0.06em] h-[0.85em] ml-1 align-middle bg-[#050505]"
                style={{ opacity: cursorVisible ? 1 : 0 }}
              />
            )}
          </span>
          <br />
          <span aria-hidden="true" className="hero-heading-bold subheading-last">
            {line2Typed || "\u200B"}
            {onSecondLine && !isComplete && (
              <span
                className="inline-block w-[0.06em] h-[0.85em] ml-1 align-middle bg-[#050505]"
                style={{ opacity: cursorVisible ? 1 : 0 }}
              />
            )}
          </span>
        </h1>

        <motion.div
          animate={{ opacity: heroTyped ? 1 : 0, y: heroTyped ? 0 : 12 }}
          className="hero-cta-row"
          initial={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
        >
          <p className="hero-pitch">
            Partner with student engineers, designers, and organizers at GDG on Campus FIEM.
          </p>
          <button
            className="hero-cta-button group"
            onClick={scrollToContact}
            type="button"
          >
            <span>Become a Sponsor</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </motion.div>
      </div>
    </section>
  )
}

function PartnershipMarquee({ visible }: { visible: boolean }) {
  return (
    <section
      aria-labelledby="sponsor-marquee-heading"
      className="marquee-section relative"
      id="partners"
    >
      {/* Smooth left-to-right fading wipe curtain */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[-25%] right-0 z-20"
        style={{
          background:
            "linear-gradient(to right, transparent 0%, #f3f0e8 22%, #f3f0e8 100%)",
          willChange: "transform",
        }}
        initial={{ x: "0%" }}
        animate={{ x: visible ? "100%" : "0%" }}
        transition={{ duration: 1.2, ease: EDITORIAL_EASE }}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
      >
        <div className="marquee-subheader-wrap">
          <h2 id="sponsor-marquee-heading" className="marquee-subheader">
            <span className="subheading-words font-light">Meet Our </span>
            <span className="subheading-last font-bold">Sponsors</span>
          </h2>
        </div>
        <div className="marquee">
          <div className="marquee-track">
            {[...SPONSORS, ...SPONSORS, ...SPONSORS, ...SPONSORS].map(
              ({ name, image, width, height, displayHeight }, index) => {
                const isDuplicate = index >= SPONSORS.length

                return (
                  <div
                    aria-hidden={isDuplicate}
                    className="sponsor-logo"
                    key={`${name}-${index}`}
                  >
                    <Image
                      alt={isDuplicate ? "" : `${name} logo`}
                      className="sponsor-image sponsor-image-white"
                      height={height}
                      src={image}
                      style={{ height: `${displayHeight}px`, width: "auto" }}
                      width={width}
                    />
                  </div>
                )
              },
            )}
          </div>
        </div>
      </motion.div>
    </section>
  )
}

function SponsorStories() {
  const total = CONTRIBUTION_HIGHLIGHTS.length
  const [order, setOrder] = useState<number[]>(() =>
    CONTRIBUTION_HIGHLIGHTS.map((_, i) => i),
  )
  const [exitingCard, setExitingCard] = useState<{
    idx: number
    dir: 1 | -1
  } | null>(null)
  const dragX = useMotionValue(0)
  const dragRotate = useTransform(dragX, [-260, 0, 260], [-10, 0, 10])
  const dragLiftY = useTransform(dragX, [-220, 0, 220], [-14, 0, -14])
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current)
    }
  }, [])

  const triggerAdvance = useCallback(
    (dir: 1 | -1 = -1) => {
      if (exitingCard !== null) return
      const frontIdx = order[0]
      setExitingCard({ idx: frontIdx, dir })

      exitTimerRef.current = setTimeout(() => {
        setOrder((prev) => [...prev.slice(1), prev[0]])
        setExitingCard(null)
        dragX.set(0)
      }, 270)
    },
    [dragX, exitingCard, order],
  )

  return (
    <section className="stories-section" id="stories">
      <div className="stories-header">
        <h2 className="stories-heading font-bold">
          What Contribution Feels Like
        </h2>
        <p className="stories-subtitle">
          How partners and mentors directly strengthen student engineering at FIEM Kolkata
        </p>
      </div>

      <div className="stories-stack-shell">
        <div
          aria-label="Contribution highlights card stack"
          className="stories-stack"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault()
              triggerAdvance(-1)
            }
          }}
          role="region"
          tabIndex={0}
        >
          {CONTRIBUTION_HIGHLIGHTS.map((item, idx) => {
            const rawPos = order.indexOf(idx)
            const isExiting = exitingCard?.idx === idx
            const visualPos = exitingCard
              ? isExiting
                ? -1
                : Math.max(0, rawPos - 1)
              : rawPos
            const isFront = visualPos === 0 && !isExiting
            const isDraggable = rawPos === 0 && !exitingCard

            const animateTarget = isExiting
              ? {
                  x: (exitingCard?.dir ?? -1) * 340,
                  y: -26,
                  rotate: (exitingCard?.dir ?? -1) * 13,
                  scale: 0.94,
                  opacity: 0,
                }
              : {
                  x: visualPos * 14,
                  y: visualPos * 11,
                  rotate: visualPos * 1.45,
                  scale: 1 - visualPos * 0.032,
                  opacity:
                    visualPos === 0 ? 1 : Math.max(0.78, 1 - visualPos * 0.07),
                }

            const zIndex = isExiting ? total + 5 : total - visualPos

            return (
              <motion.article
                key={item.index}
                aria-hidden={!isFront}
                animate={animateTarget}
                className={`story-card story-stack-card story-${item.color}${isFront ? " is-front" : ""}`}
                drag={isDraggable ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.52}
                dragTransition={{ bounceStiffness: 340, bounceDamping: 26 }}
                initial={false}
                onDragEnd={(_, info) => {
                  if (
                    Math.abs(info.offset.x) > 75 ||
                    Math.abs(info.velocity.x) > 380
                  ) {
                    const throwDir: 1 | -1 =
                      info.offset.x + info.velocity.x * 0.1 >= 0 ? 1 : -1
                    triggerAdvance(throwDir)
                  }
                }}
                style={{
                  zIndex,
                  pointerEvents: isFront ? "auto" : "none",
                  x: isDraggable ? dragX : undefined,
                  y: isDraggable ? dragLiftY : undefined,
                  rotate: isDraggable ? dragRotate : undefined,
                  touchAction: "pan-y",
                  cursor: isDraggable ? "grab" : undefined,
                }}
                transition={
                  isExiting
                    ? { duration: 0.27, ease: [0.32, 0, 0.67, 0] }
                    : { type: "spring", stiffness: 270, damping: 28, mass: 0.85 }
                }
                whileDrag={{ scale: 1.015, cursor: "grabbing" }}
              >
                <div>
                  <span className="story-index">
                    {item.index} · {item.tag}
                  </span>
                  <blockquote>{item.quote}</blockquote>
                </div>

                <div className="story-footer">
                  <span className="story-detail">{item.detail}</span>

                  {isFront && (
                    <div className="story-stack-controls">
                      <span className="story-counter font-mono">
                        {item.index} / {String(total).padStart(2, "0")}
                      </span>
                      <button
                        aria-label="Next highlight card"
                        className="story-next-btn group"
                        disabled={exitingCard !== null}
                        onClick={() => triggerAdvance(-1)}
                        onPointerDown={(e) => e.stopPropagation()}
                        type="button"
                      >
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function KolkataSkyline() {
  return (
    <div className="footer-city-drawing" data-colorized-skyline>
      <style>{`
        [data-colorized-skyline] {
          background: #151719;
        }

        [data-colorized-skyline] .footer-city-art::after {
          background: #151719;
          box-shadow: 0 0 1.5rem 1rem #151719;
        }
      `}</style>
      <div className="footer-city-art">
        <Image
          alt="Kolkata landmarks illustrated across the city skyline"
          height={460}
          src="/kolkata-footer-art-rygb.png"
          width={1916}
        />
      </div>
    </div>
  )
}

function KolkataFooter() {
  return (
    <footer className="site-footer" data-theme-footer>
      <style>{`
        [data-theme-footer] {
          background: #151719;
        }

        .theme-light [data-theme-footer] {
          background: #151719;
          color: #f7f8f8;
        }

        .theme-light [data-theme-footer] .footer-meta {
          border-top-color: rgb(255 255 255 / 12%);
        }

        .theme-light [data-theme-footer] .footer-brand {
          color: #ffffff;
        }

        .theme-light [data-theme-footer] .footer-brand small,
        .theme-light [data-theme-footer] .footer-meta > p {
          color: rgb(255 255 255 / 42%);
        }
      `}</style>
      <KolkataSkyline />

      <div className="footer-meta">
        <Link className="footer-brand" href="/" aria-label="GDG OC FIEM home">
          <BrandMark />
          <span>
            <strong>GDG on Campus</strong>
            <small>Future Institute of Engineering and Management</small>
          </span>
        </Link>
        <p>Developer community · Kolkata, India</p>
      </div>
    </footer>
  )
}

function ContactForm() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="contact-success" aria-live="polite">
        <span>
          <Check size={24} strokeWidth={2} />
        </span>
        <p className="contact-success-title">Preview only — inquiry not sent.</p>
        <p>
          This preview form is not yet connected to a backend inquiry service,
          so no message was sent or stored.
        </p>
        <button onClick={() => setSubmitted(false)} type="button">
          Return to form
        </button>
      </div>
    )
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="field">
          <span>Organization name</span>
          <input
            autoComplete="off"
            name="organization"
            placeholder="Acme Technologies"
            required
          />
        </label>
        <label className="field">
          <span>Work email</span>
          <input
            autoComplete="off"
            name="email"
            placeholder="you@organization.com"
            required
            type="email"
          />
        </label>
        <label className="field">
          <span>Phone number</span>
          <input
            autoComplete="off"
            name="phone"
            placeholder="+91 00000 00000"
            required
            type="tel"
          />
        </label>
        <label className="field">
          <span>Organization website</span>
          <input
            autoComplete="off"
            name="website"
            placeholder="https://organization.com"
            required
            type="url"
          />
        </label>
      </div>
      <button className="submit-button" type="submit">
        <span>Contact us</span>
        <ArrowUpRight size={17} strokeWidth={2} />
      </button>
    </form>
  )
}

export default function App() {
  const [heroTyped, setHeroTyped] = useState(false)
  const handleTypingComplete = useCallback(() => setHeroTyped(true), [])

  useEffect(() => {
    const revealTargets = document.querySelectorAll<HTMLElement>(
      "#stories, #contact, .site-footer",
    )

    revealTargets.forEach((target) => {
      target.classList.add("scroll-reveal")
    })

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return

          entry.target.classList.add("is-scroll-visible")
          observer.unobserve(entry.target)
        })
      },
      {
        rootMargin: "0px 0px -12% 0px",
        threshold: 0.08,
      },
    )

    revealTargets.forEach((target) => observer.observe(target))

    return () => observer.disconnect()
  }, [])

  return (
    <MotionConfig reducedMotion="never">
      <main className="app-shell theme-light" id="top">
        <Navbar theme="light" />

        <KolkataHero
          heroTyped={heroTyped}
          onTypingComplete={handleTypingComplete}
        />
        <PartnershipMarquee visible={heroTyped} />
        <SponsorStories />

        <section className="contact-section" id="contact">
          <div className="contact-layout">
            <div>
              <p className="eyebrow">Contact us</p>
              <h2 className="contact-heading" data-typing-heading>
                <span className="subheading-words font-light">Let’s start with a </span>
                <span className="subheading-last font-bold typing-hello">hello.</span>
                <style>{`
                  [data-typing-heading] .typing-hello {
                    display: inline-block;
                    border-right: 0.08em solid currentColor;
                    vertical-align: bottom;
                    white-space: nowrap;
                    animation: blink-hello 700ms step-end infinite;
                  }

                  @keyframes blink-hello {
                    0%, 48% { border-color: currentColor; }
                    49%, 100% { border-color: transparent; }
                  }
                `}</style>
              </h2>
              <p className="contact-copy">
                Share your organization details and our community team will reach
                out to explore what we can build together.
              </p>
            </div>
            <ContactForm />
          </div>
        </section>

        <KolkataFooter />
      </main>
    </MotionConfig>
  )
}
