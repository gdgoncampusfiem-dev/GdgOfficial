import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { SeoHead } from '@/components/seo/SeoHead';

export default function Custom404() {
  return (
    <>
      <SeoHead
        title="Page Not Found | GDG on Campus FIEM"
        description="The requested page could not be found on GDG on Campus FIEM."
        canonicalPath="/404"
        noIndex
      />

      <main className="min-h-[82vh] bg-[#F3F0E8] text-[#050505] font-sans flex flex-col items-center justify-center px-6 pt-32 pb-20 text-center">
        <Navbar theme="light" />

        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#575550] mb-3">
          Error 404
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight uppercase mb-4">
          Page Not Found
        </h1>
        <p className="text-base sm:text-lg text-[#575550] max-w-md font-light leading-relaxed mb-8">
          The page you are looking for does not exist or may have moved. Explore our events, domains, gallery, and team below.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-sm font-bold text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all"
          >
            <span>Back to Home</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-sm font-bold text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#34A853] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all"
          >
            <span>Explore Events</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </>
  );
}
