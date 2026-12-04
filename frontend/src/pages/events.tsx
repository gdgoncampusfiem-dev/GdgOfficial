import Head from 'next/head';
import Link from 'next/link';
import { Navbar } from '@/components/navigation/Navbar';
import { OurFlagshipEvents } from '@/components/ourflagshipevents';
import { RecentEvents } from '@/components/RecentEvents';
import { ArrowUpRight } from 'lucide-react';

export default function EventsPage() {
  return (
    <>
      <Head>
        <title>Events | GDGoc FIEM</title>
        <meta
          name="description"
          content="Explore flagship conferences, hands-on technical workshops, and developer meetups hosted by GDG on Campus FIEM, Kolkata."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="relative min-h-screen bg-[#F3F0E8] text-[#050505] font-sans selection:bg-[#050505] selection:text-[#F3F0E8] overflow-x-clip">
        <Navbar theme="light" />

        {/* Page Header */}
        <section className="pt-32 pb-16 px-6 sm:px-8 md:px-12 max-w-7xl mx-auto">
          <span className="inline-block py-1.5 px-3 border-[2px] border-[#050505] bg-white text-[#050505] text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] shadow-[3px_3px_0px_#050505] mb-8">
            Events &amp; Experiences
          </span>
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-[#050505] tracking-tighter mb-6 uppercase leading-[0.9]">
            Learn. Build.<br />Connect.
          </h1>
          <p className="text-lg md:text-xl text-[#575550] max-w-2xl font-light leading-relaxed">
            Explore our flagship summits, hands-on technical workshops, and community meetups at GDG on Campus FIEM.
          </p>
        </section>

        {/* Flagship & Recent Events */}
        <div className="flex flex-col gap-24 md:gap-32 pb-24 md:pb-32">
          <OurFlagshipEvents />
          <RecentEvents />
        </div>

        {/* Closing CTA */}
        <section className="relative w-full py-20 md:py-28 border-t-[3px] border-[#050505] bg-white">
          <div className="max-w-5xl mx-auto px-6 text-center">
            <span className="inline-block py-1 px-3 border-[2px] border-[#050505] bg-[#F3F0E8] text-[#050505] text-[10px] sm:text-xs font-black uppercase tracking-[0.25em] shadow-[3px_3px_0px_#050505] mb-6">
              MOMENTS IN ACTION
            </span>
            <h2 className="text-4xl sm:text-6xl md:text-7xl text-[#050505] uppercase tracking-tighter mb-6 leading-[0.95]">
              <span className="subheading-words font-light">Relive Our </span>
              <span className="subheading-last font-bold">Highlights.</span>
            </h2>
            <p className="text-base sm:text-lg md:text-xl font-normal text-[#575550] max-w-xl mx-auto mb-10 leading-relaxed">
              Browse photos from past hackathons, developer talks, and campus build sprints.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/gallery"
                className="px-8 py-4 bg-[#050505] text-[#F3F0E8] font-black uppercase tracking-widest text-xs sm:text-sm shadow-[5px_5px_0px_#4285F4] hover:shadow-[2px_2px_0px_#4285F4] hover:translate-x-0.5 hover:translate-y-0.5 transition-all border-[2px] border-[#050505] inline-flex items-center gap-2"
              >
                <span>Explore Photo Gallery</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

