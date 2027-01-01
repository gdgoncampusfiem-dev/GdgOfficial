import { Navbar } from '@/components/navigation/Navbar';
import { Hero } from '@/components/hero/Hero';
import { LaunchIntro } from '@/components/hero/LaunchIntro';
import { AboutPreview } from '@/components/AboutPreview';
import { SeoHead } from '@/components/seo/SeoHead';
import {
  absoluteUrl,
  DEFAULT_SITE_URL,
  ORGANIZATION_ID,
  SITE_NAME,
  SOCIAL_PROFILES,
  WEBSITE_ID,
} from '@/lib/seo';

const HOME_SCHEMAS = [
  {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName:
      'Google Developer Group on Campus — Future Institute of Engineering & Management',
    url: DEFAULT_SITE_URL,
    email: 'gdgoncampus.fiem@teamfuture.in',
    logo: absoluteUrl('/gdgoc-fiem-logo-light.png'),
    description:
      'Student-led Google Developer Group on Campus chapter at Future Institute of Engineering & Management (FIEM), Sonarpur, Kolkata.',
    knowsAbout: [
      'Web Development',
      'Mobile App Development',
      'Artificial Intelligence',
      'Machine Learning',
      'Cloud Computing',
      'Google Cloud',
      'UI/UX Design',
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Sonarpur Station Road',
      addressLocality: 'Kolkata',
      addressRegion: 'West Bengal',
      addressCountry: 'IN',
    },
    parentOrganization: {
      '@type': 'Organization',
      name: 'Future Institute of Engineering and Management',
    },
    sameAs: [...SOCIAL_PROFILES],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: DEFAULT_SITE_URL,
    publisher: {
      '@id': ORGANIZATION_ID,
    },
  },
];

export default function Home() {
  return (
    <>
      <SeoHead
        title="GDG on Campus FIEM | Built on Ideas. Driven by Innovation."
        description="Official Google Developer Group on Campus chapter at Future Institute of Engineering & Management (FIEM), Sonarpur, Kolkata. Workshops, hackathons, Study Jams, and student developer community."
        canonicalPath="/"
        themeColor="#050505"
        structuredData={HOME_SCHEMAS}
      />

      <LaunchIntro />
      <main className="min-h-screen bg-[#050505] font-sans selection:bg-[#F3F0E8] selection:text-[#050505]">
        <Navbar />
        <Hero />
        <AboutPreview />
      </main>
    </>
  );
}
