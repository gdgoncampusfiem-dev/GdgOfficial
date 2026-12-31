import Head from 'next/head';
import {
  absoluteUrl,
  DEFAULT_OG_IMAGE,
  DEFAULT_SITE_URL,
  SITE_NAME,
} from '@/lib/seo';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  themeColor?: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt = 'GDG on Campus FIEM student developer community session at Future Institute of Engineering & Management',
  themeColor = '#F3F0E8',
  noIndex = false,
  structuredData,
}: SeoHeadProps) {
  const canonicalUrl = absoluteUrl(canonicalPath, DEFAULT_SITE_URL);
  const resolvedImage = absoluteUrl(ogImage, DEFAULT_SITE_URL);
  const robotsContent = noIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const schemas = Array.isArray(structuredData)
    ? structuredData
    : structuredData
      ? [structuredData]
      : [];

  return (
    <Head>
      <title key="title">{title}</title>
      <meta key="viewport" name="viewport" content="width=device-width, initial-scale=1" />
      <meta key="description" name="description" content={description} />
      <meta key="robots" name="robots" content={robotsContent} />
      <meta key="theme-color" name="theme-color" content={themeColor} />
      <link key="canonical" rel="canonical" href={canonicalUrl} />
      <link
        key="llms-txt"
        rel="alternate"
        type="text/plain"
        href={absoluteUrl('/llms.txt', DEFAULT_SITE_URL)}
        title="GDG on Campus FIEM — LLM Reference"
      />

      {/* Open Graph */}
      <meta key="og:type" property="og:type" content={ogType} />
      <meta key="og:site_name" property="og:site_name" content={SITE_NAME} />
      <meta key="og:locale" property="og:locale" content="en_IN" />
      <meta key="og:title" property="og:title" content={title} />
      <meta key="og:description" property="og:description" content={description} />
      <meta key="og:url" property="og:url" content={canonicalUrl} />
      <meta key="og:image" property="og:image" content={resolvedImage} />
      <meta key="og:image:alt" property="og:image:alt" content={ogImageAlt} />

      {/* Twitter Card */}
      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:title" name="twitter:title" content={title} />
      <meta key="twitter:description" name="twitter:description" content={description} />
      <meta key="twitter:image" name="twitter:image" content={resolvedImage} />
      <meta key="twitter:image:alt" name="twitter:image:alt" content={ogImageAlt} />

      {/* JSON-LD Structured Data */}
      {schemas.map((schema, idx) => (
        <script
          key={`ld-json-${idx}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
          }}
        />
      ))}
    </Head>
  );
}
