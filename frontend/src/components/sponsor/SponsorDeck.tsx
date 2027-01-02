'use client';

import { FormEvent, useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { motion, MotionConfig, useMotionValue, useTransform } from "framer-motion"
import { useLenis } from "lenis/react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react"
import { Navbar } from "@/components/navigation/Navbar"

const CONTRIBUTION_HIGHLIGHTS = [
  {
    index: "01",
    tag: "Tech Talks & Workshops",
    quote:
      "Your support funds practical sessions where students move beyond slides and ship real applications with Cloud, Web, and AI tools.",
    events: "CloudCraft · Design Samvaad · Sketch & Ship",
    color: "blue",
  },
  {
    index: "02",
    tag: "Hackathons & Build Sprints",
    quote:
      "Sponsors help power campus hackathons, mentor reviews, and Demo Day tracks that turn weekend prototypes into lasting portfolios.",
    events: "Prompt Sprint · Code Cascade · Hack-To-Hire",
    color: "green",
  },
  {
    index: "03",
    tag: "Mentorships & Tech Labs",
    quote:
      "Partner engineers share architecture reviews, practical debugging guidance, and real-world engineering standards directly with student builders.",
    events: "Google Arcade · Cloud Study Jams · CloudQuest",
    color: "red",
  },
  {
    index: "04",
    tag: "Seminars & Speaker Sessions",
    quote:
      "Contributions bring industry engineers and developer advocates on stage to share deep technical insights with students across FIEM.",
    events: "AMD × GDG Slingshot · Tech Seminars",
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

function StoryCardItem({
  item,
  idx,
  activeIndex,
  total,
  isMobile,
  onNext,
  onPrev,
}: {
  item: (typeof CONTRIBUTION_HIGHLIGHTS)[number]
  idx: number
  activeIndex: number
  total: number
  isMobile: boolean
  onNext: () => void
  onPrev: () => void
}) {
  const dragX = useMotionValue(0)
  const dragRotate = useTransform(dragX, [-260, 0, 260], [-8, 0, 8])
  const dragLiftY = useTransform(dragX, [-220, 0, 220], [-12, 0, -12])

  const diff = idx - activeIndex // < 0: left swiped stack, 0: active, > 0: right unread stack
  const absDiff = Math.abs(diff)
  const isFront = diff === 0

  let targetX = 0
  let targetY = 0
  let targetRotate = 0
  let targetScale = 1

  if (diff > 0) {
    // Right stack (upcoming cards) — fanned out clearly on load
    targetX = diff * (isMobile ? 12 : 28)
    targetY = diff * (isMobile ? 8 : 11)
    targetRotate = diff * (isMobile ? 1.5 : 2.3)
    targetScale = 1 - diff * 0.018
  } else if (diff < 0) {
    // Left stack (swiped cards) — stays visible and stacked on the left
    const leftDepth = absDiff - 1
    targetX = -((isMobile ? 18 : 66) + leftDepth * (isMobile ? 12 : 28))
    targetY = (isMobile ? 8 : 12) + leftDepth * (isMobile ? 6 : 10)
    targetRotate = -((isMobile ? 2 : 3.2) + leftDepth * (isMobile ? 1.2 : 1.9))
    targetScale = 0.96 - leftDepth * 0.02
  }

  const zIndex = total + 10 - absDiff
  const canDragLeft = activeIndex < total - 1
  const canDragRight = activeIndex > 0

  return (
    <motion.div
      aria-hidden={!isFront}
      animate={{
        x: targetX,
        y: targetY,
        rotate: targetRotate,
        scale: targetScale,
        opacity: 1,
      }}
      className="story-stack-slot"
      initial={false}
      style={{
        zIndex,
        pointerEvents: isFront ? "auto" : "none",
      }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        mass: 0.88,
      }}
    >
      <motion.article
        className={`story-card story-stack-card story-${item.color}${isFront ? " is-front" : ""}`}
        drag={isFront ? "x" : false}
        dragConstraints={{
          left: canDragLeft ? -260 : 0,
          right: canDragRight ? 260 : 0,
        }}
        dragElastic={{
          left: canDragLeft ? 0.45 : 0.08,
          right: canDragRight ? 0.45 : 0.08,
        }}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 320, bounceDamping: 28 }}
        onDragEnd={(_, info) => {
          const pulledLeft = info.offset.x < -70 || info.velocity.x < -360
          const pulledRight = info.offset.x > 70 || info.velocity.x > 360

          if (pulledLeft && canDragLeft) {
            onNext()
          } else if (pulledRight && canDragRight) {
            onPrev()
          }
        }}
        style={{
          x: dragX,
          y: dragLiftY,
          rotate: dragRotate,
          touchAction: "pan-y",
          cursor: isFront ? "grab" : undefined,
        }}
        whileDrag={{ scale: 1.015, cursor: "grabbing" }}
      >
        <span aria-hidden="true" className="story-bg-number">
          {item.index}
        </span>

        <div className="relative z-10">
          <span className="story-index">{item.tag}</span>
          <blockquote>{item.quote}</blockquote>
        </div>

        <div className="story-footer relative z-10">
          <div className="story-events">
            <span className="story-events-label">Events</span>
            <span className="story-events-list">{item.events}</span>
          </div>

          {isFront && (
            <div className="story-stack-controls">
              {activeIndex > 0 && (
                <button
                  aria-label="Previous highlight card"
                  className="story-nav-btn group"
                  onClick={onPrev}
                  onPointerDown={(e) => e.stopPropagation()}
                  type="button"
                >
                  <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                </button>
              )}

              <button
                aria-label="Next highlight card"
                className="story-nav-btn group"
                disabled={activeIndex >= total - 1}
                onClick={onNext}
                onPointerDown={(e) => e.stopPropagation()}
                type="button"
              >
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          )}
        </div>
      </motion.article>
    </motion.div>
  )
}

