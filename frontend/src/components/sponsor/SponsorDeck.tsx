import {
  CSSProperties,
  FormEvent,
  PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react"
import Image from "next/image"
import Link from "next/link"
import { Navbar } from "@/components/navigation/Navbar"

const SPONSOR_STORIES = [
  {
    quote:
      "[ Verified sponsor story will appear here after review and approval by the GDG OC FIEM team. ]",
    name: "[ Sponsor representative ]",
    role: "[ Role · Organization ]",
    company: "[ Partner name ]",
    color: "blue",
  },
  {
    quote:
      "[ Add an approved quote about supporting student developers, community learning or technical collaboration. ]",
    name: "[ Sponsor representative ]",
    role: "[ Role · Organization ]",
    company: "[ Partner name ]",
    color: "green",
  },
  {
    quote:
      "[ Add an approved reflection on the partnership experience and its verified community impact. ]",
    name: "[ Sponsor representative ]",
    role: "[ Role · Organization ]",
    company: "[ Partner name ]",
    color: "red",
  },
  {
    quote:
      "[ Add an approved sponsor story here. Keep the final quote concise, specific and attributable. ]",
    name: "[ Sponsor representative ]",
    role: "[ Role · Organization ]",
    company: "[ Partner name ]",
    color: "yellow",
  },
]

const SPONSORS = [
  { name: "Google", image: "/sponsors/google.png" },
  { name: "AMD", image: "/sponsors/amd.png", monochrome: true },
  { name: "GitHub", image: "/sponsors/github.png", monochrome: true },
  { name: "Neo4j", image: "/sponsors/neo4j.png" },
  {
    name: "Google for Developers",
    image: "/sponsors/google-for-developers.png",
  },
]

type IconName = "arrow" | "check"

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
  }

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width={size}
    >
      {paths[name]}
    </svg>
  )
}

function BrandMark() {
  return (
    <span className="brand-mark">
      <Image alt="" height={447} src="/gdg-mark.png" width={447} />
    </span>
  )
}

function KolkataHero() {
  return (
    <section className="hero" data-compact-hero>
      <style>{`
        [data-compact-hero] {
          min-height: 32rem;
        }

        [data-compact-hero] .hero-content {
          padding-bottom: 3rem;
        }

        @media (max-width: 767px) {
          [data-compact-hero] {
            min-height: 25rem;
          }

          [data-compact-hero] .hero-content {
            padding-bottom: 2.5rem;
          }
        }
      `}</style>
      <div className="hero-grid" />
      <div className="hero-content">
        <h1 className="sponsor-hero-title">
          <span className="hero-heading-primary">Back the people building</span>
          <br />
          <em>what’s next.</em>
        </h1>
      </div>
    </section>
  )
}

function PartnershipMarquee() {
  return (
    <section
      aria-labelledby="sponsor-marquee-heading"
      className="marquee-section"
      id="partners"
    >
      <div className="section-heading section-heading-on-dark">
        <div>
          <h2 id="sponsor-marquee-heading">
            <span className="marquee-heading-primary">Meet our </span>
            <strong>sponsors.</strong>
          </h2>
        </div>
      </div>
      <div className="marquee">
        <div className="marquee-track">
          {[...SPONSORS, ...SPONSORS].map(
            ({ name, image, monochrome }, index) => {
              const isDuplicate = index >= SPONSORS.length

              return (
                <div
                  aria-hidden={isDuplicate}
                  className="sponsor-logo"
                  key={`${name}-${index}`}
                >
                  <Image
                    alt={isDuplicate ? "" : `${name} logo`}
                    className={`sponsor-image${monochrome ? " sponsor-image-white" : ""}`}
                    height={120}
                    src={image}
                    width={460}
                  />
                </div>
              )
            },
          )}
        </div>
      </div>
    </section>
  )
}

