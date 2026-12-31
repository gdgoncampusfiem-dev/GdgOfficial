import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { SeoHead } from '@/components/seo/SeoHead';

export default function Custom500() {
  return (
    <>
      <SeoHead
        title="Server Error | GDG on Campus FIEM"
        description="Something went wrong on our side while loading this page."
        canonicalPath="/500"
        noIndex
      />

      <main className="min-h-[82vh] bg-[#F3F0E8] text-[#050505] font-sans flex flex-col items-center justify-center px-6 pt-32 pb-20 text-center">
        <Navbar theme="light" />

        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#EA4335] mb-3">
          Error 500
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight uppercase mb-4">
          Server Error
        </h1>
        <p className="text-base sm:text-lg text-[#575550] max-w-md font-light leading-relaxed mb-8">
          We ran into an unexpected server error. Please try refreshing in a moment or head back to the home page.
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-sm font-bold text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] hover:shadow-[4px_4px_0px_#4285F4] hover:-translate-x-[1px] hover:-translate-y-[1px] transition-all"
        >
          <span>Back to Home</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </main>
    </>
  );
}