function SponsorStories() {
  const total = CONTRIBUTION_HIGHLIGHTS.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener("resize", checkMobile, { passive: true })
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev >= total - 1 ? prev : prev + 1))
  }, [total])

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev <= 0 ? prev : prev - 1))
  }, [])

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
              goNext()
            } else if (e.key === "ArrowLeft") {
              e.preventDefault()
              goPrev()
            }
          }}
          role="region"
          tabIndex={0}
        >
          {CONTRIBUTION_HIGHLIGHTS.map((item, idx) => (
            <StoryCardItem
              key={item.index}
              activeIndex={activeIndex}
              idx={idx}
              isMobile={isMobile}
              item={item}
              onNext={goNext}
              onPrev={goPrev}
              total={total}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

interface ContactSubmission {
  referenceId: string
  organization: string
  organizationType: string
  email: string
  phone: string
  website?: string
}

const SPONSOR_SHEET_URL =
  process.env.NEXT_PUBLIC_SPONSOR_SHEET_URL ||
  "https://script.google.com/macros/s/AKfycbwyoD_75C2hdHAbq0ygqW4apxjfc_mnDSXcJpdUkYZFspBNFPjBAm4MZ5tVS9he_WIk7g/exec"

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://gdgocfiem.onrender.com"
).replace(/\/$/, "")

const ORGANIZATION_TYPES = [
  "Company / Corporate",
  "Startup / Scale-up",
  "Developer Community",
  "Educational / Campus Body",
  "Non-Profit / Foundation",
  "Other",
] as const

function normalizeOptionalWebsite(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return ""
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(candidate)
    if (!parsed.hostname.includes(".")) return null
    return parsed.href
  } catch {
    return null
  }
}

function ContactForm() {
  const [organization, setOrganization] = useState("")
  const [organizationType, setOrganizationType] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [website, setWebsite] = useState("")
  const [errorMsg, setErrorMsg] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submission, setSubmission] = useState<ContactSubmission | null>(null)

  function handleReset() {
    setSubmission(null)
    setErrorMsg("")
    setOrganization("")
    setOrganizationType("")
    setEmail("")
    setPhone("")
    setWebsite("")
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setErrorMsg("")

    const orgTrimmed = organization.trim()
    const typeTrimmed = organizationType.trim()
    const emailTrimmed = email.trim()
    const phoneTrimmed = phone.trim()

    if (!orgTrimmed || !typeTrimmed || !emailTrimmed || !phoneTrimmed) {
      setErrorMsg("Please fill in all required organization fields.")
      return
    }

    const normalizedWebsite = normalizeOptionalWebsite(website)
    if (website.trim() && normalizedWebsite === null) {
      setErrorMsg("Please enter a valid website URL or leave it blank.")
      return
    }

    const refCode = `GDG-${Math.floor(1000 + Math.random() * 9000)}`
    const payload: ContactSubmission = {
      referenceId: refCode,
      organization: orgTrimmed,
      organizationType: typeTrimmed,
      email: emailTrimmed,
      phone: phoneTrimmed,
      website: normalizedWebsite || undefined,
    }

    setIsSubmitting(true)

    try {
      const sheetRequest = fetch(SPONSOR_SHEET_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12000),
      })

      const dbRequest = fetch(`${API_BASE}/api/inquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12000),
      }).catch(() => null)

      const [response, dbResponse] = await Promise.all([
        sheetRequest.catch(() => null),
        dbRequest,
      ])

      const sheetOk = Boolean(response && response.ok)
      const dbOk = Boolean(dbResponse && dbResponse.ok)

      if (!sheetOk && !dbOk) {
        const statusHint = response ? ` (${response.status})` : ""
        throw new Error(`Submission failed${statusHint}. Please try again.`)
      }

      let serverRef = refCode
      if (response && response.ok) {
        const text = await response.text()
        if (text) {
          try {
            const parsed = JSON.parse(text)
            if (parsed && parsed.ok === false && !dbOk) {
              throw new Error(parsed.error || "Unable to submit inquiry.")
            }
            if (
              parsed &&
              typeof parsed.referenceId === "string" &&
              parsed.referenceId.trim()
            ) {
              serverRef = parsed.referenceId.trim()
            }
          } catch (parseErr) {
            if (
              !dbOk &&
              parseErr instanceof Error &&
              !(parseErr instanceof SyntaxError)
            ) {
              throw parseErr
            }
          }
        }
      }

      const finalSubmission: ContactSubmission = {
        ...payload,
        referenceId: serverRef,
      }

      try {
        const existing = JSON.parse(
          window.localStorage.getItem("gdg_sponsor_inquiries") || "[]"
        )
        if (Array.isArray(existing)) {
          window.localStorage.setItem(
            "gdg_sponsor_inquiries",
            JSON.stringify([finalSubmission, ...existing.slice(0, 9)])
          )
        }
      } catch {
        // Ignore storage quota / privacy mode errors
      }

      setSubmission(finalSubmission)
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not send your inquiry. Please check your connection and try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submission) {
    return (
      <div className="contact-success" aria-live="polite">
        <div className="contact-success-header">
          <span className="contact-success-icon">
            <Check size={22} strokeWidth={2.2} />
          </span>
          <span className="contact-ref-badge">{submission.referenceId}</span>
        </div>

        <p className="contact-success-title">
          Thank you, {submission.organization}.
        </p>
        <p className="contact-success-subtitle">
          Your sponsorship inquiry has been recorded. Our campus partnerships
          team will reach out soon.
        </p>

        <dl className="contact-summary-grid">
          <div>
            <dt>Organization type</dt>
            <dd>{submission.organizationType}</dd>
          </div>
          <div>
            <dt>Organization email</dt>
            <dd>{submission.email}</dd>
          </div>
          <div>
            <dt>Phone number</dt>
            <dd>{submission.phone}</dd>
          </div>
          {submission.website && (
            <div>
              <dt>Website</dt>
              <dd className="contact-summary-url">{submission.website}</dd>
            </div>
          )}
        </dl>

        <button
          className="hero-cta-button group contact-reset-btn"
          onClick={handleReset}
          type="button"
        >
          <span>Submit another inquiry</span>
          <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
            autoComplete="organization"
            name="organization"
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Acme Technologies"
            required
            value={organization}
          />
        </label>

        <label className="field">
          <span>Organization type</span>
          <div className="select-wrap">
            <select
              name="organizationType"
              onChange={(e) => setOrganizationType(e.target.value)}
              required
              value={organizationType}
            >
              <option disabled value="">
                Select organization type
              </option>
              {ORGANIZATION_TYPES.map((typeOption) => (
                <option key={typeOption} value={typeOption}>
                  {typeOption}
                </option>
              ))}
            </select>
          </div>
        </label>

        <label className="field">
          <span>Organization email</span>
          <input
            autoComplete="email"
            name="email"
            onChange={(e) => setEmail(e.target.value)}
            placeholder="partnerships@organization.com"
            required
            type="email"
            value={email}
          />
        </label>

        <label className="field">
          <span>Phone number</span>
          <input
            autoComplete="tel"
            name="phone"
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            required
            type="tel"
            value={phone}
          />
        </label>

        <label className="field field-full">
          <span>Website (optional)</span>
          <input
            autoComplete="url"
            name="website"
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://organization.com"
            type="text"
            value={website}
          />
        </label>
      </div>

      {errorMsg && (
        <p className="contact-form-error" role="alert">
          {errorMsg}
        </p>
      )}

      <div className="contact-form-footer">
        <button
          className="hero-cta-button group"
          disabled={isSubmitting}
          type="submit"
        >
          <span>{isSubmitting ? "Sending..." : "Contact us"}</span>
          <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </form>
  )
}

export default function App() {
  const [heroTyped, setHeroTyped] = useState(false)
  const handleTypingComplete = useCallback(() => setHeroTyped(true), [])

  useEffect(() => {
    const revealTargets = document.querySelectorAll<HTMLElement>(
      "#stories, #contact",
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
      </main>
    </MotionConfig>
  )
}