function SponsorStories() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [exitDirection, setExitDirection] = useState<-1 | 0 | 1>(0)
  const [exitSide, setExitSide] = useState<-1 | 0 | 1>(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isReordering, setIsReordering] = useState(false)
  const pointerStart = useRef<number | null>(null)
  const isFinishingTurn = useRef(false)
  const storyWindow = useRef<HTMLDivElement | null>(null)
  const advanceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reorderFrame = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (advanceTimeout.current !== null) {
        clearTimeout(advanceTimeout.current)
      }
      if (reorderFrame.current !== null) {
        cancelAnimationFrame(reorderFrame.current)
      }
    },
    [],
  )

  function finishTurn(direction: -1 | 1) {
    if (isFinishingTurn.current) return

    isFinishingTurn.current = true
    if (advanceTimeout.current !== null) {
      clearTimeout(advanceTimeout.current)
      advanceTimeout.current = null
    }

    setIsReordering(true)
    setActiveIndex(
      (index) =>
        (index + direction + SPONSOR_STORIES.length) %
        SPONSOR_STORIES.length,
    )
    setExitDirection(0)
    setExitSide(0)
    setDragOffset(0)
    reorderFrame.current = requestAnimationFrame(() => {
      reorderFrame.current = requestAnimationFrame(() => {
        setIsReordering(false)
        isFinishingTurn.current = false
        reorderFrame.current = null
      })
    })
  }

  function navigateStories(
    direction: -1 | 1,
    side: -1 | 1 = direction === 1 ? -1 : 1,
  ) {
    if (exitDirection !== 0) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActiveIndex(
        (index) =>
          (index + direction + SPONSOR_STORIES.length) %
          SPONSOR_STORIES.length,
      )
      setDragOffset(0)
      setExitDirection(0)
      setExitSide(0)
      return
    }

    isFinishingTurn.current = false
    setExitDirection(direction)
    setExitSide(side)
    setDragOffset(-side * (storyWindow.current?.clientWidth ?? 0) * 1.08)
    const fallbackDuration = window.matchMedia(
      "(hover: hover) and (min-width: 48rem)",
    ).matches
      ? 380
      : 500
    advanceTimeout.current = setTimeout(
      () => finishTurn(direction),
      fallbackDuration,
    )
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (exitDirection !== 0) return
    if (event.pointerType === "mouse" && event.button !== 0) return
    if (
      event.target instanceof Element &&
      event.target.closest(".story-navigation-button")
    ) {
      return
    }

    pointerStart.current = event.clientX
    setIsDragging(true)
    setDragOffset(0)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (pointerStart.current !== null) {
      setDragOffset(event.clientX - pointerStart.current)
    }
  }

  function handlePointerCancel(event: PointerEvent<HTMLDivElement>) {
    pointerStart.current = null
    setIsDragging(false)
    setDragOffset(0)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const startX = pointerStart.current
    if (startX === null) return

    pointerStart.current = null
    setIsDragging(false)
    const distance = event.clientX - startX
    const direction: -1 | 0 | 1 = distance < -60 || distance > 60 ? 1 : 0

    if (direction === 0) {
      setDragOffset(0)
    } else {
      navigateStories(direction, distance < 0 ? 1 : -1)
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <section className="stories-section" id="stories">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Sponsor stories</p>
          <h2 className="stories-heading">
            What contribution feels <strong>like.</strong>
          </h2>
        </div>
        <div aria-hidden="true" className="story-swipe-hint">
          Swipe or drag to turn the page
        </div>
      </div>
      <div
        aria-label="Endless sponsor story book"
        aria-live="polite"
        className={`story-window${isDragging ? " is-dragging" : ""}${exitDirection === 1 ? " is-advancing" : exitDirection === -1 ? " is-retreating" : ""}${exitSide === 1 ? " is-turning-forward" : exitSide === -1 ? " is-turning-backward" : ""}${isReordering ? " is-reordering" : ""}`}
        ref={storyWindow}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault()
            navigateStories(-1)
          }
          if (event.key === "ArrowRight") {
            event.preventDefault()
            navigateStories(1)
          }
        }}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        role="region"
        tabIndex={0}
      >
        <div className="story-track">
          {SPONSOR_STORIES.map((story, index) => {
            const relativeIndex =
              (index - activeIndex + SPONSOR_STORIES.length) %
              SPONSOR_STORIES.length
            const isActive = relativeIndex === 0
            const isNext = relativeIndex === 1
            const isPrevious = relativeIndex === SPONSOR_STORIES.length - 1
            const stackDepth = isPrevious ? 1 : relativeIndex
            const stackOffsetX = isPrevious ? -stackDepth * 10 : stackDepth * 10
            const activeOffset =
              exitDirection === 0
                ? `${dragOffset}px`
                : `${-exitSide * 108}%`
            const turnAngle =
              exitDirection === 0
                ? Math.max(-18, Math.min(18, -dragOffset / 18))
                : exitSide * 72
            const tiltAngle = Math.max(-3, Math.min(3, dragOffset / 140))
            const transform = isActive
              ? `translate3d(${activeOffset}, 0, 0) rotateY(var(--story-y-rotation, 0deg)) rotateZ(var(--story-z-rotation, 0deg))`
              : exitDirection === 1 && isNext
                ? "translate3d(0, 0, 16px) rotateY(0deg) scale(1)"
                : exitDirection === -1 && isPrevious
                  ? "translate3d(0, 0, 16px) rotateY(0deg) scale(1)"
                  : `translate3d(${stackOffsetX}px, ${stackDepth * 10}px, ${-stackDepth * 18}px) scale(${1 - stackDepth * 0.018})`

            return (
              <article
                aria-hidden={!isActive}
                className={`story-slide${isActive ? ` is-active-story${exitDirection === 0 ? "" : " is-exiting-story"}` : isNext ? " is-next-story" : isPrevious ? " is-previous-story" : " is-stacked-story"}`}
                key={story.color}
                onTransitionEnd={(event) => {
                  if (
                    event.target === event.currentTarget &&
                    event.propertyName === "transform" &&
                    isActive &&
                    exitDirection !== 0
                  ) {
                    finishTurn(exitDirection)
                  }
                }}
                style={{
                  "--story-y-rotation": isActive ? `${turnAngle}deg` : "0deg",
                  "--story-z-rotation": isActive ? `${tiltAngle}deg` : "0deg",
                  pointerEvents: isActive ? "auto" : "none",
                  transform,
                  transformOrigin:
                    isActive
                      ? dragOffset < 0 || exitSide === 1
                        ? "right center"
                        : "left center"
                      : exitDirection === -1 && isPrevious
                        ? "right center"
                        : "left center",
                  zIndex: isActive
                    ? SPONSOR_STORIES.length + 2
                    : (exitDirection === 1 && isNext) ||
                        (exitDirection === -1 && isPrevious)
                      ? SPONSOR_STORIES.length + 1
                      : SPONSOR_STORIES.length - relativeIndex,
                } as CSSProperties}
              >
                <div className={`story-card story-${story.color}`}>
                  <span aria-hidden="true" className="quote-mark">
                    “
                  </span>
                  <blockquote>{story.quote}</blockquote>
                  <div className="story-person">
                    <span aria-hidden="true">ID</span>
                    <div>
                      <strong>{story.name}</strong>
                      <small>{story.role}</small>
                    </div>
                  </div>
                  <p className="story-company">{story.company}</p>
                </div>
              </article>
            )
          })}
        </div>
        <button
          aria-label="Previous sponsor story"
          className="story-navigation-button story-navigation-previous"
          disabled={exitDirection !== 0}
          onClick={() => navigateStories(-1)}
          type="button"
        >
          <span className="story-navigation-arrow story-navigation-arrow-previous">
            <Icon name="arrow" size={20} />
          </span>
        </button>
        <button
          aria-label="Next sponsor story"
          className="story-navigation-button story-navigation-next"
          disabled={exitDirection !== 0}
          onClick={() => navigateStories(1)}
          type="button"
        >
          <span className="story-navigation-arrow">
            <Icon name="arrow" size={20} />
          </span>
        </button>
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
          <Icon name="check" size={26} />
        </span>
        <p className="contact-success-title">No message sent.</p>
        <p>
          This preview is not connected to an inquiry service, so no message was
          sent or stored.
        </p>
        <button onClick={() => setSubmitted(false)} type="button">
          Return to form preview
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
      <button
        className="submit-button"
        type="submit"
      >
        Contact us <Icon name="arrow" size={18} />
      </button>
    </form>
  )
}

export default function App() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }

    const revealTargets = document.querySelectorAll<HTMLElement>(
      "#partners, #stories, #contact, .site-footer",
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
    <main className="app-shell theme-light" id="top">
      <Navbar theme="light" />

      <KolkataHero />
      <PartnershipMarquee />
      <SponsorStories />

      <section className="contact-section" id="contact">
        <div className="contact-layout">
          <div>
            <p className="eyebrow">Contact us</p>
            <h2 className="contact-heading" data-typing-heading>
              <span className="typing-intro">Let’s start with a</span>
              <br />
              <span className="typing-hello">hello.</span>
              <style>{`
                [data-typing-heading] .typing-intro {
                  white-space: nowrap;
                }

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

                @media (prefers-reduced-motion: reduce) {
                  [data-typing-heading] .typing-hello {
                    width: auto;
                    border-right: 0;
                    animation: none;
                  }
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
  )
}
