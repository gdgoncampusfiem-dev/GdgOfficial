import Image from 'next/image';
import { Navbar } from '@/components/navigation/Navbar';
import { SeoHead } from '@/components/seo/SeoHead';
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/lib/seo';
import { FacultySpotlight } from '@/components/team/FacultySpotlight';
import { DomainWaveConveyor } from '@/components/team/DomainWaveConveyor';
import {
  teacherMentor,
  organizers,
  techTeam,
  graphicsTeam,
  prOutreachTeam,
  eventManagementTeam,
  TeamMember,
} from '@/data/team';

interface DomainSectionConfig {
  id: string;
  heading: React.ReactNode;
  members: TeamMember[];
  layout: 'grid' | 'wave';
  speedPxPerSec?: number;
}

const DOMAIN_SECTIONS: DomainSectionConfig[] = [
  {
    id: 'organizers',
    heading: <span className="font-black text-[#050505]">Organizers</span>,
    members: organizers,
    layout: 'grid',
  },
  {
    id: 'tech',
    heading: <span className="font-black text-[#1A73E8]">Tech</span>,
    members: techTeam,
    layout: 'grid',
  },
  {
    id: 'graphics',
    heading: <span className="font-black text-[#EA4335]">Graphics</span>,
    members: graphicsTeam,
    layout: 'grid',
  },
  {
    id: 'pr-outreach',
    heading: (
      <>
        <span className="font-light text-[#050505]">PR &amp; </span>
        <span className="font-black text-[#34A853]">Outreach</span>
      </>
    ),
    members: prOutreachTeam,
    layout: 'grid',
  },
  {
    id: 'event-management',
    heading: (
      <>
        <span className="font-light text-[#050505]">Event </span>
        <span className="font-black text-[#1A73E8]">Management</span>
      </>
    ),
    members: eventManagementTeam,
    layout: 'grid',
  },
];

const TEAMS_SCHEMAS = [
  {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'Team | GDG on Campus FIEM',
    description:
      'Meet the Faculty Coordinator, Organizers, and domain teams powering GDG on Campus FIEM.',
    url: absoluteUrl('/teams'),
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
    mentions: [...teacherMentor, ...organizers].map((member) => ({
      '@type': 'Person',
      name: member.name,
      jobTitle: member.role,
      affiliation: { '@id': ORGANIZATION_ID },
    })),
  },
  buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Team', path: '/teams' },
  ]),
];

export default function Teams() {
  return (
    <>
      <SeoHead
        title="Team | GDG on Campus FIEM"
        description="Meet the Faculty Coordinator, Organizers, and Tech, Graphics, PR & Outreach, and Event Management leads powering GDG on Campus FIEM."
        canonicalPath="/teams"
        themeColor="#FAF8F4"
        structuredData={TEAMS_SCHEMAS}
      />

      <main className="relative min-h-screen bg-[#FAF8F4] font-sans selection:bg-[#050505] selection:text-[#F3F0E8] overflow-x-clip">
        <Navbar theme="light" />

        <div className="relative z-10 pt-28 md:pt-36 pb-20">
          {/* Clean Editorial Hero */}
          <header className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 mb-14 md:mb-20 mt-4">
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-[#050505] tracking-tighter mb-4 uppercase leading-[0.92]">
              Meet Our Team.
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-[#575550] max-w-xl font-normal leading-relaxed">
              The builders, designers, and organizers behind GDG on Campus FIEM.
            </p>
          </header>

          {/* Faculty Coordinator */}
          <section
            aria-labelledby="faculty-heading"
            className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 mb-16 md:mb-24"
          >
            <h2
              id="faculty-heading"
              className="text-center font-sans text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight mb-8 md:mb-10"
            >
              <span className="font-light text-[#050505]">Faculty </span>
              <span className="font-black text-[#4285F4]">Coordinator</span>
            </h2>
            {teacherMentor.map((member) => (
              <FacultySpotlight key={member.id} member={member} />
            ))}
          </section>

          {/* Organizers & Domain Sections */}
          <div className="space-y-16 md:space-y-24">
            {DOMAIN_SECTIONS.map((section) => (
              <section key={section.id} aria-labelledby={`heading-${section.id}`}>
                <h2
                  id={`heading-${section.id}`}
                  className="text-center font-sans text-3xl sm:text-4xl md:text-5xl uppercase tracking-tight mb-6 md:mb-8 px-4"
                >
                  {section.heading}
                </h2>

                {section.layout === 'wave' ? (
                  <DomainWaveConveyor
                    members={section.members}
                    speedPxPerSec={section.speedPxPerSec}
                  />
                ) : (
                  <div className="max-w-4xl mx-auto px-4 sm:px-6 grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-7">
                    {section.members.map((member, idx) => (
                      <div
                        key={member.id}
                        className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-white border border-black/10 shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:-translate-y-1 transition-transform duration-200"
                      >
                        <Image
                          src={member.imageUrl}
                          alt={`${member.name} — ${member.role}`}
                          fill
                          priority={section.id === 'organizers' && idx < 3}
                          quality={90}
                          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 270px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
