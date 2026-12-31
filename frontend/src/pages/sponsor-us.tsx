import SponsorDeck from "@/components/sponsor/SponsorDeck";
import { SeoHead } from "@/components/seo/SeoHead";
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from "@/lib/seo";

const SPONSOR_SCHEMAS = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Sponsor Us | GDG on Campus FIEM",
    description:
      "Partner with GDG on Campus FIEM to support student hackathons, workshops, mentorship, and developer community programs.",
    url: absoluteUrl("/sponsors"),
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    mainEntity: {
      "@type": "ItemList",
      name: "Sponsorship Contribution Tracks",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Tech Talks & Workshops" },
        { "@type": "ListItem", position: 2, name: "Hackathons & Build Sprints" },
        { "@type": "ListItem", position: 3, name: "Mentorships & Tech Labs" },
        { "@type": "ListItem", position: 4, name: "Seminars & Speaker Sessions" },
      ],
    },
  },
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Sponsors", path: "/sponsors" },
  ]),
];

export default function SponsorUsPage() {
  return (
    <>
      <SeoHead
        title="Sponsor Us | GDG on Campus FIEM"
        description="Partner with student engineers, designers, and organizers at GDG on Campus FIEM for workshops, hackathons, mentorship sessions, and tech events."
        canonicalPath="/sponsors"
        structuredData={SPONSOR_SCHEMAS}
      />
      <SponsorDeck />
    </>
  );
}
