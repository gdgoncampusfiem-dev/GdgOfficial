import dynamic from 'next/dynamic';
import { WhoAreWe } from './WhoAreWe';
import { AboutStats } from './AboutStats';

const RecentEvents = dynamic(
  () => import('./RecentEvents').then((m) => m.RecentEvents),
  { ssr: true },
);
const OurFlagshipEvents = dynamic(
  () => import('./ourflagshipevents').then((m) => m.OurFlagshipEvents),
  { ssr: true },
);
const Testimonials = dynamic(
  () => import('./testimonials').then((m) => m.Testimonials),
  { ssr: true },
);
const OurSponsors = dynamic(
  () => import('./OurSponsors').then((m) => m.OurSponsors),
  { ssr: true },
);

export function AboutPreview() {
  return (
    <section
      id="about"
      className="w-full bg-[#F3F0E8] text-[#050505] pt-16 pb-24 md:pt-20 md:pb-32 relative z-10 overflow-x-clip"
    >
      <div className="relative z-10 flex flex-col gap-24 md:gap-32 w-full">
        <WhoAreWe />
        <AboutStats />
        <RecentEvents />
        <OurFlagshipEvents />
        <Testimonials />
        <OurSponsors />
      </div>
    </section>
  );
}
