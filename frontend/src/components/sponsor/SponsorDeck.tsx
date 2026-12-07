import { FormEvent, useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Check } from "lucide-react"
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
  { name: "Google for Developers", image: "/sponsors/gfdlogo.svg" },
  { name: "AMD", image: "/sponsors/amdlogo.svg" },
  { name: "GitHub", image: "/sponsors/githublogo.svg" },
  { name: "Neo4j", image: "/sponsors/neo4jlogo.svg" },
]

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
        <p className="eyebrow">
          <span /> GDG on Campus · FIEM · Kolkata
        </p>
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
            <span className="subheading-words font-light">Meet our </span>
            <span className="subheading-last font-bold">sponsors.</span>
          </h2>
        </div>
      </div>
      <div className="sponsor-grid-container">
        <div className="sponsor-grid">
          {SPONSORS.map(({ name, image }) => (
            <div className="sponsor-logo" key={name}>
              <Image
                alt={`${name} logo`}
                className="sponsor-image sponsor-image-white"
                height={140}
                src={image}
                width={500}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function SponsorStories() {
  return (
    <section className="stories-section" id="stories">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Sponsor stories</p>
          <h2 className="stories-heading">
            <span className="subheading-words font-light">What contribution feels </span>
            <span className="subheading-last font-bold">like.</span>
          </h2>
        </div>
      </div>
      <div className="stories-grid">
        {SPONSOR_STORIES.map((story) => (
          <article className={`story-card story-${story.color}`} key={story.color}>
            <blockquote>{story.quote}</blockquote>
            <div className="story-footer">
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
        ))}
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
          <Check size={26} strokeWidth={2} />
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
      <p className="form-preview-note">
        Preview only — do not enter real contact details. This form does not
        send or store inquiries.
      </p>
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
                  width: 0;
                  overflow: hidden;
                  border-right: 0.08em solid currentColor;
                  vertical-align: bottom;
                  white-space: nowrap;
                  animation:
                    type-hello 3.6s steps(6, end) infinite,
                    blink-hello 700ms step-end infinite;
                }

                @keyframes type-hello {
                  0%, 14% { width: 0; }
                  55%, 84% { width: 5.4ch; }
                  100% { width: 0; }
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
