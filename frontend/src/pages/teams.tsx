import Head from 'next/head';
import Image from 'next/image';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/navigation/footer';
import {
  teacherMentor,
  organizers,
  techTeam,
  graphicsTeam,
  prOutreachTeam,
  eventManagementTeam,
  TeamMember,
} from '@/data/team';
import { TeamCard } from '@/components/team/TeamCard';

interface GraphicSection {
  id: string;
  heading: React.ReactNode;
  members: TeamMember[];
  containerClass: string;
  cardWidthClass: string;
}

const GRAPHIC_SECTIONS: GraphicSection[] = [
  {
    id: 'organizers',
    heading: <span className="text-[#202124]">Organizers</span>,
    members: organizers,
    containerClass: 'max-w-5xl',
    cardWidthClass: 'w-[260px] sm:w-[270px]',
  },
  {
    id: 'tech',
    heading: <span className="text-[#1A73E8]">Tech</span>,
    members: techTeam,
    containerClass: 'max-w-[920px]',
    cardWidthClass: 'w-[250px] sm:w-[265px]',
  },
  {
    id: 'graphics',
    heading: <span className="text-[#D93025]">Graphics</span>,
    members: graphicsTeam,
    containerClass: 'max-w-[920px]',
    cardWidthClass: 'w-[250px] sm:w-[265px]',
  },
  {
    id: 'pr-outreach',
    heading: (
      <>
        <span className="text-[#202124]">PR &amp; </span>
        <span className="text-[#188038]">Outreach</span>
      </>
    ),
    members: prOutreachTeam,
    containerClass: 'max-w-5xl',
    cardWidthClass: 'w-[260px] sm:w-[270px]',
  },
  {
    id: 'event-management',
    heading: (
      <>
        <span className="text-[#202124]">Event </span>
        <span className="text-[#1A73E8]">Management</span>
      </>
    ),
    members: eventManagementTeam,
    containerClass: 'max-w-6xl',
    cardWidthClass: 'w-[245px] sm:w-[255px]',
  },
];

const TWINKLE_SPARKLES = [
  { top: '6%', right: '14%', size: 14, color: '#4285F4', duration: '4s', delay: '-0.8s' },
  { top: '12%', right: '26%', size: 12, color: '#34A853', duration: '5s', delay: '-2.1s' },
  { top: '17%', left: '12%', size: 15, color: '#FBBC04', duration: '4.2s', delay: '-1.2s' },
  { top: '24%', right: '10%', size: 16, color: '#EA4335', duration: '3.6s', delay: '-2.4s' },
  { top: '31%', left: '8%', size: 14, color: '#34A853', duration: '4.8s', delay: '-3.1s' },
  { top: '38%', right: '11%', size: 15, color: '#4285F4', duration: '3.4s', delay: '-1.8s' },
  { top: '46%', left: '9%', size: 13, color: '#FBBC04', duration: '5s', delay: '-2.6s' },
  { top: '54%', right: '9%', size: 16, color: '#34A853', duration: '3.8s', delay: '-0.9s' },
  { top: '62%', left: '10%', size: 14, color: '#4285F4', duration: '4.4s', delay: '-2.2s' },
  { top: '70%', right: '12%', size: 15, color: '#EA4335', duration: '4.8s', delay: '-1.1s' },
  { top: '79%', left: '8%', size: 16, color: '#FBBC04', duration: '3.5s', delay: '-2.4s' },
  { top: '87%', right: '11%', size: 14, color: '#34A853', duration: '4.2s', delay: '-0.7s' },
  { top: '94%', left: '16%', size: 14, color: '#4285F4', duration: '4.6s', delay: '-1.5s' },
];

const TINY_DOTS = [
  { top: '9%', right: '8%', size: 6, color: '#EA4335', duration: '13s', delay: '-1s' },
  { top: '15%', left: '22%', size: 5, color: '#4285F4', duration: '15s', delay: '-4s' },
  { top: '22%', left: '15%', size: 6, color: '#FBBC04', duration: '14s', delay: '-6s' },
  { top: '29%', right: '16%', size: 5, color: '#34A853', duration: '15s', delay: '-3s' },
  { top: '41%', left: '13%', size: 6, color: '#EA4335', duration: '13s', delay: '-8s' },
  { top: '49%', right: '14%', size: 5, color: '#4285F4', duration: '16s', delay: '-2s' },
  { top: '59%', left: '12%', size: 6, color: '#34A853', duration: '14s', delay: '-9s' },
  { top: '67%', right: '15%', size: 6, color: '#FBBC04', duration: '15s', delay: '-5s' },
  { top: '76%', left: '14%', size: 5, color: '#4285F4', duration: '13s', delay: '-7s' },
  { top: '85%', right: '16%', size: 6, color: '#EA4335', duration: '14s', delay: '-3s' },
  { top: '92%', right: '22%', size: 5, color: '#FBBC04', duration: '15s', delay: '-10s' },
];

function TeamBackdrop() {
  return (
    <div className="pointer-events-none select-none" aria-hidden="true">
      {/* Rich, Airy Google Ambient Glows (18% - 24% opacity) */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div
          className="animate-team-orb absolute -top-20 left-[6%] w-[520px] h-[520px] rounded-full blur-3xl opacity-[0.21]"
          style={{ background: 'radial-gradient(circle, #4285F4 0%, transparent 70%)' }}
        />
        <div
          className="animate-team-orb-alt absolute top-[8%] right-[6%] w-[460px] h-[460px] rounded-full blur-3xl opacity-[0.19]"
          style={{ background: 'radial-gradient(circle, #34A853 0%, transparent 70%)' }}
        />
        <div
          className="animate-team-orb absolute top-[32%] -left-24 w-[520px] h-[520px] rounded-full blur-3xl opacity-[0.20]"
          style={{ background: 'radial-gradient(circle, #EA4335 0%, transparent 70%)', animationDelay: '-4s' }}
        />
        <div
          className="animate-team-orb-alt absolute top-[48%] -right-24 w-[540px] h-[540px] rounded-full blur-3xl opacity-[0.22]"
          style={{ background: 'radial-gradient(circle, #FBBC04 0%, transparent 70%)', animationDelay: '-7s' }}
        />
        <div
          className="animate-team-orb absolute top-[68%] -left-20 w-[520px] h-[520px] rounded-full blur-3xl opacity-[0.21]"
          style={{ background: 'radial-gradient(circle, #4285F4 0%, transparent 70%)', animationDelay: '-5s' }}
        />
        <div
          className="animate-team-orb-alt absolute bottom-8 right-[4%] w-[520px] h-[520px] rounded-full blur-3xl opacity-[0.21]"
          style={{ background: 'radial-gradient(circle, #34A853 0%, transparent 70%)', animationDelay: '-9s' }}
        />

        {/* Delicate 4-Point Sparkles */}
        {TWINKLE_SPARKLES.map((sparkle, idx) => (
          <svg
            key={`sparkle-${idx}`}
            width={sparkle.size}
            height={sparkle.size}
            viewBox="0 0 24 24"
            fill={sparkle.color}
            className="animate-team-twinkle absolute"
            style={{
              top: sparkle.top,
              left: sparkle.left,
              right: sparkle.right,
              animationDuration: sparkle.duration,
              animationDelay: sparkle.delay,
            }}
          >
            <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" />
          </svg>
        ))}

        {/* Scattered Tiny Floating Dots */}
        {TINY_DOTS.map((dot, idx) => (
          <span
            key={`dot-${idx}`}
            className="animate-team-particle absolute rounded-full"
            style={{
              top: dot.top,
              left: dot.left,
              right: dot.right,
              width: dot.size,
              height: dot.size,
              backgroundColor: dot.color,
              animationDuration: dot.duration,
              animationDelay: dot.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function Teams() {
  return (
    <>
      <Head>
        <title>Team | GDGoc FIEM</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="relative min-h-screen bg-white font-sans selection:bg-[#050505] selection:text-[#F3F0E8] overflow-x-clip">
        <Navbar theme="light" />
        <TeamBackdrop />

        <div className="relative z-10 pt-32 pb-24 px-6 md:px-12 max-w-[1400px] mx-auto min-h-screen">
          {/* Header Section */}
          <div className="max-w-4xl mb-20 mt-8">
            <span className="inline-block py-1.5 px-3 border-[2px] border-[#050505] bg-white text-[#050505] text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] shadow-[3px_3px_0px_#050505] mb-8">
              The People Behind The Progress
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-[#050505] tracking-tighter mb-6 uppercase leading-[0.9]">
              Different Minds.<br />One Community.
            </h1>
            <p className="text-lg md:text-xl text-[#575550] max-w-2xl font-light leading-relaxed">
              Meet the people turning curiosity into creation and bringing our developer community to life.
            </p>
          </div>

          {/* 1. Teacher Mentor */}
          <section className="mt-20 mb-10 py-6">
            <h2 className="text-center text-3xl md:text-4xl font-bold tracking-tight text-[#202124] mb-10">
              <span>Teacher </span>
              <span className="text-[#1A73E8]">Mentor</span>
            </h2>
            <div className="flex flex-wrap justify-center gap-6 lg:gap-10">
              {teacherMentor.map((member) => (
                <div key={member.id} className="w-full max-w-[290px]">
                  <TeamCard member={member} />
                </div>
              ))}
            </div>
          </section>

          {/* 2-6. Organizers & Domain Sections */}
          {GRAPHIC_SECTIONS.map((section) => (
            <section key={section.id} className="mt-20 mb-10 py-6">
              <h2 className="text-center text-3xl md:text-4xl font-bold tracking-tight text-[#202124] mb-10">
                {section.heading}
              </h2>
              <div className={`${section.containerClass} mx-auto flex flex-wrap justify-center gap-6 lg:gap-8`}>
                {section.members.map((member) => (
                  <div
                    key={member.id}
                    className={`${section.cardWidthClass} hover:-translate-y-1 transition-transform duration-200`}
                  >
                    <Image
                      src={member.imageUrl}
                      alt={member.name}
                      width={1080}
                      height={1350}
                      className="w-full h-auto object-contain"
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <Footer />
      </main>
    </>
  );
}
